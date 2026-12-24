/**
 * 数据规范化、orderNo 严格排序、隐藏列过滤、2.2+ 表锁读取、row_id Diff 与安全 CRUD 服务
 */

import { deepClone, normalizeCellValue } from './utils.js';

/**
 * 安全读取数据库快照（始终深拷贝，绝不原地篡改 shujuku 内部 currentJsonTableData_ACU 引用）
 */
export function readTableDataSnapshot(api) {
    if (!api || typeof api.exportTableAsJson !== 'function') return null;
    try {
        const raw = api.exportTableAsJson();
        if (!raw || typeof raw !== 'object') return null;
        return deepClone(raw);
    } catch (err) {
        console.error('[ACU-FE] exportTableAsJson 调用失败:', err);
        return null;
    }
}

const ddlColumnCache = new Map();
const MAX_DDL_CACHE_ENTRIES = 64;

/**
 * 读取指定历史楼层的只读表格快照（适配 AlbusKen/shujuku exportTableSnapshotsAtMessages）
 */
export async function readHistoricalTableSnapshot(api, messageIndex) {
    if (!api || typeof api.exportTableSnapshotsAtMessages !== 'function') return null;
    if (!Number.isInteger(messageIndex) || messageIndex < 0) return null;

    const extractSheetMap = payload => {
        if (!payload || typeof payload !== 'object') return null;
        const hasSheet = obj => obj && typeof obj === 'object' && Object.keys(obj).some(k => k.startsWith('sheet_'));
        if (hasSheet(payload)) return payload;
        // 数据库 2.2+ 实际返回 { success, snapshots: [{ messageIndex, data }] }：按楼层号查找，不能当作数组下标
        if (payload.success === false) return null;
        if (Array.isArray(payload.snapshots)) {
            const entry = payload.snapshots.find(s => Number(s?.messageIndex) === messageIndex);
            return hasSheet(entry?.data) ? entry.data : null;
        }
        const candidates = [
            payload[messageIndex],
            payload[String(messageIndex)],
            payload.snapshots?.[messageIndex],
            payload.snapshots?.[String(messageIndex)],
            payload.byMessageIndex?.[messageIndex],
            payload.byMessageIndex?.[String(messageIndex)],
            Array.isArray(payload) ? payload[0] : null,
            Array.isArray(payload.items) ? payload.items[0] : null,
        ];
        for (const cand of candidates) {
            if (!cand || typeof cand !== 'object') continue;
            if (hasSheet(cand)) return cand;
            if (hasSheet(cand.data)) return cand.data;
            if (hasSheet(cand.snapshot)) return cand.snapshot;
            if (hasSheet(cand.tables)) return cand.tables;
        }
        return null;
    };

    try {
        const res = await api.exportTableSnapshotsAtMessages([messageIndex], { yieldBudgetMs: 8 });
        const extracted = extractSheetMap(res);
        return extracted ? deepClone(extracted) : null;
    } catch {
        try {
            const res = await api.exportTableSnapshotsAtMessages([messageIndex]);
            const extracted = extractSheetMap(res);
            return extracted ? deepClone(extracted) : null;
        } catch {
            return null;
        }
    }
}

/**
 * 解析 DDL 中的物理列名列表（顺序与 content[0] 对齐）以支持 hiddenPhysicalColumns，内置有界缓存避免重复正则扫描
 */
function parseDdlColumnNames(ddl) {
    if (typeof ddl !== 'string' || !ddl.trim()) return [];
    if (ddlColumnCache.has(ddl)) return ddlColumnCache.get(ddl);
    const match = ddl.match(/CREATE\s+TABLE[^(]*\(([\s\S]*)\)/i);
    if (!match) return [];
    const body = match[1];
    const cols = [];
    const lines = body.split(/\r?\n/);
    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith('--') || /^(PRIMARY\s+KEY|UNIQUE|FOREIGN\s+KEY|CHECK|CONSTRAINT)\b/i.test(line)) {
            continue;
        }
        const colMatch = line.match(/^[`"\[]?([A-Za-z_][A-Za-z0-9_]*)[`"\]]?\s+/);
        if (colMatch) {
            cols.push(colMatch[1]);
        }
    }
    if (ddlColumnCache.size >= MAX_DDL_CACHE_ENTRIES) {
        const oldest = ddlColumnCache.keys().next().value;
        ddlColumnCache.delete(oldest);
    }
    ddlColumnCache.set(ddl, cols);
    return cols;
}

/**
 * 计算需要从前端隐藏的 content 列下标集合（保留 row_id 在 0 位）
 */
export function computeHiddenColIndices(sheet) {
    const hiddenSet = new Set();
    const hiddenPhysical = sheet?.sourceData?.hiddenPhysicalColumns;
    if (!Array.isArray(hiddenPhysical) || hiddenPhysical.length === 0) {
        return hiddenSet;
    }
    const headers = Array.isArray(sheet?.content?.[0]) ? sheet.content[0] : [];
    const ddlCols = parseDdlColumnNames(sheet?.sourceData?.ddl);
    const hiddenLower = new Set(hiddenPhysical.map(c => String(c || '').trim().toLowerCase()).filter(Boolean));

    for (let idx = 1; idx < headers.length; idx++) {
        const hName = String(headers[idx] ?? '').trim().toLowerCase();
        const physName = ddlCols[idx] ? String(ddlCols[idx]).trim().toLowerCase() : '';
        if (hiddenLower.has(hName) || (physName && hiddenLower.has(physName))) {
            hiddenSet.add(idx);
        }
    }
    return hiddenSet;
}

/**
 * 读取指定表的锁状态（兼容 2.2+ table-lock-api，失败时返回空锁集）
 * 注意：shujuku 锁契约使用 0 基数据行下标（0 = content[1]）与 0 基数据列下标（0 = content[0][1]）
 */
export function readSheetLockState(api, sheetKey) {
    const empty = { rows: new Set(), cols: new Set(), cells: new Set(), specialIndexLocked: false };
    if (!api || !sheetKey) return empty;
    try {
        const raw = typeof api.getTableLockState === 'function' ? api.getTableLockState(sheetKey) : null;
        const special = typeof api.getSpecialIndexLockEnabled === 'function'
            ? Boolean(api.getSpecialIndexLockEnabled(sheetKey))
            : false;
        if (!raw || typeof raw !== 'object') {
            return { ...empty, specialIndexLocked: special };
        }
        return {
            rows: new Set((Array.isArray(raw.rows) ? raw.rows : []).map(Number).filter(Number.isInteger)),
            cols: new Set((Array.isArray(raw.cols) ? raw.cols : []).map(Number).filter(Number.isInteger)),
            cells: new Set((Array.isArray(raw.cells) ? raw.cells : []).map(String)),
            specialIndexLocked: special,
        };
    } catch {
        return empty;
    }
}

export function isRowLocked(table, dataRowIdx) {
    return Boolean(table?.locks?.rows?.has(dataRowIdx));
}

export function isColLocked(table, contentColIdx) {
    if (contentColIdx < 1) return true;
    return Boolean(table?.locks?.cols?.has(contentColIdx - 1));
}

export function isCellLocked(table, dataRowIdx, contentColIdx) {
    if (contentColIdx < 1) return true;
    if (isRowLocked(table, dataRowIdx)) return true;
    if (isColLocked(table, contentColIdx)) return true;
    return Boolean(table?.locks?.cells?.has(`${dataRowIdx}:${contentColIdx - 1}`));
}

export function isRowDeleteBlockedByLock(table, dataRowIdx) {
    if (isRowLocked(table, dataRowIdx)) return true;
    const prefix = `${dataRowIdx}:`;
    if (table?.locks?.cells) {
        for (const key of table.locks.cells) {
            if (key.startsWith(prefix)) return true;
        }
    }
    return false;
}

function parseValidOrderNo(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
}

function readTemplateOrderFallback(api) {
    const byKey = new Map();
    const byUid = new Map();
    const byName = new Map();
    if (!api || typeof api.getTableTemplate !== 'function') {
        return { byKey, byUid, byName };
    }
    try {
        let tpl = api.getTableTemplate({ scope: 'chat' });
        if (!tpl) tpl = api.getTableTemplate({ scope: 'global' });
        if (typeof tpl === 'string') {
            try { tpl = JSON.parse(tpl); } catch { tpl = null; }
        }
        if (!tpl || typeof tpl !== 'object') return { byKey, byUid, byName };
        let tplIdx = 0;
        for (const key of Object.keys(tpl)) {
            if (!key.startsWith('sheet_')) continue;
            const sheet = tpl[key];
            if (!sheet || typeof sheet !== 'object') continue;
            const info = {
                orderNo: parseValidOrderNo(sheet.orderNo),
                tplIdx: tplIdx++,
            };
            byKey.set(key, info);
            if (sheet.uid) byUid.set(String(sheet.uid), info);
            if (sheet.name) byName.set(String(sheet.name), info);
        }
    } catch {
        // ignore template read failures
    }
    return { byKey, byUid, byName };
}

/**
 * 将原始 shujuku JSON 规范化为按 orderNo 严格升序排列的表格集合
 * 若运行时快照中个别表缺失 orderNo，则自动回退读取当前聊天模板中的 orderNo 与表序
 */
export function processJsonData(rawJson, api = null) {
    if (!rawJson || typeof rawJson !== 'object') {
        return { tablesByName: {}, tablesByKey: {}, orderedNames: [] };
    }

    const entries = [];
    let insertionIdx = 0;
    let hasMissingOrderNo = false;

    for (const sheetKey of Object.keys(rawJson)) {
        if (!sheetKey.startsWith('sheet_')) continue;
        const sheet = rawJson[sheetKey];
        if (!sheet || typeof sheet !== 'object' || !sheet.name) continue;
        const content = Array.isArray(sheet.content) ? sheet.content : [];
        const headers = Array.isArray(content[0]) ? content[0] : [];
        const rawRows = content.slice(1).filter(r => Array.isArray(r));
        const parsedOrder = parseValidOrderNo(sheet.orderNo);
        if (parsedOrder === null) hasMissingOrderNo = true;

        entries.push({
            sheetKey,
            sheet,
            headers,
            rawRows,
            orderNo: parsedOrder,
            tplIdx: Number.MAX_SAFE_INTEGER,
            insertionIdx: insertionIdx++,
        });
    }

    if (hasMissingOrderNo && api) {
        const fallback = readTemplateOrderFallback(api);
        for (const item of entries) {
            const hit = fallback.byKey.get(item.sheetKey)
                || (item.sheet.uid ? fallback.byUid.get(String(item.sheet.uid)) : null)
                || fallback.byName.get(String(item.sheet.name));
            if (hit) {
                if (item.orderNo === null && hit.orderNo !== null) {
                    item.orderNo = hit.orderNo;
                }
                item.tplIdx = hit.tplIdx;
            }
        }
    }

    for (const item of entries) {
        if (item.orderNo === null) {
            item.orderNo = item.tplIdx !== Number.MAX_SAFE_INTEGER ? item.tplIdx : Number.MAX_SAFE_INTEGER;
        }
    }

    // 严格按 orderNo 升序排列（相同或缺失时依次按模板顺序、原始键顺序稳定排列）
    entries.sort((a, b) => {
        if (a.orderNo !== b.orderNo) return a.orderNo - b.orderNo;
        if (a.tplIdx !== b.tplIdx) return a.tplIdx - b.tplIdx;
        return a.insertionIdx - b.insertionIdx;
    });

    const tablesByName = {};
    const tablesByKey = {};
    const orderedNames = [];

    for (const item of entries) {
        const { sheetKey, sheet, headers, rawRows, orderNo } = item;
        const hiddenColIndices = computeHiddenColIndices(sheet);
        const visibleColIndices = [];
        for (let c = 1; c < headers.length; c++) {
            if (!hiddenColIndices.has(c)) visibleColIndices.push(c);
        }

        const rows = rawRows.map((cells, dataRowIdx) => ({
            rowId: normalizeCellValue(cells[0]).trim() || `__idx_${dataRowIdx}`,
            rawRowId: cells[0],
            dataRowIdx,
            apiRowIndex: dataRowIdx + 1,
            cells,
        }));

        const tableObj = {
            key: sheetKey,
            uid: sheet.uid || sheetKey,
            name: String(sheet.name),
            orderNo,
            headers,
            rows,
            rawRows,
            visibleColIndices,
            hiddenColIndices,
            locks: readSheetLockState(api, sheetKey),
            sourceData: sheet.sourceData || {},
        };

        tablesByName[tableObj.name] = tableObj;
        tablesByKey[sheetKey] = tableObj;
        orderedNames.push(tableObj.name);
    }

    return { tablesByName, tablesByKey, orderedNames };
}

/**
 * 统计快照中所有 sheet_* 表的有效数据行数（不含表头），用于杜绝把首屏未加载完的 0 行空模板误存为审核基线
 */
export function countSnapshotDataRows(raw) {
    if (!raw || typeof raw !== 'object') return 0;
    let total = 0;
    for (const k of Object.keys(raw)) {
        if (!k.startsWith('sheet_')) continue;
        const content = raw[k]?.content;
        if (Array.isArray(content) && content.length > 1) {
            total += content.length - 1;
        }
    }
    return total;
}

/**
 * 检测基线快照是否属于失真/污染快照（如 0 行空模板，或刷新/跨层回溯导致的整库 ≥85% 行被误判为全新新增）
 */
export function isLikelyPoisonedBaseline(prevRaw, currentRaw, { checkAllSnapshots = false } = {}) {
    if (!currentRaw || typeof currentRaw !== 'object') return false;
    const currRows = countSnapshotDataRows(currentRaw);
    if (currRows <= 0) return false;
    if (!prevRaw || typeof prevRaw !== 'object') return false;

    const prevRows = countSnapshotDataRows(prevRaw);
    if (prevRows === 0) return true;

    // 已经过 V14.89+ 校验落盘的基线除非显式检查（例如历史回溯结果），否则完全信任真实变更
    if (!checkAllSnapshots && Number(prevRaw._acuSnapVer) >= 2) {
        return false;
    }

    let nonEmptySheets = 0;
    for (const k of Object.keys(currentRaw)) {
        if (!k.startsWith('sheet_')) continue;
        const content = currentRaw[k]?.content;
        if (Array.isArray(content) && content.length > 1) nonEmptySheets++;
    }
    if (currRows < 5 || nonEmptySheets < 2) return false;

    const diff = computeDiffMap(prevRaw, currentRaw);
    let addedRows = 0;
    for (const entry of diff) {
        if (entry.includes('::row::')) addedRows++;
    }
    return (addedRows / currRows) >= 0.85;
}

/**
 * 历史快照里不存在的表（如中途更换或新增的模板表）无从比较，直接沿用当前内容，避免整张表被当成新增
 */
export function fillMissingSheetsFromLive(histRaw, liveRaw) {
    const names = new Set(Object.keys(histRaw).filter(k => k.startsWith('sheet_')).map(k => histRaw[k]?.name));
    const merged = { ...histRaw };
    for (const key of Object.keys(liveRaw || {})) {
        if (!key.startsWith('sheet_') || merged[key] || names.has(liveRaw[key]?.name)) continue;
        merged[key] = deepClone(liveRaw[key]);
    }
    return merged;
}

/**
 * 基于稳定 row_id（而非易漂移的数组下标）计算前后两次快照的差异集合
 */
export function computeDiffMap(prevRaw, currentRaw) {
    const diffSet = new Set();
    if (!prevRaw || !currentRaw || typeof prevRaw !== 'object' || typeof currentRaw !== 'object') {
        return diffSet;
    }

    // 为旧快照建立 name -> sheet 回退索引（兼容 sheetKey 重分配场景）
    const prevByName = new Map();
    for (const k of Object.keys(prevRaw)) {
        if (k.startsWith('sheet_') && prevRaw[k]?.name) {
            prevByName.set(prevRaw[k].name, prevRaw[k]);
        }
    }

    for (const sheetKey of Object.keys(currentRaw)) {
        if (!sheetKey.startsWith('sheet_')) continue;
        const newSheet = currentRaw[sheetKey];
        if (!newSheet || !newSheet.name || !Array.isArray(newSheet.content)) continue;

        const oldSheet = prevRaw[sheetKey] || prevByName.get(newSheet.name);
        const newHeaders = Array.isArray(newSheet.content[0]) ? newSheet.content[0] : [];
        const newRows = newSheet.content.slice(1);

        if (!oldSheet || !Array.isArray(oldSheet.content)) {
            newRows.forEach((row, idx) => {
                if (!Array.isArray(row)) return;
                const rowId = normalizeCellValue(row[0]).trim() || `__idx_${idx}`;
                diffSet.add(`${sheetKey}::row::${rowId}`);
            });
            continue;
        }

        const oldHeaders = Array.isArray(oldSheet.content[0]) ? oldSheet.content[0] : [];
        const oldHeaderIndexMap = new Map();
        oldHeaders.forEach((h, i) => {
            if (i > 0 && h !== undefined && h !== null) {
                oldHeaderIndexMap.set(String(h), i);
            }
        });

        const oldRowById = new Map();
        oldSheet.content.slice(1).forEach((row, idx) => {
            if (!Array.isArray(row)) return;
            const rid = normalizeCellValue(row[0]).trim() || `__idx_${idx}`;
            oldRowById.set(rid, row);
        });

        newRows.forEach((row, idx) => {
            if (!Array.isArray(row)) return;
            const rid = normalizeCellValue(row[0]).trim() || `__idx_${idx}`;
            const oldRow = oldRowById.get(rid);
            if (!oldRow) {
                diffSet.add(`${sheetKey}::row::${rid}`);
                return;
            }
            for (let cIdx = 1; cIdx < row.length; cIdx++) {
                const headerName = newHeaders[cIdx] !== undefined && newHeaders[cIdx] !== null
                    ? String(newHeaders[cIdx])
                    : null;
                const oldColIdx = headerName && oldHeaderIndexMap.has(headerName)
                    ? oldHeaderIndexMap.get(headerName)
                    : cIdx;
                if (normalizeCellValue(row[cIdx]) !== normalizeCellValue(oldRow[oldColIdx])) {
                    diffSet.add(`${sheetKey}::cell::${rid}::${cIdx}`);
                }
            }
        });
    }

    return diffSet;
}

/**
 * 2.2+ 安全 CRUD 服务：
 * - 全量适配 AlbusKen/shujuku SQLite + V2 增量存储帧，绝不误退回破坏性的 importTableAsJson 全量覆盖
 * - 使用 awaitFrontendReadback: false 消除 800ms 人工卡顿
 * - 批量写入（批量删除、表格正则、批量审核还原）统一使用 skipNotify + skipRefresh，批末单次 refreshDataAndWorldbook
 * - 严禁传 skipChatSave：它只改内存运行时，而 refreshDataAndWorldbook 会以聊天记录回放覆盖运行时，
 *   未落盘的删除/修改会被整批撤销（表现为「删掉的行又回来了」）
 */
export const crudService = {
    async refreshWorldbook(api) {
        if (!api || typeof api.refreshDataAndWorldbook !== 'function') return false;
        try {
            await api.refreshDataAndWorldbook({ awaitFrontendReadback: false });
            return true;
        } catch {
            try {
                await api.refreshDataAndWorldbook();
                return true;
            } catch (err) {
                console.warn('[ACU-FE] refreshDataAndWorldbook 失败:', err);
                return false;
            }
        }
    },

    async updateCell(api, { table, tableName, dataRowIdx, contentColIdx, headerName, newValue, silent = false }) {
        if (!api || typeof api.updateCell !== 'function') {
            return { ok: false, reason: 'api_unavailable', message: '数据库 updateCell 接口不可用' };
        }
        if (table && isCellLocked(table, dataRowIdx, contentColIdx)) {
            return { ok: false, reason: 'locked', message: '该单元格或所在行/列已被锁定，请先解锁后再编辑' };
        }

        const colIdentifier = headerName || contentColIdx;
        const payload = {
            tableName,
            rowIndex: dataRowIdx + 1,
            colIdentifier,
            value: newValue,
            awaitFrontendReadback: false,
        };
        if (silent) {
            payload.skipNotify = true;
            payload.skipRefresh = true;
        }
        try {
            const ok = await api.updateCell(payload);
            if (ok === false) {
                return { ok: false, reason: 'rejected', message: '保存失败：可能被表锁拦截或未找到目标行' };
            }
            return { ok: true };
        } catch (err) {
            console.error('[ACU-FE] updateCell 异常:', err);
            return { ok: false, reason: 'error', message: err?.message || '保存失败' };
        }
    },

    async updateRow(api, { table, tableName, dataRowIdx, updateObj, silent = false }) {
        if (!api || typeof api.updateRow !== 'function') {
            return { ok: false, reason: 'api_unavailable', message: '数据库 updateRow 接口不可用' };
        }
        if (!updateObj || Object.keys(updateObj).length === 0) {
            return { ok: true, skipped: true };
        }
        if (table && isRowLocked(table, dataRowIdx)) {
            return { ok: false, reason: 'locked', message: '该行已被行锁锁定，请先解锁后再编辑' };
        }
        if (table) {
            for (const colName of Object.keys(updateObj)) {
                const colIdx = table.headers.indexOf(colName);
                if (colIdx > 0 && isCellLocked(table, dataRowIdx, colIdx)) {
                    return { ok: false, reason: 'locked', message: `列「${colName}」或该单元格已被锁定，请先解锁` };
                }
            }
        }

        const payload = {
            tableName,
            rowIndex: dataRowIdx + 1,
            data: updateObj,
            awaitFrontendReadback: false,
        };
        if (silent) {
            payload.skipNotify = true;
            payload.skipRefresh = true;
        }
        try {
            const ok = await api.updateRow(payload);
            if (ok === false) {
                return { ok: false, reason: 'rejected', message: '整行保存失败：可能被表锁或 SQLite 约束拦截' };
            }
            return { ok: true };
        } catch (err) {
            console.error('[ACU-FE] updateRow 异常:', err);
            return { ok: false, reason: 'error', message: err?.message || '整行保存失败' };
        }
    },

    /**
     * 批量修改单元格（静默写入，由调用方批末统一刷新）：每次写入都会保存聊天，因此同一行的多格合并为一次 updateRow；
     * 整行被拒时（如其中一格违反约束）退回逐格写入，保证其余单元格照常生效
     * @returns {Promise<Array<{ok: boolean, message?: string}>>} 与 edits 一一对应的结果
     */
    async updateCellsBatch(api, edits) {
        const results = new Array(edits.length);
        const byRow = new Map();
        edits.forEach((edit, idx) => {
            const rowKey = `${edit.tableName}::${edit.dataRowIdx}`;
            if (!byRow.has(rowKey)) byRow.set(rowKey, []);
            byRow.get(rowKey).push(idx);
        });
        for (const indices of byRow.values()) {
            const { table, tableName, dataRowIdx } = edits[indices[0]];
            const headerNames = new Set(indices.map(i => edits[i].headerName).filter(Boolean));
            if (indices.length > 1 && headerNames.size === indices.length && typeof api?.updateRow === 'function') {
                const updateObj = Object.fromEntries(indices.map(i => [edits[i].headerName, edits[i].newValue]));
                const res = await crudService.updateRow(api, { table, tableName, dataRowIdx, updateObj, silent: true });
                if (res.ok) {
                    for (const i of indices) results[i] = res;
                    continue;
                }
            }
            for (const i of indices) {
                results[i] = await crudService.updateCell(api, { ...edits[i], silent: true });
            }
        }
        return results;
    },

    async insertRow(api, { tableName, dataObj, silent = false }) {
        if (!api || typeof api.insertRow !== 'function') {
            return { ok: false, reason: 'api_unavailable', message: '数据库 insertRow 接口不可用' };
        }
        const payload = {
            tableName,
            data: dataObj || {},
            awaitFrontendReadback: false,
        };
        if (silent) {
            payload.skipNotify = true;
            payload.skipRefresh = true;
        }
        try {
            const newRowIndex = await api.insertRow(payload);
            if (typeof newRowIndex !== 'number' || newRowIndex < 1) {
                return { ok: false, reason: 'rejected', message: '新增行失败：请检查必填列或唯一约束' };
            }
            return { ok: true, rowIndex: newRowIndex };
        } catch (err) {
            console.error('[ACU-FE] insertRow 异常:', err);
            return { ok: false, reason: 'error', message: err?.message || '新增行异常' };
        }
    },

    /**
     * 基于稳定 (sheetKey, rowId) 的批量删除：
     * 每次删除前重读最新快照定位实时行号，按倒序静默删除并批末统一刷新世界书
     */
    async batchDeleteRows(api, pendingDeleteEntries, { skipFinalRefresh = false } = {}) {
        if (!api || typeof api.deleteRow !== 'function') {
            return { ok: false, deleted: 0, skippedLocked: 0, failed: 0, message: '数据库 deleteRow 接口不可用' };
        }
        const entries = Array.from(pendingDeleteEntries || []);
        if (entries.length === 0) {
            return { ok: true, deleted: 0, skippedLocked: 0, failed: 0 };
        }

        // 重读最新表快照并按稳定 rowId 反查最新 1 基行号
        const freshRaw = readTableDataSnapshot(api);
        const { tablesByKey, tablesByName } = processJsonData(freshRaw, api);

        const bySheet = new Map();
        let skippedLocked = 0;

        for (const item of entries) {
            const table = tablesByKey[item.sheetKey] || (item.tableName ? tablesByName[item.tableName] : null);
            if (!table) continue;
            const matchedRow = table.rows.find(r => String(r.rowId) === String(item.rowId));
            if (!matchedRow) continue;
            if (isRowDeleteBlockedByLock(table, matchedRow.dataRowIdx)) {
                skippedLocked++;
                continue;
            }
            if (!bySheet.has(table.name)) bySheet.set(table.name, []);
            bySheet.get(table.name).push(matchedRow.apiRowIndex);
        }

        let deleted = 0;
        let failed = 0;

        for (const [tableName, indices] of bySheet.entries()) {
            // 去重并按行号降序删除，避免索引前移错位
            const sortedDesc = [...new Set(indices)].sort((a, b) => b - a);
            for (const apiRowIndex of sortedDesc) {
                try {
                    const ok = await api.deleteRow({
                        tableName,
                        rowIndex: apiRowIndex,
                        skipNotify: true,
                        skipRefresh: true,
                        awaitFrontendReadback: false,
                    });
                    if (ok !== false) deleted++;
                    else failed++;
                } catch (err) {
                    console.error(`[ACU-FE] deleteRow 失败 (${tableName}#${apiRowIndex}):`, err);
                    failed++;
                }
            }
        }

        if (deleted > 0 && !skipFinalRefresh) {
            await crudService.refreshWorldbook(api);
        }

        return {
            ok: deleted > 0 && failed === 0,
            deleted,
            skippedLocked,
            failed,
        };
    },

    toggleRowLock(api, sheetKey, dataRowIdx) {
        if (!api || typeof api.toggleTableRowLock !== 'function') return false;
        try {
            return Boolean(api.toggleTableRowLock(sheetKey, dataRowIdx));
        } catch (err) {
            console.error('[ACU-FE] toggleTableRowLock 失败:', err);
            return false;
        }
    },

    toggleCellLock(api, sheetKey, dataRowIdx, contentColIdx) {
        if (!api || typeof api.toggleTableCellLock !== 'function' || contentColIdx < 1) return false;
        try {
            return Boolean(api.toggleTableCellLock(sheetKey, dataRowIdx, contentColIdx - 1));
        } catch (err) {
            console.error('[ACU-FE] toggleTableCellLock 失败:', err);
            return false;
        }
    },
};

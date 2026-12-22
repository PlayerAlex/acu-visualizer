/**
 * 更新审核面板（1:1 对齐骰子前端「完整审核」UI/UX + 2.2+ 锁安全增量 CRUD）：
 * 1. 按表分组的可折叠卡片（.acu-changes-group），自动适配横向滚动与竖向滚动，滚轮流畅无卡顿
 * 2. 紧凑利落的单行变更条目（[新] / [删] / [更]），同行多处字段修改自动合并为 row_modified（如“选项一、选项二 等4项”）
 * 3. 每条支持单条「✓ 接受（仅同步此条进当前基准快照）」「↺ 拒绝/还原」「✎ 对比编辑弹窗（旧值快照 ↓ 可编辑当前值）」
 * 4. 顶栏提供批量「✓✓ 接受全部变更」与「↺ 拒绝全部变更」，严格遵守 2.2+ 表锁（零 importTableAsJson）
 */

import { ROOT_CLASS, TAB_CHANGES } from './constants.js';
import { crudService, isCellLocked, isRowDeleteBlockedByLock } from './data.js';
import { getHostDocument, getJQ, showToast } from './host.js';
import { getConfig } from './storage.js';
import {
    deepClone,
    escapeAttr,
    escapeHtml,
    getIconForTableName,
    normalizeCellValue,
} from './utils.js';

function getRowTitleFromArray(rowArr, headers) {
    if (!Array.isArray(rowArr)) return '未命名';
    for (let c = 1; c < rowArr.length; c++) {
        const val = normalizeCellValue(rowArr[c]).trim();
        if (val && val !== 'auto_merged') {
            return val.length > 40 ? `${val.slice(0, 40)}…` : val;
        }
    }
    const firstHeader = Array.isArray(headers) ? normalizeCellValue(headers[1]).trim() : '';
    return firstHeader || '未命名';
}

function buildRowMapById(content) {
    const map = new Map();
    if (!Array.isArray(content) || content.length <= 1) return map;
    for (let r = 1; r < content.length; r++) {
        const row = content[r];
        if (!Array.isArray(row)) continue;
        const rawId = normalizeCellValue(row[0]).trim();
        const rowId = rawId !== '' ? rawId : `__idx_${r - 1}`;
        map.set(rowId, { row, dataRowIdx: r - 1, contentIdx: r });
    }
    return map;
}

/**
 * 计算详细变更列表（用于「更新审核」面板与导航角标计数）
 * - 支持 sheetKey 优先、表名回退匹配（兼容数据库重分配 sheet_* 键）
 * - 支持表头名优先、列索引回退匹配（兼容列序微调）
 */
export function collectDetailedChanges(prevRaw, currRaw) {
    const changes = [];
    if (!prevRaw || !currRaw || typeof currRaw !== 'object') return changes;

    const prevKeys = Object.keys(prevRaw).filter(k => k.startsWith('sheet_'));
    const currKeys = Object.keys(currRaw).filter(k => k.startsWith('sheet_'));

    const prevByName = new Map();
    for (const k of prevKeys) {
        const nm = String(prevRaw[k]?.name || '').trim();
        if (nm && !prevByName.has(nm)) prevByName.set(nm, k);
    }

    const matchedPrevKeys = new Set();

    for (const sheetKey of currKeys) {
        const currSheet = currRaw[sheetKey];
        if (!currSheet || typeof currSheet !== 'object') continue;
        const tableName = String(currSheet.name || sheetKey);
        const matchedPrevKey = prevRaw[sheetKey]
            ? sheetKey
            : (prevByName.get(tableName) || null);
        if (matchedPrevKey) matchedPrevKeys.add(matchedPrevKey);
        const prevSheet = matchedPrevKey ? prevRaw[matchedPrevKey] : null;

        const currContent = Array.isArray(currSheet.content) ? currSheet.content : null;
        const prevContent = Array.isArray(prevSheet?.content) ? prevSheet.content : null;
        if (!currContent && !prevContent) continue;

        const currHeaders = (currContent && Array.isArray(currContent[0])) ? currContent[0] : [];
        const prevHeaders = (prevContent && Array.isArray(prevContent[0])) ? prevContent[0] : [];
        const headers = currHeaders.length > 0 ? currHeaders : prevHeaders;

        const prevHeaderIndexMap = new Map();
        prevHeaders.forEach((h, idx) => {
            if (idx > 0 && h !== undefined && h !== null && String(h).trim() !== '') {
                prevHeaderIndexMap.set(String(h).trim(), idx);
            }
        });

        const prevMap = buildRowMapById(prevContent);
        const currMap = buildRowMapById(currContent);

        for (const [rowId, { row: currRow, dataRowIdx }] of currMap.entries()) {
            const title = getRowTitleFromArray(currRow, headers);
            if (!prevMap.has(rowId)) {
                const fields = [];
                for (let c = 1; c < currRow.length; c++) {
                    const val = normalizeCellValue(currRow[c]).trim();
                    if (!val || val === 'auto_merged') continue;
                    fields.push({
                        colIdx: c,
                        header: normalizeCellValue(headers[c]) || `列${c}`,
                        value: normalizeCellValue(currRow[c]),
                    });
                }
                changes.push({
                    id: `add::${sheetKey}::${rowId}`,
                    type: 'row_added',
                    sheetKey,
                    tableName,
                    rowId,
                    dataRowIdx,
                    title,
                    fields,
                });
                continue;
            }

            const prevRow = prevMap.get(rowId).row;
            const maxCols = Math.max(currRow.length, currHeaders.length);
            for (let c = 1; c < maxCols; c++) {
                const hName = normalizeCellValue(currHeaders[c]).trim();
                const prevColIdx = hName && prevHeaderIndexMap.has(hName)
                    ? prevHeaderIndexMap.get(hName)
                    : c;
                const oldVal = normalizeCellValue(prevRow[prevColIdx]);
                const newVal = normalizeCellValue(currRow[c]);
                if (oldVal !== newVal) {
                    changes.push({
                        id: `mod::${sheetKey}::${rowId}::${c}`,
                        type: 'cell_modified',
                        sheetKey,
                        tableName,
                        rowId,
                        dataRowIdx,
                        colIdx: c,
                        header: hName || normalizeCellValue(prevHeaders[prevColIdx]) || `列${c}`,
                        title,
                        oldValue: oldVal,
                        newValue: newVal,
                    });
                }
            }
        }

        for (const [rowId, { row: prevRow, dataRowIdx }] of prevMap.entries()) {
            if (currMap.has(rowId)) continue;
            const title = getRowTitleFromArray(prevRow, headers);
            const rowObj = {};
            const fields = [];
            for (let c = 1; c < prevRow.length; c++) {
                const h = normalizeCellValue(prevHeaders[c] ?? headers[c]).trim();
                const val = normalizeCellValue(prevRow[c]);
                if (h) rowObj[h] = val;
                if (val.trim() && val.trim() !== 'auto_merged') {
                    fields.push({ colIdx: c, header: h || `列${c}`, value: val });
                }
            }
            changes.push({
                id: `del::${sheetKey}::${rowId}`,
                type: 'row_deleted',
                sheetKey,
                tableName,
                rowId,
                dataRowIdx,
                title,
                rowObj,
                fields,
            });
        }
    }

    // 处理在旧快照中存在、当前整表被删除的表格行
    for (const prevKey of prevKeys) {
        if (matchedPrevKeys.has(prevKey)) continue;
        const prevSheet = prevRaw[prevKey];
        const prevContent = Array.isArray(prevSheet?.content) ? prevSheet.content : null;
        if (!prevContent || prevContent.length <= 1) continue;
        const prevHeaders = Array.isArray(prevContent[0]) ? prevContent[0] : [];
        const tableName = String(prevSheet?.name || prevKey);
        const prevMap = buildRowMapById(prevContent);
        for (const [rowId, { row: prevRow, dataRowIdx }] of prevMap.entries()) {
            const title = getRowTitleFromArray(prevRow, prevHeaders);
            const rowObj = {};
            const fields = [];
            for (let c = 1; c < prevRow.length; c++) {
                const h = normalizeCellValue(prevHeaders[c]).trim();
                const val = normalizeCellValue(prevRow[c]);
                if (h) rowObj[h] = val;
                if (val.trim() && val.trim() !== 'auto_merged') {
                    fields.push({ colIdx: c, header: h || `列${c}`, value: val });
                }
            }
            changes.push({
                id: `del::${prevKey}::${rowId}`,
                type: 'row_deleted',
                sheetKey: prevKey,
                tableName,
                rowId,
                dataRowIdx,
                title,
                rowObj,
                fields,
            });
        }
    }

    return changes;
}

/**
 * 仅将选中的单条或同行变更合入基准快照（不吞并其它未审核项）
 */
export function applyAcceptedChangesToSnapshot(prevRaw, currRaw, acceptedChanges) {
    if (!prevRaw || !currRaw) return prevRaw;
    const nextSnap = deepClone(prevRaw);
    const list = Array.isArray(acceptedChanges) ? acceptedChanges : [acceptedChanges].filter(Boolean);

    const findSnapKeyForChange = change => {
        if (nextSnap[change.sheetKey]) return change.sheetKey;
        const targetName = String(change.tableName || '').trim();
        if (!targetName) return change.sheetKey;
        for (const k of Object.keys(nextSnap)) {
            if (k.startsWith('sheet_') && String(nextSnap[k]?.name || '').trim() === targetName) {
                return k;
            }
        }
        return change.sheetKey;
    };

    for (const c of list) {
        if (!c || !c.sheetKey) continue;
        const currSheet = currRaw[c.sheetKey];
        const targetSnapKey = findSnapKeyForChange(c);
        if (!nextSnap[targetSnapKey] && currSheet) {
            nextSnap[targetSnapKey] = deepClone(currSheet);
            nextSnap[targetSnapKey].content = Array.isArray(currSheet.content) ? [deepClone(currSheet.content[0])] : [];
        }
        const snapSheet = nextSnap[targetSnapKey];
        if (!snapSheet || !Array.isArray(snapSheet.content)) continue;
        const snapMap = buildRowMapById(snapSheet.content);
        const currMap = buildRowMapById(currSheet?.content);
        const snapHeaders = Array.isArray(snapSheet.content[0]) ? snapSheet.content[0] : [];

        if (c.type === 'cell_modified') {
            const snapEntry = snapMap.get(String(c.rowId));
            const currEntry = currMap.get(String(c.rowId));
            if (snapEntry && currEntry && Number.isInteger(c.colIdx)) {
                const headerIdx = c.header
                    ? snapHeaders.findIndex((h, idx) => idx > 0 && normalizeCellValue(h).trim() === String(c.header).trim())
                    : -1;
                const destCol = headerIdx > 0 ? headerIdx : c.colIdx;
                snapEntry.row[destCol] = currEntry.row[c.colIdx];
            }
        } else if (c.type === 'row_added') {
            const currEntry = currMap.get(String(c.rowId));
            if (currEntry && !snapMap.has(String(c.rowId))) {
                snapSheet.content.push(deepClone(currEntry.row));
            }
        } else if (c.type === 'row_deleted') {
            const snapEntry = snapMap.get(String(c.rowId));
            if (snapEntry) {
                snapSheet.content.splice(snapEntry.contentIdx, 1);
            }
        }
    }
    return nextSnap;
}

/**
 * 还原单条变更（严格遵循 2.2+ 表锁与增量 CRUD）
 */
export async function revertSingleChange(api, change, tablesByKey, { silent = false } = {}) {
    if (!api || !change) return { ok: false, message: '缺少数据库 API 或变更对象' };
    const table = tablesByKey?.[change.sheetKey] || null;

    if (change.type === 'cell_modified') {
        if (!table) return { ok: false, message: '目标表格不存在' };
        const row = table.rows.find(r => String(r.rowId) === String(change.rowId));
        if (!row) return { ok: false, message: '目标行已不存在' };
        if (isCellLocked(table, row.dataRowIdx, change.colIdx)) {
            return { ok: false, message: '该单元格已锁定，无法还原' };
        }
        return crudService.updateCell(api, {
            table,
            tableName: change.tableName,
            dataRowIdx: row.dataRowIdx,
            contentColIdx: change.colIdx,
            headerName: change.header,
            newValue: change.oldValue,
            silent,
        });
    }

    if (change.type === 'row_added') {
        if (!table) return { ok: false, message: '目标表格不存在' };
        const row = table.rows.find(r => String(r.rowId) === String(change.rowId));
        if (!row) return { ok: false, message: '该新增行已不存在' };
        if (isRowDeleteBlockedByLock(table, row.dataRowIdx)) {
            return { ok: false, message: '该行已锁定，无法撤回新增' };
        }
        const res = await crudService.batchDeleteRows(api, [{
            sheetKey: change.sheetKey,
            tableName: change.tableName,
            rowId: change.rowId,
        }], { skipFinalRefresh: silent });
        return res.deleted > 0
            ? { ok: true }
            : { ok: false, message: res.message || '撤回新增行失败' };
    }

    if (change.type === 'row_deleted') {
        return crudService.insertRow(api, {
            tableName: change.tableName,
            dataObj: change.rowObj || {},
            silent,
        });
    }

    return { ok: false, message: '未知变更类型' };
}

/**
 * 批量还原多条变更（同行多字段或全部拒绝）：
 * - 先将全部新增行合并为一次 batchDeleteRows 倒序静默删除，彻底避免连续删行导致索引漂移
 * - 其余单元格还原与已删行恢复统一走静默批写，批末仅调用一次 refreshDataAndWorldbook
 */
export async function revertChangeBatch(api, changes, tablesByKey) {
    const list = Array.isArray(changes) ? changes.filter(Boolean) : [];
    if (list.length === 0) {
        return { ok: false, reverted: 0, skipped: 0, message: '' };
    }
    if (list.length === 1) {
        const res = await revertSingleChange(api, list[0], tablesByKey, { silent: false });
        return {
            ok: Boolean(res.ok),
            reverted: res.ok ? 1 : 0,
            skipped: res.ok ? 0 : 1,
            message: res.message || '',
        };
    }

    const rowAddedItems = list.filter(item => item.type === 'row_added');
    const otherItems = list.filter(item => item.type !== 'row_added');
    let reverted = 0;
    let skipped = 0;
    let lastError = '';

    const tally = res => {
        if (res.ok) reverted++;
        else {
            skipped++;
            if (res.message) lastError = res.message;
        }
    };

    const cellEdits = [];
    const singleItems = [];
    for (const item of otherItems) {
        const table = item.type === 'cell_modified' ? tablesByKey?.[item.sheetKey] : null;
        const row = table?.rows.find(r => String(r.rowId) === String(item.rowId));
        if (row && !isCellLocked(table, row.dataRowIdx, item.colIdx)) {
            cellEdits.push({
                table,
                tableName: item.tableName,
                dataRowIdx: row.dataRowIdx,
                contentColIdx: item.colIdx,
                headerName: item.header,
                newValue: item.oldValue,
            });
        } else {
            singleItems.push(item);
        }
    }
    // 先按现有行号改单元格，再恢复已删行（会新增行）；表/行不存在或已锁定的失败原因也由单条还原给出
    (await crudService.updateCellsBatch(api, cellEdits)).forEach(tally);
    for (const item of singleItems) {
        tally(await revertSingleChange(api, item, tablesByKey, { silent: true }));
    }

    if (rowAddedItems.length > 0) {
        const deleteRes = await crudService.batchDeleteRows(
            api,
            rowAddedItems.map(c => ({
                sheetKey: c.sheetKey,
                tableName: c.tableName,
                rowId: c.rowId,
            })),
            { skipFinalRefresh: true }
        );
        reverted += deleteRes.deleted || 0;
        const missed = Math.max(0, rowAddedItems.length - (deleteRes.deleted || 0));
        skipped += missed;
        if (deleteRes.skippedLocked > 0 && !lastError) {
            lastError = `${deleteRes.skippedLocked} 条新增行已锁定，无法撤回`;
        } else if (deleteRes.message && !lastError) {
            lastError = deleteRes.message;
        }
    }

    if (reverted > 0) {
        await crudService.refreshWorldbook(api);
    }

    return {
        ok: reverted > 0,
        reverted,
        skipped,
        message: lastError,
    };
}

/**
 * 将同表同行内的多条 cell_modified 聚合成骰子同款展示条目：
 * - 单列修改保留 cell_modified（展示 旧值 → 新值）
 * - 同行多列修改合并为 row_modified（展示 行名 + “字段1、字段2 等N项”）
 */
function buildDiceDisplayEntriesForTable(tableChanges) {
    const entries = [];
    const modByRow = new Map();

    for (const c of tableChanges) {
        if (c.type === 'cell_modified') {
            const k = `${c.sheetKey}::${c.rowId}`;
            if (!modByRow.has(k)) {
                modByRow.set(k, []);
            }
            modByRow.get(k).push(c);
        } else {
            entries.push({ kind: c.type, items: [c], primary: c });
        }
    }

    for (const modItems of modByRow.values()) {
        if (modItems.length === 1) {
            entries.push({ kind: 'cell_modified', items: modItems, primary: modItems[0] });
        } else {
            entries.push({ kind: 'row_modified', items: modItems, primary: modItems[0] });
        }
    }
    return entries;
}

function truncateShort(str, maxLen = 16) {
    const s = String(str || '').replace(/\s+/g, ' ').trim();
    if (!s) return '(空)';
    return s.length > maxLen ? `${s.slice(0, maxLen)}...` : s;
}

/**
 * 1:1 复刻骰子前端审核面板：按表分组可折叠卡片 + 单行紧凑条目 + 横竖布局自适应
 */
export function renderChangesPanelHtml(
    changes,
    {
        layout = 'horizontal',
        collapsedTables = [],
        searchTerm = '',
    } = {}
) {
    const all = Array.isArray(changes) ? changes : [];
    const collapsedSet = new Set(Array.isArray(collapsedTables) ? collapsedTables : []);
    const normalizedSearch = String(searchTerm || '').trim().toLowerCase();

    const filtered = normalizedSearch
        ? all.filter(c => {
            const hay = [
                c.tableName,
                c.title,
                c.header || '',
                c.oldValue || '',
                c.newValue || '',
                ...(c.fields || []).map(f => `${f.header} ${f.value}`),
            ].join(' ').toLowerCase();
            return hay.includes(normalizedSearch);
        })
        : all;

    const isHorizontal = layout !== 'vertical';
    const contentCls = isHorizontal
        ? 'acu-panel-content acu-changes-content acu-changes-horizontal'
        : 'acu-panel-content acu-changes-content acu-panel-scroll-y';

    let bodyHtml = '';
    if (filtered.length === 0) {
        bodyHtml = `
            <div class="acu-empty-state">
                <i class="fa-solid fa-circle-check" style="color:var(--acu-success-text);"></i>
                <span>${all.length === 0 ? '当前数据与快照一致，无变更' : '没有匹配筛选词的变更记录'}</span>
            </div>
        `;
    } else {
        const byTable = new Map();
        for (const c of filtered) {
            const tn = String(c.tableName || c.sheetKey);
            if (!byTable.has(tn)) byTable.set(tn, []);
            byTable.get(tn).push(c);
        }

        const groupCardsHtml = [...byTable.entries()].map(([tableName, tableChanges]) => {
            const isCollapsed = collapsedSet.has(tableName);
            const entries = buildDiceDisplayEntriesForTable(tableChanges);
            const tIcon = getIconForTableName(tableName);

            const itemsHtml = entries.map(entry => {
                const c = entry.primary;
                const idsAttr = escapeAttr(entry.items.map(i => i.id).join('||'));

                if (entry.kind === 'row_added') {
                    return `
                        <div class="acu-change-item acu-change-added" data-change-ids="${idsAttr}" data-change-kind="row_added" data-table="${escapeAttr(tableName)}">
                            <span class="acu-change-badge acu-badge-added">新</span>
                            <span class="acu-change-title" title="${escapeAttr(c.title)}">${escapeHtml(c.title)}</span>
                            <div class="acu-change-actions">
                                <button type="button" class="acu-change-action-btn acu-action-accept" data-change-ids="${idsAttr}" title="接受"><i class="fa-solid fa-check"></i></button>
                                <button type="button" class="acu-change-action-btn acu-action-reject" data-change-ids="${idsAttr}" title="拒绝（直接删除此新增行）"><i class="fa-solid fa-rotate-left"></i></button>
                                <button type="button" class="acu-change-action-btn acu-action-edit" data-change-ids="${idsAttr}" title="查看/编辑"><i class="fa-solid fa-pen"></i></button>
                            </div>
                        </div>
                    `;
                }

                if (entry.kind === 'row_deleted') {
                    return `
                        <div class="acu-change-item acu-change-deleted" data-change-ids="${idsAttr}" data-change-kind="row_deleted" data-table="${escapeAttr(tableName)}">
                            <span class="acu-change-badge acu-badge-deleted">删</span>
                            <span class="acu-change-title acu-change-title-del" title="${escapeAttr(c.title)}">${escapeHtml(c.title)}</span>
                            <div class="acu-change-actions">
                                <button type="button" class="acu-change-action-btn acu-action-accept" data-change-ids="${idsAttr}" title="接受删除"><i class="fa-solid fa-check"></i></button>
                                <button type="button" class="acu-change-action-btn acu-action-restore" data-change-ids="${idsAttr}" title="恢复此行到表尾"><i class="fa-solid fa-undo"></i></button>
                                <button type="button" class="acu-change-action-btn acu-action-view-deleted" data-change-ids="${idsAttr}" title="查看已删内容"><i class="fa-solid fa-eye"></i></button>
                            </div>
                        </div>
                    `;
                }

                if (entry.kind === 'cell_modified') {
                    const isOptionTable = tableName.includes('选项');
                    const fieldDisplay = isOptionTable ? `${tableName}.${c.header}` : `${c.title}.${c.header}`;
                    const oldShort = truncateShort(c.oldValue, 15);
                    const newShort = truncateShort(c.newValue, 15);
                    return `
                        <div class="acu-change-item acu-change-modified" data-change-ids="${idsAttr}" data-change-kind="cell_modified" data-table="${escapeAttr(tableName)}">
                            <span class="acu-change-badge acu-badge-modified">更</span>
                            <span class="acu-change-field" title="${escapeAttr(fieldDisplay)}">${escapeHtml(fieldDisplay)}</span>
                            <span class="acu-change-diff" title="${escapeAttr(`${c.oldValue || '(空)'} → ${c.newValue || '(空)'}`)}">
                                <span class="acu-diff-old">${escapeHtml(oldShort)}</span>
                                <span class="acu-diff-arrow">→</span>
                                <span class="acu-diff-new">${escapeHtml(newShort)}</span>
                            </span>
                            <div class="acu-change-actions">
                                <button type="button" class="acu-change-action-btn acu-action-accept" data-change-ids="${idsAttr}" title="接受"><i class="fa-solid fa-check"></i></button>
                                <button type="button" class="acu-change-action-btn acu-action-reject" data-change-ids="${idsAttr}" title="拒绝（还原旧值）"><i class="fa-solid fa-rotate-left"></i></button>
                                <button type="button" class="acu-change-action-btn acu-action-edit" data-change-ids="${idsAttr}" title="对比与编辑"><i class="fa-solid fa-pen"></i></button>
                                <button type="button" class="acu-change-action-btn acu-action-delete-row" data-change-ids="${idsAttr}" title="直接删除此行"><i class="fa-solid fa-trash"></i></button>
                            </div>
                        </div>
                    `;
                }

                // row_modified：同行多字段修改紧凑展示
                const fieldCount = entry.items.length;
                const fieldNames = entry.items.slice(0, 2).map(i => i.header).join('、');
                const moreText = fieldCount > 2 ? ` 等${fieldCount}项` : '';
                return `
                    <div class="acu-change-item acu-change-modified" data-change-ids="${idsAttr}" data-change-kind="row_modified" data-table="${escapeAttr(tableName)}">
                        <span class="acu-change-badge acu-badge-modified">更</span>
                        <span class="acu-change-title" title="${escapeAttr(c.title)}">${escapeHtml(c.title)}</span>
                        <span class="acu-change-field-count">${escapeHtml(fieldNames)}${escapeHtml(moreText)}</span>
                        <div class="acu-change-actions">
                            <button type="button" class="acu-change-action-btn acu-action-accept" data-change-ids="${idsAttr}" title="接受此行全部修改"><i class="fa-solid fa-check"></i></button>
                            <button type="button" class="acu-change-action-btn acu-action-reject" data-change-ids="${idsAttr}" title="还原此行全部修改"><i class="fa-solid fa-rotate-left"></i></button>
                            <button type="button" class="acu-change-action-btn acu-action-edit" data-change-ids="${idsAttr}" title="逐项对比与编辑"><i class="fa-solid fa-pen"></i></button>
                            <button type="button" class="acu-change-action-btn acu-action-delete-row" data-change-ids="${idsAttr}" title="直接删除此行"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                `;
            }).join('');

            return `
                <div class="acu-changes-group ${isCollapsed ? 'collapsed' : ''}" data-group-table="${escapeAttr(tableName)}">
                    <div class="acu-changes-group-header" data-group-toggle="${escapeAttr(tableName)}">
                        <i class="fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'} acu-collapse-icon"></i>
                        <i class="fa-solid ${escapeAttr(tIcon)} acu-changes-group-icon"></i>
                        <span class="acu-changes-group-name" title="${escapeAttr(tableName)}">${escapeHtml(tableName)}</span>
                        <span class="acu-changes-count">${entries.length}</span>
                    </div>
                    <div class="acu-changes-group-body" ${isCollapsed ? 'hidden' : ''}>
                        ${itemsHtml}
                    </div>
                </div>
            `;
        }).join('');

        bodyHtml = `<div class="acu-changes-list">${groupCardsHtml}</div>`;
    }

    return `
        <div class="acu-panel-header">
            <div class="acu-panel-title">
                <div class="acu-title-main">
                    <i class="fa-solid fa-code-compare"></i>
                    <span class="acu-title-text">完整审核</span>
                </div>
                <div class="acu-title-sub">共 ${all.length} 处变更</div>
            </div>
            <div class="acu-header-actions acu-table-header-actions">
                <div class="acu-table-action-set">
                    ${all.length > 0 ? `
                        <button type="button" class="acu-changes-batch-btn acu-batch-accept" id="acu-btn-approve-all-changes" title="接受全部变更" aria-label="接受全部变更">
                            <i class="fa-solid fa-check-double"></i>
                        </button>
                        <button type="button" class="acu-changes-batch-btn acu-batch-reject" id="acu-btn-reject-all-changes" title="拒绝全部变更（全部还原）" aria-label="拒绝全部变更">
                            <i class="fa-solid fa-rotate-left"></i>
                        </button>
                    ` : ''}
                    <div class="acu-search-wrapper">
                        <i class="fa-solid fa-search acu-search-icon"></i>
                        <input type="text" class="acu-search-input" id="acu-changes-search-input" placeholder="筛选变更..." value="${escapeAttr(searchTerm || '')}" />
                    </div>
                </div>
                <div class="acu-panel-control-set">
                    <button type="button" class="acu-view-btn" id="acu-btn-refresh" title="刷新数据">
                        <i class="fa-solid fa-sync-alt"></i>
                    </button>
                    <div class="acu-height-control">
                        <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${TAB_CHANGES}" title="拖动调整高度 (双击顶栏重置)"></i>
                    </div>
                    <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
        </div>
        <div class="${contentCls}">
            ${bodyHtml}
        </div>
    `;
}

/**
 * 骰子前端同款「变更对比编辑弹窗」（快照旧值 ↓ 当前值可编辑），严格遵守表锁与安全 .val() 赋值
 */
export function showChangeCompareEditModal(
    changeItems,
    { table, api, onSaved, onDeleteRow, onRestoreDeleted, onAcceptDeleted } = {}
) {
    const $ = getJQ();
    const doc = getHostDocument();
    if (!$ || !doc) return;
    const list = Array.isArray(changeItems) ? changeItems.filter(Boolean) : [];
    if (list.length === 0) return;

    $('.acu-change-edit-overlay').remove();
    const config = getConfig();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const primary = list[0];

    // 已删除行：展示原快照只读详情，并支持一键恢复或接受删除
    if (primary.type === 'row_deleted') {
        const deletedFields = Array.isArray(primary.fields) && primary.fields.length > 0
            ? primary.fields
            : Object.entries(primary.rowObj || {}).map(([header, value], idx) => ({
                colIdx: idx + 1,
                header,
                value,
            }));
        const blocksHtml = deletedFields.length > 0
            ? deletedFields.map(f => `
                <div class="acu-diff-field-wrap">
                    <div class="acu-diff-field-caption"><i class="fa-solid fa-tag"></i> ${escapeHtml(f.header)}</div>
                    <div class="acu-diff-section acu-diff-old-section">
                        <div class="acu-diff-label"><i class="fa-solid fa-trash-can"></i> 已删除的原记录内容</div>
                        <div class="acu-diff-readonly">${escapeHtml(f.value || '（空）')}</div>
                    </div>
                </div>
            `).join('')
            : '<div class="acu-empty-state"><span>该已删除记录暂无字段详情</span></div>';

        const $delOverlay = $(`
            <div class="acu-edit-overlay acu-sub-overlay acu-change-edit-overlay ${ROOT_CLASS} ${themeCls}">
                <div class="acu-edit-dialog ${themeCls}" role="dialog" aria-modal="true" style="width:min(94vw, 520px);">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-change-badge acu-badge-deleted">删</span>
                            <span>${escapeHtml(primary.tableName)} · ${escapeHtml(primary.title)}</span>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-ce-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="acu-edit-body">
                        ${blocksHtml}
                    </div>
                    <div class="acu-dialog-btns">
                        <button type="button" class="acu-dialog-btn acu-dialog-btn-left" id="acu-ce-cancel">关闭</button>
                        ${typeof onAcceptDeleted === 'function' ? '<button type="button" class="acu-dialog-btn" id="acu-ce-accept-del"><i class="fa-solid fa-check"></i> 接受删除</button>' : ''}
                        ${typeof onRestoreDeleted === 'function' ? '<button type="button" class="acu-dialog-btn acu-btn-confirm" id="acu-ce-restore-del"><i class="fa-solid fa-undo"></i> 恢复此行</button>' : ''}
                    </div>
                </div>
            </div>
        `.trim());

        $('body').append($delOverlay);
        const closeDel = () => $delOverlay.remove();
        $delOverlay.find('#acu-ce-close, #acu-ce-cancel').on('click', closeDel);
        $delOverlay.on('click', e => {
            if ($(e.target).hasClass('acu-change-edit-overlay')) closeDel();
        });
        $delOverlay.find('#acu-ce-accept-del').on('click', () => {
            closeDel();
            if (typeof onAcceptDeleted === 'function') onAcceptDeleted(list);
        });
        $delOverlay.find('#acu-ce-restore-del').on('click', async () => {
            closeDel();
            if (typeof onRestoreDeleted === 'function') await onRestoreDeleted(list);
        });
        return;
    }

    const fieldsToEdit = primary.type === 'row_added'
        ? (primary.fields || []).map(f => ({
            colIdx: f.colIdx,
            header: f.header,
            oldValue: '',
            newValue: f.value,
            hasOld: false,
            rowId: primary.rowId,
        }))
        : list.filter(i => i.type === 'cell_modified').map(i => ({
            colIdx: i.colIdx,
            header: i.header,
            oldValue: i.oldValue || '',
            newValue: i.newValue || '',
            hasOld: true,
            rowId: i.rowId,
        }));

    if (fieldsToEdit.length === 0) {
        showToast('info', '该变更条目暂无可编辑字段');
        return;
    }

    const blocksHtml = fieldsToEdit.map((f, idx) => `
        <div class="acu-diff-field-wrap" data-diff-idx="${idx}">
            <div class="acu-diff-field-caption"><i class="fa-solid fa-tag"></i> ${escapeHtml(f.header)}</div>
            ${f.hasOld ? `
                <div class="acu-diff-section acu-diff-old-section">
                    <div class="acu-diff-label"><i class="fa-solid fa-clock-rotate-left"></i> 原始值（快照）</div>
                    <div class="acu-diff-readonly">${escapeHtml(f.oldValue || '（空）')}</div>
                </div>
                <div class="acu-diff-arrow-down"><i class="fa-solid fa-arrow-down"></i></div>
            ` : ''}
            <div class="acu-diff-section acu-diff-new-section">
                <div class="acu-diff-label"><i class="fa-solid fa-pen"></i> ${f.hasOld ? '当前值（可编辑）' : '内容（可编辑）'}</div>
                <textarea class="acu-edit-textarea acu-diff-edit-input" data-diff-idx="${idx}" rows="3" spellcheck="false"></textarea>
            </div>
        </div>
    `).join('');

    const $overlay = $(`
        <div class="acu-edit-overlay acu-sub-overlay acu-change-edit-overlay ${ROOT_CLASS} ${themeCls}">
            <div class="acu-edit-dialog ${themeCls}" role="dialog" aria-modal="true" style="width:min(94vw, 520px);">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-code-compare"></i></span>
                        <span>${escapeHtml(primary.tableName)} · ${escapeHtml(primary.title)}</span>
                    </div>
                    <button type="button" class="acu-close-btn" id="acu-ce-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                </div>
                <div class="acu-edit-body">
                    ${blocksHtml}
                </div>
                <div class="acu-dialog-btns">
                    ${typeof onDeleteRow === 'function' ? '<button type="button" class="acu-dialog-btn acu-btn-danger acu-dialog-btn-left" id="acu-ce-delete-row"><i class="fa-solid fa-trash"></i> 删除此行</button>' : ''}
                    <button type="button" class="acu-dialog-btn" id="acu-ce-cancel">取消</button>
                    <button type="button" class="acu-dialog-btn acu-btn-confirm" id="acu-ce-save"><i class="fa-solid fa-check"></i> 保存修改</button>
                </div>
            </div>
        </div>
    `.trim());

    $('body').append($overlay);
    // 安全通过 .val() 填充初始文本，杜绝 </textarea> 闭合注入
    fieldsToEdit.forEach((f, idx) => {
        $overlay.find(`.acu-diff-edit-input[data-diff-idx="${idx}"]`).val(f.newValue);
    });

    const close = () => $overlay.remove();
    $overlay.find('#acu-ce-close, #acu-ce-cancel').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-change-edit-overlay')) close();
    });
    $overlay.find('#acu-ce-delete-row').on('click', async () => {
        close();
        if (typeof onDeleteRow === 'function') await onDeleteRow(primary);
    });

    $overlay.find('#acu-ce-save').on('click', async function () {
        if (!api || !table) {
            showToast('error', '无法定位目标表格');
            return;
        }
        const row = table.rows.find(r => String(r.rowId) === String(primary.rowId));
        if (!row) {
            showToast('error', '目标行已不存在');
            return;
        }
        const $btn = $(this);
        $btn.prop('disabled', true);
        let updated = 0;
        let skipped = 0;
        try {
            const dirtyEdits = [];
            for (let idx = 0; idx < fieldsToEdit.length; idx++) {
                const f = fieldsToEdit[idx];
                const nextVal = String($overlay.find(`.acu-diff-edit-input[data-diff-idx="${idx}"]`).val() ?? '');
                if (nextVal === f.newValue) continue;
                if (isCellLocked(table, row.dataRowIdx, f.colIdx)) {
                    skipped++;
                    continue;
                }
                dirtyEdits.push({ field: f, nextVal });
            }

            if (dirtyEdits.length > 1 && typeof api.updateRow === 'function') {
                const updateObj = {};
                for (const item of dirtyEdits) {
                    updateObj[item.field.header] = item.nextVal;
                }
                const rowRes = await crudService.updateRow(api, {
                    table,
                    tableName: primary.tableName,
                    dataRowIdx: row.dataRowIdx,
                    updateObj,
                });
                if (rowRes.ok) {
                    updated = dirtyEdits.length;
                } else {
                    for (const item of dirtyEdits) {
                        const res = await crudService.updateCell(api, {
                            table,
                            tableName: primary.tableName,
                            dataRowIdx: row.dataRowIdx,
                            contentColIdx: item.field.colIdx,
                            headerName: item.field.header,
                            newValue: item.nextVal,
                            silent: true,
                        });
                        if (res.ok) updated++;
                        else skipped++;
                    }
                    if (updated > 0) await crudService.refreshWorldbook(api);
                }
            } else {
                const useSilent = dirtyEdits.length > 1;
                for (const item of dirtyEdits) {
                    const res = await crudService.updateCell(api, {
                        table,
                        tableName: primary.tableName,
                        dataRowIdx: row.dataRowIdx,
                        contentColIdx: item.field.colIdx,
                        headerName: item.field.header,
                        newValue: item.nextVal,
                        silent: useSilent,
                    });
                    if (res.ok) updated++;
                    else skipped++;
                }
                if (useSilent && updated > 0) await crudService.refreshWorldbook(api);
            }
            close();
            if (updated > 0) {
                const note = skipped > 0 ? `（跳过 ${skipped} 处锁定格）` : '';
                showToast('success', `已保存 ${updated} 处修改${note}`);
                if (typeof onSaved === 'function') onSaved();
            } else if (skipped > 0) {
                showToast('warning', `目标单元格已锁定，未修改`);
            } else {
                showToast('info', '内容未变化');
            }
        } finally {
            $btn.prop('disabled', false);
        }
    });
}

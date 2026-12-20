/**
 * 变更审核面板（更新审核）：
 * 1. 基于当前快照与最新表数据，按稳定 row_id 精确列出：新增行、修改单元格（旧值 → 新值）与删除行
 * 2. 同行多处修改自动聚合成单张卡片（按表分组、支持按表筛选 + 类型筛选 + 搜索），告别重复标题刷屏
 * 3. 支持清爽的双行 Diff 展示、单字段精确还原、整行一键还原、跳转定位到源表、全部通过
 * 4. 还原操作严格走 2.2+ 增量 CRUD 且遵守表锁（零 importTableAsJson 危险降级）
 */

import { TAB_CHANGES } from './constants.js';
import { crudService, isCellLocked, isRowDeleteBlockedByLock } from './data.js';
import {
    escapeAttr,
    escapeHtml,
    escapeHtmlWithLineBreaks,
    getIconForTableName,
    normalizeCellValue,
} from './utils.js';

function getRowTitleFromArray(rowArr, headers) {
    if (!Array.isArray(rowArr)) return '未命名';
    for (let c = 1; c < rowArr.length; c++) {
        const val = normalizeCellValue(rowArr[c]).trim();
        if (val && val !== 'auto_merged') {
            return val.length > 48 ? `${val.slice(0, 48)}…` : val;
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
        const rowId = row[0] !== null && row[0] !== undefined && String(row[0]) !== ''
            ? String(row[0])
            : `__idx_${r - 1}`;
        map.set(rowId, { row, dataRowIdx: r - 1 });
    }
    return map;
}

/**
 * 计算详细变更列表（用于「更新审核」面板与导航角标计数）
 */
export function collectDetailedChanges(prevRaw, currRaw) {
    const changes = [];
    if (!prevRaw || !currRaw || typeof currRaw !== 'object') return changes;

    const allSheetKeys = new Set([
        ...Object.keys(currRaw).filter(k => k.startsWith('sheet_')),
        ...Object.keys(prevRaw).filter(k => k.startsWith('sheet_')),
    ]);

    for (const sheetKey of allSheetKeys) {
        const currSheet = currRaw[sheetKey];
        const prevSheet = prevRaw[sheetKey];
        const currContent = Array.isArray(currSheet?.content) ? currSheet.content : null;
        const prevContent = Array.isArray(prevSheet?.content) ? prevSheet.content : null;
        if (!currContent && !prevContent) continue;

        const headers = (currContent && currContent[0]) || (prevContent && prevContent[0]) || [];
        const tableName = String(currSheet?.name || prevSheet?.name || sheetKey);
        const prevMap = buildRowMapById(prevContent);
        const currMap = buildRowMapById(currContent);

        // 新增行 & 单元格修改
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
            const maxCols = Math.max(currRow.length, prevRow.length);
            for (let c = 1; c < maxCols; c++) {
                const oldVal = normalizeCellValue(prevRow[c]);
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
                        header: normalizeCellValue(headers[c]) || `列${c}`,
                        title,
                        oldValue: oldVal,
                        newValue: newVal,
                    });
                }
            }
        }

        // 删除行
        for (const [rowId, { row: prevRow, dataRowIdx }] of prevMap.entries()) {
            if (currMap.has(rowId)) continue;
            const title = getRowTitleFromArray(prevRow, headers);
            const rowObj = {};
            const fields = [];
            for (let c = 1; c < prevRow.length; c++) {
                const h = normalizeCellValue(headers[c]).trim();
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

    return changes;
}

/**
 * 还原单条变更（严格遵循 2.2+ 表锁与增量 CRUD）
 */
export async function revertSingleChange(api, change, tablesByKey) {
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
        }]);
        return res.deleted > 0
            ? { ok: true }
            : { ok: false, message: res.message || '撤回新增行失败' };
    }

    if (change.type === 'row_deleted') {
        return crudService.insertRow(api, {
            tableName: change.tableName,
            dataObj: change.rowObj || {},
        });
    }

    return { ok: false, message: '未知变更类型' };
}

/**
 * 批量还原同一行内的多条字段修改（严格遵守锁检查）
 */
export async function revertChangeBatch(api, changes, tablesByKey) {
    const list = Array.isArray(changes) ? changes : [];
    let reverted = 0;
    let skipped = 0;
    let lastError = '';
    for (const item of list) {
        const res = await revertSingleChange(api, item, tablesByKey);
        if (res.ok) reverted++;
        else {
            skipped++;
            if (res.message) lastError = res.message;
        }
    }
    return {
        ok: reverted > 0,
        reverted,
        skipped,
        message: lastError,
    };
}

function groupChangesByRow(filteredChanges) {
    const groups = [];
    const modGroupMap = new Map();

    for (const c of filteredChanges) {
        if (c.type === 'cell_modified') {
            const gKey = `${c.sheetKey}::${c.rowId}`;
            let grp = modGroupMap.get(gKey);
            if (!grp) {
                grp = {
                    kind: 'cell_modified',
                    sheetKey: c.sheetKey,
                    tableName: c.tableName,
                    rowId: c.rowId,
                    title: c.title,
                    items: [],
                };
                modGroupMap.set(gKey, grp);
                groups.push(grp);
            }
            grp.items.push(c);
        } else {
            groups.push({
                kind: c.type,
                sheetKey: c.sheetKey,
                tableName: c.tableName,
                rowId: c.rowId,
                title: c.title,
                items: [c],
            });
        }
    }
    return groups;
}

export function renderChangesPanelHtml(
    changes,
    {
        filterType = 'all',
        filterTable = '',
        searchTerm = '',
    } = {}
) {
    const all = Array.isArray(changes) ? changes : [];
    const countAdd = all.filter(c => c.type === 'row_added').length;
    const countMod = all.filter(c => c.type === 'cell_modified').length;
    const countDel = all.filter(c => c.type === 'row_deleted').length;
    const normalizedSearch = String(searchTerm || '').trim().toLowerCase();

    const tableCounts = new Map();
    for (const c of all) {
        const tn = String(c.tableName || '');
        if (!tn) continue;
        tableCounts.set(tn, (tableCounts.get(tn) || 0) + 1);
    }
    const activeTableFilter = filterTable && tableCounts.has(filterTable) ? filterTable : '';

    const filtered = all.filter(c => {
        if (filterType !== 'all' && c.type !== filterType) return false;
        if (activeTableFilter && c.tableName !== activeTableFilter) return false;
        if (!normalizedSearch) return true;
        const hay = [
            c.tableName,
            c.title,
            c.header || '',
            c.oldValue || '',
            c.newValue || '',
            ...(c.fields || []).map(f => `${f.header} ${f.value}`),
        ].join(' ').toLowerCase();
        return hay.includes(normalizedSearch);
    });

    const grouped = groupChangesByRow(filtered);

    const tableChipsHtml = tableCounts.size > 1
        ? `
            <span class="acu-change-filter-sep"></span>
            <button type="button" class="acu-fav-filter-chip ${!activeTableFilter ? 'active' : ''}" data-change-table="">全部表</button>
            ${[...tableCounts.entries()].map(([tName, cnt]) => `
                <button type="button" class="acu-fav-filter-chip ${activeTableFilter === tName ? 'active' : ''}" data-change-table="${escapeAttr(tName)}">
                    <i class="fa-solid ${escapeAttr(getIconForTableName(tName))}"></i> ${escapeHtml(tName)} (${cnt})
                </button>
            `).join('')}
        `
        : '';

    const filterBarHtml = `
        <div class="acu-fav-tag-bar acu-changes-filter-bar">
            <button type="button" class="acu-fav-filter-chip ${filterType === 'all' ? 'active' : ''}" data-change-filter="all">全部 (${all.length})</button>
            ${countAdd > 0 || filterType === 'row_added' ? `<button type="button" class="acu-fav-filter-chip ${filterType === 'row_added' ? 'active' : ''}" data-change-filter="row_added">新增 (${countAdd})</button>` : ''}
            ${countMod > 0 || filterType === 'cell_modified' ? `<button type="button" class="acu-fav-filter-chip ${filterType === 'cell_modified' ? 'active' : ''}" data-change-filter="cell_modified">修改 (${countMod})</button>` : ''}
            ${countDel > 0 || filterType === 'row_deleted' ? `<button type="button" class="acu-fav-filter-chip ${filterType === 'row_deleted' ? 'active' : ''}" data-change-filter="row_deleted">删除 (${countDel})</button>` : ''}
            ${tableChipsHtml}
            ${all.length > 0 ? `
                <button type="button" class="acu-change-approve-pill" id="acu-btn-approve-all-changes" title="确认全部变更并刷新基准快照">
                    <i class="fa-solid fa-check-double"></i> 全部通过
                </button>
            ` : ''}
        </div>
    `;

    const listHtml = grouped.length > 0
        ? grouped.map(group => {
            const typeMeta = group.kind === 'row_added'
                ? { label: '新增行', cls: 'is-add', icon: 'fa-plus' }
                : (group.kind === 'row_deleted'
                    ? { label: '已删除', cls: 'is-del', icon: 'fa-trash-can' }
                    : { label: '已修改', cls: 'is-mod', icon: 'fa-pen' });
            const tIcon = getIconForTableName(group.tableName);
            const firstItem = group.items[0];
            const isMultiFieldMod = group.kind === 'cell_modified' && group.items.length > 1;

            let detailHtml = '';
            if (group.kind === 'cell_modified') {
                detailHtml = group.items.map(c => `
                    <div class="acu-change-field-block" data-change-id="${escapeAttr(c.id)}">
                        <div class="acu-change-field-head">
                            <span class="acu-change-field-name">${escapeHtml(c.header)}</span>
                            <button type="button" class="acu-change-revert-btn acu-change-revert-mini" data-change-id="${escapeAttr(c.id)}" title="还原「${escapeAttr(c.header)}」">
                                <i class="fa-solid fa-rotate-left"></i> 还原
                            </button>
                        </div>
                        <div class="acu-change-diff-stack">
                            <div class="acu-change-diff-line is-old">
                                <span class="acu-change-diff-sign">−</span>
                                <span class="acu-change-diff-text">${escapeHtmlWithLineBreaks(c.oldValue || '（空）')}</span>
                            </div>
                            <div class="acu-change-diff-line is-new">
                                <span class="acu-change-diff-sign">+</span>
                                <span class="acu-change-diff-text">${escapeHtmlWithLineBreaks(c.newValue || '（空）')}</span>
                            </div>
                        </div>
                    </div>
                `).join('');
            } else {
                detailHtml = (firstItem.fields || []).slice(0, 8).map(f => `
                    <div class="acu-change-kv-line">
                        <span class="acu-change-field-name">${escapeHtml(f.header)}</span>
                        <span class="acu-change-kv-text">${escapeHtmlWithLineBreaks(f.value)}</span>
                    </div>
                `).join('') || '<div class="acu-empty-hint">无字段内容</div>';
            }

            const headRevertBtn = isMultiFieldMod
                ? `<button type="button" class="acu-change-revert-group-btn" data-change-ids="${escapeAttr(group.items.map(i => i.id).join('||'))}" title="还原此行全部 ${group.items.length} 处修改"><i class="fa-solid fa-rotate-left"></i> 整行还原</button>`
                : (group.kind !== 'cell_modified'
                    ? `<button type="button" class="acu-change-revert-btn" data-change-id="${escapeAttr(firstItem.id)}" title="撤销/还原此条变更"><i class="fa-solid fa-rotate-left"></i> 还原</button>`
                    : '');

            return `
                <div class="acu-change-item ${typeMeta.cls}" data-change-id="${escapeAttr(firstItem.id)}">
                    <div class="acu-change-item-head">
                        <span class="acu-change-type-badge ${typeMeta.cls}">
                            <i class="fa-solid ${typeMeta.icon}"></i> ${typeMeta.label}
                        </span>
                        <span class="acu-change-table-chip">
                            <i class="fa-solid ${escapeAttr(tIcon)}"></i> ${escapeHtml(group.tableName)}
                        </span>
                        <span class="acu-change-row-title" title="${escapeAttr(group.title)}">${escapeHtml(group.title)}</span>
                        ${isMultiFieldMod ? `<span class="acu-change-count-pill">${group.items.length} 处字段</span>` : ''}
                        <div class="acu-change-item-actions">
                            <button type="button" class="acu-fav-mini-btn acu-dash-table-link" data-table="${escapeAttr(group.tableName)}" title="定位到「${escapeAttr(group.tableName)}」">
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </button>
                            ${headRevertBtn}
                        </div>
                    </div>
                    <div class="acu-change-item-body">${detailHtml}</div>
                </div>
            `;
        }).join('')
        : `
            <div class="acu-empty-state">
                <i class="fa-solid fa-circle-check"></i>
                <span>${all.length === 0 ? '当前暂无未审核的表格变更' : '没有符合当前筛选条件的变更条目'}</span>
            </div>
        `;

    return `
        <div class="acu-panel-header">
            <div class="acu-panel-title">
                <div class="acu-title-main">
                    <i class="fa-solid fa-code-compare"></i>
                    <span class="acu-title-text">更新审核</span>
                </div>
                <div class="acu-title-sub">共 ${all.length} 处变更（${grouped.length} 条记录 · 新增 ${countAdd} / 修改 ${countMod} / 删除 ${countDel}）</div>
            </div>
            <div class="acu-header-actions acu-table-header-actions">
                <div class="acu-table-action-set">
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
        ${filterBarHtml}
        <div class="acu-panel-content acu-panel-scroll-y">
            <div class="acu-changes-list">${listHtml}</div>
        </div>
    `;
}

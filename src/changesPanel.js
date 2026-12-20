/**
 * 变更审核面板（基于 row_id 的精细化 Diff 对比、单项还原与一键通过）：
 * 1. 精确列出上次快照以来的全部新增行、修改单元格（旧值 → 新值）与删除行
 * 2. 支持按类型筛选（全部 / 新增 / 修改 / 删除）与关键词搜索
 * 3. 单项「还原」全部走 2.2+ 安全增量 CRUD（updateCell / deleteRow / insertRow），严守表锁绝不调用 importTableAsJson
 * 4. 点击「全部通过」立即将当前状态固化为新基准快照，清零未审核计数
 */

import { TAB_CHANGES } from './constants.js';
import { crudService, isCellLocked, isRowDeleteBlockedByLock } from './data.js';
import { escapeAttr, escapeHtml, escapeHtmlWithLineBreaks, getIconForTableName, normalizeCellValue } from './utils.js';

function indexSheetRowsById(content) {
    const map = new Map();
    if (!Array.isArray(content) || content.length <= 1) return map;
    for (let i = 1; i < content.length; i++) {
        const row = content[i];
        if (!Array.isArray(row)) continue;
        const rowId = String(row[0] ?? `idx_${i}`);
        map.set(rowId, { row, dataRowIdx: i - 1 });
    }
    return map;
}

function getRowTitleFromArray(row, headers) {
    if (!Array.isArray(row)) return '未命名';
    for (let c = 1; c < row.length; c++) {
        const val = normalizeCellValue(row[c]).trim();
        if (val && val !== 'auto_merged') return val;
    }
    return `#${row[0] ?? '?'}`;
}

/**
 * 收集上次快照与当前数据之间的全部细粒度变更条目
 */
export function collectDetailedChanges(prevRaw, currRaw) {
    const changes = [];
    if (!prevRaw || !currRaw || typeof prevRaw !== 'object' || typeof currRaw !== 'object') {
        return changes;
    }

    const sheetKeys = new Set([
        ...Object.keys(prevRaw).filter(k => k.startsWith('sheet_')),
        ...Object.keys(currRaw).filter(k => k.startsWith('sheet_')),
    ]);

    for (const sheetKey of sheetKeys) {
        const prevSheet = prevRaw[sheetKey];
        const currSheet = currRaw[sheetKey];
        const tableName = String(currSheet?.name || prevSheet?.name || sheetKey);
        const currContent = Array.isArray(currSheet?.content) ? currSheet.content : [];
        const prevContent = Array.isArray(prevSheet?.content) ? prevSheet.content : [];
        const headers = currContent[0] || prevContent[0] || [];

        const prevMap = indexSheetRowsById(prevContent);
        const currMap = indexSheetRowsById(currContent);

        // 新增行 & 修改单元格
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
                        value: val,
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

export function renderChangesPanelHtml(
    changes,
    {
        filterType = 'all',
        searchTerm = '',
    } = {}
) {
    const all = Array.isArray(changes) ? changes : [];
    const countAdd = all.filter(c => c.type === 'row_added').length;
    const countMod = all.filter(c => c.type === 'cell_modified').length;
    const countDel = all.filter(c => c.type === 'row_deleted').length;
    const normalizedSearch = String(searchTerm || '').trim().toLowerCase();

    const filtered = all.filter(c => {
        if (filterType !== 'all' && c.type !== filterType) return false;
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

    const filterBarHtml = `
        <div class="acu-fav-tag-bar">
            <button type="button" class="acu-fav-filter-chip ${filterType === 'all' ? 'active' : ''}" data-change-filter="all">全部 (${all.length})</button>
            <button type="button" class="acu-fav-filter-chip ${filterType === 'row_added' ? 'active' : ''}" data-change-filter="row_added">新增 (${countAdd})</button>
            <button type="button" class="acu-fav-filter-chip ${filterType === 'cell_modified' ? 'active' : ''}" data-change-filter="cell_modified">修改 (${countMod})</button>
            <button type="button" class="acu-fav-filter-chip ${filterType === 'row_deleted' ? 'active' : ''}" data-change-filter="row_deleted">删除 (${countDel})</button>
        </div>
    `;

    const listHtml = filtered.length > 0
        ? filtered.map(c => {
            const typeMeta = c.type === 'row_added'
                ? { label: '新增行', cls: 'is-add', icon: 'fa-plus' }
                : (c.type === 'row_deleted'
                    ? { label: '已删除', cls: 'is-del', icon: 'fa-trash-can' }
                    : { label: '已修改', cls: 'is-mod', icon: 'fa-pen' });
            const tIcon = getIconForTableName(c.tableName);

            let detailHtml = '';
            if (c.type === 'cell_modified') {
                detailHtml = `
                    <div class="acu-change-diff-row">
                        <span class="acu-change-field-name">${escapeHtml(c.header)}</span>
                        <div class="acu-change-diff-vals">
                            <span class="acu-change-old">${escapeHtmlWithLineBreaks(c.oldValue || '（空）')}</span>
                            <i class="fa-solid fa-arrow-right acu-change-arrow"></i>
                            <span class="acu-change-new">${escapeHtmlWithLineBreaks(c.newValue || '（空）')}</span>
                        </div>
                    </div>
                `;
            } else {
                detailHtml = (c.fields || []).slice(0, 6).map(f => `
                    <div class="acu-change-kv-line">
                        <span class="acu-change-field-name">${escapeHtml(f.header)}</span>
                        <span class="acu-change-kv-text">${escapeHtmlWithLineBreaks(f.value)}</span>
                    </div>
                `).join('') || '<div class="acu-empty-hint">无字段内容</div>';
            }

            return `
                <div class="acu-change-item ${typeMeta.cls}" data-change-id="${escapeAttr(c.id)}">
                    <div class="acu-change-item-head">
                        <span class="acu-change-type-badge ${typeMeta.cls}">
                            <i class="fa-solid ${typeMeta.icon}"></i> ${typeMeta.label}
                        </span>
                        <span class="acu-change-table-chip">
                            <i class="fa-solid ${escapeAttr(tIcon)}"></i> ${escapeHtml(c.tableName)}
                        </span>
                        <span class="acu-change-row-title" title="${escapeAttr(c.title)}">${escapeHtml(c.title)}</span>
                        <div class="acu-change-item-actions">
                            <button type="button" class="acu-fav-mini-btn acu-dash-table-link" data-table="${escapeAttr(c.tableName)}" title="定位到「${escapeAttr(c.tableName)}」">
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </button>
                            <button type="button" class="acu-change-revert-btn" data-change-id="${escapeAttr(c.id)}" title="撤销/还原此条变更">
                                <i class="fa-solid fa-rotate-left"></i> 还原
                            </button>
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
                <div class="acu-title-sub">共 ${all.length} 处变更（新增 ${countAdd} / 修改 ${countMod} / 删除 ${countDel}）</div>
            </div>
            <div class="acu-header-actions acu-table-header-actions">
                <div class="acu-table-action-set">
                    ${all.length > 0 ? `
                        <button type="button" class="acu-view-btn active" id="acu-btn-approve-all-changes" title="确认全部变更并刷新基准快照">
                            <i class="fa-solid fa-check-double"></i>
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
        ${filterBarHtml}
        <div class="acu-panel-content">
            <div class="acu-changes-list">${listHtml}</div>
        </div>
    `;
}

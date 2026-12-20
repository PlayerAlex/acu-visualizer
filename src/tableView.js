/**
 * 数据表格面板渲染：卡片网格/单列视图、搜索过滤、分页、Diff 高亮、2.2+ 锁定角标、空表新增行入口
 */

import { isCellLocked, isRowLocked } from './data.js';
import { getReverseOrderTables, getTableStyles } from './storage.js';
import { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } from './utils.js';

/**
 * 构建分页按钮序列
 */
function buildPageRange(currentPage, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
        return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (currentPage >= totalPages - 3) {
        return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
}

export function renderTablePanelHtml(table, state, config) {
    const tableName = table.name;
    const safeTableName = escapeHtml(tableName);
    const attrTableName = escapeAttr(tableName);
    const hasPendingDeletes = state.pendingDeletes.size > 0;

    // 空表状态：仍保留新增行、刷新、调整高度与关闭按钮，彻底解决旧版空表无法新建首行的问题
    if (!table || !table.rows.length) {
        return `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <i class="fa-solid ${escapeAttr(getIconForTableName(tableName))}"></i>
                    <span>${safeTableName}</span>
                    <span class="acu-panel-count">0</span>
                </div>
                <div class="acu-header-actions">
                    <button class="acu-header-btn" id="acu-btn-add-row" data-table="${attrTableName}" title="新增一行">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                    <button class="acu-header-btn acu-height-drag-handle" data-table="${attrTableName}" title="按住拖动调整高度 (双击标题栏重置)">
                        <i class="fa-solid fa-arrows-up-down"></i>
                    </button>
                    <button class="acu-header-btn ${hasPendingDeletes ? 'acu-btn-save-mode' : ''}" id="acu-btn-refresh" title="${hasPendingDeletes ? '保存待删除行' : '刷新数据'}">
                        <i class="fa-solid ${hasPendingDeletes ? 'fa-save' : 'fa-sync-alt'}"></i>
                    </button>
                    <button class="acu-header-btn" id="acu-btn-close" title="关闭">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="acu-panel-content">
                <div style="text-align:center; color:var(--acu-text-sub); padding:28px 16px; font-size:13px;">
                    暂无数据，点击右上角 <i class="fa-solid fa-plus"></i> 可直接新增记录
                </div>
            </div>
        `;
    }

    const headers = table.headers;
    const codeIdx = headers.findIndex((h, idx) => idx > 0 && h && (String(h).includes('编码') || String(h).includes('索引')));
    const titleColIndex = codeIdx > 0 ? codeIdx : (table.visibleColIndices[0] || 1);

    const itemsPerPage = Math.max(1, Number(config.itemsPerPage) || 20);
    const savedStyles = getTableStyles();
    const currentStyle = savedStyles[tableName] || 'list';
    const isListMode = currentStyle === 'list';

    const checkRowChanged = row => {
        if (state.diffMap.has(`${table.key}::row::${row.rowId}`)) return true;
        for (const cIdx of table.visibleColIndices) {
            if (state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)) return true;
        }
        return false;
    };

    let processedRows = table.rows.map(row => ({
        row,
        hasChange: checkRowChanged(row),
    }));

    const searchTerm = (state.searchTerm || '').trim().toLowerCase();
    if (searchTerm) {
        processedRows = processedRows.filter(item =>
            table.visibleColIndices.some(cIdx =>
                normalizeCellValue(item.row.cells[cIdx]).toLowerCase().includes(searchTerm)
            )
        );
    }

    const isReversed = getReverseOrderTables().includes(tableName);
    processedRows.sort((a, b) => {
        if (config.highlightNew) {
            if (a.hasChange && !b.hasChange) return -1;
            if (!a.hasChange && b.hasChange) return 1;
        }
        return isReversed
            ? b.row.dataRowIdx - a.row.dataRowIdx
            : a.row.dataRowIdx - b.row.dataRowIdx;
    });

    const totalCount = table.rows.length;
    const displayTotal = processedRows.length;
    const totalPages = Math.max(1, Math.ceil(displayTotal / itemsPerPage));
    if (state.currentPage > totalPages) state.currentPage = 1;
    if (state.currentPage < 1) state.currentPage = 1;

    const startIdx = (state.currentPage - 1) * itemsPerPage;
    const slicedRows = processedRows.slice(startIdx, startIdx + itemsPerPage);

    let selectedCount = 0;
    for (const item of state.pendingDeletes.values()) {
        if (item.sheetKey === table.key) selectedCount++;
    }
    const countLabel = searchTerm ? `${displayTotal}/${totalCount}` : `${totalCount}`;

    let html = `
        <div class="acu-panel-header">
            <div class="acu-panel-title">
                <i class="fa-solid ${escapeAttr(getIconForTableName(tableName))}"></i>
                <span>${safeTableName}</span>
                <span class="acu-panel-count">${escapeHtml(countLabel)}</span>
                ${(state.isMultiSelectMode && selectedCount > 0) ? `<span class="acu-panel-pill">已选 ${selectedCount}</span>` : ''}
            </div>
            <div class="acu-header-actions">
                <button class="acu-header-btn" id="acu-btn-search-toggle" title="搜索" style="${searchTerm ? 'display:none' : ''}">
                    <i class="fa-solid fa-search"></i>
                </button>
                <input type="text" class="acu-search-input" id="acu-search-input" placeholder="搜索..." value="${escapeAttr(state.searchTerm || '')}" style="${searchTerm ? '' : 'display:none'}" />
                <button class="acu-header-btn" id="acu-btn-add-row" data-table="${attrTableName}" title="新增一行">
                    <i class="fa-solid fa-plus"></i>
                </button>
                ${state.isMultiSelectMode
                    ? '<button class="acu-header-btn" id="acu-btn-exit-multiselect" title="退出多选"><i class="fa-solid fa-check-double" style="color:var(--acu-highlight)"></i></button>'
                    : '<button class="acu-header-btn" id="acu-btn-multiselect" title="多选删除"><i class="fa-solid fa-check-square"></i></button>'}
                <button class="acu-header-btn" id="acu-btn-switch-style" data-table="${attrTableName}" title="切换视图 (当前: ${isListMode ? '单列' : '双列'})">
                    <i class="fa-solid ${isListMode ? 'fa-list' : 'fa-th-large'}"></i>
                </button>
                <button class="acu-header-btn acu-height-drag-handle" data-table="${attrTableName}" title="按住拖动调整高度 (双击标题栏重置)">
                    <i class="fa-solid fa-arrows-up-down"></i>
                </button>
                <button class="acu-header-btn ${hasPendingDeletes ? 'acu-btn-save-mode' : ''}" id="acu-btn-refresh" title="${hasPendingDeletes ? '保存待删除行' : '刷新数据'}">
                    <i class="fa-solid ${hasPendingDeletes ? 'fa-save' : 'fa-sync-alt'}"></i>
                </button>
                <button class="acu-header-btn" id="acu-btn-close" title="关闭">
                    <i class="fa-solid fa-times"></i>
                </button>
            </div>
        </div>
        <div class="acu-panel-content">
            <div class="acu-card-grid">
    `;

    if (slicedRows.length === 0) {
        html += `<div style="text-align:center; color:var(--acu-text-sub); padding:28px 16px; width:100%;">未找到匹配 “${escapeHtml(state.searchTerm)}” 的记录</div>`;
    }

    for (const { row } of slicedRows) {
        const realIndex = row.dataRowIdx;
        const deleteKey = `${table.key}::${row.rowId}`;
        const isPendingDelete = state.pendingDeletes.has(deleteKey);
        const rowLocked = isRowLocked(table, realIndex);
        const rawTitle = normalizeCellValue(row.cells[titleColIndex]).trim() || '未命名';
        const showDefaultIndex = titleColIndex === (table.visibleColIndices[0] || 1);
        const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));

        html += `
            <div class="acu-data-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                <div class="acu-card-header">
                    <span class="acu-card-index">
                        ${showDefaultIndex ? `#${realIndex + 1}` : ''}
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                    </span>
                    <span class="acu-cell acu-editable-title ${isRowNew ? 'acu-highlight-changed' : ''}"
                          data-key="${escapeAttr(table.key)}"
                          data-tname="${attrTableName}"
                          data-row="${realIndex}"
                          data-rowid="${escapeAttr(row.rowId)}"
                          data-col="${titleColIndex}"
                          title="点击操作：${escapeAttr(rawTitle)}">${escapeHtml(rawTitle)}</span>
                    <input type="checkbox" class="acu-card-checkbox"
                           data-delete-key="${escapeAttr(deleteKey)}"
                           data-sheet-key="${escapeAttr(table.key)}"
                           data-row-id="${escapeAttr(row.rowId)}"
                           data-tname="${attrTableName}"
                           ${isPendingDelete ? 'checked' : ''}
                           style="${state.isMultiSelectMode ? 'visibility:visible;' : 'visibility:hidden;'}" />
                </div>
                <div class="acu-card-body">
        `;

        let gridHtml = '';
        let fullHtml = '';

        for (const cIdx of table.visibleColIndices) {
            if (cIdx === titleColIndex) continue;
            const headerName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
            const cellText = normalizeCellValue(row.cells[cIdx]);
            const trimmed = cellText.trim();
            if (trimmed === 'auto_merged') continue;

            const cellLocked = isCellLocked(table, realIndex, cIdx);
            const isCellChanged = Boolean(
                config.highlightNew && (
                    isRowNew || state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)
                )
            );
            const highlightCls = isCellChanged ? 'acu-highlight-changed' : '';
            const lockedCls = cellLocked && !rowLocked ? 'acu-cell-locked' : '';
            const lockTag = cellLocked && !rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此单元格/列已锁定"></i>' : '';

            const attrs = `data-key="${escapeAttr(table.key)}" data-tname="${attrTableName}" data-row="${realIndex}" data-rowid="${escapeAttr(row.rowId)}" data-col="${cIdx}"`;
            const safeHeader = escapeHtml(headerName);
            const safeVal = escapeHtml(trimmed);

            if (isListMode) {
                fullHtml += `<div class="acu-cell acu-inline-item ${lockedCls}" ${attrs}><div class="acu-inline-label">${safeHeader}${lockTag}</div><div class="acu-inline-value ${highlightCls}">${safeVal}</div></div>`;
            } else if (codeIdx > 0 || cellText.length > 50) {
                fullHtml += `<div class="acu-cell acu-full-item ${lockedCls}" ${attrs}><div class="acu-full-label">${safeHeader}${lockTag}</div><div class="acu-full-value ${highlightCls}">${safeVal}</div></div>`;
            } else {
                gridHtml += `<div class="acu-cell acu-grid-item ${lockedCls}" ${attrs}><div class="acu-grid-label">${safeHeader}${lockTag}</div><div class="acu-grid-value ${highlightCls}">${safeVal}</div></div>`;
            }
        }

        if (gridHtml) html += `<div class="acu-card-main-grid">${gridHtml}</div>`;
        if (fullHtml) html += `<div class="acu-card-full-area">${fullHtml}</div>`;
        html += '</div></div>';
    }

    html += '</div></div>';

    if (totalPages > 1) {
        const range = buildPageRange(state.currentPage, totalPages);
        const pageBtns = range.map(p => (
            p === '...'
                ? '<span class="acu-page-info">...</span>'
                : `<button class="acu-page-btn ${p === state.currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`
        )).join('');

        html += `
            <div class="acu-panel-footer">
                <button class="acu-page-btn" data-page="${state.currentPage - 1}" ${state.currentPage <= 1 ? 'disabled' : ''}>
                    <i class="fa-solid fa-angle-left"></i>
                </button>
                ${pageBtns}
                <button class="acu-page-btn" data-page="${state.currentPage + 1}" ${state.currentPage >= totalPages ? 'disabled' : ''}>
                    <i class="fa-solid fa-angle-right"></i>
                </button>
            </div>
        `;
    }

    return html;
}

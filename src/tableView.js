/**
 * 数据表格面板渲染（骰子前端 UI 风格）：
 * - 双行左标题（.acu-title-main + .acu-title-sub）与右侧分组幽灵动作条（.acu-table-action-set + .acu-panel-control-set）
 * - 顶栏内置倒序切换、单列/双列切换、胶囊搜索框、新增行、多选删除、高度拖拽与关闭按钮
 * - 选项表特殊化渲染（骰子前端可点击叙事条目面板，支持自定义绑定与原始编辑入口）
 * - 所有数据卡片严格按从左到右前后顺序排列（高亮在原地生效，绝不打乱条目顺序）
 * - 完整保留 2.2+ 表锁角标、row_id 精确变更 Diff 高亮与全量 XSS 转义
 */

import { isCellLocked, isRowLocked } from './data.js';
import {
    buildCharacterRefIndex,
    computeTableBadgeEligibleCols,
    formatCardTitleDisplay,
    isDiceCharPreviewEnabled,
    renderDiceCellContent,
} from './diceCompat.js';
import { createBookmarkLookup } from './favorites.js';
import { renderCustomIconSlotHtml } from './iconPresets.js';
import { extractOptionEntries } from './optionsPanel.js';
import {
    getSpecializationDef,
    renderSpecializedRowsHtml,
    resolveTableSpecialization,
} from './specialize.js';
import { getReverseOrderTables, getTableStyles } from './storage.js';
import {
    escapeAttr,
    escapeHtml,
    escapeHtmlWithLineBreaks,
    getIconForTableName,
    normalizeCellValue,
    normalizeDisplayNewlines,
} from './utils.js';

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

function renderOptionTablePanelHtml(table, state, config) {
    const tableName = table.name;
    const safeTableName = escapeHtml(tableName);
    const attrTableName = escapeAttr(tableName);
    const iconClass = getIconForTableName(tableName);
    const isReversed = getReverseOrderTables().includes(tableName);
    const searchTerm = (state.searchTerm || '').trim().toLowerCase();

    let entries = extractOptionEntries(table).map(entry => {
        const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${entry.rowId}`));
        const isCellChanged = Boolean(
            config.highlightNew && (
                isRowNew || state.diffMap.has(`${table.key}::cell::${entry.rowId}::${entry.colIdx}`)
            )
        );
        return { ...entry, isChanged: isCellChanged };
    });

    const totalCount = entries.length;
    if (searchTerm) {
        entries = entries.filter(item =>
            item.text.toLowerCase().includes(searchTerm) || item.header.toLowerCase().includes(searchTerm)
        );
    }
    if (isReversed) {
        entries = [...entries].reverse();
    }

    const itemsPerPage = Math.max(1, Number(config.itemsPerPage) || 20);
    const displayTotal = entries.length;
    const totalPages = Math.max(1, Math.ceil(displayTotal / itemsPerPage));
    if (state.currentPage > totalPages) state.currentPage = 1;
    if (state.currentPage < 1) state.currentPage = 1;

    const startIdx = (state.currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const sliced = entries.slice(startIdx, endIdx);

    const subText = displayTotal === 0
        ? (searchTerm ? `无匹配选项 (共 ${totalCount} 项)` : '暂无可点击选项')
        : `(${startIdx + 1}-${Math.min(endIdx, displayTotal)} / 共${displayTotal}项${searchTerm ? ` · 筛选自${totalCount}` : ''})`;

    const rowsHtml = sliced.length > 0
        ? sliced.map((item, idx) => {
            const displayIndex = startIdx + idx + 1;
            const normalizedOptText = normalizeDisplayNewlines(item.text);
            const optTextHtml = escapeHtmlWithLineBreaks(item.text);
            return `
                <button type="button" class="acu-opt-btn acu-option-table-row"
                        data-opt-val="${escapeAttr(normalizedOptText)}"
                        data-key="${escapeAttr(table.key)}"
                        data-tname="${attrTableName}"
                        data-row="${item.dataRowIdx}"
                        data-col="${item.colIdx}"
                        title="${escapeAttr(item.header)}">
                    <span class="acu-option-table-index">#${displayIndex}</span>
                    <span class="acu-option-table-text">${item.isChanged ? `<span class="acu-hl-inline">${optTextHtml}</span>` : optTextHtml}</span>
                </button>
            `;
        }).join('')
        : `<div class="acu-option-table-empty">${searchTerm ? `未找到匹配 “${escapeHtml(state.searchTerm)}” 的选项` : '暂无可点击选项'}</div>`;

    let html = `
        <div class="acu-panel-header">
            <div class="acu-panel-title">
                <div class="acu-title-main">
                    <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                    <span class="acu-title-text">${safeTableName}</span>
                </div>
                <div class="acu-title-sub">
                    <span>${escapeHtml(subText)}</span>
                    ${isReversed ? '<span style="color:var(--acu-accent);">↓倒序</span>' : ''}
                </div>
            </div>
            <div class="acu-header-actions acu-table-header-actions">
                <div class="acu-table-action-set">
                    <button type="button" class="acu-view-btn" id="acu-btn-edit-option-row" data-table="${attrTableName}" title="编辑选项表内容">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    ${totalCount > 1 ? `
                        <button type="button" class="acu-view-btn acu-reverse-btn ${isReversed ? 'active' : ''}" data-table="${attrTableName}" data-reversed="${isReversed ? 'true' : 'false'}" title="${isReversed ? '当前：倒序，点击切正序' : '当前：正序，点击切倒序'}">
                            <i class="fa-solid ${isReversed ? 'fa-sort-amount-up' : 'fa-sort-amount-down'}"></i>
                        </button>
                    ` : ''}
                    <div class="acu-search-wrapper">
                        <i class="fa-solid fa-search acu-search-icon"></i>
                        <input type="text" class="acu-search-input" id="acu-search-input" placeholder="搜索选项..." value="${escapeAttr(state.searchTerm || '')}" />
                    </div>
                </div>
                <div class="acu-panel-control-set">
                    <button type="button" class="acu-view-btn" id="acu-btn-refresh" title="刷新数据">
                        <i class="fa-solid fa-sync-alt"></i>
                    </button>
                    <div class="acu-height-control">
                        <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${attrTableName}" title="拖动调整高度 (双击顶栏重置)"></i>
                    </div>
                    <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
        </div>
        <div class="acu-panel-content acu-option-table-content">
            <div class="acu-card-grid acu-option-table-grid">
                <div class="acu-option-panel acu-option-table-panel">
                    ${rowsHtml}
                </div>
            </div>
        </div>
    `;

    if (totalPages > 1) {
        const range = buildPageRange(state.currentPage, totalPages);
        const pageBtns = range.map(p => (
            p === '...'
                ? '<span class="acu-page-info">...</span>'
                : `<button type="button" class="acu-page-btn ${p === state.currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`
        )).join('');

        html += `
            <div class="acu-panel-footer">
                <button type="button" class="acu-page-btn" data-page="${state.currentPage - 1}" ${state.currentPage <= 1 ? 'disabled' : ''}>
                    <i class="fa-solid fa-chevron-left"></i>
                </button>
                ${pageBtns}
                <button type="button" class="acu-page-btn" data-page="${state.currentPage + 1}" ${state.currentPage >= totalPages ? 'disabled' : ''}>
                    <i class="fa-solid fa-chevron-right"></i>
                </button>
            </div>
        `;
    }

    return html;
}

export function renderTablePanelHtml(table, state, config) {
    const specId = table ? resolveTableSpecialization(table.name, config) : 'default';
    const specDef = specId !== 'default' ? getSpecializationDef(specId, config) : null;
    if (table && (specId === 'option' || specDef?.baseLayout === 'option')) {
        return renderOptionTablePanelHtml(table, state, config);
    }

    const tableName = table.name;
    const safeTableName = escapeHtml(tableName);
    const attrTableName = escapeAttr(tableName);
    const iconClass = getIconForTableName(tableName);

    // 空表状态：采用骰子前端 .acu-empty-state，并保留新增行/刷新/高度/关闭控制
    if (!table || !table.rows.length) {
        return `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <div class="acu-title-main">
                        <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                        <span class="acu-title-text">${safeTableName}</span>
                    </div>
                    <div class="acu-title-sub">暂无可浏览条目</div>
                </div>
                <div class="acu-header-actions acu-table-header-actions">
                    <div class="acu-table-action-set">
                        <button type="button" class="acu-view-btn" id="acu-btn-add-row" data-table="${attrTableName}" title="新增一行">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                    <div class="acu-panel-control-set">
                        <button type="button" class="acu-view-btn" id="acu-btn-refresh" title="刷新数据">
                            <i class="fa-solid fa-sync-alt"></i>
                        </button>
                        <div class="acu-height-control">
                            <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${attrTableName}" title="拖动调整高度 (双击顶栏重置)"></i>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="acu-panel-content ${(specDef && (specDef.baseLayout === 'timeline' || specDef.style?.arrangement === 'timeline' || specDef.style?.arrangement === 'full' || specDef.style?.arrangement === 'grid')) ? 'acu-panel-scroll-y' : ''}">
                <div class="acu-empty-state">
                    <i class="fa-regular fa-folder-open"></i>
                    <span>暂无数据，点击右上角「+」可直接新增记录</span>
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
    const isGridMode = currentStyle === 'grid';

    const checkRowChanged = row => {
        if (state.diffMap.has(`${table.key}::row::${row.rowId}`)) return true;
        for (const cIdx of table.visibleColIndices) {
            if (state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)) return true;
        }
        return false;
    };

    const isBookmarkedRow = createBookmarkLookup(table);
    let processedRows = table.rows.map(row => ({
        row,
        hasChange: checkRowChanged(row),
        isBookmarked: isBookmarkedRow(row),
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
        if (a.isBookmarked !== b.isBookmarked) return a.isBookmarked ? -1 : 1;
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
    const endIdx = startIdx + itemsPerPage;
    const slicedRows = processedRows.slice(startIdx, endIdx);

    let selectedCount = 0;
    for (const item of state.pendingDeletes.values()) {
        if (item.sheetKey === table.key) selectedCount++;
    }

    const subText = displayTotal === 0
        ? `无匹配记录 (共 ${totalCount} 项)`
        : `(${startIdx + 1}-${Math.min(endIdx, displayTotal)} / 共${displayTotal}项${searchTerm ? ` · 筛选自${totalCount}` : ''})`;

    let html = `
        <div class="acu-panel-header">
            <div class="acu-panel-title">
                <div class="acu-title-main">
                    <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                    <span class="acu-title-text">${safeTableName}</span>
                </div>
                <div class="acu-title-sub">
                    <span>${escapeHtml(subText)}</span>
                    ${specDef ? `<span class="acu-spec-badge-tag"><i class="fa-solid ${escapeAttr(specDef.icon)}"></i>${escapeHtml(specDef.name)}</span>` : ''}
                    ${isReversed ? '<span style="color:var(--acu-accent);">↓倒序</span>' : ''}
                    ${(state.isMultiSelectMode && selectedCount > 0) ? `<span class="acu-panel-pill">已选 ${selectedCount}</span>` : ''}
                </div>
            </div>
            <div class="acu-header-actions acu-table-header-actions">
                <div class="acu-table-action-set">
                    <button type="button" class="acu-view-btn" id="acu-btn-add-row" data-table="${attrTableName}" title="新增一行">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                    ${state.isMultiSelectMode
                        ? `
                            <button type="button" class="acu-view-btn acu-btn-delete-selected ${selectedCount > 0 ? 'is-ready' : ''}" id="acu-btn-delete-selected" ${selectedCount === 0 ? 'disabled' : ''} title="${selectedCount > 0 ? `直接删除已选中的 ${selectedCount} 行（可在审核中恢复）` : '请先勾选要删除的卡片'}">
                                <i class="fa-solid fa-trash-can"></i>${selectedCount > 0 ? `<span class="acu-del-count">${selectedCount}</span>` : ''}
                            </button>
                            <button type="button" class="acu-view-btn active" id="acu-btn-exit-multiselect" title="退出多选"><i class="fa-solid fa-check-double"></i></button>
                        `
                        : '<button type="button" class="acu-view-btn" id="acu-btn-multiselect" title="多选删除"><i class="fa-solid fa-check-square"></i></button>'}
                    ${totalCount > 1 ? `
                        <button type="button" class="acu-view-btn acu-reverse-btn ${isReversed ? 'active' : ''}" data-table="${attrTableName}" data-reversed="${isReversed ? 'true' : 'false'}" title="${isReversed ? '当前：倒序（新→旧），点击切正序' : '当前：正序（旧→新），点击切倒序'}">
                            <i class="fa-solid ${isReversed ? 'fa-sort-amount-up' : 'fa-sort-amount-down'}"></i>
                        </button>
                    ` : ''}
                    ${specId === 'default' ? `
                        <button type="button" class="acu-view-btn" id="acu-btn-switch-style" data-table="${attrTableName}" title="切换视图 (当前：${isGridMode ? '双列网格' : '单列列表'})">
                            <i class="fa-solid ${isGridMode ? 'fa-th-large' : 'fa-list'}"></i>
                        </button>
                    ` : ''}
                    <div class="acu-search-wrapper">
                        <i class="fa-solid fa-search acu-search-icon"></i>
                        <input type="text" class="acu-search-input" id="acu-search-input" placeholder="搜索全部..." value="${escapeAttr(state.searchTerm || '')}" />
                    </div>
                </div>
                <div class="acu-panel-control-set">
                    <button type="button" class="acu-view-btn" id="acu-btn-refresh" title="刷新数据">
                        <i class="fa-solid fa-sync-alt"></i>
                    </button>
                    <div class="acu-height-control">
                        <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${attrTableName}" title="拖动调整高度 (双击顶栏重置)"></i>
                    </div>
                    <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
        </div>
        <div class="acu-panel-content ${(specDef && (specDef.baseLayout === 'timeline' || specDef.style?.arrangement === 'timeline' || specDef.style?.arrangement === 'full' || specDef.style?.arrangement === 'grid')) ? 'acu-panel-scroll-y' : ''}">
    `;

    const specializedHtml = (slicedRows.length > 0 && specId !== 'default')
        ? renderSpecializedRowsHtml(specId, table, slicedRows, state, config)
        : null;

    if (specializedHtml) {
        html += `${specializedHtml}</div>`;
    } else {
        html += '<div class="acu-card-grid">';

        const charRefIndex = isDiceCharPreviewEnabled(config) ? buildCharacterRefIndex(state.regularTables) : null;
        const badgeEligibleCols = computeTableBadgeEligibleCols(table, config);

        if (slicedRows.length === 0) {
            html += `<div class="acu-empty-state"><i class="fa-solid fa-magnifying-glass"></i><span>未找到匹配 “${escapeHtml(state.searchTerm)}” 的记录</span></div>`;
        }

        for (const { row, isBookmarked } of slicedRows) {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const rawTitle = normalizeCellValue(row.cells[titleColIndex]).trim() || '未命名';
            const displayTitle = formatCardTitleDisplay(tableName, rawTitle, config);
            const showDefaultIndex = titleColIndex === (table.visibleColIndices[0] || 1);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const selfContext = { tableName, dataRowIdx: realIndex };

            const bodyCols = table.visibleColIndices.filter(cIdx => {
                if (cIdx === titleColIndex) return false;
                const trimmed = normalizeCellValue(row.cells[cIdx]).trim();
                return trimmed !== 'auto_merged';
            });

            const preparedBodyCells = [];
            for (const cIdx of bodyCols) {
                const rawHeaderName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
                const cellText = normalizeCellValue(row.cells[cIdx]);
                const trimmed = cellText.trim();
                const rendered = renderDiceCellContent({
                    rawHeaderName,
                    cell: cellText,
                    config,
                    charRefIndex,
                    selfContext,
                    allowHideLabel: true,
                    hideInvalid: true,
                    shortBadgeEligible: badgeEligibleCols.has(cIdx) ? badgeEligibleCols.get(cIdx) : null,
                });
                if (!rendered.shouldRender) continue;
                const hasBreak = normalizeDisplayNewlines(trimmed).includes('\n');
                const isFullWidth = rendered.hideLabel || rendered.isRichBlock || trimmed.length > 42 || hasBreak;
                preparedBodyCells.push({ cIdx, trimmed, rendered, isFullWidth });
            }

            let bodyRowsHtml = '';
            let gridColCount = 0;

            for (let i = 0; i < preparedBodyCells.length; i++) {
                const { cIdx, rendered, isFullWidth } = preparedBodyCells[i];

                const cellLocked = isCellLocked(table, realIndex, cIdx);
                const isCellChanged = Boolean(
                    config.highlightNew && (
                        isRowNew || state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)
                    )
                );
                const highlightCls = isCellChanged ? 'acu-highlight-changed' : '';
                const lockedCls = cellLocked && !rowLocked ? 'acu-cell-locked' : '';
                const lockTag = (cellLocked || rowLocked) ? '<i class="fa-solid fa-lock acu-lock-icon" title="已锁定"></i>' : '';

                let spanFull = false;
                if (isGridMode) {
                    if (isFullWidth || codeIdx > 0) {
                        spanFull = true;
                        gridColCount = 0;
                    } else {
                        gridColCount++;
                        const nextItem = preparedBodyCells[i + 1];
                        const nextIsFull = !nextItem || nextItem.isFullWidth;
                        if (gridColCount % 2 === 1 && nextIsFull) {
                            spanFull = true;
                            gridColCount = 0;
                        }
                    }
                }

                const hideLabelCls = rendered.hideLabel ? 'acu-hide-label' : '';
                const attrs = `data-key="${escapeAttr(table.key)}" data-tname="${attrTableName}" data-row="${realIndex}" data-rowid="${escapeAttr(row.rowId)}" data-col="${cIdx}"`;
                const hasRichChild = rendered.isRichBlock
                    || rendered.contentHtml.includes('acu-badge')
                    || rendered.contentHtml.includes('acu-tag-container')
                    || rendered.contentHtml.includes('acu-num-compound');
                const displayValueHtml = (isCellChanged && !hasRichChild)
                    ? `<span class="acu-hl-inline">${rendered.contentHtml}</span>`
                    : rendered.contentHtml;
                bodyRowsHtml += `
                    <div class="acu-card-row acu-cell ${spanFull ? 'acu-grid-span-full' : ''} ${hideLabelCls} ${lockedCls}" ${attrs}>
                        <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}${lockTag}</span></div>
                        <div class="acu-card-value ${highlightCls}">${displayValueHtml}</div>
                    </div>
                `;
            }

            html += `
                <div class="acu-data-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">已选</div>' : ''}
                    <div class="acu-card-header">
                        ${(showDefaultIndex || rowLocked) ? `<span class="acu-card-index">${showDefaultIndex ? `#${realIndex + 1}` : ''}${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}</span>` : ''}
                        ${renderCustomIconSlotHtml(tableName, rawTitle, { sizeClass: 'sm' })}
                        <span class="acu-cell acu-editable-title ${isRowNew ? 'acu-highlight-changed' : ''}"
                              data-key="${escapeAttr(table.key)}"
                              data-tname="${attrTableName}"
                              data-row="${realIndex}"
                              data-rowid="${escapeAttr(row.rowId)}"
                              data-col="${titleColIndex}"
                              title="点击操作：${escapeAttr(rawTitle)}"><span class="acu-title-inner">${escapeHtml(displayTitle)}</span></span>
                        <button type="button" class="acu-bookmark-btn ${isBookmarked ? 'bookmarked' : ''}"
                                data-sheet-key="${escapeAttr(table.key)}"
                                data-tname="${attrTableName}"
                                data-rowid="${escapeAttr(row.rowId)}"
                                data-title="${escapeAttr(rawTitle)}"
                                title="${isBookmarked ? '取消书签置顶' : '添加书签（置顶到最前）'}">
                            <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
                        </button>
                        ${state.isMultiSelectMode ? `
                            <input type="checkbox" class="acu-card-checkbox"
                                   data-delete-key="${escapeAttr(deleteKey)}"
                                   data-sheet-key="${escapeAttr(table.key)}"
                                   data-row-id="${escapeAttr(row.rowId)}"
                                   data-tname="${attrTableName}"
                                   ${isPendingDelete ? 'checked' : ''} />
                        ` : ''}
                    </div>
                    <div class="acu-card-body ${isGridMode ? 'view-grid' : 'view-list'}">
                        ${bodyRowsHtml || '<div class="acu-empty-hint">无其他字段</div>'}
                    </div>
                </div>
            `;
        }

        html += '</div></div>';
    }

    if (totalPages > 1) {
        const range = buildPageRange(state.currentPage, totalPages);
        const pageBtns = range.map(p => (
            p === '...'
                ? '<span class="acu-page-info">...</span>'
                : `<button type="button" class="acu-page-btn ${p === state.currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`
        )).join('');

        html += `
            <div class="acu-panel-footer">
                <button type="button" class="acu-page-btn" data-page="${state.currentPage - 1}" ${state.currentPage <= 1 ? 'disabled' : ''}>
                    <i class="fa-solid fa-chevron-left"></i>
                </button>
                ${pageBtns}
                <button type="button" class="acu-page-btn" data-page="${state.currentPage + 1}" ${state.currentPage >= totalPages ? 'disabled' : ''}>
                    <i class="fa-solid fa-chevron-right"></i>
                </button>
            </div>
        `;
    }

    return html;
}

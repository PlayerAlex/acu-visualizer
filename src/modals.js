/**
 * 弹窗与交互菜单模块（骰子前端 UI 风格）：
 * - 骰子风格卡片快速预览（.acu-preview-overlay > .acu-data-card）
 * - 单元格上下文菜单（编辑、整行编辑、新增行、2.2+ 锁定/解锁行与单元格、删除/恢复）
 * - 单元格 / 整行 / 新增行编辑弹窗（DOM .val() 设值，彻底杜绝 </textarea> 注入）
 * - 骰子风格 380px 设置弹窗（可折叠分组、分段开关、步进器、内置表格显示/倒序/排序管理、2.2+ 主题同步）
 */

import {
    ACTION_BUTTON_DEFS,
    DEFAULT_ACTION_ORDER,
    EVENT_NS,
    FONTS,
    HIGHLIGHT_COLORS,
    ROOT_CLASS,
    SCRIPT_VERSION,
    SPECIALIZATION_DEFS,
    TAB_DASHBOARD,
    THEMES,
} from './constants.js';
import {
    DASHBOARD_ALL_SLOT_IDS,
    resolveEffectiveDashSlots,
} from './dashboard.js';
import {
    crudService,
    isCellLocked,
    isRowDeleteBlockedByLock,
    isRowLocked,
} from './data.js';
import {
    buildCharacterRefIndex,
    formatCardTitleDisplay,
    isDiceCharPreviewEnabled,
    renderDiceCellContent,
} from './diceCompat.js';
import { getDB, getHostDocument, getHostWindow, getJQ, showToast } from './host.js';
import {
    createDefaultSpecializationsClone,
    getNormalizedSpecializations,
    getSpecializationDef,
    matchSpecializationByKeywords,
    parseKeywordInput,
} from './specialize.js';
import {
    clearLocalFrontendCache,
    getActiveTabState,
    getConfig,
    getDashConfig,
    getHiddenTables,
    getReverseOrderTables,
    getSavedActionOrder,
    getSavedTableOrder,
    getSettingsExpandedGroups,
    getTableStyles,
    saveActionOrder,
    saveConfig,
    saveDashConfig,
    saveHiddenTables,
    saveReverseOrderTables,
    saveSettingsExpandedGroups,
    saveTableOrder,
    saveTableStyles,
} from './storage.js';
import { applyConfigStyles, buildCssVarsObject, cssVarsToInlineStyle } from './styles.js';
import {
    clamp,
    escapeAttr,
    escapeHtml,
    getIconForTableName,
    normalizeCellValue,
} from './utils.js';

function bindEscToClose(closeFn) {
    const $ = getJQ();
    const doc = getHostDocument();
    if (!$ || !doc) return () => {};
    const ns = `${EVENT_NS}_esc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    $(doc).on(`keydown${ns}`, e => {
        if (e.key === 'Escape') {
            e.preventDefault();
            closeFn();
        }
    });
    return () => $(doc).off(`keydown${ns}`);
}

function getOverlayStyleAttr(config) {
    return escapeAttr(cssVarsToInlineStyle(buildCssVarsObject(config)));
}

function renderSegmented(id, label, options, selectedValue) {
    return `
        <div class="acu-setting-segmented" id="${escapeAttr(id)}" role="radiogroup" aria-label="${escapeAttr(label)}">
            ${options.map(opt => {
                const active = String(opt.value) === String(selectedValue);
                return `<button type="button" class="acu-setting-segmented-option ${active ? 'active' : ''}" data-value="${escapeAttr(opt.value)}" role="radio" aria-checked="${active ? 'true' : 'false'}">${escapeHtml(opt.label)}</button>`;
            }).join('')}
        </div>
    `;
}

export function showQuickViewModal(row, table, titleColIdx, allTables = null, opts = {}) {
    const $ = getJQ();
    if (!$ || !row || !table) return;
    const config = getConfig();
    $('.acu-preview-overlay').remove();

    const history = Array.isArray(opts.history) ? opts.history : [];
    const onJumpTable = typeof opts.onJumpTable === 'function' ? opts.onJumpTable : null;

    const headers = table.headers || [];
    const currentStyle = getTableStyles()[table.name] || 'list';
    const isGridMode = currentStyle === 'grid';
    const resolvedTitleCol = (Number.isInteger(titleColIdx) && titleColIdx > 0)
        ? titleColIdx
        : (table.visibleColIndices[0] || 1);
    const rawTitleVal = normalizeCellValue(row.cells[resolvedTitleCol]).trim() || table.name;
    const titleVal = formatCardTitleDisplay(table.name, rawTitleVal, config);
    const charPreviewOn = isDiceCharPreviewEnabled(config);
    const charRefIndex = charPreviewOn && allTables ? buildCharacterRefIndex(allTables) : null;
    const selfContext = { tableName: table.name, dataRowIdx: row.dataRowIdx };

    const bodyCols = table.visibleColIndices.filter(cIdx => {
        const trimmed = normalizeCellValue(row.cells[cIdx]).trim();
        return trimmed !== 'auto_merged';
    });

    const preparedRows = [];
    for (const cIdx of bodyCols) {
        const rawHeaderName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
        const rawCell = normalizeCellValue(row.cells[cIdx]);
        const rendered = renderDiceCellContent({
            rawHeaderName,
            cell: rawCell,
            config,
            charRefIndex,
            selfContext,
            allowHideLabel: true,
            hideInvalid: true,
        });
        if (!rendered.shouldRender) continue;
        const trimmed = rawCell.trim();
        const isFull = rendered.hideLabel || rendered.isRichBlock || trimmed.length > 42 || trimmed.includes('\n');
        preparedRows.push({ rendered, isFull });
    }

    const rowsHtml = preparedRows.map(({ rendered, isFull }, i) => {
        const isLastOdd = isGridMode && i === preparedRows.length - 1 && preparedRows.length % 2 === 1;
        const hideLabelCls = rendered.hideLabel ? 'acu-hide-label' : '';
        return `
            <div class="acu-card-row ${isLastOdd || isFull ? 'acu-grid-span-full' : ''} ${hideLabelCls}" style="cursor:default;">
                <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}</span></div>
                <div class="acu-card-value">${rendered.contentHtml}</div>
            </div>
        `;
    }).join('');

    const backBtnHtml = history.length > 0
        ? '<button type="button" class="acu-card-preview-btn" id="qv-back" title="返回上一张卡片"><i class="fa-solid fa-arrow-left"></i></button>'
        : '';
    const jumpBtnHtml = onJumpTable
        ? `<button type="button" class="acu-card-preview-btn" id="qv-jump-table" title="打开「${escapeAttr(table.name)}」表格"><i class="fa-solid fa-arrow-up-right-from-square"></i></button>`
        : '';

    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const $overlay = $(`
        <div class="acu-preview-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-data-card">
                <div class="acu-card-header">
                    ${backBtnHtml}
                    <span class="acu-card-index"><i class="fa-solid ${escapeAttr(getIconForTableName(table.name))}"></i> ${escapeHtml(table.name)}</span>
                    <span class="acu-editable-title" style="cursor:default;" title="${escapeAttr(rawTitleVal)}">${escapeHtml(titleVal)}</span>
                    <div class="acu-card-preview-actions">
                        ${jumpBtnHtml}
                        <button type="button" class="acu-card-preview-close" id="qv-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>
                <div class="acu-card-body ${isGridMode ? 'view-grid' : 'view-list'}">
                    ${rowsHtml || '<div class="acu-empty-hint">暂无内容</div>'}
                </div>
            </div>
        </div>
    `.trim());
    $('body').append($overlay);

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $overlay.remove();
    };
    unbindEsc = bindEscToClose(close);

    $overlay.find('#qv-back').on('click', () => {
        const prev = history[history.length - 1];
        if (!prev) return;
        unbindEsc();
        showQuickViewModal(prev.row, prev.table, prev.titleColIdx, allTables, {
            history: history.slice(0, -1),
            onJumpTable,
        });
    });
    $overlay.find('#qv-jump-table').on('click', () => {
        close();
        if (onJumpTable) onJumpTable(table.name);
    });
    $overlay.on('click', '.acu-char-ref-link', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (!allTables || !isDiceCharPreviewEnabled(getConfig())) return;
        const refTableName = $(this).attr('data-ref-table');
        const refRowIdx = Number($(this).attr('data-ref-row'));
        const refColAttr = $(this).attr('data-ref-col');
        const refColIdx = refColAttr !== undefined && refColAttr !== '' ? Number(refColAttr) : undefined;
        const targetTable = refTableName && allTables[refTableName];
        const targetRow = targetTable && targetTable.rows[refRowIdx];
        if (targetTable && targetRow) {
            unbindEsc();
            showQuickViewModal(targetRow, targetTable, refColIdx, allTables, {
                history: [...history, { row, table, titleColIdx: resolvedTitleCol }],
                onJumpTable,
            });
        }
    });
    $overlay.find('#qv-close').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-preview-overlay')) close();
    });
}

export function showEditCellModal({ title = '编辑单元格内容', initialValue = '', onSave }) {
    const $ = getJQ();
    if (!$) return;
    const config = getConfig();
    $('.acu-edit-overlay').remove();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;

    const $dialog = $(`
        <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog ${themeCls}">
                <div class="acu-edit-header">
                    <span>${escapeHtml(title)}</span>
                </div>
                <div class="acu-edit-body">
                    <textarea class="acu-edit-textarea" spellcheck="false"></textarea>
                </div>
                <div class="acu-dialog-btns">
                    <button type="button" class="acu-dialog-btn" id="dlg-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                    <button type="button" class="acu-dialog-btn acu-btn-confirm" id="dlg-save" title="Ctrl+Enter 保存"><i class="fa-solid fa-check"></i> 保存</button>
                </div>
            </div>
        </div>
    `.trim());
    const $textarea = $dialog.find('.acu-edit-textarea');
    $textarea.val(initialValue);
    $('body').append($dialog);

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $dialog.remove();
    };
    unbindEsc = bindEscToClose(close);

    const submit = async () => {
        const val = $textarea.val();
        close();
        if (onSave) await onSave(val);
    };

    $dialog.find('#dlg-cancel').on('click', close);
    $dialog.find('#dlg-save').on('click', submit);
    $textarea.on('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            submit();
        }
    });
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });
    $textarea.focus();
}

export function showCardEditModal(table, row, { onSave }) {
    const $ = getJQ();
    if (!$ || !table || !row) return;
    const config = getConfig();
    $('.acu-edit-overlay').remove();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;

    const fieldsHtml = table.visibleColIndices.map(cIdx => {
        const headerName = normalizeCellValue(table.headers[cIdx]) || `列${cIdx}`;
        const locked = isCellLocked(table, row.dataRowIdx, cIdx);
        return `
            <div class="acu-card-edit-field">
                <label class="acu-card-edit-label">
                    <span>${escapeHtml(headerName)}</span>
                    ${locked ? '<i class="fa-solid fa-lock acu-lock-icon" title="该字段已锁定，解锁后才可编辑"></i>' : ''}
                </label>
                <textarea class="acu-card-edit-input" data-col="${cIdx}" data-header="${escapeAttr(headerName)}" spellcheck="false" ${locked ? 'readonly' : ''}></textarea>
            </div>
        `;
    }).join('');

    const $dialog = $(`
        <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog ${themeCls}">
                <div class="acu-edit-header">
                    <span>整体编辑：${escapeHtml(table.name)} (#${row.dataRowIdx + 1})</span>
                </div>
                <div class="acu-edit-body">${fieldsHtml}</div>
                <div class="acu-dialog-btns">
                    <button type="button" class="acu-dialog-btn" id="dlg-card-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                    <button type="button" class="acu-dialog-btn acu-btn-confirm" id="dlg-card-save" title="Ctrl+Enter 保存"><i class="fa-solid fa-check"></i> 保存</button>
                </div>
            </div>
        </div>
    `.trim());
    $('body').append($dialog);

    // 通过 DOM .val() 赋值，彻底避免 HTML/textarea 闭合标签注入
    $dialog.find('.acu-card-edit-input').each(function () {
        const colIdx = Number($(this).data('col'));
        $(this).val(normalizeCellValue(row.cells[colIdx]));
        this.style.height = 'auto';
        this.style.height = `${Math.min(220, Math.max(36, this.scrollHeight + 4))}px`;
    }).on('input', function () {
        this.style.height = 'auto';
        this.style.height = `${Math.min(260, Math.max(36, this.scrollHeight + 4))}px`;
    });

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $dialog.remove();
    };
    unbindEsc = bindEscToClose(close);

    const submit = async () => {
        const updateObj = {};
        $dialog.find('.acu-card-edit-input').each(function () {
            if ($(this).prop('readonly')) return;
            const colIdx = Number($(this).data('col'));
            const headerName = String($(this).data('header') || '');
            const newVal = $(this).val();
            const oldVal = normalizeCellValue(row.cells[colIdx]);
            if (headerName && newVal !== oldVal) {
                updateObj[headerName] = newVal;
            }
        });
        close();
        if (Object.keys(updateObj).length > 0 && onSave) {
            await onSave(updateObj);
        }
    };

    $dialog.find('#dlg-card-cancel').on('click', close);
    $dialog.find('#dlg-card-save').on('click', submit);
    $dialog.on('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            submit();
        }
    });
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });
}

export function showAddRowModal(table, { onSubmit }) {
    const $ = getJQ();
    if (!$ || !table) return;
    const config = getConfig();
    $('.acu-edit-overlay').remove();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;

    const fieldsHtml = table.visibleColIndices.map(cIdx => {
        const headerName = normalizeCellValue(table.headers[cIdx]) || `列${cIdx}`;
        return `
            <div class="acu-card-edit-field">
                <label class="acu-card-edit-label">${escapeHtml(headerName)}</label>
                <textarea class="acu-card-edit-input" data-header="${escapeAttr(headerName)}" rows="1" spellcheck="false" placeholder="输入${escapeAttr(headerName)}..."></textarea>
            </div>
        `;
    }).join('');

    const $dialog = $(`
        <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog ${themeCls}">
                <div class="acu-edit-header">
                    <span><i class="fa-solid fa-plus" style="color:var(--acu-accent); margin-right:6px;"></i>新增记录：${escapeHtml(table.name)}</span>
                </div>
                <div class="acu-edit-body">${fieldsHtml}</div>
                <div class="acu-dialog-btns">
                    <button type="button" class="acu-dialog-btn" id="dlg-add-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                    <button type="button" class="acu-dialog-btn acu-btn-confirm" id="dlg-add-save" title="Ctrl+Enter 提交"><i class="fa-solid fa-check"></i> 新增</button>
                </div>
            </div>
        </div>
    `.trim());
    $('body').append($dialog);

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $dialog.remove();
    };
    unbindEsc = bindEscToClose(close);

    const submit = async () => {
        const dataObj = {};
        $dialog.find('.acu-card-edit-input').each(function () {
            const headerName = String($(this).data('header') || '');
            if (headerName) dataObj[headerName] = $(this).val();
        });
        close();
        if (onSubmit) await onSubmit(dataObj);
    };

    $dialog.find('#dlg-add-cancel').on('click', close);
    $dialog.find('#dlg-add-save').on('click', submit);
    $dialog.on('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            submit();
        }
    });
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });
    $dialog.find('.acu-card-edit-input').first().focus();
}

export function showCellContextMenu(e, _cellEl, { table, row, colIdx, state, actions }) {
    const $ = getJQ();
    const hostWin = getHostWindow();
    if (!$ || !table || !row) return;

    $('.acu-cell-menu, .acu-menu-backdrop').remove();
    const config = getConfig();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const deleteKey = `${table.key}::${row.rowId}`;
    const isPendingDelete = state.pendingDeletes.has(deleteKey);
    const rowLocked = isRowLocked(table, row.dataRowIdx);
    const cellLocked = isCellLocked(table, row.dataRowIdx, colIdx);
    const deleteBlocked = isRowDeleteBlockedByLock(table, row.dataRowIdx);
    const api = getDB();
    const supportsLockApi = Boolean(api && typeof api.toggleTableRowLock === 'function');

    const $backdrop = $('<div class="acu-menu-backdrop"></div>');
    const $menu = $(`
        <div class="acu-cell-menu ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-cell-menu-item ${cellLocked ? 'is-disabled' : ''}" id="acu-fe-act-edit">
                <i class="fa-solid fa-pen"></i><span>${cellLocked ? '已锁定 (不可编辑)' : '编辑内容'}</span>
            </div>
            <div class="acu-cell-menu-item ${rowLocked ? 'is-disabled' : ''}" id="acu-fe-act-edit-card">
                <i class="fa-solid fa-edit"></i><span>${rowLocked ? '整行已锁定' : '整体编辑'}</span>
            </div>
            <div class="acu-cell-menu-item" id="acu-fe-act-insert">
                <i class="fa-solid fa-plus"></i><span>新增一行</span>
            </div>
            ${supportsLockApi ? `
                <div class="acu-cell-menu-sep"></div>
                <div class="acu-cell-menu-item" id="acu-fe-act-lock-cell">
                    <i class="fa-solid ${cellLocked ? 'fa-unlock' : 'fa-lock'}"></i><span>${cellLocked ? '解锁此格' : '锁定此格'}</span>
                </div>
                <div class="acu-cell-menu-item" id="acu-fe-act-lock-row">
                    <i class="fa-solid ${rowLocked ? 'fa-unlock-keyhole' : 'fa-shield-halved'}"></i><span>${rowLocked ? '解锁整行' : '锁定整行'}</span>
                </div>
            ` : ''}
            <div class="acu-cell-menu-sep"></div>
            ${isPendingDelete
                ? '<div class="acu-cell-menu-item" id="acu-fe-act-restore"><i class="fa-solid fa-undo"></i><span>取消删除</span></div>'
                : `<div class="acu-cell-menu-item is-danger ${deleteBlocked ? 'is-disabled' : ''}" id="acu-fe-act-delete"><i class="fa-solid fa-trash"></i><span>${deleteBlocked ? '已锁定 (不可删)' : '标记删除整行'}</span></div>`
            }
            <div class="acu-cell-menu-item is-muted" id="acu-fe-act-close">
                <i class="fa-solid fa-times"></i><span>关闭菜单</span>
            </div>
        </div>
    `.trim());

    $('body').append($backdrop, $menu);

    const mWidth = $menu.outerWidth() || 170;
    const mHeight = $menu.outerHeight() || 220;
    const winW = (hostWin && hostWin.innerWidth) || $(window).width() || 1024;
    const winH = (hostWin && hostWin.innerHeight) || $(window).height() || 768;

    let left = (e.clientX || 100) + 6;
    let top = (e.clientY || 100) + 6;
    if (left + mWidth > winW - 8) left = (e.clientX || 100) - mWidth - 6;
    if (top + mHeight > winH - 8) top = (e.clientY || 100) - mHeight - 6;
    left = Math.max(8, left);
    top = Math.max(8, top);
    $menu.css({ top: `${top}px`, left: `${left}px` });

    let unbindEsc = () => {};
    const closeAll = () => {
        unbindEsc();
        $menu.remove();
        $backdrop.remove();
    };
    unbindEsc = bindEscToClose(closeAll);

    $backdrop.on('click', ev => { ev.stopPropagation(); closeAll(); });
    $menu.find('#acu-fe-act-close').on('click', closeAll);

    $menu.find('#acu-fe-act-edit').on('click', () => {
        closeAll();
        if (cellLocked) {
            showToast('warning', '该单元格或其所在行/列已锁定，请先解锁');
            return;
        }
        const headerName = normalizeCellValue(table.headers[colIdx]) || `列${colIdx}`;
        const rawVal = normalizeCellValue(row.cells[colIdx]);
        showEditCellModal({
            title: `编辑：${table.name} / ${headerName}`,
            initialValue: rawVal,
            onSave: async newVal => {
                if (newVal === rawVal) return;
                await actions.saveCellEdit(table, row, colIdx, headerName, newVal);
            },
        });
    });

    $menu.find('#acu-fe-act-edit-card').on('click', () => {
        closeAll();
        if (rowLocked) {
            showToast('warning', '该行已锁定，请先解锁后再整体编辑');
            return;
        }
        showCardEditModal(table, row, {
            onSave: async updateObj => {
                await actions.saveRowEdit(table, row, updateObj);
            },
        });
    });

    $menu.find('#acu-fe-act-insert').on('click', () => {
        closeAll();
        showAddRowModal(table, {
            onSubmit: async dataObj => {
                await actions.insertNewRow(table, dataObj);
            },
        });
    });

    $menu.find('#acu-fe-act-lock-cell').on('click', () => {
        closeAll();
        const ok = crudService.toggleCellLock(api, table.key, row.dataRowIdx, colIdx);
        if (ok) {
            showToast('info', cellLocked ? '已解锁单元格' : '已锁定单元格');
            actions.refresh(false);
        }
    });

    $menu.find('#acu-fe-act-lock-row').on('click', () => {
        closeAll();
        const ok = crudService.toggleRowLock(api, table.key, row.dataRowIdx);
        if (ok) {
            showToast('info', rowLocked ? '已解锁整行' : '已锁定整行');
            actions.refresh(false);
        }
    });

    $menu.find('#acu-fe-act-delete').on('click', () => {
        closeAll();
        if (deleteBlocked) {
            showToast('warning', '此行已被锁定或包含锁定单元格，无法删除');
            return;
        }
        actions.markPendingDelete(table.key, table.name, row.rowId);
    });

    $menu.find('#acu-fe-act-restore').on('click', () => {
        closeAll();
        actions.unmarkPendingDelete(table.key, row.rowId);
    });
}

export function showDashSlotModal(slotId, tablesByName, orderedNames, { onSaved } = {}) {
    const $ = getJQ();
    if (!$ || !slotId) return;
    $('.acu-edit-overlay').remove();

    const tables = tablesByName && typeof tablesByName === 'object' ? tablesByName : {};
    const tableNames = Array.isArray(orderedNames) && orderedNames.length > 0
        ? orderedNames.filter(n => Boolean(tables[n]))
        : Object.keys(tables);
    const config = getConfig();
    const { slots: effectiveSlots, isAutoGenerated } = resolveEffectiveDashSlots(tables, tableNames, config);
    const currentSlot = effectiveSlots[slotId] || { isEmpty: true };
    const savedRaw = getDashConfig();

    let activeTableName = String(currentSlot.tableName || currentSlot.text || '').trim();
    if (activeTableName && !tables[activeTableName]) {
        const fuzzy = tableNames.find(n => n.includes(activeTableName));
        activeTableName = fuzzy || '';
    }
    const activeRule = currentSlot.rule === 'kv' ? 'kv' : 'capsule';

    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const $dialog = $(`
        <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog acu-settings-dialog ${themeCls}">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-sliders"></i></span>
                        <span>配置卡槽</span>
                    </div>
                    <div class="acu-settings-header-right">
                        <button type="button" class="acu-close-btn" id="dlg-slot-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>
                <div class="acu-edit-body acu-slot-form-body">
                    <div class="acu-slot-field">
                        <label class="acu-slot-label" for="slot-title">显示标题</label>
                        <input type="text" id="slot-title" class="acu-card-edit-input" />
                    </div>
                    <div class="acu-slot-field">
                        <label class="acu-slot-label" for="slot-table">绑定表格</label>
                        <select id="slot-table" class="acu-setting-select acu-slot-select">
                            <option value="">-- 请选择 --</option>
                            ${tableNames.map(n => `<option value="${escapeAttr(n)}" ${n === activeTableName ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="acu-slot-field">
                        <label class="acu-slot-label" for="slot-rule">展示规则</label>
                        <select id="slot-rule" class="acu-setting-select acu-slot-select">
                            <option value="kv" ${activeRule === 'kv' ? 'selected' : ''}>卡片展示</option>
                            <option value="capsule" ${activeRule === 'capsule' ? 'selected' : ''}>表格总览</option>
                        </select>
                    </div>
                    <div id="set-kv-area" class="acu-slot-subarea" hidden>
                        <div class="acu-slot-field">
                            <label class="acu-slot-label" for="slot-kv-card">选择记录</label>
                            <select id="slot-kv-card" class="acu-setting-select acu-slot-select"></select>
                        </div>
                        <div class="acu-slot-field">
                            <label class="acu-slot-label">展示列</label>
                            <div id="slot-kv-cols" class="acu-slot-cols-box"></div>
                        </div>
                    </div>
                    <div id="set-cap-area" class="acu-slot-subarea" hidden>
                        <div class="acu-slot-field">
                            <label class="acu-slot-label" for="slot-cap-col">展示列</label>
                            <select id="slot-cap-col" class="acu-setting-select acu-slot-select"></select>
                        </div>
                        <div class="acu-slot-field">
                            <label class="acu-slot-label" for="slot-cap-cols-count">每行列数</label>
                            <select id="slot-cap-cols-count" class="acu-setting-select acu-slot-select">
                                <option value="0">自动</option>
                                <option value="2">2列（带图标）</option>
                                <option value="3">3列</option>
                                <option value="4">4列</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="acu-dialog-btns acu-slot-dialog-btns">
                    <button type="button" class="acu-dialog-btn" id="dlg-slot-clear"><i class="fa-solid fa-trash-can"></i> 清空此槽</button>
                    <div style="display:flex; gap:8px;">
                        <button type="button" class="acu-dialog-btn" id="dlg-slot-cancel">取消</button>
                        <button type="button" class="acu-dialog-btn acu-btn-confirm" id="dlg-slot-save">保存</button>
                    </div>
                </div>
            </div>
        </div>
    `.trim());

    $dialog.find('#slot-title').val(currentSlot.isEmpty ? '' : (currentSlot.title || ''));
    $('body').append($dialog);

    const refreshDynamicControls = () => {
        const selectedTableName = String($dialog.find('#slot-table').val() || '');
        const rule = String($dialog.find('#slot-rule').val() || 'capsule');
        const table = selectedTableName ? tables[selectedTableName] : null;
        if (!table) {
            $dialog.find('#set-kv-area, #set-cap-area').prop('hidden', true);
            return;
        }

        const headers = table.headers || [];
        const visibleCols = table.visibleColIndices.length > 0
            ? table.visibleColIndices
            : headers.map((_, i) => i).filter(i => i > 0);
        const firstCol = visibleCols[0] || 1;

        const $cardSel = $dialog.find('#slot-kv-card').empty();
        for (const r of table.rows || []) {
            const label = normalizeCellValue(r.cells[firstCol]).trim() || `#${r.dataRowIdx + 1}`;
            const $opt = $('<option></option>').val(label).text(label);
            if (currentSlot.card && String(currentSlot.card).trim() === label) $opt.prop('selected', true);
            $cardSel.append($opt);
        }

        const $colsBox = $dialog.find('#slot-kv-cols').empty();
        const explicitShowCols = Array.isArray(currentSlot.showCols) && currentSlot.showCols.length > 0
            ? currentSlot.showCols.map(Number)
            : null;
        for (const cIdx of visibleCols) {
            const hText = normalizeCellValue(headers[cIdx]).trim() || `列${cIdx}`;
            const checked = !explicitShowCols || explicitShowCols.includes(cIdx);
            const $lbl = $('<label class="acu-slot-col-check"></label>');
            const $cb = $('<input type="checkbox" class="acu-kv-col-check" />').val(String(cIdx)).prop('checked', checked);
            $lbl.append($cb, $('<span></span>').text(hText));
            $colsBox.append($lbl);
        }

        const $capColSel = $dialog.find('#slot-cap-col').empty();
        const preferredCapCol = Number.isInteger(Number(currentSlot.capCol)) && visibleCols.includes(Number(currentSlot.capCol))
            ? Number(currentSlot.capCol)
            : firstCol;
        for (const cIdx of visibleCols) {
            const hText = normalizeCellValue(headers[cIdx]).trim() || `列${cIdx}`;
            const $opt = $('<option></option>').val(String(cIdx)).text(hText);
            if (cIdx === preferredCapCol) $opt.prop('selected', true);
            $capColSel.append($opt);
        }
        $dialog.find('#slot-cap-cols-count').val(String(Number(currentSlot.capCols) || 0));

        $dialog.find('#set-kv-area').prop('hidden', rule !== 'kv');
        $dialog.find('#set-cap-area').prop('hidden', rule === 'kv');
    };

    $dialog.find('#slot-table').on('change', function () {
        const tName = String($(this).val() || '');
        if (tName) {
            const autoTitle = tName.length > 2 && tName.endsWith('表') ? tName.slice(0, -1) : tName;
            $dialog.find('#slot-title').val(autoTitle);
        }
        refreshDynamicControls();
    });
    $dialog.find('#slot-rule').on('change', refreshDynamicControls);
    refreshDynamicControls();

    const buildBaseDashConfigForWrite = () => {
        if (!isAutoGenerated) return { ...savedRaw };
        const seeded = {};
        for (const id of DASHBOARD_ALL_SLOT_IDS) {
            seeded[id] = effectiveSlots[id] ? { ...effectiveSlots[id] } : { isEmpty: true };
        }
        return seeded;
    };

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $dialog.remove();
    };
    unbindEsc = bindEscToClose(close);

    $dialog.find('#dlg-slot-close, #dlg-slot-cancel').on('click', close);
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });

    $dialog.find('#dlg-slot-clear').on('click', () => {
        const nextDash = buildBaseDashConfigForWrite();
        nextDash[slotId] = { isEmpty: true };
        saveDashConfig(nextDash);
        close();
        if (onSaved) onSaved();
    });

    $dialog.find('#dlg-slot-save').on('click', () => {
        const selectedTable = String($dialog.find('#slot-table').val() || '');
        if (!selectedTable) {
            showToast('warning', '请先选择要绑定的表格');
            return;
        }
        const title = String($dialog.find('#slot-title').val() || '').trim()
            || (selectedTable.length > 2 && selectedTable.endsWith('表') ? selectedTable.slice(0, -1) : selectedTable);
        const rule = String($dialog.find('#slot-rule').val() || 'capsule');
        const nextEntry = {
            isEmpty: false,
            title,
            tableName: selectedTable,
            text: selectedTable,
            rule,
        };
        if (rule === 'kv') {
            nextEntry.card = String($dialog.find('#slot-kv-card').val() || '');
            const checkedCols = [];
            $dialog.find('.acu-kv-col-check:checked').each(function () {
                const n = Number($(this).val());
                if (Number.isInteger(n) && n > 0) checkedCols.push(n);
            });
            if (checkedCols.length > 0) nextEntry.showCols = checkedCols;
        } else {
            nextEntry.capCol = Number($dialog.find('#slot-cap-col').val()) || 1;
            nextEntry.capCols = Number($dialog.find('#slot-cap-cols-count').val()) || 0;
        }

        const nextDash = buildBaseDashConfigForWrite();
        nextDash[slotId] = nextEntry;
        saveDashConfig(nextDash);
        close();
        if (onSaved) onSaved();
    });
}

export function showSettingsModal(allTableNames, { tablesByName = null, onRender, onEnterSort, onResetOrder, onClearCache } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-edit-overlay').remove();

    const safeTableNames = Array.isArray(allTableNames) ? allTableNames.filter(Boolean) : [];
    const config = getConfig();
    const expandedGroups = getSettingsExpandedGroups();
    const isExpanded = id => expandedGroups.includes(id);
    const chevronOf = id => (isExpanded(id) ? 'fa-chevron-down' : 'fa-chevron-right');

    const activeHighlight = config.highlightColor || 'cyan';
    const isCustomHighlight = Boolean(
        activeHighlight && !HIGHLIGHT_COLORS[activeHighlight] && String(activeHighlight).startsWith('#')
    );
    const rainbowGrad = 'conic-gradient(red, orange, yellow, green, blue, indigo, violet, red)';

    const actionDefById = new Map(ACTION_BUTTON_DEFS.map(def => [def.id, def]));

    const getOrderedNavKeysForManager = () => {
        const allValid = [TAB_DASHBOARD, ...safeTableNames];
        const savedOrder = getSavedTableOrder();
        if (!savedOrder || savedOrder.length === 0) return allValid;
        const validSaved = savedOrder.filter(key => allValid.includes(key));
        const hasDash = validSaved.includes(TAB_DASHBOARD);
        const remainderTables = safeTableNames.filter(name => !validSaved.includes(name));
        return (hasDash ? [] : [TAB_DASHBOARD]).concat(validSaved, remainderTables);
    };

    const getOrderedActionIdsForManager = () => {
        const saved = getSavedActionOrder();
        if (!saved || saved.length === 0) return [...DEFAULT_ACTION_ORDER];
        const validSaved = saved.filter(id => actionDefById.has(id));
        const remainder = DEFAULT_ACTION_ORDER.filter(id => !validSaved.includes(id));
        return validSaved.concat(remainder);
    };

    const buildSpecRulesHtml = () => {
        const currCfg = getConfig();
        const { rules } = getNormalizedSpecializations(currCfg);
        return SPECIALIZATION_DEFS.map(def => {
            const rule = rules[def.id] || { enabled: def.defaultEnabled, keywords: def.defaultKeywords };
            const kwStr = (rule.keywords || []).join(', ');
            return `
                <div class="acu-spec-rule-card" data-spec-id="${escapeAttr(def.id)}">
                    <div class="acu-spec-rule-head">
                        <span class="acu-spec-rule-title">
                            <i class="fa-solid ${escapeAttr(def.icon)}"></i>
                            <span>${escapeHtml(def.name)}</span>
                        </span>
                        <div class="acu-setting-segmented acu-spec-rule-toggle" data-spec-id="${escapeAttr(def.id)}" role="radiogroup" aria-label="${escapeAttr(def.name)}">
                            <button type="button" class="acu-setting-segmented-option ${rule.enabled ? 'active' : ''}" data-value="enabled" role="radio" aria-checked="${rule.enabled ? 'true' : 'false'}">启用</button>
                            <button type="button" class="acu-setting-segmented-option ${!rule.enabled ? 'active' : ''}" data-value="disabled" role="radio" aria-checked="${!rule.enabled ? 'true' : 'false'}">禁用</button>
                        </div>
                    </div>
                    <input type="text" class="acu-spec-kw-input" data-spec-id="${escapeAttr(def.id)}" placeholder="关键词（逗号分隔，自动匹配表名）" value="${escapeAttr(kwStr)}" />
                </div>
            `;
        }).join('');
    };

    const buildSpecOverridesHtml = () => {
        const currCfg = getConfig();
        const { tableOverrides } = getNormalizedSpecializations(currCfg);
        if (safeTableNames.length === 0) {
            return '<div class="acu-empty-hint">当前聊天暂无数据表</div>';
        }
        return safeTableNames.map(tName => {
            const matchedId = matchSpecializationByKeywords(tName, currCfg);
            const matchedDef = matchedId !== 'default' ? getSpecializationDef(matchedId) : null;
            const autoLabel = matchedDef ? `自动 (${matchedDef.name})` : '自动 (默认卡片)';
            const overrideVal = Object.prototype.hasOwnProperty.call(tableOverrides, tName) ? tableOverrides[tName] : 'auto';
            const iconClass = getIconForTableName(tName);
            return `
                <div class="acu-spec-override-row">
                    <span class="acu-spec-override-name" title="${escapeAttr(tName)}">
                        <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                        <span>${escapeHtml(tName)}</span>
                    </span>
                    <select class="acu-setting-select acu-spec-table-select" data-table="${escapeAttr(tName)}">
                        <option value="auto" ${overrideVal === 'auto' ? 'selected' : ''}>${escapeHtml(autoLabel)}</option>
                        <option value="default" ${overrideVal === 'default' ? 'selected' : ''}>默认卡片</option>
                        ${SPECIALIZATION_DEFS.map(def => `<option value="${escapeAttr(def.id)}" ${overrideVal === def.id ? 'selected' : ''}>${escapeHtml(def.name)}</option>`).join('')}
                    </select>
                </div>
            `;
        }).join('');
    };

    // 表格管理：统一管理仪表盘与全部数据表（显隐、正/倒序、单列/双列视图及上下排序）
    const buildTableManagerHtml = () => {
        const currCfg = getConfig();
        const ordered = getOrderedNavKeysForManager();
        const hiddenList = getHiddenTables();
        const reversedList = getReverseOrderTables();
        const stylesMap = getTableStyles();
        return ordered.map((navKey, idx) => {
            const isDash = navKey === TAB_DASHBOARD;
            const isHidden = isDash ? !currCfg.showDashboard : hiddenList.includes(navKey);
            const isReversed = !isDash && reversedList.includes(navKey);
            const isGrid = !isDash && stylesMap[navKey] === 'grid';
            const attrKey = escapeAttr(navKey);
            const displayLabel = isDash ? '仪表盘' : navKey;
            const iconClass = isDash ? 'fa-chart-line' : getIconForTableName(navKey);
            const dataTableBtns = isDash
                ? ''
                : `
                    <button type="button" class="acu-table-mini-btn acu-table-toggle-rev ${isReversed ? 'active' : ''}" data-table="${attrKey}" title="${isReversed ? '当前倒序，点击切正序' : '当前正序，点击切倒序'}">
                        <i class="fa-solid ${isReversed ? 'fa-sort-amount-up' : 'fa-sort-amount-down'}"></i>
                    </button>
                    <button type="button" class="acu-table-mini-btn acu-table-toggle-style ${isGrid ? 'active' : ''}" data-table="${attrKey}" title="${isGrid ? '当前双列网格，点击切单列列表' : '当前单列列表，点击切双列网格'}">
                        <i class="fa-solid ${isGrid ? 'fa-th-large' : 'fa-list'}"></i>
                    </button>
                `;
            return `
                <div class="acu-table-manager-item ${isHidden ? 'hidden-table' : ''}" data-nav-key="${attrKey}" ${isDash ? '' : `data-table="${attrKey}"`}>
                    <button type="button" class="acu-table-mini-btn acu-table-toggle-vis ${isHidden ? '' : 'active'}" data-nav-key="${attrKey}" title="${isHidden ? '点击显示' : '点击隐藏'}">
                        <i class="fa-solid ${isHidden ? 'fa-eye-slash' : 'fa-eye'}"></i>
                    </button>
                    <div class="acu-table-item-icon"><i class="fa-solid ${escapeAttr(iconClass)}"></i></div>
                    <div class="acu-table-item-name" title="${escapeAttr(displayLabel)}">${escapeHtml(displayLabel)}</div>
                    ${dataTableBtns}
                    <button type="button" class="acu-table-mini-btn acu-table-move-up" data-nav-key="${attrKey}" ${idx === 0 ? 'disabled style="opacity:0.3;"' : ''} title="上移">
                        <i class="fa-solid fa-arrow-up"></i>
                    </button>
                    <button type="button" class="acu-table-mini-btn acu-table-move-down" data-nav-key="${attrKey}" ${idx === ordered.length - 1 ? 'disabled style="opacity:0.3;"' : ''} title="下移">
                        <i class="fa-solid fa-arrow-down"></i>
                    </button>
                </div>
            `;
        }).join('');
    };

    const buildActionManagerHtml = () => {
        const ordered = getOrderedActionIdsForManager();
        return ordered.map((actionId, idx) => {
            const def = actionDefById.get(actionId);
            if (!def) return '';
            const attrId = escapeAttr(actionId);
            return `
                <div class="acu-table-manager-item" data-action-id="${attrId}">
                    <div class="acu-table-item-icon"><i class="fa-solid ${escapeAttr(def.icon)}"></i></div>
                    <div class="acu-table-item-name" title="${escapeAttr(def.label)}">${escapeHtml(def.label)}</div>
                    <button type="button" class="acu-table-mini-btn acu-action-move-up" data-action-id="${attrId}" ${idx === 0 ? 'disabled style="opacity:0.3;"' : ''} title="上移">
                        <i class="fa-solid fa-arrow-up"></i>
                    </button>
                    <button type="button" class="acu-table-mini-btn acu-action-move-down" data-action-id="${attrId}" ${idx === ordered.length - 1 ? 'disabled style="opacity:0.3;"' : ''} title="下移">
                        <i class="fa-solid fa-arrow-down"></i>
                    </button>
                </div>
            `;
        }).join('');
    };

    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const enableDisableOpts = [
        { value: 'enabled', label: '启用' },
        { value: 'disabled', label: '禁用' },
    ];

    const $dialog = $(`
        <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog acu-settings-dialog ${themeCls}">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-cog"></i></span>
                        <span>设置</span>
                    </div>
                    <div class="acu-settings-header-right">
                        <span class="acu-version-badge">v${SCRIPT_VERSION}</span>
                        <button type="button" class="acu-close-btn" id="dlg-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>

                <div class="acu-settings-body">
                    <!-- 1. 外观样式 -->
                    <div class="acu-settings-group ${isExpanded('appearance') ? '' : 'collapsed'}" data-group="appearance">
                        <div class="acu-settings-group-title">
                            <span class="acu-settings-group-title-main">
                                <i class="fa-solid ${chevronOf('appearance')} acu-group-chevron"></i>
                                <i class="fa-solid fa-palette"></i>
                                <span>外观样式</span>
                            </span>
                        </div>
                        <div class="acu-settings-group-body">
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">背景主题</span>
                                </div>
                                <select id="cfg-theme" class="acu-setting-select">
                                    ${THEMES.map(t => `<option value="${t.id}" ${t.id === config.theme ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
                                </select>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">数据库面板主题</span>
                                </div>
                                <select id="cfg-db-theme" class="acu-setting-select">
                                    <option value="sync" ${config.dbTheme === 'sync' ? 'selected' : ''}>跟随前端</option>
                                    <option value="default" ${config.dbTheme === 'default' ? 'selected' : ''}>不覆写</option>
                                    ${THEMES.map(t => `<option value="${t.id}" ${t.id === config.dbTheme ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
                                </select>
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-sync-db-popup" ${config.dbTheme === 'default' ? 'hidden' : ''}>
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">同步数据库弹窗</span>
                                </div>
                                ${renderSegmented('cfg-sync-db-popup', '同步数据库弹窗', enableDisableOpts, config.syncDbPopup !== false ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">字体风格</span>
                                </div>
                                <select id="cfg-font-family" class="acu-setting-select">
                                    ${FONTS.map(f => `<option value="${f.id}" ${f.id === config.fontFamily ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('')}
                                </select>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">字体大小（界面）</span>
                                </div>
                                <div class="acu-stepper" data-key="fontSize" data-min="10" data-max="22" data-step="1" data-unit="px">
                                    <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                    <span class="acu-stepper-value" id="val-fontSize">${config.fontSize}px</span>
                                    <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">字体大小（选项）</span>
                                </div>
                                <div class="acu-stepper" data-key="optionFontSize" data-min="10" data-max="22" data-step="1" data-unit="px">
                                    <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                    <span class="acu-stepper-value" id="val-optionFontSize">${config.optionFontSize || 12}px</span>
                                    <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">高亮表格更新</span>
                                </div>
                                ${renderSegmented('cfg-highlight-new', '高亮表格更新', enableDisableOpts, config.highlightNew ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-highlight-color" ${config.highlightNew ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">高亮色</span></div>
                                <div class="acu-color-row" id="cfg-color-opts">
                                    ${Object.keys(HIGHLIGHT_COLORS).map(k => `<div class="acu-color-circle ${activeHighlight === k ? 'selected' : ''}" data-val="${k}" title="${HIGHLIGHT_COLORS[k].name}" style="background-color:${HIGHLIGHT_COLORS[k].main}"></div>`).join('')}
                                    <div class="acu-custom-color-btn ${isCustomHighlight ? 'selected' : ''}" title="自定义高亮色">
                                        <div class="acu-custom-bg" style="background:${isCustomHighlight ? escapeAttr(activeHighlight) : rainbowGrad}"></div>
                                        <input type="color" id="cfg-highlight-custom" value="${isCustomHighlight ? escapeAttr(activeHighlight) : '#00d2d3'}" />
                                    </div>
                                </div>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">长文本限高折叠</span>
                                </div>
                                ${renderSegmented('cfg-limit-height', '长文本限高折叠', enableDisableOpts, config.limitLongText ? 'enabled' : 'disabled')}
                            </div>
                        </div>
                    </div>

                    <!-- 2. 布局与浏览 -->
                    <div class="acu-settings-group ${isExpanded('layout') ? '' : 'collapsed'}" data-group="layout">
                        <div class="acu-settings-group-title">
                            <span class="acu-settings-group-title-main">
                                <i class="fa-solid ${chevronOf('layout')} acu-group-chevron"></i>
                                <i class="fa-solid fa-th-large"></i>
                                <span>布局与浏览</span>
                            </span>
                        </div>
                        <div class="acu-settings-group-body">
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">布局模式</span></div>
                                ${renderSegmented('cfg-layout', '布局模式', [
                                    { value: 'horizontal', label: '横向滚动' },
                                    { value: 'vertical', label: '竖向滚动' },
                                ], config.layout === 'vertical' ? 'vertical' : 'horizontal')}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">卡片宽度</span></div>
                                <div class="acu-stepper" data-key="cardWidth" data-min="220" data-max="520" data-step="10" data-unit="px">
                                    <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                    <span class="acu-stepper-value" id="val-cardWidth">${config.cardWidth || 280}px</span>
                                    <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">每页卡片数</span></div>
                                <div class="acu-stepper" data-key="itemsPerPage" data-min="5" data-max="100" data-step="5" data-unit="">
                                    <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                    <span class="acu-stepper-value" id="val-itemsPerPage">${config.itemsPerPage || 20}</span>
                                    <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">导航栏列数</span></div>
                                ${renderSegmented('cfg-grid-cols', '导航栏列数', [
                                    { value: '0', label: '自动' },
                                    { value: '3', label: '3列' },
                                    { value: '4', label: '4列' },
                                    { value: '5', label: '5列' },
                                    { value: '6', label: '6列' },
                                ], String(config.gridColumns || 0))}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">仪表盘</span></div>
                                ${renderSegmented('cfg-show-dash', '仪表盘', enableDisableOpts, config.showDashboard ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-dash-pos" ${config.showDashboard ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">仪表盘位置</span></div>
                                ${renderSegmented('cfg-dash-pos', '仪表盘位置', [
                                    { value: 'panel', label: '表格导航栏' },
                                    { value: 'embedded', label: '消息内嵌' },
                                ], config.dashboardPosition === 'embedded' ? 'embedded' : 'panel')}
                            </div>
                        </div>
                    </div>

                    <!-- 3. 面板与交互 -->
                    <div class="acu-settings-group ${isExpanded('position') ? '' : 'collapsed'}" data-group="position">
                        <div class="acu-settings-group-title">
                            <span class="acu-settings-group-title-main">
                                <i class="fa-solid ${chevronOf('position')} acu-group-chevron"></i>
                                <i class="fa-solid fa-arrows-up-down-left-right"></i>
                                <span>面板与交互</span>
                            </span>
                        </div>
                        <div class="acu-settings-group-body">
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">导航盘位置</span></div>
                                ${renderSegmented('cfg-frontend-pos', '导航盘位置', [
                                    { value: 'bottom', label: '悬浮底部' },
                                    { value: 'message', label: '跟随消息' },
                                    { value: 'viewport', label: '固定底部' },
                                ], config.frontendPosition === 'message' ? 'message' : (config.frontendPosition === 'viewport' ? 'viewport' : 'bottom'))}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">功能按钮位置</span></div>
                                ${renderSegmented('cfg-actions-pos', '功能按钮位置', [
                                    { value: 'bottom', label: '底部' },
                                    { value: 'top', label: '顶部' },
                                ], config.actionsPosition === 'top' ? 'top' : 'bottom')}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">收起样式</span></div>
                                ${renderSegmented('cfg-collapse-style', '收起样式', [
                                    { value: 'bar', label: '长条' },
                                    { value: 'pill', label: '胶囊' },
                                    { value: 'floating', label: '浮球' },
                                ], config.collapseStyle === 'pill' ? 'pill' : (config.collapseStyle === 'floating' ? 'floating' : 'bar'))}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-collapse-pos" ${config.collapseStyle === 'pill' ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">收起位置</span></div>
                                ${renderSegmented('cfg-collapse-pos', '收起位置', [
                                    { value: 'left', label: '靠左' },
                                    { value: 'center', label: '居中' },
                                    { value: 'right', label: '靠右' },
                                ], config.collapsePosition || 'center')}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">选项面板</span>
                                </div>
                                ${renderSegmented('cfg-show-option', '选项面板', enableDisableOpts, config.showOptionPanel ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-auto-send" ${config.showOptionPanel ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">点击选项后</span></div>
                                ${renderSegmented('cfg-auto-send', '点击选项后', [
                                    { value: 'send', label: '直接发送' },
                                    { value: 'input', label: '填入输入框' },
                                ], config.clickOptionToAutoSend ? 'send' : 'input')}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">表格管理</span></div>
                                <button type="button" id="cfg-open-table-manager" class="acu-setting-action-btn">
                                    <i class="fa-solid fa-cog"></i> 管理
                                </button>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">表格特化</span></div>
                                <button type="button" id="cfg-open-specialize-manager" class="acu-setting-action-btn">
                                    <i class="fa-solid fa-wand-magic-sparkles"></i> 管理
                                </button>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">导航管理</span></div>
                                <button type="button" id="cfg-open-nav-manager" class="acu-setting-action-btn">
                                    <i class="fa-solid fa-cog"></i> 管理
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 4. 兼容选项 -->
                    <div class="acu-settings-group ${isExpanded('compat') ? '' : 'collapsed'}" data-group="compat">
                        <div class="acu-settings-group-title">
                            <span class="acu-settings-group-title-main">
                                <i class="fa-solid ${chevronOf('compat')} acu-group-chevron"></i>
                                <i class="fa-solid fa-puzzle-piece"></i>
                                <span>兼容选项</span>
                            </span>
                        </div>
                        <div class="acu-settings-group-body">
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">兼容骰子前端显示</span></div>
                                ${renderSegmented('cfg-dice-compat', '兼容骰子前端显示', enableDisableOpts, config.diceDisplayCompat !== false ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-dice-char-preview" ${config.diceDisplayCompat !== false ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">关联角色点击预览</span></div>
                                ${renderSegmented('cfg-dice-char-preview', '关联角色点击预览', enableDisableOpts, config.diceCharPreview ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-dice-numeric-badge" ${config.diceDisplayCompat !== false ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">数值绿色徽章</span></div>
                                ${renderSegmented('cfg-dice-numeric-badge', '数值绿色徽章', enableDisableOpts, config.diceNumericBadge ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">兼容骰子前端导航</span></div>
                                ${renderSegmented('cfg-actions-bottom-right', '兼容骰子前端导航', enableDisableOpts, config.actionsBottomRight ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-dice-nav-aligned" ${config.actionsBottomRight ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">导航按钮排布</span></div>
                                ${renderSegmented('cfg-dice-nav-aligned', '导航按钮排布', [
                                    { value: 'compact', label: '紧凑' },
                                    { value: 'aligned', label: '对齐' },
                                ], config.diceNavAligned ? 'aligned' : 'compact')}
                            </div>
                        </div>
                    </div>

                    <!-- 5. 数据与维护 -->
                    <div class="acu-settings-group ${isExpanded('maintenance') ? '' : 'collapsed'}" data-group="maintenance">
                        <div class="acu-settings-group-title">
                            <span class="acu-settings-group-title-main">
                                <i class="fa-solid ${chevronOf('maintenance')} acu-group-chevron"></i>
                                <i class="fa-solid fa-screwdriver-wrench"></i>
                                <span>数据与维护</span>
                            </span>
                        </div>
                        <div class="acu-settings-group-body">
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label"><i class="fa-solid fa-trash-can"></i> 清空本地缓存</span>
                                </div>
                                <button type="button" id="cfg-clear-local-cache" class="acu-setting-action-btn">
                                    <i class="fa-solid fa-eraser"></i> 清空
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 二级弹窗：表格管理 -->
            <div class="acu-settings-manager-overlay" id="acu-table-manager-modal" role="dialog" aria-modal="true" hidden>
                <div class="acu-settings-manager-backdrop" data-manager-close="true"></div>
                <div class="acu-settings-manager-dialog ${themeCls}">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-table"></i></span>
                            <span>表格管理 (${safeTableNames.length + 1})</span>
                        </div>
                        <button type="button" class="acu-close-btn acu-manager-close-btn" data-manager-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="acu-settings-manager-body">
                        <div class="acu-table-manager-list acu-manager-list-tall" id="acu-table-manager-list">
                            ${buildTableManagerHtml()}
                        </div>
                    </div>
                </div>
            </div>

            <!-- 二级弹窗：表格特化 -->
            <div class="acu-settings-manager-overlay" id="acu-specialize-modal" role="dialog" aria-modal="true" hidden>
                <div class="acu-settings-manager-backdrop" data-manager-close="true"></div>
                <div class="acu-settings-manager-dialog ${themeCls}">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-wand-magic-sparkles"></i></span>
                            <span>表格特化</span>
                        </div>
                        <button type="button" class="acu-close-btn acu-manager-close-btn" data-manager-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="acu-settings-manager-body">
                        <div class="acu-settings-subhead acu-settings-subhead-first">
                            <i class="fa-solid fa-tags"></i>
                            <span>内置关键词特化</span>
                        </div>
                        <div class="acu-spec-rule-list" id="acu-spec-rules-list">
                            ${buildSpecRulesHtml()}
                        </div>
                        <div class="acu-settings-subhead">
                            <i class="fa-solid fa-table-list"></i>
                            <span>按表指定特化 (${safeTableNames.length})</span>
                        </div>
                        <div class="acu-spec-override-list" id="acu-spec-overrides-list">
                            ${buildSpecOverridesHtml()}
                        </div>
                        <div class="acu-settings-actions-row">
                            <button type="button" class="acu-btn-block" id="btn-reset-specializations">
                                <i class="fa-solid fa-rotate-left"></i> 恢复默认特化
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 二级弹窗：导航管理 -->
            <div class="acu-settings-manager-overlay" id="acu-nav-manager-modal" role="dialog" aria-modal="true" hidden>
                <div class="acu-settings-manager-backdrop" data-manager-close="true"></div>
                <div class="acu-settings-manager-dialog ${themeCls}">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-compass"></i></span>
                            <span>导航管理</span>
                        </div>
                        <button type="button" class="acu-close-btn acu-manager-close-btn" data-manager-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="acu-settings-manager-body">
                        <div class="acu-settings-subhead acu-settings-subhead-first">
                            <i class="fa-solid fa-grip-horizontal"></i>
                            <span>操作按钮 (${ACTION_BUTTON_DEFS.length})</span>
                        </div>
                        <div class="acu-table-manager-list acu-manager-list-tall" id="acu-action-manager-list">
                            ${buildActionManagerHtml()}
                        </div>
                        <div class="acu-settings-actions-row">
                            <button type="button" class="acu-btn-block" id="btn-enter-sort"><i class="fa-solid fa-arrows-left-right"></i> 导航栏排序</button>
                            <button type="button" class="acu-btn-block" id="btn-reset-order" title="按数据库 orderNo 恢复表格与按钮默认顺序"><i class="fa-solid fa-rotate-left"></i> 恢复默认排序</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 二级弹窗：清空本地缓存确认 -->
            <div class="acu-settings-manager-overlay" id="acu-clear-cache-modal" role="dialog" aria-modal="true" hidden>
                <div class="acu-settings-manager-backdrop" data-manager-close="true"></div>
                <div class="acu-settings-manager-dialog acu-confirm-manager-dialog ${themeCls}">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-trash-can"></i></span>
                            <span>清空本地缓存</span>
                        </div>
                        <button type="button" class="acu-close-btn acu-manager-close-btn" data-manager-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="acu-settings-manager-body">
                        <div class="acu-confirm-warning-box">
                            <i class="fa-solid fa-triangle-exclamation"></i>
                            <div>将清空本可视化前端的全部本地配置、排序、隐藏表、仪表盘卡槽与视图缓存并恢复默认设置（不会影响酒馆聊天或数据库内容）。</div>
                        </div>
                    </div>
                    <div class="acu-dialog-btns">
                        <button type="button" class="acu-dialog-btn" data-manager-close="true"><i class="fa-solid fa-times"></i> 取消</button>
                        <button type="button" class="acu-dialog-btn acu-btn-danger" id="btn-confirm-clear-cache"><i class="fa-solid fa-eraser"></i> 确认清空</button>
                    </div>
                </div>
            </div>
        </div>
    `.trim());

    $('body').append($dialog);

    const updateCfg = (patch, shouldRender = false) => {
        const merged = saveConfig(patch);
        applyConfigStyles(merged);
        if (shouldRender && onRender) onRender(false);
    };

    const bindSegmented = (id, onSelect) => {
        $dialog.find(`#${id}`).on('click', '.acu-setting-segmented-option', function () {
            const $opt = $(this);
            const val = $opt.attr('data-value');
            $opt.siblings().removeClass('active').attr('aria-checked', 'false');
            $opt.addClass('active').attr('aria-checked', 'true');
            onSelect(val);
        });
    };

    const refreshTableManagerList = () => {
        $dialog.find('#acu-table-manager-list').html(buildTableManagerHtml());
    };
    const refreshActionManagerList = () => {
        $dialog.find('#acu-action-manager-list').html(buildActionManagerHtml());
    };
    const refreshSpecializeRulesList = () => {
        $dialog.find('#acu-spec-rules-list').html(buildSpecRulesHtml());
    };
    const refreshSpecializeOverridesList = () => {
        $dialog.find('#acu-spec-overrides-list').html(buildSpecOverridesHtml());
    };

    // 分组展开/折叠并持久化
    $dialog.find('.acu-settings-group-title').on('click', function () {
        const $group = $(this).closest('.acu-settings-group');
        const nextCollapsed = !$group.hasClass('collapsed');
        $group.toggleClass('collapsed', nextCollapsed);
        $group.find('.acu-group-chevron')
            .toggleClass('fa-chevron-down', !nextCollapsed)
            .toggleClass('fa-chevron-right', nextCollapsed);

        const nextExpanded = [];
        $dialog.find('.acu-settings-group').each(function () {
            if (!$(this).hasClass('collapsed')) {
                const g = $(this).attr('data-group');
                if (g) nextExpanded.push(g);
            }
        });
        saveSettingsExpandedGroups(nextExpanded);
    });

    // 外观控件
    $dialog.find('#cfg-theme').on('change', function () {
        const newTheme = String($(this).val() || 'dark');
        const allThemes = THEMES.map(t => `acu-theme-${t.id}`).join(' ');
        $dialog.removeClass(allThemes).addClass(`acu-theme-${newTheme}`);
        $dialog.find('.acu-edit-dialog, .acu-settings-manager-dialog').removeClass(allThemes).addClass(`acu-theme-${newTheme}`);
        updateCfg({ theme: newTheme });
    });
    $dialog.find('#cfg-db-theme').on('change', function () {
        const nextDbTheme = String($(this).val() || 'sync');
        $dialog.find('#row-sync-db-popup').prop('hidden', nextDbTheme === 'default');
        updateCfg({ dbTheme: nextDbTheme });
    });
    bindSegmented('cfg-sync-db-popup', val => {
        updateCfg({ syncDbPopup: val === 'enabled' });
    });
    $dialog.find('#cfg-font-family').on('change', function () {
        updateCfg({ fontFamily: String($(this).val() || 'default') });
    });

    bindSegmented('cfg-highlight-new', val => {
        const enabled = val === 'enabled';
        $dialog.find('#row-highlight-color').prop('hidden', !enabled);
        updateCfg({ highlightNew: enabled }, true);
    });
    bindSegmented('cfg-limit-height', val => {
        updateCfg({ limitLongText: val === 'enabled' }, true);
    });

    $dialog.find('.acu-color-circle').on('click', function () {
        const val = $(this).attr('data-val') || 'cyan';
        $dialog.find('#cfg-color-opts .acu-color-circle').removeClass('selected');
        $(this).addClass('selected');
        $dialog.find('#cfg-color-opts .acu-custom-color-btn').removeClass('selected')
            .find('.acu-custom-bg').css('background', rainbowGrad);
        updateCfg({ highlightColor: val });
    });
    $dialog.find('#cfg-highlight-custom').on('input change', function () {
        const hex = String($(this).val() || '#00d2d3');
        $dialog.find('#cfg-color-opts .acu-color-circle').removeClass('selected');
        $(this).closest('.acu-custom-color-btn').addClass('selected').find('.acu-custom-bg').css('background', hex);
        updateCfg({ highlightColor: hex });
    });

    // 步进器
    $dialog.find('.acu-stepper-btn').on('click', function () {
        const $btn = $(this);
        const $stepper = $btn.closest('.acu-stepper');
        const key = String($stepper.attr('data-key'));
        const step = Number($stepper.attr('data-step')) || 1;
        const min = Number($stepper.attr('data-min')) || 0;
        const max = Number($stepper.attr('data-max')) || 999;
        const unit = String($stepper.attr('data-unit') || '');
        const $valEl = $stepper.find('.acu-stepper-value');
        const curr = parseInt($valEl.text(), 10);
        const next = clamp((Number.isFinite(curr) ? curr : min) + ($btn.hasClass('acu-stepper-inc') ? step : -step), min, max);
        $valEl.text(`${next}${unit}`);
        updateCfg({ [key]: next }, key === 'itemsPerPage');
    });

    // 布局与浏览控件
    bindSegmented('cfg-layout', val => updateCfg({ layout: val }, true));
    bindSegmented('cfg-grid-cols', val => updateCfg({ gridColumns: Number(val) || 0 }, true));
    bindSegmented('cfg-show-dash', val => {
        const enabled = val === 'enabled';
        $dialog.find('#row-dash-pos').prop('hidden', !enabled);
        updateCfg({ showDashboard: enabled }, true);
        refreshTableManagerList();
    });
    bindSegmented('cfg-dash-pos', val => updateCfg({ dashboardPosition: val }, true));

    // 面板与交互控件
    bindSegmented('cfg-frontend-pos', val => updateCfg({ frontendPosition: val }, true));
    bindSegmented('cfg-actions-pos', val => updateCfg({ actionsPosition: val }, true));
    bindSegmented('cfg-collapse-style', val => {
        $dialog.find('#row-collapse-pos').prop('hidden', val !== 'pill');
        updateCfg({ collapseStyle: val }, true);
    });
    bindSegmented('cfg-collapse-pos', val => updateCfg({ collapsePosition: val }, true));
    bindSegmented('cfg-show-option', val => {
        const enabled = val === 'enabled';
        $dialog.find('#row-auto-send').prop('hidden', !enabled);
        updateCfg({ showOptionPanel: enabled }, true);
    });
    bindSegmented('cfg-auto-send', val => updateCfg({ clickOptionToAutoSend: val === 'send' }));

    // 二级管理弹窗开关控制
    const openSubModal = id => {
        $dialog.find('.acu-settings-manager-overlay').prop('hidden', true);
        if (id === 'acu-table-manager-modal') refreshTableManagerList();
        if (id === 'acu-nav-manager-modal') refreshActionManagerList();
        if (id === 'acu-specialize-modal') {
            refreshSpecializeRulesList();
            refreshSpecializeOverridesList();
        }
        $dialog.find(`#${id}`).prop('hidden', false);
    };
    const closeSubModals = () => {
        const $open = $dialog.find('.acu-settings-manager-overlay').filter((_, el) => !el.hidden);
        if ($open.length) {
            $open.prop('hidden', true);
            return true;
        }
        return false;
    };
    $dialog.find('#cfg-open-table-manager').on('click', () => openSubModal('acu-table-manager-modal'));
    $dialog.find('#cfg-open-specialize-manager').on('click', () => openSubModal('acu-specialize-modal'));
    $dialog.find('#cfg-open-nav-manager').on('click', () => openSubModal('acu-nav-manager-modal'));
    $dialog.find('#cfg-clear-local-cache').on('click', () => openSubModal('acu-clear-cache-modal'));
    $dialog.on('click', '[data-manager-close="true"]', e => {
        e.stopPropagation();
        closeSubModals();
    });

    // 表格特化（独立管理：内置关键词规则 + 按表指定特化）
    $dialog.find('#acu-spec-rules-list')
        .on('click', '.acu-spec-rule-toggle .acu-setting-segmented-option', function () {
            const $opt = $(this);
            const $toggle = $opt.closest('.acu-spec-rule-toggle');
            const specId = String($toggle.attr('data-spec-id') || '');
            if (!specId) return;
            const enabled = $opt.attr('data-value') === 'enabled';
            $opt.siblings().removeClass('active').attr('aria-checked', 'false');
            $opt.addClass('active').attr('aria-checked', 'true');
            const specs = getNormalizedSpecializations(getConfig());
            if (specs.rules[specId]) specs.rules[specId].enabled = enabled;
            updateCfg({ specializations: specs, optionTable: 'auto' }, true);
            refreshSpecializeOverridesList();
        })
        .on('change', '.acu-spec-kw-input', function () {
            const specId = String($(this).attr('data-spec-id') || '');
            if (!specId) return;
            const keywords = parseKeywordInput($(this).val());
            const specs = getNormalizedSpecializations(getConfig());
            if (specs.rules[specId]) specs.rules[specId].keywords = keywords;
            updateCfg({ specializations: specs, optionTable: 'auto' }, true);
            refreshSpecializeOverridesList();
        });
    $dialog.find('#acu-spec-overrides-list').on('change', '.acu-spec-table-select', function () {
        const tName = String($(this).attr('data-table') || '');
        const val = String($(this).val() || 'auto');
        if (!tName) return;
        const specs = getNormalizedSpecializations(getConfig());
        if (val === 'auto') delete specs.tableOverrides[tName];
        else specs.tableOverrides[tName] = val;
        updateCfg({ specializations: specs, optionTable: 'auto' }, true);
    });
    $dialog.find('#btn-reset-specializations').on('click', () => {
        updateCfg({ specializations: createDefaultSpecializationsClone(), optionTable: 'auto' }, true);
        refreshSpecializeRulesList();
        refreshSpecializeOverridesList();
        showToast('info', '已恢复默认表格特化规则');
    });

    // 表格管理（仪表盘与全部数据表：显隐、正/倒序、单列/双列及上下排序）
    $dialog.find('#acu-table-manager-list')
        .on('click', '.acu-table-toggle-vis', function () {
            const navKey = $(this).attr('data-nav-key');
            if (!navKey) return;
            if (navKey === TAB_DASHBOARD) {
                const nextShow = !getConfig().showDashboard;
                $dialog.find('#row-dash-pos').prop('hidden', !nextShow);
                const targetVal = nextShow ? 'enabled' : 'disabled';
                $dialog.find('#cfg-show-dash .acu-setting-segmented-option').each(function () {
                    const active = $(this).attr('data-value') === targetVal;
                    $(this).toggleClass('active', active).attr('aria-checked', active ? 'true' : 'false');
                });
                updateCfg({ showDashboard: nextShow }, true);
                refreshTableManagerList();
                return;
            }
            let list = getHiddenTables();
            if (list.includes(navKey)) list = list.filter(n => n !== navKey);
            else list.push(navKey);
            saveHiddenTables(list);
            refreshTableManagerList();
            if (onRender) onRender(false);
        })
        .on('click', '.acu-table-toggle-rev', function () {
            const tName = $(this).attr('data-table');
            if (!tName) return;
            let list = getReverseOrderTables();
            if (list.includes(tName)) list = list.filter(n => n !== tName);
            else list.push(tName);
            saveReverseOrderTables(list);
            refreshTableManagerList();
            if (getActiveTabState() === tName && onRender) onRender(false);
        })
        .on('click', '.acu-table-toggle-style', function () {
            const tName = $(this).attr('data-table');
            if (!tName) return;
            const styles = getTableStyles();
            styles[tName] = styles[tName] === 'grid' ? 'list' : 'grid';
            saveTableStyles(styles);
            refreshTableManagerList();
            if (getActiveTabState() === tName && onRender) onRender(false);
        })
        .on('click', '.acu-table-move-up, .acu-table-move-down', function () {
            const navKey = $(this).attr('data-nav-key');
            if (!navKey) return;
            const ordered = getOrderedNavKeysForManager();
            const idx = ordered.indexOf(navKey);
            if (idx < 0) return;
            const delta = $(this).hasClass('acu-table-move-up') ? -1 : 1;
            const targetIdx = idx + delta;
            if (targetIdx < 0 || targetIdx >= ordered.length) return;
            [ordered[idx], ordered[targetIdx]] = [ordered[targetIdx], ordered[idx]];
            saveTableOrder(ordered);
            refreshTableManagerList();
            if (onRender) onRender(false);
        });

    // 兼容选项（兼容骰子前端显示 + 关联角色点击预览 / 数值绿色徽章；兼容骰子前端导航 + 紧凑/对齐排布）
    bindSegmented('cfg-dice-compat', val => {
        const enabled = val === 'enabled';
        $dialog.find('#row-dice-char-preview, #row-dice-numeric-badge').prop('hidden', !enabled);
        updateCfg({ diceDisplayCompat: enabled }, true);
    });
    bindSegmented('cfg-dice-char-preview', val => updateCfg({ diceCharPreview: val === 'enabled' }, true));
    bindSegmented('cfg-dice-numeric-badge', val => updateCfg({ diceNumericBadge: val === 'enabled' }, true));
    bindSegmented('cfg-actions-bottom-right', val => {
        const enabled = val === 'enabled';
        $dialog.find('#row-dice-nav-aligned').prop('hidden', !enabled);
        updateCfg({ actionsBottomRight: enabled }, true);
    });
    bindSegmented('cfg-dice-nav-aligned', val => updateCfg({ diceNavAligned: val === 'aligned' }, true));

    $dialog.find('#acu-action-manager-list')
        .on('click', '.acu-action-move-up, .acu-action-move-down', function () {
            const actionId = $(this).attr('data-action-id');
            if (!actionId) return;
            const ordered = getOrderedActionIdsForManager();
            const idx = ordered.indexOf(actionId);
            if (idx < 0) return;
            const delta = $(this).hasClass('acu-action-move-up') ? -1 : 1;
            const targetIdx = idx + delta;
            if (targetIdx < 0 || targetIdx >= ordered.length) return;
            [ordered[idx], ordered[targetIdx]] = [ordered[targetIdx], ordered[idx]];
            saveActionOrder(ordered);
            refreshActionManagerList();
            if (onRender) onRender(false);
        });

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $dialog.remove();
        if (onRender) onRender(false);
    };
    unbindEsc = bindEscToClose(() => {
        if (!closeSubModals()) close();
    });

    $dialog.find('#btn-confirm-clear-cache').on('click', () => {
        const { removedKeys } = clearLocalFrontendCache();
        unbindEsc();
        $dialog.remove();
        showToast('success', `本地缓存已清空（已清理 ${removedKeys} 项配置缓存）`);
        if (onClearCache) onClearCache();
        else if (onRender) onRender(true);
    });
    $dialog.find('#btn-enter-sort').on('click', () => {
        unbindEsc();
        $dialog.remove();
        if (onEnterSort) onEnterSort();
    });
    $dialog.find('#btn-reset-order').on('click', () => {
        saveTableOrder([]);
        saveActionOrder([]);
        refreshTableManagerList();
        refreshActionManagerList();
        showToast('info', '已恢复默认表格与按钮顺序');
        if (onResetOrder) onResetOrder();
    });
    $dialog.find('#dlg-close').on('click', close);
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });
}

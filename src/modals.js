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
    DEFAULT_SPECIAL_TABLES,
    EVENT_NS,
    FONTS,
    HIGHLIGHT_COLORS,
    ROOT_CLASS,
    SCRIPT_VERSION,
    SPECIAL_TABLE_SLOTS,
    TAB_DASHBOARD,
    THEMES,
} from './constants.js';
import {
    crudService,
    isCellLocked,
    isRowDeleteBlockedByLock,
    isRowLocked,
} from './data.js';
import { getDB, getHostDocument, getHostWindow, getJQ, showToast } from './host.js';
import {
    getActiveTabState,
    getConfig,
    getHiddenTables,
    getReverseOrderTables,
    getSavedActionOrder,
    getSavedTableOrder,
    getSettingsExpandedGroups,
    getTableStyles,
    saveActionOrder,
    saveConfig,
    saveHiddenTables,
    saveReverseOrderTables,
    saveSettingsExpandedGroups,
    saveTableOrder,
} from './storage.js';
import { applyConfigStyles, buildCssVarsObject, cssVarsToInlineStyle } from './styles.js';
import {
    autoMatchSpecialTable,
    clamp,
    escapeAttr,
    escapeHtml,
    getIconForTableName,
    getSpecialTableBinding,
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

export function showQuickViewModal(row, table, titleColIdx) {
    const $ = getJQ();
    if (!$ || !row || !table) return;
    const config = getConfig();
    $('.acu-preview-overlay').remove();

    const headers = table.headers || [];
    const currentStyle = getTableStyles()[table.name] || 'list';
    const isGridMode = currentStyle === 'grid';
    const resolvedTitleCol = (Number.isInteger(titleColIdx) && titleColIdx > 0)
        ? titleColIdx
        : (table.visibleColIndices[0] || 1);
    const titleVal = normalizeCellValue(row.cells[resolvedTitleCol]).trim() || table.name;

    const bodyCols = table.visibleColIndices.filter(cIdx => {
        const trimmed = normalizeCellValue(row.cells[cIdx]).trim();
        return trimmed !== 'auto_merged';
    });

    const rowsHtml = bodyCols.map((cIdx, i) => {
        const headerName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
        const val = normalizeCellValue(row.cells[cIdx]).trim() || '—';
        const isLastOdd = isGridMode && i === bodyCols.length - 1 && bodyCols.length % 2 === 1;
        const isLong = isGridMode && (val.length > 42 || val.includes('\n'));
        return `
            <div class="acu-card-row ${isLastOdd || isLong ? 'acu-grid-span-full' : ''}" style="cursor:default;">
                <div class="acu-card-label"><span>${escapeHtml(headerName)}</span></div>
                <div class="acu-card-value">${escapeHtml(val)}</div>
            </div>
        `;
    }).join('');

    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const $overlay = $(`
        <div class="acu-preview-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-data-card">
                <div class="acu-card-header">
                    <span class="acu-card-index"><i class="fa-solid ${escapeAttr(getIconForTableName(table.name))}"></i> ${escapeHtml(table.name)}</span>
                    <span class="acu-editable-title" style="cursor:default;">${escapeHtml(titleVal)}</span>
                    <button type="button" class="acu-card-preview-close" id="qv-close" title="关闭"><i class="fa-solid fa-times"></i></button>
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
            <div class="acu-cell-menu-item ${cellLocked ? 'is-disabled' : ''}" id="act-edit">
                <i class="fa-solid fa-pen"></i><span>${cellLocked ? '已锁定 (不可编辑)' : '编辑内容'}</span>
            </div>
            <div class="acu-cell-menu-item is-accent ${rowLocked ? 'is-disabled' : ''}" id="act-edit-card">
                <i class="fa-solid fa-edit"></i><span>${rowLocked ? '整行已锁定' : '整体编辑'}</span>
            </div>
            <div class="acu-cell-menu-item is-info" id="act-insert">
                <i class="fa-solid fa-plus"></i><span>新增一行</span>
            </div>
            ${supportsLockApi ? `
                <div class="acu-cell-menu-sep"></div>
                <div class="acu-cell-menu-item is-warn" id="act-lock-cell">
                    <i class="fa-solid ${cellLocked ? 'fa-unlock' : 'fa-lock'}"></i><span>${cellLocked ? '解锁此格' : '锁定此格'}</span>
                </div>
                <div class="acu-cell-menu-item is-warn" id="act-lock-row">
                    <i class="fa-solid ${rowLocked ? 'fa-unlock-keyhole' : 'fa-shield-halved'}"></i><span>${rowLocked ? '解锁整行' : '锁定整行'}</span>
                </div>
            ` : ''}
            <div class="acu-cell-menu-sep"></div>
            ${isPendingDelete
                ? '<div class="acu-cell-menu-item is-success" id="act-restore"><i class="fa-solid fa-undo"></i><span>取消删除</span></div>'
                : `<div class="acu-cell-menu-item is-danger ${deleteBlocked ? 'is-disabled' : ''}" id="act-delete"><i class="fa-solid fa-trash"></i><span>${deleteBlocked ? '已锁定 (不可删)' : '标记删除整行'}</span></div>`
            }
            <div class="acu-cell-menu-item" id="act-close">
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
    $menu.find('#act-close').on('click', closeAll);

    $menu.find('#act-edit').on('click', () => {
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

    $menu.find('#act-edit-card').on('click', () => {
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

    $menu.find('#act-insert').on('click', () => {
        closeAll();
        showAddRowModal(table, {
            onSubmit: async dataObj => {
                await actions.insertNewRow(table, dataObj);
            },
        });
    });

    $menu.find('#act-lock-cell').on('click', () => {
        closeAll();
        const ok = crudService.toggleCellLock(api, table.key, row.dataRowIdx, colIdx);
        if (ok) {
            showToast('info', cellLocked ? '已解锁单元格' : '已锁定单元格');
            actions.refresh(false);
        }
    });

    $menu.find('#act-lock-row').on('click', () => {
        closeAll();
        const ok = crudService.toggleRowLock(api, table.key, row.dataRowIdx);
        if (ok) {
            showToast('info', rowLocked ? '已解锁整行' : '已锁定整行');
            actions.refresh(false);
        }
    });

    $menu.find('#act-delete').on('click', () => {
        closeAll();
        if (deleteBlocked) {
            showToast('warning', '此行已被锁定或包含锁定单元格，无法删除');
            return;
        }
        actions.markPendingDelete(table.key, table.name, row.rowId);
    });

    $menu.find('#act-restore').on('click', () => {
        closeAll();
        actions.unmarkPendingDelete(table.key, row.rowId);
    });
}

export function showSettingsModal(allTableNames, { tablesByName = null, onRender, onEnterSort, onResetOrder } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-edit-overlay').remove();

    const safeTableNames = Array.isArray(allTableNames) ? allTableNames.filter(Boolean) : [];
    const tablesMap = tablesByName && typeof tablesByName === 'object'
        ? tablesByName
        : Object.fromEntries(safeTableNames.map(name => [name, { name }]));
    const config = getConfig();
    const expandedGroups = getSettingsExpandedGroups();
    const isExpanded = id => expandedGroups.includes(id);
    const chevronOf = id => (isExpanded(id) ? 'fa-chevron-down' : 'fa-chevron-right');

    const isThemeHighlight = !config.highlightColor || config.highlightColor === 'theme';
    const isCustomHighlight = Boolean(
        config.highlightColor && config.highlightColor !== 'theme' && !HIGHLIGHT_COLORS[config.highlightColor] && String(config.highlightColor).startsWith('#')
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

    const buildSpecialTablesHtml = () => {
        const currCfg = getConfig();
        const autoCore = autoMatchSpecialTable(tablesMap, 'coreChar');
        return SPECIAL_TABLE_SLOTS.map(slot => {
            const exclude = slot.key === 'impChar' && autoCore ? new Set([autoCore.name]) : new Set();
            const autoHit = autoMatchSpecialTable(tablesMap, slot.key, exclude);
            const currentVal = getSpecialTableBinding(currCfg, slot.key);
            const autoLabel = autoHit ? `自动 (${autoHit.name})` : '自动 (未匹配)';
            const hasCustomMissing = currentVal !== 'auto' && currentVal !== 'none' && !safeTableNames.includes(currentVal);
            return `
                <div class="acu-setting-row">
                    <div class="acu-setting-info">
                        <span class="acu-setting-label">${escapeHtml(slot.label)}</span>
                    </div>
                    <select class="acu-setting-select acu-special-table-select" data-slot="${escapeAttr(slot.key)}">
                        <option value="auto" ${currentVal === 'auto' ? 'selected' : ''}>${escapeHtml(autoLabel)}</option>
                        <option value="none" ${currentVal === 'none' ? 'selected' : ''}>禁用</option>
                        ${hasCustomMissing ? `<option value="${escapeAttr(currentVal)}" selected>${escapeHtml(currentVal)}</option>` : ''}
                        ${safeTableNames.map(name => `<option value="${escapeAttr(name)}" ${currentVal === name ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}
                    </select>
                </div>
            `;
        }).join('');
    };

    const buildTableManagerHtml = () => {
        const currCfg = getConfig();
        const ordered = getOrderedNavKeysForManager();
        const hiddenList = getHiddenTables();
        const reversedList = getReverseOrderTables();
        return ordered.map((navKey, idx) => {
            const isDash = navKey === TAB_DASHBOARD;
            const isHidden = isDash ? !currCfg.showDashboard : hiddenList.includes(navKey);
            const isReversed = !isDash && reversedList.includes(navKey);
            const attrKey = escapeAttr(navKey);
            const displayLabel = isDash ? '仪表盘' : navKey;
            const iconClass = isDash ? 'fa-chart-line' : getIconForTableName(navKey);
            return `
                <div class="acu-table-manager-item ${isHidden ? 'hidden-table' : ''}" data-table="${attrKey}">
                    <button type="button" class="acu-table-mini-btn acu-table-toggle-vis ${isHidden ? '' : 'active'}" data-table="${attrKey}" title="${isHidden ? '点击显示' : '点击隐藏'}">
                        <i class="fa-solid ${isHidden ? 'fa-eye-slash' : 'fa-eye'}"></i>
                    </button>
                    <div class="acu-table-item-icon"><i class="fa-solid ${escapeAttr(iconClass)}"></i></div>
                    <div class="acu-table-item-name" title="${escapeAttr(displayLabel)}">${escapeHtml(displayLabel)}</div>
                    ${isDash ? '' : `
                        <button type="button" class="acu-table-mini-btn acu-table-toggle-rev ${isReversed ? 'active' : ''}" data-table="${attrKey}" title="${isReversed ? '当前倒序，点击切正序' : '当前正序，点击切倒序'}">
                            <i class="fa-solid ${isReversed ? 'fa-sort-amount-up' : 'fa-sort-amount-down'}"></i>
                        </button>
                    `}
                    <button type="button" class="acu-table-mini-btn acu-table-move-up" data-table="${attrKey}" ${idx === 0 ? 'disabled style="opacity:0.3;"' : ''} title="上移">
                        <i class="fa-solid fa-arrow-up"></i>
                    </button>
                    <button type="button" class="acu-table-mini-btn acu-table-move-down" data-table="${attrKey}" ${idx === ordered.length - 1 ? 'disabled style="opacity:0.3;"' : ''} title="下移">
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
                                    <option value="default" ${config.dbTheme === 'default' ? 'selected' : ''}>保持原生</option>
                                    ${THEMES.map(t => `<option value="${t.id}" ${t.id === config.dbTheme ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
                                </select>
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
                                    <button type="button" class="acu-color-theme-chip ${isThemeHighlight ? 'selected' : ''}" data-val="theme" title="同步当前主题默认更新高亮色">默认</button>
                                    ${Object.keys(HIGHLIGHT_COLORS).map(k => `<div class="acu-color-circle ${config.highlightColor === k ? 'selected' : ''}" data-val="${k}" title="${HIGHLIGHT_COLORS[k].name}" style="background-color:${HIGHLIGHT_COLORS[k].main}"></div>`).join('')}
                                    <div class="acu-custom-color-btn ${isCustomHighlight ? 'selected' : ''}" title="自定义高亮色">
                                        <div class="acu-custom-bg" style="background:${isCustomHighlight ? escapeAttr(config.highlightColor) : rainbowGrad}"></div>
                                        <input type="color" id="cfg-highlight-custom" value="${isCustomHighlight ? escapeAttr(config.highlightColor) : '#00d2d3'}" />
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
                                <i class="fa-solid fa-sliders"></i>
                                <span>面板与交互</span>
                            </span>
                        </div>
                        <div class="acu-settings-group-body">
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">导航挂载位置</span></div>
                                ${renderSegmented('cfg-frontend-pos', '导航挂载位置', [
                                    { value: 'bottom', label: '聊天底部' },
                                    { value: 'message', label: '最新消息' },
                                ], config.frontendPosition === 'message' ? 'message' : 'bottom')}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">收起样式</span></div>
                                ${renderSegmented('cfg-collapse-style', '收起样式', [
                                    { value: 'bar', label: '长条' },
                                    { value: 'pill', label: '胶囊' },
                                ], config.collapseStyle === 'pill' ? 'pill' : 'bar')}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-collapse-pos" ${config.collapseStyle === 'pill' ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">胶囊位置</span></div>
                                ${renderSegmented('cfg-collapse-pos', '胶囊位置', [
                                    { value: 'left', label: '靠左' },
                                    { value: 'center', label: '居中' },
                                    { value: 'right', label: '靠右' },
                                ], config.collapsePosition || 'center')}
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info">
                                    <span class="acu-setting-label">独立选项面板</span>
                                </div>
                                ${renderSegmented('cfg-show-option', '独立选项面板', enableDisableOpts, config.showOptionPanel ? 'enabled' : 'disabled')}
                            </div>
                            <div class="acu-setting-row acu-setting-dependent-row" id="row-auto-send" ${config.showOptionPanel ? '' : 'hidden'}>
                                <div class="acu-setting-info"><span class="acu-setting-label">点击选项后</span></div>
                                ${renderSegmented('cfg-auto-send', '点击选项后', [
                                    { value: 'input', label: '填入输入框' },
                                    { value: 'send', label: '直接发送' },
                                ], config.clickOptionToAutoSend ? 'send' : 'input')}
                            </div>
                        </div>
                    </div>

                    <!-- 4. 特殊表格配置 -->
                    <div class="acu-settings-group ${isExpanded('special') ? '' : 'collapsed'}" data-group="special">
                        <div class="acu-settings-group-title">
                            <span class="acu-settings-group-title-main">
                                <i class="fa-solid ${chevronOf('special')} acu-group-chevron"></i>
                                <i class="fa-solid fa-wand-magic-sparkles"></i>
                                <span>特殊表格配置</span>
                            </span>
                        </div>
                        <div class="acu-settings-group-body">
                            <div id="acu-special-tables-list">
                                ${buildSpecialTablesHtml()}
                            </div>
                            <div class="acu-settings-actions-row">
                                <button type="button" class="acu-btn-block" id="btn-reset-special"><i class="fa-solid fa-rotate-left"></i> 恢复自动识别</button>
                            </div>
                        </div>
                    </div>

                    <!-- 5. 表格与导航管理 -->
                    <div class="acu-settings-group ${isExpanded('tables') ? '' : 'collapsed'}" data-group="tables">
                        <div class="acu-settings-group-title">
                            <span class="acu-settings-group-title-main">
                                <i class="fa-solid ${chevronOf('tables')} acu-group-chevron"></i>
                                <i class="fa-solid fa-table"></i>
                                <span>表格与导航管理 (${safeTableNames.length + 1})</span>
                            </span>
                        </div>
                        <div class="acu-settings-group-body">
                            <div class="acu-table-manager-list" id="acu-table-manager-list">
                                ${buildTableManagerHtml()}
                            </div>
                            <div class="acu-settings-subhead">
                                <i class="fa-solid fa-grip-horizontal"></i>
                                <span>底部操作按钮</span>
                            </div>
                            <div class="acu-table-manager-list" id="acu-action-manager-list">
                                ${buildActionManagerHtml()}
                            </div>
                            <div class="acu-settings-actions-row">
                                <button type="button" class="acu-btn-block" id="btn-enter-sort"><i class="fa-solid fa-arrows-left-right"></i> 导航栏排序</button>
                                <button type="button" class="acu-btn-block" id="btn-reset-order" title="按数据库 orderNo 恢复默认表序与按钮顺序"><i class="fa-solid fa-rotate-left"></i> 恢复默认排序</button>
                            </div>
                        </div>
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
        $dialog.find('.acu-edit-dialog').removeClass(allThemes).addClass(`acu-theme-${newTheme}`);
        updateCfg({ theme: newTheme });
    });
    $dialog.find('#cfg-db-theme').on('change', function () {
        updateCfg({ dbTheme: String($(this).val() || 'default') });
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

    $dialog.find('.acu-color-theme-chip, .acu-color-circle').on('click', function () {
        const val = $(this).attr('data-val') || 'theme';
        $dialog.find('#cfg-color-opts .acu-color-theme-chip, #cfg-color-opts .acu-color-circle').removeClass('selected');
        $(this).addClass('selected');
        $dialog.find('#cfg-color-opts .acu-custom-color-btn').removeClass('selected')
            .find('.acu-custom-bg').css('background', rainbowGrad);
        updateCfg({ highlightColor: val });
    });
    $dialog.find('#cfg-highlight-custom').on('input change', function () {
        const hex = String($(this).val() || '#00d2d3');
        $dialog.find('#cfg-color-opts .acu-color-theme-chip, #cfg-color-opts .acu-color-circle').removeClass('selected');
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

    // 特殊表格自定义映射
    const refreshSpecialTablesList = () => {
        $dialog.find('#acu-special-tables-list').html(buildSpecialTablesHtml());
    };
    $dialog.find('#acu-special-tables-list').on('change', '.acu-special-table-select', function () {
        const slotKey = String($(this).attr('data-slot') || '');
        const val = String($(this).val() || 'auto');
        if (!slotKey) return;
        updateCfg({ specialTables: { [slotKey]: val } }, true);
    });
    $dialog.find('#btn-reset-special').on('click', () => {
        updateCfg({ specialTables: { ...DEFAULT_SPECIAL_TABLES } }, true);
        refreshSpecialTablesList();
        showToast('info', '已恢复特殊表格自动识别');
    });

    // 表格与导航管理（含仪表盘与底部五个操作按钮顺序）
    const refreshTableManagerList = () => {
        $dialog.find('#acu-table-manager-list').html(buildTableManagerHtml());
    };
    const refreshActionManagerList = () => {
        $dialog.find('#acu-action-manager-list').html(buildActionManagerHtml());
    };
    $dialog.find('#acu-table-manager-list')
        .on('click', '.acu-table-toggle-vis', function () {
            const tName = $(this).attr('data-table');
            if (!tName) return;
            if (tName === TAB_DASHBOARD) {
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
            if (list.includes(tName)) list = list.filter(n => n !== tName);
            else list.push(tName);
            saveHiddenTables(list);
            refreshTableManagerList();
            if (onRender) onRender(false);
        })
        .on('click', '.acu-table-toggle-rev', function () {
            const tName = $(this).attr('data-table');
            if (!tName || tName === TAB_DASHBOARD) return;
            let list = getReverseOrderTables();
            if (list.includes(tName)) list = list.filter(n => n !== tName);
            else list.push(tName);
            saveReverseOrderTables(list);
            refreshTableManagerList();
            if (getActiveTabState() === tName && onRender) onRender(false);
        })
        .on('click', '.acu-table-move-up, .acu-table-move-down', function () {
            const tName = $(this).attr('data-table');
            if (!tName) return;
            const ordered = getOrderedNavKeysForManager();
            const idx = ordered.indexOf(tName);
            if (idx < 0) return;
            const delta = $(this).hasClass('acu-table-move-up') ? -1 : 1;
            const targetIdx = idx + delta;
            if (targetIdx < 0 || targetIdx >= ordered.length) return;
            [ordered[idx], ordered[targetIdx]] = [ordered[targetIdx], ordered[idx]];
            saveTableOrder(ordered);
            refreshTableManagerList();
            if (onRender) onRender(false);
        });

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
    unbindEsc = bindEscToClose(close);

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
        showToast('info', '已恢复默认表序与按钮顺序');
        if (onResetOrder) onResetOrder();
    });
    $dialog.find('#dlg-close').on('click', close);
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });
}

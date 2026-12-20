/**
 * 弹窗与交互菜单模块：
 * - 单元格上下文菜单（支持编辑、整行编辑、新增行、2.2+ 锁定/解锁行与单元格、删除/恢复）
 * - 单元格编辑弹窗（DOM .val() 设值，彻底杜绝 </textarea> 注入）
 * - 整行卡片编辑弹窗（展示锁状态并对锁定列设只读）
 * - 新增行表单弹窗（直接走 api.insertRow，适配 SQLite 与 V2 增量帧）
 * - 仪表盘快速查看与卡槽配置弹窗
 * - 全能设置弹窗（零内联 <style>、清理死代码、同步 2.2+ 主题）
 */

import {
    DASHBOARD_SLOT_IDS,
    EVENT_NS,
    FONTS,
    HIGHLIGHT_COLORS,
    SCRIPT_VERSION,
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
    getDashConfig,
    getHiddenTables,
    getReverseOrderTables,
    getTableStyles,
    saveConfig,
    saveDashConfig,
    saveHiddenTables,
    saveReverseOrderTables,
    saveTableOrder,
} from './storage.js';
import { applyConfigStyles } from './styles.js';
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

export function showQuickViewModal(row, table, titleColIdx) {
    const $ = getJQ();
    if (!$ || !row || !table) return;
    const config = getConfig();
    $('.acu-quick-view-overlay').remove();

    const headers = table.headers || [];
    const codeIdx = headers.findIndex((h, idx) => idx > 0 && h && (String(h).includes('编码') || String(h).includes('索引')));
    const currentStyle = getTableStyles()[table.name] || 'list';

    let gridHtml = '';
    let fullHtml = '';

    for (const cIdx of table.visibleColIndices) {
        const headerName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
        const cellStr = normalizeCellValue(row.cells[cIdx]);
        const trimmed = cellStr.trim();
        if (trimmed === 'auto_merged') continue;

        const safeHeader = escapeHtml(headerName);
        const safeVal = escapeHtml(trimmed);
        if (currentStyle === 'list' || codeIdx > 0) {
            fullHtml += `<div class="acu-inline-item" style="cursor:default;"><div class="acu-inline-label">${safeHeader}</div><div class="acu-inline-value">${safeVal}</div></div>`;
        } else if (cellStr.length > 50) {
            fullHtml += `<div class="acu-full-item" style="cursor:default;"><div class="acu-full-label">${safeHeader}</div><div class="acu-full-value">${safeVal}</div></div>`;
        } else {
            gridHtml += `<div class="acu-grid-item" style="cursor:default;"><div class="acu-grid-label">${safeHeader}</div><div class="acu-grid-value">${safeVal}</div></div>`;
        }
    }

    const titleVal = normalizeCellValue(row.cells[titleColIdx ?? 1]).trim() || '详情';
    const $overlay = $(`
        <div class="acu-quick-view-overlay">
            <div class="acu-quick-view-card acu-theme-${escapeAttr(config.theme)}" style="--acu-font-size:${config.fontSize}px; font-size:${config.fontSize}px;">
                <div class="acu-quick-view-header">
                    <span><i class="fa-solid ${escapeAttr(getIconForTableName(table.name))}"></i> ${escapeHtml(titleVal)}</span>
                    <button class="acu-header-btn" id="qv-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                </div>
                <div class="acu-quick-view-body">
                    ${gridHtml ? `<div class="acu-card-main-grid">${gridHtml}</div>` : ''}
                    ${fullHtml ? `<div class="acu-card-full-area">${fullHtml}</div>` : ''}
                </div>
            </div>
        </div>
    `);
    $('body').append($overlay);

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $overlay.remove();
    };
    unbindEsc = bindEscToClose(close);

    $overlay.find('#qv-close').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-quick-view-overlay')) close();
    });
}

export function showEditCellModal({ title = '编辑单元格内容', initialValue = '', onSave }) {
    const $ = getJQ();
    if (!$) return;
    const config = getConfig();
    $('.acu-edit-overlay').remove();

    const $dialog = $(`
        <div class="acu-edit-overlay">
            <div class="acu-edit-dialog acu-theme-${escapeAttr(config.theme)}">
                <div class="acu-edit-header">
                    <span>${escapeHtml(title)}</span>
                    <span style="font-size:11px; color:var(--acu-text-sub); font-weight:normal;">Ctrl+Enter 保存</span>
                </div>
                <div class="acu-settings-content">
                    <textarea class="acu-edit-textarea" spellcheck="false"></textarea>
                </div>
                <div class="acu-dialog-btns">
                    <button class="acu-dialog-btn" id="dlg-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                    <button class="acu-dialog-btn acu-btn-confirm" id="dlg-save"><i class="fa-solid fa-check"></i> 保存</button>
                </div>
            </div>
        </div>
    `);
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
        <div class="acu-edit-overlay">
            <div class="acu-edit-dialog acu-theme-${escapeAttr(config.theme)}">
                <div class="acu-edit-header">
                    <span>整体编辑：${escapeHtml(table.name)} (#${row.dataRowIdx + 1})</span>
                    <span style="font-size:11px; color:var(--acu-text-sub); font-weight:normal;">Ctrl+Enter 保存</span>
                </div>
                <div class="acu-settings-content">${fieldsHtml}</div>
                <div class="acu-dialog-btns">
                    <button class="acu-dialog-btn" id="dlg-card-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                    <button class="acu-dialog-btn acu-btn-confirm" id="dlg-card-save"><i class="fa-solid fa-check"></i> 保存</button>
                </div>
            </div>
        </div>
    `);
    $('body').append($dialog);

    // 通过 DOM .val() 赋值，彻底避免 HTML/textarea 闭合标签注入
    $dialog.find('.acu-card-edit-input').each(function () {
        const colIdx = Number($(this).data('col'));
        $(this).val(normalizeCellValue(row.cells[colIdx]));
        this.style.height = 'auto';
        this.style.height = `${Math.min(220, Math.max(38, this.scrollHeight + 4))}px`;
    }).on('input', function () {
        this.style.height = 'auto';
        this.style.height = `${Math.min(260, Math.max(38, this.scrollHeight + 4))}px`;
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
        <div class="acu-edit-overlay">
            <div class="acu-edit-dialog acu-theme-${escapeAttr(config.theme)}">
                <div class="acu-edit-header">
                    <span><i class="fa-solid fa-plus" style="color:var(--acu-highlight); margin-right:6px;"></i>新增记录：${escapeHtml(table.name)}</span>
                    <span style="font-size:11px; color:var(--acu-text-sub); font-weight:normal;">Ctrl+Enter 提交</span>
                </div>
                <div class="acu-settings-content">${fieldsHtml}</div>
                <div class="acu-dialog-btns">
                    <button class="acu-dialog-btn" id="dlg-add-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                    <button class="acu-dialog-btn acu-btn-confirm" id="dlg-add-save"><i class="fa-solid fa-check"></i> 新增</button>
                </div>
            </div>
        </div>
    `);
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

export function showCellContextMenu(e, cellEl, { table, row, colIdx, state, actions }) {
    const $ = getJQ();
    const hostWin = getHostWindow();
    if (!$ || !table || !row) return;

    $('.acu-cell-menu, .acu-menu-backdrop').remove();
    const config = getConfig();
    const deleteKey = `${table.key}::${row.rowId}`;
    const isPendingDelete = state.pendingDeletes.has(deleteKey);
    const rowLocked = isRowLocked(table, row.dataRowIdx);
    const cellLocked = isCellLocked(table, row.dataRowIdx, colIdx);
    const deleteBlocked = isRowDeleteBlockedByLock(table, row.dataRowIdx);
    const api = getDB();
    const supportsLockApi = Boolean(api && typeof api.toggleTableRowLock === 'function');

    const $backdrop = $('<div class="acu-menu-backdrop"></div>');
    const $menu = $(`
        <div class="acu-cell-menu acu-theme-${escapeAttr(config.theme)}">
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
    `);

    $('body').append($backdrop, $menu);

    const mWidth = $menu.outerWidth() || 170;
    const mHeight = $menu.outerHeight() || 220;
    const winW = (hostWin && hostWin.innerWidth) || $(window).width() || 1024;
    const winH = (hostWin && hostWin.innerHeight) || $(window).height() || 768;

    let left = e.clientX + 6;
    let top = e.clientY + 6;
    if (left + mWidth > winW - 8) left = e.clientX - mWidth - 6;
    if (top + mHeight > winH - 8) top = e.clientY - mHeight - 6;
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

export function showDashSlotSettingsModal(slotId, tablesByName, { onUpdated }) {
    const $ = getJQ();
    if (!$) return;
    const config = getConfig();
    const currentDashCfg = getDashConfig();
    const defaults = {};
    for (const id of DASHBOARD_SLOT_IDS) defaults[id] = { isEmpty: true };
    const currentSlotCfg = { ...defaults[slotId], ...(currentDashCfg[slotId] || {}) };

    const tableNames = Object.keys(tablesByName || {});
    let activeTableName = currentSlotCfg.text || '';
    if (activeTableName && !tableNames.includes(activeTableName)) {
        activeTableName = tableNames.find(k => k.includes(activeTableName)) || '';
    }

    $('.acu-edit-overlay').remove();
    const $dialog = $(`
        <div class="acu-edit-overlay">
            <div class="acu-edit-dialog acu-dialog-sm acu-theme-${escapeAttr(config.theme)}">
                <div class="acu-edit-header">
                    <button id="dlg-slot-reset" class="acu-dialog-btn" style="padding:4px 10px !important; font-size:12px !important;">
                        <i class="fa-solid fa-undo"></i> 重置
                    </button>
                    <span>仪表盘卡槽配置</span>
                    <div style="width:52px;"></div>
                </div>
                <div class="acu-settings-content" style="display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <label class="acu-card-edit-label">显示标题</label>
                        <input type="text" id="slot-title" class="acu-card-edit-input" />
                    </div>
                    <div>
                        <label class="acu-card-edit-label">绑定表格</label>
                        <select id="slot-table" class="acu-nice-select" style="width:100% !important;">
                            <option value="">-- 请选择 --</option>
                            ${tableNames.map(n => `<option value="${escapeAttr(n)}" ${n === activeTableName ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="acu-card-edit-label">展示规则</label>
                        <select id="slot-rule" class="acu-nice-select" style="width:100% !important;">
                            <option value="kv" ${currentSlotCfg.rule === 'kv' ? 'selected' : ''}>卡片展示 (键值)</option>
                            <option value="capsule" ${currentSlotCfg.rule !== 'kv' ? 'selected' : ''}>表格总览 (胶囊)</option>
                        </select>
                    </div>
                    <div id="set-kv-area" style="display:none; flex-direction:column; gap:12px;">
                        <div>
                            <label class="acu-card-edit-label">选择记录</label>
                            <select id="slot-kv-card" class="acu-nice-select" style="width:100% !important;"></select>
                        </div>
                        <div>
                            <label class="acu-card-edit-label">展示列 (多选)</label>
                            <div id="slot-kv-cols" style="display:flex; flex-direction:column; gap:6px; max-height:150px; overflow-y:auto; background:var(--acu-input-bg); padding:8px; border-radius:8px; border:1px solid var(--acu-border);"></div>
                        </div>
                    </div>
                    <div id="set-cap-area" style="display:none; flex-direction:column; gap:12px;">
                        <div>
                            <label class="acu-card-edit-label">选择展示列</label>
                            <select id="slot-cap-col" class="acu-nice-select" style="width:100% !important;"></select>
                        </div>
                        <div>
                            <label class="acu-card-edit-label">每行列数</label>
                            <select id="slot-cap-cols-count" class="acu-nice-select" style="width:100% !important;">
                                <option value="0">自动</option>
                                <option value="2">2 列 (带图标)</option>
                                <option value="3">3 列</option>
                                <option value="4">4 列</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="acu-dialog-btns">
                    <button class="acu-dialog-btn" id="dlg-slot-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                    <button class="acu-dialog-btn acu-btn-confirm" id="dlg-slot-save"><i class="fa-solid fa-check"></i> 保存</button>
                </div>
            </div>
        </div>
    `);
    $dialog.find('#slot-title').val(currentSlotCfg.title || '');
    $('body').append($dialog);

    const refreshOptions = () => {
        const tName = $dialog.find('#slot-table').val();
        const rule = $dialog.find('#slot-rule').val();
        if (!tName || !tablesByName[tName]) {
            $dialog.find('#set-kv-area, #set-cap-area').hide();
            return;
        }
        const table = tablesByName[tName];
        const $cardSel = $dialog.find('#slot-kv-card').empty();
        const $colsDiv = $dialog.find('#slot-kv-cols').empty();
        const $capColSel = $dialog.find('#slot-cap-col').empty();

        for (const r of table.rows) {
            const label = normalizeCellValue(r.cells[1]).trim() || `第 ${r.dataRowIdx + 1} 行`;
            const $opt = $('<option>').val(label).text(label);
            if (currentSlotCfg.card === label) $opt.prop('selected', true);
            $cardSel.append($opt);
        }

        for (const cIdx of table.visibleColIndices) {
            const hName = normalizeCellValue(table.headers[cIdx]) || `列${cIdx}`;
            const checked = currentSlotCfg.showCols === undefined
                || (Array.isArray(currentSlotCfg.showCols) && currentSlotCfg.showCols.includes(cIdx));
            $colsDiv.append(`
                <label style="display:flex; align-items:center; gap:8px; font-size:12px; cursor:pointer;">
                    <input type="checkbox" class="acu-kv-col-check" value="${cIdx}" ${checked ? 'checked' : ''} />
                    <span>${escapeHtml(hName)}</span>
                </label>
            `);

            const $capOpt = $('<option>').val(String(cIdx)).text(hName);
            if (Number(currentSlotCfg.capCol) === cIdx || (currentSlotCfg.capCol === undefined && cIdx === table.visibleColIndices[0])) {
                $capOpt.prop('selected', true);
            }
            $capColSel.append($capOpt);
        }

        $dialog.find('#slot-cap-cols-count').val(String(currentSlotCfg.capCols || 0));
        if (rule === 'kv') {
            $dialog.find('#set-kv-area').css('display', 'flex');
            $dialog.find('#set-cap-area').hide();
        } else {
            $dialog.find('#set-kv-area').hide();
            $dialog.find('#set-cap-area').css('display', 'flex');
        }
    };

    $dialog.find('#slot-table').on('change', function () {
        refreshOptions();
        const val = $(this).val();
        if (val) {
            $dialog.find('#slot-title').val(val.endsWith('表') ? val.slice(0, -1) : val);
        }
    });
    $dialog.find('#slot-rule').on('change', refreshOptions);
    refreshOptions();

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $dialog.remove();
    };
    unbindEsc = bindEscToClose(close);

    $dialog.find('#dlg-slot-reset').on('click', () => {
        currentDashCfg[slotId] = { isEmpty: true };
        saveDashConfig(currentDashCfg);
        close();
        if (onUpdated) onUpdated();
    });
    $dialog.find('#dlg-slot-cancel').on('click', close);
    $dialog.find('#dlg-slot-save').on('click', () => {
        const newText = $dialog.find('#slot-table').val();
        if (!newText) {
            showToast('warning', '请先选择要绑定的表格');
            return;
        }
        const newRule = $dialog.find('#slot-rule').val();
        const entry = {
            isEmpty: false,
            title: $dialog.find('#slot-title').val() || newText,
            text: newText,
            rule: newRule,
        };
        if (newRule === 'kv') {
            entry.card = $dialog.find('#slot-kv-card').val();
            const cols = [];
            $dialog.find('.acu-kv-col-check:checked').each(function () {
                cols.push(Number($(this).val()));
            });
            entry.showCols = cols;
        } else {
            entry.capCol = Number($dialog.find('#slot-cap-col').val()) || 1;
            entry.capCols = Number($dialog.find('#slot-cap-cols-count').val()) || 0;
        }
        currentDashCfg[slotId] = entry;
        saveDashConfig(currentDashCfg);
        close();
        if (onUpdated) onUpdated();
    });
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });
}

export function showSettingsModal(allTableNames, { onRender, onEnterSort, onResetOrder }) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-edit-overlay').remove();

    const config = getConfig();
    const reversedTables = getReverseOrderTables();
    const hiddenTables = getHiddenTables();
    const hasOptionTable = allTableNames.some(n => n.includes('选项'));

    const isCustomHighlight = Boolean(config.highlightColor && !HIGHLIGHT_COLORS[config.highlightColor] && String(config.highlightColor).startsWith('#'));
    const isCustomTitle = Boolean(config.titleColor && !HIGHLIGHT_COLORS[config.titleColor] && String(config.titleColor).startsWith('#'));
    const rainbowGrad = 'conic-gradient(red, orange, yellow, green, blue, indigo, violet, red)';

    const $dialog = $(`
        <div class="acu-edit-overlay">
            <div class="acu-edit-dialog acu-theme-${escapeAttr(config.theme)}">
                <div class="acu-edit-header">
                    <span>前端设置 <small style="color:var(--acu-text-sub); font-weight:normal;">v${SCRIPT_VERSION}</small></span>
                    <button id="dlg-close" class="acu-close-pill">完成</button>
                </div>
                <div class="acu-settings-content">
                    <div class="acu-section-header active" data-target="sec-appearance">
                        <div class="acu-section-title"><i class="fa-solid fa-palette"></i> 主题与外观</div>
                        <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                    </div>
                    <div class="acu-section-content" id="sec-appearance" style="display:block;">
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">前端主题</span></div>
                            <div class="acu-input-col">
                                <select id="cfg-theme" class="acu-nice-select">
                                    ${THEMES.map(t => `<option value="${t.id}" ${t.id === config.theme ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col">
                                <span class="acu-label-main">数据库面板主题覆写</span>
                                <span class="acu-label-sub">同步美化龙血玄黄 2.2+ 新 UI (#acu-app-v2)</span>
                            </div>
                            <div class="acu-input-col">
                                <select id="cfg-db-theme" class="acu-nice-select">
                                    <option value="default" ${config.dbTheme === 'default' ? 'selected' : ''}>保持数据库原生</option>
                                    ${THEMES.map(t => `<option value="${t.id}" ${t.id === config.dbTheme ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">字体样式</span></div>
                            <div class="acu-input-col">
                                <select id="cfg-font-family" class="acu-nice-select">
                                    ${FONTS.map(f => `<option value="${f.id}" ${f.id === config.fontFamily ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">正文字体大小</span></div>
                            <div class="acu-input-col">
                                <div class="acu-stepper">
                                    <button class="acu-step-btn minus" data-key="fontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-minus"></i></button>
                                    <div class="acu-step-val" id="val-fontSize">${config.fontSize}</div>
                                    <button class="acu-step-btn plus" data-key="fontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">卡片宽度 (px)</span></div>
                            <div class="acu-input-col">
                                <div class="acu-stepper">
                                    <button class="acu-step-btn minus" data-key="cardWidth" data-step="10" data-min="220" data-max="520"><i class="fa-solid fa-minus"></i></button>
                                    <div class="acu-step-val" id="val-cardWidth">${config.cardWidth}</div>
                                    <button class="acu-step-btn plus" data-key="cardWidth" data-step="10" data-min="220" data-max="520"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col">
                                <span class="acu-label-main">新增/变更内容高亮</span>
                                <span class="acu-label-sub">按稳定 row_id 精确比对本轮变更</span>
                            </div>
                            <div class="acu-input-col">
                                <label class="acu-switch">
                                    <input type="checkbox" id="cfg-new" ${config.highlightNew ? 'checked' : ''} />
                                    <span class="acu-slider-switch"></span>
                                </label>
                            </div>
                        </div>
                        <div class="acu-control-row" id="row-highlight-color" style="display:${config.highlightNew ? 'flex' : 'none'};">
                            <div class="acu-color-row" id="cfg-color-opts">
                                ${Object.keys(HIGHLIGHT_COLORS).map(k => `<div class="acu-color-circle ${config.highlightColor === k ? 'selected' : ''}" data-val="${k}" data-type="highlight" title="${HIGHLIGHT_COLORS[k].name}" style="background-color:${HIGHLIGHT_COLORS[k].main}"></div>`).join('')}
                                <div class="acu-custom-color-btn ${isCustomHighlight ? 'selected' : ''}" title="自定义高亮色">
                                    <div class="acu-custom-bg" style="background:${isCustomHighlight ? escapeAttr(config.highlightColor) : rainbowGrad}"></div>
                                    <input type="color" id="cfg-highlight-custom" value="${isCustomHighlight ? escapeAttr(config.highlightColor) : '#d35400'}" />
                                </div>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">字段标题自定义颜色</span></div>
                            <div class="acu-input-col">
                                <label class="acu-switch">
                                    <input type="checkbox" id="cfg-custom-title" ${config.customTitleColor ? 'checked' : ''} />
                                    <span class="acu-slider-switch"></span>
                                </label>
                            </div>
                        </div>
                        <div class="acu-control-row" id="row-title-color" style="display:${config.customTitleColor ? 'flex' : 'none'};">
                            <div class="acu-color-row" id="cfg-title-color-opts">
                                ${Object.keys(HIGHLIGHT_COLORS).map(k => `<div class="acu-color-circle ${config.titleColor === k ? 'selected' : ''}" data-val="${k}" data-type="title" title="${HIGHLIGHT_COLORS[k].name}" style="background-color:${HIGHLIGHT_COLORS[k].main}"></div>`).join('')}
                                <div class="acu-custom-color-btn ${isCustomTitle ? 'selected' : ''}" title="自定义标题色">
                                    <div class="acu-custom-bg" style="background:${isCustomTitle ? escapeAttr(config.titleColor) : rainbowGrad}"></div>
                                    <input type="color" id="cfg-title-custom" value="${isCustomTitle ? escapeAttr(config.titleColor) : '#d35400'}" />
                                </div>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col">
                                <span class="acu-label-main">长文本限高折叠</span>
                                <span class="acu-label-sub">限制单个长字段高度并允许内部滚动</span>
                            </div>
                            <div class="acu-input-col">
                                <label class="acu-switch">
                                    <input type="checkbox" id="cfg-limit-height" ${config.limitLongText ? 'checked' : ''} />
                                    <span class="acu-slider-switch"></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div class="acu-section-header" data-target="sec-layout">
                        <div class="acu-section-title"><i class="fa-solid fa-layer-group"></i> 布局与交互</div>
                        <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                    </div>
                    <div class="acu-section-content" id="sec-layout">
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">卡片排列方向</span></div>
                            <div class="acu-input-col">
                                <select id="cfg-layout" class="acu-nice-select">
                                    <option value="vertical" ${config.layout === 'vertical' ? 'selected' : ''}>竖向瀑布流</option>
                                    <option value="horizontal" ${config.layout === 'horizontal' ? 'selected' : ''}>横向滚动画廊</option>
                                </select>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">前端挂载位置</span></div>
                            <div class="acu-input-col">
                                <select id="cfg-frontend-pos" class="acu-nice-select">
                                    <option value="bottom" ${config.frontendPosition === 'bottom' ? 'selected' : ''}>聊天上下文底部</option>
                                    <option value="message" ${config.frontendPosition === 'message' ? 'selected' : ''}>最新消息内部</option>
                                </select>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">导航标签列数</span></div>
                            <div class="acu-input-col">
                                <select id="cfg-grid-cols" class="acu-nice-select">
                                    <option value="0" ${!config.gridColumns ? 'selected' : ''}>自适应</option>
                                    <option value="2" ${Number(config.gridColumns) === 2 ? 'selected' : ''}>2 列</option>
                                    <option value="3" ${Number(config.gridColumns) === 3 ? 'selected' : ''}>3 列</option>
                                    <option value="4" ${Number(config.gridColumns) === 4 ? 'selected' : ''}>4 列</option>
                                    <option value="5" ${Number(config.gridColumns) === 5 ? 'selected' : ''}>5 列</option>
                                    <option value="6" ${Number(config.gridColumns) === 6 ? 'selected' : ''}>6 列</option>
                                </select>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">收起外观</span></div>
                            <div class="acu-input-col">
                                <select id="cfg-collapse-pos" class="acu-nice-select" style="display:${config.collapseStyle === 'pill' ? 'block' : 'none'}; min-width:76px;">
                                    <option value="left" ${config.collapsePosition === 'left' ? 'selected' : ''}>左侧</option>
                                    <option value="center" ${config.collapsePosition === 'center' ? 'selected' : ''}>居中</option>
                                    <option value="right" ${config.collapsePosition === 'right' ? 'selected' : ''}>右侧</option>
                                </select>
                                <select id="cfg-collapse-style" class="acu-nice-select">
                                    <option value="bar" ${config.collapseStyle === 'bar' ? 'selected' : ''}>全宽窄条</option>
                                    <option value="pill" ${config.collapseStyle === 'pill' ? 'selected' : ''}>胶囊按钮</option>
                                </select>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">每页显示卡片数</span></div>
                            <div class="acu-input-col">
                                <div class="acu-stepper">
                                    <button class="acu-step-btn minus" data-key="itemsPerPage" data-step="5" data-min="5" data-max="100"><i class="fa-solid fa-minus"></i></button>
                                    <div class="acu-step-val" id="val-itemsPerPage">${config.itemsPerPage || 20}</div>
                                    <button class="acu-step-btn plus" data-key="itemsPerPage" data-step="5" data-min="5" data-max="100"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="acu-section-header" data-target="sec-actions">
                        <div class="acu-section-title">
                            <i class="fa-solid fa-list-check"></i> 行动选项面板
                            ${!hasOptionTable ? '<span style="font-size:11px; color:#e74c3c; font-weight:normal;">(当前未检测到选项表)</span>' : ''}
                        </div>
                        <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                    </div>
                    <div class="acu-section-content" id="sec-actions">
                        <div class="acu-control-row">
                            <div class="acu-label-col">
                                <span class="acu-label-main">独立选项面板</span>
                                <span class="acu-label-sub">关闭后选项表将作为普通标签页展示</span>
                            </div>
                            <div class="acu-input-col">
                                <label class="acu-switch">
                                    <input type="checkbox" id="cfg-show-option" ${config.showOptionPanel ? 'checked' : ''} />
                                    <span class="acu-slider-switch"></span>
                                </label>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">点击选项直接发送</span></div>
                            <div class="acu-input-col">
                                <label class="acu-switch">
                                    <input type="checkbox" id="cfg-auto-send" ${config.clickOptionToAutoSend ? 'checked' : ''} />
                                    <span class="acu-slider-switch"></span>
                                </label>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">选项字体大小</span></div>
                            <div class="acu-input-col">
                                <div class="acu-stepper">
                                    <button class="acu-step-btn minus" data-key="optionFontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-minus"></i></button>
                                    <div class="acu-step-val" id="val-optionFontSize">${config.optionFontSize || 13}</div>
                                    <button class="acu-step-btn plus" data-key="optionFontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="acu-section-header" data-target="sec-dashboard">
                        <div class="acu-section-title"><i class="fa-solid fa-tachometer-alt"></i> 仪表盘</div>
                        <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                    </div>
                    <div class="acu-section-content" id="sec-dashboard">
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">启用仪表盘</span></div>
                            <div class="acu-input-col">
                                <label class="acu-switch">
                                    <input type="checkbox" id="cfg-show-dash" ${config.showDashboard ? 'checked' : ''} />
                                    <span class="acu-slider-switch"></span>
                                </label>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">仪表盘位置</span></div>
                            <div class="acu-input-col">
                                <select id="cfg-dash-pos" class="acu-nice-select">
                                    <option value="embedded" ${config.dashboardPosition === 'embedded' ? 'selected' : ''}>嵌入最新消息内</option>
                                    <option value="panel" ${config.dashboardPosition === 'panel' ? 'selected' : ''}>导航悬浮标签页</option>
                                </select>
                            </div>
                        </div>
                        <div class="acu-control-row">
                            <div class="acu-label-col"><span class="acu-label-main">仪表盘字体大小</span></div>
                            <div class="acu-input-col">
                                <div class="acu-stepper">
                                    <button class="acu-step-btn minus" data-key="dashboardFontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-minus"></i></button>
                                    <div class="acu-step-val" id="val-dashboardFontSize">${config.dashboardFontSize || 13}</div>
                                    <button class="acu-step-btn plus" data-key="dashboardFontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-plus"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="acu-section-header" data-target="sec-table-mgmt">
                        <div class="acu-section-title"><i class="fa-solid fa-table"></i> 表格管理 (${allTableNames.length})</div>
                        <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                    </div>
                    <div class="acu-section-content" id="sec-table-mgmt">
                        ${allTableNames.map(tName => {
                            const isHidden = hiddenTables.includes(tName);
                            const isReversed = reversedTables.includes(tName);
                            return `
                                <div class="acu-control-row">
                                    <div class="acu-label-col"><span class="acu-label-main">${escapeHtml(tName)}</span></div>
                                    <div class="acu-input-col">
                                        <label style="display:flex; align-items:center; gap:5px; cursor:pointer;">
                                            <input type="checkbox" class="acu-reverse-check" value="${escapeAttr(tName)}" ${isReversed ? 'checked' : ''} />
                                            <span style="font-size:12px; color:var(--acu-text-sub);">倒序</span>
                                        </label>
                                        <i class="fa-solid ${isHidden ? 'fa-eye-slash' : 'fa-eye'} acu-visibility-toggle" data-table="${escapeAttr(tName)}" style="cursor:pointer; color:var(--acu-text-sub); font-size:15px; width:20px; text-align:center;" title="${isHidden ? '点击显示' : '点击隐藏'}"></i>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <div style="display:flex; gap:10px; margin-top:12px;">
                        <button class="acu-btn-block" id="btn-enter-sort"><i class="fa-solid fa-arrows-left-right"></i> 调整导航排序</button>
                        <button class="acu-btn-block" id="btn-reset-order" title="按数据库 orderNo 重置默认顺序"><i class="fa-solid fa-rotate-left"></i> 恢复默认表序</button>
                    </div>
                </div>
            </div>
        </div>
    `);
    $('body').append($dialog);

    const updateCfg = (patch, shouldRender = false) => {
        const merged = saveConfig(patch);
        applyConfigStyles(merged);
        if (shouldRender && onRender) onRender(false);
    };

    $dialog.find('.acu-section-header').on('click', function () {
        const $this = $(this);
        const $target = $dialog.find(`#${$this.data('target')}`);
        const isOpen = $this.hasClass('active');
        $dialog.find('.acu-section-header.active').not(this).removeClass('active');
        $dialog.find('.acu-section-content:visible').not($target).slideUp(180);
        if (isOpen) {
            $this.removeClass('active');
            $target.slideUp(180);
        } else {
            $this.addClass('active');
            $target.slideDown(180);
        }
    });

    $dialog.find('#cfg-theme').on('change', function () {
        const newTheme = $(this).val();
        const allThemes = THEMES.map(t => `acu-theme-${t.id}`).join(' ');
        $dialog.find('.acu-edit-dialog').removeClass(allThemes).addClass(`acu-theme-${newTheme}`);
        updateCfg({ theme: newTheme });
    });
    $dialog.find('#cfg-db-theme').on('change', function () { updateCfg({ dbTheme: $(this).val() }); });
    $dialog.find('#cfg-font-family').on('change', function () { updateCfg({ fontFamily: $(this).val() }); });
    $dialog.find('#cfg-layout').on('change', function () { updateCfg({ layout: $(this).val() }, true); });
    $dialog.find('#cfg-frontend-pos').on('change', function () { updateCfg({ frontendPosition: $(this).val() }, true); });
    $dialog.find('#cfg-grid-cols').on('change', function () { updateCfg({ gridColumns: Number($(this).val()) || 0 }, true); });
    $dialog.find('#cfg-collapse-style').on('change', function () {
        const val = $(this).val();
        $dialog.find('#cfg-collapse-pos').toggle(val === 'pill');
        updateCfg({ collapseStyle: val }, true);
    });
    $dialog.find('#cfg-collapse-pos').on('change', function () { updateCfg({ collapsePosition: $(this).val() }, true); });
    $dialog.find('#cfg-limit-height').on('change', function () { updateCfg({ limitLongText: $(this).is(':checked') }, true); });
    $dialog.find('#cfg-show-option').on('change', function () { updateCfg({ showOptionPanel: $(this).is(':checked') }, true); });
    $dialog.find('#cfg-auto-send').on('change', function () { updateCfg({ clickOptionToAutoSend: $(this).is(':checked') }); });
    $dialog.find('#cfg-show-dash').on('change', function () { updateCfg({ showDashboard: $(this).is(':checked') }, true); });
    $dialog.find('#cfg-dash-pos').on('change', function () { updateCfg({ dashboardPosition: $(this).val() }, true); });

    $dialog.find('#cfg-new').on('change', function () {
        const checked = $(this).is(':checked');
        $dialog.find('#row-highlight-color').css('display', checked ? 'flex' : 'none');
        updateCfg({ highlightNew: checked }, true);
    });
    $dialog.find('#cfg-custom-title').on('change', function () {
        const checked = $(this).is(':checked');
        $dialog.find('#row-title-color').css('display', checked ? 'flex' : 'none');
        updateCfg({ customTitleColor: checked });
    });

    $dialog.find('.acu-color-circle').on('click', function () {
        const type = $(this).data('type');
        const val = $(this).data('val');
        $(this).siblings('.acu-color-circle').removeClass('selected');
        $(this).addClass('selected');
        $(this).parent().find('.acu-custom-color-btn').removeClass('selected')
            .find('.acu-custom-bg').css('background', rainbowGrad);
        updateCfg(type === 'highlight' ? { highlightColor: val } : { titleColor: val });
    });

    $dialog.find('#cfg-highlight-custom').on('input change', function () {
        const hex = $(this).val();
        $dialog.find('#cfg-color-opts .acu-color-circle').removeClass('selected');
        $(this).closest('.acu-custom-color-btn').addClass('selected').find('.acu-custom-bg').css('background', hex);
        updateCfg({ highlightColor: hex });
    });
    $dialog.find('#cfg-title-custom').on('input change', function () {
        const hex = $(this).val();
        $dialog.find('#cfg-title-color-opts .acu-color-circle').removeClass('selected');
        $(this).closest('.acu-custom-color-btn').addClass('selected').find('.acu-custom-bg').css('background', hex);
        updateCfg({ titleColor: hex });
    });

    $dialog.find('.acu-step-btn').on('click', function () {
        const $btn = $(this);
        const key = String($btn.data('key'));
        const step = Number($btn.data('step')) || 1;
        const min = Number($btn.data('min')) || 0;
        const max = Number($btn.data('max')) || 999;
        const $disp = $dialog.find(`#val-${key}`);
        const curr = Number($disp.text());
        const next = clamp((Number.isFinite(curr) ? curr : min) + ($btn.hasClass('plus') ? step : -step), min, max);
        $disp.text(next);
        updateCfg({ [key]: next }, key === 'itemsPerPage');
    });

    $dialog.find('.acu-reverse-check').on('change', function () {
        const tName = $(this).val();
        const checked = $(this).is(':checked');
        let list = getReverseOrderTables();
        if (checked) {
            if (!list.includes(tName)) list.push(tName);
        } else {
            list = list.filter(n => n !== tName);
        }
        saveReverseOrderTables(list);
        if (getActiveTabState() === tName && onRender) onRender(false);
    });

    $dialog.find('.acu-visibility-toggle').on('click', function () {
        const tName = $(this).data('table');
        let list = getHiddenTables();
        if (list.includes(tName)) {
            list = list.filter(n => n !== tName);
            $(this).removeClass('fa-eye-slash').addClass('fa-eye').attr('title', '点击隐藏');
        } else {
            list.push(tName);
            $(this).removeClass('fa-eye').addClass('fa-eye-slash').attr('title', '点击显示');
        }
        saveHiddenTables(list);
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
        showToast('info', '已恢复按数据库 orderNo 排序');
        if (onResetOrder) onResetOrder();
    });
    $dialog.find('#dlg-close').on('click', close);
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });
}

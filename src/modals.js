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
    TAB_CHANGES,
    TAB_DASHBOARD,
    TAB_FAVORITES,
    TAB_VARIABLES,
} from './constants.js';
import { showAutoUpdateModal } from './autoUpdate.js';
import { showConfigBackupModal } from './configBackup.js';
import {
    getAllThemeOptions,
    getResolvedThemeVars,
    showCustomThemeStudioModal,
} from './customThemes.js';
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
import { showDebugConsoleModal } from './debugTools.js';
import {
    buildCharacterRefIndex,
    computeTableBadgeEligibleCols,
    formatCardTitleDisplay,
    isDiceCharPreviewEnabled,
    renderDiceCellContent,
} from './diceCompat.js';
import { getAllFavoriteTags, isRowFavorited, toggleFavoriteRow } from './favorites.js';
import { getDB, getHostDocument, getHostWindow, getJQ, showToast } from './host.js';
import {
    buildIconPackExportData,
    collectIconPresetCandidates,
    deleteIconPreset,
    getIconPresetEntry,
    importIconPackData,
    resolveIconAssetUrl,
    safeFileReadAsDataUrl,
    safeFileReadAsText,
    saveLocalIconPreset,
    saveUrlIconPreset,
    validateLocalIconFile,
} from './iconPresets.js';
import {
    SPEC_BASE_LAYOUTS,
    SPEC_ICON_PRESETS,
    SPEC_STYLE_PRESETS,
    createDefaultSpecializationsClone,
    deleteCustomSpecialization,
    exportSpecializationsData,
    getAllSpecializationDefs,
    getNormalizedSpecializations,
    getSpecializationDef,
    importSpecializationsData,
    isTableOptionSpecialized,
    matchSpecializationByKeywords,
    parseKeywordInput,
    renderSpecializationPreviewHtml,
    upsertSpecializationConfig,
} from './specialize.js';
import {
    DEFAULT_REGEX_PRESET_ID,
    REGEX_PRESET_VERSION,
    createRegexPreset,
    deleteRegexPreset,
    deleteRegexRule,
    exportActiveRegexPresetData,
    formatRuleScopeSummary,
    getActiveRegexPreset,
    getAllRegexPresets,
    importRegexPresetData,
    importTavernRegexPayload,
    isRegexAutoApplyEnabled,
    resetDefaultRegexPreset,
    setActiveRegexPreset,
    setRegexAutoApplyEnabled,
    toggleRegexRuleEnabled,
    upsertRegexRule,
} from './tableRegex.js';
import {
    clearLocalFrontendCache,
    getActiveTabState,
    getConfig,
    getDashConfig,
    getHiddenTables,
    getReverseOrderTables,
    getSavedActionOrder,
    getSavedTableOrder,
    getSettingsActiveTab,
    getTableStyles,
    saveActionOrder,
    saveConfig,
    saveDashConfig,
    saveHiddenTables,
    saveReverseOrderTables,
    saveSettingsActiveTab,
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
    normalizeDisplayNewlines,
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
                const titleAttr = opt.title ? ` title="${escapeAttr(opt.title)}"` : '';
                return `<button type="button" class="acu-setting-segmented-option ${active ? 'active' : ''}" data-value="${escapeAttr(opt.value)}" role="radio" aria-checked="${active ? 'true' : 'false'}"${titleAttr}>${escapeHtml(opt.label)}</button>`;
            }).join('')}
        </div>
    `;
}

function renderSwitch(id, label, checked) {
    const isOn = Boolean(checked);
    return `
        <button type="button" class="acu-setting-switch ${isOn ? 'is-on' : ''}" id="${escapeAttr(id)}" role="switch" aria-checked="${isOn ? 'true' : 'false'}" aria-label="${escapeAttr(label)}" data-value="${isOn ? 'enabled' : 'disabled'}">
            <span class="acu-switch-track"><span class="acu-switch-thumb"></span></span>
        </button>
    `;
}

export function showQuickViewModal(row, table, titleColIdx, allTables = null, opts = {}) {
    const $ = getJQ();
    if (!$ || !row || !table) return;
    const config = getConfig();
    $('.acu-preview-overlay').remove();

    const history = Array.isArray(opts.history) ? opts.history : [];
    const onJumpTable = typeof opts.onJumpTable === 'function' ? opts.onJumpTable : null;
    const onFavoriteChanged = typeof opts.onFavoriteChanged === 'function' ? opts.onFavoriteChanged : null;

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

    const badgeEligibleCols = computeTableBadgeEligibleCols(table, config);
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
            shortBadgeEligible: badgeEligibleCols.has(cIdx) ? badgeEligibleCols.get(cIdx) : null,
        });
        if (!rendered.shouldRender) continue;
        const trimmed = rawCell.trim();
        const isFull = rendered.hideLabel || rendered.isRichBlock || trimmed.length > 42 || normalizeDisplayNewlines(trimmed).includes('\n');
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

    const isFav = isRowFavorited(table.name, row.rowId);
    const favBtnHtml = `<button type="button" class="acu-card-preview-btn acu-fav-star-btn ${isFav ? 'bookmarked' : ''}" id="qv-bookmark" title="${isFav ? '取消收藏' : '收藏此行'}"><i class="fa-${isFav ? 'solid' : 'regular'} fa-star"></i></button>`;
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
                        ${favBtnHtml}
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

    $overlay.find('#qv-bookmark').on('click', function () {
        const res = toggleFavoriteRow({
            sheetKey: table.key,
            tableName: table.name,
            rowId: row.rowId,
            title: rawTitleVal,
        });
        $(this)
            .toggleClass('bookmarked', res.favorited)
            .attr('title', res.favorited ? '取消收藏' : '收藏此行')
            .find('i')
            .attr('class', `fa-${res.favorited ? 'solid' : 'regular'} fa-star`);
        if (onFavoriteChanged) onFavoriteChanged();
    });
    $overlay.find('#qv-back').on('click', () => {
        const prev = history[history.length - 1];
        if (!prev) return;
        unbindEsc();
        showQuickViewModal(prev.row, prev.table, prev.titleColIdx, allTables, {
            history: history.slice(0, -1),
            onJumpTable,
            onFavoriteChanged,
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
        const targetRow = targetTable && (targetTable.rows.find(r => r.dataRowIdx === refRowIdx) || targetTable.rows[refRowIdx]);
        if (targetTable && targetRow) {
            unbindEsc();
            showQuickViewModal(targetRow, targetTable, refColIdx, allTables, {
                history: [...history, { row, table, titleColIdx: resolvedTitleCol }],
                onJumpTable,
                onFavoriteChanged,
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
                    <textarea class="acu-edit-textarea" rows="1" spellcheck="false"></textarea>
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

    const adjustTextareaHeight = () => {
        const el = $textarea[0];
        if (!el || !el.style) return;
        const hostWin = getHostWindow();
        const vw = (hostWin && hostWin.innerWidth) || 1024;
        const vh = (hostWin && hostWin.visualViewport && hostWin.visualViewport.height)
            || (hostWin && hostWin.innerHeight)
            || 768;
        const isNarrow = vw <= 640;
        const minH = isNarrow ? 42 : 44;
        const maxH = isNarrow ? Math.min(220, Math.round(vh * 0.36)) : Math.min(340, Math.round(vh * 0.46));
        el.style.height = 'auto';
        const measured = Number(el.scrollHeight) || 0;
        const nextH = measured > 0 ? Math.min(maxH, Math.max(minH, measured + 2)) : minH;
        el.style.height = `${nextH}px`;
    };
    adjustTextareaHeight();
    const hostWinForRaf = getHostWindow();
    if (hostWinForRaf && typeof hostWinForRaf.requestAnimationFrame === 'function') {
        hostWinForRaf.requestAnimationFrame(adjustTextareaHeight);
    }
    $textarea.on('input', adjustTextareaHeight);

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
    $dialog.find('.acu-card-edit-input').on('input', function () {
        this.style.height = 'auto';
        this.style.height = `${Math.min(220, Math.max(36, this.scrollHeight + 4))}px`;
    });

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

let activeCellMenuCleanup = null;
let cellMenuDismissGuardUntil = 0;

export function closeActiveCellContextMenu() {
    if (typeof activeCellMenuCleanup === 'function') {
        const cleanup = activeCellMenuCleanup;
        activeCellMenuCleanup = null;
        cleanup();
    }
}

export function isCellMenuOutsideDismissGuardActive() {
    return Date.now() < cellMenuDismissGuardUntil;
}

export function showCellContextMenu(e, _cellEl, { table, row, colIdx, state, actions }) {
    const $ = getJQ();
    const hostWin = getHostWindow();
    const doc = getHostDocument();
    if (!$ || !table || !row) return;

    closeActiveCellContextMenu();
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

    const isFav = isRowFavorited(table.name, row.rowId);
    const titleCol = table.visibleColIndices?.[0] || 1;
    const rowTitle = normalizeCellValue(row.cells?.[titleCol]).trim() || table.name;
    const rawCellText = normalizeCellValue(row.cells?.[colIdx]);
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
                <i class="fa-solid fa-plus"></i><span>在表尾新增行</span>
            </div>
            <div class="acu-cell-menu-item" id="acu-fe-act-copy">
                <i class="fa-solid fa-copy"></i><span>复制内容</span>
            </div>
            <div class="acu-cell-menu-item" id="acu-fe-act-favorite">
                <i class="fa-${isFav ? 'solid' : 'regular'} fa-star" ${isFav ? 'style="color:var(--acu-warning-text, #ffa726);"' : ''}></i><span>${isFav ? '取消收藏' : '收藏此行'}</span>
            </div>
            ${supportsLockApi ? `
                <div class="acu-cell-menu-sep"></div>
                <div class="acu-cell-menu-item" id="acu-fe-act-lock-cell">
                    <i class="fa-solid ${cellLocked ? 'fa-unlock' : 'fa-lock'}"></i><span>${cellLocked ? '解锁此单元格' : '锁定此单元格'}</span>
                </div>
                <div class="acu-cell-menu-item" id="acu-fe-act-lock-row">
                    <i class="fa-solid ${rowLocked ? 'fa-unlock-keyhole' : 'fa-lock'}"></i><span>${rowLocked ? '解锁整行' : '锁定整行'}</span>
                </div>
            ` : ''}
            <div class="acu-cell-menu-sep"></div>
            ${isPendingDelete
                ? '<div class="acu-cell-menu-item" id="acu-fe-act-restore"><i class="fa-solid fa-undo"></i><span>取消删除</span></div>'
                : `<div class="acu-cell-menu-item is-danger ${deleteBlocked ? 'is-disabled' : ''}" id="acu-fe-act-delete"><i class="fa-solid fa-trash"></i><span>${deleteBlocked ? '已锁定 (不可删)' : '删除整行'}</span></div>`
            }
            <div class="acu-cell-menu-item is-muted" id="acu-fe-act-close">
                <i class="fa-solid fa-times"></i><span>关闭菜单</span>
            </div>
        </div>
    `.trim());

    $('body').append($backdrop, $menu);

    const mWidth = $menu.outerWidth() || 170;
    const mHeight = $menu.outerHeight() || 220;
    const vv = hostWin && hostWin.visualViewport;
    const vvLeft = vv && Number.isFinite(vv.offsetLeft) ? vv.offsetLeft : 0;
    const vvTop = vv && Number.isFinite(vv.offsetTop) ? vv.offsetTop : 0;
    const winW = (vv && vv.width) || (hostWin && hostWin.innerWidth) || $(window).width() || 1024;
    const winH = (vv && vv.height) || (hostWin && hostWin.innerHeight) || $(window).height() || 768;

    const origEv = e && (e.originalEvent || e);
    const touchPt = (origEv && origEv.touches && origEv.touches[0])
        || (origEv && origEv.changedTouches && origEv.changedTouches[0])
        || (e && e.changedTouches && e.changedTouches[0])
        || null;
    const rawX = (e && typeof e.clientX === 'number' && Number.isFinite(e.clientX))
        ? e.clientX
        : (touchPt && typeof touchPt.clientX === 'number' ? touchPt.clientX : (vvLeft + winW / 2));
    const rawY = (e && typeof e.clientY === 'number' && Number.isFinite(e.clientY))
        ? e.clientY
        : (touchPt && typeof touchPt.clientY === 'number' ? touchPt.clientY : (vvTop + winH / 2));

    let left = rawX + 6;
    let top = rawY + 6;
    if (left + mWidth > vvLeft + winW - 8) left = rawX - mWidth - 6;
    if (top + mHeight > vvTop + winH - 8) top = rawY - mHeight - 6;
    left = Math.max(vvLeft + 8, Math.min(left, vvLeft + winW - mWidth - 8));
    top = Math.max(vvTop + 8, Math.min(top, vvTop + winH - mHeight - 8));
    $menu.css({ top: `${Math.round(top)}px`, left: `${Math.round(left)}px` });

    let unbindEsc = () => {};
    let closed = false;
    let unbindDocOutside = () => {};

    const installTrailingClickSwallow = () => {
        cellMenuDismissGuardUntil = Date.now() + 360;
        if (!doc || typeof doc.addEventListener !== 'function') return;
        let timer = null;
        const cleanupSwallow = () => {
            if (timer) {
                clearTimeout(timer);
                timer = null;
            }
            try {
                doc.removeEventListener('click', swallowClick, true);
            } catch {
                // ignore
            }
        };
        const swallowClick = clickEv => {
            try {
                if (typeof clickEv.preventDefault === 'function') clickEv.preventDefault();
                if (typeof clickEv.stopPropagation === 'function') clickEv.stopPropagation();
                if (typeof clickEv.stopImmediatePropagation === 'function') clickEv.stopImmediatePropagation();
            } catch {
                // ignore
            }
            cleanupSwallow();
        };
        try {
            doc.addEventListener('click', swallowClick, true);
            timer = setTimeout(cleanupSwallow, 360);
        } catch {
            // ignore
        }
    };

    const closeAll = () => {
        if (closed) return;
        closed = true;
        if (activeCellMenuCleanup === closeAll) activeCellMenuCleanup = null;
        unbindDocOutside();
        unbindEsc();
        $menu.remove();
        $backdrop.remove();
    };
    activeCellMenuCleanup = closeAll;
    unbindEsc = bindEscToClose(closeAll);

    const dismissFromOutside = ev => {
        if (closed) return;
        if (ev && (ev === e || ev === origEv)) return;
        const target = ev && ev.target;
        const menuEl = $menu[0];
        if (target && menuEl) {
            if (target === menuEl) return;
            if (typeof menuEl.contains === 'function' && menuEl.contains(target)) return;
            if (typeof target.closest === 'function' && target.closest('.acu-cell-menu') === menuEl) return;
        }
        try {
            if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
            if (ev && typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
        } catch {
            // ignore
        }
        const evType = String(ev && ev.type || '');
        if (evType && evType !== 'click') {
            installTrailingClickSwallow();
        } else {
            cellMenuDismissGuardUntil = Date.now() + 120;
        }
        closeAll();
    };

    if (doc && typeof doc.addEventListener === 'function') {
        const outsideTypes = ['pointerdown', 'mousedown', 'touchstart', 'contextmenu'];
        for (const t of outsideTypes) {
            doc.addEventListener(t, dismissFromOutside, true);
        }
        unbindDocOutside = () => {
            for (const t of outsideTypes) {
                try {
                    doc.removeEventListener(t, dismissFromOutside, true);
                } catch {
                    // ignore
                }
            }
        };
    }

    $backdrop.on('pointerdown mousedown touchstart click contextmenu', dismissFromOutside);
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

    $menu.find('#acu-fe-act-copy').on('click', async () => {
        closeAll();
        const textToCopy = rawCellText;
        let copied = false;
        try {
            if (hostWin?.navigator?.clipboard?.writeText) {
                await hostWin.navigator.clipboard.writeText(textToCopy);
                copied = true;
            }
        } catch {
            // fallback below
        }
        if (!copied) {
            try {
                const doc = getHostDocument();
                if (doc && doc.body) {
                    const ta = doc.createElement('textarea');
                    ta.value = textToCopy;
                    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
                    doc.body.appendChild(ta);
                    ta.select();
                    copied = Boolean(doc.execCommand && doc.execCommand('copy'));
                    ta.remove();
                }
            } catch {
                // ignore
            }
        }
        showToast(copied ? 'success' : 'info', copied ? '已复制内容' : '复制失败，请手动复制');
    });

    $menu.find('#acu-fe-act-favorite').on('click', () => {
        closeAll();
        const res = toggleFavoriteRow({
            sheetKey: table.key,
            tableName: table.name,
            rowId: row.rowId,
            title: rowTitle,
        });
        showToast('info', res.favorited ? `已加入收藏夹「${rowTitle}」` : `已取消收藏「${rowTitle}」`);
        if (actions && typeof actions.onFavoriteChanged === 'function') {
            actions.onFavoriteChanged();
        }
    });

    $menu.find('#acu-fe-act-lock-cell').on('click', () => {
        closeAll();
        const ok = crudService.toggleCellLock(api, table.key, row.dataRowIdx, colIdx);
        if (ok) {
            showToast('info', cellLocked ? '已解锁单元格' : '已锁定单元格');
            actions.refresh(true);
        }
    });

    $menu.find('#acu-fe-act-lock-row').on('click', () => {
        closeAll();
        const ok = crudService.toggleRowLock(api, table.key, row.dataRowIdx);
        if (ok) {
            showToast('info', rowLocked ? '已解锁整行' : '已锁定整行');
            actions.refresh(true);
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
        if (!isAutoGenerated) {
            const copy = { ...savedRaw, _customMode: true };
            if (!Array.isArray(copy._order)) {
                copy._order = Object.keys(copy).filter(k => k.startsWith('slot_') && copy[k] && typeof copy[k] === 'object' && !copy[k].isEmpty);
            }
            return copy;
        }
        const seeded = { _customMode: true, _columns: Number(savedRaw?._columns) || 0, _order: [] };
        for (const [id, entry] of Object.entries(effectiveSlots)) {
            if (id.startsWith('slot_') && entry && !entry.isEmpty) {
                const { isEmpty, ...rest } = entry;
                void isEmpty;
                seeded[id] = { ...rest };
                seeded._order.push(id);
            }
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
        delete nextDash[slotId];
        nextDash._order = (nextDash._order || []).filter(id => id !== slotId);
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
        if (!nextDash._order.includes(slotId)) nextDash._order.push(slotId);
        saveDashConfig(nextDash);
        close();
        if (onSaved) onSaved();
    });
}

function triggerJsonDownload(filename, payloadObj) {
    const doc = getHostDocument();
    const win = getHostWindow();
    if (!doc || !doc.body || !win || typeof Blob === 'undefined' || !win.URL?.createObjectURL) {
        return false;
    }
    try {
        const blob = new Blob([JSON.stringify(payloadObj, null, 2)], { type: 'application/json' });
        const url = win.URL.createObjectURL(blob);
        const a = doc.createElement('a');
        a.href = url;
        a.download = filename;
        doc.body.appendChild(a);
        a.click();
        a.remove();
        win.URL.revokeObjectURL(url);
        return true;
    } catch {
        return false;
    }
}

/**
 * 图标预设管理弹窗（骰子前端双栏布局：筛选 + 导入/导出图标包 + 搜索 + URL/本地上传预览编辑）
 */
export function showIconPresetManagerModal(tablesByName, orderedNames = null, { onChanged } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-icon-manager-overlay').remove();

    const config = getConfig();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const tablesMap = tablesByName && typeof tablesByName === 'object' ? tablesByName : {};
    const excludeOptionTable = name => isTableOptionSpecialized(name, config);

    let candidates = collectIconPresetCandidates(tablesMap, orderedNames, excludeOptionTable);
    let candidateByKey = new Map(candidates.map(c => [c.key, c]));
    let selectedKey = candidates[0]?.key || '';
    let pendingLocalData = null; // { name, dataUrl, mimeType, size }

    const buildFilterOptionsHtml = (list, kind) => {
        if (kind === 'module') {
            const seen = new Map();
            for (const c of list) {
                if (!seen.has(c.moduleId)) seen.set(c.moduleId, c.moduleLabel);
            }
            return [...seen.entries()]
                .map(([id, label]) => `<option value="${escapeAttr(id)}">${escapeHtml(label)}</option>`)
                .join('');
        }
        const tables = [...new Set(list.map(c => c.tableName))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
        return tables.map(t => `<option value="${escapeAttr(t)}">${escapeHtml(t)}</option>`).join('');
    };

    const $overlay = $(`
        <div class="acu-edit-overlay acu-sub-overlay acu-icon-manager-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog acu-icon-manager-dialog ${themeCls}" role="dialog" aria-modal="true">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-icons"></i></span>
                        <span>图标预设管理</span>
                    </div>
                    <div class="acu-settings-header-right">
                        <button type="button" class="acu-close-btn" id="acu-icon-mgr-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>
                <div class="acu-icon-mgr-toolbar">
                    <select id="acu-icon-module-filter" class="acu-setting-select acu-icon-mgr-select">
                        <option value="">全部模块</option>
                        ${buildFilterOptionsHtml(candidates, 'module')}
                    </select>
                    <select id="acu-icon-table-filter" class="acu-setting-select acu-icon-mgr-select">
                        <option value="">全部表格</option>
                        ${buildFilterOptionsHtml(candidates, 'table')}
                    </select>
                    <button type="button" id="acu-icon-import-pack" class="acu-setting-action-btn acu-icon-pack-btn">
                        <i class="fa-solid fa-file-import"></i> 导入图标包
                    </button>
                    <button type="button" id="acu-icon-export-pack" class="acu-setting-action-btn acu-icon-pack-btn">
                        <i class="fa-solid fa-file-export"></i> 导出图标包
                    </button>
                    <div class="acu-icon-search-box">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <input type="text" id="acu-icon-search" placeholder="搜索" autocomplete="off" />
                    </div>
                </div>
                <div class="acu-icon-mgr-body">
                    <div class="acu-icon-mgr-list" id="acu-icon-list"></div>
                    <div class="acu-icon-mgr-detail" id="acu-icon-detail"></div>
                </div>
                <input type="file" id="acu-icon-file-local" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
                <input type="file" id="acu-icon-file-pack" accept=".json,application/json" hidden />
            </div>
        </div>
    `.trim());

    $('body').append($overlay);

    const refreshCandidates = () => {
        candidates = collectIconPresetCandidates(tablesMap, orderedNames, excludeOptionTable);
        candidateByKey = new Map(candidates.map(c => [c.key, c]));
        const $modSel = $overlay.find('#acu-icon-module-filter');
        const $tblSel = $overlay.find('#acu-icon-table-filter');
        const prevMod = String($modSel.val() || '');
        const prevTbl = String($tblSel.val() || '');
        $modSel.html(`<option value="">全部模块</option>${buildFilterOptionsHtml(candidates, 'module')}`);
        $tblSel.html(`<option value="">全部表格</option>${buildFilterOptionsHtml(candidates, 'table')}`);
        if (candidates.some(c => c.moduleId === prevMod)) $modSel.val(prevMod);
        if (candidates.some(c => c.tableName === prevTbl)) $tblSel.val(prevTbl);
        if (!candidateByKey.has(selectedKey)) selectedKey = candidates[0]?.key || '';
    };

    const getFilteredCandidates = () => {
        const mod = String($overlay.find('#acu-icon-module-filter').val() || '').trim();
        const tbl = String($overlay.find('#acu-icon-table-filter').val() || '').trim();
        const query = String($overlay.find('#acu-icon-search').val() || '').trim().toLowerCase();
        return candidates.filter(c => {
            if (mod && c.moduleId !== mod) return false;
            if (tbl && c.tableName !== tbl) return false;
            if (query && !c.searchText.includes(query)) return false;
            return true;
        });
    };

    const renderDetail = async () => {
        const cand = selectedKey ? candidateByKey.get(selectedKey) : null;
        if (!cand) {
            $overlay.find('#acu-icon-detail').html('<div class="acu-empty-hint">请选择左侧条目</div>');
            return;
        }
        const entry = getIconPresetEntry(cand.tableName, cand.name);
        const asset = pendingLocalData
            ? { assetUrl: pendingLocalData.dataUrl, isMissing: false }
            : await resolveIconAssetUrl(entry);
        const iconCls = getIconForTableName(cand.tableName);
        const previewHtml = asset.assetUrl
            ? `<div class="acu-icon-thumb lg has-image" style="background-image:url('${escapeAttr(asset.assetUrl)}');"></div>`
            : `<div class="acu-icon-thumb lg"><i class="fa-solid ${escapeAttr(iconCls)}"></i></div>`;
        const localTip = pendingLocalData
            ? `<span class="acu-icon-local-chip">待保存本地图：${escapeHtml(pendingLocalData.name)}</span>`
            : (entry?.sourceType === 'local' ? '<span class="acu-icon-local-chip">当前来源：本地上传</span>' : '');
        const warnHtml = asset.isMissing
            ? '<div class="acu-icon-warn"><i class="fa-solid fa-triangle-exclamation"></i> 图片资源缺失或地址无效，请重新填写 URL 或上传图片。</div>'
            : '';

        $overlay.find('#acu-icon-detail').html(`
            <div class="acu-icon-detail-inner">
                <div class="acu-icon-detail-head">
                    ${previewHtml}
                    <div class="acu-icon-detail-meta">
                        <div class="acu-icon-detail-name">${escapeHtml(cand.name)}</div>
                        <div class="acu-icon-detail-sub">${escapeHtml(cand.contextLabel)}</div>
                    </div>
                </div>
                <div class="acu-icon-detail-form">
                    <div class="acu-icon-field-label">
                        <span>URL 图片地址</span>
                        ${localTip}
                    </div>
                    <input type="url" id="acu-icon-url-input" class="acu-card-edit-input acu-icon-url-input" placeholder="https://example.com/icon.png" autocomplete="off" />
                    ${warnHtml}
                </div>
                <div class="acu-icon-detail-actions">
                    <button type="button" id="acu-icon-btn-save" class="acu-icon-act-btn is-primary">
                        <i class="fa-solid fa-floppy-disk"></i> 保存
                    </button>
                    <button type="button" id="acu-icon-btn-upload" class="acu-icon-act-btn">
                        <i class="fa-solid fa-cloud-arrow-up"></i> 上传
                    </button>
                    <button type="button" id="acu-icon-btn-clear" class="acu-icon-act-btn">
                        <i class="fa-solid fa-eraser"></i> 清空输入框
                    </button>
                    <button type="button" id="acu-icon-btn-delete" class="acu-icon-act-btn is-danger">
                        <i class="fa-solid fa-trash"></i> 删除
                    </button>
                </div>
            </div>
        `.trim());
        $overlay.find('#acu-icon-url-input').val(entry?.sourceType === 'url' ? (entry.imageUrl || '') : '');
    };

    const renderList = async () => {
        const filtered = getFilteredCandidates();
        if (!filtered.some(c => c.key === selectedKey)) {
            selectedKey = filtered[0]?.key || '';
            pendingLocalData = null;
        }
        if (filtered.length === 0) {
            $overlay.find('#acu-icon-list').html('<div class="acu-empty-hint">暂无匹配的表格条目</div>');
            await renderDetail();
            return;
        }

        const rows = await Promise.all(filtered.map(async cand => {
            const entry = getIconPresetEntry(cand.tableName, cand.name);
            const asset = await resolveIconAssetUrl(entry);
            const isSelected = cand.key === selectedKey;
            const badgeText = entry ? (entry.sourceType === 'local' ? '本地' : 'URL') : '未设置';
            const badgeCls = entry ? (entry.sourceType === 'local' ? 'is-local' : 'is-url') : '';
            const iconCls = getIconForTableName(cand.tableName);
            const thumbInner = asset.assetUrl
                ? ''
                : `<i class="fa-solid ${escapeAttr(iconCls)}"></i>`;
            const thumbStyle = asset.assetUrl
                ? `style="background-image:url('${escapeAttr(asset.assetUrl)}');"`
                : '';
            return `
                <div class="acu-icon-list-item ${isSelected ? 'is-selected' : ''}" data-key="${escapeAttr(cand.key)}" role="button" tabindex="0">
                    <div class="acu-icon-thumb-wrap">
                        <div class="acu-icon-thumb ${asset.assetUrl ? 'has-image' : ''}" ${thumbStyle}>${thumbInner}</div>
                        <span class="acu-icon-source-tag ${badgeCls}">${badgeText}</span>
                    </div>
                    <div class="acu-icon-list-meta">
                        <div class="acu-icon-list-name">${escapeHtml(cand.name)}</div>
                        <div class="acu-icon-list-sub">${escapeHtml(cand.contextLabel)}</div>
                    </div>
                </div>
            `;
        }));

        $overlay.find('#acu-icon-list').html(rows.join(''));
        await renderDetail();
    };

    const notifyChanged = () => {
        if (typeof onChanged === 'function') onChanged();
    };

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $overlay.remove();
    };
    unbindEsc = bindEscToClose(close);

    $overlay.find('#acu-icon-mgr-close').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-icon-manager-overlay')) close();
    });

    $overlay.find('#acu-icon-module-filter, #acu-icon-table-filter').on('change', () => {
        renderList();
    });
    $overlay.find('#acu-icon-search').on('input', () => {
        renderList();
    });

    $overlay.find('#acu-icon-list').on('click', '.acu-icon-list-item', function () {
        const key = String($(this).attr('data-key') || '');
        if (!key || key === selectedKey) return;
        selectedKey = key;
        pendingLocalData = null;
        $overlay.find('.acu-icon-list-item').removeClass('is-selected');
        $(this).addClass('is-selected');
        renderDetail();
    });

    $overlay.find('#acu-icon-detail')
        .on('click', '#acu-icon-btn-save', async () => {
            const cand = selectedKey ? candidateByKey.get(selectedKey) : null;
            if (!cand) return;
            const urlVal = String($overlay.find('#acu-icon-url-input').val() || '').trim();
            if (pendingLocalData && !urlVal) {
                const res = await saveLocalIconPreset(cand.tableName, cand.name, pendingLocalData.dataUrl, {
                    mimeType: pendingLocalData.mimeType,
                    size: pendingLocalData.size,
                });
                if (!res.ok) {
                    showToast('error', res.message || '保存本地图标失败');
                    return;
                }
                pendingLocalData = null;
                showToast('success', `已保存「${cand.name}」本地图标`);
                await renderList();
                notifyChanged();
                return;
            }
            const res = saveUrlIconPreset(cand.tableName, cand.name, urlVal);
            if (!res.ok) {
                showToast('warning', res.message || '图片 URL 无效');
                return;
            }
            pendingLocalData = null;
            showToast('success', `已保存「${cand.name}」图标`);
            await renderList();
            notifyChanged();
        })
        .on('click', '#acu-icon-btn-upload', () => {
            const input = $overlay.find('#acu-icon-file-local')[0];
            if (input) {
                input.value = '';
                input.click();
            }
        })
        .on('click', '#acu-icon-btn-clear', () => {
            pendingLocalData = null;
            $overlay.find('#acu-icon-url-input').val('');
            renderDetail();
        })
        .on('click', '#acu-icon-btn-delete', async () => {
            const cand = selectedKey ? candidateByKey.get(selectedKey) : null;
            if (!cand) return;
            pendingLocalData = null;
            const removed = await deleteIconPreset(cand.tableName, cand.name);
            if (removed) {
                showToast('info', `已删除「${cand.name}」图标预设`);
                refreshCandidates();
                await renderList();
                notifyChanged();
            } else {
                showToast('info', '该条目尚未设置图标');
                await renderDetail();
            }
        });

    $overlay.find('#acu-icon-file-local').on('change', async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        const check = validateLocalIconFile(file);
        if (!check.ok) {
            showToast('warning', check.message || '不支持的图片格式');
            return;
        }
        try {
            const dataUrl = await safeFileReadAsDataUrl(file);
            pendingLocalData = { name: file.name, dataUrl, mimeType: check.mime, size: check.size };
            $overlay.find('#acu-icon-url-input').val('');
            await renderDetail();
            showToast('info', `已读取「${file.name}」，点击「保存」生效`);
        } catch (err) {
            showToast('error', err?.message || '读取本地图片失败');
        }
    });

    $overlay.find('#acu-icon-export-pack').on('click', async () => {
        const pack = await buildIconPackExportData();
        if (pack.entries.length === 0) {
            showToast('info', '当前暂无可导出的图标预设');
            return;
        }
        const dateStr = new Date().toISOString().slice(0, 10);
        const ok = triggerJsonDownload(`acu-icon-pack-${dateStr}.json`, pack);
        if (ok) showToast('success', `已导出 ${pack.entries.length} 条图标预设`);
        else showToast('error', '当前环境不支持导出下载');
    });

    $overlay.find('#acu-icon-import-pack').on('click', () => {
        const input = $overlay.find('#acu-icon-file-pack')[0];
        if (input) {
            input.value = '';
            input.click();
        }
    });

    $overlay.find('#acu-icon-file-pack').on('change', async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        try {
            const text = await safeFileReadAsText(file);
            const json = JSON.parse(text);
            const res = await importIconPackData(json);
            showToast('success', `导入完成：成功 ${res.imported} 条${res.skipped > 0 ? `，跳过 ${res.skipped} 条` : ''}`);
            refreshCandidates();
            await renderList();
            notifyChanged();
        } catch (err) {
            showToast('error', `导入图标包失败: ${err?.message || '格式无效'}`);
        }
    });

    renderList();
}

/**
 * 表格正则预设管理弹窗（多预设管理 + 规则编辑 + 导入酒馆正则 + 立即应用/自动应用）
 */
export function showRegexPresetManagerModal(allTableNames = [], { onApplyRegex } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-regex-manager-overlay').remove();

    const config = getConfig();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const safeTableNames = Array.isArray(allTableNames) ? allTableNames.filter(Boolean) : [];
    const enableDisableOpts = [
        { value: 'enabled', label: '启用' },
        { value: 'disabled', label: '禁用' },
    ];

    const buildPresetOptionsHtml = () => {
        const active = getActiveRegexPreset();
        return getAllRegexPresets().map(p => {
            const verSuffix = p.id === DEFAULT_REGEX_PRESET_ID ? ` v${p.version || REGEX_PRESET_VERSION}` : '';
            return `<option value="${escapeAttr(p.id)}" ${p.id === active?.id ? 'selected' : ''}>${escapeHtml(p.name)}${escapeHtml(verSuffix)}</option>`;
        }).join('');
    };

    const buildRulesListHtml = () => {
        const active = getActiveRegexPreset();
        const rules = active?.rules || [];
        if (rules.length === 0) {
            return '<div class="acu-empty-hint">当前预设暂无规则，点击下方「新建规则」或「导入酒馆正则」添加</div>';
        }
        return rules.map(rule => {
            const scopeIcon = rule.scope?.type === 'global'
                ? 'fa-globe'
                : (rule.scope?.type === 'table' ? 'fa-table' : 'fa-columns');
            const scopeText = formatRuleScopeSummary(rule);
            return `
                <div class="acu-regex-rule-item ${rule.enabled ? '' : 'is-disabled'}" data-rule-id="${escapeAttr(rule.id)}">
                    <div class="acu-regex-rule-icon"><i class="fa-solid ${scopeIcon}"></i></div>
                    <div class="acu-regex-rule-info">
                        <div class="acu-regex-rule-name">${escapeHtml(rule.name)}</div>
                        <div class="acu-regex-rule-sub">${escapeHtml(scopeText)} | ${escapeHtml(rule.operation || 'replace')}</div>
                    </div>
                    <button type="button" class="acu-table-mini-btn acu-regex-rule-edit" data-rule-id="${escapeAttr(rule.id)}" title="编辑规则">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button type="button" class="acu-regex-toggle-btn ${rule.enabled ? 'is-on' : ''}" data-rule-id="${escapeAttr(rule.id)}" title="切换启用/禁用">
                        <i class="fa-solid ${rule.enabled ? 'fa-toggle-on' : 'fa-toggle-off'}"></i>
                    </button>
                    <button type="button" class="acu-table-mini-btn acu-regex-rule-del" data-rule-id="${escapeAttr(rule.id)}" title="删除规则">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
        }).join('');
    };

    const $overlay = $(`
        <div class="acu-edit-overlay acu-sub-overlay acu-regex-manager-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog acu-regex-manager-dialog ${themeCls}" role="dialog" aria-modal="true">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-table-list"></i></span>
                        <span>表格正则预设</span>
                    </div>
                    <div class="acu-settings-header-right">
                        <button type="button" class="acu-close-btn" id="acu-regex-mgr-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>
                <div class="acu-regex-mgr-body">
                    <div class="acu-setting-row acu-regex-preset-row">
                        <div class="acu-setting-info"><span class="acu-setting-label">选择表格正则预设</span></div>
                        <select id="acu-regex-preset-select" class="acu-setting-select acu-regex-preset-select">
                            ${buildPresetOptionsHtml()}
                        </select>
                    </div>
                    <div class="acu-regex-toolbar-row">
                        <div class="acu-regex-icon-actions">
                            <button type="button" class="acu-regex-tool-btn" id="btn-regex-dup" title="复制预设"><i class="fa-solid fa-copy"></i></button>
                            <button type="button" class="acu-regex-tool-btn" id="btn-regex-new" title="新建预设"><i class="fa-solid fa-plus"></i></button>
                            <button type="button" class="acu-regex-tool-btn" id="btn-regex-del" title="删除预设"><i class="fa-solid fa-trash"></i></button>
                            <button type="button" class="acu-regex-tool-btn" id="btn-regex-export" title="导出预设"><i class="fa-solid fa-file-export"></i></button>
                            <button type="button" class="acu-regex-tool-btn" id="btn-regex-import" title="导入预设"><i class="fa-solid fa-file-import"></i></button>
                            <button type="button" class="acu-regex-tool-btn" id="btn-regex-reset" title="恢复默认预设"><i class="fa-solid fa-rotate-left"></i></button>
                        </div>
                        <div class="acu-regex-run-actions">
                            <button type="button" class="acu-setting-action-btn" id="btn-regex-apply-now" title="对当前聊天表格立即执行一次启用的正则规则">
                                <i class="fa-solid fa-play"></i> 立即应用
                            </button>
                        </div>
                    </div>
                    <div class="acu-setting-row acu-regex-auto-row">
                        <div class="acu-setting-info"><span class="acu-setting-label">填表后自动应用</span></div>
                        ${renderSegmented('cfg-regex-auto-apply', '填表后自动应用', enableDisableOpts, isRegexAutoApplyEnabled() ? 'enabled' : 'disabled')}
                    </div>
                    <div class="acu-regex-hint">
                        <i class="fa-solid fa-circle-info"></i> 表格正则规则用于自动修改数据库表格内容
                    </div>
                    <div class="acu-regex-rules-list" id="acu-regex-rules-list">
                        ${buildRulesListHtml()}
                    </div>
                    <div class="acu-regex-footer-actions">
                        <button type="button" class="acu-btn-block" id="btn-add-regex-rule">
                            <i class="fa-solid fa-plus"></i> 新建规则
                        </button>
                        <button type="button" class="acu-btn-block" id="btn-import-tavern-regex">
                            <i class="fa-solid fa-file-import"></i> 导入酒馆正则
                        </button>
                    </div>
                </div>
                <input type="file" id="acu-regex-file-preset" accept=".json,application/json" hidden />
                <input type="file" id="acu-regex-file-tavern" accept=".json,application/json" hidden />

                <!-- 嵌套弹窗：新建 / 复制预设名称输入 -->
                <div class="acu-settings-manager-overlay" id="acu-regex-name-modal" role="dialog" aria-modal="true" hidden>
                    <div class="acu-settings-manager-backdrop" data-regex-sub-close="true"></div>
                    <div class="acu-settings-manager-dialog ${themeCls}">
                        <div class="acu-settings-header">
                            <div class="acu-settings-title">
                                <span class="acu-settings-title-icon"><i class="fa-solid fa-tag"></i></span>
                                <span id="acu-regex-name-modal-title">新建预设</span>
                            </div>
                            <button type="button" class="acu-close-btn" data-regex-sub-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                        <div class="acu-settings-manager-body">
                            <div class="acu-slot-field">
                                <label class="acu-slot-label" for="acu-regex-preset-name-input">预设名称</label>
                                <input type="text" id="acu-regex-preset-name-input" class="acu-card-edit-input" placeholder="输入预设名称..." />
                            </div>
                        </div>
                        <div class="acu-dialog-btns">
                            <button type="button" class="acu-dialog-btn" data-regex-sub-close="true">取消</button>
                            <button type="button" class="acu-dialog-btn acu-btn-confirm" id="btn-regex-name-confirm">确认</button>
                        </div>
                    </div>
                </div>

                <!-- 嵌套弹窗：新建 / 编辑正则规则 -->
                <div class="acu-settings-manager-overlay" id="acu-regex-rule-editor-modal" role="dialog" aria-modal="true" hidden>
                    <div class="acu-settings-manager-backdrop" data-regex-sub-close="true"></div>
                    <div class="acu-settings-manager-dialog acu-regex-editor-dialog ${themeCls}">
                        <div class="acu-settings-header">
                            <div class="acu-settings-title">
                                <span class="acu-settings-title-icon"><i class="fa-solid fa-table-list"></i></span>
                                <span id="acu-regex-editor-title">新建规则</span>
                            </div>
                            <button type="button" class="acu-close-btn" data-regex-sub-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                        <div class="acu-settings-manager-body acu-slot-form-body">
                            <div class="acu-slot-field">
                                <label class="acu-slot-label" for="regex-ed-name">规则名称 *</label>
                                <input type="text" id="regex-ed-name" class="acu-card-edit-input" placeholder="例如：清理多余空格" />
                            </div>
                            <div class="acu-slot-field">
                                <label class="acu-slot-label" for="regex-ed-desc">规则描述</label>
                                <textarea id="regex-ed-desc" class="acu-card-edit-input" rows="2" placeholder="可选：规则说明"></textarea>
                            </div>
                            <div class="acu-slot-field">
                                <label class="acu-slot-label" for="regex-ed-pattern">匹配模式 *</label>
                                <input type="text" id="regex-ed-pattern" class="acu-card-edit-input acu-mono-input" placeholder="例如：\\s+ 或 /test/gi" />
                            </div>
                            <div class="acu-slot-field">
                                <label class="acu-slot-label" for="regex-ed-replace">替换内容</label>
                                <input type="text" id="regex-ed-replace" class="acu-card-edit-input acu-mono-input" placeholder="留空表示删除，支持 $1 / $2" />
                            </div>
                            <div class="acu-regex-flags-row">
                                <label class="acu-slot-col-check"><input type="checkbox" id="regex-ed-flag-g" checked /><span>全局 (g)</span></label>
                                <label class="acu-slot-col-check"><input type="checkbox" id="regex-ed-flag-i" /><span>忽略大小写 (i)</span></label>
                                <label class="acu-slot-col-check"><input type="checkbox" id="regex-ed-flag-m" /><span>多行 (m)</span></label>
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">作用范围</span></div>
                                <select id="regex-ed-scope" class="acu-setting-select">
                                    <option value="global">全局</option>
                                    <option value="table">表级</option>
                                    <option value="column">列级</option>
                                </select>
                            </div>
                            <div class="acu-slot-field" id="regex-ed-tables-wrap" hidden>
                                <label class="acu-slot-label" for="regex-ed-tables">表格名（逗号分隔）</label>
                                <input type="text" id="regex-ed-tables" class="acu-card-edit-input" placeholder="${escapeAttr(safeTableNames.slice(0, 2).join(',') || '例如：主角信息表,核心人物表')}" />
                            </div>
                            <div class="acu-slot-field" id="regex-ed-cols-wrap" hidden>
                                <label class="acu-slot-label" for="regex-ed-cols">列名（逗号分隔）</label>
                                <input type="text" id="regex-ed-cols" class="acu-card-edit-input" placeholder="例如：外貌特征,过往经历" />
                            </div>
                            <div class="acu-setting-row">
                                <div class="acu-setting-info"><span class="acu-setting-label">优先级 (1-100)</span></div>
                                <input type="number" id="regex-ed-priority" class="acu-card-edit-input acu-num-small-input" min="1" max="100" value="50" />
                            </div>
                        </div>
                        <div class="acu-dialog-btns">
                            <button type="button" class="acu-dialog-btn" data-regex-sub-close="true">取消</button>
                            <button type="button" class="acu-dialog-btn acu-btn-confirm" id="btn-regex-ed-save">保存</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `.trim());

    $('body').append($overlay);

    let editingRuleId = null;
    let pendingPresetNameMode = null; // 'new' | 'dup'

    const refreshAll = () => {
        $overlay.find('#acu-regex-preset-select').html(buildPresetOptionsHtml());
        $overlay.find('#acu-regex-rules-list').html(buildRulesListHtml());
    };

    const closeSubDialogs = () => {
        const $open = $overlay.find('.acu-settings-manager-overlay').filter((_, el) => !el.hidden);
        if ($open.length) {
            $open.prop('hidden', true);
            return true;
        }
        return false;
    };

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $overlay.remove();
    };
    unbindEsc = bindEscToClose(() => {
        if (!closeSubDialogs()) close();
    });

    $overlay.find('#acu-regex-mgr-close').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-regex-manager-overlay')) close();
    });
    $overlay.on('click', '[data-regex-sub-close="true"]', e => {
        e.stopPropagation();
        closeSubDialogs();
    });

    $overlay.find('#acu-regex-preset-select').on('change', function () {
        setActiveRegexPreset(String($(this).val() || ''));
        refreshAll();
    });

    $overlay.find('#cfg-regex-auto-apply').on('click', '.acu-setting-segmented-option', function () {
        const $opt = $(this);
        const enabled = $opt.attr('data-value') === 'enabled';
        $opt.siblings().removeClass('active').attr('aria-checked', 'false');
        $opt.addClass('active').attr('aria-checked', 'true');
        setRegexAutoApplyEnabled(enabled);
    });

    const openNamePrompt = (mode, title, defaultVal) => {
        pendingPresetNameMode = mode;
        $overlay.find('#acu-regex-name-modal-title').text(title);
        $overlay.find('#acu-regex-preset-name-input').val(defaultVal);
        $overlay.find('#acu-regex-name-modal').prop('hidden', false);
        $overlay.find('#acu-regex-preset-name-input').focus();
    };

    $overlay.find('#btn-regex-dup').on('click', () => {
        const curr = getActiveRegexPreset();
        openNamePrompt('dup', '复制表格正则预设', `${curr?.name || '预设'} 副本`);
    });
    $overlay.find('#btn-regex-new').on('click', () => {
        openNamePrompt('new', '新建表格正则预设', '');
    });
    $overlay.find('#btn-regex-name-confirm').on('click', () => {
        const name = String($overlay.find('#acu-regex-preset-name-input').val() || '').trim();
        const curr = getActiveRegexPreset();
        const res = createRegexPreset(name, pendingPresetNameMode === 'dup' ? curr?.id : null);
        if (!res.ok) {
            showToast('warning', res.message || '创建失败');
            return;
        }
        closeSubDialogs();
        refreshAll();
        showToast('success', `已创建预设「${res.preset.name}」`);
    });

    $overlay.find('#btn-regex-del').on('click', () => {
        const curr = getActiveRegexPreset();
        const res = deleteRegexPreset(curr?.id);
        if (!res.ok) {
            showToast('warning', res.message || '删除失败');
            return;
        }
        refreshAll();
        showToast('info', `已删除预设「${curr?.name || ''}」`);
    });

    $overlay.find('#btn-regex-reset').on('click', () => {
        resetDefaultRegexPreset();
        refreshAll();
        showToast('info', '已恢复默认表格正则预设');
    });

    $overlay.find('#btn-regex-export').on('click', () => {
        const data = exportActiveRegexPresetData();
        const dateStr = new Date().toISOString().slice(0, 10);
        const ok = triggerJsonDownload(`acu-regex-preset-${dateStr}.json`, data);
        if (ok) showToast('success', `已导出预设「${data.preset.name}」`);
        else showToast('error', '当前环境不支持导出下载');
    });

    $overlay.find('#btn-regex-import').on('click', () => {
        const input = $overlay.find('#acu-regex-file-preset')[0];
        if (input) {
            input.value = '';
            input.click();
        }
    });
    $overlay.find('#acu-regex-file-preset').on('change', async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        try {
            const text = await safeFileReadAsText(file);
            const res = importRegexPresetData(JSON.parse(text));
            refreshAll();
            showToast('success', `已导入预设「${res.preset.name}」（${res.ruleCount} 条规则）`);
        } catch (err) {
            showToast('error', `导入预设失败: ${err?.message || '格式无效'}`);
        }
    });

    $overlay.find('#btn-import-tavern-regex').on('click', () => {
        const input = $overlay.find('#acu-regex-file-tavern')[0];
        if (input) {
            input.value = '';
            input.click();
        }
    });
    $overlay.find('#acu-regex-file-tavern').on('change', async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        try {
            const text = await safeFileReadAsText(file);
            const res = importTavernRegexPayload(JSON.parse(text));
            refreshAll();
            showToast('success', `已导入 ${res.imported} 条酒馆正则${res.skipped > 0 ? `（跳过 ${res.skipped} 条无效项）` : ''}`);
        } catch (err) {
            showToast('error', `导入酒馆正则失败: ${err?.message || '格式无效'}`);
        }
    });

    $overlay.find('#btn-regex-apply-now').on('click', async function () {
        if (typeof onApplyRegex !== 'function') {
            showToast('warning', '当前环境未挂载数据库执行上下文');
            return;
        }
        const $btn = $(this);
        $btn.prop('disabled', true);
        try {
            const res = await onApplyRegex();
            if (res && res.updated > 0) {
                const lockedNote = res.skippedLocked > 0 ? `（跳过 ${res.skippedLocked} 处锁定格）` : '';
                showToast('success', `表格正则已处理：修改 ${res.updated} 个单元格${lockedNote}`);
            } else if (res && res.skippedLocked > 0) {
                showToast('warning', `命中 ${res.skippedLocked} 处单元格但均已锁定，未修改`);
            } else {
                showToast('info', '表格正则检查完成：未命中需替换的内容');
            }
        } catch (err) {
            showToast('error', `执行表格正则失败: ${err?.message || '未知错误'}`);
        } finally {
            $btn.prop('disabled', false);
        }
    });

    const syncEditorScopeVisibility = () => {
        const st = String($overlay.find('#regex-ed-scope').val() || 'global');
        $overlay.find('#regex-ed-tables-wrap').prop('hidden', st === 'global');
        $overlay.find('#regex-ed-cols-wrap').prop('hidden', st !== 'column');
    };
    $overlay.find('#regex-ed-scope').on('change', syncEditorScopeVisibility);

    const openRuleEditor = rule => {
        editingRuleId = rule ? rule.id : null;
        $overlay.find('#acu-regex-editor-title').text(rule ? '编辑规则' : '新建规则');
        $overlay.find('#regex-ed-name').val(rule ? rule.name : '');
        $overlay.find('#regex-ed-desc').val(rule ? (rule.description || '') : '');
        $overlay.find('#regex-ed-pattern').val(rule ? rule.pattern : '');
        $overlay.find('#regex-ed-replace').val(rule ? (rule.replacement ?? '') : '');
        $overlay.find('#regex-ed-flag-g').prop('checked', rule ? Boolean(rule.flags?.global) : true);
        $overlay.find('#regex-ed-flag-i').prop('checked', Boolean(rule?.flags?.caseInsensitive));
        $overlay.find('#regex-ed-flag-m').prop('checked', Boolean(rule?.flags?.multiline));
        $overlay.find('#regex-ed-scope').val(rule?.scope?.type || 'global');
        $overlay.find('#regex-ed-tables').val((rule?.scope?.tableNames || []).join(','));
        $overlay.find('#regex-ed-cols').val((rule?.scope?.columnNames || []).join(','));
        $overlay.find('#regex-ed-priority').val(String(rule?.priority || 50));
        syncEditorScopeVisibility();
        $overlay.find('#acu-regex-rule-editor-modal').prop('hidden', false);
        $overlay.find('#regex-ed-name').focus();
    };

    $overlay.find('#btn-add-regex-rule').on('click', () => openRuleEditor(null));
    $overlay.find('#btn-regex-ed-save').on('click', () => {
        const scopeType = String($overlay.find('#regex-ed-scope').val() || 'global');
        const res = upsertRegexRule({
            name: String($overlay.find('#regex-ed-name').val() || ''),
            description: String($overlay.find('#regex-ed-desc').val() || ''),
            pattern: String($overlay.find('#regex-ed-pattern').val() || ''),
            replacement: String($overlay.find('#regex-ed-replace').val() || ''),
            flags: {
                global: $overlay.find('#regex-ed-flag-g').is(':checked'),
                caseInsensitive: $overlay.find('#regex-ed-flag-i').is(':checked'),
                multiline: $overlay.find('#regex-ed-flag-m').is(':checked'),
            },
            scope: {
                type: scopeType,
                tableNames: String($overlay.find('#regex-ed-tables').val() || ''),
                columnNames: String($overlay.find('#regex-ed-cols').val() || ''),
            },
            priority: Number($overlay.find('#regex-ed-priority').val()) || 50,
            enabled: true,
        }, editingRuleId);
        if (!res.ok) {
            showToast('warning', res.message || '保存失败');
            return;
        }
        closeSubDialogs();
        refreshAll();
        showToast('success', editingRuleId ? '规则已更新' : '已新增规则');
    });

    $overlay.find('#acu-regex-rules-list')
        .on('click', '.acu-regex-toggle-btn', function () {
            const id = String($(this).attr('data-rule-id') || '');
            if (!id) return;
            toggleRegexRuleEnabled(id);
            refreshAll();
        })
        .on('click', '.acu-regex-rule-edit', function () {
            const id = String($(this).attr('data-rule-id') || '');
            const rule = (getActiveRegexPreset()?.rules || []).find(r => r.id === id);
            if (rule) openRuleEditor(rule);
        })
        .on('click', '.acu-regex-rule-del', function () {
            const id = String($(this).attr('data-rule-id') || '');
            if (!id) return;
            deleteRegexRule(id);
            refreshAll();
            showToast('info', '已删除规则');
        });
}

/**
 * 轻量标签输入弹窗（替代 window.prompt，支持点选已有标签或输入新标签）
 */
export function showTagInputModal({ title = '添加标签', placeholder = '输入标签名（最多24字）...', existingTags = null, onSubmit } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-tag-input-overlay').remove();

    const config = getConfig();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const tags = Array.isArray(existingTags) ? existingTags : getAllFavoriteTags();
    const quickChipsHtml = tags.length > 0
        ? `
            <div class="acu-tag-quick-chips">
                ${tags.map(t => `<button type="button" class="acu-fav-filter-chip acu-tag-quick-pick" data-tag="${escapeAttr(t)}"><i class="fa-solid fa-tag"></i> ${escapeHtml(t)}</button>`).join('')}
            </div>
        `
        : '';

    const $overlay = $(`
        <div class="acu-edit-overlay acu-sub-overlay acu-tag-input-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog acu-confirm-manager-dialog ${themeCls}" role="dialog" aria-modal="true" style="width:min(92vw, 380px);">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-tag"></i></span>
                        <span>${escapeHtml(title)}</span>
                    </div>
                    <button type="button" class="acu-close-btn" id="acu-tag-modal-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                </div>
                <div class="acu-settings-manager-body">
                    <input type="text" id="acu-tag-modal-input" class="acu-card-edit-input" maxlength="24" placeholder="${escapeAttr(placeholder)}" autocomplete="off" />
                    ${quickChipsHtml}
                </div>
                <div class="acu-dialog-btns">
                    <button type="button" class="acu-dialog-btn" id="acu-tag-modal-cancel">取消</button>
                    <button type="button" class="acu-dialog-btn acu-btn-confirm" id="acu-tag-modal-ok"><i class="fa-solid fa-check"></i> 确定</button>
                </div>
            </div>
        </div>
    `.trim());

    $('body').append($overlay);
    const $input = $overlay.find('#acu-tag-modal-input');
    $input.trigger('focus');

    let unbindEsc = () => {};
    const close = () => {
        unbindEsc();
        $overlay.remove();
    };
    unbindEsc = bindEscToClose(close);

    const submitVal = raw => {
        const val = String(raw ?? '').trim().slice(0, 24);
        if (!val) {
            showToast('warning', '标签名称不能为空');
            return;
        }
        close();
        if (typeof onSubmit === 'function') onSubmit(val);
    };

    $overlay.find('#acu-tag-modal-close, #acu-tag-modal-cancel').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-tag-input-overlay')) close();
    });
    $overlay.find('#acu-tag-modal-ok').on('click', () => submitVal($input.val()));
    $input.on('keydown', e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            submitVal($input.val());
        }
    });
    $overlay.on('click', '.acu-tag-quick-pick', function () {
        submitVal($(this).attr('data-tag'));
    });
}

export function showSettingsModal(allTableNames, { tablesByName = null, onRender, onEnterSort, onResetOrder, onClearCache, onApplyRegex, onConfigRestored } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-edit-overlay').remove();

    const safeTableNames = Array.isArray(allTableNames) ? allTableNames.filter(Boolean) : [];
    const config = getConfig();
    const initialTab = getSettingsActiveTab();
    const SETTINGS_TABS = [
        { id: 'appearance', label: '外观样式', icon: 'fa-palette' },
        { id: 'layout', label: '布局交互', icon: 'fa-sliders' },
        { id: 'tables', label: '表格导航', icon: 'fa-table-cells-large' },
        { id: 'specialize', label: '表格特化', icon: 'fa-wand-magic-sparkles' },
        { id: 'compat', label: '兼容选项', icon: 'fa-puzzle-piece' },
        { id: 'tools', label: '工具维护', icon: 'fa-screwdriver-wrench' },
    ];

    const activeHighlight = config.highlightColor || 'cyan';
    const isCustomHighlight = Boolean(
        activeHighlight && !HIGHLIGHT_COLORS[activeHighlight] && String(activeHighlight).startsWith('#')
    );
    const rainbowGrad = 'conic-gradient(red, orange, yellow, green, blue, indigo, violet, red)';

    const actionDefById = new Map(ACTION_BUTTON_DEFS.map(def => [def.id, def]));
    const SYSTEM_TAB_META = {
        [TAB_DASHBOARD]: { label: '仪表盘', icon: 'fa-chart-line', cfgKey: 'showDashboard' },
        [TAB_CHANGES]: { label: '审核', icon: 'fa-code-compare', cfgKey: 'showChangesTab' },
        [TAB_VARIABLES]: { label: '变量', icon: 'fa-code-branch', cfgKey: 'showVariablesTab' },
        [TAB_FAVORITES]: { label: '收藏夹', icon: 'fa-star', cfgKey: 'showFavoritesTab' },
    };
    const HEAD_SYSTEM_TABS = [TAB_DASHBOARD, TAB_CHANGES, TAB_FAVORITES, TAB_VARIABLES];

    const getOrderedNavKeysForManager = () => {
        const allValid = [...HEAD_SYSTEM_TABS, ...safeTableNames];
        const savedOrder = getSavedTableOrder();
        if (!savedOrder || savedOrder.length === 0) return allValid;
        const validSaved = savedOrder.filter(key => allValid.includes(key));
        const missingHead = HEAD_SYSTEM_TABS.filter(key => !validSaved.includes(key));
        const remainderTables = safeTableNames.filter(name => !validSaved.includes(name));
        return missingHead.concat(validSaved, remainderTables);
    };

    const buildThemeOptionsHtml = (selectedId, { includeSyncAndDefault = false } = {}) => {
        const allOpts = getAllThemeOptions();
        const builtins = allOpts.filter(t => !t.isCustom);
        const customs = allOpts.filter(t => t.isCustom);
        let html = '';
        if (includeSyncAndDefault) {
            html += `<option value="sync" ${selectedId === 'sync' ? 'selected' : ''}>跟随前端</option>`;
            html += `<option value="default" ${selectedId === 'default' ? 'selected' : ''}>不覆写</option>`;
        }
        if (customs.length > 0) {
            html += `<optgroup label="自定义主题">${customs.map(t => `<option value="${escapeAttr(t.id)}" ${t.id === selectedId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}</optgroup>`;
            html += `<optgroup label="内置主题">${builtins.map(t => `<option value="${escapeAttr(t.id)}" ${t.id === selectedId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}</optgroup>`;
        } else {
            html += builtins.map(t => `<option value="${escapeAttr(t.id)}" ${t.id === selectedId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('');
        }
        return html;
    };

    const buildThemeQuickSwatchesHtml = selectedId => {
        const allOpts = getAllThemeOptions();
        return allOpts.map(opt => {
            const v = getResolvedThemeVars(opt.id) || {};
            const isNative = opt.id === 'native';
            const bg = isNative ? '#272b33' : (v.bgPanel || '#252525');
            const card = isNative ? '#353c48' : (v.cardBg || bg);
            const accent = isNative ? '#88aadd' : (v.accent || v.uiColor || '#9b8cd9');
            const orbBg = `linear-gradient(135deg, ${bg} 0%, ${card} 52%, ${accent} 53%, ${accent} 100%)`;
            const active = opt.id === selectedId;
            return `
                <button type="button" class="acu-theme-swatch-chip ${active ? 'active' : ''}" data-theme-id="${escapeAttr(opt.id)}" title="${escapeAttr(opt.name)}" aria-pressed="${active ? 'true' : 'false'}">
                    <span class="acu-theme-swatch-orb" style="background:${escapeAttr(orbBg)};"></span>
                    <span class="acu-theme-swatch-name">${escapeHtml(opt.name)}</span>
                </button>
            `;
        }).join('');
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
        const defs = getAllSpecializationDefs(currCfg);
        return defs.map(def => {
            const kwStr = (def.keywords || []).join(', ');
            const delBtnHtml = def.isCustom
                ? `<button type="button" class="acu-table-mini-btn acu-spec-del-btn" data-spec-id="${escapeAttr(def.id)}" title="删除自定义特化"><i class="fa-solid fa-trash"></i></button>`
                : '';
            return `
                <div class="acu-spec-rule-card" data-spec-id="${escapeAttr(def.id)}">
                    <div class="acu-spec-rule-head">
                        <span class="acu-spec-rule-title">
                            <i class="fa-solid ${escapeAttr(def.icon)}"></i>
                            <span>${escapeHtml(def.name)}</span>
                            ${def.isCustom ? '<span class="acu-spec-custom-tag">自定义</span>' : ''}
                        </span>
                        <div class="acu-spec-rule-actions">
                            <button type="button" class="acu-table-mini-btn acu-spec-edit-btn" data-spec-id="${escapeAttr(def.id)}" title="自定义名称、图标与列映射">
                                <i class="fa-solid fa-sliders"></i>
                            </button>
                            ${delBtnHtml}
                            <button type="button" class="acu-setting-switch acu-spec-rule-toggle ${def.enabled ? 'is-on' : ''}" data-spec-id="${escapeAttr(def.id)}" role="switch" aria-checked="${def.enabled ? 'true' : 'false'}" aria-label="${escapeAttr(def.name)}" data-value="${def.enabled ? 'enabled' : 'disabled'}">
                                <span class="acu-switch-track"><span class="acu-switch-thumb"></span></span>
                            </button>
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
        const allDefs = getAllSpecializationDefs(currCfg);
        if (safeTableNames.length === 0) {
            return '<div class="acu-empty-hint">当前聊天暂无数据表</div>';
        }
        return safeTableNames.map(tName => {
            const matchedId = matchSpecializationByKeywords(tName, currCfg);
            const matchedDef = matchedId !== 'default' ? getSpecializationDef(matchedId, currCfg) : null;
            const autoLabel = matchedDef ? `自动 (${matchedDef.name})` : '自动 (默认卡片)';
            const overrideVal = Object.prototype.hasOwnProperty.call(tableOverrides, tName) ? tableOverrides[tName] : 'auto';
            const iconClass = getIconForTableName(tName);
            const activeSpecId = overrideVal === 'auto' ? matchedId : overrideVal;
            const activeDef = activeSpecId && activeSpecId !== 'default' ? getSpecializationDef(activeSpecId, currCfg) : null;
            const editTargetId = activeDef && activeDef.isCustom ? activeDef.id : '';
            return `
                <div class="acu-spec-override-row">
                    <span class="acu-spec-override-name" title="${escapeAttr(tName)}">
                        <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                        <span>${escapeHtml(tName)}</span>
                    </span>
                    <div class="acu-spec-override-actions">
                        <select class="acu-setting-select acu-spec-table-select" data-table="${escapeAttr(tName)}">
                            <option value="auto" ${overrideVal === 'auto' ? 'selected' : ''}>${escapeHtml(autoLabel)}</option>
                            <option value="default" ${overrideVal === 'default' ? 'selected' : ''}>默认卡片</option>
                            ${allDefs.map(def => `<option value="${escapeAttr(def.id)}" ${overrideVal === def.id ? 'selected' : ''}>${escapeHtml(def.isCustom ? `[自定义] ${def.name}` : def.name)}</option>`).join('')}
                        </select>
                        <button type="button" class="acu-setting-action-btn acu-spec-quick-customize-btn" data-table="${escapeAttr(tName)}" data-edit-spec="${escapeAttr(editTargetId)}" title="针对「${escapeAttr(tName)}」可视化定制外观">
                            <i class="fa-solid fa-wand-magic-sparkles"></i><span>自定义</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    };

    // 表格管理：统一管理仪表盘、数据表与内置功能面板（审核/变量/收藏夹）
    const buildTableManagerHtml = () => {
        const currCfg = getConfig();
        const ordered = getOrderedNavKeysForManager();
        const hiddenList = getHiddenTables();
        const reversedList = getReverseOrderTables();
        const stylesMap = getTableStyles();
        return ordered.map((navKey, idx) => {
            const sysMeta = SYSTEM_TAB_META[navKey] || null;
            const isSystemTab = Boolean(sysMeta);
            const isHidden = isSystemTab
                ? (sysMeta.cfgKey === 'showDashboard' ? !currCfg.showDashboard : currCfg[sysMeta.cfgKey] === false)
                : hiddenList.includes(navKey);
            const isReversed = !isSystemTab && reversedList.includes(navKey);
            const isGrid = !isSystemTab && stylesMap[navKey] === 'grid';
            const attrKey = escapeAttr(navKey);
            const displayLabel = isSystemTab ? sysMeta.label : navKey;
            const iconClass = isSystemTab ? sysMeta.icon : getIconForTableName(navKey);
            const dataTableBtns = isSystemTab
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
                <div class="acu-table-manager-item ${isHidden ? 'hidden-table' : ''}" data-nav-key="${attrKey}" ${isSystemTab ? '' : `data-table="${attrKey}"`}>
                    <span class="acu-drag-handle" title="按住上下拖动排序" role="button" tabindex="0"><i class="fa-solid fa-grip-vertical"></i></span>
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
                    <span class="acu-drag-handle" title="按住上下拖动排序" role="button" tabindex="0"><i class="fa-solid fa-grip-vertical"></i></span>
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
    const initialTabMeta = SETTINGS_TABS.find(t => t.id === initialTab) || SETTINGS_TABS[0];

    const $dialog = $(`
        <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
            <div class="acu-edit-dialog acu-settings-dialog ${themeCls}" role="dialog" aria-modal="true">
                <!-- 移动端紧凑顶栏（桌面端隐藏，桌面端由左侧边栏品牌区 + 右侧分类标题栏承载） -->
                <div class="acu-settings-header acu-settings-mobile-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-sliders"></i></span>
                        <span>前端设置</span>
                        <span class="acu-version-badge">v${SCRIPT_VERSION}</span>
                    </div>
                    <div class="acu-settings-header-right">
                        <button type="button" class="acu-close-btn acu-settings-close-trigger" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>

                <div class="acu-settings-workspace">
                    <nav class="acu-settings-sidebar" aria-label="设置分类">
                        <div class="acu-settings-brand">
                            <span class="acu-settings-brand-icon"><i class="fa-solid fa-sliders"></i></span>
                            <span class="acu-settings-brand-text">前端设置</span>
                            <span class="acu-version-badge">v${SCRIPT_VERSION}</span>
                        </div>
                        <div class="acu-settings-nav-list">
                            ${SETTINGS_TABS.map(tab => `
                                <button type="button" class="acu-settings-nav-item ${initialTab === tab.id ? 'active' : ''}" data-settings-tab="${escapeAttr(tab.id)}">
                                    <i class="fa-solid ${escapeAttr(tab.icon)}"></i>
                                    <span>${escapeHtml(tab.label)}</span>
                                </button>
                            `).join('')}
                        </div>
                    </nav>

                    <div class="acu-settings-main">
                        <div class="acu-settings-pane-header">
                            <div class="acu-settings-pane-heading">
                                <span class="acu-settings-pane-icon" id="acu-settings-pane-icon"><i class="fa-solid ${escapeAttr(initialTabMeta.icon)}"></i></span>
                                <span class="acu-settings-pane-title" id="acu-settings-pane-title">${escapeHtml(initialTabMeta.label)}</span>
                            </div>
                            <button type="button" class="acu-close-btn acu-settings-close-trigger" id="dlg-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>

                        <div class="acu-settings-pane">
                        <!-- 1. 外观样式 -->
                        <section class="acu-settings-panel" data-settings-panel="appearance" ${initialTab === 'appearance' ? '' : 'hidden'}>
                            <div class="acu-set-section">
                                <div class="acu-set-section-title">主题与数据库美化</div>
                                <div class="acu-set-card">
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">背景主题</span></div>
                                            <div class="acu-theme-row-actions">
                                                <select id="cfg-theme" class="acu-setting-select">
                                                    ${buildThemeOptionsHtml(config.theme)}
                                                </select>
                                                <button type="button" id="cfg-open-theme-studio" class="acu-setting-action-btn acu-theme-custom-btn" title="新建或编辑自定义背景主题">
                                                    <i class="fa-solid fa-palette"></i><span>自定义</span>
                                                </button>
                                            </div>
                                        </div>
                                        <div class="acu-theme-quick-strip" id="acu-theme-quick-strip" role="list" aria-label="快速切换背景主题">
                                            ${buildThemeQuickSwatchesHtml(config.theme)}
                                        </div>
                                    </div>
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">数据库面板主题</span></div>
                                            <select id="cfg-db-theme" class="acu-setting-select">
                                                ${buildThemeOptionsHtml(config.dbTheme || 'sync', { includeSyncAndDefault: true })}
                                            </select>
                                        </div>
                                        <div class="acu-set-subpanel" id="row-sync-db-popup" ${config.dbTheme === 'default' ? 'hidden' : ''}>
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">同步数据库弹窗</span></div>
                                                ${renderSwitch('cfg-sync-db-popup', '同步数据库弹窗', config.syncDbPopup !== false)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="acu-set-section">
                                <div class="acu-set-section-title">字体与排版</div>
                                <div class="acu-set-card">
                                    <div class="acu-setting-row">
                                        <div class="acu-setting-info"><span class="acu-setting-label">字体风格</span></div>
                                        <select id="cfg-font-family" class="acu-setting-select">
                                            ${FONTS.map(f => `<option value="${f.id}" ${f.id === config.fontFamily ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('')}
                                        </select>
                                    </div>
                                    <div class="acu-font-metrics-grid">
                                        <div class="acu-font-metric-cell">
                                            <span class="acu-font-metric-label">界面字号</span>
                                            <div class="acu-stepper" data-key="fontSize" data-min="10" data-max="22" data-step="1" data-unit="px">
                                                <button type="button" class="acu-stepper-btn acu-stepper-dec" aria-label="减小界面字号"><i class="fa-solid fa-minus"></i></button>
                                                <span class="acu-stepper-value" id="val-fontSize">${config.fontSize}px</span>
                                                <button type="button" class="acu-stepper-btn acu-stepper-inc" aria-label="增大界面字号"><i class="fa-solid fa-plus"></i></button>
                                            </div>
                                        </div>
                                        <div class="acu-font-metric-cell">
                                            <span class="acu-font-metric-label">选项字号</span>
                                            <div class="acu-stepper" data-key="optionFontSize" data-min="10" data-max="22" data-step="1" data-unit="px">
                                                <button type="button" class="acu-stepper-btn acu-stepper-dec" aria-label="减小选项字号"><i class="fa-solid fa-minus"></i></button>
                                                <span class="acu-stepper-value" id="val-optionFontSize">${config.optionFontSize || 12}px</span>
                                                <button type="button" class="acu-stepper-btn acu-stepper-inc" aria-label="增大选项字号"><i class="fa-solid fa-plus"></i></button>
                                            </div>
                                        </div>
                                        <div class="acu-font-metric-cell">
                                            <span class="acu-font-metric-label">导航字号</span>
                                            <div class="acu-stepper" data-key="navFontSize" data-min="10" data-max="20" data-step="1" data-unit="px">
                                                <button type="button" class="acu-stepper-btn acu-stepper-dec" aria-label="减小导航字号"><i class="fa-solid fa-minus"></i></button>
                                                <span class="acu-stepper-value" id="val-navFontSize">${config.navFontSize || 13}px</span>
                                                <button type="button" class="acu-stepper-btn acu-stepper-inc" aria-label="增大导航字号"><i class="fa-solid fa-plus"></i></button>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="acu-setting-row">
                                        <div class="acu-setting-info"><span class="acu-setting-label">长文本限高折叠</span></div>
                                        ${renderSwitch('cfg-limit-height', '长文本限高折叠', Boolean(config.limitLongText))}
                                    </div>
                                </div>
                            </div>

                            <div class="acu-set-section">
                                <div class="acu-set-section-title">更新高亮</div>
                                <div class="acu-set-card">
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">高亮表格更新</span></div>
                                            ${renderSwitch('cfg-highlight-new', '高亮表格更新', Boolean(config.highlightNew))}
                                        </div>
                                        <div class="acu-set-subpanel" id="row-highlight-color" ${config.highlightNew ? '' : 'hidden'}>
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">高亮色</span></div>
                                                <div class="acu-color-row" id="cfg-color-opts">
                                                    ${Object.keys(HIGHLIGHT_COLORS).map(k => `<div class="acu-color-circle ${activeHighlight === k ? 'selected' : ''}" data-val="${k}" title="${HIGHLIGHT_COLORS[k].name}" style="background-color:${HIGHLIGHT_COLORS[k].main}"></div>`).join('')}
                                                    <div class="acu-custom-color-btn ${isCustomHighlight ? 'selected' : ''}" title="自定义高亮色">
                                                        <div class="acu-custom-bg" style="background:${isCustomHighlight ? escapeAttr(activeHighlight) : rainbowGrad}"></div>
                                                        <input type="color" id="cfg-highlight-custom" value="${isCustomHighlight ? escapeAttr(activeHighlight) : '#00d2d3'}" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <!-- 2. 布局交互 -->
                        <section class="acu-settings-panel" data-settings-panel="layout" ${initialTab === 'layout' ? '' : 'hidden'}>
                            <div class="acu-set-section">
                                <div class="acu-set-section-title">浏览与卡片</div>
                                <div class="acu-set-card">
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">布局模式</span></div>
                                            ${renderSegmented('cfg-layout', '布局模式', [
                                                { value: 'horizontal', label: '横向滚动' },
                                                { value: 'vertical', label: '竖向滚动' },
                                            ], config.layout === 'vertical' ? 'vertical' : 'horizontal')}
                                        </div>
                                        <div class="acu-set-subpanel" id="row-horizontal-scrollbar" ${config.layout === 'vertical' ? 'hidden' : ''}>
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">横向滚动条</span></div>
                                                ${renderSwitch('cfg-horizontal-scrollbar', '横向滚动条', config.showHorizontalScrollbar !== false)}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="acu-setting-row">
                                        <div class="acu-setting-info"><span class="acu-setting-label">卡片顺序</span></div>
                                        ${renderSegmented('cfg-display-order', '卡片顺序', [
                                            { value: 'normal', label: '正序' },
                                            { value: 'reverse', label: '倒序' },
                                        ], (safeTableNames.length > 0 && safeTableNames.every(n => getReverseOrderTables().includes(n))) ? 'reverse' : 'normal')}
                                    </div>
                                    <div class="acu-setting-row">
                                        <div class="acu-setting-info"><span class="acu-setting-label">卡片宽度</span></div>
                                        <div class="acu-stepper" data-key="cardWidth" data-min="200" data-max="520" data-step="10" data-unit="px">
                                            <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                            <span class="acu-stepper-value" id="val-cardWidth">${config.cardWidth || 280}px</span>
                                            <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                        </div>
                                    </div>
                                    <div class="acu-setting-row">
                                        <div class="acu-setting-info"><span class="acu-setting-label">每页卡片数</span></div>
                                        <div class="acu-stepper" data-key="itemsPerPage" data-min="5" data-max="200" data-step="5" data-unit="">
                                            <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                            <span class="acu-stepper-value" id="val-itemsPerPage">${config.itemsPerPage || 20}</span>
                                            <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                        </div>
                                    </div>
                                    <div class="acu-setting-row">
                                        <div class="acu-setting-info"><span class="acu-setting-label">移动端导航栏列数</span></div>
                                        ${renderSegmented('cfg-grid-cols', '移动端导航栏列数', [
                                            { value: '2', label: '2列' },
                                            { value: '3', label: '3列' },
                                            { value: '4', label: '4列' },
                                            { value: '0', label: '自动' },
                                        ], ['2', '3', '4'].includes(String(config.gridColumns || 0)) ? String(config.gridColumns) : '0')}
                                    </div>
                                </div>
                            </div>

                            <div class="acu-set-section">
                                <div class="acu-set-section-title">仪表盘与选项面板</div>
                                <div class="acu-set-card">
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">仪表盘</span></div>
                                            ${renderSwitch('cfg-show-dash', '仪表盘', Boolean(config.showDashboard))}
                                        </div>
                                        <div class="acu-set-subpanel" id="row-dash-pos" ${config.showDashboard ? '' : 'hidden'}>
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">仪表盘位置</span></div>
                                                ${renderSegmented('cfg-dash-pos', '仪表盘位置', [
                                                    { value: 'panel', label: '表格导航栏' },
                                                    { value: 'embedded', label: '消息内嵌' },
                                                ], config.dashboardPosition === 'embedded' ? 'embedded' : 'panel')}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">选项面板</span></div>
                                            ${renderSwitch('cfg-show-option', '选项面板', Boolean(config.showOptionPanel))}
                                        </div>
                                        <div class="acu-set-subpanel" id="row-option-pos" ${config.showOptionPanel ? '' : 'hidden'}>
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">选项面板位置</span></div>
                                                ${renderSegmented('cfg-option-pos', '选项面板位置', [
                                                    { value: 'bottom', label: '悬浮底部' },
                                                    { value: 'message', label: '跟随消息' },
                                                    { value: 'viewport', label: '固定底部' },
                                                ], config.optionPanelPosition === 'bottom' ? 'bottom' : (config.optionPanelPosition === 'viewport' ? 'viewport' : 'message'))}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="acu-setting-row" id="row-auto-send">
                                        <div class="acu-setting-info"><span class="acu-setting-label">点击选项后</span></div>
                                        ${renderSegmented('cfg-auto-send', '点击选项后', [
                                            { value: 'send', label: '直接发送' },
                                            { value: 'input', label: '填入输入框' },
                                        ], config.clickOptionToAutoSend ? 'send' : 'input')}
                                    </div>
                                </div>
                            </div>

                            <div class="acu-set-section">
                                <div class="acu-set-section-title">导航盘与收起</div>
                                <div class="acu-set-card">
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
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">收起样式</span></div>
                                            ${renderSegmented('cfg-collapse-style', '收起样式', [
                                                { value: 'bar', label: '长条' },
                                                { value: 'pill', label: '胶囊' },
                                                { value: 'floating', label: '浮球' },
                                            ], config.collapseStyle === 'pill' ? 'pill' : (config.collapseStyle === 'floating' ? 'floating' : 'bar'))}
                                        </div>
                                        <div class="acu-set-subpanel" id="row-collapse-pos" ${config.collapseStyle === 'pill' ? '' : 'hidden'}>
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">收起位置</span></div>
                                                ${renderSegmented('cfg-collapse-pos', '收起位置', [
                                                    { value: 'left', label: '靠左' },
                                                    { value: 'center', label: '居中' },
                                                    { value: 'right', label: '靠右' },
                                                ], config.collapsePosition || 'center')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <!-- 3. 表格导航（直接内嵌，告别套娃二级弹窗） -->
                        <section class="acu-settings-panel" data-settings-panel="tables" ${initialTab === 'tables' ? '' : 'hidden'}>
                            <div class="acu-set-section">
                                <div class="acu-set-section-title">
                                    <span>表格与系统面板 (${safeTableNames.length + 4})</span>
                                </div>
                                <div class="acu-set-card acu-set-card-padded">
                                    <div class="acu-table-manager-list acu-settings-inline-list" id="acu-table-manager-list">
                                        ${buildTableManagerHtml()}
                                    </div>
                                </div>
                            </div>

                            <div class="acu-set-section">
                                <div class="acu-set-section-title">
                                    <span>快捷操作按钮 (${ACTION_BUTTON_DEFS.length})</span>
                                </div>
                                <div class="acu-set-card acu-set-card-padded">
                                    <div class="acu-table-manager-list acu-settings-inline-list" id="acu-action-manager-list">
                                        ${buildActionManagerHtml()}
                                    </div>
                                    <div class="acu-settings-actions-row">
                                        <button type="button" class="acu-btn-block" id="btn-enter-sort"><i class="fa-solid fa-arrows-left-right"></i> 导航栏点选排序</button>
                                        <button type="button" class="acu-btn-block" id="btn-reset-order" title="按数据库 orderNo 恢复表格与按钮默认顺序"><i class="fa-solid fa-rotate-left"></i> 恢复默认排序</button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <!-- 4. 表格特化（按表快速一键美化置顶 + 精简模板管理） -->
                        <section class="acu-settings-panel" data-settings-panel="specialize" ${initialTab === 'specialize' ? '' : 'hidden'}>
                            <div class="acu-set-section">
                                <div class="acu-set-section-title acu-spec-section-header">
                                    <span class="acu-spec-section-heading">按表快速美化 (${safeTableNames.length})</span>
                                    <div class="acu-spec-section-actions">
                                        <button type="button" class="acu-setting-action-btn acu-spec-toolbar-btn is-primary" id="btn-add-custom-spec">
                                            <i class="fa-solid fa-plus"></i><span>新建模板</span>
                                        </button>
                                        <button type="button" class="acu-setting-action-btn acu-spec-toolbar-btn" id="btn-import-specs" title="导入特化方案 JSON">
                                            <i class="fa-solid fa-file-import"></i><span>导入方案</span>
                                        </button>
                                        <button type="button" class="acu-setting-action-btn acu-spec-toolbar-btn" id="btn-export-specs" title="导出特化方案 JSON">
                                            <i class="fa-solid fa-file-export"></i><span>导出方案</span>
                                        </button>
                                        <button type="button" class="acu-setting-action-btn acu-spec-toolbar-btn" id="btn-reset-specializations">
                                            <i class="fa-solid fa-rotate-left"></i><span>恢复默认</span>
                                        </button>
                                    </div>
                                </div>
                                <div class="acu-set-card acu-set-card-padded">
                                    <div class="acu-spec-override-list" id="acu-spec-overrides-list">
                                        ${buildSpecOverridesHtml()}
                                    </div>
                                </div>
                            </div>

                            <div class="acu-set-section">
                                <div class="acu-set-section-title">
                                    <span>特化模板管理（默认仅启用选项列表）</span>
                                </div>
                                <div class="acu-set-card acu-set-card-padded">
                                    <div class="acu-spec-rule-list" id="acu-spec-rules-list">
                                        ${buildSpecRulesHtml()}
                                    </div>
                                </div>
                            </div>
                            <input type="file" id="acu-spec-import-file" accept=".json,application/json" hidden />
                        </section>

                        <!-- 5. 兼容选项 -->
                        <section class="acu-settings-panel" data-settings-panel="compat" ${initialTab === 'compat' ? '' : 'hidden'}>
                            <div class="acu-set-section">
                                <div class="acu-set-section-title">骰子前端显示兼容</div>
                                <div class="acu-set-card">
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">兼容骰子前端显示</span></div>
                                            ${renderSwitch('cfg-dice-compat', '兼容骰子前端显示', config.diceDisplayCompat !== false)}
                                        </div>
                                        <div class="acu-set-subpanel" id="subpanel-dice-compat" ${config.diceDisplayCompat !== false ? '' : 'hidden'}>
                                            <div class="acu-setting-row" id="row-dice-char-preview">
                                                <div class="acu-setting-info"><span class="acu-setting-label">关联角色点击预览</span></div>
                                                ${renderSwitch('cfg-dice-char-preview', '关联角色点击预览', Boolean(config.diceCharPreview))}
                                            </div>
                                            <div class="acu-setting-row" id="row-dice-numeric-badge">
                                                <div class="acu-setting-info"><span class="acu-setting-label">数值气泡徽章</span></div>
                                                ${renderSwitch('cfg-dice-numeric-badge', '数值气泡徽章', Boolean(config.diceNumericBadge))}
                                            </div>
                                            <div class="acu-setting-row" id="row-dice-unified-badge">
                                                <div class="acu-setting-info"><span class="acu-setting-label">同列气泡统一优化</span></div>
                                                ${renderSwitch('cfg-dice-unified-badge', '同列气泡统一优化', config.diceUnifiedBadge !== false)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="acu-set-section acu-desktop-only-section">
                                <div class="acu-set-section-title">骰子前端导航兼容（仅电脑端）</div>
                                <div class="acu-set-card">
                                    <div class="acu-set-block">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">兼容骰子前端导航</span></div>
                                            ${renderSwitch('cfg-actions-bottom-right', '兼容骰子前端导航', Boolean(config.actionsBottomRight))}
                                        </div>
                                        <div class="acu-set-subpanel" id="row-dice-nav-aligned" ${config.actionsBottomRight ? '' : 'hidden'}>
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">电脑端按钮排布</span></div>
                                                ${renderSegmented('cfg-dice-nav-aligned', '电脑端按钮排布', [
                                                    { value: 'compact', label: '紧凑' },
                                                    { value: 'aligned', label: '对齐' },
                                                ], config.diceNavAligned ? 'aligned' : 'compact')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="acu-set-section">
                                <div class="acu-set-section-title">数据库通知</div>
                                <div class="acu-set-card">
                                    <div class="acu-setting-row">
                                        <div class="acu-setting-info"><span class="acu-setting-label"><i class="fa-solid fa-bell"></i> 数据库弹窗</span></div>
                                        ${renderSwitch('cfg-db-toast', '数据库弹窗', config.dbToastEnabled !== false)}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <!-- 6. 工具维护 -->
                        <section class="acu-settings-panel" data-settings-panel="tools" ${initialTab === 'tools' ? '' : 'hidden'}>
                            <div class="acu-set-section">
                                <div class="acu-set-section-title">预设与工具</div>
                                <div class="acu-set-tools-grid">
                                    <button type="button" id="cfg-open-icon-manager" class="acu-set-tool-card">
                                        <span class="acu-set-tool-main">
                                            <span class="acu-set-tool-icon"><i class="fa-solid fa-icons"></i></span>
                                            <span class="acu-set-tool-name">图标预设管理</span>
                                        </span>
                                        <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                    </button>
                                    <button type="button" id="cfg-open-regex-manager" class="acu-set-tool-card">
                                        <span class="acu-set-tool-main">
                                            <span class="acu-set-tool-icon"><i class="fa-solid fa-table-list"></i></span>
                                            <span class="acu-set-tool-name">表格正则预设</span>
                                        </span>
                                        <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                    </button>
                                    <button type="button" id="cfg-open-debug-console" class="acu-set-tool-card">
                                        <span class="acu-set-tool-main">
                                            <span class="acu-set-tool-icon"><i class="fa-solid fa-bug"></i></span>
                                            <span class="acu-set-tool-name">Debug控制台</span>
                                        </span>
                                        <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                    </button>
                                    <button type="button" id="cfg-open-config-backup" class="acu-set-tool-card">
                                        <span class="acu-set-tool-main">
                                            <span class="acu-set-tool-icon"><i class="fa-solid fa-layer-group"></i></span>
                                            <span class="acu-set-tool-name">配置方案与备份</span>
                                        </span>
                                        <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                    </button>
                                    <button type="button" id="cfg-open-auto-update" class="acu-set-tool-card">
                                        <span class="acu-set-tool-main">
                                            <span class="acu-set-tool-icon"><i class="fa-solid fa-cloud-arrow-down"></i></span>
                                            <span class="acu-set-tool-name">检查与自动更新</span>
                                        </span>
                                        <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                    </button>
                                </div>
                            </div>

                            <div class="acu-set-section">
                                <div class="acu-set-section-title">缓存重置</div>
                                <div class="acu-set-card acu-set-danger-card">
                                    <div class="acu-setting-row">
                                        <div class="acu-setting-info">
                                            <span class="acu-setting-label"><i class="fa-solid fa-trash-can"></i> 清空本地缓存</span>
                                        </div>
                                        <button type="button" id="cfg-clear-local-cache" class="acu-setting-action-btn acu-btn-danger-ghost">
                                            <i class="fa-solid fa-eraser"></i><span>清空</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 清空本地缓存确认框 -->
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

    const bindSwitch = (id, onToggle) => {
        $dialog.find(`#${id}`).on('click', function () {
            const $sw = $(this);
            const nextOn = !$sw.hasClass('is-on');
            $sw.toggleClass('is-on', nextOn)
                .attr('aria-checked', nextOn ? 'true' : 'false')
                .attr('data-value', nextOn ? 'enabled' : 'disabled');
            onToggle(nextOn);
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

    // 左侧/顶部横向分类导航切换并记忆当前分类（支持桌面窄屏滚轮左右滚动与鼠标拖动平移）
    const $settingsSidebar = $dialog.find('.acu-settings-sidebar');
    let sidebarDragMoved = false;
    $settingsSidebar.on('wheel', function (e) {
        const ev = e.originalEvent || e;
        if (!ev) return;
        const maxLeft = this.scrollWidth - this.clientWidth;
        if (maxLeft <= 1) return;
        const delta = Math.abs(ev.deltaX || 0) > Math.abs(ev.deltaY || 0) ? ev.deltaX : ev.deltaY;
        if (!delta) return;
        this.scrollLeft = Math.max(0, Math.min(maxLeft, this.scrollLeft + delta));
        e.preventDefault();
    });
    $settingsSidebar.on('pointerdown', function (e) {
        const pe = e.originalEvent || e;
        if (!pe || (pe.pointerType === 'mouse' && pe.button !== 0)) return;
        const bar = this;
        if (bar.scrollWidth - bar.clientWidth <= 1) return;
        const startX = pe.clientX;
        const startScroll = bar.scrollLeft;
        sidebarDragMoved = false;
        const ns = `${EVENT_NS}_sbdrag_${Date.now()}`;
        const onMove = mv => {
            const m = mv.originalEvent || mv;
            if (!m || typeof m.clientX !== 'number') return;
            const dx = m.clientX - startX;
            if (!sidebarDragMoved && Math.abs(dx) < 6) return;
            sidebarDragMoved = true;
            bar.scrollLeft = startScroll - dx;
        };
        const onUp = () => {
            $(getHostDocument()).off(`pointermove${ns} pointerup${ns} pointercancel${ns}`);
            if (sidebarDragMoved) {
                setTimeout(() => { sidebarDragMoved = false; }, 120);
            }
        };
        $(getHostDocument()).on(`pointermove${ns}`, onMove).on(`pointerup${ns} pointercancel${ns}`, onUp);
    });
    $settingsSidebar.on('click', '.acu-settings-nav-item', function () {
        if (sidebarDragMoved) return;
        const tabId = String($(this).attr('data-settings-tab') || 'appearance');
        const tabMeta = SETTINGS_TABS.find(t => t.id === tabId) || SETTINGS_TABS[0];
        $dialog.find('.acu-settings-nav-item').removeClass('active');
        $(this).addClass('active');
        $dialog.find('#acu-settings-pane-title').text(tabMeta.label);
        $dialog.find('#acu-settings-pane-icon').html(`<i class="fa-solid ${escapeAttr(tabMeta.icon)}"></i>`);
        try {
            if (typeof this.scrollIntoView === 'function') {
                this.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
            }
            const paneDom = $dialog.find('.acu-settings-pane')[0];
            if (paneDom) paneDom.scrollTop = 0;
        } catch {
            // ignore
        }
        $dialog.find('.acu-settings-panel').prop('hidden', true);
        $dialog.find(`.acu-settings-panel[data-settings-panel="${tabId}"]`).prop('hidden', false);
        if (tabId === 'tables') {
            refreshTableManagerList();
            refreshActionManagerList();
        } else if (tabId === 'specialize') {
            refreshSpecializeRulesList();
            refreshSpecializeOverridesList();
        }
        saveSettingsActiveTab(tabId);
    });

    const applyDialogThemeClass = newTheme => {
        const targetCls = `acu-theme-${newTheme}`;
        const swapCls = $el => {
            const curr = String($el.attr('class') || '');
            const stripped = curr.replace(/\bacu-theme-[a-z0-9_-]+\b/gi, '').replace(/\s+/g, ' ').trim();
            $el.attr('class', stripped ? `${stripped} ${targetCls}` : targetCls);
        };
        swapCls($dialog);
        $dialog.find('.acu-edit-dialog, .acu-settings-manager-dialog').each(function () {
            swapCls($(this));
        });
    };

    const syncThemeSwatchSelection = themeId => {
        const $strip = $dialog.find('#acu-theme-quick-strip');
        $strip.find('.acu-theme-swatch-chip').each(function () {
            const isActive = String($(this).attr('data-theme-id') || '') === themeId;
            $(this).toggleClass('active', isActive).attr('aria-pressed', isActive ? 'true' : 'false');
        });
    };

    const refreshThemeSelects = () => {
        const currCfg = getConfig();
        $dialog.find('#cfg-theme').html(buildThemeOptionsHtml(currCfg.theme));
        $dialog.find('#cfg-db-theme').html(buildThemeOptionsHtml(currCfg.dbTheme || 'sync', { includeSyncAndDefault: true }));
        $dialog.find('#acu-theme-quick-strip').html(buildThemeQuickSwatchesHtml(currCfg.theme));
    };

    // 外观控件
    $dialog.find('#cfg-theme').on('change', function () {
        const newTheme = String($(this).val() || 'dark');
        applyDialogThemeClass(newTheme);
        syncThemeSwatchSelection(newTheme);
        updateCfg({ theme: newTheme });
    });
    const $themeStrip = $dialog.find('#acu-theme-quick-strip');
    $themeStrip.on('wheel', function (e) {
        const ev = e.originalEvent || e;
        if (!ev) return;
        const maxLeft = this.scrollWidth - this.clientWidth;
        if (maxLeft <= 1) return;
        const delta = Math.abs(ev.deltaX || 0) > Math.abs(ev.deltaY || 0) ? ev.deltaX : ev.deltaY;
        if (!delta) return;
        this.scrollLeft = Math.max(0, Math.min(maxLeft, this.scrollLeft + delta));
        e.preventDefault();
    });
    $themeStrip.on('click', '.acu-theme-swatch-chip', function () {
        const newTheme = String($(this).attr('data-theme-id') || 'dark');
        $dialog.find('#cfg-theme').val(newTheme);
        applyDialogThemeClass(newTheme);
        syncThemeSwatchSelection(newTheme);
        updateCfg({ theme: newTheme });
    });
    $dialog.find('#cfg-open-theme-studio').on('click', () => {
        const currCfg = getConfig();
        showCustomThemeStudioModal({
            currentThemeId: currCfg.theme,
            overlayStyleAttr: getOverlayStyleAttr(currCfg),
            onApplyTheme: themeId => {
                applyDialogThemeClass(themeId);
                updateCfg({ theme: themeId }, true);
                refreshThemeSelects();
            },
            onThemesChanged: deletedId => {
                const latest = getConfig();
                if (deletedId && (latest.theme === deletedId || latest.dbTheme === deletedId)) {
                    const patch = {};
                    if (latest.theme === deletedId) patch.theme = 'dark';
                    if (latest.dbTheme === deletedId) patch.dbTheme = 'sync';
                    const merged = saveConfig(patch);
                    applyDialogThemeClass(merged.theme);
                    applyConfigStyles(merged);
                } else {
                    applyConfigStyles(latest);
                }
                refreshThemeSelects();
            },
        });
    });
    $dialog.find('#cfg-db-theme').on('change', function () {
        const nextDbTheme = String($(this).val() || 'sync');
        $dialog.find('#row-sync-db-popup').prop('hidden', nextDbTheme === 'default');
        updateCfg({ dbTheme: nextDbTheme });
    });
    bindSwitch('cfg-sync-db-popup', enabled => {
        updateCfg({ syncDbPopup: enabled });
    });
    $dialog.find('#cfg-font-family').on('change', function () {
        updateCfg({ fontFamily: String($(this).val() || 'default') });
    });

    bindSwitch('cfg-highlight-new', enabled => {
        $dialog.find('#row-highlight-color').prop('hidden', !enabled);
        updateCfg({ highlightNew: enabled }, true);
    });
    bindSwitch('cfg-limit-height', enabled => {
        updateCfg({ limitLongText: enabled }, true);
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
    bindSegmented('cfg-layout', val => {
        $dialog.find('#row-horizontal-scrollbar').prop('hidden', val === 'vertical');
        updateCfg({ layout: val }, true);
    });
    bindSwitch('cfg-horizontal-scrollbar', enabled => updateCfg({ showHorizontalScrollbar: enabled }, true));
    bindSegmented('cfg-display-order', val => {
        saveReverseOrderTables(val === 'reverse' ? [...safeTableNames] : []);
        refreshTableManagerList();
        if (onRender) onRender(false);
    });
    bindSegmented('cfg-grid-cols', val => updateCfg({ gridColumns: Number(val) || 0 }, true));
    bindSwitch('cfg-show-dash', enabled => {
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
    bindSwitch('cfg-show-option', enabled => {
        $dialog.find('#row-option-pos').prop('hidden', !enabled);
        updateCfg({ showOptionPanel: enabled }, true);
    });
    bindSegmented('cfg-option-pos', val => updateCfg({ optionPanelPosition: val }, true));
    bindSegmented('cfg-auto-send', val => updateCfg({ clickOptionToAutoSend: val === 'send' }));

    // 确认弹窗开关控制与工具入口
    const openConfirmModal = id => {
        $dialog.find('.acu-settings-manager-overlay').prop('hidden', true);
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
    $dialog.find('#cfg-open-icon-manager').on('click', () => {
        showIconPresetManagerModal(tablesByName, safeTableNames, {
            onChanged: () => {
                if (onRender) onRender(false);
            },
        });
    });
    $dialog.find('#cfg-open-regex-manager').on('click', () => {
        showRegexPresetManagerModal(safeTableNames, { onApplyRegex });
    });
    $dialog.find('#cfg-open-debug-console').on('click', () => {
        showDebugConsoleModal(tablesByName, {
            onRefreshCaches: () => {
                if (onRender) onRender(true);
            },
        });
    });
    $dialog.find('#cfg-open-config-backup').on('click', () => {
        showConfigBackupModal({
            onRestored: () => {
                unbindEsc();
                $dialog.remove();
                if (typeof onConfigRestored === 'function') onConfigRestored();
                else if (onRender) onRender(true);
            },
        });
    });
    $dialog.find('#cfg-open-auto-update').on('click', () => {
        showAutoUpdateModal();
    });
    $dialog.find('#cfg-clear-local-cache').on('click', () => openConfirmModal('acu-clear-cache-modal'));
    $dialog.on('click', '[data-manager-close="true"]', e => {
        e.stopPropagation();
        closeSubModals();
    });

    // 极简+高自由度可视化表格特化工作室（选风格→点列→即时看预览，进阶选项按需展开不压迫）
    const openSpecEditorModal = (editingSpecId, targetTableName = '') => {
        $('.acu-spec-editor-overlay').remove();
        const currCfg = getConfig();
        const existingDef = editingSpecId ? getSpecializationDef(editingSpecId, currCfg) : null;
        const isEditingBuiltin = Boolean(existingDef && !existingDef.isCustom);
        const mapping = existingDef?.mapping || {};
        const style = existingDef?.style || {};
        const selectedIcon = existingDef?.icon || (targetTableName ? getIconForTableName(targetTableName) : 'fa-wand-magic-sparkles');
        const selectedLayout = existingDef?.baseLayout || 'card';
        const currThemeCls = `acu-theme-${escapeAttr(currCfg.theme)}`;
        const accentPalette = ['#7c6fd4', '#58b89b', '#e0a94c', '#e07a7a', '#5da5e8', '#d482b8', '#7ac77a'];

        const realTables = safeTableNames
            .map(n => tablesByName[n])
            .filter(t => t && Array.isArray(t.headers) && t.headers.length > 1);
        const initKws = Array.isArray(existingDef?.keywords) ? existingDef.keywords : [];
        let defaultPreviewTableName = '__sample__';
        if (targetTableName && tablesByName[targetTableName]) {
            defaultPreviewTableName = targetTableName;
        } else if (realTables.length > 0) {
            const matchedTable = realTables.find(t =>
                Array.isArray(t.rows) && t.rows.length > 0 && initKws.some(kw => kw && t.name.toLowerCase().includes(kw.toLowerCase()))
            ) || realTables.find(t => Array.isArray(t.rows) && t.rows.length > 0) || realTables[0];
            if (matchedTable) defaultPreviewTableName = matchedTable.name;
        }

        const defaultSpecName = existingDef
            ? existingDef.name
            : (targetTableName ? `${targetTableName.replace(/表$/, '')}样式` : '');
        const initWidth = Number.isFinite(Number(style.cardWidth)) ? Number(style.cardWidth) : 0;
        const initAccent = String(style.accentColor || '').trim();
        const initArrangement = style.arrangement || 'auto';
        const initBodyLayout = style.bodyLayout || mapping.bodyStyle || 'list';
        const initDensity = style.density || 'normal';
        const initShowLabels = style.showLabels !== false;

        const quickRoleSlots = [
            { id: 'acu-se-title-cols', label: '大标题列', value: (mapping.titleCols || []).join(', ') },
            { id: 'acu-se-badge-cols', label: '顶部小标签', value: (mapping.badgeCols || []).join(', ') },
            { id: 'acu-se-progress-cols', label: '进度条列', value: (mapping.progressCols || []).join(', ') },
            { id: 'acu-se-hide-cols', label: '隐藏不显示', value: (mapping.hiddenCols || []).join(', ') },
        ];
        const advancedRoleSlots = [
            { id: 'acu-se-sub-cols', label: '简介 / 引言条', placeholder: '如：简介, 台词', value: (mapping.subtitleCols || []).join(', ') },
            { id: 'acu-se-highlight-cols', label: '正文高亮列', placeholder: '如：核心效果, 关键提示', value: (mapping.highlightCols || []).join(', ') },
        ];
        const cssSnippets = [
            { label: '柔和阴影', css: '.acu-data-card { box-shadow: 0 6px 18px rgba(0,0,0,0.22); }' },
            { label: '彩色大标题', css: '.acu-editable-title { font-size: 15px; font-weight: 700; color: var(--acu-accent); }' },
            { label: '隐藏书签', css: '.acu-bookmark-btn { display: none; }' },
        ];

        const renderSeg = (groupName, currentVal, items) => `
            <div class="acu-se-seg" data-se-seg="${escapeAttr(groupName)}">
                ${items.map(it => `<button type="button" class="acu-se-seg-btn ${currentVal === it.val ? 'active' : ''}" data-se-val="${escapeAttr(it.val)}">${escapeHtml(it.label)}</button>`).join('')}
            </div>
        `;

        const $edOverlay = $(`
            <div class="acu-edit-overlay acu-sub-overlay acu-spec-editor-overlay ${ROOT_CLASS} ${currThemeCls}" style="${getOverlayStyleAttr(currCfg)}">
                <div class="acu-edit-dialog acu-spec-editor-dialog ${currThemeCls}" role="dialog" aria-modal="true">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-wand-magic-sparkles"></i></span>
                            <span>${existingDef ? `编辑样式：${escapeHtml(existingDef.name)}` : (targetTableName ? `美化「${escapeHtml(targetTableName)}」` : '新建自定义样式')}</span>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-se-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>

                    <div class="acu-se-preview-strip">
                        <div class="acu-se-preview-bar">
                            <span class="acu-se-preview-title"><i class="fa-solid fa-eye"></i> 实时预览</span>
                            <select id="acu-se-preview-table" class="acu-setting-select" style="min-width:130px !important;max-width:210px !important;">
                                ${realTables.map(t => `<option value="${escapeAttr(t.name)}" ${defaultPreviewTableName === t.name ? 'selected' : ''}>${escapeHtml(t.name)}（${t.rows.length}条）</option>`).join('')}
                                <option value="__sample__" ${defaultPreviewTableName === '__sample__' ? 'selected' : ''}>示例数据表</option>
                            </select>
                        </div>
                        <div class="acu-se-preview-stage" id="acu-se-preview-stage"></div>
                    </div>

                    <div class="acu-spec-editor-body">
                        <div class="acu-theme-form-field">
                            <label>① 点选风格模板（一键套用，立刻看上方效果）</label>
                            <div class="acu-se-recipe-grid" id="acu-se-presets-row">
                                ${SPEC_STYLE_PRESETS.map(p => `
                                    <button type="button" class="acu-se-recipe-card" data-preset-id="${escapeAttr(p.id)}">
                                        <i class="fa-solid ${escapeAttr(p.icon)}"></i><span>${escapeHtml(p.name)}</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="acu-theme-form-field">
                            <label>② 样式名称与常用外观</label>
                            <input type="text" id="acu-se-name" class="acu-card-edit-input" maxlength="28" value="${escapeAttr(defaultSpecName)}" placeholder="给样式起个名字，如：人物卡片 / 地点图鉴" />
                        </div>

                        <div id="acu-se-card-opts">
                            <div class="acu-se-quick-row">
                                <span class="acu-se-quick-label">排列方式</span>
                                ${renderSeg('arrangement', initArrangement, [
                                    { val: 'auto', label: '跟随' },
                                    { val: 'scroll', label: '横向' },
                                    { val: 'grid', label: '网格' },
                                    { val: 'full', label: '通栏' },
                                    { val: 'timeline', label: '时间线' },
                                ])}
                            </div>
                            <div class="acu-se-quick-row">
                                <span class="acu-se-quick-label">正文排布</span>
                                ${renderSeg('bodyLayout', initBodyLayout, [
                                    { val: 'list', label: '单列' },
                                    { val: 'grid', label: '双列' },
                                    { val: 'chips', label: '胶囊' },
                                ])}
                            </div>
                            <div class="acu-se-quick-row">
                                <span class="acu-se-quick-label">排布密度</span>
                                ${renderSeg('density', initDensity, [
                                    { val: 'compact', label: '紧凑' },
                                    { val: 'normal', label: '标准' },
                                    { val: 'spacious', label: '宽松' },
                                ])}
                            </div>
                            <div class="acu-se-quick-row">
                                <span class="acu-se-quick-label">点缀配色</span>
                                <div class="acu-se-accent-row">
                                    <button type="button" class="acu-se-col-chip ${!initAccent ? 'active' : ''}" id="acu-se-accent-auto">跟随主题</button>
                                    ${accentPalette.map(hex => `<button type="button" class="acu-se-swatch ${initAccent.toLowerCase() === hex ? 'active' : ''}" data-se-accent="${hex}" style="background:${hex} !important;" title="${hex}"></button>`).join('')}
                                    <input type="color" id="acu-se-accent-picker" class="acu-theme-color-picker" value="${/^#[0-9a-f]{6}$/i.test(initAccent) ? initAccent : '#7c6fd4'}" title="自由取色" />
                                </div>
                            </div>
                        </div>

                        <div class="acu-theme-form-field" id="acu-se-fields-grid">
                            <label>③ 点选列名指定位置（点一下高亮即生效，无需打字）</label>
                            ${quickRoleSlots.map(slot => `
                                <div class="acu-se-role-box">
                                    <div class="acu-se-role-head">
                                        <span class="acu-se-role-title">${escapeHtml(slot.label)}</span>
                                    </div>
                                    <div class="acu-se-col-chips" data-col-chips-for="${escapeAttr(slot.id)}"></div>
                                    <input type="hidden" id="${escapeAttr(slot.id)}" value="${escapeAttr(slot.value)}" />
                                </div>
                            `).join('')}
                        </div>
                        <div id="acu-se-fields-option-tip" class="acu-empty-hint" hidden>当前为「选项列表」样式，所有可见列将自动渲染为可点击行动选项。</div>

                        <details class="acu-se-advanced">
                            <summary><i class="fa-solid fa-sliders"></i><span>更多自由定制（宽度 / 圆角 / 顶标 / 图标 / 关键词 / 自定义 CSS）</span></summary>
                            <div class="acu-se-advanced-body">
                                <div class="acu-spec-form-grid">
                                    <div class="acu-theme-form-field">
                                        <label>基础骨架</label>
                                        <select id="acu-se-layout" class="acu-setting-select" style="width:100% !important;" ${isEditingBuiltin ? 'disabled' : ''}>
                                            ${isEditingBuiltin && existingDef.id === 'character'
                                                ? '<option value="character" selected>人物档案卡</option>'
                                                : SPEC_BASE_LAYOUTS.map(l => `<option value="${escapeAttr(l.id)}" ${selectedLayout === l.id ? 'selected' : ''}>${escapeHtml(l.name)}</option>`).join('')}
                                        </select>
                                    </div>
                                    <div class="acu-theme-form-field">
                                        <label>卡片圆角</label>
                                        <select id="acu-se-radius" class="acu-setting-select" style="width:100% !important;">
                                            <option value="sm" ${style.radius === 'sm' ? 'selected' : ''}>小圆角 (4px)</option>
                                            <option value="md" ${(style.radius || 'md') === 'md' ? 'selected' : ''}>标准 (8px)</option>
                                            <option value="lg" ${style.radius === 'lg' ? 'selected' : ''}>圆润 (14px)</option>
                                            <option value="xl" ${style.radius === 'xl' ? 'selected' : ''}>大圆角 (20px)</option>
                                        </select>
                                    </div>
                                    <div class="acu-theme-form-field">
                                        <label>卡片顶标</label>
                                        <select id="acu-se-header-style" class="acu-setting-select" style="width:100% !important;">
                                            <option value="auto" ${(mapping.headerStyle || 'auto') === 'auto' ? 'selected' : ''}>自动</option>
                                            <option value="icon" ${mapping.headerStyle === 'icon' ? 'selected' : ''}>图标</option>
                                            <option value="avatar" ${mapping.headerStyle === 'avatar' ? 'selected' : ''}>首字头像</option>
                                            <option value="index" ${mapping.headerStyle === 'index' ? 'selected' : ''}>序号</option>
                                            <option value="none" ${mapping.headerStyle === 'none' ? 'selected' : ''}>无</option>
                                        </select>
                                    </div>
                                    <div class="acu-theme-form-field">
                                        <label>顶栏装饰</label>
                                        <select id="acu-se-header-accent" class="acu-setting-select" style="width:100% !important;">
                                            <option value="none" ${(style.headerAccent || 'none') === 'none' ? 'selected' : ''}>无</option>
                                            <option value="top-bar" ${style.headerAccent === 'top-bar' ? 'selected' : ''}>顶部细彩条</option>
                                            <option value="tinted" ${style.headerAccent === 'tinted' ? 'selected' : ''}>柔和染色</option>
                                        </select>
                                    </div>
                                    <div class="acu-theme-form-field">
                                        <label>字段名显示</label>
                                        <select id="acu-se-show-labels" class="acu-setting-select" style="width:100% !important;">
                                            <option value="true" ${initShowLabels ? 'selected' : ''}>显示字段名</option>
                                            <option value="false" ${!initShowLabels ? 'selected' : ''}>仅显示值</option>
                                        </select>
                                    </div>
                                    <div class="acu-theme-form-field">
                                        <label>独立宽度：<strong id="acu-se-width-val">${initWidth > 0 ? `${initWidth}px` : '跟随全局'}</strong></label>
                                        <input type="range" id="acu-se-card-width" min="0" max="560" step="20" value="${initWidth >= 180 ? initWidth : 0}" />
                                    </div>
                                </div>

                                ${advancedRoleSlots.map(slot => `
                                    <div class="acu-theme-form-field">
                                        <label>${escapeHtml(slot.label)}</label>
                                        <input type="text" id="${escapeAttr(slot.id)}" class="acu-card-edit-input" value="${escapeAttr(slot.value)}" placeholder="${escapeAttr(slot.placeholder)}" />
                                        <div class="acu-se-col-chips" data-col-chips-for="${escapeAttr(slot.id)}"></div>
                                    </div>
                                `).join('')}

                                <div class="acu-theme-form-field">
                                    <label>自动匹配表名关键词（可选，留空仅对当前指定表生效）</label>
                                    <input type="text" id="acu-se-keywords" class="acu-card-edit-input" value="${escapeAttr(initKws.join(', '))}" placeholder="如：地点, 地图, 区域" />
                                </div>

                                <div class="acu-theme-form-field">
                                    <label>图标</label>
                                    <div class="acu-spec-icon-grid" id="acu-se-icon-grid">
                                        ${SPEC_ICON_PRESETS.map(ic => `
                                            <button type="button" class="acu-spec-icon-pick ${selectedIcon === ic ? 'active' : ''}" data-icon="${escapeAttr(ic)}" title="${escapeAttr(ic)}">
                                                <i class="fa-solid ${escapeAttr(ic)}"></i>
                                            </button>
                                        `).join('')}
                                    </div>
                                    <input type="text" id="acu-se-icon-input" class="acu-card-edit-input" value="${escapeAttr(selectedIcon)}" placeholder="或填 fa-star" style="margin-top:6px;" />
                                </div>

                                <div class="acu-theme-form-field">
                                    <label>自定义 CSS（自动隔离在当前特化表内）</label>
                                    <div class="acu-se-presets-row" id="acu-se-css-snippets">
                                        ${cssSnippets.map((sn, i) => `<button type="button" class="acu-se-preset-chip" data-css-snippet="${i}"><i class="fa-solid fa-plus"></i><span>${escapeHtml(sn.label)}</span></button>`).join('')}
                                        <button type="button" class="acu-se-preset-chip" id="acu-se-css-clear"><i class="fa-solid fa-eraser"></i><span>清空</span></button>
                                    </div>
                                    <textarea id="acu-se-custom-css" class="acu-card-edit-textarea" rows="4" placeholder=".acu-data-card { border-radius: 14px; }"></textarea>
                                </div>
                            </div>
                        </details>
                    </div>

                    <div class="acu-dialog-btns">
                        <button type="button" class="acu-dialog-btn" id="acu-se-cancel">取消</button>
                        <button type="button" class="acu-dialog-btn acu-btn-confirm" id="acu-se-save"><i class="fa-solid fa-check"></i> ${targetTableName ? '保存并应用到此表' : '保存样式'}</button>
                    </div>
                </div>
            </div>
        `.trim());

        $('body').append($edOverlay);
        $edOverlay.find('#acu-se-custom-css').val(String(style.customCss || ''));

        let activeAccent = initAccent;
        const segValues = {
            arrangement: initArrangement,
            bodyLayout: initBodyLayout,
            density: initDensity,
        };

        const syncSegUi = (group, val) => {
            segValues[group] = val;
            $edOverlay.find(`[data-se-seg="${group}"] .acu-se-seg-btn`).each(function () {
                $(this).toggleClass('active', $(this).attr('data-se-val') === val);
            });
        };

        const getSelectedPreviewTable = () => {
            const sel = String($edOverlay.find('#acu-se-preview-table').val() || '__sample__');
            if (sel !== '__sample__' && tablesByName[sel]) return tablesByName[sel];
            return null;
        };

        const getPreviewHeaders = () => {
            const tbl = getSelectedPreviewTable();
            if (tbl && Array.isArray(tbl.visibleColIndices)) {
                return tbl.visibleColIndices
                    .map(c => String(tbl.headers?.[c] || '').trim())
                    .filter(Boolean);
            }
            return ['名称', '类型', '状态', '简介', '进度', '详细描述', '备注'];
        };

        const collectDraft = () => {
            const rawWidth = Number($edOverlay.find('#acu-se-card-width').val() || 0);
            const cardWidth = rawWidth >= 180 ? rawWidth : 0;
            return {
                id: editingSpecId || 'custom_preview',
                name: String($edOverlay.find('#acu-se-name').val() || '').trim(),
                icon: String($edOverlay.find('#acu-se-icon-input').val() || '').trim(),
                keywords: String($edOverlay.find('#acu-se-keywords').val() || ''),
                baseLayout: String($edOverlay.find('#acu-se-layout').val() || 'card'),
                enabled: existingDef ? existingDef.enabled : true,
                mapping: {
                    headerStyle: String($edOverlay.find('#acu-se-header-style').val() || 'auto'),
                    bodyStyle: segValues.bodyLayout,
                    titleCols: String($edOverlay.find('#acu-se-title-cols').val() || ''),
                    badgeCols: String($edOverlay.find('#acu-se-badge-cols').val() || ''),
                    subtitleCols: String($edOverlay.find('#acu-se-sub-cols').val() || ''),
                    progressCols: String($edOverlay.find('#acu-se-progress-cols').val() || ''),
                    highlightCols: String($edOverlay.find('#acu-se-highlight-cols').val() || ''),
                    hiddenCols: String($edOverlay.find('#acu-se-hide-cols').val() || ''),
                },
                style: {
                    arrangement: segValues.arrangement,
                    accentColor: activeAccent,
                    cardWidth,
                    radius: String($edOverlay.find('#acu-se-radius').val() || 'md'),
                    density: segValues.density,
                    headerAccent: String($edOverlay.find('#acu-se-header-accent').val() || 'none'),
                    bodyLayout: segValues.bodyLayout,
                    showLabels: String($edOverlay.find('#acu-se-show-labels').val() || 'true') !== 'false',
                    customCss: String($edOverlay.find('#acu-se-custom-css').val() || ''),
                },
            };
        };

        const syncAccentUi = () => {
            $edOverlay.find('#acu-se-accent-auto').toggleClass('active', !activeAccent);
            $edOverlay.find('.acu-se-swatch').each(function () {
                const hex = String($(this).attr('data-se-accent') || '').toLowerCase();
                $(this).toggleClass('active', Boolean(activeAccent) && activeAccent.toLowerCase() === hex);
            });
            if (/^#[0-9a-f]{6}$/i.test(activeAccent)) {
                $edOverlay.find('#acu-se-accent-picker').val(activeAccent);
            }
        };

        const refreshFieldChips = () => {
            const hdrs = getPreviewHeaders();
            $edOverlay.find('[data-col-chips-for]').each(function () {
                const $box = $(this);
                const inputId = String($box.attr('data-col-chips-for') || '');
                const selected = new Set(parseKeywordInput(String($edOverlay.find(`#${inputId}`).val() || '')).map(k => k.toLowerCase()));
                $box.html(hdrs.map(h => `
                    <button type="button" class="acu-se-col-chip ${selected.has(h.toLowerCase()) ? 'active' : ''}" data-slot-input="${escapeAttr(inputId)}" data-col-name="${escapeAttr(h)}">${escapeHtml(h)}</button>
                `).join(''));
            });
        };

        const updateLivePreview = () => {
            const draft = collectDraft();
            const rawWidth = Number($edOverlay.find('#acu-se-card-width').val() || 0);
            $edOverlay.find('#acu-se-width-val').text(rawWidth >= 180 ? `${rawWidth}px` : '跟随全局');
            const isOpt = draft.baseLayout === 'option';
            $edOverlay.find('#acu-se-card-opts, #acu-se-fields-grid').prop('hidden', isOpt);
            $edOverlay.find('#acu-se-fields-option-tip').prop('hidden', !isOpt);
            const html = renderSpecializationPreviewHtml(draft, getSelectedPreviewTable(), getConfig());
            $edOverlay.find('#acu-se-preview-stage').html(html);
        };

        const toggleTokenInInput = ($input, token) => {
            const list = parseKeywordInput(String($input.val() || ''));
            const lower = token.toLowerCase();
            const idx = list.findIndex(item => item.toLowerCase() === lower);
            if (idx >= 0) list.splice(idx, 1);
            else list.push(token);
            $input.val(list.join(', '));
        };

        const closeEd = () => $edOverlay.remove();
        $edOverlay.find('#acu-se-close, #acu-se-cancel').on('click', closeEd);
        $edOverlay.on('click', e => {
            if ($(e.target).hasClass('acu-spec-editor-overlay')) closeEd();
        });

        // 图形化分段开关
        $edOverlay.on('click', '[data-se-seg] .acu-se-seg-btn', function () {
            const $btn = $(this);
            const group = String($btn.closest('[data-se-seg]').attr('data-se-seg') || '');
            const val = String($btn.attr('data-se-val') || '');
            if (!group || !val) return;
            syncSegUi(group, val);
            updateLivePreview();
        });

        // 一键风格模板卡片
        $edOverlay.find('#acu-se-presets-row').on('click', '.acu-se-recipe-card', function () {
            const pid = String($(this).attr('data-preset-id') || '');
            const preset = SPEC_STYLE_PRESETS.find(p => p.id === pid);
            if (!preset) return;
            $edOverlay.find('.acu-se-recipe-card').removeClass('active');
            $(this).addClass('active');
            if (!isEditingBuiltin) {
                $edOverlay.find('#acu-se-layout').val(preset.baseLayout || 'card');
            }
            const ps = preset.style || {};
            syncSegUi('arrangement', ps.arrangement || 'auto');
            syncSegUi('bodyLayout', ps.bodyLayout || 'list');
            syncSegUi('density', ps.density || 'normal');
            $edOverlay.find('#acu-se-header-style').val(preset.headerStyle || 'auto');
            $edOverlay.find('#acu-se-header-accent').val(ps.headerAccent || 'none');
            $edOverlay.find('#acu-se-radius').val(ps.radius || 'md');
            $edOverlay.find('#acu-se-show-labels').val(ps.showLabels === false ? 'false' : 'true');
            $edOverlay.find('#acu-se-card-width').val(ps.cardWidth >= 180 ? ps.cardWidth : 0);
            activeAccent = String(ps.accentColor || '').trim();
            if (preset.icon) {
                $edOverlay.find('#acu-se-icon-input').val(preset.icon);
                $edOverlay.find('.acu-spec-icon-pick').removeClass('active');
                $edOverlay.find(`.acu-spec-icon-pick[data-icon="${preset.icon}"]`).addClass('active');
            }
            syncAccentUi();
            updateLivePreview();
        });

        // 图标点选
        $edOverlay.find('#acu-se-icon-grid').on('click', '.acu-spec-icon-pick', function () {
            const ic = String($(this).attr('data-icon') || '');
            if (!ic) return;
            $edOverlay.find('.acu-spec-icon-pick').removeClass('active');
            $(this).addClass('active');
            $edOverlay.find('#acu-se-icon-input').val(ic);
            updateLivePreview();
        });

        // 强调色选择
        $edOverlay.find('#acu-se-accent-auto').on('click', () => {
            activeAccent = '';
            syncAccentUi();
            updateLivePreview();
        });
        $edOverlay.find('.acu-se-swatch').on('click', function () {
            activeAccent = String($(this).attr('data-se-accent') || '').trim();
            syncAccentUi();
            updateLivePreview();
        });
        $edOverlay.find('#acu-se-accent-picker').on('input change', function () {
            activeAccent = String($(this).val() || '').trim();
            syncAccentUi();
            updateLivePreview();
        });

        // 列名芯片点击
        $edOverlay.on('click', '[data-slot-input][data-col-name]', function () {
            const inputId = String($(this).attr('data-slot-input') || '');
            const colName = String($(this).attr('data-col-name') || '').trim();
            if (!inputId || !colName) return;
            toggleTokenInInput($edOverlay.find(`#${inputId}`), colName);
            refreshFieldChips();
            updateLivePreview();
        });

        // 进阶 CSS 快捷片段
        $edOverlay.find('#acu-se-css-snippets').on('click', '[data-css-snippet]', function () {
            const idx = Number($(this).attr('data-css-snippet'));
            const sn = cssSnippets[idx];
            if (!sn) return;
            const $ta = $edOverlay.find('#acu-se-custom-css');
            const prev = String($ta.val() || '').trim();
            $ta.val(prev ? `${prev}\n${sn.css}` : sn.css);
            updateLivePreview();
        });
        $edOverlay.find('#acu-se-css-clear').on('click', () => {
            $edOverlay.find('#acu-se-custom-css').val('');
            updateLivePreview();
        });

        $edOverlay.find('#acu-se-preview-table').on('change', () => {
            refreshFieldChips();
            updateLivePreview();
        });
        $edOverlay.on('input change', 'input[type="text"], input[type="range"], select, textarea', function () {
            const id = String(this.id || '');
            if (id === 'acu-se-preview-table') return;
            if (id.startsWith('acu-se-') && id.endsWith('-cols')) refreshFieldChips();
            updateLivePreview();
        });

        syncAccentUi();
        refreshFieldChips();
        updateLivePreview();

        $edOverlay.find('#acu-se-save').on('click', () => {
            const draft = collectDraft();
            const res = upsertSpecializationConfig(getConfig(), draft, editingSpecId || null);
            if (!res.ok) {
                showToast('warning', res.message || '保存失败');
                return;
            }
            if (targetTableName) {
                res.specializations.tableOverrides[targetTableName] = res.id;
            }
            updateCfg({ specializations: res.specializations, optionTable: 'auto' }, true);
            refreshSpecializeRulesList();
            refreshSpecializeOverridesList();
            closeEd();
            showToast('success', targetTableName ? `已为「${targetTableName}」应用自定义样式` : (existingDef ? '样式已更新' : '已新建自定义样式'));
        });
    };

    // 表格特化（独立管理：自定义特化新建/编辑/删除 + 内置规则自定义 + 导入/导出 + 按表指定特化）
    $dialog.find('#btn-add-custom-spec').on('click', () => openSpecEditorModal(null));
    $dialog.find('#btn-export-specs').on('click', () => {
        const ok = triggerJsonDownload(
            `acu-specializations-${new Date().toISOString().slice(0, 10)}.json`,
            exportSpecializationsData(getConfig())
        );
        showToast(ok ? 'success' : 'warning', ok ? '已导出特化方案 JSON' : '导出失败');
    });
    $dialog.find('#btn-import-specs').on('click', () => $dialog.find('#acu-spec-import-file').trigger('click'));
    $dialog.find('#acu-spec-import-file').on('change', async function () {
        const file = this.files && this.files[0];
        this.value = '';
        if (!file) return;
        try {
            const text = await safeFileReadAsText(file);
            const res = importSpecializationsData(getConfig(), JSON.parse(text));
            updateCfg({ specializations: res.specializations, optionTable: 'auto' }, true);
            refreshSpecializeRulesList();
            refreshSpecializeOverridesList();
            showToast('success', `已导入特化方案（含 ${res.customCount} 套自定义特化）`);
        } catch (err) {
            showToast('error', `导入失败: ${err?.message || '格式无效'}`);
        }
    });
    $dialog.find('#acu-spec-rules-list')
        .on('click', '.acu-spec-edit-btn', function () {
            const specId = String($(this).attr('data-spec-id') || '');
            if (specId) openSpecEditorModal(specId);
        })
        .on('click', '.acu-spec-del-btn', function () {
            const specId = String($(this).attr('data-spec-id') || '');
            if (!specId) return;
            const res = deleteCustomSpecialization(getConfig(), specId);
            if (!res.deleted) return;
            updateCfg({ specializations: res.specializations, optionTable: 'auto' }, true);
            refreshSpecializeRulesList();
            refreshSpecializeOverridesList();
            showToast('info', '已删除自定义特化');
        })
        .on('click', '.acu-spec-rule-toggle', function () {
            const $sw = $(this);
            const specId = String($sw.attr('data-spec-id') || '');
            if (!specId) return;
            const enabled = !$sw.hasClass('is-on');
            $sw.toggleClass('is-on', enabled)
                .attr('aria-checked', enabled ? 'true' : 'false')
                .attr('data-value', enabled ? 'enabled' : 'disabled');
            const specs = getNormalizedSpecializations(getConfig());
            if (specs.rules[specId]) {
                specs.rules[specId].enabled = enabled;
            } else {
                const custom = specs.customTemplates.find(t => t.id === specId);
                if (custom) custom.enabled = enabled;
            }
            updateCfg({ specializations: specs, optionTable: 'auto' }, true);
            refreshSpecializeOverridesList();
        })
        .on('change', '.acu-spec-kw-input', function () {
            const specId = String($(this).attr('data-spec-id') || '');
            if (!specId) return;
            const keywords = parseKeywordInput($(this).val());
            const specs = getNormalizedSpecializations(getConfig());
            if (specs.rules[specId]) {
                specs.rules[specId].keywords = keywords;
            } else {
                const custom = specs.customTemplates.find(t => t.id === specId);
                if (custom) custom.keywords = keywords;
            }
            updateCfg({ specializations: specs, optionTable: 'auto' }, true);
            refreshSpecializeOverridesList();
        });
    $dialog.find('#acu-spec-overrides-list')
        .on('change', '.acu-spec-table-select', function () {
            const tName = String($(this).attr('data-table') || '');
            const val = String($(this).val() || 'auto');
            if (!tName) return;
            const specs = getNormalizedSpecializations(getConfig());
            if (val === 'auto') delete specs.tableOverrides[tName];
            else specs.tableOverrides[tName] = val;
            updateCfg({ specializations: specs, optionTable: 'auto' }, true);
            refreshSpecializeOverridesList();
        })
        .on('click', '.acu-spec-quick-customize-btn', function () {
            const tName = String($(this).attr('data-table') || '');
            const editSpec = String($(this).attr('data-edit-spec') || '');
            openSpecEditorModal(editSpec || null, tName);
        });
    $dialog.find('#btn-reset-specializations').on('click', () => {
        updateCfg({ specializations: createDefaultSpecializationsClone(), optionTable: 'auto' }, true);
        refreshSpecializeRulesList();
        refreshSpecializeOverridesList();
        showToast('info', '已恢复默认表格特化规则');
    });

    // 表格管理（仪表盘、全部数据表与内置功能面板：显隐、正/倒序、单列/双列及上下排序）
    $dialog.find('#acu-table-manager-list')
        .on('click', '.acu-table-toggle-vis', function () {
            const navKey = $(this).attr('data-nav-key');
            if (!navKey) return;
            const sysMeta = SYSTEM_TAB_META[navKey];
            if (sysMeta) {
                const currCfg = getConfig();
                const currShow = sysMeta.cfgKey === 'showDashboard'
                    ? Boolean(currCfg.showDashboard)
                    : currCfg[sysMeta.cfgKey] !== false;
                const nextShow = !currShow;
                if (navKey === TAB_DASHBOARD) {
                    $dialog.find('#row-dash-pos').prop('hidden', !nextShow);
                    const targetVal = nextShow ? 'enabled' : 'disabled';
                    $dialog.find('#cfg-show-dash .acu-setting-segmented-option').each(function () {
                        const active = $(this).attr('data-value') === targetVal;
                        $(this).toggleClass('active', active).attr('aria-checked', active ? 'true' : 'false');
                    });
                }
                updateCfg({ [sysMeta.cfgKey]: nextShow }, true);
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

    // 兼容选项（兼容骰子前端显示 + 内嵌进阶子面板；兼容骰子前端导航 + 内嵌排布子面板；数据库弹窗）
    bindSwitch('cfg-dice-compat', enabled => {
        $dialog.find('#subpanel-dice-compat').prop('hidden', !enabled);
        updateCfg({ diceDisplayCompat: enabled }, true);
    });
    bindSwitch('cfg-dice-char-preview', enabled => updateCfg({ diceCharPreview: enabled }, true));
    bindSwitch('cfg-dice-numeric-badge', enabled => updateCfg({ diceNumericBadge: enabled }, true));
    bindSwitch('cfg-dice-unified-badge', enabled => updateCfg({ diceUnifiedBadge: enabled }, true));
    bindSwitch('cfg-actions-bottom-right', enabled => {
        $dialog.find('#row-dice-nav-aligned').prop('hidden', !enabled);
        updateCfg({ actionsBottomRight: enabled }, true);
    });
    bindSegmented('cfg-dice-nav-aligned', val => updateCfg({ diceNavAligned: val === 'aligned' }, true));
    bindSwitch('cfg-db-toast', enabled => updateCfg({ dbToastEnabled: enabled }));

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

    // 摇杆/把手拖拽排序（桌面鼠标 + 移动端触屏全兼容，接近滚动区边缘自动滚动）
    const bindListDragReorder = ($list, attrKey, onCommit) => {
        const doc = getHostDocument();
        if (!doc || !$list.length) return;
        const $scrollPane = $dialog.find('.acu-settings-pane');

        $list.on('pointerdown', '.acu-drag-handle', function (e) {
            const pe = e.originalEvent || e;
            if (!pe || (pe.pointerType === 'mouse' && pe.button !== 0)) return;
            const $item = $(this).closest('.acu-table-manager-item');
            if (!$item.length) return;

            e.preventDefault();
            e.stopPropagation();

            const dragEl = $item[0];
            $item.addClass('is-dragging');
            $list.addClass('is-reordering');
            const ns = `${EVENT_NS}_drag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
            let moved = false;

            const onMove = moveEv => {
                const m = moveEv.originalEvent || moveEv;
                if (!m || typeof m.clientY !== 'number') return;
                const y = m.clientY;
                moved = true;

                const paneEl = $scrollPane[0];
                if (paneEl && typeof paneEl.getBoundingClientRect === 'function') {
                    const pr = paneEl.getBoundingClientRect();
                    if (y < pr.top + 48) paneEl.scrollTop -= 12;
                    else if (y > pr.bottom - 48) paneEl.scrollTop += 12;
                }

                const siblings = $list.children('.acu-table-manager-item').toArray();
                for (const sib of siblings) {
                    if (sib === dragEl || typeof sib.getBoundingClientRect !== 'function') continue;
                    const rect = sib.getBoundingClientRect();
                    const mid = rect.top + rect.height / 2;
                    if (y < mid) {
                        if (dragEl.nextElementSibling !== sib) $(sib).before($item);
                        return;
                    }
                }
                const lastSib = siblings[siblings.length - 1];
                if (lastSib && lastSib !== dragEl) {
                    $(lastSib).after($item);
                }
            };

            const onEnd = () => {
                $(doc).off(`pointermove${ns} pointerup${ns} pointercancel${ns}`);
                $item.removeClass('is-dragging');
                $list.removeClass('is-reordering');
                if (!moved) return;
                const nextOrder = [];
                $list.children('.acu-table-manager-item').each(function () {
                    const k = $(this).attr(attrKey);
                    if (k) nextOrder.push(k);
                });
                if (nextOrder.length > 0) onCommit(nextOrder);
            };

            $(doc)
                .on(`pointermove${ns}`, onMove)
                .on(`pointerup${ns} pointercancel${ns}`, onEnd);
        });
    };

    bindListDragReorder($dialog.find('#acu-table-manager-list'), 'data-nav-key', nextOrder => {
        saveTableOrder(nextOrder);
        refreshTableManagerList();
        if (onRender) onRender(false);
    });
    bindListDragReorder($dialog.find('#acu-action-manager-list'), 'data-action-id', nextOrder => {
        saveActionOrder(nextOrder);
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
    $dialog.find('.acu-settings-close-trigger, #dlg-close').on('click', close);
    $dialog.on('click', e => {
        if ($(e.target).hasClass('acu-edit-overlay')) close();
    });
}

/**
 * 主应用控制器：
 * - 单一事件委托层（带命名空间 .acu_fe，杜绝重复绑定与内存泄漏）
 * - 轻量 childList-only MutationObserver + rAF 节流（流式生成零卡顿）
 * - 精确 inFlightWrites 并发守卫 + 上下文切换感知
 * - 完整 dispose() 卸载生命周期（热重载/禁用脚本零残留）
 */

import {
    DEFAULT_ACTION_ORDER,
    EVENT_NS,
    INSTANCE_KEY,
    TAB_DASHBOARD,
} from './constants.js';
import {
    mountEmbeddedDashboard,
    renderDashboardHtml,
    toggleEmbeddedDashboardCollapse,
} from './dashboard.js';
import {
    computeDiffMap,
    crudService,
    isRowDeleteBlockedByLock,
    processJsonData,
    readTableDataSnapshot,
} from './data.js';
import {
    fillOrSendOptionText,
    getDB,
    getHistoryContextKey,
    getHostDocument,
    getHostWindow,
    getJQ,
    isFillInProgress,
    openDatabaseHome,
    openDatabaseVisualizer,
    showToast,
    triggerManualUpdate,
} from './host.js';
import {
    showAddRowModal,
    showCellContextMenu,
    showDashSlotSettingsModal,
    showQuickViewModal,
    showSettingsModal,
} from './modals.js';
import {
    computeOptionGridColumns,
    extractOptionItems,
    mountEmbeddedOptions,
    toggleEmbeddedOptionsCollapse,
} from './optionsPanel.js';
import {
    getActiveTabState,
    getConfig,
    getHiddenTables,
    getSavedActionOrder,
    getSavedTableOrder,
    getTableHeights,
    getTableStyles,
    getUiCollapsed,
    loadContextSnapshot,
    saveActionOrder,
    saveActiveTabState,
    saveContextSnapshot,
    saveTableHeights,
    saveTableOrder,
    saveTableStyles,
    saveUiCollapsed,
} from './storage.js';
import {
    applyConfigStyles,
    buildCssVarsObject,
    cssVarsToInlineStyle,
    installMainStyles,
    uninstallAllStyles,
} from './styles.js';
import { renderTablePanelHtml } from './tableView.js';
import {
    debounce,
    escapeAttr,
    escapeHtml,
    getIconForTableName,
    isOptionTableName,
    rafThrottle,
} from './utils.js';

export function createVisualizerApp() {
    const state = {
        initialized: false,
        disposed: false,
        contextKey: '',
        rawData: null,
        tablesByName: {},
        tablesByKey: {},
        allOrderedNames: [],
        regularTables: {},
        regularOrderedNames: [],
        optionTables: [],
        diffMap: new Set(),
        isCollapsed: getUiCollapsed(),
        isEditingOrder: false,
        isDashEditing: false,
        isMultiSelectMode: false,
        isFillBusy: false,
        inFlightWrites: 0,
        pendingDeletes: new Map(), // key: `${sheetKey}::${rowId}` -> { sheetKey, tableName, rowId }
        currentPage: 1,
        searchTerm: '',
        panelScrollTop: 0,
        hideOptionsUntilUpdate: false,
        lastOptionSignature: '',
        sortSelectedEl: null,
        isComposingSearch: false,
    };

    let chatObserver = null;
    let initPollTimer = null;
    let boundApi = null;
    let eventsBound = false;

    const getOrderedTabNames = (regularNames, regularMap) => {
        const savedOrder = getSavedTableOrder();
        if (!savedOrder || savedOrder.length === 0) return regularNames;
        const validSaved = savedOrder.filter(name => Boolean(regularMap[name]));
        const remainder = regularNames.filter(name => !validSaved.includes(name));
        return validSaved.concat(remainder);
    };

    const getActionButtonsHtml = () => {
        const busyIcon = state.isFillBusy ? 'fa-spinner fa-spin' : 'fa-bolt';
        const busyCls = state.isFillBusy ? 'acu-btn-busy' : '';
        const defs = {
            'acu-btn-open-db': '<button type="button" class="acu-action-btn" id="acu-btn-open-db" title="打开数据库主界面"><i class="fa-solid fa-database"></i></button>',
            'acu-btn-open-visualizer': '<button type="button" class="acu-action-btn" id="acu-btn-open-visualizer" title="打开数据库表格编辑器"><i class="fa-solid fa-table-cells"></i></button>',
            'acu-btn-manual-update': `<button type="button" class="acu-action-btn ${busyCls}" id="acu-btn-manual-update" title="${state.isFillBusy ? '数据库更新中...' : '立即手动更新'}"><i class="fa-solid ${busyIcon}"></i></button>`,
            'acu-btn-settings': '<button type="button" class="acu-action-btn" id="acu-btn-settings" title="前端设置"><i class="fa-solid fa-cog"></i></button>',
            'acu-btn-toggle': `<button type="button" class="acu-action-btn" id="acu-btn-toggle" title="${state.isCollapsed ? '展开导航' : '收起导航'}"><i class="fa-solid ${state.isCollapsed ? 'fa-chevron-up' : 'fa-chevron-down'}"></i></button>`,
        };

        const saved = getSavedActionOrder() || DEFAULT_ACTION_ORDER;
        const finalOrder = saved.filter(k => Boolean(defs[k]));
        for (const k of DEFAULT_ACTION_ORDER) {
            if (!finalOrder.includes(k)) finalOrder.push(k);
        }
        return finalOrder.map(k => defs[k]).join('');
    };

    const syncContextIfChanged = () => {
        const nextKey = getHistoryContextKey();
        if (nextKey === state.contextKey) return false;
        state.contextKey = nextKey;
        state.rawData = null;
        state.diffMap.clear();
        state.pendingDeletes.clear();
        state.isMultiSelectMode = false;
        state.searchTerm = '';
        state.currentPage = 1;
        state.panelScrollTop = 0;
        state.hideOptionsUntilUpdate = false;
        state.lastOptionSignature = '';
        return true;
    };

    const updateRefreshButtonVisual = () => {
        const $ = getJQ();
        if (!$) return;
        const $btn = $('#acu-btn-refresh');
        if (!$btn.length) return;
        if (state.pendingDeletes.size > 0) {
            $btn.html('<i class="fa-solid fa-save"></i>')
                .addClass('acu-btn-save-mode')
                .attr('title', `确认删除已标记的 ${state.pendingDeletes.size} 行`);
        } else {
            $btn.html('<i class="fa-solid fa-sync-alt"></i>')
                .removeClass('acu-btn-save-mode')
                .attr('title', '刷新数据');
        }
    };

    const updateManualBusyVisual = () => {
        const $ = getJQ();
        if (!$) return;
        const $btn = $('#acu-btn-manual-update');
        if (!$btn.length) return;
        $btn.toggleClass('acu-btn-busy', state.isFillBusy)
            .attr('title', state.isFillBusy ? '数据库更新中...' : '立即手动更新');
        $btn.find('i').attr('class', `fa-solid ${state.isFillBusy ? 'fa-spinner fa-spin' : 'fa-bolt'}`);
    };

    const bindScrollFade = ($els) => {
        const $ = getJQ();
        if (!$ || !$els || !$els.length) return;
        $els.each(function () {
            const $t = $(this);
            $t.off(`scroll${EVENT_NS}_fade`).on(`scroll${EVENT_NS}_fade`, () => {
                $t.addClass('acu-show-scroll');
                const prevTimer = $t.data('acuFadeTimer');
                if (prevTimer) clearTimeout(prevTimer);
                $t.data('acuFadeTimer', setTimeout(() => {
                    $t.removeClass('acu-show-scroll');
                }, 480));
            });
        });
    };

    const refreshDataState = (forceRefresh = false) => {
        syncContextIfChanged();
        const api = getDB();
        if (forceRefresh || !state.rawData) {
            state.rawData = readTableDataSnapshot(api) || {};
            if (!loadContextSnapshot(state.contextKey) && Object.keys(state.rawData).some(k => k.startsWith('sheet_'))) {
                saveContextSnapshot(state.contextKey, state.rawData);
            }
        }

        const processed = processJsonData(state.rawData, api);
        state.tablesByName = processed.tablesByName;
        state.tablesByKey = processed.tablesByKey;
        state.allOrderedNames = processed.orderedNames;

        const config = getConfig();
        const regularTables = {};
        const regularOrderedNames = [];
        const optionTables = [];

        for (const name of processed.orderedNames) {
            const tbl = processed.tablesByName[name];
            if (isOptionTableName(name) && config.showOptionPanel) {
                optionTables.push(tbl);
            } else {
                regularTables[name] = tbl;
                regularOrderedNames.push(name);
            }
        }

        state.regularTables = regularTables;
        state.regularOrderedNames = regularOrderedNames;
        state.optionTables = optionTables;
        state.isFillBusy = isFillInProgress();
        state.diffMap = computeDiffMap(loadContextSnapshot(state.contextKey), state.rawData);
    };

    const getAnchorContainer = (config) => {
        const $ = getJQ();
        const $chat = $('#chat');
        if (config.frontendPosition === 'message') {
            const $lastMes = $chat.find('.mes').last();
            if ($lastMes.length) {
                const $block = $lastMes.find('.mes_block');
                return $block.length ? $block : $lastMes;
            }
        }
        return $chat.length ? $chat : $('body');
    };

    const anchorWrapperIfNeeded = () => {
        const $ = getJQ();
        if (!$) return;
        const $wrapper = $('.acu-wrapper');
        if (!$wrapper.length) return;
        const config = getConfig();
        const $anchor = getAnchorContainer(config);
        if (!$anchor.length) return;

        if ($wrapper.parent()[0] !== $anchor[0] || $anchor.children().last()[0] !== $wrapper[0]) {
            $anchor.append($wrapper);
        }
    };

    const syncPanelDirection = () => {
        const $ = getJQ();
        const hostWin = getHostWindow();
        if (!$) return;
        const $wrapper = $('.acu-wrapper');
        const $area = $('#acu-data-area');
        if (!$wrapper.length || !$area.length) return;
        const el = $wrapper[0];
        if (!el || typeof el.getBoundingClientRect !== 'function') return;
        const rect = el.getBoundingClientRect();
        const vh = (hostWin && hostWin.innerHeight) || 800;
        // 若导航栏位于视口上半区（如新开局只有首楼消息），自动向下展开避免顶部被裁切
        const shouldOpenDown = rect.top < Math.min(320, vh * 0.42) && (vh - rect.bottom) > rect.top;
        $area.toggleClass('acu-open-down', shouldOpenDown);
    };

    const renderActiveTablePanelOnly = () => {
        const $ = getJQ();
        if (!$) return;
        const activeTab = getActiveTabState();
        const config = getConfig();
        const $area = $('#acu-data-area');
        if (!$area.length || !activeTab) return;

        if (activeTab === TAB_DASHBOARD && config.dashboardPosition === 'panel') {
            $area.html(renderDashboardHtml(state.regularTables, {
                isEmbedded: false,
                isDashEditing: state.isDashEditing,
            }));
        } else if (state.regularTables[activeTab]) {
            $area.html(renderTablePanelHtml(state.regularTables[activeTab], state, config));
        }
        bindScrollFade($area.find('.acu-panel-content, .acu-dash-card-body'));
    };

    const renderInterface = (forceRefresh = false) => {
        if (state.disposed) return;
        const $ = getJQ();
        if (!$) return;

        try {
            const $lastPanel = $('.acu-panel-content');
            if ($lastPanel.length) {
                state.panelScrollTop = $lastPanel.scrollTop();
            }

            refreshDataState(forceRefresh);
            const config = getConfig();
            const hiddenTables = getHiddenTables();
            const orderedNames = getOrderedTabNames(state.regularOrderedNames, state.regularTables);

            let currentTabName = getActiveTabState();
            if (state.isEditingOrder) currentTabName = null;
            if (currentTabName === TAB_DASHBOARD && config.dashboardPosition !== 'panel') currentTabName = null;
            if (currentTabName && currentTabName !== TAB_DASHBOARD && !state.regularTables[currentTabName]) {
                currentTabName = null;
            }

            const showDash = Boolean(config.showDashboard);
            const showPanel = !state.isCollapsed && currentTabName !== null;
            const heights = getTableHeights();
            let styleHeight = 'height:60vh; max-height:min(82vh, calc(100dvh - 130px));';
            if (currentTabName && heights[currentTabName]) {
                styleHeight = `height:${heights[currentTabName]}px; max-height:min(88vh, calc(100dvh - 110px));`;
            }

            const isAlreadyVisible = $('#acu-data-area').hasClass('visible');
            const optionItems = extractOptionItems(state.optionTables);
            const optionSig = JSON.stringify(optionItems);
            if (optionSig !== state.lastOptionSignature) {
                state.hideOptionsUntilUpdate = false;
                state.lastOptionSignature = optionSig;
            }
            const optCols = computeOptionGridColumns(optionItems.length);

            const cssVarsObj = buildCssVarsObject(config, {
                '--acu-opt-cols': `repeat(${optCols}, minmax(0, 1fr))`,
            });
            const cssVarsInline = cssVarsToInlineStyle(cssVarsObj);
            const themeClass = `acu-theme-${config.theme}`;

            let panelHtml = '';
            if (currentTabName === TAB_DASHBOARD) {
                panelHtml = renderDashboardHtml(state.regularTables, {
                    isEmbedded: false,
                    isDashEditing: state.isDashEditing,
                });
            } else if (currentTabName && state.regularTables[currentTabName]) {
                panelHtml = renderTablePanelHtml(state.regularTables[currentTabName], state, config);
            }

            const orderControlsHtml = state.isEditingOrder
                ? `<div class="acu-order-controls visible" id="acu-order-hint">
                        <span style="color:var(--acu-title-color); font-weight:700; font-size:12px;">依次点击两个按钮调整位置</span>
                        <div style="display:flex; gap:6px;">
                            <button type="button" id="acu-btn-cancel-mode" style="background:var(--acu-btn-bg); border:1px solid var(--acu-border); color:var(--acu-text-main);">取消</button>
                            <button type="button" id="acu-btn-save-mode" style="background:var(--acu-btn-active-bg); border:none; color:var(--acu-btn-active-text); font-weight:700;">保存排序</button>
                        </div>
                   </div>`
                : '<div class="acu-order-controls" id="acu-order-hint"></div>';

            const dashTabBtn = (showDash && config.dashboardPosition === 'panel')
                ? `<button type="button" class="acu-nav-btn ${currentTabName === TAB_DASHBOARD ? 'active' : ''}" data-table="${TAB_DASHBOARD}"><i class="fa-solid fa-tachometer-alt"></i><span>仪表盘</span></button>`
                : '';

            const tableTabBtns = orderedNames
                .filter(name => !hiddenTables.includes(name))
                .map(name => {
                    const iconClass = getIconForTableName(name);
                    const activeCls = currentTabName === name ? 'active' : '';
                    return `<button type="button" class="acu-nav-btn ${activeCls}" data-table="${escapeAttr(name)}" title="${escapeAttr(name)}"><i class="fa-solid ${escapeAttr(iconClass)}"></i><span>${escapeHtml(name)}</span></button>`;
                })
                .join('');

            const collapseStyle = config.collapseStyle || 'bar';
            const collapsePos = config.collapsePosition || 'center';

            const wrapperInnerHtml = `
                <div class="acu-data-display acu-layout-${escapeAttr(config.layout)} ${showPanel ? 'visible' : ''} ${isAlreadyVisible ? 'acu-no-anim' : ''}" id="acu-data-area" style="${styleHeight}">
                    ${panelHtml}
                </div>
                <div class="acu-nav-container ${state.isCollapsed ? 'collapsed' : ''} ${state.isEditingOrder ? 'editing-order' : ''} acu-collapse-${escapeAttr(collapseStyle)} acu-pill-${escapeAttr(collapsePos)}" id="acu-nav-bar">
                    ${orderControlsHtml}
                    <div class="acu-nav-tabs-area">
                        ${dashTabBtn}
                        ${tableTabBtns}
                    </div>
                    <div class="acu-nav-separator"></div>
                    <div class="acu-nav-actions-area">
                        ${getActionButtonsHtml()}
                    </div>
                    <div class="acu-collapsed-text"><i class="fa-solid fa-chevron-up"></i> 展开数据面板</div>
                </div>
            `;

            // 尽量原地更新 .acu-wrapper 内容，减少整棵容器销毁与重排
            let $wrapper = $('.acu-wrapper');
            if ($wrapper.length) {
                $wrapper
                    .attr('class', `acu-wrapper ${themeClass}`)
                    .attr('style', cssVarsInline)
                    .html(wrapperInnerHtml);
            } else {
                $wrapper = $(`<div class="acu-wrapper ${escapeAttr(themeClass)}" style="${escapeAttr(cssVarsInline)}">${wrapperInnerHtml}</div>`);
            }
            const $anchor = getAnchorContainer(config);
            if ($wrapper.parent()[0] !== $anchor[0]) {
                $anchor.append($wrapper);
            }

            if (showDash && config.dashboardPosition === 'embedded') {
                const dashContent = renderDashboardHtml(state.regularTables, {
                    isEmbedded: true,
                    isDashEditing: state.isDashEditing,
                });
                mountEmbeddedDashboard(dashContent, themeClass, cssVarsInline, {
                    isDashEditing: state.isDashEditing,
                });
            } else {
                $('.acu-embedded-dashboard-container').remove();
            }

            if (config.showOptionPanel && optionItems.length > 0) {
                mountEmbeddedOptions(optionItems, themeClass, cssVarsInline, {
                    hidden: state.hideOptionsUntilUpdate,
                });
            } else {
                $('.acu-embedded-options-container').remove();
            }

            if (state.panelScrollTop > 0) {
                $('.acu-panel-content').scrollTop(state.panelScrollTop);
            }
            if (showPanel) syncPanelDirection();
            bindScrollFade($('.acu-panel-content, .acu-dash-card-body'));
            state.sortSelectedEl = null;
        } catch (err) {
            console.error('[ACU-FE] 界面渲染异常:', err);
        }
    };

    const closePanel = () => {
        const $ = getJQ();
        if (!$) return;
        const $chat = $('#chat');
        const prevScroll = $chat.length ? $chat.scrollTop() : 0;

        $('#acu-data-area').removeClass('visible');
        $('.acu-nav-btn').removeClass('active');
        state.isMultiSelectMode = false;
        state.pendingDeletes.clear();
        state.searchTerm = '';
        state.currentPage = 1;
        saveActiveTabState(null);
        updateRefreshButtonVisual();

        if ($chat.length) {
            setTimeout(() => $chat.scrollTop(prevScroll), 10);
        }
    };

    const switchTab = (tableName) => {
        const $ = getJQ();
        if (!$) return;
        state.isMultiSelectMode = false;
        state.pendingDeletes.clear();
        state.currentPage = 1;
        state.searchTerm = '';
        state.panelScrollTop = 0;

        const config = getConfig();
        const $area = $('#acu-data-area');
        const heights = getTableHeights();
        const customH = heights[tableName];

        if (tableName === TAB_DASHBOARD) {
            $area.html(renderDashboardHtml(state.regularTables, {
                isEmbedded: false,
                isDashEditing: state.isDashEditing,
            }));
        } else if (state.regularTables[tableName]) {
            $area.html(renderTablePanelHtml(state.regularTables[tableName], state, config));
        } else {
            return;
        }

        $area
            .css({
                height: customH ? `${customH}px` : '60vh',
                maxHeight: 'min(85vh, calc(100dvh - 120px))',
            })
            .addClass('visible');
        syncPanelDirection();

        $('.acu-nav-btn').removeClass('active');
        $('.acu-nav-btn').filter((_, el) => $(el).attr('data-table') === tableName).addClass('active');
        saveActiveTabState(tableName);
        bindScrollFade($area.find('.acu-panel-content, .acu-dash-card-body'));
    };

    const runWithWriteGuard = async (fn) => {
        state.inFlightWrites++;
        try {
            return await fn();
        } finally {
            state.inFlightWrites = Math.max(0, state.inFlightWrites - 1);
        }
    };

    const crudActions = {
        async saveCellEdit(table, row, colIdx, headerName, newValue) {
            const api = getDB();
            const res = await runWithWriteGuard(() =>
                crudService.updateCell(api, {
                    table,
                    tableName: table.name,
                    dataRowIdx: row.dataRowIdx,
                    contentColIdx: colIdx,
                    headerName,
                    newValue,
                })
            );
            if (!res.ok) {
                showToast('error', res.message || '保存失败');
                return;
            }
            showToast('success', '已保存');
            state.rawData = null;
            renderInterface(true);
            saveContextSnapshot(state.contextKey, state.rawData);
            state.diffMap.clear();
        },

        async saveRowEdit(table, row, updateObj) {
            const api = getDB();
            const res = await runWithWriteGuard(() =>
                crudService.updateRow(api, {
                    table,
                    tableName: table.name,
                    dataRowIdx: row.dataRowIdx,
                    updateObj,
                })
            );
            if (!res.ok) {
                showToast('error', res.message || '保存失败');
                return;
            }
            if (!res.skipped) {
                showToast('success', '整行已保存');
                state.rawData = null;
                renderInterface(true);
                saveContextSnapshot(state.contextKey, state.rawData);
                state.diffMap.clear();
            }
        },

        async insertNewRow(table, dataObj) {
            const api = getDB();
            const res = await runWithWriteGuard(() =>
                crudService.insertRow(api, {
                    tableName: table.name,
                    dataObj,
                })
            );
            if (!res.ok) {
                showToast('error', res.message || '新增行失败');
                return;
            }
            showToast('success', `已在「${table.name}」新增记录`);
            state.rawData = null;
            renderInterface(true);
            saveContextSnapshot(state.contextKey, state.rawData);
            state.diffMap.clear();
        },

        markPendingDelete(sheetKey, tableName, rowId) {
            const $ = getJQ();
            const deleteKey = `${sheetKey}::${rowId}`;
            state.pendingDeletes.set(deleteKey, { sheetKey, tableName, rowId });
            if ($) {
                const $card = $('.acu-data-card').filter((_, el) =>
                    $(el).attr('data-sheet-key') === sheetKey && $(el).attr('data-row-id') === rowId
                );
                if ($card.length) {
                    $card.addClass('acu-card-selected');
                    $card.find('.acu-card-checkbox').prop('checked', true);
                    if (!$card.find('.acu-badge-pending').length) {
                        $card.prepend('<div class="acu-badge-pending">待删除</div>');
                    }
                }
            }
            updateRefreshButtonVisual();
        },

        unmarkPendingDelete(sheetKey, rowId) {
            const $ = getJQ();
            const deleteKey = `${sheetKey}::${rowId}`;
            state.pendingDeletes.delete(deleteKey);
            if ($) {
                const $card = $('.acu-data-card').filter((_, el) =>
                    $(el).attr('data-sheet-key') === sheetKey && $(el).attr('data-row-id') === rowId
                );
                if ($card.length) {
                    $card.removeClass('acu-card-selected');
                    $card.find('.acu-card-checkbox').prop('checked', false);
                    $card.find('.acu-badge-pending').remove();
                }
            }
            updateRefreshButtonVisual();
        },

        refresh(force) {
            renderInterface(force);
        },
    };

    const handleSortClick = ($clicked) => {
        const $ = getJQ();
        const el = $clicked[0];
        if (!el) return;

        if (state.sortSelectedEl === el) {
            $clicked.removeClass('acu-sort-selected');
            state.sortSelectedEl = null;
            return;
        }
        if (!state.sortSelectedEl) {
            state.sortSelectedEl = el;
            $clicked.addClass('acu-sort-selected');
            return;
        }
        const $src = $(state.sortSelectedEl);
        if ($src.parent()[0] === $clicked.parent()[0]) {
            const $siblings = $clicked.parent().children();
            const srcIdx = $siblings.index($src);
            const dstIdx = $siblings.index($clicked);
            if (srcIdx < dstIdx) $clicked.after($src);
            else $clicked.before($src);
        }
        $src.removeClass('acu-sort-selected');
        state.sortSelectedEl = null;
    };

    const saveOrderEditMode = () => {
        const $ = getJQ();
        if (!$) return;
        const newTabOrder = [];
        $('.acu-nav-tabs-area .acu-nav-btn').each(function () {
            const t = $(this).attr('data-table');
            if (t && t !== TAB_DASHBOARD) newTabOrder.push(t);
        });
        saveTableOrder(newTabOrder);

        const newActionOrder = [];
        $('.acu-nav-actions-area .acu-action-btn').each(function () {
            if (this.id) newActionOrder.push(this.id);
        });
        saveActionOrder(newActionOrder);

        state.isEditingOrder = false;
        state.sortSelectedEl = null;
        showToast('success', '导航排序已保存');
        renderInterface(false);
    };

    const debouncedSearchUpdate = debounce(() => {
        const $ = getJQ();
        if (!$) return;
        const activeTab = getActiveTabState();
        if (!activeTab || !state.regularTables[activeTab]) return;
        const config = getConfig();
        const fullHtml = renderTablePanelHtml(state.regularTables[activeTab], state, config);
        const $temp = $('<div>').html(fullHtml);
        const $area = $('#acu-data-area');

        $area.find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
        $area.find('.acu-panel-title').html($temp.find('.acu-panel-title').html());

        // 修复旧版搜索后分页栏残留的 Bug：同步更新或移除 .acu-panel-footer
        const $newFooter = $temp.find('.acu-panel-footer');
        const $oldFooter = $area.find('.acu-panel-footer');
        if ($newFooter.length) {
            if ($oldFooter.length) $oldFooter.replaceWith($newFooter);
            else $area.append($newFooter);
        } else {
            $oldFooter.remove();
        }
        bindScrollFade($area.find('.acu-panel-content'));
    }, 120);

    const bindDelegatedEvents = () => {
        if (eventsBound) return;
        const $ = getJQ();
        const doc = getHostDocument();
        if (!$ || !doc) return;
        eventsBound = true;

        const $body = $('body');

        // 点击面板外部自动收起悬浮数据窗
        $(doc).on(`click${EVENT_NS}`, e => {
            if (state.isEditingOrder) return;
            if (!$('#acu-data-area').hasClass('visible')) return;
            const $target = $(e.target);
            if ($target.closest('.acu-wrapper, .acu-cell-menu, .acu-menu-backdrop, .acu-edit-overlay, .acu-quick-view-overlay').length) return;
            if ($target.closest('#send_textarea, #send_but, #send_form, .bottom_bar_container').length) return;
            if ($target.is('input, textarea') || $target.prop('isContentEditable')) return;
            closePanel();
        });

        // 导航标签点击（切换或排序）
        $body.on(`click${EVENT_NS}`, '.acu-wrapper .acu-nav-btn', function (e) {
            e.stopPropagation();
            if (state.isEditingOrder) {
                handleSortClick($(this));
                return;
            }
            const tableName = $(this).attr('data-table');
            if (!tableName) return;
            if ($(this).hasClass('active')) closePanel();
            else switchTab(tableName);
        });

        // 收起态点击展开
        $body.on(`click${EVENT_NS}`, '.acu-nav-container.collapsed', function (e) {
            e.stopPropagation();
            state.isCollapsed = false;
            saveUiCollapsed(false);
            renderInterface(false);
        });

        // 底部动作按钮（普通操作 / 排序模式）
        $body.on(`click${EVENT_NS}`, '.acu-wrapper .acu-action-btn', async function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (state.isEditingOrder) {
                handleSortClick($(this));
                return;
            }
            const id = this.id;
            if (id === 'acu-btn-toggle') {
                state.isCollapsed = !state.isCollapsed;
                saveUiCollapsed(state.isCollapsed);
                renderInterface(false);
            } else if (id === 'acu-btn-settings') {
                showSettingsModal(state.allOrderedNames, {
                    onRender: force => renderInterface(force),
                    onEnterSort: () => {
                        state.isEditingOrder = true;
                        renderInterface(false);
                    },
                    onResetOrder: () => renderInterface(false),
                });
            } else if (id === 'acu-btn-open-db') {
                await openDatabaseHome();
            } else if (id === 'acu-btn-open-visualizer') {
                await openDatabaseVisualizer();
            } else if (id === 'acu-btn-manual-update') {
                state.isFillBusy = true;
                updateManualBusyVisual();
                try {
                    await triggerManualUpdate();
                } finally {
                    state.isFillBusy = isFillInProgress();
                    updateManualBusyVisual();
                }
            }
        });

        // 排序模式保存/取消
        $body.on(`click${EVENT_NS}`, '#acu-btn-cancel-mode', e => {
            e.stopPropagation();
            state.isEditingOrder = false;
            state.sortSelectedEl = null;
            renderInterface(false);
        });
        $body.on(`click${EVENT_NS}`, '#acu-btn-save-mode', e => {
            e.stopPropagation();
            saveOrderEditMode();
        });

        // 面板头部操作按钮
        $body.on(`click${EVENT_NS}`, '#acu-btn-close', e => {
            e.stopPropagation();
            closePanel();
        });

        $body.on(`click${EVENT_NS}`, '#acu-btn-add-row', function (e) {
            e.stopPropagation();
            const tName = $(this).attr('data-table');
            const table = tName && state.regularTables[tName];
            if (!table) return;
            showAddRowModal(table, {
                onSubmit: async dataObj => {
                    await crudActions.insertNewRow(table, dataObj);
                },
            });
        });

        $body.on(`click${EVENT_NS}`, '#acu-btn-multiselect', e => {
            e.stopPropagation();
            state.isMultiSelectMode = true;
            renderActiveTablePanelOnly();
        });

        $body.on(`click${EVENT_NS}`, '#acu-btn-exit-multiselect', e => {
            e.stopPropagation();
            const activeTab = getActiveTabState();
            const table = activeTab && state.regularTables[activeTab];
            if (table) {
                for (const [k, item] of state.pendingDeletes.entries()) {
                    if (item.sheetKey === table.key) state.pendingDeletes.delete(k);
                }
            }
            state.isMultiSelectMode = false;
            renderActiveTablePanelOnly();
        });

        $body.on(`click${EVENT_NS}`, '#acu-btn-switch-style', function (e) {
            e.stopPropagation();
            const tName = $(this).attr('data-table');
            if (!tName) return;
            const styles = getTableStyles();
            styles[tName] = (styles[tName] || 'list') === 'grid' ? 'list' : 'grid';
            saveTableStyles(styles);
            renderActiveTablePanelOnly();
        });

        $body.on(`click${EVENT_NS}`, '#acu-btn-refresh', async e => {
            e.stopPropagation();
            const api = getDB();
            if (state.pendingDeletes.size > 0) {
                const res = await runWithWriteGuard(() =>
                    crudService.batchDeleteRows(api, state.pendingDeletes.values())
                );
                state.pendingDeletes.clear();
                state.isMultiSelectMode = false;
                if (res.deleted > 0) {
                    const extra = res.skippedLocked > 0 ? `（跳过 ${res.skippedLocked} 条已锁定行）` : '';
                    showToast('success', `已删除 ${res.deleted} 条记录${extra}`);
                } else if (res.skippedLocked > 0) {
                    showToast('warning', `${res.skippedLocked} 条选中行已锁定，未执行删除`);
                } else {
                    showToast('error', res.message || '删除失败');
                }
                state.rawData = null;
                renderInterface(true);
                saveContextSnapshot(state.contextKey, state.rawData);
                state.diffMap.clear();
            } else {
                state.rawData = null;
                refreshDataState(true);
                saveContextSnapshot(state.contextKey, state.rawData);
                state.diffMap.clear();
                renderInterface(false);
                showToast('info', '数据已刷新');
            }
        });

        // 搜索框与 IME 输入法兼容
        $body.on(`click${EVENT_NS}`, '#acu-btn-search-toggle', function (e) {
            e.stopPropagation();
            $(this).hide();
            $('#acu-search-input').show().focus();
        });
        $body.on(`blur${EVENT_NS}`, '#acu-search-input', function () {
            if (!$(this).val()) {
                $(this).hide();
                $('#acu-btn-search-toggle').show();
            }
        });
        $body.on(`compositionstart${EVENT_NS}`, '#acu-search-input', () => { state.isComposingSearch = true; });
        $body.on(`compositionend${EVENT_NS}`, '#acu-search-input', function () {
            state.isComposingSearch = false;
            state.searchTerm = String($(this).val() || '');
            state.currentPage = 1;
            debouncedSearchUpdate();
        });
        $body.on(`input${EVENT_NS}`, '#acu-search-input', function () {
            if (state.isComposingSearch) return;
            state.searchTerm = String($(this).val() || '');
            state.currentPage = 1;
            debouncedSearchUpdate();
        });

        // 分页切换
        $body.on(`click${EVENT_NS}`, '.acu-page-btn', function (e) {
            e.stopPropagation();
            if ($(this).prop('disabled') || $(this).hasClass('active')) return;
            const page = Number($(this).attr('data-page'));
            if (!Number.isInteger(page) || page < 1) return;
            state.currentPage = page;
            state.panelScrollTop = 0;
            renderActiveTablePanelOnly();
        });

        // 卡片多选与复选框
        $body.on(`click${EVENT_NS}`, '.acu-data-card', function (e) {
            if (!state.isMultiSelectMode) return;
            if ($(e.target).is('.acu-card-checkbox')) return;
            const $cb = $(this).find('.acu-card-checkbox');
            $cb.prop('checked', !$cb.prop('checked')).trigger('change');
        });
        $body.on(`change${EVENT_NS}`, '.acu-card-checkbox', function (e) {
            e.stopPropagation();
            const sheetKey = $(this).attr('data-sheet-key');
            const rowId = $(this).attr('data-row-id');
            const tableName = $(this).attr('data-tname');
            const table = sheetKey && state.tablesByKey[sheetKey];
            const $card = $(this).closest('.acu-data-card');
            const dataRowIdx = Number($card.attr('data-row-idx'));

            if ($(this).is(':checked')) {
                if (table && isRowDeleteBlockedByLock(table, dataRowIdx)) {
                    $(this).prop('checked', false);
                    showToast('warning', '该行已锁定或包含锁定单元格，无法选中删除');
                    return;
                }
                crudActions.markPendingDelete(sheetKey, tableName, rowId);
            } else {
                crudActions.unmarkPendingDelete(sheetKey, rowId);
            }

            let count = 0;
            for (const item of state.pendingDeletes.values()) {
                if (item.sheetKey === sheetKey) count++;
            }
            const $title = $('.acu-panel-title');
            $title.find('.acu-panel-pill').remove();
            if (state.isMultiSelectMode && count > 0) {
                $title.append(`<span class="acu-panel-pill">已选 ${count}</span>`);
            }
        });

        // 单元格点击上下文菜单
        $body.on(`click${EVENT_NS}`, '.acu-cell', function (e) {
            if (state.isMultiSelectMode) return;
            e.stopPropagation();
            const sheetKey = $(this).attr('data-key');
            const dataRowIdx = Number($(this).attr('data-row'));
            const colIdx = Number($(this).attr('data-col'));
            const table = sheetKey && state.tablesByKey[sheetKey];
            const row = table && table.rows[dataRowIdx];
            if (!table || !row) return;
            showCellContextMenu(e, this, {
                table,
                row,
                colIdx,
                state,
                actions: crudActions,
            });
        });

        // 高度拖拽与双击重置
        $body.on(`pointerdown${EVENT_NS}`, '.acu-height-drag-handle', function (e) {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            const handle = this;
            if (handle.setPointerCapture) {
                try { handle.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            }
            $(handle).addClass('active');
            const $panel = $('#acu-data-area');
            const startHeight = $panel.height() || 400;
            const startY = e.clientY;
            const tName = $(handle).attr('data-table');

            const isOpenDown = $panel.hasClass('acu-open-down');
            const onMove = moveE => {
                const delta = moveE.clientY - startY;
                const nextH = Math.min(1200, Math.max(200, isOpenDown ? startHeight + delta : startHeight - delta));
                $panel.css('height', `${nextH}px`);
            };
            const onEnd = upE => {
                $(handle).removeClass('active');
                if (handle.releasePointerCapture) {
                    try { handle.releasePointerCapture(upE.pointerId); } catch { /* ignore */ }
                }
                handle.removeEventListener('pointermove', onMove);
                handle.removeEventListener('pointerup', onEnd);
                handle.removeEventListener('pointercancel', onEnd);
                if (tName) {
                    const heights = getTableHeights();
                    heights[tName] = Math.round($panel.height() || 400);
                    saveTableHeights(heights);
                }
            };
            handle.addEventListener('pointermove', onMove);
            handle.addEventListener('pointerup', onEnd);
            handle.addEventListener('pointercancel', onEnd);
        });

        $body.on(`dblclick${EVENT_NS}`, '.acu-panel-header', function (e) {
            if ($(e.target).closest('button, input, .acu-height-drag-handle').length) return;
            e.preventDefault();
            e.stopPropagation();
            const activeTab = getActiveTabState();
            if (!activeTab) return;
            const heights = getTableHeights();
            delete heights[activeTab];
            saveTableHeights(heights);
            $('#acu-data-area').css({ height: '60vh', maxHeight: 'min(85vh, calc(100dvh - 120px))' });
            showToast('info', '已重置面板为默认高度');
        });

        // 仪表盘交互（嵌入 + 悬浮共用）
        $body.on(`click${EVENT_NS}`, '.acu-dash-ctrl-bar', function (e) {
            if ($(e.target).closest('button').length) return;
            e.stopPropagation();
            toggleEmbeddedDashboardCollapse($(this).closest('.acu-embedded-dashboard-container'));
        });
        $body.on(`click${EVENT_NS}`, '#acu-btn-dash-edit, #acu-btn-dash-edit-emb', e => {
            e.stopPropagation();
            state.isDashEditing = !state.isDashEditing;
            renderInterface(false);
        });
        $body.on(`click${EVENT_NS}`, '.acu-slot-setting-btn', function (e) {
            e.stopPropagation();
            const slotId = $(this).attr('data-slot');
            if (!slotId) return;
            showDashSlotSettingsModal(slotId, state.regularTables, {
                onUpdated: () => renderInterface(false),
            });
        });
        $body.on(`click${EVENT_NS}`, '.acu-tab-btn', function (e) {
            if ($(e.target).closest('.acu-slot-setting-btn').length) return;
            e.stopPropagation();
            const $card = $(this).closest('.acu-dash-card');
            const idx = $(this).index();
            $card.find('.acu-tab-btn').removeClass('active');
            $(this).addClass('active');
            const $panes = $card.find('.acu-tab-pane');
            $panes.removeClass('active');
            if ($panes.length > idx) $panes.eq(idx).addClass('active');
        });
        $body.on(`click${EVENT_NS}`, '.acu-dash-interactive', function (e) {
            e.stopPropagation();
            const tName = $(this).attr('data-tname');
            const rowIdx = Number($(this).attr('data-row'));
            const colIdx = Number($(this).attr('data-col'));
            const table = tName && state.regularTables[tName];
            const row = table && table.rows[rowIdx];
            if (table && row) showQuickViewModal(row, table, colIdx);
        });

        // 行动选项面板交互（彻底杜绝旧版重复绑定 click 导致多次发送的问题）
        $body.on(`click${EVENT_NS}`, '.acu-opt-ctrl-bar', function (e) {
            e.stopPropagation();
            toggleEmbeddedOptionsCollapse($(this).closest('.acu-embedded-options-container'));
        });
        $body.on(`click${EVENT_NS}`, '.acu-opt-btn', function (e) {
            e.preventDefault();
            e.stopPropagation();
            $(this).blur();
            const val = $(this).attr('data-opt-val');
            if (!val) return;
            const config = getConfig();
            if (config.clickOptionToAutoSend) {
                state.hideOptionsUntilUpdate = true;
                $('.acu-embedded-options-container').hide();
            }
            fillOrSendOptionText(val, Boolean(config.clickOptionToAutoSend));
        });

        // 监听宿主发送动作，自动隐藏本轮行动选项直到下次数据库更新
        $body.on(`click${EVENT_NS}`, '#send_but', () => {
            state.hideOptionsUntilUpdate = true;
            $('.acu-embedded-options-container').hide();
        });
        $body.on(`keydown${EVENT_NS}`, '#send_textarea', e => {
            if (e.key === 'Enter' && !e.shiftKey) {
                state.hideOptionsUntilUpdate = true;
                $('.acu-embedded-options-container').hide();
            }
        });
    };

    const onChatChildrenChanged = rafThrottle(() => {
        if (state.disposed) return;
        const contextChanged = syncContextIfChanged();
        if (contextChanged) {
            renderInterface(true);
            return;
        }
        anchorWrapperIfNeeded();
        const config = getConfig();
        const themeClass = `acu-theme-${config.theme}`;
        const optionItems = extractOptionItems(state.optionTables);
        const cssVarsInline = cssVarsToInlineStyle(buildCssVarsObject(config, {
            '--acu-opt-cols': `repeat(${computeOptionGridColumns(optionItems.length)}, minmax(0, 1fr))`,
        }));
        if (config.showDashboard && config.dashboardPosition === 'embedded') {
            const dashContent = renderDashboardHtml(state.regularTables, {
                isEmbedded: true,
                isDashEditing: state.isDashEditing,
            });
            mountEmbeddedDashboard(dashContent, themeClass, cssVarsInline, {
                isDashEditing: state.isDashEditing,
            });
        }
        if (config.showOptionPanel && optionItems.length > 0 && !state.hideOptionsUntilUpdate) {
            mountEmbeddedOptions(optionItems, themeClass, cssVarsInline, { hidden: false });
        }
    });

    const startChatObserver = () => {
        const $ = getJQ();
        if (!$ || typeof MutationObserver === 'undefined') return;
        const $chat = $('#chat');
        if (!$chat.length) return;
        if (chatObserver) chatObserver.disconnect();
        // 仅监听 #chat 的直接子消息列表变化（subtree: false），AI 流式吐字零开销！
        chatObserver = new MutationObserver(() => {
            onChatChildrenChanged();
        });
        chatObserver.observe($chat[0], { childList: true, subtree: false });
    };

    const handleTableUpdateCallback = (_updatedData, _meta) => {
        if (state.disposed) return;
        state.isFillBusy = isFillInProgress();
        updateManualBusyVisual();
        if (state.inFlightWrites > 0 || state.isEditingOrder) return;
        state.rawData = null;
        renderInterface(true);
    };

    const handleTableFillStartCallback = () => {
        if (state.disposed) return;
        syncContextIfChanged();
        const api = getDB();
        const preSnapshot = readTableDataSnapshot(api);
        if (preSnapshot) {
            saveContextSnapshot(state.contextKey, preSnapshot);
        }
        state.isFillBusy = true;
        updateManualBusyVisual();
    };

    const dispose = () => {
        if (state.disposed) return;
        state.disposed = true;
        state.initialized = false;

        if (initPollTimer) {
            clearTimeout(initPollTimer);
            initPollTimer = null;
        }
        debouncedSearchUpdate.cancel();
        onChatChildrenChanged.cancel();

        if (chatObserver) {
            chatObserver.disconnect();
            chatObserver = null;
        }

        if (boundApi) {
            try {
                if (typeof boundApi.unregisterTableUpdateCallback === 'function') {
                    boundApi.unregisterTableUpdateCallback(handleTableUpdateCallback);
                }
                if (typeof boundApi.unregisterTableFillStartCallback === 'function') {
                    boundApi.unregisterTableFillStartCallback(handleTableFillStartCallback);
                }
            } catch {
                // ignore
            }
            boundApi = null;
        }

        const $ = getJQ();
        const doc = getHostDocument();
        if ($) {
            $('body').off(EVENT_NS);
            if (doc) $(doc).off(EVENT_NS);
            $('.acu-wrapper, .acu-embedded-dashboard-container, .acu-embedded-options-container, .acu-edit-overlay, .acu-quick-view-overlay, .acu-cell-menu, .acu-menu-backdrop').remove();
        }
        eventsBound = false;
        uninstallAllStyles();

        const hostWin = getHostWindow();
        if (hostWin && hostWin[INSTANCE_KEY] && hostWin[INSTANCE_KEY].dispose === dispose) {
            delete hostWin[INSTANCE_KEY];
        }
    };

    const mount = () => {
        if (state.initialized || state.disposed) return;

        // 卸载旧热重载实例，避免僵尸回调与双份 DOM
        const hostWin = getHostWindow();
        if (hostWin && hostWin[INSTANCE_KEY] && typeof hostWin[INSTANCE_KEY].dispose === 'function') {
            try {
                hostWin[INSTANCE_KEY].dispose();
            } catch (err) {
                console.warn('[ACU-FE] 清理旧实例异常:', err);
            }
        }
        if (hostWin) {
            hostWin[INSTANCE_KEY] = { mount, dispose, renderInterface, state };
        }

        installMainStyles();
        applyConfigStyles(getConfig());

        const waitForReady = () => {
            if (state.disposed) return;
            const api = getDB();
            const $ = getJQ();
            if (api && typeof api.exportTableAsJson === 'function' && $) {
                bindDelegatedEvents();
                renderInterface(true);
                startChatObserver();
                boundApi = api;
                if (typeof api.registerTableUpdateCallback === 'function') {
                    api.registerTableUpdateCallback(handleTableUpdateCallback);
                }
                if (typeof api.registerTableFillStartCallback === 'function') {
                    api.registerTableFillStartCallback(handleTableFillStartCallback);
                }
                state.initialized = true;
            } else {
                initPollTimer = setTimeout(waitForReady, 800);
            }
        };
        waitForReady();
    };

    return { mount, dispose, renderInterface, state };
}

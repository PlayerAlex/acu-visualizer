/**
 * 主应用控制器：
 * - 单一事件委托层（带命名空间 .acu_fe + .acu-fe-root 强隔离）
 * - 仪表盘默认置于表格导航栏首位（骰子前端布局）
 * - 面板默认自适应内容高度（height: auto），支持拖拽高度与双击重置
 * - 填表忙碌态智能巡检恢复，彻底杜绝取消/异常时加载图标卡死
 * - 完整 dispose() 卸载生命周期（热重载/禁用脚本零残留）
 */

import {
    DEFAULT_ACTION_ORDER,
    EVENT_NS,
    INSTANCE_KEY,
    ROOT_CLASS,
    TAB_CHANGES,
    TAB_DASHBOARD,
    TAB_FAVORITES,
    TAB_VARIABLES,
} from './constants.js';
import {
    applyAcceptedChangesToSnapshot,
    collectDetailedChanges,
    renderChangesPanelHtml,
    revertChangeBatch,
    showChangeCompareEditModal,
} from './changesPanel.js';
import {
    clearAllDashboardSlots,
    deleteDashboardSlot,
    mountEmbeddedDashboard,
    renderDashboardHtml,
    setDashboardColumnMode,
    swapDashboardSlots,
    toggleEmbeddedDashboardCollapse,
} from './dashboard.js';
import {
    computeDiffMap,
    countSnapshotDataRows,
    crudService,
    isLikelyPoisonedBaseline,
    isRowDeleteBlockedByLock,
    processJsonData,
    readHistoricalTableSnapshot,
    readTableDataSnapshot,
} from './data.js';
import { pushDebugLog } from './debugTools.js';
import { isDiceCharPreviewEnabled } from './diceCompat.js';
import {
    addTagToFavorite,
    createGlobalFavoriteTag,
    deleteGlobalFavoriteTag,
    getAllFavoriteTags,
    removeTagFromFavorite,
    renderFavoritesPanelHtml,
    toggleBookmarkRow,
    toggleFavoriteRow,
} from './favorites.js';
import { hydrateCustomIconsIn } from './iconPresets.js';
import {
    applyActiveRegexPresetToDatabase,
    isRegexAutoApplyEnabled,
} from './tableRegex.js';
import {
    fillOrSendOptionText,
    getDB,
    getHistoryContextKey,
    getHostDocument,
    getHostWindow,
    getJQ,
    getLatestHistoryFloorForBaseline,
    isFillInProgress,
    openDatabaseHome,
    openDatabaseVisualizer,
    showToast,
    triggerManualUpdate,
} from './host.js';
import {
    closeActiveCellContextMenu,
    isCellMenuOutsideDismissGuardActive,
    showAddRowModal,
    showCardEditModal,
    showCellContextMenu,
    showDashSlotModal,
    showQuickViewModal,
    showSettingsModal,
    showTagInputModal,
} from './modals.js';
import {
    computeOptionGridColumns,
    extractOptionItems,
    mountEmbeddedOptions,
    syncViewportOptionsBounds,
    toggleEmbeddedOptionsCollapse,
} from './optionsPanel.js';
import {
    readLiveVariablesSnapshot,
    renderVariablesPanelHtml,
} from './variablesPanel.js';
import {
    getSillyTavernSettingsHandle,
    getSyncedNamespaceSignature,
    invalidateAllCaches,
    registerKeyWriteListener,
    syncLegacyLocalStorageToServer,
} from './kvStore.js';
import {
    getActiveTabState,
    getConfig,
    getHiddenTables,
    getReverseOrderTables,
    getSavedActionOrder,
    getSavedTableOrder,
    getSnapshotRevision,
    getTableHeights,
    getTableStyles,
    getUiCollapsed,
    loadContextSnapshot,
    saveActionOrder,
    saveActiveTabState,
    saveConfig,
    saveContextSnapshot,
    saveDashConfig,
    saveReverseOrderTables,
    saveTableHeights,
    saveTableOrder,
    saveTableStyles,
    saveUiCollapsed,
} from './storage.js';
import {
    STYLE_IDS,
    applyConfigStyles,
    buildCssVarsObject,
    cssVarsToInlineStyle,
    injectDatabaseStyles,
    installMainStyles,
    syncDatabaseNoticeBubble,
    uninstallAllStyles,
} from './styles.js';
import { resolveSpecializedOptionTables } from './specialize.js';
import { renderTablePanelHtml } from './tableView.js';
import {
    debounce,
    deepClone,
    escapeAttr,
    escapeHtml,
    getIconForTableName,
    rafThrottle,
} from './utils.js';

export function createVisualizerApp() {
    const state = {
        initialized: false,
        disposed: false,
        contextKey: '',
        rawData: null,
        dataRevision: 0,
        processedRevision: -1,
        diffSignature: '',
        tablesByName: {},
        tablesByKey: {},
        allOrderedNames: [],
        regularTables: {},
        regularOrderedNames: [],
        optionTables: [],
        diffMap: new Set(),
        changesList: [],
        changesCollapsedTables: [],
        changesSearchTerm: '',
        favActiveTag: '',
        favSearchTerm: '',
        varSnapshot: { source: '未检测到变量源', data: {} },
        varSearchTerm: '',
        varNumericOnly: false,
        isCollapsed: getUiCollapsed(),
        floatingOverlayActive: false,
        isEditingOrder: false,
        isResizingPanel: false,
        pendingRenderAfterResize: false,
        isDashEditing: false,
        dashActiveTabs: {},
        dashSearchTerm: '',
        isComposingDashSearch: false,
        isMultiSelectMode: false,
        isFillBusy: false,
        fillCycleActive: false,
        manualCallPending: false,
        inFlightWrites: 0,
        pendingPostWriteRefresh: false,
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
    let headObserver = null;
    let bodyStyleObserver = null;
    let initPollTimer = null;
    let initPollTicks = 0;
    let bootSyncTimers = [];
    let fillWatchTimer = null;
    let fillWatchTicks = 0;
    let fillSettleTimer = null;
    let updateCoalesceTimer = null;
    let hasQueuedCallback = false;
    let pendingCallbackData = null;
    let pendingCallbackMeta = null;
    let floatingRevealTimer = null;
    let panelBoundsRafId = 0;
    let boundApi = null;
    let eventsBound = false;
    let suppressFloatingExpandClick = false;
    let suppressOutsideClickUntil = 0;
    let lastSyncedNamespaceSig = '';
    let unbindKeyWriteSigListener = null;
    let resizeBoundWin = null;
    let resizeBoundViewport = null;
    let boundStEvents = null;
    let boundChatEvents = null;
    const historyRecoveryAttempted = new Set();
    const historyRecoveryPending = new Set();

    const isSystemTab = key =>
        key === TAB_DASHBOARD || key === TAB_CHANGES || key === TAB_VARIABLES || key === TAB_FAVORITES;

    const getOrderedNavKeys = (regularNames, regularMap, config) => {
        const showDashInNav = Boolean(config.showDashboard && config.dashboardPosition === 'panel');
        const headSystemTabs = [];
        if (showDashInNav) headSystemTabs.push(TAB_DASHBOARD);
        if (config.showChangesTab !== false) headSystemTabs.push(TAB_CHANGES);
        if (config.showFavoritesTab !== false) headSystemTabs.push(TAB_FAVORITES);
        if (config.showVariablesTab !== false) headSystemTabs.push(TAB_VARIABLES);

        const defaultKeys = headSystemTabs.concat(regularNames);
        const savedOrder = getSavedTableOrder();
        if (!savedOrder || savedOrder.length === 0) return defaultKeys;
        const validSet = new Set(defaultKeys);
        const validSaved = savedOrder.filter(key => validSet.has(key));
        const missingHeadTabs = headSystemTabs.filter(key => !validSaved.includes(key));
        const remainderTables = regularNames.filter(name => !validSaved.includes(name));
        return missingHeadTabs.concat(validSaved, remainderTables);
    };

    const getActionButtonsHtml = (config = null) => {
        const cfg = config || getConfig();
        const busyIcon = state.isFillBusy ? 'fa-spinner fa-spin' : 'fa-bolt';
        const busyCls = state.isFillBusy ? 'acu-btn-busy' : '';
        const toggleTitle = state.isCollapsed
            ? '展开导航'
            : (cfg.collapseStyle === 'floating' ? '收起为浮球' : '收起导航');
        const defs = {
            'acu-btn-open-db': '<button type="button" class="acu-action-btn" id="acu-fe-btn-open-db" data-action="acu-btn-open-db" title="打开数据库主界面"><i class="fa-solid fa-database"></i></button>',
            'acu-btn-open-visualizer': '<button type="button" class="acu-action-btn" id="acu-fe-btn-open-visualizer" data-action="acu-btn-open-visualizer" title="打开数据库表格编辑器"><i class="fa-solid fa-table-cells"></i></button>',
            'acu-btn-manual-update': `<button type="button" class="acu-action-btn ${busyCls}" id="acu-fe-btn-manual-update" data-action="acu-btn-manual-update" title="${state.isFillBusy ? '数据库更新中...' : '立即手动更新'}"><i class="fa-solid ${busyIcon}"></i></button>`,
            'acu-btn-settings': '<button type="button" class="acu-action-btn" id="acu-fe-btn-settings" data-action="acu-btn-settings" title="前端设置"><i class="fa-solid fa-cog"></i></button>',
            'acu-btn-toggle': `<button type="button" class="acu-action-btn" id="acu-fe-btn-toggle" data-action="acu-btn-toggle" title="${toggleTitle}"><i class="fa-solid ${state.isCollapsed ? 'fa-chevron-up' : 'fa-chevron-down'}"></i></button>`,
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
        state.dataRevision++;
        state.processedRevision = -1;
        state.diffSignature = '';
        state.floatingOverlayActive = false;
        state.diffMap.clear();
        state.changesList = [];
        state.changesCollapsedTables = [];
        state.changesSearchTerm = '';
        state.favSearchTerm = '';
        state.varSearchTerm = '';
        state.pendingDeletes.clear();
        state.isMultiSelectMode = false;
        state.isDashEditing = false;
        state.dashActiveTabs = {};
        state.dashSearchTerm = '';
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
        const $btn = $('#acu-fe-btn-manual-update');
        if (!$btn.length) return;
        $btn.toggleClass('acu-btn-busy', state.isFillBusy)
            .attr('title', state.isFillBusy ? '数据库更新中...' : '立即手动更新');
        $btn.find('i').attr('class', `fa-solid ${state.isFillBusy ? 'fa-spinner fa-spin' : 'fa-bolt'}`);
    };

    const stopFillWatcher = () => {
        if (fillWatchTimer) {
            clearInterval(fillWatchTimer);
            fillWatchTimer = null;
        }
        fillWatchTicks = 0;
    };

    const scheduleFillCycleSettle = () => {
        if (fillSettleTimer) clearTimeout(fillSettleTimer);
        fillSettleTimer = setTimeout(() => {
            fillSettleTimer = null;
            if (!state.isFillBusy && !state.manualCallPending && !isFillInProgress()) {
                state.fillCycleActive = false;
            }
        }, 3000);
    };

    const captureReviewBaseline = (reason, { force = false } = {}) => {
        if (state.disposed) return false;
        syncContextIfChanged();
        if (!force && state.fillCycleActive) return false;
        const api = getDB();
        const preSnapshot = readTableDataSnapshot(api);
        if (!preSnapshot || countSnapshotDataRows(preSnapshot) <= 0) return false;
        saveContextSnapshot(state.contextKey, preSnapshot);
        pushDebugLog('info', `已记录审核基线快照 (${reason})`);
        return true;
    };

    const updateChangesNavBadge = () => {
        const $ = getJQ();
        if (!$) return;
        const count = state.changesList.length;
        $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-changes-btn span`).text(count > 0 ? `审核(${count})` : '审核');
    };

    /**
     * 巡检数据库填表状态：即使填表因取消/报错未触发 tableUpdateCallback，也能自动复位加载图标并同步最新变更
     */
    const ensureFillWatcher = () => {
        if (fillWatchTimer || state.disposed) return;
        fillWatchTicks = 0;
        fillWatchTimer = setInterval(() => {
            if (state.disposed) {
                stopFillWatcher();
                return;
            }
            fillWatchTicks++;
            const stillBusy = state.manualCallPending || isFillInProgress();
            if (!stillBusy || fillWatchTicks >= 120) {
                const wasBusy = state.isFillBusy;
                state.isFillBusy = false;
                updateManualBusyVisual();
                stopFillWatcher();
                scheduleFillCycleSettle();
                if (wasBusy && !state.isEditingOrder && state.inFlightWrites === 0) {
                    state.rawData = null;
                    renderInterface(true);
                }
            }
        }, 1000);
    };

    const maybeRecoverBaselineFromHistory = (api, fallbackRaw) => {
        const ctxKey = state.contextKey;
        if (!ctxKey) return false;
        if (countSnapshotDataRows(fallbackRaw) <= 0) return false;
        if (historyRecoveryPending.has(ctxKey)) return true;
        if (historyRecoveryAttempted.has(ctxKey)) return false;
        if (!api || typeof api.exportTableSnapshotsAtMessages !== 'function') return false;
        const floor = getLatestHistoryFloorForBaseline();
        if (!floor || floor.prevIndex < 0) return false;

        historyRecoveryAttempted.add(ctxKey);
        historyRecoveryPending.add(ctxKey);
        readHistoricalTableSnapshot(api, floor.prevIndex)
            .then(histSnap => {
                if (state.disposed || state.contextKey !== ctxKey) return;
                if (loadContextSnapshot(ctxKey)) return;
                const liveRaw = countSnapshotDataRows(state.rawData) > 0 ? state.rawData : fallbackRaw;
                const histValid = histSnap
                    && countSnapshotDataRows(histSnap) > 0
                    && !isLikelyPoisonedBaseline(histSnap, liveRaw, { checkAllSnapshots: true });
                if (histValid) {
                    saveContextSnapshot(ctxKey, histSnap);
                    const nextDiffSig = `${state.dataRevision}::${getSnapshotRevision()}::${ctxKey}`;
                    state.diffMap = computeDiffMap(histSnap, liveRaw);
                    state.changesList = collectDetailedChanges(histSnap, liveRaw);
                    state.diffSignature = nextDiffSig;
                    updateChangesNavBadge();
                    if (state.changesList.length > 0) {
                        pushDebugLog('info', `已从第 #${floor.prevIndex} 层历史快照恢复审核基线（检出 ${state.changesList.length} 处变更）`);
                        if (getActiveTabState() === TAB_CHANGES) {
                            renderActiveTablePanelOnly();
                        }
                    }
                } else if (liveRaw && countSnapshotDataRows(liveRaw) > 0) {
                    // 历史层快照为空模板或跨度过大（整库误判新增）时，直接以当前已加载数据落盘为干净基线，避免刷新页面全表高亮
                    saveContextSnapshot(ctxKey, liveRaw);
                }
            })
            .catch(() => {
                const liveRaw = countSnapshotDataRows(state.rawData) > 0 ? state.rawData : fallbackRaw;
                if (!state.disposed && state.contextKey === ctxKey && !loadContextSnapshot(ctxKey) && countSnapshotDataRows(liveRaw) > 0) {
                    saveContextSnapshot(ctxKey, liveRaw);
                }
            })
            .finally(() => {
                historyRecoveryPending.delete(ctxKey);
            });
        return true;
    };

    const refreshDataState = (forceRefresh = false, { incomingData = null } = {}) => {
        syncContextIfChanged();
        const api = getDB();
        const hasValidIncoming = Boolean(
            incomingData
            && typeof incomingData === 'object'
            && Object.keys(incomingData).some(k => k.startsWith('sheet_'))
        );

        if (hasValidIncoming) {
            state.rawData = deepClone(incomingData);
            state.dataRevision++;
        } else if (forceRefresh || !state.rawData) {
            state.rawData = readTableDataSnapshot(api) || {};
            state.dataRevision++;
        }

        const currRowCount = countSnapshotDataRows(state.rawData);
        let existingBaseline = loadContextSnapshot(state.contextKey);
        if (currRowCount > 0 && existingBaseline && !state.fillCycleActive && isLikelyPoisonedBaseline(existingBaseline, state.rawData)) {
            // 自愈旧版失真基线（如刷新首帧误存的空模板），立即重置为当前真实数据避免全表误高亮
            saveContextSnapshot(state.contextKey, state.rawData);
            existingBaseline = loadContextSnapshot(state.contextKey);
        }
        if (currRowCount > 0 && !existingBaseline) {
            const recovering = maybeRecoverBaselineFromHistory(api, state.rawData);
            if (!recovering) {
                saveContextSnapshot(state.contextKey, state.rawData);
            }
        }

        // 修订号命中记忆化：UI 交互重绘（切页签、展开设置、开关折叠等）不再重复执行 N×2 次表锁 API 与 DDL 正则解析
        if (forceRefresh || state.processedRevision !== state.dataRevision) {
            const processed = processJsonData(state.rawData, api);
            state.tablesByName = processed.tablesByName;
            state.tablesByKey = processed.tablesByKey;
            state.allOrderedNames = processed.orderedNames;
            state.regularTables = processed.tablesByName;
            state.regularOrderedNames = processed.orderedNames;
            state.processedRevision = state.dataRevision;
        }

        const config = getConfig();
        state.optionTables = config.showOptionPanel
            ? resolveSpecializedOptionTables(state.tablesByName, state.allOrderedNames, config)
            : [];
        state.isFillBusy = state.manualCallPending || isFillInProgress();
        if (state.isFillBusy) ensureFillWatcher();

        const nextDiffSig = `${state.dataRevision}::${getSnapshotRevision()}::${state.contextKey}`;
        if (forceRefresh || state.diffSignature !== nextDiffSig) {
            const prevSnapshot = loadContextSnapshot(state.contextKey);
            state.diffMap = computeDiffMap(prevSnapshot, state.rawData);
            state.changesList = collectDetailedChanges(prevSnapshot, state.rawData);
            state.diffSignature = nextDiffSig;
        }
    };

    const isFloatingCollapseActive = config =>
        Boolean(state.isCollapsed && config.collapseStyle === 'floating');

    const isViewportOverlayActive = config =>
        !isFloatingCollapseActive(config) && (config.frontendPosition === 'viewport' || state.floatingOverlayActive);

    const flashExpandedRevealHint = () => {
        const $ = getJQ();
        if (!$) return;
        const $nav = $(`.acu-wrapper.${ROOT_CLASS} #acu-nav-bar`);
        if (!$nav.length) return;
        if (floatingRevealTimer) {
            clearTimeout(floatingRevealTimer);
            floatingRevealTimer = null;
        }
        $nav.removeClass('acu-just-expanded');
        try { void $nav[0]?.offsetWidth; } catch { /* ignore */ }
        $nav.addClass('acu-just-expanded');
        floatingRevealTimer = setTimeout(() => {
            floatingRevealTimer = null;
            if (!state.disposed) {
                $(`.acu-wrapper.${ROOT_CLASS} #acu-nav-bar`).removeClass('acu-just-expanded');
            }
        }, 780);
    };

    const expandFromFloatingOrb = () => {
        if (state.disposed || !state.isCollapsed) return;
        const config = getConfig();
        const wasFloating = config.collapseStyle === 'floating';
        state.isCollapsed = false;
        saveUiCollapsed(false);
        renderInterface(false);

        if (wasFloating && config.frontendPosition !== 'viewport') {
            const $ = getJQ();
            const hostWin = getHostWindow();
            const doc = getHostDocument();
            const $wrapper = $ ? $(`.acu-wrapper.${ROOT_CLASS}`) : null;
            const el = $wrapper && $wrapper[0];
            const vh = (hostWin && hostWin.innerHeight) || (doc && doc.documentElement && doc.documentElement.clientHeight) || 800;
            let isInView = false;
            if (el && typeof el.getBoundingClientRect === 'function') {
                const r = el.getBoundingClientRect();
                isInView = r.height > 8 && r.bottom > 48 && r.top < vh - 24;
            }
            if (!isInView) {
                // 聊天区上滑时原锚点在视口外：自动以悬浮视口模式立即在屏幕底部展开，绝不让前端「凭空消失」
                state.floatingOverlayActive = true;
                renderInterface(false);
            } else if (el && typeof el.scrollIntoView === 'function') {
                const r = el.getBoundingClientRect();
                if (r.top < 0 || r.bottom > vh) {
                    try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch { /* ignore */ }
                }
            }
        }
        flashExpandedRevealHint();
        schedulePanelBoundsSync();
    };

    const clampFloatingPos = pos => {
        const hostWin = getHostWindow();
        const doc = getHostDocument();
        const vw = (hostWin && hostWin.innerWidth) || (doc && doc.documentElement && doc.documentElement.clientWidth) || 1024;
        const vh = (hostWin && hostWin.innerHeight) || (doc && doc.documentElement && doc.documentElement.clientHeight) || 768;
        const size = 48;
        const margin = 8;
        const defLeft = Math.max(margin, vw - size - 18);
        const defTop = Math.max(margin, vh - size - 96);
        const rawLeft = pos && Number.isFinite(Number(pos.left)) ? Number(pos.left) : defLeft;
        const rawTop = pos && Number.isFinite(Number(pos.top)) ? Number(pos.top) : defTop;
        return {
            left: Math.round(Math.min(Math.max(margin, rawLeft), Math.max(margin, vw - size - margin))),
            top: Math.round(Math.min(Math.max(margin, rawTop), Math.max(margin, vh - size - margin))),
        };
    };

    const syncViewportWrapperBounds = () => {
        const $ = getJQ();
        const hostWin = getHostWindow();
        const doc = getHostDocument();
        if (!$ || !doc) return;
        const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
        if (!$wrapper.length) return;
        const el = $wrapper[0];
        if (!el || !el.style) return;

        const config = getConfig();
        if (isFloatingCollapseActive(config)) {
            const pos = clampFloatingPos(config.floatingCollapsePosition);
            el.style.setProperty('left', `${pos.left}px`, 'important');
            el.style.setProperty('top', `${pos.top}px`, 'important');
            el.style.removeProperty('bottom');
            el.style.removeProperty('width');
            return;
        }

        el.style.removeProperty('left');
        el.style.removeProperty('top');
        el.style.removeProperty('bottom');
        el.style.removeProperty('width');

        if (!isViewportOverlayActive(config)) return;

        const vv = hostWin && hostWin.visualViewport;
        const vvLeft = vv && Number.isFinite(vv.offsetLeft) ? vv.offsetLeft : 0;
        const vvTop = vv && Number.isFinite(vv.offsetTop) ? vv.offsetTop : 0;
        const vw = (vv && vv.width) || (hostWin && hostWin.innerWidth) || (doc.documentElement && doc.documentElement.clientWidth) || 1024;
        const vh = (vv && vv.height) || (hostWin && hostWin.innerHeight) || (doc.documentElement && doc.documentElement.clientHeight) || 768;
        const viewportBottom = vvTop + vh;

        let left = Math.round(vvLeft);
        let width = Math.max(280, Math.round(vw));
        if (vw > 768) {
            const anchorEl = doc.querySelector('#chat') || doc.querySelector('#sheld');
            if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
                const r = anchorEl.getBoundingClientRect();
                if (r.width > 120) {
                    left = Math.max(0, Math.round(r.left));
                    width = Math.max(260, Math.min(Math.round(vw) - left, Math.round(r.width)));
                }
            }
        }
        let bottomOffset = 10;
        const sendForm = doc.querySelector('#send_form');
        if (sendForm && typeof sendForm.getBoundingClientRect === 'function') {
            const sr = sendForm.getBoundingClientRect();
            if (sr.height > 10 && sr.top > vvTop + vh * 0.4 && sr.top < viewportBottom) {
                bottomOffset = Math.max(10, Math.min(Math.round(vh * 0.55), Math.round(viewportBottom - sr.top + 8)));
            }
        }
        el.style.setProperty('left', `${left}px`, 'important');
        el.style.setProperty('width', `${width}px`, 'important');
        el.style.setProperty('bottom', `${bottomOffset}px`, 'important');
    };

    const onViewportResize = rafThrottle(() => {
        if (state.disposed || state.isResizingPanel) return;
        syncViewportWrapperBounds();
        syncViewportOptionsBounds();
        syncPanelDirection();
    });

    const getAnchorContainer = config => {
        const $ = getJQ();
        if (isFloatingCollapseActive(config) || isViewportOverlayActive(config)) {
            return $('body');
        }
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
        const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
        if (!$wrapper.length) return;
        const config = getConfig();
        if (isFloatingCollapseActive(config) || isViewportOverlayActive(config)) {
            syncViewportWrapperBounds();
            return;
        }
        const $anchor = getAnchorContainer(config);
        if (!$anchor.length) return;

        if ($wrapper.parent()[0] !== $anchor[0] || $anchor.children().last()[0] !== $wrapper[0]) {
            $anchor.append($wrapper);
        }
    };

    const computePanelAvailableBounds = () => {
        const $ = getJQ();
        const hostWin = getHostWindow();
        const doc = getHostDocument();
        const vv = hostWin && hostWin.visualViewport;
        const vvTop = vv && Number.isFinite(vv.offsetTop) ? vv.offsetTop : 0;
        const vh = (vv && vv.height) || (hostWin && hostWin.innerHeight) || (doc && doc.documentElement && doc.documentElement.clientHeight) || 800;

        let topSafeY = vvTop + 10;
        if (doc && typeof doc.querySelector === 'function') {
            const topBar = doc.querySelector('#top-bar') || doc.querySelector('#top-settings-holder');
            if (topBar && typeof topBar.getBoundingClientRect === 'function') {
                const tr = topBar.getBoundingClientRect();
                if (tr.height > 8 && tr.height < 96 && tr.bottom > topSafeY && tr.bottom < vh * 0.22) {
                    topSafeY = Math.round(tr.bottom) + 8;
                }
            }
        }

        const $nav = $(`.acu-wrapper.${ROOT_CLASS} #acu-nav-bar`);
        const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
        const anchorEl = ($nav.length ? $nav[0] : null) || ($wrapper.length ? $wrapper[0] : null);
        if (!anchorEl || typeof anchorEl.getBoundingClientRect !== 'function') {
            const fallbackMax = Math.max(180, Math.floor(vh - topSafeY - 120));
            return { shouldOpenDown: false, maxHeight: fallbackMax, availAbove: fallbackMax, availBelow: fallbackMax };
        }

        const rect = anchorEl.getBoundingClientRect();
        const availAbove = Math.max(180, Math.floor(rect.top - 12 - topSafeY));
        const availBelow = Math.max(180, Math.floor((vvTop + vh) - rect.bottom - 20));
        const shouldOpenDown = rect.top < Math.min(280, vh * 0.38) && availBelow > availAbove;
        const maxHeight = Math.max(180, shouldOpenDown ? availBelow : availAbove);
        return { shouldOpenDown, maxHeight, availAbove, availBelow };
    };

    const syncPanelDirection = () => {
        if (state.isResizingPanel) return;
        const $ = getJQ();
        if (!$) return;
        const $area = $('#acu-data-area');
        if (!$area.length) return;
        const bounds = computePanelAvailableBounds();
        $area.toggleClass('acu-open-down', bounds.shouldOpenDown);

        const areaEl = $area[0];
        if (!areaEl || !areaEl.style) return;
        areaEl.style.setProperty('max-height', `${bounds.maxHeight}px`, 'important');
        areaEl.style.setProperty('--acu-panel-avail-h', `${bounds.maxHeight}px`);

        if ($area.hasClass('acu-manual-mode')) {
            const rawH = parseInt(areaEl.style.height, 10);
            if (Number.isFinite(rawH) && rawH > bounds.maxHeight) {
                areaEl.style.height = `${bounds.maxHeight}px`;
            }
        }
    };

    const schedulePanelBoundsSync = () => {
        syncPanelDirection();
        const hostWin = getHostWindow();
        if (hostWin && typeof hostWin.requestAnimationFrame === 'function') {
            if (panelBoundsRafId && typeof hostWin.cancelAnimationFrame === 'function') {
                hostWin.cancelAnimationFrame(panelBoundsRafId);
            }
            panelBoundsRafId = hostWin.requestAnimationFrame(() => {
                panelBoundsRafId = 0;
                if (!state.disposed) syncPanelDirection();
            });
        }
    };

    const renderActiveTablePanelOnly = () => {
        if (state.isResizingPanel) {
            state.pendingRenderAfterResize = true;
            return;
        }
        const $ = getJQ();
        if (!$) return;
        const activeTab = getActiveTabState();
        const config = getConfig();
        const $area = $('#acu-data-area');
        if (!$area.length || !activeTab) return;

        if (activeTab === TAB_DASHBOARD && config.dashboardPosition === 'panel') {
            $area.html(renderDashboardHtml(state.regularTables, {
                isEmbedded: false,
                orderedNames: state.regularOrderedNames,
                config,
                isEditing: state.isDashEditing,
                diffMap: state.diffMap,
                activeTabs: state.dashActiveTabs,
                searchTerm: state.dashSearchTerm,
            }));
        } else if (activeTab === TAB_CHANGES) {
            $area.html(renderChangesPanelHtml(state.changesList, {
                layout: config.layout || 'horizontal',
                collapsedTables: state.changesCollapsedTables,
                searchTerm: state.changesSearchTerm,
            }));
        } else if (activeTab === TAB_VARIABLES) {
            $area.html(renderVariablesPanelHtml(state.varSnapshot, {
                searchTerm: state.varSearchTerm,
                numericOnly: state.varNumericOnly,
            }));
        } else if (activeTab === TAB_FAVORITES) {
            $area.html(renderFavoritesPanelHtml(state.regularTables, {
                config,
                activeTag: state.favActiveTag,
                searchTerm: state.favSearchTerm,
            }));
        } else if (state.regularTables[activeTab]) {
            $area.html(renderTablePanelHtml(state.regularTables[activeTab], state, config));
        }
        hydrateCustomIconsIn($area[0]);
        updateChangesNavBadge();
        schedulePanelBoundsSync();
    };

    const renderInterface = (forceRefresh = false) => {
        if (state.disposed) return;
        if (state.isResizingPanel) {
            state.pendingRenderAfterResize = true;
            return;
        }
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
            const orderedNavKeys = getOrderedNavKeys(state.regularOrderedNames, state.regularTables, config);

            let currentTabName = getActiveTabState();
            if (state.isEditingOrder) currentTabName = null;
            if (currentTabName === TAB_DASHBOARD && (!config.showDashboard || config.dashboardPosition !== 'panel')) currentTabName = null;
            if (currentTabName === TAB_CHANGES && config.showChangesTab === false) currentTabName = null;
            if (currentTabName === TAB_VARIABLES && config.showVariablesTab === false) currentTabName = null;
            if (currentTabName === TAB_FAVORITES && config.showFavoritesTab === false) currentTabName = null;
            if (currentTabName && !isSystemTab(currentTabName) && !state.regularTables[currentTabName]) {
                currentTabName = null;
            }

            const showDash = Boolean(config.showDashboard);
            const showPanel = !state.isCollapsed && currentTabName !== null;
            const heights = getTableHeights();
            const customH = currentTabName ? heights[currentTabName] : null;
            const manualCls = customH ? 'acu-manual-mode' : '';
            const styleHeight = customH
                ? `height:${customH}px; max-height:min(86vh, calc(100dvh - 110px));`
                : 'height:auto; max-height:min(78vh, calc(100dvh - 130px));';

            const isAlreadyVisible = $('#acu-data-area').hasClass('visible');
            const optionItems = extractOptionItems(state.optionTables);
            const optionSig = JSON.stringify(optionItems);
            if (optionSig !== state.lastOptionSignature) {
                state.hideOptionsUntilUpdate = false;
                state.lastOptionSignature = optionSig;
            }
            const optCols = computeOptionGridColumns(optionItems.length);
            const visibleNavKeys = orderedNavKeys.filter(key => isSystemTab(key) || !hiddenTables.includes(key));

            const cssVarsObj = buildCssVarsObject(config, {
                '--acu-opt-cols': `repeat(${optCols}, minmax(0, 1fr))`,
            }, { navTabCount: visibleNavKeys.length });
            const cssVarsInline = cssVarsToInlineStyle(cssVarsObj);
            const themeClass = `acu-theme-${config.theme}`;
            const layoutClass = `acu-layout-${config.layout === 'vertical' ? 'vertical' : 'horizontal'}`;

            let panelHtml = '';
            if (currentTabName === TAB_DASHBOARD) {
                panelHtml = renderDashboardHtml(state.regularTables, {
                    isEmbedded: false,
                    orderedNames: state.regularOrderedNames,
                    config,
                    isEditing: state.isDashEditing,
                    diffMap: state.diffMap,
                    activeTabs: state.dashActiveTabs,
                    searchTerm: state.dashSearchTerm,
                });
            } else if (currentTabName === TAB_CHANGES) {
                panelHtml = renderChangesPanelHtml(state.changesList, {
                    layout: config.layout || 'horizontal',
                    collapsedTables: state.changesCollapsedTables,
                    searchTerm: state.changesSearchTerm,
                });
            } else if (currentTabName === TAB_VARIABLES) {
                state.varSnapshot = readLiveVariablesSnapshot();
                panelHtml = renderVariablesPanelHtml(state.varSnapshot, {
                    searchTerm: state.varSearchTerm,
                    numericOnly: state.varNumericOnly,
                });
            } else if (currentTabName === TAB_FAVORITES) {
                panelHtml = renderFavoritesPanelHtml(state.regularTables, {
                    config,
                    activeTag: state.favActiveTag,
                    searchTerm: state.favSearchTerm,
                });
            } else if (currentTabName && state.regularTables[currentTabName]) {
                panelHtml = renderTablePanelHtml(state.regularTables[currentTabName], state, config);
            }

            const orderControlsHtml = state.isEditingOrder
                ? `<div class="acu-order-controls visible" id="acu-order-hint">
                        <span style="color:var(--acu-accent); font-weight:700; font-size:12px;">按住按钮拖动调整位置（也可点击两个按钮交换）</span>
                        <div style="display:flex; gap:6px;">
                            <button type="button" id="acu-btn-cancel-mode" style="background:var(--acu-btn-bg); border:1px solid var(--acu-border); color:var(--acu-text-main);">取消</button>
                            <button type="button" id="acu-btn-save-mode" style="background:var(--acu-btn-active-bg); border:none; color:var(--acu-btn-active-text); font-weight:700;">保存排序</button>
                        </div>
                   </div>`
                : '<div class="acu-order-controls" id="acu-order-hint"></div>';

            const navTabBtns = visibleNavKeys
                .map(key => {
                    const activeCls = currentTabName === key ? 'active' : '';
                    if (key === TAB_DASHBOARD) {
                        return `<button type="button" class="acu-nav-btn acu-nav-dash-btn ${activeCls}" data-table="${TAB_DASHBOARD}" title="仪表盘"><i class="fa-solid fa-chart-line"></i><span>仪表盘</span></button>`;
                    }
                    if (key === TAB_CHANGES) {
                        const count = state.changesList.length;
                        const label = count > 0 ? `审核(${count})` : '审核';
                        return `<button type="button" class="acu-nav-btn acu-nav-changes-btn ${activeCls}" data-table="${TAB_CHANGES}" title="更新审核"><i class="fa-solid fa-code-compare"></i><span>${label}</span></button>`;
                    }
                    if (key === TAB_VARIABLES) {
                        return `<button type="button" class="acu-nav-btn acu-nav-vars-btn ${activeCls}" data-table="${TAB_VARIABLES}" title="变量"><i class="fa-solid fa-code-branch"></i><span>变量</span></button>`;
                    }
                    if (key === TAB_FAVORITES) {
                        return `<button type="button" class="acu-nav-btn acu-nav-fav-btn ${activeCls}" data-table="${TAB_FAVORITES}" title="收藏夹"><i class="fa-solid fa-star"></i><span>收藏夹</span></button>`;
                    }
                    const iconClass = getIconForTableName(key);
                    return `<button type="button" class="acu-nav-btn ${activeCls}" data-table="${escapeAttr(key)}" title="${escapeAttr(key)}"><i class="fa-solid ${escapeAttr(iconClass)}"></i><span>${escapeHtml(key)}</span></button>`;
                })
                .join('');

            const collapseStyle = config.collapseStyle || 'bar';
            const collapsePos = config.collapsePosition || 'center';
            const isFloatingCollapsed = isFloatingCollapseActive(config);
            const isViewportMode = isViewportOverlayActive(config);
            const floatingExpandedCls = !isFloatingCollapsed && state.floatingOverlayActive ? 'acu-floating-expanded' : '';
            const posModeCls = isFloatingCollapsed
                ? 'acu-floating-collapsed'
                : (isViewportMode ? `acu-mode-viewport ${floatingExpandedCls}`.trim() : '');
            const actionsPosCls = config.actionsPosition === 'top' ? 'acu-pos-top' : '';
            const floatingBadgeHtml = state.changesList.length > 0
                ? `<span class="acu-floating-orb-badge" title="待审核变更 ${state.changesList.length} 处">${state.changesList.length > 99 ? '99+' : state.changesList.length}</span>`
                : '';
            const collapsedTextHtml = collapseStyle === 'floating'
                ? `<div class="acu-collapsed-text" title="轻点展开数据面板，按住拖动可移动位置"><i class="fa-solid fa-table"></i><span>展开数据面板</span>${floatingBadgeHtml}</div>`
                : '<div class="acu-collapsed-text"><i class="fa-solid fa-chevron-up"></i><span>展开数据面板</span></div>';

            const wrapperInnerHtml = `
                <div class="acu-data-display ${layoutClass} ${manualCls} ${showPanel ? 'visible' : ''} ${isAlreadyVisible ? 'acu-no-anim' : ''}" id="acu-data-area" ${customH ? `data-acu-requested-height="${escapeAttr(String(customH))}"` : ''} style="${styleHeight}">
                    ${panelHtml}
                </div>
                <div class="acu-nav-container ${state.isCollapsed ? 'collapsed' : ''} ${state.isEditingOrder ? 'editing-order' : ''} ${actionsPosCls} ${config.actionsBottomRight ? 'acu-actions-bottom-right' : ''} ${config.actionsBottomRight && config.diceNavAligned ? 'acu-nav-aligned' : ''} acu-collapse-${escapeAttr(collapseStyle)} acu-pill-${escapeAttr(collapsePos)}" id="acu-nav-bar">
                    ${orderControlsHtml}
                    <div class="acu-nav-tabs-area">
                        ${navTabBtns}
                    </div>
                    <div class="acu-nav-separator"></div>
                    <div class="acu-nav-actions-area">
                        ${getActionButtonsHtml(config)}
                    </div>
                    ${collapsedTextHtml}
                </div>
            `;

            // 清理任何非本实例的旧 .acu-wrapper（如旧版 V13.50 未刷新遗留）
            $('.acu-wrapper').not(`.${ROOT_CLASS}`).remove();

            let $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
            const hideHScrollCls = config.showHorizontalScrollbar === false ? 'acu-hide-horizontal-scrollbar' : '';
            const visiblePanelCls = showPanel ? 'acu-has-visible-panel' : '';
            const wrapperClassStr = `acu-wrapper ${ROOT_CLASS} ${themeClass} ${layoutClass} ${posModeCls} ${visiblePanelCls} ${hideHScrollCls}`.replace(/\s+/g, ' ').trim();
            if ($wrapper.length) {
                $wrapper
                    .attr('class', wrapperClassStr)
                    .attr('style', cssVarsInline)
                    .html(wrapperInnerHtml);
            } else {
                $wrapper = $(`<div class="${escapeAttr(wrapperClassStr)}" style="${escapeAttr(cssVarsInline)}">${wrapperInnerHtml}</div>`);
            }

            const $anchor = getAnchorContainer(config);
            if ($wrapper.parent()[0] !== $anchor[0]) {
                $anchor.append($wrapper);
            }
            syncViewportWrapperBounds();

            if (showDash && config.dashboardPosition === 'embedded') {
                const dashContent = renderDashboardHtml(state.regularTables, {
                    isEmbedded: true,
                    orderedNames: state.regularOrderedNames,
                    config,
                    isEditing: state.isDashEditing,
                    diffMap: state.diffMap,
                    activeTabs: state.dashActiveTabs,
                });
                mountEmbeddedDashboard(dashContent, themeClass, cssVarsInline, { isEditing: state.isDashEditing });
            } else {
                $('.acu-embedded-dashboard-container').remove();
            }

            if (config.showOptionPanel && optionItems.length > 0) {
                mountEmbeddedOptions(optionItems, themeClass, cssVarsInline, {
                    hidden: state.hideOptionsUntilUpdate,
                    position: config.optionPanelPosition || 'message',
                    isNavViewport: isViewportMode,
                });
            } else {
                $('.acu-embedded-options-container').remove();
            }

            if (state.panelScrollTop > 0) {
                $('.acu-panel-content').scrollTop(state.panelScrollTop);
            }
            if (showPanel) schedulePanelBoundsSync();
            hydrateCustomIconsIn($wrapper[0]);
            state.sortSelectedEl = null;
        } catch (err) {
            console.error('[ACU-FE] 界面渲染异常:', err);
            pushDebugLog('error', '界面渲染异常', err?.message || String(err));
        }
    };

    const closePanel = () => {
        const $ = getJQ();
        if (!$) return;
        const $chat = $('#chat');
        const prevScroll = $chat.length ? $chat.scrollTop() : 0;

        $('#acu-data-area').removeClass('acu-no-anim visible');
        $(`.acu-wrapper.${ROOT_CLASS}`).removeClass('acu-has-visible-panel');
        $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-btn`).removeClass('active');
        state.isMultiSelectMode = false;
        state.isDashEditing = false;
        state.dashSearchTerm = '';
        state.pendingDeletes.clear();
        state.searchTerm = '';
        state.currentPage = 1;
        saveActiveTabState(null);
        updateRefreshButtonVisual();

        if ($chat.length) {
            setTimeout(() => {
                if ($chat.scrollTop() !== prevScroll) $chat.scrollTop(prevScroll);
            }, 10);
        }
    };

    const switchTab = tableName => {
        const $ = getJQ();
        if (!$) return;
        state.isMultiSelectMode = false;
        state.isDashEditing = false;
        state.dashSearchTerm = '';
        state.pendingDeletes.clear();
        state.currentPage = 1;
        state.searchTerm = '';
        state.panelScrollTop = 0;

        const config = getConfig();
        const $area = $('#acu-data-area');
        const wasVisible = $area.hasClass('visible');
        const heights = getTableHeights();
        const customH = heights[tableName];

        if (tableName === TAB_DASHBOARD) {
            state.dashSearchTerm = '';
            $area.html(renderDashboardHtml(state.regularTables, {
                isEmbedded: false,
                orderedNames: state.regularOrderedNames,
                config,
                isEditing: state.isDashEditing,
                diffMap: state.diffMap,
                activeTabs: state.dashActiveTabs,
                searchTerm: state.dashSearchTerm,
            }));
        } else if (tableName === TAB_CHANGES) {
            state.changesSearchTerm = '';
            refreshDataState(true);
            $area.html(renderChangesPanelHtml(state.changesList, {
                layout: config.layout || 'horizontal',
                collapsedTables: state.changesCollapsedTables,
                searchTerm: state.changesSearchTerm,
            }));
            updateChangesNavBadge();
        } else if (tableName === TAB_VARIABLES) {
            state.varSearchTerm = '';
            state.varSnapshot = readLiveVariablesSnapshot();
            $area.html(renderVariablesPanelHtml(state.varSnapshot, {
                searchTerm: state.varSearchTerm,
                numericOnly: state.varNumericOnly,
            }));
        } else if (tableName === TAB_FAVORITES) {
            state.favSearchTerm = '';
            $area.html(renderFavoritesPanelHtml(state.regularTables, {
                config,
                activeTag: state.favActiveTag,
                searchTerm: state.favSearchTerm,
            }));
        } else if (state.regularTables[tableName]) {
            state.isDashEditing = false;
            $area.html(renderTablePanelHtml(state.regularTables[tableName], state, config));
        } else {
            return;
        }

        if (customH) {
            $area.attr('data-acu-requested-height', String(customH));
        } else {
            $area.removeAttr('data-acu-requested-height');
        }
        $area
            .removeClass('acu-no-anim')
            .toggleClass('acu-manual-mode', Boolean(customH))
            .css({
                height: customH ? `${customH}px` : 'auto',
            });
        $(`.acu-wrapper.${ROOT_CLASS}`).addClass('acu-has-visible-panel');
        syncPanelDirection();
        if (!wasVisible) {
            const areaEl = $area[0];
            if (areaEl && typeof areaEl.offsetWidth === 'number') {
                void areaEl.offsetWidth;
            }
            $area.addClass('visible');
        } else {
            $area.addClass('visible');
            $area.find('.acu-panel-content').addClass('acu-tab-swap-in');
        }
        schedulePanelBoundsSync();
        hydrateCustomIconsIn($area[0]);

        $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-btn`).removeClass('active');
        $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-btn`)
            .filter((_, el) => $(el).attr('data-table') === tableName)
            .addClass('active');
        saveActiveTabState(tableName);
    };

    const runWithWriteGuard = async fn => {
        state.inFlightWrites++;
        try {
            return await fn();
        } finally {
            state.inFlightWrites = Math.max(0, state.inFlightWrites - 1);
            if (state.inFlightWrites === 0 && state.pendingPostWriteRefresh && !state.disposed) {
                state.pendingPostWriteRefresh = false;
                setTimeout(() => {
                    if (!state.disposed && state.inFlightWrites === 0 && !state.isEditingOrder) {
                        state.rawData = null;
                        renderInterface(true);
                    }
                }, 60);
            }
        }
    };

    const syncUserOwnChangesIntoBaseline = acceptedChanges => {
        const prevSnap = loadContextSnapshot(state.contextKey);
        if (!prevSnap || !state.rawData) {
            saveContextSnapshot(state.contextKey, state.rawData);
            return;
        }
        const nextSnap = applyAcceptedChangesToSnapshot(prevSnap, state.rawData, acceptedChanges);
        saveContextSnapshot(state.contextKey, nextSnap);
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
            refreshDataState(true);
            syncUserOwnChangesIntoBaseline([{
                type: 'cell_modified',
                sheetKey: table.key,
                tableName: table.name,
                rowId: row.rowId,
                colIdx,
                header: headerName,
            }]);
            renderInterface(false);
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
                refreshDataState(true);
                const editedCells = Object.keys(updateObj || {}).map(headerName => {
                    const colIdx = table.headers.indexOf(headerName);
                    return {
                        type: 'cell_modified',
                        sheetKey: table.key,
                        tableName: table.name,
                        rowId: row.rowId,
                        colIdx: colIdx > 0 ? colIdx : 1,
                        header: headerName,
                    };
                });
                syncUserOwnChangesIntoBaseline(editedCells);
                renderInterface(false);
            }
        },

        async insertNewRow(table, dataObj) {
            const api = getDB();
            const beforeIds = new Set((table.rows || []).map(r => String(r.rowId)));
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
            refreshDataState(true);
            const updatedTable = state.tablesByKey[table.key] || state.tablesByName[table.name];
            const addedRows = (updatedTable?.rows || [])
                .filter(r => !beforeIds.has(String(r.rowId)))
                .map(r => ({
                    type: 'row_added',
                    sheetKey: updatedTable.key,
                    tableName: updatedTable.name,
                    rowId: r.rowId,
                }));
            if (addedRows.length > 0) syncUserOwnChangesIntoBaseline(addedRows);
            renderInterface(false);
        },

        markPendingDelete(sheetKey, tableName, rowId) {
            const $ = getJQ();
            const deleteKey = `${sheetKey}::${rowId}`;
            state.pendingDeletes.set(deleteKey, { sheetKey, tableName, rowId });
            if ($) {
                const $card = $(`.acu-wrapper.${ROOT_CLASS} .acu-data-card`).filter((_, el) =>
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
                const $card = $(`.acu-wrapper.${ROOT_CLASS} .acu-data-card`).filter((_, el) =>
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

        onFavoriteChanged() {
            if (getActiveTabState() === TAB_FAVORITES) {
                renderActiveTablePanelOnly();
            }
        },

        refresh(force) {
            renderInterface(force);
        },
    };

    const handleSortClick = $clicked => {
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
        $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-tabs-area .acu-nav-btn`).each(function () {
            const t = $(this).attr('data-table');
            if (t) newTabOrder.push(t);
        });
        saveTableOrder(newTabOrder);

        const newActionOrder = [];
        $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-actions-area .acu-action-btn`).each(function () {
            const key = $(this).attr('data-action') || this.id;
            if (key) newActionOrder.push(key);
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
        $area.find('.acu-title-sub').html($temp.find('.acu-title-sub').html());

        const $newFooter = $temp.find('.acu-panel-footer');
        const $oldFooter = $area.find('.acu-panel-footer');
        if ($newFooter.length) {
            if ($oldFooter.length) $oldFooter.replaceWith($newFooter);
            else $area.append($newFooter);
        } else {
            $oldFooter.remove();
        }
    }, 120);

    const debouncedDashSearchUpdate = debounce(() => {
        const $ = getJQ();
        if (!$) return;
        const activeTab = getActiveTabState();
        if (activeTab !== TAB_DASHBOARD) return;
        const config = getConfig();
        const fullHtml = renderDashboardHtml(state.regularTables, {
            isEmbedded: false,
            orderedNames: state.regularOrderedNames,
            config,
            isEditing: state.isDashEditing,
            diffMap: state.diffMap,
            activeTabs: state.dashActiveTabs,
            searchTerm: state.dashSearchTerm,
        });
        const $temp = $('<div>').html(fullHtml);
        $('#acu-data-area').find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
    }, 120);

    const debouncedChangesSearchUpdate = debounce(() => {
        const $ = getJQ();
        if (!$ || getActiveTabState() !== TAB_CHANGES) return;
        const cfg = getConfig();
        const fullHtml = renderChangesPanelHtml(state.changesList, {
            layout: cfg.layout || 'horizontal',
            collapsedTables: state.changesCollapsedTables,
            searchTerm: state.changesSearchTerm,
        });
        const $temp = $('<div>').html(fullHtml);
        $('#acu-data-area').find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
    }, 120);

    const debouncedVarSearchUpdate = debounce(() => {
        const $ = getJQ();
        if (!$ || getActiveTabState() !== TAB_VARIABLES) return;
        const fullHtml = renderVariablesPanelHtml(state.varSnapshot, {
            searchTerm: state.varSearchTerm,
            numericOnly: state.varNumericOnly,
        });
        const $temp = $('<div>').html(fullHtml);
        const $area = $('#acu-data-area');
        $area.find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
        $area.find('.acu-title-sub').html($temp.find('.acu-title-sub').html());
    }, 120);

    const debouncedFavSearchUpdate = debounce(() => {
        const $ = getJQ();
        if (!$ || getActiveTabState() !== TAB_FAVORITES) return;
        const fullHtml = renderFavoritesPanelHtml(state.regularTables, {
            config: getConfig(),
            activeTag: state.favActiveTag,
            searchTerm: state.favSearchTerm,
        });
        const $temp = $('<div>').html(fullHtml);
        const $area = $('#acu-data-area');
        $area.find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
        $area.find('.acu-title-sub').html($temp.find('.acu-title-sub').html());
        hydrateCustomIconsIn($area[0]);
    }, 120);

    const openSettingsSafely = () => {
        try {
            showSettingsModal(state.allOrderedNames, {
                tablesByName: state.tablesByName,
                onRender: force => renderInterface(force),
                onEnterSort: () => {
                    state.isEditingOrder = true;
                    renderInterface(false);
                },
                onResetOrder: () => renderInterface(false),
                onClearCache: () => {
                    invalidateAllCaches({ keepSnapshots: false });
                    historyRecoveryAttempted.clear();
                    historyRecoveryPending.clear();
                    state.isCollapsed = false;
                    state.floatingOverlayActive = false;
                    state.isEditingOrder = false;
                    state.isDashEditing = false;
                    state.dashActiveTabs = {};
                    state.dashSearchTerm = '';
                    state.searchTerm = '';
                    state.changesSearchTerm = '';
                    state.favActiveTag = '';
                    state.favSearchTerm = '';
                    state.varSearchTerm = '';
                    state.currentPage = 1;
                    state.isMultiSelectMode = false;
                    state.pendingDeletes.clear();
                    state.diffMap.clear();
                    state.changesList = [];
                    state.processedRevision = -1;
                    state.diffSignature = '';
                    applyConfigStyles(getConfig());
                    renderInterface(true);
                    pushDebugLog('info', '已清空本地缓存并恢复默认配置');
                },
                onConfigRestored: () => {
                    applyConfigStyles(getConfig());
                    renderInterface(true);
                    pushDebugLog('info', '已应用配置方案/备份恢复');
                },
                onApplyRegex: async () => {
                    const api = getDB();
                    if (!api) {
                        showToast('error', '未检测到数据库 API');
                        return { updated: 0, skippedLocked: 0, errors: 1 };
                    }
                    refreshDataState(true);
                    const res = await runWithWriteGuard(() =>
                        applyActiveRegexPresetToDatabase(api, state.tablesByName)
                    );
                    pushDebugLog('info', `手动执行表格正则完成：修改 ${res.updated} 处`, res.skippedLocked ? `跳过锁定 ${res.skippedLocked}` : '');
                    if (res.updated > 0) {
                        state.rawData = null;
                        renderInterface(true);
                        saveContextSnapshot(state.contextKey, state.rawData);
                        state.diffMap.clear();
                        state.changesList = [];
                        renderInterface(false);
                    }
                    return res;
                },
            });
        } catch (err) {
            console.error('[ACU-FE] 打开前端设置失败:', err);
            pushDebugLog('error', '打开前端设置失败', err?.message || String(err));
            showToast('error', `打开前端设置失败: ${err?.message || '未知错误'}`);
        }
    };

    const bindDelegatedEvents = () => {
        if (eventsBound) return;
        const $ = getJQ();
        const doc = getHostDocument();
        if (!$ || !doc) return;
        eventsBound = true;

        const $body = $('body');
        const rootSel = `.acu-wrapper.${ROOT_CLASS}`;

        // 点击面板外部自动收起悬浮数据窗
        $(doc).on(`click${EVENT_NS}`, e => {
            if (state.isEditingOrder || state.isResizingPanel) return;
            if (Date.now() < suppressOutsideClickUntil || isCellMenuOutsideDismissGuardActive()) return;
            if (!$('#acu-data-area').hasClass('visible')) return;
            const $target = $(e.target);
            if ($target.closest(`.${ROOT_CLASS}, .acu-menu-backdrop`).length) return;
            if ($target.closest('#send_textarea, #send_but, #send_form, .bottom_bar_container').length) return;
            if ($target.is('input, textarea') || $target.prop('isContentEditable')) return;
            closePanel();
        });

        let suppressSortClickAfterDrag = false;

        // 导航栏排序模式：支持按住按钮直接 2D 拖拽重排（桌面鼠标 + 手机触屏全兼容，轻点则仍走点选交换）
        $body.on(`pointerdown${EVENT_NS}`, `${rootSel} .acu-nav-container.editing-order .acu-nav-btn, ${rootSel} .acu-nav-container.editing-order .acu-action-btn`, function (e) {
            if (!state.isEditingOrder) return;
            const pe = e.originalEvent || e;
            if (!pe || (pe.pointerType === 'mouse' && pe.button !== 0)) return;
            const $drag = $(this);
            const dragEl = this;
            const $parent = $drag.parent();
            const itemSel = $drag.hasClass('acu-action-btn') ? '.acu-action-btn' : '.acu-nav-btn';
            const startX = pe.clientX;
            const startY = pe.clientY;
            let dragging = false;
            const ns = `${EVENT_NS}_navdrag_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;

            const onMove = moveEv => {
                const m = moveEv.originalEvent || moveEv;
                if (!m || typeof m.clientX !== 'number' || typeof m.clientY !== 'number') return;
                if (!dragging) {
                    if (Math.hypot(m.clientX - startX, m.clientY - startY) < 6) return;
                    dragging = true;
                    if (state.sortSelectedEl) {
                        $(state.sortSelectedEl).removeClass('acu-sort-selected');
                        state.sortSelectedEl = null;
                    }
                    $drag.addClass('acu-sort-dragging');
                }
                moveEv.preventDefault();
                const siblings = $parent.children(itemSel).toArray();
                for (const sib of siblings) {
                    if (sib === dragEl || typeof sib.getBoundingClientRect !== 'function') continue;
                    const rect = sib.getBoundingClientRect();
                    if (m.clientX >= rect.left && m.clientX <= rect.right && m.clientY >= rect.top && m.clientY <= rect.bottom) {
                        const before = m.clientX < rect.left + rect.width / 2;
                        if (before) {
                            if (dragEl.nextElementSibling !== sib) $(sib).before($drag);
                        } else if (sib.nextElementSibling !== dragEl) {
                            $(sib).after($drag);
                        }
                        break;
                    }
                }
            };

            const onUp = () => {
                $(doc).off(`pointermove${ns} pointerup${ns} pointercancel${ns}`);
                $drag.removeClass('acu-sort-dragging');
                if (dragging) {
                    suppressSortClickAfterDrag = true;
                    setTimeout(() => { suppressSortClickAfterDrag = false; }, 160);
                }
            };

            $(doc)
                .on(`pointermove${ns}`, onMove)
                .on(`pointerup${ns} pointercancel${ns}`, onUp);
        });

        // 导航标签点击（切换或排序）
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-nav-btn`, function (e) {
            e.stopPropagation();
            if (state.isEditingOrder) {
                if (suppressSortClickAfterDrag) return;
                handleSortClick($(this));
                return;
            }
            const tableName = $(this).attr('data-table');
            if (!tableName) return;
            if ($(this).hasClass('active')) closePanel();
            else switchTab(tableName);
        });

        // 浮球收起态拖拽定位 + 轻点直达展开（10px 防误触阈值，移动/桌面全端稳定识别点击与拖拽）
        $body.on(`pointerdown${EVENT_NS}`, `${rootSel}.acu-floating-collapsed .acu-nav-container.collapsed.acu-collapse-floating`, function (e) {
            const pe = e.originalEvent || e;
            if (!pe || typeof pe.clientX !== 'number' || typeof pe.clientY !== 'number') return;
            if (pe.pointerType === 'mouse' && pe.button !== 0) return;

            const navEl = this;
            const $wrap = $(navEl).closest(rootSel);
            const wrapEl = $wrap[0];
            if (!wrapEl) return;

            const startRect = typeof wrapEl.getBoundingClientRect === 'function'
                ? wrapEl.getBoundingClientRect()
                : { left: 0, top: 0 };
            const startPos = clampFloatingPos({ left: startRect.left, top: startRect.top });
            const startX = pe.clientX;
            const startY = pe.clientY;
            let latestPos = startPos;
            let dragged = false;

            e.stopPropagation();

            const onMove = moveEv => {
                const m = moveEv.originalEvent || moveEv;
                if (!m || typeof m.clientX !== 'number' || typeof m.clientY !== 'number') return;
                const dx = m.clientX - startX;
                const dy = m.clientY - startY;
                if (!dragged) {
                    if (Math.hypot(dx, dy) < 10) return;
                    dragged = true;
                    $(navEl).addClass('acu-floating-dragging');
                }
                moveEv.preventDefault();
                latestPos = clampFloatingPos({ left: startPos.left + dx, top: startPos.top + dy });
                wrapEl.style.setProperty('left', `${latestPos.left}px`, 'important');
                wrapEl.style.setProperty('top', `${latestPos.top}px`, 'important');
            };
            const onUp = upEv => {
                $(doc).off(`pointermove${EVENT_NS}_float pointerup${EVENT_NS}_float pointercancel${EVENT_NS}_float`);
                $(navEl).removeClass('acu-floating-dragging');
                suppressFloatingExpandClick = true;
                setTimeout(() => { suppressFloatingExpandClick = false; }, 280);
                if (dragged) {
                    saveConfig({ floatingCollapsePosition: latestPos });
                } else if (upEv && upEv.type !== 'pointercancel') {
                    expandFromFloatingOrb();
                }
            };
            $(doc)
                .on(`pointermove${EVENT_NS}_float`, onMove)
                .on(`pointerup${EVENT_NS}_float pointercancel${EVENT_NS}_float`, onUp);
        });

        // 收起态点击展开（条形/药丸及无 pointer 事件环境兜底）
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-nav-container.collapsed`, function (e) {
            e.stopPropagation();
            if (suppressFloatingExpandClick) return;
            expandFromFloatingOrb();
        });

        const hostWin = getHostWindow();
        if (hostWin && typeof hostWin.addEventListener === 'function') {
            resizeBoundWin = hostWin;
            hostWin.addEventListener('resize', onViewportResize);
            if (hostWin.visualViewport && typeof hostWin.visualViewport.addEventListener === 'function') {
                resizeBoundViewport = hostWin.visualViewport;
                resizeBoundViewport.addEventListener('resize', onViewportResize);
                resizeBoundViewport.addEventListener('scroll', onViewportResize);
            }
        }

        // 底部动作按钮（全链路 try/catch 防静默失败）
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-action-btn`, async function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (state.isEditingOrder) {
                if (suppressSortClickAfterDrag) return;
                handleSortClick($(this));
                return;
            }
            const id = $(this).attr('data-action') || $(this).attr('id') || this.id;
            try {
                if (id === 'acu-btn-toggle') {
                    state.isCollapsed = !state.isCollapsed;
                    if (state.isCollapsed) {
                        state.floatingOverlayActive = false;
                    }
                    saveUiCollapsed(state.isCollapsed);
                    renderInterface(false);
                    if (!state.isCollapsed) {
                        flashExpandedRevealHint();
                    }
                } else if (id === 'acu-btn-settings') {
                    openSettingsSafely();
                } else if (id === 'acu-btn-open-db') {
                    await openDatabaseHome();
                    injectDatabaseStyles(getConfig());
                } else if (id === 'acu-btn-open-visualizer') {
                    await openDatabaseVisualizer();
                    injectDatabaseStyles(getConfig());
                } else if (id === 'acu-btn-manual-update') {
                    captureReviewBaseline('manual_update');
                    state.fillCycleActive = true;
                    if (fillSettleTimer) {
                        clearTimeout(fillSettleTimer);
                        fillSettleTimer = null;
                    }
                    state.manualCallPending = true;
                    state.isFillBusy = true;
                    updateManualBusyVisual();
                    ensureFillWatcher();
                    try {
                        await triggerManualUpdate();
                    } finally {
                        state.manualCallPending = false;
                        state.isFillBusy = isFillInProgress();
                        updateManualBusyVisual();
                        if (!state.isFillBusy) {
                            stopFillWatcher();
                            scheduleFillCycleSettle();
                            state.rawData = null;
                            renderInterface(true);
                        } else {
                            ensureFillWatcher();
                        }
                    }
                }
            } catch (err) {
                console.error(`[ACU-FE] 动作按钮 (${id}) 执行异常:`, err);
                showToast('error', `操作失败: ${err?.message || '未知错误'}`);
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
        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-close`, e => {
            e.stopPropagation();
            closePanel();
        });

        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-add-row`, function (e) {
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

        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-edit-option-row`, function (e) {
            e.stopPropagation();
            const tName = $(this).attr('data-table');
            const table = tName && state.regularTables[tName];
            if (!table) return;
            if (table.rows.length > 0) {
                showCardEditModal(table, table.rows[0], {
                    onSave: async updateObj => {
                        await crudActions.saveRowEdit(table, table.rows[0], updateObj);
                    },
                });
            } else {
                showAddRowModal(table, {
                    onSubmit: async dataObj => {
                        await crudActions.insertNewRow(table, dataObj);
                    },
                });
            }
        });

        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-option-table-row`, function (e) {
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
            closePanel();
        });

        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-multiselect`, e => {
            e.stopPropagation();
            state.isMultiSelectMode = true;
            renderActiveTablePanelOnly();
        });

        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-exit-multiselect`, e => {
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

        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-reverse-btn`, function (e) {
            e.stopPropagation();
            const tName = $(this).attr('data-table');
            if (!tName) return;
            let list = getReverseOrderTables();
            if (list.includes(tName)) list = list.filter(n => n !== tName);
            else list.push(tName);
            saveReverseOrderTables(list);
            state.currentPage = 1;
            renderActiveTablePanelOnly();
        });

        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-switch-style`, function (e) {
            e.stopPropagation();
            const tName = $(this).attr('data-table');
            if (!tName) return;
            const styles = getTableStyles();
            styles[tName] = (styles[tName] || 'list') === 'grid' ? 'list' : 'grid';
            saveTableStyles(styles);
            renderActiveTablePanelOnly();
        });

        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-refresh`, async e => {
            e.stopPropagation();
            const api = getDB();
            if (state.pendingDeletes.size > 0) {
                const deletedEntries = Array.from(state.pendingDeletes.values());
                const res = await runWithWriteGuard(() =>
                    crudService.batchDeleteRows(api, deletedEntries)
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
                refreshDataState(true);
                syncUserOwnChangesIntoBaseline(deletedEntries.map(item => ({
                    type: 'row_deleted',
                    sheetKey: item.sheetKey,
                    tableName: item.tableName,
                    rowId: item.rowId,
                })));
                renderInterface(false);
            } else {
                // 刷新仅重读最新数据库快照并重算审核差异，绝不清空当前待审核基线
                state.rawData = null;
                refreshDataState(true);
                if (getActiveTabState() === TAB_VARIABLES) {
                    state.varSnapshot = readLiveVariablesSnapshot();
                }
                renderInterface(false);
                showToast('info', state.changesList.length > 0 ? `数据已刷新（待审核 ${state.changesList.length} 处）` : '数据已刷新');
            }
        });

        // 胶囊搜索框（IME 安全）
        $body.on(`compositionstart${EVENT_NS}`, `${rootSel} #acu-search-input`, () => {
            state.isComposingSearch = true;
        });
        $body.on(`compositionend${EVENT_NS}`, `${rootSel} #acu-search-input`, function () {
            state.isComposingSearch = false;
            state.searchTerm = String($(this).val() || '');
            state.currentPage = 1;
            debouncedSearchUpdate();
        });
        $body.on(`input${EVENT_NS}`, `${rootSel} #acu-search-input`, function () {
            if (state.isComposingSearch) return;
            state.searchTerm = String($(this).val() || '');
            state.currentPage = 1;
            debouncedSearchUpdate();
        });

        // 分页切换
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-page-btn`, function (e) {
            e.stopPropagation();
            if ($(this).prop('disabled') || $(this).hasClass('active')) return;
            const page = Number($(this).attr('data-page'));
            if (!Number.isInteger(page) || page < 1) return;
            state.currentPage = page;
            state.panelScrollTop = 0;
            renderActiveTablePanelOnly();
        });

        // 卡片多选与复选框
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-data-card`, function (e) {
            if (!state.isMultiSelectMode) return;
            if ($(e.target).closest('.acu-card-checkbox, .acu-bookmark-btn').length) return;
            const $cb = $(this).find('.acu-card-checkbox');
            $cb.prop('checked', !$cb.prop('checked')).trigger('change');
        });

        // 卡片右上角书签置顶切换（独立于收藏夹，置顶该条目到本表最前，静默即时生效不弹打扰弹窗）
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-bookmark-btn`, function (e) {
            e.preventDefault();
            e.stopPropagation();
            const $btn = $(this);
            const tableName = String($btn.attr('data-tname') || '');
            const rowId = String($btn.attr('data-rowid') || '');
            if (!tableName || !rowId) return;
            toggleBookmarkRow(tableName, rowId);
            renderActiveTablePanelOnly();
        });

        // 收藏夹 & 标签面板交互
        $body.on(`click${EVENT_NS}`, `${rootSel} [data-fav-tag]`, function (e) {
            e.stopPropagation();
            state.favActiveTag = String($(this).attr('data-fav-tag') || '');
            renderActiveTablePanelOnly();
        });
        $body.on(`input${EVENT_NS}`, `${rootSel} #acu-fav-search-input`, function () {
            state.favSearchTerm = String($(this).val() || '');
            debouncedFavSearchUpdate();
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-fav-unstar-btn`, function (e) {
            e.stopPropagation();
            const tableName = String($(this).attr('data-tname') || '');
            const rowId = String($(this).attr('data-rowid') || '');
            if (!tableName || !rowId) return;
            toggleFavoriteRow({ tableName, rowId });
            renderActiveTablePanelOnly();
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-fav-tag-remove`, function (e) {
            e.stopPropagation();
            const favId = String($(this).attr('data-fav-id') || '');
            const tag = String($(this).attr('data-tag') || '');
            if (favId && tag) {
                removeTagFromFavorite(favId, tag);
                renderActiveTablePanelOnly();
            }
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-fav-add-tag-btn`, function (e) {
            e.stopPropagation();
            const favId = String($(this).attr('data-fav-id') || '');
            if (!favId) return;
            showTagInputModal({
                title: '添加标签',
                existingTags: getAllFavoriteTags(),
                onSubmit: tag => {
                    addTagToFavorite(favId, tag);
                    showToast('success', `已添加标签「${tag}」`);
                    renderActiveTablePanelOnly();
                },
            });
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-fav-new-tag`, function (e) {
            e.stopPropagation();
            showTagInputModal({
                title: '新建标签',
                placeholder: '输入新标签名...',
                existingTags: [],
                onSubmit: tag => {
                    if (createGlobalFavoriteTag(tag)) {
                        showToast('success', `已新建标签「${tag}」`);
                        renderActiveTablePanelOnly();
                    } else {
                        showToast('info', '该标签已存在或名称无效');
                    }
                },
            });
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} [data-del-global-tag]`, function (e) {
            e.stopPropagation();
            const tag = String($(this).attr('data-del-global-tag') || '');
            if (!tag) return;
            deleteGlobalFavoriteTag(tag);
            state.favActiveTag = '';
            showToast('info', `已删除标签「${tag}」`);
            renderActiveTablePanelOnly();
        });

        // 更新审核面板交互（1:1 骰子前端完整审核：分组折叠、单条接受/拒绝/对比编辑、批量接受/拒绝）
        const resolveChangeTargets = rawIds => {
            const ids = String(rawIds || '').split('||').filter(Boolean);
            return ids.map(id => state.changesList.find(c => c.id === id)).filter(Boolean);
        };
        $body.on(`click${EVENT_NS}`, `${rootSel} [data-group-toggle]`, function (e) {
            e.stopPropagation();
            const tName = String($(this).attr('data-group-toggle') || '');
            if (!tName) return;
            if (state.changesCollapsedTables.includes(tName)) {
                state.changesCollapsedTables = state.changesCollapsedTables.filter(n => n !== tName);
            } else {
                state.changesCollapsedTables.push(tName);
            }
            const $grp = $(this).closest('.acu-changes-group');
            const isNowCollapsed = state.changesCollapsedTables.includes(tName);
            $grp.toggleClass('collapsed', isNowCollapsed);
            $grp.find('.acu-changes-group-body').prop('hidden', isNowCollapsed);
            $grp.find('.acu-collapse-icon')
                .toggleClass('fa-chevron-right', isNowCollapsed)
                .toggleClass('fa-chevron-down', !isNowCollapsed);
        });
        $body.on(`input${EVENT_NS}`, `${rootSel} #acu-changes-search-input`, function () {
            state.changesSearchTerm = String($(this).val() || '');
            debouncedChangesSearchUpdate();
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-approve-all-changes`, function (e) {
            e.stopPropagation();
            saveContextSnapshot(state.contextKey, state.rawData);
            state.diffMap.clear();
            state.changesList = [];
            showToast('success', '已接受全部变更');
            pushDebugLog('info', '已在审核面板接受全部变更');
            renderInterface(false);
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-reject-all-changes`, async function (e) {
            e.stopPropagation();
            if (!state.changesList.length) return;
            const api = getDB();
            const res = await runWithWriteGuard(() => revertChangeBatch(api, state.changesList, state.tablesByKey));
            if (!res.ok) {
                showToast('error', res.message || '拒绝全部变更失败');
                return;
            }
            const skipNote = res.skipped > 0 ? `（跳过 ${res.skipped} 处已锁定）` : '';
            showToast('success', `已还原 ${res.reverted} 处变更${skipNote}`);
            pushDebugLog('info', `已拒绝全部变更：还原 ${res.reverted} 处`);
            state.rawData = null;
            renderInterface(true);
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-action-accept`, function (e) {
            e.stopPropagation();
            const targets = resolveChangeTargets($(this).attr('data-change-ids'));
            if (targets.length === 0) return;
            const prevSnap = loadContextSnapshot(state.contextKey);
            if (!prevSnap || !state.rawData) {
                saveContextSnapshot(state.contextKey, state.rawData);
                renderInterface(false);
                return;
            }
            const nextSnap = applyAcceptedChangesToSnapshot(prevSnap, state.rawData, targets);
            saveContextSnapshot(state.contextKey, nextSnap);
            state.diffMap = computeDiffMap(nextSnap, state.rawData);
            state.changesList = collectDetailedChanges(nextSnap, state.rawData);
            showToast('success', `已接受 ${targets.length} 处变更`);
            renderInterface(false);
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-action-reject, ${rootSel} .acu-action-restore`, async function (e) {
            e.stopPropagation();
            const targets = resolveChangeTargets($(this).attr('data-change-ids'));
            if (targets.length === 0) return;
            const api = getDB();
            const res = await runWithWriteGuard(() => revertChangeBatch(api, targets, state.tablesByKey));
            if (!res.ok) {
                showToast('error', res.message || '还原失败');
                pushDebugLog('error', `还原变更失败 (${targets[0].tableName})`, res.message || '');
                return;
            }
            const skipNote = res.skipped > 0 ? `（跳过 ${res.skipped} 处已锁定）` : '';
            showToast('success', `已还原「${targets[0].tableName}」${res.reverted} 处变更${skipNote}`);
            pushDebugLog('info', `已还原变更：${targets[0].tableName} (${res.reverted})`);
            state.rawData = null;
            renderInterface(true);
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-action-edit`, function (e) {
            e.stopPropagation();
            const targets = resolveChangeTargets($(this).attr('data-change-ids'));
            if (targets.length === 0) return;
            const table = state.tablesByKey[targets[0].sheetKey] || state.tablesByName[targets[0].tableName] || null;
            showChangeCompareEditModal(targets, {
                table,
                api: getDB(),
                onSaved: () => {
                    state.rawData = null;
                    renderInterface(true);
                },
            });
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-change-item`, function (e) {
            if ($(e.target).closest('button').length) return;
            e.stopPropagation();
            const kind = String($(this).attr('data-change-kind') || '');
            if (kind === 'row_deleted') return;
            const targets = resolveChangeTargets($(this).attr('data-change-ids'));
            if (targets.length === 0) return;
            const table = state.tablesByKey[targets[0].sheetKey] || state.tablesByName[targets[0].tableName] || null;
            showChangeCompareEditModal(targets, {
                table,
                api: getDB(),
                onSaved: () => {
                    state.rawData = null;
                    renderInterface(true);
                },
            });
        });

        // 变量面板交互
        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-var-numeric-only`, function (e) {
            e.stopPropagation();
            state.varNumericOnly = !state.varNumericOnly;
            renderActiveTablePanelOnly();
        });
        $body.on(`input${EVENT_NS}`, `${rootSel} #acu-var-search-input`, function () {
            state.varSearchTerm = String($(this).val() || '');
            debouncedVarSearchUpdate();
        });
        $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-var-refresh`, function (e) {
            e.stopPropagation();
            state.varSnapshot = readLiveVariablesSnapshot();
            renderActiveTablePanelOnly();
            showToast('info', '变量已刷新');
        });
        $body.on(`change${EVENT_NS}`, `${rootSel} .acu-card-checkbox`, function (e) {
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
            const $sub = $(`${rootSel} .acu-title-sub`);
            $sub.find('.acu-panel-pill').remove();
            if (state.isMultiSelectMode && count > 0) {
                $sub.append(`<span class="acu-panel-pill">已选 ${count}</span>`);
            }
        });

        // 横向布局智能滚轮横向滚动（桌面端鼠标滚轮上下滚动直接平滑看右边；高卡片内部可上下滚时优先让卡片内滚完）
        $body.on(`wheel${EVENT_NS}`, `${rootSel} .acu-panel-content, ${rootSel} .acu-changes-horizontal`, function (e) {
            const ev = e.originalEvent || e;
            if (!ev) return;
            const scroller = this;
            const $scroller = $(scroller);
            if ($scroller.hasClass('acu-panel-scroll-y') || $scroller.hasClass('acu-option-table-content')) return;
            if ($scroller.closest('.acu-data-display').hasClass('acu-layout-vertical')) return;

            const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
            if (maxScrollLeft <= 1) return;

            const absX = Math.abs(ev.deltaX || 0);
            const absY = Math.abs(ev.deltaY || 0);
            if (absX === 0 && absY === 0) return;

            const isHorizontalGesture = absX > 0 && absX >= absY;
            if (!isHorizontalGesture && !ev.shiftKey) {
                const win = getHostWindow();
                let node = ev.target;
                while (node && node !== scroller) {
                    if (node.nodeType === 1 && node.scrollHeight > node.clientHeight + 2) {
                        const ovY = win && typeof win.getComputedStyle === 'function' ? win.getComputedStyle(node).overflowY : '';
                        if (ovY === 'auto' || ovY === 'scroll') {
                            const goingDown = ev.deltaY > 0;
                            const canScrollY = goingDown
                                ? (node.scrollTop + node.clientHeight < node.scrollHeight - 1)
                                : (node.scrollTop > 1);
                            if (canScrollY) return;
                        }
                    }
                    node = node.parentElement;
                }
            }

            const rawDelta = isHorizontalGesture ? ev.deltaX : ev.deltaY;
            const multiplier = ev.deltaMode === 1 ? 36 : (ev.deltaMode === 2 ? scroller.clientWidth * 0.85 : 1);
            const step = rawDelta * multiplier;
            if (step === 0) return;

            const prevLeft = scroller.scrollLeft;
            scroller.scrollLeft = Math.max(0, Math.min(maxScrollLeft, prevLeft + step));
            if (scroller.scrollLeft !== prevLeft || ev.shiftKey || isHorizontalGesture) {
                e.preventDefault();
            }
        });

        // 关联角色芯片点击直接弹出对应角色档案卡片预览（需开启「兼容选项 → 关联角色点击预览」）
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-char-ref-link`, function (e) {
            if (state.isMultiSelectMode) return;
            if (!isDiceCharPreviewEnabled(getConfig())) return;
            e.preventDefault();
            e.stopPropagation();
            const refTableName = $(this).attr('data-ref-table');
            const refRowIdx = Number($(this).attr('data-ref-row'));
            const refColAttr = $(this).attr('data-ref-col');
            const refColIdx = refColAttr !== undefined && refColAttr !== '' ? Number(refColAttr) : undefined;
            const table = refTableName && (state.regularTables[refTableName] || state.tablesByName[refTableName]);
            const row = table && (table.rows.find(r => r.dataRowIdx === refRowIdx) || table.rows[refRowIdx]);
            if (table && row) {
                showQuickViewModal(row, table, refColIdx, state.regularTables, {
                    onJumpTable: targetName => {
                        if (targetName && state.regularTables[targetName]) switchTab(targetName);
                    },
                    onFavoriteChanged: () => renderActiveTablePanelOnly(),
                });
            }
        });

        // 单元格点击上下文菜单
        $body.on(`click${EVENT_NS}`, `${rootSel} .acu-cell`, function (e) {
            if (state.isMultiSelectMode) return;
            if ($(e.target).closest('.acu-char-ref-link').length) return;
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

        // 高度拖拽与双击/双点重置（兼容 jQuery originalEvent + 文档级指针追踪 + rAF 平滑缩放 + 移动端双点重置）
        let lastHeightControlTapTs = 0;
        const resetActivePanelHeight = explicitTableName => {
            const targetTab = explicitTableName || getActiveTabState();
            if (!targetTab) return;
            const heights = getTableHeights();
            delete heights[targetTab];
            saveTableHeights(heights);
            $('#acu-data-area')
                .removeClass('acu-manual-mode')
                .removeAttr('data-acu-requested-height')
                .css({ height: 'auto' });
            schedulePanelBoundsSync();
            showToast('info', '已重置面板为自适应高度');
        };

        $body.on(`pointerdown${EVENT_NS}`, `${rootSel} .acu-height-control`, function (e) {
            const pe = e.originalEvent || e;
            if (!pe || typeof pe.clientY !== 'number') return;
            if (pe.pointerType === 'mouse' && pe.button !== 0) return;

            e.preventDefault();
            e.stopPropagation();

            const controlEl = this;
            const $control = $(controlEl);
            const tName = $control.find('.acu-height-drag-handle').attr('data-table')
                || $control.attr('data-table')
                || getActiveTabState()
                || '';
            const pointerId = pe.pointerId;
            if (typeof pointerId === 'number' && typeof controlEl.setPointerCapture === 'function') {
                try { controlEl.setPointerCapture(pointerId); } catch { /* ignore */ }
            }
            $control.addClass('active');

            const $panel = $('#acu-data-area');
            const panelEl = $panel[0];
            const offsetH = panelEl && typeof panelEl.offsetHeight === 'number' && panelEl.offsetHeight > 0
                ? Math.round(panelEl.offsetHeight)
                : 0;
            const rectH = panelEl && typeof panelEl.getBoundingClientRect === 'function'
                ? Math.round(panelEl.getBoundingClientRect().height)
                : 0;
            const reqH = parseInt($panel.attr('data-acu-requested-height'), 10);
            const startHeight = offsetH > 0
                ? offsetH
                : (rectH > 0 ? rectH : (Number.isFinite(reqH) && reqH > 0 ? reqH : Math.round($panel.outerHeight() || $panel.height() || 360)));
            const startY = pe.clientY;
            const isOpenDown = $panel.hasClass('acu-open-down');
            // 立即按当前滚动位置刷新真实可用上限，彻底消除页面滚动后遗留的旧 max-height 隐形卡墙
            const liveBounds = computePanelAvailableBounds();
            const directionalMax = Math.max(180, isOpenDown ? liveBounds.availBelow : liveBounds.availAbove);
            const dragMax = Math.max(directionalMax, startHeight);
            if (panelEl && panelEl.style && typeof panelEl.style.setProperty === 'function') {
                panelEl.style.setProperty('max-height', `${dragMax}px`, 'important');
                panelEl.style.setProperty('--acu-panel-avail-h', `${dragMax}px`);
            }

            const win = getHostWindow();
            state.isResizingPanel = true;
            state.pendingRenderAfterResize = false;
            const docRootStyle = doc && doc.documentElement && doc.documentElement.style ? doc.documentElement.style : null;
            const docBodyStyle = doc && doc.body && doc.body.style ? doc.body.style : null;
            const prevOverscrollY = docRootStyle ? docRootStyle.overscrollBehaviorY : '';
            const prevBodyUserSelect = docBodyStyle ? docBodyStyle.userSelect : '';
            const prevBodyCursor = docBodyStyle ? docBodyStyle.cursor : '';
            if (docRootStyle) docRootStyle.overscrollBehaviorY = 'none';
            if (docBodyStyle) {
                docBodyStyle.userSelect = 'none';
                docBodyStyle.cursor = 'ns-resize';
            }

            let currentH = startHeight;
            let pendingH = null;
            let moved = false;
            let dragRaf = 0;
            let ended = false;
            const useNativeDocEvents = Boolean(doc && typeof doc.addEventListener === 'function' && typeof doc.removeEventListener === 'function');
            const dragNs = `${EVENT_NS}_hdrag_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;

            // 拖拽帧内仅执行单行原生 DOM 写高度，避免每帧触发 jQuery 包装与多余属性写入
            const applyHeightFast = nextH => {
                if (nextH === currentH) return;
                currentH = nextH;
                if (panelEl && panelEl.style) {
                    panelEl.style.height = `${nextH}px`;
                } else {
                    $panel.css('height', `${nextH}px`);
                }
            };

            const engageDrag = () => {
                moved = true;
                $panel.addClass('acu-manual-mode acu-resizing');
                if (panelEl && panelEl.style) {
                    panelEl.style.height = `${startHeight}px`;
                } else {
                    $panel.css('height', `${startHeight}px`);
                }
            };

            const onTouchMoveGuard = touchEv => {
                if (touchEv && touchEv.cancelable !== false && typeof touchEv.preventDefault === 'function') {
                    touchEv.preventDefault();
                }
            };

            const onMove = moveEv => {
                if (ended) return;
                const me = moveEv && (moveEv.originalEvent || moveEv);
                if (!me || typeof me.clientY !== 'number') return;
                if (typeof pointerId === 'number' && typeof me.pointerId === 'number' && me.pointerId !== pointerId) return;
                if (moveEv && typeof moveEv.preventDefault === 'function') moveEv.preventDefault();

                const delta = me.clientY - startY;
                if (!moved) {
                    if (Math.abs(delta) < 3) return;
                    engageDrag();
                }
                const targetH = Math.round(Math.min(dragMax, Math.max(160, isOpenDown ? startHeight + delta : startHeight - delta)));
                if (win && typeof win.requestAnimationFrame === 'function') {
                    // 单次 rAF 合帧锁：高频 120Hz/240Hz 触控采样只更新目标值，绝不 cancel 重排导致掉帧卡顿
                    pendingH = targetH;
                    if (!dragRaf) {
                        dragRaf = win.requestAnimationFrame(() => {
                            dragRaf = 0;
                            if (!ended && pendingH !== null) {
                                const h = pendingH;
                                pendingH = null;
                                applyHeightFast(h);
                            }
                        });
                    }
                } else {
                    applyHeightFast(targetH);
                }
            };

            const onEnd = upEv => {
                if (ended) return;
                const ue = upEv && (upEv.originalEvent || upEv);
                if (upEv && upEv.type !== 'blur' && typeof pointerId === 'number' && ue && typeof ue.pointerId === 'number' && ue.pointerId !== pointerId) return;
                ended = true;

                if (useNativeDocEvents) {
                    doc.removeEventListener('pointermove', onMove, true);
                    doc.removeEventListener('touchmove', onTouchMoveGuard, true);
                    doc.removeEventListener('pointerup', onEnd, true);
                    doc.removeEventListener('pointercancel', onEnd, true);
                } else {
                    $(doc).off(`pointermove${dragNs} pointerup${dragNs} pointercancel${dragNs}`);
                }
                if (win && typeof win.removeEventListener === 'function') {
                    win.removeEventListener('blur', onEnd);
                }
                if (docRootStyle) docRootStyle.overscrollBehaviorY = prevOverscrollY;
                if (docBodyStyle) {
                    docBodyStyle.userSelect = prevBodyUserSelect;
                    docBodyStyle.cursor = prevBodyCursor;
                }
                if (dragRaf && win && typeof win.cancelAnimationFrame === 'function') {
                    win.cancelAnimationFrame(dragRaf);
                    dragRaf = 0;
                }
                if (moved && pendingH !== null) {
                    const finalH = pendingH;
                    pendingH = null;
                    applyHeightFast(finalH);
                }
                $panel.removeClass('acu-resizing');
                $control.removeClass('active');
                if (typeof pointerId === 'number' && typeof controlEl.releasePointerCapture === 'function') {
                    try { controlEl.releasePointerCapture(pointerId); } catch { /* ignore */ }
                }

                if (moved) {
                    lastHeightControlTapTs = 0;
                    suppressOutsideClickUntil = Date.now() + 260;
                    const committedH = Math.round(currentH || startHeight);
                    $panel.attr('data-acu-requested-height', String(committedH));
                    if (tName) {
                        const heights = getTableHeights();
                        heights[tName] = committedH;
                        saveTableHeights(heights);
                    }
                } else if (!upEv || (upEv.type !== 'pointercancel' && upEv.type !== 'blur')) {
                    // 触屏双点 ↕ 图标快速重置高度（移动端浏览器在 touch-action:none 下不派发 dblclick）
                    const now = Date.now();
                    if (lastHeightControlTapTs > 0 && (now - lastHeightControlTapTs) <= 340) {
                        lastHeightControlTapTs = 0;
                        resetActivePanelHeight(tName);
                    } else {
                        lastHeightControlTapTs = now;
                    }
                }

                state.isResizingPanel = false;
                if (state.pendingRenderAfterResize && !state.disposed) {
                    state.pendingRenderAfterResize = false;
                    renderInterface(false);
                }
            };

            if (useNativeDocEvents) {
                doc.addEventListener('pointermove', onMove, { capture: true, passive: false });
                doc.addEventListener('touchmove', onTouchMoveGuard, { capture: true, passive: false });
                doc.addEventListener('pointerup', onEnd, { capture: true, passive: true });
                doc.addEventListener('pointercancel', onEnd, { capture: true, passive: true });
            } else {
                $(doc)
                    .on(`pointermove${dragNs}`, onMove)
                    .on(`pointerup${dragNs} pointercancel${dragNs}`, onEnd);
            }
            if (win && typeof win.addEventListener === 'function') {
                win.addEventListener('blur', onEnd);
            }
        });

        $body.on(`dblclick${EVENT_NS}`, `${rootSel} .acu-height-control`, function (e) {
            e.preventDefault();
            e.stopPropagation();
            const tName = $(this).find('.acu-height-drag-handle').attr('data-table') || $(this).attr('data-table');
            resetActivePanelHeight(tName);
        });

        $body.on(`dblclick${EVENT_NS}`, `${rootSel} .acu-panel-header`, function (e) {
            if ($(e.target).closest('button, input, .acu-height-control').length) return;
            e.preventDefault();
            e.stopPropagation();
            resetActivePanelHeight(null);
        });

        // 仪表盘实时筛选（IME 安全）
        $body.on(`compositionstart${EVENT_NS}`, `${rootSel} #acu-dash-search-input`, () => {
            state.isComposingDashSearch = true;
        });
        $body.on(`compositionend${EVENT_NS}`, `${rootSel} #acu-dash-search-input`, function () {
            state.isComposingDashSearch = false;
            state.dashSearchTerm = String($(this).val() || '');
            debouncedDashSearchUpdate();
        });
        $body.on(`input${EVENT_NS}`, `${rootSel} #acu-dash-search-input`, function () {
            if (state.isComposingDashSearch) return;
            state.dashSearchTerm = String($(this).val() || '');
            debouncedDashSearchUpdate();
        });

        // 仪表盘交互：编辑卡槽、重置布局、卡槽标签页切换、跳转表格、条目预览、内嵌模式折叠
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} #acu-btn-dash-edit`, function (e) {
            e.stopPropagation();
            state.isDashEditing = !state.isDashEditing;
            if (state.isDashEditing) state.dashSearchTerm = '';
            const cfg = getConfig();
            if (cfg.dashboardPosition === 'embedded') {
                renderInterface(false);
            } else {
                renderActiveTablePanelOnly();
            }
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} #acu-btn-dash-reset`, function (e) {
            e.stopPropagation();
            saveDashConfig({});
            state.isDashEditing = false;
            state.dashActiveTabs = {};
            state.dashSearchTerm = '';
            showToast('info', '已恢复仪表盘自动布局');
            renderInterface(false);
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} #acu-btn-dash-clear-all`, function (e) {
            e.stopPropagation();
            clearAllDashboardSlots();
            state.dashActiveTabs = {};
            showToast('info', '已清空全部仪表盘槽位');
            renderInterface(false);
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-col-btn[data-dash-cols]`, function (e) {
            e.stopPropagation();
            const cols = Number($(this).attr('data-dash-cols')) || 0;
            setDashboardColumnMode(cols);
            renderInterface(false);
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-slot-delete-mini`, function (e) {
            e.stopPropagation();
            const slotId = String($(this).attr('data-slot') || '');
            if (!slotId) return;
            deleteDashboardSlot(slotId, state.regularTables, state.regularOrderedNames, getConfig());
            showToast('info', '已移除该槽位');
            renderInterface(false);
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-index-chip[data-dash-jump]`, function (e) {
            e.stopPropagation();
            const cardId = String($(this).attr('data-dash-jump') || '');
            if (!cardId) return;
            const doc = getHostDocument();
            const targetEl = doc && doc.getElementById(cardId);
            if (!targetEl) return;
            const $scroller = $(this).closest('.acu-dashboard-content');
            const scrollerEl = $scroller[0];
            if (scrollerEl && typeof scrollerEl.getBoundingClientRect === 'function' && typeof targetEl.getBoundingClientRect === 'function') {
                const sRect = scrollerEl.getBoundingClientRect();
                const tRect = targetEl.getBoundingClientRect();
                const nextTop = Math.max(0, scrollerEl.scrollTop + (tRect.top - sRect.top) - 8);
                if (typeof scrollerEl.scrollTo === 'function') {
                    scrollerEl.scrollTo({ top: nextTop, behavior: 'smooth' });
                } else {
                    scrollerEl.scrollTop = nextTop;
                }
            } else if (typeof targetEl.scrollIntoView === 'function') {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-slot-move-btn`, function (e) {
            e.stopPropagation();
            const fromSlot = String($(this).attr('data-move-from') || '');
            const toSlot = String($(this).attr('data-move-to') || '');
            if (fromSlot && toSlot && fromSlot !== toSlot) {
                swapDashboardSlots(fromSlot, toSlot, state.regularTables, state.regularOrderedNames, getConfig());
                renderInterface(false);
            }
        });
        let dashDragFromSlot = '';
        const dashDragSel = `.${ROOT_CLASS} .acu-dash-bento-card[data-dash-slot], .${ROOT_CLASS} .acu-dash-tab-item[data-dash-slot]`;
        $body.on(`dragstart${EVENT_NS}`, dashDragSel, function (e) {
            if (!state.isDashEditing) return;
            dashDragFromSlot = String($(this).attr('data-dash-slot') || '');
            try {
                e.originalEvent?.dataTransfer?.setData('text/plain', dashDragFromSlot);
            } catch { /* ignore */ }
        });
        $body.on(`dragover${EVENT_NS}`, dashDragSel, function (e) {
            if (!state.isDashEditing || !dashDragFromSlot) return;
            e.preventDefault();
            $(this).addClass('is-drop-target');
        });
        $body.on(`dragleave${EVENT_NS}`, dashDragSel, function () {
            $(this).removeClass('is-drop-target');
        });
        $body.on(`drop${EVENT_NS}`, dashDragSel, function (e) {
            if (!state.isDashEditing || !dashDragFromSlot) return;
            e.preventDefault();
            $(this).removeClass('is-drop-target');
            const toSlot = String($(this).attr('data-dash-slot') || '');
            const fromSlot = dashDragFromSlot;
            dashDragFromSlot = '';
            if (toSlot && fromSlot && toSlot !== fromSlot) {
                swapDashboardSlots(fromSlot, toSlot, state.regularTables, state.regularOrderedNames, getConfig());
                showToast('success', '已调整卡片顺序');
                renderInterface(false);
            }
        });
        $body.on(`dragend${EVENT_NS}`, dashDragSel, function () {
            dashDragFromSlot = '';
            $(`.${ROOT_CLASS} .is-drop-target`).removeClass('is-drop-target');
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-slot-setting-btn`, function (e) {
            e.stopPropagation();
            const slotId = $(this).attr('data-slot');
            if (!slotId) return;
            showDashSlotModal(slotId, state.tablesByName, state.allOrderedNames, {
                onSaved: () => renderInterface(false),
            });
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-tab-btn`, function (e) {
            e.stopPropagation();
            const targetId = $(this).attr('data-target');
            const groupId = $(this).attr('data-group');
            const slotId = $(this).attr('data-slot');
            if (!targetId) return;
            if (groupId && slotId) {
                state.dashActiveTabs[groupId] = slotId;
            }
            const $card = $(this).closest('.acu-dash-slot-card');
            $card.find('.acu-dash-tab-item, .acu-dash-tab-btn').removeClass('active');
            $(this).addClass('active').closest('.acu-dash-tab-item').addClass('active');
            $card.find('.acu-dash-tab-pane').removeClass('active');
            $card.find(`.acu-dash-tab-pane`).filter((_, el) => el.id === targetId).addClass('active');
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-ctrl-bar`, function (e) {
            if ($(e.target).closest('button').length) return;
            e.stopPropagation();
            toggleEmbeddedDashboardCollapse($(this).closest('.acu-embedded-dashboard-container'));
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-table-link`, function (e) {
            e.stopPropagation();
            const targetTable = $(this).attr('data-table');
            if (targetTable && state.regularTables[targetTable]) {
                switchTab(targetTable);
            }
        });
        $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-preview-trigger`, function (e) {
            if ($(e.target).closest('.acu-char-ref-link').length) return;
            e.stopPropagation();
            const tName = $(this).attr('data-tname');
            const rowIdx = Number($(this).attr('data-row'));
            const colAttr = $(this).attr('data-col');
            const colIdx = colAttr !== undefined && colAttr !== '' ? Number(colAttr) : undefined;
            const table = tName && state.regularTables[tName];
            const row = table && table.rows[rowIdx];
            if (table && row) {
                showQuickViewModal(row, table, colIdx, state.regularTables, {
                    onJumpTable: targetName => {
                        if (targetName && state.regularTables[targetName]) switchTab(targetName);
                    },
                    onFavoriteChanged: () => renderActiveTablePanelOnly(),
                });
            }
        });

        // 行动选项面板交互（骰子风 .acu-opt-header + .acu-opt-btn）
        $body.on(`click${EVENT_NS}`, `.acu-embedded-options-container.${ROOT_CLASS} .acu-opt-header`, function (e) {
            e.stopPropagation();
            toggleEmbeddedOptionsCollapse($(this).closest('.acu-embedded-options-container'));
        });
        $body.on(`click${EVENT_NS}`, `.acu-embedded-options-container.${ROOT_CLASS} .acu-opt-btn`, function (e) {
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
                orderedNames: state.regularOrderedNames,
                config,
                isEditing: state.isDashEditing,
                diffMap: state.diffMap,
                activeTabs: state.dashActiveTabs,
            });
            mountEmbeddedDashboard(dashContent, themeClass, cssVarsInline, { isEditing: state.isDashEditing });
        }
        if (config.showOptionPanel && optionItems.length > 0 && !state.hideOptionsUntilUpdate) {
            mountEmbeddedOptions(optionItems, themeClass, cssVarsInline, {
                hidden: false,
                position: config.optionPanelPosition || 'message',
                isNavViewport: isViewportOverlayActive(config),
            });
        }
    });

    const startChatObserver = () => {
        const $ = getJQ();
        if (!$ || typeof MutationObserver === 'undefined') return;
        const $chat = $('#chat');
        if (!$chat.length) return;
        if (chatObserver) chatObserver.disconnect();
        chatObserver = new MutationObserver(() => {
            onChatChildrenChanged();
        });
        chatObserver.observe($chat[0], { childList: true, subtree: false });
    };

    const applyTableUpdatePayload = (incoming, meta) => {
        if (state.disposed || state.isEditingOrder || state.inFlightWrites > 0) return;
        refreshDataState(true, { incomingData: incoming });
        renderInterface(false);
        const metaNote = meta && typeof meta === 'object' && typeof meta.persisted === 'boolean'
            ? (meta.persisted ? '已持久化' : '内存预览')
            : '';
        pushDebugLog('info', `收到数据库更新通知（当前待审核 ${state.changesList.length} 处）`, metaNote);
        if (isRegexAutoApplyEnabled()) {
            const api = getDB();
            if (api && Object.keys(state.tablesByName).length > 0) {
                runWithWriteGuard(() => applyActiveRegexPresetToDatabase(api, state.tablesByName))
                    .then(res => {
                        if (res && res.updated > 0 && !state.disposed) {
                            pushDebugLog('info', `自动应用表格正则完成：修改 ${res.updated} 处`);
                            state.rawData = null;
                            renderInterface(true);
                        }
                    })
                    .catch(err => {
                        console.warn('[ACU-FE] 自动应用表格正则异常:', err);
                        pushDebugLog('error', '自动应用表格正则异常', err?.message || String(err));
                    });
            }
        }
    };

    const handleTableUpdateCallback = (updatedData, meta) => {
        if (state.disposed) return;
        injectDatabaseStyles(getConfig(), { forceBubbleSync: false });
        state.isFillBusy = state.manualCallPending || isFillInProgress();
        updateManualBusyVisual();
        if (!state.isFillBusy) {
            stopFillWatcher();
            scheduleFillCycleSettle();
        }
        if (state.inFlightWrites > 0) {
            state.pendingPostWriteRefresh = true;
            return;
        }
        if (state.isEditingOrder) return;
        const validPayload = updatedData && typeof updatedData === 'object' && Object.keys(updatedData).some(k => k.startsWith('sheet_'))
            ? updatedData
            : null;
        if (!updateCoalesceTimer) {
            // 首帧 0ms 即时响应，45ms 窗口内的连续多组更新自动合并为单次尾帧渲染，兼顾实时性与低开销
            applyTableUpdatePayload(validPayload, meta || null);
            updateCoalesceTimer = setTimeout(() => {
                updateCoalesceTimer = null;
                if (!hasQueuedCallback || state.disposed) return;
                const queuedData = pendingCallbackData;
                const queuedMeta = pendingCallbackMeta;
                hasQueuedCallback = false;
                pendingCallbackData = null;
                pendingCallbackMeta = null;
                applyTableUpdatePayload(queuedData, queuedMeta);
            }, 45);
        } else {
            hasQueuedCallback = true;
            pendingCallbackData = validPayload;
            pendingCallbackMeta = meta || null;
        }
    };

    const handleTableFillStartCallback = () => {
        if (state.disposed) return;
        injectDatabaseStyles(getConfig(), { forceBubbleSync: false });
        // 多分组连续填表时仅在首轮开始时记录基线，绝不在中途覆盖已积累的审核差异
        captureReviewBaseline('table_fill_start');
        state.fillCycleActive = true;
        if (fillSettleTimer) {
            clearTimeout(fillSettleTimer);
            fillSettleTimer = null;
        }
        state.isFillBusy = true;
        updateManualBusyVisual();
        ensureFillWatcher();
    };

    const debouncedLifecycleRefresh = debounce(() => {
        if (state.disposed || state.isEditingOrder || state.inFlightWrites > 0) return;
        state.rawData = null;
        renderInterface(true);
    }, 320);

    const startHeadStyleObserver = () => {
        const doc = getHostDocument();
        if (!doc || !doc.head || typeof MutationObserver === 'undefined') return;
        if (headObserver) headObserver.disconnect();
        const ownStyleIdSet = new Set(Object.values(STYLE_IDS));
        const resyncDbTheme = rafThrottle(() => {
            if (state.disposed) return;
            injectDatabaseStyles(getConfig(), { forceBubbleSync: false });
        });
        headObserver = new MutationObserver(mutations => {
            let sawForeignStyle = false;
            for (const m of mutations) {
                for (const node of m.addedNodes || []) {
                    if (node && node.nodeType === 1 && (node.tagName === 'STYLE' || node.tagName === 'LINK')) {
                        if (!node.id || !ownStyleIdSet.has(node.id)) {
                            sawForeignStyle = true;
                            break;
                        }
                    }
                }
                if (sawForeignStyle) break;
            }
            if (sawForeignStyle) resyncDbTheme();
        });
        headObserver.observe(doc.head, { childList: true, subtree: false });

        // 同步轻量监测 body 直接子节点（非 subtree）：捕获数据库在 body 懒挂载的通知气泡节点、Shadow DOM 宿主或独立 <style> 标签并即时压覆白边上描边
        if (doc.body) {
            if (bodyStyleObserver) bodyStyleObserver.disconnect();
            bodyStyleObserver = new MutationObserver(mutations => {
                let shouldResync = false;
                for (const m of mutations) {
                    for (const node of m.addedNodes || []) {
                        if (!node || node.nodeType !== 1) continue;
                        const tag = String(node.tagName || '').toUpperCase();
                        const id = String(node.id || '');
                        const cls = typeof node.className === 'string' ? node.className : '';
                        if ((tag === 'STYLE' && (!id || !ownStyleIdSet.has(id))) ||
                            id === 'acu-app-v2' ||
                            Boolean(node.shadowRoot) ||
                            /\bacu\b|acu-|auto-card-updater|bubble|notice|notify|toast|desk-?pet/i.test(`${id} ${cls}`)) {
                            shouldResync = true;
                            break;
                        }
                    }
                    if (shouldResync) break;
                }
                if (shouldResync) resyncDbTheme();
            });
            bodyStyleObserver.observe(doc.body, { childList: true, subtree: false });
        }
    };

    const dispose = () => {
        if (state.disposed) return;
        state.disposed = true;
        state.initialized = false;

        if (initPollTimer) {
            clearTimeout(initPollTimer);
            initPollTimer = null;
        }
        for (const tid of bootSyncTimers) clearTimeout(tid);
        bootSyncTimers = [];
        if (fillSettleTimer) {
            clearTimeout(fillSettleTimer);
            fillSettleTimer = null;
        }
        if (updateCoalesceTimer) {
            clearTimeout(updateCoalesceTimer);
            updateCoalesceTimer = null;
        }
        hasQueuedCallback = false;
        pendingCallbackData = null;
        pendingCallbackMeta = null;
        if (floatingRevealTimer) {
            clearTimeout(floatingRevealTimer);
            floatingRevealTimer = null;
        }
        if (panelBoundsRafId) {
            const hw = getHostWindow();
            if (hw && typeof hw.cancelAnimationFrame === 'function') hw.cancelAnimationFrame(panelBoundsRafId);
            panelBoundsRafId = 0;
        }
        stopFillWatcher();
        debouncedSearchUpdate.cancel();
        debouncedDashSearchUpdate.cancel();
        debouncedChangesSearchUpdate.cancel();
        debouncedVarSearchUpdate.cancel();
        debouncedFavSearchUpdate.cancel();
        debouncedLifecycleRefresh.cancel();
        onChatChildrenChanged.cancel();
        onViewportResize.cancel();

        if (resizeBoundWin && typeof resizeBoundWin.removeEventListener === 'function') {
            resizeBoundWin.removeEventListener('resize', onViewportResize);
            resizeBoundWin = null;
        }
        if (resizeBoundViewport && typeof resizeBoundViewport.removeEventListener === 'function') {
            resizeBoundViewport.removeEventListener('resize', onViewportResize);
            resizeBoundViewport.removeEventListener('scroll', onViewportResize);
            resizeBoundViewport = null;
        }

        if (chatObserver) {
            chatObserver.disconnect();
            chatObserver = null;
        }
        if (headObserver) {
            headObserver.disconnect();
            headObserver = null;
        }
        if (bodyStyleObserver) {
            bodyStyleObserver.disconnect();
            bodyStyleObserver = null;
        }

        if (boundStEvents && boundStEvents.eventSource && typeof boundStEvents.eventSource.removeListener === 'function') {
            try {
                for (const { eventName, handler } of boundStEvents.bindings || []) {
                    boundStEvents.eventSource.removeListener(eventName, handler);
                }
            } catch {
                // ignore
            }
            boundStEvents = null;
        }
        if (unbindKeyWriteSigListener) {
            unbindKeyWriteSigListener();
            unbindKeyWriteSigListener = null;
        }
        if (boundChatEvents && boundChatEvents.eventSource && typeof boundChatEvents.eventSource.removeListener === 'function') {
            try {
                for (const { eventName, handler } of boundChatEvents.bindings) {
                    boundChatEvents.eventSource.removeListener(eventName, handler);
                }
            } catch {
                // ignore
            }
            boundChatEvents = null;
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

        closeActiveCellContextMenu();
        const $ = getJQ();
        const doc = getHostDocument();
        if ($) {
            $('body').off(EVENT_NS);
            if (doc) $(doc).off(EVENT_NS);
            $(`.${ROOT_CLASS}, .acu-menu-backdrop`).remove();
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

        syncLegacyLocalStorageToServer();
        lastSyncedNamespaceSig = getSyncedNamespaceSignature();
        if (unbindKeyWriteSigListener) unbindKeyWriteSigListener();
        unbindKeyWriteSigListener = registerKeyWriteListener(() => {
            lastSyncedNamespaceSig = getSyncedNamespaceSignature();
        });
        installMainStyles();
        applyConfigStyles(getConfig());
        startHeadStyleObserver();

        // 监听酒馆服务端设置就绪/同步事件与聊天生命周期事件，确保跨端同步 + 审核基线零漏捕
        const stHandle = getSillyTavernSettingsHandle();
        if (stHandle && stHandle.eventSource && typeof stHandle.eventSource.on === 'function') {
            const evTypes = stHandle.eventTypes || {};
            const targetEvents = [evTypes.APP_READY, evTypes.SETTINGS_UPDATED].filter(Boolean);
            if (targetEvents.length > 0) {
                const onStSettingsSynced = () => {
                    if (state.disposed) return;
                    const nextSig = getSyncedNamespaceSignature();
                    // 严格比对本插件命名空间指纹：过滤本机保存回声与酒馆无关设置变更，绝不在拖拽中途误触发整页重建弹回
                    if (nextSig === lastSyncedNamespaceSig) return;
                    lastSyncedNamespaceSig = nextSig;
                    invalidateAllCaches({ keepSnapshots: true });
                    syncLegacyLocalStorageToServer();
                    const syncedCfg = getConfig();
                    applyConfigStyles(syncedCfg);
                    injectDatabaseStyles(syncedCfg);
                    if (state.initialized) {
                        if (state.isResizingPanel) {
                            state.pendingRenderAfterResize = true;
                        } else {
                            renderInterface(false);
                        }
                    }
                };
                const onStAppReady = () => {
                    if (state.disposed) return;
                    // APP_READY 时全部酒馆扩展（含数据库 V2 气泡样式）均已就绪，先确保压覆气泡上描边，再按需同步配置
                    injectDatabaseStyles(getConfig(), { forceBubbleSync: false });
                    onStSettingsSynced();
                };
                try {
                    const stBindings = [];
                    if (evTypes.APP_READY) {
                        stHandle.eventSource.on(evTypes.APP_READY, onStAppReady);
                        stBindings.push({ eventName: evTypes.APP_READY, handler: onStAppReady });
                    }
                    if (evTypes.SETTINGS_UPDATED && evTypes.SETTINGS_UPDATED !== evTypes.APP_READY) {
                        stHandle.eventSource.on(evTypes.SETTINGS_UPDATED, onStSettingsSynced);
                        stBindings.push({ eventName: evTypes.SETTINGS_UPDATED, handler: onStSettingsSynced });
                    }
                    if (stBindings.length > 0) {
                        boundStEvents = { eventSource: stHandle.eventSource, bindings: stBindings };
                    }
                } catch {
                    // ignore
                }
            }

            const onMessageSent = () => {
                if (state.disposed) return;
                if (!state.isFillBusy && !isFillInProgress()) {
                    state.fillCycleActive = false;
                    captureReviewBaseline('message_sent', { force: true });
                }
            };
            const onChatChanged = () => {
                if (state.disposed) return;
                state.fillCycleActive = false;
                syncContextIfChanged();
                debouncedLifecycleRefresh();
            };
            const onMessageLifecycle = () => {
                if (state.disposed) return;
                debouncedLifecycleRefresh();
            };
            const chatBindings = [];
            const bindChatEvent = (evName, handler) => {
                if (!evName) return;
                try {
                    stHandle.eventSource.on(evName, handler);
                    chatBindings.push({ eventName: evName, handler });
                } catch {
                    // ignore
                }
            };
            bindChatEvent(evTypes.MESSAGE_SENT, onMessageSent);
            bindChatEvent(evTypes.CHAT_CHANGED, onChatChanged);
            bindChatEvent(evTypes.MESSAGE_RECEIVED, onMessageLifecycle);
            bindChatEvent(evTypes.GENERATION_ENDED, onMessageLifecycle);
            bindChatEvent(evTypes.MESSAGE_SWIPED, onMessageLifecycle);
            bindChatEvent(evTypes.MESSAGE_DELETED, onMessageLifecycle);
            bindChatEvent(evTypes.MESSAGE_UPDATED, onMessageLifecycle);
            if (chatBindings.length > 0) {
                boundChatEvents = { eventSource: stHandle.eventSource, bindings: chatBindings };
            }
        }

        let bootBubbleSynced = false;
        const waitForReady = () => {
            if (state.disposed) return;
            initPollTicks++;
            const api = getDB();
            if (!bootBubbleSynced && api && api.noticeBubble && typeof api.noticeBubble.updateAppearance === 'function') {
                bootBubbleSynced = syncDatabaseNoticeBubble(getConfig());
                injectDatabaseStyles(getConfig());
            }
            const $ = getJQ();
            if (api && typeof api.exportTableAsJson === 'function' && $) {
                injectDatabaseStyles(getConfig());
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
                pushDebugLog('info', '可视化前端已挂载并连接数据库 API');
                // 兜底补同步：覆盖数据库 V2 气泡与样式表在刷新后 0.25s~4s 懒挂载窗口，彻底消除刷新后上描边残留
                for (const delay of [250, 900, 2000, 4000]) {
                    bootSyncTimers.push(setTimeout(() => {
                        if (!state.disposed) injectDatabaseStyles(getConfig(), { forceBubbleSync: false });
                    }, delay));
                }
            } else {
                const nextDelay = initPollTicks <= 50 ? 80 : 400;
                initPollTimer = setTimeout(waitForReady, nextDelay);
            }
        };
        waitForReady();
    };

    return { mount, dispose, renderInterface, state };
}

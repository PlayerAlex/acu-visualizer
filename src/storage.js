/**
 * 轻量缓存的本地存储层 + 上下文隔离的内存 Diff 快照仓库
 * - 一次性版本迁移：从 V13.50/V14.00 升级时自动将仪表盘迁移至表格导航栏（dashboardPosition: 'panel'）
 * - 规范化主题 ID，防止未知旧主题导致样式变量缺失
 */

import { CONFIG_VERSION, DEFAULT_CONFIG, STORAGE_KEYS } from './constants.js';
import { isValidThemeId } from './customThemes.js';
import { getHostWindow } from './host.js';
import { deepClone } from './utils.js';

const memCache = new Map();
const snapshotByContext = new Map();
const MAX_SNAPSHOT_CONTEXTS = 8;

function getStorageBackend() {
    try {
        const hostWin = getHostWindow();
        if (hostWin && hostWin.localStorage) return hostWin.localStorage;
    } catch {
        // ignore
    }
    try {
        if (typeof localStorage !== 'undefined') return localStorage;
    } catch {
        // ignore
    }
    return null;
}

function readRaw(key) {
    if (memCache.has(key)) return memCache.get(key);
    const store = getStorageBackend();
    if (!store) return undefined;
    try {
        const raw = store.getItem(key);
        memCache.set(key, raw);
        return raw;
    } catch {
        return undefined;
    }
}

function writeRaw(key, rawValue) {
    memCache.set(key, rawValue);
    const store = getStorageBackend();
    if (!store) return;
    try {
        if (rawValue === null || rawValue === undefined) {
            store.removeItem(key);
        } else {
            store.setItem(key, String(rawValue));
        }
    } catch (err) {
        console.warn(`[ACU-FE] localStorage 写入失败 (${key}):`, err);
    }
}

function readJson(key, fallback) {
    const raw = readRaw(key);
    if (raw === null || raw === undefined || raw === '') return deepClone(fallback);
    try {
        const parsed = JSON.parse(raw);
        return parsed === null || parsed === undefined ? deepClone(fallback) : parsed;
    } catch {
        return deepClone(fallback);
    }
}

function writeJson(key, value) {
    try {
        writeRaw(key, JSON.stringify(value));
    } catch (err) {
        console.warn(`[ACU-FE] JSON 序列化失败 (${key}):`, err);
    }
}

export function clearStorageCacheForTests() {
    memCache.clear();
    snapshotByContext.clear();
}

export function getConfig() {
    const hostWin = getHostWindow();
    const isNarrow = hostWin && typeof hostWin.innerWidth === 'number' && hostWin.innerWidth <= 768;
    const saved = readJson(STORAGE_KEYS.UI_CONFIG, null);
    const base = {
        ...DEFAULT_CONFIG,
        gridColumns: isNarrow ? 4 : DEFAULT_CONFIG.gridColumns,
    };
    if (!saved || typeof saved !== 'object') return base;

    const merged = { ...base, ...saved };

    // 一次性升级迁移：
    // - v2: 将旧版默认嵌入消息的仪表盘迁至表格导航栏
    // - v3/v5: 将更新高亮色默认对齐骰子前端极夜青 (#00d2d3) 且默认开启
    // - v5: 清理旧版模板特化映射，仅保留通用选项表绑定 optionTable
    const savedVer = Number(saved.configVersion) || 0;
    if (savedVer < CONFIG_VERSION) {
        merged.configVersion = CONFIG_VERSION;
        if (savedVer < 2 && merged.dashboardPosition === 'embedded') {
            merged.dashboardPosition = 'panel';
        }
        if (savedVer < 5) {
            if (!saved.highlightColor || saved.highlightColor === 'orange' || saved.highlightColor === 'theme') {
                merged.highlightColor = 'cyan';
            }
            if (savedVer < 3 && (saved.highlightNew === false || saved.highlightNew === undefined)) {
                merged.highlightNew = true;
            }
            if (!saved.optionTable && saved.specialTables && typeof saved.specialTables.option === 'string') {
                merged.optionTable = saved.specialTables.option;
            }
            delete merged.specialTables;
        }
        if (savedVer < 6) {
            if (!saved.dbTheme || saved.dbTheme === 'default') {
                merged.dbTheme = 'sync';
            }
            if (typeof saved.syncDbPopup !== 'boolean') {
                merged.syncDbPopup = true;
            }
        }
        writeJson(STORAGE_KEYS.UI_CONFIG, merged);
    }

    if (merged.highlightColor === 'theme') {
        merged.highlightColor = 'cyan';
    }
    if (!merged.optionTable || typeof merged.optionTable !== 'string') {
        merged.optionTable = 'auto';
    }
    if (!merged.theme || !isValidThemeId(merged.theme)) {
        merged.theme = DEFAULT_CONFIG.theme;
    }
    if (merged.dbTheme && merged.dbTheme !== 'default' && merged.dbTheme !== 'sync' && !isValidThemeId(merged.dbTheme)) {
        merged.dbTheme = 'sync';
    }
    if (typeof merged.syncDbPopup !== 'boolean') {
        merged.syncDbPopup = true;
    }
    return merged;
}

export function saveConfig(patch) {
    const merged = {
        ...getConfig(),
        ...(patch || {}),
        configVersion: CONFIG_VERSION,
    };
    delete merged.specialTables;
    writeJson(STORAGE_KEYS.UI_CONFIG, merged);
    return merged;
}

export function getActiveTabState() {
    return readJson(STORAGE_KEYS.ACTIVE_TAB, null);
}

export function saveActiveTabState(tabName) {
    writeJson(STORAGE_KEYS.ACTIVE_TAB, tabName ?? null);
}

export function getSavedTableOrder() {
    const val = readJson(STORAGE_KEYS.TABLE_ORDER, null);
    return Array.isArray(val) ? val : null;
}

export function saveTableOrder(orderList) {
    writeJson(STORAGE_KEYS.TABLE_ORDER, Array.isArray(orderList) ? orderList : []);
}

export function getSavedActionOrder() {
    const val = readJson(STORAGE_KEYS.ACTION_ORDER, null);
    return Array.isArray(val) ? val : null;
}

export function saveActionOrder(orderList) {
    writeJson(STORAGE_KEYS.ACTION_ORDER, Array.isArray(orderList) ? orderList : []);
}

export function getTableHeights() {
    const val = readJson(STORAGE_KEYS.TABLE_HEIGHTS, {});
    return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

export function saveTableHeights(map) {
    writeJson(STORAGE_KEYS.TABLE_HEIGHTS, map || {});
}

export function getTableStyles() {
    const val = readJson(STORAGE_KEYS.TABLE_STYLES, {});
    return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

export function saveTableStyles(map) {
    writeJson(STORAGE_KEYS.TABLE_STYLES, map || {});
}

export function getReverseOrderTables() {
    const val = readJson(STORAGE_KEYS.REVERSE_TABLES, []);
    return Array.isArray(val) ? val : [];
}

export function saveReverseOrderTables(list) {
    writeJson(STORAGE_KEYS.REVERSE_TABLES, Array.isArray(list) ? list : []);
}

export function getHiddenTables() {
    const val = readJson(STORAGE_KEYS.HIDDEN_TABLES, []);
    return Array.isArray(val) ? val : [];
}

export function saveHiddenTables(list) {
    writeJson(STORAGE_KEYS.HIDDEN_TABLES, Array.isArray(list) ? list : []);
}

export function getDashConfig() {
    const val = readJson(STORAGE_KEYS.DASH_CONFIG, {});
    return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

export function saveDashConfig(cfg) {
    writeJson(STORAGE_KEYS.DASH_CONFIG, cfg || {});
}

export function getSettingsExpandedGroups() {
    const val = readJson(STORAGE_KEYS.SETTINGS_GROUPS, ['appearance']);
    return Array.isArray(val) ? val : ['appearance'];
}

export function saveSettingsExpandedGroups(groups) {
    writeJson(STORAGE_KEYS.SETTINGS_GROUPS, Array.isArray(groups) ? groups : ['appearance']);
}

export function getSettingsActiveTab() {
    const val = readRaw(STORAGE_KEYS.SETTINGS_TAB);
    const valid = ['appearance', 'layout', 'tables', 'specialize', 'compat', 'tools'];
    return val && valid.includes(val) ? val : 'appearance';
}

export function saveSettingsActiveTab(tabId) {
    const valid = ['appearance', 'layout', 'tables', 'specialize', 'compat', 'tools'];
    writeRaw(STORAGE_KEYS.SETTINGS_TAB, valid.includes(tabId) ? tabId : 'appearance');
}

export function getUiCollapsed() {
    return readRaw(STORAGE_KEYS.UI_COLLAPSE) === 'true';
}

export function saveUiCollapsed(collapsed) {
    writeRaw(STORAGE_KEYS.UI_COLLAPSE, collapsed ? 'true' : 'false');
}

export function getOptCollapsed() {
    return readRaw(STORAGE_KEYS.OPT_COLLAPSE) === 'true';
}

export function saveOptCollapsed(collapsed) {
    writeRaw(STORAGE_KEYS.OPT_COLLAPSE, collapsed ? 'true' : 'false');
}

export function getDashEmbCollapsed() {
    const raw = readRaw(STORAGE_KEYS.DASH_EMB_COLLAPSE);
    return raw === null || raw === undefined ? true : raw === 'true';
}

export function saveDashEmbCollapsed(collapsed) {
    writeRaw(STORAGE_KEYS.DASH_EMB_COLLAPSE, collapsed ? 'true' : 'false');
}

export function getDbBubbleSynced() {
    return readRaw(STORAGE_KEYS.DB_BUBBLE_SYNCED) === 'true';
}

export function setDbBubbleSynced(synced) {
    writeRaw(STORAGE_KEYS.DB_BUBBLE_SYNCED, synced ? 'true' : 'false');
}

/**
 * 内存级作用域快照：按 (chatId, characterId, groupId, isolationKey) 隔离
 */
export function loadContextSnapshot(contextKey) {
    return snapshotByContext.get(contextKey) || null;
}

export function saveContextSnapshot(contextKey, rawTableData) {
    if (!contextKey || !rawTableData) return;
    if (snapshotByContext.has(contextKey)) {
        snapshotByContext.delete(contextKey);
    }
    snapshotByContext.set(contextKey, deepClone(rawTableData));
    while (snapshotByContext.size > MAX_SNAPSHOT_CONTEXTS) {
        const oldestKey = snapshotByContext.keys().next().value;
        snapshotByContext.delete(oldestKey);
    }
}

/**
 * 清空本可视化前端的全部本地缓存（仅清理 STORAGE_KEYS 及内存快照，绝不触碰酒馆或数据库数据）
 */
export function clearLocalFrontendCache() {
    const store = getStorageBackend();
    const keys = Object.values(STORAGE_KEYS);
    let removedKeys = 0;
    if (store) {
        for (const key of keys) {
            try {
                if (store.getItem(key) !== null) {
                    store.removeItem(key);
                    removedKeys++;
                }
            } catch {
                // ignore
            }
        }
    }
    memCache.clear();
    snapshotByContext.clear();
    return { removedKeys };
}

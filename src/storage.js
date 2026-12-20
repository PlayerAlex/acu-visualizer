/**
 * 轻量缓存的本地存储层 + 上下文隔离的内存 Diff 快照仓库
 * 彻底消除每次渲染/滚动/Mutation 都重复 JSON.parse(localStorage) 与 5MB 快照撑爆配额的问题
 */

import { DEFAULT_CONFIG, STORAGE_KEYS } from './constants.js';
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
    return { ...base, ...saved };
}

export function saveConfig(patch) {
    const merged = { ...getConfig(), ...(patch || {}) };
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
    // 默认收起，保持旧版习惯；若用户展开过则记忆
    return raw === null || raw === undefined ? true : raw === 'true';
}

export function saveDashEmbCollapsed(collapsed) {
    writeRaw(STORAGE_KEYS.DASH_EMB_COLLAPSE, collapsed ? 'true' : 'false');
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

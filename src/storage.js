/**
 * 轻量缓存的本地存储层 + 上下文隔离的内存 Diff 快照仓库
 * - 一次性版本迁移：从 V13.50/V14.00 升级时自动将仪表盘迁移至表格导航栏（dashboardPosition: 'panel'）
 * - 规范化主题 ID，防止未知旧主题导致样式变量缺失
 */

import { CONFIG_VERSION, DEFAULT_CONFIG, STORAGE_KEYS } from './constants.js';
import { isValidThemeId } from './customThemes.js';
import { getChatProgressMark } from './host.js';
import {
    kvClearAllFrontendKeys,
    kvGetItem,
    kvRemoveItem,
    kvSetItem,
    registerCacheInvalidator,
    registerKeyWriteListener,
    resetKvStoreForTests,
} from './kvStore.js';
import { deepClone } from './utils.js';

const memCache = new Map();
const snapshotByContext = new Map();
const MAX_SNAPSHOT_CONTEXTS = 8;
let snapshotRevision = 0;

// 订阅 kvStore 键级写入通知：任意模块直接写 kvSetItem / kvRemoveItem 时同步刷新 memCache，彻底杜绝缓存脑裂
registerKeyWriteListener((key, value) => {
    if (value === null || value === undefined) {
        memCache.delete(key);
        if (key === STORAGE_KEYS.REVIEW_SNAPSHOT) {
            snapshotByContext.clear();
            snapshotRevision++;
        }
    } else {
        memCache.set(key, String(value));
    }
});

registerCacheInvalidator('storage', ({ keepSnapshots = false } = {}) => {
    memCache.clear();
    if (!keepSnapshots) {
        snapshotByContext.clear();
        snapshotRevision++;
    }
});

export function getSnapshotRevision() {
    return snapshotRevision;
}

export function getStorageCacheStats() {
    return {
        memCacheKeys: memCache.size,
        snapshotContexts: snapshotByContext.size,
        snapshotRevision,
    };
}

function readRaw(key) {
    if (memCache.has(key)) return memCache.get(key);
    try {
        const raw = kvGetItem(key);
        memCache.set(key, raw);
        return raw;
    } catch {
        return undefined;
    }
}

function writeRaw(key, rawValue) {
    memCache.set(key, rawValue);
    try {
        if (rawValue === null || rawValue === undefined) {
            kvRemoveItem(key);
        } else {
            kvSetItem(key, String(rawValue));
        }
    } catch (err) {
        console.warn(`[ACU-FE] 配置写入失败 (${key}):`, err);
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
    snapshotRevision++;
    resetKvStoreForTests();
}

export function getConfig() {
    const saved = readJson(STORAGE_KEYS.UI_CONFIG, null);
    const base = {
        ...DEFAULT_CONFIG,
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
    if (!['row', 'text'].includes(merged.highlightStyle)) {
        merged.highlightStyle = DEFAULT_CONFIG.highlightStyle;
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
    if (typeof merged.diceUnifiedBadge !== 'boolean') {
        if (saved.diceShortTextBadge === 'short' || saved.diceShortTextBadge === 'off') {
            merged.diceUnifiedBadge = false;
        } else {
            merged.diceUnifiedBadge = true;
        }
    }
    delete merged.diceShortTextBadge;
    if (!['bottom', 'message', 'viewport'].includes(merged.optionPanelPosition)) {
        merged.optionPanelPosition = DEFAULT_CONFIG.optionPanelPosition;
    }
    const rawNavFs = Number(merged.navFontSize);
    merged.navFontSize = Number.isFinite(rawNavFs) ? Math.max(10, Math.min(20, Math.round(rawNavFs))) : DEFAULT_CONFIG.navFontSize;
    if (typeof merged.showHorizontalScrollbar !== 'boolean') {
        merged.showHorizontalScrollbar = true;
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

export function getFloatingPos() {
    const val = readJson(STORAGE_KEYS.FLOATING_POS, null);
    if (!val || typeof val !== 'object' || Array.isArray(val)) return null;
    if (val.left === null || val.left === '' || val.top === null || val.top === '') return null;
    const left = Number(val.left);
    const top = Number(val.top);
    if (!Number.isFinite(left) || !Number.isFinite(top)) return null;
    return { left, top };
}

export function saveFloatingPos(pos) {
    if (!pos || typeof pos !== 'object') {
        writeRaw(STORAGE_KEYS.FLOATING_POS, null);
        return;
    }
    const left = Number(pos.left);
    const top = Number(pos.top);
    if (!Number.isFinite(left) || !Number.isFinite(top)) return;
    writeJson(STORAGE_KEYS.FLOATING_POS, { left: Math.round(left), top: Math.round(top) });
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
 * 持久化 + 内存级作用域审核基线快照：按 (chatId, characterId, groupId, isolationKey) 隔离
 * - 写入本机 localStorage（绝不膨胀酒馆 settings.json），刷新页面或脚本重载后审核差异依然完整保留
 * - 基线不跨设备同步，因此附带记录时的聊天进度（_acuChatMark）：在别的设备上继续聊过后，本机旧基线据此识别为过期
 */
const MAX_PERSISTED_SNAPSHOT_BYTES = 1800000;

function countLocalSnapshotRows(raw) {
    if (!raw || typeof raw !== 'object') return 0;
    let total = 0;
    for (const k of Object.keys(raw)) {
        if (!k.startsWith('sheet_')) continue;
        const content = raw[k]?.content;
        if (Array.isArray(content) && content.length > 1) {
            total += content.length - 1;
        }
    }
    return total;
}

function getContextKeyAliases(contextKey) {
    const key = String(contextKey || '');
    if (!key || key === 'default') return [key];
    const aliases = [key];
    if (key.startsWith('st::')) {
        aliases.push(`${key.slice(4)}::`);
    } else if (key.endsWith('::')) {
        aliases.push(`st::${key.slice(0, -2)}`);
    }
    return aliases;
}

function readPersistedSnapshotMap() {
    try {
        const raw = kvGetItem(STORAGE_KEYS.REVIEW_SNAPSHOT);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

function writePersistedSnapshotMap(store) {
    const serialized = JSON.stringify(store);
    if (serialized.length > MAX_PERSISTED_SNAPSHOT_BYTES) return false;
    kvSetItem(STORAGE_KEYS.REVIEW_SNAPSHOT, serialized);
    // kvSetItem 不抛出配额错误，回读确认是否真正写入
    return kvGetItem(STORAGE_KEYS.REVIEW_SNAPSHOT) === serialized;
}

function persistSnapshotEntry(contextKey, clonedData) {
    if (!contextKey || !clonedData) return;
    try {
        const others = readPersistedSnapshotMap();
        delete others[contextKey];
        const otherKeys = Object.keys(others);
        while (otherKeys.length > 2) delete others[otherKeys.shift()];
        if (writePersistedSnapshotMap({ ...others, [contextKey]: clonedData })) return;
        // 超出上限或配额不足：先只保留当前聊天；仍放不下就删掉本聊天的旧记录，避免下次打开时拿旧基线比较
        if (writePersistedSnapshotMap({ [contextKey]: clonedData })) return;
        writePersistedSnapshotMap(others);
    } catch {
        // 落盘失败时仍保留内存快照
    }
}

export function loadContextSnapshot(contextKey) {
    if (!contextKey) return null;
    const aliases = getContextKeyAliases(contextKey);
    for (const k of aliases) {
        if (snapshotByContext.has(k)) {
            const memHit = snapshotByContext.get(k);
            if (memHit && countLocalSnapshotRows(memHit) > 0) return memHit;
            snapshotByContext.delete(k);
        }
    }
    const persisted = readPersistedSnapshotMap();
    for (const k of aliases) {
        const hit = persisted && persisted[k];
        if (hit && typeof hit === 'object') {
            if (countLocalSnapshotRows(hit) > 0) {
                snapshotByContext.set(contextKey, hit);
                return hit;
            }
            // 自愈清理旧版启动竞态落盘的 0 行空模板基线，防止刷新浏览器后整库误报全亮
            try {
                delete persisted[k];
                kvSetItem(STORAGE_KEYS.REVIEW_SNAPSHOT, JSON.stringify(persisted));
            } catch {
                // ignore
            }
        }
    }
    return null;
}

export function saveContextSnapshot(contextKey, rawTableData) {
    if (!contextKey || !rawTableData) return;
    // 绝不把 0 行空模板（数据库尚未完成首屏水合时的空结构）落盘为审核基线
    if (countLocalSnapshotRows(rawTableData) <= 0) return;
    const cloned = deepClone(rawTableData);
    cloned._acuSnapVer = 2;
    const mark = getChatProgressMark();
    if (mark) cloned._acuChatMark = mark;
    if (snapshotByContext.has(contextKey)) {
        snapshotByContext.delete(contextKey);
    }
    snapshotByContext.set(contextKey, cloned);
    while (snapshotByContext.size > MAX_SNAPSHOT_CONTEXTS) {
        const oldestKey = snapshotByContext.keys().next().value;
        snapshotByContext.delete(oldestKey);
    }
    snapshotRevision++;
    persistSnapshotEntry(contextKey, cloned);
}

/** 基线内容不变，仅把聊天进度更新到当前（本机发送了消息，但因正在填表没有重新记录基线时使用） */
export function touchContextSnapshot(contextKey) {
    const snap = loadContextSnapshot(contextKey);
    const mark = snap ? getChatProgressMark() : null;
    if (!mark || snap._acuChatMark === mark) return;
    snap._acuChatMark = mark;
    persistSnapshotEntry(contextKey, snap);
}

export function dropContextSnapshot(contextKey) {
    const persisted = readPersistedSnapshotMap();
    let dirty = false;
    for (const k of getContextKeyAliases(contextKey)) {
        snapshotByContext.delete(k);
        if (persisted[k]) {
            delete persisted[k];
            dirty = true;
        }
    }
    if (dirty) kvSetItem(STORAGE_KEYS.REVIEW_SNAPSHOT, JSON.stringify(persisted));
    snapshotRevision++;
}

/**
 * 清空本可视化前端的全部缓存（同步清理酒馆服务端配置与本机缓存，绝不触碰酒馆或数据库数据）
 */
export function clearLocalFrontendCache() {
    const res = kvClearAllFrontendKeys();
    memCache.clear();
    snapshotByContext.clear();
    snapshotRevision++;
    return res;
}

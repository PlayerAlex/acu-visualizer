/**
 * 跨端统一键值存储层（对齐 龙血玄黄·数据库 2.2+ 持久化方案）：
 * 1. 优先写入 SillyTavern 服务端设置 `SillyTavern.getContext().extensionSettings['acu_visualizer_frontend_v1']`
 *    并通过 `saveSettingsDebounced()` 落盘到酒馆服务器 settings.json，实现电脑端与手机端配置自动同步
 * 2. 首次升级自动将旧版 localStorage 中的前端配置无损迁移至酒馆服务端；若服务端已有配置则以服务端为准
 * 3. 纯本机瞬时 UI 状态（当前打开页签、收起状态等）保留在各设备 localStorage，避免手机折叠影响电脑
 * 4. 在无 SillyTavern 宿主的单测/独立环境中自动优雅回退 localStorage
 */

import { STORAGE_KEYS } from './constants.js';
import { collectAccessibleWindows, getHostWindow } from './host.js';

export const EXTENSION_SETTINGS_NAMESPACE = 'acu_visualizer_frontend_v1';
const MAX_SYNCED_VALUE_LENGTH = 1500000;

export const SYNCED_STORAGE_KEY_SET = new Set([
    STORAGE_KEYS.UI_CONFIG,
    STORAGE_KEYS.TABLE_ORDER,
    STORAGE_KEYS.ACTION_ORDER,
    STORAGE_KEYS.TABLE_HEIGHTS,
    STORAGE_KEYS.REVERSE_TABLES,
    STORAGE_KEYS.HIDDEN_TABLES,
    STORAGE_KEYS.TABLE_STYLES,
    STORAGE_KEYS.DASH_CONFIG,
    STORAGE_KEYS.CUSTOM_THEMES,
    STORAGE_KEYS.ICON_PRESETS,
    STORAGE_KEYS.REGEX_PRESETS,
    STORAGE_KEYS.FAVORITES,
    STORAGE_KEYS.BOOKMARKS,
    STORAGE_KEYS.CONFIG_PROFILES,
]);

let migratedExtRefs = new WeakSet();

function getLocalStorageSafe() {
    try {
        const win = getHostWindow();
        if (win && win.localStorage) return win.localStorage;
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

/**
 * 穿透多窗口定位 SillyTavern 运行时上下文中的 extensionSettings 与 saveSettingsDebounced
 */
export function getSillyTavernSettingsHandle() {
    for (const w of collectAccessibleWindows()) {
        try {
            const st = w.SillyTavern;
            if (st && typeof st.getContext === 'function') {
                const ctx = st.getContext();
                if (ctx && ctx.extensionSettings && typeof ctx.extensionSettings === 'object') {
                    const saveFn = typeof ctx.saveSettingsDebounced === 'function'
                        ? () => ctx.saveSettingsDebounced()
                        : (typeof w.saveSettingsDebounced === 'function' ? () => w.saveSettingsDebounced() : null);
                    return {
                        extensionSettings: ctx.extensionSettings,
                        saveSettingsDebounced: saveFn,
                        eventSource: ctx.eventSource || null,
                        eventTypes: ctx.eventTypes || ctx.event_types || null,
                    };
                }
            }
        } catch {
            // ignore
        }
        try {
            if (w.extension_settings && typeof w.extension_settings === 'object') {
                const saveFn = typeof w.saveSettingsDebounced === 'function'
                    ? () => w.saveSettingsDebounced()
                    : null;
                return {
                    extensionSettings: w.extension_settings,
                    saveSettingsDebounced: saveFn,
                    eventSource: w.eventSource || null,
                    eventTypes: w.event_types || null,
                };
            }
        } catch {
            // ignore
        }
    }
    return null;
}

export function isServerSettingsAvailable() {
    return Boolean(getSillyTavernSettingsHandle());
}

export function getStorageModeLabel() {
    return isServerSettingsAvailable()
        ? '酒馆服务端设置 (跨端同步)'
        : '浏览器本地缓存 (localStorage)';
}

function triggerServerSave(handle) {
    if (!handle || typeof handle.saveSettingsDebounced !== 'function') return;
    try {
        handle.saveSettingsDebounced();
    } catch (err) {
        console.warn('[ACU-FE] saveSettingsDebounced 调用失败:', err);
    }
}

function ensureNamespaceBox(extensionSettings) {
    let box = extensionSettings[EXTENSION_SETTINGS_NAMESPACE];
    if (!box || typeof box !== 'object' || Array.isArray(box)) {
        box = {
            version: 1,
            initialized: true,
            updatedAt: Date.now(),
            store: {},
        };
        extensionSettings[EXTENSION_SETTINGS_NAMESPACE] = box;
    } else if (!box.store || typeof box.store !== 'object' || Array.isArray(box.store)) {
        box.store = {};
    }
    if (!box.version) box.version = 1;
    box.initialized = true;
    return box;
}

/**
 * 首次连接酒馆服务端设置时自动完成一次性迁移：
 * - 若服务端已有配置（initialized === true 或 store 非空），严格以服务端为准，直接同步到当前设备
 * - 若服务端为空且本机 localStorage 存在旧配置，自动无损迁移上传至酒馆服务端
 * - 若两端均为空则暂不写入空标记，避免空手机先打开时覆盖稍后打开的电脑旧配置
 */
export function syncLegacyLocalStorageToServer() {
    const handle = getSillyTavernSettingsHandle();
    if (!handle) return { migrated: false, authoritative: 'local' };

    const ext = handle.extensionSettings;
    if (migratedExtRefs.has(ext)) {
        return { migrated: false, authoritative: 'server' };
    }

    const existing = ext[EXTENSION_SETTINGS_NAMESPACE];
    const hasServerData = Boolean(
        existing
        && typeof existing === 'object'
        && (
            existing.initialized === true
            || (existing.store && typeof existing.store === 'object' && Object.keys(existing.store).length > 0)
        )
    );
    if (hasServerData) {
        migratedExtRefs.add(ext);
        return { migrated: false, authoritative: 'server' };
    }

    const local = getLocalStorageSafe();
    if (!local) return { migrated: false, authoritative: 'server' };

    const collected = {};
    let migratedCount = 0;
    for (const key of SYNCED_STORAGE_KEY_SET) {
        try {
            const raw = local.getItem(key);
            if (typeof raw === 'string' && raw.length > 0 && raw.length <= MAX_SYNCED_VALUE_LENGTH) {
                collected[key] = raw;
                migratedCount++;
            }
        } catch {
            // ignore
        }
    }

    if (migratedCount > 0) {
        ext[EXTENSION_SETTINGS_NAMESPACE] = {
            version: 1,
            initialized: true,
            updatedAt: Date.now(),
            store: collected,
        };
        migratedExtRefs.add(ext);
        triggerServerSave(handle);
        return { migrated: true, count: migratedCount, authoritative: 'migrated' };
    }

    return { migrated: false, authoritative: 'empty' };
}

export function kvGetItem(key) {
    const isSynced = SYNCED_STORAGE_KEY_SET.has(key);
    if (isSynced) {
        const handle = getSillyTavernSettingsHandle();
        if (handle) {
            syncLegacyLocalStorageToServer();
            const box = handle.extensionSettings[EXTENSION_SETTINGS_NAMESPACE];
            if (box && typeof box === 'object' && box.store && typeof box.store === 'object') {
                if (Object.prototype.hasOwnProperty.call(box.store, key)) {
                    const val = box.store[key];
                    return val === null || val === undefined ? null : String(val);
                }
                // 服务端已权威初始化但无该键时直接返回 null，防止旧设备 localStorage 幽灵回魂
                if (box.initialized) return null;
            }
        }
    }

    const local = getLocalStorageSafe();
    if (!local) return null;
    try {
        const raw = local.getItem(key);
        return raw === undefined ? null : raw;
    } catch {
        return null;
    }
}

export function kvSetItem(key, value) {
    if (value === null || value === undefined) {
        kvRemoveItem(key);
        return;
    }
    const str = String(value);
    const isSynced = SYNCED_STORAGE_KEY_SET.has(key);

    if (isSynced) {
        const handle = getSillyTavernSettingsHandle();
        if (handle) {
            syncLegacyLocalStorageToServer();
            if (str.length <= MAX_SYNCED_VALUE_LENGTH) {
                const box = ensureNamespaceBox(handle.extensionSettings);
                box.store[key] = str;
                box.updatedAt = Date.now();
                migratedExtRefs.add(handle.extensionSettings);
                triggerServerSave(handle);
            } else {
                console.warn(`[ACU-FE] 配置项超出云端同步大小上限，仅保留本地 (${key}): ${str.length} chars`);
            }
        }
    }

    const local = getLocalStorageSafe();
    if (local) {
        try {
            local.setItem(key, str);
        } catch (err) {
            console.warn(`[ACU-FE] localStorage 写入失败 (${key}):`, err);
        }
    }
}

export function kvRemoveItem(key) {
    const isSynced = SYNCED_STORAGE_KEY_SET.has(key);
    if (isSynced) {
        const handle = getSillyTavernSettingsHandle();
        if (handle) {
            syncLegacyLocalStorageToServer();
            const box = handle.extensionSettings[EXTENSION_SETTINGS_NAMESPACE];
            if (box && box.store && Object.prototype.hasOwnProperty.call(box.store, key)) {
                delete box.store[key];
                box.updatedAt = Date.now();
                triggerServerSave(handle);
            }
        }
    }

    const local = getLocalStorageSafe();
    if (local) {
        try {
            local.removeItem(key);
        } catch {
            // ignore
        }
    }
}

/**
 * 清理全部本前端 STORAGE_KEYS（同步清理酒馆服务端槽位与本机 localStorage，绝不触碰酒馆或数据库数据）
 */
export function kvClearAllFrontendKeys() {
    const keys = Object.values(STORAGE_KEYS);
    const removedSet = new Set();

    const handle = getSillyTavernSettingsHandle();
    if (handle) {
        const prevBox = handle.extensionSettings[EXTENSION_SETTINGS_NAMESPACE];
        if (prevBox && prevBox.store && typeof prevBox.store === 'object') {
            for (const k of Object.keys(prevBox.store)) {
                removedSet.add(k);
            }
        }
        handle.extensionSettings[EXTENSION_SETTINGS_NAMESPACE] = {
            version: 1,
            initialized: true,
            updatedAt: Date.now(),
            store: {},
        };
        migratedExtRefs.add(handle.extensionSettings);
        triggerServerSave(handle);
    }

    const local = getLocalStorageSafe();
    if (local) {
        for (const key of keys) {
            try {
                if (local.getItem(key) !== null) {
                    local.removeItem(key);
                    removedSet.add(key);
                }
            } catch {
                // ignore
            }
        }
    }

    return { removedKeys: removedSet.size };
}

export function resetKvStoreForTests() {
    migratedExtRefs = new WeakSet();
}

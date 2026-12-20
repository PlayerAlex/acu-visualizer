/**
 * 图标预设管理模块（通用、零模板写死）：
 * 1. 支持为当前数据库任意非选项表条目配置自定义 URL 图片或本地上传图片（PNG/JPEG/WebP/GIF，≤1MB）
 * 2. 本地图片存入 IndexedDB（无 IndexedDB 环境自动回退 DataURL 内存缓存），URL 严格限定 http/https 并拒绝 SVG
 * 3. 支持导出 / 合并导入 JSON 图标包（兼容骰子前端 schemaVersion 1 图标包格式）
 * 4. 在表格卡片、特化视图与仪表盘胶囊中异步水合显示，失败或缺失时自动无损回退默认图标
 */

import { STORAGE_KEYS } from './constants.js';
import { getHostWindow } from './host.js';
import { kvGetItem, kvSetItem, registerCacheInvalidator } from './kvStore.js';
import { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } from './utils.js';

export const ICON_PACK_SCHEMA_VERSION = 1;
export const MAX_LOCAL_ICON_BYTES = 1024 * 1024;
const ALLOWED_LOCAL_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const IDB_NAME = 'acu_fe_icon_assets_v1';
const IDB_STORE = 'icons';
const MAX_LOCAL_ICON_CACHE_ENTRIES = 120;

const localAssetUrlCache = new Map(); // localKey -> dataUrl
const failedUrlSet = new Set();
const failedLocalKeySet = new Set();
let storeCache = null;

function setBoundedLocalAssetCache(key, val) {
    if (localAssetUrlCache.has(key)) localAssetUrlCache.delete(key);
    localAssetUrlCache.set(key, val);
    while (localAssetUrlCache.size > MAX_LOCAL_ICON_CACHE_ENTRIES) {
        const oldest = localAssetUrlCache.keys().next().value;
        localAssetUrlCache.delete(oldest);
    }
}

function getIdbBackend() {
    try {
        const win = getHostWindow();
        if (win && win.indexedDB) return win.indexedDB;
    } catch {
        // ignore
    }
    try {
        if (typeof indexedDB !== 'undefined') return indexedDB;
    } catch {
        // ignore
    }
    return null;
}

function openIconDb() {
    return new Promise((resolve, reject) => {
        const idb = getIdbBackend();
        if (!idb) {
            resolve(null);
            return;
        }
        try {
            const req = idb.open(IDB_NAME, 1);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(IDB_STORE)) {
                    db.createObjectStore(IDB_STORE);
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error('IndexedDB 打开失败'));
        } catch (err) {
            reject(err);
        }
    });
}

export async function saveLocalIconAsset(localKey, dataUrl) {
    const key = String(localKey || '').trim();
    const val = String(dataUrl || '').trim();
    if (!key || !val) return false;
    setBoundedLocalAssetCache(key, val);
    failedLocalKeySet.delete(key);
    try {
        const db = await openIconDb();
        if (!db) return true;
        await new Promise((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).put(val, key);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error || new Error('写入本地图标失败'));
        });
        db.close();
        return true;
    } catch {
        return true;
    }
}

export async function loadLocalIconAsset(localKey) {
    const key = String(localKey || '').trim();
    if (!key) return '';
    if (localAssetUrlCache.has(key)) return localAssetUrlCache.get(key) || '';
    try {
        const db = await openIconDb();
        if (!db) return '';
        const val = await new Promise((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const req = tx.objectStore(IDB_STORE).get(key);
            req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : '');
            req.onerror = () => reject(req.error || new Error('读取本地图标失败'));
        });
        db.close();
        if (val) setBoundedLocalAssetCache(key, val);
        return val || '';
    } catch {
        return '';
    }
}

export async function deleteLocalIconAsset(localKey) {
    const key = String(localKey || '').trim();
    if (!key) return;
    localAssetUrlCache.delete(key);
    failedLocalKeySet.delete(key);
    try {
        const db = await openIconDb();
        if (!db) return;
        await new Promise(resolve => {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).delete(key);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
        db.close();
    } catch {
        // ignore
    }
}

export function clearIconPresetCacheForTests() {
    storeCache = null;
    localAssetUrlCache.clear();
    failedUrlSet.clear();
    failedLocalKeySet.clear();
}

registerCacheInvalidator('iconPresets', () => {
    storeCache = null;
    failedUrlSet.clear();
    failedLocalKeySet.clear();
});

export function buildIconEntryKey(tableName, itemName) {
    return `${String(tableName || '').trim().toLowerCase()}::${String(itemName || '').trim().toLowerCase()}`;
}

export function buildLocalIconStorageKey(tableName, itemName) {
    return `acu-fe-icon::${buildIconEntryKey(tableName, itemName)}`;
}

export function validateIconUrl(rawUrl) {
    const url = String(rawUrl ?? '').trim();
    if (!url) return { ok: false, reason: 'empty', message: '请输入图片 URL' };
    let parsed;
    try {
        parsed = new URL(url);
    } catch {
        return { ok: false, reason: 'invalid_protocol', message: '仅支持 http/https 图片地址' };
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return { ok: false, reason: 'invalid_protocol', message: '仅支持 http/https 图片地址' };
    }
    if (/\.svg(?:$|[?#])/i.test(parsed.pathname) || /\.svg$/i.test(url)) {
        return { ok: false, reason: 'svg_url', message: '不支持 SVG 图片' };
    }
    return { ok: true, url: parsed.href };
}

export function validateLocalIconFile(file) {
    if (!file) return { ok: false, reason: 'empty', message: '未选择本地图片' };
    const mime = String(file.type || '').toLowerCase();
    const name = String(file.name || '').toLowerCase();
    if (mime === 'image/svg+xml' || name.endsWith('.svg')) {
        return { ok: false, reason: 'svg_mime', message: '不支持 SVG 图片' };
    }
    if (!ALLOWED_LOCAL_MIMES.has(mime)) {
        return { ok: false, reason: 'unsupported_mime', message: '仅支持 PNG、JPEG、WebP、GIF' };
    }
    if (typeof file.size === 'number' && file.size > MAX_LOCAL_ICON_BYTES) {
        return { ok: false, reason: 'oversize', message: '本地图片不能超过 1 MB' };
    }
    return { ok: true, mime, size: Number(file.size) || 0 };
}

export function inferIconModuleInfo(tableName) {
    const s = String(tableName || '').toLowerCase();
    if (/地图|地点|区域|场景|map|location/.test(s)) return { moduleId: 'map', moduleLabel: '地图标记', sectionLabel: '地图' };
    if (/物品|背包|道具|藏品|inventory|item/.test(s)) return { moduleId: 'item', moduleLabel: '物品图鉴', sectionLabel: '物品' };
    if (/装备|装扮|服饰|武器|equip|outfit/.test(s)) return { moduleId: 'equipment', moduleLabel: '装备装扮', sectionLabel: '装备' };
    if (/关系|势力|阵营|组织|faction|guild/.test(s)) return { moduleId: 'faction', moduleLabel: '势力网络', sectionLabel: '势力' };
    if (/主角|核心|重要|人物|角色|npc|character/.test(s)) return { moduleId: 'character', moduleLabel: '人物档案', sectionLabel: '角色' };
    if (/技能|才艺|法术|天赋|skill|magic/.test(s)) return { moduleId: 'skill', moduleLabel: '技能特长', sectionLabel: '技能' };
    if (/备忘|任务|待办|委托|规划|memo|quest|task/.test(s)) return { moduleId: 'task', moduleLabel: '任务备忘', sectionLabel: '任务' };
    return { moduleId: 'table', moduleLabel: '表格条目', sectionLabel: '表格' };
}

function readIconStore() {
    if (storeCache) return storeCache;
    let parsed = null;
    try {
        const raw = kvGetItem(STORAGE_KEYS.ICON_PRESETS);
        if (raw) parsed = JSON.parse(raw);
    } catch {
        parsed = null;
    }
    const entries = parsed && typeof parsed === 'object' && parsed.entries && typeof parsed.entries === 'object'
        ? { ...parsed.entries }
        : {};
    storeCache = { schemaVersion: ICON_PACK_SCHEMA_VERSION, entries };
    return storeCache;
}

function writeIconStore(nextStore) {
    storeCache = nextStore;
    try {
        kvSetItem(STORAGE_KEYS.ICON_PRESETS, JSON.stringify(nextStore));
    } catch (err) {
        console.warn('[ACU-FE] 保存图标预设失败:', err);
    }
}

export function getAllIconPresets() {
    const { entries } = readIconStore();
    return Object.values(entries).filter(e => e && typeof e === 'object' && e.tableName && e.name);
}

export function getIconPresetEntry(tableName, itemName) {
    if (!tableName || !itemName) return null;
    const { entries } = readIconStore();
    const key = buildIconEntryKey(tableName, itemName);
    return entries[key] || null;
}

export function saveUrlIconPreset(tableName, itemName, rawUrl) {
    const tName = String(tableName || '').trim();
    const iName = String(itemName || '').trim();
    if (!tName || !iName) return { ok: false, message: '条目名称无效' };
    const check = validateIconUrl(rawUrl);
    if (!check.ok) return check;

    const current = readIconStore();
    const key = buildIconEntryKey(tName, iName);
    const mod = inferIconModuleInfo(tName);
    const entry = {
        key,
        moduleId: mod.moduleId,
        tableName: tName,
        name: iName,
        sourceType: 'url',
        imageUrl: check.url,
        localIconKey: '',
        imageMimeType: null,
        imageSize: null,
        updatedAt: Date.now(),
    };
    failedUrlSet.delete(check.url);
    writeIconStore({
        schemaVersion: ICON_PACK_SCHEMA_VERSION,
        entries: { ...current.entries, [key]: entry },
    });
    return { ok: true, entry };
}

export async function saveLocalIconPreset(tableName, itemName, dataUrl, { mimeType = null, size = null } = {}) {
    const tName = String(tableName || '').trim();
    const iName = String(itemName || '').trim();
    if (!tName || !iName || !dataUrl) return { ok: false, message: '本地图片数据无效' };

    const key = buildIconEntryKey(tName, iName);
    const localIconKey = buildLocalIconStorageKey(tName, iName);
    await saveLocalIconAsset(localIconKey, dataUrl);

    const current = readIconStore();
    const mod = inferIconModuleInfo(tName);
    const entry = {
        key,
        moduleId: mod.moduleId,
        tableName: tName,
        name: iName,
        sourceType: 'local',
        imageUrl: '',
        localIconKey,
        imageMimeType: mimeType,
        imageSize: size,
        updatedAt: Date.now(),
    };
    writeIconStore({
        schemaVersion: ICON_PACK_SCHEMA_VERSION,
        entries: { ...current.entries, [key]: entry },
    });
    return { ok: true, entry };
}

export async function deleteIconPreset(tableName, itemName) {
    const current = readIconStore();
    const key = buildIconEntryKey(tableName, itemName);
    const existing = current.entries[key];
    if (!existing) return false;

    const nextEntries = { ...current.entries };
    delete nextEntries[key];
    writeIconStore({ schemaVersion: ICON_PACK_SCHEMA_VERSION, entries: nextEntries });

    if (existing.sourceType === 'local' && existing.localIconKey) {
        await deleteLocalIconAsset(existing.localIconKey);
    }
    return true;
}

export async function resolveIconAssetUrl(entry) {
    if (!entry) return { assetUrl: '', isMissing: false };
    if (entry.sourceType === 'url') {
        const check = validateIconUrl(entry.imageUrl);
        return { assetUrl: check.ok ? check.url : '', isMissing: !check.ok };
    }
    if (entry.sourceType === 'local' && entry.localIconKey) {
        const dataUrl = await loadLocalIconAsset(entry.localIconKey);
        return { assetUrl: dataUrl || '', isMissing: !dataUrl };
    }
    return { assetUrl: '', isMissing: true };
}

/**
 * 收集图标预设管理器的全部候选项（当前表数据条目 + 已保存映射）
 */
export function collectIconPresetCandidates(tablesByName, orderedNames = null, excludeTablePredicate = null) {
    const tables = tablesByName && typeof tablesByName === 'object' ? tablesByName : {};
    const names = Array.isArray(orderedNames) && orderedNames.length > 0 ? orderedNames : Object.keys(tables);
    const candidateMap = new Map();

    const pushCandidate = (tableName, itemName, source) => {
        const tName = String(tableName || '').trim();
        const iName = String(itemName || '').trim();
        if (!tName || !iName || iName === 'auto_merged') return;
        const key = buildIconEntryKey(tName, iName);
        if (candidateMap.has(key)) return;
        const mod = inferIconModuleInfo(tName);
        const contextLabel = [mod.moduleLabel, tName, mod.sectionLabel]
            .filter((v, idx, arr) => v && arr.indexOf(v) === idx)
            .join(' / ');
        candidateMap.set(key, {
            key,
            moduleId: mod.moduleId,
            moduleLabel: mod.moduleLabel,
            sectionLabel: mod.sectionLabel,
            tableName: tName,
            name: iName,
            contextLabel,
            source,
            searchText: `${mod.moduleLabel} ${mod.sectionLabel} ${tName} ${iName}`.toLowerCase(),
        });
    };

    for (const tName of names) {
        const table = tables[tName];
        if (!table || !Array.isArray(table.rows) || table.rows.length === 0) continue;
        if (typeof excludeTablePredicate === 'function' && excludeTablePredicate(tName)) continue;
        const titleCol = table.visibleColIndices?.[0] || 1;
        for (const row of table.rows) {
            const val = normalizeCellValue(row.cells?.[titleCol]).trim();
            if (!val) continue;
            pushCandidate(tName, val, 'table');
        }
    }

    for (const saved of getAllIconPresets()) {
        pushCandidate(saved.tableName, saved.name, 'saved');
    }

    return [...candidateMap.values()].sort((a, b) => {
        const modCmp = a.moduleLabel.localeCompare(b.moduleLabel, 'zh-CN');
        if (modCmp !== 0) return modCmp;
        const tblCmp = a.tableName.localeCompare(b.tableName, 'zh-CN');
        if (tblCmp !== 0) return tblCmp;
        return a.name.localeCompare(b.name, 'zh-CN');
    });
}

export async function buildIconPackExportData() {
    const entries = [];
    for (const entry of getAllIconPresets()) {
        if (entry.sourceType === 'url') {
            const check = validateIconUrl(entry.imageUrl);
            if (!check.ok) continue;
            entries.push({
                moduleId: entry.moduleId || inferIconModuleInfo(entry.tableName).moduleId,
                tableName: entry.tableName,
                name: entry.name,
                sourceType: 'url',
                url: check.url,
                metadata: {
                    imageMimeType: entry.imageMimeType || null,
                    imageSize: entry.imageSize || null,
                },
            });
        } else if (entry.sourceType === 'local' && entry.localIconKey) {
            const dataUrl = await loadLocalIconAsset(entry.localIconKey);
            entries.push({
                moduleId: entry.moduleId || inferIconModuleInfo(entry.tableName).moduleId,
                tableName: entry.tableName,
                name: entry.name,
                sourceType: 'local',
                localKey: entry.localIconKey,
                dataUrl: dataUrl || undefined,
                metadata: {
                    imageMimeType: entry.imageMimeType || null,
                    imageSize: entry.imageSize || null,
                    missingLocalBinary: !dataUrl,
                },
            });
        }
    }
    return {
        schemaVersion: ICON_PACK_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        entries,
    };
}

export async function importIconPackData(rawPayload) {
    if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
        throw new Error('图标包格式无效');
    }
    if (rawPayload.schemaVersion !== ICON_PACK_SCHEMA_VERSION) {
        throw new Error(`仅支持 schemaVersion ${ICON_PACK_SCHEMA_VERSION} 的图标包`);
    }
    if (!Array.isArray(rawPayload.entries)) {
        throw new Error('图标包缺少 entries 数组');
    }

    let imported = 0;
    let skipped = 0;

    for (const item of rawPayload.entries) {
        if (!item || typeof item !== 'object') {
            skipped++;
            continue;
        }
        const tableName = String(item.tableName || '').trim();
        const name = String(item.name || '').trim();
        if (!tableName || !name) {
            skipped++;
            continue;
        }
        if (item.sourceType === 'url') {
            const url = String(item.url || item.imageUrl || '').trim();
            const res = saveUrlIconPreset(tableName, name, url);
            if (res.ok) imported++;
            else skipped++;
        } else if (item.sourceType === 'local' && typeof item.dataUrl === 'string' && item.dataUrl.startsWith('data:image/')) {
            if (/^data:image\/svg/i.test(item.dataUrl)) {
                skipped++;
                continue;
            }
            const res = await saveLocalIconPreset(tableName, name, item.dataUrl, {
                mimeType: item.metadata?.imageMimeType || null,
                size: item.metadata?.imageSize || null,
            });
            if (res.ok) imported++;
            else skipped++;
        } else {
            skipped++;
        }
    }

    return { imported, skipped };
}

/**
 * 为表格卡片 / 特化视图 / 仪表盘条目生成自定义图标槽位 HTML（无映射时返回空串或指定回退图标）
 */
export function renderCustomIconSlotHtml(tableName, itemName, { fallbackHtml = '', sizeClass = 'sm' } = {}) {
    const entry = getIconPresetEntry(tableName, itemName);
    if (!entry) return fallbackHtml;

    if (entry.sourceType === 'url') {
        const check = validateIconUrl(entry.imageUrl);
        if (!check.ok || failedUrlSet.has(check.url)) return fallbackHtml;
        return `<span class="acu-custom-icon-slot acu-custom-icon-${escapeAttr(sizeClass)} has-image" data-acu-icon-url="${escapeAttr(check.url)}" style="background-image:url('${escapeAttr(check.url)}');" title="${escapeAttr(itemName)}"></span>`;
    }

    if (entry.sourceType === 'local' && entry.localIconKey && !failedLocalKeySet.has(entry.localIconKey)) {
        const cached = localAssetUrlCache.get(entry.localIconKey);
        const bgStyle = cached ? ` style="background-image:url('${escapeAttr(cached)}');"` : '';
        const imgCls = cached ? 'has-image' : '';
        const inner = cached ? '' : (fallbackHtml || `<i class="fa-solid ${escapeAttr(getIconForTableName(tableName))}"></i>`);
        return `<span class="acu-custom-icon-slot acu-custom-icon-${escapeAttr(sizeClass)} ${imgCls}" data-acu-icon-local="${escapeAttr(entry.localIconKey)}"${bgStyle} title="${escapeAttr(itemName)}">${inner}</span>`;
    }

    return fallbackHtml;
}

/**
 * 异步水合容器内所有本地上传图标槽位（从 IndexedDB 读取并回填 background-image）
 */
export function hydrateCustomIconsIn(rootEl) {
    if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return;
    const nodes = rootEl.querySelectorAll('[data-acu-icon-local]');
    nodes.forEach(node => {
        const localKey = String(node.getAttribute('data-acu-icon-local') || '').trim();
        if (!localKey || failedLocalKeySet.has(localKey)) return;
        if (node.classList.contains('has-image')) return;
        loadLocalIconAsset(localKey)
            .then(dataUrl => {
                if (!dataUrl) {
                    failedLocalKeySet.add(localKey);
                    return;
                }
                node.style.backgroundImage = `url("${dataUrl.replace(/"/g, '\\"')}")`;
                node.classList.add('has-image');
                node.innerHTML = '';
            })
            .catch(() => {
                failedLocalKeySet.add(localKey);
            });
    });
}

export function formatIconSummaryCount() {
    return getAllIconPresets().length;
}

export function safeFileReadAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        if (typeof FileReader === 'undefined') {
            reject(new Error('当前环境不支持文件读取'));
            return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('图片读取失败'));
        reader.readAsDataURL(file);
    });
}

export function safeFileReadAsText(file) {
    return new Promise((resolve, reject) => {
        if (typeof FileReader === 'undefined') {
            reject(new Error('当前环境不支持文件读取'));
            return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('文件读取失败'));
        reader.readAsText(file, 'utf-8');
    });
}

export function getCustomIconSlotPreviewHtml(assetUrl, tableName) {
    if (assetUrl) {
        return `<div class="acu-icon-preview-box has-image" style="background-image:url('${escapeAttr(assetUrl)}');"></div>`;
    }
    const iconCls = getIconForTableName(tableName);
    return `<div class="acu-icon-preview-box"><i class="fa-solid ${escapeAttr(iconCls)}"></i></div>`;
}

export function formatCandidateSubtitle(candidate) {
    return escapeHtml(candidate?.contextLabel || candidate?.tableName || '');
}

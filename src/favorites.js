/**
 * 书签置顶 + 收藏夹与自定义标签系统（通用、零模板写死）：
 * 1. 书签（fa-bookmark）：独立置顶系统，将选中条目置顶到所属表格最前面（跨端同步，不混入收藏夹）
 * 2. 收藏夹（★ 收藏此行）：保存整行内容的副本，跨聊天可用，原行删除后仍保留；支持编辑、发送到表格与自定义标签
 * 3. 与 clearLocalFrontendCache() 联动清理，全量 XSS 转义
 */

import { STORAGE_KEYS, TAB_FAVORITES } from './constants.js';
import {
    buildCharacterRefIndex,
    computeTableBadgeEligibleCols,
    formatCardTitleDisplay,
    formatDisplayHeader,
    isDiceCharPreviewEnabled,
    renderDiceCellContent,
} from './diceCompat.js';
import { getCurrentChatId } from './host.js';
import { renderCustomIconSlotHtml } from './iconPresets.js';
import { kvGetItem, kvSetItem, MAX_SYNCED_VALUE_LENGTH, registerCacheInvalidator } from './kvStore.js';
import { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } from './utils.js';

let favStoreCache = null;
let bookmarkStoreCache = null;

export function buildFavoriteKey(tableName, rowId) {
    return `${String(tableName || '').trim()}::${String(rowId ?? '').trim()}`;
}

// 书签按聊天隔离：{ version: 2, chats: { [chatId]: { updatedAt, tables: { [表名]: { [行标识]: true } } } } }
const MAX_BOOKMARK_CHATS = 20;

function readBookmarkStore() {
    if (bookmarkStoreCache) return bookmarkStoreCache;
    let parsed = null;
    try {
        const raw = kvGetItem(STORAGE_KEYS.BOOKMARKS);
        if (raw) parsed = JSON.parse(raw);
    } catch {
        parsed = null;
    }
    bookmarkStoreCache = parsed && parsed.version === 2 && parsed.chats && typeof parsed.chats === 'object'
        ? parsed
        // 旧版是不分聊天的 ["表名::row_id"] 数组，留待 adoptLegacyBookmarks 归入首个打开的聊天
        : { version: 2, chats: {}, legacy: Array.isArray(parsed) ? parsed.map(String) : [] };
    return bookmarkStoreCache;
}

function writeBookmarkStore(store) {
    const ids = Object.keys(store.chats)
        .sort((a, b) => (store.chats[b].updatedAt || 0) - (store.chats[a].updatedAt || 0));
    for (const staleId of ids.slice(MAX_BOOKMARK_CHATS)) delete store.chats[staleId];
    bookmarkStoreCache = store;
    try {
        kvSetItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify({ version: 2, chats: store.chats }));
    } catch (err) {
        console.warn('[ACU-FE] 保存书签失败:', err);
    }
}

export function clearBookmarksCacheForTests() {
    bookmarkStoreCache = null;
}

registerCacheInvalidator('bookmarks', () => {
    bookmarkStoreCache = null;
});

/** 行标识为「名称列=名称」，重新填表或恢复删除导致 row_id 变化后书签仍然有效；名称为空时才退回 row_id */
function getRowNameKey(table, row) {
    const nameCol = table.visibleColIndices?.[0] || 1;
    const name = normalizeCellValue(row.cells?.[nameCol]).trim();
    return name
        ? `${normalizeCellValue(table.headers?.[nameCol]).trim()}=${name}`
        : `row_id=${row.rowId}`;
}

/** 返回判断某行是否已加书签的函数；整表渲染时只需读取一次当前聊天的书签 */
export function createBookmarkLookup(table) {
    const marks = readBookmarkStore().chats[getCurrentChatId()]?.tables?.[table.name];
    return row => Boolean(marks && marks[getRowNameKey(table, row)]);
}

export function isRowBookmarked(table, row) {
    return createBookmarkLookup(table)(row);
}

function setBookmarks(changes) {
    const store = readBookmarkStore();
    const chatId = getCurrentChatId();
    const tables = { ...store.chats[chatId]?.tables };
    for (const { table, row, marked } of changes) {
        const marks = { ...tables[table.name] };
        if (marked) marks[getRowNameKey(table, row)] = true;
        else delete marks[getRowNameKey(table, row)];
        if (Object.keys(marks).length > 0) tables[table.name] = marks;
        else delete tables[table.name];
    }
    const chats = { ...store.chats };
    if (Object.keys(tables).length > 0) chats[chatId] = { updatedAt: Date.now(), tables };
    else delete chats[chatId];
    writeBookmarkStore({ version: 2, chats });
}

export function toggleBookmarkRow(table, row) {
    if (!table || !row) return { bookmarked: false };
    const bookmarked = !isRowBookmarked(table, row);
    setBookmarks([{ table, row, marked: bookmarked }]);
    return { bookmarked };
}

/** 旧版书签没有记录所属聊天：归入升级后首个打开的聊天，只执行一次，此后不再影响其他聊天 */
export function adoptLegacyBookmarks(tablesByName) {
    const legacy = readBookmarkStore().legacy;
    if (!legacy || legacy.length === 0) return;
    const wanted = new Set(legacy);
    const changes = [];
    for (const table of Object.values(tablesByName || {})) {
        for (const row of table.rows) {
            if (wanted.has(buildFavoriteKey(table.name, row.rowId))) changes.push({ table, row, marked: true });
        }
    }
    setBookmarks(changes);
}

/**
 * 收藏条目：{ id, chatId, tableName, rowKey, headers, cells, edited, tags, addedAt }
 * headers / cells 为收藏时可见列的完整副本。旧版条目只有 { tableName, rowId, title }，
 * 由 syncFavoritesWithTables 在所属聊天里补全内容
 */
function sanitizeFavorite(raw) {
    if (!raw || typeof raw !== 'object' || !raw.tableName) return null;
    const base = {
        id: String(raw.id || createFavoriteId()),
        tableName: String(raw.tableName),
        tags: Array.isArray(raw.tags) ? [...new Set(raw.tags.map(t => String(t).trim()).filter(Boolean))] : [],
        addedAt: Number(raw.addedAt) || Date.now(),
    };
    if (Array.isArray(raw.headers) && Array.isArray(raw.cells)) {
        return {
            ...base,
            chatId: String(raw.chatId || ''),
            rowKey: String(raw.rowKey || ''),
            headers: raw.headers.map(normalizeCellValue),
            cells: raw.headers.map((_, i) => normalizeCellValue(raw.cells[i])),
            edited: raw.edited === true,
        };
    }
    if (raw.rowId === undefined) return null;
    return { ...base, rowId: String(raw.rowId), title: String(raw.title || '未命名') };
}

function createFavoriteId() {
    return `fav_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function readFavStore() {
    if (favStoreCache) return favStoreCache;
    let parsed = null;
    try {
        const raw = kvGetItem(STORAGE_KEYS.FAVORITES);
        if (raw) parsed = JSON.parse(raw);
    } catch {
        parsed = null;
    }
    const items = (Array.isArray(parsed?.items) ? parsed.items : []).map(sanitizeFavorite).filter(Boolean);
    const savedTags = Array.isArray(parsed?.allTags)
        ? parsed.allTags.map(t => String(t).trim()).filter(Boolean)
        : [];
    favStoreCache = { items, allTags: [...new Set([...savedTags, ...items.flatMap(it => it.tags)])] };
    return favStoreCache;
}

/** 超出酒馆同步上限时拒绝写入并返回 false：超限内容只会留在本机，下次加载会被服务端的旧数据覆盖 */
function writeFavStore(next) {
    const serialized = JSON.stringify(next);
    if (serialized.length > MAX_SYNCED_VALUE_LENGTH) return false;
    favStoreCache = next;
    try {
        kvSetItem(STORAGE_KEYS.FAVORITES, serialized);
    } catch (err) {
        console.warn('[ACU-FE] 保存收藏夹失败:', err);
    }
    return true;
}

export function clearFavoritesCacheForTests() {
    favStoreCache = null;
}

registerCacheInvalidator('favorites', () => {
    favStoreCache = null;
});

export function getAllFavorites() {
    return readFavStore().items;
}

export function getAllFavoriteTags() {
    return readFavStore().allTags;
}

export function getFavorite(favId) {
    return readFavStore().items.find(it => it.id === favId) || null;
}

function captureRow(table, row) {
    const cols = table.visibleColIndices || [];
    return {
        headers: cols.map(c => normalizeCellValue(table.headers[c]).trim() || `列${c}`),
        cells: cols.map(c => normalizeCellValue(row.cells[c])),
    };
}

function findFavoriteOfRow(table, row) {
    const chatId = getCurrentChatId();
    const rowKey = getRowNameKey(table, row);
    return readFavStore().items.find(it => it.chatId === chatId && it.tableName === table.name && it.rowKey === rowKey) || null;
}

/** 收藏条目在当前聊天中对应的原行；来自其他聊天、原行已删除或改名时返回 null */
function findSourceRow(fav, tablesByName) {
    const table = fav.chatId === getCurrentChatId() ? tablesByName?.[fav.tableName] : null;
    const row = table?.rows.find(r => getRowNameKey(table, r) === fav.rowKey);
    return row ? { table, row } : null;
}

export function isRowFavorited(table, row) {
    return Boolean(findFavoriteOfRow(table, row));
}

/** @returns {{ favorited: boolean, id?: string, full?: boolean }} full 表示收藏夹已达容量上限，未能加入 */
export function toggleFavoriteRow(table, row) {
    const existing = findFavoriteOfRow(table, row);
    if (existing) {
        removeFavorite(existing.id);
        return { favorited: false, id: existing.id };
    }
    const st = readFavStore();
    const item = {
        id: createFavoriteId(),
        chatId: getCurrentChatId(),
        tableName: table.name,
        rowKey: getRowNameKey(table, row),
        ...captureRow(table, row),
        edited: false,
        tags: [],
        addedAt: Date.now(),
    };
    return writeFavStore({ ...st, items: [item, ...st.items] })
        ? { favorited: true, id: item.id }
        : { favorited: false, full: true };
}

export function removeFavorite(favId) {
    const st = readFavStore();
    writeFavStore({ ...st, items: st.items.filter(it => it.id !== favId) });
}

/** 手动编辑收藏内容；编辑过的条目不再跟随原行更新 */
export function updateFavoriteCells(favId, valuesByHeader) {
    const st = readFavStore();
    return writeFavStore({
        ...st,
        items: st.items.map(it => (it.id !== favId ? it : {
            ...it,
            cells: it.cells.map((cell, i) => (Object.hasOwn(valuesByHeader, it.headers[i]) ? normalizeCellValue(valuesByHeader[it.headers[i]]) : cell)),
            edited: true,
        })),
    });
}

/** 旧版条目没有记录所属聊天，行号与标题都对得上才认定是同一行 */
function upgradeLegacyFavorite(fav, tablesByName) {
    const table = tablesByName?.[fav.tableName];
    const row = table?.rows.find(r => String(r.rowId) === fav.rowId);
    if (!row || !table.visibleColIndices.some(c => normalizeCellValue(row.cells[c]).trim() === fav.title.trim())) return fav;
    const { rowId, title, ...rest } = fav;
    return { ...rest, chatId: getCurrentChatId(), rowKey: getRowNameKey(table, row), ...captureRow(table, row), edited: false };
}

/**
 * 让收藏内容跟上表格：补全旧版条目；followSource 时同步当前聊天内未手动编辑过的条目。
 * 切换聊天的瞬间数据库可能仍在返回上一个聊天的表格，因此 followSource 只应在数据库通知更新之后使用
 */
export function syncFavoritesWithTables(tablesByName, { followSource = false } = {}) {
    const st = readFavStore();
    let changed = false;
    const items = st.items.map(fav => {
        if (!fav.headers) {
            const upgraded = upgradeLegacyFavorite(fav, tablesByName);
            if (upgraded !== fav) changed = true;
            return upgraded;
        }
        const source = followSource && !fav.edited ? findSourceRow(fav, tablesByName) : null;
        if (!source) return fav;
        const latest = captureRow(source.table, source.row);
        if (JSON.stringify([latest.headers, latest.cells]) === JSON.stringify([fav.headers, fav.cells])) return fav;
        changed = true;
        return { ...fav, ...latest };
    });
    if (changed) writeFavStore({ ...st, items });
}

const normalizeHeaderForMatch = header => formatDisplayHeader(header).toLowerCase();

/** 当前聊天中能接收该收藏的表格，按相符列数从多到少排列；values 为目标表各列的预填内容 */
export function findTablesForFavorite(fav, tablesByName) {
    const byHeader = new Map((fav.headers || []).map((h, i) => [normalizeHeaderForMatch(h), fav.cells[i]]));
    return Object.values(tablesByName || {})
        .map(table => {
            const { headers } = captureRow(table, { cells: [] });
            const matched = headers.filter(h => byHeader.has(normalizeHeaderForMatch(h)));
            return {
                table,
                matchCount: matched.length,
                values: Object.fromEntries(matched.map(h => [h, byHeader.get(normalizeHeaderForMatch(h))])),
            };
        })
        .filter(c => c.matchCount > 0)
        .sort((a, b) => Number(b.table.name === fav.tableName) - Number(a.table.name === fav.tableName) || b.matchCount - a.matchCount);
}

export function addTagToFavorite(favId, rawTag) {
    const tag = String(rawTag ?? '').trim().slice(0, 24);
    if (!favId || !tag) return false;
    const st = readFavStore();
    let updated = false;
    const nextItems = st.items.map(it => {
        if (it.id !== favId) return it;
        if (it.tags.includes(tag)) return it;
        updated = true;
        return { ...it, tags: [...it.tags, tag] };
    });
    const nextAllTags = st.allTags.includes(tag) ? st.allTags : [...st.allTags, tag];
    if (updated || nextAllTags.length !== st.allTags.length) {
        writeFavStore({ items: nextItems, allTags: nextAllTags });
        return true;
    }
    return false;
}

export function removeTagFromFavorite(favId, rawTag) {
    const tag = String(rawTag ?? '').trim();
    if (!favId || !tag) return false;
    const st = readFavStore();
    let updated = false;
    const nextItems = st.items.map(it => {
        if (it.id !== favId) return it;
        if (!it.tags.includes(tag)) return it;
        updated = true;
        return { ...it, tags: it.tags.filter(t => t !== tag) };
    });
    if (updated) {
        writeFavStore({ ...st, items: nextItems });
    }
    return updated;
}

export function createGlobalFavoriteTag(rawTag) {
    const tag = String(rawTag ?? '').trim().slice(0, 24);
    if (!tag) return false;
    const st = readFavStore();
    if (st.allTags.includes(tag)) return false;
    writeFavStore({ ...st, allTags: [...st.allTags, tag] });
    return true;
}

export function deleteGlobalFavoriteTag(rawTag) {
    const tag = String(rawTag ?? '').trim();
    if (!tag) return false;
    const st = readFavStore();
    const nextTags = st.allTags.filter(t => t !== tag);
    const nextItems = st.items.map(it => ({
        ...it,
        tags: it.tags.filter(t => t !== tag),
    }));
    writeFavStore({ items: nextItems, allTags: nextTags });
    return true;
}

export function renameGlobalFavoriteTag(oldTag, newTag) {
    const from = String(oldTag ?? '').trim();
    const to = String(newTag ?? '').trim().slice(0, 24);
    if (!from || !to || from === to) return false;
    const st = readFavStore();
    const nextTags = [...new Set(st.allTags.map(t => (t === from ? to : t)))];
    const nextItems = st.items.map(it => ({
        ...it,
        tags: [...new Set(it.tags.map(t => (t === from ? to : t)))],
    }));
    writeFavStore({ items: nextItems, allTags: nextTags });
    return true;
}

export function renderFavoritesPanelHtml(
    tablesByName,
    {
        config = {},
        activeTag = '',
        searchTerm = '',
    } = {}
) {
    const tables = tablesByName || {};
    const items = getAllFavorites();
    const allTags = getAllFavoriteTags();
    const normalizedSearch = String(searchTerm || '').trim().toLowerCase();

    const tagCounts = new Map();
    for (const tag of allTags) tagCounts.set(tag, 0);
    for (const it of items) {
        for (const tag of it.tags) {
            tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
        }
    }

    const resolvedItems = items.map(fav => {
        const rawTitle = (fav.headers ? fav.cells[0]?.trim() : fav.title) || '未命名';
        return { fav, rawTitle, displayTitle: formatCardTitleDisplay(fav.tableName, rawTitle, config) };
    });

    const filtered = resolvedItems.filter(({ fav, displayTitle }) => {
        if (activeTag && !fav.tags.includes(activeTag)) return false;
        if (!normalizedSearch) return true;
        return [displayTitle, fav.tableName, ...fav.tags, ...(fav.cells || [])]
            .some(text => text.toLowerCase().includes(normalizedSearch));
    });

    const tagBarHtml = `
        <div class="acu-fav-tag-bar">
            <button type="button" class="acu-fav-filter-chip ${!activeTag ? 'active' : ''}" data-fav-tag="">
                <i class="fa-solid fa-star"></i> 全部 (${items.length})
            </button>
            ${[...tagCounts.entries()].map(([tag, count]) => `
                <button type="button" class="acu-fav-filter-chip ${activeTag === tag ? 'active' : ''}" data-fav-tag="${escapeAttr(tag)}">
                    <i class="fa-solid fa-tag"></i> ${escapeHtml(tag)} (${count})
                </button>
            `).join('')}
            <button type="button" class="acu-fav-filter-chip acu-fav-new-tag-btn" id="acu-btn-fav-new-tag" title="新建标签">
                <i class="fa-solid fa-plus"></i> 新建标签
            </button>
            ${activeTag ? `
                <button type="button" class="acu-fav-filter-chip acu-fav-del-tag-btn" data-del-global-tag="${escapeAttr(activeTag)}" title="删除标签「${escapeAttr(activeTag)}」">
                    <i class="fa-solid fa-trash-can"></i> 删除此标签
                </button>
            ` : ''}
        </div>
    `;

    const charRefIndex = isDiceCharPreviewEnabled(config) ? buildCharacterRefIndex(tables) : null;
    const badgeEligibleCache = new Map();
    // 同名表格仍在时按整列内容决定是否显示为气泡，与表格页保持一致；否则只看收藏自身的内容
    const getBadgeEligibility = fav => {
        const live = tables[fav.tableName];
        if (!live) {
            const cols = fav.headers.map((_, i) => i);
            const own = computeTableBadgeEligibleCols({ headers: fav.headers, visibleColIndices: cols, rows: [{ cells: fav.cells }] }, config);
            return i => (own.has(i) ? own.get(i) : null);
        }
        if (!badgeEligibleCache.has(live.name)) {
            const byCol = computeTableBadgeEligibleCols(live, config);
            badgeEligibleCache.set(live.name, new Map([...byCol].map(([c, ok]) => [normalizeCellValue(live.headers[c]).trim(), ok])));
        }
        const byHeader = badgeEligibleCache.get(live.name);
        return i => (byHeader.has(fav.headers[i]) ? byHeader.get(fav.headers[i]) : null);
    };
    const cardsHtml = filtered.length > 0
        ? filtered.map(({ fav, rawTitle, displayTitle }) => {
            const iconClass = getIconForTableName(fav.tableName);
            const customIcon = renderCustomIconSlotHtml(fav.tableName, rawTitle, { sizeClass: 'sm' });
            const hasContent = Boolean(fav.headers);
            const source = hasContent && !fav.edited ? findSourceRow(fav, tables) : null;
            const selfContext = source ? { tableName: fav.tableName, dataRowIdx: source.row.dataRowIdx } : null;
            const isBadgeEligible = hasContent ? getBadgeEligibility(fav) : null;
            const previewRowsHtml = hasContent
                ? fav.headers.map((header, i) => {
                    const val = fav.cells[i].trim();
                    if (i === 0 || !val || val === 'auto_merged') return '';
                    const rendered = renderDiceCellContent({
                        rawHeaderName: header,
                        cell: val,
                        config,
                        charRefIndex,
                        selfContext,
                        allowHideLabel: true,
                        hideInvalid: true,
                        shortBadgeEligible: isBadgeEligible(i),
                    });
                    if (!rendered.shouldRender) return '';
                    return `
                        <div class="acu-card-row ${rendered.hideLabel ? 'acu-hide-label' : ''}">
                            <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}</span></div>
                            <div class="acu-card-value">${rendered.contentHtml}</div>
                        </div>
                    `;
                }).join('')
                : '<div class="acu-empty-hint">旧版收藏未保存内容，打开所属聊天后会自动补全</div>';

            const tagsHtml = fav.tags.map(tag => `
                <span class="acu-fav-item-tag">
                    <span>${escapeHtml(tag)}</span>
                    <button type="button" class="acu-fav-tag-remove" data-fav-id="${escapeAttr(fav.id)}" data-tag="${escapeAttr(tag)}" title="移除标签">×</button>
                </span>
            `).join('');

            return `
                <div class="acu-data-card acu-fav-card" data-fav-id="${escapeAttr(fav.id)}">
                    <div class="acu-card-header acu-fav-card-header">
                        ${customIcon || `<i class="fa-solid ${escapeAttr(iconClass)} acu-fav-table-icon"></i>`}
                        <span class="acu-editable-title acu-spec-title-left" title="${escapeAttr(displayTitle)}">${escapeHtml(displayTitle)}</span>
                        ${hasContent ? `
                            <button type="button" class="acu-fav-mini-btn acu-fav-edit-btn" data-fav-id="${escapeAttr(fav.id)}" title="编辑收藏内容">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                            <button type="button" class="acu-fav-mini-btn acu-fav-send-btn" data-fav-id="${escapeAttr(fav.id)}" title="发送到当前聊天的表格">
                                <i class="fa-solid fa-paper-plane"></i>
                            </button>
                        ` : ''}
                        ${tables[fav.tableName] ? `
                            <button type="button" class="acu-fav-mini-btn acu-dash-table-link" data-table="${escapeAttr(fav.tableName)}" title="跳转到「${escapeAttr(fav.tableName)}」">
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </button>
                        ` : ''}
                        <button type="button" class="acu-fav-mini-btn acu-fav-unstar-btn" data-fav-id="${escapeAttr(fav.id)}" title="取消收藏">
                            <i class="fa-solid fa-star"></i>
                        </button>
                    </div>
                    <div class="acu-card-body view-list ${source ? 'acu-dash-preview-trigger' : ''}" ${source ? `data-tname="${escapeAttr(fav.tableName)}" data-row="${source.row.dataRowIdx}"` : ''}>
                        ${previewRowsHtml || '<div class="acu-empty-hint">无其他字段</div>'}
                    </div>
                    <div class="acu-fav-card-tags">
                        <span class="acu-fav-source-pill">${escapeHtml(fav.tableName)}</span>
                        ${tagsHtml}
                        <button type="button" class="acu-fav-add-tag-btn" data-fav-id="${escapeAttr(fav.id)}" title="为该收藏添加标签">
                            <i class="fa-solid fa-plus"></i> 标签
                        </button>
                    </div>
                </div>
            `;
        }).join('')
        : `
            <div class="acu-empty-state">
                <i class="fa-regular fa-star"></i>
                <span>${items.length === 0 ? '暂无收藏条目，点击表格卡片内容选择「收藏此行」即可加入收藏夹' : '没有符合当前标签或搜索条件的收藏'}</span>
            </div>
        `;

    const subText = activeTag
        ? `标签「${activeTag}」· ${filtered.length} / ${items.length} 条`
        : `共 ${items.length} 条收藏 · ${allTags.length} 个标签`;

    return `
        <div class="acu-panel-header">
            <div class="acu-panel-title">
                <div class="acu-title-main">
                    <i class="fa-solid fa-star"></i>
                    <span class="acu-title-text">收藏夹</span>
                </div>
                <div class="acu-title-sub">${escapeHtml(subText)}</div>
            </div>
            <div class="acu-header-actions acu-table-header-actions">
                <div class="acu-table-action-set">
                    <div class="acu-search-wrapper">
                        <i class="fa-solid fa-search acu-search-icon"></i>
                        <input type="text" class="acu-search-input" id="acu-fav-search-input" placeholder="搜索收藏或标签..." value="${escapeAttr(searchTerm || '')}" />
                    </div>
                </div>
                <div class="acu-panel-control-set">
                    <button type="button" class="acu-view-btn" id="acu-btn-refresh" title="刷新数据">
                        <i class="fa-solid fa-sync-alt"></i>
                    </button>
                    <div class="acu-height-control">
                        <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${TAB_FAVORITES}" title="拖动调整高度 (双击顶栏重置)"></i>
                    </div>
                    <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
        </div>
        ${tagBarHtml}
        <div class="acu-panel-content">
            <div class="acu-card-grid">${cardsHtml}</div>
        </div>
    `;
}

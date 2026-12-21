/**
 * 书签置顶 + 收藏夹与自定义标签系统（通用、零模板写死）：
 * 1. 书签（fa-bookmark）：独立置顶系统，将选中条目置顶到所属表格最前面（跨端同步，不混入收藏夹）
 * 2. 收藏夹（★ 收藏此行）：右键/点击单元格菜单收藏到独立收藏夹，支持实时数据同步与自定义标签筛选
 * 3. 与 clearLocalFrontendCache() 联动清理，全量 XSS 转义
 */

import { STORAGE_KEYS, TAB_FAVORITES } from './constants.js';
import {
    buildCharacterRefIndex,
    computeTableBadgeEligibleCols,
    formatCardTitleDisplay,
    isDiceCharPreviewEnabled,
    renderDiceCellContent,
} from './diceCompat.js';
import { renderCustomIconSlotHtml } from './iconPresets.js';
import { kvGetItem, kvSetItem, registerCacheInvalidator } from './kvStore.js';
import { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } from './utils.js';

let favStoreCache = null;
let bookmarkSetCache = null;

export function buildFavoriteKey(tableName, rowId) {
    return `${String(tableName || '').trim()}::${String(rowId ?? '').trim()}`;
}

function readBookmarkSet() {
    if (bookmarkSetCache) return bookmarkSetCache;
    let parsed = null;
    try {
        const raw = kvGetItem(STORAGE_KEYS.BOOKMARKS);
        if (raw) parsed = JSON.parse(raw);
    } catch {
        parsed = null;
    }
    const list = Array.isArray(parsed)
        ? parsed.map(k => String(k || '').trim()).filter(Boolean)
        : [];
    bookmarkSetCache = new Set(list);
    return bookmarkSetCache;
}

function writeBookmarkSet(nextSet) {
    bookmarkSetCache = nextSet;
    try {
        kvSetItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify([...nextSet]));
    } catch (err) {
        console.warn('[ACU-FE] 保存书签失败:', err);
    }
}

export function clearBookmarksCacheForTests() {
    bookmarkSetCache = null;
}

registerCacheInvalidator('bookmarks', () => {
    bookmarkSetCache = null;
});

export function getBookmarkedKeys() {
    return [...readBookmarkSet()];
}

export function isRowBookmarked(tableName, rowId) {
    const key = buildFavoriteKey(tableName, rowId);
    return readBookmarkSet().has(key);
}

export function toggleBookmarkRow(tableName, rowId) {
    const tName = String(tableName || '').trim();
    const rId = String(rowId ?? '').trim();
    if (!tName || !rId) return { bookmarked: false };
    const key = buildFavoriteKey(tName, rId);
    const next = new Set(readBookmarkSet());
    if (next.has(key)) {
        next.delete(key);
        writeBookmarkSet(next);
        return { bookmarked: false, key };
    }
    next.add(key);
    writeBookmarkSet(next);
    return { bookmarked: true, key };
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
    const items = Array.isArray(parsed?.items)
        ? parsed.items
            .filter(it => it && typeof it === 'object' && it.tableName && it.rowId !== undefined)
            .map(it => ({
                id: String(it.id || buildFavoriteKey(it.tableName, it.rowId)),
                sheetKey: String(it.sheetKey || ''),
                tableName: String(it.tableName),
                rowId: String(it.rowId),
                title: String(it.title || '未命名'),
                tags: Array.isArray(it.tags) ? [...new Set(it.tags.map(t => String(t).trim()).filter(Boolean))] : [],
                addedAt: Number(it.addedAt) || Date.now(),
            }))
        : [];
    const savedTags = Array.isArray(parsed?.allTags)
        ? parsed.allTags.map(t => String(t).trim()).filter(Boolean)
        : [];
    const tagSet = new Set(savedTags);
    for (const it of items) {
        for (const t of it.tags) tagSet.add(t);
    }
    favStoreCache = { items, allTags: [...tagSet] };
    return favStoreCache;
}

function writeFavStore(next) {
    favStoreCache = next;
    try {
        kvSetItem(STORAGE_KEYS.FAVORITES, JSON.stringify(next));
    } catch (err) {
        console.warn('[ACU-FE] 保存收藏夹失败:', err);
    }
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

export function isRowFavorited(tableName, rowId) {
    const id = buildFavoriteKey(tableName, rowId);
    return readFavStore().items.some(it => it.id === id);
}

export function toggleFavoriteRow({ sheetKey = '', tableName, rowId, title = '' }) {
    const tName = String(tableName || '').trim();
    const rId = String(rowId ?? '').trim();
    if (!tName || !rId) return { favorited: false };
    const id = buildFavoriteKey(tName, rId);
    const st = readFavStore();
    const exists = st.items.some(it => it.id === id);
    if (exists) {
        writeFavStore({
            ...st,
            items: st.items.filter(it => it.id !== id),
        });
        return { favorited: false, id };
    }
    const nextItem = {
        id,
        sheetKey: String(sheetKey || ''),
        tableName: tName,
        rowId: rId,
        title: String(title || '未命名').trim() || '未命名',
        tags: [],
        addedAt: Date.now(),
    };
    writeFavStore({
        ...st,
        items: [nextItem, ...st.items],
    });
    return { favorited: true, id, item: nextItem };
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
        const table = tables[fav.tableName] || null;
        const row = table ? table.rows.find(r => String(r.rowId) === String(fav.rowId)) : null;
        const titleCol = table?.visibleColIndices?.[0] || 1;
        const rawTitle = row ? (normalizeCellValue(row.cells?.[titleCol]).trim() || fav.title) : fav.title;
        const displayTitle = formatCardTitleDisplay(fav.tableName, rawTitle, config);
        return { fav, table, row, titleCol, rawTitle, displayTitle };
    });

    const filtered = resolvedItems.filter(({ fav, table, row, displayTitle }) => {
        if (activeTag && !fav.tags.includes(activeTag)) return false;
        if (!normalizedSearch) return true;
        if (displayTitle.toLowerCase().includes(normalizedSearch)) return true;
        if (fav.tableName.toLowerCase().includes(normalizedSearch)) return true;
        if (fav.tags.some(t => t.toLowerCase().includes(normalizedSearch))) return true;
        if (table && row) {
            return (table.visibleColIndices || []).some(cIdx =>
                normalizeCellValue(row.cells?.[cIdx]).toLowerCase().includes(normalizedSearch)
            );
        }
        return false;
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
    const getTableBadgeCols = tbl => {
        if (!tbl) return null;
        if (!badgeEligibleCache.has(tbl.name)) {
            badgeEligibleCache.set(tbl.name, computeTableBadgeEligibleCols(tbl, config));
        }
        return badgeEligibleCache.get(tbl.name);
    };
    const cardsHtml = filtered.length > 0
        ? filtered.map(({ fav, table, row, titleCol, rawTitle, displayTitle }) => {
            const iconClass = getIconForTableName(fav.tableName);
            const customIcon = renderCustomIconSlotHtml(fav.tableName, rawTitle, { sizeClass: 'sm' });
            const selfContext = row ? { tableName: fav.tableName, dataRowIdx: row.dataRowIdx } : null;
            let previewRowsHtml = '';
            if (table && row) {
                const headers = table.headers || [];
                const bodyCols = (table.visibleColIndices || []).filter(c => c !== titleCol).slice(0, 5);
                const badgeEligibleCols = getTableBadgeCols(table);
                previewRowsHtml = bodyCols.map(cIdx => {
                    const val = normalizeCellValue(row.cells?.[cIdx]).trim();
                    if (!val || val === 'auto_merged') return '';
                    const rendered = renderDiceCellContent({
                        rawHeaderName: normalizeCellValue(headers[cIdx]) || `列${cIdx}`,
                        cell: val,
                        config,
                        charRefIndex,
                        selfContext,
                        allowHideLabel: true,
                        hideInvalid: true,
                        shortBadgeEligible: badgeEligibleCols && badgeEligibleCols.has(cIdx) ? badgeEligibleCols.get(cIdx) : null,
                    });
                    if (!rendered.shouldRender) return '';
                    return `
                        <div class="acu-card-row ${rendered.hideLabel ? 'acu-hide-label' : ''}">
                            <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}</span></div>
                            <div class="acu-card-value">${rendered.contentHtml}</div>
                        </div>
                    `;
                }).filter(Boolean).join('');
            } else {
                previewRowsHtml = '<div class="acu-empty-hint">该条目当前聊天中不存在或已被删除</div>';
            }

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
                        <span class="acu-fav-source-pill">${escapeHtml(fav.tableName)}</span>
                        ${table ? `
                            <button type="button" class="acu-fav-mini-btn acu-dash-table-link" data-table="${escapeAttr(fav.tableName)}" title="跳转到「${escapeAttr(fav.tableName)}」">
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </button>
                        ` : ''}
                        <button type="button" class="acu-fav-mini-btn acu-fav-unstar-btn" data-tname="${escapeAttr(fav.tableName)}" data-rowid="${escapeAttr(fav.rowId)}" title="取消收藏">
                            <i class="fa-solid fa-star"></i>
                        </button>
                    </div>
                    <div class="acu-card-body view-list ${table && row ? 'acu-dash-preview-trigger' : ''}" ${table && row ? `data-tname="${escapeAttr(fav.tableName)}" data-row="${row.dataRowIdx}"` : ''}>
                        ${previewRowsHtml || '<div class="acu-empty-hint">无其他字段</div>'}
                    </div>
                    <div class="acu-fav-card-tags">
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

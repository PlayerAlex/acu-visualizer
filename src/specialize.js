/**
 * 独立表格特化系统（通用、零模板写死、全量用户可自定义）：
 * 1. 内置 5 套通用特化页面（选项列表 / 纪要时间线 / 任务备忘清单 / 物品图鉴格 / 人物档案卡）及内置匹配关键词
 *    - 默认仅开启「选项列表」，所有内置特化均支持自定义关键词、名称、图标与列映射规则
 * 2. 支持用户自由新建、编辑、删除、导入与导出多套「自定义特化模板」（5 种通用视觉骨架 + 标题/胶囊/副标题/隐藏列关键词 + 单双列与顶标样式）
 * 3. 支持按表单独覆盖指定特化视图（或强制回退默认卡片）
 * 4. 所有特化页面完整保留 CRUD（点击单元格菜单、新增行、多选删除、表锁、正/倒序、搜索、分页、Diff 高亮、书签与骰子显示兼容）
 */

import { SPECIALIZATION_DEFS } from './constants.js';
import { isCellLocked, isRowLocked } from './data.js';
import {
    buildCharacterRefIndex,
    formatCardTitleDisplay,
    isDiceCharPreviewEnabled,
    renderDiceCellContent,
} from './diceCompat.js';
import { isRowFavorited } from './favorites.js';
import { renderCustomIconSlotHtml } from './iconPresets.js';
import {
    escapeAttr,
    escapeHtml,
    escapeHtmlWithLineBreaks,
    getIconForTableName,
    normalizeCellValue,
    normalizeDisplayNewlines,
} from './utils.js';

export const CUSTOM_SPEC_ID_PREFIX = 'custom_';
export const SPEC_SCHEMA_VERSION = 1;

export const SPEC_BASE_LAYOUTS = [
    { id: 'card', name: '自定义信息卡' },
    { id: 'timeline', name: '纪要时间线' },
    { id: 'checklist', name: '任务备忘清单' },
    { id: 'catalog', name: '物品图鉴格' },
    { id: 'option', name: '选项列表' },
];

export const SPEC_ICON_PRESETS = [
    'fa-wand-magic-sparkles',
    'fa-list-check',
    'fa-scroll',
    'fa-clipboard-check',
    'fa-box-open',
    'fa-id-card',
    'fa-map-location-dot',
    'fa-users',
    'fa-heart',
    'fa-shield-halved',
    'fa-book-open',
    'fa-gem',
    'fa-crown',
    'fa-compass',
    'fa-clock',
    'fa-star',
    'fa-tags',
    'fa-bolt',
];

const VALID_BUILTIN_IDS = new Set(SPECIALIZATION_DEFS.map(d => d.id));
const VALID_BASE_LAYOUTS = new Set(SPEC_BASE_LAYOUTS.map(d => d.id));
const SPEC_DEF_BY_ID = new Map(SPECIALIZATION_DEFS.map(d => [d.id, d]));

export function parseKeywordInput(raw) {
    if (Array.isArray(raw)) {
        return raw.map(s => String(s ?? '').trim()).filter(Boolean);
    }
    return String(raw ?? '')
        .split(/[,，;；、\n]+/)
        .map(s => s.trim())
        .filter(Boolean);
}

function sanitizeIconClass(raw, fallback = 'fa-wand-magic-sparkles') {
    const cleaned = String(raw || '').trim().replace(/^fa-solid\s+/i, '');
    return /^fa-[a-z0-9-]+$/i.test(cleaned) ? cleaned : fallback;
}

function sanitizeMapping(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const bodyStyle = src.bodyStyle === 'grid' ? 'grid' : 'list';
    const validHeaders = new Set(['auto', 'icon', 'avatar', 'index', 'none']);
    const headerStyle = validHeaders.has(src.headerStyle) ? src.headerStyle : 'auto';
    return {
        titleCols: parseKeywordInput(src.titleCols || []),
        badgeCols: parseKeywordInput(src.badgeCols || []),
        subtitleCols: parseKeywordInput(src.subtitleCols || []),
        hiddenCols: parseKeywordInput(src.hiddenCols || []),
        bodyStyle,
        headerStyle,
    };
}

function hasCustomMapping(mapping) {
    if (!mapping || typeof mapping !== 'object') return false;
    return (
        (mapping.titleCols && mapping.titleCols.length > 0)
        || (mapping.badgeCols && mapping.badgeCols.length > 0)
        || (mapping.subtitleCols && mapping.subtitleCols.length > 0)
        || (mapping.hiddenCols && mapping.hiddenCols.length > 0)
        || mapping.bodyStyle === 'grid'
        || (mapping.headerStyle && mapping.headerStyle !== 'auto')
    );
}

function sanitizeCustomTemplate(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const rawId = String(raw.id || '').trim();
    const id = rawId.startsWith(CUSTOM_SPEC_ID_PREFIX) && /^custom_[a-z0-9_-]{3,40}$/i.test(rawId)
        ? rawId
        : `${CUSTOM_SPEC_ID_PREFIX}${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const name = String(raw.name || '').trim().slice(0, 28);
    if (!name) return null;
    const baseLayout = VALID_BASE_LAYOUTS.has(raw.baseLayout) ? raw.baseLayout : 'card';
    return {
        id,
        name,
        icon: sanitizeIconClass(raw.icon, 'fa-wand-magic-sparkles'),
        enabled: raw.enabled !== false,
        keywords: parseKeywordInput(raw.keywords || []),
        baseLayout,
        mapping: sanitizeMapping(raw.mapping),
        isCustom: true,
    };
}

export function getNormalizedSpecializations(config) {
    const raw = config && typeof config.specializations === 'object' && config.specializations
        ? config.specializations
        : {};
    const rawRules = raw.rules && typeof raw.rules === 'object' ? raw.rules : {};
    const rules = {};

    for (const def of SPECIALIZATION_DEFS) {
        const savedRule = rawRules[def.id];
        const enabled = savedRule && typeof savedRule.enabled === 'boolean'
            ? savedRule.enabled
            : def.defaultEnabled;
        const keywords = savedRule && Array.isArray(savedRule.keywords)
            ? parseKeywordInput(savedRule.keywords)
            : [...def.defaultKeywords];
        const customName = savedRule && typeof savedRule.name === 'string' && savedRule.name.trim()
            ? savedRule.name.trim().slice(0, 28)
            : '';
        const customIcon = savedRule && typeof savedRule.icon === 'string' && savedRule.icon.trim()
            ? sanitizeIconClass(savedRule.icon, def.icon)
            : '';
        const mapping = savedRule && savedRule.mapping ? sanitizeMapping(savedRule.mapping) : sanitizeMapping(null);
        const ruleObj = { enabled, keywords };
        if (customName && customName !== def.name) ruleObj.name = customName;
        if (customIcon && customIcon !== def.icon) ruleObj.icon = customIcon;
        if (hasCustomMapping(mapping)) ruleObj.mapping = mapping;
        rules[def.id] = ruleObj;
    }

    const customTemplates = [];
    const customIdSet = new Set();
    if (Array.isArray(raw.customTemplates)) {
        for (const item of raw.customTemplates) {
            const clean = sanitizeCustomTemplate(item);
            if (!clean || customIdSet.has(clean.id)) continue;
            customIdSet.add(clean.id);
            customTemplates.push(clean);
        }
    }

    const rawOverrides = raw.tableOverrides && typeof raw.tableOverrides === 'object' ? raw.tableOverrides : {};
    const tableOverrides = {};
    for (const [tName, specId] of Object.entries(rawOverrides)) {
        const cleanName = String(tName || '').trim();
        if (!cleanName) continue;
        if (specId === 'default' || VALID_BUILTIN_IDS.has(specId) || customIdSet.has(specId)) {
            tableOverrides[cleanName] = specId;
        }
    }

    return { rules, customTemplates, tableOverrides };
}

export function getAllSpecializationDefs(config = null) {
    const { rules, customTemplates } = getNormalizedSpecializations(config);
    const builtins = SPECIALIZATION_DEFS.map(def => {
        const r = rules[def.id] || {};
        return {
            id: def.id,
            name: r.name || def.name,
            defaultName: def.name,
            icon: r.icon || def.icon,
            defaultIcon: def.icon,
            baseLayout: def.id === 'character' ? 'character' : def.id,
            enabled: Boolean(r.enabled),
            keywords: r.keywords || [...def.defaultKeywords],
            mapping: sanitizeMapping(r.mapping),
            isCustom: false,
        };
    });
    return [...customTemplates, ...builtins];
}

export function getSpecializationDef(specId, config = null) {
    const id = String(specId || '').trim();
    if (!id) return null;
    if (config) {
        const found = getAllSpecializationDefs(config).find(d => d.id === id);
        if (found) return found;
    }
    const builtin = SPEC_DEF_BY_ID.get(id);
    if (!builtin) return null;
    return {
        ...builtin,
        baseLayout: builtin.id === 'character' ? 'character' : builtin.id,
        mapping: sanitizeMapping(null),
        isCustom: false,
    };
}

/**
 * 新增或更新特化规则（支持新建自定义模板、编辑自定义模板、或自定义覆盖内置模板的列名映射/图标/名称）
 */
export function upsertSpecializationConfig(config, draft, editingId = null) {
    const specs = getNormalizedSpecializations(config);
    const cleanName = String(draft?.name || '').trim().slice(0, 28);
    if (!cleanName) return { ok: false, message: '请输入特化名称' };

    const targetId = String(editingId || '').trim();
    const mapping = sanitizeMapping(draft?.mapping);
    const keywords = parseKeywordInput(draft?.keywords || []);

    if (VALID_BUILTIN_IDS.has(targetId)) {
        const builtin = SPEC_DEF_BY_ID.get(targetId);
        const prev = specs.rules[targetId] || { enabled: builtin.defaultEnabled, keywords: [...builtin.defaultKeywords] };
        const nextRule = {
            enabled: typeof draft?.enabled === 'boolean' ? draft.enabled : prev.enabled,
            keywords,
        };
        if (cleanName !== builtin.name) nextRule.name = cleanName;
        const nextIcon = sanitizeIconClass(draft?.icon, builtin.icon);
        if (nextIcon !== builtin.icon) nextRule.icon = nextIcon;
        if (hasCustomMapping(mapping)) nextRule.mapping = mapping;
        specs.rules[targetId] = nextRule;
        return { ok: true, id: targetId, specializations: specs, isCustom: false };
    }

    const customId = targetId.startsWith(CUSTOM_SPEC_ID_PREFIX)
        ? targetId
        : `${CUSTOM_SPEC_ID_PREFIX}${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const entry = sanitizeCustomTemplate({
        id: customId,
        name: cleanName,
        icon: draft?.icon,
        enabled: draft?.enabled !== false,
        keywords,
        baseLayout: draft?.baseLayout || 'card',
        mapping,
    });
    if (!entry) return { ok: false, message: '特化模板数据无效' };

    const idx = specs.customTemplates.findIndex(t => t.id === customId);
    if (idx >= 0) specs.customTemplates[idx] = entry;
    else specs.customTemplates.unshift(entry);
    return { ok: true, id: entry.id, template: entry, specializations: specs, isCustom: true };
}

export function deleteCustomSpecialization(config, customId) {
    const id = String(customId || '').trim();
    const specs = getNormalizedSpecializations(config);
    const before = specs.customTemplates.length;
    specs.customTemplates = specs.customTemplates.filter(t => t.id !== id);
    if (specs.customTemplates.length === before) return { deleted: false, specializations: specs };
    for (const [tName, assigned] of Object.entries(specs.tableOverrides)) {
        if (assigned === id) delete specs.tableOverrides[tName];
    }
    return { deleted: true, specializations: specs };
}

export function exportSpecializationsData(config) {
    const specs = getNormalizedSpecializations(config);
    return {
        format: 'acu-visualizer-specializations',
        schemaVersion: SPEC_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        specializations: specs,
    };
}

export function importSpecializationsData(config, payload) {
    const rawSpecs = payload?.specializations && typeof payload.specializations === 'object'
        ? payload.specializations
        : (payload && typeof payload === 'object' && (payload.rules || payload.customTemplates || payload.tableOverrides) ? payload : null);
    if (!rawSpecs) throw new Error('无效的特化配置 JSON 文件');
    const current = getNormalizedSpecializations(config);
    const incoming = getNormalizedSpecializations({ specializations: rawSpecs });
    const byId = new Map(current.customTemplates.map(t => [t.id, t]));
    for (const tpl of incoming.customTemplates) {
        byId.set(tpl.id, tpl);
    }
    const merged = {
        rules: incoming.rules,
        customTemplates: [...byId.values()],
        tableOverrides: { ...current.tableOverrides, ...incoming.tableOverrides },
    };
    return {
        specializations: merged,
        customCount: incoming.customTemplates.length,
    };
}

/**
 * 仅按自定义/内置关键词规则自动匹配特化类型（不含按表手动覆盖）
 * 优先级：已启用的自定义特化模板 > 已启用的内置特化规则 > 'default'
 */
export function matchSpecializationByKeywords(tableName, config) {
    const name = String(tableName || '').trim();
    if (!name) return 'default';
    const lowerName = name.toLowerCase();
    const { rules, customTemplates } = getNormalizedSpecializations(config);

    // 1. 用户自定义特化模板优先
    for (const tpl of customTemplates) {
        if (!tpl.enabled || !Array.isArray(tpl.keywords) || tpl.keywords.length === 0) continue;
        if (tpl.keywords.some(kw => kw && lowerName.includes(kw.toLowerCase()))) {
            return tpl.id;
        }
    }

    // 2. 内置关键词规则（兼容旧版 optionTable 配置）
    const legacyOpt = typeof config?.optionTable === 'string' ? config.optionTable.trim() : 'auto';
    for (const def of SPECIALIZATION_DEFS) {
        const rule = rules[def.id];
        if (!rule || !rule.enabled) continue;
        if (def.id === 'option' && legacyOpt && legacyOpt !== 'auto') {
            if (legacyOpt === 'none') continue;
            if (name === legacyOpt) return 'option';
            continue;
        }
        if (rule.keywords.some(kw => kw && lowerName.includes(kw.toLowerCase()))) {
            return def.id;
        }
    }
    return 'default';
}

/**
 * 解析单张表的最终特化视图类型：
 * 优先级：按表手动指定 (tableOverrides) > 关键词规则自动匹配 > 默认卡片 ('default')
 */
export function resolveTableSpecialization(tableName, config) {
    const name = String(tableName || '').trim();
    if (!name) return 'default';
    const { tableOverrides } = getNormalizedSpecializations(config);
    if (Object.prototype.hasOwnProperty.call(tableOverrides, name)) {
        return tableOverrides[name];
    }
    return matchSpecializationByKeywords(name, config);
}

export function isTableOptionSpecialized(tableName, config) {
    const specId = resolveTableSpecialization(tableName, config);
    if (specId === 'option') return true;
    const def = getSpecializationDef(specId, config);
    return Boolean(def && def.baseLayout === 'option');
}

export function resolveSpecializedOptionTables(tablesByName, orderedNames, config) {
    const tables = tablesByName || {};
    const names = Array.isArray(orderedNames) && orderedNames.length > 0 ? orderedNames : Object.keys(tables);
    const result = [];
    for (const name of names) {
        if (tables[name] && isTableOptionSpecialized(name, config)) {
            result.push(tables[name]);
        }
    }
    return result;
}

export function createDefaultSpecializationsClone() {
    return {
        rules: Object.fromEntries(
            SPECIALIZATION_DEFS.map(def => [
                def.id,
                { enabled: def.defaultEnabled, keywords: [...def.defaultKeywords] },
            ])
        ),
        customTemplates: [],
        tableOverrides: {},
    };
}

function headerMatchesKeywords(headerText, keywords) {
    if (!Array.isArray(keywords) || keywords.length === 0) return false;
    const lower = String(headerText || '').trim().toLowerCase();
    if (!lower) return false;
    return keywords.some(kw => kw && lower.includes(String(kw).toLowerCase()));
}

function findColByKeywordsOrPattern(headers, visibleCols, keywords, fallbackPattern, excludeSet = null) {
    if (Array.isArray(keywords) && keywords.length > 0) {
        for (const cIdx of visibleCols) {
            if (excludeSet && excludeSet.has(cIdx)) continue;
            const h = normalizeCellValue(headers[cIdx]).trim();
            if (h && headerMatchesKeywords(h, keywords)) return cIdx;
        }
    }
    if (fallbackPattern) {
        for (const cIdx of visibleCols) {
            if (excludeSet && excludeSet.has(cIdx)) continue;
            const h = normalizeCellValue(headers[cIdx]).trim();
            if (h && fallbackPattern.test(h)) return cIdx;
        }
    }
    return -1;
}

function findColsByKeywordsOrPattern(headers, visibleCols, keywords, fallbackPattern, excludeSet, maxCount = 4) {
    const matched = [];
    const seen = new Set();
    if (Array.isArray(keywords) && keywords.length > 0) {
        for (const cIdx of visibleCols) {
            if (excludeSet && excludeSet.has(cIdx)) continue;
            const h = normalizeCellValue(headers[cIdx]).trim();
            if (h && headerMatchesKeywords(h, keywords) && !seen.has(cIdx)) {
                seen.add(cIdx);
                matched.push(cIdx);
                if (matched.length >= maxCount) return matched;
            }
        }
        return matched;
    }
    if (fallbackPattern) {
        for (const cIdx of visibleCols) {
            if (excludeSet && excludeSet.has(cIdx)) continue;
            const h = normalizeCellValue(headers[cIdx]).trim();
            if (h && fallbackPattern.test(h) && !seen.has(cIdx)) {
                seen.add(cIdx);
                matched.push(cIdx);
                if (matched.length >= maxCount) break;
            }
        }
    }
    return matched;
}

function buildCellAttrs(table, row, cIdx) {
    return `data-key="${escapeAttr(table.key)}" data-tname="${escapeAttr(table.name)}" data-row="${row.dataRowIdx}" data-rowid="${escapeAttr(row.rowId)}" data-col="${cIdx}"`;
}

function isCellHighlighted(table, row, cIdx, state, config, isRowNew) {
    return Boolean(
        config.highlightNew && (
            isRowNew || state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)
        )
    );
}

function renderStandardFieldRows(table, row, colIndices, state, config, charRefIndex, isRowNew, rowLocked, isGridMode = false) {
    const headers = table.headers || [];
    const selfContext = { tableName: table.name, dataRowIdx: row.dataRowIdx };
    const prepared = [];

    for (const cIdx of colIndices) {
        const rawHeaderName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
        const cellText = normalizeCellValue(row.cells[cIdx]);
        const trimmed = cellText.trim();
        if (trimmed === 'auto_merged') continue;
        const rendered = renderDiceCellContent({
            rawHeaderName,
            cell: cellText,
            config,
            charRefIndex,
            selfContext,
            allowHideLabel: true,
            hideInvalid: true,
        });
        if (!rendered.shouldRender) continue;
        const hasBreak = normalizeDisplayNewlines(trimmed).includes('\n');
        const isFullWidth = rendered.hideLabel || rendered.isRichBlock || trimmed.length > 42 || hasBreak;
        prepared.push({ cIdx, rendered, isFullWidth });
    }

    const rows = [];
    let gridColCount = 0;
    for (let i = 0; i < prepared.length; i++) {
        const { cIdx, rendered, isFullWidth } = prepared[i];
        const cellLocked = isCellLocked(table, row.dataRowIdx, cIdx);
        const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
        const lockedCls = cellLocked && !rowLocked ? 'acu-cell-locked' : '';
        const lockTag = (cellLocked || rowLocked) ? '<i class="fa-solid fa-lock acu-lock-icon" title="已锁定"></i>' : '';
        const hideLabelCls = rendered.hideLabel ? 'acu-hide-label' : '';
        let spanFull = false;
        if (isGridMode) {
            if (isFullWidth) {
                spanFull = true;
                gridColCount = 0;
            } else {
                gridColCount++;
                const nextItem = prepared[i + 1];
                if (gridColCount % 2 === 1 && (!nextItem || nextItem.isFullWidth)) {
                    spanFull = true;
                    gridColCount = 0;
                }
            }
        }
        rows.push(`
            <div class="acu-card-row acu-cell ${spanFull ? 'acu-grid-span-full' : ''} ${hideLabelCls} ${lockedCls}" ${buildCellAttrs(table, row, cIdx)}>
                <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}${lockTag}</span></div>
                <div class="acu-card-value ${hlCls}">${rendered.contentHtml}</div>
            </div>
        `);
    }
    return rows.join('');
}

function renderBookmarkButton(table, row, titleText) {
    const isFav = isRowFavorited(table.name, row.rowId);
    return `
        <button type="button" class="acu-bookmark-btn ${isFav ? 'bookmarked' : ''}"
                data-sheet-key="${escapeAttr(table.key)}"
                data-tname="${escapeAttr(table.name)}"
                data-rowid="${escapeAttr(row.rowId)}"
                data-title="${escapeAttr(titleText || '未命名')}"
                title="${isFav ? '取消书签' : '添加书签'}">
            <i class="fa-${isFav ? 'solid' : 'regular'} fa-bookmark"></i>
        </button>
    `;
}

function renderMultiSelectBox(table, row, state) {
    if (!state.isMultiSelectMode) return '';
    const deleteKey = `${table.key}::${row.rowId}`;
    const isPendingDelete = state.pendingDeletes.has(deleteKey);
    return `
        <input type="checkbox" class="acu-card-checkbox"
               data-delete-key="${escapeAttr(deleteKey)}"
               data-sheet-key="${escapeAttr(table.key)}"
               data-row-id="${escapeAttr(row.rowId)}"
               data-tname="${escapeAttr(table.name)}"
               ${isPendingDelete ? 'checked' : ''} />
    `;
}

function renderHeaderLeadingBadge(table, rawTitle, displayTitle, realIndex, headerStyle, fallbackIcon) {
    if (headerStyle === 'none') return '';
    if (headerStyle === 'index') {
        return `<span class="acu-card-index">#${realIndex + 1}</span>`;
    }
    if (headerStyle === 'avatar') {
        const ch = Array.from(displayTitle || rawTitle || '?')[0] || '?';
        return renderCustomIconSlotHtml(table.name, rawTitle, {
            sizeClass: 'avatar',
            fallbackHtml: `<span class="acu-spec-avatar">${escapeHtml(ch)}</span>`,
        });
    }
    return renderCustomIconSlotHtml(table.name, rawTitle, {
        sizeClass: 'sm',
        fallbackHtml: `<span class="acu-spec-catalog-icon"><i class="fa-solid ${escapeAttr(fallbackIcon)}"></i></span>`,
    });
}

/**
 * 渲染通用或自定义特化数据区 HTML（timeline / checklist / catalog / character / card）
 * 返回 null 时由调用方回退默认卡片渲染
 */
export function renderSpecializedRowsHtml(specId, table, slicedRows, state, config) {
    if (!specId || specId === 'default' || specId === 'option') return null;

    const specDef = getSpecializationDef(specId, config);
    if (!specDef) return null;
    const layout = specDef.baseLayout || specId;
    if (layout === 'option') return null;

    const mapping = sanitizeMapping(specDef.mapping);
    const headers = table.headers || [];
    const rawVisibleCols = table.visibleColIndices || [];
    const visibleCols = mapping.hiddenCols.length > 0
        ? rawVisibleCols.filter(cIdx => !headerMatchesKeywords(normalizeCellValue(headers[cIdx]), mapping.hiddenCols))
        : rawVisibleCols;
    if (visibleCols.length === 0) return null;

    const charRefIndex = isDiceCharPreviewEnabled(config) ? buildCharacterRefIndex(state.regularTables) : null;
    const attrTableName = escapeAttr(table.name);
    const iconClass = specDef.icon || getIconForTableName(table.name);
    const isGridBody = mapping.bodyStyle === 'grid';
    const bodyViewCls = isGridBody ? 'view-grid' : 'view-list';

    // ===== 1. 纪要时间线 (timeline) =====
    if (layout === 'timeline') {
        const used = new Set();
        const headlineCol = findColByKeywordsOrPattern(
            headers,
            visibleCols,
            mapping.titleCols,
            /概览|标题|摘要|事件名|主题|title|summary/i,
            used
        );
        if (headlineCol > 0) used.add(headlineCol);

        let metaCols = [];
        if (mapping.badgeCols.length > 0) {
            metaCols = findColsByKeywordsOrPattern(headers, visibleCols, mapping.badgeCols, null, used, 4);
            metaCols.forEach(c => used.add(c));
        } else {
            const codeCol = findColByKeywordsOrPattern(headers, visibleCols, null, /编码|索引|编号|am码|am_code|序号/i, used);
            if (codeCol > 0) { used.add(codeCol); metaCols.push(codeCol); }
            const timeCol = findColByKeywordsOrPattern(headers, visibleCols, null, /时间|日期|跨度|年份|纪元|发生|date|time/i, used);
            if (timeCol > 0) { used.add(timeCol); metaCols.push(timeCol); }
            const tagCol = findColByKeywordsOrPattern(headers, visibleCols, null, /写作|作者|角色|人物|类型|分类|标签|author|type|tag/i, used);
            if (tagCol > 0) { used.add(tagCol); metaCols.push(tagCol); }
        }

        const quoteCol = findColByKeywordsOrPattern(
            headers,
            visibleCols,
            mapping.subtitleCols,
            /对话|台词|摘录|引语|quote|dialogue/i,
            used
        );
        if (quoteCol > 0) used.add(quoteCol);
        const bodyCols = visibleCols.filter(c => !used.has(c));

        const itemsHtml = slicedRows.map(({ row }) => {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const selfContext = { tableName: table.name, dataRowIdx: realIndex };

            const metaPills = [];
            metaCols.forEach((cIdx, idx) => {
                if (cIdx <= 0) return;
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged') return;
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                const pillCls = idx === 0 ? 'acu-spec-pill-accent' : 'acu-spec-pill';
                const rendered = renderDiceCellContent({
                    rawHeaderName: normalizeCellValue(headers[cIdx]) || '',
                    cell: val,
                    config,
                    charRefIndex,
                    selfContext,
                    allowHideLabel: false,
                    hideInvalid: true,
                });
                if (!rendered.shouldRender) return;
                metaPills.push(`<span class="acu-cell ${pillCls} ${hlCls}" ${buildCellAttrs(table, row, cIdx)} title="${escapeAttr(rendered.headerName)}">${rendered.contentHtml}</span>`);
            });
            if (metaPills.length === 0) {
                metaPills.push(`<span class="acu-spec-pill-accent">#${realIndex + 1}</span>`);
            }

            let headlineHtml = '';
            if (headlineCol > 0) {
                const hVal = normalizeCellValue(row.cells[headlineCol]).trim();
                if (hVal && hVal !== 'auto_merged') {
                    const hlCls = isCellHighlighted(table, row, headlineCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    headlineHtml = `<div class="acu-cell acu-spec-tl-headline ${hlCls}" ${buildCellAttrs(table, row, headlineCol)}>${escapeHtmlWithLineBreaks(hVal)}</div>`;
                }
            }

            const bodyHtml = bodyCols.map(cIdx => {
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged') return '';
                const rendered = renderDiceCellContent({
                    rawHeaderName: normalizeCellValue(headers[cIdx]) || `列${cIdx}`,
                    cell: val,
                    config,
                    charRefIndex,
                    selfContext,
                    allowHideLabel: false,
                    hideInvalid: true,
                });
                if (!rendered.shouldRender) return '';
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                return `
                    <div class="acu-cell acu-spec-tl-body-block ${hlCls}" ${buildCellAttrs(table, row, cIdx)}>
                        ${bodyCols.length > 1 ? `<span class="acu-spec-inline-label">${escapeHtml(rendered.headerName)}：</span>` : ''}
                        <span class="acu-spec-tl-text">${rendered.contentHtml}</span>
                    </div>
                `;
            }).join('');

            let quoteHtml = '';
            if (quoteCol > 0) {
                const qVal = normalizeCellValue(row.cells[quoteCol]).trim();
                if (qVal && qVal !== 'auto_merged' && qVal !== '无' && qVal !== '暂无') {
                    const hlCls = isCellHighlighted(table, row, quoteCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    quoteHtml = `<div class="acu-cell acu-spec-tl-quote ${hlCls}" ${buildCellAttrs(table, row, quoteCol)}><i class="fa-solid fa-quote-left"></i><span>${escapeHtmlWithLineBreaks(qVal)}</span></div>`;
                }
            }

            return `
                <div class="acu-spec-tl-item">
                    <div class="acu-spec-tl-rail"><span class="acu-spec-tl-dot ${isRowNew ? 'is-new' : ''}"></span></div>
                    <div class="acu-spec-tl-card acu-data-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                        ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                        <div class="acu-spec-tl-header">
                            <div class="acu-spec-meta-row">
                                ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                                ${metaPills.join('')}
                            </div>
                            <div style="display:inline-flex; align-items:center; gap:6px; flex-shrink:0;">
                                ${renderBookmarkButton(table, row, (headlineCol > 0 && normalizeCellValue(row.cells[headlineCol]).trim()) || normalizeCellValue(row.cells[visibleCols[0] || 1]).trim() || `#${realIndex + 1}`)}
                                ${renderMultiSelectBox(table, row, state)}
                            </div>
                        </div>
                        ${headlineHtml}
                        <div class="acu-spec-tl-body">${bodyHtml || '<div class="acu-empty-hint">暂无记录</div>'}</div>
                        ${quoteHtml}
                    </div>
                </div>
            `;
        }).join('');

        return `<div class="acu-spec-timeline-list">${itemsHtml}</div>`;
    }

    // ===== 2. 任务备忘清单 (checklist) =====
    if (layout === 'checklist') {
        const used = new Set();
        const foundTitle = findColByKeywordsOrPattern(
            headers,
            visibleCols,
            mapping.titleCols,
            /标题|名称|任务|目标|事项|走向|title|name|quest|task/i,
            used
        );
        const titleCol = foundTitle > 0 ? foundTitle : (visibleCols[0] || 1);
        used.add(titleCol);
        const statusCol = findColByKeywordsOrPattern(headers, visibleCols, null, /状态|进度|完成|阶段|status|state/i, used);
        if (statusCol > 0) used.add(statusCol);

        let extraBadges = [];
        if (mapping.badgeCols.length > 0) {
            extraBadges = findColsByKeywordsOrPattern(headers, visibleCols, mapping.badgeCols, null, used, 4);
            extraBadges.forEach(c => used.add(c));
        } else {
            const priorityCol = findColByKeywordsOrPattern(headers, visibleCols, null, /重要|优先|紧急|级别|等级|难度|类型|priority|importance|type/i, used);
            if (priorityCol > 0) { used.add(priorityCol); extraBadges.push(priorityCol); }
            const dueCol = findColByKeywordsOrPattern(headers, visibleCols, null, /时间|期限|截止|日期|due|time/i, used);
            if (dueCol > 0) { used.add(dueCol); extraBadges.push(dueCol); }
        }
        const subCol = findColByKeywordsOrPattern(headers, visibleCols, mapping.subtitleCols, null, used);
        if (subCol > 0) used.add(subCol);
        const restCols = visibleCols.filter(c => !used.has(c));

        const cardsHtml = slicedRows.map(({ row }) => {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const rawTitle = normalizeCellValue(row.cells[titleCol]).trim() || '未命名事项';
            const statusText = statusCol > 0 ? normalizeCellValue(row.cells[statusCol]).trim() : '';
            const isDone = /完成|收束|结束|已解决|关闭|done|closed|resolved/i.test(statusText);

            const badges = [];
            if (statusText && statusText !== 'auto_merged') {
                const hlCls = isCellHighlighted(table, row, statusCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                badges.push(`<span class="acu-cell ${isDone ? 'acu-spec-pill-done' : 'acu-spec-pill-accent'} ${hlCls}" ${buildCellAttrs(table, row, statusCol)}>${escapeHtml(statusText)}</span>`);
            }
            for (const cIdx of extraBadges) {
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged' || val === '暂无' || val === '无') continue;
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                badges.push(`<span class="acu-cell acu-spec-pill ${hlCls}" ${buildCellAttrs(table, row, cIdx)} title="${escapeAttr(normalizeCellValue(headers[cIdx]))}">${escapeHtml(val)}</span>`);
            }

            let introHtml = '';
            if (subCol > 0) {
                const subVal = normalizeCellValue(row.cells[subCol]).trim();
                if (subVal && subVal !== 'auto_merged' && subVal !== '暂无' && subVal !== '无') {
                    const hlCls = isCellHighlighted(table, row, subCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    introHtml = `<div class="acu-cell acu-spec-char-intro ${hlCls}" ${buildCellAttrs(table, row, subCol)}>${escapeHtmlWithLineBreaks(subVal)}</div>`;
                }
            }

            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked, isGridBody);

            return `
                <div class="acu-data-card acu-spec-task-card ${isDone ? 'is-done' : ''} ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                    <div class="acu-card-header acu-spec-task-header">
                        ${mapping.headerStyle === 'auto'
                            ? renderCustomIconSlotHtml(table.name, rawTitle, {
                                sizeClass: 'sm',
                                fallbackHtml: `<i class="fa-solid ${isDone ? 'fa-circle-check' : 'fa-circle-dot'} acu-spec-task-icon ${isDone ? 'is-done' : ''}"></i>`,
                            })
                            : renderHeaderLeadingBadge(table, rawTitle, rawTitle, realIndex, mapping.headerStyle, iconClass)}
                        <span class="acu-cell acu-editable-title acu-spec-title-left ${isRowNew ? 'acu-highlight-changed' : ''}" ${buildCellAttrs(table, row, titleCol)} title="${escapeAttr(rawTitle)}">${escapeHtml(rawTitle)}</span>
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        ${renderBookmarkButton(table, row, rawTitle)}
                        ${renderMultiSelectBox(table, row, state)}
                    </div>
                    ${badges.length > 0 ? `<div class="acu-spec-subbar">${badges.join('')}</div>` : ''}
                    ${introHtml}
                    <div class="acu-card-body ${bodyViewCls}">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-checklist-grid">${cardsHtml}</div>`;
    }

    // ===== 3. 人物档案卡 (character) =====
    if (layout === 'character') {
        const used = new Set();
        const foundName = findColByKeywordsOrPattern(
            headers,
            visibleCols,
            mapping.titleCols,
            /姓名|名称|名字|角色名|人物名|name/i,
            used
        );
        const nameCol = foundName > 0 ? foundName : (visibleCols[0] || 1);
        used.add(nameCol);
        const introCol = findColByKeywordsOrPattern(
            headers,
            visibleCols,
            mapping.subtitleCols,
            /一句话|介绍|简介|身份|头衔|称号|intro|bio|identity/i,
            used
        );
        if (introCol > 0) used.add(introCol);
        const metaCols = findColsByKeywordsOrPattern(
            headers,
            visibleCols,
            mapping.badgeCols,
            /性别|年龄|在场|状态|地点|位置|职业|阵营|种族|等级|gender|age|status|location/i,
            used,
            4
        );
        metaCols.forEach(c => used.add(c));
        const restCols = visibleCols.filter(c => !used.has(c));

        const cardsHtml = slicedRows.map(({ row }) => {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const rawName = normalizeCellValue(row.cells[nameCol]).trim() || '未命名角色';
            const displayName = formatCardTitleDisplay(table.name, rawName, config);

            const metaPills = metaCols.map(cIdx => {
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged' || val === '暂无' || val === '无') return '';
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                const isPresence = /在场/.test(val);
                const cls = isPresence ? 'acu-spec-pill-done' : 'acu-spec-pill';
                return `<span class="acu-cell ${cls} ${hlCls}" ${buildCellAttrs(table, row, cIdx)} title="${escapeAttr(normalizeCellValue(headers[cIdx]))}">${escapeHtml(val)}</span>`;
            }).filter(Boolean);

            let introHtml = '';
            if (introCol > 0) {
                const introVal = normalizeCellValue(row.cells[introCol]).trim();
                if (introVal && introVal !== 'auto_merged' && introVal !== '暂无' && introVal !== '无') {
                    const hlCls = isCellHighlighted(table, row, introCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    introHtml = `<div class="acu-cell acu-spec-char-intro ${hlCls}" ${buildCellAttrs(table, row, introCol)}>${escapeHtmlWithLineBreaks(introVal)}</div>`;
                }
            }

            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked, isGridBody);
            const leadingStyle = mapping.headerStyle === 'auto' ? 'avatar' : mapping.headerStyle;

            return `
                <div class="acu-data-card acu-spec-char-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                    <div class="acu-card-header acu-spec-char-header">
                        ${renderHeaderLeadingBadge(table, rawName, displayName, realIndex, leadingStyle, iconClass)}
                        <span class="acu-cell acu-editable-title acu-spec-title-left ${isRowNew ? 'acu-highlight-changed' : ''}" ${buildCellAttrs(table, row, nameCol)} title="${escapeAttr(rawName)}">${escapeHtml(displayName)}</span>
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        ${renderBookmarkButton(table, row, rawName)}
                        ${renderMultiSelectBox(table, row, state)}
                    </div>
                    ${metaPills.length > 0 ? `<div class="acu-spec-subbar">${metaPills.join('')}</div>` : ''}
                    ${introHtml}
                    <div class="acu-card-body ${bodyViewCls}">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-char-grid">${cardsHtml}</div>`;
    }

    // ===== 4. 物品图鉴格 (catalog) & 5. 自定义信息卡 (card) =====
    if (layout === 'catalog' || layout === 'card') {
        const used = new Set();
        const foundName = findColByKeywordsOrPattern(
            headers,
            visibleCols,
            mapping.titleCols,
            layout === 'catalog' ? /名称|物品|道具|装备|装扮|技能|武器|name|item/i : /名称|姓名|标题|地点|name|title/i,
            used
        );
        const nameCol = foundName > 0 ? foundName : (visibleCols[0] || 1);
        used.add(nameCol);
        const badgeCols = findColsByKeywordsOrPattern(
            headers,
            visibleCols,
            mapping.badgeCols,
            layout === 'catalog' ? /类型|分类|品质|稀有|等级|熟练|数量|状态|type|category|rarity|status|count|level/i : null,
            used,
            4
        );
        badgeCols.forEach(c => used.add(c));
        const subCol = findColByKeywordsOrPattern(headers, visibleCols, mapping.subtitleCols, null, used);
        if (subCol > 0) used.add(subCol);
        const restCols = visibleCols.filter(c => !used.has(c));
        const leadingStyle = mapping.headerStyle === 'auto' ? 'icon' : mapping.headerStyle;

        const cardsHtml = slicedRows.map(({ row }) => {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const rawName = normalizeCellValue(row.cells[nameCol]).trim() || '未命名';
            const displayName = formatCardTitleDisplay(table.name, rawName, config);

            const badgePills = badgeCols.map((cIdx, i) => {
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged' || val === '暂无' || val === '无') return '';
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                return `<span class="acu-cell ${i === 0 ? 'acu-spec-pill-accent' : 'acu-spec-pill'} ${hlCls}" ${buildCellAttrs(table, row, cIdx)} title="${escapeAttr(normalizeCellValue(headers[cIdx]))}">${escapeHtml(val)}</span>`;
            }).filter(Boolean);

            let introHtml = '';
            if (subCol > 0) {
                const subVal = normalizeCellValue(row.cells[subCol]).trim();
                if (subVal && subVal !== 'auto_merged' && subVal !== '暂无' && subVal !== '无') {
                    const hlCls = isCellHighlighted(table, row, subCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    introHtml = `<div class="acu-cell acu-spec-char-intro ${hlCls}" ${buildCellAttrs(table, row, subCol)}>${escapeHtmlWithLineBreaks(subVal)}</div>`;
                }
            }

            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked, isGridBody);

            return `
                <div class="acu-data-card acu-spec-catalog-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                    <div class="acu-card-header acu-spec-catalog-header">
                        ${renderHeaderLeadingBadge(table, rawName, displayName, realIndex, leadingStyle, iconClass)}
                        <span class="acu-cell acu-editable-title acu-spec-title-left ${isRowNew ? 'acu-highlight-changed' : ''}" ${buildCellAttrs(table, row, nameCol)} title="${escapeAttr(rawName)}">${escapeHtml(displayName)}</span>
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        ${renderBookmarkButton(table, row, rawName)}
                        ${renderMultiSelectBox(table, row, state)}
                    </div>
                    ${badgePills.length > 0 ? `<div class="acu-spec-subbar">${badgePills.join('')}</div>` : ''}
                    ${introHtml}
                    <div class="acu-card-body ${bodyViewCls}">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-catalog-grid">${cardsHtml}</div>`;
    }

    return null;
}

/**
 * 独立表格特化系统（通用、零模板写死、全量可视化自由定制）：
 * 1. 内置 5 套通用特化页面（选项列表 / 纪要时间线 / 任务备忘清单 / 物品图鉴格 / 人物档案卡）及内置匹配关键词
 * 2. 支持自由新建/编辑/删除/导入/导出多套自定义特化模板，且支持对每套特化深度自由定制：
 *    - 排列方式（跟随全局 / 横向多卡 / 单列通栏 / 自适应网格 / 时间线 / 选项条）
 *    - 外观风格（独立卡片宽度、专属强调色、圆角、排布密度、顶栏装饰、正文单列/双列/胶囊流、字段名显隐）
 *    - 字段排布（标题列、顶栏胶囊列、简介/引语列、进度条/数值条列、正文高亮列、隐藏列，均支持从当前真实表格一键点选列名）
 *    - 进阶自定义 CSS（自动按 .acu-spec-scope-<id> 隔离作用域并过滤不安全语法，实现 100% 样式自由）
 * 3. 提供实时真数据预览渲染器（renderSpecializationPreviewHtml），所见即所得
 */

import { SPECIALIZATION_DEFS } from './constants.js';
import { isCellLocked, isRowLocked } from './data.js';
import {
    buildCharacterRefIndex,
    computeTableBadgeEligibleCols,
    isDiceDisplayCompatEnabled,
    renderDialogueHtml,
    formatCardTitleDisplay,
    isDiceCharPreviewEnabled,
    renderDiceCellContent,
} from './diceCompat.js';
import { isRowBookmarked } from './favorites.js';
import { renderCustomIconSlotHtml } from './iconPresets.js';
import {
    clamp,
    escapeAttr,
    escapeHtml,
    escapeHtmlWithLineBreaks,
    getIconForTableName,
    normalizeCellValue,
    normalizeDisplayNewlines,
} from './utils.js';

export const CUSTOM_SPEC_ID_PREFIX = 'custom_';
export const SPEC_SCHEMA_VERSION = 2;

export const SPEC_BASE_LAYOUTS = [
    { id: 'card', name: '自由信息卡' },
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

export const SPEC_STYLE_PRESETS = [
    {
        id: 'classic-card',
        name: '精致档案卡',
        icon: 'fa-id-card',
        baseLayout: 'card',
        style: {
            arrangement: 'auto',
            accentColor: '',
            cardWidth: 300,
            radius: 'lg',
            density: 'normal',
            headerAccent: 'tinted',
            bodyLayout: 'list',
            showLabels: true,
        },
        headerStyle: 'avatar',
    },
    {
        id: 'compact-grid',
        name: '图鉴多列格',
        icon: 'fa-box-open',
        baseLayout: 'catalog',
        style: {
            arrangement: 'grid',
            accentColor: '#e0a94c',
            cardWidth: 250,
            radius: 'md',
            density: 'compact',
            headerAccent: 'top-bar',
            bodyLayout: 'grid',
            showLabels: true,
        },
        headerStyle: 'icon',
    },
    {
        id: 'stat-board',
        name: '数值属性板',
        icon: 'fa-chart-simple',
        baseLayout: 'card',
        style: {
            arrangement: 'grid',
            accentColor: '#58b89b',
            cardWidth: 300,
            radius: 'lg',
            density: 'normal',
            headerAccent: 'top-bar',
            bodyLayout: 'grid',
            showLabels: true,
        },
        headerStyle: 'icon',
    },
    {
        id: 'wide-story',
        name: '通栏叙事本',
        icon: 'fa-book-open',
        baseLayout: 'card',
        style: {
            arrangement: 'full',
            accentColor: '',
            cardWidth: 0,
            radius: 'lg',
            density: 'spacious',
            headerAccent: 'tinted',
            bodyLayout: 'list',
            showLabels: true,
        },
        headerStyle: 'icon',
    },
    {
        id: 'timeline-flow',
        name: '竖排时间线',
        icon: 'fa-scroll',
        baseLayout: 'timeline',
        style: {
            arrangement: 'timeline',
            accentColor: '',
            cardWidth: 0,
            radius: 'md',
            density: 'normal',
            headerAccent: 'none',
            bodyLayout: 'list',
            showLabels: true,
        },
        headerStyle: 'auto',
    },
    {
        id: 'minimal-chips',
        name: '极简胶囊卡',
        icon: 'fa-tags',
        baseLayout: 'card',
        style: {
            arrangement: 'grid',
            accentColor: '#9b8cd9',
            cardWidth: 240,
            radius: 'xl',
            density: 'compact',
            headerAccent: 'none',
            bodyLayout: 'chips',
            showLabels: false,
        },
        headerStyle: 'none',
    },
    {
        id: 'option-list',
        name: '可点选项条',
        icon: 'fa-list-check',
        baseLayout: 'option',
        style: {
            arrangement: 'full',
            accentColor: '',
            cardWidth: 0,
            radius: 'md',
            density: 'normal',
            headerAccent: 'none',
            bodyLayout: 'list',
            showLabels: true,
        },
        headerStyle: 'auto',
    },
];

const VALID_BUILTIN_IDS = new Set(SPECIALIZATION_DEFS.map(d => d.id));
const VALID_BASE_LAYOUTS = new Set(SPEC_BASE_LAYOUTS.map(d => d.id));
const SPEC_DEF_BY_ID = new Map(SPECIALIZATION_DEFS.map(d => [d.id, d]));
const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const RADIUS_PX_MAP = { sm: '4px', md: '8px', lg: '14px', xl: '20px' };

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

function sanitizeSpecAccentColor(raw) {
    const s = String(raw || '').trim();
    if (!s || !HEX_COLOR_RE.test(s)) return '';
    if (s.length === 4) {
        return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toLowerCase();
    }
    return s.toLowerCase();
}

export function sanitizeCustomSpecCss(raw) {
    const text = String(raw || '').trim();
    if (!text) return '';
    // 严格过滤危险 CSS 语法，杜绝外部网络请求、脚本执行或样式标签闭合逃逸
    return text
        .replace(/<\/?style[^>]*>/gi, '')
        .replace(/@import\b[^;]*;?/gi, '')
        .replace(/@charset\b[^;]*;?/gi, '')
        .replace(/expression\s*\([^)]*\)/gi, '')
        .replace(/javascript\s*:/gi, '')
        .replace(/behavior\s*:[^;]*;?/gi, '')
        .replace(/-moz-binding\s*:[^;]*;?/gi, '')
        .replace(/url\s*\([^)]*\)/gi, '')
        .slice(0, 6000)
        .trim();
}

export function sanitizeSpecStyle(raw, legacyBodyStyle = null) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const validArrange = new Set(['auto', 'scroll', 'full', 'grid', 'timeline']);
    const validRadius = new Set(['sm', 'md', 'lg', 'xl']);
    const validDensity = new Set(['compact', 'normal', 'spacious']);
    const validHeaderAccent = new Set(['none', 'top-bar', 'tinted']);
    const validBodyLayout = new Set(['list', 'grid', 'chips']);

    const rawBody = src.bodyLayout || legacyBodyStyle || 'list';
    const rawW = Number(src.cardWidth);
    const cardWidth = Number.isFinite(rawW) && rawW >= 180 ? clamp(Math.round(rawW), 180, 600) : 0;

    return {
        arrangement: validArrange.has(src.arrangement) ? src.arrangement : 'auto',
        accentColor: sanitizeSpecAccentColor(src.accentColor),
        cardWidth,
        radius: validRadius.has(src.radius) ? src.radius : 'md',
        density: validDensity.has(src.density) ? src.density : 'normal',
        headerAccent: validHeaderAccent.has(src.headerAccent) ? src.headerAccent : 'none',
        bodyLayout: validBodyLayout.has(rawBody) ? rawBody : 'list',
        showLabels: src.showLabels !== false,
        customCss: sanitizeCustomSpecCss(src.customCss || ''),
    };
}

function hasCustomStyle(style) {
    if (!style || typeof style !== 'object') return false;
    return (
        style.arrangement !== 'auto'
        || Boolean(style.accentColor)
        || style.cardWidth > 0
        || style.radius !== 'md'
        || style.density !== 'normal'
        || style.headerAccent !== 'none'
        || style.bodyLayout !== 'list'
        || style.showLabels === false
        || Boolean(style.customCss)
    );
}

function sanitizeMapping(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const validBody = new Set(['list', 'grid', 'chips']);
    const bodyStyle = validBody.has(src.bodyStyle) ? src.bodyStyle : 'list';
    const validHeaders = new Set(['auto', 'icon', 'avatar', 'index', 'none']);
    const headerStyle = validHeaders.has(src.headerStyle) ? src.headerStyle : 'auto';
    return {
        titleCols: parseKeywordInput(src.titleCols || []),
        badgeCols: parseKeywordInput(src.badgeCols || []),
        subtitleCols: parseKeywordInput(src.subtitleCols || []),
        progressCols: parseKeywordInput(src.progressCols || []),
        highlightCols: parseKeywordInput(src.highlightCols || []),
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
        || (mapping.progressCols && mapping.progressCols.length > 0)
        || (mapping.highlightCols && mapping.highlightCols.length > 0)
        || (mapping.hiddenCols && mapping.hiddenCols.length > 0)
        || mapping.bodyStyle !== 'list'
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
    const mapping = sanitizeMapping(raw.mapping);
    const style = sanitizeSpecStyle(raw.style, mapping.bodyStyle);
    mapping.bodyStyle = style.bodyLayout;
    return {
        id,
        name,
        icon: sanitizeIconClass(raw.icon, 'fa-wand-magic-sparkles'),
        enabled: raw.enabled !== false,
        keywords: parseKeywordInput(raw.keywords || []),
        baseLayout,
        mapping,
        style,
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
        const style = sanitizeSpecStyle(savedRule?.style, mapping.bodyStyle);
        mapping.bodyStyle = style.bodyLayout;
        const ruleObj = { enabled, keywords };
        if (customName && customName !== def.name) ruleObj.name = customName;
        if (customIcon && customIcon !== def.icon) ruleObj.icon = customIcon;
        if (hasCustomMapping(mapping)) ruleObj.mapping = mapping;
        if (hasCustomStyle(style)) ruleObj.style = style;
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
        const mapping = sanitizeMapping(r.mapping);
        const style = sanitizeSpecStyle(r.style, mapping.bodyStyle);
        mapping.bodyStyle = style.bodyLayout;
        return {
            id: def.id,
            name: r.name || def.name,
            defaultName: def.name,
            icon: r.icon || def.icon,
            defaultIcon: def.icon,
            baseLayout: def.id === 'character' ? 'character' : def.id,
            enabled: Boolean(r.enabled),
            keywords: r.keywords || [...def.defaultKeywords],
            mapping,
            style,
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
        style: sanitizeSpecStyle(null),
        isCustom: false,
    };
}

export function getSpecScopeClass(specId) {
    const safe = String(specId || 'default').replace(/[^a-z0-9_-]/gi, '_');
    return `acu-spec-scope-${safe}`;
}

/**
 * 将用户填写的进阶自定义 CSS 自动隔离到 .acu-spec-scope-<id> 内，绝不污染酒馆或其他表格
 */
export function buildScopedSpecCustomCss(specId, rawCss) {
    const cleaned = sanitizeCustomSpecCss(rawCss);
    if (!cleaned) return '';
    const scopeSel = `.${getSpecScopeClass(specId)}`;
    return cleaned.replace(/([^{}@]+)\{([^{}]+)\}/g, (_, rawSel, body) => {
        const scopedSels = String(rawSel)
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
            .map(s => {
                if (s.includes(scopeSel)) return s;
                if (s === ':scope' || s === '&') return scopeSel;
                if (s.startsWith('&')) return `${scopeSel}${s.slice(1)}`;
                return `${scopeSel} ${s}`;
            });
        if (scopedSels.length === 0) return '';
        return `${scopedSels.join(', ')} { ${body.trim()} }`;
    });
}

/**
 * 构建当前配置中全部特化模板的自定义 CSS（供 styles.js 注入独立 <style> 节点）
 */
export function buildSpecializationsCustomCss(config) {
    const defs = getAllSpecializationDefs(config);
    const chunks = [];
    for (const def of defs) {
        const css = buildScopedSpecCustomCss(def.id, def.style?.customCss || '');
        if (css) chunks.push(css);
    }
    return chunks.join('\n');
}

export function upsertSpecializationConfig(config, draft, editingId = null) {
    const specs = getNormalizedSpecializations(config);
    const cleanName = String(draft?.name || '').trim().slice(0, 28);
    if (!cleanName) return { ok: false, message: '请输入特化名称' };

    const targetId = String(editingId || '').trim();
    const mapping = sanitizeMapping(draft?.mapping);
    const style = sanitizeSpecStyle(draft?.style, mapping.bodyStyle);
    mapping.bodyStyle = style.bodyLayout;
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
        if (hasCustomStyle(style)) nextRule.style = style;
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
        style,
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

export function matchSpecializationByKeywords(tableName, config) {
    const name = String(tableName || '').trim();
    if (!name) return 'default';
    const lowerName = name.toLowerCase();
    const { rules, customTemplates } = getNormalizedSpecializations(config);

    for (const tpl of customTemplates) {
        if (!tpl.enabled || !Array.isArray(tpl.keywords) || tpl.keywords.length === 0) continue;
        if (tpl.keywords.some(kw => kw && lowerName.includes(kw.toLowerCase()))) {
            return tpl.id;
        }
    }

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

function findColsByKeywordsOrPattern(headers, visibleCols, keywords, fallbackPattern, excludeSet, maxCount = 6) {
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

function parseProgressValue(rawVal) {
    const s = String(rawVal || '').trim();
    if (!s) return null;
    const ratio = s.match(/(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
    if (ratio) {
        const cur = Number(ratio[1]);
        const max = Number(ratio[2]);
        if (Number.isFinite(cur) && Number.isFinite(max) && max > 0) {
            return { percent: clamp((cur / max) * 100, 0, 100), display: s };
        }
    }
    const pct = s.match(/(-?\d+(?:\.\d+)?)\s*%/);
    if (pct) {
        const v = Number(pct[1]);
        if (Number.isFinite(v)) {
            return { percent: clamp(v, 0, 100), display: s };
        }
    }
    const num = s.match(/^(-?\d+(?:\.\d+)?)$/);
    if (num) {
        const v = Number(num[1]);
        if (Number.isFinite(v)) {
            return { percent: clamp(v, 0, 100), display: s };
        }
    }
    return null;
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

function renderProgressRowsHtml(table, row, progressCols, state, config, isRowNew) {
    if (!progressCols || progressCols.length === 0) return '';
    const headers = table.headers || [];
    const blocks = [];
    for (const cIdx of progressCols) {
        const rawVal = normalizeCellValue(row.cells[cIdx]).trim();
        if (!rawVal || rawVal === 'auto_merged' || rawVal === '暂无' || rawVal === '无') continue;
        const parsed = parseProgressValue(rawVal);
        const hName = normalizeCellValue(headers[cIdx]).trim() || `数值${cIdx}`;
        const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
        if (parsed) {
            blocks.push(`
                <div class="acu-cell acu-spec-progress-row ${hlCls}" ${buildCellAttrs(table, row, cIdx)}>
                    <div class="acu-spec-progress-head">
                        <span class="acu-spec-progress-label">${escapeHtml(hName)}</span>
                        <span class="acu-spec-progress-val">${escapeHtml(parsed.display)}</span>
                    </div>
                    <div class="acu-spec-progress-track">
                        <div class="acu-spec-progress-fill" style="width:${parsed.percent}%;"></div>
                    </div>
                </div>
            `);
        } else {
            blocks.push(`
                <div class="acu-cell acu-spec-progress-row ${hlCls}" ${buildCellAttrs(table, row, cIdx)}>
                    <div class="acu-spec-progress-head">
                        <span class="acu-spec-progress-label">${escapeHtml(hName)}</span>
                        <span class="acu-spec-progress-val">${escapeHtml(rawVal)}</span>
                    </div>
                </div>
            `);
        }
    }
    if (blocks.length === 0) return '';
    return `<div class="acu-spec-progress-group">${blocks.join('')}</div>`;
}

function renderStandardFieldRows(table, row, colIndices, state, config, charRefIndex, isRowNew, rowLocked, style, highlightColSet) {
    const headers = table.headers || [];
    const selfContext = { tableName: table.name, dataRowIdx: row.dataRowIdx };
    const bodyLayout = style?.bodyLayout || 'list';
    const isGridMode = bodyLayout === 'grid';
    const isChipsMode = bodyLayout === 'chips';
    const showLabels = style?.showLabels !== false;
    const badgeEligibleCols = computeTableBadgeEligibleCols(table, config);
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
            shortBadgeEligible: badgeEligibleCols.has(cIdx) ? badgeEligibleCols.get(cIdx) : null,
        });
        if (!rendered.shouldRender) continue;
        const hasBreak = normalizeDisplayNewlines(trimmed).includes('\n');
        const isHighlightedCol = Boolean(highlightColSet && highlightColSet.has(cIdx));
        const isFullWidth = isHighlightedCol || rendered.hideLabel || rendered.isRichBlock || trimmed.length > 42 || hasBreak;
        prepared.push({ cIdx, rendered, isFullWidth, isHighlightedCol });
    }

    const rows = [];
    let gridColCount = 0;
    for (let i = 0; i < prepared.length; i++) {
        const { cIdx, rendered, isFullWidth, isHighlightedCol } = prepared[i];
        const cellLocked = isCellLocked(table, row.dataRowIdx, cIdx);
        const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
        const lockedCls = cellLocked && !rowLocked ? 'acu-cell-locked' : '';
        const lockTag = (cellLocked || rowLocked) ? '<i class="fa-solid fa-lock acu-lock-icon" title="已锁定"></i>' : '';
        const hideLabelCls = (!showLabels || rendered.hideLabel) ? 'acu-hide-label' : '';
        const emphCls = isHighlightedCol ? 'acu-spec-field-emphasis' : '';

        if (isChipsMode && !isFullWidth) {
            rows.push(`
                <div class="acu-cell acu-spec-chip-item ${emphCls} ${lockedCls}" ${buildCellAttrs(table, row, cIdx)}>
                    ${showLabels ? `<span class="acu-spec-chip-key">${escapeHtml(rendered.headerName)}${lockTag}</span>` : ''}
                    <span class="acu-spec-chip-val ${hlCls}">${rendered.contentHtml}</span>
                </div>
            `);
            continue;
        }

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
            <div class="acu-card-row acu-cell ${spanFull ? 'acu-grid-span-full' : ''} ${hideLabelCls} ${emphCls} ${lockedCls}" ${buildCellAttrs(table, row, cIdx)}>
                <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}${lockTag}</span></div>
                <div class="acu-card-value ${hlCls}">${rendered.contentHtml}</div>
            </div>
        `);
    }
    return rows.join('');
}

function renderBookmarkButton(table, row, titleText) {
    const isBookmarked = isRowBookmarked(table.name, row.rowId);
    return `
        <button type="button" class="acu-bookmark-btn ${isBookmarked ? 'bookmarked' : ''}"
                data-sheet-key="${escapeAttr(table.key)}"
                data-tname="${escapeAttr(table.name)}"
                data-rowid="${escapeAttr(row.rowId)}"
                data-title="${escapeAttr(titleText || '未命名')}"
                title="${isBookmarked ? '取消书签置顶' : '添加书签（置顶到最前）'}">
            <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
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

function buildSpecContainerMeta(specDef) {
    const style = sanitizeSpecStyle(specDef.style, specDef.mapping?.bodyStyle);
    const scopeCls = getSpecScopeClass(specDef.id);
    const classes = [
        scopeCls,
        `acu-spec-density-${style.density}`,
        `acu-spec-hdr-${style.headerAccent}`,
    ];
    if (style.arrangement && style.arrangement !== 'auto') {
        classes.push(`acu-spec-arrange-${style.arrangement}`);
    }
    const inlineParts = [
        `--acu-spec-radius:${RADIUS_PX_MAP[style.radius] || '8px'}`,
    ];
    if (style.accentColor) {
        inlineParts.push(`--acu-accent:${style.accentColor}`);
        inlineParts.push(`--acu-spec-accent:${style.accentColor}`);
    }
    if (style.cardWidth > 0) {
        inlineParts.push(`--acu-card-width:${style.cardWidth}px`);
    }
    return {
        style,
        classStr: classes.join(' '),
        inlineStyle: inlineParts.join('; '),
    };
}

function renderBySpecDef(specDef, table, slicedRows, state, config) {
    if (!specDef) return null;
    const layout = specDef.baseLayout || specDef.id;
    if (layout === 'option') return null;

    const mapping = sanitizeMapping(specDef.mapping);
    const { style, classStr, inlineStyle } = buildSpecContainerMeta(specDef);
    const headers = table.headers || [];
    const rawVisibleCols = table.visibleColIndices || [];
    const visibleCols = mapping.hiddenCols.length > 0
        ? rawVisibleCols.filter(cIdx => !headerMatchesKeywords(normalizeCellValue(headers[cIdx]), mapping.hiddenCols))
        : rawVisibleCols;
    if (visibleCols.length === 0) return null;

    const charRefIndex = isDiceCharPreviewEnabled(config) ? buildCharacterRefIndex(state.regularTables) : null;
    const attrTableName = escapeAttr(table.name);
    const iconClass = specDef.icon || getIconForTableName(table.name);
    const bodyViewCls = style.bodyLayout === 'grid'
        ? 'view-grid'
        : (style.bodyLayout === 'chips' ? 'view-chips' : 'view-list');

    const highlightColSet = new Set(
        mapping.highlightCols.length > 0
            ? visibleCols.filter(cIdx => headerMatchesKeywords(normalizeCellValue(headers[cIdx]), mapping.highlightCols))
            : []
    );

    const resolveProgressCols = usedSet => {
        if (mapping.progressCols.length === 0) return [];
        const cols = findColsByKeywordsOrPattern(headers, visibleCols, mapping.progressCols, null, usedSet, 6);
        cols.forEach(c => usedSet.add(c));
        return cols;
    };

    // ===== 1. 纪要时间线 (timeline) =====
    if (layout === 'timeline' || style.arrangement === 'timeline') {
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
            metaCols = findColsByKeywordsOrPattern(headers, visibleCols, mapping.badgeCols, null, used, 5);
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
        const progressCols = resolveProgressCols(used);
        const bodyCols = visibleCols.filter(c => !used.has(c));
        const badgeEligibleCols = computeTableBadgeEligibleCols(table, config);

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
                    shortBadgeEligible: badgeEligibleCols.has(cIdx) ? badgeEligibleCols.get(cIdx) : null,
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

            const progressHtml = renderProgressRowsHtml(table, row, progressCols, state, config, isRowNew);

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
                    shortBadgeEligible: badgeEligibleCols.has(cIdx) ? badgeEligibleCols.get(cIdx) : null,
                });
                if (!rendered.shouldRender) return '';
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                const emphCls = highlightColSet.has(cIdx) ? 'acu-spec-field-emphasis' : '';
                return `
                    <div class="acu-cell acu-spec-tl-body-block ${emphCls} ${hlCls}" ${buildCellAttrs(table, row, cIdx)}>
                        ${(style.showLabels && bodyCols.length > 1) ? `<span class="acu-spec-inline-label">${escapeHtml(rendered.headerName)}：</span>` : ''}
                        <span class="acu-spec-tl-text">${rendered.contentHtml}</span>
                    </div>
                `;
            }).join('');

            let quoteHtml = '';
            if (quoteCol > 0) {
                const qVal = normalizeCellValue(row.cells[quoteCol]).trim();
                if (qVal && qVal !== 'auto_merged' && qVal !== '无' && qVal !== '暂无') {
                    const dialogueHtml = isDiceDisplayCompatEnabled(config) ? renderDialogueHtml(qVal) : '';
                    const hlCls = isCellHighlighted(table, row, quoteCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    quoteHtml = `<div class="acu-cell acu-spec-tl-quote ${hlCls}" ${buildCellAttrs(table, row, quoteCol)}><i class="fa-solid fa-quote-left"></i><span>${dialogueHtml || escapeHtmlWithLineBreaks(qVal)}</span></div>`;
                }
            }

            return `
                <div class="acu-spec-tl-item">
                    <div class="acu-spec-tl-rail"><span class="acu-spec-tl-dot ${isRowNew ? 'is-new' : ''}"></span></div>
                    <div class="acu-spec-tl-card acu-data-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                        ${isPendingDelete ? '<div class="acu-badge-pending">已选</div>' : ''}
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
                        ${progressHtml}
                        <div class="acu-spec-tl-body">${bodyHtml || '<div class="acu-empty-hint">暂无记录</div>'}</div>
                        ${quoteHtml}
                    </div>
                </div>
            `;
        }).join('');

        return `<div class="acu-spec-timeline-list ${classStr}" style="${escapeAttr(inlineStyle)}">${itemsHtml}</div>`;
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
            extraBadges = findColsByKeywordsOrPattern(headers, visibleCols, mapping.badgeCols, null, used, 5);
            extraBadges.forEach(c => used.add(c));
        } else {
            const priorityCol = findColByKeywordsOrPattern(headers, visibleCols, null, /重要|优先|紧急|级别|等级|难度|类型|priority|importance|type/i, used);
            if (priorityCol > 0) { used.add(priorityCol); extraBadges.push(priorityCol); }
            const dueCol = findColByKeywordsOrPattern(headers, visibleCols, null, /时间|期限|截止|日期|due|time/i, used);
            if (dueCol > 0) { used.add(dueCol); extraBadges.push(dueCol); }
        }
        const subCol = findColByKeywordsOrPattern(headers, visibleCols, mapping.subtitleCols, null, used);
        if (subCol > 0) used.add(subCol);
        const progressCols = resolveProgressCols(used);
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

            const progressHtml = renderProgressRowsHtml(table, row, progressCols, state, config, isRowNew);
            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked, style, highlightColSet);

            return `
                <div class="acu-data-card acu-spec-task-card ${isDone ? 'is-done' : ''} ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">已选</div>' : ''}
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
                    ${progressHtml}
                    <div class="acu-card-body ${bodyViewCls}">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-checklist-grid ${classStr}" style="${escapeAttr(inlineStyle)}">${cardsHtml}</div>`;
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
            5
        );
        metaCols.forEach(c => used.add(c));
        const progressCols = resolveProgressCols(used);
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

            const progressHtml = renderProgressRowsHtml(table, row, progressCols, state, config, isRowNew);
            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked, style, highlightColSet);
            const leadingStyle = mapping.headerStyle === 'auto' ? 'avatar' : mapping.headerStyle;

            return `
                <div class="acu-data-card acu-spec-char-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">已选</div>' : ''}
                    <div class="acu-card-header acu-spec-char-header">
                        ${renderHeaderLeadingBadge(table, rawName, displayName, realIndex, leadingStyle, iconClass)}
                        <span class="acu-cell acu-editable-title acu-spec-title-left ${isRowNew ? 'acu-highlight-changed' : ''}" ${buildCellAttrs(table, row, nameCol)} title="${escapeAttr(rawName)}">${escapeHtml(displayName)}</span>
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        ${renderBookmarkButton(table, row, rawName)}
                        ${renderMultiSelectBox(table, row, state)}
                    </div>
                    ${metaPills.length > 0 ? `<div class="acu-spec-subbar">${metaPills.join('')}</div>` : ''}
                    ${introHtml}
                    ${progressHtml}
                    <div class="acu-card-body ${bodyViewCls}">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-char-grid ${classStr}" style="${escapeAttr(inlineStyle)}">${cardsHtml}</div>`;
    }

    // ===== 4. 物品图鉴格 (catalog) & 5. 自由信息卡 (card) =====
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
            5
        );
        badgeCols.forEach(c => used.add(c));
        const subCol = findColByKeywordsOrPattern(headers, visibleCols, mapping.subtitleCols, null, used);
        if (subCol > 0) used.add(subCol);
        const progressCols = resolveProgressCols(used);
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

            const progressHtml = renderProgressRowsHtml(table, row, progressCols, state, config, isRowNew);
            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked, style, highlightColSet);

            return `
                <div class="acu-data-card acu-spec-catalog-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">已选</div>' : ''}
                    <div class="acu-card-header acu-spec-catalog-header">
                        ${renderHeaderLeadingBadge(table, rawName, displayName, realIndex, leadingStyle, iconClass)}
                        <span class="acu-cell acu-editable-title acu-spec-title-left ${isRowNew ? 'acu-highlight-changed' : ''}" ${buildCellAttrs(table, row, nameCol)} title="${escapeAttr(rawName)}">${escapeHtml(displayName)}</span>
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        ${renderBookmarkButton(table, row, rawName)}
                        ${renderMultiSelectBox(table, row, state)}
                    </div>
                    ${badgePills.length > 0 ? `<div class="acu-spec-subbar">${badgePills.join('')}</div>` : ''}
                    ${introHtml}
                    ${progressHtml}
                    <div class="acu-card-body ${bodyViewCls}">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-catalog-grid ${classStr}" style="${escapeAttr(inlineStyle)}">${cardsHtml}</div>`;
    }

    return null;
}

export function renderSpecializedRowsHtml(specId, table, slicedRows, state, config) {
    if (!specId || specId === 'default' || specId === 'option') return null;
    const specDef = getSpecializationDef(specId, config);
    return renderBySpecDef(specDef, table, slicedRows, state, config);
}

const FALLBACK_PREVIEW_TABLE = {
    key: 'sheet_preview',
    name: '示例数据表',
    headers: ['row_id', '名称', '类型', '状态', '简介', '进度', '详细描述', '备注'],
    visibleColIndices: [1, 2, 3, 4, 5, 6, 7],
    rows: [
        {
            rowId: '1',
            dataRowIdx: 0,
            cells: ['1', '江心洲渡口', '地点', '开放中', '傍晚吹风看灯的小岛码头', '78/100', '每半小时一班渡船，沿河有老榕树与路灯', '示例内部备注'],
        },
    ],
    locks: { rows: new Set(), cols: new Set(), cells: new Set() },
};

/**
 * 为「特化配置工作室」生成实时预览 HTML（可绑定当前聊天真实表的首行，所见即所得）
 */
export function renderSpecializationPreviewHtml(draftDef, sampleTable, config) {
    const table = sampleTable && Array.isArray(sampleTable.rows) && sampleTable.rows.length > 0
        ? sampleTable
        : FALLBACK_PREVIEW_TABLE;
    const previewDef = {
        id: draftDef?.id || 'custom_preview',
        name: draftDef?.name || '预览特化',
        icon: sanitizeIconClass(draftDef?.icon, 'fa-wand-magic-sparkles'),
        baseLayout: draftDef?.baseLayout || 'card',
        mapping: sanitizeMapping(draftDef?.mapping),
        style: sanitizeSpecStyle(draftDef?.style, draftDef?.mapping?.bodyStyle),
    };
    const scopedCss = buildScopedSpecCustomCss(previewDef.id, previewDef.style.customCss);
    const styleTag = scopedCss ? `<style>${scopedCss}</style>` : '';

    if (previewDef.baseLayout === 'option') {
        const firstRow = table.rows[0];
        const sampleOpts = table.visibleColIndices
            .map(c => normalizeCellValue(firstRow.cells[c]).trim())
            .filter(v => v && v !== 'auto_merged')
            .slice(0, 3);
        const items = sampleOpts.length > 0 ? sampleOpts : ['沿着江边石阶散步', '去老码头看夜景', '转身回家休息'];
        return `${styleTag}<div class="acu-option-panel acu-option-table-panel ${getSpecScopeClass(previewDef.id)}">${items.map((txt, i) => `
            <div class="acu-opt-btn acu-option-table-row"><span class="acu-option-table-index">#${i + 1}</span><span class="acu-option-table-text">${escapeHtml(txt)}</span></div>
        `).join('')}</div>`;
    }

    const previewRows = table.rows.slice(0, 1).map(row => ({ row, hasChange: false }));
    const html = renderBySpecDef(
        previewDef,
        table,
        previewRows,
        { pendingDeletes: new Map(), diffMap: new Set(), isMultiSelectMode: false, regularTables: {} },
        config || {}
    );
    return `${styleTag}${html || '<div class="acu-empty-hint">暂无可预览内容</div>'}`;
}

/**
 * 通用工具函数：XSS 转义、颜色解析、图标匹配、节流防抖
 */

import { DEFAULT_SPECIAL_TABLES, HIGHLIGHT_COLORS, SPECIAL_TABLE_SLOTS } from './constants.js';

const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
};

export function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, ch => HTML_ESCAPE_MAP[ch]);
}

export function escapeAttr(value) {
    return escapeHtml(value).replace(/`/g, '&#96;');
}

export function normalizeCellValue(cell) {
    if (cell === null || cell === undefined) return '';
    return String(cell);
}

export function deepClone(obj) {
    if (obj === null || obj === undefined || typeof obj !== 'object') return obj;
    try {
        if (typeof structuredClone === 'function') {
            return structuredClone(obj);
        }
    } catch {
        // fallback to JSON clone
    }
    try {
        return JSON.parse(JSON.stringify(obj));
    } catch {
        return obj;
    }
}

export function clamp(val, min, max) {
    const n = Number(val);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
}

export function resolveColor(rawValue, fallbackKey = 'orange') {
    if (rawValue && HIGHLIGHT_COLORS[rawValue]) {
        return HIGHLIGHT_COLORS[rawValue];
    }
    if (typeof rawValue === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawValue.trim())) {
        const hex = rawValue.trim();
        return { main: hex, bg: `${hex}1f` };
    }
    return HIGHLIGHT_COLORS[fallbackKey] || HIGHLIGHT_COLORS.orange;
}

export function resolveTitleColor(config) {
    if (!config || !config.customTitleColor) return 'var(--acu-text-main)';
    return resolveColor(config.titleColor, 'orange').main;
}

/**
 * 按具体语义优先匹配 Font Awesome 6 Free 图标，完整适配《人物日记表》14 表与通用模板
 */
export function getIconForTableName(name) {
    if (!name) return 'fa-table';
    const n = String(name).toLowerCase();

    if (n.includes('导演') || n.includes('规划') || n.includes('剧本')) return 'fa-clapperboard';
    if (n.includes('日记')) return 'fa-book-open';
    if (n.includes('装扮') || n.includes('服饰') || n.includes('穿搭') || n.includes('衣')) return 'fa-shirt';
    if (n.includes('地图') || n.includes('地点') || n.includes('位置') || n.includes('场景')) return 'fa-map-location-dot';
    if (n.includes('选项')) return 'fa-list-check';
    if (n.includes('主角')) return 'fa-user-circle';
    if (n.includes('核心人物') || n.includes('核心角色')) return 'fa-users';
    if (n.includes('关系') || n.includes('网络') || n.includes('社交')) return 'fa-diagram-project';
    if (n.includes('势力') || n.includes('阵营') || n.includes('门派') || n.includes('组织')) return 'fa-flag';
    if (n.includes('重要角色') || n.includes('周边') || n.includes('npc') || n.includes('人物') || n.includes('角色')) return 'fa-address-book';
    if (n.includes('背包') || n.includes('物品') || n.includes('资源') || n.includes('物资') || n.includes('道具')) return 'fa-briefcase';
    if (n.includes('才艺') || n.includes('技能') || n.includes('武魂') || n.includes('功法') || n.includes('能力') || n.includes('神通') || n.includes('法术')) return 'fa-wand-magic-sparkles';
    if (n.includes('装备') || n.includes('武器')) return 'fa-shield-halved';
    if (n.includes('纪要') || n.includes('总结') || n.includes('大纲')) return 'fa-scroll';
    if (n.includes('备忘') || n.includes('任务') || n.includes('事件') || n.includes('记录') || n.includes('日程') || n.includes('日志')) return 'fa-clipboard-list';
    if (n.includes('全局') || n.includes('通用') || n.includes('世界') || n.includes('设定')) return 'fa-globe';

    return 'fa-table';
}

export function debounce(fn, delay = 150) {
    let timer = null;
    const wrapped = (...args) => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
            timer = null;
            fn(...args);
        }, delay);
    };
    wrapped.cancel = () => {
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
    };
    return wrapped;
}

export function rafThrottle(fn) {
    let rafId = null;
    let pendingArgs = null;
    const schedule = typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : cb => setTimeout(cb, 16);
    const cancelSchedule = typeof cancelAnimationFrame === 'function'
        ? cancelAnimationFrame
        : clearTimeout;

    const wrapped = (...args) => {
        pendingArgs = args;
        if (rafId !== null) return;
        rafId = schedule(() => {
            rafId = null;
            const currentArgs = pendingArgs;
            pendingArgs = null;
            fn(...currentArgs);
        });
    };
    wrapped.cancel = () => {
        if (rafId !== null) {
            cancelSchedule(rafId);
            rafId = null;
        }
        pendingArgs = null;
    };
    return wrapped;
}

export function isOptionTableName(name) {
    return typeof name === 'string' && SPECIAL_TABLE_SLOTS[0].keywords.some(kw => name.includes(kw));
}

export function getSpecialTableBinding(config, slotKey) {
    const raw = config?.specialTables?.[slotKey];
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
    return DEFAULT_SPECIAL_TABLES[slotKey] || 'auto';
}

export function autoMatchSpecialTable(tablesByName, slotKey, excludeNames = new Set()) {
    const slot = SPECIAL_TABLE_SLOTS.find(s => s.key === slotKey);
    if (!slot) return null;
    const names = Object.keys(tablesByName || {});
    for (const kw of slot.keywords) {
        const hit = names.find(n => !excludeNames.has(n) && n.includes(kw));
        if (hit) return tablesByName[hit];
    }
    return null;
}

export function resolveSpecialTable(tablesByName, slotKey, config = null, excludeNames = new Set()) {
    const tables = tablesByName || {};
    const binding = getSpecialTableBinding(config, slotKey);
    if (binding === 'none') return null;
    if (binding !== 'auto') {
        const direct = tables[binding];
        return direct && !excludeNames.has(direct.name) ? direct : null;
    }
    return autoMatchSpecialTable(tables, slotKey, excludeNames);
}

export function isTableSpecializedAsOption(tableName, config = null) {
    if (!tableName) return false;
    const binding = getSpecialTableBinding(config, 'option');
    if (binding === 'none') return false;
    if (binding !== 'auto') return tableName === binding;
    return isOptionTableName(tableName);
}

export function resolveOptionTables(tablesByName, orderedNames, config = null) {
    const tables = tablesByName || {};
    const names = Array.isArray(orderedNames) ? orderedNames : Object.keys(tables);
    const binding = getSpecialTableBinding(config, 'option');
    if (binding === 'none') return [];
    if (binding !== 'auto') {
        return tables[binding] ? [tables[binding]] : [];
    }
    const matched = [];
    for (const name of names) {
        if (tables[name] && isOptionTableName(name)) {
            matched.push(tables[name]);
        }
    }
    return matched;
}

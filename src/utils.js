/**
 * 通用工具函数：XSS 转义、颜色解析、图标匹配、节流防抖
 */

import { HIGHLIGHT_COLORS } from './constants.js';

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

/**
 * 将数据库单元格中常见的换行表示统一规范为真实换行符（仅用于展示，绝不改写库内原文）：
 * 支持真实 \r\n / \r / \n、字面转义 \\r\\n / \\n / \\r、HTML <br> / <br/> / <br /> 及 Unicode 行分隔符
 */
export function normalizeDisplayNewlines(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/\r\n?/g, '\n')
        .replace(/\\{1,2}r\\{1,2}n|\\{1,2}n|\\{1,2}r/g, '\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/[\u2028\u2029]/g, '\n');
}

/**
 * XSS 安全转义并将所有换行统一渲染为 <br>（不含残余 \n，避免在 pre-wrap 容器中双倍空行）
 */
export function escapeHtmlWithLineBreaks(value) {
    const normalized = normalizeDisplayNewlines(value);
    if (!normalized) return '';
    return escapeHtml(normalized).replace(/\n/g, '<br>');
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

export function resolveColor(rawValue, fallbackKey = 'cyan') {
    if (rawValue && HIGHLIGHT_COLORS[rawValue]) {
        return HIGHLIGHT_COLORS[rawValue];
    }
    if (typeof rawValue === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawValue.trim())) {
        const hex = rawValue.trim();
        return { main: hex, bg: `${hex}33` };
    }
    return HIGHLIGHT_COLORS[fallbackKey] || HIGHLIGHT_COLORS.cyan;
}

export function resolveTitleColor(config) {
    if (!config || !config.customTitleColor) return 'var(--acu-text-main)';
    return resolveColor(config.titleColor, 'orange').main;
}

/**
 * 按通用语义匹配 Font Awesome 6 Free 图标，未知表名统一回退 fa-table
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
    return typeof name === 'string' && name.includes('选项');
}

export function getOptionTableBinding(config) {
    const raw = config?.optionTable;
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
    return 'auto';
}

export function autoMatchOptionTable(tablesByName, orderedNames = null) {
    const tables = tablesByName || {};
    const names = Array.isArray(orderedNames) ? orderedNames : Object.keys(tables);
    for (const name of names) {
        if (tables[name] && isOptionTableName(name)) return tables[name];
    }
    return null;
}

export function isTableSpecializedAsOption(tableName, config = null) {
    if (!tableName) return false;
    const binding = getOptionTableBinding(config);
    if (binding === 'none') return false;
    if (binding !== 'auto') return tableName === binding;
    return isOptionTableName(tableName);
}

export function resolveOptionTables(tablesByName, orderedNames, config = null) {
    const tables = tablesByName || {};
    const names = Array.isArray(orderedNames) ? orderedNames : Object.keys(tables);
    const binding = getOptionTableBinding(config);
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

/**
 * 自定义背景主题管理与可视化编辑器模块：
 * 1. 支持新建、克隆、编辑、删除、导入与导出多套用户自定义背景主题（纯色配色 + 可选背景图片URL/遮罩/模糊）
 * 2. 自动从用户编辑的核心色板派生完整 CSS 变量与 龙血玄黄·数据库 2.2+ (#acu-app-v2) 23 项 Token
 * 3. 严格校验背景图 URL（仅允许 http/https/data:image，拒绝 SVG 与 CSS 注入字符）
 */

import { ROOT_CLASS, STORAGE_KEYS, THEMES, THEME_VARS } from './constants.js';
import { getHostDocument, getHostWindow, getJQ, showToast } from './host.js';
import { clamp, deepClone, escapeAttr, escapeHtml } from './utils.js';

export const CUSTOM_THEME_ID_PREFIX = 'custom_';
export const CUSTOM_THEMES_SCHEMA_VERSION = 1;

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const SAFE_BG_URL_RE = /^(https?:\/\/|data:image\/(?:png|jpeg|jpg|webp|gif);base64,)/i;

let customThemesCache = null;

function getStorageBackend() {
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

export function clearCustomThemesCacheForTests() {
    customThemesCache = null;
}

export function normalizeHexColor(raw, fallback = '#252525') {
    const s = String(raw || '').trim();
    if (HEX_COLOR_RE.test(s)) {
        if (s.length === 4) {
            return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toLowerCase();
        }
        return s.toLowerCase();
    }
    const m = s.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
    if (m) {
        const toHex = n => clamp(parseInt(n, 10) || 0, 0, 255).toString(16).padStart(2, '0');
        return `#${toHex(m[1])}${toHex(m[2])}${toHex(m[3])}`;
    }
    return fallback;
}

function hexToRgb(hex) {
    const norm = normalizeHexColor(hex, '#252525');
    return {
        r: parseInt(norm.slice(1, 3), 16),
        g: parseInt(norm.slice(3, 5), 16),
        b: parseInt(norm.slice(5, 7), 16),
    };
}

function rgbToHex(r, g, b) {
    const c = v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    return `#${c(r)}${c(g)}${c(b)}`;
}

function mixHex(hexA, hexB, weightB = 0.2) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const w = clamp(Number(weightB) || 0, 0, 1);
    return rgbToHex(
        a.r + (b.r - a.r) * w,
        a.g + (b.g - a.g) * w,
        a.b + (b.b - a.b) * w
    );
}

function hexToRgba(hex, alpha = 1) {
    const { r, g, b } = hexToRgb(hex);
    const a = Math.round(clamp(Number(alpha), 0, 1) * 1000) / 1000;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function sanitizeBackgroundImageUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (s.length > 1024 * 1024 * 2) return '';
    if (/[\r\n"'()<>\\;{}]/.test(s)) return '';
    if (/svg/i.test(s) && /^data:/i.test(s)) return '';
    if (!SAFE_BG_URL_RE.test(s)) return '';
    return s;
}

export function createDefaultCustomPalette(colorScheme = 'dark') {
    if (colorScheme === 'light') {
        return {
            colorScheme: 'light',
            bgPanel: '#f6f5f2',
            bgNav: '#edeae4',
            cardBg: '#ffffff',
            inputBg: '#ffffff',
            border: '#d6d1c7',
            textMain: '#24221f',
            textSub: '#6b655c',
            accent: '#5b6ee1',
            btnBg: '#e7e3db',
            btnActiveBg: '#5b6ee1',
            btnActiveText: '#ffffff',
            bgImage: '',
            bgImageOpacity: 82,
            bgImageBlur: 0,
        };
    }
    return {
        colorScheme: 'dark',
        bgPanel: '#252525',
        bgNav: '#2b2b2b',
        cardBg: '#2d3035',
        inputBg: '#1e2024',
        border: '#444444',
        textMain: '#eeeeee',
        textSub: '#aaaaaa',
        accent: '#9b8cd9',
        btnBg: '#3a3a3a',
        btnActiveBg: '#6a5acd',
        btnActiveText: '#ffffff',
        bgImage: '',
        bgImageOpacity: 78,
        bgImageBlur: 0,
    };
}

export function extractEditablePaletteFromTheme(themeId) {
    const resolved = getResolvedThemeVars(themeId);
    if (!resolved || resolved.isNative) {
        return createDefaultCustomPalette('dark');
    }
    const isLight = resolved.colorScheme === 'light';
    const base = createDefaultCustomPalette(isLight ? 'light' : 'dark');
    return {
        colorScheme: isLight ? 'light' : 'dark',
        bgPanel: normalizeHexColor(resolved.bgPanel, base.bgPanel),
        bgNav: normalizeHexColor(resolved.bgNav, base.bgNav),
        cardBg: normalizeHexColor(resolved.cardBg, base.cardBg),
        inputBg: normalizeHexColor(resolved.inputBg, base.inputBg),
        border: normalizeHexColor(resolved.border, base.border),
        textMain: normalizeHexColor(resolved.textMain, base.textMain),
        textSub: normalizeHexColor(resolved.textSub, base.textSub),
        accent: normalizeHexColor(resolved.accent || resolved.uiColor, base.accent),
        btnBg: normalizeHexColor(resolved.btnBg, base.btnBg),
        btnActiveBg: normalizeHexColor(resolved.btnActiveBg, base.btnActiveBg),
        btnActiveText: normalizeHexColor(resolved.btnActiveText, base.btnActiveText),
        bgImage: sanitizeBackgroundImageUrl(resolved.bgImage || ''),
        bgImageOpacity: Number.isFinite(Number(resolved.bgImageOpacity))
            ? clamp(Math.round(Number(resolved.bgImageOpacity)), 15, 98)
            : base.bgImageOpacity,
        bgImageBlur: Number.isFinite(Number(resolved.bgImageBlur))
            ? clamp(Math.round(Number(resolved.bgImageBlur)), 0, 20)
            : 0,
    };
}

function sanitizeCustomThemeEntry(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const rawId = String(raw.id || '').trim();
    const id = rawId.startsWith(CUSTOM_THEME_ID_PREFIX) && /^custom_[a-z0-9_-]{3,40}$/i.test(rawId)
        ? rawId
        : `${CUSTOM_THEME_ID_PREFIX}${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const name = String(raw.name || '').trim().slice(0, 28) || '自定义主题';
    const scheme = raw.colorScheme === 'light' ? 'light' : 'dark';
    const fallback = createDefaultCustomPalette(scheme);
    const p = raw.palette && typeof raw.palette === 'object' ? raw.palette : raw;
    return {
        id,
        name,
        colorScheme: scheme,
        palette: {
            colorScheme: scheme,
            bgPanel: normalizeHexColor(p.bgPanel, fallback.bgPanel),
            bgNav: normalizeHexColor(p.bgNav, fallback.bgNav),
            cardBg: normalizeHexColor(p.cardBg, fallback.cardBg),
            inputBg: normalizeHexColor(p.inputBg, fallback.inputBg),
            border: normalizeHexColor(p.border, fallback.border),
            textMain: normalizeHexColor(p.textMain, fallback.textMain),
            textSub: normalizeHexColor(p.textSub, fallback.textSub),
            accent: normalizeHexColor(p.accent, fallback.accent),
            btnBg: normalizeHexColor(p.btnBg, fallback.btnBg),
            btnActiveBg: normalizeHexColor(p.btnActiveBg, fallback.btnActiveBg),
            btnActiveText: normalizeHexColor(p.btnActiveText, fallback.btnActiveText),
            bgImage: sanitizeBackgroundImageUrl(p.bgImage || ''),
            bgImageOpacity: Number.isFinite(Number(p.bgImageOpacity))
                ? clamp(Math.round(Number(p.bgImageOpacity)), 15, 98)
                : fallback.bgImageOpacity,
            bgImageBlur: Number.isFinite(Number(p.bgImageBlur))
                ? clamp(Math.round(Number(p.bgImageBlur)), 0, 20)
                : 0,
        },
        updatedAt: Number(raw.updatedAt) || Date.now(),
    };
}

export function getCustomThemes() {
    if (Array.isArray(customThemesCache)) return deepClone(customThemesCache);
    const store = getStorageBackend();
    if (!store) {
        customThemesCache = [];
        return [];
    }
    try {
        const raw = store.getItem(STORAGE_KEYS.CUSTOM_THEMES);
        const parsed = raw ? JSON.parse(raw) : [];
        const list = Array.isArray(parsed)
            ? parsed.map(sanitizeCustomThemeEntry).filter(Boolean)
            : [];
        const dedup = [];
        const seen = new Set();
        for (const item of list) {
            if (!seen.has(item.id)) {
                seen.add(item.id);
                dedup.push(item);
            }
        }
        customThemesCache = dedup;
    } catch {
        customThemesCache = [];
    }
    return deepClone(customThemesCache);
}

function persistCustomThemes(list) {
    customThemesCache = deepClone(list);
    const store = getStorageBackend();
    if (!store) return;
    try {
        store.setItem(STORAGE_KEYS.CUSTOM_THEMES, JSON.stringify(list));
    } catch (err) {
        console.warn('[ACU-FE] 保存自定义主题失败:', err);
    }
}

export function saveCustomTheme(draft, editingId = null) {
    const cleanName = String(draft?.name || '').trim();
    if (!cleanName) return { ok: false, message: '请输入主题名称' };
    const list = getCustomThemes();
    const targetId = editingId && String(editingId).startsWith(CUSTOM_THEME_ID_PREFIX)
        ? String(editingId)
        : `${CUSTOM_THEME_ID_PREFIX}${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const entry = sanitizeCustomThemeEntry({
        ...draft,
        id: targetId,
        name: cleanName,
        updatedAt: Date.now(),
    });
    const idx = list.findIndex(t => t.id === targetId);
    const next = idx >= 0
        ? list.map((t, i) => (i === idx ? entry : t))
        : [...list, entry];
    persistCustomThemes(next);
    return { ok: true, theme: entry, created: idx < 0 };
}

export function deleteCustomTheme(themeId) {
    const id = String(themeId || '').trim();
    if (!id) return false;
    const list = getCustomThemes();
    const next = list.filter(t => t.id !== id);
    if (next.length === list.length) return false;
    persistCustomThemes(next);
    return true;
}

export function exportCustomThemesData() {
    return {
        format: 'acu-visualizer-custom-themes',
        schemaVersion: CUSTOM_THEMES_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        themes: getCustomThemes(),
    };
}

export function importCustomThemesData(payload) {
    const items = Array.isArray(payload)
        ? payload
        : (Array.isArray(payload?.themes) ? payload.themes : null);
    if (!items) throw new Error('无效的主题 JSON 文件');
    const existing = getCustomThemes();
    const byId = new Map(existing.map(t => [t.id, t]));
    let imported = 0;
    for (const raw of items) {
        const entry = sanitizeCustomThemeEntry(raw);
        if (!entry) continue;
        byId.set(entry.id, entry);
        imported++;
    }
    if (imported === 0) throw new Error('未识别到可导入的自定义主题');
    persistCustomThemes([...byId.values()]);
    return { imported, total: byId.size };
}

export function buildThemeVarsFromCustomTheme(entry) {
    const clean = sanitizeCustomThemeEntry(entry);
    if (!clean) return null;
    const p = clean.palette;
    const isDark = clean.colorScheme !== 'light';
    const tableHead = mixHex(p.bgPanel, isDark ? '#ffffff' : '#000000', isDark ? 0.06 : 0.04);
    const tableHover = mixHex(p.cardBg, isDark ? '#ffffff' : '#000000', isDark ? 0.08 : 0.05);
    const btnHover = mixHex(p.btnBg, isDark ? '#ffffff' : '#000000', isDark ? 0.12 : 0.08);
    const badgeBg = mixHex(p.cardBg, p.accent, isDark ? 0.16 : 0.12);

    return {
        colorScheme: clean.colorScheme,
        isCustom: true,
        uiColor: p.accent,
        accent: p.accent,
        bgNav: p.bgNav,
        bgPanel: p.bgPanel,
        dialogBg: p.bgPanel,
        border: p.border,
        textMain: p.textMain,
        textSub: p.textSub,
        btnBg: p.btnBg,
        btnHover,
        btnActiveBg: p.btnActiveBg,
        btnActiveText: p.btnActiveText,
        tableHead,
        tableHover,
        optBg: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.035)',
        shadow: isDark ? 'rgba(0, 0, 0, 0.54)' : 'rgba(20, 20, 20, 0.15)',
        cardBg: p.cardBg,
        badgeBg,
        menuBg: p.bgNav,
        menuText: p.textMain,
        inputBg: p.inputBg,
        overlayBg: isDark ? 'rgba(0, 0, 0, 0.65)' : 'rgba(17, 17, 17, 0.42)',
        hlDiff: '#00d2d3',
        hlDiffBg: 'rgba(0, 210, 211, 0.2)',
        successText: isDark ? '#58c97a' : '#2f855a',
        successBg: isDark ? 'rgba(88, 201, 122, 0.16)' : 'rgba(47, 133, 90, 0.13)',
        warningText: isDark ? '#e6a84c' : '#b7791f',
        warningBg: isDark ? 'rgba(230, 168, 76, 0.16)' : 'rgba(183, 121, 31, 0.13)',
        errorText: isDark ? '#e87676' : '#c53030',
        errorBg: isDark ? 'rgba(232, 118, 118, 0.16)' : 'rgba(197, 48, 48, 0.13)',
        scrollbarTrack: p.bgNav,
        scrollbarThumb: mixHex(p.border, p.textSub, 0.35),
        v2Bg0: p.bgPanel,
        v2Bg1: p.cardBg,
        v2Bg2: p.btnBg,
        v2SidebarBg: p.bgNav,
        v2Accent: p.accent,
        v2Accent2: p.btnActiveBg,
        v2OnAccent: p.btnActiveText,
        v2AccentGlow: hexToRgba(p.accent, 0.22),
        bgImage: p.bgImage,
        bgImageOpacity: p.bgImageOpacity,
        bgImageBlur: p.bgImageBlur,
    };
}

export function getResolvedThemeVars(themeId) {
    const id = String(themeId || '').trim();
    if (!id) return null;
    if (THEME_VARS[id]) return THEME_VARS[id];
    if (id.startsWith(CUSTOM_THEME_ID_PREFIX)) {
        const found = getCustomThemes().find(t => t.id === id);
        if (found) return buildThemeVarsFromCustomTheme(found);
    }
    return null;
}

export function isValidThemeId(themeId) {
    return Boolean(getResolvedThemeVars(themeId));
}

export function getAllThemeOptions() {
    const builtins = THEMES.map(t => ({ id: t.id, name: t.name, isCustom: false }));
    const customs = getCustomThemes().map(t => ({ id: t.id, name: t.name, isCustom: true }));
    return [...builtins, ...customs];
}

export function buildCustomThemesCss() {
    const list = getCustomThemes();
    if (list.length === 0) return '';
    const R = `.${ROOT_CLASS}`;
    return list.map(entry => {
        const t = buildThemeVarsFromCustomTheme(entry);
        if (!t) return '';
        const cls = `.acu-theme-${entry.id}`;
        const varsBlock = `${cls} {
            color-scheme: ${t.colorScheme};
            --acu-bg-nav: ${t.bgNav};
            --acu-bg-panel: ${t.bgPanel};
            --acu-dialog-bg: ${t.dialogBg};
            --acu-border: ${t.border};
            --acu-text-main: ${t.textMain};
            --acu-ui-color: ${t.uiColor};
            --acu-accent: ${t.accent};
            --acu-text-sub: ${t.textSub};
            --acu-btn-bg: ${t.btnBg};
            --acu-btn-hover: ${t.btnHover};
            --acu-btn-active-bg: ${t.btnActiveBg};
            --acu-btn-active-text: ${t.btnActiveText};
            --acu-table-head: ${t.tableHead};
            --acu-table-hover: ${t.tableHover};
            --acu-opt-bg: ${t.optBg};
            --acu-shadow: ${t.shadow};
            --acu-card-bg: ${t.cardBg};
            --acu-badge-bg: ${t.badgeBg};
            --acu-menu-bg: ${t.menuBg};
            --acu-menu-text: ${t.menuText};
            --acu-input-bg: ${t.inputBg};
            --acu-overlay-bg: ${t.overlayBg};
            --acu-hl-diff: ${t.hlDiff};
            --acu-hl-diff-bg: ${t.hlDiffBg};
            --acu-success-text: ${t.successText};
            --acu-success-bg: ${t.successBg};
            --acu-warning-text: ${t.warningText};
            --acu-warning-bg: ${t.warningBg};
            --acu-error-text: ${t.errorText};
            --acu-error-bg: ${t.errorBg};
            --acu-scrollbar-track: ${t.scrollbarTrack};
            --acu-scrollbar-thumb: ${t.scrollbarThumb};
        }`;

        if (!t.bgImage) return varsBlock;

        const maskAlpha = clamp((Number(t.bgImageOpacity) || 78) / 100, 0.15, 0.98);
        const navMask = hexToRgba(t.bgNav, maskAlpha);
        const panelMask = hexToRgba(t.bgPanel, maskAlpha);
        const cardMask = hexToRgba(t.cardBg, Math.min(0.96, maskAlpha + 0.08));
        const blurPx = clamp(Number(t.bgImageBlur) || 0, 0, 20);
        const blurRule = blurPx > 0 ? `backdrop-filter: blur(${blurPx}px); -webkit-backdrop-filter: blur(${blurPx}px);` : '';

        return `${varsBlock}
        .acu-wrapper${R}${cls} .acu-nav-container {
            background-image: linear-gradient(${navMask}, ${navMask}), url("${t.bgImage}") !important;
            background-size: cover !important;
            background-position: center !important;
        }
        .acu-wrapper${R}${cls} .acu-data-display,
        .acu-edit-overlay${R} .acu-edit-dialog${cls} {
            background-image: linear-gradient(${panelMask}, ${panelMask}), url("${t.bgImage}") !important;
            background-size: cover !important;
            background-position: center !important;
        }
        .acu-wrapper${R}${cls} .acu-data-card,
        .acu-wrapper${R}${cls} .acu-dash-slot-card,
        .acu-edit-overlay${R} .acu-edit-dialog${cls} .acu-set-card {
            background: ${cardMask} !important;
            ${blurRule}
        }`;
    }).join('\n');
}

function downloadJsonFile(filename, dataObj) {
    const doc = getHostDocument();
    const win = getHostWindow();
    if (!doc || !doc.body || !win || typeof Blob === 'undefined' || !win.URL?.createObjectURL) return false;
    try {
        const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
        const url = win.URL.createObjectURL(blob);
        const a = doc.createElement('a');
        a.href = url;
        a.download = filename;
        doc.body.appendChild(a);
        a.click();
        a.remove();
        win.URL.revokeObjectURL(url);
        return true;
    } catch {
        return false;
    }
}

function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        if (!file) {
            reject(new Error('未选择文件'));
            return;
        }
        if (typeof file.text === 'function') {
            file.text().then(resolve, reject);
            return;
        }
        if (typeof FileReader !== 'undefined') {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsText(file);
            return;
        }
        reject(new Error('当前环境不支持读取文件'));
    });
}

const COLOR_FIELDS = [
    { key: 'bgPanel', label: '面板底色' },
    { key: 'bgNav', label: '导航底色' },
    { key: 'cardBg', label: '卡片底色' },
    { key: 'inputBg', label: '输入底色' },
    { key: 'accent', label: '主题强调' },
    { key: 'btnBg', label: '按钮底色' },
    { key: 'btnActiveBg', label: '激活按钮' },
    { key: 'btnActiveText', label: '激活文字' },
    { key: 'textMain', label: '主文字色' },
    { key: 'textSub', label: '次文字色' },
    { key: 'border', label: '边框线条' },
];

/**
 * 自定义背景主题可视化编辑器弹窗（支持桌面分栏与手机端全屏流式排布）
 */
export function showCustomThemeStudioModal({ currentThemeId = 'dark', overlayStyleAttr = '', onApplyTheme, onThemesChanged } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-theme-studio-overlay').remove();

    const themeCls = `acu-theme-${escapeAttr(currentThemeId || 'dark')}`;
    const existingList = getCustomThemes();
    const initialEditing = existingList.find(t => t.id === currentThemeId) || existingList[0] || null;

    let editingId = initialEditing ? initialEditing.id : null;
    let draftName = initialEditing ? initialEditing.name : '我的自定义主题';
    let draftPalette = initialEditing
        ? deepClone(initialEditing.palette)
        : extractEditablePaletteFromTheme(currentThemeId || 'dark');

    const buildListHtml = () => {
        const list = getCustomThemes();
        if (list.length === 0) {
            return '<div class="acu-empty-hint">暂无自定义主题，可直接右侧配色并保存</div>';
        }
        return list.map(item => {
            const p = item.palette || {};
            const active = item.id === editingId;
            return `
                <div class="acu-theme-studio-item ${active ? 'active' : ''}" data-custom-theme-id="${escapeAttr(item.id)}">
                    <span class="acu-theme-swatches">
                        <i style="background:${escapeAttr(p.bgPanel || '#252525')}"></i>
                        <i style="background:${escapeAttr(p.cardBg || '#2d3035')}"></i>
                        <i style="background:${escapeAttr(p.accent || '#9b8cd9')}"></i>
                    </span>
                    <span class="acu-theme-studio-item-name" title="${escapeAttr(item.name)}">${escapeHtml(item.name)}</span>
                    ${item.id === currentThemeId ? '<span class="acu-theme-current-dot" title="当前使用中"></span>' : ''}
                    <button type="button" class="acu-table-mini-btn acu-theme-item-del" data-custom-theme-id="${escapeAttr(item.id)}" title="删除主题">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
        }).join('');
    };

    const buildColorFieldsHtml = () => COLOR_FIELDS.map(f => {
        const hex = normalizeHexColor(draftPalette[f.key], '#252525');
        return `
            <div class="acu-theme-color-field">
                <span class="acu-theme-color-label">${escapeHtml(f.label)}</span>
                <div class="acu-theme-color-inputs">
                    <input type="color" class="acu-theme-color-picker" data-color-key="${escapeAttr(f.key)}" value="${escapeAttr(hex)}" />
                    <input type="text" class="acu-theme-color-hex" data-color-key="${escapeAttr(f.key)}" value="${escapeAttr(hex)}" maxlength="7" spellcheck="false" />
                </div>
            </div>
        `;
    }).join('');

    const $overlay = $(`
        <div class="acu-edit-overlay acu-sub-overlay acu-theme-studio-overlay ${ROOT_CLASS} ${themeCls}" style="${escapeAttr(overlayStyleAttr)}">
            <div class="acu-edit-dialog acu-theme-studio-dialog ${themeCls}" role="dialog" aria-modal="true">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-palette"></i></span>
                        <span>自定义背景主题</span>
                    </div>
                    <div class="acu-settings-header-right">
                        <button type="button" class="acu-setting-action-btn" id="acu-ts-new" style="height:28px; min-width:auto; padding:0 10px;">
                            <i class="fa-solid fa-plus"></i> 新建
                        </button>
                        <button type="button" class="acu-close-btn" id="acu-ts-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>

                <div class="acu-theme-studio-body">
                    <div class="acu-theme-studio-sidebar">
                        <div class="acu-theme-studio-list" id="acu-ts-list">
                            ${buildListHtml()}
                        </div>
                        <div class="acu-theme-studio-io">
                            <button type="button" class="acu-btn-block" id="acu-ts-import"><i class="fa-solid fa-file-import"></i> 导入</button>
                            <button type="button" class="acu-btn-block" id="acu-ts-export"><i class="fa-solid fa-file-export"></i> 导出</button>
                        </div>
                    </div>

                    <div class="acu-theme-studio-editor">
                        <div class="acu-theme-preview-box" id="acu-ts-preview">
                            <div class="acu-ts-prev-nav">
                                <span class="acu-ts-prev-tab active">仪表盘</span>
                                <span class="acu-ts-prev-tab">角色表</span>
                                <span class="acu-ts-prev-tab">物品表</span>
                            </div>
                            <div class="acu-ts-prev-card">
                                <div class="acu-ts-prev-head">
                                    <span class="acu-ts-prev-title">示例卡片</span>
                                    <span class="acu-ts-prev-badge">标签</span>
                                </div>
                                <div class="acu-ts-prev-row">
                                    <span class="acu-ts-prev-sub">字段名</span>
                                    <span class="acu-ts-prev-main">实时配色预览文本</span>
                                </div>
                            </div>
                        </div>

                        <div class="acu-theme-form-top">
                            <div class="acu-theme-form-field">
                                <label>主题名称</label>
                                <input type="text" id="acu-ts-name" class="acu-card-edit-input" maxlength="28" value="${escapeAttr(draftName)}" placeholder="输入自定义主题名称..." />
                            </div>
                            <div class="acu-theme-form-field">
                                <label>深浅基调</label>
                                <select id="acu-ts-scheme" class="acu-setting-select" style="width:100% !important;">
                                    <option value="dark" ${draftPalette.colorScheme !== 'light' ? 'selected' : ''}>深色基调</option>
                                    <option value="light" ${draftPalette.colorScheme === 'light' ? 'selected' : ''}>浅色基调</option>
                                </select>
                            </div>
                            <div class="acu-theme-form-field">
                                <label>从内置主题克隆</label>
                                <select id="acu-ts-clone-from" class="acu-setting-select" style="width:100% !important;">
                                    <option value="">选择内置配色载入...</option>
                                    ${THEMES.filter(t => t.id !== 'native').map(t => `<option value="${escapeAttr(t.id)}">${escapeHtml(t.name)}</option>`).join('')}
                                </select>
                            </div>
                        </div>

                        <div class="acu-theme-colors-grid" id="acu-ts-colors-grid">
                            ${buildColorFieldsHtml()}
                        </div>

                        <div class="acu-theme-bgimg-box">
                            <div class="acu-theme-form-field">
                                <label>背景图片 URL（可选，支持 https / http / base64）</label>
                                <input type="text" id="acu-ts-bgimg" class="acu-card-edit-input" value="${escapeAttr(draftPalette.bgImage || '')}" placeholder="留空为纯色主题，填写图片地址即可启用自定义壁纸" />
                            </div>
                            <div class="acu-theme-sliders-row">
                                <label class="acu-theme-slider-field">
                                    <span>遮罩浓度 <strong id="acu-ts-op-val">${draftPalette.bgImageOpacity}%</strong></span>
                                    <input type="range" id="acu-ts-op" min="15" max="98" value="${draftPalette.bgImageOpacity}" />
                                </label>
                                <label class="acu-theme-slider-field">
                                    <span>卡片模糊 <strong id="acu-ts-blur-val">${draftPalette.bgImageBlur}px</strong></span>
                                    <input type="range" id="acu-ts-blur" min="0" max="20" value="${draftPalette.bgImageBlur}" />
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="acu-dialog-btns acu-slot-dialog-btns">
                    <button type="button" class="acu-dialog-btn" id="acu-ts-cancel">取消</button>
                    <div style="display:inline-flex; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="acu-dialog-btn" id="acu-ts-save"><i class="fa-solid fa-floppy-disk"></i> 保存</button>
                        <button type="button" class="acu-dialog-btn acu-btn-confirm" id="acu-ts-save-apply"><i class="fa-solid fa-check"></i> 保存并应用</button>
                    </div>
                </div>
                <input type="file" id="acu-ts-file" accept=".json,application/json" hidden />
            </div>
        </div>
    `.trim());

    $('body').append($overlay);

    const updatePreview = () => {
        const $prev = $overlay.find('#acu-ts-preview');
        const bgUrl = sanitizeBackgroundImageUrl(draftPalette.bgImage);
        const maskAlpha = clamp((Number(draftPalette.bgImageOpacity) || 78) / 100, 0.15, 0.98);
        const panelBg = bgUrl
            ? `linear-gradient(${hexToRgba(draftPalette.bgPanel, maskAlpha)}, ${hexToRgba(draftPalette.bgPanel, maskAlpha)}), url("${bgUrl}") center/cover`
            : draftPalette.bgPanel;
        const navBg = bgUrl
            ? `linear-gradient(${hexToRgba(draftPalette.bgNav, maskAlpha)}, ${hexToRgba(draftPalette.bgNav, maskAlpha)}), url("${bgUrl}") center/cover`
            : draftPalette.bgNav;
        $prev.css({
            background: panelBg,
            borderColor: draftPalette.border,
            color: draftPalette.textMain,
        });
        $prev.find('.acu-ts-prev-nav').css({
            background: navBg,
            borderColor: draftPalette.border,
        });
        $prev.find('.acu-ts-prev-tab').not('.active').css({
            background: draftPalette.btnBg,
            color: draftPalette.textMain,
            borderColor: draftPalette.border,
        });
        $prev.find('.acu-ts-prev-tab.active').css({
            background: draftPalette.btnActiveBg,
            color: draftPalette.btnActiveText,
            borderColor: draftPalette.btnActiveBg,
        });
        $prev.find('.acu-ts-prev-card').css({
            background: bgUrl ? hexToRgba(draftPalette.cardBg, Math.min(0.96, maskAlpha + 0.08)) : draftPalette.cardBg,
            borderColor: draftPalette.border,
        });
        $prev.find('.acu-ts-prev-title').css({ color: draftPalette.textMain });
        $prev.find('.acu-ts-prev-badge').css({
            background: mixHex(draftPalette.cardBg, draftPalette.accent, 0.18),
            color: draftPalette.accent,
            borderColor: draftPalette.border,
        });
        $prev.find('.acu-ts-prev-sub').css({ color: draftPalette.textSub });
        $prev.find('.acu-ts-prev-main').css({ color: draftPalette.textMain });
    };

    const syncFormFromDraft = () => {
        $overlay.find('#acu-ts-name').val(draftName);
        $overlay.find('#acu-ts-scheme').val(draftPalette.colorScheme === 'light' ? 'light' : 'dark');
        $overlay.find('#acu-ts-bgimg').val(draftPalette.bgImage || '');
        $overlay.find('#acu-ts-op').val(String(draftPalette.bgImageOpacity));
        $overlay.find('#acu-ts-op-val').text(`${draftPalette.bgImageOpacity}%`);
        $overlay.find('#acu-ts-blur').val(String(draftPalette.bgImageBlur));
        $overlay.find('#acu-ts-blur-val').text(`${draftPalette.bgImageBlur}px`);
        $overlay.find('#acu-ts-colors-grid').html(buildColorFieldsHtml());
        $overlay.find('#acu-ts-list').html(buildListHtml());
        updatePreview();
    };

    updatePreview();

    const close = () => $overlay.remove();
    $overlay.find('#acu-ts-close, #acu-ts-cancel').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-theme-studio-overlay')) close();
    });

    $overlay.find('#acu-ts-new').on('click', () => {
        editingId = null;
        draftName = `自定义主题 ${getCustomThemes().length + 1}`;
        draftPalette = extractEditablePaletteFromTheme(currentThemeId || 'dark');
        syncFormFromDraft();
        $overlay.find('#acu-ts-name').trigger('focus');
    });

    $overlay.find('#acu-ts-list')
        .on('click', '.acu-theme-studio-item', function (e) {
            if ($(e.target).closest('.acu-theme-item-del').length) return;
            const id = String($(this).attr('data-custom-theme-id') || '');
            const found = getCustomThemes().find(t => t.id === id);
            if (!found) return;
            editingId = found.id;
            draftName = found.name;
            draftPalette = deepClone(found.palette);
            syncFormFromDraft();
        })
        .on('click', '.acu-theme-item-del', function (e) {
            e.stopPropagation();
            const id = String($(this).attr('data-custom-theme-id') || '');
            if (!id) return;
            deleteCustomTheme(id);
            if (editingId === id) {
                const remain = getCustomThemes();
                if (remain.length > 0) {
                    editingId = remain[0].id;
                    draftName = remain[0].name;
                    draftPalette = deepClone(remain[0].palette);
                } else {
                    editingId = null;
                    draftName = '我的自定义主题';
                    draftPalette = createDefaultCustomPalette('dark');
                }
            }
            syncFormFromDraft();
            if (typeof onThemesChanged === 'function') onThemesChanged(id);
            showToast('info', '已删除自定义主题');
        });

    $overlay.find('#acu-ts-name').on('input', function () {
        draftName = String($(this).val() || '');
    });
    $overlay.find('#acu-ts-scheme').on('change', function () {
        draftPalette.colorScheme = String($(this).val()) === 'light' ? 'light' : 'dark';
        updatePreview();
    });
    $overlay.find('#acu-ts-clone-from').on('change', function () {
        const srcId = String($(this).val() || '');
        if (!srcId) return;
        draftPalette = extractEditablePaletteFromTheme(srcId);
        $(this).val('');
        syncFormFromDraft();
    });
    $overlay.find('#acu-ts-colors-grid')
        .on('input change', '.acu-theme-color-picker', function () {
            const k = String($(this).attr('data-color-key') || '');
            const hex = normalizeHexColor($(this).val(), draftPalette[k] || '#252525');
            draftPalette[k] = hex;
            $(this).siblings('.acu-theme-color-hex').val(hex);
            updatePreview();
        })
        .on('input change', '.acu-theme-color-hex', function () {
            const k = String($(this).attr('data-color-key') || '');
            const raw = String($(this).val() || '').trim();
            if (HEX_COLOR_RE.test(raw)) {
                const hex = normalizeHexColor(raw);
                draftPalette[k] = hex;
                $(this).siblings('.acu-theme-color-picker').val(hex);
                updatePreview();
            }
        });
    $overlay.find('#acu-ts-bgimg').on('input change', function () {
        draftPalette.bgImage = String($(this).val() || '').trim();
        updatePreview();
    });
    $overlay.find('#acu-ts-op').on('input change', function () {
        draftPalette.bgImageOpacity = clamp(Number($(this).val()) || 78, 15, 98);
        $overlay.find('#acu-ts-op-val').text(`${draftPalette.bgImageOpacity}%`);
        updatePreview();
    });
    $overlay.find('#acu-ts-blur').on('input change', function () {
        draftPalette.bgImageBlur = clamp(Number($(this).val()) || 0, 0, 20);
        $overlay.find('#acu-ts-blur-val').text(`${draftPalette.bgImageBlur}px`);
        updatePreview();
    });

    const handleSave = applyAfter => {
        const rawBg = String($overlay.find('#acu-ts-bgimg').val() || '').trim();
        if (rawBg && !sanitizeBackgroundImageUrl(rawBg)) {
            showToast('warning', '背景图仅支持安全的 http(s) 图片地址或 PNG/JPEG/WebP/GIF Base64');
            return;
        }
        draftPalette.bgImage = sanitizeBackgroundImageUrl(rawBg);
        const res = saveCustomTheme({
            name: String($overlay.find('#acu-ts-name').val() || '').trim(),
            colorScheme: draftPalette.colorScheme,
            palette: draftPalette,
        }, editingId);
        if (!res.ok) {
            showToast('warning', res.message || '保存失败');
            return;
        }
        editingId = res.theme.id;
        draftName = res.theme.name;
        draftPalette = deepClone(res.theme.palette);
        if (typeof onThemesChanged === 'function') onThemesChanged(null);
        if (applyAfter && typeof onApplyTheme === 'function') {
            onApplyTheme(res.theme.id);
            close();
            showToast('success', `已应用自定义主题「${res.theme.name}」`);
        } else {
            syncFormFromDraft();
            showToast('success', `已保存自定义主题「${res.theme.name}」`);
        }
    };

    $overlay.find('#acu-ts-save').on('click', () => handleSave(false));
    $overlay.find('#acu-ts-save-apply').on('click', () => handleSave(true));

    $overlay.find('#acu-ts-export').on('click', () => {
        const list = getCustomThemes();
        if (list.length === 0) {
            showToast('info', '当前暂无可导出的自定义主题');
            return;
        }
        const ok = downloadJsonFile(`acu-custom-themes-${new Date().toISOString().slice(0, 10)}.json`, exportCustomThemesData());
        showToast(ok ? 'success' : 'warning', ok ? `已导出 ${list.length} 套自定义主题` : '导出失败');
    });
    $overlay.find('#acu-ts-import').on('click', () => $overlay.find('#acu-ts-file').trigger('click'));
    $overlay.find('#acu-ts-file').on('change', async function () {
        const file = this.files && this.files[0];
        this.value = '';
        if (!file) return;
        try {
            const text = await readFileAsText(file);
            const res = importCustomThemesData(JSON.parse(text));
            syncFormFromDraft();
            if (typeof onThemesChanged === 'function') onThemesChanged(null);
            showToast('success', `已导入 ${res.imported} 套自定义主题`);
        } catch (err) {
            showToast('error', `导入失败: ${err?.message || '格式无效'}`);
        }
    });
}

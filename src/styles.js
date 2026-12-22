/**
 * 样式系统（深度融合骰子前端 UI/UX 视觉语言 + .acu-fe-root 宿主免疫隔离）：
 * 1. 纯色稳重卡片与面板背景（无浑浊透字），完整内置「极夜深空」「跟随酒馆」及 2.2+ 原生主题
 * 2. 严格隔离 SillyTavern 全局 button/input 及遗留脚本 CSS，杜绝标题纵向堆叠与按钮错位
 * 3. 统一收纳表格面板、3列仪表盘、卡片预览、右键菜单与 380px 设置弹窗样式
 * 4. 完整适配 龙血玄黄·数据库 2.2+ Vue V2 UI (#acu-app-v2 23 项 Token) + 旧版 popup
 */

import { FONTS, ROOT_CLASS, SCRIPT_ID, STORAGE_KEYS, THEME_VARS } from './constants.js';
import {
    buildCustomThemesCss,
    getResolvedThemeVars,
    isValidThemeId,
} from './customThemes.js';
import { getDB, getHostDocument, getHostWindow, getJQ } from './host.js';
import { buildSpecializationsCustomCss } from './specialize.js';
import { getDbBubbleSynced, setDbBubbleSynced } from './storage.js';
import { resolveColor, resolveTitleColor } from './utils.js';

export const STYLE_IDS = {
    MAIN: `${SCRIPT_ID}-styles`,
    CUSTOM_THEMES: `${SCRIPT_ID}-custom-themes`,
    CUSTOM_SPECS: `${SCRIPT_ID}-custom-specs`,
    FONT: `${SCRIPT_ID}-dynamic-font`,
    WEBFONT: `${SCRIPT_ID}-webfont`,
    DB_BEAUTIFY: `${SCRIPT_ID}-db-beautify`,
    DB_TOAST_MUTE: `${SCRIPT_ID}-db-toast-mute`,
};

const LEGACY_STYLE_IDS = [
    'acu_visualizer_ui_v13-styles',
    'acu_visualizer_ui_v13-dynamic-font',
    'acu-db-beautify-styles',
];

export function getNavigationFontMetrics(size) {
    const raw = typeof size === 'number' && Number.isFinite(size) ? size : Number(size);
    const fontSize = Math.max(10, Math.min(20, Math.round(Number.isFinite(raw) ? raw : 13)));
    return {
        fontSize,
        buttonSize: Math.max(28, Math.min(48, Math.round(fontSize * 2.46))),
        iconSize: Math.max(14, Math.min(22, Math.round(fontSize * 1.08))),
        paddingX: Math.max(10, Math.min(20, Math.round(fontSize * 0.92))),
    };
}

export function computeSmartMobileGridCols(tabCount) {
    const n = Number(tabCount);
    if (!Number.isFinite(n) || n <= 0) return 3;
    if (n <= 4) return Math.max(2, Math.floor(n));
    const empty3 = Math.ceil(n / 3) * 3 - n;
    const empty4 = Math.ceil(n / 4) * 4 - n;
    return empty4 <= empty3 ? 4 : 3;
}

export function buildCssVarsObject(config, extra = {}, options = {}) {
    const rawHighlight = config.highlightColor === 'theme' ? 'cyan' : (config.highlightColor || 'cyan');
    const colorVal = resolveColor(rawHighlight, 'cyan');
    const titleColorVal = resolveTitleColor(config);
    const parsedGridCols = config.gridColumns === 'auto' ? 0 : (Number(config.gridColumns) || 0);
    const smartMobileCols = parsedGridCols > 0
        ? parsedGridCols
        : computeSmartMobileGridCols(options.navTabCount);
    const gridCols = parsedGridCols > 0
        ? `repeat(${parsedGridCols}, minmax(0, 1fr))`
        : 'repeat(auto-fill, minmax(112px, 1fr))';
    const mobileNavCols = `repeat(${smartMobileCols}, minmax(0, 1fr))`;
    const navMetrics = getNavigationFontMetrics(config.navFontSize);
    const limitLongText = Boolean(config.limitLongText);

    return {
        '--acu-card-width': `${config.cardWidth || 280}px`,
        '--acu-font-size': `${config.fontSize || 13}px`,
        '--acu-opt-font-size': `${config.optionFontSize || 12}px`,
        '--acu-nav-font-size': `${navMetrics.fontSize}px`,
        '--acu-nav-button-size': `${navMetrics.buttonSize}px`,
        '--acu-nav-icon-size': `${navMetrics.iconSize}px`,
        '--acu-nav-button-padding-x': `${navMetrics.paddingX}px`,
        '--acu-dash-font-size': `${config.dashboardFontSize || 13}px`,
        '--acu-highlight': colorVal.main,
        '--acu-highlight-bg': colorVal.bg,
        '--acu-title-color': titleColorVal,
        '--acu-grid-cols': String(smartMobileCols),
        '--acu-nav-cols': gridCols,
        '--acu-mobile-nav-cols': mobileNavCols,
        '--acu-text-max-height': limitLongText ? '96px' : 'none',
        '--acu-text-overflow': limitLongText ? 'auto' : 'visible',
        ...extra,
    };
}

export function cssVarsToInlineStyle(varsObj) {
    return Object.entries(varsObj)
        .map(([k, v]) => `${k}:${v}`)
        .join('; ');
}

function buildThemeVariablesCss() {
    const baseBlocks = Object.keys(THEME_VARS).map(id => {
        const t = THEME_VARS[id];
        const nativeExtras = t.isNative
            ? `
            --acu-native-blur-bg: rgb(from var(--SmartThemeBlurTintColor, #191919) r g b / 1);
            --acu-native-chat-bg: rgb(from var(--SmartThemeChatTintColor, #191919) r g b / 1);
            --acu-native-bot-bg: rgb(from var(--SmartThemeBotMesBlurTintColor, #303030) r g b / 1);
            --acu-native-user-bg: rgb(from var(--SmartThemeUserMesBlurTintColor, #383838) r g b / 1);`
            : '';
        return `.acu-theme-${id} {
            color-scheme: ${t.colorScheme || 'dark'};${nativeExtras}
            --acu-bg-nav: ${t.bgNav};
            --acu-bg-panel: ${t.bgPanel};
            --acu-dialog-bg: ${t.dialogBg || t.bgPanel};
            --acu-border: ${t.border};
            --acu-text-main: ${t.textMain};
            --acu-ui-color: ${t.uiColor || t.accent || t.textMain};
            --acu-accent: ${t.accent || t.uiColor || t.btnActiveBg};
            --acu-text-sub: ${t.textSub};
            --acu-btn-bg: ${t.btnBg};
            --acu-btn-hover: ${t.btnHover};
            --acu-btn-active-bg: ${t.btnActiveBg};
            --acu-btn-active-text: ${t.btnActiveText};
            --acu-table-head: ${t.tableHead};
            --acu-table-hover: ${t.tableHover};
            --acu-opt-bg: ${t.optBg || t.btnBg};
            --acu-shadow: ${t.shadow};
            --acu-card-bg: ${t.cardBg};
            --acu-badge-bg: ${t.badgeBg};
            --acu-menu-bg: ${t.menuBg};
            --acu-menu-text: ${t.menuText};
            --acu-input-bg: ${t.inputBg};
            --acu-overlay-bg: ${t.overlayBg};
            --acu-hl-diff: ${t.hlDiff || t.accent || '#00d2d3'};
            --acu-hl-diff-bg: ${t.hlDiffBg || 'rgba(0, 210, 211, 0.18)'};
            --acu-success-text: ${t.successText || '#4cd964'};
            --acu-success-bg: ${t.successBg || 'rgba(76, 217, 100, 0.16)'};
            --acu-warning-text: ${t.warningText || '#ffa726'};
            --acu-warning-bg: ${t.warningBg || 'rgba(255, 167, 38, 0.16)'};
            --acu-error-text: ${t.errorText || '#ff6b6b'};
            --acu-error-bg: ${t.errorBg || 'rgba(255, 107, 107, 0.16)'};
            --acu-scrollbar-track: ${t.scrollbarTrack || t.bgPanel};
            --acu-scrollbar-thumb: ${t.scrollbarThumb || t.border};
        }`;
    }).join('\n');

    return `${baseBlocks}
        .acu-theme-native.${ROOT_CLASS} .acu-data-display,
        .acu-theme-native.${ROOT_CLASS} .acu-edit-dialog,
        .acu-theme-native.${ROOT_CLASS} .acu-option-panel {
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
        }
    `;
}

/**
 * 解析当前实际生效的数据库面板/弹窗主题 ID：
 * - 'default'（不覆写）→ null
 * - 'sync'（跟随前端）→ 使用 config.theme
 * - 具体主题 ID → 若存在于 THEME_VARS 中则采用
 */
export function resolveEffectiveDbThemeId(config) {
    if (!config || !config.dbTheme || config.dbTheme === 'default') return null;
    if (config.dbTheme === 'sync') {
        return isValidThemeId(config.theme) ? config.theme : 'dark';
    }
    return isValidThemeId(config.dbTheme) ? config.dbTheme : null;
}

const CONCRETE_COLOR_RE = /^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.\s,%/-]+\)|hsla?\(\s*[\d.\s,%a-z/-]+\)|[a-z]{3,24})$/i;

function isConcreteBubbleColor(val) {
    if (typeof val !== 'string') return false;
    const s = val.trim();
    if (!s || /var\(|color-mix\(|url\(|;/i.test(s)) return false;
    return CONCRETE_COLOR_RE.test(s);
}

function pickConcreteColor(val, fallback) {
    return isConcreteBubbleColor(val) ? val.trim() : fallback;
}

function toOpaqueBubbleColor(val, fallback) {
    const s = pickConcreteColor(val, fallback);
    const m = s.match(/^rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)$/i);
    if (m) {
        return `rgb(${Math.round(Number(m[1]))}, ${Math.round(Number(m[2]))}, ${Math.round(Number(m[3]))})`;
    }
    return s;
}

function probeNativeSmartThemeColors() {
    const fallback = {
        bg0: '#1f2228',
        bg1: '#272b33',
        bg2: '#313640',
        border: '#444852',
        text: '#dddddd',
        muted: '#aaaaaa',
        accent: '#88aadd',
    };
    const doc = getHostDocument();
    const win = getHostWindow();
    if (!doc || !doc.body || !win || typeof win.getComputedStyle !== 'function') {
        return fallback;
    }

    const probe = doc.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;top:-9999px;';
    try {
        doc.body.appendChild(probe);
        const readProp = (cssExpr, prop, fb, opaque = false) => {
            probe.style[prop] = '';
            probe.style[prop] = cssExpr;
            const computed = win.getComputedStyle(probe)[prop];
            return opaque ? toOpaqueBubbleColor(computed, fb) : pickConcreteColor(computed, fb);
        };
        return {
            bg0: readProp('var(--SmartThemeBlurTintColor, #1f2228)', 'backgroundColor', fallback.bg0, true),
            bg1: readProp('var(--SmartThemeChatTintColor, #272b33)', 'backgroundColor', fallback.bg1, true),
            bg2: readProp('var(--SmartThemeBotMesBlurTintColor, #313640)', 'backgroundColor', fallback.bg2, true),
            border: readProp('var(--SmartThemeBorderColor, #444852)', 'borderTopColor', fallback.border, false),
            text: readProp('var(--SmartThemeBodyColor, #dddddd)', 'color', fallback.text, false),
            muted: readProp('var(--SmartThemeEmColor, var(--SmartThemeQuoteColor, #aaaaaa))', 'color', fallback.muted, false),
            accent: readProp('var(--SmartThemeQuoteColor, var(--SmartThemeBodyColor, #88aadd))', 'color', fallback.accent, false),
        };
    } catch {
        return fallback;
    } finally {
        try { probe.remove(); } catch { /* ignore */ }
    }
}

function sanitizeBubbleFontFamily(rawFontVal) {
    const cleaned = String(rawFontVal || '')
        .split(',')
        .map(part => part.replace(/[^A-Za-z0-9\s'"._-]/g, '').trim())
        .filter(part => part && part !== "''" && part !== '""')
        .join(', ');
    return cleaned || "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif";
}

function parseRgbTriple(colorStr) {
    const s = String(colorStr || '').trim();
    const hex3 = s.match(/^#([0-9a-f]{3})$/i);
    if (hex3) {
        const h = hex3[1];
        return {
            r: parseInt(h[0] + h[0], 16),
            g: parseInt(h[1] + h[1], 16),
            b: parseInt(h[2] + h[2], 16),
        };
    }
    const hex6 = s.match(/^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/i);
    if (hex6) {
        const h = hex6[1];
        return {
            r: parseInt(h.slice(0, 2), 16),
            g: parseInt(h.slice(2, 4), 16),
            b: parseInt(h.slice(4, 6), 16),
        };
    }
    const rgb = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (rgb) {
        return {
            r: Math.max(0, Math.min(255, Math.round(Number(rgb[1]) || 0))),
            g: Math.max(0, Math.min(255, Math.round(Number(rgb[2]) || 0))),
            b: Math.max(0, Math.min(255, Math.round(Number(rgb[3]) || 0))),
        };
    }
    return null;
}

/**
 * 柔化高饱和荧光强调色，使数据库浮动气泡保持耐看、克制的哑光观感（拒绝刺眼荧光青/霓虹感）
 */
export function softenBubbleAccentColor(colorStr, isDark = true, { maxSat = 0.28, minLight = 0.62, maxLight = 0.74 } = {}) {
    const rgb = parseRgbTriple(colorStr);
    if (!rgb) return colorStr;
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h /= 6;
    }

    const clampedS = Math.min(s, maxSat);
    const clampedL = isDark
        ? Math.max(minLight, Math.min(maxLight, l))
        : Math.max(0.32, Math.min(0.46, l));

    const hue2rgb = (p, q, t) => {
        let tt = t;
        if (tt < 0) tt += 1;
        if (tt > 1) tt -= 1;
        if (tt < 1 / 6) return p + (q - p) * 6 * tt;
        if (tt < 1 / 2) return q;
        if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
        return p;
    };
    let nr;
    let ng;
    let nb;
    if (clampedS === 0) {
        nr = clampedL;
        ng = clampedL;
        nb = clampedL;
    } else {
        const q = clampedL < 0.5 ? clampedL * (1 + clampedS) : clampedL + clampedS - clampedL * clampedS;
        const p = 2 * clampedL - q;
        nr = hue2rgb(p, q, h + 1 / 3);
        ng = hue2rgb(p, q, h);
        nb = hue2rgb(p, q, h - 1 / 3);
    }
    const toHex = x => Math.max(0, Math.min(255, Math.round(x * 255))).toString(16).padStart(2, '0');
    return `#${toHex(nr)}${toHex(ng)}${toHex(nb)}`;
}

function mixRgbColors(colorA, colorB, weightB = 0.25, fallback = '#2b3137') {
    const a = parseRgbTriple(colorA);
    const b = parseRgbTriple(colorB);
    if (!a && !b) return fallback;
    if (!a) return colorB;
    if (!b) return colorA;
    const w = Math.max(0, Math.min(1, Number(weightB) || 0));
    const toHex = x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
    return `#${toHex(a.r + (b.r - a.r) * w)}${toHex(a.g + (b.g - a.g) * w)}${toHex(a.b + (b.b - a.b) * w)}`;
}

function computeDarkBubbleSurface(baseCardBg, fallback = '#2a3036') {
    return mixRgbColors(baseCardBg, '#ffffff', 0.045, fallback);
}

/**
 * 构建 龙血玄黄·数据库 2.2+ noticeBubble 浮动弹窗的外观配置（全量具体色值，绝不含 var()，哑光高级质感）
 */
export function buildNoticeBubbleAppearance(config) {
    const effectiveId = resolveEffectiveDbThemeId(config);
    if (!effectiveId || config.syncDbPopup === false) return null;

    const t = getResolvedThemeVars(effectiveId) || THEME_VARS.dark;
    const isDark = t.colorScheme === 'dark';
    const fontObj = FONTS.find(f => f.id === config.fontFamily) || FONTS[0];
    const fontFamily = sanitizeBubbleFontFamily(fontObj.val);
    const isSoftRadius = effectiveId === 'milk-dragon' || effectiveId === 'creamy-minimal' || effectiveId === 'jirai-kei';

    let bg;
    let jokeBg;
    let text;
    let muted;
    let border;
    let rawAccent;

    if (t.isNative) {
        const native = probeNativeSmartThemeColors();
        bg = isDark ? computeDarkBubbleSurface(native.bg1, '#2a2e36') : native.bg1;
        jokeBg = native.bg2;
        text = native.text;
        muted = native.muted;
        border = native.border;
        rawAccent = native.accent;
    } else {
        const rawBg = toOpaqueBubbleColor(t.v2Bg1 || t.cardBg || t.bgPanel, isDark ? '#252525' : '#fbfaf6');
        bg = isDark ? computeDarkBubbleSurface(rawBg, '#2b3036') : rawBg;
        jokeBg = toOpaqueBubbleColor(t.v2Bg2 || t.bgNav || t.tableHead, isDark ? '#2d3035' : '#f3ead2');
        text = pickConcreteColor(t.textMain, isDark ? '#f0f3f6' : '#222222');
        muted = pickConcreteColor(t.v2Text2 || t.textSub, isDark ? '#9aa3ad' : '#666666');
        border = pickConcreteColor(t.v2Border2 || t.border, isDark ? 'rgba(205, 217, 229, 0.16)' : '#cccccc');
        rawAccent = pickConcreteColor(t.v2Accent || t.accent || t.uiColor, isDark ? '#9b8cd9' : '#3b82f6');
    }

    // 统一气泡常规状态强调色：规划中(info) / 规划成功与完成(success) / 语录(joke) 100% 对齐同一套主题强调色，消除“规划中与规划成功两种字色”的割裂感
    const unifiedAccent = rawAccent;

    const warning = softenBubbleAccentColor(pickConcreteColor(t.warningText, isDark ? '#c9a35e' : '#b7791f'), isDark, { maxSat: 0.48, minLight: 0.58, maxLight: 0.70 });
    const danger = softenBubbleAccentColor(pickConcreteColor(t.errorText, isDark ? '#d07a74' : '#c53030'), isDark, { maxSat: 0.48, minLight: 0.58, maxLight: 0.70 });

    return {
        colors: {
            background: bg,
            text,
            muted,
            border,
            info: unifiedAccent,
            success: unifiedAccent,
            warning,
            error: danger,
            joke: unifiedAccent,
            jokeBackground: jokeBg,
            jokeHeading: unifiedAccent,
            danger,
            dangerText: danger,
        },
        borderRadius: isSoftRadius ? 14 : 10,
        fontFamily,
    };
}

let lastBubbleAppearanceSig = '';

/**
 * 夺舍/同步 龙血玄黄·数据库 2.2+ 的浮动通知弹窗（AutoCardUpdaterAPI.noticeBubble）
 * - 开启覆写且启用 syncDbPopup 时：实时推送对应主题配色与字体
 * - 切回「不覆写」或禁用同步弹窗时：若曾由本前端接管则无损 resetAppearance 恢复原生
 */
export function syncDatabaseNoticeBubble(config, { force = true } = {}) {
    const api = getDB();
    const bubble = api && api.noticeBubble;
    if (!bubble || typeof bubble.updateAppearance !== 'function') return false;

    const appearance = buildNoticeBubbleAppearance(config);
    if (!appearance) {
        lastBubbleAppearanceSig = '';
        if (getDbBubbleSynced() && typeof bubble.resetAppearance === 'function') {
            try {
                bubble.resetAppearance(['colors', 'fontFamily']);
            } catch {
                try {
                    bubble.resetAppearance();
                } catch {
                    // ignore
                }
            }
            setDbBubbleSynced(false);
        }
        return false;
    }

    const sig = JSON.stringify(appearance);
    if (!force && sig === lastBubbleAppearanceSig) {
        let alreadyApplied = true;
        if (typeof bubble.getAppearance === 'function') {
            try {
                const live = bubble.getAppearance();
                const liveColors = live && live.colors;
                if (liveColors) {
                    const bgMismatch = liveColors.background &&
                        String(liveColors.background).toLowerCase() !== String(appearance.colors.background).toLowerCase();
                    const infoMismatch = liveColors.info &&
                        String(liveColors.info).toLowerCase() !== String(appearance.colors.info).toLowerCase();
                    const successMismatch = liveColors.success &&
                        String(liveColors.success).toLowerCase() !== String(appearance.colors.success).toLowerCase();
                    if (bgMismatch || infoMismatch || successMismatch) {
                        alreadyApplied = false;
                    }
                }
            } catch {
                // ignore
            }
        }
        if (alreadyApplied) return true;
    }

    try {
        bubble.updateAppearance(appearance);
        lastBubbleAppearanceSig = sig;
        setDbBubbleSynced(true);
        return true;
    } catch {
        try {
            bubble.updateAppearance({ colors: appearance.colors });
            lastBubbleAppearanceSig = sig;
            setDbBubbleSynced(true);
            return true;
        } catch {
            return false;
        }
    }
}

const BUBBLE_INNER_CHILD_RE = /(?:__|-)(?:body|content|head|header|title|text|msg|message|dot|icon|indicator|row|actions?|btn|close|detail|meta|progress|container|wrap|wrapper|host|layer|root|anchor|stack|list)\b/i;

function collectHostBubbleShadowRoots(doc) {
    const roots = [];
    if (!doc || !doc.body || !doc.body.children) return roots;
    try {
        for (const node of Array.from(doc.body.children)) {
            if (!node || !node.shadowRoot) continue;
            const id = String(node.id || '');
            const cls = typeof node.className === 'string' ? node.className : '';
            if (/\bacu\b|acu-|auto-card-updater|bubble|notice|notify|toast|desk-?pet/i.test(`${id} ${cls}`)) {
                roots.push(node.shadowRoot);
            }
        }
    } catch {
        // ignore
    }
    return roots;
}

// 样式节点 / 样式表 -> 已解析条目。序列化整份酒馆样式表开销很大，内容未变时直接复用上次的文本与选择器扫描结果
const styleNodeScanCache = new WeakMap();
const styleSheetScanCache = new WeakMap();

function readStyleNodeEntry(node) {
    const text = String(node.textContent || '');
    const hit = styleNodeScanCache.get(node);
    if (hit && hit.text === text) return hit;
    const entry = { text };
    styleNodeScanCache.set(node, entry);
    return entry;
}

function readStyleSheetEntry(sheet) {
    // 跨域或尚未加载完成的样式表读取 cssRules 会抛错，由调用方跳过且不缓存
    const rules = sheet.cssRules;
    if (!rules) return null;
    const first = rules[0];
    const last = rules[rules.length - 1];
    const hit = styleSheetScanCache.get(sheet);
    if (hit && hit.ruleCount === rules.length && hit.first === first && hit.last === last) return hit;
    let text = '';
    for (const rule of rules) {
        const ruleText = rule && rule.cssText;
        if (ruleText && /bubble|notice|notify|pet|toast|speech|balloon|acu/i.test(ruleText)) {
            text += `${ruleText}\n`;
        }
    }
    const entry = { text, ruleCount: rules.length, first, last };
    styleSheetScanCache.set(sheet, entry);
    return entry;
}

function collectHostStyleEntries(doc) {
    const entries = [];
    if (!doc) return entries;
    const ownIds = new Set(Object.values(STYLE_IDS));
    const pushStyleNodes = root => {
        try {
            if (root && typeof root.querySelectorAll === 'function') {
                for (const node of root.querySelectorAll('style')) {
                    if (!node || (node.id && ownIds.has(node.id))) continue;
                    const entry = readStyleNodeEntry(node);
                    if (entry.text) entries.push(entry);
                }
            }
        } catch {
            // ignore
        }
    };
    pushStyleNodes(doc);
    for (const sr of collectHostBubbleShadowRoots(doc)) {
        pushStyleNodes(sr);
    }
    try {
        for (const sheet of doc.styleSheets || []) {
            try {
                if (sheet.ownerNode?.id && ownIds.has(sheet.ownerNode.id)) continue;
                const entry = readStyleSheetEntry(sheet);
                if (entry && entry.text) entries.push(entry);
            } catch {
                // ignore cross-origin stylesheet
            }
        }
    } catch {
        // ignore
    }
    return entries;
}

/** 汇总各样式条目命中的选择器（去重保序）；每个条目对同一扫描器只解析一次 */
function collectScannedSelectors(entries, cacheKey, scanCssText) {
    const found = new Set();
    for (const entry of entries) {
        if (!entry[cacheKey]) entry[cacheKey] = scanCssText(entry.text);
        for (const sel of entry[cacheKey]) found.add(sel);
    }
    return [...found];
}

function isValidCssSelector(sel, doc = null) {
    const s = String(sel || '').trim();
    if (!s || s.length > 180) return false;
    if (/[{}<>@;\n\r]/.test(s)) return false;
    if (/^(?:from|to|\d+%)\b/i.test(s)) return false;
    // 检查括号与方括号成对平衡
    let paren = 0;
    let bracket = 0;
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '(') paren++;
        else if (ch === ')') { paren--; if (paren < 0) return false; }
        else if (ch === '[') bracket++;
        else if (ch === ']') { bracket--; if (bracket < 0) return false; }
    }
    if (paren !== 0 || bracket !== 0) return false;
    try {
        const hw = getHostWindow();
        const cssObj = (hw && hw.CSS) || (typeof CSS !== 'undefined' ? CSS : null);
        if (cssObj && typeof cssObj.supports === 'function') {
            return cssObj.supports(`selector(${s})`);
        }
    } catch {
        // fallback to querySelector check below
    }
    if (doc && typeof doc.querySelector === 'function' && !/::?(?:before|after|first-line|first-letter|selection|placeholder|backdrop|marker)\b/i.test(s)) {
        try {
            doc.querySelector(s);
            return true;
        } catch {
            return false;
        }
    }
    return true;
}

function normalizeBubbleOverrideSelector(sel, inShadow = false, doc = null) {
    const clean = String(sel || '').trim();
    if (!clean || !isValidCssSelector(clean, doc)) return '';
    if (inShadow) return clean;
    if (/^html\b/i.test(clean)) return `html:root${clean.slice(4)}`;
    if (/^body\b/i.test(clean)) return `html ${clean}`;
    if (/^:root\b/i.test(clean)) return `html${clean}`;
    return `html body ${clean}`;
}

function scanWhiteBevelSelectors(rawCssText) {
    const found = [];
    const seen = new Set();
    const cssText = rawCssText.replace(/\/\*[\s\S]*?\*\//g, '');
    if (!/inset|linear-gradient|border-top/i.test(cssText)) return found;
    if (!/bubble|notice|notify|notification|pet|toast|speech|balloon|acu/i.test(cssText)) return found;

    const ruleRe = /([^{}@;]+)\{([^{}]+)\}/g;
    let match;
    while ((match = ruleRe.exec(cssText)) !== null) {
        const rawSel = match[1].trim();
        const decl = match[2];
        if (!rawSel || !decl) continue;
        const hasWhiteBevel = /box-shadow\s*:[^;]*\binset\b/i.test(decl);
        const hasTopStroke = /border-top(?:-color)?\s*:[^;]*(?:rgba?\(\s*255|hsla?\(\s*0\s*,\s*0%\s*,\s*100%|#fff|white|var\(|[2-4]px)/i.test(decl);
        const hasBubbleGradient = /background(?:-image)?\s*:[^;]*linear-gradient/i.test(decl);
        if (!hasWhiteBevel && !hasTopStroke && !hasBubbleGradient) continue;
        const selectors = rawSel.split(',').map(s => s.trim()).filter(Boolean);
        for (const sel of selectors) {
            if (!/bubble|notice|notify|notification|pet|toast|speech|balloon|acu-pop/i.test(sel)) continue;
            if (/:hover|:active|:focus|::?before|::?after|button|input/i.test(sel)) continue;
            if (BUBBLE_INNER_CHILD_RE.test(sel)) continue;
            if (sel.length > 180 || /[{}<>]/.test(sel)) continue;
            if (!seen.has(sel)) {
                seen.add(sel);
                found.push(sel);
            }
        }
    }
    return found;
}

/**
 * 扫描当前宿主文档与气泡 Shadow DOM 样式（只读，零侵入），定位数据库 2.2+ 浮动通知气泡外层容器中硬编码的
 * 顶边内阴影（box-shadow: ... inset ...）、顶部高亮描边与顶部渐变层，严格排除内层文本子容器、透明定位包裹层与伪元素
 */
export function discoverNoticeBubbleWhiteBevelSelectors(doc, entries = collectHostStyleEntries(doc)) {
    return collectScannedSelectors(entries, 'bevel', scanWhiteBevelSelectors);
}

function scanTopHighlightPseudos(rawCssText) {
    const found = [];
    const seen = new Set();
    const cssText = rawCssText.replace(/\/\*[\s\S]*?\*\//g, '');
    if (!/::?(?:before|after)/i.test(cssText)) return found;
    if (!/bubble|notice|notify|notification|pet|toast|speech|balloon|acu/i.test(cssText)) return found;

    const ruleRe = /([^{}@;]+)\{([^{}]+)\}/g;
    let match;
    while ((match = ruleRe.exec(cssText)) !== null) {
        const rawSel = match[1].trim();
        const decl = match[2];
        if (!rawSel || !decl) continue;
        if (/transform\s*:[^;]*rotate|clip-path\s*:|border-bottom-color\s*:/i.test(decl)) continue;
        const isTopHighlight = /box-shadow\s*:[^;]*\binset\b|border-top\s*:|background(?:-image)?\s*:[^;]*linear-gradient|height\s*:\s*[12]px/i.test(decl);
        if (!isTopHighlight) continue;
        const selectors = rawSel.split(',').map(s => s.trim()).filter(Boolean);
        for (const sel of selectors) {
            if (!/::?(?:before|after)\b/i.test(sel)) continue;
            if (!/bubble|notice|notify|notification|pet|toast|speech|balloon|acu-pop/i.test(sel)) continue;
            if (BUBBLE_INNER_CHILD_RE.test(sel)) continue;
            if (sel.length > 180 || /[{}<>]/.test(sel)) continue;
            if (!seen.has(sel)) {
                seen.add(sel);
                found.push(sel);
            }
        }
    }
    return found;
}

/**
 * 扫描浮动气泡外层容器通过 ::before / ::after 绘制的顶部 1~2px 白光高光条（排除旋转三角箭头）
 */
export function discoverNoticeBubbleTopHighlightPseudos(doc, entries = collectHostStyleEntries(doc)) {
    return collectScannedSelectors(entries, 'pseudo', scanTopHighlightPseudos);
}

function scanDotSelectors(rawCssText) {
    const found = [];
    const seen = new Set();
    const cssText = rawCssText.replace(/\/\*[\s\S]*?\*\//g, '');
    if (!/bubble|notice|notify|pet|toast/i.test(cssText) || !/dot|indicator|pulse/i.test(cssText)) return found;
    const ruleRe = /([^{}@;]+)\{([^{}]+)\}/g;
    let match;
    while ((match = ruleRe.exec(cssText)) !== null) {
        const rawSel = match[1].trim();
        const decl = match[2];
        if (!rawSel || !decl) continue;
        if (!/box-shadow\s*:|filter\s*:|animation\s*:/i.test(decl)) continue;
        const selectors = rawSel.split(',').map(s => s.trim()).filter(Boolean);
        for (const sel of selectors) {
            if (!/dot|indicator|pulse/i.test(sel)) continue;
            if (!/bubble|notice|notify|pet|toast|acu/i.test(sel)) continue;
            if (sel.length > 180 || /[{}<>]/.test(sel)) continue;
            if (!seen.has(sel)) {
                seen.add(sel);
                found.push(sel);
            }
        }
    }
    return found;
}

/**
 * 扫描浮动气泡状态圆点的荧光光晕选择器，用于去除刺眼的外发光环
 */
export function discoverNoticeBubbleDotSelectors(doc, entries = collectHostStyleEntries(doc)) {
    return collectScannedSelectors(entries, 'dot', scanDotSelectors);
}

/**
 * 构建 龙血玄黄·数据库 2.2+ (#acu-app-v2 主界面/编辑器/AcuDialogHost 弹窗/浮动气泡) + 旧版 (.auto-card-updater-popup) 的双轨主题覆写 CSS
 */
export function buildDatabaseThemeCss(
    config,
    extraBubbleSelectors = [],
    extraDotSelectors = [],
    extraPseudoSelectors = [],
    { inShadow = false } = {}
) {
    const effectiveId = resolveEffectiveDbThemeId(config);
    if (!effectiveId) return '';
    const t = getResolvedThemeVars(effectiveId) || THEME_VARS.dark;
    const h = resolveColor(config.highlightColor === 'theme' ? 'cyan' : (config.highlightColor || 'cyan'), 'cyan');
    const fontVal = (FONTS.find(f => f.id === config.fontFamily) || FONTS[0]).val;
    const isDark = t.colorScheme === 'dark';

    const v2Bg0 = t.v2Bg0 || t.dialogBg || t.bgPanel;
    const v2Bg1 = t.v2Bg1 || t.cardBg;
    const v2Bg2 = t.v2Bg2 || t.badgeBg;
    const v2Sidebar = t.v2SidebarBg || v2Bg0;
    const v2Accent = t.v2Accent || t.accent || t.uiColor || h.main;
    const v2Accent2 = t.v2Accent2 || v2Accent;
    const v2OnAccent = t.v2OnAccent || t.btnActiveText || '#ffffff';
    const v2AccentGlow = t.v2AccentGlow || t.hlDiffBg || h.bg;
    const v2Hover = t.v2HoverOverlay || (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(17, 17, 15, 0.07)');
    const v2Border = t.v2Border || t.border;
    const v2Border2 = t.v2Border2 || t.border;
    const v2Text2 = t.v2Text2 || t.textSub;
    const v2Text3 = t.v2Text3 || t.textSub;
    const v2Success = t.successText || (isDark ? '#4cd964' : '#2f855a');
    const v2Warning = t.warningText || (isDark ? '#ffa726' : '#b7791f');
    const v2Danger = t.errorText || (isDark ? '#ff6b6b' : '#c53030');
    const isSoftRadius = effectiveId === 'milk-dragon' || effectiveId === 'creamy-minimal' || effectiveId === 'jirai-kei';
    const radiusLg = isSoftRadius ? '16px' : '10px';
    const radiusMd = isSoftRadius ? '12px' : '8px';
    const radiusSm = isSoftRadius ? '10px' : '6px';

    // 严格仅匹配外层气泡卡片（兼容 BEM __card/__panel/__surface 外壳），排除内层文本/图标子元素及透明定位包裹层
    // 注意：绝不可使用 :not([class*="-anchor"])，否则会误杀数据库 NoticeBubble.vue 的 .acu-notice-bubble.is-anchored 导致白边上描边失效！
    const NOT_INNER_CHILD = ':not([class*="-body"]):not([class*="__body"]):not([class*="-content"]):not([class*="__content"]):not([class*="-head"]):not([class*="__head"]):not([class*="-header"]):not([class*="__header"]):not([class*="-title"]):not([class*="__title"]):not([class*="-text"]):not([class*="__text"]):not([class*="-msg"]):not([class*="__msg"]):not([class*="-message"]):not([class*="__message"]):not([class*="-dot"]):not([class*="__dot"]):not([class*="-icon"]):not([class*="__icon"]):not([class*="-indicator"]):not([class*="__indicator"]):not([class*="-row"]):not([class*="__row"]):not([class*="-actions"]):not([class*="__actions"]):not([class*="-close"]):not([class*="__close"]):not([class*="-detail"]):not([class*="__detail"]):not([class*="-tools"]):not([class*="__tools"]):not([class*="-tail"]):not([class*="__tail"]):not([class*="-hint"]):not([class*="__hint"]):not([class*="-container"]):not([class*="__container"]):not([class*="-wrap"]):not([class*="__wrap"]):not([class*="-wrapper"]):not([class*="__wrapper"]):not([class*="-host"]):not([class*="__host"]):not([class*="-layer"]):not([class*="__layer"]):not([class*="-root"]):not([class*="__root"]):not([class*="__anchor"]):not([class*="-stack"]):not([class*="__stack"]):not([class*="-list"]):not([class*="__list"]):not([id*="container"]):not([id*="host"]):not([id*="root"]):not([id*="wrap"]):not(button)';
    const prefix = inShadow ? '' : 'html body ';
    const hostDoc = getHostDocument();
    const fallbackOuterSelectors = [
        `${prefix}#acu-app-v2 [class*="notice-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}#acu-app-v2 [class*="pet-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}#acu-app-v2 .acu-v2-app > :not(.acu-v2-app__shell) > [role="status"]${NOT_INNER_CHILD}`,
        `${prefix}#acu-app-v2 .acu-v2-app > :not(.acu-v2-app__shell) > [role="alert"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="acu-pet-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="acu-desk-pet-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="desk-pet-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="desk-pet"] [class*="bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="speech-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="pet-speech"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="acu-notification"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="acu-status-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="acu-toast-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="acu-notify"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="acu-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[class*="pet-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[id*="acu-notice-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[id*="acu-pet-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[id*="acu-desk-pet-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[id*="acu-bubble"]${NOT_INNER_CHILD}`,
        `${prefix}[id*="acu-notify"]${NOT_INNER_CHILD}`,
        `${prefix}.acu-v2-notice-bubble${NOT_INNER_CHILD}`,
        `${prefix}[data-acu-notice-bubble]${NOT_INNER_CHILD}`,
    ];
    const validatedExtraOuter = Array.isArray(extraBubbleSelectors)
        ? extraBubbleSelectors.map(s => normalizeBubbleOverrideSelector(s, inShadow, hostDoc)).filter(Boolean)
        : [];
    const fallbackDotSelectors = [
        `${prefix}#acu-app-v2 [class*="bubble"] [class*="dot"]`,
        `${prefix}#acu-app-v2 [class*="notice"] [class*="dot"]`,
        `${prefix}[class*="acu-notice"] [class*="dot"]`,
        `${prefix}[class*="acu-notify"] [class*="dot"]`,
        `${prefix}[class*="acu-pet"] [class*="dot"]`,
        `${prefix}[data-acu-notice-bubble] [class*="dot"]`,
    ];
    const validatedExtraDot = Array.isArray(extraDotSelectors)
        ? extraDotSelectors.map(s => normalizeBubbleOverrideSelector(s, inShadow, hostDoc)).filter(Boolean)
        : [];
    const bubblePseudoSelectors = Array.isArray(extraPseudoSelectors)
        ? extraPseudoSelectors.map(s => normalizeBubbleOverrideSelector(s, inShadow, hostDoc)).filter(Boolean)
        : [];
    const bubbleSurface = isDark ? computeDarkBubbleSurface(v2Bg1, '#2b3036') : v2Bg1;
    const bubbleOuterDecls = `
            background: ${bubbleSurface} !important;
            background-image: none !important;
            color: ${t.textMain} !important;
            border: 1px solid ${v2Border2} !important;
            border-color: ${v2Border2} !important;
            border-top-color: ${v2Border2} !important;
            border-top-width: 1px !important;
            box-shadow: 0 10px 28px ${t.shadow} !important;`;
    const extraOuterCss = validatedExtraOuter.length > 0
        ? `
        ${validatedExtraOuter.join(',\n        ')} {${bubbleOuterDecls}
        }`
        : '';
    const extraDotCss = validatedExtraDot.length > 0
        ? `
        ${validatedExtraDot.join(',\n        ')} {
            box-shadow: none !important;
            filter: none !important;
        }`
        : '';
    const pseudoResetCss = bubblePseudoSelectors.length > 0
        ? `
        ${bubblePseudoSelectors.join(',\n        ')} {
            background: none !important;
            background-image: none !important;
            box-shadow: none !important;
            border-top: none !important;
        }`
        : '';
    const bubblePreStyleCss = config.syncDbPopup !== false
        ? `
        /* 独立高优先级专属规则块（零动态选择器混入，绝不被第三方非法选择器连坐丢弃）：直击 NoticeBubble.vue 根节点抹除顶部白边 inset 0 1px 0 #fff */
        ${prefix}.acu-notice-bubble.acu-notice-bubble.acu-notice-bubble,
        ${prefix}.acu-desk-pet-layer .acu-notice-bubble,
        ${prefix}.acu-notice-bubble.is-anchored,
        ${prefix}.acu-notice-bubble.is-docked {${bubbleOuterDecls}
        }
        ${prefix}.acu-notice-bubble.acu-notice-bubble .acu-notice-bubble__heading::before,
        ${prefix}.acu-notice-bubble__heading::before {
            box-shadow: none !important;
            filter: none !important;
        }
        ${prefix}.acu-notice-bubble.acu-notice-bubble .acu-notice-bubble__tail,
        ${prefix}.acu-notice-bubble__tail {
            background: ${bubbleSurface} !important;
            border-color: ${v2Border2} !important;
        }
        /* 通用兜底规则块（独立隔离，兼容旧版/其他皮肤气泡类名） */
        ${fallbackOuterSelectors.join(',\n        ')} {${bubbleOuterDecls}
        }${extraOuterCss}${pseudoResetCss}
        ${fallbackDotSelectors.join(',\n        ')} {
            box-shadow: none !important;
            filter: none !important;
        }${extraDotCss}`
        : '';

    if (inShadow) {
        return bubblePreStyleCss.trim();
    }

    return `
        /* 龙血玄黄·数据库 2.2+ Vue V2 UI (#acu-app-v2 主壳层 / 表格编辑器 / AcuDialogHost 弹窗) 全 23 项 Token 夺舍覆写 */
        html body #acu-app-v2 {
            color-scheme: ${t.colorScheme || 'dark'} !important;
            --acu-bg-0: ${v2Bg0} !important;
            --acu-bg-1: ${v2Bg1} !important;
            --acu-bg-2: ${v2Bg2} !important;
            --acu-sidebar-bg: ${v2Sidebar} !important;
            --acu-hover-overlay: ${v2Hover} !important;
            --acu-border: ${v2Border} !important;
            --acu-border-2: ${v2Border2} !important;
            --acu-text-1: ${t.textMain} !important;
            --acu-text-2: ${v2Text2} !important;
            --acu-text-3: ${v2Text3} !important;
            --acu-accent: ${v2Accent} !important;
            --acu-accent-2: ${v2Accent2} !important;
            --acu-on-accent: ${v2OnAccent} !important;
            --acu-accent-glow: ${v2AccentGlow} !important;
            --acu-success: ${v2Success} !important;
            --acu-warning: ${v2Warning} !important;
            --acu-danger: ${v2Danger} !important;
            --acu-font-ui: ${fontVal} !important;
            --acu-font-mono: Consolas, Menlo, Monaco, "Courier New", monospace !important;
            --acu-radius-lg: ${radiusLg} !important;
            --acu-radius-md: ${radiusMd} !important;
            --acu-radius-sm: ${radiusSm} !important;
            --acu-shadow: 0 14px 36px ${t.shadow} !important;
        }
${bubblePreStyleCss}

        /* 兼容旧版数据库弹窗 (.auto-card-updater-popup / .acu-window) */
        .acu-window {
            background: ${t.bgPanel} !important;
            box-shadow: 0 8px 28px ${t.shadow} !important;
            border: 1px solid ${t.border} !important;
        }
        .acu-window .acu-window-header,
        .auto-card-updater-popup .acu-header,
        .auto-card-updater-popup .acu-tabs-nav {
            background: ${t.bgNav} !important;
            border-color: ${t.border} !important;
        }
        .acu-window .acu-window-title,
        .auto-card-updater-popup h3,
        .auto-card-updater-popup h4 {
            color: ${t.textMain} !important;
            border-bottom-color: ${t.border} !important;
        }
        .acu-window-overlay {
            background-color: ${t.overlayBg} !important;
        }
        .auto-card-updater-popup {
            --acu-bg-0: ${v2Bg0} !important;
            --acu-bg-1: ${v2Bg1} !important;
            --acu-bg-2: ${v2Bg2} !important;
            --acu-border: ${v2Border} !important;
            --acu-border-2: ${v2Border2} !important;
            --acu-text-1: ${t.textMain} !important;
            --acu-text-2: ${v2Text2} !important;
            --acu-text-3: ${v2Text3} !important;
            --acu-accent: ${v2Accent} !important;
            font-family: ${fontVal} !important;
        }
        .auto-card-updater-popup .acu-card,
        .auto-card-updater-popup .settings-section {
            background: ${t.cardBg} !important;
            border-color: ${t.border} !important;
            color: ${t.textMain} !important;
        }
        .auto-card-updater-popup button,
        .auto-card-updater-popup .button {
            border-radius: 6px !important;
            background: ${t.btnBg} !important;
            color: ${t.textMain} !important;
            border: 1px solid ${t.border} !important;
        }
        .auto-card-updater-popup button.primary,
        .auto-card-updater-popup .button.primary,
        .auto-card-updater-popup .acu-tab-button.active {
            background: ${t.btnActiveBg} !important;
            color: ${t.btnActiveText} !important;
            border-color: transparent !important;
        }
    `;
}

function collectToastDocuments() {
    const docs = [];
    const add = doc => {
        try {
            if (doc && !docs.includes(doc)) docs.push(doc);
        } catch {
            // ignore
        }
    };
    add(getHostDocument());
    if (typeof window !== 'undefined') {
        try { add(window.document); } catch { /* ignore */ }
        try { add(window.parent?.document); } catch { /* ignore */ }
        try { add(window.top?.document); } catch { /* ignore */ }
    }
    return docs;
}

/**
 * 数据库弹窗静音控制（兼容选项 → 🔔 数据库弹窗：启用 / 禁用）：
 * 禁用时隐藏数据库的 toast 通知及浮动气泡提示，启用或卸载脚本时立即恢复
 */
export function applyDatabaseToastMute(config) {
    const mute = Boolean(config && config.dbToastEnabled === false);
    const docs = collectToastDocuments();
    for (const doc of docs) {
        try {
            const existing = doc.getElementById(STYLE_IDS.DB_TOAST_MUTE);
            if (mute) {
                const discovered = discoverNoticeBubbleWhiteBevelSelectors(doc);
                const selectors = [
                    '#toast-container .acu-toast',
                    '.toast.acu-toast',
                    '.acu-toast.toast',
                    '.acu-notice-bubble',
                    '.acu-v2-notice-bubble',
                    '#acu-notice-bubble-container',
                    '[data-acu-notice-bubble]',
                    '#acu-app-v2 [class*="bubble"]:not(button)',
                    '#acu-app-v2 .acu-v2-app > :not(.acu-v2-app__shell) [role="status"]',
                    ...discovered,
                ];
                const css = `${selectors.join(',\n')} {\n    display: none !important;\n}\n`;
                if (!existing) {
                    const style = doc.createElement('style');
                    style.id = STYLE_IDS.DB_TOAST_MUTE;
                    style.textContent = css;
                    (doc.head || doc.documentElement)?.appendChild(style);
                } else {
                    existing.textContent = css;
                }
                doc.querySelectorAll('.acu-toast').forEach(node => node.remove());
            } else if (existing) {
                existing.remove();
            }
        } catch {
            // ignore cross-origin or readonly document
        }
    }
}

function readCachedBubbleSelectors() {
    try {
        const hw = getHostWindow();
        const ls = (hw && hw.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
        if (!ls || typeof ls.getItem !== 'function') return { outer: [], dot: [], pseudo: [] };
        const raw = ls.getItem(STORAGE_KEYS.DB_BUBBLE_SELECTORS);
        if (!raw) return { outer: [], dot: [], pseudo: [] };
        const parsed = JSON.parse(raw);
        const cleanArr = arr => (Array.isArray(arr) ? arr.filter(s => isValidCssSelector(s)) : []);
        return {
            outer: cleanArr(parsed?.outer),
            dot: cleanArr(parsed?.dot),
            pseudo: cleanArr(parsed?.pseudo),
        };
    } catch {
        return { outer: [], dot: [], pseudo: [] };
    }
}

function saveCachedBubbleSelectors(outer, dot, pseudo) {
    try {
        const hw = getHostWindow();
        const ls = (hw && hw.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
        if (!ls || typeof ls.setItem !== 'function') return;
        const payload = JSON.stringify({
            outer: outer.slice(0, 32),
            dot: dot.slice(0, 32),
            pseudo: pseudo.slice(0, 32),
        });
        if (ls.getItem(STORAGE_KEYS.DB_BUBBLE_SELECTORS) !== payload) {
            ls.setItem(STORAGE_KEYS.DB_BUBBLE_SELECTORS, payload);
        }
    } catch {
        // ignore quota or readonly storage
    }
}

function mergeUniqueStrings(a, b) {
    const out = [];
    const seen = new Set();
    for (const item of [...(a || []), ...(b || [])]) {
        const s = String(item || '').trim();
        if (s && !seen.has(s)) {
            seen.add(s);
            out.push(s);
        }
    }
    return out;
}

function savePreloadDbCss(cssText) {
    try {
        const hw = getHostWindow();
        const ls = (hw && hw.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
        if (!ls) return;
        if (cssText && typeof cssText === 'string' && cssText.length <= 65536) {
            if (ls.getItem(STORAGE_KEYS.DB_BEAUTIFY_PRELOAD) !== cssText) {
                ls.setItem(STORAGE_KEYS.DB_BEAUTIFY_PRELOAD, cssText);
            }
        } else if (typeof ls.removeItem === 'function') {
            ls.removeItem(STORAGE_KEYS.DB_BEAUTIFY_PRELOAD);
        }
    } catch {
        // ignore quota or readonly storage
    }
}

/**
 * 0ms 同步预注入：在脚本求值首行（早于 $(document).ready 与 IndexedDB 读取）立即向所有宿主文档挂载数据库气泡去白边覆写样式
 */
export function preloadDatabaseStylesFromCache() {
    try {
        const hw = getHostWindow();
        const ls = (hw && hw.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
        if (!ls || typeof ls.getItem !== 'function') return false;
        const cachedCss = ls.getItem(STORAGE_KEYS.DB_BEAUTIFY_PRELOAD);
        if (!cachedCss || typeof cachedCss !== 'string' || !cachedCss.trim()) return false;
        let applied = false;
        for (const doc of collectToastDocuments()) {
            try {
                if (!doc || !doc.head) continue;
                let styleEl = doc.getElementById(STYLE_IDS.DB_BEAUTIFY);
                if (!styleEl) {
                    styleEl = doc.createElement('style');
                    styleEl.id = STYLE_IDS.DB_BEAUTIFY;
                    doc.head.appendChild(styleEl);
                } else if (doc.head.lastElementChild !== styleEl) {
                    doc.head.appendChild(styleEl);
                }
                if (styleEl.textContent !== cachedCss) {
                    styleEl.textContent = cachedCss;
                }
                applied = true;
            } catch {
                // ignore
            }
        }
        return applied;
    } catch {
        return false;
    }
}

export function injectDatabaseStyles(config, { forceBubbleSync = true } = {}) {
    const doc = getHostDocument();
    if (!doc || !doc.head) return;

    // 关键顺序：先同步 noticeBubble 外观（触发数据库懒注入气泡 <style>），再扫描其真实选择器并将我方覆写样式压在 head 最末尾，彻底杜绝刷新后白边上描边赢过级联
    syncDatabaseNoticeBubble(config, { force: forceBubbleSync });

    const existing = doc.getElementById(STYLE_IDS.DB_BEAUTIFY);
    const styleEntries = collectHostStyleEntries(doc);
    const liveBubbleSelectors = discoverNoticeBubbleWhiteBevelSelectors(doc, styleEntries);
    const liveDotSelectors = discoverNoticeBubbleDotSelectors(doc, styleEntries);
    const livePseudoSelectors = discoverNoticeBubbleTopHighlightPseudos(doc, styleEntries);
    // 合并历史缓存的数据库真实气泡选择器：刷新第 0 帧即可在数据库懒注入样式前提前精准命中，消除「先闪一下白边再消失」
    const cached = readCachedBubbleSelectors();
    const extraBubbleSelectors = mergeUniqueStrings(cached.outer, liveBubbleSelectors);
    const extraDotSelectors = mergeUniqueStrings(cached.dot, liveDotSelectors);
    const extraPseudoSelectors = mergeUniqueStrings(cached.pseudo, livePseudoSelectors);
    if (liveBubbleSelectors.length > 0 || liveDotSelectors.length > 0 || livePseudoSelectors.length > 0) {
        saveCachedBubbleSelectors(extraBubbleSelectors, extraDotSelectors, extraPseudoSelectors);
    }
    const css = buildDatabaseThemeCss(config, extraBubbleSelectors, extraDotSelectors, extraPseudoSelectors);
    savePreloadDbCss(css);
    const v2Root = doc.getElementById('acu-app-v2');
    const effectiveId = resolveEffectiveDbThemeId(config);
    const shadowRoots = collectHostBubbleShadowRoots(doc);
    const allDocs = collectToastDocuments();
    if (!allDocs.includes(doc)) allDocs.unshift(doc);

    if (css) {
        for (const targetDoc of allDocs) {
            try {
                if (!targetDoc || !targetDoc.head) continue;
                let styleEl = targetDoc === doc ? existing : targetDoc.getElementById(STYLE_IDS.DB_BEAUTIFY);
                if (!styleEl) {
                    styleEl = targetDoc.createElement('style');
                    styleEl.id = STYLE_IDS.DB_BEAUTIFY;
                    targetDoc.head.appendChild(styleEl);
                } else if (targetDoc.head.lastElementChild !== styleEl) {
                    // 始终置于 head 末尾，压过数据库懒加载后追加的 <style id="acu-v2-theme"> 与气泡样式表
                    targetDoc.head.appendChild(styleEl);
                }
                if (styleEl.textContent !== css) {
                    styleEl.textContent = css;
                }
            } catch {
                // ignore
            }
        }
        const themeObj = effectiveId ? getResolvedThemeVars(effectiveId) : null;
        if (v2Root && themeObj?.colorScheme) {
            v2Root.style.colorScheme = themeObj.colorScheme;
        }

        // 若数据库通知气泡挂载在开放 Shadow DOM 内，同步向其 shadowRoot 末尾注入无 html/body 前缀的同款覆写样式
        if (shadowRoots.length > 0) {
            const shadowCss = buildDatabaseThemeCss(
                config,
                extraBubbleSelectors,
                extraDotSelectors,
                extraPseudoSelectors,
                { inShadow: true }
            );
            for (const sr of shadowRoots) {
                try {
                    let srStyle = typeof sr.getElementById === 'function'
                        ? sr.getElementById(STYLE_IDS.DB_BEAUTIFY)
                        : sr.querySelector?.(`#${STYLE_IDS.DB_BEAUTIFY}`);
                    if (shadowCss) {
                        if (!srStyle) {
                            srStyle = doc.createElement('style');
                            srStyle.id = STYLE_IDS.DB_BEAUTIFY;
                            sr.appendChild(srStyle);
                        } else if (sr.lastElementChild !== srStyle) {
                            sr.appendChild(srStyle);
                        }
                        if (srStyle.textContent !== shadowCss) {
                            srStyle.textContent = shadowCss;
                        }
                    } else if (srStyle) {
                        srStyle.remove();
                    }
                } catch {
                    // ignore shadowRoot restrictions
                }
            }
        }
    } else {
        for (const targetDoc of allDocs) {
            try {
                const el = targetDoc === doc ? existing : targetDoc?.getElementById?.(STYLE_IDS.DB_BEAUTIFY);
                if (el) el.remove();
            } catch {
                // ignore
            }
        }
        if (v2Root) v2Root.style.removeProperty('color-scheme');
        for (const sr of shadowRoots) {
            try {
                const srStyle = typeof sr.getElementById === 'function'
                    ? sr.getElementById(STYLE_IDS.DB_BEAUTIFY)
                    : sr.querySelector?.(`#${STYLE_IDS.DB_BEAUTIFY}`);
                if (srStyle) srStyle.remove();
            } catch {
                // ignore
            }
        }
    }
}

function ensureWebFontLoaded(fontObj) {
    const doc = getHostDocument();
    if (!doc || !doc.head) return;
    const existing = doc.getElementById(STYLE_IDS.WEBFONT);

    if (!fontObj || !fontObj.webfont) return;
    const href = `https://fonts.loli.net/css2?family=${fontObj.webfont}&display=swap`;
    if (existing && existing.getAttribute('href') === href) return;
    if (existing) existing.remove();

    const link = doc.createElement('link');
    link.id = STYLE_IDS.WEBFONT;
    link.rel = 'stylesheet';
    link.href = href;
    doc.head.appendChild(link);
}

/** 根元素上随配置变化的类名：主题 + 更新高亮样式 */
export function getRootThemeClass(config) {
    const base = `acu-theme-${config.theme}`;
    return config.highlightStyle === 'text' ? base : `${base} acu-hl-row`;
}

export function applyConfigStyles(config) {
    const doc = getHostDocument();
    const $ = getJQ();
    if (!doc || !doc.head) return;

    const fontObj = FONTS.find(f => f.id === config.fontFamily) || FONTS[0];
    ensureWebFontLoaded(fontObj);

    let fontStyleEl = doc.getElementById(STYLE_IDS.FONT);
    if (!fontStyleEl) {
        fontStyleEl = doc.createElement('style');
        fontStyleEl.id = STYLE_IDS.FONT;
        doc.head.appendChild(fontStyleEl);
    }
    fontStyleEl.textContent = `
        .${ROOT_CLASS}, .${ROOT_CLASS} *:not(i[class*="fa-"]) {
            font-family: ${fontObj.val} !important;
        }
    `;

    const customThemesCss = buildCustomThemesCss();
    let customStyleEl = doc.getElementById(STYLE_IDS.CUSTOM_THEMES);
    if (customThemesCss) {
        if (!customStyleEl) {
            customStyleEl = doc.createElement('style');
            customStyleEl.id = STYLE_IDS.CUSTOM_THEMES;
            doc.head.appendChild(customStyleEl);
        }
        customStyleEl.textContent = customThemesCss;
    } else if (customStyleEl) {
        customStyleEl.remove();
    }

    const customSpecsCss = buildSpecializationsCustomCss(config);
    let specStyleEl = doc.getElementById(STYLE_IDS.CUSTOM_SPECS);
    if (customSpecsCss) {
        if (!specStyleEl) {
            specStyleEl = doc.createElement('style');
            specStyleEl.id = STYLE_IDS.CUSTOM_SPECS;
            doc.head.appendChild(specStyleEl);
        }
        specStyleEl.textContent = customSpecsCss;
    } else if (specStyleEl) {
        specStyleEl.remove();
    }

    if ($) {
        const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
        const navTabCount = $wrapper.length ? $wrapper.find('.acu-nav-tabs-area .acu-nav-btn').length : 0;
        const cssProps = buildCssVarsObject(config, {}, navTabCount > 0 ? { navTabCount } : {});
        const themeClass = getRootThemeClass(config);

        $(`.${ROOT_CLASS}`).each(function () {
            const $el = $(this);
            const currCls = String($el.attr('class') || '');
            const stripped = currCls.replace(/\bacu-(?:theme-[a-z0-9_-]+|hl-row)\b/gi, '').replace(/\s+/g, ' ').trim();
            $el.attr('class', stripped ? `${stripped} ${themeClass}` : themeClass).css(cssProps);
        });

        if ($wrapper.length) {
            $wrapper
                .removeClass('acu-layout-vertical acu-layout-horizontal')
                .addClass(`acu-layout-${config.layout || 'horizontal'}`)
                .toggleClass('acu-hide-horizontal-scrollbar', config.showHorizontalScrollbar === false);
            $wrapper.find('.acu-data-display')
                .removeClass('acu-layout-vertical acu-layout-horizontal')
                .addClass(`acu-layout-${config.layout || 'horizontal'}`);
        }
    }

    injectDatabaseStyles(config);
    applyDatabaseToastMute(config);
}

export function buildMainStylesText() {
    const themeCss = buildThemeVariablesCss();
    const R = `.${ROOT_CLASS}`;

    return `
        ${themeCss}

        /* ========== 核心隔离层与通用动效令牌（对齐骰子前端 UI/UX 基线） ========== */
        ${R},
        ${R} *:not(i[class*="fa-"]) {
            box-sizing: border-box;
            -webkit-tap-highlight-color: transparent;
            -webkit-font-smoothing: antialiased;
        }
        /* 对齐骰子前端：彻底隐藏卡片与面板内丑陋的浏览器原生灰白滚动条（仍完整保留滚轮与触摸滚动） */
        ${R},
        ${R} * {
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
        }
        ${R}::-webkit-scrollbar,
        ${R} *::-webkit-scrollbar {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
        }
        ${R} {
            font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif;
            font-size: 13px;
            line-height: 1.5;
            color: var(--acu-text-main);
            --acu-motion-fast: 160ms;
            --acu-motion-normal: 220ms;
            --acu-ease-standard: cubic-bezier(0.2, 0, 0, 1);
            --acu-focus-ring: 0 0 0 2px color-mix(in srgb, var(--acu-accent) 34%, transparent);
            --acu-highlight: var(--acu-hl-diff);
            --acu-highlight-bg: var(--acu-hl-diff-bg);
            --acu-title-color: var(--acu-text-main);
        }
        @media (hover: none) and (pointer: coarse) {
            ${R} button,
            ${R} button[class] {
                min-width: unset !important;
                min-height: unset !important;
            }
        }
        ${R} *:focus:not(:focus-visible) {
            outline: none !important;
            box-shadow: none;
        }

        /* ========== 主容器 ========== */
        .acu-wrapper${R} {
            position: relative !important;
            width: 100% !important;
            margin: 10px 0 !important;
            z-index: 50 !important;
            display: flex !important;
            flex-direction: column !important;
            contain: layout;
            overflow-anchor: none;
        }
        .acu-wrapper${R}.acu-mode-viewport {
            position: fixed !important;
            margin: 0 !important;
            max-width: 100vw !important;
            box-sizing: border-box !important;
            z-index: 1000 !important;
            contain: none;
        }
        .acu-wrapper${R}.acu-floating-expanded {
            z-index: 1050 !important;
        }
        .acu-wrapper${R}.acu-floating-expanded .acu-nav-container {
            box-shadow: 0 10px 30px var(--acu-shadow), 0 0 0 1px color-mix(in srgb, var(--acu-accent) 42%, var(--acu-border)) !important;
        }
        .acu-wrapper${R}.acu-floating-collapsed {
            position: fixed !important;
            width: 48px !important;
            max-width: 48px !important;
            height: 48px !important;
            max-height: 48px !important;
            right: auto !important;
            bottom: auto !important;
            margin: 0 !important;
            overflow: visible !important;
            visibility: visible !important;
            opacity: 1 !important;
            z-index: 2500 !important;
            contain: none;
        }
        @keyframes acuNavExpandPop {
            0% {
                opacity: 0.35;
                transform: translateY(10px) scale(0.97);
                box-shadow: 0 0 0 2px var(--acu-accent), 0 12px 30px var(--acu-shadow);
            }
            55% {
                opacity: 1;
                transform: translateY(0) scale(1);
                box-shadow: 0 0 0 2px color-mix(in srgb, var(--acu-accent) 68%, transparent), 0 8px 24px var(--acu-shadow);
            }
            100% {
                opacity: 1;
                transform: translateY(0) scale(1);
                box-shadow: 0 4px 16px var(--acu-shadow);
            }
        }
        .acu-wrapper${R} .acu-nav-container.acu-just-expanded {
            animation: acuNavExpandPop 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        /* ========== 导航栏与按钮网格（强隔离 SillyTavern 全局 button 样式） ========== */
        .acu-wrapper${R} .acu-nav-container {
            display: flex !important;
            flex-direction: column !important;
            gap: 0 !important;
            padding: 7px !important;
            width: 100% !important;
            background: var(--acu-bg-nav) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 10px !important;
            box-shadow: 0 2px 8px var(--acu-shadow) !important;
            position: relative !important;
            z-index: 51 !important;
        }
        .acu-wrapper${R} .acu-nav-tabs-area {
            display: grid !important;
            grid-template-columns: var(--acu-nav-cols, repeat(auto-fill, minmax(112px, 1fr))) !important;
            gap: 5px !important;
            width: 100% !important;
            align-items: stretch !important;
            justify-items: stretch !important;
        }
        .acu-wrapper${R} .acu-nav-separator {
            width: 100%;
            height: 0;
            border-top: 1px solid var(--acu-border);
            margin: 6px 0 !important;
            opacity: 0.7;
        }
        .acu-wrapper${R} .acu-nav-actions-area {
            display: flex !important;
            flex-direction: row !important;
            gap: 5px !important;
            width: 100% !important;
            justify-content: stretch !important;
            align-items: center !important;
            background: transparent !important;
            padding-top: 1px !important;
        }
        .acu-wrapper${R} button.acu-nav-btn {
            width: 100% !important;
            min-width: 0 !important;
            max-width: none !important;
            height: var(--acu-nav-button-size, 32px) !important;
            min-height: var(--acu-nav-button-size, 32px) !important;
            margin: 0 !important;
            padding: 4px 8px !important;
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 5px !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 7px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            font-weight: 600 !important;
            font-size: var(--acu-nav-font-size, 13px) !important;
            line-height: 1.25 !important;
            cursor: pointer !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard), transform var(--acu-motion-fast) var(--acu-ease-standard) !important;
            user-select: none;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-align: center !important;
            box-shadow: none !important;
        }
        .acu-wrapper${R} button.acu-nav-btn i {
            font-size: calc(var(--acu-nav-font-size, 13px) - 1px) !important;
            flex: 0 0 auto !important;
            opacity: 0.88;
        }
        .acu-wrapper${R} button.acu-nav-btn span {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            min-width: 0;
        }
        .acu-wrapper${R} button.acu-nav-btn:hover {
            background: var(--acu-btn-hover) !important;
            border-color: var(--acu-accent) !important;
            transform: translateY(-1px);
        }
        .acu-wrapper${R} button.acu-nav-btn.active,
        .acu-wrapper${R} button.acu-nav-btn.active:hover {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: var(--acu-btn-active-bg) !important;
            box-shadow: 0 1px 4px var(--acu-shadow) !important;
            transform: none;
        }

        .acu-wrapper${R} button.acu-action-btn {
            flex: 1 1 0% !important;
            width: 0 !important;
            min-width: 34px !important;
            max-width: none !important;
            height: var(--acu-nav-button-size, 32px) !important;
            margin: 0 !important;
            padding: 0 8px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            background: var(--acu-btn-bg) !important;
            border-radius: 7px !important;
            color: var(--acu-text-sub) !important;
            cursor: pointer !important;
            border: 1px solid var(--acu-border) !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard), transform var(--acu-motion-fast) var(--acu-ease-standard) !important;
            font-size: var(--acu-nav-icon-size, 14px) !important;
            box-shadow: none !important;
        }
        .acu-wrapper${R} button.acu-action-btn:hover {
            background: var(--acu-btn-hover) !important;
            color: var(--acu-text-main) !important;
            border-color: var(--acu-accent) !important;
            transform: translateY(-1px);
        }
        .acu-wrapper${R} button.acu-action-btn.acu-btn-busy {
            color: var(--acu-accent) !important;
            border-color: var(--acu-accent) !important;
        }

        /* 兼容骰子前端导航（仅电脑端 ≥769px 生效，1:1 对齐骰子前端：紧凑流式换行 + 右下角 32×32 幽灵操作图标，可选等宽网格对齐） */
        @media (min-width: 769px) {
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) {
                display: flex !important;
                flex-direction: row !important;
                flex-wrap: wrap !important;
                gap: 6px !important;
                padding: 6px 10px !important;
                justify-content: flex-start !important;
                align-items: center !important;
                height: auto !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) .acu-order-controls {
                flex: 1 0 100% !important;
                width: 100% !important;
                margin: 0 0 4px 0 !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) .acu-nav-tabs-area {
                display: contents !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) .acu-nav-separator {
                display: none !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) button.acu-nav-btn {
                width: fit-content !important;
                flex: 0 0 auto !important;
                min-width: auto !important;
                height: var(--acu-nav-button-size, 32px) !important;
                min-height: var(--acu-nav-button-size, 32px) !important;
                padding: 0 var(--acu-nav-button-padding-x, 12px) !important;
                font-size: var(--acu-nav-font-size, 13px) !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) button.acu-nav-btn span {
                max-width: 200px;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) .acu-nav-actions-area {
                display: flex !important;
                flex: 0 0 100% !important;
                width: 100% !important;
                margin-left: 0 !important;
                margin-top: 0 !important;
                margin-bottom: 0 !important;
                padding: 2px 0 0 0 !important;
                gap: 5px !important;
                justify-content: flex-end !important;
                align-items: center !important;
                background: transparent !important;
                border: none !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) button.acu-action-btn {
                flex: 0 0 var(--acu-nav-button-size, 32px) !important;
                width: var(--acu-nav-button-size, 32px) !important;
                min-width: var(--acu-nav-button-size, 32px) !important;
                max-width: var(--acu-nav-button-size, 32px) !important;
                height: var(--acu-nav-button-size, 32px) !important;
                padding: 0 !important;
                background: transparent !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 7px !important;
                color: var(--acu-text-sub) !important;
                font-size: var(--acu-nav-icon-size, 14px) !important;
                box-shadow: none !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) button.acu-action-btn:hover {
                background: var(--acu-btn-hover) !important;
                color: var(--acu-text-main) !important;
                border-color: var(--acu-accent) !important;
                transform: translateY(-1px);
                box-shadow: none !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) button.acu-action-btn.acu-btn-busy {
                background: var(--acu-btn-bg) !important;
                color: var(--acu-accent) !important;
                border-color: var(--acu-accent) !important;
            }
            /* 骰子前端“对齐”变体（等宽网格 + 右下角操作图标，仅电脑端） */
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right.acu-nav-aligned:not(.collapsed) {
                display: grid !important;
                grid-template-columns: var(--acu-nav-cols, repeat(auto-fill, minmax(118px, 1fr))) !important;
                flex-wrap: initial !important;
                justify-content: stretch !important;
                align-items: center !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right.acu-nav-aligned:not(.collapsed) .acu-order-controls {
                grid-column: 1 / -1 !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right.acu-nav-aligned:not(.collapsed) button.acu-nav-btn {
                width: 100% !important;
                min-width: 0 !important;
                flex: none !important;
                padding: 0 8px !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right.acu-nav-aligned:not(.collapsed) button.acu-nav-btn span {
                max-width: 100%;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right.acu-nav-aligned:not(.collapsed) .acu-nav-actions-area {
                grid-column: 1 / -1 !important;
                justify-self: end !important;
                width: auto !important;
                margin-left: 0 !important;
            }
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right.acu-pos-top:not(.collapsed) .acu-nav-actions-area {
                padding: 0 0 2px 0 !important;
            }
        }

        /* 功能按钮置于顶部（.acu-pos-top） */
        .acu-wrapper${R} .acu-nav-container.acu-pos-top:not(.collapsed) .acu-order-controls {
            order: -10 !important;
        }
        .acu-wrapper${R} .acu-nav-container.acu-pos-top:not(.collapsed) .acu-nav-actions-area {
            order: -2 !important;
            padding-top: 0 !important;
            padding-bottom: 2px !important;
        }
        .acu-wrapper${R} .acu-nav-container.acu-pos-top:not(.collapsed) .acu-nav-separator {
            order: -1 !important;
        }
        .acu-wrapper${R} .acu-nav-container.acu-pos-top:not(.collapsed) .acu-nav-tabs-area {
            order: 0 !important;
        }

        /* 收起态 */
        .acu-wrapper${R} .acu-nav-container.collapsed > *:not(.acu-collapsed-text) {
            display: none !important;
        }
        .acu-wrapper${R} .acu-nav-container.collapsed {
            width: 100% !important;
            justify-content: center !important;
            align-items: center !important;
            cursor: pointer;
            padding: 7px 12px !important;
            gap: 0 !important;
            height: auto !important;
        }
        .acu-wrapper${R} .acu-collapsed-text {
            display: none;
            font-size: 12px;
            color: var(--acu-text-sub);
            text-align: center;
            width: 100%;
            pointer-events: none;
            font-weight: 600;
            letter-spacing: 0.5px;
        }
        .acu-wrapper${R} .acu-nav-container.collapsed .acu-collapsed-text {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-pill {
            width: auto !important;
            border-radius: 999px !important;
            padding: 6px 20px !important;
            margin-top: 4px !important;
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-pill.acu-pill-center { align-self: center; }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-pill.acu-pill-left { align-self: flex-start; margin-left: 8px !important; }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-pill.acu-pill-right { align-self: flex-end; margin-right: 8px !important; }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-pill:hover {
            border-color: var(--acu-accent) !important;
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-pill:hover .acu-collapsed-text {
            color: var(--acu-accent);
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating {
            position: relative !important;
            width: 48px !important;
            height: 48px !important;
            padding: 0 !important;
            border-radius: 50% !important;
            border: 1.5px solid color-mix(in srgb, var(--acu-accent) 55%, var(--acu-border)) !important;
            background: var(--acu-bg-nav) !important;
            box-shadow: 0 6px 20px var(--acu-shadow), 0 0 0 1px color-mix(in srgb, var(--acu-accent) 18%, transparent) !important;
            cursor: grab !important;
            touch-action: none;
            user-select: none;
            transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease !important;
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating .acu-collapsed-text {
            position: relative !important;
            width: 100% !important;
            height: 100% !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-size: 16px;
            color: var(--acu-text-main);
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating .acu-collapsed-text > span:not(.acu-floating-orb-badge) {
            display: none !important;
        }
        .acu-wrapper${R} .acu-floating-orb-badge {
            position: absolute !important;
            top: -4px !important;
            right: -4px !important;
            min-width: 18px !important;
            height: 18px !important;
            padding: 0 4px !important;
            border-radius: 999px !important;
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            font-size: 10px !important;
            font-weight: 700 !important;
            line-height: 18px !important;
            text-align: center !important;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35) !important;
            pointer-events: none !important;
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating:hover {
            border-color: var(--acu-accent) !important;
            transform: translateY(-1px) scale(1.05);
            box-shadow: 0 8px 24px var(--acu-shadow), 0 0 0 2px color-mix(in srgb, var(--acu-accent) 32%, transparent) !important;
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating:active {
            transform: scale(0.95);
        }
        .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating.acu-floating-dragging {
            cursor: grabbing !important;
            transform: scale(0.95);
            opacity: 0.92;
        }

        /* 排序模式 */
        .acu-wrapper${R} .acu-order-controls {
            display: none;
            width: 100%;
            background: var(--acu-table-head);
            padding: 6px 10px;
            margin-bottom: 6px;
            border-radius: 6px;
            border: 1px solid var(--acu-border);
        }
        .acu-wrapper${R} .acu-order-controls.visible {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
        }
        .acu-wrapper${R} .acu-order-controls button {
            width: auto !important;
            margin: 0 !important;
            padding: 4px 10px !important;
            border-radius: 6px !important;
            font-size: 12px !important;
            cursor: pointer;
        }
        .acu-wrapper${R} .acu-nav-container.editing-order .acu-nav-btn,
        .acu-wrapper${R} .acu-nav-container.editing-order .acu-action-btn,
        .acu-wrapper${R} .acu-nav-container.editing-order.acu-actions-bottom-right:not(.collapsed) button.acu-action-btn {
            border: 1px dashed var(--acu-warning-text, #ffa726) !important;
            background: var(--acu-btn-bg) !important;
            cursor: pointer !important;
        }
        .acu-wrapper${R} .acu-nav-container.editing-order .acu-sort-selected,
        .acu-wrapper${R} .acu-nav-container.editing-order.acu-actions-bottom-right:not(.collapsed) button.acu-action-btn.acu-sort-selected {
            border: 2px solid var(--acu-error-text, #ff6b6b) !important;
            box-shadow: 0 0 0 2px var(--acu-error-bg) !important;
        }

        /* ========== 悬浮数据面板（骰子前端纯色清晰卡片风 + 丝滑开合缓冲动画） ========== */
        .acu-wrapper${R} .acu-data-display {
            position: absolute !important;
            bottom: calc(100% + 10px) !important;
            top: auto !important;
            left: 0 !important;
            right: 0 !important;
            max-height: min(76vh, calc(100dvh - 170px));
            height: auto;
            background: var(--acu-bg-panel) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 8px !important;
            box-shadow: 0 8px 30px var(--acu-shadow) !important;
            display: flex !important;
            flex-direction: column !important;
            z-index: 60 !important;
            overflow: hidden;
            contain: layout style;
            overflow-anchor: none;
            opacity: 0;
            visibility: hidden;
            pointer-events: none !important;
            transform: translate3d(0, 12px, 0) scale(0.985);
            transform-origin: bottom center;
            transition:
                opacity 180ms cubic-bezier(0.4, 0, 1, 1),
                transform 180ms cubic-bezier(0.4, 0, 1, 1),
                visibility 0s linear 180ms;
        }
        .acu-wrapper${R}.acu-floating-collapsed .acu-data-display {
            display: none !important;
        }
        .acu-wrapper${R} .acu-data-display.acu-resizing {
            transition: none !important;
            animation: none !important;
            will-change: height;
            box-shadow: 0 4px 14px var(--acu-shadow) !important;
        }
        .acu-wrapper${R} .acu-data-display.acu-resizing .acu-panel-content {
            pointer-events: none !important;
        }
        .acu-wrapper${R} .acu-data-display.acu-open-down {
            bottom: auto !important;
            top: calc(100% + 10px) !important;
            transform: translate3d(0, -12px, 0) scale(0.985);
            transform-origin: top center;
        }
        .acu-wrapper${R} .acu-data-display.visible {
            opacity: 1;
            visibility: visible;
            pointer-events: auto !important;
            transform: translate3d(0, 0, 0) scale(1);
            transition:
                opacity 230ms cubic-bezier(0.16, 1, 0.3, 1),
                transform 230ms cubic-bezier(0.16, 1, 0.3, 1),
                visibility 0s linear 0s;
        }
        .acu-wrapper${R} .acu-data-display.acu-no-anim {
            transition: none !important;
            animation: none !important;
        }
        @keyframes acuTabContentFade {
            from { opacity: 0.35; transform: translate3d(0, 4px, 0); }
            to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .acu-wrapper${R} .acu-data-display .acu-panel-content.acu-tab-swap-in {
            animation: acuTabContentFade 160ms cubic-bezier(0.16, 1, 0.3, 1);
        }
        @media (prefers-reduced-motion: reduce) {
            .acu-wrapper${R} .acu-data-display,
            .acu-wrapper${R} .acu-data-display.visible {
                transition: none !important;
                transform: none !important;
            }
            .acu-wrapper${R} .acu-data-display .acu-panel-content.acu-tab-swap-in {
                animation: none !important;
            }
        }

        /* 面板顶栏（骰子前端双行左标题 + 分组幽灵动作条） */
        .acu-wrapper${R} .acu-panel-header {
            flex: 0 0 auto !important;
            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            gap: 10px !important;
            padding: 10px 14px !important;
            background: var(--acu-table-head) !important;
            border-bottom: 1px solid var(--acu-border) !important;
            border-radius: 8px 8px 0 0 !important;
        }
        .acu-wrapper${R} .acu-panel-title {
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
            align-items: flex-start !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            margin-right: 6px !important;
            overflow: hidden !important;
            text-align: left !important;
            gap: 2px !important;
        }
        .acu-wrapper${R} .acu-title-main {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 6px !important;
            width: 100% !important;
            font-size: 13px !important;
            font-weight: 700 !important;
            color: var(--acu-text-main) !important;
            line-height: 1.25 !important;
        }
        .acu-wrapper${R} .acu-title-main i {
            color: var(--acu-accent);
            font-size: 13px !important;
            flex: 0 0 auto !important;
        }
        .acu-wrapper${R} .acu-title-text {
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
        }
        .acu-wrapper${R} .acu-title-sub {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            gap: 6px !important;
            font-size: 11px !important;
            color: var(--acu-text-sub) !important;
            font-weight: 400 !important;
            opacity: 0.85;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            width: 100% !important;
            line-height: 1.25 !important;
        }
        .acu-wrapper${R} .acu-panel-pill {
            font-size: 10px;
            color: var(--acu-accent);
            background: var(--acu-badge-bg);
            border: 1px solid var(--acu-border);
            padding: 1px 6px;
            border-radius: 999px;
            font-weight: 600;
        }
        .acu-wrapper${R} .acu-header-actions {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-end !important;
            gap: 6px !important;
            flex-shrink: 0 !important;
            min-width: 0 !important;
        }
        .acu-wrapper${R} .acu-header-actions.acu-table-header-actions {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            justify-content: flex-end !important;
            gap: 6px !important;
        }
        .acu-wrapper${R} .acu-table-action-set,
        .acu-wrapper${R} .acu-panel-control-set {
            display: inline-flex !important;
            flex-direction: row !important;
            align-items: center !important;
            gap: 4px !important;
            flex-shrink: 0 !important;
        }
        .acu-wrapper${R} .acu-panel-control-set {
            padding-left: 4px;
            border-left: 1px solid var(--acu-border);
            touch-action: none !important;
        }

        /* 幽灵图标按钮（骰子前端 .acu-view-btn / .acu-height-control / .acu-close-btn） */
        .acu-wrapper${R} button.acu-view-btn {
            width: 28px !important;
            height: 28px !important;
            min-width: 28px !important;
            min-height: 28px !important;
            flex: 0 0 28px !important;
            margin: 0 !important;
            padding: 0 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            background: transparent !important;
            border: 1px solid transparent !important;
            border-radius: 6px !important;
            color: var(--acu-text-sub) !important;
            font-size: 13px !important;
            cursor: pointer !important;
            box-shadow: none !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        .acu-wrapper${R} button.acu-view-btn:hover {
            color: var(--acu-accent) !important;
            background: var(--acu-table-hover) !important;
            border-color: var(--acu-border) !important;
        }
        .acu-wrapper${R} button.acu-view-btn.active,
        .acu-wrapper${R} button.acu-view-btn[data-reversed="true"] {
            color: var(--acu-accent) !important;
            background: var(--acu-badge-bg) !important;
            border-color: var(--acu-border) !important;
        }
        @keyframes acuAlertPulse {
            0% { box-shadow: 0 0 0 0 rgba(255, 107, 107, 0.55); }
            70% { box-shadow: 0 0 0 6px rgba(255, 107, 107, 0); }
            100% { box-shadow: 0 0 0 0 rgba(255, 107, 107, 0); }
        }
        .acu-wrapper${R} button.acu-view-btn.acu-btn-save-mode,
        .acu-wrapper${R} button.acu-view-btn.acu-btn-delete-selected.is-ready {
            width: auto !important;
            padding: 0 8px !important;
            gap: 4px !important;
            color: var(--acu-error-text, #ff6b6b) !important;
            background: var(--acu-error-bg) !important;
            border-color: var(--acu-error-text, #ff6b6b) !important;
        }
        .acu-wrapper${R} button.acu-view-btn.acu-btn-delete-selected:disabled {
            opacity: 0.42 !important;
            cursor: not-allowed !important;
        }
        .acu-wrapper${R} button.acu-view-btn.acu-btn-delete-selected .acu-del-count {
            font-size: 11px !important;
            font-weight: 700 !important;
            line-height: 1 !important;
        }
        .acu-wrapper${R} .acu-height-control {
            position: relative !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 32px !important;
            height: 32px !important;
            min-width: 32px !important;
            min-height: 32px !important;
            flex: 0 0 32px !important;
            border-radius: 6px !important;
            border: 1px solid transparent !important;
            color: var(--acu-text-sub) !important;
            cursor: ns-resize !important;
            touch-action: none !important;
            user-select: none !important;
            -webkit-user-select: none !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-wrapper${R} .acu-height-control:hover,
        .acu-wrapper${R} .acu-height-control.active {
            color: var(--acu-accent) !important;
            background: var(--acu-table-hover) !important;
            border-color: var(--acu-border) !important;
        }
        .acu-wrapper${R} .acu-height-drag-handle {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 100% !important;
            height: 100% !important;
            font-size: 13px !important;
            cursor: ns-resize !important;
            touch-action: none !important;
            user-select: none !important;
            -webkit-user-select: none !important;
            pointer-events: none;
        }
        .acu-wrapper${R} button.acu-close-btn,
        ${R} button.acu-close-btn {
            width: 28px !important;
            height: 28px !important;
            min-width: 28px !important;
            min-height: 28px !important;
            flex: 0 0 28px !important;
            margin: 0 !important;
            padding: 0 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            background: transparent !important;
            border: 1px solid transparent !important;
            border-radius: 6px !important;
            color: var(--acu-text-sub) !important;
            font-size: 15px !important;
            cursor: pointer !important;
            box-shadow: none !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        .acu-wrapper${R} button.acu-close-btn:hover,
        ${R} button.acu-close-btn:hover {
            color: var(--acu-accent) !important;
            background: var(--acu-table-hover) !important;
        }

        /* 胶囊搜索框（骰子前端 .acu-search-wrapper） */
        .acu-wrapper${R} .acu-search-wrapper {
            position: relative !important;
            display: inline-flex !important;
            align-items: center !important;
        }
        .acu-wrapper${R} .acu-search-icon {
            position: absolute !important;
            left: 9px !important;
            font-size: 11px !important;
            color: var(--acu-text-sub) !important;
            pointer-events: none !important;
            opacity: 0.75;
        }
        .acu-wrapper${R} input.acu-search-input {
            background: var(--acu-input-bg) !important;
            border: 1px solid var(--acu-border) !important;
            color: var(--acu-text-main) !important;
            padding: 4px 10px 4px 26px !important;
            margin: 0 !important;
            height: 28px !important;
            border-radius: 14px !important;
            font-size: 12px !important;
            width: 120px !important;
            box-shadow: none !important;
            transition: width var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        .acu-wrapper${R} input.acu-search-input::placeholder {
            color: var(--acu-text-sub) !important;
            opacity: 0.7;
        }
        .acu-wrapper${R} input.acu-search-input:focus {
            width: 160px !important;
            outline: none !important;
            border-color: var(--acu-accent) !important;
            box-shadow: none !important;
        }

        /* ========== 面板内容与滚动条 ========== */
        .acu-wrapper${R} .acu-panel-content {
            flex: 1 1 auto !important;
            min-height: 0 !important;
            padding: 14px !important;
            background: transparent !important;
            overflow-x: auto;
            overflow-y: hidden;
            overscroll-behavior-x: contain;
            overscroll-behavior-y: contain;
            touch-action: pan-x pan-y;
            -webkit-overflow-scrolling: touch;
        }
        /* 横向布局默认显示无箭头的主题细横滚动条（Chrome 121+ 须设 scrollbar-width: auto 以启用自定义 ::-webkit-scrollbar 避免弹出原生带箭头滚动条） */
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content),
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal {
            scrollbar-width: auto !important;
            padding-bottom: 12px !important;
        }
        @supports not selector(::-webkit-scrollbar) {
            .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content),
            .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal {
                scrollbar-width: thin !important;
                scrollbar-color: var(--acu-scrollbar-thumb) var(--acu-scrollbar-track) !important;
            }
        }
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content)::-webkit-scrollbar-button,
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal::-webkit-scrollbar-button {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
        }
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content)::-webkit-scrollbar,
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal::-webkit-scrollbar {
            display: block !important;
            height: 8px !important;
            width: 0 !important;
        }
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content)::-webkit-scrollbar:horizontal,
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal::-webkit-scrollbar:horizontal {
            display: block !important;
            height: 8px !important;
        }
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content)::-webkit-scrollbar:vertical,
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal::-webkit-scrollbar:vertical {
            display: none !important;
            width: 0 !important;
        }
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content)::-webkit-scrollbar-track:horizontal,
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal::-webkit-scrollbar-track:horizontal {
            background: var(--acu-scrollbar-track) !important;
            border-radius: 4px !important;
        }
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content)::-webkit-scrollbar-thumb:horizontal,
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal::-webkit-scrollbar-thumb:horizontal {
            background: var(--acu-scrollbar-thumb) !important;
            border-radius: 4px !important;
        }
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-panel-content:not(.acu-panel-scroll-y):not(.acu-option-table-content)::-webkit-scrollbar-thumb:horizontal:hover,
        .acu-wrapper${R}:not(.acu-hide-horizontal-scrollbar):not(.acu-layout-vertical) .acu-changes-horizontal::-webkit-scrollbar-thumb:horizontal:hover {
            background: var(--acu-accent) !important;
        }
        .acu-wrapper${R}.acu-hide-horizontal-scrollbar:not(.acu-layout-vertical) .acu-panel-content,
        .acu-wrapper${R}.acu-hide-horizontal-scrollbar:not(.acu-layout-vertical) .acu-changes-horizontal {
            scrollbar-width: none !important;
        }
        .acu-wrapper${R}.acu-hide-horizontal-scrollbar:not(.acu-layout-vertical) .acu-panel-content::-webkit-scrollbar,
        .acu-wrapper${R}.acu-hide-horizontal-scrollbar:not(.acu-layout-vertical) .acu-changes-horizontal::-webkit-scrollbar {
            display: none !important;
            height: 0 !important;
        }
        .acu-wrapper${R} .acu-layout-vertical .acu-panel-content,
        .acu-wrapper${R} .acu-panel-content.acu-panel-scroll-y,
        .acu-wrapper${R} .acu-panel-content.acu-option-table-content,
        .acu-wrapper${R} .acu-panel-content:has(> .acu-changes-list),
        .acu-wrapper${R} .acu-panel-content:has(> .acu-spec-list) {
            overflow-x: hidden !important;
            overflow-y: auto !important;
        }
        .acu-wrapper${R} .acu-card-grid {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            gap: 12px !important;
            align-items: flex-start !important;
        }
        .acu-wrapper${R} .acu-layout-vertical .acu-card-grid {
            flex-direction: row !important;
            flex-wrap: wrap !important;
            justify-content: center !important;
            padding-bottom: 12px;
        }
        .acu-wrapper${R} .acu-data-display.acu-manual-mode:not(.acu-layout-vertical) .acu-panel-content > .acu-card-grid {
            height: 100%;
            min-height: 0;
        }
        .acu-wrapper${R} .acu-data-display.acu-manual-mode:not(.acu-layout-vertical) .acu-panel-content > .acu-card-grid > .acu-data-card {
            max-height: 100% !important;
        }

        /* 细滚动条 */
        ${R} ::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }
        ${R} ::-webkit-scrollbar-track {
            background: transparent;
        }
        ${R} ::-webkit-scrollbar-thumb {
            background-color: var(--acu-scrollbar-thumb);
            border-radius: 3px;
            opacity: 0.65;
        }

        ${R} .acu-spec-subbar,
        ${R} .acu-spec-char-intro,
        ${R} .acu-spec-progress-group {
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
        }
        /* 空状态（骰子前端 .acu-empty-state） */
        .acu-wrapper${R} .acu-empty-state {
            min-height: 140px;
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8px;
            color: var(--acu-text-sub);
            text-align: center;
            padding: 24px;
        }
        .acu-wrapper${R} .acu-empty-state i {
            font-size: 22px;
            opacity: 0.7;
        }
        .acu-wrapper${R} .acu-empty-state span {
            font-size: 12px;
        }

        /* ========== 数据卡片（骰子前端 .acu-data-card + .view-list / .view-grid） ========== */
        .acu-wrapper${R} .acu-data-card,
        .acu-preview-overlay${R} .acu-data-card {
            flex: 0 0 var(--acu-card-width, 280px);
            width: var(--acu-card-width, 280px);
            max-width: 100%;
            background: var(--acu-card-bg) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 8px !important;
            height: auto;
            max-height: min(56vh, 520px, calc(var(--acu-panel-avail-h, calc(100dvh - 170px)) - 76px));
            overflow-y: auto;
            overflow-x: hidden;
            overscroll-behavior-y: contain;
            touch-action: pan-x pan-y;
            -webkit-overflow-scrolling: touch;
            display: flex !important;
            flex-direction: column !important;
            position: relative !important;
            transition: border-color var(--acu-motion-fast) var(--acu-ease-standard), box-shadow var(--acu-motion-fast) var(--acu-ease-standard), transform var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-preview-overlay${R} .acu-data-card {
            max-height: 82dvh !important;
            overflow: hidden !important;
        }
        .acu-wrapper${R} .acu-layout-vertical .acu-data-card {
            max-height: none !important;
            overflow: visible !important;
        }
        .acu-wrapper${R} .acu-data-card:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px var(--acu-shadow);
            border-color: var(--acu-accent) !important;
        }
        .acu-wrapper${R} .acu-data-card.acu-card-selected {
            opacity: 0.75;
            border: 1px dashed var(--acu-error-text, #ff6b6b) !important;
        }
        .acu-wrapper${R} .acu-data-card.acu-card-locked {
            border-color: var(--acu-accent) !important;
        }
        .acu-wrapper${R} .acu-badge-pending {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-15deg);
            color: var(--acu-error-text, #ff6b6b);
            font-size: 20px;
            font-weight: 700;
            border: 2px solid var(--acu-error-text, #ff6b6b);
            padding: 4px 10px;
            border-radius: 8px;
            opacity: 0.85;
            pointer-events: none;
            z-index: 15;
            background: var(--acu-card-bg);
        }

        .acu-wrapper${R} .acu-card-header,
        .acu-preview-overlay${R} .acu-card-header {
            flex: 0 0 auto !important;
            padding: 8px 10px !important;
            background: var(--acu-table-head) !important;
            border-bottom: 1px solid var(--acu-border) !important;
            font-weight: 700 !important;
            color: var(--acu-text-main) !important;
            font-size: calc(var(--acu-font-size, 13px) + 1px) !important;
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 8px !important;
            min-height: 40px !important;
            position: relative !important;
        }
        .acu-wrapper${R} .acu-card-index,
        .acu-preview-overlay${R} .acu-card-index {
            position: static !important;
            transform: none !important;
            margin: 0 !important;
            flex-shrink: 0 !important;
            font-size: 11px !important;
            color: var(--acu-text-sub) !important;
            font-weight: 500 !important;
            background: var(--acu-badge-bg) !important;
            padding: 2px 6px !important;
            border-radius: 4px !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 4px !important;
        }
        .acu-wrapper${R} .acu-editable-title,
        .acu-preview-overlay${R} .acu-editable-title {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            cursor: pointer;
            border-bottom: 1px dashed transparent;
            transition: border-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard);
            white-space: pre-wrap !important;
            word-break: break-word !important;
            text-align: center !important;
            line-height: 1.3 !important;
            color: var(--acu-title-color, var(--acu-text-main));
        }
        .acu-wrapper${R} .acu-editable-title:hover {
            border-bottom-color: var(--acu-accent);
            color: var(--acu-accent);
        }
        .acu-lock-icon {
            color: var(--acu-warning-text, #ffa726);
            font-size: 11px;
            margin-left: 3px;
            opacity: 0.9;
        }

        /* 卡片内容区：面板卡片整体随标题平滑滚动，预览弹窗保持关闭顶栏常驻 */
        .acu-wrapper${R} .acu-card-body {
            padding: 6px 12px 10px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 0 !important;
            font-size: var(--acu-font-size, 13px) !important;
            flex: 0 0 auto !important;
            overflow: visible !important;
        }
        .acu-preview-overlay${R} .acu-card-body {
            padding: 6px 12px 10px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 0 !important;
            font-size: var(--acu-font-size, 13px) !important;
            flex: 1 1 auto !important;
            min-height: 0 !important;
            overflow-y: auto;
            overscroll-behavior-y: contain;
        }
        .acu-wrapper${R} .acu-card-body > *,
        .acu-preview-overlay${R} .acu-card-body > * {
            flex-shrink: 0 !important;
        }
        .acu-wrapper${R} .acu-card-body.view-list,
        .acu-preview-overlay${R} .acu-card-body.view-list {
            display: block !important;
        }
        .acu-wrapper${R} .acu-layout-vertical .acu-card-body {
            overflow-y: visible !important;
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-row,
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row {
            display: block !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
            padding: 7px 2px !important;
            border-bottom: 1px solid var(--acu-border) !important;
            cursor: pointer;
            overflow: hidden;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-row:last-child,
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row:last-child {
            border-bottom: none !important;
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-row:hover,
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row:hover {
            background: var(--acu-table-hover);
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-label,
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-label {
            float: left !important;
            clear: left !important;
            width: auto !important;
            margin-right: 10px !important;
            color: var(--acu-text-sub) !important;
            font-size: 0.92em !important;
            font-weight: 500 !important;
            line-height: 1.55 !important;
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-value,
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-value {
            display: block !important;
            text-align: left !important;
            word-break: break-word !important;
            white-space: pre-wrap !important;
            line-height: 1.55 !important;
            color: var(--acu-text-main) !important;
            max-height: var(--acu-text-max-height, none);
            overflow-y: var(--acu-text-overflow, visible);
        }
        /* 列表视图中值为气泡/标签/复合数值的行：改用 Flex 垂直居中对齐，彻底消除 float:left 标签置顶导致气泡文字下沉 3px 的错位 */
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-badge, > .acu-card-value > .acu-num-compound),
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-badge, > .acu-card-value > .acu-num-compound) {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            gap: 10px !important;
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-tag-container),
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-tag-container) {
            display: flex !important;
            flex-direction: row !important;
            align-items: baseline !important;
            gap: 10px !important;
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-badge, > .acu-card-value > .acu-tag-container, > .acu-card-value > .acu-num-compound) > .acu-card-label,
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-badge, > .acu-card-value > .acu-tag-container, > .acu-card-value > .acu-num-compound) > .acu-card-label {
            float: none !important;
            clear: none !important;
            margin-right: 0 !important;
            flex: 0 0 auto !important;
            line-height: 1.38 !important;
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-badge, > .acu-card-value > .acu-tag-container, > .acu-card-value > .acu-num-compound) > .acu-card-value,
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-badge, > .acu-card-value > .acu-tag-container, > .acu-card-value > .acu-num-compound) > .acu-card-value {
            display: flex !important;
            align-items: center !important;
            flex-wrap: wrap !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            line-height: 1.38 !important;
            position: relative !important;
            top: 1px !important;
        }

        .acu-wrapper${R} .acu-card-body.view-grid,
        .acu-preview-overlay${R} .acu-card-body.view-grid {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            align-content: start !important;
            gap: 8px !important;
            padding: 10px !important;
        }
        .acu-wrapper${R} .acu-card-body.view-grid .acu-card-row,
        .acu-preview-overlay${R} .acu-card-body.view-grid .acu-card-row {
            display: flex !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            height: auto !important;
            min-height: fit-content;
            border: 1px solid var(--acu-border) !important;
            border-radius: 6px !important;
            padding: 6px 8px !important;
            background: rgba(128, 128, 128, 0.04) !important;
            cursor: pointer;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-wrapper${R} .acu-card-body.view-grid .acu-card-row:hover,
        .acu-preview-overlay${R} .acu-card-body.view-grid .acu-card-row:hover {
            background: var(--acu-table-hover) !important;
            border-color: var(--acu-accent) !important;
        }
        .acu-wrapper${R} .acu-card-body.view-grid .acu-card-row.acu-grid-span-full,
        .acu-preview-overlay${R} .acu-card-body.view-grid .acu-card-row.acu-grid-span-full {
            grid-column: 1 / -1 !important;
        }
        .acu-wrapper${R} .acu-card-body.view-grid .acu-card-label,
        .acu-preview-overlay${R} .acu-card-body.view-grid .acu-card-label {
            float: none !important;
            width: 100% !important;
            font-size: 0.85em !important;
            color: var(--acu-text-sub) !important;
            margin-bottom: 3px !important;
            line-height: 1.3 !important;
        }
        .acu-wrapper${R} .acu-card-body.view-grid .acu-card-value,
        .acu-preview-overlay${R} .acu-card-body.view-grid .acu-card-value {
            width: 100% !important;
            word-break: break-word !important;
            white-space: pre-wrap !important;
            line-height: 1.48 !important;
            color: var(--acu-text-main) !important;
            max-height: var(--acu-text-max-height, none);
            overflow-y: var(--acu-text-overflow, visible);
        }
        .acu-cell-locked {
            background: rgba(255, 167, 38, 0.07) !important;
        }
        @keyframes acuPulseHighlight {
            0% { opacity: 0.72; }
            50% { opacity: 1; }
            100% { opacity: 0.72; }
        }
        :where(${R}:not(.acu-hl-row)) .acu-highlight-changed {
            color: var(--acu-highlight, var(--acu-hl-diff)) !important;
            background-color: var(--acu-highlight-bg, var(--acu-hl-diff-bg)) !important;
            border-radius: 4px;
            padding: 0 4px;
            font-weight: 700;
            display: inline-block;
            animation: acuPulseHighlight 2s infinite;
        }
        /* 卡片内容值与标题高亮：绝不把整行容器或左侧 float 标签涂成大块矩形，而是紧贴文本/气泡胶囊本身高亮 */
        .acu-wrapper${R}:not(.acu-hl-row) .acu-card-body .acu-card-value.acu-highlight-changed,
        .acu-preview-overlay${R}:not(.acu-hl-row) .acu-card-body .acu-card-value.acu-highlight-changed {
            background-color: transparent !important;
            padding: 0 !important;
            border-radius: 0 !important;
            animation: none !important;
            color: var(--acu-highlight, var(--acu-hl-diff)) !important;
        }
        .acu-wrapper${R}:not(.acu-hl-row) .acu-editable-title.acu-highlight-changed,
        .acu-preview-overlay${R}:not(.acu-hl-row) .acu-editable-title.acu-highlight-changed {
            background-color: transparent !important;
            padding: 0 !important;
            animation: none !important;
            color: var(--acu-highlight, var(--acu-hl-diff)) !important;
        }
        .acu-wrapper${R}:not(.acu-hl-row) .acu-editable-title.acu-highlight-changed > .acu-title-inner,
        .acu-preview-overlay${R}:not(.acu-hl-row) .acu-editable-title.acu-highlight-changed > .acu-title-inner {
            display: inline-block !important;
            padding: 1px 8px !important;
            border-radius: 5px !important;
            color: var(--acu-highlight, var(--acu-hl-diff)) !important;
            background-color: var(--acu-highlight-bg, var(--acu-hl-diff-bg)) !important;
            animation: acuPulseHighlight 2s infinite;
        }
        ${R}:not(.acu-hl-row) .acu-hl-inline {
            display: inline !important;
            color: var(--acu-highlight, var(--acu-hl-diff)) !important;
            background-color: var(--acu-highlight-bg, var(--acu-hl-diff-bg)) !important;
            border-radius: 4px !important;
            padding: 1px 5px !important;
            font-weight: 700 !important;
            box-decoration-break: clone;
            -webkit-box-decoration-break: clone;
            animation: acuPulseHighlight 2s infinite;
        }

        /* ========== 骰子前端显示兼容样式（徽章 / 短标签 / 关联角色 / 人际关系 / 属性网格） ========== */
        .acu-wrapper${R} .acu-hide-label .acu-card-label,
        .acu-preview-overlay${R} .acu-hide-label .acu-card-label {
            display: none !important;
        }
        .acu-wrapper${R} .acu-hide-label .acu-card-value,
        .acu-preview-overlay${R} .acu-hide-label .acu-card-value {
            width: 100% !important;
        }
        ${R} .acu-tag-container {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 4px !important;
            align-items: center !important;
            margin-top: 0;
        }
        ${R} .acu-badge {
            display: inline-flex !important;
            align-items: center !important;
            gap: 4px !important;
            padding: 2px 9px !important;
            border-radius: 12px !important;
            font-size: 0.94em !important;
            font-weight: 500 !important;
            line-height: 1.38 !important;
            vertical-align: baseline !important;
            max-width: 100%;
        }
        ${R} .acu-badge-green {
            background: var(--acu-success-bg) !important;
            color: var(--acu-success-text) !important;
            border: 1px solid transparent !important;
        }
        ${R} .acu-badge-neutral {
            background: var(--acu-badge-bg) !important;
            color: var(--acu-text-main) !important;
            border: 1px solid var(--acu-border) !important;
        }
        ${R} button.acu-char-ref-link {
            width: auto !important;
            min-width: 0 !important;
            min-height: 0 !important;
            height: auto !important;
            margin: 0 !important;
            cursor: pointer !important;
            box-shadow: none !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        ${R} button.acu-badge.acu-char-ref-link {
            border-color: color-mix(in srgb, var(--acu-accent) 48%, var(--acu-border)) !important;
        }
        ${R} button.acu-badge.acu-char-ref-link i {
            font-size: 0.78em !important;
            color: var(--acu-accent) !important;
            opacity: 0.9;
        }
        ${R} button.acu-badge.acu-char-ref-link:hover {
            background: color-mix(in srgb, var(--acu-accent) 20%, var(--acu-badge-bg)) !important;
            border-color: var(--acu-accent) !important;
            color: var(--acu-text-main) !important;
        }
        /* 对话记录：标签单独一行，人名与台词各占一列，台词左侧对齐 */
        ${R} .acu-dialogue {
            display: grid !important;
            grid-template-columns: fit-content(6.5em) minmax(0, 1fr) !important;
            gap: 5px 8px !important;
            align-items: baseline !important;
            width: 100% !important;
            white-space: normal !important;
            text-align: left !important;
        }
        ${R} .acu-dialogue-name {
            color: var(--acu-text-sub) !important;
            font-weight: 500 !important;
        }
        ${R} .acu-dialogue-text {
            min-width: 0 !important;
            word-break: break-word !important;
        }
        .acu-wrapper${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-dialogue) > .acu-card-label,
        .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-dialogue) > .acu-card-label {
            float: none !important;
            display: block !important;
            margin: 0 0 4px !important;
        }
        ${R} .acu-relation-container {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
        }
        ${R} .acu-relation-item {
            display: flex !important;
            align-items: center !important;
            flex-wrap: wrap !important;
            gap: 6px 8px !important;
            padding: 3px 0 !important;
        }
        ${R} .acu-relation-item.acu-relation-divider {
            border-bottom: 1px dashed color-mix(in srgb, var(--acu-border) 75%, transparent) !important;
        }
        ${R} .acu-relation-name {
            color: var(--acu-text-sub) !important;
            font-size: 0.94em !important;
            font-weight: 500 !important;
        }
        ${R} button.acu-char-ref-inline {
            padding: 0 2px !important;
            border: none !important;
            border-bottom: 1px dashed color-mix(in srgb, var(--acu-accent) 65%, transparent) !important;
            border-radius: 0 !important;
            background: transparent !important;
            color: var(--acu-accent) !important;
            font-size: 0.94em !important;
            font-weight: 600 !important;
            line-height: 1.35 !important;
        }
        ${R} button.acu-char-ref-inline:hover {
            border-bottom-style: solid !important;
            color: var(--acu-text-main) !important;
        }
        ${R} .acu-relation-badge {
            display: inline-flex;
            align-items: center;
            color: var(--acu-text-main);
            font-size: 0.9em;
            background: var(--acu-badge-bg);
            border: 1px solid color-mix(in srgb, var(--acu-border) 80%, transparent);
            padding: 2px 8px;
            border-radius: 8px;
            line-height: 1.38;
            vertical-align: baseline;
        }
        ${R} button.acu-relation-badge.acu-char-ref-link {
            cursor: pointer !important;
            font-family: inherit !important;
        }
        ${R} button.acu-relation-badge.acu-char-ref-link:hover {
            border-color: var(--acu-accent) !important;
            background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-badge-bg)) !important;
            color: var(--acu-text-main) !important;
        }
        /* 放在 .acu-badge-neutral / .acu-relation-badge 之后以更高优先级胜出，确保高亮胶囊自身发光而非背后出现大长方形底色 */
        ${R}:not(.acu-hl-row) .acu-highlight-changed .acu-badge,
        ${R}:not(.acu-hl-row) .acu-highlight-changed .acu-badge-neutral,
        ${R}:not(.acu-hl-row) .acu-highlight-changed .acu-badge-green,
        ${R}:not(.acu-hl-row) .acu-highlight-changed .acu-relation-badge {
            border-color: color-mix(in srgb, var(--acu-highlight, var(--acu-hl-diff)) 68%, transparent) !important;
            color: var(--acu-highlight, var(--acu-hl-diff)) !important;
            background: var(--acu-highlight-bg, var(--acu-hl-diff-bg)) !important;
            font-weight: 700 !important;
            animation: acuPulseHighlight 2s infinite;
        }
        ${R} .acu-multi-attr-container {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 2px 10px !important;
            width: 100% !important;
        }
        ${R} .acu-attr-item,
        ${R} .acu-attr-single {
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            gap: 6px !important;
            padding: 2px 0 !important;
            min-width: 0 !important;
        }
        ${R} .acu-attr-name {
            color: var(--acu-text-sub) !important;
            font-size: 0.9em !important;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        ${R} .acu-attr-val {
            color: var(--acu-text-main) !important;
            font-weight: 700 !important;
            font-size: 0.95em !important;
            flex-shrink: 0;
        }
        ${R} .acu-num-compound {
            display: inline-flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            gap: 5px !important;
            vertical-align: middle;
        }
        ${R} .acu-num-range {
            font-size: 0.82em;
            color: var(--acu-text-sub);
            font-family: Consolas, Monaco, 'Courier New', monospace;
        }
        ${R} .acu-num-desc {
            color: var(--acu-text-main);
            font-size: 0.95em;
        }

        /* 统一复选框 */
        ${R} .acu-card-checkbox {
            appearance: none !important;
            -webkit-appearance: none !important;
            width: 17px !important;
            height: 17px !important;
            min-width: 17px !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 4px !important;
            background-color: var(--acu-input-bg) !important;
            cursor: pointer !important;
            position: relative !important;
            margin: 0 !important;
            flex-shrink: 0 !important;
        }
        ${R} .acu-card-checkbox:checked {
            background: var(--acu-btn-active-bg) !important;
            border-color: var(--acu-btn-active-bg) !important;
        }
        ${R} .acu-card-checkbox:checked::after {
            content: '' !important;
            position: absolute !important;
            left: 5px !important;
            top: 1px !important;
            width: 4px !important;
            height: 9px !important;
            border: solid #ffffff !important;
            border-width: 0 2px 2px 0 !important;
            transform: rotate(45deg) !important;
        }

        /* 分页栏 */
        .acu-wrapper${R} .acu-panel-footer {
            flex: 0 0 auto !important;
            padding: 8px !important;
            border-top: 1px solid var(--acu-border) !important;
            background: var(--acu-table-head) !important;
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
            gap: 5px !important;
            flex-wrap: wrap !important;
        }
        .acu-wrapper${R} button.acu-page-btn {
            width: auto !important;
            min-width: 30px !important;
            height: 28px !important;
            margin: 0 !important;
            padding: 0 9px !important;
            border-radius: 5px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            cursor: pointer !important;
            font-size: 12px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: none !important;
        }
        .acu-wrapper${R} button.acu-page-btn:hover:not(:disabled):not(.active) {
            background: var(--acu-btn-hover) !important;
            border-color: var(--acu-accent) !important;
        }
        .acu-wrapper${R} button.acu-page-btn.active {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: var(--acu-btn-active-bg) !important;
            font-weight: 700 !important;
        }
        .acu-wrapper${R} button.acu-page-btn:disabled {
            opacity: 0.45 !important;
            cursor: not-allowed !important;
        }
        .acu-wrapper${R} .acu-page-info {
            font-size: 12px;
            color: var(--acu-text-sub);
            margin: 0 4px;
        }

        /* ========== 全景 Bento 仪表盘（全页完整可见，隐藏纵向滚动条但完整保留平滑滚轮） ========== */
        ${R} .acu-dashboard-content {
            padding: 12px 14px 18px !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            font-size: var(--acu-font-size, 13px);
        }
        ${R} .acu-dash-index-bar {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            gap: 5px !important;
            margin-bottom: 10px !important;
        }
        ${R} button.acu-dash-index-chip {
            height: 26px !important;
            padding: 0 9px !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 999px !important;
            background: var(--acu-card-bg) !important;
            color: var(--acu-text-sub) !important;
            font-size: 11.5px !important;
            font-weight: 500 !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 5px !important;
            cursor: pointer !important;
            box-shadow: none !important;
            transition: border-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        ${R} button.acu-dash-index-chip:hover {
            border-color: var(--acu-accent) !important;
            color: var(--acu-text-main) !important;
        }
        ${R} button.acu-dash-index-chip.has-diff {
            border-color: color-mix(in srgb, var(--acu-highlight) 60%, var(--acu-border)) !important;
            color: var(--acu-highlight) !important;
        }
        ${R} button.acu-dash-index-chip.is-muted {
            opacity: 0.58;
        }
        ${R} button.acu-dash-index-chip i {
            font-size: 10.5px !important;
            color: var(--acu-accent);
        }
        ${R} .acu-dash-index-num {
            font-style: normal;
            font-size: 10.5px;
            opacity: 0.72;
        }
        ${R} .acu-dash-grid,
        ${R} .acu-dash-bento-grid {
            display: block !important;
            column-gap: 10px !important;
        }
        ${R} .acu-dash-bento-grid.acu-dash-cols-auto {
            column-count: auto;
            column-width: 280px;
        }
        ${R} .acu-dash-bento-grid.acu-dash-cols-1 {
            column-count: 1 !important;
            column-width: auto !important;
        }
        ${R} .acu-dash-bento-grid.acu-dash-cols-2 {
            column-count: 2 !important;
            column-width: auto !important;
        }
        ${R} .acu-dash-bento-grid.acu-dash-cols-3 {
            column-count: 3 !important;
            column-width: auto !important;
        }
        ${R} .acu-dash-col {
            display: flex !important;
            flex-direction: column !important;
            gap: 10px !important;
            min-width: 0 !important;
        }
        ${R} .acu-dash-slot-card,
        ${R} .acu-dash-bento-card {
            background: var(--acu-card-bg) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 9px !important;
            overflow: hidden !important;
            display: inline-flex !important;
            flex-direction: column !important;
            width: 100% !important;
            min-width: 0 !important;
            margin-bottom: 10px !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            vertical-align: top;
            transition: border-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        ${R} .acu-dash-slot-card:hover {
            border-color: color-mix(in srgb, var(--acu-accent) 55%, var(--acu-border)) !important;
        }
        ${R} .acu-dash-slot-card.is-editing {
            border-style: dashed !important;
            border-color: var(--acu-accent) !important;
        }
        ${R} .acu-dash-bento-card.is-drop-target {
            outline: 2px dashed var(--acu-accent) !important;
            outline-offset: -2px;
        }
        ${R} .acu-dash-bento-card.is-empty-compact {
            opacity: 0.65;
        }
        ${R} .acu-dash-card-head {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
            padding: 7px 10px !important;
            background: var(--acu-table-head) !important;
            border-bottom: 1px solid var(--acu-border) !important;
            min-height: 35px;
        }
        ${R} .acu-dash-bento-card.is-empty-compact .acu-dash-card-head {
            border-bottom: none !important;
        }
        ${R} .acu-dash-card-head-main {
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            min-width: 0 !important;
            flex: 1 1 auto !important;
        }
        ${R} .acu-dash-card-icon {
            font-size: 12px !important;
            color: var(--acu-accent) !important;
            flex-shrink: 0 !important;
        }
        ${R} .acu-dash-card-title {
            font-size: 12.5px !important;
            font-weight: 700 !important;
            color: var(--acu-text-main) !important;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            min-width: 0;
        }
        ${R} .acu-dash-card-head-actions {
            display: inline-flex !important;
            align-items: center !important;
            gap: 2px !important;
            flex-shrink: 0 !important;
        }
        ${R} .acu-dash-card-body {
            padding: 9px 10px !important;
        }
        ${R} .acu-dash-empty-inline {
            font-size: 11.5px;
            color: var(--acu-text-sub);
            opacity: 0.72;
            padding: 6px 2px;
            text-align: left;
        }
        ${R} .acu-dash-kv-grid {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 6px 10px !important;
        }
        ${R} .acu-dash-kv-cell {
            display: flex !important;
            flex-direction: column !important;
            gap: 2px !important;
            padding: 5px 7px !important;
            border-radius: 6px !important;
            background: color-mix(in srgb, var(--acu-table-head) 52%, transparent);
            border: 1px solid color-mix(in srgb, var(--acu-border) 55%, transparent);
            min-width: 0 !important;
            text-align: left !important;
        }
        ${R} .acu-dash-kv-cell.is-full {
            grid-column: 1 / -1 !important;
        }
        ${R} .acu-dash-kv-cell:hover {
            border-color: color-mix(in srgb, var(--acu-accent) 50%, var(--acu-border));
            background: var(--acu-table-hover);
        }
        ${R} button.acu-dash-toolbar-btn.is-primary {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: var(--acu-btn-active-bg) !important;
            font-weight: 600 !important;
        }
        ${R} .acu-dash-diff-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: var(--acu-highlight);
            box-shadow: 0 0 6px var(--acu-highlight);
            flex-shrink: 0;
        }
        ${R} .acu-dash-tab-header {
            display: flex !important;
            align-items: stretch !important;
            gap: 2px !important;
            padding: 0 6px !important;
            background: var(--acu-table-head) !important;
            border-bottom: 1px solid var(--acu-border) !important;
            min-height: 36px;
            overflow-x: auto;
            scrollbar-width: none;
        }
        ${R} .acu-dash-tab-header::-webkit-scrollbar { display: none; }
        ${R} .acu-dash-tab-item {
            display: inline-flex !important;
            align-items: center !important;
            gap: 2px !important;
            min-width: 0;
            flex: 1 1 0%;
            border-bottom: 2px solid transparent;
            transition: border-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        ${R} .acu-dash-tab-item.active {
            border-bottom-color: var(--acu-accent) !important;
        }
        ${R} button.acu-dash-tab-btn {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            width: auto !important;
            height: 34px !important;
            margin: 0 !important;
            padding: 0 6px !important;
            border: none !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 6px !important;
            cursor: pointer !important;
            box-shadow: none !important;
            text-align: left !important;
        }
        ${R} button.acu-dash-tab-btn i {
            font-size: 11.5px !important;
            flex-shrink: 0 !important;
            opacity: 0.78;
        }
        ${R} button.acu-dash-tab-btn.active {
            color: var(--acu-text-main) !important;
        }
        ${R} button.acu-dash-tab-btn.active i {
            color: var(--acu-accent) !important;
            opacity: 1;
        }
        ${R} .acu-dash-tab-label {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            min-width: 0;
        }
        ${R} .acu-dash-tab-count {
            flex-shrink: 0;
            font-size: 10.5px;
            font-weight: 600;
            padding: 1px 6px;
            border-radius: 999px;
            background: var(--acu-badge-bg);
            color: var(--acu-text-sub);
        }
        ${R} .acu-dash-tab-item.active .acu-dash-tab-count {
            color: var(--acu-accent);
        }
        ${R} .acu-dash-tab-item:not(.active) .acu-dash-tab-jump {
            opacity: 0.45;
        }
        ${R} .acu-dash-tab-item:hover .acu-dash-tab-jump {
            opacity: 1;
        }
        ${R} .acu-dash-edit-banner {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
            margin-bottom: 12px !important;
            padding: 8px 12px !important;
            background: var(--acu-table-head) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 9px !important;
        }
        ${R} .acu-dash-edit-hint {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            color: var(--acu-text-sub);
            text-align: left;
        }
        ${R} .acu-dash-edit-hint i {
            color: var(--acu-accent);
        }
        ${R} .acu-dash-edit-tools {
            display: inline-flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px;
        }
        ${R} .acu-dash-col-switch {
            display: inline-flex;
            padding: 2px;
            border-radius: 6px;
            background: var(--acu-input-bg);
            border: 1px solid var(--acu-border);
            gap: 2px;
        }
        ${R} button.acu-dash-col-btn {
            height: 24px !important;
            min-width: 34px !important;
            padding: 0 8px !important;
            margin: 0 !important;
            border: none !important;
            border-radius: 4px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 11.5px !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        ${R} button.acu-dash-col-btn.active {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            font-weight: 600 !important;
        }
        ${R} button.acu-dash-toolbar-btn {
            height: 28px !important;
            padding: 0 10px !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 6px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            font-size: 12px !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 5px !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        ${R} button.acu-dash-toolbar-btn:hover {
            border-color: var(--acu-accent) !important;
            background: var(--acu-btn-hover) !important;
        }
        ${R} button.acu-dash-toolbar-btn.is-danger:hover {
            border-color: var(--acu-error-text) !important;
            color: var(--acu-error-text) !important;
            background: var(--acu-error-bg) !important;
        }
        ${R} .acu-dash-grid-flat {
            align-items: stretch;
        }
        ${R} .acu-dash-slot-ctrl-group {
            display: inline-flex;
            align-items: center;
            gap: 2px;
            flex-shrink: 0;
        }
        ${R} .acu-dash-drag-grip {
            font-size: 10px !important;
            opacity: 0.45 !important;
            cursor: grab;
        }
        ${R} .acu-dash-tab-item.is-drop-target {
            outline: 1.5px dashed var(--acu-accent);
            border-radius: 6px;
            background: color-mix(in srgb, var(--acu-accent) 14%, transparent);
        }
        ${R} button.acu-dash-tab-jump,
        ${R} button.acu-slot-edit-mini,
        ${R} button.acu-slot-delete-mini {
            width: 24px !important;
            height: 24px !important;
            min-width: 24px !important;
            min-height: 24px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 5px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 11px !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            flex-shrink: 0 !important;
            box-shadow: none !important;
        }
        ${R} button.acu-dash-tab-jump:hover,
        ${R} button.acu-slot-edit-mini:hover {
            background: var(--acu-table-hover) !important;
            color: var(--acu-accent) !important;
        }
        ${R} button.acu-slot-delete-mini:hover {
            background: var(--acu-error-bg) !important;
            color: var(--acu-error-text) !important;
        }
        ${R} .acu-dash-tab-body {
            padding: 10px 11px !important;
            max-height: 248px;
            overflow-y: auto;
            overscroll-behavior: contain;
        }
        .acu-wrapper${R} .acu-data-display.acu-manual-mode .acu-dash-tab-body {
            max-height: none;
        }
        ${R} .acu-dash-tab-pane {
            display: none !important;
        }
        ${R} .acu-dash-tab-pane.active {
            display: block !important;
        }
        ${R} .acu-dash-clickable {
            cursor: pointer;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        ${R} .acu-dash-kv-list {
            display: flex;
            flex-direction: column;
            gap: 2px;
        }
        ${R} .acu-dash-kv-row {
            display: flex;
            align-items: flex-start;
            justify-content: flex-start;
            gap: 10px;
            padding: 5px 6px;
            border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 55%, transparent);
            border-radius: 5px;
            font-size: 12px;
            line-height: 1.45;
            text-align: left;
        }
        ${R} .acu-dash-kv-row:last-child { border-bottom: none; }
        ${R} .acu-dash-kv-row:hover {
            background: var(--acu-table-hover);
        }
        ${R} .acu-dash-kv-label {
            color: var(--acu-text-sub);
            flex: 0 0 auto;
            min-width: 68px;
            max-width: 104px;
            font-size: 11.5px;
            font-weight: 500;
            text-align: left;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        ${R} .acu-dash-kv-val {
            flex: 1 1 auto;
            min-width: 0;
            color: var(--acu-text-main);
            text-align: left;
            word-break: break-word;
            font-size: calc(var(--acu-font-size, 13px) - 0.5px);
            line-height: 1.45;
        }
        ${R} .acu-dash-kv-val.acu-dash-kv-rich {
            display: block;
            -webkit-line-clamp: unset;
            overflow: visible;
        }
        ${R} .acu-dash-capsule-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(105px, 1fr));
            gap: 6px;
            align-content: start;
        }
        ${R} .acu-dash-capsule-item {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: 6px;
            padding: 6px 8px;
            background: var(--acu-btn-bg);
            border: 1px solid var(--acu-border);
            border-radius: 6px;
            color: var(--acu-text-main);
            font-size: calc(var(--acu-font-size, 13px) - 1px);
            font-weight: 500;
            line-height: 1.3;
            min-width: 0;
            text-align: left;
        }
        ${R} .acu-dash-capsule-item:hover {
            background: var(--acu-btn-hover);
            border-color: var(--acu-accent);
        }
        ${R} .acu-dash-capsule-item.acu-dash-item-changed {
            border-color: var(--acu-highlight);
            background: var(--acu-highlight-bg);
            color: var(--acu-highlight);
            font-weight: 600;
        }
        ${R} .acu-dash-capsule-item i {
            font-size: 11px;
            color: var(--acu-accent);
            flex-shrink: 0;
        }
        ${R} .acu-dash-capsule-item span {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            min-width: 0;
            flex: 1 1 auto;
        }
        ${R} .acu-dash-empty-slot {
            min-height: 82px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px dashed var(--acu-border);
            border-radius: 8px;
            background: color-mix(in srgb, var(--acu-table-head) 45%, transparent);
        }
        ${R} button.acu-slot-add-btn {
            width: auto !important;
            height: 32px !important;
            padding: 0 14px !important;
            border-radius: 999px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-sub) !important;
            font-size: 12px !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        ${R} button.acu-slot-add-btn:hover {
            border-color: var(--acu-accent) !important;
            color: var(--acu-accent) !important;
            background: var(--acu-btn-hover) !important;
        }
        ${R} .acu-empty-hint {
            font-size: 11.5px;
            color: var(--acu-text-sub);
            text-align: center;
            padding: 16px 6px;
            opacity: 0.72;
            grid-column: 1 / -1;
        }

        /* 嵌入态仪表盘外壳（当用户在设置手动切为“消息内嵌”时） */
        .acu-embedded-dashboard-container${R} {
            margin-top: 8px;
            width: 100%;
            clear: both;
        }
        .acu-embedded-dashboard-container${R} .acu-dash-ctrl-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 12px;
            background: var(--acu-bg-nav);
            border: 1px solid var(--acu-border);
            border-radius: 8px;
            cursor: pointer;
            user-select: none;
        }
        .acu-embedded-dashboard-container${R} .acu-dash-ctrl-bar.expanded {
            border-radius: 8px 8px 0 0;
            border-bottom: none;
        }
        .acu-embedded-dashboard-container${R} .acu-dash-content-wrapper {
            background: var(--acu-bg-panel);
            border: 1px solid var(--acu-border);
            border-radius: 0 0 8px 8px;
            overflow: hidden;
        }
        .acu-embedded-dashboard-container${R} .acu-dash-content-wrapper.is-collapsed {
            display: none !important;
        }

        /* ========== 行动选项面板（骰子前端叙事条风 + 3 档独立定位） ========== */
        .acu-embedded-options-container${R} {
            width: 100%;
            max-width: 100%;
            margin: 10px 0 4px 0;
            padding: 0;
            clear: both;
        }
        .acu-embedded-options-container${R}.acu-opt-mode-bottom {
            margin: 8px 0 0 0;
        }
        .acu-embedded-options-container${R}.acu-opt-in-wrapper {
            margin: 0 0 6px 0 !important;
            position: relative !important;
            z-index: 52 !important;
        }
        .acu-embedded-options-container${R}.acu-opt-mode-viewport {
            position: fixed !important;
            margin: 0 !important;
            z-index: 995 !important;
        }
        .acu-embedded-options-container${R} .acu-option-panel {
            display: flex;
            flex-direction: column;
            gap: 3px;
            padding: 6px 8px;
            background: var(--acu-bg-nav);
            border: 1px solid var(--acu-border);
            border-radius: 8px;
            width: 100%;
        }
        .acu-embedded-options-container${R} .acu-opt-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 11.5px;
            font-weight: 600;
            color: var(--acu-text-main);
            padding: 4px 2px 6px 2px;
            border-bottom: 1px solid var(--acu-border);
            margin-bottom: 4px;
            cursor: pointer;
            user-select: none;
        }
        .acu-embedded-options-container${R} .acu-opt-header > span {
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .acu-embedded-options-container${R} .acu-opt-header i {
            color: var(--acu-accent);
        }
        .acu-embedded-options-container${R} .acu-opt-chevron {
            flex: 0 0 auto;
            width: 7px;
            height: 7px;
            border-right: 2px solid var(--acu-text-sub);
            border-bottom: 2px solid var(--acu-text-sub);
            transform: rotate(45deg);
            transition: transform var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-embedded-options-container${R} .acu-option-panel.collapsed .acu-opt-chevron {
            transform: rotate(-45deg);
        }
        .acu-embedded-options-container${R} .acu-option-panel.collapsed .acu-opt-header {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 2px;
        }
        .acu-embedded-options-container${R} .acu-option-panel.collapsed .acu-opt-btn {
            display: none !important;
        }
        .acu-embedded-options-container${R} button.acu-opt-btn {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 5px 8px !important;
            background: var(--acu-opt-bg, var(--acu-btn-bg)) !important;
            border: 1px solid transparent !important;
            border-radius: 5px !important;
            color: var(--acu-text-main) !important;
            font-size: var(--acu-opt-font-size, 12px) !important;
            line-height: 1.4 !important;
            font-weight: 400 !important;
            text-align: left !important;
            white-space: pre-wrap !important;
            word-break: break-word !important;
            min-height: 26px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            cursor: pointer !important;
            box-shadow: none !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard), transform var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        .acu-embedded-options-container${R} button.acu-opt-btn:hover {
            background: var(--acu-table-hover) !important;
            color: var(--acu-accent) !important;
            border-color: var(--acu-accent) !important;
            transform: translateX(3px);
        }

        /* ========== 右键/点击单元格菜单 ========== */
        .acu-menu-backdrop {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            height: 100dvh !important;
            inset: 0 !important;
            display: block !important;
            pointer-events: auto !important;
            cursor: pointer !important;
            background: rgba(0, 0, 0, 0.001) !important;
            touch-action: manipulation !important;
            z-index: 31090 !important;
        }
        .acu-cell-menu${R} {
            position: fixed !important;
            background: var(--acu-menu-bg) !important;
            border: 1px solid var(--acu-border) !important;
            color: var(--acu-menu-text, var(--acu-text-main)) !important;
            box-shadow: 0 8px 24px var(--acu-shadow) !important;
            z-index: 31100 !important;
            border-radius: 8px !important;
            overflow-x: hidden;
            overflow-y: auto;
            max-height: min(76dvh, calc(100dvh - 16px));
            -webkit-overflow-scrolling: touch;
            min-width: 162px;
            padding: 4px;
        }
        .acu-cell-menu${R} .acu-cell-menu-item {
            padding: 9px 12px;
            cursor: pointer;
            font-size: 13px;
            display: flex;
            gap: 10px;
            align-items: center;
            color: var(--acu-menu-text, var(--acu-text-main)) !important;
            font-weight: 500;
            border-radius: 6px;
            touch-action: manipulation;
            user-select: none;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-cell-menu${R} .acu-cell-menu-item i { width: 16px; text-align: center; opacity: 0.85; color: inherit !important; }
        .acu-cell-menu${R} .acu-cell-menu-item:active { background-color: var(--acu-table-hover); }
        .acu-cell-menu${R} .acu-cell-menu-item.is-disabled { opacity: 0.45; cursor: not-allowed; }
        .acu-cell-menu${R} .acu-cell-menu-item.is-danger { color: var(--acu-error-text, #ff6b6b) !important; }
        .acu-cell-menu${R} .acu-cell-menu-item.is-danger:active { background-color: var(--acu-error-bg, rgba(231, 76, 60, 0.14)); }
        .acu-cell-menu${R} .acu-cell-menu-item.is-muted { color: var(--acu-text-sub) !important; }
        @media (hover: hover) and (pointer: fine) {
            .acu-cell-menu${R} .acu-cell-menu-item:hover { background-color: var(--acu-table-hover); }
            .acu-cell-menu${R} .acu-cell-menu-item.is-danger:hover { background-color: var(--acu-error-bg, rgba(231, 76, 60, 0.14)); }
        }
        .acu-cell-menu${R} .acu-cell-menu-sep { height: 1px; background: var(--acu-border); margin: 4px 2px; opacity: 0.6; }

        /* ========== 遮罩、编辑弹窗、卡片预览与骰子风格设置面板 ========== */
        .acu-edit-overlay${R},
        .acu-preview-overlay${R} {
            position: fixed !important;
            inset: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            height: 100dvh !important;
            background: var(--acu-overlay-bg, rgba(0, 0, 0, 0.6)) !important;
            backdrop-filter: blur(6px);
            -webkit-backdrop-filter: blur(6px);
            z-index: 31010 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 16px !important;
            animation: acuFadeIn 160ms var(--acu-ease-standard);
        }
        @keyframes acuFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes acuDialogPop {
            from { opacity: 0; transform: scale(0.975) translateY(6px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .acu-preview-overlay${R} .acu-data-card {
            width: min(92vw, 440px) !important;
            flex: 0 1 auto !important;
            max-height: min(82vh, calc(100dvh - 48px)) !important;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45) !important;
        }
        .acu-preview-overlay${R} .acu-card-preview-actions {
            margin-left: auto !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 4px !important;
            flex-shrink: 0 !important;
        }
        .acu-preview-overlay${R} button.acu-card-preview-btn,
        .acu-preview-overlay${R} button.acu-card-preview-close {
            width: 30px !important;
            height: 30px !important;
            min-width: 30px !important;
            min-height: 30px !important;
            flex: 0 0 30px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 0 !important;
            border: 1px solid transparent !important;
            border-radius: 6px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 14px !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        .acu-preview-overlay${R} button.acu-card-preview-close {
            font-size: 15px !important;
        }
        .acu-preview-overlay${R} button.acu-card-preview-btn:hover,
        .acu-preview-overlay${R} button.acu-card-preview-close:hover {
            border-color: var(--acu-border) !important;
            background: var(--acu-table-hover) !important;
            color: var(--acu-accent) !important;
        }

        .acu-edit-overlay${R} .acu-edit-dialog {
            background: var(--acu-dialog-bg, var(--acu-bg-panel)) !important;
            color: var(--acu-text-main) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 12px !important;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45) !important;
            width: min(92vw, 560px);
            max-height: min(85dvh, calc(100dvh - 32px));
            display: flex !important;
            flex-direction: column !important;
            overflow: hidden !important;
        }
        .acu-edit-overlay${R} .acu-edit-dialog.acu-settings-dialog {
            width: min(92vw, 760px) !important;
            max-width: min(92vw, 760px) !important;
            height: min(85dvh, 620px) !important;
            max-height: min(88dvh, 660px) !important;
            border-radius: 14px !important;
            border: 1px solid color-mix(in srgb, var(--acu-border) 72%, transparent) !important;
            box-shadow: 0 24px 64px rgba(0, 0, 0, 0.48), 0 2px 12px rgba(0, 0, 0, 0.24) !important;
            text-align: left !important;
            animation: acuDialogPop 160ms var(--acu-ease-standard);
        }

        .acu-edit-overlay${R} .acu-set-card {
            background: var(--acu-card-bg) !important;
            border: 1px solid color-mix(in srgb, var(--acu-border) 50%, transparent) !important;
            border-radius: 11px !important;
            padding: 0 !important;
            overflow: hidden !important;
            display: flex !important;
            flex-direction: column !important;
        }
        .acu-edit-overlay${R} .acu-set-card-padded {
            padding: 12px 14px !important;
            gap: 10px !important;
        }
        /* 背景主题行内双色预览小圆点（零冗余占用，实时反馈主题配色） */
        .acu-edit-overlay${R} .acu-theme-live-orb {
            width: 15px !important;
            height: 15px !important;
            border-radius: 50% !important;
            border: 1px solid color-mix(in srgb, var(--acu-text-main) 22%, transparent) !important;
            flex-shrink: 0 !important;
        }
        /* 精致比例胶囊拨动开关（36×20px，与 13px 正文比例协调） */
        .acu-edit-overlay${R} button.acu-setting-switch {
            width: auto !important;
            min-width: 36px !important;
            height: 20px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            background: transparent !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            flex-shrink: 0 !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} .acu-switch-track {
            position: relative !important;
            width: 36px !important;
            height: 20px !important;
            border-radius: 999px !important;
            background: color-mix(in srgb, var(--acu-text-main) 14%, var(--acu-bg-panel)) !important;
            border: 1px solid color-mix(in srgb, var(--acu-border) 55%, transparent) !important;
            transition: background-color 170ms cubic-bezier(0.22, 1, 0.36, 1), border-color 170ms ease !important;
            display: block !important;
        }
        .acu-edit-overlay${R} .acu-switch-thumb {
            position: absolute !important;
            top: 2px !important;
            left: 2px !important;
            width: 14px !important;
            height: 14px !important;
            border-radius: 50% !important;
            background: color-mix(in srgb, var(--acu-text-main) 88%, #ffffff) !important;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28) !important;
            transform: translateX(0) !important;
            transition: transform 170ms cubic-bezier(0.22, 1, 0.36, 1), background-color 170ms ease !important;
        }
        .acu-edit-overlay${R} button.acu-setting-switch.is-on .acu-switch-track {
            background: var(--acu-btn-active-bg, var(--acu-accent)) !important;
            border-color: var(--acu-btn-active-bg, var(--acu-accent)) !important;
        }
        .acu-edit-overlay${R} button.acu-setting-switch.is-on .acu-switch-thumb {
            background: var(--acu-btn-active-text, #ffffff) !important;
            transform: translateX(16px) !important;
        }
        .acu-edit-overlay${R} button.acu-setting-switch:focus-visible .acu-switch-track {
            box-shadow: 0 0 0 3px color-mix(in srgb, var(--acu-accent) 26%, transparent) !important;
        }
        .acu-edit-overlay${R} button.acu-theme-custom-btn {
            min-width: auto !important;
            height: 32px !important;
            padding: 0 11px !important;
            border-radius: 8px !important;
            gap: 5px !important;
            border-color: color-mix(in srgb, var(--acu-border) 58%, transparent) !important;
            background: color-mix(in srgb, var(--acu-bg-panel) 70%, var(--acu-card-bg) 30%) !important;
        }
        .acu-edit-overlay${R} button.acu-theme-custom-btn:hover {
            background: color-mix(in srgb, var(--acu-accent) 14%, var(--acu-card-bg)) !important;
            border-color: color-mix(in srgb, var(--acu-accent) 52%, transparent) !important;
            color: var(--acu-text-main) !important;
        }
        .acu-edit-overlay${R} button.acu-btn-danger-ghost {
            border-color: color-mix(in srgb, var(--acu-error-text) 40%, transparent) !important;
            background: color-mix(in srgb, var(--acu-error-text) 10%, transparent) !important;
            color: var(--acu-error-text) !important;
            gap: 5px !important;
        }
        .acu-edit-overlay${R} button.acu-btn-danger-ghost:hover {
            background: color-mix(in srgb, var(--acu-error-text) 18%, transparent) !important;
            border-color: var(--acu-error-text) !important;
        }

        .acu-edit-overlay${R} .acu-edit-header,
        .acu-edit-overlay${R} .acu-settings-header {
            flex: 0 0 auto !important;
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            padding: 13px 16px !important;
            gap: 12px !important;
            border-bottom: 1px solid var(--acu-border) !important;
            background: var(--acu-table-head) !important;
            color: var(--acu-text-main) !important;
            font-weight: 700 !important;
            font-size: 14px !important;
        }
        .acu-edit-overlay${R} .acu-settings-title {
            display: inline-flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 8px !important;
            font-size: 15px !important;
            font-weight: 700 !important;
            min-width: 0;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-settings-title-icon {
            color: var(--acu-accent);
            font-size: 16px;
        }
        .acu-edit-overlay${R} .acu-version-badge {
            font-size: 11.5px;
            font-weight: 600;
            color: var(--acu-text-sub);
            opacity: 0.78;
        }
        .acu-edit-overlay${R} .acu-settings-header-right {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
        }


        .acu-edit-overlay${R} .acu-setting-row {
            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            padding: 9px 16px !important;
            border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 32%, transparent) !important;
            gap: 12px !important;
            min-height: 44px;
            text-align: left !important;
            transition: background-color 120ms ease;
        }
        .acu-edit-overlay${R} .acu-set-card > .acu-setting-row:hover {
            background: color-mix(in srgb, var(--acu-text-main) 2.5%, transparent) !important;
        }
        .acu-edit-overlay${R} .acu-setting-row:last-child { border-bottom: none !important; }
        .acu-edit-overlay${R} .acu-setting-row[hidden] { display: none !important; }
        .acu-edit-overlay${R} .acu-setting-info {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-setting-label {
            font-size: 13px !important;
            color: var(--acu-text-main) !important;
            font-weight: 500 !important;
            text-align: left !important;
            width: 100%;
        }

        /* 精修下拉框 / 分段胶囊 / 步进器（与卡片底色协调过渡，告别纯黑凹洞） */
        .acu-edit-overlay${R} select.acu-setting-select {
            height: 32px !important;
            padding: 0 28px 0 11px !important;
            margin: 0 !important;
            border: 1px solid color-mix(in srgb, var(--acu-border) 60%, transparent) !important;
            border-radius: 8px !important;
            background-color: color-mix(in srgb, var(--acu-bg-panel) 72%, var(--acu-card-bg) 28%) !important;
            color: var(--acu-text-main) !important;
            font-size: 12.5px !important;
            font-weight: 500 !important;
            min-width: 138px !important;
            max-width: 192px !important;
            width: auto !important;
            text-align: left !important;
            text-align-last: left !important;
            cursor: pointer !important;
            -webkit-appearance: none !important;
            appearance: none !important;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='none' stroke='%239aa0a6' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' d='M3 4.5l3 3 3-3'/%3E%3C/svg%3E") !important;
            background-repeat: no-repeat !important;
            background-position: right 9px center !important;
            background-size: 12px 12px !important;
            transition: border-color 140ms ease, box-shadow 140ms ease !important;
        }
        .acu-edit-overlay${R} select.acu-setting-select:hover {
            border-color: color-mix(in srgb, var(--acu-accent) 45%, var(--acu-border)) !important;
        }
        .acu-edit-overlay${R} select.acu-setting-select:focus {
            outline: none !important;
            border-color: var(--acu-accent) !important;
            box-shadow: 0 0 0 3px color-mix(in srgb, var(--acu-accent) 18%, transparent) !important;
        }
        .acu-edit-overlay${R} select.acu-setting-select option {
            background: var(--acu-bg-panel) !important;
            color: var(--acu-text-main) !important;
        }
        .acu-edit-overlay${R} .acu-setting-segmented {
            display: inline-flex !important;
            flex-wrap: nowrap !important;
            gap: 2px !important;
            padding: 2px !important;
            border: 1px solid color-mix(in srgb, var(--acu-border) 55%, transparent) !important;
            border-radius: 8px !important;
            background: color-mix(in srgb, var(--acu-bg-panel) 72%, var(--acu-card-bg) 28%) !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} button.acu-setting-segmented-option {
            width: auto !important;
            min-width: 0 !important;
            min-height: 26px !important;
            margin: 0 !important;
            padding: 3px 10px !important;
            border: 1px solid transparent !important;
            border-radius: 6px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 12px !important;
            font-weight: 500 !important;
            line-height: 1.2 !important;
            white-space: nowrap !important;
            cursor: pointer !important;
            box-shadow: none !important;
            transition: background-color 140ms ease, color 140ms ease !important;
        }
        .acu-edit-overlay${R} button.acu-setting-segmented-option:hover {
            background: color-mix(in srgb, var(--acu-text-main) 6%, transparent) !important;
            color: var(--acu-text-main) !important;
        }
        .acu-edit-overlay${R} button.acu-setting-segmented-option.active,
        .acu-edit-overlay${R} button.acu-setting-segmented-option.active:hover {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: transparent !important;
            font-weight: 600 !important;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22) !important;
        }

        .acu-edit-overlay${R} .acu-stepper {
            display: inline-flex !important;
            align-items: center !important;
            padding: 2px !important;
            border: 1px solid color-mix(in srgb, var(--acu-border) 58%, transparent) !important;
            border-radius: 8px !important;
            overflow: hidden !important;
            background: color-mix(in srgb, var(--acu-bg-panel) 72%, var(--acu-card-bg) 28%) !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} button.acu-stepper-btn {
            width: 28px !important;
            height: 26px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 6px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 11px !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: none !important;
            transition: background-color 120ms ease, color 120ms ease !important;
        }
        .acu-edit-overlay${R} button.acu-stepper-btn:hover {
            background: color-mix(in srgb, var(--acu-text-main) 8%, transparent) !important;
            color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} .acu-stepper-value {
            min-width: 46px;
            height: 26px;
            line-height: 26px;
            text-align: center;
            font-size: 12.5px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
            color: var(--acu-text-main);
            border: none !important;
        }

        /* 颜色圆点 */
        .acu-edit-overlay${R} .acu-color-row {
            display: flex;
            gap: 8px;
            align-items: center;
            flex-wrap: wrap;
        }
        .acu-edit-overlay${R} .acu-color-circle,
        .acu-edit-overlay${R} .acu-custom-color-btn {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            cursor: pointer;
            border: 2px solid transparent;
            position: relative;
            flex-shrink: 0;
            overflow: hidden;
            transition: transform 140ms ease, box-shadow 140ms ease;
        }
        .acu-edit-overlay${R} .acu-color-circle:hover,
        .acu-edit-overlay${R} .acu-custom-color-btn:hover {
            transform: scale(1.1);
        }
        .acu-edit-overlay${R} .acu-color-circle.selected,
        .acu-edit-overlay${R} .acu-custom-color-btn.selected {
            border-color: transparent;
            box-shadow: 0 0 0 2px var(--acu-card-bg), 0 0 0 3.5px var(--acu-text-main);
            transform: scale(1.06);
        }
        .acu-edit-overlay${R} .acu-custom-bg { position: absolute; inset: 0; border-radius: 50%; }
        .acu-edit-overlay${R} .acu-custom-color-btn input[type="color"] {
            position: absolute;
            top: -8px;
            left: -8px;
            width: 200%;
            height: 200%;
            opacity: 0;
            cursor: pointer;
        }

        /* 选项表特殊化视图（骰子前端 .acu-option-table-*） */
        .acu-wrapper${R} .acu-option-table-content {
            padding: 12px !important;
            overflow-x: hidden !important;
            overflow-y: auto !important;
        }
        .acu-wrapper${R} .acu-option-table-grid {
            display: block !important;
            width: 100% !important;
        }
        .acu-wrapper${R} .acu-option-table-panel {
            display: flex !important;
            flex-direction: column !important;
            gap: 6px !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            background: transparent !important;
            border: none !important;
        }
        .acu-wrapper${R} button.acu-opt-btn.acu-option-table-row {
            width: 100% !important;
            max-width: none !important;
            min-height: 34px !important;
            margin: 0 !important;
            padding: 8px 11px !important;
            display: flex !important;
            flex-direction: row !important;
            align-items: flex-start !important;
            justify-content: flex-start !important;
            gap: 10px !important;
            background: var(--acu-opt-bg, var(--acu-btn-bg)) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 6px !important;
            color: var(--acu-text-main) !important;
            font-size: var(--acu-opt-font-size, 12.5px) !important;
            line-height: 1.45 !important;
            font-weight: 400 !important;
            text-align: left !important;
            cursor: pointer !important;
            box-shadow: none !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard), transform var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        .acu-wrapper${R} button.acu-opt-btn.acu-option-table-row:hover {
            background: var(--acu-btn-hover) !important;
            border-color: var(--acu-accent) !important;
            transform: translateY(-1px);
        }
        .acu-wrapper${R} .acu-option-table-index {
            flex: 0 0 auto !important;
            color: var(--acu-accent) !important;
            font-weight: 700 !important;
            font-size: 12px !important;
            line-height: 1.45 !important;
        }
        .acu-wrapper${R} .acu-option-table-text {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            white-space: pre-wrap !important;
            word-break: break-word !important;
            text-align: left !important;
        }
        .acu-wrapper${R} .acu-option-table-empty {
            padding: 20px 12px;
            text-align: center;
            color: var(--acu-text-sub);
            font-size: 12.5px;
        }

        /* ========== 独立表格特化视图（扫读列表与信息卡） ========== */
        .acu-wrapper${R} .acu-spec-badge-tag {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 1px 6px;
            border-radius: 999px;
            background: var(--acu-badge-bg);
            border: 1px solid var(--acu-border);
            color: var(--acu-accent);
            font-size: 10.5px;
            font-weight: 600;
            line-height: 1.3;
        }
        .acu-wrapper${R} .acu-spec-title-left {
            text-align: left !important;
            justify-content: flex-start !important;
        }
        .acu-wrapper${R} .acu-spec-subbar {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 5px;
            padding: 6px 10px 4px;
            border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 55%, transparent);
            background: var(--acu-card-bg);
        }
        .acu-wrapper${R} .acu-spec-pill,
        .acu-wrapper${R} .acu-spec-pill-accent,
        .acu-wrapper${R} .acu-spec-pill-done {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 2px 7px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 500;
            line-height: 1.35;
            cursor: pointer;
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            border: 1px solid var(--acu-border);
            background: var(--acu-badge-bg);
            color: var(--acu-text-main);
        }
        .acu-wrapper${R} .acu-spec-pill-accent {
            border-color: color-mix(in srgb, var(--acu-accent) 48%, var(--acu-border));
            background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-badge-bg));
            color: var(--acu-accent);
            font-weight: 600;
        }
        .acu-wrapper${R} .acu-spec-pill-done {
            border-color: color-mix(in srgb, var(--acu-success-text, #4cd964) 48%, var(--acu-border));
            background: var(--acu-success-bg, rgba(76, 217, 100, 0.16));
            color: var(--acu-success-text, #4cd964);
            font-weight: 600;
        }
        .acu-wrapper${R} .acu-spec-pill:hover,
        .acu-wrapper${R} .acu-spec-pill-accent:hover,
        .acu-wrapper${R} .acu-spec-pill-done:hover {
            border-color: var(--acu-accent);
        }

        /* 扫读列表：一行一条，点击展开。行保留 .acu-data-card 以沿用多选、删除与滚动记录，外观在这里整体改写 */
        ${R} .acu-spec-list {
            --acu-spec-row-pad: 8px;
            display: block;
            width: 100%;
            container-type: inline-size;
            text-align: left;
        }
        ${R} .acu-spec-list.acu-spec-density-compact { --acu-spec-row-pad: 4px; }
        ${R} .acu-spec-list.acu-spec-density-spacious { --acu-spec-row-pad: 13px; }
        ${R} .acu-spec-group-head {
            display: flex;
            align-items: baseline;
            gap: 7px;
            padding: 16px 8px 5px;
            font-size: calc(var(--acu-font-size, 13px) - 0.5px);
            font-weight: 700;
            color: var(--acu-text-main);
        }
        ${R} .acu-spec-group-head:first-child { padding-top: 2px; }
        ${R} .acu-spec-group-head.is-warn { color: var(--acu-error-text, #ff6b6b); }
        ${R} .acu-spec-group-count {
            font-weight: 400;
            color: var(--acu-text-sub);
        }
        ${R} .acu-spec-list .acu-data-card.acu-spec-row {
            display: block !important;
            width: 100% !important;
            max-width: none !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            background: transparent !important;
            border: 1px solid transparent !important;
            border-bottom-color: color-mix(in srgb, var(--acu-border) 60%, transparent) !important;
            border-radius: 0 !important;
        }
        ${R} .acu-spec-list .acu-data-card.acu-spec-row:hover {
            transform: none !important;
            box-shadow: none !important;
        }
        ${R} .acu-spec-list .acu-data-card.acu-spec-row.acu-card-selected {
            border: 1px dashed var(--acu-error-text, #ff6b6b) !important;
            border-radius: 6px !important;
        }
        ${R} .acu-spec-list .acu-spec-row > .acu-badge-pending { display: none !important; }
        ${R} .acu-spec-row-head {
            display: flex;
            align-items: center;
            gap: 12px;
            min-height: 26px;
            padding: var(--acu-spec-row-pad) 7px;
            border-radius: 6px;
            font-size: var(--acu-font-size, 13px);
            line-height: 1.5;
            cursor: pointer;
        }
        ${R} .acu-spec-row-head:hover { background: var(--acu-table-hover); }
        ${R} .acu-spec-row-lead,
        ${R} .acu-spec-row-controls {
            flex: 0 0 auto;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        ${R} .acu-spec-row-main {
            flex: 1 1 auto;
            min-width: 0;
            display: flex;
            align-items: baseline;
            gap: 12px;
        }
        ${R} .acu-spec-row-title {
            flex: 0 1 auto;
            min-width: 0;
            max-width: 48%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-weight: 600;
            color: var(--acu-title-color, var(--acu-text-main));
        }
        ${R} .acu-spec-row-title:only-child,
        ${R} .acu-spec-row.is-open .acu-spec-row-title {
            max-width: 100%;
            white-space: pre-wrap;
            word-break: break-word;
        }
        ${R} .acu-spec-row.is-done:not(.is-open) .acu-spec-row-title {
            font-weight: 400;
            color: var(--acu-text-sub);
        }
        ${R} .acu-spec-row-desc {
            flex: 1 1 0;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--acu-text-sub);
        }
        ${R} .acu-spec-row-tags {
            flex: 0 1 auto;
            min-width: 0;
            max-width: 45%;
            display: flex;
            justify-content: flex-end;
            gap: 14px;
        }
        ${R} .acu-spec-row-tag {
            min-width: 0;
            max-width: 15em;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 0.93em;
            color: var(--acu-text-sub);
        }
        ${R} .acu-spec-row-tag.is-warn { color: var(--acu-error-text, #ff6b6b); }
        ${R} .acu-spec-row-head .acu-cell { cursor: pointer; }
        ${R} .acu-spec-row-head .acu-cell:hover {
            color: var(--acu-accent);
            text-decoration: underline;
            text-underline-offset: 3px;
        }
        ${R} button.acu-spec-row-toggle {
            width: 26px !important;
            height: 26px !important;
            min-width: 26px !important;
            min-height: 26px !important;
            margin: 0 !important;
            padding: 0 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            border: none !important;
            border-radius: 5px !important;
            background: transparent !important;
            box-shadow: none !important;
            color: var(--acu-text-sub) !important;
            font-size: 11px !important;
            cursor: pointer !important;
        }
        ${R} button.acu-spec-row-toggle:focus-visible { box-shadow: var(--acu-focus-ring) !important; }
        ${R} .acu-spec-row-toggle i { transition: transform var(--acu-motion-fast) var(--acu-ease-standard); }
        ${R} .acu-spec-row.is-open .acu-spec-row-toggle i { transform: rotate(180deg); }
        ${R} .acu-spec-row-hint {
            display: flex;
            flex-wrap: wrap;
            gap: 2px 14px;
            padding: 0 7px var(--acu-spec-row-pad);
            font-size: calc(var(--acu-font-size, 13px) - 1.5px);
            line-height: 1.4;
            color: var(--acu-text-sub);
        }
        ${R}:not(.acu-hl-row) .acu-spec-row-hint-item.is-update {
            color: var(--acu-highlight, var(--acu-hl-diff));
            font-weight: 600;
        }

        /* 展开后的完整字段：短字段多列并排，长文本独占一行且字段名在上 */
        ${R} .acu-spec-row-body { padding: 2px 7px 12px; }
        ${R} .acu-spec-list .acu-spec-row-body .acu-spec-progress-group { padding: 4px 0 8px; border-bottom: none; }
        ${R} .acu-spec-list .acu-spec-row-body .acu-card-body { padding: 0 !important; }
        ${R} .acu-spec-list .acu-spec-row-body .acu-card-body.view-list {
            display: grid !important;
            grid-template-columns: repeat(auto-fill, minmax(min(100%, 190px), 1fr)) !important;
            grid-auto-flow: dense !important;
            gap: 2px 18px !important;
            align-items: start !important;
        }
        ${R} .acu-spec-list .acu-spec-row-body .acu-card-body.view-list .acu-card-row {
            border: 1px solid transparent !important;
            border-radius: 6px !important;
            margin: 0 -7px !important;
            padding: 4px 6px !important;
            cursor: pointer;
        }
        ${R} .acu-spec-list .acu-spec-row-body .acu-card-body.view-list .acu-row-wide { grid-column: 1 / -1 !important; }
        ${R} .acu-spec-list .acu-spec-row-body .acu-card-body.view-list .acu-card-row.acu-row-wide > .acu-card-label {
            float: none !important;
            display: block !important;
            margin: 0 0 1px !important;
        }
        ${R} .acu-spec-list .acu-spec-row-body .acu-card-label { color: var(--acu-text-sub) !important; }
        ${R} .acu-spec-list .acu-spec-row-body .acu-card-value { color: var(--acu-text-main); white-space: pre-wrap; word-break: break-word; }

        /* 时间线：左侧时间与编码，中间一条轨道，右侧概览与两行正文 */
        ${R} .acu-spec-list-timeline {
            --acu-spec-tl-side: 128px;
            --acu-spec-tl-indent: calc(var(--acu-spec-tl-side) + 41px);
        }
        ${R} .acu-spec-list .acu-spec-row.acu-spec-row { position: relative !important; }
        ${R} .acu-spec-list-timeline .acu-spec-row-head { align-items: flex-start; }
        ${R} .acu-spec-row-side {
            flex: 0 0 var(--acu-spec-tl-side);
            min-width: 0;
            display: flex;
            flex-direction: column;
            gap: 1px;
            text-align: right;
        }
        ${R} .acu-spec-row-side-item {
            font-size: 0.93em;
            color: var(--acu-text-sub);
            word-break: break-word;
        }
        ${R} .acu-spec-list-timeline .acu-data-card.acu-spec-row.acu-spec-row { border-bottom-color: transparent !important; }
        ${R} .acu-spec-list-timeline .acu-spec-row:has(.acu-spec-row-side)::before {
            content: '';
            position: absolute;
            top: -1px;
            bottom: -1px;
            left: calc(var(--acu-spec-tl-side) + 23px);
            width: 1px;
            background: var(--acu-border);
        }
        ${R} .acu-spec-list-timeline .acu-spec-row-side + * { margin-left: 22px; }
        ${R} .acu-spec-list-timeline .acu-spec-row:has(.acu-spec-row-side)::after {
            content: '';
            position: absolute;
            top: calc(var(--acu-spec-row-pad) + 6px);
            left: calc(var(--acu-spec-tl-side) + 20px);
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: var(--acu-accent);
        }
        ${R} .acu-spec-list-timeline .acu-spec-row-main {
            flex-direction: column;
            align-items: stretch;
            gap: 2px;
        }
        ${R} .acu-spec-list-timeline .acu-spec-row-title {
            max-width: 100%;
            white-space: pre-wrap;
            word-break: break-word;
        }
        ${R} .acu-spec-list-timeline .acu-spec-row-desc {
            flex: 0 0 auto;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            white-space: normal;
            word-break: break-word;
        }
        ${R} .acu-spec-list-timeline .acu-spec-row:has(.acu-spec-row-side) > :is(.acu-spec-row-hint, .acu-spec-row-body) {
            margin-left: var(--acu-spec-tl-indent);
            padding-left: 0;
        }

        /* 面板较窄（手机、窄聊天栏）：标题一行，说明与短信息换到下一行 */
        @container (max-width: 560px) {
            ${R} .acu-spec-row-head {
                display: grid;
                grid-template-columns: auto minmax(0, 1fr) auto;
                gap: 0;
                align-items: start;
            }
            ${R} .acu-spec-row-lead { grid-area: 1 / 1; margin-right: 8px; }
            ${R} .acu-spec-row-main {
                grid-area: 1 / 2;
                flex-direction: column;
                align-items: stretch;
                gap: 1px;
            }
            ${R} .acu-spec-row-controls { grid-area: 1 / 3; margin-left: 8px; }
            ${R} .acu-spec-row-title,
            ${R} .acu-spec-row-title:only-child {
                max-width: 100%;
                white-space: pre-wrap;
                word-break: break-word;
            }
            ${R} .acu-spec-row-desc { flex: 0 0 auto; }
            ${R} .acu-spec-row-tags {
                grid-area: 2 / 2 / auto / 4;
                max-width: 100%;
                flex-wrap: wrap;
                justify-content: flex-start;
                gap: 0 14px;
            }
            ${R} .acu-spec-row-tag { max-width: 100%; }
            ${R} .acu-spec-list .acu-spec-row-body .acu-card-body.view-list { grid-template-columns: repeat(auto-fill, minmax(min(100%, 130px), 1fr)) !important; }
            ${R} .acu-spec-list-timeline .acu-spec-row-head { grid-template-columns: auto minmax(0, 1fr) auto; padding-left: 22px; }
            ${R} .acu-spec-row-side {
                grid-area: 1 / 1 / auto / 3;
                flex-direction: row;
                flex-wrap: wrap;
                gap: 0 12px;
                align-self: center;
                text-align: left;
            }
            ${R} .acu-spec-list-timeline .acu-spec-row-side ~ .acu-spec-row-lead { grid-area: 2 / 1; }
            ${R} .acu-spec-list-timeline .acu-spec-row-side ~ .acu-spec-row-main { grid-area: 2 / 2 / auto / 4; }
            ${R} .acu-spec-list-timeline .acu-spec-row-side ~ .acu-spec-row-tags { grid-area: 3 / 2 / auto / 4; }
            ${R} .acu-spec-list-timeline .acu-spec-row-side + * { margin-left: 0; }
            ${R} .acu-spec-list-timeline .acu-spec-row:has(.acu-spec-row-side)::before { left: 8px; }
            ${R} .acu-spec-list-timeline .acu-spec-row:has(.acu-spec-row-side)::after { left: 5px; top: calc(var(--acu-spec-row-pad) + 10px); }
            ${R} .acu-spec-list-timeline .acu-spec-row:has(.acu-spec-row-side) > :is(.acu-spec-row-hint, .acu-spec-row-body) { margin-left: 22px; }
        }

        /* ========== 更新高亮「整行」样式：更新的字段整行描边加底色；整行新增时只框整张卡片，不逐格描边 ========== */
        .acu-wrapper${R}.acu-hl-row button.acu-opt-btn.acu-option-table-row.acu-cell-changed {
            border-color: var(--acu-highlight) !important;
            background: var(--acu-highlight-bg) !important;
            color: var(--acu-text-main) !important;
            font-weight: 500 !important;
        }
        ${R}.acu-hl-row .acu-data-card:not(.acu-card-new) .acu-card-body .acu-card-row.acu-cell-changed.acu-cell-changed {
            border: 1px solid var(--acu-highlight) !important;
            border-radius: 6px !important;
            background: var(--acu-highlight-bg) !important;
        }
        ${R}.acu-hl-row .acu-data-card:not(.acu-card-new, .acu-spec-row) .acu-card-body.view-list .acu-card-row.acu-cell-changed {
            margin: 3px -7px !important;
            padding: 6px 8px !important;
        }
        ${R}.acu-hl-row .acu-data-card:not(.acu-card-new) .acu-cell-changed .acu-card-value { font-weight: 500; }
        ${R}.acu-hl-row .acu-data-card:not(.acu-card-new) :is(.acu-spec-pill, .acu-spec-pill-accent, .acu-spec-pill-done, .acu-spec-char-intro, .acu-spec-progress-row).acu-highlight-changed,
        ${R}.acu-hl-row .acu-data-card:not(.acu-card-new) .acu-spec-chip-item.acu-cell-changed,
        ${R}.acu-hl-row .acu-dash-kv-grid:not(.acu-dash-row-new) .acu-dash-kv-cell.acu-highlight-changed,
        ${R}.acu-hl-row .acu-dash-kv-grid.acu-dash-row-new,
        ${R}.acu-hl-row .acu-dash-capsule-item.acu-dash-item-changed {
            border: 1px solid var(--acu-highlight) !important;
            background: var(--acu-highlight-bg) !important;
            color: var(--acu-text-main) !important;
            font-weight: 500 !important;
        }
        ${R}.acu-hl-row .acu-spec-progress-row.acu-highlight-changed { padding: 4px 6px; border-radius: 6px; }
        ${R}.acu-hl-row .acu-dash-kv-grid.acu-dash-row-new { padding: 6px !important; border-radius: 8px !important; }
        ${R}.acu-hl-row .acu-data-card:not(.acu-card-new) .acu-card-header.acu-cell-changed {
            background: linear-gradient(var(--acu-highlight-bg), var(--acu-highlight-bg)), var(--acu-table-head) !important;
            box-shadow: inset 0 0 0 1px var(--acu-highlight) !important;
            border-radius: 7px 7px 0 0 !important;
        }
        .acu-wrapper${R}.acu-hl-row .acu-data-card.acu-card-new:not(.acu-card-selected) {
            border-color: var(--acu-highlight) !important;
            background: linear-gradient(var(--acu-highlight-bg), var(--acu-highlight-bg)), var(--acu-card-bg) !important;
        }
        .acu-wrapper${R}.acu-hl-row .acu-data-card.acu-card-new > .acu-card-header { background: transparent !important; }
        ${R}.acu-hl-row .acu-spec-list .acu-data-card.acu-spec-row.acu-spec-row:is(.acu-card-new, .acu-card-changed):not(.acu-card-selected) {
            margin: 3px 0 !important;
            border-color: var(--acu-highlight) !important;
            border-radius: 6px !important;
            background: var(--acu-highlight-bg) !important;
        }
        ${R}.acu-hl-row .acu-spec-row-head.acu-cell-changed {
            background: var(--acu-highlight-bg);
            box-shadow: inset 0 0 0 1px var(--acu-highlight);
        }

        /* 信息卡 */
        .acu-wrapper${R} .acu-spec-avatar {
            flex: 0 0 24px;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: 700;
            background: var(--acu-btn-active-bg);
            color: var(--acu-btn-active-text);
            user-select: none;
        }
        .acu-wrapper${R} .acu-spec-char-intro {
            padding: 6px 10px;
            font-size: 12px;
            line-height: 1.45;
            color: var(--acu-text-sub);
            border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 50%, transparent);
            background: var(--acu-opt-bg, transparent);
            cursor: pointer;
            word-break: break-word;
        }
        .acu-wrapper${R} .acu-spec-char-intro:hover {
            background: var(--acu-table-hover);
        }

        .acu-wrapper${R} .acu-spec-catalog-header {
            justify-content: flex-start !important;
            gap: 7px !important;
        }
        .acu-wrapper${R} .acu-spec-catalog-icon {
            flex: 0 0 22px;
            width: 22px;
            height: 22px;
            border-radius: 6px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 11.5px;
            background: var(--acu-badge-bg);
            border: 1px solid var(--acu-border);
            color: var(--acu-accent);
        }

        /* 表格特化独立管理弹窗 */
        .acu-edit-overlay${R} .acu-spec-rule-list {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .acu-edit-overlay${R} .acu-spec-rule-card {
            display: flex;
            flex-direction: column;
            gap: 7px;
            padding: 8px 10px;
            background: var(--acu-card-bg);
            border: 1px solid var(--acu-border);
            border-radius: 8px;
        }
        .acu-edit-overlay${R} .acu-spec-rule-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }
        .acu-edit-overlay${R} .acu-spec-rule-title {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 12.5px;
            font-weight: 600;
            color: var(--acu-text-main);
            min-width: 0;
        }
        .acu-edit-overlay${R} .acu-spec-rule-title i {
            color: var(--acu-accent);
            font-size: 12px;
        }
        .acu-edit-overlay${R} input.acu-spec-kw-input {
            width: 100% !important;
            height: 30px !important;
            margin: 0 !important;
            padding: 4px 8px !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 6px !important;
            background: var(--acu-input-bg) !important;
            color: var(--acu-text-main) !important;
            font-size: 12px !important;
            line-height: 1.3 !important;
        }
        .acu-edit-overlay${R} input.acu-spec-kw-input:focus {
            border-color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} .acu-spec-override-list {
            display: flex;
            flex-direction: column;
            gap: 5px;
            max-height: 220px;
            overflow-y: auto;
            padding: 2px 0;
        }
        .acu-edit-overlay${R} .acu-spec-override-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 5px 8px;
            border: 1px solid var(--acu-border);
            border-radius: 6px;
        }
        .acu-edit-overlay${R} .acu-spec-override-name {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            flex: 1 1 auto;
            min-width: 0;
            font-size: 12.5px;
            color: var(--acu-text-main);
            overflow: hidden;
        }
        .acu-edit-overlay${R} .acu-spec-override-name span {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .acu-edit-overlay${R} .acu-spec-override-name i {
            color: var(--acu-accent);
            font-size: 12px;
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} select.acu-setting-select.acu-spec-table-select {
            min-width: 132px !important;
            max-width: 158px !important;
            padding: 4px 22px 4px 8px !important;
            font-size: 11.5px !important;
        }

        /* ========== 自定义图标槽位（表格卡片 / 特化视图 / 仪表盘） ========== */
        ${R} .acu-custom-icon-slot {
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            flex-shrink: 0 !important;
            border-radius: 5px !important;
            background-color: var(--acu-badge-bg) !important;
            background-position: center !important;
            background-repeat: no-repeat !important;
            background-size: cover !important;
            border: 1px solid var(--acu-border) !important;
            overflow: hidden !important;
            color: var(--acu-accent) !important;
        }
        ${R} .acu-custom-icon-slot.acu-custom-icon-xs {
            width: 16px !important;
            height: 16px !important;
            border-radius: 4px !important;
            font-size: 9px !important;
        }
        ${R} .acu-custom-icon-slot.acu-custom-icon-sm {
            width: 22px !important;
            height: 22px !important;
            font-size: 11px !important;
        }
        ${R} .acu-custom-icon-slot.acu-custom-icon-avatar {
            width: 24px !important;
            height: 24px !important;
            border-radius: 50% !important;
            font-size: 11px !important;
        }

        /* ========== 图标预设管理弹窗 & 表格正则预设弹窗 ========== */
        .acu-edit-overlay.acu-sub-overlay${R} {
            z-index: 31040 !important;
        }
        .acu-edit-overlay${R} .acu-icon-manager-dialog {
            width: min(94vw, 860px) !important;
            max-width: min(94vw, 860px) !important;
            height: min(84vh, 600px) !important;
            max-height: min(86dvh, calc(100dvh - 32px)) !important;
        }
        .acu-edit-overlay${R} .acu-icon-mgr-toolbar {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            gap: 8px !important;
            padding: 10px 14px !important;
            background: var(--acu-bg-nav) !important;
            border-bottom: 1px solid var(--acu-border) !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} select.acu-setting-select.acu-icon-mgr-select {
            min-width: 108px !important;
            max-width: 160px !important;
            height: 32px !important;
        }
        .acu-edit-overlay${R} button.acu-setting-action-btn.acu-icon-pack-btn {
            height: 32px !important;
            padding: 0 11px !important;
        }
        .acu-edit-overlay${R} .acu-icon-search-box {
            flex: 1 1 180px !important;
            min-width: 140px !important;
            height: 32px !important;
            display: flex !important;
            align-items: center !important;
            gap: 7px !important;
            padding: 0 10px !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 7px !important;
            background: var(--acu-input-bg) !important;
            color: var(--acu-text-sub) !important;
        }
        .acu-edit-overlay${R} .acu-icon-search-box input {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            border: none !important;
            background: transparent !important;
            color: var(--acu-text-main) !important;
            font-size: 12.5px !important;
            outline: none !important;
            margin: 0 !important;
            padding: 0 !important;
        }
        .acu-edit-overlay${R} .acu-icon-mgr-body {
            flex: 1 1 auto !important;
            min-height: 0 !important;
            display: grid !important;
            grid-template-columns: minmax(250px, 0.94fr) minmax(280px, 1.06fr) !important;
            overflow: hidden !important;
        }
        .acu-edit-overlay${R} .acu-icon-mgr-list {
            overflow-y: auto !important;
            padding: 10px !important;
            border-right: 1px solid var(--acu-border) !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 6px !important;
        }
        .acu-edit-overlay${R} .acu-icon-list-item {
            display: flex !important;
            align-items: center !important;
            gap: 10px !important;
            padding: 8px 10px !important;
            border-radius: 9px !important;
            border: 1px solid transparent !important;
            cursor: pointer !important;
            text-align: left !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        .acu-edit-overlay${R} .acu-icon-list-item:hover {
            background: var(--acu-table-hover) !important;
        }
        .acu-edit-overlay${R} .acu-icon-list-item.is-selected {
            border-color: var(--acu-accent) !important;
            background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-card-bg)) !important;
        }
        .acu-edit-overlay${R} .acu-icon-thumb-wrap {
            position: relative !important;
            flex: 0 0 42px !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
        }
        .acu-edit-overlay${R} .acu-icon-thumb {
            width: 40px !important;
            height: 40px !important;
            border-radius: 8px !important;
            background-color: var(--acu-badge-bg) !important;
            background-position: center !important;
            background-repeat: no-repeat !important;
            background-size: cover !important;
            border: 1px solid var(--acu-border) !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            color: var(--acu-text-sub) !important;
            font-size: 15px !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} .acu-icon-thumb.lg {
            width: 46px !important;
            height: 46px !important;
            font-size: 18px !important;
        }
        .acu-edit-overlay${R} .acu-icon-source-tag {
            margin-top: -8px !important;
            padding: 0 5px !important;
            border-radius: 4px !important;
            background: var(--acu-bg-nav) !important;
            border: 1px solid var(--acu-border) !important;
            color: var(--acu-text-sub) !important;
            font-size: 9.5px !important;
            font-weight: 600 !important;
            line-height: 1.4 !important;
        }
        .acu-edit-overlay${R} .acu-icon-source-tag.is-url {
            color: var(--acu-accent) !important;
            border-color: color-mix(in srgb, var(--acu-accent) 50%, var(--acu-border)) !important;
        }
        .acu-edit-overlay${R} .acu-icon-source-tag.is-local {
            color: var(--acu-success-text) !important;
            border-color: color-mix(in srgb, var(--acu-success-text) 50%, var(--acu-border)) !important;
        }
        .acu-edit-overlay${R} .acu-icon-list-meta,
        .acu-edit-overlay${R} .acu-icon-detail-meta {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-icon-list-name,
        .acu-edit-overlay${R} .acu-icon-detail-name {
            font-size: 13.5px !important;
            font-weight: 700 !important;
            color: var(--acu-text-main) !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
        }
        .acu-edit-overlay${R} .acu-icon-list-sub,
        .acu-edit-overlay${R} .acu-icon-detail-sub {
            font-size: 11.5px !important;
            color: var(--acu-text-sub) !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            margin-top: 2px !important;
        }
        .acu-edit-overlay${R} .acu-icon-mgr-detail {
            display: flex !important;
            flex-direction: column !important;
            overflow-y: auto !important;
            padding: 16px !important;
        }
        .acu-edit-overlay${R} .acu-icon-detail-inner {
            flex: 1 1 auto !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 14px !important;
        }
        .acu-edit-overlay${R} .acu-icon-detail-head {
            display: flex !important;
            align-items: center !important;
            gap: 12px !important;
            padding-bottom: 12px !important;
            border-bottom: 1px dashed var(--acu-border) !important;
        }
        .acu-edit-overlay${R} .acu-icon-detail-form {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            flex: 1 1 auto !important;
        }
        .acu-edit-overlay${R} .acu-icon-field-label {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
            font-size: 12.5px !important;
            color: var(--acu-text-sub) !important;
            font-weight: 600 !important;
        }
        .acu-edit-overlay${R} .acu-icon-local-chip {
            font-size: 11px !important;
            color: var(--acu-accent) !important;
            font-weight: 500 !important;
        }
        .acu-edit-overlay${R} .acu-icon-warn {
            padding: 8px 10px !important;
            border-radius: 7px !important;
            background: var(--acu-warning-bg) !important;
            color: var(--acu-warning-text) !important;
            font-size: 12px !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-icon-detail-actions {
            display: grid !important;
            grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
            gap: 8px !important;
            margin-top: auto !important;
            padding-top: 10px !important;
        }
        .acu-edit-overlay${R} button.acu-icon-act-btn {
            height: 36px !important;
            margin: 0 !important;
            padding: 0 8px !important;
            border-radius: 8px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 6px !important;
            white-space: nowrap !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-icon-act-btn:hover {
            background: var(--acu-btn-hover) !important;
            border-color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} button.acu-icon-act-btn.is-primary {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: var(--acu-btn-active-bg) !important;
        }
        .acu-edit-overlay${R} button.acu-icon-act-btn.is-danger {
            color: var(--acu-error-text) !important;
            border-color: color-mix(in srgb, var(--acu-error-text) 45%, var(--acu-border)) !important;
        }
        .acu-edit-overlay${R} button.acu-icon-act-btn.is-danger:hover {
            background: var(--acu-error-bg) !important;
            border-color: var(--acu-error-text) !important;
        }

        /* 表格正则预设弹窗 */
        .acu-edit-overlay${R} .acu-regex-manager-dialog {
            width: min(94vw, 600px) !important;
            max-width: min(94vw, 600px) !important;
        }
        .acu-edit-overlay${R} .acu-regex-editor-dialog {
            width: min(92vw, 460px) !important;
            max-width: min(92vw, 460px) !important;
        }
        .acu-edit-overlay${R} .acu-regex-mgr-body {
            flex: 1 1 auto !important;
            overflow-y: auto !important;
            padding: 12px 16px 16px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 10px !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} select.acu-setting-select.acu-regex-preset-select {
            min-width: 170px !important;
            max-width: 240px !important;
        }
        .acu-edit-overlay${R} .acu-regex-toolbar-row {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
        }
        .acu-edit-overlay${R} .acu-regex-icon-actions {
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            flex-wrap: wrap !important;
        }
        .acu-edit-overlay${R} button.acu-regex-tool-btn {
            width: 34px !important;
            height: 32px !important;
            min-width: 34px !important;
            margin: 0 !important;
            padding: 0 !important;
            border-radius: 7px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            font-size: 13px !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-regex-tool-btn:hover {
            background: var(--acu-btn-hover) !important;
            border-color: var(--acu-accent) !important;
            color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} .acu-regex-auto-row {
            padding: 4px 0 !important;
            min-height: 34px !important;
        }
        .acu-edit-overlay${R} .acu-regex-hint {
            font-size: 12px !important;
            color: var(--acu-text-sub) !important;
            display: flex !important;
            align-items: center !important;
            gap: 6px !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-regex-rules-list {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            max-height: min(44vh, 320px) !important;
            overflow-y: auto !important;
        }
        .acu-edit-overlay${R} .acu-regex-rule-item {
            display: flex !important;
            align-items: center !important;
            gap: 10px !important;
            padding: 10px 12px !important;
            border-radius: 9px !important;
            border: 1px solid color-mix(in srgb, var(--acu-accent) 62%, var(--acu-border)) !important;
            background: var(--acu-card-bg) !important;
        }
        .acu-edit-overlay${R} .acu-regex-rule-item.is-disabled {
            opacity: 0.58 !important;
            border-color: var(--acu-border) !important;
        }
        .acu-edit-overlay${R} .acu-regex-rule-icon {
            width: 22px !important;
            text-align: center !important;
            color: var(--acu-text-sub) !important;
            font-size: 14px !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} .acu-regex-rule-info {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-regex-rule-name {
            font-size: 13px !important;
            font-weight: 600 !important;
            color: var(--acu-text-main) !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
        }
        .acu-edit-overlay${R} .acu-regex-rule-sub {
            font-size: 11px !important;
            color: var(--acu-text-sub) !important;
            margin-top: 2px !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
        }
        .acu-edit-overlay${R} button.acu-regex-toggle-btn {
            width: 28px !important;
            height: 24px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 18px !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-regex-toggle-btn.is-on {
            color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} .acu-regex-footer-actions {
            display: flex !important;
            gap: 8px !important;
            margin-top: 4px !important;
        }
        .acu-edit-overlay${R} .acu-regex-flags-row {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 14px !important;
            padding: 2px 0 !important;
        }
        .acu-edit-overlay${R} input.acu-mono-input {
            font-family: Consolas, Monaco, 'Courier New', monospace !important;
            font-size: 12.5px !important;
        }
        .acu-edit-overlay${R} input.acu-num-small-input {
            width: 84px !important;
            min-height: 30px !important;
            text-align: center !important;
        }
        @media (max-width: 768px) {
            .acu-edit-overlay${R} .acu-icon-mgr-body {
                grid-template-columns: 1fr !important;
            }
            .acu-edit-overlay${R} .acu-icon-mgr-list {
                max-height: 220px !important;
                border-right: none !important;
                border-bottom: 1px solid var(--acu-border) !important;
            }
            .acu-edit-overlay${R} .acu-icon-detail-actions {
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
        }

        /* 表格管理列表（骰子前端 .acu-table-manager-list） */
        .acu-edit-overlay${R} .acu-settings-subhead {
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 6px !important;
            margin: 10px 0 6px !important;
            padding-top: 8px !important;
            border-top: 1px solid var(--acu-border) !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            color: var(--acu-text-main) !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-settings-subhead i {
            color: var(--acu-accent);
            font-size: 12px;
        }
        .acu-edit-overlay${R} .acu-settings-subhead-first {
            margin-top: 2px !important;
            padding-top: 0 !important;
            border-top: none !important;
        }
        .acu-edit-overlay${R} .acu-slot-form-body {
            display: flex !important;
            flex-direction: column !important;
            gap: 12px !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-slot-subarea {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .acu-edit-overlay${R} .acu-slot-subarea[hidden] {
            display: none !important;
        }
        .acu-edit-overlay${R} .acu-slot-field {
            display: flex;
            flex-direction: column;
            gap: 5px;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-slot-label {
            font-size: 12.5px !important;
            font-weight: 600 !important;
            color: var(--acu-text-main) !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} select.acu-setting-select.acu-slot-select {
            width: 100% !important;
            max-width: 100% !important;
        }
        .acu-edit-overlay${R} .acu-slot-cols-box {
            display: flex;
            flex-direction: column;
            gap: 6px;
            max-height: 150px;
            overflow-y: auto;
            padding: 8px 10px;
            background: var(--acu-input-bg);
            border: 1px solid var(--acu-border);
            border-radius: 6px;
        }
        .acu-edit-overlay${R} .acu-slot-col-check {
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 8px !important;
            font-size: 12.5px !important;
            color: var(--acu-text-main) !important;
            cursor: pointer;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-slot-dialog-btns {
            justify-content: space-between !important;
        }
        .acu-edit-overlay${R} .acu-table-manager-list {
            display: flex;
            flex-direction: column;
            gap: 5px;
            max-height: 240px;
            overflow-y: auto;
            padding: 4px 0;
        }
        .acu-edit-overlay${R} .acu-table-manager-item {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 6px 8px;
            background: transparent;
            border: 1px solid var(--acu-border);
            border-radius: 6px;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-edit-overlay${R} .acu-table-manager-item:hover {
            background: var(--acu-table-hover);
            border-color: var(--acu-accent);
        }
        .acu-edit-overlay${R} .acu-table-manager-item.is-dragging {
            background: color-mix(in srgb, var(--acu-accent) 18%, var(--acu-card-bg)) !important;
            border-color: var(--acu-accent) !important;
            box-shadow: 0 6px 18px var(--acu-shadow) !important;
            position: relative;
            z-index: 5;
        }
        .acu-edit-overlay${R} .acu-drag-handle {
            width: 20px;
            height: 24px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: var(--acu-text-sub);
            opacity: 0.55;
            font-size: 12px;
            cursor: grab;
            touch-action: none;
            user-select: none;
            flex-shrink: 0;
            border-radius: 4px;
            transition: opacity var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-edit-overlay${R} .acu-drag-handle:hover,
        .acu-edit-overlay${R} .acu-table-manager-item.is-dragging .acu-drag-handle {
            opacity: 1;
            color: var(--acu-accent);
        }
        .acu-edit-overlay${R} .acu-table-manager-item.is-dragging .acu-drag-handle {
            cursor: grabbing;
        }
        .acu-edit-overlay${R} .acu-table-manager-item.hidden-table {
            opacity: 0.52;
            border-style: dashed;
        }
        .acu-edit-overlay${R} .acu-table-manager-item.hidden-table .acu-table-item-name {
            text-decoration: line-through;
        }
        .acu-edit-overlay${R} .acu-table-item-icon {
            width: 18px;
            text-align: center;
            color: var(--acu-accent);
            font-size: 12px;
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} .acu-table-item-name {
            flex: 1 1 auto;
            min-width: 0;
            font-size: 12.5px;
            color: var(--acu-text-main);
            text-align: left !important;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .acu-edit-overlay${R} button.acu-table-mini-btn {
            width: 24px !important;
            height: 24px !important;
            min-width: 24px !important;
            min-height: 24px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 1px solid transparent !important;
            border-radius: 5px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 11px !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: none !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} button.acu-table-mini-btn:hover {
            background: var(--acu-btn-hover) !important;
            color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} button.acu-table-mini-btn.active {
            color: var(--acu-accent) !important;
            background: var(--acu-badge-bg) !important;
            border-color: var(--acu-border) !important;
        }

        /* 骰子风格紧凑管理按钮与二级管理弹窗 */
        .acu-edit-overlay${R} button.acu-setting-action-btn {
            width: auto !important;
            min-width: 78px !important;
            height: 30px !important;
            margin: 0 !important;
            padding: 0 12px !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 7px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            font-size: 12px !important;
            font-weight: 600 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 6px !important;
            cursor: pointer !important;
            box-shadow: none !important;
            flex-shrink: 0 !important;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        .acu-edit-overlay${R} button.acu-setting-action-btn:hover {
            background: var(--acu-btn-hover) !important;
            border-color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} .acu-setting-label i {
            margin-right: 5px;
            opacity: 0.85;
            font-size: 12px;
        }
        .acu-edit-overlay${R} .acu-settings-manager-overlay {
            position: fixed !important;
            inset: 0 !important;
            z-index: 31030 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 16px !important;
        }
        .acu-edit-overlay${R} .acu-settings-manager-overlay[hidden] {
            display: none !important;
        }
        .acu-edit-overlay${R} .acu-settings-manager-backdrop {
            position: absolute !important;
            inset: 0 !important;
            background: rgba(0, 0, 0, 0.56) !important;
        }
        .acu-edit-overlay${R} .acu-settings-manager-dialog {
            position: relative !important;
            z-index: 1 !important;
            width: min(92vw, 390px) !important;
            max-height: min(82vh, calc(100dvh - 40px)) !important;
            background: var(--acu-dialog-bg, var(--acu-bg-panel)) !important;
            color: var(--acu-text-main) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 12px !important;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55) !important;
            display: flex !important;
            flex-direction: column !important;
            overflow: hidden !important;
        }
        .acu-edit-overlay${R} .acu-settings-manager-body {
            flex: 1 1 auto !important;
            overflow-y: auto !important;
            padding: 12px 14px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-manager-list-tall {
            max-height: min(52vh, 380px) !important;
        }
        .acu-edit-overlay${R} .acu-confirm-warning-box {
            display: flex !important;
            align-items: flex-start !important;
            gap: 10px !important;
            padding: 10px 12px !important;
            border-radius: 8px !important;
            background: var(--acu-error-bg, rgba(255, 107, 107, 0.14)) !important;
            border: 1px solid color-mix(in srgb, var(--acu-error-text, #ff6b6b) 45%, var(--acu-border)) !important;
            color: var(--acu-text-main) !important;
            font-size: 12.5px !important;
            line-height: 1.55 !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-confirm-warning-box i {
            color: var(--acu-error-text, #ff6b6b) !important;
            font-size: 15px !important;
            margin-top: 2px;
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} button.acu-dialog-btn.acu-btn-danger {
            background: var(--acu-error-text, #e74c3c) !important;
            color: #ffffff !important;
            border-color: var(--acu-error-text, #e74c3c) !important;
            font-weight: 600 !important;
        }
        .acu-edit-overlay${R} button.acu-dialog-btn.acu-btn-danger:hover {
            filter: brightness(1.08);
        }

        /* 单元格/整行/新增编辑表单 */
        .acu-edit-overlay${R} .acu-edit-body {
            flex: 1 1 auto;
            overflow-y: auto;
            padding: 14px 16px;
            min-height: 0;
        }
        .acu-edit-overlay${R} textarea.acu-edit-textarea {
            width: 100% !important;
            height: auto;
            min-height: 44px;
            max-height: min(48dvh, 360px);
            padding: 10px 12px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-input-bg) !important;
            color: var(--acu-text-main) !important;
            border-radius: 6px !important;
            resize: vertical;
            font-size: 14px !important;
            line-height: 1.55 !important;
            overflow-y: auto !important;
        }
        .acu-edit-overlay${R} .acu-card-edit-field { margin-bottom: 11px; }
        .acu-edit-overlay${R} .acu-card-edit-label {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            color: var(--acu-text-sub);
            font-weight: 600;
            margin-bottom: 4px;
        }
        .acu-edit-overlay${R} textarea.acu-card-edit-input,
        .acu-edit-overlay${R} input.acu-card-edit-input {
            width: 100% !important;
            min-height: 36px;
            padding: 7px 10px !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-input-bg) !important;
            color: var(--acu-text-main) !important;
            border-radius: 6px !important;
            resize: vertical;
            line-height: 1.45 !important;
            font-size: 13px !important;
        }
        .acu-edit-overlay${R} textarea.acu-card-edit-input:focus,
        .acu-edit-overlay${R} textarea.acu-edit-textarea:focus {
            border-color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} textarea.acu-card-edit-input[readonly] {
            opacity: 0.6;
            cursor: not-allowed;
        }
        .acu-edit-overlay${R} .acu-dialog-btns {
            flex: 0 0 auto !important;
            display: flex !important;
            justify-content: flex-end !important;
            gap: 8px !important;
            padding: 11px 16px !important;
            border-top: 1px solid var(--acu-border) !important;
            background: var(--acu-table-head) !important;
        }
        .acu-edit-overlay${R} button.acu-dialog-btn {
            width: auto !important;
            margin: 0 !important;
            padding: 6px 14px !important;
            border-radius: 6px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            cursor: pointer !important;
            font-size: 13px !important;
            font-weight: 500 !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 5px !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-dialog-btn:hover {
            background: var(--acu-btn-hover) !important;
            border-color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} button.acu-dialog-btn.acu-btn-confirm {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: var(--acu-btn-active-bg) !important;
            font-weight: 600 !important;
        }
        .acu-edit-overlay${R} button.acu-dialog-btn.acu-dialog-btn-left {
            margin-right: auto !important;
        }

        /* ========== 卡片书签图标（100% 对齐骰子前端极简无框主题色书签）、收藏夹/标签、审核、变量、Debug控制台与配置备份 ========== */
        ${R} button.acu-bookmark-btn {
            width: 22px !important;
            height: 22px !important;
            min-width: 22px !important;
            min-height: 22px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 4px !important;
            background: transparent !important;
            color: var(--acu-accent) !important;
            opacity: 0.35;
            font-size: 14px !important;
            line-height: 1 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            flex-shrink: 0 !important;
            cursor: pointer !important;
            box-shadow: none !important;
            transition: opacity var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard) !important;
        }
        ${R} button.acu-bookmark-btn:hover {
            opacity: 0.72;
            background: transparent !important;
            color: var(--acu-accent) !important;
        }
        ${R} button.acu-bookmark-btn.bookmarked,
        ${R} button.acu-bookmark-btn.bookmarked:hover {
            opacity: 1;
            background: transparent !important;
            color: var(--acu-accent) !important;
        }

        /* 收藏夹 / 审核 顶栏标签筛选条 */
        ${R} .acu-fav-tag-bar {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            gap: 6px !important;
            padding: 8px 12px !important;
            border-bottom: 1px solid var(--acu-border) !important;
            background: color-mix(in srgb, var(--acu-table-head) 72%, var(--acu-bg-panel)) !important;
            flex-shrink: 0 !important;
        }
        ${R} button.acu-fav-filter-chip {
            width: auto !important;
            height: 26px !important;
            margin: 0 !important;
            padding: 0 10px !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 999px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-sub) !important;
            font-size: 11.5px !important;
            font-weight: 500 !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 5px !important;
            cursor: pointer !important;
            box-shadow: none !important;
            white-space: nowrap !important;
        }
        ${R} button.acu-fav-filter-chip:hover {
            background: var(--acu-btn-hover) !important;
            color: var(--acu-text-main) !important;
            border-color: var(--acu-accent) !important;
        }
        ${R} button.acu-fav-filter-chip.active {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: var(--acu-btn-active-bg) !important;
            font-weight: 600 !important;
        }
        ${R} button.acu-fav-filter-chip.acu-fav-new-tag-btn {
            border-style: dashed !important;
        }
        ${R} button.acu-fav-filter-chip.acu-fav-del-tag-btn {
            color: var(--acu-error-text) !important;
            border-color: color-mix(in srgb, var(--acu-error-text) 48%, var(--acu-border)) !important;
        }

        /* 收藏夹卡片细节 */
        ${R} .acu-fav-card-header,
        ${R} .acu-var-card-header {
            justify-content: flex-start !important;
            gap: 7px !important;
        }
        ${R} .acu-fav-table-icon {
            color: var(--acu-accent);
            font-size: 12px;
            flex-shrink: 0;
        }
        ${R} .acu-fav-source-pill {
            flex-shrink: 0;
            padding: 1px 7px;
            border-radius: 999px;
            background: var(--acu-badge-bg);
            border: 1px solid var(--acu-border);
            color: var(--acu-text-sub);
            font-size: 11px;
            font-weight: 500;
            max-width: 110px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        ${R} button.acu-fav-mini-btn {
            width: 24px !important;
            height: 24px !important;
            min-width: 24px !important;
            min-height: 24px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 1px solid transparent !important;
            border-radius: 5px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 11.5px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            flex-shrink: 0 !important;
            box-shadow: none !important;
        }
        ${R} button.acu-fav-mini-btn:hover {
            background: var(--acu-btn-hover) !important;
            color: var(--acu-accent) !important;
        }
        ${R} button.acu-fav-unstar-btn {
            color: var(--acu-accent) !important;
        }
        ${R} .acu-fav-card-tags {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            gap: 5px !important;
            padding: 7px 10px !important;
            border-top: 1px solid color-mix(in srgb, var(--acu-border) 62%, transparent) !important;
            background: color-mix(in srgb, var(--acu-table-head) 42%, transparent) !important;
        }
        ${R} .acu-fav-item-tag {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 2px 7px;
            border-radius: 999px;
            background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-badge-bg));
            border: 1px solid color-mix(in srgb, var(--acu-accent) 36%, var(--acu-border));
            color: var(--acu-text-main);
            font-size: 11px;
            line-height: 1.3;
        }
        ${R} button.acu-fav-tag-remove {
            width: 14px !important;
            height: 14px !important;
            min-width: 14px !important;
            min-height: 14px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 50% !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 12px !important;
            line-height: 1 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        ${R} button.acu-fav-tag-remove:hover {
            color: var(--acu-error-text) !important;
        }
        ${R} button.acu-fav-add-tag-btn {
            width: auto !important;
            height: 22px !important;
            margin: 0 !important;
            padding: 0 8px !important;
            border: 1px dashed var(--acu-border) !important;
            border-radius: 999px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 11px !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 4px !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        ${R} button.acu-fav-add-tag-btn:hover {
            border-color: var(--acu-accent) !important;
            color: var(--acu-accent) !important;
        }

        /* 变更审核面板（1:1 复刻骰子前端「完整审核」紧凑分组卡片 + 横竖双模式 + 对比编辑弹窗） */
        .acu-wrapper${R} .acu-panel-content.acu-changes-content.acu-changes-horizontal {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: flex-start !important;
            gap: 12px !important;
            overflow-x: auto !important;
            overflow-y: auto !important;
            touch-action: pan-x pan-y !important;
            -webkit-overflow-scrolling: touch;
        }
        .acu-wrapper${R} .acu-changes-content.acu-changes-horizontal .acu-changes-list {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            gap: 12px !important;
            align-items: flex-start !important;
            min-width: max-content;
        }
        .acu-wrapper${R} .acu-changes-content.acu-changes-horizontal .acu-changes-group {
            flex: 0 0 310px;
            min-width: 280px;
            max-width: 320px;
            max-height: min(50vh, 440px);
            display: flex;
            flex-direction: column;
        }
        .acu-wrapper${R} .acu-changes-content.acu-changes-horizontal .acu-changes-group-body {
            overflow-y: auto;
            overscroll-behavior-y: contain;
        }
        ${R} .acu-changes-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        ${R} .acu-changes-group {
            background: var(--acu-card-bg);
            border: 1px solid var(--acu-border);
            border-radius: 8px;
            overflow: hidden;
        }
        ${R} .acu-changes-group-header {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 8px 12px;
            background: var(--acu-table-head);
            font-weight: 700;
            font-size: 13px;
            color: var(--acu-text-main);
            cursor: pointer;
            user-select: none;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        ${R} .acu-changes-group-header:hover {
            background: var(--acu-table-hover);
        }
        ${R} .acu-collapse-icon {
            font-size: 10px;
            width: 12px;
            color: var(--acu-text-sub);
            flex-shrink: 0;
        }
        ${R} .acu-changes-group-icon {
            color: var(--acu-accent);
            font-size: 12px;
            flex-shrink: 0;
        }
        ${R} .acu-changes-group-name {
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            text-align: left;
        }
        ${R} .acu-changes-count {
            margin-left: auto;
            background: var(--acu-btn-active-bg);
            color: var(--acu-btn-active-text);
            font-size: 11px;
            padding: 1px 8px;
            border-radius: 999px;
            font-weight: 600;
            flex-shrink: 0;
        }
        ${R} .acu-changes-group-body {
            padding: 6px;
            display: flex;
            flex-direction: column;
            gap: 4px;
        }
        ${R} .acu-changes-group-body[hidden] {
            display: none !important;
        }
        ${R} .acu-change-item {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 6px 8px;
            border: 1px solid transparent;
            border-radius: 6px;
            font-size: 12px;
            background: color-mix(in srgb, var(--acu-table-head) 35%, transparent);
            flex-wrap: nowrap;
            transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        ${R} .acu-change-item:hover {
            background: var(--acu-table-hover);
            border-color: var(--acu-border);
        }
        ${R} .acu-change-badge {
            font-size: 10px;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: 700;
            flex-shrink: 0;
            line-height: 1.2;
        }
        ${R} .acu-badge-added { background: var(--acu-success-bg); color: var(--acu-success-text); }
        ${R} .acu-badge-deleted { background: var(--acu-error-bg); color: var(--acu-error-text); }
        ${R} .acu-badge-modified { background: var(--acu-hl-diff-bg); color: var(--acu-hl-diff); }
        ${R} .acu-change-title {
            color: var(--acu-text-main);
            font-weight: 500;
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            text-align: left;
        }
        ${R} .acu-change-title-del {
            text-decoration: line-through;
            opacity: 0.65;
        }
        ${R} .acu-change-field,
        ${R} .acu-change-field-count {
            color: var(--acu-text-sub);
            font-size: 11px;
            flex-shrink: 0;
            max-width: 110px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        ${R} .acu-change-diff {
            display: flex;
            align-items: center;
            gap: 4px;
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
        }
        ${R} .acu-diff-old {
            color: var(--acu-error-text);
            text-decoration: line-through;
            opacity: 0.78;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 82px;
        }
        ${R} .acu-diff-arrow {
            color: var(--acu-text-sub);
            flex-shrink: 0;
            opacity: 0.7;
        }
        ${R} .acu-diff-new {
            color: var(--acu-success-text);
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 82px;
        }
        ${R} .acu-change-actions {
            display: inline-flex;
            gap: 4px;
            margin-left: auto;
            flex-shrink: 0;
        }
        ${R} button.acu-change-action-btn {
            width: 24px !important;
            height: 24px !important;
            min-width: 24px !important;
            min-height: 24px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 5px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-sub) !important;
            font-size: 11px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        ${R} button.acu-change-action-btn:hover {
            background: var(--acu-btn-hover) !important;
            color: var(--acu-text-main) !important;
        }
        ${R} button.acu-action-accept:hover {
            background: var(--acu-success-bg) !important;
            color: var(--acu-success-text) !important;
            border-color: var(--acu-success-text) !important;
        }
        ${R} button.acu-action-reject:hover,
        ${R} button.acu-action-restore:hover,
        ${R} button.acu-action-delete-row:hover {
            background: var(--acu-error-bg) !important;
            color: var(--acu-error-text) !important;
            border-color: var(--acu-error-text) !important;
        }
        ${R} button.acu-action-edit:hover,
        ${R} button.acu-action-view-deleted:hover {
            background: var(--acu-hl-diff-bg) !important;
            color: var(--acu-hl-diff) !important;
            border-color: var(--acu-hl-diff) !important;
        }
        ${R} button.acu-changes-batch-btn {
            width: 28px !important;
            height: 28px !important;
            min-width: 28px !important;
            min-height: 28px !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 6px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            font-size: 12px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        ${R} button.acu-batch-accept:hover {
            background: var(--acu-success-bg) !important;
            color: var(--acu-success-text) !important;
            border-color: var(--acu-success-text) !important;
        }
        ${R} button.acu-batch-reject:hover {
            background: var(--acu-error-bg) !important;
            color: var(--acu-error-text) !important;
            border-color: var(--acu-error-text) !important;
        }
        .acu-edit-overlay${R} .acu-diff-field-wrap {
            margin-bottom: 14px;
            padding-bottom: 14px;
            border-bottom: 1px solid var(--acu-border);
        }
        .acu-edit-overlay${R} .acu-diff-field-wrap:last-child {
            margin-bottom: 0;
            padding-bottom: 0;
            border-bottom: none;
        }
        .acu-edit-overlay${R} .acu-diff-field-caption {
            font-size: 12px;
            font-weight: 700;
            color: var(--acu-text-main);
            margin-bottom: 8px;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .acu-edit-overlay${R} .acu-diff-field-caption i {
            color: var(--acu-accent);
        }
        .acu-edit-overlay${R} .acu-diff-section {
            margin-bottom: 6px;
        }
        .acu-edit-overlay${R} .acu-diff-label {
            font-size: 11.5px;
            font-weight: 600;
            color: var(--acu-text-sub);
            margin-bottom: 5px;
            display: flex;
            align-items: center;
            gap: 5px;
        }
        .acu-edit-overlay${R} .acu-diff-readonly {
            padding: 8px 10px;
            background: var(--acu-table-head);
            border: 1px solid var(--acu-border);
            border-radius: 6px;
            color: var(--acu-text-main);
            font-size: 12.5px;
            line-height: 1.5;
            white-space: pre-wrap;
            word-break: break-word;
            max-height: 130px;
            overflow-y: auto;
            opacity: 0.85;
            text-align: left;
        }
        .acu-edit-overlay${R} .acu-diff-arrow-down {
            text-align: center;
            color: var(--acu-text-sub);
            font-size: 12px;
            margin: 4px 0;
            opacity: 0.55;
        }
        .acu-edit-overlay${R} .acu-diff-new-section {
            padding: 10px;
            background: var(--acu-card-bg);
            border: 1px solid var(--acu-accent);
            border-radius: 7px;
        }
        .acu-edit-overlay${R} .acu-diff-new-section .acu-diff-label {
            color: var(--acu-accent);
        }
        .acu-edit-overlay${R} textarea.acu-diff-edit-input {
            min-height: 72px !important;
        }

        /* 表格特化高级自定义样式（高于 .acu-wrapper .acu-card-grid 权重，确保通栏/网格/横滑/紧凑/舒展/胶囊流 100% 生效） */
        .acu-wrapper${R} .acu-card-grid.acu-spec-arrange-scroll,
        .acu-wrapper${R} .acu-layout-vertical .acu-card-grid.acu-spec-arrange-scroll,
        ${R} .acu-spec-arrange-scroll {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            overflow-x: auto !important;
            gap: 12px !important;
            align-items: flex-start !important;
            width: 100% !important;
        }
        .acu-wrapper${R} .acu-card-grid.acu-spec-arrange-full,
        .acu-wrapper${R} .acu-layout-vertical .acu-card-grid.acu-spec-arrange-full,
        ${R} .acu-spec-arrange-full {
            display: flex !important;
            flex-direction: column !important;
            flex-wrap: nowrap !important;
            gap: 10px !important;
            width: 100% !important;
        }
        .acu-wrapper${R} .acu-card-grid.acu-spec-arrange-full > .acu-data-card,
        ${R} .acu-spec-arrange-full > .acu-data-card {
            flex: 0 0 auto !important;
            width: 100% !important;
            max-width: 100% !important;
            max-height: none !important;
        }
        .acu-wrapper${R} .acu-card-grid.acu-spec-arrange-grid,
        .acu-wrapper${R} .acu-layout-vertical .acu-card-grid.acu-spec-arrange-grid,
        ${R} .acu-spec-arrange-grid {
            display: grid !important;
            grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--acu-card-width, 260px)), 1fr)) !important;
            gap: 10px !important;
            width: 100% !important;
            align-items: start !important;
        }
        .acu-wrapper${R} .acu-card-grid.acu-spec-arrange-grid > .acu-data-card,
        ${R} .acu-spec-arrange-grid > .acu-data-card {
            width: 100% !important;
            flex: none !important;
        }
        .acu-wrapper${R} [class*="acu-spec-density-"] .acu-data-card,
        ${R} [class*="acu-spec-density-"] .acu-data-card {
            border-radius: var(--acu-spec-radius, 8px) !important;
        }
        .acu-wrapper${R} .acu-spec-density-compact .acu-card-header,
        ${R} .acu-spec-density-compact .acu-card-header { padding: 6px 9px !important; min-height: 34px !important; }
        .acu-wrapper${R} .acu-spec-density-compact .acu-card-body,
        ${R} .acu-spec-density-compact .acu-card-body { padding: 5px 9px !important; gap: 3px !important; }
        .acu-wrapper${R} .acu-spec-density-compact .acu-card-body.view-list .acu-card-row,
        ${R} .acu-spec-density-compact .acu-card-row { padding: 3px 2px !important; }
        .acu-wrapper${R} .acu-spec-density-spacious .acu-card-header,
        ${R} .acu-spec-density-spacious .acu-card-header { padding: 11px 14px !important; min-height: 44px !important; }
        .acu-wrapper${R} .acu-spec-density-spacious .acu-card-body,
        ${R} .acu-spec-density-spacious .acu-card-body { padding: 12px 14px !important; gap: 8px !important; }
        .acu-wrapper${R} .acu-spec-density-spacious .acu-card-body.view-list .acu-card-row,
        ${R} .acu-spec-density-spacious .acu-card-row { padding: 10px 4px !important; }
        .acu-wrapper${R} .acu-spec-hdr-top-bar .acu-data-card,
        ${R} .acu-spec-hdr-top-bar .acu-data-card {
            border-top: 3px solid var(--acu-spec-accent, var(--acu-accent)) !important;
        }
        .acu-wrapper${R} .acu-spec-hdr-tinted .acu-card-header,
        ${R} .acu-spec-hdr-tinted .acu-card-header {
            background: color-mix(in srgb, var(--acu-spec-accent, var(--acu-accent)) 14%, var(--acu-table-head)) !important;
        }
        ${R} .acu-spec-progress-group {
            padding: 6px 10px;
            display: flex;
            flex-direction: column;
            gap: 6px;
            border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 55%, transparent);
        }
        ${R} .acu-spec-progress-row {
            display: flex;
            flex-direction: column;
            gap: 3px;
            cursor: pointer;
        }
        ${R} .acu-spec-progress-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            font-size: 11.5px;
        }
        ${R} .acu-spec-progress-label {
            color: var(--acu-text-sub);
            font-weight: 500;
        }
        ${R} .acu-spec-progress-val {
            color: var(--acu-spec-accent, var(--acu-accent));
            font-weight: 700;
            font-family: Consolas, Monaco, monospace;
        }
        ${R} .acu-spec-progress-track {
            width: 100%;
            height: 6px;
            border-radius: 999px;
            background: var(--acu-input-bg);
            overflow: hidden;
            border: 1px solid color-mix(in srgb, var(--acu-border) 65%, transparent);
        }
        ${R} .acu-spec-progress-fill {
            height: 100%;
            border-radius: 999px;
            background: var(--acu-spec-accent, var(--acu-accent));
            transition: width 200ms var(--acu-ease-standard);
        }
        .acu-wrapper${R} .acu-card-body.view-chips,
        ${R} .acu-card-body.view-chips {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: wrap !important;
            gap: 6px !important;
            align-items: flex-start !important;
        }
        ${R} .acu-card-body.view-chips .acu-card-row {
            flex: 1 1 100% !important;
            width: 100% !important;
        }
        ${R} .acu-spec-chip-item {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 3px 8px;
            border-radius: 999px;
            background: var(--acu-badge-bg);
            border: 1px solid var(--acu-border);
            font-size: 11.5px;
            cursor: pointer;
            max-width: 100%;
        }
        ${R} .acu-spec-chip-item:hover {
            border-color: var(--acu-spec-accent, var(--acu-accent));
        }
        ${R} .acu-spec-chip-key {
            color: var(--acu-text-sub);
            font-size: 11px;
        }
        ${R} .acu-spec-chip-val {
            color: var(--acu-text-main);
            font-weight: 500;
        }
        ${R} .acu-spec-field-emphasis {
            padding: 5px 8px !important;
            border-radius: 6px !important;
            background: color-mix(in srgb, var(--acu-spec-accent, var(--acu-accent)) 10%, var(--acu-table-head)) !important;
        }
        ${R} .acu-spec-field-emphasis .acu-card-value {
            font-weight: 600 !important;
        }

        /* 导航栏拖拽排序状态 */
        .acu-wrapper${R} .acu-nav-container.editing-order button.acu-nav-btn,
        .acu-wrapper${R} .acu-nav-container.editing-order button.acu-action-btn {
            cursor: grab !important;
            touch-action: none !important;
        }
        .acu-wrapper${R} .acu-nav-container.editing-order .acu-sort-dragging {
            cursor: grabbing !important;
            opacity: 0.92 !important;
            border-style: solid !important;
            border-color: var(--acu-accent) !important;
            background: color-mix(in srgb, var(--acu-accent) 22%, var(--acu-btn-bg)) !important;
            transform: scale(1.04) !important;
            box-shadow: 0 6px 16px var(--acu-shadow) !important;
            z-index: 20 !important;
        }

        /* 可视化特化工作室弹窗 */
        .acu-edit-overlay${R} .acu-edit-dialog.acu-spec-editor-dialog {
            width: min(94vw, 680px) !important;
            max-width: min(94vw, 680px) !important;
            height: min(88dvh, 660px) !important;
            max-height: min(90dvh, 700px) !important;
        }
        .acu-edit-overlay${R} .acu-se-preview-strip {
            flex: 0 0 auto;
            padding: 10px 14px;
            background: color-mix(in srgb, var(--acu-table-head) 78%, var(--acu-bg-panel));
            border-bottom: 1px solid var(--acu-border);
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .acu-edit-overlay${R} .acu-se-preview-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            flex-wrap: wrap;
        }
        .acu-edit-overlay${R} .acu-se-preview-title {
            font-size: 12px;
            font-weight: 700;
            color: var(--acu-text-sub);
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .acu-edit-overlay${R} .acu-se-preview-stage {
            max-height: 170px;
            overflow-y: auto;
            padding: 8px;
            border-radius: 8px;
            border: 1px dashed var(--acu-border);
            background: var(--acu-bg-panel);
        }
        .acu-edit-overlay${R} .acu-se-preview-stage .acu-data-card {
            max-height: none !important;
            margin: 0 auto;
        }
        .acu-edit-overlay${R} .acu-se-tabs {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 6px !important;
            padding: 8px 14px !important;
            border-bottom: 1px solid var(--acu-border) !important;
            background: var(--acu-bg-panel) !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} button.acu-se-tab-btn {
            height: 32px !important;
            margin: 0 !important;
            padding: 0 8px !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 7px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-sub) !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 6px !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-se-tab-btn.active {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: var(--acu-btn-active-bg) !important;
        }
        .acu-edit-overlay${R} .acu-se-tab-pane[hidden] {
            display: none !important;
        }
        .acu-edit-overlay${R} .acu-se-tab-pane {
            display: flex;
            flex-direction: column;
            gap: 11px;
        }
        .acu-edit-overlay${R} .acu-se-presets-row {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
        }
        .acu-edit-overlay${R} button.acu-se-preset-chip {
            height: 28px !important;
            padding: 0 10px !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 999px !important;
            background: var(--acu-card-bg) !important;
            color: var(--acu-text-main) !important;
            font-size: 12px !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 5px !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-se-preset-chip:hover {
            border-color: var(--acu-accent) !important;
            color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} .acu-se-col-chips {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            margin-top: 4px;
        }
        .acu-edit-overlay${R} button.acu-se-col-chip {
            height: 24px !important;
            padding: 0 8px !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 999px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-sub) !important;
            font-size: 11px !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-se-col-chip.active {
            background: color-mix(in srgb, var(--acu-accent) 22%, var(--acu-card-bg)) !important;
            border-color: var(--acu-accent) !important;
            color: var(--acu-text-main) !important;
            font-weight: 600 !important;
        }
        .acu-edit-overlay${R} .acu-se-accent-row {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 6px;
        }
        .acu-edit-overlay${R} .acu-se-recipe-grid {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 6px !important;
        }
        .acu-edit-overlay${R} button.acu-se-recipe-card {
            height: auto !important;
            min-height: 44px !important;
            padding: 7px 9px !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 8px !important;
            background: var(--acu-card-bg) !important;
            color: var(--acu-text-main) !important;
            font-size: 12px !important;
            font-weight: 600 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 7px !important;
            cursor: pointer !important;
            box-shadow: none !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} button.acu-se-recipe-card i {
            color: var(--acu-accent) !important;
            font-size: 13px !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} button.acu-se-recipe-card.active,
        .acu-edit-overlay${R} button.acu-se-recipe-card:hover {
            border-color: var(--acu-accent) !important;
            background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-card-bg)) !important;
        }
        .acu-edit-overlay${R} .acu-se-quick-row {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 10px !important;
            flex-wrap: wrap !important;
            padding: 6px 0 !important;
            border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 55%, transparent) !important;
        }
        .acu-edit-overlay${R} .acu-se-quick-row:last-child {
            border-bottom: none !important;
        }
        .acu-edit-overlay${R} .acu-se-quick-label {
            font-size: 12.5px !important;
            font-weight: 600 !important;
            color: var(--acu-text-main) !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} .acu-se-seg {
            display: inline-flex !important;
            padding: 2px !important;
            border-radius: 7px !important;
            background: var(--acu-input-bg) !important;
            border: 1px solid var(--acu-border) !important;
            gap: 2px !important;
            flex-wrap: wrap !important;
        }
        .acu-edit-overlay${R} button.acu-se-seg-btn {
            height: 26px !important;
            padding: 0 9px !important;
            margin: 0 !important;
            border: none !important;
            border-radius: 5px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            font-size: 11.5px !important;
            font-weight: 500 !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-se-seg-btn.active {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            font-weight: 600 !important;
        }
        .acu-edit-overlay${R} details.acu-se-advanced {
            border: 1px solid var(--acu-border) !important;
            border-radius: 9px !important;
            background: color-mix(in srgb, var(--acu-table-head) 45%, var(--acu-bg-panel)) !important;
            padding: 8px 11px !important;
        }
        .acu-edit-overlay${R} details.acu-se-advanced > summary {
            cursor: pointer !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            color: var(--acu-text-main) !important;
            list-style: none !important;
            display: flex !important;
            align-items: center !important;
            gap: 6px !important;
            user-select: none;
        }
        .acu-edit-overlay${R} details.acu-se-advanced > summary::-webkit-details-marker {
            display: none;
        }
        .acu-edit-overlay${R} .acu-se-advanced-body {
            margin-top: 10px !important;
            padding-top: 10px !important;
            border-top: 1px solid var(--acu-border) !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 10px !important;
        }
        .acu-edit-overlay${R} .acu-se-role-box {
            padding: 8px 10px !important;
            border-radius: 8px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-card-bg) !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 6px !important;
        }
        .acu-edit-overlay${R} .acu-se-role-head {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
        }
        .acu-edit-overlay${R} .acu-se-role-title {
            font-size: 12px !important;
            font-weight: 600 !important;
            color: var(--acu-text-main) !important;
        }
        .acu-edit-overlay${R} .acu-spec-override-actions {
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} button.acu-se-swatch {
            width: 22px !important;
            height: 22px !important;
            min-width: 22px !important;
            min-height: 22px !important;
            padding: 0 !important;
            margin: 0 !important;
            border-radius: 50% !important;
            border: 2px solid transparent !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-se-swatch.active {
            border-color: var(--acu-text-main) !important;
            transform: scale(1.1);
        }

        /* 自定义背景主题编辑器 + 自定义表格特化编辑器 */
        .acu-edit-overlay${R} .acu-theme-row-actions {
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} button.acu-setting-action-btn.acu-spec-toolbar-btn {
            min-width: 0 !important;
            height: 28px !important;
            padding: 0 10px !important;
            font-size: 12px !important;
            gap: 5px !important;
            white-space: nowrap !important;
        }
        .acu-edit-overlay${R} button.acu-setting-action-btn.acu-spec-toolbar-btn.is-primary {
            background: color-mix(in srgb, var(--acu-accent) 18%, var(--acu-btn-bg)) !important;
            border-color: color-mix(in srgb, var(--acu-accent) 55%, var(--acu-border)) !important;
            color: var(--acu-text-main) !important;
            font-weight: 600 !important;
        }
        .acu-edit-overlay${R} button.acu-setting-action-btn.acu-spec-quick-customize-btn {
            min-width: 0 !important;
            height: 28px !important;
            padding: 0 10px !important;
            font-size: 12px !important;
            gap: 5px !important;
            white-space: nowrap !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} .acu-spec-rule-actions {
            display: inline-flex !important;
            align-items: center !important;
            gap: 5px !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} .acu-spec-custom-tag {
            display: inline-flex;
            align-items: center;
            padding: 1px 6px;
            border-radius: 999px;
            background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-badge-bg));
            color: var(--acu-accent);
            font-size: 10.5px;
            font-weight: 600;
            flex-shrink: 0;
        }
        /* ========== 前端设置页：单顶栏（标题 / 搜索 / 关闭）+ 横向分类 + 平铺表单，桌面与手机同一套结构 ========== */
        .acu-edit-overlay${R} .acu-edit-dialog.acu-prefs-dialog {
            width: min(94vw, 680px) !important;
            max-width: min(94vw, 680px) !important;
            height: min(88dvh, 760px) !important;
            max-height: min(88dvh, 760px) !important;
            border-radius: 12px !important;
            border-color: color-mix(in srgb, var(--acu-border) 72%, transparent) !important;
            text-align: left !important;
            animation: acuDialogPop 160ms var(--acu-ease-standard);
        }
        .acu-edit-overlay${R} .acu-prefs-header {
            flex: 0 0 auto !important;
            display: flex !important;
            align-items: center !important;
            gap: 12px !important;
            padding: 16px 18px 10px 24px !important;
        }
        .acu-edit-overlay${R} .acu-prefs-title {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            display: flex !important;
            align-items: baseline !important;
            gap: 8px !important;
            font-size: 17px !important;
            font-weight: 700 !important;
            color: var(--acu-text-main) !important;
            white-space: nowrap !important;
        }
        .acu-edit-overlay${R} .acu-prefs-search {
            position: relative !important;
            flex: 0 1 220px !important;
            min-width: 0 !important;
        }
        .acu-edit-overlay${R} .acu-prefs-search i {
            position: absolute !important;
            left: 11px !important;
            top: 50% !important;
            transform: translateY(-50%) !important;
            font-size: 11.5px !important;
            color: var(--acu-text-sub) !important;
            pointer-events: none !important;
        }
        .acu-edit-overlay${R} .acu-prefs-search input {
            width: 100% !important;
            height: 32px !important;
            margin: 0 !important;
            padding: 0 10px 0 30px !important;
            box-sizing: border-box !important;
            border: 1px solid transparent !important;
            border-radius: 8px !important;
            background: color-mix(in srgb, var(--acu-text-main) 7%, transparent) !important;
            color: var(--acu-text-main) !important;
            font-size: 13px !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} .acu-prefs-search input::placeholder {
            color: var(--acu-text-sub) !important;
            opacity: 0.8;
        }
        .acu-edit-overlay${R} .acu-prefs-search input:focus {
            outline: none !important;
            border-color: var(--acu-accent) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-header button.acu-close-btn {
            width: 32px !important;
            height: 32px !important;
            min-width: 32px !important;
            border: none !important;
            border-radius: 8px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-header button.acu-close-btn:hover {
            background: color-mix(in srgb, var(--acu-text-main) 8%, transparent) !important;
            color: var(--acu-text-main) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-tabs {
            flex: 0 0 auto !important;
            display: flex !important;
            gap: 22px !important;
            padding: 0 24px !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            scrollbar-width: none !important;
            border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 60%, transparent) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-tabs::-webkit-scrollbar { display: none !important; }
        .acu-edit-overlay${R} button.acu-prefs-tab {
            position: relative !important;
            flex: 0 0 auto !important;
            width: auto !important;
            min-height: 40px !important;
            margin: 0 !important;
            padding: 0 1px !important;
            border: none !important;
            border-radius: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
            color: var(--acu-text-sub) !important;
            font-size: 13.5px !important;
            font-weight: 500 !important;
            white-space: nowrap !important;
            cursor: pointer !important;
            transition: color 120ms ease !important;
        }
        .acu-edit-overlay${R} button.acu-prefs-tab:hover { color: var(--acu-text-main) !important; }
        .acu-edit-overlay${R} button.acu-prefs-tab.active {
            color: var(--acu-text-main) !important;
            font-weight: 700 !important;
        }
        .acu-edit-overlay${R} button.acu-prefs-tab.active::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            height: 2px;
            border-radius: 2px 2px 0 0;
            background: var(--acu-accent);
        }
        .acu-edit-overlay${R} button.acu-prefs-tab:focus-visible {
            outline: 2px solid color-mix(in srgb, var(--acu-accent) 60%, transparent) !important;
            outline-offset: -4px !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog.is-searching button.acu-prefs-tab.active { color: var(--acu-text-sub) !important; font-weight: 500 !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog.is-searching button.acu-prefs-tab.active::after { display: none; }
        .acu-edit-overlay${R} .acu-settings-pane {
            flex: 1 1 0% !important;
            min-height: 0 !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            padding: 0 24px 28px !important;
            overscroll-behavior: contain;
            -webkit-overflow-scrolling: touch;
            touch-action: pan-y;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog [hidden],
        .acu-edit-overlay${R} .acu-prefs-dialog .is-filtered-out {
            display: none !important;
        }

        /* 分组：组名在上并带一条细线，设置行在下；组名加粗、设置名常规字重，层级一眼可分 */
        .acu-edit-overlay${R} .acu-set-section {
            padding-top: 22px !important;
        }
        .acu-edit-overlay${R} .acu-set-section-title {
            margin-bottom: 4px !important;
            padding-bottom: 8px !important;
            border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 60%, transparent) !important;
            font-size: 14px !important;
            font-weight: 700 !important;
            line-height: 1.4 !important;
            color: var(--acu-text-main) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-set-rows { min-width: 0 !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row {
            flex-wrap: nowrap !important;
            min-height: 44px !important;
            padding: 6px 0 !important;
            gap: 16px !important;
            border-bottom: none !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-info {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 1px !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-label { font-size: 13.5px !important; font-weight: 400 !important; line-height: 1.45 !important; }
        /* 从属设置：缩进并降低一级，紧跟在上级开关后面 */
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row.is-sub { padding-left: 18px !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row.is-sub .acu-setting-label { color: var(--acu-text-sub) !important; }

        /* 控件：平时用中性色，高亮色只留给「已开启」的开关 */
        .acu-edit-overlay${R} .acu-prefs-dialog select.acu-setting-select,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-segmented,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-stepper {
            border-color: transparent !important;
            background-color: color-mix(in srgb, var(--acu-text-main) 7%, transparent) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog select.acu-setting-select:hover { background-color: color-mix(in srgb, var(--acu-text-main) 11%, transparent) !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog select.acu-setting-select:focus-visible { border-color: var(--acu-accent) !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-setting-segmented-option { font-size: 12.5px !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-setting-segmented-option.active,
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-setting-segmented-option.active:hover {
            background: color-mix(in srgb, var(--acu-text-main) 16%, transparent) !important;
            color: var(--acu-text-main) !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-setting-action-btn {
            min-width: 0 !important;
            height: 32px !important;
            border-color: transparent !important;
            background: color-mix(in srgb, var(--acu-text-main) 7%, transparent) !important;
            font-weight: 500 !important;
            font-size: 12.5px !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-setting-action-btn:hover {
            background: color-mix(in srgb, var(--acu-text-main) 13%, transparent) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-setting-action-btn.is-primary {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-setting-action-btn.acu-btn-danger-ghost {
            background: color-mix(in srgb, var(--acu-error-text) 12%, transparent) !important;
            color: var(--acu-error-text) !important;
        }
        .acu-edit-overlay${R} .acu-set-actions {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 8px !important;
            padding: 8px 0 !important;
        }

        /* 列表：一行一项，只靠悬停底色区分 */
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-table-manager-list,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-list,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-rule-list {
            display: flex !important;
            flex-direction: column !important;
            gap: 0 !important;
            padding: 4px 0 !important;
        }
        .acu-edit-overlay${R} .acu-settings-pane .acu-table-manager-list,
        .acu-edit-overlay${R} .acu-settings-pane .acu-spec-override-list {
            max-height: none !important;
            overflow-x: visible !important;
            overflow-y: visible !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-table-manager-item,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-row,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-rule-card {
            min-height: 38px !important;
            margin: 0 -8px !important;
            padding: 3px 8px !important;
            border: none !important;
            border-radius: 7px !important;
            background: transparent !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-table-manager-item:hover,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-row:hover {
            background: color-mix(in srgb, var(--acu-text-main) 5%, transparent) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-table-manager-item.is-dragging {
            background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-bg-panel)) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-table-item-name,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-name,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-rule-title { font-size: 13.5px !important; font-weight: 400 !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-table-item-icon,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-name i,
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-rule-title i { width: 18px !important; text-align: center !important; color: var(--acu-text-sub) !important; background: transparent !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-table-mini-btn {
            width: 28px !important;
            height: 28px !important;
            font-size: 12px !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog button.acu-table-mini-btn.active {
            border-color: transparent !important;
            background: transparent !important;
            color: var(--acu-text-main) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-rule-card { padding: 7px 8px !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog input.acu-spec-kw-input {
            border-color: transparent !important;
            background: color-mix(in srgb, var(--acu-text-main) 5%, transparent) !important;
        }
        .acu-edit-overlay${R} .acu-prefs-dialog input.acu-spec-kw-input:focus { border-color: var(--acu-accent) !important; }
        /* 上下箭头排在正倒序、视图按钮之前，隐藏时右侧不留空档 */
        .acu-edit-overlay${R} .acu-prefs-dialog .acu-table-manager-item :is(.acu-table-toggle-rev, .acu-table-toggle-style) { order: 1 !important; }
        @media (hover: hover) {
            /* 有鼠标时上下箭头只在悬停或键盘聚焦该行时出现，平时用拖动即可 */
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-table-manager-item:not(:hover):not(:focus-within) :is(.acu-table-move-up, .acu-table-move-down, .acu-action-move-up, .acu-action-move-down) {
                visibility: hidden !important;
            }
        }
        .acu-edit-overlay${R} button.acu-set-link {
            width: calc(100% + 16px) !important;
            min-height: 44px !important;
            margin: 0 -8px !important;
            padding: 6px 8px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 10px !important;
            border: none !important;
            border-radius: 7px !important;
            background: transparent !important;
            box-shadow: none !important;
            color: var(--acu-text-main) !important;
            font-size: 13.5px !important;
            font-weight: 400 !important;
            text-align: left !important;
            cursor: pointer !important;
        }
        .acu-edit-overlay${R} button.acu-set-link:hover { background: color-mix(in srgb, var(--acu-text-main) 5%, transparent) !important; }
        .acu-edit-overlay${R} button.acu-set-link i {
            width: 18px !important;
            flex-shrink: 0 !important;
            text-align: center !important;
            font-size: 12.5px !important;
            color: var(--acu-text-sub) !important;
        }
        .acu-edit-overlay${R} button.acu-set-link .acu-set-link-name { flex: 1 1 auto !important; }
        .acu-edit-overlay${R} .acu-prefs-empty {
            padding: 56px 0 !important;
            text-align: center !important;
            font-size: 13px !important;
            color: var(--acu-text-sub) !important;
        }
        /* 搜索时跨分类显示结果，每个分类前标出所属分类名 */
        .acu-edit-overlay${R} .acu-prefs-dialog.is-searching .acu-set-section { padding-top: 10px !important; }
        .acu-edit-overlay${R} .acu-prefs-dialog.is-searching .acu-prefs-panel::before {
            content: attr(data-label);
            display: block;
            padding: 18px 0 2px;
            font-size: 12px;
            color: var(--acu-text-sub);
        }
        @media (max-width: 640px) {
            .acu-edit-overlay${R}:has(.acu-prefs-dialog) { padding: 0 !important; }
            .acu-edit-overlay${R} .acu-edit-dialog.acu-prefs-dialog {
                width: 100vw !important;
                max-width: 100vw !important;
                height: 100dvh !important;
                max-height: 100dvh !important;
                border-radius: 0 !important;
                border: none !important;
            }
            .acu-edit-overlay${R} .acu-prefs-header {
                gap: 8px !important;
                padding: max(12px, env(safe-area-inset-top)) 10px 6px 16px !important;
            }
            .acu-edit-overlay${R} .acu-prefs-title .acu-version-badge { display: none !important; }
            .acu-edit-overlay${R} .acu-prefs-search { flex: 0 1 170px !important; }
            .acu-edit-overlay${R} .acu-prefs-search input { height: 36px !important; font-size: 16px !important; }
            .acu-edit-overlay${R} .acu-prefs-header button.acu-close-btn {
                width: 40px !important;
                height: 40px !important;
            }
            .acu-edit-overlay${R} .acu-prefs-tabs { gap: 20px !important; padding: 0 16px !important; }
            .acu-edit-overlay${R} button.acu-prefs-tab { min-height: 44px !important; font-size: 14px !important; }
            .acu-edit-overlay${R} .acu-settings-pane { padding: 0 16px max(24px, env(safe-area-inset-bottom)) !important; }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row { min-height: 48px !important; }
            /* 三项以上的分段选择与主题行在窄屏放到标题下一行，铺满宽度 */
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row:has(.acu-setting-segmented-option:nth-child(3)),
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row:has(.acu-theme-row-actions) {
                flex-wrap: wrap !important;
                row-gap: 6px !important;
            }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row:has(.acu-setting-segmented-option:nth-child(3)) > .acu-setting-info,
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row:has(.acu-theme-row-actions) > .acu-setting-info { flex: 1 0 100% !important; }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row select.acu-setting-select { width: auto !important; max-width: 56vw !important; }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-theme-row-actions select.acu-setting-select { max-width: none !important; }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row .acu-color-row { width: auto !important; flex-wrap: nowrap !important; gap: 7px !important; }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-setting-row:has(.acu-color-row) > .acu-setting-info { min-width: 0 !important; white-space: nowrap !important; }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-row {
                flex-direction: row !important;
                flex-wrap: nowrap !important;
                align-items: center !important;
                min-height: 46px !important;
                gap: 8px !important;
            }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-name { flex: 1 1 0% !important; min-width: 0 !important; }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-actions { flex: 0 0 auto !important; width: auto !important; gap: 6px !important; }
            .acu-edit-overlay${R} .acu-prefs-dialog .acu-spec-override-row select.acu-setting-select { flex: 0 0 auto !important; width: 136px !important; min-width: 0 !important; max-width: 136px !important; }
        }

        .acu-edit-overlay${R} .acu-edit-dialog.acu-theme-studio-dialog {
            width: min(94vw, 760px) !important;
            max-width: min(94vw, 760px) !important;
            height: min(86dvh, 640px) !important;
            max-height: min(90dvh, 700px) !important;
        }
        .acu-edit-overlay${R} .acu-theme-studio-body {
            flex: 1 1 0% !important;
            min-height: 0 !important;
            display: flex !important;
            flex-direction: row !important;
            overflow: hidden !important;
        }
        .acu-edit-overlay${R} .acu-theme-studio-sidebar {
            flex: 0 0 205px !important;
            width: 205px !important;
            border-right: 1px solid var(--acu-border) !important;
            background: color-mix(in srgb, var(--acu-table-head) 75%, var(--acu-bg-panel)) !important;
            padding: 10px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            min-height: 0 !important;
        }
        .acu-edit-overlay${R} .acu-theme-studio-list {
            flex: 1 1 0% !important;
            min-height: 0 !important;
            overflow-y: auto !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 5px !important;
        }
        .acu-edit-overlay${R} .acu-theme-studio-item {
            display: flex !important;
            align-items: center !important;
            gap: 7px !important;
            padding: 7px 8px !important;
            border-radius: 7px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-card-bg) !important;
            cursor: pointer !important;
            transition: border-color var(--acu-motion-fast) var(--acu-ease-standard), background-color var(--acu-motion-fast) var(--acu-ease-standard);
        }
        .acu-edit-overlay${R} .acu-theme-studio-item.active {
            border-color: var(--acu-accent) !important;
            background: color-mix(in srgb, var(--acu-accent) 14%, var(--acu-card-bg)) !important;
        }
        .acu-edit-overlay${R} .acu-theme-swatches {
            display: inline-flex;
            gap: 2px;
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} .acu-theme-swatches i {
            display: inline-block;
            width: 10px;
            height: 10px;
            border-radius: 3px;
            border: 1px solid rgba(128, 128, 128, 0.35);
        }
        .acu-edit-overlay${R} .acu-theme-studio-item-name {
            flex: 1 1 auto;
            min-width: 0;
            font-size: 12px;
            font-weight: 500;
            color: var(--acu-text-main);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            text-align: left;
        }
        .acu-edit-overlay${R} .acu-theme-current-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: var(--acu-accent);
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} .acu-theme-studio-io {
            display: flex !important;
            gap: 6px !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} .acu-theme-studio-editor {
            flex: 1 1 0% !important;
            min-width: 0 !important;
            min-height: 0 !important;
            overflow-y: auto !important;
            padding: 14px 16px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 12px !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-theme-preview-box {
            border-radius: 10px;
            border: 1px solid var(--acu-border);
            padding: 10px;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .acu-edit-overlay${R} .acu-ts-prev-nav {
            display: flex;
            gap: 6px;
            padding: 6px;
            border-radius: 7px;
            border: 1px solid transparent;
        }
        .acu-edit-overlay${R} .acu-ts-prev-tab {
            padding: 3px 10px;
            border-radius: 5px;
            border: 1px solid transparent;
            font-size: 11.5px;
            font-weight: 600;
        }
        .acu-edit-overlay${R} .acu-ts-prev-card {
            border-radius: 7px;
            border: 1px solid transparent;
            padding: 8px 10px;
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .acu-edit-overlay${R} .acu-ts-prev-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }
        .acu-edit-overlay${R} .acu-ts-prev-title {
            font-size: 12.5px;
            font-weight: 700;
        }
        .acu-edit-overlay${R} .acu-ts-prev-badge {
            padding: 1px 7px;
            border-radius: 999px;
            border: 1px solid transparent;
            font-size: 11px;
            font-weight: 600;
        }
        .acu-edit-overlay${R} .acu-ts-prev-row {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 12px;
        }
        .acu-edit-overlay${R} .acu-theme-form-top {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 8px !important;
        }
        .acu-edit-overlay${R} .acu-theme-form-field {
            display: flex !important;
            flex-direction: column !important;
            gap: 4px !important;
            min-width: 0 !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-theme-form-field label {
            font-size: 11.5px !important;
            color: var(--acu-text-sub) !important;
            font-weight: 600 !important;
        }
        .acu-edit-overlay${R} .acu-theme-colors-grid {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 7px 10px !important;
        }
        .acu-edit-overlay${R} .acu-theme-color-field {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
            padding: 5px 8px !important;
            border-radius: 7px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-card-bg) !important;
        }
        .acu-edit-overlay${R} .acu-theme-color-label {
            font-size: 12px !important;
            color: var(--acu-text-main) !important;
            white-space: nowrap !important;
        }
        .acu-edit-overlay${R} .acu-theme-color-inputs {
            display: inline-flex !important;
            align-items: center !important;
            gap: 5px !important;
        }
        .acu-edit-overlay${R} input.acu-theme-color-picker {
            width: 24px !important;
            height: 24px !important;
            padding: 0 !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 5px !important;
            background: transparent !important;
            cursor: pointer !important;
            flex-shrink: 0 !important;
        }
        .acu-edit-overlay${R} input.acu-theme-color-hex {
            width: 72px !important;
            height: 24px !important;
            padding: 0 6px !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 5px !important;
            background: var(--acu-input-bg) !important;
            color: var(--acu-text-main) !important;
            font-family: Consolas, Monaco, monospace !important;
            font-size: 11.5px !important;
            text-align: center !important;
        }
        .acu-edit-overlay${R} .acu-theme-bgimg-box {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            padding: 10px 12px !important;
            border-radius: 8px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-card-bg) !important;
        }
        .acu-edit-overlay${R} .acu-theme-sliders-row {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 10px !important;
        }
        .acu-edit-overlay${R} .acu-theme-slider-field {
            display: flex !important;
            flex-direction: column !important;
            gap: 4px !important;
            font-size: 11.5px !important;
            color: var(--acu-text-sub) !important;
        }
        .acu-edit-overlay${R} .acu-theme-slider-field strong {
            color: var(--acu-text-main) !important;
        }
        .acu-edit-overlay${R} .acu-spec-editor-body {
            flex: 1 1 0% !important;
            min-height: 0 !important;
            overflow-y: auto !important;
            padding: 14px 16px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 10px !important;
            text-align: left !important;
        }
        .acu-edit-overlay${R} .acu-spec-form-grid {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 9px !important;
        }
        .acu-edit-overlay${R} .acu-spec-icon-grid {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 5px !important;
        }
        .acu-edit-overlay${R} button.acu-spec-icon-pick {
            width: 30px !important;
            height: 30px !important;
            min-width: 30px !important;
            min-height: 30px !important;
            padding: 0 !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 6px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-sub) !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            box-shadow: none !important;
        }
        .acu-edit-overlay${R} button.acu-spec-icon-pick.active,
        .acu-edit-overlay${R} button.acu-spec-icon-pick:hover {
            border-color: var(--acu-accent) !important;
            background: color-mix(in srgb, var(--acu-accent) 18%, var(--acu-card-bg)) !important;
            color: var(--acu-accent) !important;
        }

        /* Debug控制台与配置方案弹窗 */
        .acu-edit-overlay${R} .acu-edit-dialog.acu-debug-console-dialog {
            width: min(94vw, 660px) !important;
            max-height: min(86dvh, 640px) !important;
        }
        .acu-edit-overlay${R} .acu-debug-body {
            flex: 1 1 auto;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 12px 14px;
            overflow: hidden;
        }
        .acu-edit-overlay${R} .acu-debug-diag-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
            gap: 6px;
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} .acu-debug-diag-chip {
            padding: 6px 9px;
            border-radius: 7px;
            border: 1px solid var(--acu-border);
            background: var(--acu-card-bg);
            display: flex;
            flex-direction: column;
            gap: 2px;
            text-align: left;
            min-width: 0;
        }
        .acu-edit-overlay${R} .acu-debug-diag-chip span {
            font-size: 10.5px;
            color: var(--acu-text-sub);
        }
        .acu-edit-overlay${R} .acu-debug-diag-chip strong {
            font-size: 12px;
            color: var(--acu-text-main);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .acu-edit-overlay${R} .acu-debug-toolbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 8px;
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} .acu-debug-filters {
            display: flex;
            gap: 5px;
            flex-wrap: wrap;
        }
        .acu-edit-overlay${R} .acu-debug-search {
            flex: 1 1 160px;
            max-width: 240px;
        }
        .acu-edit-overlay${R} .acu-debug-log-list {
            flex: 1 1 auto;
            min-height: 160px;
            overflow-y: auto;
            border: 1px solid var(--acu-border);
            border-radius: 8px;
            background: var(--acu-input-bg);
            padding: 6px;
            display: flex;
            flex-direction: column;
            gap: 4px;
            font-family: Consolas, Monaco, monospace;
            font-size: 11.5px;
            text-align: left;
        }
        .acu-edit-overlay${R} .acu-debug-log-row {
            display: flex;
            align-items: flex-start;
            gap: 6px;
            padding: 4px 6px;
            border-radius: 5px;
            line-height: 1.4;
        }
        .acu-edit-overlay${R} .acu-debug-log-row:hover {
            background: var(--acu-table-hover);
        }
        .acu-edit-overlay${R} .acu-debug-log-time {
            color: var(--acu-text-sub);
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} .acu-debug-log-type {
            padding: 0 5px;
            border-radius: 3px;
            font-size: 10px;
            font-weight: 700;
            flex-shrink: 0;
        }
        .acu-edit-overlay${R} .acu-debug-log-type.info { background: var(--acu-badge-bg); color: var(--acu-accent); }
        .acu-edit-overlay${R} .acu-debug-log-type.warn { background: var(--acu-warning-bg); color: var(--acu-warning-text); }
        .acu-edit-overlay${R} .acu-debug-log-type.error { background: var(--acu-error-bg); color: var(--acu-error-text); }
        .acu-edit-overlay${R} .acu-debug-log-msg {
            color: var(--acu-text-main);
            word-break: break-word;
            flex: 1 1 auto;
        }
        .acu-edit-overlay${R} .acu-backup-save-row {
            display: flex;
            gap: 8px;
            align-items: center;
        }
        .acu-edit-overlay${R} .acu-backup-save-row input {
            flex: 1 1 auto;
            min-width: 0;
        }
        .acu-edit-overlay${R} .acu-tag-quick-chips {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 8px;
        }

        /* ========== 平板与手机端响应式适配（1:1 对齐骰子前端页面逻辑与参数表现） ========== */
        @media (max-width: 768px) {
            .acu-wrapper${R} .acu-nav-tabs-area {
                grid-template-columns: var(--acu-mobile-nav-cols, repeat(var(--acu-grid-cols, 3), minmax(0, 1fr))) !important;
            }
            .acu-wrapper${R} button.acu-nav-btn {
                padding: 4px 6px !important;
                font-size: var(--acu-nav-font-size, 13px) !important;
                touch-action: manipulation;
            }
            .acu-wrapper${R} button.acu-nav-btn:hover,
            .acu-wrapper${R} button.acu-action-btn:hover {
                transform: none !important;
            }
            /* 移动端导航栏完整平铺展示（不限高折叠裁切，与骰子前端一致，开合表格 0px 跳动） */
            .acu-wrapper${R} .acu-nav-container:not(.collapsed) {
                max-height: none !important;
                overflow: visible !important;
            }
            .acu-wrapper${R} .acu-data-card,
            .acu-preview-overlay${R} .acu-data-card {
                box-shadow: none !important;
            }
            .acu-wrapper${R} .acu-data-card:hover,
            .acu-preview-overlay${R} .acu-data-card:hover {
                transform: none !important;
                box-shadow: none !important;
            }
            .acu-wrapper${R} .acu-panel-header button.acu-view-btn,
            .acu-wrapper${R} .acu-panel-header button.acu-close-btn,
            .acu-wrapper${R} .acu-panel-header .acu-height-control {
                width: 34px !important;
                height: 34px !important;
                min-width: 34px !important;
                min-height: 34px !important;
                flex: 0 0 34px !important;
            }
            .acu-wrapper${R} .acu-panel-header .acu-height-control::before {
                content: '';
                position: absolute;
                inset: -5px;
                touch-action: none;
            }
            ${R} .acu-dash-bento-grid.acu-dash-cols-auto {
                column-count: 1 !important;
                column-width: auto !important;
            }
            .acu-wrapper${R} input.acu-search-input {
                width: 108px !important;
            }
            .acu-wrapper${R} input.acu-search-input:focus {
                width: 136px !important;
            }
            .acu-edit-overlay${R} .acu-edit-dialog.acu-settings-dialog {
                width: 96vw !important;
                max-width: 96vw !important;
                height: 88dvh !important;
                max-height: 88dvh !important;
            }
            .acu-edit-overlay${R} .acu-desktop-only-section {
                display: none !important;
            }
            .acu-edit-overlay${R} .acu-theme-studio-body {
                flex-direction: column !important;
            }
            .acu-edit-overlay${R} .acu-theme-studio-sidebar {
                flex: 0 0 auto !important;
                width: 100% !important;
                max-height: 155px !important;
                border-right: none !important;
                border-bottom: 1px solid var(--acu-border) !important;
            }
            .acu-edit-overlay${R} .acu-theme-form-top {
                grid-template-columns: 1fr !important;
            }
        }

        /* 手机端全屏设置工作区、紧凑顶栏与触控适配（≤640px） */
        @media (max-width: 640px) {
            .acu-wrapper${R} .acu-panel-header {
                flex-wrap: wrap !important;
                align-items: center !important;
                row-gap: 5px !important;
                column-gap: 6px !important;
                padding: 7px 10px !important;
            }
            .acu-wrapper${R} .acu-panel-title {
                order: 1 !important;
                flex: 1 1 0% !important;
                min-width: 0 !important;
                margin-right: 0 !important;
            }
            .acu-wrapper${R} .acu-header-actions.acu-table-header-actions {
                display: contents !important;
            }
            .acu-wrapper${R} .acu-panel-control-set {
                order: 2 !important;
                flex: 0 0 auto !important;
                margin-left: auto !important;
                padding-left: 0 !important;
                border-left: none !important;
                gap: 4px !important;
            }
            .acu-wrapper${R} .acu-table-action-set {
                order: 3 !important;
                flex: 1 0 100% !important;
                width: 100% !important;
                justify-content: flex-start !important;
                gap: 4px !important;
                padding-top: 4px !important;
                border-top: 1px solid color-mix(in srgb, var(--acu-border) 48%, transparent) !important;
            }
            .acu-wrapper${R} .acu-table-action-set button.acu-view-btn {
                width: 32px !important;
                height: 32px !important;
                min-width: 32px !important;
                min-height: 32px !important;
                flex: 0 0 32px !important;
            }
            .acu-wrapper${R} .acu-table-action-set .acu-search-wrapper {
                flex: 1 1 auto !important;
                min-width: 0 !important;
            }
            .acu-wrapper${R} .acu-table-action-set input.acu-search-input,
            .acu-wrapper${R} .acu-table-action-set input.acu-search-input:focus {
                width: 100% !important;
                max-width: none !important;
                height: 30px !important;
            }
            .acu-wrapper${R} .acu-panel-content {
                padding: 10px 12px !important;
            }
            .acu-wrapper${R} .acu-dash-kv-grid {
                grid-template-columns: 1fr !important;
            }
            .acu-edit-overlay${R} .acu-se-recipe-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
            .acu-edit-overlay${R} {
                padding: 12px !important;
            }
            .acu-edit-overlay${R}:has(.acu-settings-dialog, .acu-theme-studio-dialog, .acu-spec-editor-dialog, .acu-icon-manager-dialog, .acu-regex-manager-dialog, .acu-debug-console-dialog) {
                padding: 0 !important;
            }
            .acu-edit-overlay${R} .acu-edit-dialog {
                width: min(94vw, 500px);
                max-height: min(82dvh, calc(100dvh - 24px));
            }
            .acu-edit-overlay${R} textarea.acu-edit-textarea {
                min-height: 42px;
                max-height: min(36dvh, 220px);
                font-size: 14px !important;
            }
            .acu-edit-overlay${R} .acu-edit-dialog.acu-settings-dialog,
            .acu-edit-overlay${R} .acu-edit-dialog.acu-theme-studio-dialog,
            .acu-edit-overlay${R} .acu-edit-dialog.acu-spec-editor-dialog,
            .acu-edit-overlay${R} .acu-edit-dialog.acu-icon-manager-dialog,
            .acu-edit-overlay${R} .acu-edit-dialog.acu-regex-manager-dialog,
            .acu-edit-overlay${R} .acu-edit-dialog.acu-debug-console-dialog {
                width: 100vw !important;
                max-width: 100vw !important;
                height: 100dvh !important;
                max-height: 100dvh !important;
                border-radius: 0 !important;
                border: none !important;
            }
            .acu-edit-overlay${R} .acu-settings-header {
                padding: max(12px, env(safe-area-inset-top)) 14px 12px !important;
            }
            .acu-edit-overlay${R} .acu-desktop-only-section {
                display: none !important;
            }
            .acu-edit-overlay${R} .acu-dialog-btns {
                padding-bottom: max(12px, env(safe-area-inset-bottom)) !important;
            }
            .acu-edit-overlay${R} .acu-set-card {
                padding: 0 !important;
            }
            .acu-edit-overlay${R} .acu-set-card-padded {
                padding: 12px !important;
            }
            .acu-edit-overlay${R} .acu-setting-row {
                flex-wrap: wrap !important;
                row-gap: 8px !important;
                column-gap: 10px !important;
                padding: 11px 14px !important;
            }
            .acu-edit-overlay${R} .acu-setting-info {
                flex: 1 1 auto !important;
                min-width: 110px !important;
            }
            .acu-edit-overlay${R} .acu-setting-row:has(.acu-setting-segmented-option:nth-child(3)) .acu-setting-segmented,
            .acu-edit-overlay${R} .acu-setting-row:has(select.acu-setting-select) select.acu-setting-select,
            .acu-edit-overlay${R} .acu-setting-row:has(.acu-theme-row-actions) .acu-theme-row-actions,
            .acu-edit-overlay${R} .acu-setting-row:has(.acu-color-row) .acu-color-row {
                width: 100% !important;
                max-width: 100% !important;
            }
            .acu-edit-overlay${R} .acu-theme-row-actions select.acu-setting-select {
                flex: 1 1 auto !important;
                width: auto !important;
                min-width: 0 !important;
            }
            .acu-edit-overlay${R} .acu-setting-segmented {
                max-width: 100% !important;
            }
            .acu-edit-overlay${R} .acu-setting-row:has(.acu-setting-segmented-option:nth-child(3)) .acu-setting-segmented-option {
                flex: 1 1 0% !important;
                min-height: 32px !important;
                padding: 0 6px !important;
                text-align: center !important;
                justify-content: center !important;
            }
            .acu-edit-overlay${R} .acu-table-manager-item {
                padding: 8px 8px !important;
                gap: 6px !important;
            }
            .acu-edit-overlay${R} .acu-drag-handle {
                width: 28px !important;
                height: 32px !important;
                font-size: 14px !important;
            }
            .acu-edit-overlay${R} button.acu-table-mini-btn {
                width: 28px !important;
                height: 28px !important;
                min-width: 28px !important;
                min-height: 28px !important;
            }
            .acu-edit-overlay${R} .acu-spec-rule-card {
                padding: 10px !important;
                gap: 8px !important;
            }
            .acu-edit-overlay${R} .acu-spec-rule-head {
                flex-wrap: wrap !important;
                row-gap: 8px !important;
                column-gap: 8px !important;
            }
            .acu-edit-overlay${R} .acu-spec-rule-title {
                flex: 1 1 130px !important;
            }
            .acu-edit-overlay${R} .acu-spec-rule-actions {
                margin-left: auto !important;
            }
            .acu-edit-overlay${R} input.acu-spec-kw-input {
                height: 34px !important;
                font-size: 12.5px !important;
            }
            .acu-edit-overlay${R} .acu-spec-override-row {
                flex-direction: column !important;
                align-items: stretch !important;
                gap: 8px !important;
                padding: 10px !important;
            }
            .acu-edit-overlay${R} .acu-spec-override-name {
                font-size: 13px !important;
                font-weight: 600 !important;
            }
            .acu-edit-overlay${R} .acu-spec-override-actions {
                width: 100% !important;
                display: flex !important;
                gap: 8px !important;
            }
            .acu-edit-overlay${R} select.acu-setting-select.acu-spec-table-select {
                flex: 1 1 auto !important;
                width: auto !important;
                min-width: 0 !important;
                max-width: 100% !important;
                height: 34px !important;
                font-size: 12.5px !important;
            }
            .acu-edit-overlay${R} button.acu-setting-action-btn.acu-spec-quick-customize-btn {
                height: 34px !important;
                padding: 0 12px !important;
                font-size: 12.5px !important;
            }
            .acu-edit-overlay${R} .acu-se-preview-bar {
                flex-wrap: wrap !important;
                gap: 8px !important;
            }
            .acu-edit-overlay${R} .acu-se-preview-bar select.acu-setting-select {
                flex: 1 1 160px !important;
                max-width: none !important;
            }
            .acu-edit-overlay${R} .acu-se-preview-stage {
                max-height: 136px !important;
            }
            .acu-edit-overlay${R} .acu-se-quick-row {
                flex-direction: column !important;
                align-items: stretch !important;
                gap: 6px !important;
            }
            .acu-edit-overlay${R} .acu-se-accent-row {
                flex-wrap: wrap !important;
                gap: 8px !important;
            }
            .acu-edit-overlay${R} .acu-se-seg {
                width: 100% !important;
                display: flex !important;
            }
            .acu-edit-overlay${R} button.acu-se-seg-btn {
                flex: 1 1 0% !important;
                min-height: 32px !important;
                text-align: center !important;
                padding: 0 4px !important;
            }
            .acu-edit-overlay${R} .acu-se-advanced summary {
                white-space: normal !important;
                line-height: 1.4 !important;
            }
            .acu-edit-overlay${R} .acu-spec-icon-grid {
                grid-template-columns: repeat(auto-fill, minmax(38px, 1fr)) !important;
            }
            /* 手机端表格卡片忠实遵循用户 cardWidth 参数（仅在超出视口宽时温和限宽防溢出），特化网格与审核面板保持自适应 */
            .acu-wrapper${R} .acu-data-card {
                flex: 0 0 min(calc(100vw - 32px), var(--acu-card-width, 280px)) !important;
                width: min(calc(100vw - 32px), var(--acu-card-width, 280px)) !important;
            }
            .acu-wrapper${R} .acu-layout-vertical .acu-data-card {
                flex: 0 0 min(100%, var(--acu-card-width, 280px)) !important;
                width: min(100%, var(--acu-card-width, 280px)) !important;
                min-width: 0 !important;
                max-width: 100% !important;
            }
            .acu-wrapper${R} .acu-spec-arrange-grid > .acu-data-card,
            .acu-wrapper${R} .acu-spec-arrange-full > .acu-data-card,
            .acu-wrapper${R} .acu-spec-catalog-grid > .acu-data-card {
                flex: 1 1 100% !important;
                width: 100% !important;
                min-width: 0 !important;
                max-width: 100% !important;
            }
            .acu-wrapper${R} .acu-spec-arrange-grid,
            .acu-wrapper${R} .acu-spec-catalog-grid {
                grid-template-columns: minmax(0, 1fr) !important;
            }
            .acu-wrapper${R} .acu-changes-horizontal .acu-changes-group {
                flex: 0 0 min(86vw, 310px) !important;
                width: min(86vw, 310px) !important;
            }
            ${R} .acu-dash-index-bar {
                flex-wrap: nowrap !important;
                overflow-x: auto !important;
                padding-bottom: 4px !important;
            }
            ${R} .acu-dash-index-bar button.acu-dash-index-chip {
                flex: 0 0 auto !important;
            }
            ${R} .acu-dash-edit-banner {
                flex-direction: column !important;
                align-items: stretch !important;
            }
            ${R} .acu-dash-edit-tools {
                width: 100% !important;
                justify-content: flex-start !important;
            }
            .acu-edit-overlay${R} .acu-theme-colors-grid,
            .acu-edit-overlay${R} .acu-theme-sliders-row,
            .acu-edit-overlay${R} .acu-spec-form-grid {
                grid-template-columns: 1fr !important;
            }
            ${R} button.acu-change-approve-pill {
                margin-left: 0 !important;
            }
        }
    `;
}

export function installMainStyles() {
    const doc = getHostDocument();
    if (!doc || !doc.head) return;

    // 清理旧版 V13.50 可能遗留的样式标签，避免冲突
    for (const oldId of LEGACY_STYLE_IDS) {
        const oldEl = doc.getElementById(oldId);
        if (oldEl) oldEl.remove();
    }

    let styleEl = doc.getElementById(STYLE_IDS.MAIN);
    if (!styleEl) {
        styleEl = doc.createElement('style');
        styleEl.id = STYLE_IDS.MAIN;
        doc.head.appendChild(styleEl);
    }
    styleEl.textContent = buildMainStylesText();
}

export function uninstallAllStyles() {
    lastBubbleAppearanceSig = '';
    const doc = getHostDocument();
    if (!doc) return;
    Object.values(STYLE_IDS).forEach(id => {
        const el = doc.getElementById(id);
        if (el) el.remove();
    });
    for (const sr of collectHostBubbleShadowRoots(doc)) {
        try {
            const srStyle = typeof sr.getElementById === 'function'
                ? sr.getElementById(STYLE_IDS.DB_BEAUTIFY)
                : sr.querySelector?.(`#${STYLE_IDS.DB_BEAUTIFY}`);
            if (srStyle) srStyle.remove();
        } catch {
            // ignore
        }
    }
    applyDatabaseToastMute({ dbToastEnabled: true });
    const v2Root = doc.getElementById('acu-app-v2');
    if (v2Root) v2Root.style.removeProperty('color-scheme');
}

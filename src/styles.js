/**
 * 样式系统：
 * 1. 宿主免疫 CSS（彻底解决 SillyTavern 全局 button/input 规则导致的按钮宽度错位与挤压问题）
 * 2. 所有弹窗/设置/菜单样式统一收纳，不再在打开弹窗时反复注入内联 <style>
 * 3. 按需惰性加载网络字体，不再阻塞首屏渲染
 * 4. 适配 龙血玄黄·数据库 2.2+ Vue 新 UI (#acu-app-v2 Token 契约) + 兼容旧版 popup
 */

import { FONTS, SCRIPT_ID, THEMES, THEME_VARS } from './constants.js';
import { getHostDocument, getJQ } from './host.js';
import { resolveColor, resolveTitleColor } from './utils.js';

export const STYLE_IDS = {
    MAIN: `${SCRIPT_ID}-styles`,
    FONT: `${SCRIPT_ID}-dynamic-font`,
    WEBFONT: `${SCRIPT_ID}-webfont`,
    DB_BEAUTIFY: `${SCRIPT_ID}-db-beautify`,
};

export function buildCssVarsObject(config, extra = {}) {
    const colorVal = resolveColor(config.highlightColor, 'orange');
    const titleColorVal = resolveTitleColor(config);
    const gridCols = config.gridColumns > 0
        ? `repeat(${config.gridColumns}, minmax(0, 1fr))`
        : 'repeat(auto-fill, minmax(115px, 1fr))';
    const limitLongText = Boolean(config.limitLongText);

    return {
        '--acu-card-width': `${config.cardWidth || 280}px`,
        '--acu-font-size': `${config.fontSize || 13}px`,
        '--acu-opt-font-size': `${config.optionFontSize || 13}px`,
        '--acu-dash-font-size': `${config.dashboardFontSize || 13}px`,
        '--acu-highlight': colorVal.main,
        '--acu-highlight-bg': colorVal.bg,
        '--acu-accent': colorVal.main,
        '--acu-title-color': titleColorVal,
        '--acu-nav-cols': gridCols,
        '--acu-text-max-height': limitLongText ? '88px' : 'none',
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
    return Object.keys(THEME_VARS).map(id => {
        const t = THEME_VARS[id];
        return `.acu-theme-${id} {
            color-scheme: ${t.colorScheme || 'dark'};
            --acu-bg-nav: ${t.bgNav};
            --acu-bg-panel: ${t.bgPanel};
            --acu-dialog-bg: ${t.dialogBg || t.bgPanel};
            --acu-border: ${t.border};
            --acu-text-main: ${t.textMain};
            --acu-ui-color: ${t.uiColor || t.textMain};
            --acu-text-sub: ${t.textSub};
            --acu-btn-bg: ${t.btnBg};
            --acu-btn-hover: ${t.btnHover};
            --acu-btn-active-bg: ${t.btnActiveBg};
            --acu-btn-active-text: ${t.btnActiveText};
            --acu-table-head: ${t.tableHead};
            --acu-table-hover: ${t.tableHover};
            --acu-shadow: ${t.shadow};
            --acu-card-bg: ${t.cardBg};
            --acu-badge-bg: ${t.badgeBg};
            --acu-menu-bg: ${t.menuBg};
            --acu-menu-text: ${t.menuText};
            --acu-input-bg: ${t.inputBg};
            --acu-overlay-bg: ${t.overlayBg};
        }`;
    }).join('\n');
}

/**
 * 构建 龙血玄黄·数据库 2.2+ (#acu-app-v2) + 旧版 (.auto-card-updater-popup) 的双轨主题覆写 CSS
 */
export function buildDatabaseThemeCss(config) {
    if (!config || !config.dbTheme || config.dbTheme === 'default') return '';
    const t = THEME_VARS[config.dbTheme] || THEME_VARS['milk-dragon'];
    const h = resolveColor(config.highlightColor, 'orange');
    const fontVal = (FONTS.find(f => f.id === config.fontFamily) || FONTS[0]).val;
    const isDark = t.colorScheme === 'dark';

    const v2Bg0 = t.v2Bg0 || t.dialogBg || t.bgPanel;
    const v2Bg1 = t.v2Bg1 || t.cardBg;
    const v2Bg2 = t.v2Bg2 || t.badgeBg;
    const v2Sidebar = t.v2SidebarBg || v2Bg0;
    const v2Accent = t.v2Accent || t.uiColor || h.main;
    const v2Accent2 = t.v2Accent2 || v2Accent;
    const v2OnAccent = t.v2OnAccent || t.btnActiveText || '#ffffff';
    const v2Hover = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(17, 17, 15, 0.07)';
    const v2Success = isDark ? '#6ee7b7' : '#2f855a';
    const v2Warning = isDark ? '#fbbf24' : '#b7791f';
    const v2Danger = isDark ? '#f87171' : '#c53030';

    return `
        /* 龙血玄黄·数据库 2.2+ Vue V2 UI (#acu-app-v2) 标准 Token 覆写 */
        #acu-app-v2 {
            color-scheme: ${t.colorScheme || 'dark'};
            --acu-bg-0: ${v2Bg0} !important;
            --acu-bg-1: ${v2Bg1} !important;
            --acu-bg-2: ${v2Bg2} !important;
            --acu-sidebar-bg: ${v2Sidebar} !important;
            --acu-hover-overlay: ${v2Hover} !important;
            --acu-border: ${t.border} !important;
            --acu-border-2: ${t.border} !important;
            --acu-text-1: ${t.textMain} !important;
            --acu-text-2: ${t.textSub} !important;
            --acu-text-3: ${t.textSub} !important;
            --acu-accent: ${v2Accent} !important;
            --acu-accent-2: ${v2Accent2} !important;
            --acu-on-accent: ${v2OnAccent} !important;
            --acu-accent-glow: ${h.bg} !important;
            --acu-success: ${v2Success} !important;
            --acu-warning: ${v2Warning} !important;
            --acu-danger: ${v2Danger} !important;
            --acu-font-ui: ${fontVal} !important;
            --acu-shadow: ${t.shadow} !important;
        }

        /* 兼容旧版数据库弹窗 (.auto-card-updater-popup / .acu-window) */
        .acu-window {
            background: ${t.bgPanel} !important;
            box-shadow: ${t.shadow} !important;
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
            backdrop-filter: blur(5px) !important;
        }
        .auto-card-updater-popup {
            --acu-bg-0: ${v2Bg0} !important;
            --acu-bg-1: ${v2Bg1} !important;
            --acu-bg-2: ${v2Bg2} !important;
            --acu-border: ${t.border} !important;
            --acu-border-2: ${t.border} !important;
            --acu-text-1: ${t.textMain} !important;
            --acu-text-2: ${t.textSub} !important;
            --acu-text-3: ${t.textSub} !important;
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
            border-radius: 8px !important;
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

export function injectDatabaseStyles(config) {
    const doc = getHostDocument();
    if (!doc || !doc.head) return;

    const existing = doc.getElementById(STYLE_IDS.DB_BEAUTIFY);
    const css = buildDatabaseThemeCss(config);
    const v2Root = doc.getElementById('acu-app-v2');

    if (css) {
        let styleEl = existing;
        if (!styleEl) {
            styleEl = doc.createElement('style');
            styleEl.id = STYLE_IDS.DB_BEAUTIFY;
            doc.head.appendChild(styleEl);
        }
        styleEl.textContent = css;
        const themeObj = THEME_VARS[config.dbTheme];
        if (v2Root && themeObj?.colorScheme) {
            v2Root.style.colorScheme = themeObj.colorScheme;
        }
    } else {
        if (existing) existing.remove();
        if (v2Root) v2Root.style.removeProperty('color-scheme');
    }
}

function ensureWebFontLoaded(fontObj) {
    const doc = getHostDocument();
    if (!doc || !doc.head) return;
    const existing = doc.getElementById(STYLE_IDS.WEBFONT);

    if (!fontObj || !fontObj.webfont) {
        return;
    }
    const href = `https://fonts.loli.net/css2?family=${fontObj.webfont}&display=swap`;
    if (existing && existing.getAttribute('href') === href) return;
    if (existing) existing.remove();

    const link = doc.createElement('link');
    link.id = STYLE_IDS.WEBFONT;
    link.rel = 'stylesheet';
    link.href = href;
    doc.head.appendChild(link);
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
        .acu-wrapper, .acu-edit-dialog, .acu-cell-menu, .acu-nav-container, .acu-data-card,
        .acu-panel-title, .acu-btn-block, .acu-nav-btn, .acu-dash-card, .acu-quick-view-card,
        .acu-option-panel, .acu-opt-btn, .acu-nice-select, .acu-edit-dialog select,
        .acu-edit-dialog input, .acu-edit-dialog textarea, .acu-close-pill,
        .acu-embedded-dashboard-container, .acu-embedded-options-container {
            font-family: ${fontObj.val} !important;
        }
    `;

    if ($) {
        const cssProps = buildCssVarsObject(config);
        const allThemeClasses = THEMES.map(t => `acu-theme-${t.id}`).join(' ');
        const themeClass = `acu-theme-${config.theme}`;

        const $wrapper = $('.acu-wrapper');
        if ($wrapper.length) {
            $wrapper.removeClass(allThemeClasses).addClass(themeClass).css(cssProps);
            $wrapper.find('.acu-data-display')
                .removeClass('acu-layout-vertical acu-layout-horizontal')
                .addClass(`acu-layout-${config.layout}`);
        }

        const $embOpt = $('.acu-embedded-options-container');
        if ($embOpt.length) {
            $embOpt.removeClass(allThemeClasses).addClass(themeClass).css(cssProps);
        }

        const $embDash = $('.acu-embedded-dashboard-container');
        if ($embDash.length) {
            $embDash.removeClass(allThemeClasses).addClass(themeClass).css(cssProps);
        }
    }

    injectDatabaseStyles(config);
}

export function buildMainStylesText() {
    const themeCss = buildThemeVariablesCss();

    return `
        ${themeCss}

        /* ========== 主容器与宿主 CSS 隔离重置 ========== */
        .acu-wrapper,
        .acu-embedded-dashboard-container,
        .acu-embedded-options-container,
        .acu-edit-overlay,
        .acu-quick-view-overlay,
        .acu-cell-menu {
            box-sizing: border-box;
            --acu-highlight: #d35400;
            --acu-highlight-bg: rgba(211, 84, 0, 0.12);
            --acu-title-color: var(--acu-text-main);
        }
        .acu-wrapper *,
        .acu-embedded-dashboard-container *,
        .acu-embedded-options-container *,
        .acu-edit-overlay *,
        .acu-quick-view-overlay *,
        .acu-cell-menu * {
            box-sizing: border-box;
        }
        .acu-wrapper *:focus,
        .acu-edit-dialog button:focus,
        .acu-cell-menu *:focus {
            outline: none !important;
            scroll-margin: 0 !important;
        }
        .acu-nav-btn, .acu-action-btn, .acu-opt-btn, .acu-page-btn, .acu-header-btn,
        .acu-btn-block, .acu-dialog-btn, .acu-dash-interactive, .acu-grid-item,
        .acu-full-item, .acu-inline-item, .acu-editable-title, .acu-tab-btn,
        .acu-close-pill, .acu-cell-menu-item, .acu-slot-setting-btn {
            -webkit-tap-highlight-color: transparent;
        }

        .acu-wrapper {
            position: relative;
            width: 100% !important;
            margin: 10px 0 !important;
            z-index: 50;
            display: flex !important;
            flex-direction: column !important;
            contain: layout;
        }

        /* ========== 导航栏与按钮网格（强隔离 SillyTavern 全局 button 样式） ========== */
        .acu-nav-container {
            display: flex !important;
            flex-direction: column !important;
            gap: 0 !important;
            padding: 8px !important;
            width: 100% !important;
            background: var(--acu-bg-nav) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 14px !important;
            box-shadow: 0 4px 16px var(--acu-shadow);
            position: relative;
            z-index: 51;
            backdrop-filter: blur(14px) saturate(140%);
            -webkit-backdrop-filter: blur(14px) saturate(140%);
        }
        .acu-wrapper .acu-nav-tabs-area {
            display: grid !important;
            grid-template-columns: var(--acu-nav-cols, repeat(auto-fill, minmax(115px, 1fr))) !important;
            gap: 6px !important;
            width: 100% !important;
            align-items: stretch !important;
            justify-items: stretch !important;
        }
        .acu-nav-separator {
            width: 100%;
            height: 0;
            border-top: 1px dashed var(--acu-border);
            margin: 7px 0 !important;
            opacity: 0.65;
        }
        .acu-wrapper .acu-nav-actions-area {
            display: flex !important;
            flex-direction: row !important;
            gap: 6px !important;
            width: 100% !important;
            justify-content: stretch !important;
            align-items: center !important;
            background: transparent !important;
            padding-top: 2px !important;
        }
        .acu-wrapper button.acu-nav-btn {
            width: 100% !important;
            min-width: 0 !important;
            max-width: none !important;
            height: auto !important;
            min-height: 32px !important;
            margin: 0 !important;
            padding: 6px 8px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 5px !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 8px !important;
            background: var(--acu-btn-bg) !important;
            background-origin: border-box !important;
            color: var(--acu-text-main) !important;
            font-weight: 600 !important;
            font-size: 13px !important;
            line-height: 1.25 !important;
            cursor: pointer;
            transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
            user-select: none;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-align: center !important;
            box-shadow: none !important;
        }
        .acu-wrapper button.acu-nav-btn i {
            font-size: 0.9em;
            flex: 0 0 auto;
            opacity: 0.88;
        }
        .acu-wrapper button.acu-nav-btn span {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            min-width: 0;
        }
        .acu-wrapper button.acu-nav-btn:hover {
            background: var(--acu-btn-hover) !important;
            transform: translateY(-1px);
        }
        .acu-wrapper button.acu-nav-btn.active {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: transparent !important;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18) !important;
        }

        .acu-wrapper button.acu-action-btn {
            flex: 1 1 0% !important;
            width: 0 !important;
            min-width: 34px !important;
            max-width: none !important;
            height: 32px !important;
            margin: 0 !important;
            padding: 0 8px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            background: var(--acu-btn-bg) !important;
            border-radius: 8px !important;
            color: var(--acu-text-sub) !important;
            cursor: pointer;
            border: 1px solid var(--acu-border) !important;
            transition: transform 0.16s ease, background 0.16s ease, color 0.16s ease;
            font-size: 13px !important;
            box-shadow: none !important;
        }
        .acu-wrapper button.acu-action-btn:hover {
            background: var(--acu-btn-hover) !important;
            color: var(--acu-text-main) !important;
            transform: translateY(-1px);
        }
        .acu-wrapper button.acu-action-btn.acu-btn-busy {
            color: var(--acu-highlight) !important;
            border-color: var(--acu-highlight) !important;
        }

        /* 收起态 */
        .acu-nav-container.collapsed > *:not(.acu-collapsed-text) {
            display: none !important;
        }
        .acu-nav-container.collapsed {
            width: 100% !important;
            justify-content: center !important;
            align-items: center !important;
            cursor: pointer;
            padding: 8px 12px !important;
            gap: 0 !important;
            height: auto !important;
        }
        .acu-collapsed-text {
            display: none;
            font-size: 12px;
            color: var(--acu-text-sub);
            text-align: center;
            width: 100%;
            pointer-events: none;
            font-weight: 600;
            letter-spacing: 1px;
        }
        .acu-nav-container.collapsed .acu-collapsed-text {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
        }
        .acu-nav-container.collapsed.acu-collapse-pill {
            width: auto !important;
            border-radius: 999px !important;
            padding: 7px 22px !important;
            margin-top: 4px !important;
            box-shadow: 0 4px 14px var(--acu-shadow);
        }
        .acu-nav-container.collapsed.acu-collapse-pill.acu-pill-center { align-self: center; }
        .acu-nav-container.collapsed.acu-collapse-pill.acu-pill-left { align-self: flex-start; margin-left: 12px !important; }
        .acu-nav-container.collapsed.acu-collapse-pill.acu-pill-right { align-self: flex-end; margin-right: 12px !important; }
        .acu-nav-container.collapsed.acu-collapse-pill:hover {
            transform: scale(1.03);
            border-color: var(--acu-highlight) !important;
        }
        .acu-nav-container.collapsed.acu-collapse-pill:hover .acu-collapsed-text {
            color: var(--acu-highlight);
        }

        /* 排序模式 */
        .acu-order-controls {
            display: none;
            width: 100%;
            background: var(--acu-table-head);
            padding: 6px 10px;
            margin-bottom: 6px;
            border-radius: 8px;
            border: 1px dashed var(--acu-border);
        }
        .acu-order-controls.visible {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
        }
        .acu-order-controls button {
            width: auto !important;
            margin: 0 !important;
            padding: 4px 10px !important;
            border-radius: 6px !important;
            font-size: 12px !important;
            cursor: pointer;
        }
        .acu-nav-container.editing-order .acu-nav-btn,
        .acu-nav-container.editing-order .acu-action-btn {
            border: 1px dashed #f0ad4e !important;
            cursor: pointer !important;
            opacity: 0.9;
        }
        .acu-nav-container.editing-order .acu-sort-selected {
            border: 2px solid #e74c3c !important;
            box-shadow: 0 0 10px rgba(231, 76, 60, 0.45) !important;
            transform: scale(1.04);
            opacity: 1 !important;
        }

        /* ========== 悬浮数据面板 ========== */
        .acu-data-display {
            position: absolute;
            bottom: calc(100% + 8px);
            top: auto;
            left: 0;
            right: 0;
            max-height: min(82vh, calc(100dvh - 130px));
            height: auto;
            background: var(--acu-bg-panel);
            border: 1px solid var(--acu-border);
            border-radius: 12px;
            box-shadow: 0 12px 40px var(--acu-shadow);
            display: none;
            flex-direction: column;
            z-index: 60;
            animation: acuPopUp 0.22s cubic-bezier(0.22, 1, 0.36, 1);
            backdrop-filter: blur(18px) saturate(160%);
            -webkit-backdrop-filter: blur(18px) saturate(160%);
            overflow: hidden;
            contain: layout style;
        }
        .acu-data-display.acu-open-down {
            bottom: auto;
            top: calc(100% + 8px);
        }
        .acu-data-display.visible { display: flex; }
        .acu-data-display:not(.visible) { visibility: hidden; pointer-events: none; }
        .acu-no-anim { animation: none !important; transform: none !important; }
        @keyframes acuPopUp {
            from { opacity: 0; transform: translateY(12px) scale(0.985); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .acu-panel-header {
            flex: 0 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
            padding: 7px 10px;
            background: var(--acu-table-head);
            border-bottom: 1px solid var(--acu-border);
            border-radius: 12px 12px 0 0;
        }
        .acu-panel-title {
            font-weight: 700;
            color: var(--acu-text-main);
            display: flex;
            align-items: center;
            gap: 7px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            min-width: 0;
            font-size: calc(var(--acu-font-size, 13px) + 1px);
        }
        .acu-panel-count {
            color: var(--acu-text-sub);
            font-weight: 500;
            font-size: 0.88em;
        }
        .acu-panel-pill {
            font-size: 11px;
            color: var(--acu-highlight);
            background: var(--acu-highlight-bg);
            padding: 2px 7px;
            border-radius: 999px;
            font-weight: 600;
        }
        .acu-header-actions {
            display: flex;
            align-items: center;
            gap: 5px;
            flex-shrink: 0;
        }
        .acu-wrapper input.acu-search-input {
            height: 28px !important;
            width: 125px !important;
            margin: 0 !important;
            padding: 0 9px !important;
            background: var(--acu-input-bg) !important;
            border: 1px solid var(--acu-border) !important;
            color: var(--acu-text-main) !important;
            border-radius: 7px !important;
            font-size: 12px !important;
            transition: width 0.2s ease, border-color 0.2s ease;
        }
        .acu-wrapper input.acu-search-input:focus {
            width: 155px !important;
            border-color: var(--acu-highlight) !important;
        }
        .acu-wrapper button.acu-header-btn,
        .acu-quick-view-overlay button.acu-header-btn {
            width: 28px !important;
            height: 28px !important;
            min-width: 28px !important;
            flex: 0 0 28px !important;
            margin: 0 !important;
            padding: 0 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            border-radius: 7px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-sub) !important;
            cursor: pointer;
            transition: all 0.16s ease;
            font-size: 12px !important;
            box-shadow: none !important;
        }
        .acu-wrapper button.acu-header-btn:hover,
        .acu-quick-view-overlay button.acu-header-btn:hover {
            background: var(--acu-btn-hover) !important;
            color: var(--acu-text-main) !important;
            border-color: var(--acu-highlight) !important;
            transform: translateY(-1px);
        }
        .acu-wrapper button.acu-header-btn#acu-btn-close:hover,
        .acu-quick-view-overlay button.acu-header-btn#qv-close:hover {
            color: #e74c3c !important;
            border-color: #e74c3c !important;
        }
        .acu-height-drag-handle { cursor: ns-resize !important; touch-action: none; }
        .acu-height-drag-handle.active { color: var(--acu-highlight) !important; background: var(--acu-table-hover) !important; }

        @keyframes acuAlertPulse {
            0% { box-shadow: 0 0 0 0 rgba(231, 76, 60, 0.65); }
            70% { box-shadow: 0 0 0 8px rgba(231, 76, 60, 0); }
            100% { box-shadow: 0 0 0 0 rgba(231, 76, 60, 0); }
        }
        .acu-wrapper button.acu-btn-save-mode {
            color: #e74c3c !important;
            border-color: #e74c3c !important;
            animation: acuAlertPulse 1.8s infinite;
        }

        /* 面板内容与自定义滚动条 */
        .acu-panel-content {
            flex: 1 1 auto;
            padding: 12px;
            background: transparent;
            overflow-y: auto;
            overflow-x: hidden;
            min-height: 0;
            overscroll-behavior: contain;
        }
        .acu-panel-content::-webkit-scrollbar,
        .acu-dash-container::-webkit-scrollbar,
        .acu-edit-textarea::-webkit-scrollbar,
        .acu-card-edit-input::-webkit-scrollbar,
        .acu-settings-content::-webkit-scrollbar,
        .acu-quick-view-body::-webkit-scrollbar,
        .acu-dash-npc-grid::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }
        .acu-panel-content::-webkit-scrollbar-thumb,
        .acu-dash-container::-webkit-scrollbar-thumb,
        .acu-edit-textarea::-webkit-scrollbar-thumb,
        .acu-card-edit-input::-webkit-scrollbar-thumb,
        .acu-settings-content::-webkit-scrollbar-thumb,
        .acu-quick-view-body::-webkit-scrollbar-thumb,
        .acu-dash-npc-grid::-webkit-scrollbar-thumb {
            background-color: transparent;
            border-radius: 3px;
            transition: background-color 0.2s;
        }
        .acu-show-scroll::-webkit-scrollbar-thumb {
            background-color: var(--acu-text-sub) !important;
        }
        .acu-full-value::-webkit-scrollbar,
        .acu-inline-item::-webkit-scrollbar,
        .acu-no-scrollbar::-webkit-scrollbar,
        .acu-data-card::-webkit-scrollbar {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
        }
        .acu-no-scrollbar {
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
        }

        /* 分页栏 */
        .acu-panel-footer {
            flex: 0 0 auto;
            padding: 7px 10px;
            border-top: 1px dashed var(--acu-border);
            background: var(--acu-table-head);
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 5px;
            flex-wrap: wrap;
        }
        .acu-wrapper button.acu-page-btn {
            width: auto !important;
            min-width: 30px !important;
            height: 28px !important;
            margin: 0 !important;
            padding: 0 9px !important;
            border-radius: 6px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            cursor: pointer;
            font-size: 12px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: none !important;
        }
        .acu-wrapper button.acu-page-btn:hover:not(:disabled):not(.active) {
            background: var(--acu-btn-hover) !important;
        }
        .acu-wrapper button.acu-page-btn.active {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: transparent !important;
            font-weight: 700 !important;
        }
        .acu-wrapper button.acu-page-btn:disabled {
            opacity: 0.45;
            cursor: not-allowed;
        }
        .acu-page-info {
            font-size: 12px;
            color: var(--acu-text-sub);
            margin: 0 4px;
        }

        /* ========== 卡片网格与字段 ========== */
        .acu-layout-vertical .acu-card-grid {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 12px;
        }
        .acu-layout-vertical .acu-data-card {
            flex: 0 1 var(--acu-card-width, 280px);
            width: var(--acu-card-width, 280px);
            max-width: 100%;
        }
        .acu-layout-horizontal .acu-panel-content {
            overflow-x: auto !important;
            overflow-y: hidden !important;
        }
        .acu-layout-horizontal .acu-card-grid {
            display: inline-flex;
            flex-wrap: nowrap;
            gap: 12px;
            height: 100%;
            align-items: flex-start;
            padding-bottom: 8px;
            min-width: 100%;
        }
        .acu-layout-horizontal .acu-data-card {
            flex: 0 0 var(--acu-card-width, 280px);
            width: var(--acu-card-width, 280px);
            max-height: 98%;
            overflow-y: auto;
        }

        .acu-data-card {
            background: var(--acu-card-bg);
            border: 1px solid var(--acu-border);
            box-shadow: 0 2px 8px var(--acu-shadow);
            border-radius: 12px;
            transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
            display: flex;
            flex-direction: column;
            position: relative;
            overflow: hidden;
        }
        .acu-layout-vertical .acu-data-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px var(--acu-shadow);
            z-index: 2;
        }
        .acu-data-card.acu-card-selected {
            border-color: var(--acu-highlight) !important;
            box-shadow: 0 0 0 2px var(--acu-highlight-bg) !important;
        }
        .acu-data-card.acu-card-locked {
            border-style: solid;
        }
        .acu-badge-pending {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-15deg);
            width: 78px;
            height: 78px;
            border: 3px solid #e74c3c;
            border-radius: 50%;
            color: #e74c3c;
            font-size: 18px;
            font-weight: 900;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 20;
            pointer-events: none;
            opacity: 0.72;
            background: rgba(255, 255, 255, 0.08);
        }

        .acu-card-header {
            padding: 7px 32px;
            background: var(--acu-table-head);
            border-bottom: 1px dashed var(--acu-border);
            border-radius: 12px 12px 0 0;
            font-weight: 700;
            color: var(--acu-title-color);
            display: flex;
            justify-content: center;
            align-items: center;
            position: relative;
            flex: 0 0 auto;
        }
        .acu-card-index {
            position: absolute;
            left: 8px;
            top: 50%;
            transform: translateY(-50%);
            font-size: 10px;
            color: var(--acu-text-sub);
            background: var(--acu-badge-bg);
            padding: 1px 6px;
            border-radius: 8px;
            display: inline-flex;
            align-items: center;
            gap: 3px;
        }
        .acu-lock-icon {
            color: #f59e0b;
            font-size: 0.85em;
            margin-left: 3px;
            opacity: 0.9;
        }
        .acu-editable-title {
            cursor: pointer;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: calc(var(--acu-font-size, 13px) + 1px);
            font-weight: 800;
            text-align: center;
            width: 100%;
            padding: 2px 4px;
            border-radius: 4px;
            transition: background 0.16s, color 0.16s;
        }
        .acu-editable-title:hover {
            background: var(--acu-table-hover);
            color: var(--acu-highlight);
        }

        .acu-card-body {
            padding: 0;
            display: flex;
            flex-direction: column;
            font-size: var(--acu-font-size, 13px);
        }
        .acu-card-main-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            padding: 10px;
        }
        .acu-grid-item,
        .acu-full-item {
            display: flex;
            flex-direction: column;
            gap: 2px;
            padding: 5px 7px;
            border-radius: 6px;
            cursor: pointer;
            overflow: hidden;
            border: 1px solid var(--acu-border);
            background: rgba(128, 128, 128, 0.04);
            transition: background 0.15s;
        }
        .acu-grid-item:hover,
        .acu-full-item:hover,
        .acu-inline-item:hover {
            background: var(--acu-table-hover);
        }
        .acu-grid-label,
        .acu-full-label {
            font-size: calc(var(--acu-font-size, 13px) - 1px);
            color: var(--acu-title-color);
            font-weight: 700;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .acu-grid-value,
        .acu-full-value {
            font-size: var(--acu-font-size, 13px);
            color: var(--acu-text-main);
            line-height: 1.42;
            white-space: pre-wrap;
            word-break: break-word;
        }
        .acu-card-full-area {
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 4px 10px 10px 10px;
        }
        .acu-full-value {
            max-height: var(--acu-text-max-height, none);
            overflow-y: var(--acu-text-overflow, visible);
            scrollbar-width: none;
        }
        .acu-inline-item {
            display: block;
            padding: 4px 6px;
            border-bottom: 1px dashed var(--acu-border);
            cursor: pointer;
            max-height: var(--acu-text-max-height, none);
            overflow-y: var(--acu-text-overflow, visible);
            scrollbar-width: none;
        }
        .acu-inline-item:last-child { border-bottom: none; }
        .acu-inline-label {
            display: inline;
            color: var(--acu-title-color);
            font-weight: 700;
            font-size: var(--acu-font-size, 13px);
            line-height: 1.45;
            margin-right: 4px;
        }
        .acu-inline-label::after { content: '：'; }
        .acu-inline-value {
            display: inline;
            color: var(--acu-text-main);
            font-size: var(--acu-font-size, 13px);
            line-height: 1.45;
            word-break: break-word;
            white-space: pre-wrap;
        }
        .acu-cell-locked {
            background: rgba(245, 158, 11, 0.06);
        }

        .acu-highlight-changed {
            color: var(--acu-highlight) !important;
            background-color: var(--acu-highlight-bg);
            border-radius: 4px;
            padding: 0 4px;
            font-weight: 700;
            animation: acuPulseHighlight 2.2s infinite;
        }
        @keyframes acuPulseHighlight {
            0%, 100% { opacity: 0.8; }
            50% { opacity: 1; }
        }

        /* 统一自定义复选框 */
        .acu-card-checkbox,
        .acu-reverse-check,
        .acu-kv-col-check {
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
            display: inline-block !important;
            flex-shrink: 0 !important;
        }
        .acu-card-checkbox {
            position: absolute !important;
            right: 8px !important;
            top: 50% !important;
            transform: translateY(-50%) !important;
            z-index: 10 !important;
        }
        .acu-card-checkbox:checked,
        .acu-reverse-check:checked,
        .acu-kv-col-check:checked {
            background: var(--acu-ui-color, var(--acu-highlight)) !important;
            border-color: var(--acu-ui-color, var(--acu-highlight)) !important;
        }
        .acu-card-checkbox:checked::after,
        .acu-reverse-check:checked::after,
        .acu-kv-col-check:checked::after {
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

        /* ========== 仪表盘（嵌入 + 悬浮共用） ========== */
        .acu-embedded-dashboard-container,
        .acu-embedded-options-container {
            margin-top: 8px;
            width: 100%;
            clear: both;
        }
        .acu-dash-ctrl-bar,
        .acu-opt-ctrl-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 9px 12px;
            background: var(--acu-bg-nav);
            border: 1px solid var(--acu-border);
            border-radius: 12px;
            cursor: pointer;
            user-select: none;
            transition: border-radius 0.2s ease, background 0.2s ease;
            position: relative;
            z-index: 2;
            backdrop-filter: blur(8px);
        }
        .acu-opt-ctrl-bar { justify-content: center; gap: 6px; }
        .acu-dash-ctrl-bar.expanded,
        .acu-opt-ctrl-bar.expanded {
            border-radius: 12px 12px 0 0;
            margin-bottom: -1px;
        }
        .acu-dash-ctrl-bar button {
            width: auto !important;
            margin: 0 !important;
            background: transparent !important;
            border: none !important;
            color: var(--acu-text-sub) !important;
            cursor: pointer;
            padding: 2px 6px !important;
            display: inline-flex !important;
            align-items: center !important;
            box-shadow: none !important;
        }
        .acu-dash-content-wrapper {
            overflow: hidden;
            transition: opacity 0.25s ease, height 0.25s ease;
            background: var(--acu-bg-panel);
            border: 1px solid var(--acu-border);
            border-top: none;
            border-radius: 0 0 12px 12px;
            backdrop-filter: blur(8px);
        }
        .acu-dash-content-wrapper.is-collapsed {
            height: 0 !important;
            opacity: 0;
            border-width: 0;
        }
        .acu-dash-content-wrapper:not(.is-collapsed) {
            height: 460px;
            opacity: 1;
        }
        .acu-dash-container {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 0;
            height: 100%;
            overflow: hidden;
            font-size: var(--acu-dash-font-size, var(--acu-font-size, 13px));
        }
        .acu-dash-col {
            display: flex;
            flex-direction: column;
            height: 100%;
            min-height: 0;
            overflow: hidden;
            border-right: 1px dashed var(--acu-border);
        }
        .acu-dash-col:last-child { border-right: none; }
        .acu-dash-card {
            background: var(--acu-card-bg);
            padding: 0;
            display: flex;
            flex-direction: column;
            flex: 1 1 auto;
            min-height: 0;
            overflow: hidden;
            border-bottom: 1px dashed var(--acu-border);
        }
        .acu-dash-card:last-child { border-bottom: none; }
        .acu-dash-card-head { padding: 8px 12px 0 12px; flex: 0 0 auto; }
        .acu-dash-card-body { padding: 6px 12px 12px 12px; flex: 1 1 auto; overflow-y: auto; min-height: 0; overscroll-behavior: contain; }

        .acu-tab-header {
            display: flex;
            gap: 4px;
            border-bottom: 1px solid var(--acu-border);
            margin-bottom: 6px;
        }
        .acu-tab-btn {
            padding: 5px 8px;
            cursor: pointer;
            font-size: var(--acu-dash-font-size, 13px);
            font-weight: 700;
            color: var(--acu-text-sub);
            transition: color 0.16s, background 0.16s;
            flex: 1;
            text-align: center;
            border-radius: 6px 6px 0 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .acu-tab-btn:hover { color: var(--acu-text-main); background: var(--acu-table-hover); }
        .acu-tab-btn.active {
            color: var(--acu-highlight);
            border-bottom: 2px solid var(--acu-highlight);
        }
        .acu-tab-pane { display: none; }
        .acu-tab-pane.active { display: block; animation: acuFadeIn 0.2s ease; }
        @keyframes acuFadeIn { from { opacity: 0; } to { opacity: 1; } }

        .acu-dash-char-info {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .acu-dash-stat-row {
            display: flex;
            justify-content: flex-start;
            align-items: flex-start;
            gap: 8px;
            padding: 7px 9px;
            background: var(--acu-btn-bg);
            border-radius: 8px;
        }
        .acu-dash-stat-label {
            color: var(--acu-title-color);
            font-weight: 600;
            flex: 0 0 84px;
            word-break: break-word;
        }
        .acu-dash-stat-val {
            color: var(--acu-text-main);
            font-weight: 600;
            white-space: pre-wrap;
            word-break: break-word;
            flex: 1;
        }
        .acu-dash-npc-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
            gap: 7px;
            align-content: start;
        }
        .acu-dash-npc-item {
            background: var(--acu-table-head);
            padding: 8px 10px;
            border-radius: 8px;
            cursor: pointer;
            text-align: center;
            border: 1px solid transparent;
            transition: all 0.16s ease;
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            color: var(--acu-text-main);
        }
        .acu-dash-npc-item:hover {
            border-color: var(--acu-highlight);
            color: var(--acu-highlight);
            background: var(--acu-btn-bg);
        }
        button.acu-slot-setting-btn {
            width: 22px !important;
            height: 22px !important;
            min-width: 22px !important;
            padding: 0 !important;
            margin: 0 !important;
            border-radius: 50% !important;
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border: none !important;
            cursor: pointer;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-size: 10px !important;
            box-shadow: none !important;
        }
        button.acu-slot-setting-btn.acu-slot-empty-btn {
            width: 38px !important;
            height: 38px !important;
            background: transparent !important;
            color: var(--acu-text-sub) !important;
            border: 2px dashed var(--acu-border) !important;
            font-size: 15px !important;
        }

        /* ========== 行动选项面板 ========== */
        .acu-opt-content-wrapper {
            overflow: hidden;
            transition: max-height 0.25s ease, opacity 0.2s ease, padding 0.2s ease;
            background: var(--acu-bg-nav);
            border: 1px solid var(--acu-border);
            border-top: none;
            border-radius: 0 0 12px 12px;
            backdrop-filter: blur(8px);
            padding: 8px;
            max-height: 1200px;
            opacity: 1;
        }
        .acu-opt-content-wrapper.is-collapsed {
            max-height: 0 !important;
            opacity: 0;
            padding: 0 8px !important;
            border-width: 0;
        }
        .acu-option-panel {
            display: grid;
            grid-template-columns: var(--acu-opt-cols, repeat(4, minmax(0, 1fr)));
            gap: 8px;
            width: 100%;
        }
        .acu-embedded-options-container button.acu-opt-btn {
            width: 100% !important;
            max-width: none !important;
            min-width: 0 !important;
            margin: 0 !important;
            padding: 9px 13px !important;
            background: var(--acu-card-bg) !important;
            border: 1px solid var(--acu-border) !important;
            box-shadow: 0 2px 5px var(--acu-shadow);
            border-radius: 8px !important;
            cursor: pointer;
            color: var(--acu-text-main) !important;
            font-size: var(--acu-opt-font-size, 13px) !important;
            line-height: 1.4 !important;
            font-weight: 500 !important;
            text-align: left !important;
            white-space: pre-wrap !important;
            word-break: break-word !important;
            min-height: 38px !important;
            display: flex !important;
            align-items: center !important;
            transition: transform 0.16s ease, background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
        }
        .acu-embedded-options-container button.acu-opt-btn:hover {
            background: var(--acu-highlight) !important;
            color: #ffffff !important;
            border-color: var(--acu-highlight) !important;
            transform: translateY(-2px);
        }

        /* ========== 右键/点击单元格菜单 ========== */
        .acu-menu-backdrop {
            position: fixed;
            inset: 0;
            background: transparent;
            z-index: 2147483640;
        }
        .acu-cell-menu {
            position: fixed !important;
            background: var(--acu-menu-bg) !important;
            border: 1px solid var(--acu-border) !important;
            color: var(--acu-text-main) !important;
            box-shadow: 0 8px 24px var(--acu-shadow) !important;
            z-index: 2147483647 !important;
            border-radius: 10px;
            overflow: hidden;
            min-width: 165px;
            padding: 4px 0;
        }
        .acu-cell-menu-item {
            padding: 10px 15px;
            cursor: pointer;
            font-size: 13px;
            display: flex;
            gap: 10px;
            align-items: center;
            color: var(--acu-text-main);
            font-weight: 500;
            transition: background 0.14s;
        }
        .acu-cell-menu-item i { width: 16px; text-align: center; }
        .acu-cell-menu-item:hover { background-color: var(--acu-table-hover); }
        .acu-cell-menu-item.is-disabled { opacity: 0.45; cursor: not-allowed; }
        .acu-cell-menu-item.is-danger { color: #e74c3c; }
        .acu-cell-menu-item.is-accent { color: var(--acu-highlight); }
        .acu-cell-menu-item.is-info { color: #2980b9; }
        .acu-cell-menu-item.is-success { color: #27ae60; }
        .acu-cell-menu-item.is-warn { color: #d97706; }
        .acu-cell-menu-sep { height: 1px; background: var(--acu-border); margin: 4px 0; opacity: 0.5; }

        /* ========== 弹窗 / 设置 / 快速查看 ========== */
        .acu-edit-overlay,
        .acu-quick-view-overlay {
            position: fixed !important;
            inset: 0 !important;
            width: 100vw;
            height: 100vh;
            height: 100dvh;
            background: var(--acu-overlay-bg, rgba(0, 0, 0, 0.52)) !important;
            backdrop-filter: blur(4px);
            z-index: 2147483646 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            animation: acuFadeIn 0.18s ease;
        }
        .acu-edit-dialog {
            background: var(--acu-dialog-bg, var(--acu-bg-panel)) !important;
            color: var(--acu-text-main) !important;
            border: 1px solid var(--acu-border) !important;
            box-shadow: 0 14px 48px rgba(0, 0, 0, 0.35) !important;
            width: min(92vw, 680px);
            max-height: 84vh;
            border-radius: 16px !important;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        .acu-edit-dialog.acu-dialog-sm { width: min(92vw, 430px); }
        .acu-edit-header,
        .acu-edit-title {
            flex: 0 0 auto;
            padding: 13px 18px;
            border-bottom: 1px solid var(--acu-border);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: var(--acu-table-head);
            font-size: 14px;
            font-weight: 700;
            color: var(--acu-text-main);
        }
        .acu-settings-content {
            flex: 1 1 auto;
            overflow-y: auto;
            padding: 16px 18px;
            min-height: 0;
            overscroll-behavior: contain;
        }
        .acu-edit-textarea {
            width: 100% !important;
            min-height: 220px;
            max-height: 55vh;
            padding: 12px;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-input-bg) !important;
            color: var(--acu-text-main) !important;
            border-radius: 8px;
            resize: vertical;
            font-size: 14px;
            line-height: 1.5;
        }
        .acu-card-edit-field { margin-bottom: 12px; }
        .acu-card-edit-label {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            color: var(--acu-title-color);
            font-weight: 700;
            margin-bottom: 5px;
        }
        .acu-card-edit-input {
            width: 100% !important;
            min-height: 38px;
            padding: 8px 10px !important;
            margin: 0 !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-input-bg) !important;
            color: var(--acu-text-main) !important;
            border-radius: 8px !important;
            resize: vertical;
            line-height: 1.45;
            font-size: 13px !important;
        }
        .acu-card-edit-input:focus,
        .acu-edit-textarea:focus {
            border-color: var(--acu-highlight) !important;
        }
        .acu-card-edit-input[readonly] {
            opacity: 0.6;
            cursor: not-allowed;
        }
        .acu-dialog-btns {
            flex: 0 0 auto;
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            padding: 12px 18px;
            border-top: 1px solid var(--acu-border);
            background: var(--acu-table-head);
        }
        .acu-edit-dialog button.acu-dialog-btn {
            width: auto !important;
            margin: 0 !important;
            padding: 7px 16px !important;
            border-radius: 8px !important;
            border: 1px solid var(--acu-border) !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            cursor: pointer;
            font-size: 13px !important;
            font-weight: 600 !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            box-shadow: none !important;
        }
        .acu-edit-dialog button.acu-dialog-btn.acu-btn-confirm {
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border-color: transparent !important;
        }
        .acu-edit-dialog button.acu-close-pill {
            width: auto !important;
            margin: 0 !important;
            background: var(--acu-btn-active-bg) !important;
            color: var(--acu-btn-active-text) !important;
            border: none !important;
            padding: 6px 18px !important;
            border-radius: 999px !important;
            font-weight: 700 !important;
            font-size: 12px !important;
            cursor: pointer;
            box-shadow: none !important;
        }

        /* 设置控件 */
        .acu-section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 11px 14px;
            background: var(--acu-btn-bg);
            border: 1px solid var(--acu-border);
            border-radius: 10px;
            margin-bottom: 8px;
            cursor: pointer;
            user-select: none;
            transition: background 0.16s;
        }
        .acu-section-header:hover { background: var(--acu-btn-hover); }
        .acu-section-header.active {
            background: var(--acu-table-head);
            border-radius: 10px 10px 0 0;
            margin-bottom: 0;
        }
        .acu-section-title {
            font-weight: 700;
            font-size: 13px;
            color: var(--acu-text-main);
            display: flex;
            align-items: center;
            gap: 9px;
        }
        .acu-section-title i { color: var(--acu-ui-color); }
        .acu-section-icon { color: var(--acu-text-sub); transition: transform 0.22s; font-size: 12px; }
        .acu-section-header.active .acu-section-icon { transform: rotate(90deg); }
        .acu-section-content {
            display: none;
            background: var(--acu-table-head);
            border: 1px solid var(--acu-border);
            border-top: none;
            border-radius: 0 0 10px 10px;
            padding: 0 14px 10px 14px;
            margin-bottom: 8px;
        }
        .acu-control-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            padding: 10px 0;
            border-bottom: 1px dashed var(--acu-border);
        }
        .acu-control-row:last-child { border-bottom: none; }
        .acu-label-col { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
        .acu-label-main { font-size: 12.5px; font-weight: 600; color: var(--acu-text-main); }
        .acu-label-sub { font-size: 11px; color: var(--acu-text-sub); }
        .acu-input-col { display: flex; justify-content: flex-end; align-items: center; gap: 8px; flex-shrink: 0; }

        .acu-switch { position: relative; display: inline-block; width: 40px; height: 22px; flex-shrink: 0; }
        .acu-switch input { opacity: 0; width: 0; height: 0; }
        .acu-slider-switch {
            position: absolute;
            cursor: pointer;
            inset: 0;
            background-color: var(--acu-border);
            transition: background-color 0.25s;
            border-radius: 999px;
        }
        .acu-slider-switch:before {
            position: absolute;
            content: '';
            height: 16px;
            width: 16px;
            left: 3px;
            bottom: 3px;
            background-color: #ffffff;
            transition: transform 0.25s;
            border-radius: 50%;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
        }
        .acu-switch input:checked + .acu-slider-switch { background-color: var(--acu-ui-color) !important; }
        .acu-switch input:checked + .acu-slider-switch:before { transform: translateX(18px); }

        .acu-edit-dialog select.acu-nice-select {
            appearance: none !important;
            border: 1px solid var(--acu-border) !important;
            background-color: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            padding: 6px 26px 6px 10px !important;
            margin: 0 !important;
            border-radius: 8px !important;
            font-size: 12px !important;
            font-weight: 600 !important;
            min-width: 120px;
            width: auto !important;
            background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23999%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E") !important;
            background-repeat: no-repeat !important;
            background-position: right 8px center !important;
            background-size: 9px !important;
        }
        .acu-edit-dialog select.acu-nice-select option {
            background-color: var(--acu-menu-bg) !important;
            color: var(--acu-text-main) !important;
        }
        .acu-stepper {
            display: flex;
            align-items: center;
            border: 1px solid var(--acu-border);
            border-radius: 8px;
            background: var(--acu-btn-bg);
            overflow: hidden;
            min-width: 118px;
        }
        .acu-edit-dialog button.acu-step-btn {
            background: transparent !important;
            border: none !important;
            color: var(--acu-text-main) !important;
            width: 34px !important;
            height: 30px !important;
            flex: 0 0 34px !important;
            margin: 0 !important;
            padding: 0 !important;
            cursor: pointer;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-size: 12px !important;
            box-shadow: none !important;
        }
        .acu-edit-dialog button.acu-step-btn:hover { background: var(--acu-btn-hover) !important; color: var(--acu-highlight) !important; }
        .acu-step-val {
            flex: 1;
            text-align: center;
            font-weight: 700;
            font-size: 13px;
            color: var(--acu-text-main);
            border-left: 1px solid var(--acu-border);
            border-right: 1px solid var(--acu-border);
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--acu-input-bg);
            min-width: 44px;
        }

        .acu-color-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
        .acu-color-circle,
        .acu-custom-color-btn {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            cursor: pointer;
            border: 2px solid transparent;
            transition: transform 0.2s ease, border-color 0.2s ease;
            position: relative;
            flex-shrink: 0;
            overflow: hidden;
        }
        .acu-color-circle:hover, .acu-custom-color-btn:hover { transform: scale(1.14); }
        .acu-color-circle.selected, .acu-custom-color-btn.selected {
            border-color: var(--acu-text-main);
            transform: scale(1.2);
        }
        .acu-custom-bg { position: absolute; inset: 0; border-radius: 50%; }
        .acu-custom-color-btn input[type="color"] {
            position: absolute;
            top: -8px;
            left: -8px;
            width: 200%;
            height: 200%;
            opacity: 0;
            cursor: pointer;
        }
        .acu-edit-dialog button.acu-btn-block {
            width: 100% !important;
            margin: 0 !important;
            padding: 10px 14px !important;
            background: var(--acu-btn-bg) !important;
            color: var(--acu-text-main) !important;
            border: 1px solid var(--acu-border) !important;
            border-radius: 8px !important;
            cursor: pointer;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
            font-weight: 600 !important;
            font-size: 13px !important;
            box-shadow: none !important;
        }
        .acu-edit-dialog button.acu-btn-block:hover { background: var(--acu-btn-hover) !important; }

        /* 快速查看卡片 */
        .acu-quick-view-card {
            background: var(--acu-dialog-bg, var(--acu-card-bg));
            border-radius: 14px;
            border: 1px solid var(--acu-border);
            box-shadow: 0 14px 48px rgba(0, 0, 0, 0.35);
            width: min(92vw, 480px);
            max-height: 80vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            color: var(--acu-text-main);
        }
        .acu-quick-view-header {
            padding: 10px 14px;
            background: var(--acu-table-head);
            border-bottom: 1px solid var(--acu-border);
            font-weight: 700;
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: var(--acu-highlight);
        }
        .acu-quick-view-body {
            padding: 12px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        /* ========== 移动端适配 ========== */
        @media (max-width: 768px) {
            .acu-wrapper button.acu-nav-btn {
                padding: 7px 4px !important;
                font-size: 11.5px !important;
            }
            .acu-option-panel { grid-template-columns: 1fr !important; }
            .acu-dash-container {
                display: flex !important;
                flex-direction: column !important;
                height: auto !important;
                overflow-y: auto !important;
            }
            .acu-dash-col {
                height: auto !important;
                border-right: none;
                overflow: visible !important;
            }
            .acu-dash-content-wrapper:not(.is-collapsed) {
                height: auto !important;
                max-height: 75vh;
                overflow-y: auto !important;
            }
            .acu-edit-overlay {
                align-items: flex-end !important;
            }
            .acu-edit-dialog {
                width: 100% !important;
                max-width: 100% !important;
                max-height: 80vh !important;
                border-radius: 18px 18px 0 0 !important;
            }
        }
    `;
}

export function installMainStyles() {
    const doc = getHostDocument();
    if (!doc || !doc.head) return;
    let styleEl = doc.getElementById(STYLE_IDS.MAIN);
    if (!styleEl) {
        styleEl = doc.createElement('style');
        styleEl.id = STYLE_IDS.MAIN;
        doc.head.appendChild(styleEl);
    }
    styleEl.textContent = buildMainStylesText();
}

export function uninstallAllStyles() {
    const doc = getHostDocument();
    if (!doc) return;
    Object.values(STYLE_IDS).forEach(id => {
        const el = doc.getElementById(id);
        if (el) el.remove();
    });
    const v2Root = doc.getElementById('acu-app-v2');
    if (v2Root) v2Root.style.removeProperty('color-scheme');
}

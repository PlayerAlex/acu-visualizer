/* 龙血玄黄·数据库 可视化前端 V14.00 (Auto-generated from src/) */
(function () {
  'use strict';
  const __modules = {
  './constants.js': function (exports, __require) {
    /**
     * 全局常量、主题配色、字体与默认配置
     * 完整适配 龙血玄黄·数据库 (shujuku) 2.2+ V2 UI 与传统皮肤
     */

    const SCRIPT_ID = 'acu_visualizer_ui_v14';
    const SCRIPT_VERSION = '14.0.0';
    const INSTANCE_KEY = '__ACU_VISUALIZER_FRONTEND_INSTANCE__';
    const EVENT_NS = '.acu_fe';

    const TAB_DASHBOARD = 'acu_tab_dashboard_home';

    // 保持与 V13.50 一致的 localStorage 键名，升级零丢失
    const STORAGE_KEYS = {
        TABLE_ORDER: 'acu_table_order',
        ACTION_ORDER: 'acu_action_order',
        ACTIVE_TAB: 'acu_active_tab',
        UI_CONFIG: 'acu_ui_config_v18',
        UI_COLLAPSE: 'acu_ui_collapse_state',
        TABLE_HEIGHTS: 'acu_table_heights',
        REVERSE_TABLES: 'acu_reverse_tables',
        HIDDEN_TABLES: 'acu_hidden_tables',
        TABLE_STYLES: 'acu_table_styles',
        DASH_CONFIG: 'acu_dash_config_v1',
        OPT_COLLAPSE: 'acu_opt_collapse_state',
        DASH_EMB_COLLAPSE: 'acu_dash_emb_collapse_state',
    };

    const DEFAULT_CONFIG = {
        theme: 'aurora',
        fontFamily: 'default',
        cardWidth: 280,
        fontSize: 13,
        optionFontSize: 13,
        dashboardFontSize: 13,
        itemsPerPage: 20,
        highlightNew: false,
        highlightColor: 'orange',
        layout: 'vertical',
        limitLongText: false,
        showDashboard: true,
        customTitleColor: false,
        titleColor: 'orange',
        gridColumns: 0,
        showOptionPanel: true,
        clickOptionToAutoSend: false,
        collapseStyle: 'bar',
        collapsePosition: 'center',
        frontendPosition: 'bottom',
        dashboardPosition: 'embedded',
        dbTheme: 'default',
    };

    const THEMES = [
        { id: 'milk-dragon', name: '奶龙配色 (2.2默认)' },
        { id: 'creamy-minimal', name: '奶油风 (V2)' },
        { id: 'jirai-kei', name: '地雷色 (V2)' },
        { id: 'aurora', name: '极光幻境' },
        { id: 'dark', name: '极夜深空' },
        { id: 'modern', name: '现代清爽' },
        { id: 'retro', name: '复古羊皮' },
        { id: 'forest', name: '森之物语' },
        { id: 'ocean', name: '深海幽蓝' },
        { id: 'cyber', name: '赛博霓虹' },
        { id: 'sakura', name: '浅粉落樱' },
        { id: 'sunset', name: '日落沙滩' },
        { id: 'starship', name: '星际迷航' },
        { id: 'sky', name: '天空之境' },
    ];

    const FONTS = [
        { id: 'default', name: '系统默认', val: "'Segoe UI', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, sans-serif", webfont: null },
        { id: 'noto-sans', name: '思源黑体', val: "'Noto Sans SC', sans-serif", webfont: 'Noto+Sans+SC:wght@400;700' },
        { id: 'noto-serif', name: '思源宋体', val: "'Noto Serif SC', serif", webfont: 'Noto+Serif+SC:wght@400;700' },
        { id: 'mashanzheng', name: '古风书法', val: "'Ma Shan Zheng', cursive", webfont: 'Ma+Shan+Zheng' },
        { id: 'zcool', name: '快乐圆体', val: "'ZCOOL KuaiLe', cursive", webfont: 'ZCOOL+KuaiLe' },
        { id: 'longcang', name: '行书手写', val: "'Long Cang', cursive", webfont: 'Long+Cang' },
        { id: 'mono', name: '代码等宽', val: "'Consolas', 'Monaco', 'Courier New', monospace", webfont: null },
        { id: 'kaiti', name: '清雅楷体', val: "'KaiTi', 'STKaiti', '楷体', serif", webfont: null },
    ];

    const HIGHLIGHT_COLORS = {
        orange: { main: '#d35400', bg: 'rgba(211, 84, 0, 0.12)', name: '活力橙' },
        red:    { main: '#e91e63', bg: 'rgba(233, 30, 99, 0.12)', name: '绯红' },
        blue:   { main: '#2196f3', bg: 'rgba(33, 150, 243, 0.12)', name: '海蓝' },
        green:  { main: '#27ae60', bg: 'rgba(39, 174, 96, 0.12)', name: '翠绿' },
        purple: { main: '#9b59b6', bg: 'rgba(155, 89, 182, 0.12)', name: '梦幻紫' },
        cyan:   { main: '#00bcd4', bg: 'rgba(0, 188, 212, 0.12)', name: '青空蓝' },
        teal:   { main: '#1abc9c', bg: 'rgba(26, 188, 156, 0.12)', name: '青绿' },
    };

    /**
     * 主题变量表：同时包含前端面板变量与 shujuku v2 (#acu-app-v2) token 映射所需的语义字段
     */
    const THEME_VARS = {
        'milk-dragon': {
            colorScheme: 'light',
            uiColor: '#d9ab2e',
            bgNav: '#f8f0dc',
            bgPanel: '#fbf6e9',
            dialogBg: '#fbf6e9',
            border: 'rgba(150, 112, 30, 0.24)',
            textMain: '#4a3f2c',
            textSub: '#7a684b',
            btnBg: '#f3ead2',
            btnHover: '#ebe0c1',
            btnActiveBg: '#e9be45',
            btnActiveText: '#3d3016',
            tableHead: '#f6edda',
            tableHover: 'rgba(150, 112, 30, 0.08)',
            shadow: '0 8px 24px rgba(120, 90, 30, 0.12)',
            cardBg: '#fffcf3',
            badgeBg: '#f3ead2',
            menuBg: '#fffcf3',
            menuText: '#4a3f2c',
            inputBg: '#ffffff',
            overlayBg: 'rgba(74, 63, 44, 0.35)',
            v2Bg0: '#fbf6e9',
            v2Bg1: '#fffcf3',
            v2Bg2: '#f3ead2',
            v2SidebarBg: '#f8f0dc',
            v2Accent: '#e9be45',
            v2Accent2: '#d9ab2e',
            v2OnAccent: '#3d3016',
        },
        'creamy-minimal': {
            colorScheme: 'light',
            uiColor: '#85a76a',
            bgNav: '#f6ecdd',
            bgPanel: '#f7f0e6',
            dialogBg: '#f7f0e6',
            border: 'rgba(116, 91, 62, 0.22)',
            textMain: '#514638',
            textSub: '#7b6852',
            btnBg: '#efe4d7',
            btnHover: '#e5d6c4',
            btnActiveBg: '#85a76a',
            btnActiveText: '#fcf8f1',
            tableHead: '#f3eadf',
            tableHover: 'rgba(116, 91, 62, 0.08)',
            shadow: '0 8px 24px rgba(92, 70, 44, 0.12)',
            cardBg: '#fcf8f1',
            badgeBg: '#efe4d7',
            menuBg: '#fcf8f1',
            menuText: '#514638',
            inputBg: '#ffffff',
            overlayBg: 'rgba(81, 70, 56, 0.35)',
            v2Bg0: '#f7f0e6',
            v2Bg1: '#fcf8f1',
            v2Bg2: '#efe4d7',
            v2SidebarBg: '#f6ecdd',
            v2Accent: '#85a76a',
            v2Accent2: '#738f5b',
            v2OnAccent: '#fcf8f1',
        },
        'jirai-kei': {
            colorScheme: 'dark',
            uiColor: '#ffc4d4',
            bgNav: '#1f1f1f',
            bgPanel: '#2b2b2b',
            dialogBg: '#232323',
            border: 'rgba(255, 196, 212, 0.28)',
            textMain: '#ffffff',
            textSub: 'rgba(255, 255, 255, 0.72)',
            btnBg: 'rgba(255, 196, 212, 0.10)',
            btnHover: 'rgba(255, 196, 212, 0.18)',
            btnActiveBg: '#ffc4d4',
            btnActiveText: '#2b2b2b',
            tableHead: '#222222',
            tableHover: 'rgba(255, 196, 212, 0.12)',
            shadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
            cardBg: '#1f1f1f',
            badgeBg: 'rgba(255, 196, 212, 0.15)',
            menuBg: '#1f1f1f',
            menuText: '#ffffff',
            inputBg: 'rgba(0, 0, 0, 0.35)',
            overlayBg: 'rgba(0, 0, 0, 0.72)',
            v2Bg0: '#2b2b2b',
            v2Bg1: '#1f1f1f',
            v2Bg2: 'rgba(255, 196, 212, 0.08)',
            v2SidebarBg: '#1f1f1f',
            v2Accent: '#ffc4d4',
            v2Accent2: '#ffd9e4',
            v2OnAccent: '#2b2b2b',
        },
        retro: {
            colorScheme: 'light',
            uiColor: '#8d7b6f',
            bgNav: '#e6e2d3',
            bgPanel: '#e6e2d3',
            dialogBg: '#eae5d8',
            border: '#bfb29e',
            textMain: '#5e4b35',
            textSub: '#7c6d5a',
            btnBg: '#d6ccbc',
            btnHover: '#cbbba8',
            btnActiveBg: '#8d7b6f',
            btnActiveText: '#fdfaf5',
            tableHead: '#efebe4',
            tableHover: '#f0ebe0',
            shadow: 'rgba(0, 0, 0, 0.12)',
            cardBg: '#fffef9',
            badgeBg: '#efebe4',
            menuBg: '#fffef9',
            menuText: '#5e4b35',
            inputBg: 'rgba(255, 255, 255, 0.65)',
            overlayBg: 'rgba(94, 75, 53, 0.4)',
            v2Bg0: '#e6e2d3',
            v2Bg1: '#fffef9',
            v2Bg2: '#d6ccbc',
            v2SidebarBg: '#dfd9c7',
            v2Accent: '#8d7b6f',
            v2Accent2: '#736257',
            v2OnAccent: '#fdfaf5',
        },
        dark: {
            colorScheme: 'dark',
            uiColor: '#7c6ff2',
            bgNav: 'rgba(30, 30, 34, 0.96)',
            bgPanel: 'rgba(24, 24, 28, 0.96)',
            dialogBg: '#1b1b1f',
            border: '#444852',
            textMain: '#f5f5f7',
            textSub: '#b4b8c4',
            btnBg: '#32353d',
            btnHover: '#424652',
            btnActiveBg: '#6a5acd',
            btnActiveText: '#ffffff',
            tableHead: 'rgba(38, 40, 46, 0.95)',
            tableHover: 'rgba(255, 255, 255, 0.06)',
            shadow: 'rgba(0, 0, 0, 0.55)',
            cardBg: 'rgba(34, 36, 42, 0.95)',
            badgeBg: '#3a3f4b',
            menuBg: '#26282e',
            menuText: '#f5f5f7',
            inputBg: 'rgba(15, 16, 20, 0.75)',
            overlayBg: 'rgba(0, 0, 0, 0.72)',
            v2Bg0: '#1f2428',
            v2Bg1: '#24292e',
            v2Bg2: '#2d343b',
            v2SidebarBg: '#1b1f23',
            v2Accent: '#7c6ff2',
            v2Accent2: '#6a5acd',
            v2OnAccent: '#ffffff',
        },
        modern: {
            colorScheme: 'light',
            uiColor: '#0d6efd',
            bgNav: '#ffffff',
            bgPanel: '#f8f9fa',
            dialogBg: '#ffffff',
            border: '#dee2e6',
            textMain: '#212529',
            textSub: '#6c757d',
            btnBg: '#e9ecef',
            btnHover: '#dee2e6',
            btnActiveBg: '#0d6efd',
            btnActiveText: '#ffffff',
            tableHead: '#f1f3f5',
            tableHover: '#e9ecef',
            shadow: 'rgba(0, 0, 0, 0.1)',
            cardBg: '#ffffff',
            badgeBg: '#f1f3f5',
            menuBg: '#ffffff',
            menuText: '#212529',
            inputBg: '#ffffff',
            overlayBg: 'rgba(0, 0, 0, 0.32)',
            v2Bg0: '#f8f9fa',
            v2Bg1: '#ffffff',
            v2Bg2: '#e9ecef',
            v2SidebarBg: '#f1f3f5',
            v2Accent: '#0d6efd',
            v2Accent2: '#0b5ed7',
            v2OnAccent: '#ffffff',
        },
        forest: {
            colorScheme: 'light',
            uiColor: '#2e7d32',
            bgNav: '#e8f5e9',
            bgPanel: '#eef7ef',
            dialogBg: '#f1f8f2',
            border: '#a5d6a7',
            textMain: '#233325',
            textSub: '#4e6651',
            btnBg: '#c8e6c9',
            btnHover: '#a5d6a7',
            btnActiveBg: '#2e7d32',
            btnActiveText: '#ffffff',
            tableHead: '#dcedc8',
            tableHover: '#e6f4e8',
            shadow: 'rgba(27, 94, 32, 0.12)',
            cardBg: '#ffffff',
            badgeBg: '#dcedc8',
            menuBg: '#ffffff',
            menuText: '#1b5e20',
            inputBg: 'rgba(255, 255, 255, 0.85)',
            overlayBg: 'rgba(27, 94, 32, 0.22)',
            v2Bg0: '#e8f5e9',
            v2Bg1: '#ffffff',
            v2Bg2: '#c8e6c9',
            v2SidebarBg: '#dff0e1',
            v2Accent: '#2e7d32',
            v2Accent2: '#1b5e20',
            v2OnAccent: '#ffffff',
        },
        ocean: {
            colorScheme: 'light',
            uiColor: '#0284c7',
            bgNav: '#f0f9ff',
            bgPanel: '#f0f9ff',
            dialogBg: '#f4fbff',
            border: '#bae6fd',
            textMain: '#1e293b',
            textSub: '#475569',
            btnBg: '#e0f2fe',
            btnHover: '#bae6fd',
            btnActiveBg: '#0ea5e9',
            btnActiveText: '#ffffff',
            tableHead: '#e0f2fe',
            tableHover: '#e8f6ff',
            shadow: 'rgba(3, 105, 161, 0.14)',
            cardBg: '#ffffff',
            badgeBg: '#e0f2fe',
            menuBg: '#ffffff',
            menuText: '#0369a1',
            inputBg: 'rgba(255, 255, 255, 0.9)',
            overlayBg: 'rgba(3, 105, 161, 0.2)',
            v2Bg0: '#f0f9ff',
            v2Bg1: '#ffffff',
            v2Bg2: '#e0f2fe',
            v2SidebarBg: '#e6f4fe',
            v2Accent: '#0ea5e9',
            v2Accent2: '#0284c7',
            v2OnAccent: '#ffffff',
        },
        cyber: {
            colorScheme: 'dark',
            uiColor: '#00ffcc',
            bgNav: '#08080c',
            bgPanel: '#0c0c12',
            dialogBg: '#0d0d14',
            border: 'rgba(0, 255, 204, 0.45)',
            textMain: '#00ffcc',
            textSub: '#f472b6',
            btnBg: '#191924',
            btnHover: '#262638',
            btnActiveBg: '#d946ef',
            btnActiveText: '#ffffff',
            tableHead: '#12121b',
            tableHover: '#1d1d2b',
            shadow: '0 0 14px rgba(0, 255, 204, 0.25)',
            cardBg: '#0a0a10',
            badgeBg: '#1f1f2e',
            menuBg: '#11111a',
            menuText: '#00ffcc',
            inputBg: '#141420',
            overlayBg: 'rgba(0, 0, 0, 0.84)',
            v2Bg0: '#0a0a10',
            v2Bg1: '#12121c',
            v2Bg2: '#1b1b29',
            v2SidebarBg: '#08080e',
            v2Accent: '#00ffcc',
            v2Accent2: '#d946ef',
            v2OnAccent: '#09090d',
        },
        sakura: {
            colorScheme: 'light',
            uiColor: '#c06084',
            bgNav: '#fff9fb',
            bgPanel: '#fff9fb',
            dialogBg: '#fffafc',
            border: '#f0d4df',
            textMain: '#3a2c32',
            textSub: '#7a5e69',
            btnBg: '#fff0f5',
            btnHover: '#f8deea',
            btnActiveBg: '#e090ad',
            btnActiveText: '#ffffff',
            tableHead: '#fff0f5',
            tableHover: '#fff4f8',
            shadow: 'rgba(168, 88, 118, 0.12)',
            cardBg: '#ffffff',
            badgeBg: '#fff0f5',
            menuBg: '#ffffff',
            menuText: '#a85876',
            inputBg: '#ffffff',
            overlayBg: 'rgba(168, 88, 118, 0.18)',
            v2Bg0: '#fff9fb',
            v2Bg1: '#ffffff',
            v2Bg2: '#fff0f5',
            v2SidebarBg: '#fdf2f6',
            v2Accent: '#e090ad',
            v2Accent2: '#c06084',
            v2OnAccent: '#ffffff',
        },
        aurora: {
            colorScheme: 'dark',
            uiColor: '#38bdf8',
            bgNav: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.94))',
            bgPanel: 'linear-gradient(180deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.95) 100%)',
            dialogBg: '#0f172a',
            border: 'rgba(56, 189, 248, 0.5)',
            textMain: '#f8fafc',
            textSub: '#cbd5e1',
            btnBg: 'linear-gradient(135deg, rgba(56, 189, 248, 0.16), rgba(168, 85, 247, 0.16))',
            btnHover: 'linear-gradient(135deg, rgba(56, 189, 248, 0.28), rgba(168, 85, 247, 0.28))',
            btnActiveBg: 'linear-gradient(135deg, #38bdf8, #a855f7)',
            btnActiveText: '#ffffff',
            tableHead: 'rgba(30, 41, 59, 0.85)',
            tableHover: 'rgba(56, 189, 248, 0.1)',
            shadow: '0 8px 32px rgba(56, 189, 248, 0.18), 0 4px 16px rgba(168, 85, 247, 0.12)',
            cardBg: 'rgba(24, 34, 52, 0.96)',
            badgeBg: 'rgba(56, 189, 248, 0.2)',
            menuBg: '#1e293b',
            menuText: '#e2e8f0',
            inputBg: 'rgba(15, 23, 42, 0.72)',
            overlayBg: 'rgba(15, 23, 42, 0.78)',
            v2Bg0: '#0f172a',
            v2Bg1: '#1e293b',
            v2Bg2: '#273549',
            v2SidebarBg: '#0b1220',
            v2Accent: '#38bdf8',
            v2Accent2: '#a855f7',
            v2OnAccent: '#0f172a',
        },
        sunset: {
            colorScheme: 'light',
            uiColor: '#ea580c',
            bgNav: 'linear-gradient(135deg, #fffaf0 0%, #fff9e6 50%, #fff5fa 100%)',
            bgPanel: 'linear-gradient(180deg, #fffcf5 0%, #fffafa 100%)',
            dialogBg: '#fffbf0',
            border: 'rgba(251, 146, 60, 0.75)',
            textMain: '#7c3f2c',
            textSub: '#b86245',
            btnBg: 'linear-gradient(135deg, rgba(251, 146, 60, 0.14), rgba(244, 114, 182, 0.14))',
            btnHover: 'linear-gradient(135deg, rgba(251, 146, 60, 0.24), rgba(244, 114, 182, 0.24))',
            btnActiveBg: 'linear-gradient(135deg, #fb923c, #f472b6)',
            btnActiveText: '#ffffff',
            tableHead: 'rgba(251, 191, 36, 0.12)',
            tableHover: 'rgba(251, 146, 60, 0.08)',
            shadow: '0 8px 32px rgba(251, 146, 60, 0.16), 0 4px 16px rgba(244, 114, 182, 0.1)',
            cardBg: '#fffdf9',
            badgeBg: '#fff3e6',
            menuBg: '#ffffff',
            menuText: '#7c3f2c',
            inputBg: '#ffffff',
            overlayBg: 'rgba(124, 45, 18, 0.2)',
            v2Bg0: '#fffaf0',
            v2Bg1: '#fffdf9',
            v2Bg2: '#ffedd5',
            v2SidebarBg: '#fff5e6',
            v2Accent: '#fb923c',
            v2Accent2: '#f472b6',
            v2OnAccent: '#ffffff',
        },
        starship: {
            colorScheme: 'dark',
            uiColor: '#818cf8',
            bgNav: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #1e1b4b 100%)',
            bgPanel: 'linear-gradient(180deg, rgba(25, 22, 64, 0.98) 0%, rgba(42, 38, 108, 0.96) 100%)',
            dialogBg: '#141236',
            border: 'rgba(199, 210, 254, 0.5)',
            textMain: '#f8fafc',
            textSub: '#c7d2fe',
            btnBg: 'linear-gradient(135deg, rgba(99, 102, 241, 0.22), rgba(236, 72, 153, 0.16))',
            btnHover: 'linear-gradient(135deg, rgba(99, 102, 241, 0.34), rgba(236, 72, 153, 0.26))',
            btnActiveBg: 'linear-gradient(135deg, #6366f1, #ec4899, #22d3ee)',
            btnActiveText: '#ffffff',
            tableHead: 'rgba(49, 46, 129, 0.65)',
            tableHover: 'rgba(99, 102, 241, 0.15)',
            shadow: '0 8px 36px rgba(99, 102, 241, 0.22), 0 4px 18px rgba(236, 72, 153, 0.12)',
            cardBg: 'rgba(30, 27, 75, 0.96)',
            badgeBg: 'rgba(99, 102, 241, 0.24)',
            menuBg: '#1e1b4b',
            menuText: '#e0e7ff',
            inputBg: 'rgba(15, 13, 42, 0.72)',
            overlayBg: 'rgba(10, 8, 28, 0.82)',
            v2Bg0: '#16143b',
            v2Bg1: '#1e1b4b',
            v2Bg2: '#2c2869',
            v2SidebarBg: '#110f30',
            v2Accent: '#818cf8',
            v2Accent2: '#ec4899',
            v2OnAccent: '#ffffff',
        },
        sky: {
            colorScheme: 'light',
            uiColor: '#3b82f6',
            bgNav: 'linear-gradient(135deg, rgba(224, 242, 254, 0.96), rgba(238, 242, 255, 0.96))',
            bgPanel: 'linear-gradient(180deg, rgba(240, 249, 255, 0.97) 0%, rgba(230, 240, 255, 0.95) 100%)',
            dialogBg: '#f0f9ff',
            border: 'rgba(56, 189, 248, 0.58)',
            textMain: '#0f172a',
            textSub: '#475569',
            btnBg: 'linear-gradient(135deg, rgba(56, 189, 248, 0.16), rgba(129, 140, 248, 0.16))',
            btnHover: 'linear-gradient(135deg, rgba(56, 189, 248, 0.26), rgba(129, 140, 248, 0.26))',
            btnActiveBg: 'linear-gradient(135deg, #38bdf8, #818cf8)',
            btnActiveText: '#ffffff',
            tableHead: 'rgba(224, 242, 254, 0.8)',
            tableHover: 'rgba(56, 189, 248, 0.1)',
            shadow: '0 8px 28px rgba(56, 189, 248, 0.16), 0 4px 14px rgba(129, 140, 248, 0.1)',
            cardBg: 'rgba(255, 255, 255, 0.95)',
            badgeBg: 'rgba(56, 189, 248, 0.2)',
            menuBg: '#f0f9ff',
            menuText: '#0f172a',
            inputBg: '#ffffff',
            overlayBg: 'rgba(15, 23, 42, 0.2)',
            v2Bg0: '#f0f9ff',
            v2Bg1: '#ffffff',
            v2Bg2: '#e0f2fe',
            v2SidebarBg: '#e8f3fe',
            v2Accent: '#38bdf8',
            v2Accent2: '#818cf8',
            v2OnAccent: '#ffffff',
        },
    };

    const DEFAULT_ACTION_ORDER = [
        'acu-btn-open-db',
        'acu-btn-open-visualizer',
        'acu-btn-manual-update',
        'acu-btn-settings',
        'acu-btn-toggle',
    ];

    const DASHBOARD_SLOT_IDS = [
        'slot_1_1', 'slot_1_2',
        'slot_2_1', 'slot_2_2',
        'slot_3_1', 'slot_3_2',
        'slot_4_1', 'slot_4_2',
        'slot_5_1', 'slot_5_2',
        'slot_6_1', 'slot_6_2',
    ];

    Object.assign(exports, { SCRIPT_ID, SCRIPT_VERSION, INSTANCE_KEY, EVENT_NS, TAB_DASHBOARD, STORAGE_KEYS, DEFAULT_CONFIG, THEMES, FONTS, HIGHLIGHT_COLORS, THEME_VARS, DEFAULT_ACTION_ORDER, DASHBOARD_SLOT_IDS });
  },
  './utils.js': function (exports, __require) {
    /**
     * 通用工具函数：XSS 转义、颜色解析、图标匹配、节流防抖
     */

    const { HIGHLIGHT_COLORS } = __require('./constants.js');

    const HTML_ESCAPE_MAP = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    };

    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value).replace(/[&<>"']/g, ch => HTML_ESCAPE_MAP[ch]);
    }

    function escapeAttr(value) {
        return escapeHtml(value).replace(/`/g, '&#96;');
    }

    function normalizeCellValue(cell) {
        if (cell === null || cell === undefined) return '';
        return String(cell);
    }

    function deepClone(obj) {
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

    function clamp(val, min, max) {
        const n = Number(val);
        if (!Number.isFinite(n)) return min;
        return Math.min(max, Math.max(min, n));
    }

    function resolveColor(rawValue, fallbackKey = 'orange') {
        if (rawValue && HIGHLIGHT_COLORS[rawValue]) {
            return HIGHLIGHT_COLORS[rawValue];
        }
        if (typeof rawValue === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawValue.trim())) {
            const hex = rawValue.trim();
            return { main: hex, bg: `${hex}1f` };
        }
        return HIGHLIGHT_COLORS[fallbackKey] || HIGHLIGHT_COLORS.orange;
    }

    function resolveTitleColor(config) {
        if (!config || !config.customTitleColor) return 'var(--acu-text-main)';
        return resolveColor(config.titleColor, 'orange').main;
    }

    /**
     * 按具体语义优先匹配 Font Awesome 6 Free 图标，完整适配《人物日记表》14 表与通用模板
     */
    function getIconForTableName(name) {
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

    function debounce(fn, delay = 150) {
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

    function rafThrottle(fn) {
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

    function isOptionTableName(name) {
        return typeof name === 'string' && name.includes('选项');
    }

    Object.assign(exports, { escapeHtml, escapeAttr, normalizeCellValue, deepClone, clamp, resolveColor, resolveTitleColor, getIconForTableName, debounce, rafThrottle, isOptionTableName });
  },
  './host.js': function (exports, __require) {
    /**
     * 酒馆宿主窗口穿透、jQuery/DOM 上下文与 龙血玄黄·数据库 2.2+ API 桥接
     */

    let cachedHost = null;

    /**
     * 层层向上穿透到最外层可访问的 SillyTavern 主窗口（兼容顶层直接执行与 TavernHelper iframe 沙箱）
     */
    function resolveHost(forceRefresh = false) {
        if (!forceRefresh && cachedHost) return cachedHost;
        if (typeof window === 'undefined') {
            return { window: null, document: null };
        }

        let current = window;
        let outermost = { window, document: window.document };

        while (current) {
            try {
                const doc = current.document;
                if (!doc || !doc.body) break;
                outermost = { window: current, document: doc };
                const parent = current.parent;
                if (!parent || parent === current) break;
                current = parent;
            } catch {
                break;
            }
        }

        cachedHost = outermost;
        return cachedHost;
    }

    function resetHostCacheForTests() {
        cachedHost = null;
    }

    function getHostWindow() {
        return resolveHost().window;
    }

    function getHostDocument() {
        return resolveHost().document;
    }

    /**
     * 始终优先使用宿主主窗口的 jQuery，防止在 TavernHelper iframe 内查询到空 iframe DOM
     */
    function getJQ() {
        const hostWin = getHostWindow();
        if (hostWin && hostWin.jQuery) return hostWin.jQuery;
        if (typeof window !== 'undefined' && window.jQuery) return window.jQuery;
        return null;
    }

    function getDB() {
        const hostWin = getHostWindow();
        return (hostWin && hostWin.AutoCardUpdaterAPI)
            || (typeof window !== 'undefined' && window.AutoCardUpdaterAPI)
            || null;
    }

    function getDBv2() {
        const hostWin = getHostWindow();
        return (hostWin && hostWin.AutoCardUpdaterV2API)
            || (typeof window !== 'undefined' && window.AutoCardUpdaterV2API)
            || null;
    }

    function showToast(type, message, title = '') {
        try {
            const hostWin = getHostWindow();
            const toastr = (hostWin && hostWin.toastr) || (typeof window !== 'undefined' && window.toastr);
            if (toastr && typeof toastr[type] === 'function') {
                if (title) toastr[type](message, title);
                else toastr[type](message);
                return;
            }
        } catch {
            // fallback to console
        }
        const level = type === 'error' ? 'error' : type === 'warning' ? 'warn' : 'info';
        console[level](`[ACU-FE] ${title ? `${title}: ` : ''}${message}`);
    }

    /**
     * 获取当前聊天 + 角色 + 隔离槽身份键（2.2+ getTableHistoryContext）
     * 用于切换聊天时自动重置 Diff 快照、多选状态与选项隐藏标记
     */
    function getHistoryContextKey() {
        const api = getDB();
        try {
            if (api && typeof api.getTableHistoryContext === 'function') {
                const ctx = api.getTableHistoryContext();
                if (ctx && typeof ctx === 'object') {
                    return `${ctx.chatId ?? ''}::${ctx.characterId ?? ''}::${ctx.groupId ?? ''}::${ctx.isolationKey ?? ''}`;
                }
            }
        } catch {
            // ignore and fall back
        }
        return 'default';
    }

    function isFillInProgress() {
        const api = getDB();
        try {
            return Boolean(api && typeof api.isTableFillInProgress === 'function' && api.isTableFillInProgress());
        } catch {
            return false;
        }
    }

    /**
     * 优先打开 2.2+ Vue 新 UI 主界面，降级兼容旧版 openSettings
     */
    async function openDatabaseHome() {
        const v2 = getDBv2();
        if (v2 && typeof v2.open === 'function') {
            try {
                const ok = await v2.open();
                if (ok !== false) return true;
            } catch (err) {
                console.warn('[ACU-FE] AutoCardUpdaterV2API.open 失败，尝试回退:', err);
            }
        }
        const api = getDB();
        if (api && typeof api.openSettings === 'function') {
            try {
                return (await api.openSettings()) !== false;
            } catch (err) {
                console.error('[ACU-FE] openSettings 失败:', err);
            }
        }
        showToast('error', '无法调用数据库设置接口，请确认龙血玄黄·数据库已启用');
        return false;
    }

    /**
     * 优先打开 2.2+ V2 可视化表格编辑器，降级兼容旧版 openVisualizer
     */
    async function openDatabaseVisualizer() {
        const v2 = getDBv2();
        if (v2 && typeof v2.openVisualizer === 'function') {
            try {
                const ok = await v2.openVisualizer();
                if (ok !== false) return true;
            } catch (err) {
                console.warn('[ACU-FE] AutoCardUpdaterV2API.openVisualizer 失败，尝试回退:', err);
            }
        }
        const api = getDB();
        if (api && typeof api.openVisualizer === 'function') {
            try {
                return (await api.openVisualizer()) !== false;
            } catch (err) {
                console.error('[ACU-FE] openVisualizer 失败:', err);
            }
        }
        showToast('error', '无法调用数据库表格编辑器接口');
        return false;
    }

    async function triggerManualUpdate() {
        const api = getDB();
        if (!api || typeof api.manualUpdate !== 'function') {
            showToast('error', '无法调用数据库手动更新接口');
            return false;
        }
        if (isFillInProgress()) {
            showToast('info', '数据库正在填表更新中，请稍候');
            return false;
        }
        try {
            return await api.manualUpdate();
        } catch (err) {
            console.error('[ACU-FE] manualUpdate 失败:', err);
            showToast('error', '手动更新调用异常');
            return false;
        }
    }

    function fillOrSendOptionText(text, autoSend = false) {
        const doc = getHostDocument();
        if (!doc) return false;
        const ta = doc.getElementById('send_textarea');
        if (!ta) return false;

        const current = ta.value || '';
        const sep = current && !/\s$/.test(current) ? '\n' : '';
        ta.value = current + sep + text;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true }));

        if (autoSend) {
            const sendBtn = doc.getElementById('send_but');
            if (sendBtn) sendBtn.click();
        } else {
            ta.focus();
        }
        return true;
    }

    Object.assign(exports, { resolveHost, resetHostCacheForTests, getHostWindow, getHostDocument, getJQ, getDB, getDBv2, showToast, getHistoryContextKey, isFillInProgress, openDatabaseHome, openDatabaseVisualizer, triggerManualUpdate, fillOrSendOptionText });
  },
  './storage.js': function (exports, __require) {
    /**
     * 轻量缓存的本地存储层 + 上下文隔离的内存 Diff 快照仓库
     * 彻底消除每次渲染/滚动/Mutation 都重复 JSON.parse(localStorage) 与 5MB 快照撑爆配额的问题
     */

    const { DEFAULT_CONFIG, STORAGE_KEYS } = __require('./constants.js');
    const { getHostWindow } = __require('./host.js');
    const { deepClone } = __require('./utils.js');

    const memCache = new Map();
    const snapshotByContext = new Map();
    const MAX_SNAPSHOT_CONTEXTS = 8;

    function getStorageBackend() {
        try {
            const hostWin = getHostWindow();
            if (hostWin && hostWin.localStorage) return hostWin.localStorage;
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

    function readRaw(key) {
        if (memCache.has(key)) return memCache.get(key);
        const store = getStorageBackend();
        if (!store) return undefined;
        try {
            const raw = store.getItem(key);
            memCache.set(key, raw);
            return raw;
        } catch {
            return undefined;
        }
    }

    function writeRaw(key, rawValue) {
        memCache.set(key, rawValue);
        const store = getStorageBackend();
        if (!store) return;
        try {
            if (rawValue === null || rawValue === undefined) {
                store.removeItem(key);
            } else {
                store.setItem(key, String(rawValue));
            }
        } catch (err) {
            console.warn(`[ACU-FE] localStorage 写入失败 (${key}):`, err);
        }
    }

    function readJson(key, fallback) {
        const raw = readRaw(key);
        if (raw === null || raw === undefined || raw === '') return deepClone(fallback);
        try {
            const parsed = JSON.parse(raw);
            return parsed === null || parsed === undefined ? deepClone(fallback) : parsed;
        } catch {
            return deepClone(fallback);
        }
    }

    function writeJson(key, value) {
        try {
            writeRaw(key, JSON.stringify(value));
        } catch (err) {
            console.warn(`[ACU-FE] JSON 序列化失败 (${key}):`, err);
        }
    }

    function clearStorageCacheForTests() {
        memCache.clear();
        snapshotByContext.clear();
    }

    function getConfig() {
        const hostWin = getHostWindow();
        const isNarrow = hostWin && typeof hostWin.innerWidth === 'number' && hostWin.innerWidth <= 768;
        const saved = readJson(STORAGE_KEYS.UI_CONFIG, null);
        const base = {
            ...DEFAULT_CONFIG,
            gridColumns: isNarrow ? 4 : DEFAULT_CONFIG.gridColumns,
        };
        if (!saved || typeof saved !== 'object') return base;
        return { ...base, ...saved };
    }

    function saveConfig(patch) {
        const merged = { ...getConfig(), ...(patch || {}) };
        writeJson(STORAGE_KEYS.UI_CONFIG, merged);
        return merged;
    }

    function getActiveTabState() {
        return readJson(STORAGE_KEYS.ACTIVE_TAB, null);
    }

    function saveActiveTabState(tabName) {
        writeJson(STORAGE_KEYS.ACTIVE_TAB, tabName ?? null);
    }

    function getSavedTableOrder() {
        const val = readJson(STORAGE_KEYS.TABLE_ORDER, null);
        return Array.isArray(val) ? val : null;
    }

    function saveTableOrder(orderList) {
        writeJson(STORAGE_KEYS.TABLE_ORDER, Array.isArray(orderList) ? orderList : []);
    }

    function getSavedActionOrder() {
        const val = readJson(STORAGE_KEYS.ACTION_ORDER, null);
        return Array.isArray(val) ? val : null;
    }

    function saveActionOrder(orderList) {
        writeJson(STORAGE_KEYS.ACTION_ORDER, Array.isArray(orderList) ? orderList : []);
    }

    function getTableHeights() {
        const val = readJson(STORAGE_KEYS.TABLE_HEIGHTS, {});
        return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
    }

    function saveTableHeights(map) {
        writeJson(STORAGE_KEYS.TABLE_HEIGHTS, map || {});
    }

    function getTableStyles() {
        const val = readJson(STORAGE_KEYS.TABLE_STYLES, {});
        return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
    }

    function saveTableStyles(map) {
        writeJson(STORAGE_KEYS.TABLE_STYLES, map || {});
    }

    function getReverseOrderTables() {
        const val = readJson(STORAGE_KEYS.REVERSE_TABLES, []);
        return Array.isArray(val) ? val : [];
    }

    function saveReverseOrderTables(list) {
        writeJson(STORAGE_KEYS.REVERSE_TABLES, Array.isArray(list) ? list : []);
    }

    function getHiddenTables() {
        const val = readJson(STORAGE_KEYS.HIDDEN_TABLES, []);
        return Array.isArray(val) ? val : [];
    }

    function saveHiddenTables(list) {
        writeJson(STORAGE_KEYS.HIDDEN_TABLES, Array.isArray(list) ? list : []);
    }

    function getDashConfig() {
        const val = readJson(STORAGE_KEYS.DASH_CONFIG, {});
        return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
    }

    function saveDashConfig(cfg) {
        writeJson(STORAGE_KEYS.DASH_CONFIG, cfg || {});
    }

    function getUiCollapsed() {
        return readRaw(STORAGE_KEYS.UI_COLLAPSE) === 'true';
    }

    function saveUiCollapsed(collapsed) {
        writeRaw(STORAGE_KEYS.UI_COLLAPSE, collapsed ? 'true' : 'false');
    }

    function getOptCollapsed() {
        return readRaw(STORAGE_KEYS.OPT_COLLAPSE) === 'true';
    }

    function saveOptCollapsed(collapsed) {
        writeRaw(STORAGE_KEYS.OPT_COLLAPSE, collapsed ? 'true' : 'false');
    }

    function getDashEmbCollapsed() {
        const raw = readRaw(STORAGE_KEYS.DASH_EMB_COLLAPSE);
        // 默认收起，保持旧版习惯；若用户展开过则记忆
        return raw === null || raw === undefined ? true : raw === 'true';
    }

    function saveDashEmbCollapsed(collapsed) {
        writeRaw(STORAGE_KEYS.DASH_EMB_COLLAPSE, collapsed ? 'true' : 'false');
    }

    /**
     * 内存级作用域快照：按 (chatId, characterId, groupId, isolationKey) 隔离
     */
    function loadContextSnapshot(contextKey) {
        return snapshotByContext.get(contextKey) || null;
    }

    function saveContextSnapshot(contextKey, rawTableData) {
        if (!contextKey || !rawTableData) return;
        if (snapshotByContext.has(contextKey)) {
            snapshotByContext.delete(contextKey);
        }
        snapshotByContext.set(contextKey, deepClone(rawTableData));
        while (snapshotByContext.size > MAX_SNAPSHOT_CONTEXTS) {
            const oldestKey = snapshotByContext.keys().next().value;
            snapshotByContext.delete(oldestKey);
        }
    }

    Object.assign(exports, { clearStorageCacheForTests, getConfig, saveConfig, getActiveTabState, saveActiveTabState, getSavedTableOrder, saveTableOrder, getSavedActionOrder, saveActionOrder, getTableHeights, saveTableHeights, getTableStyles, saveTableStyles, getReverseOrderTables, saveReverseOrderTables, getHiddenTables, saveHiddenTables, getDashConfig, saveDashConfig, getUiCollapsed, saveUiCollapsed, getOptCollapsed, saveOptCollapsed, getDashEmbCollapsed, saveDashEmbCollapsed, loadContextSnapshot, saveContextSnapshot });
  },
  './data.js': function (exports, __require) {
    /**
     * 数据规范化、orderNo 严格排序、隐藏列过滤、2.2+ 表锁读取、row_id Diff 与安全 CRUD 服务
     */

    const { deepClone, normalizeCellValue } = __require('./utils.js');

    /**
     * 安全读取数据库快照（始终深拷贝，绝不原地篡改 shujuku 内部 currentJsonTableData_ACU 引用）
     */
    function readTableDataSnapshot(api) {
        if (!api || typeof api.exportTableAsJson !== 'function') return null;
        try {
            const raw = api.exportTableAsJson();
            if (!raw || typeof raw !== 'object') return null;
            return deepClone(raw);
        } catch (err) {
            console.error('[ACU-FE] exportTableAsJson 调用失败:', err);
            return null;
        }
    }

    /**
     * 解析 DDL 中的物理列名列表（顺序与 content[0] 对齐）以支持 hiddenPhysicalColumns
     */
    function parseDdlColumnNames(ddl) {
        if (typeof ddl !== 'string' || !ddl.trim()) return [];
        const match = ddl.match(/CREATE\s+TABLE[^(]*\(([\s\S]*)\)/i);
        if (!match) return [];
        const body = match[1];
        const cols = [];
        const lines = body.split(/\r?\n/);
        for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || line.startsWith('--') || /^(PRIMARY\s+KEY|UNIQUE|FOREIGN\s+KEY|CHECK|CONSTRAINT)\b/i.test(line)) {
                continue;
            }
            const colMatch = line.match(/^[`"\[]?([A-Za-z_][A-Za-z0-9_]*)[`"\]]?\s+/);
            if (colMatch) {
                cols.push(colMatch[1]);
            }
        }
        return cols;
    }

    /**
     * 计算需要从前端隐藏的 content 列下标集合（保留 row_id 在 0 位）
     */
    function computeHiddenColIndices(sheet) {
        const hiddenSet = new Set();
        const hiddenPhysical = sheet?.sourceData?.hiddenPhysicalColumns;
        if (!Array.isArray(hiddenPhysical) || hiddenPhysical.length === 0) {
            return hiddenSet;
        }
        const headers = Array.isArray(sheet?.content?.[0]) ? sheet.content[0] : [];
        const ddlCols = parseDdlColumnNames(sheet?.sourceData?.ddl);
        const hiddenLower = new Set(hiddenPhysical.map(c => String(c || '').trim().toLowerCase()).filter(Boolean));

        for (let idx = 1; idx < headers.length; idx++) {
            const hName = String(headers[idx] ?? '').trim().toLowerCase();
            const physName = ddlCols[idx] ? String(ddlCols[idx]).trim().toLowerCase() : '';
            if (hiddenLower.has(hName) || (physName && hiddenLower.has(physName))) {
                hiddenSet.add(idx);
            }
        }
        return hiddenSet;
    }

    /**
     * 读取指定表的锁状态（兼容 2.2+ table-lock-api，失败时返回空锁集）
     * 注意：shujuku 锁契约使用 0 基数据行下标（0 = content[1]）与 0 基数据列下标（0 = content[0][1]）
     */
    function readSheetLockState(api, sheetKey) {
        const empty = { rows: new Set(), cols: new Set(), cells: new Set(), specialIndexLocked: false };
        if (!api || !sheetKey) return empty;
        try {
            const raw = typeof api.getTableLockState === 'function' ? api.getTableLockState(sheetKey) : null;
            const special = typeof api.getSpecialIndexLockEnabled === 'function'
                ? Boolean(api.getSpecialIndexLockEnabled(sheetKey))
                : false;
            if (!raw || typeof raw !== 'object') {
                return { ...empty, specialIndexLocked: special };
            }
            return {
                rows: new Set((Array.isArray(raw.rows) ? raw.rows : []).map(Number).filter(Number.isInteger)),
                cols: new Set((Array.isArray(raw.cols) ? raw.cols : []).map(Number).filter(Number.isInteger)),
                cells: new Set((Array.isArray(raw.cells) ? raw.cells : []).map(String)),
                specialIndexLocked: special,
            };
        } catch {
            return empty;
        }
    }

    function isRowLocked(table, dataRowIdx) {
        return Boolean(table?.locks?.rows?.has(dataRowIdx));
    }

    function isColLocked(table, contentColIdx) {
        if (contentColIdx < 1) return true;
        return Boolean(table?.locks?.cols?.has(contentColIdx - 1));
    }

    function isCellLocked(table, dataRowIdx, contentColIdx) {
        if (contentColIdx < 1) return true;
        if (isRowLocked(table, dataRowIdx)) return true;
        if (isColLocked(table, contentColIdx)) return true;
        return Boolean(table?.locks?.cells?.has(`${dataRowIdx}:${contentColIdx - 1}`));
    }

    function isRowDeleteBlockedByLock(table, dataRowIdx) {
        if (isRowLocked(table, dataRowIdx)) return true;
        const prefix = `${dataRowIdx}:`;
        if (table?.locks?.cells) {
            for (const key of table.locks.cells) {
                if (key.startsWith(prefix)) return true;
            }
        }
        return false;
    }

    /**
     * 将原始 shujuku JSON 规范化为按 orderNo 严格升序排列的表格集合
     */
    function processJsonData(rawJson, api = null) {
        if (!rawJson || typeof rawJson !== 'object') {
            return { tablesByName: {}, tablesByKey: {}, orderedNames: [] };
        }

        const entries = [];
        let insertionIdx = 0;

        for (const sheetKey of Object.keys(rawJson)) {
            if (!sheetKey.startsWith('sheet_')) continue;
            const sheet = rawJson[sheetKey];
            if (!sheet || typeof sheet !== 'object' || !sheet.name) continue;
            const content = Array.isArray(sheet.content) ? sheet.content : [];
            const headers = Array.isArray(content[0]) ? content[0] : [];
            const rawRows = content.slice(1).filter(r => Array.isArray(r));
            const orderNo = Number.isFinite(Number(sheet.orderNo)) ? Number(sheet.orderNo) : Number.MAX_SAFE_INTEGER;

            entries.push({
                sheetKey,
                sheet,
                headers,
                rawRows,
                orderNo,
                insertionIdx: insertionIdx++,
            });
        }

        // 严格按 orderNo 升序排列（相同或缺失时保持原序）
        entries.sort((a, b) => {
            if (a.orderNo !== b.orderNo) return a.orderNo - b.orderNo;
            return a.insertionIdx - b.insertionIdx;
        });

        const tablesByName = {};
        const tablesByKey = {};
        const orderedNames = [];

        for (const item of entries) {
            const { sheetKey, sheet, headers, rawRows, orderNo } = item;
            const hiddenColIndices = computeHiddenColIndices(sheet);
            const visibleColIndices = [];
            for (let c = 1; c < headers.length; c++) {
                if (!hiddenColIndices.has(c)) visibleColIndices.push(c);
            }

            const rows = rawRows.map((cells, dataRowIdx) => ({
                rowId: normalizeCellValue(cells[0]).trim() || `__idx_${dataRowIdx}`,
                rawRowId: cells[0],
                dataRowIdx,
                apiRowIndex: dataRowIdx + 1,
                cells,
            }));

            const tableObj = {
                key: sheetKey,
                uid: sheet.uid || sheetKey,
                name: String(sheet.name),
                orderNo,
                headers,
                rows,
                rawRows,
                visibleColIndices,
                hiddenColIndices,
                locks: readSheetLockState(api, sheetKey),
                sourceData: sheet.sourceData || {},
            };

            tablesByName[tableObj.name] = tableObj;
            tablesByKey[sheetKey] = tableObj;
            orderedNames.push(tableObj.name);
        }

        return { tablesByName, tablesByKey, orderedNames };
    }

    /**
     * 基于稳定 row_id（而非易漂移的数组下标）计算前后两次快照的差异集合
     */
    function computeDiffMap(prevRaw, currentRaw) {
        const diffSet = new Set();
        if (!prevRaw || !currentRaw || typeof prevRaw !== 'object' || typeof currentRaw !== 'object') {
            return diffSet;
        }

        // 为旧快照建立 name -> sheet 回退索引（兼容 sheetKey 重分配场景）
        const prevByName = new Map();
        for (const k of Object.keys(prevRaw)) {
            if (k.startsWith('sheet_') && prevRaw[k]?.name) {
                prevByName.set(prevRaw[k].name, prevRaw[k]);
            }
        }

        for (const sheetKey of Object.keys(currentRaw)) {
            if (!sheetKey.startsWith('sheet_')) continue;
            const newSheet = currentRaw[sheetKey];
            if (!newSheet || !newSheet.name || !Array.isArray(newSheet.content)) continue;

            const oldSheet = prevRaw[sheetKey] || prevByName.get(newSheet.name);
            const newHeaders = Array.isArray(newSheet.content[0]) ? newSheet.content[0] : [];
            const newRows = newSheet.content.slice(1);

            if (!oldSheet || !Array.isArray(oldSheet.content)) {
                newRows.forEach((row, idx) => {
                    if (!Array.isArray(row)) return;
                    const rowId = normalizeCellValue(row[0]).trim() || `__idx_${idx}`;
                    diffSet.add(`${sheetKey}::row::${rowId}`);
                });
                continue;
            }

            const oldHeaders = Array.isArray(oldSheet.content[0]) ? oldSheet.content[0] : [];
            const oldHeaderIndexMap = new Map();
            oldHeaders.forEach((h, i) => {
                if (i > 0 && h !== undefined && h !== null) {
                    oldHeaderIndexMap.set(String(h), i);
                }
            });

            const oldRowById = new Map();
            oldSheet.content.slice(1).forEach((row, idx) => {
                if (!Array.isArray(row)) return;
                const rid = normalizeCellValue(row[0]).trim() || `__idx_${idx}`;
                oldRowById.set(rid, row);
            });

            newRows.forEach((row, idx) => {
                if (!Array.isArray(row)) return;
                const rid = normalizeCellValue(row[0]).trim() || `__idx_${idx}`;
                const oldRow = oldRowById.get(rid);
                if (!oldRow) {
                    diffSet.add(`${sheetKey}::row::${rid}`);
                    return;
                }
                for (let cIdx = 1; cIdx < row.length; cIdx++) {
                    const headerName = newHeaders[cIdx] !== undefined && newHeaders[cIdx] !== null
                        ? String(newHeaders[cIdx])
                        : null;
                    const oldColIdx = headerName && oldHeaderIndexMap.has(headerName)
                        ? oldHeaderIndexMap.get(headerName)
                        : cIdx;
                    if (normalizeCellValue(row[cIdx]) !== normalizeCellValue(oldRow[oldColIdx])) {
                        diffSet.add(`${sheetKey}::cell::${rid}::${cIdx}`);
                    }
                }
            });
        }

        return diffSet;
    }

    /**
     * 2.2+ 安全 CRUD 服务：
     * - 全量适配 SQLite + V2 增量存储帧，绝不误退回破坏性的 importTableAsJson 全量覆盖
     * - 使用 awaitFrontendReadback: false 消除 800ms 人工卡顿
     * - 批量删除使用 skipNotify + skipRefresh，最后统一 refreshDataAndWorldbook 一次
     */
    const crudService = {
        async updateCell(api, { table, tableName, dataRowIdx, contentColIdx, headerName, newValue }) {
            if (!api || typeof api.updateCell !== 'function') {
                return { ok: false, reason: 'api_unavailable', message: '数据库 updateCell 接口不可用' };
            }
            if (table && isCellLocked(table, dataRowIdx, contentColIdx)) {
                return { ok: false, reason: 'locked', message: '该单元格或所在行/列已被锁定，请先解锁后再编辑' };
            }

            const colIdentifier = headerName || contentColIdx;
            try {
                const ok = await api.updateCell({
                    tableName,
                    rowIndex: dataRowIdx + 1,
                    colIdentifier,
                    value: newValue,
                    awaitFrontendReadback: false,
                });
                if (ok === false) {
                    return { ok: false, reason: 'rejected', message: '保存失败：可能被表锁拦截或未找到目标行' };
                }
                return { ok: true };
            } catch (err) {
                console.error('[ACU-FE] updateCell 异常:', err);
                return { ok: false, reason: 'error', message: err?.message || '保存失败' };
            }
        },

        async updateRow(api, { table, tableName, dataRowIdx, updateObj }) {
            if (!api || typeof api.updateRow !== 'function') {
                return { ok: false, reason: 'api_unavailable', message: '数据库 updateRow 接口不可用' };
            }
            if (!updateObj || Object.keys(updateObj).length === 0) {
                return { ok: true, skipped: true };
            }
            if (table && isRowLocked(table, dataRowIdx)) {
                return { ok: false, reason: 'locked', message: '该行已被行锁锁定，请先解锁后再编辑' };
            }
            if (table) {
                for (const colName of Object.keys(updateObj)) {
                    const colIdx = table.headers.indexOf(colName);
                    if (colIdx > 0 && isCellLocked(table, dataRowIdx, colIdx)) {
                        return { ok: false, reason: 'locked', message: `列「${colName}」或该单元格已被锁定，请先解锁` };
                    }
                }
            }

            try {
                const ok = await api.updateRow({
                    tableName,
                    rowIndex: dataRowIdx + 1,
                    data: updateObj,
                    awaitFrontendReadback: false,
                });
                if (ok === false) {
                    return { ok: false, reason: 'rejected', message: '整行保存失败：可能被表锁或 SQLite 约束拦截' };
                }
                return { ok: true };
            } catch (err) {
                console.error('[ACU-FE] updateRow 异常:', err);
                return { ok: false, reason: 'error', message: err?.message || '整行保存失败' };
            }
        },

        async insertRow(api, { tableName, dataObj }) {
            if (!api || typeof api.insertRow !== 'function') {
                return { ok: false, reason: 'api_unavailable', message: '数据库 insertRow 接口不可用' };
            }
            try {
                const newRowIndex = await api.insertRow({
                    tableName,
                    data: dataObj || {},
                    awaitFrontendReadback: false,
                });
                if (typeof newRowIndex !== 'number' || newRowIndex < 1) {
                    return { ok: false, reason: 'rejected', message: '新增行失败：请检查必填列或唯一约束' };
                }
                return { ok: true, rowIndex: newRowIndex };
            } catch (err) {
                console.error('[ACU-FE] insertRow 异常:', err);
                return { ok: false, reason: 'error', message: err?.message || '新增行异常' };
            }
        },

        /**
         * 基于稳定 (sheetKey, rowId) 的批量删除：
         * 每次删除前重读最新快照定位实时行号，按倒序静默删除并批末统一刷新世界书
         */
        async batchDeleteRows(api, pendingDeleteEntries) {
            if (!api || typeof api.deleteRow !== 'function') {
                return { ok: false, deleted: 0, skippedLocked: 0, failed: 0, message: '数据库 deleteRow 接口不可用' };
            }
            const entries = Array.from(pendingDeleteEntries || []);
            if (entries.length === 0) {
                return { ok: true, deleted: 0, skippedLocked: 0, failed: 0 };
            }

            // 重读最新表快照并按稳定 rowId 反查最新 1 基行号
            const freshRaw = readTableDataSnapshot(api);
            const { tablesByKey } = processJsonData(freshRaw, api);

            const bySheet = new Map();
            let skippedLocked = 0;

            for (const item of entries) {
                const table = tablesByKey[item.sheetKey];
                if (!table) continue;
                const matchedRow = table.rows.find(r => r.rowId === item.rowId);
                if (!matchedRow) continue;
                if (isRowDeleteBlockedByLock(table, matchedRow.dataRowIdx)) {
                    skippedLocked++;
                    continue;
                }
                if (!bySheet.has(table.name)) bySheet.set(table.name, []);
                bySheet.get(table.name).push(matchedRow.apiRowIndex);
            }

            let deleted = 0;
            let failed = 0;

            for (const [tableName, indices] of bySheet.entries()) {
                // 去重并按行号降序删除，避免索引前移错位
                const sortedDesc = [...new Set(indices)].sort((a, b) => b - a);
                for (const apiRowIndex of sortedDesc) {
                    try {
                        const ok = await api.deleteRow({
                            tableName,
                            rowIndex: apiRowIndex,
                            skipNotify: true,
                            skipRefresh: true,
                            awaitFrontendReadback: false,
                        });
                        if (ok !== false) deleted++;
                        else failed++;
                    } catch (err) {
                        console.error(`[ACU-FE] deleteRow 失败 (${tableName}#${apiRowIndex}):`, err);
                        failed++;
                    }
                }
            }

            if (deleted > 0 && typeof api.refreshDataAndWorldbook === 'function') {
                try {
                    await api.refreshDataAndWorldbook();
                } catch (err) {
                    console.warn('[ACU-FE] 批量删除后 refreshDataAndWorldbook 失败:', err);
                }
            }

            return {
                ok: deleted > 0 && failed === 0,
                deleted,
                skippedLocked,
                failed,
            };
        },

        toggleRowLock(api, sheetKey, dataRowIdx) {
            if (!api || typeof api.toggleTableRowLock !== 'function') return false;
            try {
                return Boolean(api.toggleTableRowLock(sheetKey, dataRowIdx));
            } catch (err) {
                console.error('[ACU-FE] toggleTableRowLock 失败:', err);
                return false;
            }
        },

        toggleCellLock(api, sheetKey, dataRowIdx, contentColIdx) {
            if (!api || typeof api.toggleTableCellLock !== 'function' || contentColIdx < 1) return false;
            try {
                return Boolean(api.toggleTableCellLock(sheetKey, dataRowIdx, contentColIdx - 1));
            } catch (err) {
                console.error('[ACU-FE] toggleTableCellLock 失败:', err);
                return false;
            }
        },
    };

    Object.assign(exports, { crudService, readTableDataSnapshot, computeHiddenColIndices, readSheetLockState, isRowLocked, isColLocked, isCellLocked, isRowDeleteBlockedByLock, processJsonData, computeDiffMap });
  },
  './styles.js': function (exports, __require) {
    /**
     * 样式系统：
     * 1. 宿主免疫 CSS（彻底解决 SillyTavern 全局 button/input 规则导致的按钮宽度错位与挤压问题）
     * 2. 所有弹窗/设置/菜单样式统一收纳，不再在打开弹窗时反复注入内联 <style>
     * 3. 按需惰性加载网络字体，不再阻塞首屏渲染
     * 4. 适配 龙血玄黄·数据库 2.2+ Vue 新 UI (#acu-app-v2 Token 契约) + 兼容旧版 popup
     */

    const { FONTS, SCRIPT_ID, THEMES, THEME_VARS } = __require('./constants.js');
    const { getHostDocument, getJQ } = __require('./host.js');
    const { resolveColor, resolveTitleColor } = __require('./utils.js');

    const STYLE_IDS = {
        MAIN: `${SCRIPT_ID}-styles`,
        FONT: `${SCRIPT_ID}-dynamic-font`,
        WEBFONT: `${SCRIPT_ID}-webfont`,
        DB_BEAUTIFY: `${SCRIPT_ID}-db-beautify`,
    };

    function buildCssVarsObject(config, extra = {}) {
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

    function cssVarsToInlineStyle(varsObj) {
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
    function buildDatabaseThemeCss(config) {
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

    function injectDatabaseStyles(config) {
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

    function applyConfigStyles(config) {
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

    function buildMainStylesText() {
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

    function installMainStyles() {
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

    function uninstallAllStyles() {
        const doc = getHostDocument();
        if (!doc) return;
        Object.values(STYLE_IDS).forEach(id => {
            const el = doc.getElementById(id);
            if (el) el.remove();
        });
        const v2Root = doc.getElementById('acu-app-v2');
        if (v2Root) v2Root.style.removeProperty('color-scheme');
    }

    Object.assign(exports, { STYLE_IDS, buildCssVarsObject, cssVarsToInlineStyle, buildDatabaseThemeCss, injectDatabaseStyles, applyConfigStyles, buildMainStylesText, installMainStyles, uninstallAllStyles });
  },
  './dashboard.js': function (exports, __require) {
    /**
     * 仪表盘渲染（同时支持“嵌入最新消息内”与“导航悬浮窗”两种模式）
     * 已适配《人物日记表》14 表与通用模板自动初始化、安全 HTML 转义、展开状态持久化
     */

    const { DASHBOARD_SLOT_IDS, TAB_DASHBOARD } = __require('./constants.js');
    const { getJQ } = __require('./host.js');
    const { getDashConfig, getDashEmbCollapsed, saveDashConfig, saveDashEmbCollapsed, } = __require('./storage.js');
    const { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } = __require('./utils.js');

    const AUTO_SETUP_RULES = [
        { id: 'slot_2_1', keywords: ['主角信息', '主角'], rule: 'kv' },
        { id: 'slot_3_1', keywords: ['全局数据', '全局'], rule: 'kv' },
        { id: 'slot_4_1', keywords: ['核心人物', '重要角色', '人物'], rule: 'capsule', col: 1 },
        { id: 'slot_4_2', keywords: ['重要角色', '关系网络'], rule: 'capsule', col: 1 },
        { id: 'slot_5_1', keywords: ['物品', '背包'], rule: 'capsule', col: 1 },
        { id: 'slot_5_2', keywords: ['才艺技能', '技能'], rule: 'capsule', col: 1 },
        { id: 'slot_6_1', keywords: ['备忘录', '任务'], rule: 'capsule', col: 1, capCols: 2 },
        { id: 'slot_6_2', keywords: ['世界地图', '地点'], rule: 'capsule', col: 1, capCols: 2 },
    ];

    function findTableKeyByKeywords(tablesByName, keywords, excludeNames = new Set()) {
        const names = Object.keys(tablesByName || {});
        for (const kw of keywords) {
            const found = names.find(n => !excludeNames.has(n) && n.includes(kw));
            if (found) return found;
        }
        return null;
    }

    function getDefaultSlotMap() {
        const map = {};
        for (const id of DASHBOARD_SLOT_IDS) map[id] = { isEmpty: true };
        return map;
    }

    function ensureAutoDashboardConfig(tablesByName) {
        const dashConfig = getDashConfig();
        let changed = false;
        const usedTables = new Set(
            Object.values(dashConfig)
                .filter(s => s && !s.isEmpty && s.text)
                .map(s => s.text)
        );

        for (const rule of AUTO_SETUP_RULES) {
            if (dashConfig[rule.id]) continue;
            const matchedName = findTableKeyByKeywords(tablesByName, rule.keywords, usedTables);
            if (!matchedName || !tablesByName[matchedName]) continue;

            const table = tablesByName[matchedName];
            const title = matchedName.endsWith('表') ? matchedName.slice(0, -1) : matchedName;
            const entry = {
                isEmpty: false,
                title,
                text: matchedName,
                rule: rule.rule,
            };
            if (rule.rule === 'kv') {
                if (table.rows.length > 0) {
                    entry.card = normalizeCellValue(table.rows[0].cells[1]);
                }
            } else {
                entry.capCol = rule.col || 1;
                if (rule.capCols) entry.capCols = rule.capCols;
            }
            dashConfig[rule.id] = entry;
            usedTables.add(matchedName);
            changed = true;
        }

        if (changed) saveDashConfig(dashConfig);
        return dashConfig;
    }

    function findTableForSlot(tablesByName, keyword) {
        if (!keyword || !tablesByName) return null;
        if (tablesByName[keyword]) return { name: keyword, table: tablesByName[keyword] };
        const matched = Object.keys(tablesByName).find(k => k.includes(keyword));
        return matched ? { name: matched, table: tablesByName[matched] } : null;
    }

    function renderDashboardHtml(tablesByName, { isEmbedded = false, isDashEditing = false } = {}) {
        const dashConfig = ensureAutoDashboardConfig(tablesByName);
        const defaults = getDefaultSlotMap();
        const getSlotCfg = id => ({ ...defaults[id], ...(dashConfig[id] || {}) });

        const renderKvSlot = slotId => {
            const cfg = getSlotCfg(slotId);
            const found = findTableForSlot(tablesByName, cfg.text);
            if (!found || !found.table.rows.length) {
                return `<div style="padding:14px; color:var(--acu-text-sub); font-size:12px; text-align:center;">暂无数据：${escapeHtml(cfg.text || '未绑定')}</div>`;
            }
            const { table } = found;
            let targetRow = table.rows[0];
            if (cfg.card) {
                const matchedRow = table.rows.find(r => normalizeCellValue(r.cells[1]) === String(cfg.card));
                if (matchedRow) targetRow = matchedRow;
            }
            const colsToShow = Array.isArray(cfg.showCols) && cfg.showCols.length > 0
                ? new Set(cfg.showCols.map(Number))
                : null;

            let itemsHtml = '';
            for (const cIdx of table.visibleColIndices) {
                if (colsToShow && !colsToShow.has(cIdx)) continue;
                const rawVal = normalizeCellValue(targetRow.cells[cIdx]).trim();
                if (!rawVal || rawVal === 'auto_merged') continue;
                const label = normalizeCellValue(table.headers[cIdx]) || `列${cIdx}`;
                itemsHtml += `
                    <div class="acu-dash-stat-row">
                        <span class="acu-dash-stat-label">${escapeHtml(label)}</span>
                        <span class="acu-dash-stat-val">${escapeHtml(rawVal)}</span>
                    </div>`;
            }
            if (!itemsHtml) {
                return '<div style="padding:14px; color:var(--acu-text-sub); font-size:12px; text-align:center;">暂无可展示字段</div>';
            }
            return `<div class="acu-dash-char-info">${itemsHtml}</div>`;
        };

        const renderCapsuleSlot = slotId => {
            const cfg = getSlotCfg(slotId);
            const found = findTableForSlot(tablesByName, cfg.text);
            if (!found || !found.table.rows.length) {
                return `<div style="padding:14px; color:var(--acu-text-sub); font-size:12px; text-align:center;">暂无数据：${escapeHtml(cfg.text || '未绑定')}</div>`;
            }
            const { name: tName, table } = found;
            const targetColIdx = Number.isInteger(Number(cfg.capCol)) && Number(cfg.capCol) > 0 ? Number(cfg.capCol) : 1;
            const capCols = Number(cfg.capCols) || 0;
            const gridStyle = capCols > 0 ? `grid-template-columns: repeat(${capCols}, minmax(0, 1fr)) !important;` : '';
            const iconHtml = capCols === 2
                ? `<i class="fa-solid ${escapeAttr(getIconForTableName(tName))}" style="margin-right:5px; opacity:0.75; font-size:0.88em;"></i>`
                : '';

            let itemsHtml = '';
            for (const row of table.rows) {
                const val = normalizeCellValue(row.cells[targetColIdx]).trim();
                if (!val) continue;
                itemsHtml += `<div class="acu-dash-npc-item acu-dash-interactive" data-tname="${escapeAttr(tName)}" data-row="${row.dataRowIdx}" data-col="${targetColIdx}" title="${escapeAttr(val)}">${iconHtml}${escapeHtml(val)}</div>`;
            }
            if (!itemsHtml) {
                return '<div style="padding:14px; color:var(--acu-text-sub); font-size:12px; text-align:center;">该列暂无内容</div>';
            }
            return `<div class="acu-dash-npc-grid acu-no-scrollbar" style="${gridStyle}">${itemsHtml}</div>`;
        };

        const renderSlotContent = slotId => {
            const cfg = getSlotCfg(slotId);
            if (cfg.isEmpty) {
                return `<div style="width:100%; min-height:110px; display:flex; flex-direction:column; align-items:center; justify-content:center; opacity:0.65;">
                    <button class="acu-slot-setting-btn acu-slot-empty-btn" data-slot="${escapeAttr(slotId)}" title="配置此卡槽">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                    <div style="margin-top:6px; font-size:12px; color:var(--acu-text-sub);">点击配置</div>
                </div>`;
            }
            return cfg.rule === 'kv' ? renderKvSlot(slotId) : renderCapsuleSlot(slotId);
        };

        const renderTabGroup = (groupId, slotIds) => {
            const visibleIds = isDashEditing
                ? slotIds
                : slotIds.filter(id => !getSlotCfg(id).isEmpty);
            if (visibleIds.length === 0) return '';

            let header = '<div class="acu-tab-header">';
            let body = '<div class="acu-tab-content-container">';

            visibleIds.forEach((sid, idx) => {
                const cfg = getSlotCfg(sid);
                const active = idx === 0 ? 'active' : '';
                const title = cfg.isEmpty ? '未配置' : (cfg.title || '未命名');
                const tabId = `${groupId}-${sid}`;
                const editBtn = isDashEditing
                    ? `<button class="acu-slot-setting-btn" data-slot="${escapeAttr(sid)}" title="配置卡槽"><i class="fa-solid fa-cog"></i></button>`
                    : '';
                header += `<div class="acu-tab-btn ${active}" data-target="${escapeAttr(tabId)}"><span>${escapeHtml(title)}</span>${editBtn}</div>`;
                body += `<div id="${escapeAttr(tabId)}" class="acu-tab-pane ${active}">${renderSlotContent(sid)}</div>`;
            });
            header += '</div>';
            body += '</div>';

            return `<div class="acu-dash-card">
                <div class="acu-dash-card-head">${header}</div>
                <div class="acu-dash-card-body acu-no-scrollbar">${body}</div>
            </div>`;
        };

        const colDefs = [
            [['slot_1_1', 'slot_1_2'], ['slot_2_1', 'slot_2_2']],
            [['slot_3_1', 'slot_3_2'], ['slot_4_1', 'slot_4_2']],
            [['slot_5_1', 'slot_5_2'], ['slot_6_1', 'slot_6_2']],
        ];

        const activeColumns = colDefs.filter(groups =>
            isDashEditing || groups.flat().some(id => !getSlotCfg(id).isEmpty)
        );

        const gridStyle = activeColumns.length > 0
            ? `grid-template-columns: repeat(${activeColumns.length}, minmax(0, 1fr));`
            : 'display:flex; flex-direction:column;';

        const colsHtml = activeColumns.map((groups, cIdx) => {
            const g1 = renderTabGroup(`grp_${cIdx * 2 + 1}`, groups[0]);
            const g2 = renderTabGroup(`grp_${cIdx * 2 + 2}`, groups[1]);
            return `<div class="acu-dash-col">${g1}${g2}</div>`;
        }).join('');

        const content = activeColumns.length > 0
            ? `<div class="acu-dash-container" style="${gridStyle}">${colsHtml}</div>`
            : `<div style="padding:24px; text-align:center; color:var(--acu-text-sub); font-size:13px;">仪表盘尚未配置卡槽，点击右上角编辑按钮开始配置</div>`;

        if (isEmbedded) return content;

        return `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <i class="fa-solid fa-tachometer-alt"></i> 仪表盘
                    ${isDashEditing ? '<span class="acu-panel-pill">编辑模式</span>' : ''}
                </div>
                <div class="acu-header-actions">
                    <button class="acu-header-btn" id="acu-btn-dash-edit" title="${isDashEditing ? '退出编辑' : '编辑仪表盘'}">
                        <i class="fa-solid ${isDashEditing ? 'fa-check' : 'fa-edit'}" style="${isDashEditing ? 'color:var(--acu-highlight)' : ''}"></i>
                    </button>
                    <button class="acu-header-btn acu-height-drag-handle" data-table="${TAB_DASHBOARD}" title="按住拖动调整高度 (双击标题栏重置)">
                        <i class="fa-solid fa-arrows-up-down"></i>
                    </button>
                    <button class="acu-header-btn" id="acu-btn-close" title="关闭">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="acu-panel-content acu-no-scrollbar" style="padding:0;">
                ${content}
            </div>
        `;
    }

    function findLastAiMessageBlock($) {
        const $allMes = $('#chat .mes');
        const $aiMes = $allMes.filter(function () {
            const $el = $(this);
            if ($el.attr('is_user') === 'true' || $el.attr('is_system') === 'true' || $el.hasClass('sys_mes')) return false;
            if ($el.find('.name_text').text().trim() === 'System') return false;
            if ($el.css('display') === 'none') return false;
            return true;
        });
        if (!$aiMes.length) return null;
        const $last = $aiMes.last();
        const $block = $last.find('.mes_block');
        return $block.length ? $block : $last;
    }

    function mountEmbeddedDashboard(htmlContent, themeClass, cssVarsInline, { isDashEditing = false } = {}) {
        const $ = getJQ();
        if (!$) return;
        if (!htmlContent) {
            $('.acu-embedded-dashboard-container').remove();
            return;
        }

        const $target = findLastAiMessageBlock($);
        if (!$target || !$target.length) {
            $('.acu-embedded-dashboard-container').remove();
            return;
        }

        const isCollapsed = isDashEditing ? false : getDashEmbCollapsed();
        let $container = $('.acu-embedded-dashboard-container');

        if ($container.length && $container.parent()[0] === $target[0]) {
            $container
                .attr('class', `acu-embedded-dashboard-container ${themeClass}`)
                .attr('style', cssVarsInline);
            $container.find('.acu-dash-content-wrapper')
                .toggleClass('is-collapsed', isCollapsed)
                .html(htmlContent);
            $container.find('.acu-dash-ctrl-bar').toggleClass('expanded', !isCollapsed);
            const $editBtn = $container.find('#acu-btn-dash-edit-emb');
            $editBtn.toggle(!isCollapsed);
            $editBtn.find('i')
                .attr('class', `fa-solid ${isDashEditing ? 'fa-check' : 'fa-edit'}`)
                .css('color', isDashEditing ? 'var(--acu-highlight)' : '');
            return;
        }

        $container.remove();
        $container = $(`
            <div class="acu-embedded-dashboard-container ${escapeAttr(themeClass)}" style="${escapeAttr(cssVarsInline)}">
                <div class="acu-dash-ctrl-bar ${isCollapsed ? '' : 'expanded'}">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <i class="fa-solid fa-tachometer-alt" style="color:var(--acu-highlight);"></i>
                        <span style="font-weight:700; color:var(--acu-title-color); font-size:13px;">仪表盘</span>
                        ${isDashEditing ? '<span class="acu-panel-pill">编辑中</span>' : ''}
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <button id="acu-btn-dash-edit-emb" title="${isDashEditing ? '退出编辑' : '编辑布局'}" style="display:${isCollapsed ? 'none' : 'inline-flex'};">
                            <i class="fa-solid ${isDashEditing ? 'fa-check' : 'fa-edit'}" style="${isDashEditing ? 'color:var(--acu-highlight)' : ''}"></i>
                        </button>
                    </div>
                </div>
                <div class="acu-dash-content-wrapper ${isCollapsed ? 'is-collapsed' : ''}">
                    ${htmlContent}
                </div>
            </div>
        `);

        const $opts = $target.find('.acu-embedded-options-container');
        if ($opts.length) $opts.before($container);
        else $target.append($container);
    }

    function toggleEmbeddedDashboardCollapse($container) {
        const nextCollapsed = !getDashEmbCollapsed();
        saveDashEmbCollapsed(nextCollapsed);
        $container.find('.acu-dash-content-wrapper').toggleClass('is-collapsed', nextCollapsed);
        $container.find('.acu-dash-ctrl-bar').toggleClass('expanded', !nextCollapsed);
        $container.find('#acu-btn-dash-edit-emb').toggle(!nextCollapsed);
    }

    Object.assign(exports, { renderDashboardHtml, findLastAiMessageBlock, mountEmbeddedDashboard, toggleEmbeddedDashboardCollapse });
  },
  './tableView.js': function (exports, __require) {
    /**
     * 数据表格面板渲染：卡片网格/单列视图、搜索过滤、分页、Diff 高亮、2.2+ 锁定角标、空表新增行入口
     */

    const { isCellLocked, isRowLocked } = __require('./data.js');
    const { getReverseOrderTables, getTableStyles } = __require('./storage.js');
    const { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } = __require('./utils.js');

    /**
     * 构建分页按钮序列
     */
    function buildPageRange(currentPage, totalPages) {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }
        if (currentPage <= 4) {
            return [1, 2, 3, 4, 5, '...', totalPages];
        }
        if (currentPage >= totalPages - 3) {
            return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        }
        return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
    }

    function renderTablePanelHtml(table, state, config) {
        const tableName = table.name;
        const safeTableName = escapeHtml(tableName);
        const attrTableName = escapeAttr(tableName);
        const hasPendingDeletes = state.pendingDeletes.size > 0;

        // 空表状态：仍保留新增行、刷新、调整高度与关闭按钮，彻底解决旧版空表无法新建首行的问题
        if (!table || !table.rows.length) {
            return `
                <div class="acu-panel-header">
                    <div class="acu-panel-title">
                        <i class="fa-solid ${escapeAttr(getIconForTableName(tableName))}"></i>
                        <span>${safeTableName}</span>
                        <span class="acu-panel-count">0</span>
                    </div>
                    <div class="acu-header-actions">
                        <button class="acu-header-btn" id="acu-btn-add-row" data-table="${attrTableName}" title="新增一行">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                        <button class="acu-header-btn acu-height-drag-handle" data-table="${attrTableName}" title="按住拖动调整高度 (双击标题栏重置)">
                            <i class="fa-solid fa-arrows-up-down"></i>
                        </button>
                        <button class="acu-header-btn ${hasPendingDeletes ? 'acu-btn-save-mode' : ''}" id="acu-btn-refresh" title="${hasPendingDeletes ? '保存待删除行' : '刷新数据'}">
                            <i class="fa-solid ${hasPendingDeletes ? 'fa-save' : 'fa-sync-alt'}"></i>
                        </button>
                        <button class="acu-header-btn" id="acu-btn-close" title="关闭">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>
                </div>
                <div class="acu-panel-content">
                    <div style="text-align:center; color:var(--acu-text-sub); padding:28px 16px; font-size:13px;">
                        暂无数据，点击右上角 <i class="fa-solid fa-plus"></i> 可直接新增记录
                    </div>
                </div>
            `;
        }

        const headers = table.headers;
        const codeIdx = headers.findIndex((h, idx) => idx > 0 && h && (String(h).includes('编码') || String(h).includes('索引')));
        const titleColIndex = codeIdx > 0 ? codeIdx : (table.visibleColIndices[0] || 1);

        const itemsPerPage = Math.max(1, Number(config.itemsPerPage) || 20);
        const savedStyles = getTableStyles();
        const currentStyle = savedStyles[tableName] || 'list';
        const isListMode = currentStyle === 'list';

        const checkRowChanged = row => {
            if (state.diffMap.has(`${table.key}::row::${row.rowId}`)) return true;
            for (const cIdx of table.visibleColIndices) {
                if (state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)) return true;
            }
            return false;
        };

        let processedRows = table.rows.map(row => ({
            row,
            hasChange: checkRowChanged(row),
        }));

        const searchTerm = (state.searchTerm || '').trim().toLowerCase();
        if (searchTerm) {
            processedRows = processedRows.filter(item =>
                table.visibleColIndices.some(cIdx =>
                    normalizeCellValue(item.row.cells[cIdx]).toLowerCase().includes(searchTerm)
                )
            );
        }

        const isReversed = getReverseOrderTables().includes(tableName);
        processedRows.sort((a, b) => {
            if (config.highlightNew) {
                if (a.hasChange && !b.hasChange) return -1;
                if (!a.hasChange && b.hasChange) return 1;
            }
            return isReversed
                ? b.row.dataRowIdx - a.row.dataRowIdx
                : a.row.dataRowIdx - b.row.dataRowIdx;
        });

        const totalCount = table.rows.length;
        const displayTotal = processedRows.length;
        const totalPages = Math.max(1, Math.ceil(displayTotal / itemsPerPage));
        if (state.currentPage > totalPages) state.currentPage = 1;
        if (state.currentPage < 1) state.currentPage = 1;

        const startIdx = (state.currentPage - 1) * itemsPerPage;
        const slicedRows = processedRows.slice(startIdx, startIdx + itemsPerPage);

        let selectedCount = 0;
        for (const item of state.pendingDeletes.values()) {
            if (item.sheetKey === table.key) selectedCount++;
        }
        const countLabel = searchTerm ? `${displayTotal}/${totalCount}` : `${totalCount}`;

        let html = `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <i class="fa-solid ${escapeAttr(getIconForTableName(tableName))}"></i>
                    <span>${safeTableName}</span>
                    <span class="acu-panel-count">${escapeHtml(countLabel)}</span>
                    ${(state.isMultiSelectMode && selectedCount > 0) ? `<span class="acu-panel-pill">已选 ${selectedCount}</span>` : ''}
                </div>
                <div class="acu-header-actions">
                    <button class="acu-header-btn" id="acu-btn-search-toggle" title="搜索" style="${searchTerm ? 'display:none' : ''}">
                        <i class="fa-solid fa-search"></i>
                    </button>
                    <input type="text" class="acu-search-input" id="acu-search-input" placeholder="搜索..." value="${escapeAttr(state.searchTerm || '')}" style="${searchTerm ? '' : 'display:none'}" />
                    <button class="acu-header-btn" id="acu-btn-add-row" data-table="${attrTableName}" title="新增一行">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                    ${state.isMultiSelectMode
                        ? '<button class="acu-header-btn" id="acu-btn-exit-multiselect" title="退出多选"><i class="fa-solid fa-check-double" style="color:var(--acu-highlight)"></i></button>'
                        : '<button class="acu-header-btn" id="acu-btn-multiselect" title="多选删除"><i class="fa-solid fa-check-square"></i></button>'}
                    <button class="acu-header-btn" id="acu-btn-switch-style" data-table="${attrTableName}" title="切换视图 (当前: ${isListMode ? '单列' : '双列'})">
                        <i class="fa-solid ${isListMode ? 'fa-list' : 'fa-th-large'}"></i>
                    </button>
                    <button class="acu-header-btn acu-height-drag-handle" data-table="${attrTableName}" title="按住拖动调整高度 (双击标题栏重置)">
                        <i class="fa-solid fa-arrows-up-down"></i>
                    </button>
                    <button class="acu-header-btn ${hasPendingDeletes ? 'acu-btn-save-mode' : ''}" id="acu-btn-refresh" title="${hasPendingDeletes ? '保存待删除行' : '刷新数据'}">
                        <i class="fa-solid ${hasPendingDeletes ? 'fa-save' : 'fa-sync-alt'}"></i>
                    </button>
                    <button class="acu-header-btn" id="acu-btn-close" title="关闭">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="acu-panel-content">
                <div class="acu-card-grid">
        `;

        if (slicedRows.length === 0) {
            html += `<div style="text-align:center; color:var(--acu-text-sub); padding:28px 16px; width:100%;">未找到匹配 “${escapeHtml(state.searchTerm)}” 的记录</div>`;
        }

        for (const { row } of slicedRows) {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const rawTitle = normalizeCellValue(row.cells[titleColIndex]).trim() || '未命名';
            const showDefaultIndex = titleColIndex === (table.visibleColIndices[0] || 1);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));

            html += `
                <div class="acu-data-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                    <div class="acu-card-header">
                        <span class="acu-card-index">
                            ${showDefaultIndex ? `#${realIndex + 1}` : ''}
                            ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        </span>
                        <span class="acu-cell acu-editable-title ${isRowNew ? 'acu-highlight-changed' : ''}"
                              data-key="${escapeAttr(table.key)}"
                              data-tname="${attrTableName}"
                              data-row="${realIndex}"
                              data-rowid="${escapeAttr(row.rowId)}"
                              data-col="${titleColIndex}"
                              title="点击操作：${escapeAttr(rawTitle)}">${escapeHtml(rawTitle)}</span>
                        <input type="checkbox" class="acu-card-checkbox"
                               data-delete-key="${escapeAttr(deleteKey)}"
                               data-sheet-key="${escapeAttr(table.key)}"
                               data-row-id="${escapeAttr(row.rowId)}"
                               data-tname="${attrTableName}"
                               ${isPendingDelete ? 'checked' : ''}
                               style="${state.isMultiSelectMode ? 'visibility:visible;' : 'visibility:hidden;'}" />
                    </div>
                    <div class="acu-card-body">
            `;

            let gridHtml = '';
            let fullHtml = '';

            for (const cIdx of table.visibleColIndices) {
                if (cIdx === titleColIndex) continue;
                const headerName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
                const cellText = normalizeCellValue(row.cells[cIdx]);
                const trimmed = cellText.trim();
                if (trimmed === 'auto_merged') continue;

                const cellLocked = isCellLocked(table, realIndex, cIdx);
                const isCellChanged = Boolean(
                    config.highlightNew && (
                        isRowNew || state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)
                    )
                );
                const highlightCls = isCellChanged ? 'acu-highlight-changed' : '';
                const lockedCls = cellLocked && !rowLocked ? 'acu-cell-locked' : '';
                const lockTag = cellLocked && !rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此单元格/列已锁定"></i>' : '';

                const attrs = `data-key="${escapeAttr(table.key)}" data-tname="${attrTableName}" data-row="${realIndex}" data-rowid="${escapeAttr(row.rowId)}" data-col="${cIdx}"`;
                const safeHeader = escapeHtml(headerName);
                const safeVal = escapeHtml(trimmed);

                if (isListMode) {
                    fullHtml += `<div class="acu-cell acu-inline-item ${lockedCls}" ${attrs}><div class="acu-inline-label">${safeHeader}${lockTag}</div><div class="acu-inline-value ${highlightCls}">${safeVal}</div></div>`;
                } else if (codeIdx > 0 || cellText.length > 50) {
                    fullHtml += `<div class="acu-cell acu-full-item ${lockedCls}" ${attrs}><div class="acu-full-label">${safeHeader}${lockTag}</div><div class="acu-full-value ${highlightCls}">${safeVal}</div></div>`;
                } else {
                    gridHtml += `<div class="acu-cell acu-grid-item ${lockedCls}" ${attrs}><div class="acu-grid-label">${safeHeader}${lockTag}</div><div class="acu-grid-value ${highlightCls}">${safeVal}</div></div>`;
                }
            }

            if (gridHtml) html += `<div class="acu-card-main-grid">${gridHtml}</div>`;
            if (fullHtml) html += `<div class="acu-card-full-area">${fullHtml}</div>`;
            html += '</div></div>';
        }

        html += '</div></div>';

        if (totalPages > 1) {
            const range = buildPageRange(state.currentPage, totalPages);
            const pageBtns = range.map(p => (
                p === '...'
                    ? '<span class="acu-page-info">...</span>'
                    : `<button class="acu-page-btn ${p === state.currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`
            )).join('');

            html += `
                <div class="acu-panel-footer">
                    <button class="acu-page-btn" data-page="${state.currentPage - 1}" ${state.currentPage <= 1 ? 'disabled' : ''}>
                        <i class="fa-solid fa-angle-left"></i>
                    </button>
                    ${pageBtns}
                    <button class="acu-page-btn" data-page="${state.currentPage + 1}" ${state.currentPage >= totalPages ? 'disabled' : ''}>
                        <i class="fa-solid fa-angle-right"></i>
                    </button>
                </div>
            `;
        }

        return html;
    }

    Object.assign(exports, { renderTablePanelHtml });
  },
  './optionsPanel.js': function (exports, __require) {
    /**
     * 行动选项面板：从选项表提取有效选项，安全转义渲染并嵌入最新 AI 消息底部
     */

    const { findLastAiMessageBlock } = __require('./dashboard.js');
    const { getJQ } = __require('./host.js');
    const { getOptCollapsed, saveOptCollapsed } = __require('./storage.js');
    const { escapeAttr, escapeHtml, normalizeCellValue } = __require('./utils.js');

    function extractOptionItems(optionTables) {
        const items = [];
        for (const table of optionTables || []) {
            if (!table || !Array.isArray(table.rows)) continue;
            for (const row of table.rows) {
                for (const cIdx of table.visibleColIndices) {
                    const text = normalizeCellValue(row.cells[cIdx]).trim();
                    if (text && text !== 'auto_merged') {
                        items.push(text);
                    }
                }
            }
        }
        return items;
    }

    function computeOptionGridColumns(count) {
        if (count <= 0) return 4;
        if (count <= 4) return count;
        if (count % 4 === 0) return 4;
        if (count % 3 === 0) return 3;
        return 4;
    }

    function buildOptionsHtml(items) {
        return items
            .map((text, idx) => `<button class="acu-opt-btn" type="button" data-opt-idx="${idx}" data-opt-val="${escapeAttr(text)}">${escapeHtml(text)}</button>`)
            .join('');
    }

    function mountEmbeddedOptions(items, themeClass, cssVarsInline, { hidden = false } = {}) {
        const $ = getJQ();
        if (!$) return;
        if (!items || items.length === 0 || hidden) {
            $('.acu-embedded-options-container').remove();
            return;
        }

        const $target = findLastAiMessageBlock($);
        if (!$target || !$target.length) {
            $('.acu-embedded-options-container').remove();
            return;
        }

        const btnsHtml = buildOptionsHtml(items);
        const isCollapsed = getOptCollapsed();
        let $container = $('.acu-embedded-options-container');

        if ($container.length && $container.parent()[0] === $target[0]) {
            $container
                .attr('class', `acu-embedded-options-container ${themeClass}`)
                .attr('style', cssVarsInline)
                .show();
            $container.find('.acu-option-panel').html(btnsHtml);
            return;
        }

        $container.remove();
        $container = $(`
            <div class="acu-embedded-options-container ${escapeAttr(themeClass)}" style="${escapeAttr(cssVarsInline)}">
                <div class="acu-opt-ctrl-bar ${isCollapsed ? '' : 'expanded'}">
                    <i class="fa-solid fa-list-check" style="color:var(--acu-highlight);"></i>
                    <span style="font-weight:700; color:var(--acu-title-color); font-size:13px;">行动选项</span>
                </div>
                <div class="acu-opt-content-wrapper ${isCollapsed ? 'is-collapsed' : ''}">
                    <div class="acu-option-panel">${btnsHtml}</div>
                </div>
            </div>
        `);

        $target.append($container);
    }

    function toggleEmbeddedOptionsCollapse($container) {
        const nextCollapsed = !getOptCollapsed();
        saveOptCollapsed(nextCollapsed);
        $container.find('.acu-opt-content-wrapper').toggleClass('is-collapsed', nextCollapsed);
        $container.find('.acu-opt-ctrl-bar').toggleClass('expanded', !nextCollapsed);
    }

    Object.assign(exports, { extractOptionItems, computeOptionGridColumns, buildOptionsHtml, mountEmbeddedOptions, toggleEmbeddedOptionsCollapse });
  },
  './modals.js': function (exports, __require) {
    /**
     * 弹窗与交互菜单模块：
     * - 单元格上下文菜单（支持编辑、整行编辑、新增行、2.2+ 锁定/解锁行与单元格、删除/恢复）
     * - 单元格编辑弹窗（DOM .val() 设值，彻底杜绝 </textarea> 注入）
     * - 整行卡片编辑弹窗（展示锁状态并对锁定列设只读）
     * - 新增行表单弹窗（直接走 api.insertRow，适配 SQLite 与 V2 增量帧）
     * - 仪表盘快速查看与卡槽配置弹窗
     * - 全能设置弹窗（零内联 <style>、清理死代码、同步 2.2+ 主题）
     */

    const { DASHBOARD_SLOT_IDS, EVENT_NS, FONTS, HIGHLIGHT_COLORS, SCRIPT_VERSION, THEMES, } = __require('./constants.js');
    const { crudService, isCellLocked, isRowDeleteBlockedByLock, isRowLocked, } = __require('./data.js');
    const { getDB, getHostDocument, getHostWindow, getJQ, showToast } = __require('./host.js');
    const { getActiveTabState, getConfig, getDashConfig, getHiddenTables, getReverseOrderTables, getTableStyles, saveConfig, saveDashConfig, saveHiddenTables, saveReverseOrderTables, saveTableOrder, } = __require('./storage.js');
    const { applyConfigStyles } = __require('./styles.js');
    const { clamp, escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue, } = __require('./utils.js');

    function bindEscToClose(closeFn) {
        const $ = getJQ();
        const doc = getHostDocument();
        if (!$ || !doc) return () => {};
        const ns = `${EVENT_NS}_esc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        $(doc).on(`keydown${ns}`, e => {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeFn();
            }
        });
        return () => $(doc).off(`keydown${ns}`);
    }

    function showQuickViewModal(row, table, titleColIdx) {
        const $ = getJQ();
        if (!$ || !row || !table) return;
        const config = getConfig();
        $('.acu-quick-view-overlay').remove();

        const headers = table.headers || [];
        const codeIdx = headers.findIndex((h, idx) => idx > 0 && h && (String(h).includes('编码') || String(h).includes('索引')));
        const currentStyle = getTableStyles()[table.name] || 'list';

        let gridHtml = '';
        let fullHtml = '';

        for (const cIdx of table.visibleColIndices) {
            const headerName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
            const cellStr = normalizeCellValue(row.cells[cIdx]);
            const trimmed = cellStr.trim();
            if (trimmed === 'auto_merged') continue;

            const safeHeader = escapeHtml(headerName);
            const safeVal = escapeHtml(trimmed);
            if (currentStyle === 'list' || codeIdx > 0) {
                fullHtml += `<div class="acu-inline-item" style="cursor:default;"><div class="acu-inline-label">${safeHeader}</div><div class="acu-inline-value">${safeVal}</div></div>`;
            } else if (cellStr.length > 50) {
                fullHtml += `<div class="acu-full-item" style="cursor:default;"><div class="acu-full-label">${safeHeader}</div><div class="acu-full-value">${safeVal}</div></div>`;
            } else {
                gridHtml += `<div class="acu-grid-item" style="cursor:default;"><div class="acu-grid-label">${safeHeader}</div><div class="acu-grid-value">${safeVal}</div></div>`;
            }
        }

        const titleVal = normalizeCellValue(row.cells[titleColIdx ?? 1]).trim() || '详情';
        const $overlay = $(`
            <div class="acu-quick-view-overlay">
                <div class="acu-quick-view-card acu-theme-${escapeAttr(config.theme)}" style="--acu-font-size:${config.fontSize}px; font-size:${config.fontSize}px;">
                    <div class="acu-quick-view-header">
                        <span><i class="fa-solid ${escapeAttr(getIconForTableName(table.name))}"></i> ${escapeHtml(titleVal)}</span>
                        <button class="acu-header-btn" id="qv-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="acu-quick-view-body">
                        ${gridHtml ? `<div class="acu-card-main-grid">${gridHtml}</div>` : ''}
                        ${fullHtml ? `<div class="acu-card-full-area">${fullHtml}</div>` : ''}
                    </div>
                </div>
            </div>
        `);
        $('body').append($overlay);

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $overlay.remove();
        };
        unbindEsc = bindEscToClose(close);

        $overlay.find('#qv-close').on('click', close);
        $overlay.on('click', e => {
            if ($(e.target).hasClass('acu-quick-view-overlay')) close();
        });
    }

    function showEditCellModal({ title = '编辑单元格内容', initialValue = '', onSave }) {
        const $ = getJQ();
        if (!$) return;
        const config = getConfig();
        $('.acu-edit-overlay').remove();

        const $dialog = $(`
            <div class="acu-edit-overlay">
                <div class="acu-edit-dialog acu-theme-${escapeAttr(config.theme)}">
                    <div class="acu-edit-header">
                        <span>${escapeHtml(title)}</span>
                        <span style="font-size:11px; color:var(--acu-text-sub); font-weight:normal;">Ctrl+Enter 保存</span>
                    </div>
                    <div class="acu-settings-content">
                        <textarea class="acu-edit-textarea" spellcheck="false"></textarea>
                    </div>
                    <div class="acu-dialog-btns">
                        <button class="acu-dialog-btn" id="dlg-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                        <button class="acu-dialog-btn acu-btn-confirm" id="dlg-save"><i class="fa-solid fa-check"></i> 保存</button>
                    </div>
                </div>
            </div>
        `);
        const $textarea = $dialog.find('.acu-edit-textarea');
        $textarea.val(initialValue);
        $('body').append($dialog);

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $dialog.remove();
        };
        unbindEsc = bindEscToClose(close);

        const submit = async () => {
            const val = $textarea.val();
            close();
            if (onSave) await onSave(val);
        };

        $dialog.find('#dlg-cancel').on('click', close);
        $dialog.find('#dlg-save').on('click', submit);
        $textarea.on('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                submit();
            }
        });
        $dialog.on('click', e => {
            if ($(e.target).hasClass('acu-edit-overlay')) close();
        });
        $textarea.focus();
    }

    function showCardEditModal(table, row, { onSave }) {
        const $ = getJQ();
        if (!$ || !table || !row) return;
        const config = getConfig();
        $('.acu-edit-overlay').remove();

        const fieldsHtml = table.visibleColIndices.map(cIdx => {
            const headerName = normalizeCellValue(table.headers[cIdx]) || `列${cIdx}`;
            const locked = isCellLocked(table, row.dataRowIdx, cIdx);
            return `
                <div class="acu-card-edit-field">
                    <label class="acu-card-edit-label">
                        <span>${escapeHtml(headerName)}</span>
                        ${locked ? '<i class="fa-solid fa-lock acu-lock-icon" title="该字段已锁定，解锁后才可编辑"></i>' : ''}
                    </label>
                    <textarea class="acu-card-edit-input" data-col="${cIdx}" data-header="${escapeAttr(headerName)}" spellcheck="false" ${locked ? 'readonly' : ''}></textarea>
                </div>
            `;
        }).join('');

        const $dialog = $(`
            <div class="acu-edit-overlay">
                <div class="acu-edit-dialog acu-theme-${escapeAttr(config.theme)}">
                    <div class="acu-edit-header">
                        <span>整体编辑：${escapeHtml(table.name)} (#${row.dataRowIdx + 1})</span>
                        <span style="font-size:11px; color:var(--acu-text-sub); font-weight:normal;">Ctrl+Enter 保存</span>
                    </div>
                    <div class="acu-settings-content">${fieldsHtml}</div>
                    <div class="acu-dialog-btns">
                        <button class="acu-dialog-btn" id="dlg-card-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                        <button class="acu-dialog-btn acu-btn-confirm" id="dlg-card-save"><i class="fa-solid fa-check"></i> 保存</button>
                    </div>
                </div>
            </div>
        `);
        $('body').append($dialog);

        // 通过 DOM .val() 赋值，彻底避免 HTML/textarea 闭合标签注入
        $dialog.find('.acu-card-edit-input').each(function () {
            const colIdx = Number($(this).data('col'));
            $(this).val(normalizeCellValue(row.cells[colIdx]));
            this.style.height = 'auto';
            this.style.height = `${Math.min(220, Math.max(38, this.scrollHeight + 4))}px`;
        }).on('input', function () {
            this.style.height = 'auto';
            this.style.height = `${Math.min(260, Math.max(38, this.scrollHeight + 4))}px`;
        });

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $dialog.remove();
        };
        unbindEsc = bindEscToClose(close);

        const submit = async () => {
            const updateObj = {};
            $dialog.find('.acu-card-edit-input').each(function () {
                if ($(this).prop('readonly')) return;
                const colIdx = Number($(this).data('col'));
                const headerName = String($(this).data('header') || '');
                const newVal = $(this).val();
                const oldVal = normalizeCellValue(row.cells[colIdx]);
                if (headerName && newVal !== oldVal) {
                    updateObj[headerName] = newVal;
                }
            });
            close();
            if (Object.keys(updateObj).length > 0 && onSave) {
                await onSave(updateObj);
            }
        };

        $dialog.find('#dlg-card-cancel').on('click', close);
        $dialog.find('#dlg-card-save').on('click', submit);
        $dialog.on('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                submit();
            }
        });
        $dialog.on('click', e => {
            if ($(e.target).hasClass('acu-edit-overlay')) close();
        });
    }

    function showAddRowModal(table, { onSubmit }) {
        const $ = getJQ();
        if (!$ || !table) return;
        const config = getConfig();
        $('.acu-edit-overlay').remove();

        const fieldsHtml = table.visibleColIndices.map(cIdx => {
            const headerName = normalizeCellValue(table.headers[cIdx]) || `列${cIdx}`;
            return `
                <div class="acu-card-edit-field">
                    <label class="acu-card-edit-label">${escapeHtml(headerName)}</label>
                    <textarea class="acu-card-edit-input" data-header="${escapeAttr(headerName)}" rows="1" spellcheck="false" placeholder="输入${escapeAttr(headerName)}..."></textarea>
                </div>
            `;
        }).join('');

        const $dialog = $(`
            <div class="acu-edit-overlay">
                <div class="acu-edit-dialog acu-theme-${escapeAttr(config.theme)}">
                    <div class="acu-edit-header">
                        <span><i class="fa-solid fa-plus" style="color:var(--acu-highlight); margin-right:6px;"></i>新增记录：${escapeHtml(table.name)}</span>
                        <span style="font-size:11px; color:var(--acu-text-sub); font-weight:normal;">Ctrl+Enter 提交</span>
                    </div>
                    <div class="acu-settings-content">${fieldsHtml}</div>
                    <div class="acu-dialog-btns">
                        <button class="acu-dialog-btn" id="dlg-add-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                        <button class="acu-dialog-btn acu-btn-confirm" id="dlg-add-save"><i class="fa-solid fa-check"></i> 新增</button>
                    </div>
                </div>
            </div>
        `);
        $('body').append($dialog);

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $dialog.remove();
        };
        unbindEsc = bindEscToClose(close);

        const submit = async () => {
            const dataObj = {};
            $dialog.find('.acu-card-edit-input').each(function () {
                const headerName = String($(this).data('header') || '');
                if (headerName) dataObj[headerName] = $(this).val();
            });
            close();
            if (onSubmit) await onSubmit(dataObj);
        };

        $dialog.find('#dlg-add-cancel').on('click', close);
        $dialog.find('#dlg-add-save').on('click', submit);
        $dialog.on('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                submit();
            }
        });
        $dialog.on('click', e => {
            if ($(e.target).hasClass('acu-edit-overlay')) close();
        });
        $dialog.find('.acu-card-edit-input').first().focus();
    }

    function showCellContextMenu(e, cellEl, { table, row, colIdx, state, actions }) {
        const $ = getJQ();
        const hostWin = getHostWindow();
        if (!$ || !table || !row) return;

        $('.acu-cell-menu, .acu-menu-backdrop').remove();
        const config = getConfig();
        const deleteKey = `${table.key}::${row.rowId}`;
        const isPendingDelete = state.pendingDeletes.has(deleteKey);
        const rowLocked = isRowLocked(table, row.dataRowIdx);
        const cellLocked = isCellLocked(table, row.dataRowIdx, colIdx);
        const deleteBlocked = isRowDeleteBlockedByLock(table, row.dataRowIdx);
        const api = getDB();
        const supportsLockApi = Boolean(api && typeof api.toggleTableRowLock === 'function');

        const $backdrop = $('<div class="acu-menu-backdrop"></div>');
        const $menu = $(`
            <div class="acu-cell-menu acu-theme-${escapeAttr(config.theme)}">
                <div class="acu-cell-menu-item ${cellLocked ? 'is-disabled' : ''}" id="act-edit">
                    <i class="fa-solid fa-pen"></i><span>${cellLocked ? '已锁定 (不可编辑)' : '编辑内容'}</span>
                </div>
                <div class="acu-cell-menu-item is-accent ${rowLocked ? 'is-disabled' : ''}" id="act-edit-card">
                    <i class="fa-solid fa-edit"></i><span>${rowLocked ? '整行已锁定' : '整体编辑'}</span>
                </div>
                <div class="acu-cell-menu-item is-info" id="act-insert">
                    <i class="fa-solid fa-plus"></i><span>新增一行</span>
                </div>
                ${supportsLockApi ? `
                    <div class="acu-cell-menu-sep"></div>
                    <div class="acu-cell-menu-item is-warn" id="act-lock-cell">
                        <i class="fa-solid ${cellLocked ? 'fa-unlock' : 'fa-lock'}"></i><span>${cellLocked ? '解锁此格' : '锁定此格'}</span>
                    </div>
                    <div class="acu-cell-menu-item is-warn" id="act-lock-row">
                        <i class="fa-solid ${rowLocked ? 'fa-unlock-keyhole' : 'fa-shield-halved'}"></i><span>${rowLocked ? '解锁整行' : '锁定整行'}</span>
                    </div>
                ` : ''}
                <div class="acu-cell-menu-sep"></div>
                ${isPendingDelete
                    ? '<div class="acu-cell-menu-item is-success" id="act-restore"><i class="fa-solid fa-undo"></i><span>取消删除</span></div>'
                    : `<div class="acu-cell-menu-item is-danger ${deleteBlocked ? 'is-disabled' : ''}" id="act-delete"><i class="fa-solid fa-trash"></i><span>${deleteBlocked ? '已锁定 (不可删)' : '标记删除整行'}</span></div>`
                }
                <div class="acu-cell-menu-item" id="act-close">
                    <i class="fa-solid fa-times"></i><span>关闭菜单</span>
                </div>
            </div>
        `);

        $('body').append($backdrop, $menu);

        const mWidth = $menu.outerWidth() || 170;
        const mHeight = $menu.outerHeight() || 220;
        const winW = (hostWin && hostWin.innerWidth) || $(window).width() || 1024;
        const winH = (hostWin && hostWin.innerHeight) || $(window).height() || 768;

        let left = e.clientX + 6;
        let top = e.clientY + 6;
        if (left + mWidth > winW - 8) left = e.clientX - mWidth - 6;
        if (top + mHeight > winH - 8) top = e.clientY - mHeight - 6;
        left = Math.max(8, left);
        top = Math.max(8, top);
        $menu.css({ top: `${top}px`, left: `${left}px` });

        let unbindEsc = () => {};
        const closeAll = () => {
            unbindEsc();
            $menu.remove();
            $backdrop.remove();
        };
        unbindEsc = bindEscToClose(closeAll);

        $backdrop.on('click', ev => { ev.stopPropagation(); closeAll(); });
        $menu.find('#act-close').on('click', closeAll);

        $menu.find('#act-edit').on('click', () => {
            closeAll();
            if (cellLocked) {
                showToast('warning', '该单元格或其所在行/列已锁定，请先解锁');
                return;
            }
            const headerName = normalizeCellValue(table.headers[colIdx]) || `列${colIdx}`;
            const rawVal = normalizeCellValue(row.cells[colIdx]);
            showEditCellModal({
                title: `编辑：${table.name} / ${headerName}`,
                initialValue: rawVal,
                onSave: async newVal => {
                    if (newVal === rawVal) return;
                    await actions.saveCellEdit(table, row, colIdx, headerName, newVal);
                },
            });
        });

        $menu.find('#act-edit-card').on('click', () => {
            closeAll();
            if (rowLocked) {
                showToast('warning', '该行已锁定，请先解锁后再整体编辑');
                return;
            }
            showCardEditModal(table, row, {
                onSave: async updateObj => {
                    await actions.saveRowEdit(table, row, updateObj);
                },
            });
        });

        $menu.find('#act-insert').on('click', () => {
            closeAll();
            showAddRowModal(table, {
                onSubmit: async dataObj => {
                    await actions.insertNewRow(table, dataObj);
                },
            });
        });

        $menu.find('#act-lock-cell').on('click', () => {
            closeAll();
            const ok = crudService.toggleCellLock(api, table.key, row.dataRowIdx, colIdx);
            if (ok) {
                showToast('info', cellLocked ? '已解锁单元格' : '已锁定单元格');
                actions.refresh(false);
            }
        });

        $menu.find('#act-lock-row').on('click', () => {
            closeAll();
            const ok = crudService.toggleRowLock(api, table.key, row.dataRowIdx);
            if (ok) {
                showToast('info', rowLocked ? '已解锁整行' : '已锁定整行');
                actions.refresh(false);
            }
        });

        $menu.find('#act-delete').on('click', () => {
            closeAll();
            if (deleteBlocked) {
                showToast('warning', '此行已被锁定或包含锁定单元格，无法删除');
                return;
            }
            actions.markPendingDelete(table.key, table.name, row.rowId);
        });

        $menu.find('#act-restore').on('click', () => {
            closeAll();
            actions.unmarkPendingDelete(table.key, row.rowId);
        });
    }

    function showDashSlotSettingsModal(slotId, tablesByName, { onUpdated }) {
        const $ = getJQ();
        if (!$) return;
        const config = getConfig();
        const currentDashCfg = getDashConfig();
        const defaults = {};
        for (const id of DASHBOARD_SLOT_IDS) defaults[id] = { isEmpty: true };
        const currentSlotCfg = { ...defaults[slotId], ...(currentDashCfg[slotId] || {}) };

        const tableNames = Object.keys(tablesByName || {});
        let activeTableName = currentSlotCfg.text || '';
        if (activeTableName && !tableNames.includes(activeTableName)) {
            activeTableName = tableNames.find(k => k.includes(activeTableName)) || '';
        }

        $('.acu-edit-overlay').remove();
        const $dialog = $(`
            <div class="acu-edit-overlay">
                <div class="acu-edit-dialog acu-dialog-sm acu-theme-${escapeAttr(config.theme)}">
                    <div class="acu-edit-header">
                        <button id="dlg-slot-reset" class="acu-dialog-btn" style="padding:4px 10px !important; font-size:12px !important;">
                            <i class="fa-solid fa-undo"></i> 重置
                        </button>
                        <span>仪表盘卡槽配置</span>
                        <div style="width:52px;"></div>
                    </div>
                    <div class="acu-settings-content" style="display:flex; flex-direction:column; gap:14px;">
                        <div>
                            <label class="acu-card-edit-label">显示标题</label>
                            <input type="text" id="slot-title" class="acu-card-edit-input" />
                        </div>
                        <div>
                            <label class="acu-card-edit-label">绑定表格</label>
                            <select id="slot-table" class="acu-nice-select" style="width:100% !important;">
                                <option value="">-- 请选择 --</option>
                                ${tableNames.map(n => `<option value="${escapeAttr(n)}" ${n === activeTableName ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="acu-card-edit-label">展示规则</label>
                            <select id="slot-rule" class="acu-nice-select" style="width:100% !important;">
                                <option value="kv" ${currentSlotCfg.rule === 'kv' ? 'selected' : ''}>卡片展示 (键值)</option>
                                <option value="capsule" ${currentSlotCfg.rule !== 'kv' ? 'selected' : ''}>表格总览 (胶囊)</option>
                            </select>
                        </div>
                        <div id="set-kv-area" style="display:none; flex-direction:column; gap:12px;">
                            <div>
                                <label class="acu-card-edit-label">选择记录</label>
                                <select id="slot-kv-card" class="acu-nice-select" style="width:100% !important;"></select>
                            </div>
                            <div>
                                <label class="acu-card-edit-label">展示列 (多选)</label>
                                <div id="slot-kv-cols" style="display:flex; flex-direction:column; gap:6px; max-height:150px; overflow-y:auto; background:var(--acu-input-bg); padding:8px; border-radius:8px; border:1px solid var(--acu-border);"></div>
                            </div>
                        </div>
                        <div id="set-cap-area" style="display:none; flex-direction:column; gap:12px;">
                            <div>
                                <label class="acu-card-edit-label">选择展示列</label>
                                <select id="slot-cap-col" class="acu-nice-select" style="width:100% !important;"></select>
                            </div>
                            <div>
                                <label class="acu-card-edit-label">每行列数</label>
                                <select id="slot-cap-cols-count" class="acu-nice-select" style="width:100% !important;">
                                    <option value="0">自动</option>
                                    <option value="2">2 列 (带图标)</option>
                                    <option value="3">3 列</option>
                                    <option value="4">4 列</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="acu-dialog-btns">
                        <button class="acu-dialog-btn" id="dlg-slot-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                        <button class="acu-dialog-btn acu-btn-confirm" id="dlg-slot-save"><i class="fa-solid fa-check"></i> 保存</button>
                    </div>
                </div>
            </div>
        `);
        $dialog.find('#slot-title').val(currentSlotCfg.title || '');
        $('body').append($dialog);

        const refreshOptions = () => {
            const tName = $dialog.find('#slot-table').val();
            const rule = $dialog.find('#slot-rule').val();
            if (!tName || !tablesByName[tName]) {
                $dialog.find('#set-kv-area, #set-cap-area').hide();
                return;
            }
            const table = tablesByName[tName];
            const $cardSel = $dialog.find('#slot-kv-card').empty();
            const $colsDiv = $dialog.find('#slot-kv-cols').empty();
            const $capColSel = $dialog.find('#slot-cap-col').empty();

            for (const r of table.rows) {
                const label = normalizeCellValue(r.cells[1]).trim() || `第 ${r.dataRowIdx + 1} 行`;
                const $opt = $('<option>').val(label).text(label);
                if (currentSlotCfg.card === label) $opt.prop('selected', true);
                $cardSel.append($opt);
            }

            for (const cIdx of table.visibleColIndices) {
                const hName = normalizeCellValue(table.headers[cIdx]) || `列${cIdx}`;
                const checked = currentSlotCfg.showCols === undefined
                    || (Array.isArray(currentSlotCfg.showCols) && currentSlotCfg.showCols.includes(cIdx));
                $colsDiv.append(`
                    <label style="display:flex; align-items:center; gap:8px; font-size:12px; cursor:pointer;">
                        <input type="checkbox" class="acu-kv-col-check" value="${cIdx}" ${checked ? 'checked' : ''} />
                        <span>${escapeHtml(hName)}</span>
                    </label>
                `);

                const $capOpt = $('<option>').val(String(cIdx)).text(hName);
                if (Number(currentSlotCfg.capCol) === cIdx || (currentSlotCfg.capCol === undefined && cIdx === table.visibleColIndices[0])) {
                    $capOpt.prop('selected', true);
                }
                $capColSel.append($capOpt);
            }

            $dialog.find('#slot-cap-cols-count').val(String(currentSlotCfg.capCols || 0));
            if (rule === 'kv') {
                $dialog.find('#set-kv-area').css('display', 'flex');
                $dialog.find('#set-cap-area').hide();
            } else {
                $dialog.find('#set-kv-area').hide();
                $dialog.find('#set-cap-area').css('display', 'flex');
            }
        };

        $dialog.find('#slot-table').on('change', function () {
            refreshOptions();
            const val = $(this).val();
            if (val) {
                $dialog.find('#slot-title').val(val.endsWith('表') ? val.slice(0, -1) : val);
            }
        });
        $dialog.find('#slot-rule').on('change', refreshOptions);
        refreshOptions();

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $dialog.remove();
        };
        unbindEsc = bindEscToClose(close);

        $dialog.find('#dlg-slot-reset').on('click', () => {
            currentDashCfg[slotId] = { isEmpty: true };
            saveDashConfig(currentDashCfg);
            close();
            if (onUpdated) onUpdated();
        });
        $dialog.find('#dlg-slot-cancel').on('click', close);
        $dialog.find('#dlg-slot-save').on('click', () => {
            const newText = $dialog.find('#slot-table').val();
            if (!newText) {
                showToast('warning', '请先选择要绑定的表格');
                return;
            }
            const newRule = $dialog.find('#slot-rule').val();
            const entry = {
                isEmpty: false,
                title: $dialog.find('#slot-title').val() || newText,
                text: newText,
                rule: newRule,
            };
            if (newRule === 'kv') {
                entry.card = $dialog.find('#slot-kv-card').val();
                const cols = [];
                $dialog.find('.acu-kv-col-check:checked').each(function () {
                    cols.push(Number($(this).val()));
                });
                entry.showCols = cols;
            } else {
                entry.capCol = Number($dialog.find('#slot-cap-col').val()) || 1;
                entry.capCols = Number($dialog.find('#slot-cap-cols-count').val()) || 0;
            }
            currentDashCfg[slotId] = entry;
            saveDashConfig(currentDashCfg);
            close();
            if (onUpdated) onUpdated();
        });
        $dialog.on('click', e => {
            if ($(e.target).hasClass('acu-edit-overlay')) close();
        });
    }

    function showSettingsModal(allTableNames, { onRender, onEnterSort, onResetOrder }) {
        const $ = getJQ();
        if (!$) return;
        $('.acu-edit-overlay').remove();

        const config = getConfig();
        const reversedTables = getReverseOrderTables();
        const hiddenTables = getHiddenTables();
        const hasOptionTable = allTableNames.some(n => n.includes('选项'));

        const isCustomHighlight = Boolean(config.highlightColor && !HIGHLIGHT_COLORS[config.highlightColor] && String(config.highlightColor).startsWith('#'));
        const isCustomTitle = Boolean(config.titleColor && !HIGHLIGHT_COLORS[config.titleColor] && String(config.titleColor).startsWith('#'));
        const rainbowGrad = 'conic-gradient(red, orange, yellow, green, blue, indigo, violet, red)';

        const $dialog = $(`
            <div class="acu-edit-overlay">
                <div class="acu-edit-dialog acu-theme-${escapeAttr(config.theme)}">
                    <div class="acu-edit-header">
                        <span>前端设置 <small style="color:var(--acu-text-sub); font-weight:normal;">v${SCRIPT_VERSION}</small></span>
                        <button id="dlg-close" class="acu-close-pill">完成</button>
                    </div>
                    <div class="acu-settings-content">
                        <div class="acu-section-header active" data-target="sec-appearance">
                            <div class="acu-section-title"><i class="fa-solid fa-palette"></i> 主题与外观</div>
                            <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                        </div>
                        <div class="acu-section-content" id="sec-appearance" style="display:block;">
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">前端主题</span></div>
                                <div class="acu-input-col">
                                    <select id="cfg-theme" class="acu-nice-select">
                                        ${THEMES.map(t => `<option value="${t.id}" ${t.id === config.theme ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col">
                                    <span class="acu-label-main">数据库面板主题覆写</span>
                                    <span class="acu-label-sub">同步美化龙血玄黄 2.2+ 新 UI (#acu-app-v2)</span>
                                </div>
                                <div class="acu-input-col">
                                    <select id="cfg-db-theme" class="acu-nice-select">
                                        <option value="default" ${config.dbTheme === 'default' ? 'selected' : ''}>保持数据库原生</option>
                                        ${THEMES.map(t => `<option value="${t.id}" ${t.id === config.dbTheme ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">字体样式</span></div>
                                <div class="acu-input-col">
                                    <select id="cfg-font-family" class="acu-nice-select">
                                        ${FONTS.map(f => `<option value="${f.id}" ${f.id === config.fontFamily ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">正文字体大小</span></div>
                                <div class="acu-input-col">
                                    <div class="acu-stepper">
                                        <button class="acu-step-btn minus" data-key="fontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-minus"></i></button>
                                        <div class="acu-step-val" id="val-fontSize">${config.fontSize}</div>
                                        <button class="acu-step-btn plus" data-key="fontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-plus"></i></button>
                                    </div>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">卡片宽度 (px)</span></div>
                                <div class="acu-input-col">
                                    <div class="acu-stepper">
                                        <button class="acu-step-btn minus" data-key="cardWidth" data-step="10" data-min="220" data-max="520"><i class="fa-solid fa-minus"></i></button>
                                        <div class="acu-step-val" id="val-cardWidth">${config.cardWidth}</div>
                                        <button class="acu-step-btn plus" data-key="cardWidth" data-step="10" data-min="220" data-max="520"><i class="fa-solid fa-plus"></i></button>
                                    </div>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col">
                                    <span class="acu-label-main">新增/变更内容高亮</span>
                                    <span class="acu-label-sub">按稳定 row_id 精确比对本轮变更</span>
                                </div>
                                <div class="acu-input-col">
                                    <label class="acu-switch">
                                        <input type="checkbox" id="cfg-new" ${config.highlightNew ? 'checked' : ''} />
                                        <span class="acu-slider-switch"></span>
                                    </label>
                                </div>
                            </div>
                            <div class="acu-control-row" id="row-highlight-color" style="display:${config.highlightNew ? 'flex' : 'none'};">
                                <div class="acu-color-row" id="cfg-color-opts">
                                    ${Object.keys(HIGHLIGHT_COLORS).map(k => `<div class="acu-color-circle ${config.highlightColor === k ? 'selected' : ''}" data-val="${k}" data-type="highlight" title="${HIGHLIGHT_COLORS[k].name}" style="background-color:${HIGHLIGHT_COLORS[k].main}"></div>`).join('')}
                                    <div class="acu-custom-color-btn ${isCustomHighlight ? 'selected' : ''}" title="自定义高亮色">
                                        <div class="acu-custom-bg" style="background:${isCustomHighlight ? escapeAttr(config.highlightColor) : rainbowGrad}"></div>
                                        <input type="color" id="cfg-highlight-custom" value="${isCustomHighlight ? escapeAttr(config.highlightColor) : '#d35400'}" />
                                    </div>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">字段标题自定义颜色</span></div>
                                <div class="acu-input-col">
                                    <label class="acu-switch">
                                        <input type="checkbox" id="cfg-custom-title" ${config.customTitleColor ? 'checked' : ''} />
                                        <span class="acu-slider-switch"></span>
                                    </label>
                                </div>
                            </div>
                            <div class="acu-control-row" id="row-title-color" style="display:${config.customTitleColor ? 'flex' : 'none'};">
                                <div class="acu-color-row" id="cfg-title-color-opts">
                                    ${Object.keys(HIGHLIGHT_COLORS).map(k => `<div class="acu-color-circle ${config.titleColor === k ? 'selected' : ''}" data-val="${k}" data-type="title" title="${HIGHLIGHT_COLORS[k].name}" style="background-color:${HIGHLIGHT_COLORS[k].main}"></div>`).join('')}
                                    <div class="acu-custom-color-btn ${isCustomTitle ? 'selected' : ''}" title="自定义标题色">
                                        <div class="acu-custom-bg" style="background:${isCustomTitle ? escapeAttr(config.titleColor) : rainbowGrad}"></div>
                                        <input type="color" id="cfg-title-custom" value="${isCustomTitle ? escapeAttr(config.titleColor) : '#d35400'}" />
                                    </div>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col">
                                    <span class="acu-label-main">长文本限高折叠</span>
                                    <span class="acu-label-sub">限制单个长字段高度并允许内部滚动</span>
                                </div>
                                <div class="acu-input-col">
                                    <label class="acu-switch">
                                        <input type="checkbox" id="cfg-limit-height" ${config.limitLongText ? 'checked' : ''} />
                                        <span class="acu-slider-switch"></span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div class="acu-section-header" data-target="sec-layout">
                            <div class="acu-section-title"><i class="fa-solid fa-layer-group"></i> 布局与交互</div>
                            <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                        </div>
                        <div class="acu-section-content" id="sec-layout">
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">卡片排列方向</span></div>
                                <div class="acu-input-col">
                                    <select id="cfg-layout" class="acu-nice-select">
                                        <option value="vertical" ${config.layout === 'vertical' ? 'selected' : ''}>竖向瀑布流</option>
                                        <option value="horizontal" ${config.layout === 'horizontal' ? 'selected' : ''}>横向滚动画廊</option>
                                    </select>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">前端挂载位置</span></div>
                                <div class="acu-input-col">
                                    <select id="cfg-frontend-pos" class="acu-nice-select">
                                        <option value="bottom" ${config.frontendPosition === 'bottom' ? 'selected' : ''}>聊天上下文底部</option>
                                        <option value="message" ${config.frontendPosition === 'message' ? 'selected' : ''}>最新消息内部</option>
                                    </select>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">导航标签列数</span></div>
                                <div class="acu-input-col">
                                    <select id="cfg-grid-cols" class="acu-nice-select">
                                        <option value="0" ${!config.gridColumns ? 'selected' : ''}>自适应</option>
                                        <option value="2" ${Number(config.gridColumns) === 2 ? 'selected' : ''}>2 列</option>
                                        <option value="3" ${Number(config.gridColumns) === 3 ? 'selected' : ''}>3 列</option>
                                        <option value="4" ${Number(config.gridColumns) === 4 ? 'selected' : ''}>4 列</option>
                                        <option value="5" ${Number(config.gridColumns) === 5 ? 'selected' : ''}>5 列</option>
                                        <option value="6" ${Number(config.gridColumns) === 6 ? 'selected' : ''}>6 列</option>
                                    </select>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">收起外观</span></div>
                                <div class="acu-input-col">
                                    <select id="cfg-collapse-pos" class="acu-nice-select" style="display:${config.collapseStyle === 'pill' ? 'block' : 'none'}; min-width:76px;">
                                        <option value="left" ${config.collapsePosition === 'left' ? 'selected' : ''}>左侧</option>
                                        <option value="center" ${config.collapsePosition === 'center' ? 'selected' : ''}>居中</option>
                                        <option value="right" ${config.collapsePosition === 'right' ? 'selected' : ''}>右侧</option>
                                    </select>
                                    <select id="cfg-collapse-style" class="acu-nice-select">
                                        <option value="bar" ${config.collapseStyle === 'bar' ? 'selected' : ''}>全宽窄条</option>
                                        <option value="pill" ${config.collapseStyle === 'pill' ? 'selected' : ''}>胶囊按钮</option>
                                    </select>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">每页显示卡片数</span></div>
                                <div class="acu-input-col">
                                    <div class="acu-stepper">
                                        <button class="acu-step-btn minus" data-key="itemsPerPage" data-step="5" data-min="5" data-max="100"><i class="fa-solid fa-minus"></i></button>
                                        <div class="acu-step-val" id="val-itemsPerPage">${config.itemsPerPage || 20}</div>
                                        <button class="acu-step-btn plus" data-key="itemsPerPage" data-step="5" data-min="5" data-max="100"><i class="fa-solid fa-plus"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="acu-section-header" data-target="sec-actions">
                            <div class="acu-section-title">
                                <i class="fa-solid fa-list-check"></i> 行动选项面板
                                ${!hasOptionTable ? '<span style="font-size:11px; color:#e74c3c; font-weight:normal;">(当前未检测到选项表)</span>' : ''}
                            </div>
                            <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                        </div>
                        <div class="acu-section-content" id="sec-actions">
                            <div class="acu-control-row">
                                <div class="acu-label-col">
                                    <span class="acu-label-main">独立选项面板</span>
                                    <span class="acu-label-sub">关闭后选项表将作为普通标签页展示</span>
                                </div>
                                <div class="acu-input-col">
                                    <label class="acu-switch">
                                        <input type="checkbox" id="cfg-show-option" ${config.showOptionPanel ? 'checked' : ''} />
                                        <span class="acu-slider-switch"></span>
                                    </label>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">点击选项直接发送</span></div>
                                <div class="acu-input-col">
                                    <label class="acu-switch">
                                        <input type="checkbox" id="cfg-auto-send" ${config.clickOptionToAutoSend ? 'checked' : ''} />
                                        <span class="acu-slider-switch"></span>
                                    </label>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">选项字体大小</span></div>
                                <div class="acu-input-col">
                                    <div class="acu-stepper">
                                        <button class="acu-step-btn minus" data-key="optionFontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-minus"></i></button>
                                        <div class="acu-step-val" id="val-optionFontSize">${config.optionFontSize || 13}</div>
                                        <button class="acu-step-btn plus" data-key="optionFontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-plus"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="acu-section-header" data-target="sec-dashboard">
                            <div class="acu-section-title"><i class="fa-solid fa-tachometer-alt"></i> 仪表盘</div>
                            <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                        </div>
                        <div class="acu-section-content" id="sec-dashboard">
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">启用仪表盘</span></div>
                                <div class="acu-input-col">
                                    <label class="acu-switch">
                                        <input type="checkbox" id="cfg-show-dash" ${config.showDashboard ? 'checked' : ''} />
                                        <span class="acu-slider-switch"></span>
                                    </label>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">仪表盘位置</span></div>
                                <div class="acu-input-col">
                                    <select id="cfg-dash-pos" class="acu-nice-select">
                                        <option value="embedded" ${config.dashboardPosition === 'embedded' ? 'selected' : ''}>嵌入最新消息内</option>
                                        <option value="panel" ${config.dashboardPosition === 'panel' ? 'selected' : ''}>导航悬浮标签页</option>
                                    </select>
                                </div>
                            </div>
                            <div class="acu-control-row">
                                <div class="acu-label-col"><span class="acu-label-main">仪表盘字体大小</span></div>
                                <div class="acu-input-col">
                                    <div class="acu-stepper">
                                        <button class="acu-step-btn minus" data-key="dashboardFontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-minus"></i></button>
                                        <div class="acu-step-val" id="val-dashboardFontSize">${config.dashboardFontSize || 13}</div>
                                        <button class="acu-step-btn plus" data-key="dashboardFontSize" data-step="1" data-min="10" data-max="20"><i class="fa-solid fa-plus"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="acu-section-header" data-target="sec-table-mgmt">
                            <div class="acu-section-title"><i class="fa-solid fa-table"></i> 表格管理 (${allTableNames.length})</div>
                            <i class="fa-solid fa-chevron-right acu-section-icon"></i>
                        </div>
                        <div class="acu-section-content" id="sec-table-mgmt">
                            ${allTableNames.map(tName => {
                                const isHidden = hiddenTables.includes(tName);
                                const isReversed = reversedTables.includes(tName);
                                return `
                                    <div class="acu-control-row">
                                        <div class="acu-label-col"><span class="acu-label-main">${escapeHtml(tName)}</span></div>
                                        <div class="acu-input-col">
                                            <label style="display:flex; align-items:center; gap:5px; cursor:pointer;">
                                                <input type="checkbox" class="acu-reverse-check" value="${escapeAttr(tName)}" ${isReversed ? 'checked' : ''} />
                                                <span style="font-size:12px; color:var(--acu-text-sub);">倒序</span>
                                            </label>
                                            <i class="fa-solid ${isHidden ? 'fa-eye-slash' : 'fa-eye'} acu-visibility-toggle" data-table="${escapeAttr(tName)}" style="cursor:pointer; color:var(--acu-text-sub); font-size:15px; width:20px; text-align:center;" title="${isHidden ? '点击显示' : '点击隐藏'}"></i>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>

                        <div style="display:flex; gap:10px; margin-top:12px;">
                            <button class="acu-btn-block" id="btn-enter-sort"><i class="fa-solid fa-arrows-left-right"></i> 调整导航排序</button>
                            <button class="acu-btn-block" id="btn-reset-order" title="按数据库 orderNo 重置默认顺序"><i class="fa-solid fa-rotate-left"></i> 恢复默认表序</button>
                        </div>
                    </div>
                </div>
            </div>
        `);
        $('body').append($dialog);

        const updateCfg = (patch, shouldRender = false) => {
            const merged = saveConfig(patch);
            applyConfigStyles(merged);
            if (shouldRender && onRender) onRender(false);
        };

        $dialog.find('.acu-section-header').on('click', function () {
            const $this = $(this);
            const $target = $dialog.find(`#${$this.data('target')}`);
            const isOpen = $this.hasClass('active');
            $dialog.find('.acu-section-header.active').not(this).removeClass('active');
            $dialog.find('.acu-section-content:visible').not($target).slideUp(180);
            if (isOpen) {
                $this.removeClass('active');
                $target.slideUp(180);
            } else {
                $this.addClass('active');
                $target.slideDown(180);
            }
        });

        $dialog.find('#cfg-theme').on('change', function () {
            const newTheme = $(this).val();
            const allThemes = THEMES.map(t => `acu-theme-${t.id}`).join(' ');
            $dialog.find('.acu-edit-dialog').removeClass(allThemes).addClass(`acu-theme-${newTheme}`);
            updateCfg({ theme: newTheme });
        });
        $dialog.find('#cfg-db-theme').on('change', function () { updateCfg({ dbTheme: $(this).val() }); });
        $dialog.find('#cfg-font-family').on('change', function () { updateCfg({ fontFamily: $(this).val() }); });
        $dialog.find('#cfg-layout').on('change', function () { updateCfg({ layout: $(this).val() }, true); });
        $dialog.find('#cfg-frontend-pos').on('change', function () { updateCfg({ frontendPosition: $(this).val() }, true); });
        $dialog.find('#cfg-grid-cols').on('change', function () { updateCfg({ gridColumns: Number($(this).val()) || 0 }, true); });
        $dialog.find('#cfg-collapse-style').on('change', function () {
            const val = $(this).val();
            $dialog.find('#cfg-collapse-pos').toggle(val === 'pill');
            updateCfg({ collapseStyle: val }, true);
        });
        $dialog.find('#cfg-collapse-pos').on('change', function () { updateCfg({ collapsePosition: $(this).val() }, true); });
        $dialog.find('#cfg-limit-height').on('change', function () { updateCfg({ limitLongText: $(this).is(':checked') }, true); });
        $dialog.find('#cfg-show-option').on('change', function () { updateCfg({ showOptionPanel: $(this).is(':checked') }, true); });
        $dialog.find('#cfg-auto-send').on('change', function () { updateCfg({ clickOptionToAutoSend: $(this).is(':checked') }); });
        $dialog.find('#cfg-show-dash').on('change', function () { updateCfg({ showDashboard: $(this).is(':checked') }, true); });
        $dialog.find('#cfg-dash-pos').on('change', function () { updateCfg({ dashboardPosition: $(this).val() }, true); });

        $dialog.find('#cfg-new').on('change', function () {
            const checked = $(this).is(':checked');
            $dialog.find('#row-highlight-color').css('display', checked ? 'flex' : 'none');
            updateCfg({ highlightNew: checked }, true);
        });
        $dialog.find('#cfg-custom-title').on('change', function () {
            const checked = $(this).is(':checked');
            $dialog.find('#row-title-color').css('display', checked ? 'flex' : 'none');
            updateCfg({ customTitleColor: checked });
        });

        $dialog.find('.acu-color-circle').on('click', function () {
            const type = $(this).data('type');
            const val = $(this).data('val');
            $(this).siblings('.acu-color-circle').removeClass('selected');
            $(this).addClass('selected');
            $(this).parent().find('.acu-custom-color-btn').removeClass('selected')
                .find('.acu-custom-bg').css('background', rainbowGrad);
            updateCfg(type === 'highlight' ? { highlightColor: val } : { titleColor: val });
        });

        $dialog.find('#cfg-highlight-custom').on('input change', function () {
            const hex = $(this).val();
            $dialog.find('#cfg-color-opts .acu-color-circle').removeClass('selected');
            $(this).closest('.acu-custom-color-btn').addClass('selected').find('.acu-custom-bg').css('background', hex);
            updateCfg({ highlightColor: hex });
        });
        $dialog.find('#cfg-title-custom').on('input change', function () {
            const hex = $(this).val();
            $dialog.find('#cfg-title-color-opts .acu-color-circle').removeClass('selected');
            $(this).closest('.acu-custom-color-btn').addClass('selected').find('.acu-custom-bg').css('background', hex);
            updateCfg({ titleColor: hex });
        });

        $dialog.find('.acu-step-btn').on('click', function () {
            const $btn = $(this);
            const key = String($btn.data('key'));
            const step = Number($btn.data('step')) || 1;
            const min = Number($btn.data('min')) || 0;
            const max = Number($btn.data('max')) || 999;
            const $disp = $dialog.find(`#val-${key}`);
            const curr = Number($disp.text());
            const next = clamp((Number.isFinite(curr) ? curr : min) + ($btn.hasClass('plus') ? step : -step), min, max);
            $disp.text(next);
            updateCfg({ [key]: next }, key === 'itemsPerPage');
        });

        $dialog.find('.acu-reverse-check').on('change', function () {
            const tName = $(this).val();
            const checked = $(this).is(':checked');
            let list = getReverseOrderTables();
            if (checked) {
                if (!list.includes(tName)) list.push(tName);
            } else {
                list = list.filter(n => n !== tName);
            }
            saveReverseOrderTables(list);
            if (getActiveTabState() === tName && onRender) onRender(false);
        });

        $dialog.find('.acu-visibility-toggle').on('click', function () {
            const tName = $(this).data('table');
            let list = getHiddenTables();
            if (list.includes(tName)) {
                list = list.filter(n => n !== tName);
                $(this).removeClass('fa-eye-slash').addClass('fa-eye').attr('title', '点击隐藏');
            } else {
                list.push(tName);
                $(this).removeClass('fa-eye').addClass('fa-eye-slash').attr('title', '点击显示');
            }
            saveHiddenTables(list);
            if (onRender) onRender(false);
        });

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $dialog.remove();
            if (onRender) onRender(false);
        };
        unbindEsc = bindEscToClose(close);

        $dialog.find('#btn-enter-sort').on('click', () => {
            unbindEsc();
            $dialog.remove();
            if (onEnterSort) onEnterSort();
        });
        $dialog.find('#btn-reset-order').on('click', () => {
            saveTableOrder([]);
            showToast('info', '已恢复按数据库 orderNo 排序');
            if (onResetOrder) onResetOrder();
        });
        $dialog.find('#dlg-close').on('click', close);
        $dialog.on('click', e => {
            if ($(e.target).hasClass('acu-edit-overlay')) close();
        });
    }

    Object.assign(exports, { showQuickViewModal, showEditCellModal, showCardEditModal, showAddRowModal, showCellContextMenu, showDashSlotSettingsModal, showSettingsModal });
  },
  './app.js': function (exports, __require) {
    /**
     * 主应用控制器：
     * - 单一事件委托层（带命名空间 .acu_fe，杜绝重复绑定与内存泄漏）
     * - 轻量 childList-only MutationObserver + rAF 节流（流式生成零卡顿）
     * - 精确 inFlightWrites 并发守卫 + 上下文切换感知
     * - 完整 dispose() 卸载生命周期（热重载/禁用脚本零残留）
     */

    const { DEFAULT_ACTION_ORDER, EVENT_NS, INSTANCE_KEY, TAB_DASHBOARD, } = __require('./constants.js');
    const { mountEmbeddedDashboard, renderDashboardHtml, toggleEmbeddedDashboardCollapse, } = __require('./dashboard.js');
    const { computeDiffMap, crudService, isRowDeleteBlockedByLock, processJsonData, readTableDataSnapshot, } = __require('./data.js');
    const { fillOrSendOptionText, getDB, getHistoryContextKey, getHostDocument, getHostWindow, getJQ, isFillInProgress, openDatabaseHome, openDatabaseVisualizer, showToast, triggerManualUpdate, } = __require('./host.js');
    const { showAddRowModal, showCellContextMenu, showDashSlotSettingsModal, showQuickViewModal, showSettingsModal, } = __require('./modals.js');
    const { computeOptionGridColumns, extractOptionItems, mountEmbeddedOptions, toggleEmbeddedOptionsCollapse, } = __require('./optionsPanel.js');
    const { getActiveTabState, getConfig, getHiddenTables, getSavedActionOrder, getSavedTableOrder, getTableHeights, getTableStyles, getUiCollapsed, loadContextSnapshot, saveActionOrder, saveActiveTabState, saveContextSnapshot, saveTableHeights, saveTableOrder, saveTableStyles, saveUiCollapsed, } = __require('./storage.js');
    const { applyConfigStyles, buildCssVarsObject, cssVarsToInlineStyle, installMainStyles, uninstallAllStyles, } = __require('./styles.js');
    const { renderTablePanelHtml } = __require('./tableView.js');
    const { debounce, escapeAttr, escapeHtml, getIconForTableName, isOptionTableName, rafThrottle, } = __require('./utils.js');

    function createVisualizerApp() {
        const state = {
            initialized: false,
            disposed: false,
            contextKey: '',
            rawData: null,
            tablesByName: {},
            tablesByKey: {},
            allOrderedNames: [],
            regularTables: {},
            regularOrderedNames: [],
            optionTables: [],
            diffMap: new Set(),
            isCollapsed: getUiCollapsed(),
            isEditingOrder: false,
            isDashEditing: false,
            isMultiSelectMode: false,
            isFillBusy: false,
            inFlightWrites: 0,
            pendingDeletes: new Map(), // key: `${sheetKey}::${rowId}` -> { sheetKey, tableName, rowId }
            currentPage: 1,
            searchTerm: '',
            panelScrollTop: 0,
            hideOptionsUntilUpdate: false,
            lastOptionSignature: '',
            sortSelectedEl: null,
            isComposingSearch: false,
        };

        let chatObserver = null;
        let initPollTimer = null;
        let boundApi = null;
        let eventsBound = false;

        const getOrderedTabNames = (regularNames, regularMap) => {
            const savedOrder = getSavedTableOrder();
            if (!savedOrder || savedOrder.length === 0) return regularNames;
            const validSaved = savedOrder.filter(name => Boolean(regularMap[name]));
            const remainder = regularNames.filter(name => !validSaved.includes(name));
            return validSaved.concat(remainder);
        };

        const getActionButtonsHtml = () => {
            const busyIcon = state.isFillBusy ? 'fa-spinner fa-spin' : 'fa-bolt';
            const busyCls = state.isFillBusy ? 'acu-btn-busy' : '';
            const defs = {
                'acu-btn-open-db': '<button type="button" class="acu-action-btn" id="acu-btn-open-db" title="打开数据库主界面"><i class="fa-solid fa-database"></i></button>',
                'acu-btn-open-visualizer': '<button type="button" class="acu-action-btn" id="acu-btn-open-visualizer" title="打开数据库表格编辑器"><i class="fa-solid fa-table-cells"></i></button>',
                'acu-btn-manual-update': `<button type="button" class="acu-action-btn ${busyCls}" id="acu-btn-manual-update" title="${state.isFillBusy ? '数据库更新中...' : '立即手动更新'}"><i class="fa-solid ${busyIcon}"></i></button>`,
                'acu-btn-settings': '<button type="button" class="acu-action-btn" id="acu-btn-settings" title="前端设置"><i class="fa-solid fa-cog"></i></button>',
                'acu-btn-toggle': `<button type="button" class="acu-action-btn" id="acu-btn-toggle" title="${state.isCollapsed ? '展开导航' : '收起导航'}"><i class="fa-solid ${state.isCollapsed ? 'fa-chevron-up' : 'fa-chevron-down'}"></i></button>`,
            };

            const saved = getSavedActionOrder() || DEFAULT_ACTION_ORDER;
            const finalOrder = saved.filter(k => Boolean(defs[k]));
            for (const k of DEFAULT_ACTION_ORDER) {
                if (!finalOrder.includes(k)) finalOrder.push(k);
            }
            return finalOrder.map(k => defs[k]).join('');
        };

        const syncContextIfChanged = () => {
            const nextKey = getHistoryContextKey();
            if (nextKey === state.contextKey) return false;
            state.contextKey = nextKey;
            state.rawData = null;
            state.diffMap.clear();
            state.pendingDeletes.clear();
            state.isMultiSelectMode = false;
            state.searchTerm = '';
            state.currentPage = 1;
            state.panelScrollTop = 0;
            state.hideOptionsUntilUpdate = false;
            state.lastOptionSignature = '';
            return true;
        };

        const updateRefreshButtonVisual = () => {
            const $ = getJQ();
            if (!$) return;
            const $btn = $('#acu-btn-refresh');
            if (!$btn.length) return;
            if (state.pendingDeletes.size > 0) {
                $btn.html('<i class="fa-solid fa-save"></i>')
                    .addClass('acu-btn-save-mode')
                    .attr('title', `确认删除已标记的 ${state.pendingDeletes.size} 行`);
            } else {
                $btn.html('<i class="fa-solid fa-sync-alt"></i>')
                    .removeClass('acu-btn-save-mode')
                    .attr('title', '刷新数据');
            }
        };

        const updateManualBusyVisual = () => {
            const $ = getJQ();
            if (!$) return;
            const $btn = $('#acu-btn-manual-update');
            if (!$btn.length) return;
            $btn.toggleClass('acu-btn-busy', state.isFillBusy)
                .attr('title', state.isFillBusy ? '数据库更新中...' : '立即手动更新');
            $btn.find('i').attr('class', `fa-solid ${state.isFillBusy ? 'fa-spinner fa-spin' : 'fa-bolt'}`);
        };

        const bindScrollFade = ($els) => {
            const $ = getJQ();
            if (!$ || !$els || !$els.length) return;
            $els.each(function () {
                const $t = $(this);
                $t.off(`scroll${EVENT_NS}_fade`).on(`scroll${EVENT_NS}_fade`, () => {
                    $t.addClass('acu-show-scroll');
                    const prevTimer = $t.data('acuFadeTimer');
                    if (prevTimer) clearTimeout(prevTimer);
                    $t.data('acuFadeTimer', setTimeout(() => {
                        $t.removeClass('acu-show-scroll');
                    }, 480));
                });
            });
        };

        const refreshDataState = (forceRefresh = false) => {
            syncContextIfChanged();
            const api = getDB();
            if (forceRefresh || !state.rawData) {
                state.rawData = readTableDataSnapshot(api) || {};
                if (!loadContextSnapshot(state.contextKey) && Object.keys(state.rawData).some(k => k.startsWith('sheet_'))) {
                    saveContextSnapshot(state.contextKey, state.rawData);
                }
            }

            const processed = processJsonData(state.rawData, api);
            state.tablesByName = processed.tablesByName;
            state.tablesByKey = processed.tablesByKey;
            state.allOrderedNames = processed.orderedNames;

            const config = getConfig();
            const regularTables = {};
            const regularOrderedNames = [];
            const optionTables = [];

            for (const name of processed.orderedNames) {
                const tbl = processed.tablesByName[name];
                if (isOptionTableName(name) && config.showOptionPanel) {
                    optionTables.push(tbl);
                } else {
                    regularTables[name] = tbl;
                    regularOrderedNames.push(name);
                }
            }

            state.regularTables = regularTables;
            state.regularOrderedNames = regularOrderedNames;
            state.optionTables = optionTables;
            state.isFillBusy = isFillInProgress();
            state.diffMap = computeDiffMap(loadContextSnapshot(state.contextKey), state.rawData);
        };

        const getAnchorContainer = (config) => {
            const $ = getJQ();
            const $chat = $('#chat');
            if (config.frontendPosition === 'message') {
                const $lastMes = $chat.find('.mes').last();
                if ($lastMes.length) {
                    const $block = $lastMes.find('.mes_block');
                    return $block.length ? $block : $lastMes;
                }
            }
            return $chat.length ? $chat : $('body');
        };

        const anchorWrapperIfNeeded = () => {
            const $ = getJQ();
            if (!$) return;
            const $wrapper = $('.acu-wrapper');
            if (!$wrapper.length) return;
            const config = getConfig();
            const $anchor = getAnchorContainer(config);
            if (!$anchor.length) return;

            if ($wrapper.parent()[0] !== $anchor[0] || $anchor.children().last()[0] !== $wrapper[0]) {
                $anchor.append($wrapper);
            }
        };

        const syncPanelDirection = () => {
            const $ = getJQ();
            const hostWin = getHostWindow();
            if (!$) return;
            const $wrapper = $('.acu-wrapper');
            const $area = $('#acu-data-area');
            if (!$wrapper.length || !$area.length) return;
            const el = $wrapper[0];
            if (!el || typeof el.getBoundingClientRect !== 'function') return;
            const rect = el.getBoundingClientRect();
            const vh = (hostWin && hostWin.innerHeight) || 800;
            // 若导航栏位于视口上半区（如新开局只有首楼消息），自动向下展开避免顶部被裁切
            const shouldOpenDown = rect.top < Math.min(320, vh * 0.42) && (vh - rect.bottom) > rect.top;
            $area.toggleClass('acu-open-down', shouldOpenDown);
        };

        const renderActiveTablePanelOnly = () => {
            const $ = getJQ();
            if (!$) return;
            const activeTab = getActiveTabState();
            const config = getConfig();
            const $area = $('#acu-data-area');
            if (!$area.length || !activeTab) return;

            if (activeTab === TAB_DASHBOARD && config.dashboardPosition === 'panel') {
                $area.html(renderDashboardHtml(state.regularTables, {
                    isEmbedded: false,
                    isDashEditing: state.isDashEditing,
                }));
            } else if (state.regularTables[activeTab]) {
                $area.html(renderTablePanelHtml(state.regularTables[activeTab], state, config));
            }
            bindScrollFade($area.find('.acu-panel-content, .acu-dash-card-body'));
        };

        const renderInterface = (forceRefresh = false) => {
            if (state.disposed) return;
            const $ = getJQ();
            if (!$) return;

            try {
                const $lastPanel = $('.acu-panel-content');
                if ($lastPanel.length) {
                    state.panelScrollTop = $lastPanel.scrollTop();
                }

                refreshDataState(forceRefresh);
                const config = getConfig();
                const hiddenTables = getHiddenTables();
                const orderedNames = getOrderedTabNames(state.regularOrderedNames, state.regularTables);

                let currentTabName = getActiveTabState();
                if (state.isEditingOrder) currentTabName = null;
                if (currentTabName === TAB_DASHBOARD && config.dashboardPosition !== 'panel') currentTabName = null;
                if (currentTabName && currentTabName !== TAB_DASHBOARD && !state.regularTables[currentTabName]) {
                    currentTabName = null;
                }

                const showDash = Boolean(config.showDashboard);
                const showPanel = !state.isCollapsed && currentTabName !== null;
                const heights = getTableHeights();
                let styleHeight = 'height:60vh; max-height:min(82vh, calc(100dvh - 130px));';
                if (currentTabName && heights[currentTabName]) {
                    styleHeight = `height:${heights[currentTabName]}px; max-height:min(88vh, calc(100dvh - 110px));`;
                }

                const isAlreadyVisible = $('#acu-data-area').hasClass('visible');
                const optionItems = extractOptionItems(state.optionTables);
                const optionSig = JSON.stringify(optionItems);
                if (optionSig !== state.lastOptionSignature) {
                    state.hideOptionsUntilUpdate = false;
                    state.lastOptionSignature = optionSig;
                }
                const optCols = computeOptionGridColumns(optionItems.length);

                const cssVarsObj = buildCssVarsObject(config, {
                    '--acu-opt-cols': `repeat(${optCols}, minmax(0, 1fr))`,
                });
                const cssVarsInline = cssVarsToInlineStyle(cssVarsObj);
                const themeClass = `acu-theme-${config.theme}`;

                let panelHtml = '';
                if (currentTabName === TAB_DASHBOARD) {
                    panelHtml = renderDashboardHtml(state.regularTables, {
                        isEmbedded: false,
                        isDashEditing: state.isDashEditing,
                    });
                } else if (currentTabName && state.regularTables[currentTabName]) {
                    panelHtml = renderTablePanelHtml(state.regularTables[currentTabName], state, config);
                }

                const orderControlsHtml = state.isEditingOrder
                    ? `<div class="acu-order-controls visible" id="acu-order-hint">
                            <span style="color:var(--acu-title-color); font-weight:700; font-size:12px;">依次点击两个按钮调整位置</span>
                            <div style="display:flex; gap:6px;">
                                <button type="button" id="acu-btn-cancel-mode" style="background:var(--acu-btn-bg); border:1px solid var(--acu-border); color:var(--acu-text-main);">取消</button>
                                <button type="button" id="acu-btn-save-mode" style="background:var(--acu-btn-active-bg); border:none; color:var(--acu-btn-active-text); font-weight:700;">保存排序</button>
                            </div>
                       </div>`
                    : '<div class="acu-order-controls" id="acu-order-hint"></div>';

                const dashTabBtn = (showDash && config.dashboardPosition === 'panel')
                    ? `<button type="button" class="acu-nav-btn ${currentTabName === TAB_DASHBOARD ? 'active' : ''}" data-table="${TAB_DASHBOARD}"><i class="fa-solid fa-tachometer-alt"></i><span>仪表盘</span></button>`
                    : '';

                const tableTabBtns = orderedNames
                    .filter(name => !hiddenTables.includes(name))
                    .map(name => {
                        const iconClass = getIconForTableName(name);
                        const activeCls = currentTabName === name ? 'active' : '';
                        return `<button type="button" class="acu-nav-btn ${activeCls}" data-table="${escapeAttr(name)}" title="${escapeAttr(name)}"><i class="fa-solid ${escapeAttr(iconClass)}"></i><span>${escapeHtml(name)}</span></button>`;
                    })
                    .join('');

                const collapseStyle = config.collapseStyle || 'bar';
                const collapsePos = config.collapsePosition || 'center';

                const wrapperInnerHtml = `
                    <div class="acu-data-display acu-layout-${escapeAttr(config.layout)} ${showPanel ? 'visible' : ''} ${isAlreadyVisible ? 'acu-no-anim' : ''}" id="acu-data-area" style="${styleHeight}">
                        ${panelHtml}
                    </div>
                    <div class="acu-nav-container ${state.isCollapsed ? 'collapsed' : ''} ${state.isEditingOrder ? 'editing-order' : ''} acu-collapse-${escapeAttr(collapseStyle)} acu-pill-${escapeAttr(collapsePos)}" id="acu-nav-bar">
                        ${orderControlsHtml}
                        <div class="acu-nav-tabs-area">
                            ${dashTabBtn}
                            ${tableTabBtns}
                        </div>
                        <div class="acu-nav-separator"></div>
                        <div class="acu-nav-actions-area">
                            ${getActionButtonsHtml()}
                        </div>
                        <div class="acu-collapsed-text"><i class="fa-solid fa-chevron-up"></i> 展开数据面板</div>
                    </div>
                `;

                // 尽量原地更新 .acu-wrapper 内容，减少整棵容器销毁与重排
                let $wrapper = $('.acu-wrapper');
                if ($wrapper.length) {
                    $wrapper
                        .attr('class', `acu-wrapper ${themeClass}`)
                        .attr('style', cssVarsInline)
                        .html(wrapperInnerHtml);
                } else {
                    $wrapper = $(`<div class="acu-wrapper ${escapeAttr(themeClass)}" style="${escapeAttr(cssVarsInline)}">${wrapperInnerHtml}</div>`);
                }
                const $anchor = getAnchorContainer(config);
                if ($wrapper.parent()[0] !== $anchor[0]) {
                    $anchor.append($wrapper);
                }

                if (showDash && config.dashboardPosition === 'embedded') {
                    const dashContent = renderDashboardHtml(state.regularTables, {
                        isEmbedded: true,
                        isDashEditing: state.isDashEditing,
                    });
                    mountEmbeddedDashboard(dashContent, themeClass, cssVarsInline, {
                        isDashEditing: state.isDashEditing,
                    });
                } else {
                    $('.acu-embedded-dashboard-container').remove();
                }

                if (config.showOptionPanel && optionItems.length > 0) {
                    mountEmbeddedOptions(optionItems, themeClass, cssVarsInline, {
                        hidden: state.hideOptionsUntilUpdate,
                    });
                } else {
                    $('.acu-embedded-options-container').remove();
                }

                if (state.panelScrollTop > 0) {
                    $('.acu-panel-content').scrollTop(state.panelScrollTop);
                }
                if (showPanel) syncPanelDirection();
                bindScrollFade($('.acu-panel-content, .acu-dash-card-body'));
                state.sortSelectedEl = null;
            } catch (err) {
                console.error('[ACU-FE] 界面渲染异常:', err);
            }
        };

        const closePanel = () => {
            const $ = getJQ();
            if (!$) return;
            const $chat = $('#chat');
            const prevScroll = $chat.length ? $chat.scrollTop() : 0;

            $('#acu-data-area').removeClass('visible');
            $('.acu-nav-btn').removeClass('active');
            state.isMultiSelectMode = false;
            state.pendingDeletes.clear();
            state.searchTerm = '';
            state.currentPage = 1;
            saveActiveTabState(null);
            updateRefreshButtonVisual();

            if ($chat.length) {
                setTimeout(() => $chat.scrollTop(prevScroll), 10);
            }
        };

        const switchTab = (tableName) => {
            const $ = getJQ();
            if (!$) return;
            state.isMultiSelectMode = false;
            state.pendingDeletes.clear();
            state.currentPage = 1;
            state.searchTerm = '';
            state.panelScrollTop = 0;

            const config = getConfig();
            const $area = $('#acu-data-area');
            const heights = getTableHeights();
            const customH = heights[tableName];

            if (tableName === TAB_DASHBOARD) {
                $area.html(renderDashboardHtml(state.regularTables, {
                    isEmbedded: false,
                    isDashEditing: state.isDashEditing,
                }));
            } else if (state.regularTables[tableName]) {
                $area.html(renderTablePanelHtml(state.regularTables[tableName], state, config));
            } else {
                return;
            }

            $area
                .css({
                    height: customH ? `${customH}px` : '60vh',
                    maxHeight: 'min(85vh, calc(100dvh - 120px))',
                })
                .addClass('visible');
            syncPanelDirection();

            $('.acu-nav-btn').removeClass('active');
            $('.acu-nav-btn').filter((_, el) => $(el).attr('data-table') === tableName).addClass('active');
            saveActiveTabState(tableName);
            bindScrollFade($area.find('.acu-panel-content, .acu-dash-card-body'));
        };

        const runWithWriteGuard = async (fn) => {
            state.inFlightWrites++;
            try {
                return await fn();
            } finally {
                state.inFlightWrites = Math.max(0, state.inFlightWrites - 1);
            }
        };

        const crudActions = {
            async saveCellEdit(table, row, colIdx, headerName, newValue) {
                const api = getDB();
                const res = await runWithWriteGuard(() =>
                    crudService.updateCell(api, {
                        table,
                        tableName: table.name,
                        dataRowIdx: row.dataRowIdx,
                        contentColIdx: colIdx,
                        headerName,
                        newValue,
                    })
                );
                if (!res.ok) {
                    showToast('error', res.message || '保存失败');
                    return;
                }
                showToast('success', '已保存');
                state.rawData = null;
                renderInterface(true);
                saveContextSnapshot(state.contextKey, state.rawData);
                state.diffMap.clear();
            },

            async saveRowEdit(table, row, updateObj) {
                const api = getDB();
                const res = await runWithWriteGuard(() =>
                    crudService.updateRow(api, {
                        table,
                        tableName: table.name,
                        dataRowIdx: row.dataRowIdx,
                        updateObj,
                    })
                );
                if (!res.ok) {
                    showToast('error', res.message || '保存失败');
                    return;
                }
                if (!res.skipped) {
                    showToast('success', '整行已保存');
                    state.rawData = null;
                    renderInterface(true);
                    saveContextSnapshot(state.contextKey, state.rawData);
                    state.diffMap.clear();
                }
            },

            async insertNewRow(table, dataObj) {
                const api = getDB();
                const res = await runWithWriteGuard(() =>
                    crudService.insertRow(api, {
                        tableName: table.name,
                        dataObj,
                    })
                );
                if (!res.ok) {
                    showToast('error', res.message || '新增行失败');
                    return;
                }
                showToast('success', `已在「${table.name}」新增记录`);
                state.rawData = null;
                renderInterface(true);
                saveContextSnapshot(state.contextKey, state.rawData);
                state.diffMap.clear();
            },

            markPendingDelete(sheetKey, tableName, rowId) {
                const $ = getJQ();
                const deleteKey = `${sheetKey}::${rowId}`;
                state.pendingDeletes.set(deleteKey, { sheetKey, tableName, rowId });
                if ($) {
                    const $card = $('.acu-data-card').filter((_, el) =>
                        $(el).attr('data-sheet-key') === sheetKey && $(el).attr('data-row-id') === rowId
                    );
                    if ($card.length) {
                        $card.addClass('acu-card-selected');
                        $card.find('.acu-card-checkbox').prop('checked', true);
                        if (!$card.find('.acu-badge-pending').length) {
                            $card.prepend('<div class="acu-badge-pending">待删除</div>');
                        }
                    }
                }
                updateRefreshButtonVisual();
            },

            unmarkPendingDelete(sheetKey, rowId) {
                const $ = getJQ();
                const deleteKey = `${sheetKey}::${rowId}`;
                state.pendingDeletes.delete(deleteKey);
                if ($) {
                    const $card = $('.acu-data-card').filter((_, el) =>
                        $(el).attr('data-sheet-key') === sheetKey && $(el).attr('data-row-id') === rowId
                    );
                    if ($card.length) {
                        $card.removeClass('acu-card-selected');
                        $card.find('.acu-card-checkbox').prop('checked', false);
                        $card.find('.acu-badge-pending').remove();
                    }
                }
                updateRefreshButtonVisual();
            },

            refresh(force) {
                renderInterface(force);
            },
        };

        const handleSortClick = ($clicked) => {
            const $ = getJQ();
            const el = $clicked[0];
            if (!el) return;

            if (state.sortSelectedEl === el) {
                $clicked.removeClass('acu-sort-selected');
                state.sortSelectedEl = null;
                return;
            }
            if (!state.sortSelectedEl) {
                state.sortSelectedEl = el;
                $clicked.addClass('acu-sort-selected');
                return;
            }
            const $src = $(state.sortSelectedEl);
            if ($src.parent()[0] === $clicked.parent()[0]) {
                const $siblings = $clicked.parent().children();
                const srcIdx = $siblings.index($src);
                const dstIdx = $siblings.index($clicked);
                if (srcIdx < dstIdx) $clicked.after($src);
                else $clicked.before($src);
            }
            $src.removeClass('acu-sort-selected');
            state.sortSelectedEl = null;
        };

        const saveOrderEditMode = () => {
            const $ = getJQ();
            if (!$) return;
            const newTabOrder = [];
            $('.acu-nav-tabs-area .acu-nav-btn').each(function () {
                const t = $(this).attr('data-table');
                if (t && t !== TAB_DASHBOARD) newTabOrder.push(t);
            });
            saveTableOrder(newTabOrder);

            const newActionOrder = [];
            $('.acu-nav-actions-area .acu-action-btn').each(function () {
                if (this.id) newActionOrder.push(this.id);
            });
            saveActionOrder(newActionOrder);

            state.isEditingOrder = false;
            state.sortSelectedEl = null;
            showToast('success', '导航排序已保存');
            renderInterface(false);
        };

        const debouncedSearchUpdate = debounce(() => {
            const $ = getJQ();
            if (!$) return;
            const activeTab = getActiveTabState();
            if (!activeTab || !state.regularTables[activeTab]) return;
            const config = getConfig();
            const fullHtml = renderTablePanelHtml(state.regularTables[activeTab], state, config);
            const $temp = $('<div>').html(fullHtml);
            const $area = $('#acu-data-area');

            $area.find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
            $area.find('.acu-panel-title').html($temp.find('.acu-panel-title').html());

            // 修复旧版搜索后分页栏残留的 Bug：同步更新或移除 .acu-panel-footer
            const $newFooter = $temp.find('.acu-panel-footer');
            const $oldFooter = $area.find('.acu-panel-footer');
            if ($newFooter.length) {
                if ($oldFooter.length) $oldFooter.replaceWith($newFooter);
                else $area.append($newFooter);
            } else {
                $oldFooter.remove();
            }
            bindScrollFade($area.find('.acu-panel-content'));
        }, 120);

        const bindDelegatedEvents = () => {
            if (eventsBound) return;
            const $ = getJQ();
            const doc = getHostDocument();
            if (!$ || !doc) return;
            eventsBound = true;

            const $body = $('body');

            // 点击面板外部自动收起悬浮数据窗
            $(doc).on(`click${EVENT_NS}`, e => {
                if (state.isEditingOrder) return;
                if (!$('#acu-data-area').hasClass('visible')) return;
                const $target = $(e.target);
                if ($target.closest('.acu-wrapper, .acu-cell-menu, .acu-menu-backdrop, .acu-edit-overlay, .acu-quick-view-overlay').length) return;
                if ($target.closest('#send_textarea, #send_but, #send_form, .bottom_bar_container').length) return;
                if ($target.is('input, textarea') || $target.prop('isContentEditable')) return;
                closePanel();
            });

            // 导航标签点击（切换或排序）
            $body.on(`click${EVENT_NS}`, '.acu-wrapper .acu-nav-btn', function (e) {
                e.stopPropagation();
                if (state.isEditingOrder) {
                    handleSortClick($(this));
                    return;
                }
                const tableName = $(this).attr('data-table');
                if (!tableName) return;
                if ($(this).hasClass('active')) closePanel();
                else switchTab(tableName);
            });

            // 收起态点击展开
            $body.on(`click${EVENT_NS}`, '.acu-nav-container.collapsed', function (e) {
                e.stopPropagation();
                state.isCollapsed = false;
                saveUiCollapsed(false);
                renderInterface(false);
            });

            // 底部动作按钮（普通操作 / 排序模式）
            $body.on(`click${EVENT_NS}`, '.acu-wrapper .acu-action-btn', async function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (state.isEditingOrder) {
                    handleSortClick($(this));
                    return;
                }
                const id = this.id;
                if (id === 'acu-btn-toggle') {
                    state.isCollapsed = !state.isCollapsed;
                    saveUiCollapsed(state.isCollapsed);
                    renderInterface(false);
                } else if (id === 'acu-btn-settings') {
                    showSettingsModal(state.allOrderedNames, {
                        onRender: force => renderInterface(force),
                        onEnterSort: () => {
                            state.isEditingOrder = true;
                            renderInterface(false);
                        },
                        onResetOrder: () => renderInterface(false),
                    });
                } else if (id === 'acu-btn-open-db') {
                    await openDatabaseHome();
                } else if (id === 'acu-btn-open-visualizer') {
                    await openDatabaseVisualizer();
                } else if (id === 'acu-btn-manual-update') {
                    state.isFillBusy = true;
                    updateManualBusyVisual();
                    try {
                        await triggerManualUpdate();
                    } finally {
                        state.isFillBusy = isFillInProgress();
                        updateManualBusyVisual();
                    }
                }
            });

            // 排序模式保存/取消
            $body.on(`click${EVENT_NS}`, '#acu-btn-cancel-mode', e => {
                e.stopPropagation();
                state.isEditingOrder = false;
                state.sortSelectedEl = null;
                renderInterface(false);
            });
            $body.on(`click${EVENT_NS}`, '#acu-btn-save-mode', e => {
                e.stopPropagation();
                saveOrderEditMode();
            });

            // 面板头部操作按钮
            $body.on(`click${EVENT_NS}`, '#acu-btn-close', e => {
                e.stopPropagation();
                closePanel();
            });

            $body.on(`click${EVENT_NS}`, '#acu-btn-add-row', function (e) {
                e.stopPropagation();
                const tName = $(this).attr('data-table');
                const table = tName && state.regularTables[tName];
                if (!table) return;
                showAddRowModal(table, {
                    onSubmit: async dataObj => {
                        await crudActions.insertNewRow(table, dataObj);
                    },
                });
            });

            $body.on(`click${EVENT_NS}`, '#acu-btn-multiselect', e => {
                e.stopPropagation();
                state.isMultiSelectMode = true;
                renderActiveTablePanelOnly();
            });

            $body.on(`click${EVENT_NS}`, '#acu-btn-exit-multiselect', e => {
                e.stopPropagation();
                const activeTab = getActiveTabState();
                const table = activeTab && state.regularTables[activeTab];
                if (table) {
                    for (const [k, item] of state.pendingDeletes.entries()) {
                        if (item.sheetKey === table.key) state.pendingDeletes.delete(k);
                    }
                }
                state.isMultiSelectMode = false;
                renderActiveTablePanelOnly();
            });

            $body.on(`click${EVENT_NS}`, '#acu-btn-switch-style', function (e) {
                e.stopPropagation();
                const tName = $(this).attr('data-table');
                if (!tName) return;
                const styles = getTableStyles();
                styles[tName] = (styles[tName] || 'list') === 'grid' ? 'list' : 'grid';
                saveTableStyles(styles);
                renderActiveTablePanelOnly();
            });

            $body.on(`click${EVENT_NS}`, '#acu-btn-refresh', async e => {
                e.stopPropagation();
                const api = getDB();
                if (state.pendingDeletes.size > 0) {
                    const res = await runWithWriteGuard(() =>
                        crudService.batchDeleteRows(api, state.pendingDeletes.values())
                    );
                    state.pendingDeletes.clear();
                    state.isMultiSelectMode = false;
                    if (res.deleted > 0) {
                        const extra = res.skippedLocked > 0 ? `（跳过 ${res.skippedLocked} 条已锁定行）` : '';
                        showToast('success', `已删除 ${res.deleted} 条记录${extra}`);
                    } else if (res.skippedLocked > 0) {
                        showToast('warning', `${res.skippedLocked} 条选中行已锁定，未执行删除`);
                    } else {
                        showToast('error', res.message || '删除失败');
                    }
                    state.rawData = null;
                    renderInterface(true);
                    saveContextSnapshot(state.contextKey, state.rawData);
                    state.diffMap.clear();
                } else {
                    state.rawData = null;
                    refreshDataState(true);
                    saveContextSnapshot(state.contextKey, state.rawData);
                    state.diffMap.clear();
                    renderInterface(false);
                    showToast('info', '数据已刷新');
                }
            });

            // 搜索框与 IME 输入法兼容
            $body.on(`click${EVENT_NS}`, '#acu-btn-search-toggle', function (e) {
                e.stopPropagation();
                $(this).hide();
                $('#acu-search-input').show().focus();
            });
            $body.on(`blur${EVENT_NS}`, '#acu-search-input', function () {
                if (!$(this).val()) {
                    $(this).hide();
                    $('#acu-btn-search-toggle').show();
                }
            });
            $body.on(`compositionstart${EVENT_NS}`, '#acu-search-input', () => { state.isComposingSearch = true; });
            $body.on(`compositionend${EVENT_NS}`, '#acu-search-input', function () {
                state.isComposingSearch = false;
                state.searchTerm = String($(this).val() || '');
                state.currentPage = 1;
                debouncedSearchUpdate();
            });
            $body.on(`input${EVENT_NS}`, '#acu-search-input', function () {
                if (state.isComposingSearch) return;
                state.searchTerm = String($(this).val() || '');
                state.currentPage = 1;
                debouncedSearchUpdate();
            });

            // 分页切换
            $body.on(`click${EVENT_NS}`, '.acu-page-btn', function (e) {
                e.stopPropagation();
                if ($(this).prop('disabled') || $(this).hasClass('active')) return;
                const page = Number($(this).attr('data-page'));
                if (!Number.isInteger(page) || page < 1) return;
                state.currentPage = page;
                state.panelScrollTop = 0;
                renderActiveTablePanelOnly();
            });

            // 卡片多选与复选框
            $body.on(`click${EVENT_NS}`, '.acu-data-card', function (e) {
                if (!state.isMultiSelectMode) return;
                if ($(e.target).is('.acu-card-checkbox')) return;
                const $cb = $(this).find('.acu-card-checkbox');
                $cb.prop('checked', !$cb.prop('checked')).trigger('change');
            });
            $body.on(`change${EVENT_NS}`, '.acu-card-checkbox', function (e) {
                e.stopPropagation();
                const sheetKey = $(this).attr('data-sheet-key');
                const rowId = $(this).attr('data-row-id');
                const tableName = $(this).attr('data-tname');
                const table = sheetKey && state.tablesByKey[sheetKey];
                const $card = $(this).closest('.acu-data-card');
                const dataRowIdx = Number($card.attr('data-row-idx'));

                if ($(this).is(':checked')) {
                    if (table && isRowDeleteBlockedByLock(table, dataRowIdx)) {
                        $(this).prop('checked', false);
                        showToast('warning', '该行已锁定或包含锁定单元格，无法选中删除');
                        return;
                    }
                    crudActions.markPendingDelete(sheetKey, tableName, rowId);
                } else {
                    crudActions.unmarkPendingDelete(sheetKey, rowId);
                }

                let count = 0;
                for (const item of state.pendingDeletes.values()) {
                    if (item.sheetKey === sheetKey) count++;
                }
                const $title = $('.acu-panel-title');
                $title.find('.acu-panel-pill').remove();
                if (state.isMultiSelectMode && count > 0) {
                    $title.append(`<span class="acu-panel-pill">已选 ${count}</span>`);
                }
            });

            // 单元格点击上下文菜单
            $body.on(`click${EVENT_NS}`, '.acu-cell', function (e) {
                if (state.isMultiSelectMode) return;
                e.stopPropagation();
                const sheetKey = $(this).attr('data-key');
                const dataRowIdx = Number($(this).attr('data-row'));
                const colIdx = Number($(this).attr('data-col'));
                const table = sheetKey && state.tablesByKey[sheetKey];
                const row = table && table.rows[dataRowIdx];
                if (!table || !row) return;
                showCellContextMenu(e, this, {
                    table,
                    row,
                    colIdx,
                    state,
                    actions: crudActions,
                });
            });

            // 高度拖拽与双击重置
            $body.on(`pointerdown${EVENT_NS}`, '.acu-height-drag-handle', function (e) {
                if (e.button !== 0) return;
                e.preventDefault();
                e.stopPropagation();
                const handle = this;
                if (handle.setPointerCapture) {
                    try { handle.setPointerCapture(e.pointerId); } catch { /* ignore */ }
                }
                $(handle).addClass('active');
                const $panel = $('#acu-data-area');
                const startHeight = $panel.height() || 400;
                const startY = e.clientY;
                const tName = $(handle).attr('data-table');

                const isOpenDown = $panel.hasClass('acu-open-down');
                const onMove = moveE => {
                    const delta = moveE.clientY - startY;
                    const nextH = Math.min(1200, Math.max(200, isOpenDown ? startHeight + delta : startHeight - delta));
                    $panel.css('height', `${nextH}px`);
                };
                const onEnd = upE => {
                    $(handle).removeClass('active');
                    if (handle.releasePointerCapture) {
                        try { handle.releasePointerCapture(upE.pointerId); } catch { /* ignore */ }
                    }
                    handle.removeEventListener('pointermove', onMove);
                    handle.removeEventListener('pointerup', onEnd);
                    handle.removeEventListener('pointercancel', onEnd);
                    if (tName) {
                        const heights = getTableHeights();
                        heights[tName] = Math.round($panel.height() || 400);
                        saveTableHeights(heights);
                    }
                };
                handle.addEventListener('pointermove', onMove);
                handle.addEventListener('pointerup', onEnd);
                handle.addEventListener('pointercancel', onEnd);
            });

            $body.on(`dblclick${EVENT_NS}`, '.acu-panel-header', function (e) {
                if ($(e.target).closest('button, input, .acu-height-drag-handle').length) return;
                e.preventDefault();
                e.stopPropagation();
                const activeTab = getActiveTabState();
                if (!activeTab) return;
                const heights = getTableHeights();
                delete heights[activeTab];
                saveTableHeights(heights);
                $('#acu-data-area').css({ height: '60vh', maxHeight: 'min(85vh, calc(100dvh - 120px))' });
                showToast('info', '已重置面板为默认高度');
            });

            // 仪表盘交互（嵌入 + 悬浮共用）
            $body.on(`click${EVENT_NS}`, '.acu-dash-ctrl-bar', function (e) {
                if ($(e.target).closest('button').length) return;
                e.stopPropagation();
                toggleEmbeddedDashboardCollapse($(this).closest('.acu-embedded-dashboard-container'));
            });
            $body.on(`click${EVENT_NS}`, '#acu-btn-dash-edit, #acu-btn-dash-edit-emb', e => {
                e.stopPropagation();
                state.isDashEditing = !state.isDashEditing;
                renderInterface(false);
            });
            $body.on(`click${EVENT_NS}`, '.acu-slot-setting-btn', function (e) {
                e.stopPropagation();
                const slotId = $(this).attr('data-slot');
                if (!slotId) return;
                showDashSlotSettingsModal(slotId, state.regularTables, {
                    onUpdated: () => renderInterface(false),
                });
            });
            $body.on(`click${EVENT_NS}`, '.acu-tab-btn', function (e) {
                if ($(e.target).closest('.acu-slot-setting-btn').length) return;
                e.stopPropagation();
                const $card = $(this).closest('.acu-dash-card');
                const idx = $(this).index();
                $card.find('.acu-tab-btn').removeClass('active');
                $(this).addClass('active');
                const $panes = $card.find('.acu-tab-pane');
                $panes.removeClass('active');
                if ($panes.length > idx) $panes.eq(idx).addClass('active');
            });
            $body.on(`click${EVENT_NS}`, '.acu-dash-interactive', function (e) {
                e.stopPropagation();
                const tName = $(this).attr('data-tname');
                const rowIdx = Number($(this).attr('data-row'));
                const colIdx = Number($(this).attr('data-col'));
                const table = tName && state.regularTables[tName];
                const row = table && table.rows[rowIdx];
                if (table && row) showQuickViewModal(row, table, colIdx);
            });

            // 行动选项面板交互（彻底杜绝旧版重复绑定 click 导致多次发送的问题）
            $body.on(`click${EVENT_NS}`, '.acu-opt-ctrl-bar', function (e) {
                e.stopPropagation();
                toggleEmbeddedOptionsCollapse($(this).closest('.acu-embedded-options-container'));
            });
            $body.on(`click${EVENT_NS}`, '.acu-opt-btn', function (e) {
                e.preventDefault();
                e.stopPropagation();
                $(this).blur();
                const val = $(this).attr('data-opt-val');
                if (!val) return;
                const config = getConfig();
                if (config.clickOptionToAutoSend) {
                    state.hideOptionsUntilUpdate = true;
                    $('.acu-embedded-options-container').hide();
                }
                fillOrSendOptionText(val, Boolean(config.clickOptionToAutoSend));
            });

            // 监听宿主发送动作，自动隐藏本轮行动选项直到下次数据库更新
            $body.on(`click${EVENT_NS}`, '#send_but', () => {
                state.hideOptionsUntilUpdate = true;
                $('.acu-embedded-options-container').hide();
            });
            $body.on(`keydown${EVENT_NS}`, '#send_textarea', e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    state.hideOptionsUntilUpdate = true;
                    $('.acu-embedded-options-container').hide();
                }
            });
        };

        const onChatChildrenChanged = rafThrottle(() => {
            if (state.disposed) return;
            const contextChanged = syncContextIfChanged();
            if (contextChanged) {
                renderInterface(true);
                return;
            }
            anchorWrapperIfNeeded();
            const config = getConfig();
            const themeClass = `acu-theme-${config.theme}`;
            const optionItems = extractOptionItems(state.optionTables);
            const cssVarsInline = cssVarsToInlineStyle(buildCssVarsObject(config, {
                '--acu-opt-cols': `repeat(${computeOptionGridColumns(optionItems.length)}, minmax(0, 1fr))`,
            }));
            if (config.showDashboard && config.dashboardPosition === 'embedded') {
                const dashContent = renderDashboardHtml(state.regularTables, {
                    isEmbedded: true,
                    isDashEditing: state.isDashEditing,
                });
                mountEmbeddedDashboard(dashContent, themeClass, cssVarsInline, {
                    isDashEditing: state.isDashEditing,
                });
            }
            if (config.showOptionPanel && optionItems.length > 0 && !state.hideOptionsUntilUpdate) {
                mountEmbeddedOptions(optionItems, themeClass, cssVarsInline, { hidden: false });
            }
        });

        const startChatObserver = () => {
            const $ = getJQ();
            if (!$ || typeof MutationObserver === 'undefined') return;
            const $chat = $('#chat');
            if (!$chat.length) return;
            if (chatObserver) chatObserver.disconnect();
            // 仅监听 #chat 的直接子消息列表变化（subtree: false），AI 流式吐字零开销！
            chatObserver = new MutationObserver(() => {
                onChatChildrenChanged();
            });
            chatObserver.observe($chat[0], { childList: true, subtree: false });
        };

        const handleTableUpdateCallback = (_updatedData, _meta) => {
            if (state.disposed) return;
            state.isFillBusy = isFillInProgress();
            updateManualBusyVisual();
            if (state.inFlightWrites > 0 || state.isEditingOrder) return;
            state.rawData = null;
            renderInterface(true);
        };

        const handleTableFillStartCallback = () => {
            if (state.disposed) return;
            syncContextIfChanged();
            const api = getDB();
            const preSnapshot = readTableDataSnapshot(api);
            if (preSnapshot) {
                saveContextSnapshot(state.contextKey, preSnapshot);
            }
            state.isFillBusy = true;
            updateManualBusyVisual();
        };

        const dispose = () => {
            if (state.disposed) return;
            state.disposed = true;
            state.initialized = false;

            if (initPollTimer) {
                clearTimeout(initPollTimer);
                initPollTimer = null;
            }
            debouncedSearchUpdate.cancel();
            onChatChildrenChanged.cancel();

            if (chatObserver) {
                chatObserver.disconnect();
                chatObserver = null;
            }

            if (boundApi) {
                try {
                    if (typeof boundApi.unregisterTableUpdateCallback === 'function') {
                        boundApi.unregisterTableUpdateCallback(handleTableUpdateCallback);
                    }
                    if (typeof boundApi.unregisterTableFillStartCallback === 'function') {
                        boundApi.unregisterTableFillStartCallback(handleTableFillStartCallback);
                    }
                } catch {
                    // ignore
                }
                boundApi = null;
            }

            const $ = getJQ();
            const doc = getHostDocument();
            if ($) {
                $('body').off(EVENT_NS);
                if (doc) $(doc).off(EVENT_NS);
                $('.acu-wrapper, .acu-embedded-dashboard-container, .acu-embedded-options-container, .acu-edit-overlay, .acu-quick-view-overlay, .acu-cell-menu, .acu-menu-backdrop').remove();
            }
            eventsBound = false;
            uninstallAllStyles();

            const hostWin = getHostWindow();
            if (hostWin && hostWin[INSTANCE_KEY] && hostWin[INSTANCE_KEY].dispose === dispose) {
                delete hostWin[INSTANCE_KEY];
            }
        };

        const mount = () => {
            if (state.initialized || state.disposed) return;

            // 卸载旧热重载实例，避免僵尸回调与双份 DOM
            const hostWin = getHostWindow();
            if (hostWin && hostWin[INSTANCE_KEY] && typeof hostWin[INSTANCE_KEY].dispose === 'function') {
                try {
                    hostWin[INSTANCE_KEY].dispose();
                } catch (err) {
                    console.warn('[ACU-FE] 清理旧实例异常:', err);
                }
            }
            if (hostWin) {
                hostWin[INSTANCE_KEY] = { mount, dispose, renderInterface, state };
            }

            installMainStyles();
            applyConfigStyles(getConfig());

            const waitForReady = () => {
                if (state.disposed) return;
                const api = getDB();
                const $ = getJQ();
                if (api && typeof api.exportTableAsJson === 'function' && $) {
                    bindDelegatedEvents();
                    renderInterface(true);
                    startChatObserver();
                    boundApi = api;
                    if (typeof api.registerTableUpdateCallback === 'function') {
                        api.registerTableUpdateCallback(handleTableUpdateCallback);
                    }
                    if (typeof api.registerTableFillStartCallback === 'function') {
                        api.registerTableFillStartCallback(handleTableFillStartCallback);
                    }
                    state.initialized = true;
                } else {
                    initPollTimer = setTimeout(waitForReady, 800);
                }
            };
            waitForReady();
        };

        return { mount, dispose, renderInterface, state };
    }

    Object.assign(exports, { createVisualizerApp });
  },
  './index.js': function (exports, __require) {
    /**
     * 酒馆助手 (TavernHelper) 可视化前端入口
     * 生命周期绑定：就绪即挂载，pagehide / unload 自动完整卸载，零残留
     */

    const { createVisualizerApp } = __require('./app.js');
    const { getJQ } = __require('./host.js');

    function bootstrap() {
        const app = createVisualizerApp();

        const start = () => app.mount();
        const stop = () => app.dispose();

        const $ = getJQ();
        if ($) {
            $(start);
        } else if (typeof document !== 'undefined') {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', start, { once: true });
            } else {
                start();
            }
        } else {
            start();
        }

        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('pagehide', stop, { once: true });
            window.addEventListener('unload', stop, { once: true });
        }

        return app;
    }

    if (typeof window !== 'undefined') {
        bootstrap();
    }

    Object.assign(exports, { bootstrap });
  }
  };
  const __cache = Object.create(null);
  function __require(id) {
    if (__cache[id]) return __cache[id];
    const factory = __modules[id];
    if (!factory) throw new Error('[ACU-FE] Unknown module: ' + id);
    const exports = {};
    __cache[id] = exports;
    factory(exports, __require);
    return exports;
  }
  __require('./index.js');
})();

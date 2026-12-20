/* 龙血玄黄·数据库 可视化前端 V14.80 (Auto-generated from src/) */
(function () {
  'use strict';
  const __modules = {
  './constants.js': function (exports, __require) {
    /**
     * 全局常量、主题配色（含骰子前端「极夜深空」「跟随酒馆」及 龙血玄黄 2.2+ 原生主题）、字体与默认配置
     */

    const SCRIPT_ID = 'acu_visualizer_ui_v14';
    const SCRIPT_VERSION = '14.80';
    const CONFIG_VERSION = 6;
    const INSTANCE_KEY = '__ACU_VISUALIZER_FRONTEND_INSTANCE__';
    const EVENT_NS = '.acu_fe';
    const ROOT_CLASS = 'acu-fe-root';

    const TAB_DASHBOARD = 'acu_tab_dashboard_home';
    const TAB_CHANGES = 'acu_tab_changes_review';
    const TAB_VARIABLES = 'acu_tab_variables_mvu';
    const TAB_FAVORITES = 'acu_tab_favorites';

    // 使用独立的前端排序键，避免被旧版 V13.50 / 骰子前端遗留的 acu_table_order 覆盖数据库 orderNo 表序
    const STORAGE_KEYS = {
        TABLE_ORDER: 'acu_fe_nav_order_v1',
        ACTION_ORDER: 'acu_fe_action_order_v1',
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
        SETTINGS_GROUPS: 'acu_fe_settings_groups_v1',
        SETTINGS_TAB: 'acu_fe_settings_tab_v1',
        DB_BUBBLE_SYNCED: 'acu_fe_db_bubble_synced_v1',
        ICON_PRESETS: 'acu_fe_icon_presets_v1',
        REGEX_PRESETS: 'acu_fe_regex_presets_v1',
        FAVORITES: 'acu_fe_favorites_v1',
        CONFIG_PROFILES: 'acu_fe_config_profiles_v1',
        CUSTOM_THEMES: 'acu_fe_custom_themes_v1',
    };

    const ACTION_BUTTON_DEFS = [
        { id: 'acu-btn-open-db', domId: 'acu-fe-btn-open-db', icon: 'fa-database', label: '数据库主界面' },
        { id: 'acu-btn-open-visualizer', domId: 'acu-fe-btn-open-visualizer', icon: 'fa-table-cells', label: '表格编辑器' },
        { id: 'acu-btn-manual-update', domId: 'acu-fe-btn-manual-update', icon: 'fa-bolt', label: '手动更新' },
        { id: 'acu-btn-settings', domId: 'acu-fe-btn-settings', icon: 'fa-cog', label: '前端设置' },
        { id: 'acu-btn-toggle', domId: 'acu-fe-btn-toggle', icon: 'fa-chevron-down', label: '收起导航' },
    ];

    const SPECIALIZATION_DEFS = [
        {
            id: 'option',
            name: '选项列表',
            icon: 'fa-list-check',
            defaultEnabled: true,
            defaultKeywords: ['选项', '行动选项', '分支选择', 'option', 'choice'],
        },
        {
            id: 'timeline',
            name: '纪要时间线',
            icon: 'fa-scroll',
            defaultEnabled: false,
            defaultKeywords: ['纪要', '日记', '日志', '历史', '时间线', 'chronicle', 'diary', 'timeline'],
        },
        {
            id: 'checklist',
            name: '任务备忘清单',
            icon: 'fa-clipboard-check',
            defaultEnabled: false,
            defaultKeywords: ['备忘', '任务', '待办', '委托', '日程', '规划', 'memo', 'quest', 'task'],
        },
        {
            id: 'catalog',
            name: '物品图鉴格',
            icon: 'fa-box-open',
            defaultEnabled: false,
            defaultKeywords: ['物品', '背包', '道具', '装备', '装扮', '藏品', 'inventory', 'item', 'outfit'],
        },
        {
            id: 'character',
            name: '人物档案卡',
            icon: 'fa-id-card',
            defaultEnabled: false,
            defaultKeywords: ['主角', '核心人物', '重要角色', '人物', '角色', 'npc', 'character'],
        },
    ];

    const DEFAULT_SPECIALIZATIONS = {
        rules: Object.fromEntries(
            SPECIALIZATION_DEFS.map(def => [
                def.id,
                { enabled: def.defaultEnabled, keywords: [...def.defaultKeywords] },
            ])
        ),
        tableOverrides: {},
    };

    const DEFAULT_CONFIG = {
        configVersion: CONFIG_VERSION,
        theme: 'dark',
        fontFamily: 'default',
        cardWidth: 280,
        fontSize: 13,
        optionFontSize: 12,
        dashboardFontSize: 13,
        itemsPerPage: 20,
        highlightNew: true,
        highlightColor: 'cyan',
        layout: 'horizontal',
        limitLongText: false,
        showDashboard: true,
        showChangesTab: true,
        showVariablesTab: true,
        showFavoritesTab: true,
        customTitleColor: false,
        titleColor: 'orange',
        gridColumns: 0,
        showOptionPanel: true,
        optionTable: 'auto',
        specializations: DEFAULT_SPECIALIZATIONS,
        clickOptionToAutoSend: false,
        collapseStyle: 'bar',
        collapsePosition: 'center',
        floatingCollapsePosition: null,
        frontendPosition: 'bottom',
        actionsPosition: 'bottom',
        dashboardPosition: 'panel',
        actionsBottomRight: false,
        diceNavAligned: false,
        diceDisplayCompat: true,
        diceCharPreview: false,
        diceNumericBadge: false,
        dbToastEnabled: true,
        dbTheme: 'sync',
        syncDbPopup: true,
    };

    const THEMES = [
        { id: 'dark', name: '极夜深空' },
        { id: 'native', name: '跟随酒馆' },
        { id: 'default-dark', name: '玄墨深色' },
        { id: 'default-light', name: '素笺浅色' },
        { id: 'milk-dragon', name: '奶龙配色' },
        { id: 'creamy-minimal', name: '奶油极简' },
        { id: 'jirai-kei', name: '暗夜地雷' },
        { id: 'modern', name: '现代清爽' },
        { id: 'retro', name: '复古羊皮' },
        { id: 'nightowl', name: '深蓝磨砂' },
        { id: 'aurora', name: '极光幻境' },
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
        cyan:   { main: '#00d2d3', bg: 'rgba(0, 210, 211, 0.2)', name: '极夜青' },
        orange: { main: '#d35400', bg: 'rgba(211, 84, 0, 0.16)', name: '活力橙' },
        red:    { main: '#e91e63', bg: 'rgba(233, 30, 99, 0.16)', name: '绯红' },
        blue:   { main: '#2196f3', bg: 'rgba(33, 150, 243, 0.16)', name: '海蓝' },
        green:  { main: '#27ae60', bg: 'rgba(39, 174, 96, 0.16)', name: '翠绿' },
        purple: { main: '#9b8cd9', bg: 'rgba(155, 140, 217, 0.2)', name: '极夜紫' },
        teal:   { main: '#1abc9c', bg: 'rgba(26, 188, 156, 0.16)', name: '青绿' },
    };

    /**
     * 主题变量表：采用骰子前端的纯色稳重卡片质感 + 完整 龙血玄黄 2.2+ (#acu-app-v2) Token 映射
     */
    const THEME_VARS = {
        dark: {
            colorScheme: 'dark',
            uiColor: '#9b8cd9',
            accent: '#9b8cd9',
            bgNav: '#2b2b2b',
            bgPanel: '#252525',
            dialogBg: '#252525',
            border: '#444444',
            textMain: '#eeeeee',
            textSub: '#aaaaaa',
            btnBg: '#3a3a3a',
            btnHover: '#4a4a4a',
            btnActiveBg: '#6a5acd',
            btnActiveText: '#ffffff',
            tableHead: '#333333',
            tableHover: '#3a3a3a',
            optBg: 'rgba(255, 255, 255, 0.05)',
            shadow: 'rgba(0, 0, 0, 0.58)',
            cardBg: '#2d3035',
            badgeBg: '#3a3f4b',
            menuBg: '#333333',
            menuText: '#eeeeee',
            inputBg: '#1e2024',
            overlayBg: 'rgba(0, 0, 0, 0.65)',
            hlDiff: '#00d2d3',
            hlDiffBg: 'rgba(0, 210, 211, 0.2)',
            successText: '#4cd964',
            successBg: 'rgba(76, 217, 100, 0.18)',
            warningText: '#ffa726',
            warningBg: 'rgba(255, 167, 38, 0.18)',
            errorText: '#ff6b6b',
            errorBg: 'rgba(255, 107, 107, 0.18)',
            scrollbarTrack: '#2b2b2b',
            scrollbarThumb: '#555555',
            v2Bg0: '#252525',
            v2Bg1: '#2d3035',
            v2Bg2: '#3a3a3a',
            v2SidebarBg: '#2b2b2b',
            v2Accent: '#9b8cd9',
            v2Accent2: '#6a5acd',
            v2OnAccent: '#ffffff',
        },
        native: {
            colorScheme: 'dark',
            isNative: true,
            uiColor: 'var(--SmartThemeQuoteColor, var(--SmartThemeBodyColor, #8ad))',
            accent: 'var(--SmartThemeQuoteColor, var(--SmartThemeBodyColor, #8ad))',
            bgNav: 'var(--acu-native-blur-bg)',
            bgPanel: 'var(--acu-native-blur-bg)',
            dialogBg: 'var(--acu-native-blur-bg)',
            border: 'var(--SmartThemeBorderColor, rgba(128, 128, 128, 0.35))',
            textMain: 'var(--SmartThemeBodyColor, #dddddd)',
            textSub: 'var(--SmartThemeEmColor, var(--SmartThemeQuoteColor, #aaaaaa))',
            btnBg: 'color-mix(in srgb, var(--acu-native-bot-bg) 88%, var(--acu-text-main) 12%)',
            btnHover: 'color-mix(in srgb, var(--acu-native-user-bg) 82%, var(--acu-text-main) 18%)',
            btnActiveBg: 'var(--SmartThemeQuoteColor, var(--SmartThemeBodyColor, #8ad))',
            btnActiveText: 'rgb(from var(--SmartThemeChatTintColor, #111111) r g b / 1)',
            tableHead: 'color-mix(in srgb, var(--acu-native-blur-bg) 94%, var(--acu-text-main) 6%)',
            tableHover: 'color-mix(in srgb, var(--acu-native-bot-bg) 88%, var(--acu-text-main) 12%)',
            optBg: 'color-mix(in srgb, var(--acu-native-chat-bg) 92%, var(--acu-text-main) 8%)',
            shadow: 'var(--SmartThemeShadowColor, rgba(0, 0, 0, 0.38))',
            cardBg: 'var(--acu-native-chat-bg)',
            badgeBg: 'color-mix(in srgb, var(--acu-native-bot-bg) 88%, var(--acu-text-main) 12%)',
            menuBg: 'var(--acu-native-blur-bg)',
            menuText: 'var(--SmartThemeBodyColor, #dddddd)',
            inputBg: 'color-mix(in srgb, var(--acu-native-chat-bg) 94%, var(--acu-text-main) 6%)',
            overlayBg: 'rgba(0, 0, 0, 0.58)',
            hlDiff: 'var(--SmartThemeEmColor, #5bc0de)',
            hlDiffBg: 'rgba(91, 192, 222, 0.16)',
            successText: '#4cd964',
            successBg: 'rgba(76, 217, 100, 0.18)',
            warningText: '#ffa726',
            warningBg: 'rgba(255, 167, 38, 0.18)',
            errorText: '#ff6b6b',
            errorBg: 'rgba(255, 107, 107, 0.18)',
            scrollbarTrack: 'var(--acu-native-chat-bg)',
            scrollbarThumb: 'var(--SmartThemeBorderColor, rgba(128, 128, 128, 0.45))',
            v2Bg0: 'rgb(from var(--SmartThemeBlurTintColor, #1f2228) r g b / 1)',
            v2Bg1: 'rgb(from var(--SmartThemeChatTintColor, #272b33) r g b / 1)',
            v2Bg2: 'rgb(from var(--SmartThemeBotMesBlurTintColor, #313640) r g b / 1)',
            v2SidebarBg: 'rgb(from var(--SmartThemeBlurTintColor, #1b1e24) r g b / 1)',
            v2Accent: 'var(--SmartThemeQuoteColor, var(--SmartThemeBodyColor, #88aadd))',
            v2Accent2: 'var(--SmartThemeEmColor, var(--SmartThemeQuoteColor, #6b8ec4))',
            v2OnAccent: 'rgb(from var(--SmartThemeChatTintColor, #111111) r g b / 1)',
        },
        'default-dark': {
            colorScheme: 'dark',
            uiColor: '#7FD6CA',
            accent: '#7FD6CA',
            bgNav: '#1F2428',
            bgPanel: '#1F2428',
            dialogBg: '#24292E',
            border: 'rgba(205, 217, 229, 0.14)',
            textMain: '#F0F3F6',
            textSub: '#8B949E',
            btnBg: '#2D343B',
            btnHover: '#363E47',
            btnActiveBg: '#7FD6CA',
            btnActiveText: '#1F2428',
            tableHead: '#24292E',
            tableHover: 'rgba(201, 209, 217, 0.08)',
            optBg: '#24292E',
            shadow: 'rgba(1, 4, 9, 0.45)',
            cardBg: '#24292E',
            badgeBg: '#2D343B',
            menuBg: '#24292E',
            menuText: '#F0F3F6',
            inputBg: '#1B2024',
            overlayBg: 'rgba(1, 4, 9, 0.68)',
            hlDiff: '#7FD6CA',
            hlDiffBg: 'rgba(127, 214, 202, 0.2)',
            successText: '#8DBA9A',
            successBg: 'rgba(141, 186, 154, 0.18)',
            warningText: '#C9A35E',
            warningBg: 'rgba(201, 163, 94, 0.18)',
            errorText: '#D07A74',
            errorBg: 'rgba(208, 122, 116, 0.18)',
            scrollbarTrack: '#1F2428',
            scrollbarThumb: '#3D454E',
            v2Bg0: '#1F2428',
            v2Bg1: '#24292E',
            v2Bg2: '#2D343B',
            v2SidebarBg: '#1F2428',
            v2Accent: '#7FD6CA',
            v2Accent2: '#69C7BC',
            v2OnAccent: '#1F2428',
            v2AccentGlow: 'rgba(127, 214, 202, 0.26)',
            v2HoverOverlay: 'rgba(201, 209, 217, 0.08)',
            v2Border: 'rgba(205, 217, 229, 0.08)',
            v2Border2: 'rgba(205, 217, 229, 0.14)',
            v2Text2: '#C9D1D9',
            v2Text3: '#8B949E',
        },
        'default-light': {
            colorScheme: 'light',
            uiColor: '#2d2b26',
            accent: '#2d2b26',
            bgNav: '#f5f2eb',
            bgPanel: '#f8f5ee',
            dialogBg: '#fbfaf6',
            border: 'rgba(23, 23, 20, 0.12)',
            textMain: '#11110f',
            textSub: '#77736a',
            btnBg: '#ebe9e3',
            btnHover: '#e2dfd7',
            btnActiveBg: '#11110f',
            btnActiveText: '#fbfaf7',
            tableHead: '#f5f2eb',
            tableHover: 'rgba(17, 17, 15, 0.07)',
            optBg: '#fbfaf6',
            shadow: 'rgba(23, 23, 20, 0.14)',
            cardBg: '#fbfaf6',
            badgeBg: '#ebe9e3',
            menuBg: '#fbfaf6',
            menuText: '#11110f',
            inputBg: '#ffffff',
            overlayBg: 'rgba(17, 17, 15, 0.42)',
            hlDiff: '#2d2b26',
            hlDiffBg: 'rgba(17, 17, 15, 0.12)',
            successText: '#4d6b56',
            successBg: 'rgba(77, 107, 86, 0.14)',
            warningText: '#836434',
            warningBg: 'rgba(131, 100, 52, 0.14)',
            errorText: '#95514b',
            errorBg: 'rgba(149, 81, 75, 0.14)',
            scrollbarTrack: '#f5f2eb',
            scrollbarThumb: '#cbc6bb',
            v2Bg0: '#f8f5ee',
            v2Bg1: '#fbfaf6',
            v2Bg2: '#ebe9e3',
            v2SidebarBg: '#f5f2eb',
            v2Accent: '#11110f',
            v2Accent2: '#2d2b26',
            v2OnAccent: '#fbfaf7',
            v2AccentGlow: 'rgba(17, 17, 15, 0.14)',
            v2HoverOverlay: 'rgba(17, 17, 15, 0.07)',
            v2Border: 'rgba(23, 23, 20, 0.06)',
            v2Border2: 'rgba(23, 23, 20, 0.10)',
            v2Text2: '#46443d',
            v2Text3: '#77736a',
        },
        'milk-dragon': {
            colorScheme: 'light',
            uiColor: '#c99718',
            accent: '#c99718',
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
            optBg: '#fffcf3',
            shadow: 'rgba(120, 90, 30, 0.14)',
            cardBg: '#fffcf3',
            badgeBg: '#f3ead2',
            menuBg: '#fffcf3',
            menuText: '#4a3f2c',
            inputBg: '#ffffff',
            overlayBg: 'rgba(74, 63, 44, 0.42)',
            hlDiff: '#c99718',
            hlDiffBg: 'rgba(233, 190, 69, 0.22)',
            successText: '#2f855a',
            successBg: 'rgba(47, 133, 90, 0.14)',
            warningText: '#b7791f',
            warningBg: 'rgba(183, 121, 31, 0.14)',
            errorText: '#c53030',
            errorBg: 'rgba(197, 48, 48, 0.14)',
            scrollbarTrack: '#f8f0dc',
            scrollbarThumb: '#d6c49a',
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
            uiColor: '#6f9254',
            accent: '#6f9254',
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
            optBg: '#fcf8f1',
            shadow: 'rgba(92, 70, 44, 0.14)',
            cardBg: '#fcf8f1',
            badgeBg: '#efe4d7',
            menuBg: '#fcf8f1',
            menuText: '#514638',
            inputBg: '#ffffff',
            overlayBg: 'rgba(81, 70, 56, 0.4)',
            hlDiff: '#6f9254',
            hlDiffBg: 'rgba(133, 167, 106, 0.18)',
            successText: '#2f855a',
            successBg: 'rgba(47, 133, 90, 0.14)',
            warningText: '#b7791f',
            warningBg: 'rgba(183, 121, 31, 0.14)',
            errorText: '#c53030',
            errorBg: 'rgba(197, 48, 48, 0.14)',
            scrollbarTrack: '#f6ecdd',
            scrollbarThumb: '#d3c2ae',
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
            accent: '#ffc4d4',
            bgNav: '#1f1f1f',
            bgPanel: '#2b2b2b',
            dialogBg: '#232323',
            border: 'rgba(255, 196, 212, 0.28)',
            textMain: '#ffffff',
            textSub: 'rgba(255, 255, 255, 0.72)',
            btnBg: '#2e272a',
            btnHover: '#3d3237',
            btnActiveBg: '#ffc4d4',
            btnActiveText: '#2b2b2b',
            tableHead: '#222222',
            tableHover: 'rgba(255, 196, 212, 0.12)',
            optBg: 'rgba(255, 196, 212, 0.08)',
            shadow: 'rgba(0, 0, 0, 0.5)',
            cardBg: '#1f1f1f',
            badgeBg: 'rgba(255, 196, 212, 0.15)',
            menuBg: '#1f1f1f',
            menuText: '#ffffff',
            inputBg: '#171717',
            overlayBg: 'rgba(0, 0, 0, 0.72)',
            hlDiff: '#ffc4d4',
            hlDiffBg: 'rgba(255, 196, 212, 0.2)',
            successText: '#7ee787',
            successBg: 'rgba(126, 231, 135, 0.16)',
            warningText: '#ffa726',
            warningBg: 'rgba(255, 167, 38, 0.16)',
            errorText: '#ff6b6b',
            errorBg: 'rgba(255, 107, 107, 0.16)',
            scrollbarTrack: '#1f1f1f',
            scrollbarThumb: '#4a3d42',
            v2Bg0: '#2b2b2b',
            v2Bg1: '#1f1f1f',
            v2Bg2: '#332b2e',
            v2SidebarBg: '#1f1f1f',
            v2Accent: '#ffc4d4',
            v2Accent2: '#ffd9e4',
            v2OnAccent: '#2b2b2b',
        },
        modern: {
            colorScheme: 'light',
            uiColor: '#007bff',
            accent: '#007bff',
            bgNav: '#ffffff',
            bgPanel: '#f8f9fa',
            dialogBg: '#ffffff',
            border: '#e0e0e0',
            textMain: '#333333',
            textSub: '#666666',
            btnBg: '#f1f3f5',
            btnHover: '#e9ecef',
            btnActiveBg: '#007bff',
            btnActiveText: '#ffffff',
            tableHead: '#f1f3f5',
            tableHover: '#e9ecef',
            optBg: '#ffffff',
            shadow: 'rgba(0, 0, 0, 0.12)',
            cardBg: '#ffffff',
            badgeBg: '#f1f3f5',
            menuBg: '#ffffff',
            menuText: '#333333',
            inputBg: '#ffffff',
            overlayBg: 'rgba(0, 0, 0, 0.45)',
            hlDiff: '#0d6efd',
            hlDiffBg: 'rgba(13, 110, 253, 0.15)',
            successText: '#28a745',
            successBg: 'rgba(40, 167, 69, 0.14)',
            warningText: '#d97706',
            warningBg: 'rgba(217, 119, 6, 0.14)',
            errorText: '#dc3545',
            errorBg: 'rgba(220, 53, 69, 0.14)',
            scrollbarTrack: '#f8f9fa',
            scrollbarThumb: '#cccccc',
            v2Bg0: '#f8f9fa',
            v2Bg1: '#ffffff',
            v2Bg2: '#e9ecef',
            v2SidebarBg: '#f1f3f5',
            v2Accent: '#007bff',
            v2Accent2: '#0b5ed7',
            v2OnAccent: '#ffffff',
        },
        retro: {
            colorScheme: 'light',
            uiColor: '#7a695f',
            accent: '#7a695f',
            bgNav: '#e6e2d3',
            bgPanel: '#e6e2d3',
            dialogBg: '#eae5d8',
            border: '#cfc3b0',
            textMain: '#5e4b35',
            textSub: '#867663',
            btnBg: '#dcd0c0',
            btnHover: '#cbbba8',
            btnActiveBg: '#8d7b6f',
            btnActiveText: '#fdfaf5',
            tableHead: '#efebe4',
            tableHover: '#f0ebe0',
            optBg: '#fffef9',
            shadow: 'rgba(0, 0, 0, 0.15)',
            cardBg: '#fffef9',
            badgeBg: '#efebe4',
            menuBg: '#fffef9',
            menuText: '#5e4b35',
            inputBg: '#f5f2eb',
            overlayBg: 'rgba(94, 75, 53, 0.45)',
            hlDiff: '#2980b9',
            hlDiffBg: 'rgba(41, 128, 185, 0.15)',
            successText: '#27ae60',
            successBg: 'rgba(39, 174, 96, 0.14)',
            warningText: '#e67e22',
            warningBg: 'rgba(230, 126, 34, 0.14)',
            errorText: '#e74c3c',
            errorBg: 'rgba(231, 76, 60, 0.14)',
            scrollbarTrack: '#e6e2d3',
            scrollbarThumb: '#cbbba8',
            v2Bg0: '#e6e2d3',
            v2Bg1: '#fffef9',
            v2Bg2: '#dcd0c0',
            v2SidebarBg: '#dfd9c7',
            v2Accent: '#8d7b6f',
            v2Accent2: '#736257',
            v2OnAccent: '#fdfaf5',
        },
        nightowl: {
            colorScheme: 'dark',
            uiColor: '#7fdbca',
            accent: '#7fdbca',
            bgNav: '#0a2133',
            bgPanel: '#011627',
            dialogBg: '#011627',
            border: '#1d3b53',
            textMain: '#e0e6f2',
            textSub: '#a6b8cc',
            btnBg: '#1f3a52',
            btnHover: '#2a4a68',
            btnActiveBg: '#7fdbca',
            btnActiveText: '#011627',
            tableHead: '#0a2133',
            tableHover: '#0d2b44',
            optBg: 'rgba(127, 219, 202, 0.08)',
            shadow: 'rgba(0, 0, 0, 0.52)',
            cardBg: '#0a2133',
            badgeBg: '#1f3a52',
            menuBg: '#0a2133',
            menuText: '#e0e6f2',
            inputBg: '#071b2c',
            overlayBg: 'rgba(1, 22, 39, 0.78)',
            hlDiff: '#82aaff',
            hlDiffBg: 'rgba(130, 170, 255, 0.2)',
            successText: '#addb67',
            successBg: 'rgba(173, 219, 103, 0.16)',
            warningText: '#ffcb6b',
            warningBg: 'rgba(255, 203, 107, 0.16)',
            errorText: '#ef5350',
            errorBg: 'rgba(239, 83, 80, 0.16)',
            scrollbarTrack: '#011627',
            scrollbarThumb: '#1f3a52',
            v2Bg0: '#011627',
            v2Bg1: '#0a2133',
            v2Bg2: '#1f3a52',
            v2SidebarBg: '#061a2b',
            v2Accent: '#7fdbca',
            v2Accent2: '#82aaff',
            v2OnAccent: '#011627',
        },
        aurora: {
            colorScheme: 'dark',
            uiColor: '#38bdf8',
            accent: '#38bdf8',
            bgNav: '#131d31',
            bgPanel: '#0f172a',
            dialogBg: '#0f172a',
            border: 'rgba(56, 189, 248, 0.35)',
            textMain: '#e2e8f0',
            textSub: '#94a3b8',
            btnBg: '#1e293b',
            btnHover: '#2a3a52',
            btnActiveBg: '#38bdf8',
            btnActiveText: '#0f172a',
            tableHead: '#182438',
            tableHover: 'rgba(56, 189, 248, 0.12)',
            optBg: 'rgba(56, 189, 248, 0.08)',
            shadow: 'rgba(0, 0, 0, 0.5)',
            cardBg: '#162033',
            badgeBg: 'rgba(56, 189, 248, 0.18)',
            menuBg: '#1e293b',
            menuText: '#e2e8f0',
            inputBg: '#0b1220',
            overlayBg: 'rgba(15, 23, 42, 0.75)',
            hlDiff: '#38bdf8',
            hlDiffBg: 'rgba(56, 189, 248, 0.18)',
            successText: '#34d399',
            successBg: 'rgba(52, 211, 153, 0.16)',
            warningText: '#fbbf24',
            warningBg: 'rgba(251, 191, 36, 0.16)',
            errorText: '#f87171',
            errorBg: 'rgba(248, 113, 113, 0.16)',
            scrollbarTrack: '#0f172a',
            scrollbarThumb: '#334155',
            v2Bg0: '#0f172a',
            v2Bg1: '#1e293b',
            v2Bg2: '#273549',
            v2SidebarBg: '#0b1220',
            v2Accent: '#38bdf8',
            v2Accent2: '#a855f7',
            v2OnAccent: '#0f172a',
        },
        forest: {
            colorScheme: 'light',
            uiColor: '#2e7d32',
            accent: '#2e7d32',
            bgNav: '#e8f5e9',
            bgPanel: '#eef7ef',
            dialogBg: '#f1f8f2',
            border: '#b7dfb9',
            textMain: '#233325',
            textSub: '#4e6651',
            btnBg: '#c8e6c9',
            btnHover: '#a5d6a7',
            btnActiveBg: '#2e7d32',
            btnActiveText: '#ffffff',
            tableHead: '#dcedc8',
            tableHover: '#e6f4e8',
            optBg: '#ffffff',
            shadow: 'rgba(27, 94, 32, 0.14)',
            cardBg: '#ffffff',
            badgeBg: '#dcedc8',
            menuBg: '#ffffff',
            menuText: '#1b5e20',
            inputBg: '#ffffff',
            overlayBg: 'rgba(27, 94, 32, 0.28)',
            hlDiff: '#1e8449',
            hlDiffBg: 'rgba(30, 132, 73, 0.2)',
            successText: '#2e7d32',
            successBg: 'rgba(46, 125, 50, 0.15)',
            warningText: '#d97706',
            warningBg: 'rgba(217, 119, 6, 0.15)',
            errorText: '#c0392b',
            errorBg: 'rgba(192, 57, 43, 0.15)',
            scrollbarTrack: '#e8f5e9',
            scrollbarThumb: '#a5d6a7',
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
            accent: '#0284c7',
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
            optBg: '#ffffff',
            shadow: 'rgba(3, 105, 161, 0.14)',
            cardBg: '#ffffff',
            badgeBg: '#e0f2fe',
            menuBg: '#ffffff',
            menuText: '#0369a1',
            inputBg: '#ffffff',
            overlayBg: 'rgba(3, 105, 161, 0.25)',
            hlDiff: '#0277bd',
            hlDiffBg: 'rgba(2, 119, 189, 0.2)',
            successText: '#0288d1',
            successBg: 'rgba(2, 136, 209, 0.14)',
            warningText: '#d97706',
            warningBg: 'rgba(217, 119, 6, 0.14)',
            errorText: '#d32f2f',
            errorBg: 'rgba(211, 47, 47, 0.14)',
            scrollbarTrack: '#f0f9ff',
            scrollbarThumb: '#90caf9',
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
            accent: '#00ffcc',
            bgNav: '#08080c',
            bgPanel: '#0c0c12',
            dialogBg: '#0d0d14',
            border: '#2d3540',
            textMain: '#00ffcc',
            textSub: '#f472b6',
            btnBg: '#191924',
            btnHover: '#262638',
            btnActiveBg: '#d946ef',
            btnActiveText: '#ffffff',
            tableHead: '#12121b',
            tableHover: '#1d1d2b',
            optBg: 'rgba(0, 255, 204, 0.08)',
            shadow: 'rgba(0, 255, 204, 0.2)',
            cardBg: '#0a0a10',
            badgeBg: '#1f1f2e',
            menuBg: '#11111a',
            menuText: '#00ffcc',
            inputBg: '#141420',
            overlayBg: 'rgba(0, 0, 0, 0.82)',
            hlDiff: '#0abde3',
            hlDiffBg: 'rgba(10, 189, 227, 0.2)',
            successText: '#00ff88',
            successBg: 'rgba(0, 255, 136, 0.16)',
            warningText: '#ffa726',
            warningBg: 'rgba(255, 167, 38, 0.16)',
            errorText: '#ff6b6b',
            errorBg: 'rgba(255, 107, 107, 0.16)',
            scrollbarTrack: '#08080c',
            scrollbarThumb: '#333348',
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
            accent: '#c06084',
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
            optBg: '#ffffff',
            shadow: 'rgba(168, 88, 118, 0.14)',
            cardBg: '#ffffff',
            badgeBg: '#fff0f5',
            menuBg: '#ffffff',
            menuText: '#a85876',
            inputBg: '#ffffff',
            overlayBg: 'rgba(168, 88, 118, 0.24)',
            hlDiff: '#c06084',
            hlDiffBg: 'rgba(192, 96, 132, 0.15)',
            successText: '#2f855a',
            successBg: 'rgba(47, 133, 90, 0.14)',
            warningText: '#b7791f',
            warningBg: 'rgba(183, 121, 31, 0.14)',
            errorText: '#c53030',
            errorBg: 'rgba(197, 48, 48, 0.14)',
            scrollbarTrack: '#fff9fb',
            scrollbarThumb: '#e8c4d3',
            v2Bg0: '#fff9fb',
            v2Bg1: '#ffffff',
            v2Bg2: '#fff0f5',
            v2SidebarBg: '#fdf2f6',
            v2Accent: '#e090ad',
            v2Accent2: '#c06084',
            v2OnAccent: '#ffffff',
        },
        sunset: {
            colorScheme: 'light',
            uiColor: '#ea580c',
            accent: '#ea580c',
            bgNav: '#fffaf0',
            bgPanel: '#fffcf5',
            dialogBg: '#fffbf0',
            border: '#fbd3a7',
            textMain: '#7c3f2c',
            textSub: '#b86245',
            btnBg: '#ffedd5',
            btnHover: '#fed7aa',
            btnActiveBg: '#f97316',
            btnActiveText: '#ffffff',
            tableHead: '#fff3e6',
            tableHover: '#ffedd5',
            optBg: '#ffffff',
            shadow: 'rgba(234, 88, 12, 0.14)',
            cardBg: '#fffdf9',
            badgeBg: '#fff3e6',
            menuBg: '#ffffff',
            menuText: '#7c3f2c',
            inputBg: '#ffffff',
            overlayBg: 'rgba(124, 45, 18, 0.28)',
            hlDiff: '#ea580c',
            hlDiffBg: 'rgba(234, 88, 12, 0.15)',
            successText: '#2f855a',
            successBg: 'rgba(47, 133, 90, 0.14)',
            warningText: '#b7791f',
            warningBg: 'rgba(183, 121, 31, 0.14)',
            errorText: '#c53030',
            errorBg: 'rgba(197, 48, 48, 0.14)',
            scrollbarTrack: '#fffaf0',
            scrollbarThumb: '#f4ba86',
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
            accent: '#818cf8',
            bgNav: '#1e1b4b',
            bgPanel: '#16143b',
            dialogBg: '#141236',
            border: 'rgba(199, 210, 254, 0.35)',
            textMain: '#f8fafc',
            textSub: '#c7d2fe',
            btnBg: '#27235e',
            btnHover: '#35307a',
            btnActiveBg: '#6366f1',
            btnActiveText: '#ffffff',
            tableHead: '#211e52',
            tableHover: 'rgba(99, 102, 241, 0.18)',
            optBg: 'rgba(129, 140, 248, 0.1)',
            shadow: 'rgba(0, 0, 0, 0.55)',
            cardBg: '#1e1b4b',
            badgeBg: 'rgba(99, 102, 241, 0.24)',
            menuBg: '#1e1b4b',
            menuText: '#e0e7ff',
            inputBg: '#110f30',
            overlayBg: 'rgba(10, 8, 28, 0.8)',
            hlDiff: '#22d3ee',
            hlDiffBg: 'rgba(34, 211, 238, 0.18)',
            successText: '#34d399',
            successBg: 'rgba(52, 211, 153, 0.16)',
            warningText: '#fbbf24',
            warningBg: 'rgba(251, 191, 36, 0.16)',
            errorText: '#f87171',
            errorBg: 'rgba(248, 113, 113, 0.16)',
            scrollbarTrack: '#16143b',
            scrollbarThumb: '#3b3582',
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
            accent: '#3b82f6',
            bgNav: '#e8f3fe',
            bgPanel: '#f0f9ff',
            dialogBg: '#f0f9ff',
            border: '#bae6fd',
            textMain: '#0f172a',
            textSub: '#475569',
            btnBg: '#dbeafe',
            btnHover: '#bfdbfe',
            btnActiveBg: '#3b82f6',
            btnActiveText: '#ffffff',
            tableHead: '#e0f2fe',
            tableHover: '#e8f3fe',
            optBg: '#ffffff',
            shadow: 'rgba(56, 189, 248, 0.16)',
            cardBg: '#ffffff',
            badgeBg: '#e0f2fe',
            menuBg: '#f0f9ff',
            menuText: '#0f172a',
            inputBg: '#ffffff',
            overlayBg: 'rgba(15, 23, 42, 0.25)',
            hlDiff: '#2563eb',
            hlDiffBg: 'rgba(37, 99, 235, 0.14)',
            successText: '#2f855a',
            successBg: 'rgba(47, 133, 90, 0.14)',
            warningText: '#b7791f',
            warningBg: 'rgba(183, 121, 31, 0.14)',
            errorText: '#c53030',
            errorBg: 'rgba(197, 48, 48, 0.14)',
            scrollbarTrack: '#f0f9ff',
            scrollbarThumb: '#93c5fd',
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

    Object.assign(exports, { SCRIPT_ID, SCRIPT_VERSION, CONFIG_VERSION, INSTANCE_KEY, EVENT_NS, ROOT_CLASS, TAB_DASHBOARD, TAB_CHANGES, TAB_VARIABLES, TAB_FAVORITES, STORAGE_KEYS, ACTION_BUTTON_DEFS, SPECIALIZATION_DEFS, DEFAULT_SPECIALIZATIONS, DEFAULT_CONFIG, THEMES, FONTS, HIGHLIGHT_COLORS, THEME_VARS, DEFAULT_ACTION_ORDER, DASHBOARD_SLOT_IDS });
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

    /**
     * 将数据库单元格中常见的换行表示统一规范为真实换行符（仅用于展示，绝不改写库内原文）：
     * 支持真实 \r\n / \r / \n、字面转义 \\r\\n / \\n / \\r、HTML <br> / <br/> / <br /> 及 Unicode 行分隔符
     */
    function normalizeDisplayNewlines(value) {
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
    function escapeHtmlWithLineBreaks(value) {
        const normalized = normalizeDisplayNewlines(value);
        if (!normalized) return '';
        return escapeHtml(normalized).replace(/\n/g, '<br>');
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

    function resolveColor(rawValue, fallbackKey = 'cyan') {
        if (rawValue && HIGHLIGHT_COLORS[rawValue]) {
            return HIGHLIGHT_COLORS[rawValue];
        }
        if (typeof rawValue === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawValue.trim())) {
            const hex = rawValue.trim();
            return { main: hex, bg: `${hex}33` };
        }
        return HIGHLIGHT_COLORS[fallbackKey] || HIGHLIGHT_COLORS.cyan;
    }

    function resolveTitleColor(config) {
        if (!config || !config.customTitleColor) return 'var(--acu-text-main)';
        return resolveColor(config.titleColor, 'orange').main;
    }

    /**
     * 按通用语义匹配 Font Awesome 6 Free 图标，未知表名统一回退 fa-table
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

    function getOptionTableBinding(config) {
        const raw = config?.optionTable;
        if (typeof raw === 'string' && raw.trim()) return raw.trim();
        return 'auto';
    }

    function autoMatchOptionTable(tablesByName, orderedNames = null) {
        const tables = tablesByName || {};
        const names = Array.isArray(orderedNames) ? orderedNames : Object.keys(tables);
        for (const name of names) {
            if (tables[name] && isOptionTableName(name)) return tables[name];
        }
        return null;
    }

    function isTableSpecializedAsOption(tableName, config = null) {
        if (!tableName) return false;
        const binding = getOptionTableBinding(config);
        if (binding === 'none') return false;
        if (binding !== 'auto') return tableName === binding;
        return isOptionTableName(tableName);
    }

    function resolveOptionTables(tablesByName, orderedNames, config = null) {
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

    Object.assign(exports, { escapeHtml, escapeAttr, normalizeDisplayNewlines, escapeHtmlWithLineBreaks, normalizeCellValue, deepClone, clamp, resolveColor, resolveTitleColor, getIconForTableName, debounce, rafThrottle, isOptionTableName, getOptionTableBinding, autoMatchOptionTable, isTableSpecializedAsOption, resolveOptionTables });
  },
  './host.js': function (exports, __require) {
    /**
     * 酒馆宿主窗口穿透、多窗口运行时扫描、jQuery/DOM 上下文与 龙血玄黄·数据库 2.2+ API 桥接
     */

    let cachedHost = null;

    /**
     * 收集当前及父级/顶层所有可访问的同源窗口（兼容 TavernHelper 沙箱 iframe 与顶层直注）
     */
    function collectAccessibleWindows() {
        const windows = [];
        if (typeof window === 'undefined') return windows;

        const tryAdd = target => {
            if (!target || windows.includes(target)) return;
            try {
                if (!target.document) return;
                windows.push(target);
            } catch {
                // 跨域跳过
            }
        };

        tryAdd(window);
        try {
            let cursor = window;
            while (cursor && cursor.parent && cursor.parent !== cursor) {
                const parentWin = cursor.parent;
                try {
                    if (!parentWin.document) break;
                } catch {
                    break;
                }
                tryAdd(parentWin);
                cursor = parentWin;
            }
        } catch {
            // ignore
        }
        try {
            tryAdd(window.top);
        } catch {
            // ignore
        }
        return windows;
    }

    /**
     * 优先定位承载 SillyTavern 主 DOM (#chat / #send_form) 的宿主窗口，否则取最外层可访问窗口
     */
    function resolveHost(forceRefresh = false) {
        if (!forceRefresh && cachedHost) return cachedHost;
        if (typeof window === 'undefined') {
            return { window: null, document: null };
        }

        const wins = collectAccessibleWindows();
        if (wins.length === 0) {
            cachedHost = { window, document: window.document };
            return cachedHost;
        }

        let picked = wins[wins.length - 1];
        for (let i = wins.length - 1; i >= 0; i--) {
            const w = wins[i];
            try {
                const doc = w.document;
                if (doc && doc.body && (doc.querySelector('#chat, #send_form, #send_textarea') || w.AutoCardUpdaterAPI)) {
                    picked = w;
                    break;
                }
            } catch {
                // continue
            }
        }

        cachedHost = { window: picked, document: picked.document };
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
        for (const w of collectAccessibleWindows()) {
            if (w.jQuery) return w.jQuery;
        }
        if (typeof window !== 'undefined' && window.jQuery) return window.jQuery;
        return null;
    }

    function getDB() {
        const hostWin = getHostWindow();
        if (hostWin && hostWin.AutoCardUpdaterAPI) return hostWin.AutoCardUpdaterAPI;
        for (const w of collectAccessibleWindows()) {
            if (w.AutoCardUpdaterAPI) return w.AutoCardUpdaterAPI;
        }
        return (typeof window !== 'undefined' && window.AutoCardUpdaterAPI) || null;
    }

    function getDBv2() {
        const hostWin = getHostWindow();
        if (hostWin && hostWin.AutoCardUpdaterV2API) return hostWin.AutoCardUpdaterV2API;
        for (const w of collectAccessibleWindows()) {
            if (w.AutoCardUpdaterV2API) return w.AutoCardUpdaterV2API;
        }
        return (typeof window !== 'undefined' && window.AutoCardUpdaterV2API) || null;
    }

    /**
     * 读取当前酒馆用户 / Persona 显示名（用于兼容骰子前端 <user> / {{user}} 占位符展示）
     */
    function getSillyTavernUserName() {
        for (const w of collectAccessibleWindows()) {
            try {
                const ctx = w.SillyTavern && typeof w.SillyTavern.getContext === 'function'
                    ? w.SillyTavern.getContext()
                    : null;
                const nameFromCtx = ctx && typeof ctx.name1 === 'string' ? ctx.name1.trim() : '';
                if (nameFromCtx) return nameFromCtx;
            } catch {
                // ignore
            }
            try {
                if (typeof w.name1 === 'string' && w.name1.trim()) {
                    return w.name1.trim();
                }
            } catch {
                // ignore
            }
        }
        return '';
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
            // ignore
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

    const V2_OPEN_METHODS = ['open', 'openNewUI', 'openNewUi', 'openUi', 'openUI', 'openShell', 'showApp'];
    const V2_MENU_ENTRY_SELECTOR = '#acu-v2-entry-btn, [data-acu-v2-entry], #auto-card-updater-v2-menu-item';

    /**
     * 优先打开 2.2+ Vue 新 UI 主界面，支持多窗口扫描、菜单项点击兜底与旧版 openSettings 回退
     */
    async function openDatabaseHome() {
        for (const w of collectAccessibleWindows()) {
            const v2 = w.AutoCardUpdaterV2API;
            if (v2 && typeof v2 === 'object') {
                for (const m of V2_OPEN_METHODS) {
                    if (typeof v2[m] !== 'function') continue;
                    try {
                        const res = await v2[m].call(v2);
                        if (res !== false) return true;
                    } catch (err) {
                        console.warn(`[ACU-FE] AutoCardUpdaterV2API.${m} 失败，继续尝试:`, err);
                    }
                }
            }
        }

        for (const w of collectAccessibleWindows()) {
            try {
                const entry = w.document?.querySelector(V2_MENU_ENTRY_SELECTOR);
                if (entry && typeof entry.click === 'function') {
                    entry.click();
                    return true;
                }
            } catch {
                // ignore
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
        showToast('error', '无法调用数据库主界面接口，请确认龙血玄黄·数据库已启用');
        return false;
    }

    /**
     * 优先打开 2.2+ V2 可视化表格编辑器，降级兼容旧版 openVisualizer 与全局函数
     */
    async function openDatabaseVisualizer() {
        for (const w of collectAccessibleWindows()) {
            const v2 = w.AutoCardUpdaterV2API;
            if (v2 && typeof v2.openVisualizer === 'function') {
                try {
                    const res = await v2.openVisualizer.call(v2);
                    if (res !== false) return true;
                } catch (err) {
                    console.warn('[ACU-FE] AutoCardUpdaterV2API.openVisualizer 失败，尝试回退:', err);
                }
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

        for (const w of collectAccessibleWindows()) {
            if (typeof w.openNewVisualizer_ACU === 'function') {
                try {
                    await w.openNewVisualizer_ACU();
                    return true;
                } catch {
                    // ignore
                }
            }
        }

        showToast('error', '无法调用数据库表格编辑器接口');
        return false;
    }

    const MANUAL_UPDATE_METHODS = ['manualUpdate', 'runManualUpdate', 'startManualUpdate', 'triggerManualUpdate'];

    async function triggerManualUpdate() {
        if (isFillInProgress()) {
            showToast('info', '数据库正在填表更新中，请稍候');
            return false;
        }

        for (const w of collectAccessibleWindows()) {
            for (const api of [w.AutoCardUpdaterV2API, w.AutoCardUpdaterAPI]) {
                if (!api || typeof api !== 'object') continue;
                for (const m of MANUAL_UPDATE_METHODS) {
                    if (typeof api[m] !== 'function') continue;
                    try {
                        return await api[m].call(api);
                    } catch (err) {
                        console.error(`[ACU-FE] ${m} 失败:`, err);
                        showToast('error', '手动更新调用异常');
                        return false;
                    }
                }
            }
        }

        showToast('error', '无法调用数据库手动更新接口');
        return false;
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

    Object.assign(exports, { collectAccessibleWindows, resolveHost, resetHostCacheForTests, getHostWindow, getHostDocument, getJQ, getDB, getDBv2, getSillyTavernUserName, showToast, getHistoryContextKey, isFillInProgress, openDatabaseHome, openDatabaseVisualizer, triggerManualUpdate, fillOrSendOptionText });
  },
  './customThemes.js': function (exports, __require) {
    /**
     * 自定义背景主题管理与可视化编辑器模块：
     * 1. 支持新建、克隆、编辑、删除、导入与导出多套用户自定义背景主题（纯色配色 + 可选背景图片URL/遮罩/模糊）
     * 2. 自动从用户编辑的核心色板派生完整 CSS 变量与 龙血玄黄·数据库 2.2+ (#acu-app-v2) 23 项 Token
     * 3. 严格校验背景图 URL（仅允许 http/https/data:image，拒绝 SVG 与 CSS 注入字符）
     */

    const { ROOT_CLASS, STORAGE_KEYS, THEMES, THEME_VARS } = __require('./constants.js');
    const { getHostDocument, getHostWindow, getJQ, showToast } = __require('./host.js');
    const { clamp, deepClone, escapeAttr, escapeHtml } = __require('./utils.js');

    const CUSTOM_THEME_ID_PREFIX = 'custom_';
    const CUSTOM_THEMES_SCHEMA_VERSION = 1;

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

    function clearCustomThemesCacheForTests() {
        customThemesCache = null;
    }

    function normalizeHexColor(raw, fallback = '#252525') {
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

    function sanitizeBackgroundImageUrl(raw) {
        const s = String(raw || '').trim();
        if (!s) return '';
        if (s.length > 1024 * 1024 * 2) return '';
        if (/[\r\n"'()<>\\;{}]/.test(s)) return '';
        if (/svg/i.test(s) && /^data:/i.test(s)) return '';
        if (!SAFE_BG_URL_RE.test(s)) return '';
        return s;
    }

    function createDefaultCustomPalette(colorScheme = 'dark') {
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

    function extractEditablePaletteFromTheme(themeId) {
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

    function getCustomThemes() {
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

    function saveCustomTheme(draft, editingId = null) {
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

    function deleteCustomTheme(themeId) {
        const id = String(themeId || '').trim();
        if (!id) return false;
        const list = getCustomThemes();
        const next = list.filter(t => t.id !== id);
        if (next.length === list.length) return false;
        persistCustomThemes(next);
        return true;
    }

    function exportCustomThemesData() {
        return {
            format: 'acu-visualizer-custom-themes',
            schemaVersion: CUSTOM_THEMES_SCHEMA_VERSION,
            exportedAt: new Date().toISOString(),
            themes: getCustomThemes(),
        };
    }

    function importCustomThemesData(payload) {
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

    function buildThemeVarsFromCustomTheme(entry) {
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

    function getResolvedThemeVars(themeId) {
        const id = String(themeId || '').trim();
        if (!id) return null;
        if (THEME_VARS[id]) return THEME_VARS[id];
        if (id.startsWith(CUSTOM_THEME_ID_PREFIX)) {
            const found = getCustomThemes().find(t => t.id === id);
            if (found) return buildThemeVarsFromCustomTheme(found);
        }
        return null;
    }

    function isValidThemeId(themeId) {
        return Boolean(getResolvedThemeVars(themeId));
    }

    function getAllThemeOptions() {
        const builtins = THEMES.map(t => ({ id: t.id, name: t.name, isCustom: false }));
        const customs = getCustomThemes().map(t => ({ id: t.id, name: t.name, isCustom: true }));
        return [...builtins, ...customs];
    }

    function buildCustomThemesCss() {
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
    function showCustomThemeStudioModal({ currentThemeId = 'dark', overlayStyleAttr = '', onApplyTheme, onThemesChanged } = {}) {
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

    Object.assign(exports, { CUSTOM_THEME_ID_PREFIX, CUSTOM_THEMES_SCHEMA_VERSION, clearCustomThemesCacheForTests, normalizeHexColor, sanitizeBackgroundImageUrl, createDefaultCustomPalette, extractEditablePaletteFromTheme, getCustomThemes, saveCustomTheme, deleteCustomTheme, exportCustomThemesData, importCustomThemesData, buildThemeVarsFromCustomTheme, getResolvedThemeVars, isValidThemeId, getAllThemeOptions, buildCustomThemesCss, showCustomThemeStudioModal });
  },
  './storage.js': function (exports, __require) {
    /**
     * 轻量缓存的本地存储层 + 上下文隔离的内存 Diff 快照仓库
     * - 一次性版本迁移：从 V13.50/V14.00 升级时自动将仪表盘迁移至表格导航栏（dashboardPosition: 'panel'）
     * - 规范化主题 ID，防止未知旧主题导致样式变量缺失
     */

    const { CONFIG_VERSION, DEFAULT_CONFIG, STORAGE_KEYS } = __require('./constants.js');
    const { isValidThemeId } = __require('./customThemes.js');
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

        const merged = { ...base, ...saved };

        // 一次性升级迁移：
        // - v2: 将旧版默认嵌入消息的仪表盘迁至表格导航栏
        // - v3/v5: 将更新高亮色默认对齐骰子前端极夜青 (#00d2d3) 且默认开启
        // - v5: 清理旧版模板特化映射，仅保留通用选项表绑定 optionTable
        const savedVer = Number(saved.configVersion) || 0;
        if (savedVer < CONFIG_VERSION) {
            merged.configVersion = CONFIG_VERSION;
            if (savedVer < 2 && merged.dashboardPosition === 'embedded') {
                merged.dashboardPosition = 'panel';
            }
            if (savedVer < 5) {
                if (!saved.highlightColor || saved.highlightColor === 'orange' || saved.highlightColor === 'theme') {
                    merged.highlightColor = 'cyan';
                }
                if (savedVer < 3 && (saved.highlightNew === false || saved.highlightNew === undefined)) {
                    merged.highlightNew = true;
                }
                if (!saved.optionTable && saved.specialTables && typeof saved.specialTables.option === 'string') {
                    merged.optionTable = saved.specialTables.option;
                }
                delete merged.specialTables;
            }
            if (savedVer < 6) {
                if (!saved.dbTheme || saved.dbTheme === 'default') {
                    merged.dbTheme = 'sync';
                }
                if (typeof saved.syncDbPopup !== 'boolean') {
                    merged.syncDbPopup = true;
                }
            }
            writeJson(STORAGE_KEYS.UI_CONFIG, merged);
        }

        if (merged.highlightColor === 'theme') {
            merged.highlightColor = 'cyan';
        }
        if (!merged.optionTable || typeof merged.optionTable !== 'string') {
            merged.optionTable = 'auto';
        }
        if (!merged.theme || !isValidThemeId(merged.theme)) {
            merged.theme = DEFAULT_CONFIG.theme;
        }
        if (merged.dbTheme && merged.dbTheme !== 'default' && merged.dbTheme !== 'sync' && !isValidThemeId(merged.dbTheme)) {
            merged.dbTheme = 'sync';
        }
        if (typeof merged.syncDbPopup !== 'boolean') {
            merged.syncDbPopup = true;
        }
        return merged;
    }

    function saveConfig(patch) {
        const merged = {
            ...getConfig(),
            ...(patch || {}),
            configVersion: CONFIG_VERSION,
        };
        delete merged.specialTables;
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

    function getSettingsExpandedGroups() {
        const val = readJson(STORAGE_KEYS.SETTINGS_GROUPS, ['appearance']);
        return Array.isArray(val) ? val : ['appearance'];
    }

    function saveSettingsExpandedGroups(groups) {
        writeJson(STORAGE_KEYS.SETTINGS_GROUPS, Array.isArray(groups) ? groups : ['appearance']);
    }

    function getSettingsActiveTab() {
        const val = readRaw(STORAGE_KEYS.SETTINGS_TAB);
        const valid = ['appearance', 'layout', 'tables', 'specialize', 'compat', 'tools'];
        return val && valid.includes(val) ? val : 'appearance';
    }

    function saveSettingsActiveTab(tabId) {
        const valid = ['appearance', 'layout', 'tables', 'specialize', 'compat', 'tools'];
        writeRaw(STORAGE_KEYS.SETTINGS_TAB, valid.includes(tabId) ? tabId : 'appearance');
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
        return raw === null || raw === undefined ? true : raw === 'true';
    }

    function saveDashEmbCollapsed(collapsed) {
        writeRaw(STORAGE_KEYS.DASH_EMB_COLLAPSE, collapsed ? 'true' : 'false');
    }

    function getDbBubbleSynced() {
        return readRaw(STORAGE_KEYS.DB_BUBBLE_SYNCED) === 'true';
    }

    function setDbBubbleSynced(synced) {
        writeRaw(STORAGE_KEYS.DB_BUBBLE_SYNCED, synced ? 'true' : 'false');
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

    /**
     * 清空本可视化前端的全部本地缓存（仅清理 STORAGE_KEYS 及内存快照，绝不触碰酒馆或数据库数据）
     */
    function clearLocalFrontendCache() {
        const store = getStorageBackend();
        const keys = Object.values(STORAGE_KEYS);
        let removedKeys = 0;
        if (store) {
            for (const key of keys) {
                try {
                    if (store.getItem(key) !== null) {
                        store.removeItem(key);
                        removedKeys++;
                    }
                } catch {
                    // ignore
                }
            }
        }
        memCache.clear();
        snapshotByContext.clear();
        return { removedKeys };
    }

    Object.assign(exports, { clearStorageCacheForTests, getConfig, saveConfig, getActiveTabState, saveActiveTabState, getSavedTableOrder, saveTableOrder, getSavedActionOrder, saveActionOrder, getTableHeights, saveTableHeights, getTableStyles, saveTableStyles, getReverseOrderTables, saveReverseOrderTables, getHiddenTables, saveHiddenTables, getDashConfig, saveDashConfig, getSettingsExpandedGroups, saveSettingsExpandedGroups, getSettingsActiveTab, saveSettingsActiveTab, getUiCollapsed, saveUiCollapsed, getOptCollapsed, saveOptCollapsed, getDashEmbCollapsed, saveDashEmbCollapsed, getDbBubbleSynced, setDbBubbleSynced, loadContextSnapshot, saveContextSnapshot, clearLocalFrontendCache });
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

    function parseValidOrderNo(val) {
        if (val === null || val === undefined || val === '') return null;
        const n = Number(val);
        return Number.isFinite(n) ? n : null;
    }

    function readTemplateOrderFallback(api) {
        const byKey = new Map();
        const byUid = new Map();
        const byName = new Map();
        if (!api || typeof api.getTableTemplate !== 'function') {
            return { byKey, byUid, byName };
        }
        try {
            let tpl = api.getTableTemplate({ scope: 'chat' });
            if (!tpl) tpl = api.getTableTemplate({ scope: 'global' });
            if (typeof tpl === 'string') {
                try { tpl = JSON.parse(tpl); } catch { tpl = null; }
            }
            if (!tpl || typeof tpl !== 'object') return { byKey, byUid, byName };
            let tplIdx = 0;
            for (const key of Object.keys(tpl)) {
                if (!key.startsWith('sheet_')) continue;
                const sheet = tpl[key];
                if (!sheet || typeof sheet !== 'object') continue;
                const info = {
                    orderNo: parseValidOrderNo(sheet.orderNo),
                    tplIdx: tplIdx++,
                };
                byKey.set(key, info);
                if (sheet.uid) byUid.set(String(sheet.uid), info);
                if (sheet.name) byName.set(String(sheet.name), info);
            }
        } catch {
            // ignore template read failures
        }
        return { byKey, byUid, byName };
    }

    /**
     * 将原始 shujuku JSON 规范化为按 orderNo 严格升序排列的表格集合
     * 若运行时快照中个别表缺失 orderNo，则自动回退读取当前聊天模板中的 orderNo 与表序
     */
    function processJsonData(rawJson, api = null) {
        if (!rawJson || typeof rawJson !== 'object') {
            return { tablesByName: {}, tablesByKey: {}, orderedNames: [] };
        }

        const entries = [];
        let insertionIdx = 0;
        let hasMissingOrderNo = false;

        for (const sheetKey of Object.keys(rawJson)) {
            if (!sheetKey.startsWith('sheet_')) continue;
            const sheet = rawJson[sheetKey];
            if (!sheet || typeof sheet !== 'object' || !sheet.name) continue;
            const content = Array.isArray(sheet.content) ? sheet.content : [];
            const headers = Array.isArray(content[0]) ? content[0] : [];
            const rawRows = content.slice(1).filter(r => Array.isArray(r));
            const parsedOrder = parseValidOrderNo(sheet.orderNo);
            if (parsedOrder === null) hasMissingOrderNo = true;

            entries.push({
                sheetKey,
                sheet,
                headers,
                rawRows,
                orderNo: parsedOrder,
                tplIdx: Number.MAX_SAFE_INTEGER,
                insertionIdx: insertionIdx++,
            });
        }

        if (hasMissingOrderNo && api) {
            const fallback = readTemplateOrderFallback(api);
            for (const item of entries) {
                const hit = fallback.byKey.get(item.sheetKey)
                    || (item.sheet.uid ? fallback.byUid.get(String(item.sheet.uid)) : null)
                    || fallback.byName.get(String(item.sheet.name));
                if (hit) {
                    if (item.orderNo === null && hit.orderNo !== null) {
                        item.orderNo = hit.orderNo;
                    }
                    item.tplIdx = hit.tplIdx;
                }
            }
        }

        for (const item of entries) {
            if (item.orderNo === null) {
                item.orderNo = item.tplIdx !== Number.MAX_SAFE_INTEGER ? item.tplIdx : Number.MAX_SAFE_INTEGER;
            }
        }

        // 严格按 orderNo 升序排列（相同或缺失时依次按模板顺序、原始键顺序稳定排列）
        entries.sort((a, b) => {
            if (a.orderNo !== b.orderNo) return a.orderNo - b.orderNo;
            if (a.tplIdx !== b.tplIdx) return a.tplIdx - b.tplIdx;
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
  './diceCompat.js': function (exports, __require) {
    /**
     * 骰子前端显示兼容层（通用、零模板硬编码，可通过「设置 → 兼容选项 → 兼容骰子前端显示」随时开关）：
     * 1. <user> / {{user}} 占位符显示替换为当前酒馆用户/Persona 名称（仅影响展示，绝不改写原始单元格数据）
     * 2. 列名括号注释清理：移除 () / （） / [] / 【】 中的 AI 说明文本，仅影响显示标签
     * 3. 角色别名主名称解析：逗号分隔角色名（如 "千早爱音,千早,爱音"）自动提取最长主名显示
     * 4. 关联角色 / 相关角色 / 短标签拆分渲染：自动将分号/逗号/顿号分隔的角色与短词渲染为紧凑胶囊徽章，
     *    并动态索引全库角色表，命中的关联角色支持直接点击弹出角色档案卡片预览
     * 5. 人际关系拆分渲染：将「人名:关系; 人名:关系」或「人名(关系);人名(关系)」拆成对齐关系列表（可点击角色名查看档案）
     * 6. 属性键值对 / JSON 对象拆分：将 {"力量":80,"敏捷":70} 或 "力量:80; 敏捷:70" 渲染为双列属性网格
     * 7. 数值/等级/状态短文本徽章（.acu-badge-green / .acu-badge-neutral）与无效占位值（-/null/none/无/空 等）静默隐藏
     */

    const { getSillyTavernUserName } = __require('./host.js');
    const { escapeAttr, escapeHtml, escapeHtmlWithLineBreaks, normalizeCellValue, normalizeDisplayNewlines, } = __require('./utils.js');

    const INVALID_VALUES = new Set([
        '-', '--', '—', 'null', 'none', '无', '空', 'n/a', 'undefined', '/', 'nil',
    ]);

    const IDENTITY_HEADER_KEYWORDS = ['身份'];
    const RELATIONSHIP_HEADER_KEYWORDS = ['关系', '人际'];
    const RELATIONSHIP_NARRATIVE_EXCLUDE_KEYWORDS = [
        '说明', '描述', '介绍', '备注', '详情', '背景', '影响', '进展', '总结', '摘要', '概览', '原因', '由来',
    ];
    const STATUS_BADGE_VALUES = new Set(['是', '否', '有', '无', '死亡', '存活']);

    const NUMERIC_VALUE_TOKEN_RE = /^-?\d+(?:\.\d+)?%?(?:\/-?\d+(?:\.\d+)?)?$/;
    const NUMERIC_LEVEL_RE = /^Lv\.?\s*\d+$/i;
    const NUMERIC_RANGE_COMPOUND_RE = /^(-?\d+(?:\.\d+)?%?(?:\/-?\d+(?:\.\d+)?)?)\s*[,，]?\s*(\[\s*-?\d+(?:\.\d+)?\s*[,，~～-]\s*-?\d+(?:\.\d+)?\s*\])(?:\s*[,，]?\s*(.+))?$/;
    const NUMERIC_FRACTION_DESC_RE = /^(\d+(?:\.\d+)?\/\d+(?:\.\d+)?)\s*[,，]\s*(.+)$/;

    const CHARACTER_TABLE_KEYWORDS = [
        '主角', '角色', '人物', '对象', 'npc', '伙伴', '队友', '宠物', '弟子', '成员', 'player', 'character',
    ];

    const CHARACTER_NAME_COL_KEYWORDS = [
        '姓名', '名称', '名字', '角色名', '人物名', '人物名称', 'name',
    ];

    const LINKED_CHAR_EXACT_KEYWORDS = [
        '关联角色', '相关角色', '涉及角色', '参与角色', '出场角色', '所属角色', '归属角色', '写作角色',
        '关联人物', '相关人物', '涉及人物', '参与人物', '关联人员', '相关人员', '持有者', '所有者', '归属者',
    ];

    const LINKED_CHAR_EXCLUDE_KEYWORDS = [
        '身份', '介绍', '描述', '说明', '内容', '日记', '想法', '经历', '外貌', '穿着', '打扮', '进展', '影响', '走势', '大纲', '指导',
    ];

    function isDiceDisplayCompatEnabled(config) {
        return config?.diceDisplayCompat !== false;
    }

    function isDiceCharPreviewEnabled(config) {
        return isDiceDisplayCompatEnabled(config) && Boolean(config?.diceCharPreview);
    }

    function isDiceNumericBadgeEnabled(config) {
        return isDiceDisplayCompatEnabled(config) && Boolean(config?.diceNumericBadge);
    }

    function isDiceInvalidValue(value) {
        const lowered = String(value ?? '').trim().toLowerCase();
        if (!lowered) return false;
        return INVALID_VALUES.has(lowered);
    }

    function formatDisplayHeader(rawHeaderName, diceCompat = true) {
        const raw = String(rawHeaderName ?? '').trim();
        if (!raw || !diceCompat) return raw;
        const stripped = raw.replace(/[\(（\[【][^)）\]】]*[\)）\]】]/g, '').trim();
        return stripped || raw;
    }

    function replaceUserPlaceholders(text, playerName) {
        const str = String(text ?? '');
        if (!str) return str;
        const resolvedName = typeof playerName === 'string' ? playerName.trim() : getSillyTavernUserName();
        if (!resolvedName) return str;
        return str
            .replace(/<user>/gi, resolvedName)
            .replace(/\{\{user\}\}/gi, resolvedName);
    }

    function isCharacterTableName(tableName) {
        const lower = String(tableName || '').toLowerCase();
        return CHARACTER_TABLE_KEYWORDS.some(kw => lower.includes(kw));
    }

    /**
     * 解析逗号分隔的角色名别名（与骰子前端一致：最长名称为主 key，同长靠前优先）
     */
    function parseCharacterName(rawName) {
        const trimmed = String(rawName ?? '').trim();
        if (!trimmed) return { displayName: '', aliases: [] };
        const parts = trimmed.split(/[,，]/).map(s => s.trim()).filter(Boolean);
        if (parts.length <= 1) return { displayName: trimmed, aliases: [] };

        let bestIdx = 0;
        for (let i = 1; i < parts.length; i++) {
            if (parts[i].length > parts[bestIdx].length) bestIdx = i;
        }
        const displayName = parts[bestIdx];
        const aliases = parts.filter((_, idx) => idx !== bestIdx);
        return { displayName, aliases };
    }

    function formatCardTitleDisplay(tableName, rawTitle, config, playerName) {
        const raw = String(rawTitle ?? '').trim();
        if (!raw) return '未命名';
        if (!isDiceDisplayCompatEnabled(config)) return raw;
        const withUser = replaceUserPlaceholders(raw, playerName);
        if (isCharacterTableName(tableName)) {
            return parseCharacterName(withUser).displayName || withUser;
        }
        return withUser;
    }

    function findCharacterNameColIndex(table) {
        if (!table || !Array.isArray(table.headers)) return 1;
        const visible = Array.isArray(table.visibleColIndices) && table.visibleColIndices.length > 0
            ? table.visibleColIndices
            : table.headers.map((_, i) => i).filter(i => i > 0);
        for (const cIdx of visible) {
            const h = String(table.headers[cIdx] || '').trim().toLowerCase();
            if (!h) continue;
            if (CHARACTER_NAME_COL_KEYWORDS.some(kw => h.includes(kw))) return cIdx;
        }
        return visible[0] || 1;
    }

    function isLikelyCharacterIndexTable(table) {
        if (!table || !Array.isArray(table.rows) || table.rows.length === 0) return false;
        if (isCharacterTableName(table.name)) return true;
        const firstCol = table.visibleColIndices?.[0] || 1;
        const firstHeader = String(table.headers?.[firstCol] || '').trim();
        return /^(姓名|角色名|人物名|人物名称|名字)$/.test(firstHeader);
    }

    /**
     * 动态构建通用角色引用索引（不写死任何模板表名）：
     * 扫描当前数据库中所有角色类表，注册主名与逗号别名，供「关联角色 / 相关角色 / 人际关系」点击直览档案
     */
    function buildCharacterRefIndex(allTables, playerName) {
        const index = new Map();
        if (!allTables || typeof allTables !== 'object') return index;

        const resolvedPlayer = typeof playerName === 'string' ? playerName.trim() : getSillyTavernUserName();
        const tablesList = Object.values(allTables).filter(isLikelyCharacterIndexTable);

        // 优先索引名称明确含“主角/核心/重要/角色/人物/NPC”的表
        tablesList.sort((a, b) => {
            const score = name => {
                const s = String(name || '');
                if (s.includes('主角')) return 0;
                if (s.includes('核心')) return 1;
                if (s.includes('重要')) return 2;
                if (isCharacterTableName(s)) return 3;
                return 4;
            };
            return score(a.name) - score(b.name);
        });

        const register = (key, entry) => {
            const normalized = String(key || '').trim();
            if (!normalized || isDiceInvalidValue(normalized)) return;
            const lowerKey = normalized.toLowerCase();
            if (!index.has(lowerKey)) {
                index.set(lowerKey, entry);
            }
        };

        for (const table of tablesList) {
            const nameColIdx = findCharacterNameColIndex(table);
            for (const row of table.rows) {
                const rawVal = normalizeCellValue(row.cells?.[nameColIdx]).trim();
                if (!rawVal || rawVal === 'auto_merged' || isDiceInvalidValue(rawVal)) continue;
                const replaced = replaceUserPlaceholders(rawVal, resolvedPlayer);
                const parsed = parseCharacterName(replaced);
                const entry = {
                    tableName: table.name,
                    dataRowIdx: row.dataRowIdx,
                    titleColIdx: nameColIdx,
                    displayName: parsed.displayName || replaced,
                };
                register(parsed.displayName, entry);
                for (const alias of parsed.aliases) register(alias, entry);
                if (rawVal !== replaced) {
                    const origParsed = parseCharacterName(rawVal);
                    register(origParsed.displayName, entry);
                    for (const alias of origParsed.aliases) register(alias, entry);
                }
                if (resolvedPlayer && String(table.name || '').includes('主角')) {
                    register(resolvedPlayer, entry);
                    register('<user>', entry);
                    register('{{user}}', entry);
                }
            }
        }

        return index;
    }

    function lookupCharacterRef(charRefIndex, name, selfContext = null) {
        if (!charRefIndex || !(charRefIndex instanceof Map) || charRefIndex.size === 0) return null;
        const key = String(name || '').trim().toLowerCase();
        if (!key) return null;
        const hit = charRefIndex.get(key);
        if (!hit) return null;
        if (
            selfContext &&
            selfContext.tableName === hit.tableName &&
            selfContext.dataRowIdx === hit.dataRowIdx
        ) {
            return null;
        }
        return hit;
    }

    function getDiceBadgeStyle(text, numericBadgeEnabled = false) {
        const str = String(text ?? '').trim();
        if (!str || str.includes('\n')) return '';
        if (NUMERIC_VALUE_TOKEN_RE.test(str) || NUMERIC_LEVEL_RE.test(str)) {
            return numericBadgeEnabled ? 'acu-badge-green' : '';
        }
        if (str.length <= 6 && !str.includes('http')) return 'acu-badge-neutral';
        if (STATUS_BADGE_VALUES.has(str)) return 'acu-badge-neutral';
        return '';
    }

    /**
     * 解析骰子前端 / MVU 复合数值格式：
     * - "85,[0,100]" / "85,[0,100] 信赖" / "-20,[-100,100] 敌意"
     * - "80/100,轻伤"
     * 严格限定显式范围括号或分数+逗号结构，避免误伤普通日期或“3天后出发”等文本
     */
    function parseNumericCompoundValue(str) {
        const rawStr = String(str ?? '').trim();
        if (!rawStr || rawStr.includes('\n')) return null;

        const rangeMatch = rawStr.match(NUMERIC_RANGE_COMPOUND_RE);
        if (rangeMatch) {
            return {
                value: rangeMatch[1].trim(),
                range: rangeMatch[2].replace(/\s+/g, ''),
                desc: (rangeMatch[3] || '').trim(),
            };
        }

        const fracMatch = rawStr.match(NUMERIC_FRACTION_DESC_RE);
        if (fracMatch) {
            return {
                value: fracMatch[1].trim(),
                range: '',
                desc: fracMatch[2].trim(),
            };
        }

        return null;
    }

    function isIdentityHeader(headerName) {
        const lower = String(headerName || '').toLowerCase();
        return IDENTITY_HEADER_KEYWORDS.some(kw => lower.includes(kw));
    }

    function isNarrativeRelationshipHeader(headerName) {
        const lower = String(headerName || '').toLowerCase();
        return RELATIONSHIP_NARRATIVE_EXCLUDE_KEYWORDS.some(kw => lower.includes(kw));
    }

    function isLinkedCharacterHeader(headerName) {
        const raw = String(headerName || '').trim();
        if (!raw) return false;
        if (LINKED_CHAR_EXACT_KEYWORDS.some(kw => raw.includes(kw))) return true;
        if (LINKED_CHAR_EXCLUDE_KEYWORDS.some(kw => raw.includes(kw))) return false;
        return /(角色|人物|成员|人员)/.test(raw);
    }

    /**
     * 解析人际关系字符串：
     * 支持「人名:关系; 人名:关系」「与人名:关系」「人名(关系);人名(关系)」（兼容分号与换行分隔）
     */
    function parseRelationshipString(str) {
        const rawStr = normalizeDisplayNewlines(str).trim();
        if (!rawStr) return [];
        const results = [];
        const parts = rawStr.split(/[;；\n]+/);

        for (const part of parts) {
            const trimmed = part.trim();
            if (!trimmed) continue;

            const colonMatch = trimmed.match(/^与?(.+?)[:：](.+)$/);
            if (colonMatch) {
                const name = colonMatch[1].trim();
                const relation = colonMatch[2].trim();
                if (name && relation) {
                    results.push({ name, relation });
                    continue;
                }
            }

            const parenMatch = trimmed.match(/^([^(（]+)[(（]([^)）]+)[)）]$/);
            if (parenMatch) {
                results.push({ name: parenMatch[1].trim(), relation: parenMatch[2].trim() });
                continue;
            }

            results.push({ name: trimmed, relation: '' });
        }
        return results;
    }

    function isStructuredRelationPair(rel, strictMode = false) {
        if (!rel || !rel.name || !rel.relation) return false;
        const maxNameLen = strictMode ? 12 : 16;
        if (rel.name.length > maxNameLen) return false;
        if (/[。！？\n]/.test(rel.name)) return false;
        if (strictMode && /[，,、：:]/.test(rel.name)) return false;
        if (strictMode && rel.relation.length > 24) return false;
        return true;
    }

    function isRelationshipCandidate(value, headerName) {
        const str = String(value ?? '').trim();
        if (!str) return false;
        const lowerHeader = String(headerName || '').toLowerCase();
        // 如“关系说明/关系描述/关系背景”等说明类叙述列：不直接按宽泛“关系”关键词吞掉整段说明，
        // 仅当内容严格为多条结构化「人名:关系; 人名:关系」或「人名(关系); 人名(关系)」时才结构化拆分
        if (isNarrativeRelationshipHeader(lowerHeader)) {
            const parts = str.split(/[;；\n]+/).map(s => s.trim()).filter(Boolean);
            if (parts.length < 2) return false;
            const parsed = parseRelationshipString(str);
            return parsed.length >= 2 && parsed.every(rel => isStructuredRelationPair(rel, true));
        }
        if (RELATIONSHIP_HEADER_KEYWORDS.some(kw => lowerHeader.includes(kw))) return true;
        return /^[^(（;；\n]+[(（][^)）]+[)）](?:[;；\n]+[^(（;；\n]+[(（][^)）]+[)）])+$/.test(str);
    }

    function formatAttributeNumericValue(rawVal) {
        const s = String(rawVal ?? '').trim();
        if (!s) return '';
        if (NUMERIC_VALUE_TOKEN_RE.test(s) || NUMERIC_LEVEL_RE.test(s)) return s;
        const compound = parseNumericCompoundValue(s);
        if (compound) {
            return compound.range ? `${compound.value} ${compound.range}` : compound.value;
        }
        return '';
    }

    /**
     * 解析属性键值对 / JSON 对象：
     * - JSON 对象：{"力量": 80, "敏捷": 70, "HP": "80/100", "好感": "85,[0,100]"}
     * - 键值对："力量:80; 敏捷:70" / "力量 80; 敏捷 70" / "HP:100/100; MP:50/50" / 换行分隔
     * 严格整段校验，绝不误吞普通句子或时间字段
     */
    function parseAttributeString(str) {
        const rawStr = normalizeDisplayNewlines(str).trim();
        if (!rawStr) return [];

        if (rawStr.startsWith('{') && rawStr.endsWith('}')) {
            try {
                const obj = JSON.parse(rawStr);
                if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
                    const entries = Object.entries(obj);
                    if (entries.length > 0) {
                        const parsed = [];
                        for (const [k, v] of entries) {
                            if (typeof v === 'number' && Number.isFinite(v)) {
                                parsed.push({ name: k, value: String(v) });
                            } else if (typeof v === 'string') {
                                const formatted = formatAttributeNumericValue(v);
                                if (!formatted) return [];
                                parsed.push({ name: k, value: formatted });
                            } else {
                                return [];
                            }
                        }
                        return parsed;
                    }
                }
            } catch {
                // 非合法 JSON，继续检查键值对格式
            }
        }

        if (rawStr.includes('http://') || rawStr.includes('https://')) return [];

        // 优先按分号 / 换行切分（保留值内的 [0,100] 逗号与“属性 数值”空格）
        const hasMajorSep = /[;；\n]/.test(rawStr);
        const segments = hasMajorSep
            ? rawStr.split(/[;；\n]+/).map(s => s.trim()).filter(Boolean)
            : rawStr.split(/[,，\s]+/).map(s => s.trim()).filter(Boolean);
        if (segments.length === 0) return [];

        const results = [];
        for (const seg of segments) {
            const colonMatch = seg.match(/^"?([\u4e00-\u9fa5a-zA-Z_][\u4e00-\u9fa5a-zA-Z0-9_]*)"?\s*[:：]\s*"?(.+?)"?$/);
            if (colonMatch) {
                const formatted = formatAttributeNumericValue(colonMatch[2]);
                if (!formatted) return [];
                results.push({ name: colonMatch[1], value: formatted });
                continue;
            }
            if (hasMajorSep) {
                const spaceMatch = seg.match(/^([\u4e00-\u9fa5a-zA-Z_][\u4e00-\u9fa5a-zA-Z0-9_]*)\s+(.+)$/);
                if (spaceMatch) {
                    const formatted = formatAttributeNumericValue(spaceMatch[2]);
                    if (!formatted) return [];
                    results.push({ name: spaceMatch[1], value: formatted });
                    continue;
                }
            }
            return [];
        }
        return results;
    }

    function renderCharacterChipHtml(labelText, refHit, badgeClass = 'acu-badge-neutral', inlineMode = false) {
        const safeText = escapeHtml(labelText);
        if (!refHit) {
            if (inlineMode) return `<span class="acu-relation-name">${safeText}</span>`;
            return `<span class="acu-badge ${badgeClass}">${safeText}</span>`;
        }
        const attrs = `data-ref-table="${escapeAttr(refHit.tableName)}" data-ref-row="${refHit.dataRowIdx}" data-ref-col="${refHit.titleColIdx}" title="点击查看「${escapeAttr(refHit.displayName)}」档案"`;
        if (inlineMode) {
            return `<button type="button" class="acu-char-ref-link acu-char-ref-inline" ${attrs}>${safeText}</button>`;
        }
        return `<button type="button" class="acu-badge ${badgeClass} acu-char-ref-link" ${attrs}><i class="fa-solid fa-user"></i><span>${safeText}</span></button>`;
    }

    /**
     * 渲染单元格内容（兼容骰子前端显示）
     * @returns {{ headerName: string, contentHtml: string, hideLabel: boolean, shouldRender: boolean, isRichBlock: boolean }}
     */
    function renderDiceCellContent({
        rawHeaderName,
        cell,
        config,
        charRefIndex = null,
        selfContext = null,
        playerName,
        allowHideLabel = true,
        hideInvalid = true,
    }) {
        const diceCompat = isDiceDisplayCompatEnabled(config);
        const activeCharRefIndex = isDiceCharPreviewEnabled(config) ? charRefIndex : null;
        const numericBadgeOn = isDiceNumericBadgeEnabled(config);
        const rawHeader = String(rawHeaderName ?? '').trim() || '属性';
        const headerName = formatDisplayHeader(rawHeader, diceCompat);
        const rawText = normalizeDisplayNewlines(normalizeCellValue(cell)).trim();

        if (!diceCompat) {
            return {
                headerName: rawHeader,
                contentHtml: escapeHtmlWithLineBreaks(rawText || '—'),
                hideLabel: false,
                shouldRender: true,
                isRichBlock: false,
            };
        }

        const displayStr = replaceUserPlaceholders(rawText, playerName);

        if (hideInvalid && (!displayStr || isDiceInvalidValue(displayStr))) {
            return { headerName, contentHtml: '', hideLabel: false, shouldRender: false, isRichBlock: false };
        }

        if (!displayStr) {
            return { headerName, contentHtml: '—', hideLabel: false, shouldRender: true, isRichBlock: false };
        }

        const isIdentity = isIdentityHeader(rawHeader) || isIdentityHeader(headerName);
        if (isIdentity) {
            const badgeStyle = getDiceBadgeStyle(displayStr, numericBadgeOn);
            const safe = escapeHtmlWithLineBreaks(displayStr);
            return {
                headerName,
                contentHtml: badgeStyle ? `<span class="acu-badge ${badgeStyle}">${safe}</span>` : safe,
                hideLabel: false,
                shouldRender: true,
                isRichBlock: false,
            };
        }

        // 1. 人际关系拆分渲染：
        // - 关系类列须至少含一条有效短名 "人名:关系" 或 "人名(关系)" 结构，防止误吞叙述句子
        // - “关系说明/关系描述”等说明列即使拆分为结构化列表也保留列标签，纯说明句子则完整保留原文与标签
        if (isRelationshipCandidate(displayStr, headerName)) {
            const isNarrativeCol = isNarrativeRelationshipHeader(headerName);
            const relations = parseRelationshipString(displayStr).filter(rel =>
                !rel.relation || !isDiceInvalidValue(rel.relation)
            );
            const hasValidPair = relations.some(rel => isStructuredRelationPair(rel, isNarrativeCol));
            if (relations.length > 0 && hasValidPair) {
                const relHtml = relations.map((rel, idx) => {
                    const refHit = lookupCharacterRef(activeCharRefIndex, rel.name, selfContext);
                    const nameHtml = renderCharacterChipHtml(rel.name, refHit, 'acu-badge-neutral', true);
                    const relBadge = rel.relation
                        ? `<span class="acu-relation-badge">${escapeHtml(rel.relation)}</span>`
                        : '';
                    const dividerCls = idx < relations.length - 1 ? 'acu-relation-divider' : '';
                    return `<div class="acu-relation-item ${dividerCls}">${nameHtml}${relBadge}</div>`;
                }).join('');
                return {
                    headerName,
                    contentHtml: `<div class="acu-relation-container">${relHtml}</div>`,
                    hideLabel: allowHideLabel && !isNarrativeCol,
                    shouldRender: true,
                    isRichBlock: true,
                };
            }
        }

        // 2. 属性键值对 / JSON 对象拆分
        const parsedAttrs = parseAttributeString(displayStr);
        if (parsedAttrs.length > 1) {
            const attrsHtml = parsedAttrs.map(attr => {
                const shortName = attr.name.length > 5 ? attr.name.slice(0, 5) : attr.name;
                return `
                    <div class="acu-attr-item">
                        <span class="acu-attr-name" title="${escapeAttr(attr.name)}">${escapeHtml(shortName)}</span>
                        <span class="acu-attr-val">${escapeHtml(attr.value)}</span>
                    </div>
                `;
            }).join('');
            return {
                headerName,
                contentHtml: `<div class="acu-multi-attr-container">${attrsHtml}</div>`,
                hideLabel: allowHideLabel,
                shouldRender: true,
                isRichBlock: true,
            };
        }
        if (parsedAttrs.length === 1) {
            const attr = parsedAttrs[0];
            return {
                headerName,
                contentHtml: `
                    <div class="acu-attr-single">
                        <span class="acu-attr-name">${escapeHtml(attr.name)}</span>
                        <span class="acu-attr-val">${escapeHtml(attr.value)}</span>
                    </div>
                `,
                hideLabel: allowHideLabel,
                shouldRender: true,
                isRichBlock: true,
            };
        }

        // 3. 关联角色 / 相关角色字段兼容（支持 ; / ； / , / ， / 、 分隔与单角色标签，并自动关联跳转角色档案）
        if (
            isLinkedCharacterHeader(headerName) &&
            !displayStr.includes('http') &&
            !/[。！？\n]/.test(displayStr)
        ) {
            const charParts = displayStr
                .split(/[;；,，、]+/)
                .map(s => s.trim())
                .filter(s => s && !isDiceInvalidValue(s));
            if (charParts.length > 0 && charParts.every(p => p.length <= 16)) {
                const tagsHtml = charParts.map(name => {
                    const refHit = lookupCharacterRef(activeCharRefIndex, name, selfContext);
                    return renderCharacterChipHtml(name, refHit, 'acu-badge-neutral', false);
                }).join('');
                return {
                    headerName,
                    contentHtml: `<div class="acu-tag-container">${tagsHtml}</div>`,
                    hideLabel: false,
                    shouldRender: true,
                    isRichBlock: charParts.length > 1,
                };
            }
        }

        // 4. 通用短标签分号拆分（骰子前端 shortTags：分号分隔且每项 ≤ 6 字，不含换行）
        if (/[;；]/.test(displayStr) && !displayStr.includes('http') && !displayStr.includes('\n')) {
            const parts = displayStr
                .split(/[;；]/)
                .map(s => s.trim())
                .filter(s => s && !isDiceInvalidValue(s));
            if (parts.length > 1 && parts.every(p => p.length <= 6)) {
                const tagsHtml = parts.map(part => {
                    const refHit = lookupCharacterRef(activeCharRefIndex, part, selfContext);
                    const subStyle = getDiceBadgeStyle(part, numericBadgeOn) || 'acu-badge-neutral';
                    return renderCharacterChipHtml(part, refHit, subStyle, false);
                }).join('');
                return {
                    headerName,
                    contentHtml: `<div class="acu-tag-container">${tagsHtml}</div>`,
                    hideLabel: false,
                    shouldRender: true,
                    isRichBlock: true,
                };
            }
            if (parts.length > 0) {
                return {
                    headerName,
                    contentHtml: escapeHtmlWithLineBreaks(parts.join('; ')),
                    hideLabel: false,
                    shouldRender: true,
                    isRichBlock: false,
                };
            }
        }

        // 5. 骰子/MVU 复合数值格式（仅开启进阶子选项「数值绿色徽章」时启用徽章美化，默认保持纯文本）
        if (numericBadgeOn) {
            const numericCompound = parseNumericCompoundValue(displayStr);
            if (numericCompound) {
                const parts = [`<span class="acu-badge acu-badge-green">${escapeHtml(numericCompound.value)}</span>`];
                if (numericCompound.range) {
                    parts.push(`<span class="acu-num-range">${escapeHtml(numericCompound.range)}</span>`);
                }
                if (numericCompound.desc) {
                    parts.push(`<span class="acu-num-desc">${escapeHtml(numericCompound.desc)}</span>`);
                }
                return {
                    headerName,
                    contentHtml: `<span class="acu-num-compound">${parts.join('')}</span>`,
                    hideLabel: false,
                    shouldRender: true,
                    isRichBlock: false,
                };
            }
        }

        // 6. 普通短文本 / 状态小徽章（纯数值默认按普通文本显示，开启「数值绿色徽章」后切为绿色徽章）
        const badgeStyle = getDiceBadgeStyle(displayStr, numericBadgeOn);
        const safeText = escapeHtmlWithLineBreaks(displayStr);
        return {
            headerName,
            contentHtml: badgeStyle ? `<span class="acu-badge ${badgeStyle}">${safeText}</span>` : safeText,
            hideLabel: false,
            shouldRender: true,
            isRichBlock: false,
        };
    }

    Object.assign(exports, { isDiceDisplayCompatEnabled, isDiceCharPreviewEnabled, isDiceNumericBadgeEnabled, isDiceInvalidValue, formatDisplayHeader, replaceUserPlaceholders, isCharacterTableName, parseCharacterName, formatCardTitleDisplay, buildCharacterRefIndex, lookupCharacterRef, getDiceBadgeStyle, parseNumericCompoundValue, parseRelationshipString, parseAttributeString, renderDiceCellContent });
  },
  './iconPresets.js': function (exports, __require) {
    /**
     * 图标预设管理模块（通用、零模板写死）：
     * 1. 支持为当前数据库任意非选项表条目配置自定义 URL 图片或本地上传图片（PNG/JPEG/WebP/GIF，≤1MB）
     * 2. 本地图片存入 IndexedDB（无 IndexedDB 环境自动回退 DataURL 内存缓存），URL 严格限定 http/https 并拒绝 SVG
     * 3. 支持导出 / 合并导入 JSON 图标包（兼容骰子前端 schemaVersion 1 图标包格式）
     * 4. 在表格卡片、特化视图与仪表盘胶囊中异步水合显示，失败或缺失时自动无损回退默认图标
     */

    const { STORAGE_KEYS } = __require('./constants.js');
    const { getHostWindow } = __require('./host.js');
    const { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } = __require('./utils.js');

    const ICON_PACK_SCHEMA_VERSION = 1;
    const MAX_LOCAL_ICON_BYTES = 1024 * 1024;
    const ALLOWED_LOCAL_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
    const IDB_NAME = 'acu_fe_icon_assets_v1';
    const IDB_STORE = 'icons';

    const localAssetUrlCache = new Map(); // localKey -> dataUrl
    const failedUrlSet = new Set();
    const failedLocalKeySet = new Set();
    let storeCache = null;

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

    function getIdbBackend() {
        try {
            const win = getHostWindow();
            if (win && win.indexedDB) return win.indexedDB;
        } catch {
            // ignore
        }
        try {
            if (typeof indexedDB !== 'undefined') return indexedDB;
        } catch {
            // ignore
        }
        return null;
    }

    function openIconDb() {
        return new Promise((resolve, reject) => {
            const idb = getIdbBackend();
            if (!idb) {
                resolve(null);
                return;
            }
            try {
                const req = idb.open(IDB_NAME, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(IDB_STORE)) {
                        db.createObjectStore(IDB_STORE);
                    }
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error || new Error('IndexedDB 打开失败'));
            } catch (err) {
                reject(err);
            }
        });
    }

    async function saveLocalIconAsset(localKey, dataUrl) {
        const key = String(localKey || '').trim();
        const val = String(dataUrl || '').trim();
        if (!key || !val) return false;
        localAssetUrlCache.set(key, val);
        failedLocalKeySet.delete(key);
        try {
            const db = await openIconDb();
            if (!db) return true;
            await new Promise((resolve, reject) => {
                const tx = db.transaction(IDB_STORE, 'readwrite');
                tx.objectStore(IDB_STORE).put(val, key);
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error || new Error('写入本地图标失败'));
            });
            db.close();
            return true;
        } catch {
            return true;
        }
    }

    async function loadLocalIconAsset(localKey) {
        const key = String(localKey || '').trim();
        if (!key) return '';
        if (localAssetUrlCache.has(key)) return localAssetUrlCache.get(key) || '';
        try {
            const db = await openIconDb();
            if (!db) return '';
            const val = await new Promise((resolve, reject) => {
                const tx = db.transaction(IDB_STORE, 'readonly');
                const req = tx.objectStore(IDB_STORE).get(key);
                req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : '');
                req.onerror = () => reject(req.error || new Error('读取本地图标失败'));
            });
            db.close();
            if (val) localAssetUrlCache.set(key, val);
            return val || '';
        } catch {
            return '';
        }
    }

    async function deleteLocalIconAsset(localKey) {
        const key = String(localKey || '').trim();
        if (!key) return;
        localAssetUrlCache.delete(key);
        failedLocalKeySet.delete(key);
        try {
            const db = await openIconDb();
            if (!db) return;
            await new Promise(resolve => {
                const tx = db.transaction(IDB_STORE, 'readwrite');
                tx.objectStore(IDB_STORE).delete(key);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            });
            db.close();
        } catch {
            // ignore
        }
    }

    function clearIconPresetCacheForTests() {
        storeCache = null;
        localAssetUrlCache.clear();
        failedUrlSet.clear();
        failedLocalKeySet.clear();
    }

    function buildIconEntryKey(tableName, itemName) {
        return `${String(tableName || '').trim().toLowerCase()}::${String(itemName || '').trim().toLowerCase()}`;
    }

    function buildLocalIconStorageKey(tableName, itemName) {
        return `acu-fe-icon::${buildIconEntryKey(tableName, itemName)}`;
    }

    function validateIconUrl(rawUrl) {
        const url = String(rawUrl ?? '').trim();
        if (!url) return { ok: false, reason: 'empty', message: '请输入图片 URL' };
        let parsed;
        try {
            parsed = new URL(url);
        } catch {
            return { ok: false, reason: 'invalid_protocol', message: '仅支持 http/https 图片地址' };
        }
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return { ok: false, reason: 'invalid_protocol', message: '仅支持 http/https 图片地址' };
        }
        if (/\.svg(?:$|[?#])/i.test(parsed.pathname) || /\.svg$/i.test(url)) {
            return { ok: false, reason: 'svg_url', message: '不支持 SVG 图片' };
        }
        return { ok: true, url: parsed.href };
    }

    function validateLocalIconFile(file) {
        if (!file) return { ok: false, reason: 'empty', message: '未选择本地图片' };
        const mime = String(file.type || '').toLowerCase();
        const name = String(file.name || '').toLowerCase();
        if (mime === 'image/svg+xml' || name.endsWith('.svg')) {
            return { ok: false, reason: 'svg_mime', message: '不支持 SVG 图片' };
        }
        if (!ALLOWED_LOCAL_MIMES.has(mime)) {
            return { ok: false, reason: 'unsupported_mime', message: '仅支持 PNG、JPEG、WebP、GIF' };
        }
        if (typeof file.size === 'number' && file.size > MAX_LOCAL_ICON_BYTES) {
            return { ok: false, reason: 'oversize', message: '本地图片不能超过 1 MB' };
        }
        return { ok: true, mime, size: Number(file.size) || 0 };
    }

    function inferIconModuleInfo(tableName) {
        const s = String(tableName || '').toLowerCase();
        if (/地图|地点|区域|场景|map|location/.test(s)) return { moduleId: 'map', moduleLabel: '地图标记', sectionLabel: '地图' };
        if (/物品|背包|道具|藏品|inventory|item/.test(s)) return { moduleId: 'item', moduleLabel: '物品图鉴', sectionLabel: '物品' };
        if (/装备|装扮|服饰|武器|equip|outfit/.test(s)) return { moduleId: 'equipment', moduleLabel: '装备装扮', sectionLabel: '装备' };
        if (/关系|势力|阵营|组织|faction|guild/.test(s)) return { moduleId: 'faction', moduleLabel: '势力网络', sectionLabel: '势力' };
        if (/主角|核心|重要|人物|角色|npc|character/.test(s)) return { moduleId: 'character', moduleLabel: '人物档案', sectionLabel: '角色' };
        if (/技能|才艺|法术|天赋|skill|magic/.test(s)) return { moduleId: 'skill', moduleLabel: '技能特长', sectionLabel: '技能' };
        if (/备忘|任务|待办|委托|规划|memo|quest|task/.test(s)) return { moduleId: 'task', moduleLabel: '任务备忘', sectionLabel: '任务' };
        return { moduleId: 'table', moduleLabel: '表格条目', sectionLabel: '表格' };
    }

    function readIconStore() {
        if (storeCache) return storeCache;
        const store = getStorageBackend();
        let parsed = null;
        if (store) {
            try {
                const raw = store.getItem(STORAGE_KEYS.ICON_PRESETS);
                if (raw) parsed = JSON.parse(raw);
            } catch {
                parsed = null;
            }
        }
        const entries = parsed && typeof parsed === 'object' && parsed.entries && typeof parsed.entries === 'object'
            ? { ...parsed.entries }
            : {};
        storeCache = { schemaVersion: ICON_PACK_SCHEMA_VERSION, entries };
        return storeCache;
    }

    function writeIconStore(nextStore) {
        storeCache = nextStore;
        const store = getStorageBackend();
        if (!store) return;
        try {
            store.setItem(STORAGE_KEYS.ICON_PRESETS, JSON.stringify(nextStore));
        } catch (err) {
            console.warn('[ACU-FE] 保存图标预设失败:', err);
        }
    }

    function getAllIconPresets() {
        const { entries } = readIconStore();
        return Object.values(entries).filter(e => e && typeof e === 'object' && e.tableName && e.name);
    }

    function getIconPresetEntry(tableName, itemName) {
        if (!tableName || !itemName) return null;
        const { entries } = readIconStore();
        const key = buildIconEntryKey(tableName, itemName);
        return entries[key] || null;
    }

    function saveUrlIconPreset(tableName, itemName, rawUrl) {
        const tName = String(tableName || '').trim();
        const iName = String(itemName || '').trim();
        if (!tName || !iName) return { ok: false, message: '条目名称无效' };
        const check = validateIconUrl(rawUrl);
        if (!check.ok) return check;

        const current = readIconStore();
        const key = buildIconEntryKey(tName, iName);
        const mod = inferIconModuleInfo(tName);
        const entry = {
            key,
            moduleId: mod.moduleId,
            tableName: tName,
            name: iName,
            sourceType: 'url',
            imageUrl: check.url,
            localIconKey: '',
            imageMimeType: null,
            imageSize: null,
            updatedAt: Date.now(),
        };
        failedUrlSet.delete(check.url);
        writeIconStore({
            schemaVersion: ICON_PACK_SCHEMA_VERSION,
            entries: { ...current.entries, [key]: entry },
        });
        return { ok: true, entry };
    }

    async function saveLocalIconPreset(tableName, itemName, dataUrl, { mimeType = null, size = null } = {}) {
        const tName = String(tableName || '').trim();
        const iName = String(itemName || '').trim();
        if (!tName || !iName || !dataUrl) return { ok: false, message: '本地图片数据无效' };

        const key = buildIconEntryKey(tName, iName);
        const localIconKey = buildLocalIconStorageKey(tName, iName);
        await saveLocalIconAsset(localIconKey, dataUrl);

        const current = readIconStore();
        const mod = inferIconModuleInfo(tName);
        const entry = {
            key,
            moduleId: mod.moduleId,
            tableName: tName,
            name: iName,
            sourceType: 'local',
            imageUrl: '',
            localIconKey,
            imageMimeType: mimeType,
            imageSize: size,
            updatedAt: Date.now(),
        };
        writeIconStore({
            schemaVersion: ICON_PACK_SCHEMA_VERSION,
            entries: { ...current.entries, [key]: entry },
        });
        return { ok: true, entry };
    }

    async function deleteIconPreset(tableName, itemName) {
        const current = readIconStore();
        const key = buildIconEntryKey(tableName, itemName);
        const existing = current.entries[key];
        if (!existing) return false;

        const nextEntries = { ...current.entries };
        delete nextEntries[key];
        writeIconStore({ schemaVersion: ICON_PACK_SCHEMA_VERSION, entries: nextEntries });

        if (existing.sourceType === 'local' && existing.localIconKey) {
            await deleteLocalIconAsset(existing.localIconKey);
        }
        return true;
    }

    async function resolveIconAssetUrl(entry) {
        if (!entry) return { assetUrl: '', isMissing: false };
        if (entry.sourceType === 'url') {
            const check = validateIconUrl(entry.imageUrl);
            return { assetUrl: check.ok ? check.url : '', isMissing: !check.ok };
        }
        if (entry.sourceType === 'local' && entry.localIconKey) {
            const dataUrl = await loadLocalIconAsset(entry.localIconKey);
            return { assetUrl: dataUrl || '', isMissing: !dataUrl };
        }
        return { assetUrl: '', isMissing: true };
    }

    /**
     * 收集图标预设管理器的全部候选项（当前表数据条目 + 已保存映射）
     */
    function collectIconPresetCandidates(tablesByName, orderedNames = null, excludeTablePredicate = null) {
        const tables = tablesByName && typeof tablesByName === 'object' ? tablesByName : {};
        const names = Array.isArray(orderedNames) && orderedNames.length > 0 ? orderedNames : Object.keys(tables);
        const candidateMap = new Map();

        const pushCandidate = (tableName, itemName, source) => {
            const tName = String(tableName || '').trim();
            const iName = String(itemName || '').trim();
            if (!tName || !iName || iName === 'auto_merged') return;
            const key = buildIconEntryKey(tName, iName);
            if (candidateMap.has(key)) return;
            const mod = inferIconModuleInfo(tName);
            const contextLabel = [mod.moduleLabel, tName, mod.sectionLabel]
                .filter((v, idx, arr) => v && arr.indexOf(v) === idx)
                .join(' / ');
            candidateMap.set(key, {
                key,
                moduleId: mod.moduleId,
                moduleLabel: mod.moduleLabel,
                sectionLabel: mod.sectionLabel,
                tableName: tName,
                name: iName,
                contextLabel,
                source,
                searchText: `${mod.moduleLabel} ${mod.sectionLabel} ${tName} ${iName}`.toLowerCase(),
            });
        };

        for (const tName of names) {
            const table = tables[tName];
            if (!table || !Array.isArray(table.rows) || table.rows.length === 0) continue;
            if (typeof excludeTablePredicate === 'function' && excludeTablePredicate(tName)) continue;
            const titleCol = table.visibleColIndices?.[0] || 1;
            for (const row of table.rows) {
                const val = normalizeCellValue(row.cells?.[titleCol]).trim();
                if (!val) continue;
                pushCandidate(tName, val, 'table');
            }
        }

        for (const saved of getAllIconPresets()) {
            pushCandidate(saved.tableName, saved.name, 'saved');
        }

        return [...candidateMap.values()].sort((a, b) => {
            const modCmp = a.moduleLabel.localeCompare(b.moduleLabel, 'zh-CN');
            if (modCmp !== 0) return modCmp;
            const tblCmp = a.tableName.localeCompare(b.tableName, 'zh-CN');
            if (tblCmp !== 0) return tblCmp;
            return a.name.localeCompare(b.name, 'zh-CN');
        });
    }

    async function buildIconPackExportData() {
        const entries = [];
        for (const entry of getAllIconPresets()) {
            if (entry.sourceType === 'url') {
                const check = validateIconUrl(entry.imageUrl);
                if (!check.ok) continue;
                entries.push({
                    moduleId: entry.moduleId || inferIconModuleInfo(entry.tableName).moduleId,
                    tableName: entry.tableName,
                    name: entry.name,
                    sourceType: 'url',
                    url: check.url,
                    metadata: {
                        imageMimeType: entry.imageMimeType || null,
                        imageSize: entry.imageSize || null,
                    },
                });
            } else if (entry.sourceType === 'local' && entry.localIconKey) {
                const dataUrl = await loadLocalIconAsset(entry.localIconKey);
                entries.push({
                    moduleId: entry.moduleId || inferIconModuleInfo(entry.tableName).moduleId,
                    tableName: entry.tableName,
                    name: entry.name,
                    sourceType: 'local',
                    localKey: entry.localIconKey,
                    dataUrl: dataUrl || undefined,
                    metadata: {
                        imageMimeType: entry.imageMimeType || null,
                        imageSize: entry.imageSize || null,
                        missingLocalBinary: !dataUrl,
                    },
                });
            }
        }
        return {
            schemaVersion: ICON_PACK_SCHEMA_VERSION,
            exportedAt: new Date().toISOString(),
            entries,
        };
    }

    async function importIconPackData(rawPayload) {
        if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
            throw new Error('图标包格式无效');
        }
        if (rawPayload.schemaVersion !== ICON_PACK_SCHEMA_VERSION) {
            throw new Error(`仅支持 schemaVersion ${ICON_PACK_SCHEMA_VERSION} 的图标包`);
        }
        if (!Array.isArray(rawPayload.entries)) {
            throw new Error('图标包缺少 entries 数组');
        }

        let imported = 0;
        let skipped = 0;

        for (const item of rawPayload.entries) {
            if (!item || typeof item !== 'object') {
                skipped++;
                continue;
            }
            const tableName = String(item.tableName || '').trim();
            const name = String(item.name || '').trim();
            if (!tableName || !name) {
                skipped++;
                continue;
            }
            if (item.sourceType === 'url') {
                const url = String(item.url || item.imageUrl || '').trim();
                const res = saveUrlIconPreset(tableName, name, url);
                if (res.ok) imported++;
                else skipped++;
            } else if (item.sourceType === 'local' && typeof item.dataUrl === 'string' && item.dataUrl.startsWith('data:image/')) {
                if (/^data:image\/svg/i.test(item.dataUrl)) {
                    skipped++;
                    continue;
                }
                const res = await saveLocalIconPreset(tableName, name, item.dataUrl, {
                    mimeType: item.metadata?.imageMimeType || null,
                    size: item.metadata?.imageSize || null,
                });
                if (res.ok) imported++;
                else skipped++;
            } else {
                skipped++;
            }
        }

        return { imported, skipped };
    }

    /**
     * 为表格卡片 / 特化视图 / 仪表盘条目生成自定义图标槽位 HTML（无映射时返回空串或指定回退图标）
     */
    function renderCustomIconSlotHtml(tableName, itemName, { fallbackHtml = '', sizeClass = 'sm' } = {}) {
        const entry = getIconPresetEntry(tableName, itemName);
        if (!entry) return fallbackHtml;

        if (entry.sourceType === 'url') {
            const check = validateIconUrl(entry.imageUrl);
            if (!check.ok || failedUrlSet.has(check.url)) return fallbackHtml;
            return `<span class="acu-custom-icon-slot acu-custom-icon-${escapeAttr(sizeClass)} has-image" data-acu-icon-url="${escapeAttr(check.url)}" style="background-image:url('${escapeAttr(check.url)}');" title="${escapeAttr(itemName)}"></span>`;
        }

        if (entry.sourceType === 'local' && entry.localIconKey && !failedLocalKeySet.has(entry.localIconKey)) {
            const cached = localAssetUrlCache.get(entry.localIconKey);
            const bgStyle = cached ? ` style="background-image:url('${escapeAttr(cached)}');"` : '';
            const imgCls = cached ? 'has-image' : '';
            const inner = cached ? '' : (fallbackHtml || `<i class="fa-solid ${escapeAttr(getIconForTableName(tableName))}"></i>`);
            return `<span class="acu-custom-icon-slot acu-custom-icon-${escapeAttr(sizeClass)} ${imgCls}" data-acu-icon-local="${escapeAttr(entry.localIconKey)}"${bgStyle} title="${escapeAttr(itemName)}">${inner}</span>`;
        }

        return fallbackHtml;
    }

    /**
     * 异步水合容器内所有本地上传图标槽位（从 IndexedDB 读取并回填 background-image）
     */
    function hydrateCustomIconsIn(rootEl) {
        if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return;
        const nodes = rootEl.querySelectorAll('[data-acu-icon-local]');
        nodes.forEach(node => {
            const localKey = String(node.getAttribute('data-acu-icon-local') || '').trim();
            if (!localKey || failedLocalKeySet.has(localKey)) return;
            if (node.classList.contains('has-image')) return;
            loadLocalIconAsset(localKey)
                .then(dataUrl => {
                    if (!dataUrl) {
                        failedLocalKeySet.add(localKey);
                        return;
                    }
                    node.style.backgroundImage = `url("${dataUrl.replace(/"/g, '\\"')}")`;
                    node.classList.add('has-image');
                    node.innerHTML = '';
                })
                .catch(() => {
                    failedLocalKeySet.add(localKey);
                });
        });
    }

    function formatIconSummaryCount() {
        return getAllIconPresets().length;
    }

    function safeFileReadAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            if (typeof FileReader === 'undefined') {
                reject(new Error('当前环境不支持文件读取'));
                return;
            }
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('图片读取失败'));
            reader.readAsDataURL(file);
        });
    }

    function safeFileReadAsText(file) {
        return new Promise((resolve, reject) => {
            if (typeof FileReader === 'undefined') {
                reject(new Error('当前环境不支持文件读取'));
                return;
            }
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsText(file, 'utf-8');
        });
    }

    function getCustomIconSlotPreviewHtml(assetUrl, tableName) {
        if (assetUrl) {
            return `<div class="acu-icon-preview-box has-image" style="background-image:url('${escapeAttr(assetUrl)}');"></div>`;
        }
        const iconCls = getIconForTableName(tableName);
        return `<div class="acu-icon-preview-box"><i class="fa-solid ${escapeAttr(iconCls)}"></i></div>`;
    }

    function formatCandidateSubtitle(candidate) {
        return escapeHtml(candidate?.contextLabel || candidate?.tableName || '');
    }

    Object.assign(exports, { ICON_PACK_SCHEMA_VERSION, MAX_LOCAL_ICON_BYTES, saveLocalIconAsset, loadLocalIconAsset, deleteLocalIconAsset, clearIconPresetCacheForTests, buildIconEntryKey, buildLocalIconStorageKey, validateIconUrl, validateLocalIconFile, inferIconModuleInfo, getAllIconPresets, getIconPresetEntry, saveUrlIconPreset, saveLocalIconPreset, deleteIconPreset, resolveIconAssetUrl, collectIconPresetCandidates, buildIconPackExportData, importIconPackData, renderCustomIconSlotHtml, hydrateCustomIconsIn, formatIconSummaryCount, safeFileReadAsDataUrl, safeFileReadAsText, getCustomIconSlotPreviewHtml, formatCandidateSubtitle });
  },
  './favorites.js': function (exports, __require) {
    /**
     * 收藏夹与自定义标签系统（通用、零模板写死）：
     * 1. 支持在任意表格卡片右上角一键收藏/取消收藏，自动关联实时表格数据（表内更新时收藏夹同步展示最新内容）
     * 2. 支持为每条收藏添加/移除自定义标签、按标签与搜索词实时筛选、全局重命名/删除标签
     * 3. 与 clearLocalFrontendCache() 联动清理，全量 XSS 转义
     */

    const { STORAGE_KEYS, TAB_FAVORITES } = __require('./constants.js');
    const { formatCardTitleDisplay, renderDiceCellContent } = __require('./diceCompat.js');
    const { getHostWindow } = __require('./host.js');
    const { renderCustomIconSlotHtml } = __require('./iconPresets.js');
    const { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } = __require('./utils.js');

    let favStoreCache = null;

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

    function buildFavoriteKey(tableName, rowId) {
        return `${String(tableName || '').trim()}::${String(rowId ?? '').trim()}`;
    }

    function readFavStore() {
        if (favStoreCache) return favStoreCache;
        const store = getStorageBackend();
        let parsed = null;
        if (store) {
            try {
                const raw = store.getItem(STORAGE_KEYS.FAVORITES);
                if (raw) parsed = JSON.parse(raw);
            } catch {
                parsed = null;
            }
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
        const store = getStorageBackend();
        if (!store) return;
        try {
            store.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(next));
        } catch (err) {
            console.warn('[ACU-FE] 保存收藏夹失败:', err);
        }
    }

    function clearFavoritesCacheForTests() {
        favStoreCache = null;
    }

    function getAllFavorites() {
        return readFavStore().items;
    }

    function getAllFavoriteTags() {
        return readFavStore().allTags;
    }

    function isRowFavorited(tableName, rowId) {
        const id = buildFavoriteKey(tableName, rowId);
        return readFavStore().items.some(it => it.id === id);
    }

    function toggleFavoriteRow({ sheetKey = '', tableName, rowId, title = '' }) {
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

    function addTagToFavorite(favId, rawTag) {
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

    function removeTagFromFavorite(favId, rawTag) {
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

    function createGlobalFavoriteTag(rawTag) {
        const tag = String(rawTag ?? '').trim().slice(0, 24);
        if (!tag) return false;
        const st = readFavStore();
        if (st.allTags.includes(tag)) return false;
        writeFavStore({ ...st, allTags: [...st.allTags, tag] });
        return true;
    }

    function deleteGlobalFavoriteTag(rawTag) {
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

    function renameGlobalFavoriteTag(oldTag, newTag) {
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

    function renderFavoritesPanelHtml(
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

        const cardsHtml = filtered.length > 0
            ? filtered.map(({ fav, table, row, titleCol, rawTitle, displayTitle }) => {
                const iconClass = getIconForTableName(fav.tableName);
                const customIcon = renderCustomIconSlotHtml(fav.tableName, rawTitle, { sizeClass: 'sm' });
                let previewRowsHtml = '';
                if (table && row) {
                    const headers = table.headers || [];
                    const bodyCols = (table.visibleColIndices || []).filter(c => c !== titleCol).slice(0, 5);
                    previewRowsHtml = bodyCols.map(cIdx => {
                        const val = normalizeCellValue(row.cells?.[cIdx]).trim();
                        if (!val || val === 'auto_merged') return '';
                        const rendered = renderDiceCellContent({
                            rawHeaderName: normalizeCellValue(headers[cIdx]) || `列${cIdx}`,
                            cell: val,
                            config,
                            allowHideLabel: true,
                            hideInvalid: true,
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
                            <button type="button" class="acu-fav-mini-btn acu-fav-unstar-btn" data-tname="${escapeAttr(fav.tableName)}" data-rowid="${escapeAttr(fav.rowId)}" title="取消书签">
                                <i class="fa-solid fa-bookmark"></i>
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
                    <i class="fa-regular fa-bookmark"></i>
                    <span>${items.length === 0 ? '暂无收藏条目，点击任意表格卡片右上角的书签图标即可加入收藏夹' : '没有符合当前标签或搜索条件的收藏'}</span>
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

    Object.assign(exports, { buildFavoriteKey, clearFavoritesCacheForTests, getAllFavorites, getAllFavoriteTags, isRowFavorited, toggleFavoriteRow, addTagToFavorite, removeTagFromFavorite, createGlobalFavoriteTag, deleteGlobalFavoriteTag, renameGlobalFavoriteTag, renderFavoritesPanelHtml });
  },
  './tableRegex.js': function (exports, __require) {
    /**
     * 表格正则预设系统（通用、零模板写死、完整兼容 龙血玄黄·数据库 2.2+ 表锁与增量 CRUD）：
     * 1. 多预设管理：切换、复制、新建、删除、导出 JSON、导入 JSON、恢复默认预设
     * 2. 规则管理：新建/编辑/启用禁用/删除，支持全局 / 表级 / 列级作用范围、优先级与 /pattern/flags 自动解析
     * 3. 原生支持「导入酒馆正则」（SillyTavern Regex JSON，兼容单条对象与数组批量导入）
     * 4. 安全执行引擎：绝不调用危险的 importTableAsJson，严格尊重 2.2+ 单元格/整行锁，支持「立即应用」与可选「填表后自动应用」
     */

    const { STORAGE_KEYS } = __require('./constants.js');
    const { crudService, isCellLocked } = __require('./data.js');
    const { getHostWindow } = __require('./host.js');
    const { deepClone, normalizeCellValue } = __require('./utils.js');

    const REGEX_PRESET_VERSION = '1.8.4';
    const DEFAULT_REGEX_PRESET_ID = 'regex_default';
    const MAX_REGEX_INPUT_LEN = 12000;

    let regexStoreCache = null;

    const BUILTIN_REGEX_RULES = [
        {
            id: 'builtin_clear_extreme_words',
            name: '清除极端词',
            description: '清除 AI 常用的极端程度副词和形容词',
            operation: 'replace',
            pattern: '极度|激烈的|剧烈的|强烈|深刻|极其|极高的|完全|未知',
            flags: { global: true, caseInsensitive: false, multiline: false },
            replacement: '',
            scope: { type: 'global', tableNames: [], columnNames: [] },
            enabled: true,
            priority: 50,
            builtin: true,
        },
        {
            id: 'builtin_remove_cliche',
            name: '去八股',
            description: '移除 AI 常见的八股文风格表达',
            operation: 'replace',
            pattern: '一(丝+)|(、?)不容置疑([的地]?)|(、?)(不易|难以)(觉察|察觉)([的地]?)|(微|几)不可(查|察|闻)([的地]?)|，([^，]*?)指(关节|节|尖)(.*?)白|，([^，]*?)(一抹|弧度)(.*?)([^，]*?)(?=[。，])|支配|掌控|崩溃',
            flags: { global: true, caseInsensitive: false, multiline: false },
            replacement: '',
            scope: { type: 'global', tableNames: [], columnNames: [] },
            enabled: true,
            priority: 50,
            builtin: true,
        },
        {
            id: 'builtin_remove_negative_traits',
            name: '去除特殊属性中的负面情绪',
            description: '删除主角信息表与重要人物/角色表中陈腐的负面属性词',
            operation: 'replace',
            pattern: '[^;：:\\s]*(绝望|崩溃|崩坏|恐惧|NTR|羞耻|快感|顺从|侵犯|服从|逻辑|决绝|臣服|屈服|敏感|洗脑)[^;：:\\s]*[:：]\\d+;?\\s?',
            flags: { global: true, caseInsensitive: false, multiline: false },
            replacement: '',
            scope: { type: 'table', tableNames: ['主角信息', '重要人物表', '重要角色表'], columnNames: [] },
            enabled: true,
            priority: 50,
            builtin: true,
        },
    ];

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

    function makeDefaultPreset() {
        return {
            id: DEFAULT_REGEX_PRESET_ID,
            name: '默认预设',
            description: '系统默认的表格正则预设',
            version: REGEX_PRESET_VERSION,
            rules: deepClone(BUILTIN_REGEX_RULES),
            updatedAt: Date.now(),
        };
    }

    function genId(prefix) {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    }

    function clearRegexPresetCacheForTests() {
        regexStoreCache = null;
    }

    /**
     * 解析标准 /pattern/flags 或纯 pattern 字符串
     */
    function parsePatternAndFlags(rawPattern, fallbackFlags = null) {
        const str = String(rawPattern ?? '');
        const m = str.match(/^\/(.+)\/([gimsuy]*)$/s);
        if (m) {
            const [, pattern, flagStr] = m;
            return {
                pattern,
                flags: {
                    global: flagStr.includes('g'),
                    caseInsensitive: flagStr.includes('i'),
                    multiline: flagStr.includes('m'),
                    unicode: flagStr.includes('u'),
                    dotAll: flagStr.includes('s'),
                },
                extractedFromLiteral: true,
            };
        }
        return {
            pattern: str,
            flags: {
                global: fallbackFlags?.global !== undefined ? Boolean(fallbackFlags.global) : true,
                caseInsensitive: Boolean(fallbackFlags?.caseInsensitive),
                multiline: Boolean(fallbackFlags?.multiline),
                unicode: Boolean(fallbackFlags?.unicode),
                dotAll: Boolean(fallbackFlags?.dotAll),
            },
            extractedFromLiteral: false,
        };
    }

    function buildRegexFlagString(flags) {
        let out = '';
        if (flags?.global) out += 'g';
        if (flags?.caseInsensitive) out += 'i';
        if (flags?.multiline) out += 'm';
        if (flags?.dotAll) out += 's';
        if (flags?.unicode) out += 'u';
        return out;
    }

    function normalizeRegexRule(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const name = String(raw.name || '').trim();
        const parsed = parsePatternAndFlags(raw.pattern || '', raw.flags);
        if (!name || !parsed.pattern) return null;

        const rawScope = raw.scope && typeof raw.scope === 'object' ? raw.scope : {};
        const scopeType = rawScope.type === 'table' || rawScope.type === 'column' ? rawScope.type : 'global';
        const parseList = val => (
            Array.isArray(val)
                ? val.map(s => String(s ?? '').trim()).filter(Boolean)
                : String(val ?? '').split(/[,，;；]+/).map(s => s.trim()).filter(Boolean)
        );

        const priorityNum = Number(raw.priority);
        const priority = Number.isFinite(priorityNum) ? Math.min(100, Math.max(1, Math.round(priorityNum))) : 50;

        return {
            id: String(raw.id || genId('regex_rule')).trim(),
            name,
            description: String(raw.description || '').trim(),
            operation: 'replace',
            pattern: parsed.pattern,
            flags: parsed.flags,
            replacement: raw.replacement === undefined || raw.replacement === null ? '' : String(raw.replacement),
            scope: {
                type: scopeType,
                tableNames: scopeType === 'global' ? [] : parseList(rawScope.tableNames),
                columnNames: scopeType === 'column' ? parseList(rawScope.columnNames) : [],
            },
            enabled: raw.enabled !== false,
            priority,
            builtin: Boolean(raw.builtin),
        };
    }

    function readRegexStore() {
        if (regexStoreCache) return regexStoreCache;
        const store = getStorageBackend();
        let parsed = null;
        if (store) {
            try {
                const raw = store.getItem(STORAGE_KEYS.REGEX_PRESETS);
                if (raw) parsed = JSON.parse(raw);
            } catch {
                parsed = null;
            }
        }

        let presets = Array.isArray(parsed?.presets)
            ? parsed.presets
                .filter(p => p && typeof p === 'object' && p.id && p.name)
                .map(p => ({
                    id: String(p.id),
                    name: String(p.name),
                    description: String(p.description || ''),
                    version: String(p.version || REGEX_PRESET_VERSION),
                    rules: Array.isArray(p.rules) ? p.rules.map(normalizeRegexRule).filter(Boolean) : [],
                    updatedAt: Number(p.updatedAt) || Date.now(),
                }))
            : [];

        if (presets.length === 0) {
            presets = [makeDefaultPreset()];
        }

        const activePresetId = presets.some(p => p.id === parsed?.activePresetId)
            ? parsed.activePresetId
            : presets[0].id;

        regexStoreCache = {
            activePresetId,
            autoApply: Boolean(parsed?.autoApply),
            presets,
        };
        return regexStoreCache;
    }

    function writeRegexStore(nextStore) {
        regexStoreCache = nextStore;
        const store = getStorageBackend();
        if (!store) return;
        try {
            store.setItem(STORAGE_KEYS.REGEX_PRESETS, JSON.stringify(nextStore));
        } catch (err) {
            console.warn('[ACU-FE] 保存表格正则预设失败:', err);
        }
    }

    function getRegexStoreSnapshot() {
        return deepClone(readRegexStore());
    }

    function getAllRegexPresets() {
        return readRegexStore().presets;
    }

    function getActiveRegexPreset() {
        const st = readRegexStore();
        return st.presets.find(p => p.id === st.activePresetId) || st.presets[0];
    }

    function isRegexAutoApplyEnabled() {
        return Boolean(readRegexStore().autoApply);
    }

    function setRegexAutoApplyEnabled(enabled) {
        const st = readRegexStore();
        writeRegexStore({ ...st, autoApply: Boolean(enabled) });
    }

    function setActiveRegexPreset(presetId) {
        const st = readRegexStore();
        if (!st.presets.some(p => p.id === presetId)) return false;
        writeRegexStore({ ...st, activePresetId: presetId });
        return true;
    }

    function createRegexPreset(name, copyFromPresetId = null) {
        const cleanName = String(name || '').trim();
        if (!cleanName) return { ok: false, message: '请输入预设名称' };
        const st = readRegexStore();
        if (st.presets.some(p => p.name === cleanName)) {
            return { ok: false, message: `预设「${cleanName}」已存在` };
        }
        const source = copyFromPresetId ? st.presets.find(p => p.id === copyFromPresetId) : null;
        const newPreset = {
            id: genId('regex_preset'),
            name: cleanName,
            description: source ? `复制自 ${source.name}` : '自定义表格正则预设',
            version: REGEX_PRESET_VERSION,
            rules: source ? deepClone(source.rules).map(r => ({ ...r, id: genId('regex_rule'), builtin: false })) : [],
            updatedAt: Date.now(),
        };
        writeRegexStore({
            ...st,
            activePresetId: newPreset.id,
            presets: [...st.presets, newPreset],
        });
        return { ok: true, preset: newPreset };
    }

    function deleteRegexPreset(presetId) {
        const st = readRegexStore();
        if (st.presets.length <= 1) {
            return { ok: false, message: '不能删除最后一个预设' };
        }
        const nextPresets = st.presets.filter(p => p.id !== presetId);
        if (nextPresets.length === st.presets.length) {
            return { ok: false, message: '预设不存在' };
        }
        const nextActive = st.activePresetId === presetId ? nextPresets[0].id : st.activePresetId;
        writeRegexStore({
            ...st,
            activePresetId: nextActive,
            presets: nextPresets,
        });
        return { ok: true };
    }

    function resetDefaultRegexPreset() {
        const st = readRegexStore();
        const freshDefault = makeDefaultPreset();
        const hasDefault = st.presets.some(p => p.id === DEFAULT_REGEX_PRESET_ID);
        const nextPresets = hasDefault
            ? st.presets.map(p => (p.id === DEFAULT_REGEX_PRESET_ID ? freshDefault : p))
            : [freshDefault, ...st.presets];
        writeRegexStore({
            ...st,
            activePresetId: DEFAULT_REGEX_PRESET_ID,
            presets: nextPresets,
        });
        return freshDefault;
    }

    function upsertRegexRule(ruleInput, editRuleId = null) {
        const normalized = normalizeRegexRule({
            ...ruleInput,
            id: editRuleId || ruleInput?.id || genId('regex_rule'),
        });
        if (!normalized) return { ok: false, message: '请填写规则名称与有效的匹配模式' };
        try {
            new RegExp(normalized.pattern, buildRegexFlagString(normalized.flags));
        } catch (err) {
            return { ok: false, message: `正则表达式无效: ${err?.message || '语法错误'}` };
        }

        const st = readRegexStore();
        const active = getActiveRegexPreset();
        const nextPresets = st.presets.map(p => {
            if (p.id !== active.id) return p;
            const exists = editRuleId && p.rules.some(r => r.id === editRuleId);
            const nextRules = exists
                ? p.rules.map(r => (r.id === editRuleId ? normalized : r))
                : [...p.rules, normalized];
            return { ...p, rules: nextRules, updatedAt: Date.now() };
        });
        writeRegexStore({ ...st, presets: nextPresets });
        return { ok: true, rule: normalized };
    }

    function toggleRegexRuleEnabled(ruleId, nextEnabled = null) {
        const st = readRegexStore();
        const active = getActiveRegexPreset();
        let changed = false;
        const nextPresets = st.presets.map(p => {
            if (p.id !== active.id) return p;
            return {
                ...p,
                rules: p.rules.map(r => {
                    if (r.id !== ruleId) return r;
                    changed = true;
                    return { ...r, enabled: typeof nextEnabled === 'boolean' ? nextEnabled : !r.enabled };
                }),
                updatedAt: Date.now(),
            };
        });
        if (changed) writeRegexStore({ ...st, presets: nextPresets });
        return changed;
    }

    function deleteRegexRule(ruleId) {
        const st = readRegexStore();
        const active = getActiveRegexPreset();
        const nextPresets = st.presets.map(p => {
            if (p.id !== active.id) return p;
            return {
                ...p,
                rules: p.rules.filter(r => r.id !== ruleId),
                updatedAt: Date.now(),
            };
        });
        writeRegexStore({ ...st, presets: nextPresets });
    }

    function exportActiveRegexPresetData() {
        const preset = getActiveRegexPreset();
        return {
            format: 'acu-table-regex-preset',
            version: REGEX_PRESET_VERSION,
            exportedAt: new Date().toISOString(),
            preset: deepClone(preset),
        };
    }

    function importRegexPresetData(rawPayload) {
        if (!rawPayload || typeof rawPayload !== 'object') {
            throw new Error('预设 JSON 格式无效');
        }
        const candidate = rawPayload.preset && typeof rawPayload.preset === 'object' ? rawPayload.preset : rawPayload;
        if (!Array.isArray(candidate.rules)) {
            throw new Error('预设缺少 rules 数组');
        }
        const rules = candidate.rules.map(normalizeRegexRule).filter(Boolean);
        const st = readRegexStore();
        let baseName = String(candidate.name || '导入正则预设').trim();
        let finalName = baseName;
        let suffix = 2;
        while (st.presets.some(p => p.name === finalName)) {
            finalName = `${baseName} (${suffix++})`;
        }
        const newPreset = {
            id: genId('regex_preset'),
            name: finalName,
            description: String(candidate.description || '导入的表格正则预设'),
            version: String(candidate.version || REGEX_PRESET_VERSION),
            rules: rules.map(r => ({ ...r, id: genId('regex_rule'), builtin: false })),
            updatedAt: Date.now(),
        };
        writeRegexStore({
            ...st,
            activePresetId: newPreset.id,
            presets: [...st.presets, newPreset],
        });
        return { preset: newPreset, ruleCount: newPreset.rules.length };
    }

    /**
     * 将 SillyTavern 原生正则 JSON（单对象或数组）转换为本前端表格正则规则
     */
    function convertTavernRegexToRule(tavernRegex) {
        if (!tavernRegex || typeof tavernRegex !== 'object') return null;
        const findRegex = String(tavernRegex.findRegex || '').trim();
        const scriptName = String(tavernRegex.scriptName || tavernRegex.name || '').trim();
        if (!findRegex || !scriptName) return null;

        const { pattern, flags } = parsePatternAndFlags(findRegex);
        try {
            new RegExp(pattern, buildRegexFlagString(flags));
        } catch {
            return null;
        }

        return normalizeRegexRule({
            id: genId('tavern_regex'),
            name: scriptName,
            description: '[从酒馆正则导入]',
            operation: 'replace',
            pattern,
            flags,
            replacement: tavernRegex.replaceString === undefined ? '' : String(tavernRegex.replaceString),
            scope: { type: 'global', tableNames: [], columnNames: [] },
            enabled: !tavernRegex.disabled,
            priority: 50,
            builtin: false,
        });
    }

    function importTavernRegexPayload(rawPayload) {
        const items = Array.isArray(rawPayload)
            ? rawPayload
            : (rawPayload && typeof rawPayload === 'object' ? [rawPayload] : []);
        if (items.length === 0) throw new Error('酒馆正则 JSON 格式无效');

        let imported = 0;
        let skipped = 0;
        for (const item of items) {
            const rule = convertTavernRegexToRule(item);
            if (!rule) {
                skipped++;
                continue;
            }
            const res = upsertRegexRule(rule);
            if (res.ok) imported++;
            else skipped++;
        }
        return { imported, skipped };
    }

    function isRuleApplicableToCell(rule, tableName, columnName) {
        if (!rule || !rule.enabled) return false;
        const scope = rule.scope || { type: 'global' };
        if (scope.type === 'global') return true;
        const tName = String(tableName || '').trim();
        const tableList = Array.isArray(scope.tableNames) ? scope.tableNames : [];
        const tableHit = tableList.length === 0 || tableList.some(t => t === tName || tName.includes(t));
        if (!tableHit) return false;
        if (scope.type === 'table') return true;
        const cName = String(columnName || '').trim();
        const colList = Array.isArray(scope.columnNames) ? scope.columnNames : [];
        return colList.length === 0 || colList.some(c => c === cName || cName.includes(c));
    }

    function applyRegexRulesToText(value, tableName, columnName, rulesOverride = null) {
        const original = normalizeCellValue(value);
        if (!original || original.length > MAX_REGEX_INPUT_LEN) {
            return { changed: false, value: original };
        }
        const rules = (Array.isArray(rulesOverride) ? rulesOverride : (getActiveRegexPreset()?.rules || []))
            .filter(r => isRuleApplicableToCell(r, tableName, columnName))
            .sort((a, b) => (b.priority || 50) - (a.priority || 50));

        if (rules.length === 0) return { changed: false, value: original };

        let current = original;
        for (const rule of rules) {
            try {
                const re = new RegExp(rule.pattern, buildRegexFlagString(rule.flags));
                current = current.replace(re, rule.replacement ?? '');
            } catch {
                // 忽略非法正则规则，避免阻塞其他规则
            }
        }
        return { changed: current !== original, value: current };
    }

    /**
     * 对当前数据库全部表格安全应用激活预设的启用规则（严格尊重 2.2+ 表锁与增量 updateCell，零 importTableAsJson）
     */
    async function applyActiveRegexPresetToDatabase(api, tablesByName, rulesOverride = null) {
        if (!api || !tablesByName || typeof tablesByName !== 'object') {
            return { updated: 0, skippedLocked: 0, errors: 0 };
        }
        const rules = Array.isArray(rulesOverride)
            ? rulesOverride.filter(r => r && r.enabled)
            : (getActiveRegexPreset()?.rules || []).filter(r => r && r.enabled);
        if (rules.length === 0) {
            return { updated: 0, skippedLocked: 0, errors: 0 };
        }

        let updated = 0;
        let skippedLocked = 0;
        let errors = 0;

        for (const table of Object.values(tablesByName)) {
            if (!table || !Array.isArray(table.rows) || table.rows.length === 0) continue;
            const headers = table.headers || [];
            const visibleCols = table.visibleColIndices || [];
            for (const row of table.rows) {
                for (const cIdx of visibleCols) {
                    const headerName = normalizeCellValue(headers[cIdx]).trim();
                    const cellVal = normalizeCellValue(row.cells?.[cIdx]);
                    if (!headerName || !cellVal || cellVal === 'auto_merged') continue;
                    const transformed = applyRegexRulesToText(cellVal, table.name, headerName, rules);
                    if (!transformed.changed) continue;
                    if (isCellLocked(table, row.dataRowIdx, cIdx)) {
                        skippedLocked++;
                        continue;
                    }
                    const res = await crudService.updateCell(api, {
                        table,
                        tableName: table.name,
                        dataRowIdx: row.dataRowIdx,
                        contentColIdx: cIdx,
                        headerName,
                        newValue: transformed.value,
                    });
                    if (res.ok) updated++;
                    else errors++;
                }
            }
        }

        return { updated, skippedLocked, errors };
    }

    function formatRuleScopeSummary(rule) {
        const scope = rule?.scope || { type: 'global' };
        if (scope.type === 'global') return '全局';
        const tables = (scope.tableNames || []).join(',') || '未指定表';
        if (scope.type === 'table') return tables;
        const cols = (scope.columnNames || []).join(',') || '全部列';
        return `${tables}.${cols}`;
    }

    Object.assign(exports, { REGEX_PRESET_VERSION, DEFAULT_REGEX_PRESET_ID, BUILTIN_REGEX_RULES, clearRegexPresetCacheForTests, parsePatternAndFlags, buildRegexFlagString, normalizeRegexRule, getRegexStoreSnapshot, getAllRegexPresets, getActiveRegexPreset, isRegexAutoApplyEnabled, setRegexAutoApplyEnabled, setActiveRegexPreset, createRegexPreset, deleteRegexPreset, resetDefaultRegexPreset, upsertRegexRule, toggleRegexRuleEnabled, deleteRegexRule, exportActiveRegexPresetData, importRegexPresetData, convertTavernRegexToRule, importTavernRegexPayload, applyRegexRulesToText, applyActiveRegexPresetToDatabase, formatRuleScopeSummary });
  },
  './specialize.js': function (exports, __require) {
    /**
     * 独立表格特化系统（通用、零模板写死、全量用户可自定义）：
     * 1. 内置 5 套通用特化页面（选项列表 / 纪要时间线 / 任务备忘清单 / 物品图鉴格 / 人物档案卡）及内置匹配关键词
     *    - 默认仅开启「选项列表」，所有内置特化均支持自定义关键词、名称、图标与列映射规则
     * 2. 支持用户自由新建、编辑、删除、导入与导出多套「自定义特化模板」（5 种通用视觉骨架 + 标题/胶囊/副标题/隐藏列关键词 + 单双列与顶标样式）
     * 3. 支持按表单独覆盖指定特化视图（或强制回退默认卡片）
     * 4. 所有特化页面完整保留 CRUD（点击单元格菜单、新增行、多选删除、表锁、正/倒序、搜索、分页、Diff 高亮、书签与骰子显示兼容）
     */

    const { SPECIALIZATION_DEFS } = __require('./constants.js');
    const { isCellLocked, isRowLocked } = __require('./data.js');
    const { buildCharacterRefIndex, formatCardTitleDisplay, isDiceCharPreviewEnabled, renderDiceCellContent, } = __require('./diceCompat.js');
    const { isRowFavorited } = __require('./favorites.js');
    const { renderCustomIconSlotHtml } = __require('./iconPresets.js');
    const { escapeAttr, escapeHtml, escapeHtmlWithLineBreaks, getIconForTableName, normalizeCellValue, normalizeDisplayNewlines, } = __require('./utils.js');

    const CUSTOM_SPEC_ID_PREFIX = 'custom_';
    const SPEC_SCHEMA_VERSION = 1;

    const SPEC_BASE_LAYOUTS = [
        { id: 'card', name: '自定义信息卡' },
        { id: 'timeline', name: '纪要时间线' },
        { id: 'checklist', name: '任务备忘清单' },
        { id: 'catalog', name: '物品图鉴格' },
        { id: 'option', name: '选项列表' },
    ];

    const SPEC_ICON_PRESETS = [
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

    function parseKeywordInput(raw) {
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

    function getNormalizedSpecializations(config) {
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

    function getAllSpecializationDefs(config = null) {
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

    function getSpecializationDef(specId, config = null) {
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
    function upsertSpecializationConfig(config, draft, editingId = null) {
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

    function deleteCustomSpecialization(config, customId) {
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

    function exportSpecializationsData(config) {
        const specs = getNormalizedSpecializations(config);
        return {
            format: 'acu-visualizer-specializations',
            schemaVersion: SPEC_SCHEMA_VERSION,
            exportedAt: new Date().toISOString(),
            specializations: specs,
        };
    }

    function importSpecializationsData(config, payload) {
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
    function matchSpecializationByKeywords(tableName, config) {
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
    function resolveTableSpecialization(tableName, config) {
        const name = String(tableName || '').trim();
        if (!name) return 'default';
        const { tableOverrides } = getNormalizedSpecializations(config);
        if (Object.prototype.hasOwnProperty.call(tableOverrides, name)) {
            return tableOverrides[name];
        }
        return matchSpecializationByKeywords(name, config);
    }

    function isTableOptionSpecialized(tableName, config) {
        const specId = resolveTableSpecialization(tableName, config);
        if (specId === 'option') return true;
        const def = getSpecializationDef(specId, config);
        return Boolean(def && def.baseLayout === 'option');
    }

    function resolveSpecializedOptionTables(tablesByName, orderedNames, config) {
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

    function createDefaultSpecializationsClone() {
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
    function renderSpecializedRowsHtml(specId, table, slicedRows, state, config) {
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

    Object.assign(exports, { CUSTOM_SPEC_ID_PREFIX, SPEC_SCHEMA_VERSION, SPEC_BASE_LAYOUTS, SPEC_ICON_PRESETS, parseKeywordInput, getNormalizedSpecializations, getAllSpecializationDefs, getSpecializationDef, upsertSpecializationConfig, deleteCustomSpecialization, exportSpecializationsData, importSpecializationsData, matchSpecializationByKeywords, resolveTableSpecialization, isTableOptionSpecialized, resolveSpecializedOptionTables, createDefaultSpecializationsClone, renderSpecializedRowsHtml });
  },
  './styles.js': function (exports, __require) {
    /**
     * 样式系统（深度融合骰子前端 UI/UX 视觉语言 + .acu-fe-root 宿主免疫隔离）：
     * 1. 纯色稳重卡片与面板背景（无浑浊透字），完整内置「极夜深空」「跟随酒馆」及 2.2+ 原生主题
     * 2. 严格隔离 SillyTavern 全局 button/input 及遗留脚本 CSS，杜绝标题纵向堆叠与按钮错位
     * 3. 统一收纳表格面板、3列仪表盘、卡片预览、右键菜单与 380px 设置弹窗样式
     * 4. 完整适配 龙血玄黄·数据库 2.2+ Vue V2 UI (#acu-app-v2 23 项 Token) + 旧版 popup
     */

    const { FONTS, ROOT_CLASS, SCRIPT_ID, THEME_VARS } = __require('./constants.js');
    const { buildCustomThemesCss, getResolvedThemeVars, isValidThemeId, } = __require('./customThemes.js');
    const { getDB, getHostDocument, getHostWindow, getJQ } = __require('./host.js');
    const { getDbBubbleSynced, setDbBubbleSynced } = __require('./storage.js');
    const { resolveColor, resolveTitleColor } = __require('./utils.js');

    const STYLE_IDS = {
        MAIN: `${SCRIPT_ID}-styles`,
        CUSTOM_THEMES: `${SCRIPT_ID}-custom-themes`,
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

    function buildCssVarsObject(config, extra = {}) {
        const rawHighlight = config.highlightColor === 'theme' ? 'cyan' : (config.highlightColor || 'cyan');
        const colorVal = resolveColor(rawHighlight, 'cyan');
        const titleColorVal = resolveTitleColor(config);
        const gridCols = config.gridColumns > 0
            ? `repeat(${config.gridColumns}, minmax(0, 1fr))`
            : 'repeat(auto-fill, minmax(112px, 1fr))';
        const limitLongText = Boolean(config.limitLongText);

        return {
            '--acu-card-width': `${config.cardWidth || 280}px`,
            '--acu-font-size': `${config.fontSize || 13}px`,
            '--acu-opt-font-size': `${config.optionFontSize || 12}px`,
            '--acu-dash-font-size': `${config.dashboardFontSize || 13}px`,
            '--acu-highlight': colorVal.main,
            '--acu-highlight-bg': colorVal.bg,
            '--acu-title-color': titleColorVal,
            '--acu-nav-cols': gridCols,
            '--acu-text-max-height': limitLongText ? '96px' : 'none',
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
    function resolveEffectiveDbThemeId(config) {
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
    function softenBubbleAccentColor(colorStr, isDark = true, { maxSat = 0.28, minLight = 0.62, maxLight = 0.74 } = {}) {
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

    /**
     * 构建 龙血玄黄·数据库 2.2+ noticeBubble 浮动弹窗的外观配置（全量具体色值，绝不含 var()，哑光克制去荧光）
     */
    function buildNoticeBubbleAppearance(config) {
        const effectiveId = resolveEffectiveDbThemeId(config);
        if (!effectiveId || config.syncDbPopup === false) return null;

        const t = getResolvedThemeVars(effectiveId) || THEME_VARS.dark;
        const isDark = t.colorScheme === 'dark';
        const fontObj = FONTS.find(f => f.id === config.fontFamily) || FONTS[0];
        const fontFamily = sanitizeBubbleFontFamily(fontObj.val);

        let bg;
        let jokeBg;
        let text;
        let muted;
        let border;
        let rawAccent;

        if (t.isNative) {
            const native = probeNativeSmartThemeColors();
            bg = native.bg1;
            jokeBg = native.bg2;
            text = native.text;
            muted = native.muted;
            border = native.border;
            rawAccent = native.accent;
        } else {
            bg = toOpaqueBubbleColor(t.v2Bg1 || t.cardBg || t.bgPanel, isDark ? '#252525' : '#fbfaf6');
            jokeBg = toOpaqueBubbleColor(t.v2Bg2 || t.bgNav || t.tableHead, isDark ? '#2d3035' : '#f3ead2');
            text = pickConcreteColor(t.textMain, isDark ? '#eeeeee' : '#222222');
            muted = pickConcreteColor(t.v2Text2 || t.textSub, isDark ? '#aaaaaa' : '#666666');
            border = pickConcreteColor(t.v2Border2 || t.border, isDark ? '#444444' : '#cccccc');
            rawAccent = pickConcreteColor(t.v2Accent || t.accent || t.uiColor, isDark ? '#9b8cd9' : '#3b82f6');
        }

        const accent = softenBubbleAccentColor(rawAccent, isDark, { maxSat: 0.26, minLight: 0.64, maxLight: 0.74 });
        const success = softenBubbleAccentColor(pickConcreteColor(t.successText, isDark ? '#6db884' : '#2f855a'), isDark, { maxSat: 0.34, minLight: 0.60, maxLight: 0.70 });
        const warning = softenBubbleAccentColor(pickConcreteColor(t.warningText, isDark ? '#d4a35c' : '#b7791f'), isDark, { maxSat: 0.42, minLight: 0.60, maxLight: 0.70 });
        const danger = softenBubbleAccentColor(pickConcreteColor(t.errorText, isDark ? '#d47c76' : '#c53030'), isDark, { maxSat: 0.42, minLight: 0.60, maxLight: 0.70 });

        return {
            colors: {
                background: bg,
                text,
                muted,
                border,
                info: accent,
                success,
                warning,
                error: danger,
                joke: accent,
                jokeBackground: jokeBg,
                jokeHeading: accent,
                danger,
                dangerText: danger,
            },
            fontFamily,
        };
    }

    /**
     * 夺舍/同步 龙血玄黄·数据库 2.2+ 的浮动通知弹窗（AutoCardUpdaterAPI.noticeBubble）
     * - 开启覆写且启用 syncDbPopup 时：实时推送对应主题配色与字体
     * - 切回「不覆写」或禁用同步弹窗时：若曾由本前端接管则无损 resetAppearance 恢复原生
     */
    function syncDatabaseNoticeBubble(config) {
        const api = getDB();
        const bubble = api && api.noticeBubble;
        if (!bubble || typeof bubble.updateAppearance !== 'function') return false;

        const appearance = buildNoticeBubbleAppearance(config);
        if (!appearance) {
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

        try {
            bubble.updateAppearance(appearance);
            setDbBubbleSynced(true);
            return true;
        } catch {
            try {
                bubble.updateAppearance({ colors: appearance.colors });
                setDbBubbleSynced(true);
                return true;
            } catch {
                return false;
            }
        }
    }

    const BUBBLE_INNER_CHILD_RE = /(__|-body\b|-content\b|-head\b|-header\b|-title\b|-text\b|-msg\b|-message\b|-dot\b|-icon\b|-indicator\b|-row\b|-actions?\b|-btn\b)/i;

    function collectHostStyleCssTexts(doc) {
        const texts = [];
        if (!doc) return texts;
        const ownIds = new Set(Object.values(STYLE_IDS));
        try {
            if (typeof doc.querySelectorAll === 'function') {
                const styleNodes = doc.querySelectorAll('style');
                for (const node of styleNodes) {
                    if (!node || (node.id && ownIds.has(node.id))) continue;
                    const cssText = String(node.textContent || '');
                    if (cssText) texts.push(cssText);
                }
            }
        } catch {
            // ignore
        }
        try {
            if (doc.styleSheets && doc.styleSheets.length) {
                for (const sheet of doc.styleSheets) {
                    try {
                        if (sheet.ownerNode?.id && ownIds.has(sheet.ownerNode.id)) continue;
                        const rules = sheet.cssRules;
                        if (!rules) continue;
                        let chunk = '';
                        for (const rule of rules) {
                            if (rule && rule.cssText && /bubble|notice|pet|toast|speech|acu/i.test(rule.cssText)) {
                                chunk += `${rule.cssText}\n`;
                            }
                        }
                        if (chunk) texts.push(chunk);
                    } catch {
                        // ignore cross-origin stylesheet
                    }
                }
            }
        } catch {
            // ignore
        }
        return texts;
    }

    /**
     * 扫描当前宿主文档样式（只读，零侵入），定位数据库 2.2+ 浮动通知气泡外层容器中硬编码的
     * 浅色顶边白色内阴影（inset 0 1px 0 rgba(255,255,255,...)），严格排除内层文本子容器
     */
    function discoverNoticeBubbleWhiteBevelSelectors(doc) {
        const found = [];
        const seen = new Set();

        for (const cssText of collectHostStyleCssTexts(doc)) {
            if (!/inset/i.test(cssText) || !/255|#fff|white/i.test(cssText)) continue;
            if (!/bubble|notice|pet|toast|speech|acu/i.test(cssText)) continue;

            const ruleRe = /([^{}@;]+)\{([^{}]+)\}/g;
            let match;
            while ((match = ruleRe.exec(cssText)) !== null) {
                const rawSel = match[1].trim();
                const decl = match[2];
                if (!rawSel || !decl) continue;
                if (!/box-shadow\s*:[^;]*inset[^;]*(?:rgba\(\s*255\s*,\s*255\s*,\s*255|#fff|white)/i.test(decl)) continue;
                const selectors = rawSel.split(',').map(s => s.trim()).filter(Boolean);
                for (const sel of selectors) {
                    if (!/bubble|notice|pet|toast|speech|acu/i.test(sel)) continue;
                    if (/:hover|:active|:focus|button|input/i.test(sel)) continue;
                    if (BUBBLE_INNER_CHILD_RE.test(sel)) continue;
                    if (sel.length > 180 || /[{}<>]/.test(sel)) continue;
                    if (!seen.has(sel)) {
                        seen.add(sel);
                        found.push(sel);
                    }
                }
            }
        }
        return found;
    }

    /**
     * 扫描浮动气泡状态圆点的荧光光晕选择器，用于去除刺眼的外发光环
     */
    function discoverNoticeBubbleDotSelectors(doc) {
        const found = [];
        const seen = new Set();
        for (const cssText of collectHostStyleCssTexts(doc)) {
            if (!/bubble|notice|pet|toast/i.test(cssText) || !/dot|indicator|pulse/i.test(cssText)) continue;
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
                    if (!/bubble|notice|pet|toast|acu/i.test(sel)) continue;
                    if (sel.length > 180 || /[{}<>]/.test(sel)) continue;
                    if (!seen.has(sel)) {
                        seen.add(sel);
                        found.push(sel);
                    }
                }
            }
        }
        return found;
    }

    /**
     * 构建 龙血玄黄·数据库 2.2+ (#acu-app-v2 主界面/编辑器/AcuDialogHost 弹窗/浮动气泡) + 旧版 (.auto-card-updater-popup) 的双轨主题覆写 CSS
     */
    function buildDatabaseThemeCss(config, extraBubbleSelectors = [], extraDotSelectors = []) {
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

        // 严格仅匹配外层气泡容器，绝不匹配内层文本子元素（避免在文字背后叠出多余暗框阴影）
        const NOT_INNER_CHILD = ':not([class*="__"]):not([class*="-body"]):not([class*="-content"]):not([class*="-head"]):not([class*="-header"]):not([class*="-title"]):not([class*="-text"]):not([class*="-msg"]):not([class*="-message"]):not([class*="-dot"]):not([class*="-icon"]):not([class*="-indicator"]):not([class*="-row"]):not([class*="-actions"]):not(button)';
        const bubbleOuterSelectors = [
            `html body #acu-app-v2 [class*="notice-bubble"]${NOT_INNER_CHILD}`,
            `html body #acu-app-v2 [class*="pet-bubble"]${NOT_INNER_CHILD}`,
            `html body #acu-app-v2 .acu-v2-app > :not(.acu-v2-app__shell) > [role="status"]${NOT_INNER_CHILD}`,
            `html body #acu-app-v2 .acu-v2-app > :not(.acu-v2-app__shell) > [role="alert"]${NOT_INNER_CHILD}`,
            `html body .acu-notice-bubble${NOT_INNER_CHILD}`,
            `html body .acu-v2-notice-bubble${NOT_INNER_CHILD}`,
            `html body [data-acu-notice-bubble]${NOT_INNER_CHILD}`,
            ...(Array.isArray(extraBubbleSelectors) ? extraBubbleSelectors.map(s => `html body ${s}`) : []),
        ];
        const bubbleDotSelectors = [
            'html body #acu-app-v2 [class*="bubble"] [class*="dot"]',
            'html body #acu-app-v2 [class*="notice"] [class*="dot"]',
            'html body [class*="acu-notice"] [class*="dot"]',
            'html body [class*="acu-pet"] [class*="dot"]',
            'html body [data-acu-notice-bubble] [class*="dot"]',
            ...(Array.isArray(extraDotSelectors) ? extraDotSelectors.map(s => `html body ${s}`) : []),
        ];
        const darkBubblePolishCss = isDark && config.syncDbPopup !== false
            ? `
            /* 仅清除外层气泡顶边 1px 白色内高光，并确保内层正文区域绝不产生额外暗色阴影盒 */
            ${bubbleOuterSelectors.join(',\n        ')} {
                box-shadow: 0 8px 24px ${t.shadow} !important;
            }
            /* 消除气泡状态圆点的刺眼荧光光晕，保持克制利落的纯色圆点 */
            ${bubbleDotSelectors.join(',\n        ')} {
                box-shadow: none !important;
                filter: none !important;
            }`
            : '';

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
    ${darkBubblePolishCss}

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
    function applyDatabaseToastMute(config) {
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

    function injectDatabaseStyles(config) {
        const doc = getHostDocument();
        if (!doc || !doc.head) return;

        const existing = doc.getElementById(STYLE_IDS.DB_BEAUTIFY);
        const extraBubbleSelectors = discoverNoticeBubbleWhiteBevelSelectors(doc);
        const extraDotSelectors = discoverNoticeBubbleDotSelectors(doc);
        const css = buildDatabaseThemeCss(config, extraBubbleSelectors, extraDotSelectors);
        const v2Root = doc.getElementById('acu-app-v2');
        const effectiveId = resolveEffectiveDbThemeId(config);

        if (css) {
            let styleEl = existing;
            if (!styleEl) {
                styleEl = doc.createElement('style');
                styleEl.id = STYLE_IDS.DB_BEAUTIFY;
                doc.head.appendChild(styleEl);
            } else if (doc.head.lastElementChild !== styleEl) {
                // 始终置于 head 末尾，压过数据库懒加载后追加的 <style id="acu-v2-theme">
                doc.head.appendChild(styleEl);
            }
            styleEl.textContent = css;
            const themeObj = effectiveId ? getResolvedThemeVars(effectiveId) : null;
            if (v2Root && themeObj?.colorScheme) {
                v2Root.style.colorScheme = themeObj.colorScheme;
            }
        } else {
            if (existing) existing.remove();
            if (v2Root) v2Root.style.removeProperty('color-scheme');
        }

        syncDatabaseNoticeBubble(config);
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

        if ($) {
            const cssProps = buildCssVarsObject(config);
            const themeClass = `acu-theme-${config.theme}`;

            $(`.${ROOT_CLASS}`).each(function () {
                const $el = $(this);
                const currCls = String($el.attr('class') || '');
                const stripped = currCls.replace(/\bacu-theme-[a-z0-9_-]+\b/gi, '').replace(/\s+/g, ' ').trim();
                $el.attr('class', stripped ? `${stripped} ${themeClass}` : themeClass).css(cssProps);
            });

            const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
            if ($wrapper.length) {
                $wrapper
                    .removeClass('acu-layout-vertical acu-layout-horizontal')
                    .addClass(`acu-layout-${config.layout || 'horizontal'}`);
                $wrapper.find('.acu-data-display')
                    .removeClass('acu-layout-vertical acu-layout-horizontal')
                    .addClass(`acu-layout-${config.layout || 'horizontal'}`);
            }
        }

        injectDatabaseStyles(config);
        applyDatabaseToastMute(config);
    }

    function buildMainStylesText() {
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
            }
            .acu-wrapper${R}.acu-mode-viewport {
                position: fixed !important;
                margin: 0 !important;
                z-index: 1000 !important;
                contain: none;
            }
            .acu-wrapper${R}.acu-floating-collapsed {
                position: fixed !important;
                width: 48px !important;
                height: 48px !important;
                margin: 0 !important;
                z-index: 31020 !important;
                contain: none;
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
                height: 32px !important;
                min-height: 32px !important;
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
                font-size: 13px !important;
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
                font-size: 12px !important;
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
                height: 32px !important;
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
                font-size: 13px !important;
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

            /* 兼容骰子前端导航：默认紧凑流式换行（fit-content 按钮 + 右下角 32×32 幽灵操作图标），可选等宽网格对齐 */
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
                height: 32px !important;
                min-height: 32px !important;
                padding: 0 12px !important;
                font-size: 13px !important;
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
                flex: 0 0 32px !important;
                width: 32px !important;
                min-width: 32px !important;
                max-width: 32px !important;
                height: 32px !important;
                padding: 0 !important;
                background: transparent !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 7px !important;
                color: var(--acu-text-sub) !important;
                font-size: 14px !important;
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
            /* 骰子前端“对齐”变体（等宽网格 + 右下角操作图标） */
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
            .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right.acu-pos-top:not(.collapsed) .acu-nav-actions-area {
                padding: 0 0 2px 0 !important;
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
                width: 48px !important;
                height: 48px !important;
                padding: 0 !important;
                border-radius: 50% !important;
                box-shadow: 0 4px 16px var(--acu-shadow) !important;
                cursor: grab !important;
                touch-action: none;
                user-select: none;
            }
            .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating .acu-collapsed-text {
                font-size: 16px;
                color: var(--acu-text-main);
            }
            .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating .acu-collapsed-text span {
                display: none !important;
            }
            .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating:hover {
                border-color: var(--acu-accent) !important;
                transform: translateY(-1px) scale(1.03);
            }
            .acu-wrapper${R} .acu-nav-container.collapsed.acu-collapse-floating.acu-floating-dragging {
                cursor: grabbing !important;
                transform: scale(0.96);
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

            /* ========== 悬浮数据面板（骰子前端纯色清晰卡片风） ========== */
            .acu-wrapper${R} .acu-data-display {
                position: absolute !important;
                bottom: calc(100% + 10px) !important;
                top: auto !important;
                left: 0 !important;
                right: 0 !important;
                max-height: min(78vh, calc(100dvh - 130px));
                height: auto;
                background: var(--acu-bg-panel) !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 8px !important;
                box-shadow: 0 8px 30px var(--acu-shadow) !important;
                display: none !important;
                flex-direction: column !important;
                z-index: 60 !important;
                overflow: hidden;
                contain: layout style;
            }
            .acu-wrapper${R} .acu-data-display.acu-open-down {
                bottom: auto !important;
                top: calc(100% + 10px) !important;
            }
            .acu-wrapper${R} .acu-data-display.visible {
                display: flex !important;
                animation: acuPanelReveal var(--acu-motion-normal) var(--acu-ease-standard);
            }
            .acu-wrapper${R} .acu-data-display.acu-no-anim {
                animation: none !important;
            }
            @keyframes acuPanelReveal {
                from { opacity: 0; transform: translateY(6px); }
                to { opacity: 1; transform: translateY(0); }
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
            .acu-wrapper${R} button.acu-view-btn.acu-btn-save-mode {
                color: var(--acu-error-text, #ff6b6b) !important;
                background: var(--acu-error-bg) !important;
                border-color: var(--acu-error-text, #ff6b6b) !important;
                animation: acuAlertPulse 1.8s infinite;
            }
            .acu-wrapper${R} .acu-height-control {
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                width: 28px !important;
                height: 28px !important;
                flex: 0 0 28px !important;
                border-radius: 6px !important;
                border: 1px solid transparent !important;
                color: var(--acu-text-sub) !important;
                cursor: ns-resize !important;
                touch-action: none !important;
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
                scrollbar-width: thin;
                scrollbar-color: var(--acu-scrollbar-thumb) var(--acu-scrollbar-track);
                overscroll-behavior: contain;
                -webkit-overflow-scrolling: touch;
            }
            .acu-wrapper${R} .acu-layout-vertical .acu-panel-content,
            .acu-wrapper${R} .acu-panel-content.acu-panel-scroll-y,
            .acu-wrapper${R} .acu-panel-content.acu-option-table-content,
            .acu-wrapper${R} .acu-panel-content:has(> .acu-changes-list),
            .acu-wrapper${R} .acu-panel-content:has(> .acu-spec-timeline-list) {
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
                justify-content: flex-start !important;
                padding-bottom: 6px;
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
                max-height: min(56vh, 520px, calc(100dvh - 180px));
                overflow-y: auto;
                overscroll-behavior-y: contain;
                display: flex !important;
                flex-direction: column !important;
                position: relative !important;
                transition: border-color var(--acu-motion-fast) var(--acu-ease-standard), box-shadow var(--acu-motion-fast) var(--acu-ease-standard), transform var(--acu-motion-fast) var(--acu-ease-standard);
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
                font-size: 14px !important;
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

            /* 卡片内容区：List（单列）与 Grid（双列） */
            .acu-wrapper${R} .acu-card-body,
            .acu-preview-overlay${R} .acu-card-body {
                padding: 6px 12px !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 0 !important;
                font-size: var(--acu-font-size, 13px) !important;
                flex: 1 1 auto !important;
            }
            .acu-wrapper${R} .acu-card-body.view-list .acu-card-row,
            .acu-preview-overlay${R} .acu-card-body.view-list .acu-card-row {
                display: block !important;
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

            .acu-wrapper${R} .acu-card-body.view-grid,
            .acu-preview-overlay${R} .acu-card-body.view-grid {
                display: grid !important;
                grid-template-columns: 1fr 1fr !important;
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
            .acu-highlight-changed {
                color: var(--acu-highlight, var(--acu-hl-diff)) !important;
                background-color: var(--acu-highlight-bg, var(--acu-hl-diff-bg)) !important;
                border-radius: 4px;
                padding: 0 4px;
                font-weight: 700;
                display: inline-block;
                animation: acuPulseHighlight 2s infinite;
            }
            .acu-highlight-changed .acu-badge,
            .acu-highlight-changed .acu-relation-badge {
                border-color: var(--acu-highlight, var(--acu-hl-diff)) !important;
                color: var(--acu-highlight, var(--acu-hl-diff)) !important;
                background: var(--acu-highlight-bg, var(--acu-hl-diff-bg)) !important;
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
                margin-top: 2px;
            }
            ${R} .acu-badge {
                display: inline-flex !important;
                align-items: center !important;
                gap: 4px !important;
                padding: 1px 8px !important;
                border-radius: 12px !important;
                font-size: 0.9em !important;
                font-weight: 500 !important;
                line-height: 1.35 !important;
                vertical-align: middle;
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
                display: inline-block;
                color: var(--acu-text-main);
                font-size: 0.85em;
                background: var(--acu-badge-bg);
                border: 1px solid color-mix(in srgb, var(--acu-border) 80%, transparent);
                padding: 1px 7px;
                border-radius: 8px;
                line-height: 1.35;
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

            /* ========== 通用三列卡槽仪表盘（骰子前端纯色卡片风） ========== */
            ${R} .acu-dashboard-content {
                padding: 12px 14px !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                font-size: var(--acu-dash-font-size, 13px);
            }
            ${R} .acu-dash-grid {
                display: grid !important;
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 12px !important;
                align-items: start;
            }
            ${R} .acu-dash-col {
                display: flex !important;
                flex-direction: column !important;
                gap: 12px !important;
                min-width: 0 !important;
            }
            ${R} .acu-dash-slot-card {
                background: var(--acu-card-bg) !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 8px !important;
                overflow: hidden !important;
                display: flex !important;
                flex-direction: column !important;
                min-width: 0 !important;
                transition: border-color var(--acu-motion-fast) var(--acu-ease-standard);
            }
            ${R} .acu-dash-slot-card:hover {
                border-color: color-mix(in srgb, var(--acu-accent) 55%, var(--acu-border)) !important;
            }
            ${R} .acu-dash-slot-card.is-editing {
                border-style: dashed !important;
                border-color: var(--acu-accent) !important;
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
            ${R} button.acu-dash-tab-jump,
            ${R} button.acu-slot-edit-mini {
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
            ${R} .acu-dash-tab-body {
                padding: 8px 10px !important;
                max-height: 215px;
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
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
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
                font-size: 12px;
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
                min-height: 74px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            ${R} button.acu-slot-add-btn {
                width: 36px !important;
                height: 36px !important;
                border-radius: 50% !important;
                margin: 0 !important;
                padding: 0 !important;
                background: transparent !important;
                border: 1.5px dashed var(--acu-border) !important;
                color: var(--acu-text-sub) !important;
                font-size: 14px !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                box-shadow: none !important;
            }
            ${R} button.acu-slot-add-btn:hover {
                border-color: var(--acu-accent) !important;
                color: var(--acu-accent) !important;
                background: var(--acu-table-hover) !important;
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

            /* ========== 行动选项面板（骰子前端叙事条风） ========== */
            .acu-embedded-options-container${R} {
                width: 100%;
                max-width: 100%;
                margin: 10px 0 4px 0;
                padding: 0;
                clear: both;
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
                inset: 0 !important;
                background: transparent;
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
                overflow: hidden;
                min-width: 165px;
                padding: 4px 0;
            }
            .acu-cell-menu${R} .acu-cell-menu-item {
                padding: 9px 14px;
                cursor: pointer;
                font-size: 13px;
                display: flex;
                gap: 10px;
                align-items: center;
                color: var(--acu-menu-text, var(--acu-text-main)) !important;
                font-weight: 500;
                transition: background-color var(--acu-motion-fast) var(--acu-ease-standard);
            }
            .acu-cell-menu${R} .acu-cell-menu-item i { width: 16px; text-align: center; opacity: 0.85; color: inherit !important; }
            .acu-cell-menu${R} .acu-cell-menu-item:hover { background-color: var(--acu-table-hover); }
            .acu-cell-menu${R} .acu-cell-menu-item.is-disabled { opacity: 0.45; cursor: not-allowed; }
            .acu-cell-menu${R} .acu-cell-menu-item.is-danger { color: var(--acu-error-text, #ff6b6b) !important; }
            .acu-cell-menu${R} .acu-cell-menu-item.is-danger:hover { background-color: var(--acu-error-bg, rgba(231, 76, 60, 0.14)); }
            .acu-cell-menu${R} .acu-cell-menu-item.is-muted { color: var(--acu-text-sub) !important; }
            .acu-cell-menu${R} .acu-cell-menu-sep { height: 1px; background: var(--acu-border); margin: 4px 0; opacity: 0.6; }

            /* ========== 遮罩、编辑弹窗、卡片预览与骰子风格设置面板 ========== */
            .acu-edit-overlay${R},
            .acu-preview-overlay${R} {
                position: fixed !important;
                inset: 0 !important;
                width: 100vw !important;
                height: 100vh !important;
                height: 100dvh !important;
                background: var(--acu-overlay-bg, rgba(0, 0, 0, 0.6)) !important;
                z-index: 31010 !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                padding: 16px !important;
                animation: acuFadeIn 160ms var(--acu-ease-standard);
            }
            @keyframes acuFadeIn { from { opacity: 0; } to { opacity: 1; } }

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
                height: min(84dvh, 620px) !important;
                max-height: min(88dvh, 680px) !important;
                text-align: left !important;
            }

            /* 全新分栏设置工作区（左侧分类导航 + 右侧卡片主工作区，移动端自动切顶部横向胶囊栏） */
            .acu-edit-overlay${R} .acu-settings-workspace {
                flex: 1 1 0% !important;
                min-height: 0 !important;
                max-height: 100% !important;
                display: flex !important;
                flex-direction: row !important;
                align-items: stretch !important;
                overflow: hidden !important;
            }
            .acu-edit-overlay${R} .acu-settings-sidebar {
                flex: 0 0 172px !important;
                width: 172px !important;
                padding: 12px 10px !important;
                background: color-mix(in srgb, var(--acu-table-head) 75%, var(--acu-bg-panel)) !important;
                border-right: 1px solid var(--acu-border) !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 4px !important;
                overflow-y: auto !important;
            }
            .acu-edit-overlay${R} button.acu-settings-nav-item {
                width: 100% !important;
                min-height: 36px !important;
                margin: 0 !important;
                padding: 0 11px !important;
                border: 1px solid transparent !important;
                border-radius: 8px !important;
                background: transparent !important;
                color: var(--acu-text-sub) !important;
                font-size: 13px !important;
                font-weight: 500 !important;
                display: flex !important;
                align-items: center !important;
                justify-content: flex-start !important;
                gap: 9px !important;
                cursor: pointer !important;
                text-align: left !important;
                box-shadow: none !important;
                transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard) !important;
            }
            .acu-edit-overlay${R} button.acu-settings-nav-item i {
                width: 16px !important;
                text-align: center !important;
                font-size: 13px !important;
                opacity: 0.85;
                flex-shrink: 0 !important;
            }
            .acu-edit-overlay${R} button.acu-settings-nav-item:hover {
                background: var(--acu-table-hover) !important;
                color: var(--acu-text-main) !important;
            }
            .acu-edit-overlay${R} button.acu-settings-nav-item.active {
                background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-card-bg)) !important;
                border-color: color-mix(in srgb, var(--acu-accent) 38%, var(--acu-border)) !important;
                color: var(--acu-text-main) !important;
                font-weight: 600 !important;
            }
            .acu-edit-overlay${R} button.acu-settings-nav-item.active i {
                color: var(--acu-accent) !important;
                opacity: 1;
            }
            .acu-edit-overlay${R} .acu-settings-pane {
                flex: 1 1 0% !important;
                height: 100% !important;
                max-height: 100% !important;
                min-width: 0 !important;
                min-height: 0 !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                padding: 16px 20px 20px !important;
                overscroll-behavior: contain;
                -webkit-overflow-scrolling: touch;
                touch-action: pan-y;
            }
            .acu-edit-overlay${R} .acu-settings-panel[hidden] {
                display: none !important;
            }
            .acu-edit-overlay${R} .acu-settings-panel {
                display: flex !important;
                flex-direction: column !important;
                gap: 16px !important;
            }
            .acu-edit-overlay${R} .acu-set-section {
                display: flex !important;
                flex-direction: column !important;
                gap: 8px !important;
            }
            .acu-edit-overlay${R} .acu-set-section-title {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 8px !important;
                font-size: 12px !important;
                font-weight: 700 !important;
                color: var(--acu-text-sub) !important;
                padding: 0 2px !important;
                letter-spacing: 0.02em;
                text-align: left !important;
            }
            .acu-edit-overlay${R} .acu-set-card {
                background: var(--acu-card-bg) !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 10px !important;
                padding: 4px 14px !important;
                display: flex !important;
                flex-direction: column !important;
            }
            .acu-edit-overlay${R} .acu-set-card-padded {
                padding: 12px 14px !important;
                gap: 10px !important;
            }
            .acu-edit-overlay${R} .acu-set-block {
                border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 60%, transparent) !important;
            }
            .acu-edit-overlay${R} .acu-set-block:last-child {
                border-bottom: none !important;
            }
            .acu-edit-overlay${R} .acu-set-block > .acu-setting-row {
                border-bottom: none !important;
            }
            .acu-edit-overlay${R} .acu-set-subpanel {
                margin: 0 0 10px 0 !important;
                padding: 4px 12px !important;
                border-radius: 8px !important;
                border: 1px solid var(--acu-border) !important;
                background: color-mix(in srgb, var(--acu-table-head) 75%, var(--acu-bg-panel)) !important;
                animation: acuSubRowReveal 160ms var(--acu-ease-standard);
            }
            .acu-edit-overlay${R} .acu-set-subpanel[hidden] {
                display: none !important;
            }
            .acu-edit-overlay${R} .acu-set-subpanel .acu-setting-row {
                padding: 7px 0 !important;
                min-height: 36px !important;
                margin: 0 !important;
                background: transparent !important;
                border-left: none !important;
                border-radius: 0 !important;
                border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 48%, transparent) !important;
            }
            .acu-edit-overlay${R} .acu-set-subpanel .acu-setting-row:last-child {
                border-bottom: none !important;
            }
            .acu-edit-overlay${R} .acu-set-subpanel .acu-setting-label {
                font-size: 12.5px !important;
                color: var(--acu-text-sub) !important;
            }
            .acu-edit-overlay${R} .acu-set-subpanel .acu-setting-label::before {
                display: none !important;
            }
            .acu-edit-overlay${R} .acu-set-tools-grid {
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                gap: 10px !important;
            }
            .acu-edit-overlay${R} button.acu-set-tool-card {
                width: 100% !important;
                min-height: 66px !important;
                margin: 0 !important;
                padding: 12px 14px !important;
                background: var(--acu-card-bg) !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 10px !important;
                color: var(--acu-text-main) !important;
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 10px !important;
                cursor: pointer !important;
                text-align: left !important;
                box-shadow: none !important;
                transition: background-color var(--acu-motion-fast) var(--acu-ease-standard), border-color var(--acu-motion-fast) var(--acu-ease-standard), transform var(--acu-motion-fast) var(--acu-ease-standard) !important;
            }
            .acu-edit-overlay${R} button.acu-set-tool-card:hover {
                background: var(--acu-table-hover) !important;
                border-color: var(--acu-accent) !important;
                transform: translateY(-1px);
            }
            .acu-edit-overlay${R} .acu-set-tool-main {
                display: flex !important;
                align-items: center !important;
                gap: 10px !important;
                min-width: 0 !important;
            }
            .acu-edit-overlay${R} .acu-set-tool-icon {
                width: 34px !important;
                height: 34px !important;
                border-radius: 8px !important;
                background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-badge-bg)) !important;
                color: var(--acu-accent) !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                font-size: 14px !important;
                flex-shrink: 0 !important;
            }
            .acu-edit-overlay${R} .acu-set-tool-name {
                font-size: 13px !important;
                font-weight: 600 !important;
                color: var(--acu-text-main) !important;
                text-align: left !important;
            }
            .acu-edit-overlay${R} .acu-set-tool-arrow {
                color: var(--acu-text-sub) !important;
                font-size: 11px !important;
                opacity: 0.7;
                flex-shrink: 0 !important;
            }
            .acu-edit-overlay${R} .acu-set-danger-card {
                border-color: color-mix(in srgb, var(--acu-error-text) 38%, var(--acu-border)) !important;
            }
            .acu-edit-overlay${R} .acu-settings-inline-list {
                max-height: none !important;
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

            .acu-edit-overlay${R} .acu-settings-body {
                flex: 1 1 auto !important;
                min-height: 0 !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                padding: 10px !important;
                overscroll-behavior: contain;
            }
            .acu-edit-overlay${R} .acu-settings-group {
                background: var(--acu-card-bg) !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 8px !important;
                margin-bottom: 8px !important;
                overflow: hidden !important;
            }
            .acu-edit-overlay${R} .acu-settings-group:last-child { margin-bottom: 0 !important; }
            .acu-edit-overlay${R} .acu-settings-group-title {
                display: flex !important;
                align-items: center !important;
                justify-content: flex-start !important;
                gap: 8px !important;
                padding: 11px 13px !important;
                font-size: 13px !important;
                font-weight: 600 !important;
                color: var(--acu-text-main) !important;
                background: var(--acu-table-head) !important;
                cursor: pointer !important;
                user-select: none;
                text-align: left !important;
                transition: background-color var(--acu-motion-fast) var(--acu-ease-standard);
            }
            .acu-edit-overlay${R} .acu-settings-group-title:hover {
                background: var(--acu-table-hover) !important;
            }
            .acu-edit-overlay${R} .acu-settings-group-title-main {
                display: inline-flex !important;
                align-items: center !important;
                justify-content: flex-start !important;
                gap: 8px !important;
                min-width: 0;
                text-align: left !important;
            }
            .acu-edit-overlay${R} .acu-group-chevron {
                font-size: 10px;
                color: var(--acu-text-sub);
                width: 12px;
                text-align: center;
            }
            .acu-edit-overlay${R} .acu-settings-group-body {
                padding: 4px 12px 8px !important;
            }
            .acu-edit-overlay${R} .acu-settings-group.collapsed .acu-settings-group-body {
                display: none !important;
            }

            .acu-edit-overlay${R} .acu-setting-row {
                display: flex !important;
                flex-direction: row !important;
                justify-content: space-between !important;
                align-items: center !important;
                padding: 9px 0 !important;
                border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 62%, transparent) !important;
                gap: 10px !important;
                min-height: 42px;
                text-align: left !important;
            }
            .acu-edit-overlay${R} .acu-setting-row:last-child { border-bottom: none !important; }
            .acu-edit-overlay${R} .acu-setting-row[hidden] { display: none !important; }
            .acu-edit-overlay${R} .acu-setting-row:not(.acu-setting-dependent-row):has(+ .acu-setting-dependent-row:not([hidden])) {
                border-bottom-color: transparent !important;
                padding-bottom: 5px !important;
            }
            @keyframes acuSubRowReveal {
                from { opacity: 0; transform: translateY(-4px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .acu-edit-overlay${R} .acu-setting-dependent-row {
                margin: 0 0 4px 10px !important;
                padding: 6px 10px 6px 12px !important;
                min-height: 36px !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 7px !important;
                background: color-mix(in srgb, var(--acu-table-head) 68%, transparent) !important;
            }
            .acu-edit-overlay${R} .acu-setting-dependent-row:not([hidden]) {
                animation: acuSubRowReveal 160ms var(--acu-ease-standard);
            }
            .acu-edit-overlay${R} .acu-setting-dependent-row:has(+ .acu-setting-row:not(.acu-setting-dependent-row)) {
                margin-bottom: 7px !important;
            }
            .acu-edit-overlay${R} .acu-setting-dependent-row .acu-setting-label {
                display: inline-flex !important;
                align-items: center !important;
                font-size: 12px !important;
                color: var(--acu-text-sub) !important;
                font-weight: 500 !important;
            }
            .acu-edit-overlay${R} .acu-setting-dependent-row .acu-setting-label::before {
                content: '';
                display: inline-block;
                width: 6px;
                height: 6px;
                border-left: 1.5px solid color-mix(in srgb, var(--acu-accent) 68%, var(--acu-text-sub));
                border-bottom: 1.5px solid color-mix(in srgb, var(--acu-accent) 68%, var(--acu-text-sub));
                border-bottom-left-radius: 2px;
                margin-right: 7px;
                transform: translateY(-2px);
                flex-shrink: 0;
            }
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

            /* 骰子前端下拉框 / 分段开关 / 步进器 */
            .acu-edit-overlay${R} select.acu-setting-select {
                padding: 6px 26px 6px 10px !important;
                margin: 0 !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 6px !important;
                background-color: var(--acu-input-bg, var(--acu-btn-bg)) !important;
                color: var(--acu-text-main) !important;
                font-size: 12px !important;
                min-width: 135px !important;
                max-width: 190px !important;
                width: auto !important;
                text-align: left !important;
                text-align-last: left !important;
                cursor: pointer !important;
                -webkit-appearance: none !important;
                appearance: none !important;
                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888' d='M6 8L2 4h8z'/%3E%3C/svg%3E") !important;
                background-repeat: no-repeat !important;
                background-position: right 8px center !important;
            }
            .acu-edit-overlay${R} select.acu-setting-select:focus {
                border-color: var(--acu-accent) !important;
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
                border: 1px solid var(--acu-border) !important;
                border-radius: 7px !important;
                background: var(--acu-input-bg, var(--acu-btn-bg)) !important;
                flex-shrink: 0 !important;
            }
            .acu-edit-overlay${R} button.acu-setting-segmented-option {
                width: auto !important;
                min-width: 0 !important;
                min-height: 26px !important;
                margin: 0 !important;
                padding: 3px 9px !important;
                border: 1px solid transparent !important;
                border-radius: 5px !important;
                background: transparent !important;
                color: var(--acu-text-sub) !important;
                font-size: 12px !important;
                font-weight: 500 !important;
                line-height: 1.2 !important;
                white-space: nowrap !important;
                cursor: pointer !important;
                box-shadow: none !important;
            }
            .acu-edit-overlay${R} button.acu-setting-segmented-option:hover {
                background: var(--acu-table-hover) !important;
                color: var(--acu-text-main) !important;
            }
            .acu-edit-overlay${R} button.acu-setting-segmented-option.active,
            .acu-edit-overlay${R} button.acu-setting-segmented-option.active:hover {
                background: var(--acu-btn-active-bg) !important;
                color: var(--acu-btn-active-text) !important;
                border-color: var(--acu-btn-active-bg) !important;
                font-weight: 600 !important;
            }

            .acu-edit-overlay${R} .acu-stepper {
                display: inline-flex !important;
                align-items: center !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 6px !important;
                overflow: hidden !important;
                background: var(--acu-input-bg) !important;
                flex-shrink: 0 !important;
            }
            .acu-edit-overlay${R} button.acu-stepper-btn {
                width: 32px !important;
                height: 30px !important;
                margin: 0 !important;
                padding: 0 !important;
                border: none !important;
                background: transparent !important;
                color: var(--acu-text-sub) !important;
                font-size: 11px !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                box-shadow: none !important;
            }
            .acu-edit-overlay${R} button.acu-stepper-btn:hover {
                background: var(--acu-table-hover) !important;
                color: var(--acu-accent) !important;
            }
            .acu-edit-overlay${R} .acu-stepper-value {
                min-width: 52px;
                height: 30px;
                line-height: 30px;
                text-align: center;
                font-size: 12.5px;
                font-weight: 600;
                color: var(--acu-text-main);
                border-left: 1px solid var(--acu-border);
                border-right: 1px solid var(--acu-border);
            }

            /* 颜色圆点 */
            .acu-edit-overlay${R} .acu-color-row {
                display: flex;
                gap: 6px;
                align-items: center;
                flex-wrap: wrap;
            }
            .acu-edit-overlay${R} .acu-color-circle,
            .acu-edit-overlay${R} .acu-custom-color-btn {
                width: 20px;
                height: 20px;
                border-radius: 50%;
                cursor: pointer;
                border: 2px solid transparent;
                position: relative;
                flex-shrink: 0;
                overflow: hidden;
            }
            .acu-edit-overlay${R} .acu-color-circle.selected,
            .acu-edit-overlay${R} .acu-custom-color-btn.selected {
                border-color: var(--acu-text-main);
                transform: scale(1.14);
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
            .acu-wrapper${R} button.acu-opt-btn.acu-option-table-row.acu-highlight-changed {
                border-color: var(--acu-highlight) !important;
                background: var(--acu-highlight-bg) !important;
                color: var(--acu-text-main) !important;
                font-weight: 500 !important;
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

            /* ========== 独立表格特化视图（时间线 / 清单 / 人物档案 / 物品图鉴） ========== */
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

            /* 1. 纪要时间线 */
            .acu-wrapper${R} .acu-spec-timeline-list {
                display: flex;
                flex-direction: column;
                gap: 10px;
                width: 100%;
                padding: 2px 0;
            }
            .acu-wrapper${R} .acu-spec-tl-item {
                display: flex;
                align-items: stretch;
                gap: 10px;
                width: 100%;
            }
            .acu-wrapper${R} .acu-spec-tl-rail {
                position: relative;
                flex: 0 0 18px;
                display: flex;
                justify-content: center;
                padding-top: 14px;
            }
            .acu-wrapper${R} .acu-spec-tl-rail::before {
                content: '';
                position: absolute;
                top: 0;
                bottom: -10px;
                left: 50%;
                width: 2px;
                transform: translateX(-50%);
                background: var(--acu-border);
            }
            .acu-wrapper${R} .acu-spec-tl-item:last-child .acu-spec-tl-rail::before {
                bottom: 14px;
            }
            .acu-wrapper${R} .acu-spec-tl-dot {
                position: relative;
                z-index: 1;
                width: 10px;
                height: 10px;
                border-radius: 50%;
                background: var(--acu-accent);
                border: 2px solid var(--acu-bg-panel);
                box-shadow: 0 0 0 2px var(--acu-border);
            }
            .acu-wrapper${R} .acu-spec-tl-dot.is-new {
                background: var(--acu-highlight);
                box-shadow: 0 0 0 3px var(--acu-highlight-bg);
            }
            .acu-wrapper${R} .acu-spec-tl-card {
                flex: 1 1 auto !important;
                width: auto !important;
                min-width: 0 !important;
                max-width: 100% !important;
                padding: 10px 12px !important;
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            .acu-wrapper${R} .acu-spec-tl-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
            }
            .acu-wrapper${R} .acu-spec-meta-row {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 5px;
                min-width: 0;
            }
            .acu-wrapper${R} .acu-spec-tl-headline {
                font-size: calc(var(--acu-font-size, 13px) + 0.5px);
                font-weight: 700;
                color: var(--acu-title-color, var(--acu-text-main));
                cursor: pointer;
                line-height: 1.4;
                word-break: break-word;
            }
            .acu-wrapper${R} .acu-spec-tl-body {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            .acu-wrapper${R} .acu-spec-tl-body-block {
                font-size: var(--acu-font-size, 13px);
                line-height: 1.55;
                color: var(--acu-text-main);
                cursor: pointer;
                padding: 2px 4px;
                border-radius: 5px;
                word-break: break-word;
                white-space: pre-wrap;
            }
            .acu-wrapper${R} .acu-spec-tl-body-block:hover {
                background: var(--acu-table-hover);
            }
            .acu-wrapper${R} .acu-spec-inline-label {
                color: var(--acu-text-sub);
                font-weight: 600;
                font-size: 12px;
            }
            .acu-wrapper${R} .acu-spec-tl-quote {
                display: flex;
                align-items: flex-start;
                gap: 7px;
                padding: 6px 9px;
                border: 1px solid var(--acu-border);
                border-radius: 6px;
                background: var(--acu-opt-bg, var(--acu-badge-bg));
                color: var(--acu-text-sub);
                font-size: 12px;
                line-height: 1.5;
                cursor: pointer;
                word-break: break-word;
            }
            .acu-wrapper${R} .acu-spec-tl-quote i {
                color: var(--acu-accent);
                opacity: 0.75;
                margin-top: 2px;
                flex-shrink: 0;
            }

            /* 2. 任务备忘清单 */
            .acu-wrapper${R} .acu-spec-task-card.is-done {
                opacity: 0.78;
            }
            .acu-wrapper${R} .acu-spec-task-header {
                justify-content: flex-start !important;
                gap: 7px !important;
            }
            .acu-wrapper${R} .acu-spec-task-icon {
                color: var(--acu-accent);
                font-size: 13px;
                flex-shrink: 0;
            }
            .acu-wrapper${R} .acu-spec-task-icon.is-done {
                color: var(--acu-success-text, #4cd964);
            }

            /* 3. 人物档案卡 */
            .acu-wrapper${R} .acu-spec-char-header {
                justify-content: flex-start !important;
                gap: 8px !important;
            }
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

            /* 4. 物品图鉴格 */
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
            /* 设置右侧面板内的列表不再单独形成嵌套滚动容器，确保鼠标悬停任意行时滚轮均直达 .acu-settings-pane */
            .acu-edit-overlay${R} .acu-settings-pane .acu-table-manager-list,
            .acu-edit-overlay${R} .acu-settings-pane .acu-settings-inline-list,
            .acu-edit-overlay${R} .acu-settings-pane .acu-spec-override-list {
                max-height: none !important;
                height: auto !important;
                overflow: visible !important;
                overflow-x: visible !important;
                overflow-y: visible !important;
                overscroll-behavior: auto !important;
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
            .acu-edit-overlay${R} .acu-settings-actions-row {
                display: flex;
                gap: 8px;
                margin-top: 8px;
            }
            .acu-edit-overlay${R} button.acu-btn-block {
                flex: 1 1 0%;
                width: auto !important;
                margin: 0 !important;
                padding: 8px 10px !important;
                background: var(--acu-btn-bg) !important;
                color: var(--acu-text-main) !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 6px !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 6px !important;
                font-weight: 600 !important;
                font-size: 12px !important;
                box-shadow: none !important;
            }
            .acu-edit-overlay${R} button.acu-btn-block:hover {
                background: var(--acu-btn-hover) !important;
                border-color: var(--acu-accent) !important;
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
                min-height: 200px;
                max-height: 55vh;
                padding: 10px !important;
                border: 1px solid var(--acu-border) !important;
                background: var(--acu-input-bg) !important;
                color: var(--acu-text-main) !important;
                border-radius: 6px !important;
                resize: vertical;
                font-size: 13.5px !important;
                line-height: 1.5 !important;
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

            /* 变更审核面板（按行聚合 + 清爽双行 Diff + 无粗左描边） */
            ${R} .acu-changes-filter-bar {
                align-items: center !important;
            }
            ${R} .acu-change-filter-sep {
                display: inline-block;
                width: 1px;
                height: 16px;
                background: var(--acu-border);
                margin: 0 2px;
                flex-shrink: 0;
            }
            ${R} button.acu-change-approve-pill {
                margin-left: auto !important;
                width: auto !important;
                height: 26px !important;
                padding: 0 10px !important;
                border: 1px solid color-mix(in srgb, var(--acu-accent) 45%, var(--acu-border)) !important;
                border-radius: 999px !important;
                background: color-mix(in srgb, var(--acu-accent) 16%, var(--acu-btn-bg)) !important;
                color: var(--acu-text-main) !important;
                font-size: 11.5px !important;
                font-weight: 600 !important;
                display: inline-flex !important;
                align-items: center !important;
                gap: 5px !important;
                cursor: pointer !important;
                flex-shrink: 0 !important;
                box-shadow: none !important;
            }
            ${R} button.acu-change-approve-pill:hover {
                background: var(--acu-btn-active-bg) !important;
                color: var(--acu-btn-active-text) !important;
                border-color: var(--acu-btn-active-bg) !important;
            }
            ${R} .acu-changes-list {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            ${R} .acu-change-item {
                background: var(--acu-card-bg);
                border: 1px solid var(--acu-border);
                border-radius: 8px;
                overflow: hidden;
            }
            ${R} .acu-change-item-head {
                display: flex;
                align-items: center;
                flex-wrap: wrap;
                gap: 7px;
                padding: 8px 10px;
                background: var(--acu-table-head);
                border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 70%, transparent);
            }
            ${R} .acu-change-type-badge {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 2px 7px;
                border-radius: 4px;
                font-size: 11px;
                font-weight: 600;
                flex-shrink: 0;
            }
            ${R} .acu-change-type-badge.is-add { background: var(--acu-success-bg); color: var(--acu-success-text); }
            ${R} .acu-change-type-badge.is-mod { background: var(--acu-warning-bg); color: var(--acu-warning-text); }
            ${R} .acu-change-type-badge.is-del { background: var(--acu-error-bg); color: var(--acu-error-text); }
            ${R} .acu-change-table-chip,
            ${R} .acu-change-count-pill {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 2px 7px;
                border-radius: 999px;
                background: var(--acu-badge-bg);
                color: var(--acu-text-sub);
                font-size: 11px;
                flex-shrink: 0;
            }
            ${R} .acu-change-count-pill {
                color: var(--acu-accent);
                font-weight: 600;
            }
            ${R} .acu-change-row-title {
                flex: 1 1 120px;
                min-width: 0;
                font-size: 12.5px;
                font-weight: 600;
                color: var(--acu-text-main);
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                text-align: left;
            }
            ${R} .acu-change-item-actions {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                margin-left: auto;
                flex-shrink: 0;
            }
            ${R} button.acu-change-revert-btn,
            ${R} button.acu-change-revert-group-btn {
                width: auto !important;
                height: 24px !important;
                margin: 0 !important;
                padding: 0 8px !important;
                border: 1px solid var(--acu-border) !important;
                border-radius: 5px !important;
                background: var(--acu-btn-bg) !important;
                color: var(--acu-text-main) !important;
                font-size: 11.5px !important;
                display: inline-flex !important;
                align-items: center !important;
                gap: 4px !important;
                cursor: pointer !important;
                box-shadow: none !important;
                flex-shrink: 0 !important;
            }
            ${R} button.acu-change-revert-mini {
                height: 22px !important;
                padding: 0 7px !important;
                font-size: 11px !important;
            }
            ${R} button.acu-change-revert-btn:hover,
            ${R} button.acu-change-revert-group-btn:hover {
                border-color: var(--acu-accent) !important;
                color: var(--acu-accent) !important;
                background: var(--acu-btn-hover) !important;
            }
            ${R} .acu-change-item-body {
                padding: 8px 10px;
                display: flex;
                flex-direction: column;
                gap: 8px;
                text-align: left;
            }
            ${R} .acu-change-field-block {
                display: flex;
                flex-direction: column;
                gap: 4px;
                padding-bottom: 8px;
                border-bottom: 1px solid color-mix(in srgb, var(--acu-border) 50%, transparent);
            }
            ${R} .acu-change-field-block:last-child {
                padding-bottom: 0;
                border-bottom: none;
            }
            ${R} .acu-change-field-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
            }
            ${R} .acu-change-diff-stack {
                display: flex;
                flex-direction: column;
                gap: 3px;
            }
            ${R} .acu-change-diff-line {
                display: flex;
                align-items: flex-start;
                gap: 6px;
                padding: 4px 8px;
                border-radius: 5px;
                font-size: 12px;
                line-height: 1.45;
                word-break: break-word;
            }
            ${R} .acu-change-diff-line.is-old {
                background: color-mix(in srgb, var(--acu-error-bg) 70%, transparent);
                color: var(--acu-error-text);
            }
            ${R} .acu-change-diff-line.is-new {
                background: color-mix(in srgb, var(--acu-success-bg) 70%, transparent);
                color: var(--acu-success-text);
            }
            ${R} .acu-change-diff-sign {
                flex: 0 0 12px;
                font-weight: 700;
                text-align: center;
                user-select: none;
                opacity: 0.85;
            }
            ${R} .acu-change-diff-text {
                flex: 1 1 auto;
                min-width: 0;
            }
            ${R} .acu-change-kv-line {
                display: flex;
                align-items: flex-start;
                gap: 8px;
                font-size: 12px;
                line-height: 1.45;
            }
            ${R} .acu-change-field-name {
                flex: 0 0 auto;
                min-width: 56px;
                max-width: 140px;
                color: var(--acu-text-sub);
                font-size: 12px;
                font-weight: 600;
            }
            ${R} .acu-change-kv-text {
                flex: 1 1 auto;
                min-width: 0;
                color: var(--acu-text-main);
                word-break: break-word;
            }

            /* 自定义背景主题编辑器 + 自定义表格特化编辑器 */
            .acu-edit-overlay${R} .acu-theme-row-actions {
                display: inline-flex !important;
                align-items: center !important;
                gap: 6px !important;
                flex-shrink: 0 !important;
            }
            .acu-edit-overlay${R} .acu-spec-section-actions {
                display: inline-flex !important;
                align-items: center !important;
                flex-wrap: wrap !important;
                gap: 6px !important;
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
            .acu-edit-overlay${R} .acu-edit-dialog.acu-spec-editor-dialog {
                width: min(94vw, 540px) !important;
                max-width: min(94vw, 540px) !important;
                max-height: min(88dvh, 660px) !important;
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

            /* ========== 平板与手机端响应式适配 ========== */
            @media (max-width: 768px) {
                .acu-wrapper${R} button.acu-nav-btn {
                    padding: 4px !important;
                    font-size: 11.5px !important;
                }
                .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right:not(.collapsed) button.acu-nav-btn {
                    padding: 0 9px !important;
                }
                .acu-wrapper${R} .acu-nav-container.acu-actions-bottom-right.acu-nav-aligned:not(.collapsed) .acu-nav-actions-area {
                    grid-column: 1 / -1 !important;
                    justify-self: end !important;
                }
                ${R} .acu-dash-grid {
                    grid-template-columns: 1fr !important;
                }
                .acu-wrapper${R} input.acu-search-input {
                    width: 96px !important;
                }
                .acu-wrapper${R} input.acu-search-input:focus {
                    width: 130px !important;
                }
                .acu-edit-overlay${R} .acu-edit-dialog.acu-settings-dialog {
                    width: 96vw !important;
                    max-width: 96vw !important;
                    height: 88dvh !important;
                    max-height: 88dvh !important;
                }
                .acu-edit-overlay${R} .acu-settings-workspace {
                    flex-direction: column !important;
                }
                .acu-edit-overlay${R} .acu-settings-sidebar {
                    flex: 0 0 auto !important;
                    width: 100% !important;
                    flex-direction: row !important;
                    overflow-x: auto !important;
                    overflow-y: hidden !important;
                    scroll-snap-type: x proximity;
                    -webkit-overflow-scrolling: touch;
                    border-right: none !important;
                    border-bottom: 1px solid var(--acu-border) !important;
                    padding: 8px 10px !important;
                    gap: 6px !important;
                }
                .acu-edit-overlay${R} button.acu-settings-nav-item {
                    width: auto !important;
                    min-height: 34px !important;
                    padding: 0 12px !important;
                    white-space: nowrap !important;
                    flex-shrink: 0 !important;
                    scroll-snap-align: start;
                }
                .acu-edit-overlay${R} .acu-settings-pane {
                    padding: 12px 14px 18px !important;
                }
                .acu-edit-overlay${R} .acu-set-tools-grid {
                    grid-template-columns: 1fr !important;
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

            /* 手机端全屏设置工作区与触控防挤压适配（≤640px） */
            @media (max-width: 640px) {
                .acu-edit-overlay${R} {
                    padding: 0 !important;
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
                .acu-edit-overlay${R} .acu-settings-pane {
                    padding: 12px 12px max(24px, env(safe-area-inset-bottom)) !important;
                }
                .acu-edit-overlay${R} .acu-dialog-btns {
                    padding-bottom: max(12px, env(safe-area-inset-bottom)) !important;
                }
                .acu-edit-overlay${R} .acu-set-card {
                    padding: 4px 12px !important;
                }
                .acu-edit-overlay${R} .acu-setting-row {
                    flex-wrap: wrap !important;
                    row-gap: 8px !important;
                    column-gap: 10px !important;
                    padding: 10px 0 !important;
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
                .acu-edit-overlay${R} .acu-spec-rule-head {
                    flex-wrap: wrap !important;
                    row-gap: 6px !important;
                }
                .acu-edit-overlay${R} .acu-spec-override-row {
                    flex-direction: column !important;
                    align-items: stretch !important;
                    gap: 6px !important;
                    padding: 8px !important;
                }
                .acu-edit-overlay${R} select.acu-setting-select.acu-spec-table-select {
                    width: 100% !important;
                    max-width: 100% !important;
                }
                .acu-edit-overlay${R} .acu-settings-actions-row {
                    flex-direction: column !important;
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

    function installMainStyles() {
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

    function uninstallAllStyles() {
        const doc = getHostDocument();
        if (!doc) return;
        Object.values(STYLE_IDS).forEach(id => {
            const el = doc.getElementById(id);
            if (el) el.remove();
        });
        applyDatabaseToastMute({ dbToastEnabled: true });
        const v2Root = doc.getElementById('acu-app-v2');
        if (v2Root) v2Root.style.removeProperty('color-scheme');
    }

    Object.assign(exports, { STYLE_IDS, buildCssVarsObject, cssVarsToInlineStyle, resolveEffectiveDbThemeId, softenBubbleAccentColor, buildNoticeBubbleAppearance, syncDatabaseNoticeBubble, discoverNoticeBubbleWhiteBevelSelectors, discoverNoticeBubbleDotSelectors, buildDatabaseThemeCss, applyDatabaseToastMute, injectDatabaseStyles, applyConfigStyles, buildMainStylesText, installMainStyles, uninstallAllStyles });
  },
  './changesPanel.js': function (exports, __require) {
    /**
     * 变更审核面板（更新审核）：
     * 1. 基于当前快照与最新表数据，按稳定 row_id 精确列出：新增行、修改单元格（旧值 → 新值）与删除行
     * 2. 同行多处修改自动聚合成单张卡片（按表分组、支持按表筛选 + 类型筛选 + 搜索），告别重复标题刷屏
     * 3. 支持清爽的双行 Diff 展示、单字段精确还原、整行一键还原、跳转定位到源表、全部通过
     * 4. 还原操作严格走 2.2+ 增量 CRUD 且遵守表锁（零 importTableAsJson 危险降级）
     */

    const { TAB_CHANGES } = __require('./constants.js');
    const { crudService, isCellLocked, isRowDeleteBlockedByLock } = __require('./data.js');
    const { escapeAttr, escapeHtml, escapeHtmlWithLineBreaks, getIconForTableName, normalizeCellValue, } = __require('./utils.js');

    function getRowTitleFromArray(rowArr, headers) {
        if (!Array.isArray(rowArr)) return '未命名';
        for (let c = 1; c < rowArr.length; c++) {
            const val = normalizeCellValue(rowArr[c]).trim();
            if (val && val !== 'auto_merged') {
                return val.length > 48 ? `${val.slice(0, 48)}…` : val;
            }
        }
        const firstHeader = Array.isArray(headers) ? normalizeCellValue(headers[1]).trim() : '';
        return firstHeader || '未命名';
    }

    function buildRowMapById(content) {
        const map = new Map();
        if (!Array.isArray(content) || content.length <= 1) return map;
        for (let r = 1; r < content.length; r++) {
            const row = content[r];
            if (!Array.isArray(row)) continue;
            const rowId = row[0] !== null && row[0] !== undefined && String(row[0]) !== ''
                ? String(row[0])
                : `__idx_${r - 1}`;
            map.set(rowId, { row, dataRowIdx: r - 1 });
        }
        return map;
    }

    /**
     * 计算详细变更列表（用于「更新审核」面板与导航角标计数）
     */
    function collectDetailedChanges(prevRaw, currRaw) {
        const changes = [];
        if (!prevRaw || !currRaw || typeof currRaw !== 'object') return changes;

        const allSheetKeys = new Set([
            ...Object.keys(currRaw).filter(k => k.startsWith('sheet_')),
            ...Object.keys(prevRaw).filter(k => k.startsWith('sheet_')),
        ]);

        for (const sheetKey of allSheetKeys) {
            const currSheet = currRaw[sheetKey];
            const prevSheet = prevRaw[sheetKey];
            const currContent = Array.isArray(currSheet?.content) ? currSheet.content : null;
            const prevContent = Array.isArray(prevSheet?.content) ? prevSheet.content : null;
            if (!currContent && !prevContent) continue;

            const headers = (currContent && currContent[0]) || (prevContent && prevContent[0]) || [];
            const tableName = String(currSheet?.name || prevSheet?.name || sheetKey);
            const prevMap = buildRowMapById(prevContent);
            const currMap = buildRowMapById(currContent);

            // 新增行 & 单元格修改
            for (const [rowId, { row: currRow, dataRowIdx }] of currMap.entries()) {
                const title = getRowTitleFromArray(currRow, headers);
                if (!prevMap.has(rowId)) {
                    const fields = [];
                    for (let c = 1; c < currRow.length; c++) {
                        const val = normalizeCellValue(currRow[c]).trim();
                        if (!val || val === 'auto_merged') continue;
                        fields.push({
                            colIdx: c,
                            header: normalizeCellValue(headers[c]) || `列${c}`,
                            value: normalizeCellValue(currRow[c]),
                        });
                    }
                    changes.push({
                        id: `add::${sheetKey}::${rowId}`,
                        type: 'row_added',
                        sheetKey,
                        tableName,
                        rowId,
                        dataRowIdx,
                        title,
                        fields,
                    });
                    continue;
                }

                const prevRow = prevMap.get(rowId).row;
                const maxCols = Math.max(currRow.length, prevRow.length);
                for (let c = 1; c < maxCols; c++) {
                    const oldVal = normalizeCellValue(prevRow[c]);
                    const newVal = normalizeCellValue(currRow[c]);
                    if (oldVal !== newVal) {
                        changes.push({
                            id: `mod::${sheetKey}::${rowId}::${c}`,
                            type: 'cell_modified',
                            sheetKey,
                            tableName,
                            rowId,
                            dataRowIdx,
                            colIdx: c,
                            header: normalizeCellValue(headers[c]) || `列${c}`,
                            title,
                            oldValue: oldVal,
                            newValue: newVal,
                        });
                    }
                }
            }

            // 删除行
            for (const [rowId, { row: prevRow, dataRowIdx }] of prevMap.entries()) {
                if (currMap.has(rowId)) continue;
                const title = getRowTitleFromArray(prevRow, headers);
                const rowObj = {};
                const fields = [];
                for (let c = 1; c < prevRow.length; c++) {
                    const h = normalizeCellValue(headers[c]).trim();
                    const val = normalizeCellValue(prevRow[c]);
                    if (h) rowObj[h] = val;
                    if (val.trim() && val.trim() !== 'auto_merged') {
                        fields.push({ colIdx: c, header: h || `列${c}`, value: val });
                    }
                }
                changes.push({
                    id: `del::${sheetKey}::${rowId}`,
                    type: 'row_deleted',
                    sheetKey,
                    tableName,
                    rowId,
                    dataRowIdx,
                    title,
                    rowObj,
                    fields,
                });
            }
        }

        return changes;
    }

    /**
     * 还原单条变更（严格遵循 2.2+ 表锁与增量 CRUD）
     */
    async function revertSingleChange(api, change, tablesByKey) {
        if (!api || !change) return { ok: false, message: '缺少数据库 API 或变更对象' };
        const table = tablesByKey?.[change.sheetKey] || null;

        if (change.type === 'cell_modified') {
            if (!table) return { ok: false, message: '目标表格不存在' };
            const row = table.rows.find(r => String(r.rowId) === String(change.rowId));
            if (!row) return { ok: false, message: '目标行已不存在' };
            if (isCellLocked(table, row.dataRowIdx, change.colIdx)) {
                return { ok: false, message: '该单元格已锁定，无法还原' };
            }
            return crudService.updateCell(api, {
                table,
                tableName: change.tableName,
                dataRowIdx: row.dataRowIdx,
                contentColIdx: change.colIdx,
                headerName: change.header,
                newValue: change.oldValue,
            });
        }

        if (change.type === 'row_added') {
            if (!table) return { ok: false, message: '目标表格不存在' };
            const row = table.rows.find(r => String(r.rowId) === String(change.rowId));
            if (!row) return { ok: false, message: '该新增行已不存在' };
            if (isRowDeleteBlockedByLock(table, row.dataRowIdx)) {
                return { ok: false, message: '该行已锁定，无法撤回新增' };
            }
            const res = await crudService.batchDeleteRows(api, [{
                sheetKey: change.sheetKey,
                tableName: change.tableName,
                rowId: change.rowId,
            }]);
            return res.deleted > 0
                ? { ok: true }
                : { ok: false, message: res.message || '撤回新增行失败' };
        }

        if (change.type === 'row_deleted') {
            return crudService.insertRow(api, {
                tableName: change.tableName,
                dataObj: change.rowObj || {},
            });
        }

        return { ok: false, message: '未知变更类型' };
    }

    /**
     * 批量还原同一行内的多条字段修改（严格遵守锁检查）
     */
    async function revertChangeBatch(api, changes, tablesByKey) {
        const list = Array.isArray(changes) ? changes : [];
        let reverted = 0;
        let skipped = 0;
        let lastError = '';
        for (const item of list) {
            const res = await revertSingleChange(api, item, tablesByKey);
            if (res.ok) reverted++;
            else {
                skipped++;
                if (res.message) lastError = res.message;
            }
        }
        return {
            ok: reverted > 0,
            reverted,
            skipped,
            message: lastError,
        };
    }

    function groupChangesByRow(filteredChanges) {
        const groups = [];
        const modGroupMap = new Map();

        for (const c of filteredChanges) {
            if (c.type === 'cell_modified') {
                const gKey = `${c.sheetKey}::${c.rowId}`;
                let grp = modGroupMap.get(gKey);
                if (!grp) {
                    grp = {
                        kind: 'cell_modified',
                        sheetKey: c.sheetKey,
                        tableName: c.tableName,
                        rowId: c.rowId,
                        title: c.title,
                        items: [],
                    };
                    modGroupMap.set(gKey, grp);
                    groups.push(grp);
                }
                grp.items.push(c);
            } else {
                groups.push({
                    kind: c.type,
                    sheetKey: c.sheetKey,
                    tableName: c.tableName,
                    rowId: c.rowId,
                    title: c.title,
                    items: [c],
                });
            }
        }
        return groups;
    }

    function renderChangesPanelHtml(
        changes,
        {
            filterType = 'all',
            filterTable = '',
            searchTerm = '',
        } = {}
    ) {
        const all = Array.isArray(changes) ? changes : [];
        const countAdd = all.filter(c => c.type === 'row_added').length;
        const countMod = all.filter(c => c.type === 'cell_modified').length;
        const countDel = all.filter(c => c.type === 'row_deleted').length;
        const normalizedSearch = String(searchTerm || '').trim().toLowerCase();

        const tableCounts = new Map();
        for (const c of all) {
            const tn = String(c.tableName || '');
            if (!tn) continue;
            tableCounts.set(tn, (tableCounts.get(tn) || 0) + 1);
        }
        const activeTableFilter = filterTable && tableCounts.has(filterTable) ? filterTable : '';

        const filtered = all.filter(c => {
            if (filterType !== 'all' && c.type !== filterType) return false;
            if (activeTableFilter && c.tableName !== activeTableFilter) return false;
            if (!normalizedSearch) return true;
            const hay = [
                c.tableName,
                c.title,
                c.header || '',
                c.oldValue || '',
                c.newValue || '',
                ...(c.fields || []).map(f => `${f.header} ${f.value}`),
            ].join(' ').toLowerCase();
            return hay.includes(normalizedSearch);
        });

        const grouped = groupChangesByRow(filtered);

        const tableChipsHtml = tableCounts.size > 1
            ? `
                <span class="acu-change-filter-sep"></span>
                <button type="button" class="acu-fav-filter-chip ${!activeTableFilter ? 'active' : ''}" data-change-table="">全部表</button>
                ${[...tableCounts.entries()].map(([tName, cnt]) => `
                    <button type="button" class="acu-fav-filter-chip ${activeTableFilter === tName ? 'active' : ''}" data-change-table="${escapeAttr(tName)}">
                        <i class="fa-solid ${escapeAttr(getIconForTableName(tName))}"></i> ${escapeHtml(tName)} (${cnt})
                    </button>
                `).join('')}
            `
            : '';

        const filterBarHtml = `
            <div class="acu-fav-tag-bar acu-changes-filter-bar">
                <button type="button" class="acu-fav-filter-chip ${filterType === 'all' ? 'active' : ''}" data-change-filter="all">全部 (${all.length})</button>
                ${countAdd > 0 || filterType === 'row_added' ? `<button type="button" class="acu-fav-filter-chip ${filterType === 'row_added' ? 'active' : ''}" data-change-filter="row_added">新增 (${countAdd})</button>` : ''}
                ${countMod > 0 || filterType === 'cell_modified' ? `<button type="button" class="acu-fav-filter-chip ${filterType === 'cell_modified' ? 'active' : ''}" data-change-filter="cell_modified">修改 (${countMod})</button>` : ''}
                ${countDel > 0 || filterType === 'row_deleted' ? `<button type="button" class="acu-fav-filter-chip ${filterType === 'row_deleted' ? 'active' : ''}" data-change-filter="row_deleted">删除 (${countDel})</button>` : ''}
                ${tableChipsHtml}
                ${all.length > 0 ? `
                    <button type="button" class="acu-change-approve-pill" id="acu-btn-approve-all-changes" title="确认全部变更并刷新基准快照">
                        <i class="fa-solid fa-check-double"></i> 全部通过
                    </button>
                ` : ''}
            </div>
        `;

        const listHtml = grouped.length > 0
            ? grouped.map(group => {
                const typeMeta = group.kind === 'row_added'
                    ? { label: '新增行', cls: 'is-add', icon: 'fa-plus' }
                    : (group.kind === 'row_deleted'
                        ? { label: '已删除', cls: 'is-del', icon: 'fa-trash-can' }
                        : { label: '已修改', cls: 'is-mod', icon: 'fa-pen' });
                const tIcon = getIconForTableName(group.tableName);
                const firstItem = group.items[0];
                const isMultiFieldMod = group.kind === 'cell_modified' && group.items.length > 1;

                let detailHtml = '';
                if (group.kind === 'cell_modified') {
                    detailHtml = group.items.map(c => `
                        <div class="acu-change-field-block" data-change-id="${escapeAttr(c.id)}">
                            <div class="acu-change-field-head">
                                <span class="acu-change-field-name">${escapeHtml(c.header)}</span>
                                <button type="button" class="acu-change-revert-btn acu-change-revert-mini" data-change-id="${escapeAttr(c.id)}" title="还原「${escapeAttr(c.header)}」">
                                    <i class="fa-solid fa-rotate-left"></i> 还原
                                </button>
                            </div>
                            <div class="acu-change-diff-stack">
                                <div class="acu-change-diff-line is-old">
                                    <span class="acu-change-diff-sign">−</span>
                                    <span class="acu-change-diff-text">${escapeHtmlWithLineBreaks(c.oldValue || '（空）')}</span>
                                </div>
                                <div class="acu-change-diff-line is-new">
                                    <span class="acu-change-diff-sign">+</span>
                                    <span class="acu-change-diff-text">${escapeHtmlWithLineBreaks(c.newValue || '（空）')}</span>
                                </div>
                            </div>
                        </div>
                    `).join('');
                } else {
                    detailHtml = (firstItem.fields || []).slice(0, 8).map(f => `
                        <div class="acu-change-kv-line">
                            <span class="acu-change-field-name">${escapeHtml(f.header)}</span>
                            <span class="acu-change-kv-text">${escapeHtmlWithLineBreaks(f.value)}</span>
                        </div>
                    `).join('') || '<div class="acu-empty-hint">无字段内容</div>';
                }

                const headRevertBtn = isMultiFieldMod
                    ? `<button type="button" class="acu-change-revert-group-btn" data-change-ids="${escapeAttr(group.items.map(i => i.id).join('||'))}" title="还原此行全部 ${group.items.length} 处修改"><i class="fa-solid fa-rotate-left"></i> 整行还原</button>`
                    : (group.kind !== 'cell_modified'
                        ? `<button type="button" class="acu-change-revert-btn" data-change-id="${escapeAttr(firstItem.id)}" title="撤销/还原此条变更"><i class="fa-solid fa-rotate-left"></i> 还原</button>`
                        : '');

                return `
                    <div class="acu-change-item ${typeMeta.cls}" data-change-id="${escapeAttr(firstItem.id)}">
                        <div class="acu-change-item-head">
                            <span class="acu-change-type-badge ${typeMeta.cls}">
                                <i class="fa-solid ${typeMeta.icon}"></i> ${typeMeta.label}
                            </span>
                            <span class="acu-change-table-chip">
                                <i class="fa-solid ${escapeAttr(tIcon)}"></i> ${escapeHtml(group.tableName)}
                            </span>
                            <span class="acu-change-row-title" title="${escapeAttr(group.title)}">${escapeHtml(group.title)}</span>
                            ${isMultiFieldMod ? `<span class="acu-change-count-pill">${group.items.length} 处字段</span>` : ''}
                            <div class="acu-change-item-actions">
                                <button type="button" class="acu-fav-mini-btn acu-dash-table-link" data-table="${escapeAttr(group.tableName)}" title="定位到「${escapeAttr(group.tableName)}」">
                                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                                </button>
                                ${headRevertBtn}
                            </div>
                        </div>
                        <div class="acu-change-item-body">${detailHtml}</div>
                    </div>
                `;
            }).join('')
            : `
                <div class="acu-empty-state">
                    <i class="fa-solid fa-circle-check"></i>
                    <span>${all.length === 0 ? '当前暂无未审核的表格变更' : '没有符合当前筛选条件的变更条目'}</span>
                </div>
            `;

        return `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <div class="acu-title-main">
                        <i class="fa-solid fa-code-compare"></i>
                        <span class="acu-title-text">更新审核</span>
                    </div>
                    <div class="acu-title-sub">共 ${all.length} 处变更（${grouped.length} 条记录 · 新增 ${countAdd} / 修改 ${countMod} / 删除 ${countDel}）</div>
                </div>
                <div class="acu-header-actions acu-table-header-actions">
                    <div class="acu-table-action-set">
                        <div class="acu-search-wrapper">
                            <i class="fa-solid fa-search acu-search-icon"></i>
                            <input type="text" class="acu-search-input" id="acu-changes-search-input" placeholder="筛选变更..." value="${escapeAttr(searchTerm || '')}" />
                        </div>
                    </div>
                    <div class="acu-panel-control-set">
                        <button type="button" class="acu-view-btn" id="acu-btn-refresh" title="刷新数据">
                            <i class="fa-solid fa-sync-alt"></i>
                        </button>
                        <div class="acu-height-control">
                            <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${TAB_CHANGES}" title="拖动调整高度 (双击顶栏重置)"></i>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
            ${filterBarHtml}
            <div class="acu-panel-content acu-panel-scroll-y">
                <div class="acu-changes-list">${listHtml}</div>
            </div>
        `;
    }

    Object.assign(exports, { collectDetailedChanges, revertSingleChange, revertChangeBatch, renderChangesPanelHtml });
  },
  './variablesPanel.js': function (exports, __require) {
    /**
     * 变量可视化面板（严格对齐骰子前端 MVU / ERA / LWB 框架探测，绝不误读酒馆/预设杂项内部变量）：
     * 1. 按 LWB（需存在 LWB_Guard 与显式 LWB_* 标记） / ERA（需存在 ERAMetaData 或 stat_data） / MVU（window.Mvu.getMvuData().stat_data）精准读取
     * 2. 若 TavernHelper.getVariables 返回显式 stat_data 对象亦可兼容读取，绝不把无关聊天变量塞进面板
     * 3. 自动过滤 $meta 等内部键，支持「全部 / 仅数值」模式切换与实时关键词过滤
     */

    const { TAB_VARIABLES } = __require('./constants.js');
    const { getHostWindow } = __require('./host.js');
    const { escapeAttr, escapeHtml, escapeHtmlWithLineBreaks } = __require('./utils.js');

    const IGNORED_VAR_KEYS = new Set(['$meta', '_meta', 'ERAMetaData', '__meta__']);

    function getCandidateWindows() {
        const out = [];
        const push = w => {
            try {
                if (w && !out.includes(w)) out.push(w);
            } catch {
                // ignore cross-origin
            }
        };
        push(getHostWindow());
        if (typeof window !== 'undefined') {
            push(window);
            try { push(window.parent); } catch { /* ignore */ }
            try { push(window.top); } catch { /* ignore */ }
        }
        return out;
    }

    function isPlainObject(v) {
        return Boolean(v && typeof v === 'object' && !Array.isArray(v));
    }

    function hasVisibleKeys(obj) {
        if (!isPlainObject(obj)) return false;
        return Object.keys(obj).some(k => !IGNORED_VAR_KEYS.has(k) && !String(k).startsWith('$'));
    }

    function parseJsonSafe(val) {
        if (typeof val !== 'string') return val;
        const s = val.trim();
        if (!s.startsWith('{') && !s.startsWith('[')) return val;
        try {
            return JSON.parse(s);
        } catch {
            return val;
        }
    }

    function isNumericDisplayValue(v) {
        if (typeof v === 'number' && Number.isFinite(v)) return true;
        if (typeof v !== 'string') return false;
        const s = v.trim();
        return /^-?\d+(?:\.\d+)?%?(?:\/\d+(?:\.\d+)?)?$/.test(s)
            || /^-?\d+(?:\.\d+)?\s*[,，]?\s*\[\s*-?\d+/.test(s);
    }

    /**
     * 严格按骰子前端规则探测当前聊天的变量框架数据（MVU / ERA / LWB）：
     * - 非 MVU / ERA / LWB 变量卡时，返回空数据而非倾倒无关的酒馆内部聊天变量
     */
    function readLiveVariablesSnapshot() {
        const wins = getCandidateWindows();

        // 1. 优先尝试 MVU 框架（仅读取显式 stat_data）
        for (const w of wins) {
            try {
                if (w.Mvu && typeof w.Mvu.getMvuData === 'function') {
                    const mvuData = w.Mvu.getMvuData({ type: 'message', message_id: 'latest' });
                    if (isPlainObject(mvuData) && isPlainObject(mvuData.stat_data) && hasVisibleKeys(mvuData.stat_data)) {
                        return { source: 'MVU', data: mvuData.stat_data };
                    }
                }
            } catch {
                // ignore
            }
        }

        // 2. 尝试 ERA 框架（SillyTavern.chatMetadata.variables 中必须含 ERAMetaData 或 stat_data）
        for (const w of wins) {
            try {
                const vars = w.SillyTavern?.chatMetadata?.variables;
                if (isPlainObject(vars) && (vars.ERAMetaData !== undefined || vars.stat_data !== undefined)) {
                    if (isPlainObject(vars.stat_data) && hasVisibleKeys(vars.stat_data)) {
                        return { source: 'ERA', data: vars.stat_data };
                    }
                }
            } catch {
                // ignore
            }
        }

        // 3. 尝试 LWB（小白X）框架（需同时存在 LWB_Guard 与显式 LWB_* / lwb_* 标记）
        for (const w of wins) {
            try {
                const lwbGuard = w.LWB_Guard;
                const meta = w.SillyTavern?.chatMetadata;
                if (!lwbGuard || typeof lwbGuard !== 'object' || !isPlainObject(meta)) continue;
                const vars = isPlainObject(meta.variables) ? meta.variables : {};
                const hasLwbMark = Object.keys(meta).some(k => /^lwb_/i.test(k))
                    || Object.keys(vars).some(k => /^lwb_/i.test(k));
                if (!hasLwbMark) continue;

                const stat = {};
                for (const [k, v] of Object.entries(vars)) {
                    if (/^lwb_/i.test(k) || IGNORED_VAR_KEYS.has(k)) continue;
                    const parsed = parseJsonSafe(v);
                    if (parsed && typeof parsed === 'object') {
                        stat[k] = parsed;
                    }
                }
                if (hasVisibleKeys(stat)) {
                    return { source: 'LWB', data: stat };
                }
            } catch {
                // ignore
            }
        }

        // 4. 兜底仅识别 TavernHelper 变量中显式的 stat_data 字段（绝不倾倒无关杂项变量）
        for (const w of wins) {
            try {
                const getVars = (w.TavernHelper && typeof w.TavernHelper.getVariables === 'function' && w.TavernHelper.getVariables)
                    || (typeof w.getVariables === 'function' && w.getVariables);
                if (!getVars) continue;
                for (const scope of ['message', 'chat']) {
                    const vars = getVars({ type: scope });
                    if (isPlainObject(vars) && isPlainObject(vars.stat_data) && hasVisibleKeys(vars.stat_data)) {
                        return { source: scope === 'message' ? 'MVU / 消息变量' : 'ERA / 聊天变量', data: vars.stat_data };
                    }
                }
            } catch {
                // ignore
            }
        }

        return { source: '未检测到变量源', data: {} };
    }

    function flattenEntriesForCard(obj, prefix = '', numericOnly = false, out = []) {
        if (!isPlainObject(obj) && !Array.isArray(obj)) return out;
        const entries = Array.isArray(obj) ? obj.map((v, i) => [`[${i}]`, v]) : Object.entries(obj);
        for (const [k, v] of entries) {
            if (IGNORED_VAR_KEYS.has(k) || String(k).startsWith('$')) continue;
            const fullKey = prefix ? `${prefix}.${k}` : String(k);
            if (isPlainObject(v)) {
                flattenEntriesForCard(v, fullKey, numericOnly, out);
            } else if (Array.isArray(v)) {
                if (v.every(el => !isPlainObject(el) && !Array.isArray(el))) {
                    const joined = v.map(x => String(x ?? '')).join(', ');
                    if (!numericOnly || isNumericDisplayValue(joined)) {
                        out.push({ key: fullKey, value: joined, isNum: isNumericDisplayValue(joined) });
                    }
                } else {
                    flattenEntriesForCard(v, fullKey, numericOnly, out);
                }
            } else {
                const strVal = v === null || v === undefined ? '' : String(v);
                const isNum = isNumericDisplayValue(v);
                if (numericOnly && !isNum) continue;
                out.push({ key: fullKey, value: strVal, isNum });
            }
        }
        return out;
    }

    function renderVariablesPanelHtml(
        snapshot,
        {
            searchTerm = '',
            numericOnly = false,
        } = {}
    ) {
        const snap = snapshot && typeof snapshot === 'object' ? snapshot : { source: '未检测到变量源', data: {} };
        const rootData = isPlainObject(snap.data) ? snap.data : {};
        const normalizedSearch = String(searchTerm || '').trim().toLowerCase();

        const groups = [];
        const looseItems = [];

        for (const [key, val] of Object.entries(rootData)) {
            if (IGNORED_VAR_KEYS.has(key) || key.startsWith('$')) continue;
            if (isPlainObject(val) || Array.isArray(val)) {
                const flat = flattenEntriesForCard(val, '', numericOnly, []);
                const matched = normalizedSearch
                    ? flat.filter(item =>
                        key.toLowerCase().includes(normalizedSearch)
                        || item.key.toLowerCase().includes(normalizedSearch)
                        || item.value.toLowerCase().includes(normalizedSearch)
                    )
                    : flat;
                if (matched.length > 0) {
                    groups.push({ title: key, items: matched });
                }
            } else {
                const strVal = val === null || val === undefined ? '' : String(val);
                const isNum = isNumericDisplayValue(val);
                if (numericOnly && !isNum) continue;
                if (normalizedSearch && !key.toLowerCase().includes(normalizedSearch) && !strVal.toLowerCase().includes(normalizedSearch)) {
                    continue;
                }
                looseItems.push({ key, value: strVal, isNum });
            }
        }

        if (looseItems.length > 0) {
            groups.unshift({ title: '顶层变量', items: looseItems });
        }

        const totalFields = groups.reduce((acc, g) => acc + g.items.length, 0);

        const cardsHtml = groups.length > 0
            ? groups.map(group => `
                <div class="acu-data-card acu-var-card">
                    <div class="acu-card-header acu-var-card-header">
                        <i class="fa-solid fa-code-branch acu-fav-table-icon"></i>
                        <span class="acu-editable-title acu-spec-title-left" title="${escapeAttr(group.title)}">${escapeHtml(group.title)}</span>
                        <span class="acu-fav-source-pill">${group.items.length}</span>
                    </div>
                    <div class="acu-card-body view-list">
                        ${group.items.map(item => `
                            <div class="acu-card-row acu-var-row">
                                <div class="acu-card-label"><span>${escapeHtml(item.key)}</span></div>
                                <div class="acu-card-value">
                                    ${item.isNum
                                        ? `<span class="acu-badge acu-badge-green">${escapeHtml(item.value)}</span>`
                                        : escapeHtmlWithLineBreaks(item.value || '—')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')
            : `
                <div class="acu-empty-state">
                    <i class="fa-solid fa-code-branch"></i>
                    <span>${Object.keys(rootData).length === 0 ? '当前聊天未检测到 MVU / ERA / LWB 变量数据' : '未找到匹配的变量项'}</span>
                </div>
            `;

        return `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <div class="acu-title-main">
                        <i class="fa-solid fa-code-branch"></i>
                        <span class="acu-title-text">变量</span>
                    </div>
                    <div class="acu-title-sub">来源：${escapeHtml(snap.source || '未知')} · ${groups.length} 组 / ${totalFields} 项</div>
                </div>
                <div class="acu-header-actions acu-table-header-actions">
                    <div class="acu-table-action-set">
                        <button type="button" class="acu-view-btn ${numericOnly ? 'active' : ''}" id="acu-btn-var-numeric-only" title="${numericOnly ? '当前：仅看数值变量，点击显示全部' : '点击仅看数值变量'}">
                            <i class="fa-solid fa-hashtag"></i>
                        </button>
                        <div class="acu-search-wrapper">
                            <i class="fa-solid fa-search acu-search-icon"></i>
                            <input type="text" class="acu-search-input" id="acu-var-search-input" placeholder="搜索变量..." value="${escapeAttr(searchTerm || '')}" />
                        </div>
                    </div>
                    <div class="acu-panel-control-set">
                        <button type="button" class="acu-view-btn" id="acu-btn-var-refresh" title="重新读取变量">
                            <i class="fa-solid fa-sync-alt"></i>
                        </button>
                        <div class="acu-height-control">
                            <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${TAB_VARIABLES}" title="拖动调整高度 (双击顶栏重置)"></i>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="acu-panel-content">
                <div class="acu-card-grid">${cardsHtml}</div>
            </div>
        `;
    }

    Object.assign(exports, { readLiveVariablesSnapshot, renderVariablesPanelHtml });
  },
  './debugTools.js': function (exports, __require) {
    /**
     * 轻量 Debug 控制台与运行时诊断模块：
     * - 环形日志缓存（最多 200 条 info / warn / error），零性能负担
     * - 汇总数据库 API / V2 API / 聊天上下文 / 表格数 / Diff / 收藏 / 图标 / 正则等诊断摘要
     */

    const { ROOT_CLASS, SCRIPT_VERSION } = __require('./constants.js');
    const { getAllFavorites } = __require('./favorites.js');
    const { getDB, getDBv2, getHistoryContextKey, getHostWindow, getJQ, showToast } = __require('./host.js');
    const { getAllIconPresets } = __require('./iconPresets.js');
    const { getConfig } = __require('./storage.js');
    const { buildCssVarsObject, cssVarsToInlineStyle } = __require('./styles.js');
    const { getActiveRegexPreset, isRegexAutoApplyEnabled } = __require('./tableRegex.js');
    const { escapeAttr, escapeHtml } = __require('./utils.js');

    const MAX_DEBUG_LOGS = 200;
    const debugLogs = [];

    function formatTime(ts) {
        const d = new Date(ts);
        const pad = n => String(n).padStart(2, '0');
        return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }

    function pushDebugLog(level, message, detail = '') {
        const normalized = level === 'error' || level === 'warn' ? level : 'info';
        debugLogs.push({
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            time: Date.now(),
            level: normalized,
            message: String(message || ''),
            detail: detail ? String(detail) : '',
        });
        if (debugLogs.length > MAX_DEBUG_LOGS) {
            debugLogs.splice(0, debugLogs.length - MAX_DEBUG_LOGS);
        }
    }

    function getDebugLogs() {
        return [...debugLogs];
    }

    function clearDebugLogs() {
        debugLogs.length = 0;
    }

    function collectRuntimeDiagnostics(tablesByName = null) {
        const api = getDB();
        const v2 = getDBv2();
        const config = getConfig();
        const tables = tablesByName && typeof tablesByName === 'object' ? Object.values(tablesByName) : [];
        const totalRows = tables.reduce((acc, t) => acc + (Array.isArray(t?.rows) ? t.rows.length : 0), 0);
        const activeRegex = getActiveRegexPreset();
        return {
            version: `V${SCRIPT_VERSION}`,
            hasAcuApi: Boolean(api),
            hasAcuV2Api: Boolean(v2),
            hasNoticeBubble: Boolean(api && api.noticeBubble),
            contextKey: getHistoryContextKey(),
            tableCount: tables.length,
            totalRows,
            theme: config.theme,
            dbTheme: config.dbTheme,
            favoritesCount: getAllFavorites().length,
            iconPresetsCount: getAllIconPresets().length,
            activeRegexPreset: activeRegex?.name || '无',
            regexAutoApply: isRegexAutoApplyEnabled(),
        };
    }

    function showDebugConsoleModal(tablesByName = null) {
        const $ = getJQ();
        if (!$) return;
        $('.acu-debug-console-overlay').remove();

        const config = getConfig();
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const styleAttr = escapeAttr(cssVarsToInlineStyle(buildCssVarsObject(config)));
        let levelFilter = 'all';

        const renderDiagHtml = () => {
            const d = collectRuntimeDiagnostics(tablesByName);
            return `
                <div class="acu-debug-diag-grid">
                    <div class="acu-debug-diag-chip"><span>版本</span><strong>${escapeHtml(d.version)}</strong></div>
                    <div class="acu-debug-diag-chip"><span>ACU / V2 API</span><strong>${d.hasAcuApi ? '已连接' : '未检测'} / ${d.hasAcuV2Api ? '2.2+' : '旧版'}</strong></div>
                    <div class="acu-debug-diag-chip"><span>浮动气泡 API</span><strong>${d.hasNoticeBubble ? '支持' : '无'}</strong></div>
                    <div class="acu-debug-diag-chip"><span>当前数据</span><strong>${d.tableCount} 表 / ${d.totalRows} 行</strong></div>
                    <div class="acu-debug-diag-chip"><span>主题 / 数据库</span><strong>${escapeHtml(d.theme)} / ${escapeHtml(d.dbTheme)}</strong></div>
                    <div class="acu-debug-diag-chip"><span>收藏 / 图标</span><strong>${d.favoritesCount} / ${d.iconPresetsCount}</strong></div>
                    <div class="acu-debug-diag-chip"><span>正则预设</span><strong>${escapeHtml(d.activeRegexPreset)} (${d.regexAutoApply ? '自动' : '手动'})</strong></div>
                    <div class="acu-debug-diag-chip"><span>上下文键</span><strong title="${escapeAttr(d.contextKey)}">${escapeHtml(d.contextKey.slice(0, 26))}</strong></div>
                </div>
            `;
        };

        const $overlay = $(`
            <div class="acu-edit-overlay acu-sub-overlay acu-debug-console-overlay ${ROOT_CLASS} ${themeCls}" style="${styleAttr}">
                <div class="acu-edit-dialog acu-debug-console-dialog ${themeCls}" role="dialog" aria-modal="true">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-bug"></i></span>
                            <span>Debug控制台</span>
                        </div>
                        <div class="acu-settings-header-right">
                            <button type="button" class="acu-close-btn" id="acu-debug-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                    </div>
                    <div class="acu-debug-body">
                        <div id="acu-debug-diag-box">${renderDiagHtml()}</div>
                        <div class="acu-debug-toolbar">
                            <div class="acu-debug-filters">
                                <button type="button" class="acu-fav-filter-chip active" data-dbg-lvl="all">全部</button>
                                <button type="button" class="acu-fav-filter-chip" data-dbg-lvl="info">信息</button>
                                <button type="button" class="acu-fav-filter-chip" data-dbg-lvl="warn">警告</button>
                                <button type="button" class="acu-fav-filter-chip" data-dbg-lvl="error">错误</button>
                            </div>
                            <div class="acu-icon-search-box acu-debug-search">
                                <i class="fa-solid fa-magnifying-glass"></i>
                                <input type="text" id="acu-debug-search" placeholder="筛选日志..." autocomplete="off" />
                            </div>
                        </div>
                        <div class="acu-debug-log-list" id="acu-debug-log-list"></div>
                    </div>
                    <div class="acu-dialog-btns acu-slot-dialog-btns">
                        <div style="display:flex; gap:8px;">
                            <button type="button" class="acu-dialog-btn" id="acu-debug-refresh"><i class="fa-solid fa-rotate"></i> 刷新诊断</button>
                            <button type="button" class="acu-dialog-btn" id="acu-debug-copy"><i class="fa-solid fa-copy"></i> 复制报告</button>
                        </div>
                        <button type="button" class="acu-dialog-btn" id="acu-debug-clear"><i class="fa-solid fa-eraser"></i> 清空日志</button>
                    </div>
                </div>
            </div>
        `.trim());

        $('body').append($overlay);

        const renderLogs = () => {
            const q = String($overlay.find('#acu-debug-search').val() || '').trim().toLowerCase();
            const logs = getDebugLogs().reverse().filter(item => {
                if (levelFilter !== 'all' && item.level !== levelFilter) return false;
                if (q && !`${item.message} ${item.detail}`.toLowerCase().includes(q)) return false;
                return true;
            });
            if (logs.length === 0) {
                $overlay.find('#acu-debug-log-list').html('<div class="acu-empty-hint">暂无匹配日志记录</div>');
                return;
            }
            $overlay.find('#acu-debug-log-list').html(logs.map(item => `
                <div class="acu-debug-log-row is-${escapeAttr(item.level)}">
                    <span class="acu-debug-log-time">${formatTime(item.time)}</span>
                    <span class="acu-debug-log-type ${escapeAttr(item.level)}">${escapeHtml(item.level.toUpperCase())}</span>
                    <span class="acu-debug-log-msg">${escapeHtml(item.message)}${item.detail ? ` — ${escapeHtml(item.detail)}` : ''}</span>
                </div>
            `).join(''));
        };

        const close = () => $overlay.remove();
        $overlay.find('#acu-debug-close').on('click', close);
        $overlay.on('click', e => {
            if ($(e.target).hasClass('acu-debug-console-overlay')) close();
        });

        $overlay.find('.acu-debug-filters').on('click', '[data-dbg-lvl]', function () {
            levelFilter = String($(this).attr('data-dbg-lvl') || 'all');
            $overlay.find('[data-dbg-lvl]').removeClass('active');
            $(this).addClass('active');
            renderLogs();
        });
        $overlay.find('#acu-debug-search').on('input', renderLogs);
        $overlay.find('#acu-debug-refresh').on('click', () => {
            $overlay.find('#acu-debug-diag-box').html(renderDiagHtml());
            renderLogs();
            showToast('info', '诊断状态已刷新');
        });
        $overlay.find('#acu-debug-clear').on('click', () => {
            clearDebugLogs();
            renderLogs();
            showToast('info', '已清空 Debug 日志');
        });
        $overlay.find('#acu-debug-copy').on('click', async () => {
            const report = JSON.stringify({
                diagnostics: collectRuntimeDiagnostics(tablesByName),
                logs: getDebugLogs().slice(-50),
            }, null, 2);
            const win = getHostWindow();
            try {
                if (win?.navigator?.clipboard?.writeText) {
                    await win.navigator.clipboard.writeText(report);
                    showToast('success', '已复制诊断报告到剪贴板');
                    return;
                }
            } catch {
                // fallback
            }
            showToast('info', '当前环境不支持自动剪贴板，可在控制台查看日志');
        });

        renderLogs();
    }

    Object.assign(exports, { pushDebugLog, getDebugLogs, clearDebugLogs, collectRuntimeDiagnostics, showDebugConsoleModal });
  },
  './configBackup.js': function (exports, __require) {
    /**
     * 配置方案与备份模块：
     * 1. 支持将当前全部前端配置（外观、特化、排序、仪表盘卡槽、图标映射、正则预设、收藏夹）保存为命名方案并随时切换/更新/删除
     * 2. 支持一键导出 JSON 全量配置备份与从 JSON 文件恢复备份（仅操作本前端 STORAGE_KEYS，绝不触碰酒馆或数据库数据）
     */

    const { ROOT_CLASS, SCRIPT_VERSION, STORAGE_KEYS } = __require('./constants.js');
    const { clearCustomThemesCacheForTests } = __require('./customThemes.js');
    const { clearFavoritesCacheForTests } = __require('./favorites.js');
    const { getHostDocument, getHostWindow, getJQ, showToast } = __require('./host.js');
    const { clearIconPresetCacheForTests, safeFileReadAsText } = __require('./iconPresets.js');
    const { clearStorageCacheForTests, getConfig } = __require('./storage.js');
    const { buildCssVarsObject, cssVarsToInlineStyle } = __require('./styles.js');
    const { clearRegexPresetCacheForTests } = __require('./tableRegex.js');
    const { escapeAttr, escapeHtml } = __require('./utils.js');

    const BACKUP_FORMAT_ID = 'acu-visualizer-config-backup';
    const BACKUP_SCHEMA_VERSION = 1;

    const BACKUP_KEYS = Object.values(STORAGE_KEYS).filter(k =>
        k !== STORAGE_KEYS.CONFIG_PROFILES && k !== STORAGE_KEYS.DB_BUBBLE_SYNCED
    );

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

    function exportFullConfigBackup() {
        const store = getStorageBackend();
        const data = {};
        if (store) {
            for (const key of BACKUP_KEYS) {
                try {
                    const raw = store.getItem(key);
                    if (raw !== null && raw !== undefined) {
                        data[key] = raw;
                    }
                } catch {
                    // ignore
                }
            }
        }
        return {
            format: BACKUP_FORMAT_ID,
            schemaVersion: BACKUP_SCHEMA_VERSION,
            appVersion: SCRIPT_VERSION,
            exportedAt: new Date().toISOString(),
            data,
        };
    }

    function importFullConfigBackup(payload) {
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
            throw new Error('备份文件格式无效');
        }
        if (payload.format !== BACKUP_FORMAT_ID || !payload.data || typeof payload.data !== 'object') {
            throw new Error('不是有效的可视化前端配置备份文件');
        }
        const store = getStorageBackend();
        const allowedSet = new Set(BACKUP_KEYS);
        let restoredKeys = 0;

        if (store) {
            for (const key of BACKUP_KEYS) {
                try {
                    if (Object.prototype.hasOwnProperty.call(payload.data, key)) {
                        const val = payload.data[key];
                        if (val === null || val === undefined) store.removeItem(key);
                        else store.setItem(key, typeof val === 'string' ? val : JSON.stringify(val));
                        restoredKeys++;
                    }
                } catch {
                    // ignore
                }
            }
        }
        // 忽略未知键防止污染第三方存储
        const ignoredKeys = Object.keys(payload.data).filter(k => !allowedSet.has(k)).length;
        clearStorageCacheForTests();
        clearCustomThemesCacheForTests();
        clearIconPresetCacheForTests();
        clearRegexPresetCacheForTests();
        clearFavoritesCacheForTests();
        return { restoredKeys, ignoredKeys };
    }

    function getSavedConfigProfiles() {
        const store = getStorageBackend();
        if (!store) return [];
        try {
            const raw = store.getItem(STORAGE_KEYS.CONFIG_PROFILES);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed.filter(p => p && p.id && p.name && p.backup) : [];
        } catch {
            return [];
        }
    }

    function writeConfigProfiles(list) {
        const store = getStorageBackend();
        if (!store) return;
        try {
            store.setItem(STORAGE_KEYS.CONFIG_PROFILES, JSON.stringify(list));
        } catch (err) {
            console.warn('[ACU-FE] 保存配置方案失败:', err);
        }
    }

    function saveCurrentAsProfile(name) {
        const cleanName = String(name || '').trim();
        if (!cleanName) return { ok: false, message: '请输入方案名称' };
        const profiles = getSavedConfigProfiles();
        const backup = exportFullConfigBackup();
        const existingIdx = profiles.findIndex(p => p.name === cleanName);
        const entry = {
            id: existingIdx >= 0 ? profiles[existingIdx].id : `prof_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: cleanName,
            updatedAt: Date.now(),
            backup,
        };
        const next = existingIdx >= 0
            ? profiles.map((p, idx) => (idx === existingIdx ? entry : p))
            : [entry, ...profiles];
        writeConfigProfiles(next);
        return { ok: true, profile: entry, overwritten: existingIdx >= 0 };
    }

    function applyConfigProfile(profileId) {
        const profiles = getSavedConfigProfiles();
        const target = profiles.find(p => p.id === profileId);
        if (!target || !target.backup) return { ok: false, message: '配置方案不存在' };
        const res = importFullConfigBackup(target.backup);
        return { ok: true, profile: target, restoredKeys: res.restoredKeys };
    }

    function deleteConfigProfile(profileId) {
        const profiles = getSavedConfigProfiles();
        const next = profiles.filter(p => p.id !== profileId);
        writeConfigProfiles(next);
        return next.length !== profiles.length;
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

    function showConfigBackupModal({ onRestored } = {}) {
        const $ = getJQ();
        if (!$) return;
        $('.acu-config-backup-overlay').remove();

        const config = getConfig();
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const styleAttr = escapeAttr(cssVarsToInlineStyle(buildCssVarsObject(config)));

        const buildProfilesHtml = () => {
            const list = getSavedConfigProfiles();
            if (list.length === 0) {
                return '<div class="acu-empty-hint">暂无已保存方案，在上方输入方案名称即可保存当前配置快照</div>';
            }
            return list.map(prof => {
                const dt = new Date(prof.updatedAt || Date.now());
                const dateText = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')} ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
                return `
                    <div class="acu-table-manager-item" data-profile-id="${escapeAttr(prof.id)}">
                        <div class="acu-table-item-icon"><i class="fa-solid fa-layer-group"></i></div>
                        <div class="acu-regex-rule-info">
                            <div class="acu-regex-rule-name">${escapeHtml(prof.name)}</div>
                            <div class="acu-regex-rule-sub">更新于 ${escapeHtml(dateText)}</div>
                        </div>
                        <button type="button" class="acu-setting-action-btn acu-prof-apply-btn" data-profile-id="${escapeAttr(prof.id)}" style="min-width:58px; height:26px; padding:0 8px;">应用</button>
                        <button type="button" class="acu-table-mini-btn acu-prof-del-btn" data-profile-id="${escapeAttr(prof.id)}" title="删除方案"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `;
            }).join('');
        };

        const $overlay = $(`
            <div class="acu-edit-overlay acu-sub-overlay acu-config-backup-overlay ${ROOT_CLASS} ${themeCls}" style="${styleAttr}">
                <div class="acu-edit-dialog acu-regex-manager-dialog ${themeCls}" role="dialog" aria-modal="true">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-layer-group"></i></span>
                            <span>配置方案与备份</span>
                        </div>
                        <div class="acu-settings-header-right">
                            <button type="button" class="acu-close-btn" id="acu-backup-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                    </div>
                    <div class="acu-regex-mgr-body">
                        <div class="acu-settings-subhead acu-settings-subhead-first">
                            <i class="fa-solid fa-bookmark"></i>
                            <span>配置方案</span>
                        </div>
                        <div class="acu-backup-save-row">
                            <input type="text" id="acu-profile-name-input" class="acu-card-edit-input" placeholder="输入方案名（同名将更新覆盖）..." />
                            <button type="button" id="acu-btn-save-profile" class="acu-setting-action-btn"><i class="fa-solid fa-floppy-disk"></i> 保存方案</button>
                        </div>
                        <div class="acu-table-manager-list" id="acu-profiles-list">
                            ${buildProfilesHtml()}
                        </div>
                        <div class="acu-settings-subhead">
                            <i class="fa-solid fa-file-zipper"></i>
                            <span>全量备份导入 / 导出</span>
                        </div>
                        <div class="acu-regex-footer-actions">
                            <button type="button" class="acu-btn-block" id="acu-btn-export-backup">
                                <i class="fa-solid fa-file-export"></i> 导出全部配置
                            </button>
                            <button type="button" class="acu-btn-block" id="acu-btn-import-backup">
                                <i class="fa-solid fa-file-import"></i> 导入配置备份
                            </button>
                        </div>
                    </div>
                    <input type="file" id="acu-backup-file-input" accept=".json,application/json" hidden />
                </div>
            </div>
        `.trim());

        $('body').append($overlay);

        const refreshProfiles = () => {
            $overlay.find('#acu-profiles-list').html(buildProfilesHtml());
        };
        const close = () => $overlay.remove();

        $overlay.find('#acu-backup-close').on('click', close);
        $overlay.on('click', e => {
            if ($(e.target).hasClass('acu-config-backup-overlay')) close();
        });

        $overlay.find('#acu-btn-save-profile').on('click', () => {
            const name = String($overlay.find('#acu-profile-name-input').val() || '').trim();
            const res = saveCurrentAsProfile(name);
            if (!res.ok) {
                showToast('warning', res.message || '保存失败');
                return;
            }
            $overlay.find('#acu-profile-name-input').val('');
            refreshProfiles();
            showToast('success', res.overwritten ? `已更新方案「${res.profile.name}」` : `已保存方案「${res.profile.name}」`);
        });

        $overlay.find('#acu-profiles-list')
            .on('click', '.acu-prof-apply-btn', function () {
                const id = String($(this).attr('data-profile-id') || '');
                const res = applyConfigProfile(id);
                if (!res.ok) {
                    showToast('error', res.message || '应用失败');
                    return;
                }
                close();
                showToast('success', `已切换配置方案「${res.profile.name}」`);
                if (typeof onRestored === 'function') onRestored();
            })
            .on('click', '.acu-prof-del-btn', function () {
                const id = String($(this).attr('data-profile-id') || '');
                deleteConfigProfile(id);
                refreshProfiles();
                showToast('info', '已删除配置方案');
            });

        $overlay.find('#acu-btn-export-backup').on('click', () => {
            const payload = exportFullConfigBackup();
            const dateStr = new Date().toISOString().slice(0, 10);
            const ok = downloadJsonFile(`acu-visualizer-backup-${dateStr}.json`, payload);
            if (ok) showToast('success', '已导出全部前端配置备份');
            else showToast('error', '当前环境不支持导出下载');
        });

        $overlay.find('#acu-btn-import-backup').on('click', () => {
            const input = $overlay.find('#acu-backup-file-input')[0];
            if (input) {
                input.value = '';
                input.click();
            }
        });

        $overlay.find('#acu-backup-file-input').on('change', async function () {
            const file = this.files && this.files[0];
            if (!file) return;
            try {
                const text = await safeFileReadAsText(file);
                const res = importFullConfigBackup(JSON.parse(text));
                close();
                showToast('success', `配置备份已恢复（共 ${res.restoredKeys} 项）`);
                if (typeof onRestored === 'function') onRestored();
            } catch (err) {
                showToast('error', `导入配置备份失败: ${err?.message || '格式无效'}`);
            }
        });
    }

    Object.assign(exports, { BACKUP_FORMAT_ID, BACKUP_SCHEMA_VERSION, exportFullConfigBackup, importFullConfigBackup, getSavedConfigProfiles, saveCurrentAsProfile, applyConfigProfile, deleteConfigProfile, showConfigBackupModal });
  },
  './dashboard.js': function (exports, __require) {
    /**
     * 通用三列卡槽仪表盘（零模板特化，适用于任意 SillyTavern 数据库表格模板）：
     * - 3 列 × 2 组（共 12 个可配置卡槽 slot_1_1 ~ slot_6_2），完整兼容 V13.50 acu_dash_config_v1 配置结构
     * - 未自定义卡槽时，按当前数据库 orderNo 顺序动态取最多 12 张非选项表自动排版（单行表自动卡片展示，多行表自动条目总览）
     * - 支持：仪表盘即时搜索过滤、组内双标签切换状态记忆、变更项高亮徽标、双击/编辑槽位自由绑定表与列、单槽直接跳转原表与预览完整卡片
     */

    const { ROOT_CLASS, TAB_DASHBOARD } = __require('./constants.js');
    const { buildCharacterRefIndex, formatCardTitleDisplay, isDiceCharPreviewEnabled, renderDiceCellContent, } = __require('./diceCompat.js');
    const { getJQ } = __require('./host.js');
    const { renderCustomIconSlotHtml } = __require('./iconPresets.js');
    const { isTableOptionSpecialized } = __require('./specialize.js');
    const { getDashConfig, getDashEmbCollapsed, saveDashEmbCollapsed } = __require('./storage.js');
    const { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue, } = __require('./utils.js');

    const DASHBOARD_COLUMNS = [
        {
            colId: 'col_1',
            groups: [
                { groupId: 'grp_1', slotIds: ['slot_1_1', 'slot_1_2'] },
                { groupId: 'grp_2', slotIds: ['slot_2_1', 'slot_2_2'] },
            ],
        },
        {
            colId: 'col_2',
            groups: [
                { groupId: 'grp_3', slotIds: ['slot_3_1', 'slot_3_2'] },
                { groupId: 'grp_4', slotIds: ['slot_4_1', 'slot_4_2'] },
            ],
        },
        {
            colId: 'col_3',
            groups: [
                { groupId: 'grp_5', slotIds: ['slot_5_1', 'slot_5_2'] },
                { groupId: 'grp_6', slotIds: ['slot_6_1', 'slot_6_2'] },
            ],
        },
    ];

    const DASHBOARD_AUTO_SLOT_ORDER = [
        'slot_1_1', 'slot_3_1', 'slot_5_1',
        'slot_2_1', 'slot_4_1', 'slot_6_1',
        'slot_1_2', 'slot_3_2', 'slot_5_2',
        'slot_2_2', 'slot_4_2', 'slot_6_2',
    ];

    const DASHBOARD_ALL_SLOT_IDS = [
        'slot_1_1', 'slot_1_2', 'slot_2_1', 'slot_2_2',
        'slot_3_1', 'slot_3_2', 'slot_4_1', 'slot_4_2',
        'slot_5_1', 'slot_5_2', 'slot_6_1', 'slot_6_2',
    ];

    function resolveTableBySlot(tables, slotCfg) {
        const targetName = String(slotCfg?.tableName || slotCfg?.text || '').trim();
        if (!targetName) return null;
        if (tables[targetName]) return tables[targetName];
        const fuzzy = Object.keys(tables).find(n => n.includes(targetName));
        return fuzzy ? tables[fuzzy] : null;
    }

    function trimTableSuffix(name) {
        const s = String(name || '').trim();
        return s.length > 2 && s.endsWith('表') ? s.slice(0, -1) : s;
    }

    /**
     * 解析当前生效的 12 槽位配置：
     * - 若用户已在 acu_dash_config_v1 配置任意槽位，严格按用户自定义渲染
     * - 若用户未自定义，则动态按当前数据库表序选取最多 12 张非选项表（不写入模板硬编码缓存，切模板自动适配）
     */
    function resolveEffectiveDashSlots(tablesByName, orderedNames = null, config = null, savedDashConfig = null) {
        const tables = tablesByName || {};
        const saved = savedDashConfig && typeof savedDashConfig === 'object' ? savedDashConfig : getDashConfig();
        const hasCustomConfig = DASHBOARD_ALL_SLOT_IDS.some(id => saved[id] && typeof saved[id] === 'object');

        const resolved = {};
        for (const id of DASHBOARD_ALL_SLOT_IDS) {
            resolved[id] = { isEmpty: true };
        }

        if (hasCustomConfig) {
            for (const id of DASHBOARD_ALL_SLOT_IDS) {
                if (saved[id] && typeof saved[id] === 'object') {
                    resolved[id] = { isEmpty: false, ...saved[id] };
                }
            }
            return { slots: resolved, isAutoGenerated: false };
        }

        const names = Array.isArray(orderedNames) && orderedNames.length > 0
            ? orderedNames
            : Object.keys(tables);
        const candidates = names
            .filter(name => tables[name] && !isTableOptionSpecialized(name, config))
            .slice(0, DASHBOARD_AUTO_SLOT_ORDER.length);

        candidates.forEach((name, idx) => {
            const tbl = tables[name];
            const slotId = DASHBOARD_AUTO_SLOT_ORDER[idx];
            const isSingleRecord = tbl.rows.length === 1;
            const firstCol = tbl.visibleColIndices[0] || 1;
            resolved[slotId] = {
                isEmpty: false,
                title: trimTableSuffix(name),
                tableName: name,
                text: name,
                rule: isSingleRecord ? 'kv' : 'capsule',
                capCol: firstCol,
                capCols: 0,
            };
        });

        return { slots: resolved, isAutoGenerated: true };
    }

    function isRowHighlighted(table, row, diffMap, config) {
        if (!config?.highlightNew || !diffMap || diffMap.size === 0) return false;
        if (diffMap.has(`${table.key}::row::${row.rowId}`)) return true;
        for (const cIdx of table.visibleColIndices) {
            if (diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)) return true;
        }
        return false;
    }

    function countTableChanges(table, diffMap, config) {
        if (!table || !config?.highlightNew || !diffMap || diffMap.size === 0) return 0;
        let count = 0;
        for (const row of table.rows || []) {
            if (isRowHighlighted(table, row, diffMap, config)) count++;
        }
        return count;
    }

    function renderKvSlotContent(table, slotCfg, diffMap, config, searchTerm, charRefIndex) {
        if (!table || !table.rows || table.rows.length === 0) {
            return { html: '<div class="acu-empty-hint">暂无数据</div>', matchCount: 0 };
        }

        const headers = table.headers || [];
        const visibleCols = table.visibleColIndices.length > 0
            ? table.visibleColIndices
            : headers.map((_, i) => i).filter(i => i > 0);
        const firstCol = visibleCols[0] || 1;

        let targetRow = table.rows[0];
        if (slotCfg.card) {
            const matched = table.rows.find(r => normalizeCellValue(r.cells[firstCol]).trim() === String(slotCfg.card).trim());
            if (matched) targetRow = matched;
        }

        const explicitCols = Array.isArray(slotCfg.showCols) && slotCfg.showCols.length > 0
            ? slotCfg.showCols.map(Number).filter(c => visibleCols.includes(c))
            : visibleCols;
        const isRowNew = Boolean(config?.highlightNew && diffMap?.has(`${table.key}::row::${targetRow.rowId}`));
        const selfContext = { tableName: table.name, dataRowIdx: targetRow.dataRowIdx };

        const rowsHtml = [];
        for (const cIdx of explicitCols) {
            const val = normalizeCellValue(targetRow.cells[cIdx]).trim();
            if (!val || val === 'auto_merged') continue;
            const rawLabel = normalizeCellValue(headers[cIdx]).trim() || `列${cIdx}`;
            const rendered = renderDiceCellContent({
                rawHeaderName: rawLabel,
                cell: val,
                config,
                charRefIndex,
                selfContext,
                allowHideLabel: false,
                hideInvalid: true,
            });
            if (!rendered.shouldRender) continue;
            if (searchTerm && !rendered.headerName.toLowerCase().includes(searchTerm) && !val.toLowerCase().includes(searchTerm)) {
                continue;
            }
            const changed = Boolean(
                config?.highlightNew && (isRowNew || diffMap?.has(`${table.key}::cell::${targetRow.rowId}::${cIdx}`))
            );
            rowsHtml.push(`
                <div class="acu-dash-kv-row acu-dash-clickable acu-dash-preview-trigger" data-tname="${escapeAttr(table.name)}" data-row="${targetRow.dataRowIdx}" title="点击查看完整卡片">
                    <span class="acu-dash-kv-label">${escapeHtml(rendered.headerName)}</span>
                    <span class="acu-dash-kv-val ${rendered.isRichBlock ? 'acu-dash-kv-rich' : ''} ${changed ? 'acu-highlight-changed' : ''}">${rendered.contentHtml}</span>
                </div>
            `);
        }

        if (rowsHtml.length === 0) {
            return {
                html: `<div class="acu-empty-hint">${searchTerm ? '无匹配字段' : '暂无可展示字段'}</div>`,
                matchCount: 0,
            };
        }
        return { html: `<div class="acu-dash-kv-list">${rowsHtml.join('')}</div>`, matchCount: rowsHtml.length };
    }

    function renderCapsuleSlotContent(table, slotCfg, diffMap, config, searchTerm) {
        if (!table || !table.rows || table.rows.length === 0) {
            return { html: '<div class="acu-empty-hint">暂无数据</div>', matchCount: 0 };
        }

        const fallbackCol = table.visibleColIndices[0] || 1;
        const rawCapCol = Number(slotCfg.capCol);
        const targetColIdx = Number.isInteger(rawCapCol) && rawCapCol > 0 && rawCapCol < (table.headers?.length || 0)
            ? rawCapCol
            : fallbackCol;
        const subColIdx = table.visibleColIndices.find(c => c !== targetColIdx) || -1;
        const capCols = Number(slotCfg.capCols) || 0;
        const gridStyle = capCols > 0 ? `grid-template-columns: repeat(${capCols}, minmax(0, 1fr));` : '';
        const iconClass = getIconForTableName(table.name);
        const showIcon = capCols === 2;

        const itemsHtml = [];
        for (const row of table.rows) {
            const val = normalizeCellValue(row.cells[targetColIdx]).trim();
            if (!val || val === 'auto_merged') continue;
            const displayVal = formatCardTitleDisplay(table.name, val, config);
            const subRaw = subColIdx > 0 ? normalizeCellValue(row.cells[subColIdx]).trim() : '';
            const subVal = subRaw && subRaw !== 'auto_merged' ? subRaw : '';
            if (searchTerm) {
                const hit = table.visibleColIndices.some(cIdx =>
                    normalizeCellValue(row.cells[cIdx]).toLowerCase().includes(searchTerm)
                );
                if (!hit) continue;
            }
            const changed = isRowHighlighted(table, row, diffMap, config);
            const tooltip = subVal ? `${displayVal} · ${subVal}` : displayVal;
            const customIconHtml = renderCustomIconSlotHtml(table.name, val, {
                sizeClass: 'xs',
                fallbackHtml: showIcon ? `<i class="fa-solid ${escapeAttr(iconClass)}"></i>` : '',
            });
            itemsHtml.push(`
                <div class="acu-dash-capsule-item acu-dash-clickable acu-dash-preview-trigger ${changed ? 'acu-dash-item-changed' : ''}"
                     data-tname="${escapeAttr(table.name)}"
                     data-row="${row.dataRowIdx}"
                     data-col="${targetColIdx}"
                     title="${escapeAttr(tooltip)}">
                    ${customIconHtml}
                    <span>${escapeHtml(displayVal)}</span>
                </div>
            `);
        }

        if (itemsHtml.length === 0) {
            return {
                html: `<div class="acu-empty-hint">${searchTerm ? '无匹配条目' : '暂无条目'}</div>`,
                matchCount: 0,
            };
        }
        return {
            html: `<div class="acu-dash-capsule-grid" ${gridStyle ? `style="${gridStyle}"` : ''}>${itemsHtml.join('')}</div>`,
            matchCount: itemsHtml.length,
        };
    }

    function renderSlotBody(slotId, slotCfg, tables, diffMap, config, searchTerm, charRefIndex) {
        if (!slotCfg || slotCfg.isEmpty) {
            return {
                html: `
                    <div class="acu-dash-empty-slot">
                        <button type="button" class="acu-slot-setting-btn acu-slot-add-btn" data-slot="${escapeAttr(slotId)}" title="配置此卡槽">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                `,
                matchCount: 0,
            };
        }
        const table = resolveTableBySlot(tables, slotCfg);
        if (!table) {
            const missingName = String(slotCfg.tableName || slotCfg.text || '').trim();
            return {
                html: `<div class="acu-empty-hint">未找到表格${missingName ? `：${escapeHtml(missingName)}` : ''}</div>`,
                matchCount: 0,
            };
        }
        if (slotCfg.rule === 'kv') {
            return renderKvSlotContent(table, slotCfg, diffMap, config, searchTerm, charRefIndex);
        }
        return renderCapsuleSlotContent(table, slotCfg, diffMap, config, searchTerm);
    }

    function renderGroupCard(group, slots, tables, isEditing, diffMap, config, activeTabsMap, searchTerm, charRefIndex) {
        const visibleIds = isEditing
            ? group.slotIds
            : group.slotIds.filter(id => slots[id] && !slots[id].isEmpty);

        if (visibleIds.length === 0) return '';

        const renderedSlots = visibleIds.map(sid => {
            const cfg = slots[sid] || { isEmpty: true };
            const table = cfg.isEmpty ? null : resolveTableBySlot(tables, cfg);
            const body = renderSlotBody(sid, cfg, tables, diffMap, config, searchTerm, charRefIndex);
            const changeCount = !cfg.isEmpty && table ? countTableChanges(table, diffMap, config) : 0;
            return { sid, cfg, table, body, changeCount };
        });

        if (searchTerm && !isEditing) {
            const anyMatch = renderedSlots.some(s =>
                s.body.matchCount > 0 || String(s.cfg.title || s.table?.name || '').toLowerCase().includes(searchTerm)
            );
            if (!anyMatch) return '';
        }

        const savedActiveSlotId = activeTabsMap && activeTabsMap[group.groupId];
        let activeSlotId = visibleIds.includes(savedActiveSlotId) ? savedActiveSlotId : visibleIds[0];
        if (searchTerm && !isEditing) {
            const firstHit = renderedSlots.find(s => s.body.matchCount > 0);
            if (firstHit) activeSlotId = firstHit.sid;
        }

        const tabsHtml = renderedSlots.map(({ sid, cfg, table, body, changeCount }) => {
            const title = cfg.isEmpty ? '空槽位' : (cfg.title || (table ? trimTableSuffix(table.name) : '未命名'));
            const tabId = `${group.groupId}-${sid}`;
            const activeCls = sid === activeSlotId ? 'active' : '';
            const countNum = searchTerm && !cfg.isEmpty && table && cfg.rule !== 'kv'
                ? body.matchCount
                : (table ? table.rows.length : 0);
            const countBadge = (!cfg.isEmpty && table && cfg.rule !== 'kv')
                ? `<span class="acu-dash-tab-count">${countNum}</span>`
                : '';
            const diffDot = changeCount > 0 ? '<span class="acu-dash-diff-dot" title="本轮有更新"></span>' : '';

            return `
                <div class="acu-dash-tab-item ${activeCls}">
                    <button type="button" class="acu-dash-tab-btn ${activeCls}" data-group="${escapeAttr(group.groupId)}" data-slot="${escapeAttr(sid)}" data-target="${escapeAttr(tabId)}" title="${escapeAttr(title)}">
                        ${table ? `<i class="fa-solid ${escapeAttr(getIconForTableName(table.name))}"></i>` : ''}
                        <span class="acu-dash-tab-label">${escapeHtml(title)}</span>
                        ${diffDot}
                        ${countBadge}
                    </button>
                    ${(!isEditing && table) ? `
                        <button type="button" class="acu-dash-tab-jump acu-dash-table-link" data-table="${escapeAttr(table.name)}" title="跳转到「${escapeAttr(table.name)}」">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                        </button>
                    ` : ''}
                    ${isEditing ? `
                        <button type="button" class="acu-slot-setting-btn acu-slot-edit-mini" data-slot="${escapeAttr(sid)}" title="配置此卡槽">
                            <i class="fa-solid fa-cog"></i>
                        </button>
                    ` : ''}
                </div>
            `;
        }).join('');

        const panesHtml = renderedSlots.map(({ sid, body }) => {
            const tabId = `${group.groupId}-${sid}`;
            const activeCls = sid === activeSlotId ? 'active' : '';
            return `
                <div class="acu-dash-tab-pane ${activeCls}" id="${escapeAttr(tabId)}">
                    ${body.html}
                </div>
            `;
        }).join('');

        return `
            <div class="acu-dash-slot-card ${isEditing ? 'is-editing' : ''}" data-group="${escapeAttr(group.groupId)}">
                <div class="acu-dash-tab-header">${tabsHtml}</div>
                <div class="acu-dash-tab-body">${panesHtml}</div>
            </div>
        `;
    }

    function renderDashboardHtml(
        tablesByName,
        {
            isEmbedded = false,
            orderedNames = null,
            config = null,
            isEditing = false,
            dashConfig = null,
            diffMap = null,
            activeTabs = null,
            searchTerm = '',
        } = {}
    ) {
        const tables = tablesByName || {};
        const { slots, isAutoGenerated } = resolveEffectiveDashSlots(tables, orderedNames, config, dashConfig);
        const normalizedSearch = String(searchTerm || '').trim().toLowerCase();
        const charRefIndex = isDiceCharPreviewEnabled(config) ? buildCharacterRefIndex(tables) : null;

        const renderedCols = [];
        for (const col of DASHBOARD_COLUMNS) {
            const groupsHtml = col.groups
                .map(g => renderGroupCard(g, slots, tables, isEditing, diffMap, config, activeTabs, normalizedSearch, charRefIndex))
                .filter(Boolean)
                .join('');
            if (groupsHtml) {
                renderedCols.push(`<div class="acu-dash-col">${groupsHtml}</div>`);
            }
        }

        const colCount = Math.max(1, renderedCols.length);
        const bodyHtml = renderedCols.length > 0
            ? `<div class="acu-dash-grid" style="grid-template-columns: repeat(${colCount}, minmax(0, 1fr));">${renderedCols.join('')}</div>`
            : `
                <div class="acu-empty-state">
                    <i class="fa-solid ${normalizedSearch ? 'fa-magnifying-glass' : 'fa-folder-open'}"></i>
                    <span>${normalizedSearch ? `未找到匹配 “${escapeHtml(searchTerm)}” 的条目` : '暂无可展示的表格数据'}</span>
                </div>
            `;

        if (isEmbedded) {
            return `<div class="acu-dashboard-content">${bodyHtml}</div>`;
        }

        const tableList = Object.values(tables);
        const totalRows = tableList.reduce((acc, t) => acc + (Array.isArray(t?.rows) ? t.rows.length : 0), 0);
        const activeSlots = DASHBOARD_ALL_SLOT_IDS.filter(id => slots[id] && !slots[id].isEmpty).length;
        const subText = isEditing
            ? '编辑模式 · 点击槽位齿轮或加号配置'
            : `${isAutoGenerated ? '自动总览' : `自定义 ${activeSlots} 槽`} · ${tableList.length} 张表 / ${totalRows} 条记录`;

        return `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <div class="acu-title-main">
                        <i class="fa-solid fa-chart-line"></i>
                        <span class="acu-title-text">仪表盘</span>
                    </div>
                    <div class="acu-title-sub">${escapeHtml(subText)}</div>
                </div>
                <div class="acu-header-actions acu-table-header-actions">
                    <div class="acu-table-action-set">
                        ${!isEditing ? `
                            <div class="acu-search-wrapper">
                                <i class="fa-solid fa-search acu-search-icon"></i>
                                <input type="text" class="acu-search-input" id="acu-dash-search-input" placeholder="筛选仪表盘..." value="${escapeAttr(searchTerm || '')}" />
                            </div>
                        ` : ''}
                        ${isEditing ? `
                            <button type="button" class="acu-view-btn" id="acu-btn-dash-reset" title="重置为自动布局">
                                <i class="fa-solid fa-rotate-left"></i>
                            </button>
                        ` : ''}
                        <button type="button" class="acu-view-btn ${isEditing ? 'active' : ''}" id="acu-btn-dash-edit" title="${isEditing ? '完成布局编辑' : '自定义仪表盘卡槽'}">
                            <i class="fa-solid ${isEditing ? 'fa-check' : 'fa-pen-to-square'}"></i>
                        </button>
                    </div>
                    <div class="acu-panel-control-set">
                        <button type="button" class="acu-view-btn" id="acu-btn-refresh" title="刷新数据">
                            <i class="fa-solid fa-sync-alt"></i>
                        </button>
                        <div class="acu-height-control">
                            <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${TAB_DASHBOARD}" title="拖动调整高度 (双击顶栏重置)"></i>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭仪表盘">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="acu-panel-content acu-dashboard-content">
                ${bodyHtml}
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

    function mountEmbeddedDashboard(htmlContent, themeClass, cssVarsInline, { isEditing = false } = {}) {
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

        const isCollapsed = getDashEmbCollapsed();
        let $container = $('.acu-embedded-dashboard-container');

        const ctrlHtml = `
            <div style="display:flex; align-items:center; gap:8px;">
                <i class="fa-solid fa-chart-line" style="color:var(--acu-accent);"></i>
                <span style="font-weight:700; color:var(--acu-text-main); font-size:13px;">仪表盘</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
                <button type="button" class="acu-view-btn ${isEditing ? 'active' : ''}" id="acu-btn-dash-edit" title="${isEditing ? '退出布局编辑' : '自定义仪表盘卡槽'}">
                    <i class="fa-solid ${isEditing ? 'fa-check' : 'fa-pen-to-square'}"></i>
                </button>
                <i class="fa-solid fa-chevron-down" style="font-size:11px; color:var(--acu-text-sub);"></i>
            </div>
        `;

        if ($container.length && $container.parent()[0] === $target[0]) {
            $container
                .attr('class', `acu-embedded-dashboard-container ${ROOT_CLASS} ${themeClass}`)
                .attr('style', cssVarsInline);
            $container.find('.acu-dash-ctrl-bar')
                .toggleClass('expanded', !isCollapsed)
                .html(ctrlHtml);
            $container.find('.acu-dash-content-wrapper')
                .toggleClass('is-collapsed', isCollapsed)
                .html(htmlContent);
            return;
        }

        $container.remove();
        $container = $(`
            <div class="acu-embedded-dashboard-container ${ROOT_CLASS} ${escapeAttr(themeClass)}" style="${escapeAttr(cssVarsInline)}">
                <div class="acu-dash-ctrl-bar ${isCollapsed ? '' : 'expanded'}">
                    ${ctrlHtml}
                </div>
                <div class="acu-dash-content-wrapper ${isCollapsed ? 'is-collapsed' : ''}">
                    ${htmlContent}
                </div>
            </div>
        `.trim());

        const $opts = $target.find('.acu-embedded-options-container');
        if ($opts.length) $opts.before($container);
        else $target.append($container);
    }

    function toggleEmbeddedDashboardCollapse($container) {
        const nextCollapsed = !getDashEmbCollapsed();
        saveDashEmbCollapsed(nextCollapsed);
        $container.find('.acu-dash-content-wrapper').toggleClass('is-collapsed', nextCollapsed);
        $container.find('.acu-dash-ctrl-bar').toggleClass('expanded', !nextCollapsed);
    }

    Object.assign(exports, { DASHBOARD_COLUMNS, DASHBOARD_AUTO_SLOT_ORDER, DASHBOARD_ALL_SLOT_IDS, resolveEffectiveDashSlots, renderDashboardHtml, findLastAiMessageBlock, mountEmbeddedDashboard, toggleEmbeddedDashboardCollapse });
  },
  './tableView.js': function (exports, __require) {
    /**
     * 数据表格面板渲染（骰子前端 UI 风格）：
     * - 双行左标题（.acu-title-main + .acu-title-sub）与右侧分组幽灵动作条（.acu-table-action-set + .acu-panel-control-set）
     * - 顶栏内置倒序切换、单列/双列切换、胶囊搜索框、新增行、多选删除、高度拖拽与关闭按钮
     * - 选项表特殊化渲染（骰子前端可点击叙事条目面板，支持自定义绑定与原始编辑入口）
     * - 所有数据卡片严格按从左到右前后顺序排列（高亮在原地生效，绝不打乱条目顺序）
     * - 完整保留 2.2+ 表锁角标、row_id 精确变更 Diff 高亮与全量 XSS 转义
     */

    const { isCellLocked, isRowLocked } = __require('./data.js');
    const { buildCharacterRefIndex, formatCardTitleDisplay, isDiceCharPreviewEnabled, renderDiceCellContent, } = __require('./diceCompat.js');
    const { isRowFavorited } = __require('./favorites.js');
    const { renderCustomIconSlotHtml } = __require('./iconPresets.js');
    const { extractOptionEntries } = __require('./optionsPanel.js');
    const { getSpecializationDef, renderSpecializedRowsHtml, resolveTableSpecialization, } = __require('./specialize.js');
    const { getReverseOrderTables, getTableStyles } = __require('./storage.js');
    const { escapeAttr, escapeHtml, escapeHtmlWithLineBreaks, getIconForTableName, normalizeCellValue, normalizeDisplayNewlines, } = __require('./utils.js');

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

    function renderOptionTablePanelHtml(table, state, config) {
        const tableName = table.name;
        const safeTableName = escapeHtml(tableName);
        const attrTableName = escapeAttr(tableName);
        const iconClass = getIconForTableName(tableName);
        const isReversed = getReverseOrderTables().includes(tableName);
        const searchTerm = (state.searchTerm || '').trim().toLowerCase();

        let entries = extractOptionEntries(table).map(entry => {
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${entry.rowId}`));
            const isCellChanged = Boolean(
                config.highlightNew && (
                    isRowNew || state.diffMap.has(`${table.key}::cell::${entry.rowId}::${entry.colIdx}`)
                )
            );
            return { ...entry, isChanged: isCellChanged };
        });

        const totalCount = entries.length;
        if (searchTerm) {
            entries = entries.filter(item =>
                item.text.toLowerCase().includes(searchTerm) || item.header.toLowerCase().includes(searchTerm)
            );
        }
        if (isReversed) {
            entries = [...entries].reverse();
        }

        const itemsPerPage = Math.max(1, Number(config.itemsPerPage) || 20);
        const displayTotal = entries.length;
        const totalPages = Math.max(1, Math.ceil(displayTotal / itemsPerPage));
        if (state.currentPage > totalPages) state.currentPage = 1;
        if (state.currentPage < 1) state.currentPage = 1;

        const startIdx = (state.currentPage - 1) * itemsPerPage;
        const endIdx = startIdx + itemsPerPage;
        const sliced = entries.slice(startIdx, endIdx);

        const subText = displayTotal === 0
            ? (searchTerm ? `无匹配选项 (共 ${totalCount} 项)` : '暂无可点击选项')
            : `(${startIdx + 1}-${Math.min(endIdx, displayTotal)} / 共${displayTotal}项${searchTerm ? ` · 筛选自${totalCount}` : ''})`;

        const rowsHtml = sliced.length > 0
            ? sliced.map((item, idx) => {
                const displayIndex = startIdx + idx + 1;
                const hlCls = item.isChanged ? 'acu-highlight-changed' : '';
                const normalizedOptText = normalizeDisplayNewlines(item.text);
                return `
                    <button type="button" class="acu-opt-btn acu-option-table-row ${hlCls}"
                            data-opt-val="${escapeAttr(normalizedOptText)}"
                            data-key="${escapeAttr(table.key)}"
                            data-tname="${attrTableName}"
                            data-row="${item.dataRowIdx}"
                            data-col="${item.colIdx}"
                            title="${escapeAttr(item.header)}">
                        <span class="acu-option-table-index">#${displayIndex}</span>
                        <span class="acu-option-table-text">${escapeHtmlWithLineBreaks(item.text)}</span>
                    </button>
                `;
            }).join('')
            : `<div class="acu-option-table-empty">${searchTerm ? `未找到匹配 “${escapeHtml(state.searchTerm)}” 的选项` : '暂无可点击选项'}</div>`;

        let html = `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <div class="acu-title-main">
                        <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                        <span class="acu-title-text">${safeTableName}</span>
                    </div>
                    <div class="acu-title-sub">
                        <span>${escapeHtml(subText)}</span>
                        ${isReversed ? '<span style="color:var(--acu-accent);">↓倒序</span>' : ''}
                    </div>
                </div>
                <div class="acu-header-actions acu-table-header-actions">
                    <div class="acu-table-action-set">
                        <button type="button" class="acu-view-btn" id="acu-btn-edit-option-row" data-table="${attrTableName}" title="编辑选项表内容">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        ${totalCount > 1 ? `
                            <button type="button" class="acu-view-btn acu-reverse-btn ${isReversed ? 'active' : ''}" data-table="${attrTableName}" data-reversed="${isReversed ? 'true' : 'false'}" title="${isReversed ? '当前：倒序，点击切正序' : '当前：正序，点击切倒序'}">
                                <i class="fa-solid ${isReversed ? 'fa-sort-amount-up' : 'fa-sort-amount-down'}"></i>
                            </button>
                        ` : ''}
                        <div class="acu-search-wrapper">
                            <i class="fa-solid fa-search acu-search-icon"></i>
                            <input type="text" class="acu-search-input" id="acu-search-input" placeholder="搜索选项..." value="${escapeAttr(state.searchTerm || '')}" />
                        </div>
                    </div>
                    <div class="acu-panel-control-set">
                        <button type="button" class="acu-view-btn" id="acu-btn-refresh" title="刷新数据">
                            <i class="fa-solid fa-sync-alt"></i>
                        </button>
                        <div class="acu-height-control">
                            <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${attrTableName}" title="拖动调整高度 (双击顶栏重置)"></i>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="acu-panel-content acu-option-table-content">
                <div class="acu-card-grid acu-option-table-grid">
                    <div class="acu-option-panel acu-option-table-panel">
                        ${rowsHtml}
                    </div>
                </div>
            </div>
        `;

        if (totalPages > 1) {
            const range = buildPageRange(state.currentPage, totalPages);
            const pageBtns = range.map(p => (
                p === '...'
                    ? '<span class="acu-page-info">...</span>'
                    : `<button type="button" class="acu-page-btn ${p === state.currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`
            )).join('');

            html += `
                <div class="acu-panel-footer">
                    <button type="button" class="acu-page-btn" data-page="${state.currentPage - 1}" ${state.currentPage <= 1 ? 'disabled' : ''}>
                        <i class="fa-solid fa-chevron-left"></i>
                    </button>
                    ${pageBtns}
                    <button type="button" class="acu-page-btn" data-page="${state.currentPage + 1}" ${state.currentPage >= totalPages ? 'disabled' : ''}>
                        <i class="fa-solid fa-chevron-right"></i>
                    </button>
                </div>
            `;
        }

        return html;
    }

    function renderTablePanelHtml(table, state, config) {
        const specId = table ? resolveTableSpecialization(table.name, config) : 'default';
        const specDef = specId !== 'default' ? getSpecializationDef(specId, config) : null;
        if (table && (specId === 'option' || specDef?.baseLayout === 'option')) {
            return renderOptionTablePanelHtml(table, state, config);
        }

        const tableName = table.name;
        const safeTableName = escapeHtml(tableName);
        const attrTableName = escapeAttr(tableName);
        const iconClass = getIconForTableName(tableName);
        const hasPendingDeletes = state.pendingDeletes.size > 0;

        // 空表状态：采用骰子前端 .acu-empty-state，并保留新增行/刷新/高度/关闭控制
        if (!table || !table.rows.length) {
            return `
                <div class="acu-panel-header">
                    <div class="acu-panel-title">
                        <div class="acu-title-main">
                            <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                            <span class="acu-title-text">${safeTableName}</span>
                        </div>
                        <div class="acu-title-sub">暂无可浏览条目</div>
                    </div>
                    <div class="acu-header-actions acu-table-header-actions">
                        <div class="acu-table-action-set">
                            <button type="button" class="acu-view-btn" id="acu-btn-add-row" data-table="${attrTableName}" title="新增一行">
                                <i class="fa-solid fa-plus"></i>
                            </button>
                        </div>
                        <div class="acu-panel-control-set">
                            <button type="button" class="acu-view-btn ${hasPendingDeletes ? 'acu-btn-save-mode' : ''}" id="acu-btn-refresh" title="${hasPendingDeletes ? '确认删除已标记行' : '刷新数据'}">
                                <i class="fa-solid ${hasPendingDeletes ? 'fa-save' : 'fa-sync-alt'}"></i>
                            </button>
                            <div class="acu-height-control">
                                <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${attrTableName}" title="拖动调整高度 (双击顶栏重置)"></i>
                            </div>
                            <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                                <i class="fa-solid fa-times"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="acu-panel-content ${specDef?.baseLayout === 'timeline' ? 'acu-panel-scroll-y' : ''}">
                    <div class="acu-empty-state">
                        <i class="fa-regular fa-folder-open"></i>
                        <span>暂无数据，点击右上角「+」可直接新增记录</span>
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
        const isGridMode = currentStyle === 'grid';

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
        processedRows.sort((a, b) => (
            isReversed
                ? b.row.dataRowIdx - a.row.dataRowIdx
                : a.row.dataRowIdx - b.row.dataRowIdx
        ));

        const totalCount = table.rows.length;
        const displayTotal = processedRows.length;
        const totalPages = Math.max(1, Math.ceil(displayTotal / itemsPerPage));
        if (state.currentPage > totalPages) state.currentPage = 1;
        if (state.currentPage < 1) state.currentPage = 1;

        const startIdx = (state.currentPage - 1) * itemsPerPage;
        const endIdx = startIdx + itemsPerPage;
        const slicedRows = processedRows.slice(startIdx, endIdx);

        let selectedCount = 0;
        for (const item of state.pendingDeletes.values()) {
            if (item.sheetKey === table.key) selectedCount++;
        }

        const subText = displayTotal === 0
            ? `无匹配记录 (共 ${totalCount} 项)`
            : `(${startIdx + 1}-${Math.min(endIdx, displayTotal)} / 共${displayTotal}项${searchTerm ? ` · 筛选自${totalCount}` : ''})`;

        let html = `
            <div class="acu-panel-header">
                <div class="acu-panel-title">
                    <div class="acu-title-main">
                        <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                        <span class="acu-title-text">${safeTableName}</span>
                    </div>
                    <div class="acu-title-sub">
                        <span>${escapeHtml(subText)}</span>
                        ${specDef ? `<span class="acu-spec-badge-tag"><i class="fa-solid ${escapeAttr(specDef.icon)}"></i>${escapeHtml(specDef.name)}</span>` : ''}
                        ${isReversed ? '<span style="color:var(--acu-accent);">↓倒序</span>' : ''}
                        ${(state.isMultiSelectMode && selectedCount > 0) ? `<span class="acu-panel-pill">已选 ${selectedCount}</span>` : ''}
                    </div>
                </div>
                <div class="acu-header-actions acu-table-header-actions">
                    <div class="acu-table-action-set">
                        <button type="button" class="acu-view-btn" id="acu-btn-add-row" data-table="${attrTableName}" title="新增一行">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                        ${state.isMultiSelectMode
                            ? '<button type="button" class="acu-view-btn active" id="acu-btn-exit-multiselect" title="退出多选"><i class="fa-solid fa-check-double"></i></button>'
                            : '<button type="button" class="acu-view-btn" id="acu-btn-multiselect" title="多选删除"><i class="fa-solid fa-check-square"></i></button>'}
                        ${totalCount > 1 ? `
                            <button type="button" class="acu-view-btn acu-reverse-btn ${isReversed ? 'active' : ''}" data-table="${attrTableName}" data-reversed="${isReversed ? 'true' : 'false'}" title="${isReversed ? '当前：倒序（新→旧），点击切正序' : '当前：正序（旧→新），点击切倒序'}">
                                <i class="fa-solid ${isReversed ? 'fa-sort-amount-up' : 'fa-sort-amount-down'}"></i>
                            </button>
                        ` : ''}
                        ${specId === 'default' ? `
                            <button type="button" class="acu-view-btn" id="acu-btn-switch-style" data-table="${attrTableName}" title="切换视图 (当前：${isGridMode ? '双列网格' : '单列列表'})">
                                <i class="fa-solid ${isGridMode ? 'fa-th-large' : 'fa-list'}"></i>
                            </button>
                        ` : ''}
                        <div class="acu-search-wrapper">
                            <i class="fa-solid fa-search acu-search-icon"></i>
                            <input type="text" class="acu-search-input" id="acu-search-input" placeholder="搜索全部..." value="${escapeAttr(state.searchTerm || '')}" />
                        </div>
                    </div>
                    <div class="acu-panel-control-set">
                        <button type="button" class="acu-view-btn ${hasPendingDeletes ? 'acu-btn-save-mode' : ''}" id="acu-btn-refresh" title="${hasPendingDeletes ? '确认删除已标记行' : '刷新数据'}">
                            <i class="fa-solid ${hasPendingDeletes ? 'fa-save' : 'fa-sync-alt'}"></i>
                        </button>
                        <div class="acu-height-control">
                            <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${attrTableName}" title="拖动调整高度 (双击顶栏重置)"></i>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭">
                            <i class="fa-solid fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="acu-panel-content ${specDef?.baseLayout === 'timeline' ? 'acu-panel-scroll-y' : ''}">
        `;

        const specializedHtml = (slicedRows.length > 0 && specId !== 'default')
            ? renderSpecializedRowsHtml(specId, table, slicedRows, state, config)
            : null;

        if (specializedHtml) {
            html += `${specializedHtml}</div>`;
        } else {
            html += '<div class="acu-card-grid">';

            const charRefIndex = isDiceCharPreviewEnabled(config) ? buildCharacterRefIndex(state.regularTables) : null;

            if (slicedRows.length === 0) {
                html += `<div class="acu-empty-state"><i class="fa-solid fa-magnifying-glass"></i><span>未找到匹配 “${escapeHtml(state.searchTerm)}” 的记录</span></div>`;
            }

            for (const { row } of slicedRows) {
                const realIndex = row.dataRowIdx;
                const deleteKey = `${table.key}::${row.rowId}`;
                const isPendingDelete = state.pendingDeletes.has(deleteKey);
                const rowLocked = isRowLocked(table, realIndex);
                const rawTitle = normalizeCellValue(row.cells[titleColIndex]).trim() || '未命名';
                const displayTitle = formatCardTitleDisplay(tableName, rawTitle, config);
                const showDefaultIndex = titleColIndex === (table.visibleColIndices[0] || 1);
                const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
                const isBookmarked = isRowFavorited(tableName, row.rowId);
                const selfContext = { tableName, dataRowIdx: realIndex };

                const bodyCols = table.visibleColIndices.filter(cIdx => {
                    if (cIdx === titleColIndex) return false;
                    const trimmed = normalizeCellValue(row.cells[cIdx]).trim();
                    return trimmed !== 'auto_merged';
                });

                const preparedBodyCells = [];
                for (const cIdx of bodyCols) {
                    const rawHeaderName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
                    const cellText = normalizeCellValue(row.cells[cIdx]);
                    const trimmed = cellText.trim();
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
                    preparedBodyCells.push({ cIdx, trimmed, rendered, isFullWidth });
                }

                let bodyRowsHtml = '';
                let gridColCount = 0;

                for (let i = 0; i < preparedBodyCells.length; i++) {
                    const { cIdx, rendered, isFullWidth } = preparedBodyCells[i];

                    const cellLocked = isCellLocked(table, realIndex, cIdx);
                    const isCellChanged = Boolean(
                        config.highlightNew && (
                            isRowNew || state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)
                        )
                    );
                    const highlightCls = isCellChanged ? 'acu-highlight-changed' : '';
                    const lockedCls = cellLocked && !rowLocked ? 'acu-cell-locked' : '';
                    const lockTag = (cellLocked || rowLocked) ? '<i class="fa-solid fa-lock acu-lock-icon" title="已锁定"></i>' : '';

                    let spanFull = false;
                    if (isGridMode) {
                        if (isFullWidth || codeIdx > 0) {
                            spanFull = true;
                            gridColCount = 0;
                        } else {
                            gridColCount++;
                            const nextItem = preparedBodyCells[i + 1];
                            const nextIsFull = !nextItem || nextItem.isFullWidth;
                            if (gridColCount % 2 === 1 && nextIsFull) {
                                spanFull = true;
                                gridColCount = 0;
                            }
                        }
                    }

                    const hideLabelCls = rendered.hideLabel ? 'acu-hide-label' : '';
                    const attrs = `data-key="${escapeAttr(table.key)}" data-tname="${attrTableName}" data-row="${realIndex}" data-rowid="${escapeAttr(row.rowId)}" data-col="${cIdx}"`;
                    bodyRowsHtml += `
                        <div class="acu-card-row acu-cell ${spanFull ? 'acu-grid-span-full' : ''} ${hideLabelCls} ${lockedCls}" ${attrs}>
                            <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}${lockTag}</span></div>
                            <div class="acu-card-value ${highlightCls}">${rendered.contentHtml}</div>
                        </div>
                    `;
                }

                html += `
                    <div class="acu-data-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                        ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                        <div class="acu-card-header">
                            ${(showDefaultIndex || rowLocked) ? `<span class="acu-card-index">${showDefaultIndex ? `#${realIndex + 1}` : ''}${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}</span>` : ''}
                            ${renderCustomIconSlotHtml(tableName, rawTitle, { sizeClass: 'sm' })}
                            <span class="acu-cell acu-editable-title ${isRowNew ? 'acu-highlight-changed' : ''}"
                                  data-key="${escapeAttr(table.key)}"
                                  data-tname="${attrTableName}"
                                  data-row="${realIndex}"
                                  data-rowid="${escapeAttr(row.rowId)}"
                                  data-col="${titleColIndex}"
                                  title="点击操作：${escapeAttr(rawTitle)}">${escapeHtml(displayTitle)}</span>
                            <button type="button" class="acu-bookmark-btn ${isBookmarked ? 'bookmarked' : ''}"
                                    data-sheet-key="${escapeAttr(table.key)}"
                                    data-tname="${attrTableName}"
                                    data-rowid="${escapeAttr(row.rowId)}"
                                    data-title="${escapeAttr(rawTitle)}"
                                    title="${isBookmarked ? '取消书签' : '添加书签'}">
                                <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
                            </button>
                            ${state.isMultiSelectMode ? `
                                <input type="checkbox" class="acu-card-checkbox"
                                       data-delete-key="${escapeAttr(deleteKey)}"
                                       data-sheet-key="${escapeAttr(table.key)}"
                                       data-row-id="${escapeAttr(row.rowId)}"
                                       data-tname="${attrTableName}"
                                       ${isPendingDelete ? 'checked' : ''} />
                            ` : ''}
                        </div>
                        <div class="acu-card-body ${isGridMode ? 'view-grid' : 'view-list'}">
                            ${bodyRowsHtml || '<div class="acu-empty-hint">无其他字段</div>'}
                        </div>
                    </div>
                `;
            }

            html += '</div></div>';
        }

        if (totalPages > 1) {
            const range = buildPageRange(state.currentPage, totalPages);
            const pageBtns = range.map(p => (
                p === '...'
                    ? '<span class="acu-page-info">...</span>'
                    : `<button type="button" class="acu-page-btn ${p === state.currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`
            )).join('');

            html += `
                <div class="acu-panel-footer">
                    <button type="button" class="acu-page-btn" data-page="${state.currentPage - 1}" ${state.currentPage <= 1 ? 'disabled' : ''}>
                        <i class="fa-solid fa-chevron-left"></i>
                    </button>
                    ${pageBtns}
                    <button type="button" class="acu-page-btn" data-page="${state.currentPage + 1}" ${state.currentPage >= totalPages ? 'disabled' : ''}>
                        <i class="fa-solid fa-chevron-right"></i>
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
     * 行动选项面板（骰子前端叙事条风）：
     * 从选项表提取有效选项，安全转义渲染并嵌入最新 AI 消息底部
     */

    const { ROOT_CLASS } = __require('./constants.js');
    const { findLastAiMessageBlock } = __require('./dashboard.js');
    const { getJQ } = __require('./host.js');
    const { getOptCollapsed, saveOptCollapsed } = __require('./storage.js');
    const { escapeAttr, escapeHtmlWithLineBreaks, normalizeCellValue, normalizeDisplayNewlines, } = __require('./utils.js');

    function extractOptionEntries(table) {
        const entries = [];
        if (!table || !Array.isArray(table.rows)) return entries;
        const headers = Array.isArray(table.headers) ? table.headers : [];
        for (const row of table.rows) {
            for (const cIdx of table.visibleColIndices) {
                const text = normalizeCellValue(row.cells[cIdx]).trim();
                if (!text || text === 'auto_merged' || text === '暂无') continue;
                entries.push({
                    text,
                    header: normalizeCellValue(headers[cIdx]).trim() || `选项${cIdx}`,
                    dataRowIdx: row.dataRowIdx,
                    rowId: row.rowId,
                    colIdx: cIdx,
                });
            }
        }
        return entries;
    }

    function extractOptionItems(optionTables) {
        const items = [];
        for (const table of optionTables || []) {
            for (const entry of extractOptionEntries(table)) {
                items.push(entry.text);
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
            .map((text, idx) => `<button class="acu-opt-btn" type="button" data-opt-idx="${idx}" data-opt-val="${escapeAttr(normalizeDisplayNewlines(text))}"><span class="acu-opt-btn-text">${escapeHtmlWithLineBreaks(text)}</span></button>`)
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
                .attr('class', `acu-embedded-options-container ${ROOT_CLASS} ${themeClass}`)
                .attr('style', cssVarsInline)
                .show();
            $container.find('.acu-option-panel')
                .toggleClass('collapsed', isCollapsed)
                .html(`
                    <div class="acu-opt-header">
                        <span><i class="fa-solid fa-list-check"></i> 行动选项 (${items.length})</span>
                        <span class="acu-opt-chevron" aria-hidden="true"></span>
                    </div>
                    ${btnsHtml}
                `);
            return;
        }

        $container.remove();
        $container = $(`
            <div class="acu-embedded-options-container ${ROOT_CLASS} ${escapeAttr(themeClass)}" style="${escapeAttr(cssVarsInline)}">
                <div class="acu-option-panel ${isCollapsed ? 'collapsed' : ''}">
                    <div class="acu-opt-header">
                        <span><i class="fa-solid fa-list-check"></i> 行动选项 (${items.length})</span>
                        <span class="acu-opt-chevron" aria-hidden="true"></span>
                    </div>
                    ${btnsHtml}
                </div>
            </div>
        `.trim());

        $target.append($container);
    }

    function toggleEmbeddedOptionsCollapse($container) {
        const nextCollapsed = !getOptCollapsed();
        saveOptCollapsed(nextCollapsed);
        $container.find('.acu-option-panel').toggleClass('collapsed', nextCollapsed);
    }

    Object.assign(exports, { extractOptionEntries, extractOptionItems, computeOptionGridColumns, buildOptionsHtml, mountEmbeddedOptions, toggleEmbeddedOptionsCollapse });
  },
  './modals.js': function (exports, __require) {
    /**
     * 弹窗与交互菜单模块（骰子前端 UI 风格）：
     * - 骰子风格卡片快速预览（.acu-preview-overlay > .acu-data-card）
     * - 单元格上下文菜单（编辑、整行编辑、新增行、2.2+ 锁定/解锁行与单元格、删除/恢复）
     * - 单元格 / 整行 / 新增行编辑弹窗（DOM .val() 设值，彻底杜绝 </textarea> 注入）
     * - 骰子风格 380px 设置弹窗（可折叠分组、分段开关、步进器、内置表格显示/倒序/排序管理、2.2+ 主题同步）
     */

    const { ACTION_BUTTON_DEFS, DEFAULT_ACTION_ORDER, EVENT_NS, FONTS, HIGHLIGHT_COLORS, ROOT_CLASS, SCRIPT_VERSION, TAB_CHANGES, TAB_DASHBOARD, TAB_FAVORITES, TAB_VARIABLES, } = __require('./constants.js');
    const { showConfigBackupModal } = __require('./configBackup.js');
    const { getAllThemeOptions, showCustomThemeStudioModal, } = __require('./customThemes.js');
    const { DASHBOARD_ALL_SLOT_IDS, resolveEffectiveDashSlots, } = __require('./dashboard.js');
    const { crudService, isCellLocked, isRowDeleteBlockedByLock, isRowLocked, } = __require('./data.js');
    const { showDebugConsoleModal } = __require('./debugTools.js');
    const { buildCharacterRefIndex, formatCardTitleDisplay, isDiceCharPreviewEnabled, renderDiceCellContent, } = __require('./diceCompat.js');
    const { getAllFavoriteTags, isRowFavorited, toggleFavoriteRow } = __require('./favorites.js');
    const { getDB, getHostDocument, getHostWindow, getJQ, showToast } = __require('./host.js');
    const { buildIconPackExportData, collectIconPresetCandidates, deleteIconPreset, getIconPresetEntry, importIconPackData, resolveIconAssetUrl, safeFileReadAsDataUrl, safeFileReadAsText, saveLocalIconPreset, saveUrlIconPreset, validateLocalIconFile, } = __require('./iconPresets.js');
    const { SPEC_BASE_LAYOUTS, SPEC_ICON_PRESETS, createDefaultSpecializationsClone, deleteCustomSpecialization, exportSpecializationsData, getAllSpecializationDefs, getNormalizedSpecializations, getSpecializationDef, importSpecializationsData, isTableOptionSpecialized, matchSpecializationByKeywords, parseKeywordInput, upsertSpecializationConfig, } = __require('./specialize.js');
    const { DEFAULT_REGEX_PRESET_ID, REGEX_PRESET_VERSION, createRegexPreset, deleteRegexPreset, deleteRegexRule, exportActiveRegexPresetData, formatRuleScopeSummary, getActiveRegexPreset, getAllRegexPresets, importRegexPresetData, importTavernRegexPayload, isRegexAutoApplyEnabled, resetDefaultRegexPreset, setActiveRegexPreset, setRegexAutoApplyEnabled, toggleRegexRuleEnabled, upsertRegexRule, } = __require('./tableRegex.js');
    const { clearLocalFrontendCache, getActiveTabState, getConfig, getDashConfig, getHiddenTables, getReverseOrderTables, getSavedActionOrder, getSavedTableOrder, getSettingsActiveTab, getTableStyles, saveActionOrder, saveConfig, saveDashConfig, saveHiddenTables, saveReverseOrderTables, saveSettingsActiveTab, saveTableOrder, saveTableStyles, } = __require('./storage.js');
    const { applyConfigStyles, buildCssVarsObject, cssVarsToInlineStyle } = __require('./styles.js');
    const { clamp, escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue, normalizeDisplayNewlines, } = __require('./utils.js');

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

    function getOverlayStyleAttr(config) {
        return escapeAttr(cssVarsToInlineStyle(buildCssVarsObject(config)));
    }

    function renderSegmented(id, label, options, selectedValue) {
        return `
            <div class="acu-setting-segmented" id="${escapeAttr(id)}" role="radiogroup" aria-label="${escapeAttr(label)}">
                ${options.map(opt => {
                    const active = String(opt.value) === String(selectedValue);
                    return `<button type="button" class="acu-setting-segmented-option ${active ? 'active' : ''}" data-value="${escapeAttr(opt.value)}" role="radio" aria-checked="${active ? 'true' : 'false'}">${escapeHtml(opt.label)}</button>`;
                }).join('')}
            </div>
        `;
    }

    function showQuickViewModal(row, table, titleColIdx, allTables = null, opts = {}) {
        const $ = getJQ();
        if (!$ || !row || !table) return;
        const config = getConfig();
        $('.acu-preview-overlay').remove();

        const history = Array.isArray(opts.history) ? opts.history : [];
        const onJumpTable = typeof opts.onJumpTable === 'function' ? opts.onJumpTable : null;
        const onFavoriteChanged = typeof opts.onFavoriteChanged === 'function' ? opts.onFavoriteChanged : null;

        const headers = table.headers || [];
        const currentStyle = getTableStyles()[table.name] || 'list';
        const isGridMode = currentStyle === 'grid';
        const resolvedTitleCol = (Number.isInteger(titleColIdx) && titleColIdx > 0)
            ? titleColIdx
            : (table.visibleColIndices[0] || 1);
        const rawTitleVal = normalizeCellValue(row.cells[resolvedTitleCol]).trim() || table.name;
        const titleVal = formatCardTitleDisplay(table.name, rawTitleVal, config);
        const charPreviewOn = isDiceCharPreviewEnabled(config);
        const charRefIndex = charPreviewOn && allTables ? buildCharacterRefIndex(allTables) : null;
        const selfContext = { tableName: table.name, dataRowIdx: row.dataRowIdx };

        const bodyCols = table.visibleColIndices.filter(cIdx => {
            const trimmed = normalizeCellValue(row.cells[cIdx]).trim();
            return trimmed !== 'auto_merged';
        });

        const preparedRows = [];
        for (const cIdx of bodyCols) {
            const rawHeaderName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
            const rawCell = normalizeCellValue(row.cells[cIdx]);
            const rendered = renderDiceCellContent({
                rawHeaderName,
                cell: rawCell,
                config,
                charRefIndex,
                selfContext,
                allowHideLabel: true,
                hideInvalid: true,
            });
            if (!rendered.shouldRender) continue;
            const trimmed = rawCell.trim();
            const isFull = rendered.hideLabel || rendered.isRichBlock || trimmed.length > 42 || normalizeDisplayNewlines(trimmed).includes('\n');
            preparedRows.push({ rendered, isFull });
        }

        const rowsHtml = preparedRows.map(({ rendered, isFull }, i) => {
            const isLastOdd = isGridMode && i === preparedRows.length - 1 && preparedRows.length % 2 === 1;
            const hideLabelCls = rendered.hideLabel ? 'acu-hide-label' : '';
            return `
                <div class="acu-card-row ${isLastOdd || isFull ? 'acu-grid-span-full' : ''} ${hideLabelCls}" style="cursor:default;">
                    <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}</span></div>
                    <div class="acu-card-value">${rendered.contentHtml}</div>
                </div>
            `;
        }).join('');

        const isFav = isRowFavorited(table.name, row.rowId);
        const favBtnHtml = `<button type="button" class="acu-card-preview-btn acu-bookmark-btn ${isFav ? 'bookmarked' : ''}" id="qv-bookmark" title="${isFav ? '取消书签' : '添加书签'}"><i class="fa-${isFav ? 'solid' : 'regular'} fa-bookmark"></i></button>`;
        const backBtnHtml = history.length > 0
            ? '<button type="button" class="acu-card-preview-btn" id="qv-back" title="返回上一张卡片"><i class="fa-solid fa-arrow-left"></i></button>'
            : '';
        const jumpBtnHtml = onJumpTable
            ? `<button type="button" class="acu-card-preview-btn" id="qv-jump-table" title="打开「${escapeAttr(table.name)}」表格"><i class="fa-solid fa-arrow-up-right-from-square"></i></button>`
            : '';

        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const $overlay = $(`
            <div class="acu-preview-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-data-card">
                    <div class="acu-card-header">
                        ${backBtnHtml}
                        <span class="acu-card-index"><i class="fa-solid ${escapeAttr(getIconForTableName(table.name))}"></i> ${escapeHtml(table.name)}</span>
                        <span class="acu-editable-title" style="cursor:default;" title="${escapeAttr(rawTitleVal)}">${escapeHtml(titleVal)}</span>
                        <div class="acu-card-preview-actions">
                            ${favBtnHtml}
                            ${jumpBtnHtml}
                            <button type="button" class="acu-card-preview-close" id="qv-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                    </div>
                    <div class="acu-card-body ${isGridMode ? 'view-grid' : 'view-list'}">
                        ${rowsHtml || '<div class="acu-empty-hint">暂无内容</div>'}
                    </div>
                </div>
            </div>
        `.trim());
        $('body').append($overlay);

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $overlay.remove();
        };
        unbindEsc = bindEscToClose(close);

        $overlay.find('#qv-bookmark').on('click', function () {
            const res = toggleFavoriteRow({
                sheetKey: table.key,
                tableName: table.name,
                rowId: row.rowId,
                title: rawTitleVal,
            });
            $(this)
                .toggleClass('bookmarked', res.favorited)
                .attr('title', res.favorited ? '取消书签' : '添加书签')
                .find('i')
                .attr('class', `fa-${res.favorited ? 'solid' : 'regular'} fa-bookmark`);
            showToast('info', res.favorited ? '已加入收藏夹' : '已取消书签');
            if (onFavoriteChanged) onFavoriteChanged();
        });
        $overlay.find('#qv-back').on('click', () => {
            const prev = history[history.length - 1];
            if (!prev) return;
            unbindEsc();
            showQuickViewModal(prev.row, prev.table, prev.titleColIdx, allTables, {
                history: history.slice(0, -1),
                onJumpTable,
                onFavoriteChanged,
            });
        });
        $overlay.find('#qv-jump-table').on('click', () => {
            close();
            if (onJumpTable) onJumpTable(table.name);
        });
        $overlay.on('click', '.acu-char-ref-link', function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (!allTables || !isDiceCharPreviewEnabled(getConfig())) return;
            const refTableName = $(this).attr('data-ref-table');
            const refRowIdx = Number($(this).attr('data-ref-row'));
            const refColAttr = $(this).attr('data-ref-col');
            const refColIdx = refColAttr !== undefined && refColAttr !== '' ? Number(refColAttr) : undefined;
            const targetTable = refTableName && allTables[refTableName];
            const targetRow = targetTable && targetTable.rows[refRowIdx];
            if (targetTable && targetRow) {
                unbindEsc();
                showQuickViewModal(targetRow, targetTable, refColIdx, allTables, {
                    history: [...history, { row, table, titleColIdx: resolvedTitleCol }],
                    onJumpTable,
                    onFavoriteChanged,
                });
            }
        });
        $overlay.find('#qv-close').on('click', close);
        $overlay.on('click', e => {
            if ($(e.target).hasClass('acu-preview-overlay')) close();
        });
    }

    function showEditCellModal({ title = '编辑单元格内容', initialValue = '', onSave }) {
        const $ = getJQ();
        if (!$) return;
        const config = getConfig();
        $('.acu-edit-overlay').remove();
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;

        const $dialog = $(`
            <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-edit-dialog ${themeCls}">
                    <div class="acu-edit-header">
                        <span>${escapeHtml(title)}</span>
                    </div>
                    <div class="acu-edit-body">
                        <textarea class="acu-edit-textarea" spellcheck="false"></textarea>
                    </div>
                    <div class="acu-dialog-btns">
                        <button type="button" class="acu-dialog-btn" id="dlg-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                        <button type="button" class="acu-dialog-btn acu-btn-confirm" id="dlg-save" title="Ctrl+Enter 保存"><i class="fa-solid fa-check"></i> 保存</button>
                    </div>
                </div>
            </div>
        `.trim());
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
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;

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
            <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-edit-dialog ${themeCls}">
                    <div class="acu-edit-header">
                        <span>整体编辑：${escapeHtml(table.name)} (#${row.dataRowIdx + 1})</span>
                    </div>
                    <div class="acu-edit-body">${fieldsHtml}</div>
                    <div class="acu-dialog-btns">
                        <button type="button" class="acu-dialog-btn" id="dlg-card-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                        <button type="button" class="acu-dialog-btn acu-btn-confirm" id="dlg-card-save" title="Ctrl+Enter 保存"><i class="fa-solid fa-check"></i> 保存</button>
                    </div>
                </div>
            </div>
        `.trim());
        $('body').append($dialog);

        // 通过 DOM .val() 赋值，彻底避免 HTML/textarea 闭合标签注入
        $dialog.find('.acu-card-edit-input').each(function () {
            const colIdx = Number($(this).data('col'));
            $(this).val(normalizeCellValue(row.cells[colIdx]));
            this.style.height = 'auto';
            this.style.height = `${Math.min(220, Math.max(36, this.scrollHeight + 4))}px`;
        }).on('input', function () {
            this.style.height = 'auto';
            this.style.height = `${Math.min(260, Math.max(36, this.scrollHeight + 4))}px`;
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
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;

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
            <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-edit-dialog ${themeCls}">
                    <div class="acu-edit-header">
                        <span><i class="fa-solid fa-plus" style="color:var(--acu-accent); margin-right:6px;"></i>新增记录：${escapeHtml(table.name)}</span>
                    </div>
                    <div class="acu-edit-body">${fieldsHtml}</div>
                    <div class="acu-dialog-btns">
                        <button type="button" class="acu-dialog-btn" id="dlg-add-cancel"><i class="fa-solid fa-times"></i> 取消</button>
                        <button type="button" class="acu-dialog-btn acu-btn-confirm" id="dlg-add-save" title="Ctrl+Enter 提交"><i class="fa-solid fa-check"></i> 新增</button>
                    </div>
                </div>
            </div>
        `.trim());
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

    function showCellContextMenu(e, _cellEl, { table, row, colIdx, state, actions }) {
        const $ = getJQ();
        const hostWin = getHostWindow();
        if (!$ || !table || !row) return;

        $('.acu-cell-menu, .acu-menu-backdrop').remove();
        const config = getConfig();
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const deleteKey = `${table.key}::${row.rowId}`;
        const isPendingDelete = state.pendingDeletes.has(deleteKey);
        const rowLocked = isRowLocked(table, row.dataRowIdx);
        const cellLocked = isCellLocked(table, row.dataRowIdx, colIdx);
        const deleteBlocked = isRowDeleteBlockedByLock(table, row.dataRowIdx);
        const api = getDB();
        const supportsLockApi = Boolean(api && typeof api.toggleTableRowLock === 'function');

        const $backdrop = $('<div class="acu-menu-backdrop"></div>');
        const $menu = $(`
            <div class="acu-cell-menu ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-cell-menu-item ${cellLocked ? 'is-disabled' : ''}" id="acu-fe-act-edit">
                    <i class="fa-solid fa-pen"></i><span>${cellLocked ? '已锁定 (不可编辑)' : '编辑内容'}</span>
                </div>
                <div class="acu-cell-menu-item ${rowLocked ? 'is-disabled' : ''}" id="acu-fe-act-edit-card">
                    <i class="fa-solid fa-edit"></i><span>${rowLocked ? '整行已锁定' : '整体编辑'}</span>
                </div>
                <div class="acu-cell-menu-item" id="acu-fe-act-insert">
                    <i class="fa-solid fa-plus"></i><span>新增一行</span>
                </div>
                ${supportsLockApi ? `
                    <div class="acu-cell-menu-sep"></div>
                    <div class="acu-cell-menu-item" id="acu-fe-act-lock-cell">
                        <i class="fa-solid ${cellLocked ? 'fa-unlock' : 'fa-lock'}"></i><span>${cellLocked ? '解锁此格' : '锁定此格'}</span>
                    </div>
                    <div class="acu-cell-menu-item" id="acu-fe-act-lock-row">
                        <i class="fa-solid ${rowLocked ? 'fa-unlock-keyhole' : 'fa-shield-halved'}"></i><span>${rowLocked ? '解锁整行' : '锁定整行'}</span>
                    </div>
                ` : ''}
                <div class="acu-cell-menu-sep"></div>
                ${isPendingDelete
                    ? '<div class="acu-cell-menu-item" id="acu-fe-act-restore"><i class="fa-solid fa-undo"></i><span>取消删除</span></div>'
                    : `<div class="acu-cell-menu-item is-danger ${deleteBlocked ? 'is-disabled' : ''}" id="acu-fe-act-delete"><i class="fa-solid fa-trash"></i><span>${deleteBlocked ? '已锁定 (不可删)' : '标记删除整行'}</span></div>`
                }
                <div class="acu-cell-menu-item is-muted" id="acu-fe-act-close">
                    <i class="fa-solid fa-times"></i><span>关闭菜单</span>
                </div>
            </div>
        `.trim());

        $('body').append($backdrop, $menu);

        const mWidth = $menu.outerWidth() || 170;
        const mHeight = $menu.outerHeight() || 220;
        const winW = (hostWin && hostWin.innerWidth) || $(window).width() || 1024;
        const winH = (hostWin && hostWin.innerHeight) || $(window).height() || 768;

        let left = (e.clientX || 100) + 6;
        let top = (e.clientY || 100) + 6;
        if (left + mWidth > winW - 8) left = (e.clientX || 100) - mWidth - 6;
        if (top + mHeight > winH - 8) top = (e.clientY || 100) - mHeight - 6;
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
        $menu.find('#acu-fe-act-close').on('click', closeAll);

        $menu.find('#acu-fe-act-edit').on('click', () => {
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

        $menu.find('#acu-fe-act-edit-card').on('click', () => {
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

        $menu.find('#acu-fe-act-insert').on('click', () => {
            closeAll();
            showAddRowModal(table, {
                onSubmit: async dataObj => {
                    await actions.insertNewRow(table, dataObj);
                },
            });
        });

        $menu.find('#acu-fe-act-lock-cell').on('click', () => {
            closeAll();
            const ok = crudService.toggleCellLock(api, table.key, row.dataRowIdx, colIdx);
            if (ok) {
                showToast('info', cellLocked ? '已解锁单元格' : '已锁定单元格');
                actions.refresh(false);
            }
        });

        $menu.find('#acu-fe-act-lock-row').on('click', () => {
            closeAll();
            const ok = crudService.toggleRowLock(api, table.key, row.dataRowIdx);
            if (ok) {
                showToast('info', rowLocked ? '已解锁整行' : '已锁定整行');
                actions.refresh(false);
            }
        });

        $menu.find('#acu-fe-act-delete').on('click', () => {
            closeAll();
            if (deleteBlocked) {
                showToast('warning', '此行已被锁定或包含锁定单元格，无法删除');
                return;
            }
            actions.markPendingDelete(table.key, table.name, row.rowId);
        });

        $menu.find('#acu-fe-act-restore').on('click', () => {
            closeAll();
            actions.unmarkPendingDelete(table.key, row.rowId);
        });
    }

    function showDashSlotModal(slotId, tablesByName, orderedNames, { onSaved } = {}) {
        const $ = getJQ();
        if (!$ || !slotId) return;
        $('.acu-edit-overlay').remove();

        const tables = tablesByName && typeof tablesByName === 'object' ? tablesByName : {};
        const tableNames = Array.isArray(orderedNames) && orderedNames.length > 0
            ? orderedNames.filter(n => Boolean(tables[n]))
            : Object.keys(tables);
        const config = getConfig();
        const { slots: effectiveSlots, isAutoGenerated } = resolveEffectiveDashSlots(tables, tableNames, config);
        const currentSlot = effectiveSlots[slotId] || { isEmpty: true };
        const savedRaw = getDashConfig();

        let activeTableName = String(currentSlot.tableName || currentSlot.text || '').trim();
        if (activeTableName && !tables[activeTableName]) {
            const fuzzy = tableNames.find(n => n.includes(activeTableName));
            activeTableName = fuzzy || '';
        }
        const activeRule = currentSlot.rule === 'kv' ? 'kv' : 'capsule';

        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const $dialog = $(`
            <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-edit-dialog acu-settings-dialog ${themeCls}">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-sliders"></i></span>
                            <span>配置卡槽</span>
                        </div>
                        <div class="acu-settings-header-right">
                            <button type="button" class="acu-close-btn" id="dlg-slot-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                    </div>
                    <div class="acu-edit-body acu-slot-form-body">
                        <div class="acu-slot-field">
                            <label class="acu-slot-label" for="slot-title">显示标题</label>
                            <input type="text" id="slot-title" class="acu-card-edit-input" />
                        </div>
                        <div class="acu-slot-field">
                            <label class="acu-slot-label" for="slot-table">绑定表格</label>
                            <select id="slot-table" class="acu-setting-select acu-slot-select">
                                <option value="">-- 请选择 --</option>
                                ${tableNames.map(n => `<option value="${escapeAttr(n)}" ${n === activeTableName ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
                            </select>
                        </div>
                        <div class="acu-slot-field">
                            <label class="acu-slot-label" for="slot-rule">展示规则</label>
                            <select id="slot-rule" class="acu-setting-select acu-slot-select">
                                <option value="kv" ${activeRule === 'kv' ? 'selected' : ''}>卡片展示</option>
                                <option value="capsule" ${activeRule === 'capsule' ? 'selected' : ''}>表格总览</option>
                            </select>
                        </div>
                        <div id="set-kv-area" class="acu-slot-subarea" hidden>
                            <div class="acu-slot-field">
                                <label class="acu-slot-label" for="slot-kv-card">选择记录</label>
                                <select id="slot-kv-card" class="acu-setting-select acu-slot-select"></select>
                            </div>
                            <div class="acu-slot-field">
                                <label class="acu-slot-label">展示列</label>
                                <div id="slot-kv-cols" class="acu-slot-cols-box"></div>
                            </div>
                        </div>
                        <div id="set-cap-area" class="acu-slot-subarea" hidden>
                            <div class="acu-slot-field">
                                <label class="acu-slot-label" for="slot-cap-col">展示列</label>
                                <select id="slot-cap-col" class="acu-setting-select acu-slot-select"></select>
                            </div>
                            <div class="acu-slot-field">
                                <label class="acu-slot-label" for="slot-cap-cols-count">每行列数</label>
                                <select id="slot-cap-cols-count" class="acu-setting-select acu-slot-select">
                                    <option value="0">自动</option>
                                    <option value="2">2列（带图标）</option>
                                    <option value="3">3列</option>
                                    <option value="4">4列</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="acu-dialog-btns acu-slot-dialog-btns">
                        <button type="button" class="acu-dialog-btn" id="dlg-slot-clear"><i class="fa-solid fa-trash-can"></i> 清空此槽</button>
                        <div style="display:flex; gap:8px;">
                            <button type="button" class="acu-dialog-btn" id="dlg-slot-cancel">取消</button>
                            <button type="button" class="acu-dialog-btn acu-btn-confirm" id="dlg-slot-save">保存</button>
                        </div>
                    </div>
                </div>
            </div>
        `.trim());

        $dialog.find('#slot-title').val(currentSlot.isEmpty ? '' : (currentSlot.title || ''));
        $('body').append($dialog);

        const refreshDynamicControls = () => {
            const selectedTableName = String($dialog.find('#slot-table').val() || '');
            const rule = String($dialog.find('#slot-rule').val() || 'capsule');
            const table = selectedTableName ? tables[selectedTableName] : null;
            if (!table) {
                $dialog.find('#set-kv-area, #set-cap-area').prop('hidden', true);
                return;
            }

            const headers = table.headers || [];
            const visibleCols = table.visibleColIndices.length > 0
                ? table.visibleColIndices
                : headers.map((_, i) => i).filter(i => i > 0);
            const firstCol = visibleCols[0] || 1;

            const $cardSel = $dialog.find('#slot-kv-card').empty();
            for (const r of table.rows || []) {
                const label = normalizeCellValue(r.cells[firstCol]).trim() || `#${r.dataRowIdx + 1}`;
                const $opt = $('<option></option>').val(label).text(label);
                if (currentSlot.card && String(currentSlot.card).trim() === label) $opt.prop('selected', true);
                $cardSel.append($opt);
            }

            const $colsBox = $dialog.find('#slot-kv-cols').empty();
            const explicitShowCols = Array.isArray(currentSlot.showCols) && currentSlot.showCols.length > 0
                ? currentSlot.showCols.map(Number)
                : null;
            for (const cIdx of visibleCols) {
                const hText = normalizeCellValue(headers[cIdx]).trim() || `列${cIdx}`;
                const checked = !explicitShowCols || explicitShowCols.includes(cIdx);
                const $lbl = $('<label class="acu-slot-col-check"></label>');
                const $cb = $('<input type="checkbox" class="acu-kv-col-check" />').val(String(cIdx)).prop('checked', checked);
                $lbl.append($cb, $('<span></span>').text(hText));
                $colsBox.append($lbl);
            }

            const $capColSel = $dialog.find('#slot-cap-col').empty();
            const preferredCapCol = Number.isInteger(Number(currentSlot.capCol)) && visibleCols.includes(Number(currentSlot.capCol))
                ? Number(currentSlot.capCol)
                : firstCol;
            for (const cIdx of visibleCols) {
                const hText = normalizeCellValue(headers[cIdx]).trim() || `列${cIdx}`;
                const $opt = $('<option></option>').val(String(cIdx)).text(hText);
                if (cIdx === preferredCapCol) $opt.prop('selected', true);
                $capColSel.append($opt);
            }
            $dialog.find('#slot-cap-cols-count').val(String(Number(currentSlot.capCols) || 0));

            $dialog.find('#set-kv-area').prop('hidden', rule !== 'kv');
            $dialog.find('#set-cap-area').prop('hidden', rule === 'kv');
        };

        $dialog.find('#slot-table').on('change', function () {
            const tName = String($(this).val() || '');
            if (tName) {
                const autoTitle = tName.length > 2 && tName.endsWith('表') ? tName.slice(0, -1) : tName;
                $dialog.find('#slot-title').val(autoTitle);
            }
            refreshDynamicControls();
        });
        $dialog.find('#slot-rule').on('change', refreshDynamicControls);
        refreshDynamicControls();

        const buildBaseDashConfigForWrite = () => {
            if (!isAutoGenerated) return { ...savedRaw };
            const seeded = {};
            for (const id of DASHBOARD_ALL_SLOT_IDS) {
                seeded[id] = effectiveSlots[id] ? { ...effectiveSlots[id] } : { isEmpty: true };
            }
            return seeded;
        };

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $dialog.remove();
        };
        unbindEsc = bindEscToClose(close);

        $dialog.find('#dlg-slot-close, #dlg-slot-cancel').on('click', close);
        $dialog.on('click', e => {
            if ($(e.target).hasClass('acu-edit-overlay')) close();
        });

        $dialog.find('#dlg-slot-clear').on('click', () => {
            const nextDash = buildBaseDashConfigForWrite();
            nextDash[slotId] = { isEmpty: true };
            saveDashConfig(nextDash);
            close();
            if (onSaved) onSaved();
        });

        $dialog.find('#dlg-slot-save').on('click', () => {
            const selectedTable = String($dialog.find('#slot-table').val() || '');
            if (!selectedTable) {
                showToast('warning', '请先选择要绑定的表格');
                return;
            }
            const title = String($dialog.find('#slot-title').val() || '').trim()
                || (selectedTable.length > 2 && selectedTable.endsWith('表') ? selectedTable.slice(0, -1) : selectedTable);
            const rule = String($dialog.find('#slot-rule').val() || 'capsule');
            const nextEntry = {
                isEmpty: false,
                title,
                tableName: selectedTable,
                text: selectedTable,
                rule,
            };
            if (rule === 'kv') {
                nextEntry.card = String($dialog.find('#slot-kv-card').val() || '');
                const checkedCols = [];
                $dialog.find('.acu-kv-col-check:checked').each(function () {
                    const n = Number($(this).val());
                    if (Number.isInteger(n) && n > 0) checkedCols.push(n);
                });
                if (checkedCols.length > 0) nextEntry.showCols = checkedCols;
            } else {
                nextEntry.capCol = Number($dialog.find('#slot-cap-col').val()) || 1;
                nextEntry.capCols = Number($dialog.find('#slot-cap-cols-count').val()) || 0;
            }

            const nextDash = buildBaseDashConfigForWrite();
            nextDash[slotId] = nextEntry;
            saveDashConfig(nextDash);
            close();
            if (onSaved) onSaved();
        });
    }

    function triggerJsonDownload(filename, payloadObj) {
        const doc = getHostDocument();
        const win = getHostWindow();
        if (!doc || !doc.body || !win || typeof Blob === 'undefined' || !win.URL?.createObjectURL) {
            return false;
        }
        try {
            const blob = new Blob([JSON.stringify(payloadObj, null, 2)], { type: 'application/json' });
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

    /**
     * 图标预设管理弹窗（骰子前端双栏布局：筛选 + 导入/导出图标包 + 搜索 + URL/本地上传预览编辑）
     */
    function showIconPresetManagerModal(tablesByName, orderedNames = null, { onChanged } = {}) {
        const $ = getJQ();
        if (!$) return;
        $('.acu-icon-manager-overlay').remove();

        const config = getConfig();
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const tablesMap = tablesByName && typeof tablesByName === 'object' ? tablesByName : {};
        const excludeOptionTable = name => isTableOptionSpecialized(name, config);

        let candidates = collectIconPresetCandidates(tablesMap, orderedNames, excludeOptionTable);
        let candidateByKey = new Map(candidates.map(c => [c.key, c]));
        let selectedKey = candidates[0]?.key || '';
        let pendingLocalData = null; // { name, dataUrl, mimeType, size }

        const buildFilterOptionsHtml = (list, kind) => {
            if (kind === 'module') {
                const seen = new Map();
                for (const c of list) {
                    if (!seen.has(c.moduleId)) seen.set(c.moduleId, c.moduleLabel);
                }
                return [...seen.entries()]
                    .map(([id, label]) => `<option value="${escapeAttr(id)}">${escapeHtml(label)}</option>`)
                    .join('');
            }
            const tables = [...new Set(list.map(c => c.tableName))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
            return tables.map(t => `<option value="${escapeAttr(t)}">${escapeHtml(t)}</option>`).join('');
        };

        const $overlay = $(`
            <div class="acu-edit-overlay acu-sub-overlay acu-icon-manager-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-edit-dialog acu-icon-manager-dialog ${themeCls}" role="dialog" aria-modal="true">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-icons"></i></span>
                            <span>图标预设管理</span>
                        </div>
                        <div class="acu-settings-header-right">
                            <button type="button" class="acu-close-btn" id="acu-icon-mgr-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                    </div>
                    <div class="acu-icon-mgr-toolbar">
                        <select id="acu-icon-module-filter" class="acu-setting-select acu-icon-mgr-select">
                            <option value="">全部模块</option>
                            ${buildFilterOptionsHtml(candidates, 'module')}
                        </select>
                        <select id="acu-icon-table-filter" class="acu-setting-select acu-icon-mgr-select">
                            <option value="">全部表格</option>
                            ${buildFilterOptionsHtml(candidates, 'table')}
                        </select>
                        <button type="button" id="acu-icon-import-pack" class="acu-setting-action-btn acu-icon-pack-btn">
                            <i class="fa-solid fa-file-import"></i> 导入图标包
                        </button>
                        <button type="button" id="acu-icon-export-pack" class="acu-setting-action-btn acu-icon-pack-btn">
                            <i class="fa-solid fa-file-export"></i> 导出图标包
                        </button>
                        <div class="acu-icon-search-box">
                            <i class="fa-solid fa-magnifying-glass"></i>
                            <input type="text" id="acu-icon-search" placeholder="搜索" autocomplete="off" />
                        </div>
                    </div>
                    <div class="acu-icon-mgr-body">
                        <div class="acu-icon-mgr-list" id="acu-icon-list"></div>
                        <div class="acu-icon-mgr-detail" id="acu-icon-detail"></div>
                    </div>
                    <input type="file" id="acu-icon-file-local" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
                    <input type="file" id="acu-icon-file-pack" accept=".json,application/json" hidden />
                </div>
            </div>
        `.trim());

        $('body').append($overlay);

        const refreshCandidates = () => {
            candidates = collectIconPresetCandidates(tablesMap, orderedNames, excludeOptionTable);
            candidateByKey = new Map(candidates.map(c => [c.key, c]));
            const $modSel = $overlay.find('#acu-icon-module-filter');
            const $tblSel = $overlay.find('#acu-icon-table-filter');
            const prevMod = String($modSel.val() || '');
            const prevTbl = String($tblSel.val() || '');
            $modSel.html(`<option value="">全部模块</option>${buildFilterOptionsHtml(candidates, 'module')}`);
            $tblSel.html(`<option value="">全部表格</option>${buildFilterOptionsHtml(candidates, 'table')}`);
            if (candidates.some(c => c.moduleId === prevMod)) $modSel.val(prevMod);
            if (candidates.some(c => c.tableName === prevTbl)) $tblSel.val(prevTbl);
            if (!candidateByKey.has(selectedKey)) selectedKey = candidates[0]?.key || '';
        };

        const getFilteredCandidates = () => {
            const mod = String($overlay.find('#acu-icon-module-filter').val() || '').trim();
            const tbl = String($overlay.find('#acu-icon-table-filter').val() || '').trim();
            const query = String($overlay.find('#acu-icon-search').val() || '').trim().toLowerCase();
            return candidates.filter(c => {
                if (mod && c.moduleId !== mod) return false;
                if (tbl && c.tableName !== tbl) return false;
                if (query && !c.searchText.includes(query)) return false;
                return true;
            });
        };

        const renderDetail = async () => {
            const cand = selectedKey ? candidateByKey.get(selectedKey) : null;
            if (!cand) {
                $overlay.find('#acu-icon-detail').html('<div class="acu-empty-hint">请选择左侧条目</div>');
                return;
            }
            const entry = getIconPresetEntry(cand.tableName, cand.name);
            const asset = pendingLocalData
                ? { assetUrl: pendingLocalData.dataUrl, isMissing: false }
                : await resolveIconAssetUrl(entry);
            const iconCls = getIconForTableName(cand.tableName);
            const previewHtml = asset.assetUrl
                ? `<div class="acu-icon-thumb lg has-image" style="background-image:url('${escapeAttr(asset.assetUrl)}');"></div>`
                : `<div class="acu-icon-thumb lg"><i class="fa-solid ${escapeAttr(iconCls)}"></i></div>`;
            const localTip = pendingLocalData
                ? `<span class="acu-icon-local-chip">待保存本地图：${escapeHtml(pendingLocalData.name)}</span>`
                : (entry?.sourceType === 'local' ? '<span class="acu-icon-local-chip">当前来源：本地上传</span>' : '');
            const warnHtml = asset.isMissing
                ? '<div class="acu-icon-warn"><i class="fa-solid fa-triangle-exclamation"></i> 图片资源缺失或地址无效，请重新填写 URL 或上传图片。</div>'
                : '';

            $overlay.find('#acu-icon-detail').html(`
                <div class="acu-icon-detail-inner">
                    <div class="acu-icon-detail-head">
                        ${previewHtml}
                        <div class="acu-icon-detail-meta">
                            <div class="acu-icon-detail-name">${escapeHtml(cand.name)}</div>
                            <div class="acu-icon-detail-sub">${escapeHtml(cand.contextLabel)}</div>
                        </div>
                    </div>
                    <div class="acu-icon-detail-form">
                        <div class="acu-icon-field-label">
                            <span>URL 图片地址</span>
                            ${localTip}
                        </div>
                        <input type="url" id="acu-icon-url-input" class="acu-card-edit-input acu-icon-url-input" placeholder="https://example.com/icon.png" autocomplete="off" />
                        ${warnHtml}
                    </div>
                    <div class="acu-icon-detail-actions">
                        <button type="button" id="acu-icon-btn-save" class="acu-icon-act-btn is-primary">
                            <i class="fa-solid fa-floppy-disk"></i> 保存
                        </button>
                        <button type="button" id="acu-icon-btn-upload" class="acu-icon-act-btn">
                            <i class="fa-solid fa-cloud-arrow-up"></i> 上传
                        </button>
                        <button type="button" id="acu-icon-btn-clear" class="acu-icon-act-btn">
                            <i class="fa-solid fa-eraser"></i> 清空输入框
                        </button>
                        <button type="button" id="acu-icon-btn-delete" class="acu-icon-act-btn is-danger">
                            <i class="fa-solid fa-trash"></i> 删除
                        </button>
                    </div>
                </div>
            `.trim());
            $overlay.find('#acu-icon-url-input').val(entry?.sourceType === 'url' ? (entry.imageUrl || '') : '');
        };

        const renderList = async () => {
            const filtered = getFilteredCandidates();
            if (!filtered.some(c => c.key === selectedKey)) {
                selectedKey = filtered[0]?.key || '';
                pendingLocalData = null;
            }
            if (filtered.length === 0) {
                $overlay.find('#acu-icon-list').html('<div class="acu-empty-hint">暂无匹配的表格条目</div>');
                await renderDetail();
                return;
            }

            const rows = await Promise.all(filtered.map(async cand => {
                const entry = getIconPresetEntry(cand.tableName, cand.name);
                const asset = await resolveIconAssetUrl(entry);
                const isSelected = cand.key === selectedKey;
                const badgeText = entry ? (entry.sourceType === 'local' ? '本地' : 'URL') : '未设置';
                const badgeCls = entry ? (entry.sourceType === 'local' ? 'is-local' : 'is-url') : '';
                const iconCls = getIconForTableName(cand.tableName);
                const thumbInner = asset.assetUrl
                    ? ''
                    : `<i class="fa-solid ${escapeAttr(iconCls)}"></i>`;
                const thumbStyle = asset.assetUrl
                    ? `style="background-image:url('${escapeAttr(asset.assetUrl)}');"`
                    : '';
                return `
                    <div class="acu-icon-list-item ${isSelected ? 'is-selected' : ''}" data-key="${escapeAttr(cand.key)}" role="button" tabindex="0">
                        <div class="acu-icon-thumb-wrap">
                            <div class="acu-icon-thumb ${asset.assetUrl ? 'has-image' : ''}" ${thumbStyle}>${thumbInner}</div>
                            <span class="acu-icon-source-tag ${badgeCls}">${badgeText}</span>
                        </div>
                        <div class="acu-icon-list-meta">
                            <div class="acu-icon-list-name">${escapeHtml(cand.name)}</div>
                            <div class="acu-icon-list-sub">${escapeHtml(cand.contextLabel)}</div>
                        </div>
                    </div>
                `;
            }));

            $overlay.find('#acu-icon-list').html(rows.join(''));
            await renderDetail();
        };

        const notifyChanged = () => {
            if (typeof onChanged === 'function') onChanged();
        };

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $overlay.remove();
        };
        unbindEsc = bindEscToClose(close);

        $overlay.find('#acu-icon-mgr-close').on('click', close);
        $overlay.on('click', e => {
            if ($(e.target).hasClass('acu-icon-manager-overlay')) close();
        });

        $overlay.find('#acu-icon-module-filter, #acu-icon-table-filter').on('change', () => {
            renderList();
        });
        $overlay.find('#acu-icon-search').on('input', () => {
            renderList();
        });

        $overlay.find('#acu-icon-list').on('click', '.acu-icon-list-item', function () {
            const key = String($(this).attr('data-key') || '');
            if (!key || key === selectedKey) return;
            selectedKey = key;
            pendingLocalData = null;
            $overlay.find('.acu-icon-list-item').removeClass('is-selected');
            $(this).addClass('is-selected');
            renderDetail();
        });

        $overlay.find('#acu-icon-detail')
            .on('click', '#acu-icon-btn-save', async () => {
                const cand = selectedKey ? candidateByKey.get(selectedKey) : null;
                if (!cand) return;
                const urlVal = String($overlay.find('#acu-icon-url-input').val() || '').trim();
                if (pendingLocalData && !urlVal) {
                    const res = await saveLocalIconPreset(cand.tableName, cand.name, pendingLocalData.dataUrl, {
                        mimeType: pendingLocalData.mimeType,
                        size: pendingLocalData.size,
                    });
                    if (!res.ok) {
                        showToast('error', res.message || '保存本地图标失败');
                        return;
                    }
                    pendingLocalData = null;
                    showToast('success', `已保存「${cand.name}」本地图标`);
                    await renderList();
                    notifyChanged();
                    return;
                }
                const res = saveUrlIconPreset(cand.tableName, cand.name, urlVal);
                if (!res.ok) {
                    showToast('warning', res.message || '图片 URL 无效');
                    return;
                }
                pendingLocalData = null;
                showToast('success', `已保存「${cand.name}」图标`);
                await renderList();
                notifyChanged();
            })
            .on('click', '#acu-icon-btn-upload', () => {
                const input = $overlay.find('#acu-icon-file-local')[0];
                if (input) {
                    input.value = '';
                    input.click();
                }
            })
            .on('click', '#acu-icon-btn-clear', () => {
                pendingLocalData = null;
                $overlay.find('#acu-icon-url-input').val('');
                renderDetail();
            })
            .on('click', '#acu-icon-btn-delete', async () => {
                const cand = selectedKey ? candidateByKey.get(selectedKey) : null;
                if (!cand) return;
                pendingLocalData = null;
                const removed = await deleteIconPreset(cand.tableName, cand.name);
                if (removed) {
                    showToast('info', `已删除「${cand.name}」图标预设`);
                    refreshCandidates();
                    await renderList();
                    notifyChanged();
                } else {
                    showToast('info', '该条目尚未设置图标');
                    await renderDetail();
                }
            });

        $overlay.find('#acu-icon-file-local').on('change', async function () {
            const file = this.files && this.files[0];
            if (!file) return;
            const check = validateLocalIconFile(file);
            if (!check.ok) {
                showToast('warning', check.message || '不支持的图片格式');
                return;
            }
            try {
                const dataUrl = await safeFileReadAsDataUrl(file);
                pendingLocalData = { name: file.name, dataUrl, mimeType: check.mime, size: check.size };
                $overlay.find('#acu-icon-url-input').val('');
                await renderDetail();
                showToast('info', `已读取「${file.name}」，点击「保存」生效`);
            } catch (err) {
                showToast('error', err?.message || '读取本地图片失败');
            }
        });

        $overlay.find('#acu-icon-export-pack').on('click', async () => {
            const pack = await buildIconPackExportData();
            if (pack.entries.length === 0) {
                showToast('info', '当前暂无可导出的图标预设');
                return;
            }
            const dateStr = new Date().toISOString().slice(0, 10);
            const ok = triggerJsonDownload(`acu-icon-pack-${dateStr}.json`, pack);
            if (ok) showToast('success', `已导出 ${pack.entries.length} 条图标预设`);
            else showToast('error', '当前环境不支持导出下载');
        });

        $overlay.find('#acu-icon-import-pack').on('click', () => {
            const input = $overlay.find('#acu-icon-file-pack')[0];
            if (input) {
                input.value = '';
                input.click();
            }
        });

        $overlay.find('#acu-icon-file-pack').on('change', async function () {
            const file = this.files && this.files[0];
            if (!file) return;
            try {
                const text = await safeFileReadAsText(file);
                const json = JSON.parse(text);
                const res = await importIconPackData(json);
                showToast('success', `导入完成：成功 ${res.imported} 条${res.skipped > 0 ? `，跳过 ${res.skipped} 条` : ''}`);
                refreshCandidates();
                await renderList();
                notifyChanged();
            } catch (err) {
                showToast('error', `导入图标包失败: ${err?.message || '格式无效'}`);
            }
        });

        renderList();
    }

    /**
     * 表格正则预设管理弹窗（多预设管理 + 规则编辑 + 导入酒馆正则 + 立即应用/自动应用）
     */
    function showRegexPresetManagerModal(allTableNames = [], { onApplyRegex } = {}) {
        const $ = getJQ();
        if (!$) return;
        $('.acu-regex-manager-overlay').remove();

        const config = getConfig();
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const safeTableNames = Array.isArray(allTableNames) ? allTableNames.filter(Boolean) : [];
        const enableDisableOpts = [
            { value: 'enabled', label: '启用' },
            { value: 'disabled', label: '禁用' },
        ];

        const buildPresetOptionsHtml = () => {
            const active = getActiveRegexPreset();
            return getAllRegexPresets().map(p => {
                const verSuffix = p.id === DEFAULT_REGEX_PRESET_ID ? ` v${p.version || REGEX_PRESET_VERSION}` : '';
                return `<option value="${escapeAttr(p.id)}" ${p.id === active?.id ? 'selected' : ''}>${escapeHtml(p.name)}${escapeHtml(verSuffix)}</option>`;
            }).join('');
        };

        const buildRulesListHtml = () => {
            const active = getActiveRegexPreset();
            const rules = active?.rules || [];
            if (rules.length === 0) {
                return '<div class="acu-empty-hint">当前预设暂无规则，点击下方「新建规则」或「导入酒馆正则」添加</div>';
            }
            return rules.map(rule => {
                const scopeIcon = rule.scope?.type === 'global'
                    ? 'fa-globe'
                    : (rule.scope?.type === 'table' ? 'fa-table' : 'fa-columns');
                const scopeText = formatRuleScopeSummary(rule);
                return `
                    <div class="acu-regex-rule-item ${rule.enabled ? '' : 'is-disabled'}" data-rule-id="${escapeAttr(rule.id)}">
                        <div class="acu-regex-rule-icon"><i class="fa-solid ${scopeIcon}"></i></div>
                        <div class="acu-regex-rule-info">
                            <div class="acu-regex-rule-name">${escapeHtml(rule.name)}</div>
                            <div class="acu-regex-rule-sub">${escapeHtml(scopeText)} | ${escapeHtml(rule.operation || 'replace')}</div>
                        </div>
                        <button type="button" class="acu-table-mini-btn acu-regex-rule-edit" data-rule-id="${escapeAttr(rule.id)}" title="编辑规则">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button type="button" class="acu-regex-toggle-btn ${rule.enabled ? 'is-on' : ''}" data-rule-id="${escapeAttr(rule.id)}" title="切换启用/禁用">
                            <i class="fa-solid ${rule.enabled ? 'fa-toggle-on' : 'fa-toggle-off'}"></i>
                        </button>
                        <button type="button" class="acu-table-mini-btn acu-regex-rule-del" data-rule-id="${escapeAttr(rule.id)}" title="删除规则">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                `;
            }).join('');
        };

        const $overlay = $(`
            <div class="acu-edit-overlay acu-sub-overlay acu-regex-manager-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-edit-dialog acu-regex-manager-dialog ${themeCls}" role="dialog" aria-modal="true">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-table-list"></i></span>
                            <span>表格正则预设</span>
                        </div>
                        <div class="acu-settings-header-right">
                            <button type="button" class="acu-close-btn" id="acu-regex-mgr-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                    </div>
                    <div class="acu-regex-mgr-body">
                        <div class="acu-setting-row acu-regex-preset-row">
                            <div class="acu-setting-info"><span class="acu-setting-label">选择表格正则预设</span></div>
                            <select id="acu-regex-preset-select" class="acu-setting-select acu-regex-preset-select">
                                ${buildPresetOptionsHtml()}
                            </select>
                        </div>
                        <div class="acu-regex-toolbar-row">
                            <div class="acu-regex-icon-actions">
                                <button type="button" class="acu-regex-tool-btn" id="btn-regex-dup" title="复制预设"><i class="fa-solid fa-copy"></i></button>
                                <button type="button" class="acu-regex-tool-btn" id="btn-regex-new" title="新建预设"><i class="fa-solid fa-plus"></i></button>
                                <button type="button" class="acu-regex-tool-btn" id="btn-regex-del" title="删除预设"><i class="fa-solid fa-trash"></i></button>
                                <button type="button" class="acu-regex-tool-btn" id="btn-regex-export" title="导出预设"><i class="fa-solid fa-file-export"></i></button>
                                <button type="button" class="acu-regex-tool-btn" id="btn-regex-import" title="导入预设"><i class="fa-solid fa-file-import"></i></button>
                                <button type="button" class="acu-regex-tool-btn" id="btn-regex-reset" title="恢复默认预设"><i class="fa-solid fa-rotate-left"></i></button>
                            </div>
                            <div class="acu-regex-run-actions">
                                <button type="button" class="acu-setting-action-btn" id="btn-regex-apply-now" title="对当前聊天表格立即执行一次启用的正则规则">
                                    <i class="fa-solid fa-play"></i> 立即应用
                                </button>
                            </div>
                        </div>
                        <div class="acu-setting-row acu-regex-auto-row">
                            <div class="acu-setting-info"><span class="acu-setting-label">填表后自动应用</span></div>
                            ${renderSegmented('cfg-regex-auto-apply', '填表后自动应用', enableDisableOpts, isRegexAutoApplyEnabled() ? 'enabled' : 'disabled')}
                        </div>
                        <div class="acu-regex-hint">
                            <i class="fa-solid fa-circle-info"></i> 表格正则规则用于自动修改数据库表格内容
                        </div>
                        <div class="acu-regex-rules-list" id="acu-regex-rules-list">
                            ${buildRulesListHtml()}
                        </div>
                        <div class="acu-regex-footer-actions">
                            <button type="button" class="acu-btn-block" id="btn-add-regex-rule">
                                <i class="fa-solid fa-plus"></i> 新建规则
                            </button>
                            <button type="button" class="acu-btn-block" id="btn-import-tavern-regex">
                                <i class="fa-solid fa-file-import"></i> 导入酒馆正则
                            </button>
                        </div>
                    </div>
                    <input type="file" id="acu-regex-file-preset" accept=".json,application/json" hidden />
                    <input type="file" id="acu-regex-file-tavern" accept=".json,application/json" hidden />

                    <!-- 嵌套弹窗：新建 / 复制预设名称输入 -->
                    <div class="acu-settings-manager-overlay" id="acu-regex-name-modal" role="dialog" aria-modal="true" hidden>
                        <div class="acu-settings-manager-backdrop" data-regex-sub-close="true"></div>
                        <div class="acu-settings-manager-dialog ${themeCls}">
                            <div class="acu-settings-header">
                                <div class="acu-settings-title">
                                    <span class="acu-settings-title-icon"><i class="fa-solid fa-tag"></i></span>
                                    <span id="acu-regex-name-modal-title">新建预设</span>
                                </div>
                                <button type="button" class="acu-close-btn" data-regex-sub-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                            </div>
                            <div class="acu-settings-manager-body">
                                <div class="acu-slot-field">
                                    <label class="acu-slot-label" for="acu-regex-preset-name-input">预设名称</label>
                                    <input type="text" id="acu-regex-preset-name-input" class="acu-card-edit-input" placeholder="输入预设名称..." />
                                </div>
                            </div>
                            <div class="acu-dialog-btns">
                                <button type="button" class="acu-dialog-btn" data-regex-sub-close="true">取消</button>
                                <button type="button" class="acu-dialog-btn acu-btn-confirm" id="btn-regex-name-confirm">确认</button>
                            </div>
                        </div>
                    </div>

                    <!-- 嵌套弹窗：新建 / 编辑正则规则 -->
                    <div class="acu-settings-manager-overlay" id="acu-regex-rule-editor-modal" role="dialog" aria-modal="true" hidden>
                        <div class="acu-settings-manager-backdrop" data-regex-sub-close="true"></div>
                        <div class="acu-settings-manager-dialog acu-regex-editor-dialog ${themeCls}">
                            <div class="acu-settings-header">
                                <div class="acu-settings-title">
                                    <span class="acu-settings-title-icon"><i class="fa-solid fa-table-list"></i></span>
                                    <span id="acu-regex-editor-title">新建规则</span>
                                </div>
                                <button type="button" class="acu-close-btn" data-regex-sub-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                            </div>
                            <div class="acu-settings-manager-body acu-slot-form-body">
                                <div class="acu-slot-field">
                                    <label class="acu-slot-label" for="regex-ed-name">规则名称 *</label>
                                    <input type="text" id="regex-ed-name" class="acu-card-edit-input" placeholder="例如：清理多余空格" />
                                </div>
                                <div class="acu-slot-field">
                                    <label class="acu-slot-label" for="regex-ed-desc">规则描述</label>
                                    <textarea id="regex-ed-desc" class="acu-card-edit-input" rows="2" placeholder="可选：规则说明"></textarea>
                                </div>
                                <div class="acu-slot-field">
                                    <label class="acu-slot-label" for="regex-ed-pattern">匹配模式 *</label>
                                    <input type="text" id="regex-ed-pattern" class="acu-card-edit-input acu-mono-input" placeholder="例如：\\s+ 或 /test/gi" />
                                </div>
                                <div class="acu-slot-field">
                                    <label class="acu-slot-label" for="regex-ed-replace">替换内容</label>
                                    <input type="text" id="regex-ed-replace" class="acu-card-edit-input acu-mono-input" placeholder="留空表示删除，支持 $1 / $2" />
                                </div>
                                <div class="acu-regex-flags-row">
                                    <label class="acu-slot-col-check"><input type="checkbox" id="regex-ed-flag-g" checked /><span>全局 (g)</span></label>
                                    <label class="acu-slot-col-check"><input type="checkbox" id="regex-ed-flag-i" /><span>忽略大小写 (i)</span></label>
                                    <label class="acu-slot-col-check"><input type="checkbox" id="regex-ed-flag-m" /><span>多行 (m)</span></label>
                                </div>
                                <div class="acu-setting-row">
                                    <div class="acu-setting-info"><span class="acu-setting-label">作用范围</span></div>
                                    <select id="regex-ed-scope" class="acu-setting-select">
                                        <option value="global">全局</option>
                                        <option value="table">表级</option>
                                        <option value="column">列级</option>
                                    </select>
                                </div>
                                <div class="acu-slot-field" id="regex-ed-tables-wrap" hidden>
                                    <label class="acu-slot-label" for="regex-ed-tables">表格名（逗号分隔）</label>
                                    <input type="text" id="regex-ed-tables" class="acu-card-edit-input" placeholder="${escapeAttr(safeTableNames.slice(0, 2).join(',') || '例如：主角信息表,核心人物表')}" />
                                </div>
                                <div class="acu-slot-field" id="regex-ed-cols-wrap" hidden>
                                    <label class="acu-slot-label" for="regex-ed-cols">列名（逗号分隔）</label>
                                    <input type="text" id="regex-ed-cols" class="acu-card-edit-input" placeholder="例如：外貌特征,过往经历" />
                                </div>
                                <div class="acu-setting-row">
                                    <div class="acu-setting-info"><span class="acu-setting-label">优先级 (1-100)</span></div>
                                    <input type="number" id="regex-ed-priority" class="acu-card-edit-input acu-num-small-input" min="1" max="100" value="50" />
                                </div>
                            </div>
                            <div class="acu-dialog-btns">
                                <button type="button" class="acu-dialog-btn" data-regex-sub-close="true">取消</button>
                                <button type="button" class="acu-dialog-btn acu-btn-confirm" id="btn-regex-ed-save">保存</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `.trim());

        $('body').append($overlay);

        let editingRuleId = null;
        let pendingPresetNameMode = null; // 'new' | 'dup'

        const refreshAll = () => {
            $overlay.find('#acu-regex-preset-select').html(buildPresetOptionsHtml());
            $overlay.find('#acu-regex-rules-list').html(buildRulesListHtml());
        };

        const closeSubDialogs = () => {
            const $open = $overlay.find('.acu-settings-manager-overlay').filter((_, el) => !el.hidden);
            if ($open.length) {
                $open.prop('hidden', true);
                return true;
            }
            return false;
        };

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $overlay.remove();
        };
        unbindEsc = bindEscToClose(() => {
            if (!closeSubDialogs()) close();
        });

        $overlay.find('#acu-regex-mgr-close').on('click', close);
        $overlay.on('click', e => {
            if ($(e.target).hasClass('acu-regex-manager-overlay')) close();
        });
        $overlay.on('click', '[data-regex-sub-close="true"]', e => {
            e.stopPropagation();
            closeSubDialogs();
        });

        $overlay.find('#acu-regex-preset-select').on('change', function () {
            setActiveRegexPreset(String($(this).val() || ''));
            refreshAll();
        });

        $overlay.find('#cfg-regex-auto-apply').on('click', '.acu-setting-segmented-option', function () {
            const $opt = $(this);
            const enabled = $opt.attr('data-value') === 'enabled';
            $opt.siblings().removeClass('active').attr('aria-checked', 'false');
            $opt.addClass('active').attr('aria-checked', 'true');
            setRegexAutoApplyEnabled(enabled);
        });

        const openNamePrompt = (mode, title, defaultVal) => {
            pendingPresetNameMode = mode;
            $overlay.find('#acu-regex-name-modal-title').text(title);
            $overlay.find('#acu-regex-preset-name-input').val(defaultVal);
            $overlay.find('#acu-regex-name-modal').prop('hidden', false);
            $overlay.find('#acu-regex-preset-name-input').focus();
        };

        $overlay.find('#btn-regex-dup').on('click', () => {
            const curr = getActiveRegexPreset();
            openNamePrompt('dup', '复制表格正则预设', `${curr?.name || '预设'} 副本`);
        });
        $overlay.find('#btn-regex-new').on('click', () => {
            openNamePrompt('new', '新建表格正则预设', '');
        });
        $overlay.find('#btn-regex-name-confirm').on('click', () => {
            const name = String($overlay.find('#acu-regex-preset-name-input').val() || '').trim();
            const curr = getActiveRegexPreset();
            const res = createRegexPreset(name, pendingPresetNameMode === 'dup' ? curr?.id : null);
            if (!res.ok) {
                showToast('warning', res.message || '创建失败');
                return;
            }
            closeSubDialogs();
            refreshAll();
            showToast('success', `已创建预设「${res.preset.name}」`);
        });

        $overlay.find('#btn-regex-del').on('click', () => {
            const curr = getActiveRegexPreset();
            const res = deleteRegexPreset(curr?.id);
            if (!res.ok) {
                showToast('warning', res.message || '删除失败');
                return;
            }
            refreshAll();
            showToast('info', `已删除预设「${curr?.name || ''}」`);
        });

        $overlay.find('#btn-regex-reset').on('click', () => {
            resetDefaultRegexPreset();
            refreshAll();
            showToast('info', '已恢复默认表格正则预设');
        });

        $overlay.find('#btn-regex-export').on('click', () => {
            const data = exportActiveRegexPresetData();
            const dateStr = new Date().toISOString().slice(0, 10);
            const ok = triggerJsonDownload(`acu-regex-preset-${dateStr}.json`, data);
            if (ok) showToast('success', `已导出预设「${data.preset.name}」`);
            else showToast('error', '当前环境不支持导出下载');
        });

        $overlay.find('#btn-regex-import').on('click', () => {
            const input = $overlay.find('#acu-regex-file-preset')[0];
            if (input) {
                input.value = '';
                input.click();
            }
        });
        $overlay.find('#acu-regex-file-preset').on('change', async function () {
            const file = this.files && this.files[0];
            if (!file) return;
            try {
                const text = await safeFileReadAsText(file);
                const res = importRegexPresetData(JSON.parse(text));
                refreshAll();
                showToast('success', `已导入预设「${res.preset.name}」（${res.ruleCount} 条规则）`);
            } catch (err) {
                showToast('error', `导入预设失败: ${err?.message || '格式无效'}`);
            }
        });

        $overlay.find('#btn-import-tavern-regex').on('click', () => {
            const input = $overlay.find('#acu-regex-file-tavern')[0];
            if (input) {
                input.value = '';
                input.click();
            }
        });
        $overlay.find('#acu-regex-file-tavern').on('change', async function () {
            const file = this.files && this.files[0];
            if (!file) return;
            try {
                const text = await safeFileReadAsText(file);
                const res = importTavernRegexPayload(JSON.parse(text));
                refreshAll();
                showToast('success', `已导入 ${res.imported} 条酒馆正则${res.skipped > 0 ? `（跳过 ${res.skipped} 条无效项）` : ''}`);
            } catch (err) {
                showToast('error', `导入酒馆正则失败: ${err?.message || '格式无效'}`);
            }
        });

        $overlay.find('#btn-regex-apply-now').on('click', async function () {
            if (typeof onApplyRegex !== 'function') {
                showToast('warning', '当前环境未挂载数据库执行上下文');
                return;
            }
            const $btn = $(this);
            $btn.prop('disabled', true);
            try {
                const res = await onApplyRegex();
                if (res && res.updated > 0) {
                    const lockedNote = res.skippedLocked > 0 ? `（跳过 ${res.skippedLocked} 处锁定格）` : '';
                    showToast('success', `表格正则已处理：修改 ${res.updated} 个单元格${lockedNote}`);
                } else if (res && res.skippedLocked > 0) {
                    showToast('warning', `命中 ${res.skippedLocked} 处单元格但均已锁定，未修改`);
                } else {
                    showToast('info', '表格正则检查完成：未命中需替换的内容');
                }
            } catch (err) {
                showToast('error', `执行表格正则失败: ${err?.message || '未知错误'}`);
            } finally {
                $btn.prop('disabled', false);
            }
        });

        const syncEditorScopeVisibility = () => {
            const st = String($overlay.find('#regex-ed-scope').val() || 'global');
            $overlay.find('#regex-ed-tables-wrap').prop('hidden', st === 'global');
            $overlay.find('#regex-ed-cols-wrap').prop('hidden', st !== 'column');
        };
        $overlay.find('#regex-ed-scope').on('change', syncEditorScopeVisibility);

        const openRuleEditor = rule => {
            editingRuleId = rule ? rule.id : null;
            $overlay.find('#acu-regex-editor-title').text(rule ? '编辑规则' : '新建规则');
            $overlay.find('#regex-ed-name').val(rule ? rule.name : '');
            $overlay.find('#regex-ed-desc').val(rule ? (rule.description || '') : '');
            $overlay.find('#regex-ed-pattern').val(rule ? rule.pattern : '');
            $overlay.find('#regex-ed-replace').val(rule ? (rule.replacement ?? '') : '');
            $overlay.find('#regex-ed-flag-g').prop('checked', rule ? Boolean(rule.flags?.global) : true);
            $overlay.find('#regex-ed-flag-i').prop('checked', Boolean(rule?.flags?.caseInsensitive));
            $overlay.find('#regex-ed-flag-m').prop('checked', Boolean(rule?.flags?.multiline));
            $overlay.find('#regex-ed-scope').val(rule?.scope?.type || 'global');
            $overlay.find('#regex-ed-tables').val((rule?.scope?.tableNames || []).join(','));
            $overlay.find('#regex-ed-cols').val((rule?.scope?.columnNames || []).join(','));
            $overlay.find('#regex-ed-priority').val(String(rule?.priority || 50));
            syncEditorScopeVisibility();
            $overlay.find('#acu-regex-rule-editor-modal').prop('hidden', false);
            $overlay.find('#regex-ed-name').focus();
        };

        $overlay.find('#btn-add-regex-rule').on('click', () => openRuleEditor(null));
        $overlay.find('#btn-regex-ed-save').on('click', () => {
            const scopeType = String($overlay.find('#regex-ed-scope').val() || 'global');
            const res = upsertRegexRule({
                name: String($overlay.find('#regex-ed-name').val() || ''),
                description: String($overlay.find('#regex-ed-desc').val() || ''),
                pattern: String($overlay.find('#regex-ed-pattern').val() || ''),
                replacement: String($overlay.find('#regex-ed-replace').val() || ''),
                flags: {
                    global: $overlay.find('#regex-ed-flag-g').is(':checked'),
                    caseInsensitive: $overlay.find('#regex-ed-flag-i').is(':checked'),
                    multiline: $overlay.find('#regex-ed-flag-m').is(':checked'),
                },
                scope: {
                    type: scopeType,
                    tableNames: String($overlay.find('#regex-ed-tables').val() || ''),
                    columnNames: String($overlay.find('#regex-ed-cols').val() || ''),
                },
                priority: Number($overlay.find('#regex-ed-priority').val()) || 50,
                enabled: true,
            }, editingRuleId);
            if (!res.ok) {
                showToast('warning', res.message || '保存失败');
                return;
            }
            closeSubDialogs();
            refreshAll();
            showToast('success', editingRuleId ? '规则已更新' : '已新增规则');
        });

        $overlay.find('#acu-regex-rules-list')
            .on('click', '.acu-regex-toggle-btn', function () {
                const id = String($(this).attr('data-rule-id') || '');
                if (!id) return;
                toggleRegexRuleEnabled(id);
                refreshAll();
            })
            .on('click', '.acu-regex-rule-edit', function () {
                const id = String($(this).attr('data-rule-id') || '');
                const rule = (getActiveRegexPreset()?.rules || []).find(r => r.id === id);
                if (rule) openRuleEditor(rule);
            })
            .on('click', '.acu-regex-rule-del', function () {
                const id = String($(this).attr('data-rule-id') || '');
                if (!id) return;
                deleteRegexRule(id);
                refreshAll();
                showToast('info', '已删除规则');
            });
    }

    /**
     * 轻量标签输入弹窗（替代 window.prompt，支持点选已有标签或输入新标签）
     */
    function showTagInputModal({ title = '添加标签', placeholder = '输入标签名（最多24字）...', existingTags = null, onSubmit } = {}) {
        const $ = getJQ();
        if (!$) return;
        $('.acu-tag-input-overlay').remove();

        const config = getConfig();
        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const tags = Array.isArray(existingTags) ? existingTags : getAllFavoriteTags();
        const quickChipsHtml = tags.length > 0
            ? `
                <div class="acu-tag-quick-chips">
                    ${tags.map(t => `<button type="button" class="acu-fav-filter-chip acu-tag-quick-pick" data-tag="${escapeAttr(t)}"><i class="fa-solid fa-tag"></i> ${escapeHtml(t)}</button>`).join('')}
                </div>
            `
            : '';

        const $overlay = $(`
            <div class="acu-edit-overlay acu-sub-overlay acu-tag-input-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-edit-dialog acu-confirm-manager-dialog ${themeCls}" role="dialog" aria-modal="true" style="width:min(92vw, 380px);">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-tag"></i></span>
                            <span>${escapeHtml(title)}</span>
                        </div>
                        <button type="button" class="acu-close-btn" id="acu-tag-modal-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="acu-settings-manager-body">
                        <input type="text" id="acu-tag-modal-input" class="acu-card-edit-input" maxlength="24" placeholder="${escapeAttr(placeholder)}" autocomplete="off" />
                        ${quickChipsHtml}
                    </div>
                    <div class="acu-dialog-btns">
                        <button type="button" class="acu-dialog-btn" id="acu-tag-modal-cancel">取消</button>
                        <button type="button" class="acu-dialog-btn acu-btn-confirm" id="acu-tag-modal-ok"><i class="fa-solid fa-check"></i> 确定</button>
                    </div>
                </div>
            </div>
        `.trim());

        $('body').append($overlay);
        const $input = $overlay.find('#acu-tag-modal-input');
        $input.trigger('focus');

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $overlay.remove();
        };
        unbindEsc = bindEscToClose(close);

        const submitVal = raw => {
            const val = String(raw ?? '').trim().slice(0, 24);
            if (!val) {
                showToast('warning', '标签名称不能为空');
                return;
            }
            close();
            if (typeof onSubmit === 'function') onSubmit(val);
        };

        $overlay.find('#acu-tag-modal-close, #acu-tag-modal-cancel').on('click', close);
        $overlay.on('click', e => {
            if ($(e.target).hasClass('acu-tag-input-overlay')) close();
        });
        $overlay.find('#acu-tag-modal-ok').on('click', () => submitVal($input.val()));
        $input.on('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitVal($input.val());
            }
        });
        $overlay.on('click', '.acu-tag-quick-pick', function () {
            submitVal($(this).attr('data-tag'));
        });
    }

    function showSettingsModal(allTableNames, { tablesByName = null, onRender, onEnterSort, onResetOrder, onClearCache, onApplyRegex, onConfigRestored } = {}) {
        const $ = getJQ();
        if (!$) return;
        $('.acu-edit-overlay').remove();

        const safeTableNames = Array.isArray(allTableNames) ? allTableNames.filter(Boolean) : [];
        const config = getConfig();
        const initialTab = getSettingsActiveTab();
        const SETTINGS_TABS = [
            { id: 'appearance', label: '外观样式', icon: 'fa-palette' },
            { id: 'layout', label: '布局交互', icon: 'fa-sliders' },
            { id: 'tables', label: '表格导航', icon: 'fa-table-cells-large' },
            { id: 'specialize', label: '表格特化', icon: 'fa-wand-magic-sparkles' },
            { id: 'compat', label: '兼容选项', icon: 'fa-puzzle-piece' },
            { id: 'tools', label: '工具维护', icon: 'fa-screwdriver-wrench' },
        ];

        const activeHighlight = config.highlightColor || 'cyan';
        const isCustomHighlight = Boolean(
            activeHighlight && !HIGHLIGHT_COLORS[activeHighlight] && String(activeHighlight).startsWith('#')
        );
        const rainbowGrad = 'conic-gradient(red, orange, yellow, green, blue, indigo, violet, red)';

        const actionDefById = new Map(ACTION_BUTTON_DEFS.map(def => [def.id, def]));
        const SYSTEM_TAB_META = {
            [TAB_DASHBOARD]: { label: '仪表盘', icon: 'fa-chart-line', cfgKey: 'showDashboard' },
            [TAB_CHANGES]: { label: '审核', icon: 'fa-code-compare', cfgKey: 'showChangesTab' },
            [TAB_VARIABLES]: { label: '变量', icon: 'fa-code-branch', cfgKey: 'showVariablesTab' },
            [TAB_FAVORITES]: { label: '收藏夹', icon: 'fa-star', cfgKey: 'showFavoritesTab' },
        };
        const HEAD_SYSTEM_TABS = [TAB_DASHBOARD, TAB_CHANGES, TAB_FAVORITES, TAB_VARIABLES];

        const getOrderedNavKeysForManager = () => {
            const allValid = [...HEAD_SYSTEM_TABS, ...safeTableNames];
            const savedOrder = getSavedTableOrder();
            if (!savedOrder || savedOrder.length === 0) return allValid;
            const validSaved = savedOrder.filter(key => allValid.includes(key));
            const missingHead = HEAD_SYSTEM_TABS.filter(key => !validSaved.includes(key));
            const remainderTables = safeTableNames.filter(name => !validSaved.includes(name));
            return missingHead.concat(validSaved, remainderTables);
        };

        const buildThemeOptionsHtml = (selectedId, { includeSyncAndDefault = false } = {}) => {
            const allOpts = getAllThemeOptions();
            const builtins = allOpts.filter(t => !t.isCustom);
            const customs = allOpts.filter(t => t.isCustom);
            let html = '';
            if (includeSyncAndDefault) {
                html += `<option value="sync" ${selectedId === 'sync' ? 'selected' : ''}>跟随前端</option>`;
                html += `<option value="default" ${selectedId === 'default' ? 'selected' : ''}>不覆写</option>`;
            }
            if (customs.length > 0) {
                html += `<optgroup label="自定义主题">${customs.map(t => `<option value="${escapeAttr(t.id)}" ${t.id === selectedId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}</optgroup>`;
                html += `<optgroup label="内置主题">${builtins.map(t => `<option value="${escapeAttr(t.id)}" ${t.id === selectedId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}</optgroup>`;
            } else {
                html += builtins.map(t => `<option value="${escapeAttr(t.id)}" ${t.id === selectedId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('');
            }
            return html;
        };

        const getOrderedActionIdsForManager = () => {
            const saved = getSavedActionOrder();
            if (!saved || saved.length === 0) return [...DEFAULT_ACTION_ORDER];
            const validSaved = saved.filter(id => actionDefById.has(id));
            const remainder = DEFAULT_ACTION_ORDER.filter(id => !validSaved.includes(id));
            return validSaved.concat(remainder);
        };

        const buildSpecRulesHtml = () => {
            const currCfg = getConfig();
            const defs = getAllSpecializationDefs(currCfg);
            return defs.map(def => {
                const kwStr = (def.keywords || []).join(', ');
                const delBtnHtml = def.isCustom
                    ? `<button type="button" class="acu-table-mini-btn acu-spec-del-btn" data-spec-id="${escapeAttr(def.id)}" title="删除自定义特化"><i class="fa-solid fa-trash"></i></button>`
                    : '';
                return `
                    <div class="acu-spec-rule-card" data-spec-id="${escapeAttr(def.id)}">
                        <div class="acu-spec-rule-head">
                            <span class="acu-spec-rule-title">
                                <i class="fa-solid ${escapeAttr(def.icon)}"></i>
                                <span>${escapeHtml(def.name)}</span>
                                ${def.isCustom ? '<span class="acu-spec-custom-tag">自定义</span>' : ''}
                            </span>
                            <div class="acu-spec-rule-actions">
                                <button type="button" class="acu-table-mini-btn acu-spec-edit-btn" data-spec-id="${escapeAttr(def.id)}" title="自定义名称、图标与列映射">
                                    <i class="fa-solid fa-sliders"></i>
                                </button>
                                ${delBtnHtml}
                                <div class="acu-setting-segmented acu-spec-rule-toggle" data-spec-id="${escapeAttr(def.id)}" role="radiogroup" aria-label="${escapeAttr(def.name)}">
                                    <button type="button" class="acu-setting-segmented-option ${def.enabled ? 'active' : ''}" data-value="enabled" role="radio" aria-checked="${def.enabled ? 'true' : 'false'}">启用</button>
                                    <button type="button" class="acu-setting-segmented-option ${!def.enabled ? 'active' : ''}" data-value="disabled" role="radio" aria-checked="${!def.enabled ? 'true' : 'false'}">禁用</button>
                                </div>
                            </div>
                        </div>
                        <input type="text" class="acu-spec-kw-input" data-spec-id="${escapeAttr(def.id)}" placeholder="关键词（逗号分隔，自动匹配表名）" value="${escapeAttr(kwStr)}" />
                    </div>
                `;
            }).join('');
        };

        const buildSpecOverridesHtml = () => {
            const currCfg = getConfig();
            const { tableOverrides } = getNormalizedSpecializations(currCfg);
            const allDefs = getAllSpecializationDefs(currCfg);
            if (safeTableNames.length === 0) {
                return '<div class="acu-empty-hint">当前聊天暂无数据表</div>';
            }
            return safeTableNames.map(tName => {
                const matchedId = matchSpecializationByKeywords(tName, currCfg);
                const matchedDef = matchedId !== 'default' ? getSpecializationDef(matchedId, currCfg) : null;
                const autoLabel = matchedDef ? `自动 (${matchedDef.name})` : '自动 (默认卡片)';
                const overrideVal = Object.prototype.hasOwnProperty.call(tableOverrides, tName) ? tableOverrides[tName] : 'auto';
                const iconClass = getIconForTableName(tName);
                return `
                    <div class="acu-spec-override-row">
                        <span class="acu-spec-override-name" title="${escapeAttr(tName)}">
                            <i class="fa-solid ${escapeAttr(iconClass)}"></i>
                            <span>${escapeHtml(tName)}</span>
                        </span>
                        <select class="acu-setting-select acu-spec-table-select" data-table="${escapeAttr(tName)}">
                            <option value="auto" ${overrideVal === 'auto' ? 'selected' : ''}>${escapeHtml(autoLabel)}</option>
                            <option value="default" ${overrideVal === 'default' ? 'selected' : ''}>默认卡片</option>
                            ${allDefs.map(def => `<option value="${escapeAttr(def.id)}" ${overrideVal === def.id ? 'selected' : ''}>${escapeHtml(def.isCustom ? `[自定义] ${def.name}` : def.name)}</option>`).join('')}
                        </select>
                    </div>
                `;
            }).join('');
        };

        // 表格管理：统一管理仪表盘、数据表与内置功能面板（审核/变量/收藏夹）
        const buildTableManagerHtml = () => {
            const currCfg = getConfig();
            const ordered = getOrderedNavKeysForManager();
            const hiddenList = getHiddenTables();
            const reversedList = getReverseOrderTables();
            const stylesMap = getTableStyles();
            return ordered.map((navKey, idx) => {
                const sysMeta = SYSTEM_TAB_META[navKey] || null;
                const isSystemTab = Boolean(sysMeta);
                const isHidden = isSystemTab
                    ? (sysMeta.cfgKey === 'showDashboard' ? !currCfg.showDashboard : currCfg[sysMeta.cfgKey] === false)
                    : hiddenList.includes(navKey);
                const isReversed = !isSystemTab && reversedList.includes(navKey);
                const isGrid = !isSystemTab && stylesMap[navKey] === 'grid';
                const attrKey = escapeAttr(navKey);
                const displayLabel = isSystemTab ? sysMeta.label : navKey;
                const iconClass = isSystemTab ? sysMeta.icon : getIconForTableName(navKey);
                const dataTableBtns = isSystemTab
                    ? ''
                    : `
                        <button type="button" class="acu-table-mini-btn acu-table-toggle-rev ${isReversed ? 'active' : ''}" data-table="${attrKey}" title="${isReversed ? '当前倒序，点击切正序' : '当前正序，点击切倒序'}">
                            <i class="fa-solid ${isReversed ? 'fa-sort-amount-up' : 'fa-sort-amount-down'}"></i>
                        </button>
                        <button type="button" class="acu-table-mini-btn acu-table-toggle-style ${isGrid ? 'active' : ''}" data-table="${attrKey}" title="${isGrid ? '当前双列网格，点击切单列列表' : '当前单列列表，点击切双列网格'}">
                            <i class="fa-solid ${isGrid ? 'fa-th-large' : 'fa-list'}"></i>
                        </button>
                    `;
                return `
                    <div class="acu-table-manager-item ${isHidden ? 'hidden-table' : ''}" data-nav-key="${attrKey}" ${isSystemTab ? '' : `data-table="${attrKey}"`}>
                        <span class="acu-drag-handle" title="按住上下拖动排序" role="button" tabindex="0"><i class="fa-solid fa-grip-vertical"></i></span>
                        <button type="button" class="acu-table-mini-btn acu-table-toggle-vis ${isHidden ? '' : 'active'}" data-nav-key="${attrKey}" title="${isHidden ? '点击显示' : '点击隐藏'}">
                            <i class="fa-solid ${isHidden ? 'fa-eye-slash' : 'fa-eye'}"></i>
                        </button>
                        <div class="acu-table-item-icon"><i class="fa-solid ${escapeAttr(iconClass)}"></i></div>
                        <div class="acu-table-item-name" title="${escapeAttr(displayLabel)}">${escapeHtml(displayLabel)}</div>
                        ${dataTableBtns}
                        <button type="button" class="acu-table-mini-btn acu-table-move-up" data-nav-key="${attrKey}" ${idx === 0 ? 'disabled style="opacity:0.3;"' : ''} title="上移">
                            <i class="fa-solid fa-arrow-up"></i>
                        </button>
                        <button type="button" class="acu-table-mini-btn acu-table-move-down" data-nav-key="${attrKey}" ${idx === ordered.length - 1 ? 'disabled style="opacity:0.3;"' : ''} title="下移">
                            <i class="fa-solid fa-arrow-down"></i>
                        </button>
                    </div>
                `;
            }).join('');
        };

        const buildActionManagerHtml = () => {
            const ordered = getOrderedActionIdsForManager();
            return ordered.map((actionId, idx) => {
                const def = actionDefById.get(actionId);
                if (!def) return '';
                const attrId = escapeAttr(actionId);
                return `
                    <div class="acu-table-manager-item" data-action-id="${attrId}">
                        <span class="acu-drag-handle" title="按住上下拖动排序" role="button" tabindex="0"><i class="fa-solid fa-grip-vertical"></i></span>
                        <div class="acu-table-item-icon"><i class="fa-solid ${escapeAttr(def.icon)}"></i></div>
                        <div class="acu-table-item-name" title="${escapeAttr(def.label)}">${escapeHtml(def.label)}</div>
                        <button type="button" class="acu-table-mini-btn acu-action-move-up" data-action-id="${attrId}" ${idx === 0 ? 'disabled style="opacity:0.3;"' : ''} title="上移">
                            <i class="fa-solid fa-arrow-up"></i>
                        </button>
                        <button type="button" class="acu-table-mini-btn acu-action-move-down" data-action-id="${attrId}" ${idx === ordered.length - 1 ? 'disabled style="opacity:0.3;"' : ''} title="下移">
                            <i class="fa-solid fa-arrow-down"></i>
                        </button>
                    </div>
                `;
            }).join('');
        };

        const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
        const enableDisableOpts = [
            { value: 'enabled', label: '启用' },
            { value: 'disabled', label: '禁用' },
        ];

        const $dialog = $(`
            <div class="acu-edit-overlay ${ROOT_CLASS} ${themeCls}" style="${getOverlayStyleAttr(config)}">
                <div class="acu-edit-dialog acu-settings-dialog ${themeCls}" role="dialog" aria-modal="true">
                    <div class="acu-settings-header">
                        <div class="acu-settings-title">
                            <span class="acu-settings-title-icon"><i class="fa-solid fa-sliders"></i></span>
                            <span>前端设置</span>
                        </div>
                        <div class="acu-settings-header-right">
                            <span class="acu-version-badge">v${SCRIPT_VERSION}</span>
                            <button type="button" class="acu-close-btn" id="dlg-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                    </div>

                    <div class="acu-settings-workspace">
                        <nav class="acu-settings-sidebar" aria-label="设置分类">
                            ${SETTINGS_TABS.map(tab => `
                                <button type="button" class="acu-settings-nav-item ${initialTab === tab.id ? 'active' : ''}" data-settings-tab="${escapeAttr(tab.id)}">
                                    <i class="fa-solid ${escapeAttr(tab.icon)}"></i>
                                    <span>${escapeHtml(tab.label)}</span>
                                </button>
                            `).join('')}
                        </nav>

                        <div class="acu-settings-pane">
                            <!-- 1. 外观样式 -->
                            <section class="acu-settings-panel" data-settings-panel="appearance" ${initialTab === 'appearance' ? '' : 'hidden'}>
                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">主题与数据库美化</div>
                                    <div class="acu-set-card">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">背景主题</span></div>
                                            <div class="acu-theme-row-actions">
                                                <select id="cfg-theme" class="acu-setting-select">
                                                    ${buildThemeOptionsHtml(config.theme)}
                                                </select>
                                                <button type="button" id="cfg-open-theme-studio" class="acu-setting-action-btn" style="min-width:auto; padding:0 10px;" title="新建或编辑自定义背景主题">
                                                    <i class="fa-solid fa-palette"></i> 自定义
                                                </button>
                                            </div>
                                        </div>
                                        <div class="acu-set-block">
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">数据库面板主题</span></div>
                                                <select id="cfg-db-theme" class="acu-setting-select">
                                                    ${buildThemeOptionsHtml(config.dbTheme || 'sync', { includeSyncAndDefault: true })}
                                                </select>
                                            </div>
                                            <div class="acu-set-subpanel" id="row-sync-db-popup" ${config.dbTheme === 'default' ? 'hidden' : ''}>
                                                <div class="acu-setting-row">
                                                    <div class="acu-setting-info"><span class="acu-setting-label">同步数据库弹窗</span></div>
                                                    ${renderSegmented('cfg-sync-db-popup', '同步数据库弹窗', enableDisableOpts, config.syncDbPopup !== false ? 'enabled' : 'disabled')}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">字体与排版</div>
                                    <div class="acu-set-card">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">字体风格</span></div>
                                            <select id="cfg-font-family" class="acu-setting-select">
                                                ${FONTS.map(f => `<option value="${f.id}" ${f.id === config.fontFamily ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('')}
                                            </select>
                                        </div>
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">字体大小（界面）</span></div>
                                            <div class="acu-stepper" data-key="fontSize" data-min="10" data-max="22" data-step="1" data-unit="px">
                                                <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                                <span class="acu-stepper-value" id="val-fontSize">${config.fontSize}px</span>
                                                <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                            </div>
                                        </div>
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">字体大小（选项）</span></div>
                                            <div class="acu-stepper" data-key="optionFontSize" data-min="10" data-max="22" data-step="1" data-unit="px">
                                                <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                                <span class="acu-stepper-value" id="val-optionFontSize">${config.optionFontSize || 12}px</span>
                                                <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                            </div>
                                        </div>
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">长文本限高折叠</span></div>
                                            ${renderSegmented('cfg-limit-height', '长文本限高折叠', enableDisableOpts, config.limitLongText ? 'enabled' : 'disabled')}
                                        </div>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">更新高亮</div>
                                    <div class="acu-set-card">
                                        <div class="acu-set-block">
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">高亮表格更新</span></div>
                                                ${renderSegmented('cfg-highlight-new', '高亮表格更新', enableDisableOpts, config.highlightNew ? 'enabled' : 'disabled')}
                                            </div>
                                            <div class="acu-set-subpanel" id="row-highlight-color" ${config.highlightNew ? '' : 'hidden'}>
                                                <div class="acu-setting-row">
                                                    <div class="acu-setting-info"><span class="acu-setting-label">高亮色</span></div>
                                                    <div class="acu-color-row" id="cfg-color-opts">
                                                        ${Object.keys(HIGHLIGHT_COLORS).map(k => `<div class="acu-color-circle ${activeHighlight === k ? 'selected' : ''}" data-val="${k}" title="${HIGHLIGHT_COLORS[k].name}" style="background-color:${HIGHLIGHT_COLORS[k].main}"></div>`).join('')}
                                                        <div class="acu-custom-color-btn ${isCustomHighlight ? 'selected' : ''}" title="自定义高亮色">
                                                            <div class="acu-custom-bg" style="background:${isCustomHighlight ? escapeAttr(activeHighlight) : rainbowGrad}"></div>
                                                            <input type="color" id="cfg-highlight-custom" value="${isCustomHighlight ? escapeAttr(activeHighlight) : '#00d2d3'}" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <!-- 2. 布局交互 -->
                            <section class="acu-settings-panel" data-settings-panel="layout" ${initialTab === 'layout' ? '' : 'hidden'}>
                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">浏览与卡片</div>
                                    <div class="acu-set-card">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">布局模式</span></div>
                                            ${renderSegmented('cfg-layout', '布局模式', [
                                                { value: 'horizontal', label: '横向滚动' },
                                                { value: 'vertical', label: '竖向滚动' },
                                            ], config.layout === 'vertical' ? 'vertical' : 'horizontal')}
                                        </div>
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">卡片宽度</span></div>
                                            <div class="acu-stepper" data-key="cardWidth" data-min="220" data-max="520" data-step="10" data-unit="px">
                                                <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                                <span class="acu-stepper-value" id="val-cardWidth">${config.cardWidth || 280}px</span>
                                                <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                            </div>
                                        </div>
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">每页卡片数</span></div>
                                            <div class="acu-stepper" data-key="itemsPerPage" data-min="5" data-max="100" data-step="5" data-unit="">
                                                <button type="button" class="acu-stepper-btn acu-stepper-dec"><i class="fa-solid fa-minus"></i></button>
                                                <span class="acu-stepper-value" id="val-itemsPerPage">${config.itemsPerPage || 20}</span>
                                                <button type="button" class="acu-stepper-btn acu-stepper-inc"><i class="fa-solid fa-plus"></i></button>
                                            </div>
                                        </div>
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">导航栏列数</span></div>
                                            ${renderSegmented('cfg-grid-cols', '导航栏列数', [
                                                { value: '0', label: '自动' },
                                                { value: '3', label: '3列' },
                                                { value: '4', label: '4列' },
                                                { value: '5', label: '5列' },
                                                { value: '6', label: '6列' },
                                            ], String(config.gridColumns || 0))}
                                        </div>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">仪表盘与选项面板</div>
                                    <div class="acu-set-card">
                                        <div class="acu-set-block">
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">仪表盘</span></div>
                                                ${renderSegmented('cfg-show-dash', '仪表盘', enableDisableOpts, config.showDashboard ? 'enabled' : 'disabled')}
                                            </div>
                                            <div class="acu-set-subpanel" id="row-dash-pos" ${config.showDashboard ? '' : 'hidden'}>
                                                <div class="acu-setting-row">
                                                    <div class="acu-setting-info"><span class="acu-setting-label">仪表盘位置</span></div>
                                                    ${renderSegmented('cfg-dash-pos', '仪表盘位置', [
                                                        { value: 'panel', label: '表格导航栏' },
                                                        { value: 'embedded', label: '消息内嵌' },
                                                    ], config.dashboardPosition === 'embedded' ? 'embedded' : 'panel')}
                                                </div>
                                            </div>
                                        </div>
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">选项面板</span></div>
                                            ${renderSegmented('cfg-show-option', '选项面板', enableDisableOpts, config.showOptionPanel ? 'enabled' : 'disabled')}
                                        </div>
                                        <div class="acu-setting-row" id="row-auto-send">
                                            <div class="acu-setting-info"><span class="acu-setting-label">点击选项后</span></div>
                                            ${renderSegmented('cfg-auto-send', '点击选项后', [
                                                { value: 'send', label: '直接发送' },
                                                { value: 'input', label: '填入输入框' },
                                            ], config.clickOptionToAutoSend ? 'send' : 'input')}
                                        </div>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">导航盘与收起</div>
                                    <div class="acu-set-card">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">导航盘位置</span></div>
                                            ${renderSegmented('cfg-frontend-pos', '导航盘位置', [
                                                { value: 'bottom', label: '悬浮底部' },
                                                { value: 'message', label: '跟随消息' },
                                                { value: 'viewport', label: '固定底部' },
                                            ], config.frontendPosition === 'message' ? 'message' : (config.frontendPosition === 'viewport' ? 'viewport' : 'bottom'))}
                                        </div>
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label">功能按钮位置</span></div>
                                            ${renderSegmented('cfg-actions-pos', '功能按钮位置', [
                                                { value: 'bottom', label: '底部' },
                                                { value: 'top', label: '顶部' },
                                            ], config.actionsPosition === 'top' ? 'top' : 'bottom')}
                                        </div>
                                        <div class="acu-set-block">
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">收起样式</span></div>
                                                ${renderSegmented('cfg-collapse-style', '收起样式', [
                                                    { value: 'bar', label: '长条' },
                                                    { value: 'pill', label: '胶囊' },
                                                    { value: 'floating', label: '浮球' },
                                                ], config.collapseStyle === 'pill' ? 'pill' : (config.collapseStyle === 'floating' ? 'floating' : 'bar'))}
                                            </div>
                                            <div class="acu-set-subpanel" id="row-collapse-pos" ${config.collapseStyle === 'pill' ? '' : 'hidden'}>
                                                <div class="acu-setting-row">
                                                    <div class="acu-setting-info"><span class="acu-setting-label">收起位置</span></div>
                                                    ${renderSegmented('cfg-collapse-pos', '收起位置', [
                                                        { value: 'left', label: '靠左' },
                                                        { value: 'center', label: '居中' },
                                                        { value: 'right', label: '靠右' },
                                                    ], config.collapsePosition || 'center')}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <!-- 3. 表格导航（直接内嵌，告别套娃二级弹窗） -->
                            <section class="acu-settings-panel" data-settings-panel="tables" ${initialTab === 'tables' ? '' : 'hidden'}>
                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">
                                        <span>表格与系统面板 (${safeTableNames.length + 4})</span>
                                    </div>
                                    <div class="acu-set-card acu-set-card-padded">
                                        <div class="acu-table-manager-list acu-settings-inline-list" id="acu-table-manager-list">
                                            ${buildTableManagerHtml()}
                                        </div>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">
                                        <span>快捷操作按钮 (${ACTION_BUTTON_DEFS.length})</span>
                                    </div>
                                    <div class="acu-set-card acu-set-card-padded">
                                        <div class="acu-table-manager-list acu-settings-inline-list" id="acu-action-manager-list">
                                            ${buildActionManagerHtml()}
                                        </div>
                                        <div class="acu-settings-actions-row">
                                            <button type="button" class="acu-btn-block" id="btn-enter-sort"><i class="fa-solid fa-arrows-left-right"></i> 导航栏点选排序</button>
                                            <button type="button" class="acu-btn-block" id="btn-reset-order" title="按数据库 orderNo 恢复表格与按钮默认顺序"><i class="fa-solid fa-rotate-left"></i> 恢复默认排序</button>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <!-- 4. 表格特化（支持新建/编辑自定义特化与导入导出） -->
                            <section class="acu-settings-panel" data-settings-panel="specialize" ${initialTab === 'specialize' ? '' : 'hidden'}>
                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">
                                        <span>关键词与特化模板</span>
                                        <div class="acu-spec-section-actions">
                                            <button type="button" class="acu-setting-action-btn" id="btn-add-custom-spec" style="height:26px; min-width:auto; padding:0 10px;">
                                                <i class="fa-solid fa-plus"></i> 新建特化
                                            </button>
                                            <button type="button" class="acu-setting-action-btn" id="btn-import-specs" style="height:26px; min-width:auto; padding:0 8px;" title="导入特化方案 JSON">
                                                <i class="fa-solid fa-file-import"></i>
                                            </button>
                                            <button type="button" class="acu-setting-action-btn" id="btn-export-specs" style="height:26px; min-width:auto; padding:0 8px;" title="导出特化方案 JSON">
                                                <i class="fa-solid fa-file-export"></i>
                                            </button>
                                            <button type="button" class="acu-setting-action-btn" id="btn-reset-specializations" style="height:26px; min-width:auto; padding:0 10px;">
                                                <i class="fa-solid fa-rotate-left"></i> 恢复默认
                                            </button>
                                        </div>
                                    </div>
                                    <div class="acu-set-card acu-set-card-padded">
                                        <div class="acu-spec-rule-list" id="acu-spec-rules-list">
                                            ${buildSpecRulesHtml()}
                                        </div>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">按表指定特化 (${safeTableNames.length})</div>
                                    <div class="acu-set-card acu-set-card-padded">
                                        <div class="acu-spec-override-list" id="acu-spec-overrides-list">
                                            ${buildSpecOverridesHtml()}
                                        </div>
                                    </div>
                                </div>
                                <input type="file" id="acu-spec-import-file" accept=".json,application/json" hidden />
                            </section>

                            <!-- 5. 兼容选项 -->
                            <section class="acu-settings-panel" data-settings-panel="compat" ${initialTab === 'compat' ? '' : 'hidden'}>
                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">骰子前端显示兼容</div>
                                    <div class="acu-set-card">
                                        <div class="acu-set-block">
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">兼容骰子前端显示</span></div>
                                                ${renderSegmented('cfg-dice-compat', '兼容骰子前端显示', enableDisableOpts, config.diceDisplayCompat !== false ? 'enabled' : 'disabled')}
                                            </div>
                                            <div class="acu-set-subpanel" id="subpanel-dice-compat" ${config.diceDisplayCompat !== false ? '' : 'hidden'}>
                                                <div class="acu-setting-row" id="row-dice-char-preview">
                                                    <div class="acu-setting-info"><span class="acu-setting-label">关联角色点击预览</span></div>
                                                    ${renderSegmented('cfg-dice-char-preview', '关联角色点击预览', enableDisableOpts, config.diceCharPreview ? 'enabled' : 'disabled')}
                                                </div>
                                                <div class="acu-setting-row" id="row-dice-numeric-badge">
                                                    <div class="acu-setting-info"><span class="acu-setting-label">数值绿色徽章</span></div>
                                                    ${renderSegmented('cfg-dice-numeric-badge', '数值绿色徽章', enableDisableOpts, config.diceNumericBadge ? 'enabled' : 'disabled')}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">骰子前端导航兼容</div>
                                    <div class="acu-set-card">
                                        <div class="acu-set-block">
                                            <div class="acu-setting-row">
                                                <div class="acu-setting-info"><span class="acu-setting-label">兼容骰子前端导航</span></div>
                                                ${renderSegmented('cfg-actions-bottom-right', '兼容骰子前端导航', enableDisableOpts, config.actionsBottomRight ? 'enabled' : 'disabled')}
                                            </div>
                                            <div class="acu-set-subpanel" id="row-dice-nav-aligned" ${config.actionsBottomRight ? '' : 'hidden'}>
                                                <div class="acu-setting-row">
                                                    <div class="acu-setting-info"><span class="acu-setting-label">导航按钮排布</span></div>
                                                    ${renderSegmented('cfg-dice-nav-aligned', '导航按钮排布', [
                                                        { value: 'compact', label: '紧凑' },
                                                        { value: 'aligned', label: '对齐' },
                                                    ], config.diceNavAligned ? 'aligned' : 'compact')}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">数据库通知</div>
                                    <div class="acu-set-card">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info"><span class="acu-setting-label"><i class="fa-solid fa-bell"></i> 数据库弹窗</span></div>
                                            ${renderSegmented('cfg-db-toast', '数据库弹窗', enableDisableOpts, config.dbToastEnabled !== false ? 'enabled' : 'disabled')}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <!-- 6. 工具维护 -->
                            <section class="acu-settings-panel" data-settings-panel="tools" ${initialTab === 'tools' ? '' : 'hidden'}>
                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">预设与工具</div>
                                    <div class="acu-set-tools-grid">
                                        <button type="button" id="cfg-open-icon-manager" class="acu-set-tool-card">
                                            <span class="acu-set-tool-main">
                                                <span class="acu-set-tool-icon"><i class="fa-solid fa-icons"></i></span>
                                                <span class="acu-set-tool-name">图标预设管理</span>
                                            </span>
                                            <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                        </button>
                                        <button type="button" id="cfg-open-regex-manager" class="acu-set-tool-card">
                                            <span class="acu-set-tool-main">
                                                <span class="acu-set-tool-icon"><i class="fa-solid fa-table-list"></i></span>
                                                <span class="acu-set-tool-name">表格正则预设</span>
                                            </span>
                                            <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                        </button>
                                        <button type="button" id="cfg-open-debug-console" class="acu-set-tool-card">
                                            <span class="acu-set-tool-main">
                                                <span class="acu-set-tool-icon"><i class="fa-solid fa-bug"></i></span>
                                                <span class="acu-set-tool-name">Debug控制台</span>
                                            </span>
                                            <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                        </button>
                                        <button type="button" id="cfg-open-config-backup" class="acu-set-tool-card">
                                            <span class="acu-set-tool-main">
                                                <span class="acu-set-tool-icon"><i class="fa-solid fa-layer-group"></i></span>
                                                <span class="acu-set-tool-name">配置方案与备份</span>
                                            </span>
                                            <i class="fa-solid fa-chevron-right acu-set-tool-arrow"></i>
                                        </button>
                                    </div>
                                </div>

                                <div class="acu-set-section">
                                    <div class="acu-set-section-title">缓存重置</div>
                                    <div class="acu-set-card acu-set-danger-card">
                                        <div class="acu-setting-row">
                                            <div class="acu-setting-info">
                                                <span class="acu-setting-label"><i class="fa-solid fa-trash-can"></i> 清空本地缓存</span>
                                            </div>
                                            <button type="button" id="cfg-clear-local-cache" class="acu-setting-action-btn">
                                                <i class="fa-solid fa-eraser"></i> 清空
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>

                <!-- 清空本地缓存确认框 -->
                <div class="acu-settings-manager-overlay" id="acu-clear-cache-modal" role="dialog" aria-modal="true" hidden>
                    <div class="acu-settings-manager-backdrop" data-manager-close="true"></div>
                    <div class="acu-settings-manager-dialog acu-confirm-manager-dialog ${themeCls}">
                        <div class="acu-settings-header">
                            <div class="acu-settings-title">
                                <span class="acu-settings-title-icon"><i class="fa-solid fa-trash-can"></i></span>
                                <span>清空本地缓存</span>
                            </div>
                            <button type="button" class="acu-close-btn acu-manager-close-btn" data-manager-close="true" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                        <div class="acu-settings-manager-body">
                            <div class="acu-confirm-warning-box">
                                <i class="fa-solid fa-triangle-exclamation"></i>
                                <div>将清空本可视化前端的全部本地配置、排序、隐藏表、仪表盘卡槽与视图缓存并恢复默认设置（不会影响酒馆聊天或数据库内容）。</div>
                            </div>
                        </div>
                        <div class="acu-dialog-btns">
                            <button type="button" class="acu-dialog-btn" data-manager-close="true"><i class="fa-solid fa-times"></i> 取消</button>
                            <button type="button" class="acu-dialog-btn acu-btn-danger" id="btn-confirm-clear-cache"><i class="fa-solid fa-eraser"></i> 确认清空</button>
                        </div>
                    </div>
                </div>
            </div>
        `.trim());

        $('body').append($dialog);

        const updateCfg = (patch, shouldRender = false) => {
            const merged = saveConfig(patch);
            applyConfigStyles(merged);
            if (shouldRender && onRender) onRender(false);
        };

        const bindSegmented = (id, onSelect) => {
            $dialog.find(`#${id}`).on('click', '.acu-setting-segmented-option', function () {
                const $opt = $(this);
                const val = $opt.attr('data-value');
                $opt.siblings().removeClass('active').attr('aria-checked', 'false');
                $opt.addClass('active').attr('aria-checked', 'true');
                onSelect(val);
            });
        };

        const refreshTableManagerList = () => {
            $dialog.find('#acu-table-manager-list').html(buildTableManagerHtml());
        };
        const refreshActionManagerList = () => {
            $dialog.find('#acu-action-manager-list').html(buildActionManagerHtml());
        };
        const refreshSpecializeRulesList = () => {
            $dialog.find('#acu-spec-rules-list').html(buildSpecRulesHtml());
        };
        const refreshSpecializeOverridesList = () => {
            $dialog.find('#acu-spec-overrides-list').html(buildSpecOverridesHtml());
        };

        // 左侧分类导航切换并记忆当前分类（手机端横向胶囊栏自动滚动居中可见）
        $dialog.find('.acu-settings-sidebar').on('click', '.acu-settings-nav-item', function () {
            const tabId = String($(this).attr('data-settings-tab') || 'appearance');
            $dialog.find('.acu-settings-nav-item').removeClass('active');
            $(this).addClass('active');
            try {
                if (typeof this.scrollIntoView === 'function') {
                    this.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
                }
            } catch {
                // ignore
            }
            $dialog.find('.acu-settings-panel').prop('hidden', true);
            $dialog.find(`.acu-settings-panel[data-settings-panel="${tabId}"]`).prop('hidden', false);
            if (tabId === 'tables') {
                refreshTableManagerList();
                refreshActionManagerList();
            } else if (tabId === 'specialize') {
                refreshSpecializeRulesList();
                refreshSpecializeOverridesList();
            }
            saveSettingsActiveTab(tabId);
        });

        const applyDialogThemeClass = newTheme => {
            const targetCls = `acu-theme-${newTheme}`;
            const swapCls = $el => {
                const curr = String($el.attr('class') || '');
                const stripped = curr.replace(/\bacu-theme-[a-z0-9_-]+\b/gi, '').replace(/\s+/g, ' ').trim();
                $el.attr('class', stripped ? `${stripped} ${targetCls}` : targetCls);
            };
            swapCls($dialog);
            $dialog.find('.acu-edit-dialog, .acu-settings-manager-dialog').each(function () {
                swapCls($(this));
            });
        };

        const refreshThemeSelects = () => {
            const currCfg = getConfig();
            $dialog.find('#cfg-theme').html(buildThemeOptionsHtml(currCfg.theme));
            $dialog.find('#cfg-db-theme').html(buildThemeOptionsHtml(currCfg.dbTheme || 'sync', { includeSyncAndDefault: true }));
        };

        // 外观控件
        $dialog.find('#cfg-theme').on('change', function () {
            const newTheme = String($(this).val() || 'dark');
            applyDialogThemeClass(newTheme);
            updateCfg({ theme: newTheme });
        });
        $dialog.find('#cfg-open-theme-studio').on('click', () => {
            const currCfg = getConfig();
            showCustomThemeStudioModal({
                currentThemeId: currCfg.theme,
                overlayStyleAttr: getOverlayStyleAttr(currCfg),
                onApplyTheme: themeId => {
                    applyDialogThemeClass(themeId);
                    updateCfg({ theme: themeId }, true);
                    refreshThemeSelects();
                },
                onThemesChanged: deletedId => {
                    const latest = getConfig();
                    if (deletedId && (latest.theme === deletedId || latest.dbTheme === deletedId)) {
                        const patch = {};
                        if (latest.theme === deletedId) patch.theme = 'dark';
                        if (latest.dbTheme === deletedId) patch.dbTheme = 'sync';
                        const merged = saveConfig(patch);
                        applyDialogThemeClass(merged.theme);
                        applyConfigStyles(merged);
                    } else {
                        applyConfigStyles(latest);
                    }
                    refreshThemeSelects();
                },
            });
        });
        $dialog.find('#cfg-db-theme').on('change', function () {
            const nextDbTheme = String($(this).val() || 'sync');
            $dialog.find('#row-sync-db-popup').prop('hidden', nextDbTheme === 'default');
            updateCfg({ dbTheme: nextDbTheme });
        });
        bindSegmented('cfg-sync-db-popup', val => {
            updateCfg({ syncDbPopup: val === 'enabled' });
        });
        $dialog.find('#cfg-font-family').on('change', function () {
            updateCfg({ fontFamily: String($(this).val() || 'default') });
        });

        bindSegmented('cfg-highlight-new', val => {
            const enabled = val === 'enabled';
            $dialog.find('#row-highlight-color').prop('hidden', !enabled);
            updateCfg({ highlightNew: enabled }, true);
        });
        bindSegmented('cfg-limit-height', val => {
            updateCfg({ limitLongText: val === 'enabled' }, true);
        });

        $dialog.find('.acu-color-circle').on('click', function () {
            const val = $(this).attr('data-val') || 'cyan';
            $dialog.find('#cfg-color-opts .acu-color-circle').removeClass('selected');
            $(this).addClass('selected');
            $dialog.find('#cfg-color-opts .acu-custom-color-btn').removeClass('selected')
                .find('.acu-custom-bg').css('background', rainbowGrad);
            updateCfg({ highlightColor: val });
        });
        $dialog.find('#cfg-highlight-custom').on('input change', function () {
            const hex = String($(this).val() || '#00d2d3');
            $dialog.find('#cfg-color-opts .acu-color-circle').removeClass('selected');
            $(this).closest('.acu-custom-color-btn').addClass('selected').find('.acu-custom-bg').css('background', hex);
            updateCfg({ highlightColor: hex });
        });

        // 步进器
        $dialog.find('.acu-stepper-btn').on('click', function () {
            const $btn = $(this);
            const $stepper = $btn.closest('.acu-stepper');
            const key = String($stepper.attr('data-key'));
            const step = Number($stepper.attr('data-step')) || 1;
            const min = Number($stepper.attr('data-min')) || 0;
            const max = Number($stepper.attr('data-max')) || 999;
            const unit = String($stepper.attr('data-unit') || '');
            const $valEl = $stepper.find('.acu-stepper-value');
            const curr = parseInt($valEl.text(), 10);
            const next = clamp((Number.isFinite(curr) ? curr : min) + ($btn.hasClass('acu-stepper-inc') ? step : -step), min, max);
            $valEl.text(`${next}${unit}`);
            updateCfg({ [key]: next }, key === 'itemsPerPage');
        });

        // 布局与浏览控件
        bindSegmented('cfg-layout', val => updateCfg({ layout: val }, true));
        bindSegmented('cfg-grid-cols', val => updateCfg({ gridColumns: Number(val) || 0 }, true));
        bindSegmented('cfg-show-dash', val => {
            const enabled = val === 'enabled';
            $dialog.find('#row-dash-pos').prop('hidden', !enabled);
            updateCfg({ showDashboard: enabled }, true);
            refreshTableManagerList();
        });
        bindSegmented('cfg-dash-pos', val => updateCfg({ dashboardPosition: val }, true));

        // 面板与交互控件
        bindSegmented('cfg-frontend-pos', val => updateCfg({ frontendPosition: val }, true));
        bindSegmented('cfg-actions-pos', val => updateCfg({ actionsPosition: val }, true));
        bindSegmented('cfg-collapse-style', val => {
            $dialog.find('#row-collapse-pos').prop('hidden', val !== 'pill');
            updateCfg({ collapseStyle: val }, true);
        });
        bindSegmented('cfg-collapse-pos', val => updateCfg({ collapsePosition: val }, true));
        bindSegmented('cfg-show-option', val => {
            updateCfg({ showOptionPanel: val === 'enabled' }, true);
        });
        bindSegmented('cfg-auto-send', val => updateCfg({ clickOptionToAutoSend: val === 'send' }));

        // 确认弹窗开关控制与工具入口
        const openConfirmModal = id => {
            $dialog.find('.acu-settings-manager-overlay').prop('hidden', true);
            $dialog.find(`#${id}`).prop('hidden', false);
        };
        const closeSubModals = () => {
            const $open = $dialog.find('.acu-settings-manager-overlay').filter((_, el) => !el.hidden);
            if ($open.length) {
                $open.prop('hidden', true);
                return true;
            }
            return false;
        };
        $dialog.find('#cfg-open-icon-manager').on('click', () => {
            showIconPresetManagerModal(tablesByName, safeTableNames, {
                onChanged: () => {
                    if (onRender) onRender(false);
                },
            });
        });
        $dialog.find('#cfg-open-regex-manager').on('click', () => {
            showRegexPresetManagerModal(safeTableNames, { onApplyRegex });
        });
        $dialog.find('#cfg-open-debug-console').on('click', () => {
            showDebugConsoleModal(tablesByName);
        });
        $dialog.find('#cfg-open-config-backup').on('click', () => {
            showConfigBackupModal({
                onRestored: () => {
                    unbindEsc();
                    $dialog.remove();
                    if (typeof onConfigRestored === 'function') onConfigRestored();
                    else if (onRender) onRender(true);
                },
            });
        });
        $dialog.find('#cfg-clear-local-cache').on('click', () => openConfirmModal('acu-clear-cache-modal'));
        $dialog.on('click', '[data-manager-close="true"]', e => {
            e.stopPropagation();
            closeSubModals();
        });

        // 表格特化编辑器弹窗（支持新建/编辑自定义特化与覆盖内置特化的列映射、图标和布局）
        const openSpecEditorModal = editingSpecId => {
            $('.acu-spec-editor-overlay').remove();
            const currCfg = getConfig();
            const existingDef = editingSpecId ? getSpecializationDef(editingSpecId, currCfg) : null;
            const isEditingBuiltin = Boolean(existingDef && !existingDef.isCustom);
            const mapping = existingDef?.mapping || {};
            const selectedIcon = existingDef?.icon || 'fa-wand-magic-sparkles';
            const selectedLayout = existingDef?.baseLayout || 'card';
            const currThemeCls = `acu-theme-${escapeAttr(currCfg.theme)}`;

            const $edOverlay = $(`
                <div class="acu-edit-overlay acu-sub-overlay acu-spec-editor-overlay ${ROOT_CLASS} ${currThemeCls}" style="${getOverlayStyleAttr(currCfg)}">
                    <div class="acu-edit-dialog acu-spec-editor-dialog ${currThemeCls}" role="dialog" aria-modal="true">
                        <div class="acu-settings-header">
                            <div class="acu-settings-title">
                                <span class="acu-settings-title-icon"><i class="fa-solid fa-wand-magic-sparkles"></i></span>
                                <span>${existingDef ? `配置特化：${escapeHtml(existingDef.name)}` : '新建自定义特化'}</span>
                            </div>
                            <button type="button" class="acu-close-btn" id="acu-se-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                        </div>
                        <div class="acu-spec-editor-body">
                            <div class="acu-spec-form-grid">
                                <div class="acu-theme-form-field">
                                    <label>特化名称</label>
                                    <input type="text" id="acu-se-name" class="acu-card-edit-input" maxlength="28" value="${escapeAttr(existingDef ? existingDef.name : '')}" placeholder="如：世界地点卡 / 技能格" />
                                </div>
                                <div class="acu-theme-form-field">
                                    <label>布局骨架</label>
                                    <select id="acu-se-layout" class="acu-setting-select" style="width:100% !important;" ${isEditingBuiltin ? 'disabled' : ''}>
                                        ${isEditingBuiltin && existingDef.id === 'character'
                                            ? '<option value="character" selected>人物档案卡</option>'
                                            : SPEC_BASE_LAYOUTS.map(l => `<option value="${escapeAttr(l.id)}" ${selectedLayout === l.id ? 'selected' : ''}>${escapeHtml(l.name)}</option>`).join('')}
                                    </select>
                                </div>
                            </div>

                            <div class="acu-theme-form-field">
                                <label>自动匹配表名关键词（逗号分隔）</label>
                                <input type="text" id="acu-se-keywords" class="acu-card-edit-input" value="${escapeAttr((existingDef?.keywords || []).join(', '))}" placeholder="如：地点, 地图, 区域, location" />
                            </div>

                            <div class="acu-theme-form-field">
                                <label>图标选择</label>
                                <div class="acu-spec-icon-grid" id="acu-se-icon-grid">
                                    ${SPEC_ICON_PRESETS.map(ic => `
                                        <button type="button" class="acu-spec-icon-pick ${selectedIcon === ic ? 'active' : ''}" data-icon="${escapeAttr(ic)}" title="${escapeAttr(ic)}">
                                            <i class="fa-solid ${escapeAttr(ic)}"></i>
                                        </button>
                                    `).join('')}
                                </div>
                                <input type="text" id="acu-se-icon-input" class="acu-card-edit-input" value="${escapeAttr(selectedIcon)}" placeholder="或填写 FontAwesome 类名，如 fa-dragon" style="margin-top:6px;" />
                            </div>

                            <div class="acu-spec-form-grid" id="acu-se-card-opts">
                                <div class="acu-theme-form-field">
                                    <label>卡片顶标样式</label>
                                    <select id="acu-se-header-style" class="acu-setting-select" style="width:100% !important;">
                                        <option value="auto" ${(mapping.headerStyle || 'auto') === 'auto' ? 'selected' : ''}>自动默认</option>
                                        <option value="icon" ${mapping.headerStyle === 'icon' ? 'selected' : ''}>图标方框</option>
                                        <option value="avatar" ${mapping.headerStyle === 'avatar' ? 'selected' : ''}>首字头像</option>
                                        <option value="index" ${mapping.headerStyle === 'index' ? 'selected' : ''}>序号徽标</option>
                                        <option value="none" ${mapping.headerStyle === 'none' ? 'selected' : ''}>无顶标</option>
                                    </select>
                                </div>
                                <div class="acu-theme-form-field">
                                    <label>正文排布</label>
                                    <select id="acu-se-body-style" class="acu-setting-select" style="width:100% !important;">
                                        <option value="list" ${(mapping.bodyStyle || 'list') === 'list' ? 'selected' : ''}>单列列表</option>
                                        <option value="grid" ${mapping.bodyStyle === 'grid' ? 'selected' : ''}>双列网格</option>
                                    </select>
                                </div>
                                <div class="acu-theme-form-field">
                                    <label>标题列关键词（留空自动识别）</label>
                                    <input type="text" id="acu-se-title-cols" class="acu-card-edit-input" value="${escapeAttr((mapping.titleCols || []).join(', '))}" placeholder="如：名称, 姓名, 地点名" />
                                </div>
                                <div class="acu-theme-form-field">
                                    <label>顶栏胶囊标签列关键词</label>
                                    <input type="text" id="acu-se-badge-cols" class="acu-card-edit-input" value="${escapeAttr((mapping.badgeCols || []).join(', '))}" placeholder="如：类型, 状态, 品质, 等级" />
                                </div>
                                <div class="acu-theme-form-field">
                                    <label>副标题 / 引语列关键词</label>
                                    <input type="text" id="acu-se-sub-cols" class="acu-card-edit-input" value="${escapeAttr((mapping.subtitleCols || []).join(', '))}" placeholder="如：简介, 一句话介绍, 台词" />
                                </div>
                                <div class="acu-theme-form-field">
                                    <label>隐藏不展示列关键词</label>
                                    <input type="text" id="acu-se-hide-cols" class="acu-card-edit-input" value="${escapeAttr((mapping.hiddenCols || []).join(', '))}" placeholder="如：内部备注, 索引码" />
                                </div>
                            </div>
                        </div>
                        <div class="acu-dialog-btns">
                            <button type="button" class="acu-dialog-btn" id="acu-se-cancel">取消</button>
                            <button type="button" class="acu-dialog-btn acu-btn-confirm" id="acu-se-save"><i class="fa-solid fa-check"></i> 保存配置</button>
                        </div>
                    </div>
                </div>
            `.trim());

            $('body').append($edOverlay);
            const closeEd = () => $edOverlay.remove();

            const syncLayoutOptsVisibility = () => {
                const lay = String($edOverlay.find('#acu-se-layout').val() || 'card');
                $edOverlay.find('#acu-se-card-opts').prop('hidden', lay === 'option');
            };
            syncLayoutOptsVisibility();
            $edOverlay.find('#acu-se-layout').on('change', syncLayoutOptsVisibility);

            $edOverlay.find('#acu-se-close, #acu-se-cancel').on('click', closeEd);
            $edOverlay.on('click', e => {
                if ($(e.target).hasClass('acu-spec-editor-overlay')) closeEd();
            });
            $edOverlay.find('#acu-se-icon-grid').on('click', '.acu-spec-icon-pick', function () {
                const ic = String($(this).attr('data-icon') || '');
                if (!ic) return;
                $edOverlay.find('.acu-spec-icon-pick').removeClass('active');
                $(this).addClass('active');
                $edOverlay.find('#acu-se-icon-input').val(ic);
            });
            $edOverlay.find('#acu-se-save').on('click', () => {
                const res = upsertSpecializationConfig(getConfig(), {
                    name: String($edOverlay.find('#acu-se-name').val() || '').trim(),
                    icon: String($edOverlay.find('#acu-se-icon-input').val() || '').trim(),
                    keywords: String($edOverlay.find('#acu-se-keywords').val() || ''),
                    baseLayout: String($edOverlay.find('#acu-se-layout').val() || 'card'),
                    enabled: existingDef ? existingDef.enabled : true,
                    mapping: {
                        headerStyle: String($edOverlay.find('#acu-se-header-style').val() || 'auto'),
                        bodyStyle: String($edOverlay.find('#acu-se-body-style').val() || 'list'),
                        titleCols: String($edOverlay.find('#acu-se-title-cols').val() || ''),
                        badgeCols: String($edOverlay.find('#acu-se-badge-cols').val() || ''),
                        subtitleCols: String($edOverlay.find('#acu-se-sub-cols').val() || ''),
                        hiddenCols: String($edOverlay.find('#acu-se-hide-cols').val() || ''),
                    },
                }, editingSpecId || null);
                if (!res.ok) {
                    showToast('warning', res.message || '保存失败');
                    return;
                }
                updateCfg({ specializations: res.specializations, optionTable: 'auto' }, true);
                refreshSpecializeRulesList();
                refreshSpecializeOverridesList();
                closeEd();
                showToast('success', existingDef ? '特化配置已更新' : '已新建自定义特化');
            });
        };

        // 表格特化（独立管理：自定义特化新建/编辑/删除 + 内置规则自定义 + 导入/导出 + 按表指定特化）
        $dialog.find('#btn-add-custom-spec').on('click', () => openSpecEditorModal(null));
        $dialog.find('#btn-export-specs').on('click', () => {
            const ok = triggerJsonDownload(
                `acu-specializations-${new Date().toISOString().slice(0, 10)}.json`,
                exportSpecializationsData(getConfig())
            );
            showToast(ok ? 'success' : 'warning', ok ? '已导出特化方案 JSON' : '导出失败');
        });
        $dialog.find('#btn-import-specs').on('click', () => $dialog.find('#acu-spec-import-file').trigger('click'));
        $dialog.find('#acu-spec-import-file').on('change', async function () {
            const file = this.files && this.files[0];
            this.value = '';
            if (!file) return;
            try {
                const text = await safeFileReadAsText(file);
                const res = importSpecializationsData(getConfig(), JSON.parse(text));
                updateCfg({ specializations: res.specializations, optionTable: 'auto' }, true);
                refreshSpecializeRulesList();
                refreshSpecializeOverridesList();
                showToast('success', `已导入特化方案（含 ${res.customCount} 套自定义特化）`);
            } catch (err) {
                showToast('error', `导入失败: ${err?.message || '格式无效'}`);
            }
        });
        $dialog.find('#acu-spec-rules-list')
            .on('click', '.acu-spec-edit-btn', function () {
                const specId = String($(this).attr('data-spec-id') || '');
                if (specId) openSpecEditorModal(specId);
            })
            .on('click', '.acu-spec-del-btn', function () {
                const specId = String($(this).attr('data-spec-id') || '');
                if (!specId) return;
                const res = deleteCustomSpecialization(getConfig(), specId);
                if (!res.deleted) return;
                updateCfg({ specializations: res.specializations, optionTable: 'auto' }, true);
                refreshSpecializeRulesList();
                refreshSpecializeOverridesList();
                showToast('info', '已删除自定义特化');
            })
            .on('click', '.acu-spec-rule-toggle .acu-setting-segmented-option', function () {
                const $opt = $(this);
                const $toggle = $opt.closest('.acu-spec-rule-toggle');
                const specId = String($toggle.attr('data-spec-id') || '');
                if (!specId) return;
                const enabled = $opt.attr('data-value') === 'enabled';
                $opt.siblings().removeClass('active').attr('aria-checked', 'false');
                $opt.addClass('active').attr('aria-checked', 'true');
                const specs = getNormalizedSpecializations(getConfig());
                if (specs.rules[specId]) {
                    specs.rules[specId].enabled = enabled;
                } else {
                    const custom = specs.customTemplates.find(t => t.id === specId);
                    if (custom) custom.enabled = enabled;
                }
                updateCfg({ specializations: specs, optionTable: 'auto' }, true);
                refreshSpecializeOverridesList();
            })
            .on('change', '.acu-spec-kw-input', function () {
                const specId = String($(this).attr('data-spec-id') || '');
                if (!specId) return;
                const keywords = parseKeywordInput($(this).val());
                const specs = getNormalizedSpecializations(getConfig());
                if (specs.rules[specId]) {
                    specs.rules[specId].keywords = keywords;
                } else {
                    const custom = specs.customTemplates.find(t => t.id === specId);
                    if (custom) custom.keywords = keywords;
                }
                updateCfg({ specializations: specs, optionTable: 'auto' }, true);
                refreshSpecializeOverridesList();
            });
        $dialog.find('#acu-spec-overrides-list').on('change', '.acu-spec-table-select', function () {
            const tName = String($(this).attr('data-table') || '');
            const val = String($(this).val() || 'auto');
            if (!tName) return;
            const specs = getNormalizedSpecializations(getConfig());
            if (val === 'auto') delete specs.tableOverrides[tName];
            else specs.tableOverrides[tName] = val;
            updateCfg({ specializations: specs, optionTable: 'auto' }, true);
        });
        $dialog.find('#btn-reset-specializations').on('click', () => {
            updateCfg({ specializations: createDefaultSpecializationsClone(), optionTable: 'auto' }, true);
            refreshSpecializeRulesList();
            refreshSpecializeOverridesList();
            showToast('info', '已恢复默认表格特化规则');
        });

        // 表格管理（仪表盘、全部数据表与内置功能面板：显隐、正/倒序、单列/双列及上下排序）
        $dialog.find('#acu-table-manager-list')
            .on('click', '.acu-table-toggle-vis', function () {
                const navKey = $(this).attr('data-nav-key');
                if (!navKey) return;
                const sysMeta = SYSTEM_TAB_META[navKey];
                if (sysMeta) {
                    const currCfg = getConfig();
                    const currShow = sysMeta.cfgKey === 'showDashboard'
                        ? Boolean(currCfg.showDashboard)
                        : currCfg[sysMeta.cfgKey] !== false;
                    const nextShow = !currShow;
                    if (navKey === TAB_DASHBOARD) {
                        $dialog.find('#row-dash-pos').prop('hidden', !nextShow);
                        const targetVal = nextShow ? 'enabled' : 'disabled';
                        $dialog.find('#cfg-show-dash .acu-setting-segmented-option').each(function () {
                            const active = $(this).attr('data-value') === targetVal;
                            $(this).toggleClass('active', active).attr('aria-checked', active ? 'true' : 'false');
                        });
                    }
                    updateCfg({ [sysMeta.cfgKey]: nextShow }, true);
                    refreshTableManagerList();
                    return;
                }
                let list = getHiddenTables();
                if (list.includes(navKey)) list = list.filter(n => n !== navKey);
                else list.push(navKey);
                saveHiddenTables(list);
                refreshTableManagerList();
                if (onRender) onRender(false);
            })
            .on('click', '.acu-table-toggle-rev', function () {
                const tName = $(this).attr('data-table');
                if (!tName) return;
                let list = getReverseOrderTables();
                if (list.includes(tName)) list = list.filter(n => n !== tName);
                else list.push(tName);
                saveReverseOrderTables(list);
                refreshTableManagerList();
                if (getActiveTabState() === tName && onRender) onRender(false);
            })
            .on('click', '.acu-table-toggle-style', function () {
                const tName = $(this).attr('data-table');
                if (!tName) return;
                const styles = getTableStyles();
                styles[tName] = styles[tName] === 'grid' ? 'list' : 'grid';
                saveTableStyles(styles);
                refreshTableManagerList();
                if (getActiveTabState() === tName && onRender) onRender(false);
            })
            .on('click', '.acu-table-move-up, .acu-table-move-down', function () {
                const navKey = $(this).attr('data-nav-key');
                if (!navKey) return;
                const ordered = getOrderedNavKeysForManager();
                const idx = ordered.indexOf(navKey);
                if (idx < 0) return;
                const delta = $(this).hasClass('acu-table-move-up') ? -1 : 1;
                const targetIdx = idx + delta;
                if (targetIdx < 0 || targetIdx >= ordered.length) return;
                [ordered[idx], ordered[targetIdx]] = [ordered[targetIdx], ordered[idx]];
                saveTableOrder(ordered);
                refreshTableManagerList();
                if (onRender) onRender(false);
            });

        // 兼容选项（兼容骰子前端显示 + 内嵌进阶子面板；兼容骰子前端导航 + 内嵌排布子面板；数据库弹窗）
        bindSegmented('cfg-dice-compat', val => {
            const enabled = val === 'enabled';
            $dialog.find('#subpanel-dice-compat').prop('hidden', !enabled);
            updateCfg({ diceDisplayCompat: enabled }, true);
        });
        bindSegmented('cfg-dice-char-preview', val => updateCfg({ diceCharPreview: val === 'enabled' }, true));
        bindSegmented('cfg-dice-numeric-badge', val => updateCfg({ diceNumericBadge: val === 'enabled' }, true));
        bindSegmented('cfg-actions-bottom-right', val => {
            const enabled = val === 'enabled';
            $dialog.find('#row-dice-nav-aligned').prop('hidden', !enabled);
            updateCfg({ actionsBottomRight: enabled }, true);
        });
        bindSegmented('cfg-dice-nav-aligned', val => updateCfg({ diceNavAligned: val === 'aligned' }, true));
        bindSegmented('cfg-db-toast', val => updateCfg({ dbToastEnabled: val === 'enabled' }));

        $dialog.find('#acu-action-manager-list')
            .on('click', '.acu-action-move-up, .acu-action-move-down', function () {
                const actionId = $(this).attr('data-action-id');
                if (!actionId) return;
                const ordered = getOrderedActionIdsForManager();
                const idx = ordered.indexOf(actionId);
                if (idx < 0) return;
                const delta = $(this).hasClass('acu-action-move-up') ? -1 : 1;
                const targetIdx = idx + delta;
                if (targetIdx < 0 || targetIdx >= ordered.length) return;
                [ordered[idx], ordered[targetIdx]] = [ordered[targetIdx], ordered[idx]];
                saveActionOrder(ordered);
                refreshActionManagerList();
                if (onRender) onRender(false);
            });

        // 摇杆/把手拖拽排序（桌面鼠标 + 移动端触屏全兼容，接近滚动区边缘自动滚动）
        const bindListDragReorder = ($list, attrKey, onCommit) => {
            const doc = getHostDocument();
            if (!doc || !$list.length) return;
            const $scrollPane = $dialog.find('.acu-settings-pane');

            $list.on('pointerdown', '.acu-drag-handle', function (e) {
                const pe = e.originalEvent || e;
                if (!pe || (pe.pointerType === 'mouse' && pe.button !== 0)) return;
                const $item = $(this).closest('.acu-table-manager-item');
                if (!$item.length) return;

                e.preventDefault();
                e.stopPropagation();

                const dragEl = $item[0];
                $item.addClass('is-dragging');
                $list.addClass('is-reordering');
                const ns = `${EVENT_NS}_drag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
                let moved = false;

                const onMove = moveEv => {
                    const m = moveEv.originalEvent || moveEv;
                    if (!m || typeof m.clientY !== 'number') return;
                    const y = m.clientY;
                    moved = true;

                    const paneEl = $scrollPane[0];
                    if (paneEl && typeof paneEl.getBoundingClientRect === 'function') {
                        const pr = paneEl.getBoundingClientRect();
                        if (y < pr.top + 48) paneEl.scrollTop -= 12;
                        else if (y > pr.bottom - 48) paneEl.scrollTop += 12;
                    }

                    const siblings = $list.children('.acu-table-manager-item').toArray();
                    for (const sib of siblings) {
                        if (sib === dragEl || typeof sib.getBoundingClientRect !== 'function') continue;
                        const rect = sib.getBoundingClientRect();
                        const mid = rect.top + rect.height / 2;
                        if (y < mid) {
                            if (dragEl.nextElementSibling !== sib) $(sib).before($item);
                            return;
                        }
                    }
                    const lastSib = siblings[siblings.length - 1];
                    if (lastSib && lastSib !== dragEl) {
                        $(lastSib).after($item);
                    }
                };

                const onEnd = () => {
                    $(doc).off(`pointermove${ns} pointerup${ns} pointercancel${ns}`);
                    $item.removeClass('is-dragging');
                    $list.removeClass('is-reordering');
                    if (!moved) return;
                    const nextOrder = [];
                    $list.children('.acu-table-manager-item').each(function () {
                        const k = $(this).attr(attrKey);
                        if (k) nextOrder.push(k);
                    });
                    if (nextOrder.length > 0) onCommit(nextOrder);
                };

                $(doc)
                    .on(`pointermove${ns}`, onMove)
                    .on(`pointerup${ns} pointercancel${ns}`, onEnd);
            });
        };

        bindListDragReorder($dialog.find('#acu-table-manager-list'), 'data-nav-key', nextOrder => {
            saveTableOrder(nextOrder);
            refreshTableManagerList();
            if (onRender) onRender(false);
        });
        bindListDragReorder($dialog.find('#acu-action-manager-list'), 'data-action-id', nextOrder => {
            saveActionOrder(nextOrder);
            refreshActionManagerList();
            if (onRender) onRender(false);
        });

        let unbindEsc = () => {};
        const close = () => {
            unbindEsc();
            $dialog.remove();
            if (onRender) onRender(false);
        };
        unbindEsc = bindEscToClose(() => {
            if (!closeSubModals()) close();
        });

        $dialog.find('#btn-confirm-clear-cache').on('click', () => {
            const { removedKeys } = clearLocalFrontendCache();
            unbindEsc();
            $dialog.remove();
            showToast('success', `本地缓存已清空（已清理 ${removedKeys} 项配置缓存）`);
            if (onClearCache) onClearCache();
            else if (onRender) onRender(true);
        });
        $dialog.find('#btn-enter-sort').on('click', () => {
            unbindEsc();
            $dialog.remove();
            if (onEnterSort) onEnterSort();
        });
        $dialog.find('#btn-reset-order').on('click', () => {
            saveTableOrder([]);
            saveActionOrder([]);
            refreshTableManagerList();
            refreshActionManagerList();
            showToast('info', '已恢复默认表格与按钮顺序');
            if (onResetOrder) onResetOrder();
        });
        $dialog.find('#dlg-close').on('click', close);
        $dialog.on('click', e => {
            if ($(e.target).hasClass('acu-edit-overlay')) close();
        });
    }

    Object.assign(exports, { showQuickViewModal, showEditCellModal, showCardEditModal, showAddRowModal, showCellContextMenu, showDashSlotModal, showIconPresetManagerModal, showRegexPresetManagerModal, showTagInputModal, showSettingsModal });
  },
  './app.js': function (exports, __require) {
    /**
     * 主应用控制器：
     * - 单一事件委托层（带命名空间 .acu_fe + .acu-fe-root 强隔离）
     * - 仪表盘默认置于表格导航栏首位（骰子前端布局）
     * - 面板默认自适应内容高度（height: auto），支持拖拽高度与双击重置
     * - 填表忙碌态智能巡检恢复，彻底杜绝取消/异常时加载图标卡死
     * - 完整 dispose() 卸载生命周期（热重载/禁用脚本零残留）
     */

    const { DEFAULT_ACTION_ORDER, EVENT_NS, INSTANCE_KEY, ROOT_CLASS, TAB_CHANGES, TAB_DASHBOARD, TAB_FAVORITES, TAB_VARIABLES, } = __require('./constants.js');
    const { collectDetailedChanges, renderChangesPanelHtml, revertChangeBatch, revertSingleChange, } = __require('./changesPanel.js');
    const { mountEmbeddedDashboard, renderDashboardHtml, toggleEmbeddedDashboardCollapse, } = __require('./dashboard.js');
    const { computeDiffMap, crudService, isRowDeleteBlockedByLock, processJsonData, readTableDataSnapshot, } = __require('./data.js');
    const { pushDebugLog } = __require('./debugTools.js');
    const { isDiceCharPreviewEnabled } = __require('./diceCompat.js');
    const { addTagToFavorite, clearFavoritesCacheForTests, createGlobalFavoriteTag, deleteGlobalFavoriteTag, getAllFavoriteTags, removeTagFromFavorite, renderFavoritesPanelHtml, toggleFavoriteRow, } = __require('./favorites.js');
    const { clearIconPresetCacheForTests, hydrateCustomIconsIn } = __require('./iconPresets.js');
    const { applyActiveRegexPresetToDatabase, clearRegexPresetCacheForTests, isRegexAutoApplyEnabled, } = __require('./tableRegex.js');
    const { fillOrSendOptionText, getDB, getHistoryContextKey, getHostDocument, getHostWindow, getJQ, isFillInProgress, openDatabaseHome, openDatabaseVisualizer, showToast, triggerManualUpdate, } = __require('./host.js');
    const { showAddRowModal, showCardEditModal, showCellContextMenu, showDashSlotModal, showQuickViewModal, showSettingsModal, showTagInputModal, } = __require('./modals.js');
    const { computeOptionGridColumns, extractOptionItems, mountEmbeddedOptions, toggleEmbeddedOptionsCollapse, } = __require('./optionsPanel.js');
    const { readLiveVariablesSnapshot, renderVariablesPanelHtml, } = __require('./variablesPanel.js');
    const { getActiveTabState, getConfig, getHiddenTables, getReverseOrderTables, getSavedActionOrder, getSavedTableOrder, getTableHeights, getTableStyles, getUiCollapsed, loadContextSnapshot, saveActionOrder, saveActiveTabState, saveConfig, saveContextSnapshot, saveDashConfig, saveReverseOrderTables, saveTableHeights, saveTableOrder, saveTableStyles, saveUiCollapsed, } = __require('./storage.js');
    const { applyConfigStyles, buildCssVarsObject, cssVarsToInlineStyle, injectDatabaseStyles, installMainStyles, uninstallAllStyles, } = __require('./styles.js');
    const { resolveSpecializedOptionTables } = __require('./specialize.js');
    const { renderTablePanelHtml } = __require('./tableView.js');
    const { debounce, escapeAttr, escapeHtml, getIconForTableName, rafThrottle, } = __require('./utils.js');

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
            changesList: [],
            changesFilter: 'all',
            changesFilterTable: '',
            changesSearchTerm: '',
            favActiveTag: '',
            favSearchTerm: '',
            varSnapshot: { source: '未检测到变量源', data: {} },
            varSearchTerm: '',
            varNumericOnly: false,
            isCollapsed: getUiCollapsed(),
            isEditingOrder: false,
            isDashEditing: false,
            dashActiveTabs: {},
            dashSearchTerm: '',
            isComposingDashSearch: false,
            isMultiSelectMode: false,
            isFillBusy: false,
            manualCallPending: false,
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
        let fillWatchTimer = null;
        let fillWatchTicks = 0;
        let boundApi = null;
        let eventsBound = false;
        let suppressFloatingExpandClick = false;
        let resizeBoundWin = null;

        const isSystemTab = key =>
            key === TAB_DASHBOARD || key === TAB_CHANGES || key === TAB_VARIABLES || key === TAB_FAVORITES;

        const getOrderedNavKeys = (regularNames, regularMap, config) => {
            const showDashInNav = Boolean(config.showDashboard && config.dashboardPosition === 'panel');
            const headSystemTabs = [];
            if (showDashInNav) headSystemTabs.push(TAB_DASHBOARD);
            if (config.showChangesTab !== false) headSystemTabs.push(TAB_CHANGES);
            if (config.showFavoritesTab !== false) headSystemTabs.push(TAB_FAVORITES);
            if (config.showVariablesTab !== false) headSystemTabs.push(TAB_VARIABLES);

            const defaultKeys = headSystemTabs.concat(regularNames);
            const savedOrder = getSavedTableOrder();
            if (!savedOrder || savedOrder.length === 0) return defaultKeys;
            const validSet = new Set(defaultKeys);
            const validSaved = savedOrder.filter(key => validSet.has(key));
            const missingHeadTabs = headSystemTabs.filter(key => !validSaved.includes(key));
            const remainderTables = regularNames.filter(name => !validSaved.includes(name));
            return missingHeadTabs.concat(validSaved, remainderTables);
        };

        const getActionButtonsHtml = () => {
            const busyIcon = state.isFillBusy ? 'fa-spinner fa-spin' : 'fa-bolt';
            const busyCls = state.isFillBusy ? 'acu-btn-busy' : '';
            const defs = {
                'acu-btn-open-db': '<button type="button" class="acu-action-btn" id="acu-fe-btn-open-db" data-action="acu-btn-open-db" title="打开数据库主界面"><i class="fa-solid fa-database"></i></button>',
                'acu-btn-open-visualizer': '<button type="button" class="acu-action-btn" id="acu-fe-btn-open-visualizer" data-action="acu-btn-open-visualizer" title="打开数据库表格编辑器"><i class="fa-solid fa-table-cells"></i></button>',
                'acu-btn-manual-update': `<button type="button" class="acu-action-btn ${busyCls}" id="acu-fe-btn-manual-update" data-action="acu-btn-manual-update" title="${state.isFillBusy ? '数据库更新中...' : '立即手动更新'}"><i class="fa-solid ${busyIcon}"></i></button>`,
                'acu-btn-settings': '<button type="button" class="acu-action-btn" id="acu-fe-btn-settings" data-action="acu-btn-settings" title="前端设置"><i class="fa-solid fa-cog"></i></button>',
                'acu-btn-toggle': `<button type="button" class="acu-action-btn" id="acu-fe-btn-toggle" data-action="acu-btn-toggle" title="${state.isCollapsed ? '展开导航' : '收起导航'}"><i class="fa-solid ${state.isCollapsed ? 'fa-chevron-up' : 'fa-chevron-down'}"></i></button>`,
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
            state.changesList = [];
            state.changesFilterTable = '';
            state.changesSearchTerm = '';
            state.favSearchTerm = '';
            state.varSearchTerm = '';
            state.pendingDeletes.clear();
            state.isMultiSelectMode = false;
            state.isDashEditing = false;
            state.dashActiveTabs = {};
            state.dashSearchTerm = '';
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
            const $btn = $('#acu-fe-btn-manual-update');
            if (!$btn.length) return;
            $btn.toggleClass('acu-btn-busy', state.isFillBusy)
                .attr('title', state.isFillBusy ? '数据库更新中...' : '立即手动更新');
            $btn.find('i').attr('class', `fa-solid ${state.isFillBusy ? 'fa-spinner fa-spin' : 'fa-bolt'}`);
        };

        const stopFillWatcher = () => {
            if (fillWatchTimer) {
                clearInterval(fillWatchTimer);
                fillWatchTimer = null;
            }
            fillWatchTicks = 0;
        };

        /**
         * 巡检数据库填表状态：即使填表因取消/报错未触发 tableUpdateCallback，也能自动复位加载图标
         */
        const ensureFillWatcher = () => {
            if (fillWatchTimer || state.disposed) return;
            fillWatchTicks = 0;
            fillWatchTimer = setInterval(() => {
                if (state.disposed) {
                    stopFillWatcher();
                    return;
                }
                fillWatchTicks++;
                const stillBusy = state.manualCallPending || isFillInProgress();
                if (!stillBusy || fillWatchTicks >= 120) {
                    state.isFillBusy = false;
                    updateManualBusyVisual();
                    stopFillWatcher();
                }
            }, 1000);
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
            state.regularTables = processed.tablesByName;
            state.regularOrderedNames = processed.orderedNames;
            state.optionTables = config.showOptionPanel
                ? resolveSpecializedOptionTables(processed.tablesByName, processed.orderedNames, config)
                : [];
            state.isFillBusy = state.manualCallPending || isFillInProgress();
            if (state.isFillBusy) ensureFillWatcher();
            const prevSnapshot = loadContextSnapshot(state.contextKey);
            state.diffMap = computeDiffMap(prevSnapshot, state.rawData);
            state.changesList = collectDetailedChanges(prevSnapshot, state.rawData);
        };

        const isFloatingCollapseActive = config =>
            Boolean(state.isCollapsed && config.collapseStyle === 'floating');

        const clampFloatingPos = pos => {
            const hostWin = getHostWindow();
            const doc = getHostDocument();
            const vw = (hostWin && hostWin.innerWidth) || (doc && doc.documentElement && doc.documentElement.clientWidth) || 1024;
            const vh = (hostWin && hostWin.innerHeight) || (doc && doc.documentElement && doc.documentElement.clientHeight) || 768;
            const size = 48;
            const margin = 8;
            const defLeft = Math.max(margin, vw - size - 18);
            const defTop = Math.max(margin, vh - size - 96);
            const rawLeft = pos && Number.isFinite(Number(pos.left)) ? Number(pos.left) : defLeft;
            const rawTop = pos && Number.isFinite(Number(pos.top)) ? Number(pos.top) : defTop;
            return {
                left: Math.round(Math.min(Math.max(margin, rawLeft), Math.max(margin, vw - size - margin))),
                top: Math.round(Math.min(Math.max(margin, rawTop), Math.max(margin, vh - size - margin))),
            };
        };

        const syncViewportWrapperBounds = () => {
            const $ = getJQ();
            const hostWin = getHostWindow();
            const doc = getHostDocument();
            if (!$ || !doc) return;
            const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
            if (!$wrapper.length) return;
            const el = $wrapper[0];
            if (!el || !el.style) return;

            const config = getConfig();
            if (isFloatingCollapseActive(config)) {
                const pos = clampFloatingPos(config.floatingCollapsePosition);
                el.style.setProperty('left', `${pos.left}px`, 'important');
                el.style.setProperty('top', `${pos.top}px`, 'important');
                el.style.removeProperty('bottom');
                el.style.removeProperty('width');
                return;
            }

            el.style.removeProperty('left');
            el.style.removeProperty('top');
            el.style.removeProperty('bottom');
            el.style.removeProperty('width');

            if (config.frontendPosition !== 'viewport') return;

            const vw = (hostWin && hostWin.innerWidth) || (doc.documentElement && doc.documentElement.clientWidth) || 1024;
            const vh = (hostWin && hostWin.innerHeight) || (doc.documentElement && doc.documentElement.clientHeight) || 768;
            const anchorEl = doc.querySelector('#chat') || doc.querySelector('#sheld');
            let left = 0;
            let width = vw;
            if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
                const r = anchorEl.getBoundingClientRect();
                if (r.width > 120) {
                    left = Math.max(0, Math.round(r.left));
                    width = Math.max(260, Math.min(vw - left, Math.round(r.width)));
                }
            }
            let bottomOffset = 10;
            const sendForm = doc.querySelector('#send_form');
            if (sendForm && typeof sendForm.getBoundingClientRect === 'function') {
                const sr = sendForm.getBoundingClientRect();
                if (sr.height > 10 && sr.top > vh * 0.45 && sr.top < vh) {
                    bottomOffset = Math.max(10, Math.min(Math.round(vh * 0.55), Math.round(vh - sr.top + 8)));
                }
            }
            el.style.setProperty('left', `${left}px`, 'important');
            el.style.setProperty('width', `${width}px`, 'important');
            el.style.setProperty('bottom', `${bottomOffset}px`, 'important');
        };

        const onViewportResize = rafThrottle(() => {
            if (state.disposed) return;
            syncViewportWrapperBounds();
        });

        const getAnchorContainer = config => {
            const $ = getJQ();
            if (isFloatingCollapseActive(config) || config.frontendPosition === 'viewport') {
                return $('body');
            }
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
            const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
            if (!$wrapper.length) return;
            const config = getConfig();
            if (isFloatingCollapseActive(config) || config.frontendPosition === 'viewport') {
                syncViewportWrapperBounds();
                return;
            }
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
            const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
            const $area = $('#acu-data-area');
            if (!$wrapper.length || !$area.length) return;
            const el = $wrapper[0];
            if (!el || typeof el.getBoundingClientRect !== 'function') return;
            const rect = el.getBoundingClientRect();
            const vh = (hostWin && hostWin.innerHeight) || 800;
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
                    orderedNames: state.regularOrderedNames,
                    config,
                    isEditing: state.isDashEditing,
                    diffMap: state.diffMap,
                    activeTabs: state.dashActiveTabs,
                    searchTerm: state.dashSearchTerm,
                }));
            } else if (activeTab === TAB_CHANGES) {
                $area.html(renderChangesPanelHtml(state.changesList, {
                    filterType: state.changesFilter,
                    filterTable: state.changesFilterTable,
                    searchTerm: state.changesSearchTerm,
                }));
            } else if (activeTab === TAB_VARIABLES) {
                $area.html(renderVariablesPanelHtml(state.varSnapshot, {
                    searchTerm: state.varSearchTerm,
                    numericOnly: state.varNumericOnly,
                }));
            } else if (activeTab === TAB_FAVORITES) {
                $area.html(renderFavoritesPanelHtml(state.regularTables, {
                    config,
                    activeTag: state.favActiveTag,
                    searchTerm: state.favSearchTerm,
                }));
            } else if (state.regularTables[activeTab]) {
                $area.html(renderTablePanelHtml(state.regularTables[activeTab], state, config));
            }
            hydrateCustomIconsIn($area[0]);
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
                const orderedNavKeys = getOrderedNavKeys(state.regularOrderedNames, state.regularTables, config);

                let currentTabName = getActiveTabState();
                if (state.isEditingOrder) currentTabName = null;
                if (currentTabName === TAB_DASHBOARD && (!config.showDashboard || config.dashboardPosition !== 'panel')) currentTabName = null;
                if (currentTabName === TAB_CHANGES && config.showChangesTab === false) currentTabName = null;
                if (currentTabName === TAB_VARIABLES && config.showVariablesTab === false) currentTabName = null;
                if (currentTabName === TAB_FAVORITES && config.showFavoritesTab === false) currentTabName = null;
                if (currentTabName && !isSystemTab(currentTabName) && !state.regularTables[currentTabName]) {
                    currentTabName = null;
                }

                const showDash = Boolean(config.showDashboard);
                const showPanel = !state.isCollapsed && currentTabName !== null;
                const heights = getTableHeights();
                const customH = currentTabName ? heights[currentTabName] : null;
                const manualCls = customH ? 'acu-manual-mode' : '';
                const styleHeight = customH
                    ? `height:${customH}px; max-height:min(86vh, calc(100dvh - 110px));`
                    : 'height:auto; max-height:min(78vh, calc(100dvh - 130px));';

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
                const layoutClass = `acu-layout-${config.layout === 'vertical' ? 'vertical' : 'horizontal'}`;

                let panelHtml = '';
                if (currentTabName === TAB_DASHBOARD) {
                    panelHtml = renderDashboardHtml(state.regularTables, {
                        isEmbedded: false,
                        orderedNames: state.regularOrderedNames,
                        config,
                        isEditing: state.isDashEditing,
                        diffMap: state.diffMap,
                        activeTabs: state.dashActiveTabs,
                        searchTerm: state.dashSearchTerm,
                    });
                } else if (currentTabName === TAB_CHANGES) {
                    panelHtml = renderChangesPanelHtml(state.changesList, {
                        filterType: state.changesFilter,
                        searchTerm: state.changesSearchTerm,
                    });
                } else if (currentTabName === TAB_VARIABLES) {
                    state.varSnapshot = readLiveVariablesSnapshot();
                    panelHtml = renderVariablesPanelHtml(state.varSnapshot, {
                        searchTerm: state.varSearchTerm,
                        numericOnly: state.varNumericOnly,
                    });
                } else if (currentTabName === TAB_FAVORITES) {
                    panelHtml = renderFavoritesPanelHtml(state.regularTables, {
                        config,
                        activeTag: state.favActiveTag,
                        searchTerm: state.favSearchTerm,
                    });
                } else if (currentTabName && state.regularTables[currentTabName]) {
                    panelHtml = renderTablePanelHtml(state.regularTables[currentTabName], state, config);
                }

                const orderControlsHtml = state.isEditingOrder
                    ? `<div class="acu-order-controls visible" id="acu-order-hint">
                            <span style="color:var(--acu-accent); font-weight:700; font-size:12px;">依次点击两个按钮调整位置</span>
                            <div style="display:flex; gap:6px;">
                                <button type="button" id="acu-btn-cancel-mode" style="background:var(--acu-btn-bg); border:1px solid var(--acu-border); color:var(--acu-text-main);">取消</button>
                                <button type="button" id="acu-btn-save-mode" style="background:var(--acu-btn-active-bg); border:none; color:var(--acu-btn-active-text); font-weight:700;">保存排序</button>
                            </div>
                       </div>`
                    : '<div class="acu-order-controls" id="acu-order-hint"></div>';

                const navTabBtns = orderedNavKeys
                    .filter(key => isSystemTab(key) || !hiddenTables.includes(key))
                    .map(key => {
                        const activeCls = currentTabName === key ? 'active' : '';
                        if (key === TAB_DASHBOARD) {
                            return `<button type="button" class="acu-nav-btn acu-nav-dash-btn ${activeCls}" data-table="${TAB_DASHBOARD}" title="仪表盘"><i class="fa-solid fa-chart-line"></i><span>仪表盘</span></button>`;
                        }
                        if (key === TAB_CHANGES) {
                            const count = state.changesList.length;
                            const label = count > 0 ? `审核(${count})` : '审核';
                            return `<button type="button" class="acu-nav-btn acu-nav-changes-btn ${activeCls}" data-table="${TAB_CHANGES}" title="更新审核"><i class="fa-solid fa-code-compare"></i><span>${label}</span></button>`;
                        }
                        if (key === TAB_VARIABLES) {
                            return `<button type="button" class="acu-nav-btn acu-nav-vars-btn ${activeCls}" data-table="${TAB_VARIABLES}" title="变量"><i class="fa-solid fa-code-branch"></i><span>变量</span></button>`;
                        }
                        if (key === TAB_FAVORITES) {
                            return `<button type="button" class="acu-nav-btn acu-nav-fav-btn ${activeCls}" data-table="${TAB_FAVORITES}" title="收藏夹"><i class="fa-solid fa-star"></i><span>收藏夹</span></button>`;
                        }
                        const iconClass = getIconForTableName(key);
                        return `<button type="button" class="acu-nav-btn ${activeCls}" data-table="${escapeAttr(key)}" title="${escapeAttr(key)}"><i class="fa-solid ${escapeAttr(iconClass)}"></i><span>${escapeHtml(key)}</span></button>`;
                    })
                    .join('');

                const collapseStyle = config.collapseStyle || 'bar';
                const collapsePos = config.collapsePosition || 'center';
                const isFloatingCollapsed = isFloatingCollapseActive(config);
                const isViewportMode = !isFloatingCollapsed && config.frontendPosition === 'viewport';
                const posModeCls = isFloatingCollapsed
                    ? 'acu-floating-collapsed'
                    : (isViewportMode ? 'acu-mode-viewport' : '');
                const actionsPosCls = config.actionsPosition === 'top' ? 'acu-pos-top' : '';
                const collapsedTextHtml = collapseStyle === 'floating'
                    ? '<div class="acu-collapsed-text" title="点击展开数据面板，拖动可移动位置"><i class="fa-solid fa-table"></i><span>展开数据面板</span></div>'
                    : '<div class="acu-collapsed-text"><i class="fa-solid fa-chevron-up"></i><span>展开数据面板</span></div>';

                const wrapperInnerHtml = `
                    <div class="acu-data-display ${layoutClass} ${manualCls} ${showPanel ? 'visible' : ''} ${isAlreadyVisible ? 'acu-no-anim' : ''}" id="acu-data-area" style="${styleHeight}">
                        ${panelHtml}
                    </div>
                    <div class="acu-nav-container ${state.isCollapsed ? 'collapsed' : ''} ${state.isEditingOrder ? 'editing-order' : ''} ${actionsPosCls} ${config.actionsBottomRight ? 'acu-actions-bottom-right' : ''} ${config.actionsBottomRight && config.diceNavAligned ? 'acu-nav-aligned' : ''} acu-collapse-${escapeAttr(collapseStyle)} acu-pill-${escapeAttr(collapsePos)}" id="acu-nav-bar">
                        ${orderControlsHtml}
                        <div class="acu-nav-tabs-area">
                            ${navTabBtns}
                        </div>
                        <div class="acu-nav-separator"></div>
                        <div class="acu-nav-actions-area">
                            ${getActionButtonsHtml()}
                        </div>
                        ${collapsedTextHtml}
                    </div>
                `;

                // 清理任何非本实例的旧 .acu-wrapper（如旧版 V13.50 未刷新遗留）
                $('.acu-wrapper').not(`.${ROOT_CLASS}`).remove();

                let $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);
                const wrapperClassStr = `acu-wrapper ${ROOT_CLASS} ${themeClass} ${layoutClass} ${posModeCls}`.trim();
                if ($wrapper.length) {
                    $wrapper
                        .attr('class', wrapperClassStr)
                        .attr('style', cssVarsInline)
                        .html(wrapperInnerHtml);
                } else {
                    $wrapper = $(`<div class="${escapeAttr(wrapperClassStr)}" style="${escapeAttr(cssVarsInline)}">${wrapperInnerHtml}</div>`);
                }

                const $anchor = getAnchorContainer(config);
                if ($wrapper.parent()[0] !== $anchor[0]) {
                    $anchor.append($wrapper);
                }
                syncViewportWrapperBounds();

                if (showDash && config.dashboardPosition === 'embedded') {
                    const dashContent = renderDashboardHtml(state.regularTables, {
                        isEmbedded: true,
                        orderedNames: state.regularOrderedNames,
                        config,
                        isEditing: state.isDashEditing,
                        diffMap: state.diffMap,
                        activeTabs: state.dashActiveTabs,
                    });
                    mountEmbeddedDashboard(dashContent, themeClass, cssVarsInline, { isEditing: state.isDashEditing });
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
                hydrateCustomIconsIn($wrapper[0]);
                state.sortSelectedEl = null;
            } catch (err) {
                console.error('[ACU-FE] 界面渲染异常:', err);
                pushDebugLog('error', '界面渲染异常', err?.message || String(err));
            }
        };

        const closePanel = () => {
            const $ = getJQ();
            if (!$) return;
            const $chat = $('#chat');
            const prevScroll = $chat.length ? $chat.scrollTop() : 0;

            $('#acu-data-area').removeClass('visible');
            $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-btn`).removeClass('active');
            state.isMultiSelectMode = false;
            state.isDashEditing = false;
            state.dashSearchTerm = '';
            state.pendingDeletes.clear();
            state.searchTerm = '';
            state.currentPage = 1;
            saveActiveTabState(null);
            updateRefreshButtonVisual();

            if ($chat.length) {
                setTimeout(() => $chat.scrollTop(prevScroll), 10);
            }
        };

        const switchTab = tableName => {
            const $ = getJQ();
            if (!$) return;
            state.isMultiSelectMode = false;
            state.isDashEditing = false;
            state.dashSearchTerm = '';
            state.pendingDeletes.clear();
            state.currentPage = 1;
            state.searchTerm = '';
            state.panelScrollTop = 0;

            const config = getConfig();
            const $area = $('#acu-data-area');
            const heights = getTableHeights();
            const customH = heights[tableName];

            if (tableName === TAB_DASHBOARD) {
                state.dashSearchTerm = '';
                $area.html(renderDashboardHtml(state.regularTables, {
                    isEmbedded: false,
                    orderedNames: state.regularOrderedNames,
                    config,
                    isEditing: state.isDashEditing,
                    diffMap: state.diffMap,
                    activeTabs: state.dashActiveTabs,
                    searchTerm: state.dashSearchTerm,
                }));
            } else if (tableName === TAB_CHANGES) {
                state.changesSearchTerm = '';
                $area.html(renderChangesPanelHtml(state.changesList, {
                    filterType: state.changesFilter,
                    filterTable: state.changesFilterTable,
                    searchTerm: state.changesSearchTerm,
                }));
            } else if (tableName === TAB_VARIABLES) {
                state.varSearchTerm = '';
                state.varSnapshot = readLiveVariablesSnapshot();
                $area.html(renderVariablesPanelHtml(state.varSnapshot, {
                    searchTerm: state.varSearchTerm,
                    numericOnly: state.varNumericOnly,
                }));
            } else if (tableName === TAB_FAVORITES) {
                state.favSearchTerm = '';
                $area.html(renderFavoritesPanelHtml(state.regularTables, {
                    config,
                    activeTag: state.favActiveTag,
                    searchTerm: state.favSearchTerm,
                }));
            } else if (state.regularTables[tableName]) {
                state.isDashEditing = false;
                $area.html(renderTablePanelHtml(state.regularTables[tableName], state, config));
            } else {
                return;
            }

            $area
                .toggleClass('acu-manual-mode', Boolean(customH))
                .css({
                    height: customH ? `${customH}px` : 'auto',
                    maxHeight: customH ? 'min(86vh, calc(100dvh - 110px))' : 'min(78vh, calc(100dvh - 130px))',
                })
                .addClass('visible');
            syncPanelDirection();
            hydrateCustomIconsIn($area[0]);

            $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-btn`).removeClass('active');
            $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-btn`)
                .filter((_, el) => $(el).attr('data-table') === tableName)
                .addClass('active');
            saveActiveTabState(tableName);
        };

        const runWithWriteGuard = async fn => {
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
                state.changesList = [];
                renderInterface(false);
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
                    state.changesList = [];
                    renderInterface(false);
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
                state.changesList = [];
                renderInterface(false);
            },

            markPendingDelete(sheetKey, tableName, rowId) {
                const $ = getJQ();
                const deleteKey = `${sheetKey}::${rowId}`;
                state.pendingDeletes.set(deleteKey, { sheetKey, tableName, rowId });
                if ($) {
                    const $card = $(`.acu-wrapper.${ROOT_CLASS} .acu-data-card`).filter((_, el) =>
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
                    const $card = $(`.acu-wrapper.${ROOT_CLASS} .acu-data-card`).filter((_, el) =>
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

        const handleSortClick = $clicked => {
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
            $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-tabs-area .acu-nav-btn`).each(function () {
                const t = $(this).attr('data-table');
                if (t) newTabOrder.push(t);
            });
            saveTableOrder(newTabOrder);

            const newActionOrder = [];
            $(`.acu-wrapper.${ROOT_CLASS} .acu-nav-actions-area .acu-action-btn`).each(function () {
                const key = $(this).attr('data-action') || this.id;
                if (key) newActionOrder.push(key);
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
            $area.find('.acu-title-sub').html($temp.find('.acu-title-sub').html());

            const $newFooter = $temp.find('.acu-panel-footer');
            const $oldFooter = $area.find('.acu-panel-footer');
            if ($newFooter.length) {
                if ($oldFooter.length) $oldFooter.replaceWith($newFooter);
                else $area.append($newFooter);
            } else {
                $oldFooter.remove();
            }
        }, 120);

        const debouncedDashSearchUpdate = debounce(() => {
            const $ = getJQ();
            if (!$) return;
            const activeTab = getActiveTabState();
            if (activeTab !== TAB_DASHBOARD) return;
            const config = getConfig();
            const fullHtml = renderDashboardHtml(state.regularTables, {
                isEmbedded: false,
                orderedNames: state.regularOrderedNames,
                config,
                isEditing: state.isDashEditing,
                diffMap: state.diffMap,
                activeTabs: state.dashActiveTabs,
                searchTerm: state.dashSearchTerm,
            });
            const $temp = $('<div>').html(fullHtml);
            $('#acu-data-area').find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
        }, 120);

        const debouncedChangesSearchUpdate = debounce(() => {
            const $ = getJQ();
            if (!$ || getActiveTabState() !== TAB_CHANGES) return;
            const fullHtml = renderChangesPanelHtml(state.changesList, {
                filterType: state.changesFilter,
                filterTable: state.changesFilterTable,
                searchTerm: state.changesSearchTerm,
            });
            const $temp = $('<div>').html(fullHtml);
            $('#acu-data-area').find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
        }, 120);

        const debouncedVarSearchUpdate = debounce(() => {
            const $ = getJQ();
            if (!$ || getActiveTabState() !== TAB_VARIABLES) return;
            const fullHtml = renderVariablesPanelHtml(state.varSnapshot, {
                searchTerm: state.varSearchTerm,
                numericOnly: state.varNumericOnly,
            });
            const $temp = $('<div>').html(fullHtml);
            const $area = $('#acu-data-area');
            $area.find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
            $area.find('.acu-title-sub').html($temp.find('.acu-title-sub').html());
        }, 120);

        const debouncedFavSearchUpdate = debounce(() => {
            const $ = getJQ();
            if (!$ || getActiveTabState() !== TAB_FAVORITES) return;
            const fullHtml = renderFavoritesPanelHtml(state.regularTables, {
                config: getConfig(),
                activeTag: state.favActiveTag,
                searchTerm: state.favSearchTerm,
            });
            const $temp = $('<div>').html(fullHtml);
            const $area = $('#acu-data-area');
            $area.find('.acu-panel-content').html($temp.find('.acu-panel-content').html());
            $area.find('.acu-title-sub').html($temp.find('.acu-title-sub').html());
            hydrateCustomIconsIn($area[0]);
        }, 120);

        const openSettingsSafely = () => {
            try {
                showSettingsModal(state.allOrderedNames, {
                    tablesByName: state.tablesByName,
                    onRender: force => renderInterface(force),
                    onEnterSort: () => {
                        state.isEditingOrder = true;
                        renderInterface(false);
                    },
                    onResetOrder: () => renderInterface(false),
                    onClearCache: () => {
                        clearIconPresetCacheForTests();
                        clearRegexPresetCacheForTests();
                        clearFavoritesCacheForTests();
                        state.isCollapsed = false;
                        state.isEditingOrder = false;
                        state.isDashEditing = false;
                        state.dashActiveTabs = {};
                        state.dashSearchTerm = '';
                        state.searchTerm = '';
                        state.changesSearchTerm = '';
                        state.favActiveTag = '';
                        state.favSearchTerm = '';
                        state.varSearchTerm = '';
                        state.currentPage = 1;
                        state.isMultiSelectMode = false;
                        state.pendingDeletes.clear();
                        state.diffMap.clear();
                        state.changesList = [];
                        applyConfigStyles(getConfig());
                        renderInterface(true);
                        pushDebugLog('info', '已清空本地缓存并恢复默认配置');
                    },
                    onConfigRestored: () => {
                        applyConfigStyles(getConfig());
                        renderInterface(true);
                        pushDebugLog('info', '已应用配置方案/备份恢复');
                    },
                    onApplyRegex: async () => {
                        const api = getDB();
                        if (!api) {
                            showToast('error', '未检测到数据库 API');
                            return { updated: 0, skippedLocked: 0, errors: 1 };
                        }
                        refreshDataState(true);
                        const res = await runWithWriteGuard(() =>
                            applyActiveRegexPresetToDatabase(api, state.tablesByName)
                        );
                        pushDebugLog('info', `手动执行表格正则完成：修改 ${res.updated} 处`, res.skippedLocked ? `跳过锁定 ${res.skippedLocked}` : '');
                        if (res.updated > 0) {
                            state.rawData = null;
                            renderInterface(true);
                            saveContextSnapshot(state.contextKey, state.rawData);
                            state.diffMap.clear();
                            state.changesList = [];
                            renderInterface(false);
                        }
                        return res;
                    },
                });
            } catch (err) {
                console.error('[ACU-FE] 打开前端设置失败:', err);
                pushDebugLog('error', '打开前端设置失败', err?.message || String(err));
                showToast('error', `打开前端设置失败: ${err?.message || '未知错误'}`);
            }
        };

        const bindDelegatedEvents = () => {
            if (eventsBound) return;
            const $ = getJQ();
            const doc = getHostDocument();
            if (!$ || !doc) return;
            eventsBound = true;

            const $body = $('body');
            const rootSel = `.acu-wrapper.${ROOT_CLASS}`;

            // 点击面板外部自动收起悬浮数据窗
            $(doc).on(`click${EVENT_NS}`, e => {
                if (state.isEditingOrder) return;
                if (!$('#acu-data-area').hasClass('visible')) return;
                const $target = $(e.target);
                if ($target.closest(`.${ROOT_CLASS}, .acu-menu-backdrop`).length) return;
                if ($target.closest('#send_textarea, #send_but, #send_form, .bottom_bar_container').length) return;
                if ($target.is('input, textarea') || $target.prop('isContentEditable')) return;
                closePanel();
            });

            // 导航标签点击（切换或排序）
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-nav-btn`, function (e) {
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

            // 浮球收起态拖拽定位
            $body.on(`pointerdown${EVENT_NS}`, `${rootSel}.acu-floating-collapsed .acu-nav-container.collapsed.acu-collapse-floating`, function (e) {
                const pe = e.originalEvent || e;
                if (!pe || typeof pe.clientX !== 'number' || typeof pe.clientY !== 'number') return;
                if (pe.pointerType === 'mouse' && pe.button !== 0) return;

                const navEl = this;
                const $wrap = $(navEl).closest(rootSel);
                const wrapEl = $wrap[0];
                if (!wrapEl) return;

                const startRect = typeof wrapEl.getBoundingClientRect === 'function'
                    ? wrapEl.getBoundingClientRect()
                    : { left: 0, top: 0 };
                const startPos = clampFloatingPos({ left: startRect.left, top: startRect.top });
                const startX = pe.clientX;
                const startY = pe.clientY;
                let latestPos = startPos;
                let dragged = false;

                e.preventDefault();
                e.stopPropagation();
                $(navEl).addClass('acu-floating-dragging');

                const onMove = moveEv => {
                    const m = moveEv.originalEvent || moveEv;
                    const dx = m.clientX - startX;
                    const dy = m.clientY - startY;
                    if (!dragged && Math.hypot(dx, dy) >= 6) dragged = true;
                    latestPos = clampFloatingPos({ left: startPos.left + dx, top: startPos.top + dy });
                    wrapEl.style.setProperty('left', `${latestPos.left}px`, 'important');
                    wrapEl.style.setProperty('top', `${latestPos.top}px`, 'important');
                };
                const onUp = () => {
                    $(doc).off(`pointermove${EVENT_NS}_float pointerup${EVENT_NS}_float pointercancel${EVENT_NS}_float`);
                    $(navEl).removeClass('acu-floating-dragging');
                    if (dragged) {
                        suppressFloatingExpandClick = true;
                        setTimeout(() => { suppressFloatingExpandClick = false; }, 240);
                        saveConfig({ floatingCollapsePosition: latestPos });
                    }
                };
                $(doc)
                    .on(`pointermove${EVENT_NS}_float`, onMove)
                    .on(`pointerup${EVENT_NS}_float pointercancel${EVENT_NS}_float`, onUp);
            });

            // 收起态点击展开
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-nav-container.collapsed`, function (e) {
                e.stopPropagation();
                if (suppressFloatingExpandClick) return;
                state.isCollapsed = false;
                saveUiCollapsed(false);
                renderInterface(false);
            });

            const hostWin = getHostWindow();
            if (hostWin && typeof hostWin.addEventListener === 'function') {
                resizeBoundWin = hostWin;
                hostWin.addEventListener('resize', onViewportResize);
            }

            // 底部动作按钮（全链路 try/catch 防静默失败）
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-action-btn`, async function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (state.isEditingOrder) {
                    handleSortClick($(this));
                    return;
                }
                const id = $(this).attr('data-action') || $(this).attr('id') || this.id;
                try {
                    if (id === 'acu-btn-toggle') {
                        state.isCollapsed = !state.isCollapsed;
                        saveUiCollapsed(state.isCollapsed);
                        renderInterface(false);
                    } else if (id === 'acu-btn-settings') {
                        openSettingsSafely();
                    } else if (id === 'acu-btn-open-db') {
                        await openDatabaseHome();
                        injectDatabaseStyles(getConfig());
                    } else if (id === 'acu-btn-open-visualizer') {
                        await openDatabaseVisualizer();
                        injectDatabaseStyles(getConfig());
                    } else if (id === 'acu-btn-manual-update') {
                        state.manualCallPending = true;
                        state.isFillBusy = true;
                        updateManualBusyVisual();
                        ensureFillWatcher();
                        try {
                            await triggerManualUpdate();
                        } finally {
                            state.manualCallPending = false;
                            state.isFillBusy = isFillInProgress();
                            updateManualBusyVisual();
                            if (!state.isFillBusy) stopFillWatcher();
                            else ensureFillWatcher();
                        }
                    }
                } catch (err) {
                    console.error(`[ACU-FE] 动作按钮 (${id}) 执行异常:`, err);
                    showToast('error', `操作失败: ${err?.message || '未知错误'}`);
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
            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-close`, e => {
                e.stopPropagation();
                closePanel();
            });

            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-add-row`, function (e) {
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

            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-edit-option-row`, function (e) {
                e.stopPropagation();
                const tName = $(this).attr('data-table');
                const table = tName && state.regularTables[tName];
                if (!table) return;
                if (table.rows.length > 0) {
                    showCardEditModal(table, table.rows[0], {
                        onSave: async updateObj => {
                            await crudActions.saveRowEdit(table, table.rows[0], updateObj);
                        },
                    });
                } else {
                    showAddRowModal(table, {
                        onSubmit: async dataObj => {
                            await crudActions.insertNewRow(table, dataObj);
                        },
                    });
                }
            });

            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-option-table-row`, function (e) {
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
                closePanel();
            });

            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-multiselect`, e => {
                e.stopPropagation();
                state.isMultiSelectMode = true;
                renderActiveTablePanelOnly();
            });

            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-exit-multiselect`, e => {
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

            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-reverse-btn`, function (e) {
                e.stopPropagation();
                const tName = $(this).attr('data-table');
                if (!tName) return;
                let list = getReverseOrderTables();
                if (list.includes(tName)) list = list.filter(n => n !== tName);
                else list.push(tName);
                saveReverseOrderTables(list);
                state.currentPage = 1;
                renderActiveTablePanelOnly();
            });

            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-switch-style`, function (e) {
                e.stopPropagation();
                const tName = $(this).attr('data-table');
                if (!tName) return;
                const styles = getTableStyles();
                styles[tName] = (styles[tName] || 'list') === 'grid' ? 'list' : 'grid';
                saveTableStyles(styles);
                renderActiveTablePanelOnly();
            });

            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-refresh`, async e => {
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
                    state.changesList = [];
                    renderInterface(false);
                } else {
                    state.rawData = null;
                    refreshDataState(true);
                    if (getActiveTabState() === TAB_VARIABLES) {
                        state.varSnapshot = readLiveVariablesSnapshot();
                    } else {
                        saveContextSnapshot(state.contextKey, state.rawData);
                        state.diffMap.clear();
                        state.changesList = [];
                    }
                    renderInterface(false);
                    showToast('info', '数据已刷新');
                }
            });

            // 胶囊搜索框（IME 安全）
            $body.on(`compositionstart${EVENT_NS}`, `${rootSel} #acu-search-input`, () => {
                state.isComposingSearch = true;
            });
            $body.on(`compositionend${EVENT_NS}`, `${rootSel} #acu-search-input`, function () {
                state.isComposingSearch = false;
                state.searchTerm = String($(this).val() || '');
                state.currentPage = 1;
                debouncedSearchUpdate();
            });
            $body.on(`input${EVENT_NS}`, `${rootSel} #acu-search-input`, function () {
                if (state.isComposingSearch) return;
                state.searchTerm = String($(this).val() || '');
                state.currentPage = 1;
                debouncedSearchUpdate();
            });

            // 分页切换
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-page-btn`, function (e) {
                e.stopPropagation();
                if ($(this).prop('disabled') || $(this).hasClass('active')) return;
                const page = Number($(this).attr('data-page'));
                if (!Number.isInteger(page) || page < 1) return;
                state.currentPage = page;
                state.panelScrollTop = 0;
                renderActiveTablePanelOnly();
            });

            // 卡片多选与复选框
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-data-card`, function (e) {
                if (!state.isMultiSelectMode) return;
                if ($(e.target).closest('.acu-card-checkbox, .acu-bookmark-btn').length) return;
                const $cb = $(this).find('.acu-card-checkbox');
                $cb.prop('checked', !$cb.prop('checked')).trigger('change');
            });

            // 卡片右上角收藏星标切换
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-bookmark-btn`, function (e) {
                e.preventDefault();
                e.stopPropagation();
                const $btn = $(this);
                const sheetKey = String($btn.attr('data-sheet-key') || '');
                const tableName = String($btn.attr('data-tname') || '');
                const rowId = String($btn.attr('data-rowid') || '');
                const title = String($btn.attr('data-title') || '未命名');
                if (!tableName || !rowId) return;
                const res = toggleFavoriteRow({ sheetKey, tableName, rowId, title });
                $btn.toggleClass('bookmarked', res.favorited)
                    .attr('title', res.favorited ? '取消书签' : '添加书签')
                    .find('i')
                    .attr('class', `fa-${res.favorited ? 'solid' : 'regular'} fa-bookmark`);
                showToast('info', res.favorited ? `已加入收藏夹「${title}」` : `已取消书签「${title}」`);
                if (getActiveTabState() === TAB_FAVORITES) {
                    renderActiveTablePanelOnly();
                }
            });

            // 收藏夹 & 标签面板交互
            $body.on(`click${EVENT_NS}`, `${rootSel} [data-fav-tag]`, function (e) {
                e.stopPropagation();
                state.favActiveTag = String($(this).attr('data-fav-tag') || '');
                renderActiveTablePanelOnly();
            });
            $body.on(`input${EVENT_NS}`, `${rootSel} #acu-fav-search-input`, function () {
                state.favSearchTerm = String($(this).val() || '');
                debouncedFavSearchUpdate();
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-fav-unstar-btn`, function (e) {
                e.stopPropagation();
                const tableName = String($(this).attr('data-tname') || '');
                const rowId = String($(this).attr('data-rowid') || '');
                if (!tableName || !rowId) return;
                toggleFavoriteRow({ tableName, rowId });
                showToast('info', '已取消收藏');
                renderActiveTablePanelOnly();
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-fav-tag-remove`, function (e) {
                e.stopPropagation();
                const favId = String($(this).attr('data-fav-id') || '');
                const tag = String($(this).attr('data-tag') || '');
                if (favId && tag) {
                    removeTagFromFavorite(favId, tag);
                    renderActiveTablePanelOnly();
                }
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-fav-add-tag-btn`, function (e) {
                e.stopPropagation();
                const favId = String($(this).attr('data-fav-id') || '');
                if (!favId) return;
                showTagInputModal({
                    title: '添加标签',
                    existingTags: getAllFavoriteTags(),
                    onSubmit: tag => {
                        addTagToFavorite(favId, tag);
                        showToast('success', `已添加标签「${tag}」`);
                        renderActiveTablePanelOnly();
                    },
                });
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-fav-new-tag`, function (e) {
                e.stopPropagation();
                showTagInputModal({
                    title: '新建标签',
                    placeholder: '输入新标签名...',
                    existingTags: [],
                    onSubmit: tag => {
                        if (createGlobalFavoriteTag(tag)) {
                            showToast('success', `已新建标签「${tag}」`);
                            renderActiveTablePanelOnly();
                        } else {
                            showToast('info', '该标签已存在或名称无效');
                        }
                    },
                });
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} [data-del-global-tag]`, function (e) {
                e.stopPropagation();
                const tag = String($(this).attr('data-del-global-tag') || '');
                if (!tag) return;
                deleteGlobalFavoriteTag(tag);
                state.favActiveTag = '';
                showToast('info', `已删除标签「${tag}」`);
                renderActiveTablePanelOnly();
            });

            // 更新审核面板交互
            $body.on(`click${EVENT_NS}`, `${rootSel} [data-change-filter]`, function (e) {
                e.stopPropagation();
                state.changesFilter = String($(this).attr('data-change-filter') || 'all');
                renderActiveTablePanelOnly();
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} [data-change-table]`, function (e) {
                e.stopPropagation();
                state.changesFilterTable = String($(this).attr('data-change-table') || '');
                renderActiveTablePanelOnly();
            });
            $body.on(`input${EVENT_NS}`, `${rootSel} #acu-changes-search-input`, function () {
                state.changesSearchTerm = String($(this).val() || '');
                debouncedChangesSearchUpdate();
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-approve-all-changes`, function (e) {
                e.stopPropagation();
                saveContextSnapshot(state.contextKey, state.rawData);
                state.diffMap.clear();
                state.changesList = [];
                state.changesFilterTable = '';
                showToast('success', '已确认全部变更');
                pushDebugLog('info', '已在审核面板确认全部变更');
                renderInterface(false);
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-change-revert-btn`, async function (e) {
                e.stopPropagation();
                const changeId = String($(this).attr('data-change-id') || '');
                const target = state.changesList.find(c => c.id === changeId);
                if (!target) return;
                const api = getDB();
                const res = await runWithWriteGuard(() => revertSingleChange(api, target, state.tablesByKey));
                if (!res.ok) {
                    showToast('error', res.message || '还原失败');
                    pushDebugLog('error', `还原变更失败 (${target.tableName})`, res.message || '');
                    return;
                }
                showToast('success', `已还原「${target.tableName} · ${target.header || target.title}」`);
                pushDebugLog('info', `已还原变更：${target.tableName} · ${target.title}`);
                state.rawData = null;
                renderInterface(true);
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-change-revert-group-btn`, async function (e) {
                e.stopPropagation();
                const rawIds = String($(this).attr('data-change-ids') || '');
                const ids = rawIds.split('||').filter(Boolean);
                const targets = ids.map(id => state.changesList.find(c => c.id === id)).filter(Boolean);
                if (targets.length === 0) return;
                const api = getDB();
                const res = await runWithWriteGuard(() => revertChangeBatch(api, targets, state.tablesByKey));
                if (!res.ok) {
                    showToast('error', res.message || '整行还原失败');
                    pushDebugLog('error', `整行还原失败 (${targets[0].tableName})`, res.message || '');
                    return;
                }
                const skipNote = res.skipped > 0 ? `（跳过 ${res.skipped} 处已锁定）` : '';
                showToast('success', `已整行还原 ${res.reverted} 处字段${skipNote}`);
                pushDebugLog('info', `整行还原：${targets[0].tableName} · ${targets[0].title} (${res.reverted})`);
                state.rawData = null;
                renderInterface(true);
            });

            // 变量面板交互
            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-var-numeric-only`, function (e) {
                e.stopPropagation();
                state.varNumericOnly = !state.varNumericOnly;
                renderActiveTablePanelOnly();
            });
            $body.on(`input${EVENT_NS}`, `${rootSel} #acu-var-search-input`, function () {
                state.varSearchTerm = String($(this).val() || '');
                debouncedVarSearchUpdate();
            });
            $body.on(`click${EVENT_NS}`, `${rootSel} #acu-btn-var-refresh`, function (e) {
                e.stopPropagation();
                state.varSnapshot = readLiveVariablesSnapshot();
                renderActiveTablePanelOnly();
                showToast('info', '变量已刷新');
            });
            $body.on(`change${EVENT_NS}`, `${rootSel} .acu-card-checkbox`, function (e) {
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
                const $sub = $(`${rootSel} .acu-title-sub`);
                $sub.find('.acu-panel-pill').remove();
                if (state.isMultiSelectMode && count > 0) {
                    $sub.append(`<span class="acu-panel-pill">已选 ${count}</span>`);
                }
            });

            // 关联角色芯片点击直接弹出对应角色档案卡片预览（需开启「兼容选项 → 关联角色点击预览」）
            $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-char-ref-link`, function (e) {
                if (state.isMultiSelectMode) return;
                if (!isDiceCharPreviewEnabled(getConfig())) return;
                e.preventDefault();
                e.stopPropagation();
                const refTableName = $(this).attr('data-ref-table');
                const refRowIdx = Number($(this).attr('data-ref-row'));
                const refColAttr = $(this).attr('data-ref-col');
                const refColIdx = refColAttr !== undefined && refColAttr !== '' ? Number(refColAttr) : undefined;
                const table = refTableName && state.regularTables[refTableName];
                const row = table && table.rows[refRowIdx];
                if (table && row) {
                    showQuickViewModal(row, table, refColIdx, state.regularTables, {
                        onJumpTable: targetName => {
                            if (targetName && state.regularTables[targetName]) switchTab(targetName);
                        },
                        onFavoriteChanged: () => renderActiveTablePanelOnly(),
                    });
                }
            });

            // 单元格点击上下文菜单
            $body.on(`click${EVENT_NS}`, `${rootSel} .acu-cell`, function (e) {
                if (state.isMultiSelectMode) return;
                if ($(e.target).closest('.acu-char-ref-link').length) return;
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
            $body.on(`pointerdown${EVENT_NS}`, `${rootSel} .acu-height-drag-handle`, function (e) {
                if (e.button !== 0) return;
                e.preventDefault();
                e.stopPropagation();
                const handle = this;
                if (handle.setPointerCapture) {
                    try { handle.setPointerCapture(e.pointerId); } catch { /* ignore */ }
                }
                $(handle).closest('.acu-height-control').addClass('active');
                const $panel = $('#acu-data-area');
                const startHeight = $panel.height() || 360;
                const startY = e.clientY;
                const tName = $(handle).attr('data-table');
                const isOpenDown = $panel.hasClass('acu-open-down');

                $panel.addClass('acu-manual-mode');
                const onMove = moveE => {
                    const delta = moveE.clientY - startY;
                    const nextH = Math.min(1200, Math.max(180, isOpenDown ? startHeight + delta : startHeight - delta));
                    $panel.css('height', `${nextH}px`);
                };
                const onEnd = upE => {
                    $(handle).closest('.acu-height-control').removeClass('active');
                    if (handle.releasePointerCapture) {
                        try { handle.releasePointerCapture(upE.pointerId); } catch { /* ignore */ }
                    }
                    handle.removeEventListener('pointermove', onMove);
                    handle.removeEventListener('pointerup', onEnd);
                    handle.removeEventListener('pointercancel', onEnd);
                    if (tName) {
                        const heights = getTableHeights();
                        heights[tName] = Math.round($panel.height() || 360);
                        saveTableHeights(heights);
                    }
                };
                handle.addEventListener('pointermove', onMove);
                handle.addEventListener('pointerup', onEnd);
                handle.addEventListener('pointercancel', onEnd);
            });

            $body.on(`dblclick${EVENT_NS}`, `${rootSel} .acu-panel-header`, function (e) {
                if ($(e.target).closest('button, input, .acu-height-control').length) return;
                e.preventDefault();
                e.stopPropagation();
                const activeTab = getActiveTabState();
                if (!activeTab) return;
                const heights = getTableHeights();
                delete heights[activeTab];
                saveTableHeights(heights);
                $('#acu-data-area')
                    .removeClass('acu-manual-mode')
                    .css({ height: 'auto', maxHeight: 'min(78vh, calc(100dvh - 130px))' });
                showToast('info', '已重置面板为自适应高度');
            });

            // 仪表盘实时筛选（IME 安全）
            $body.on(`compositionstart${EVENT_NS}`, `${rootSel} #acu-dash-search-input`, () => {
                state.isComposingDashSearch = true;
            });
            $body.on(`compositionend${EVENT_NS}`, `${rootSel} #acu-dash-search-input`, function () {
                state.isComposingDashSearch = false;
                state.dashSearchTerm = String($(this).val() || '');
                debouncedDashSearchUpdate();
            });
            $body.on(`input${EVENT_NS}`, `${rootSel} #acu-dash-search-input`, function () {
                if (state.isComposingDashSearch) return;
                state.dashSearchTerm = String($(this).val() || '');
                debouncedDashSearchUpdate();
            });

            // 仪表盘交互：编辑卡槽、重置布局、卡槽标签页切换、跳转表格、条目预览、内嵌模式折叠
            $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} #acu-btn-dash-edit`, function (e) {
                e.stopPropagation();
                state.isDashEditing = !state.isDashEditing;
                if (state.isDashEditing) state.dashSearchTerm = '';
                const cfg = getConfig();
                if (cfg.dashboardPosition === 'embedded') {
                    renderInterface(false);
                } else {
                    renderActiveTablePanelOnly();
                }
            });
            $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} #acu-btn-dash-reset`, function (e) {
                e.stopPropagation();
                saveDashConfig({});
                state.isDashEditing = false;
                state.dashActiveTabs = {};
                state.dashSearchTerm = '';
                showToast('info', '已恢复仪表盘自动布局');
                renderInterface(false);
            });
            $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-slot-setting-btn`, function (e) {
                e.stopPropagation();
                const slotId = $(this).attr('data-slot');
                if (!slotId) return;
                showDashSlotModal(slotId, state.tablesByName, state.allOrderedNames, {
                    onSaved: () => renderInterface(false),
                });
            });
            $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-tab-btn`, function (e) {
                e.stopPropagation();
                const targetId = $(this).attr('data-target');
                const groupId = $(this).attr('data-group');
                const slotId = $(this).attr('data-slot');
                if (!targetId) return;
                if (groupId && slotId) {
                    state.dashActiveTabs[groupId] = slotId;
                }
                const $card = $(this).closest('.acu-dash-slot-card');
                $card.find('.acu-dash-tab-item, .acu-dash-tab-btn').removeClass('active');
                $(this).addClass('active').closest('.acu-dash-tab-item').addClass('active');
                $card.find('.acu-dash-tab-pane').removeClass('active');
                $card.find(`.acu-dash-tab-pane`).filter((_, el) => el.id === targetId).addClass('active');
            });
            $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-ctrl-bar`, function (e) {
                if ($(e.target).closest('button').length) return;
                e.stopPropagation();
                toggleEmbeddedDashboardCollapse($(this).closest('.acu-embedded-dashboard-container'));
            });
            $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-table-link`, function (e) {
                e.stopPropagation();
                const targetTable = $(this).attr('data-table');
                if (targetTable && state.regularTables[targetTable]) {
                    switchTab(targetTable);
                }
            });
            $body.on(`click${EVENT_NS}`, `.${ROOT_CLASS} .acu-dash-preview-trigger`, function (e) {
                if ($(e.target).closest('.acu-char-ref-link').length) return;
                e.stopPropagation();
                const tName = $(this).attr('data-tname');
                const rowIdx = Number($(this).attr('data-row'));
                const colAttr = $(this).attr('data-col');
                const colIdx = colAttr !== undefined && colAttr !== '' ? Number(colAttr) : undefined;
                const table = tName && state.regularTables[tName];
                const row = table && table.rows[rowIdx];
                if (table && row) {
                    showQuickViewModal(row, table, colIdx, state.regularTables, {
                        onJumpTable: targetName => {
                            if (targetName && state.regularTables[targetName]) switchTab(targetName);
                        },
                        onFavoriteChanged: () => renderActiveTablePanelOnly(),
                    });
                }
            });

            // 行动选项面板交互（骰子风 .acu-opt-header + .acu-opt-btn）
            $body.on(`click${EVENT_NS}`, `.acu-embedded-options-container.${ROOT_CLASS} .acu-opt-header`, function (e) {
                e.stopPropagation();
                toggleEmbeddedOptionsCollapse($(this).closest('.acu-embedded-options-container'));
            });
            $body.on(`click${EVENT_NS}`, `.acu-embedded-options-container.${ROOT_CLASS} .acu-opt-btn`, function (e) {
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
                    orderedNames: state.regularOrderedNames,
                    config,
                    isEditing: state.isDashEditing,
                    diffMap: state.diffMap,
                    activeTabs: state.dashActiveTabs,
                });
                mountEmbeddedDashboard(dashContent, themeClass, cssVarsInline, { isEditing: state.isDashEditing });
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
            chatObserver = new MutationObserver(() => {
                onChatChildrenChanged();
            });
            chatObserver.observe($chat[0], { childList: true, subtree: false });
        };

        const handleTableUpdateCallback = (_updatedData, _meta) => {
            if (state.disposed) return;
            state.isFillBusy = state.manualCallPending || isFillInProgress();
            updateManualBusyVisual();
            if (!state.isFillBusy) stopFillWatcher();
            if (state.inFlightWrites > 0 || state.isEditingOrder) return;
            state.rawData = null;
            renderInterface(true);
            pushDebugLog('info', `收到数据库更新通知（当前待审核 ${state.changesList.length} 处）`);
            if (isRegexAutoApplyEnabled()) {
                const api = getDB();
                if (api && Object.keys(state.tablesByName).length > 0) {
                    runWithWriteGuard(() => applyActiveRegexPresetToDatabase(api, state.tablesByName))
                        .then(res => {
                            if (res && res.updated > 0 && !state.disposed) {
                                pushDebugLog('info', `自动应用表格正则完成：修改 ${res.updated} 处`);
                                state.rawData = null;
                                renderInterface(true);
                            }
                        })
                        .catch(err => {
                            console.warn('[ACU-FE] 自动应用表格正则异常:', err);
                            pushDebugLog('error', '自动应用表格正则异常', err?.message || String(err));
                        });
                }
            }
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
            ensureFillWatcher();
        };

        const dispose = () => {
            if (state.disposed) return;
            state.disposed = true;
            state.initialized = false;

            if (initPollTimer) {
                clearTimeout(initPollTimer);
                initPollTimer = null;
            }
            stopFillWatcher();
            debouncedSearchUpdate.cancel();
            debouncedDashSearchUpdate.cancel();
            debouncedChangesSearchUpdate.cancel();
            debouncedVarSearchUpdate.cancel();
            debouncedFavSearchUpdate.cancel();
            onChatChildrenChanged.cancel();
            onViewportResize.cancel();

            if (resizeBoundWin && typeof resizeBoundWin.removeEventListener === 'function') {
                resizeBoundWin.removeEventListener('resize', onViewportResize);
                resizeBoundWin = null;
            }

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
                $(`.${ROOT_CLASS}, .acu-menu-backdrop`).remove();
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
                    injectDatabaseStyles(getConfig());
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
                    pushDebugLog('info', '可视化前端已挂载并连接数据库 API');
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

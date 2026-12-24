import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

import {
    computeDiffMap,
    computeHiddenColIndices,
    countSnapshotDataRows,
    crudService,
    isCellLocked,
    isLikelyPoisonedBaseline,
    isRowDeleteBlockedByLock,
    isRowLocked,
    processJsonData,
    readHistoricalTableSnapshot,
} from '../src/data.js';
import {
    escapeAttr,
    escapeHtml,
    escapeHtmlWithLineBreaks,
    getIconForTableName,
    normalizeCellValue,
    normalizeDisplayNewlines,
} from '../src/utils.js';
import {
    STYLE_IDS,
    applyDatabaseToastMute,
    buildCssVarsObject,
    buildDatabaseThemeCss,
    buildMainStylesText,
    getRootThemeClass,
    buildNoticeBubbleAppearance,
    computeSmartMobileGridCols,
    discoverNoticeBubbleDotSelectors,
    discoverNoticeBubbleTopHighlightPseudos,
    discoverNoticeBubbleWhiteBevelSelectors,
    getNavigationFontMetrics,
    injectDatabaseStyles,
    preloadDatabaseStylesFromCache,
    resolveEffectiveDbThemeId,
    softenBubbleAccentColor,
    syncDatabaseNoticeBubble,
    uninstallAllStyles,
} from '../src/styles.js';
import {
    EXTENSION_SETTINGS_NAMESPACE,
    SYNCED_STORAGE_KEY_SET,
    getStorageModeLabel,
    getStorageTelemetry,
    getSyncedNamespaceSignature,
    invalidateAllCaches,
    isServerSettingsAvailable,
    kvGetItem,
    kvSetItem,
    resetKvStoreForTests,
    runKvBatch,
    syncLegacyLocalStorageToServer,
} from '../src/kvStore.js';
import {
    buildCustomThemesCss,
    clearCustomThemesCacheForTests,
    deleteCustomTheme,
    exportCustomThemesData,
    getCustomThemes,
    getResolvedThemeVars,
    importCustomThemesData,
    sanitizeBackgroundImageUrl,
    saveCustomTheme,
} from '../src/customThemes.js';
import {
    buildIconPackExportData,
    clearIconPresetCacheForTests,
    collectIconPresetCandidates,
    deleteIconPreset,
    getIconPresetEntry,
    importIconPackData,
    renderCustomIconSlotHtml,
    saveUrlIconPreset,
    validateLocalIconFile,
} from '../src/iconPresets.js';
import {
    applyActiveRegexPresetToDatabase,
    clearRegexPresetCacheForTests,
    convertTavernRegexToRule,
    createRegexPreset,
    deleteRegexPreset,
    getActiveRegexPreset,
    getAllRegexPresets,
    importTavernRegexPayload,
    resetDefaultRegexPreset,
} from '../src/tableRegex.js';
import {
    adoptLegacyBookmarks,
    addTagToFavorite,
    findTablesForFavorite,
    getFavorite,
    syncFavoritesWithTables,
    updateFavoriteCells,
    clearBookmarksCacheForTests,
    clearFavoritesCacheForTests,
    createGlobalFavoriteTag,
    deleteGlobalFavoriteTag,
    getAllFavoriteTags,
    getAllFavorites,
    isRowBookmarked,
    isRowFavorited,
    removeTagFromFavorite,
    renameGlobalFavoriteTag,
    renderFavoritesPanelHtml,
    toggleBookmarkRow,
    toggleFavoriteRow,
} from '../src/favorites.js';
import {
    applyAcceptedChangesToSnapshot,
    collectDetailedChanges,
    renderChangesPanelHtml,
    revertChangeBatch,
    revertSingleChange,
} from '../src/changesPanel.js';
import {
    readLiveVariablesSnapshot,
    renderVariablesPanelHtml,
} from '../src/variablesPanel.js';
import {
    clearDebugLogs,
    collectRuntimeDiagnostics,
    getDebugLogs,
    pushDebugLog,
} from '../src/debugTools.js';
import {
    BACKUP_KEYS,
    applyConfigProfile,
    deleteConfigProfile,
    downloadJsonFile,
    exportFullConfigBackup,
    getSavedConfigProfiles,
    importFullConfigBackup,
    saveCurrentAsProfile,
} from '../src/configBackup.js';
import {
    buildScopedSpecCustomCss,
    createDefaultSpecializationsClone,
    deleteCustomSpecialization,
    exportSpecializationsData,
    importSpecializationsData,
    isTableOptionSpecialized,
    matchSpecializationByKeywords,
    parseKeywordInput,
    renderSpecializationPreviewHtml,
    renderSpecializedRowsHtml,
    resolveTableSpecialization,
    upsertSpecializationConfig,
} from '../src/specialize.js';
import {
    buildCharacterRefIndex,
    getBadgeColumnKind,
    parseDialogueLines,
    computeTableBadgeEligibleCols,
    formatCardTitleDisplay,
    formatDisplayHeader,
    getDiceBadgeStyle,
    isConciseShortBadgeCandidate,
    isDiceUnifiedBadgeEnabled,
    parseAttributeString,
    parseCharacterName,
    parseNumericCompoundValue,
    parseRelationshipString,
    renderDiceCellContent,
} from '../src/diceCompat.js';
import {
    buildMirrorUrl,
    compareVersionStrings,
    fetchRemoteVersionManifest,
} from '../src/autoUpdate.js';
import { renderTablePanelHtml } from '../src/tableView.js';
import {
    clearAllDashboardSlots,
    deleteDashboardSlot,
    renderDashboardHtml,
    resolveEffectiveDashSlots,
    setDashboardColumnMode,
    swapDashboardSlots,
} from '../src/dashboard.js';
import { buildOptionsHtml, extractOptionItems } from '../src/optionsPanel.js';
import { createVisualizerApp } from '../src/app.js';
import {
    closeActiveCellContextMenu,
    isCellMenuOutsideDismissGuardActive,
    showCellContextMenu,
    showEditCellModal,
    showSettingsModal,
} from '../src/modals.js';
import {
    clearLocalFrontendCache,
    clearStorageCacheForTests,
    getConfig,
    getDashConfig,
    getFloatingPos,
    getTableHeights,
    loadContextSnapshot,
    saveContextSnapshot,
    saveFloatingPos,
} from '../src/storage.js';
import {
    getHistoryContextKey,
    getLatestHistoryFloorForBaseline,
    inspectDatabaseCapabilities,
    resetHostCacheForTests,
    resolveHost,
} from '../src/host.js';
import {
    ACTION_BUTTON_DEFS,
    CONFIG_VERSION,
    DEFAULT_CONFIG,
    ROOT_CLASS,
    SCRIPT_VERSION,
    STORAGE_KEYS,
    TAB_CHANGES,
    TAB_DASHBOARD,
    TAB_FAVORITES,
    TAB_VARIABLES,
    THEMES,
    THEME_VARS,
} from '../src/constants.js';
import { buildBundle } from '../scripts/build.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
function loadCharacterTemplateFixture() {
    const distDir = path.resolve(__dirname, '../../biaoge/dist');
    if (fs.existsSync(distDir)) {
        const hit = fs.readdirSync(distDir).filter(f => /^人物日记表\s+\d{4}\.json$/.test(f)).sort().pop();
        if (hit) return JSON.parse(fs.readFileSync(path.join(distDir, hit), 'utf8'));
    }
    const names = [
        '全局数据表', '世界地图点', '主角信息表', '才艺技能表', '核心人物表', '重要角色表',
        '关系网络表', '物品表', '装扮表', '备忘录', '纪要表', '角色日记表', '选项表', '导演规划表',
    ];
    const fixture = { mate: { type: 'chatSheets', version: 2 } };
    names.forEach((name, idx) => {
        const key = `sheet_fixture_${idx}`;
        fixture[key] = { uid: key, name, orderNo: idx, content: [['row_id', '名称'], ['1', `${name}示例`]] };
    });
    return fixture;
}

test('processJsonData: 严格按 orderNo 对真实《人物日记表》14 张表排序', () => {
    const raw = loadCharacterTemplateFixture();

    const scrambled = { mate: raw.mate };
    const sheetKeys = Object.keys(raw).filter(k => k.startsWith('sheet_')).reverse();
    for (const k of sheetKeys) scrambled[k] = raw[k];

    const { orderedNames, tablesByName } = processJsonData(scrambled);
    assert.deepEqual(orderedNames, [
        '全局数据表',
        '世界地图点',
        '主角信息表',
        '才艺技能表',
        '核心人物表',
        '重要角色表',
        '关系网络表',
        '物品表',
        '装扮表',
        '备忘录',
        '纪要表',
        '角色日记表',
        '选项表',
        '导演规划表',
    ]);
    assert.equal(tablesByName['全局数据表'].orderNo, 0);
    assert.equal(tablesByName['导演规划表'].orderNo, 13);

    // 若运行时快照丢失 orderNo，应自动回退读取当前聊天模板中的 orderNo 恢复正确表序
    const withoutOrderNo = { mate: raw.mate };
    for (const k of sheetKeys) {
        const clone = { ...raw[k] };
        delete clone.orderNo;
        withoutOrderNo[k] = clone;
    }
    const mockApi = { getTableTemplate: () => raw };
    const recovered = processJsonData(withoutOrderNo, mockApi);
    assert.deepEqual(recovered.orderedNames, orderedNames);
});

test('getIconForTableName: 《人物日记表》14 张表均匹配语义清晰的专属图标', () => {
    assert.equal(getIconForTableName('全局数据表'), 'fa-globe');
    assert.equal(getIconForTableName('世界地图点'), 'fa-map-location-dot');
    assert.equal(getIconForTableName('主角信息表'), 'fa-user-circle');
    assert.equal(getIconForTableName('才艺技能表'), 'fa-wand-magic-sparkles');
    assert.equal(getIconForTableName('核心人物表'), 'fa-users');
    assert.equal(getIconForTableName('重要角色表'), 'fa-address-book');
    assert.equal(getIconForTableName('关系网络表'), 'fa-diagram-project');
    assert.equal(getIconForTableName('物品表'), 'fa-briefcase');
    assert.equal(getIconForTableName('装扮表'), 'fa-shirt');
    assert.equal(getIconForTableName('备忘录'), 'fa-clipboard-list');
    assert.equal(getIconForTableName('纪要表'), 'fa-scroll');
    assert.equal(getIconForTableName('角色日记表'), 'fa-book-open');
    assert.equal(getIconForTableName('选项表'), 'fa-list-check');
    assert.equal(getIconForTableName('导演规划表'), 'fa-clapperboard');
});

test('XSS 防护: 表格/仪表盘/选项面板全部转义危险 HTML 与属性载荷', () => {
    const payload = '<img src=x onerror="alert(1)"></textarea><script>evil()</script>';
    assert.equal(escapeHtml(payload).includes('<script>'), false);
    assert.equal(escapeAttr(payload).includes('"'), false);
    assert.equal(normalizeCellValue(null), '');
    assert.equal(normalizeCellValue(undefined), '');

    const raw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_test: {
            uid: 'sheet_test',
            name: '测试<b>表</b>',
            orderNo: 0,
            content: [
                ['row_id', '名称', '备注'],
                ['1', payload, '正常文本 & "引号"'],
            ],
        },
        sheet_opt: {
            uid: 'sheet_opt',
            name: '选项表',
            orderNo: 1,
            content: [
                ['row_id', '选项一'],
                ['1', payload],
            ],
        },
    };
    const { tablesByName } = processJsonData(raw);
    const state = {
        diffMap: new Set(),
        pendingDeletes: new Map(),
        isMultiSelectMode: false,
        currentPage: 1,
        searchTerm: '',
    };

    const panelHtml = renderTablePanelHtml(tablesByName['测试<b>表</b>'], state, DEFAULT_CONFIG);
    assert.equal(panelHtml.includes('<script>'), false);
    assert.equal(panelHtml.includes('<img src=x'), false);
    assert.ok(panelHtml.includes('&lt;img src=x'));

    const dashHtml = renderDashboardHtml(tablesByName, { isEmbedded: false });
    assert.equal(dashHtml.includes('<script>'), false);

    const optItems = extractOptionItems([tablesByName['选项表']]);
    assert.deepEqual(optItems, [payload]);
    const optHtml = buildOptionsHtml(optItems);
    assert.equal(optHtml.includes('<script>'), false);
    assert.ok(optHtml.includes('&lt;script&gt;evil()&lt;/script&gt;'));
});

test('骰子前端表格视图: 双行左标题、分组动作条、单卡片舒展与 List/Grid 卡片结构', () => {
    const raw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_global: {
            uid: 'sheet_global',
            name: '全局数据表',
            orderNo: 0,
            content: [
                ['row_id', '全局状态', '当前详细地点', '当前时间', '当前天气'],
                ['1', '正常', '顶楼VIP套房', '2025-11-15 21:35', '入夜微凉晴朗'],
            ],
        },
    };
    const { tablesByName } = processJsonData(raw);
    const state = {
        diffMap: new Set(),
        pendingDeletes: new Map(),
        isMultiSelectMode: false,
        currentPage: 1,
        searchTerm: '',
    };

    const html = renderTablePanelHtml(tablesByName['全局数据表'], state, DEFAULT_CONFIG);
    assert.ok(html.includes('acu-title-main'), '应包含骰子前端双行主标题');
    assert.ok(html.includes('acu-title-sub'), '应包含骰子前端副标题计数');
    assert.ok(html.includes('acu-table-action-set'), '应包含左侧操作按钮组');
    assert.ok(html.includes('acu-panel-control-set'), '应包含右侧面板控制组');
    assert.ok(html.includes('acu-search-wrapper'), '应包含内联胶囊搜索框');
    assert.equal(html.includes('acu-single-card'), false, '单行表也应维持标准单卡片宽度，不强制拉满');
    assert.ok(html.includes('acu-card-body view-list'), '默认使用骰子前端 view-list 单列行排版');
    assert.ok(html.includes('acu-card-row'), '应使用 .acu-card-row 渲染字段');
});

test('卡片排序与高亮: 严格从左到右按 1→2→3→4 前后排布，更新高亮绝不把 3、4 顶到 1、2 前面', () => {
    const raw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_items: {
            uid: 'sheet_items',
            name: '物品表',
            orderNo: 0,
            content: [
                ['row_id', '物品名称', '备注'],
                ['1', '物品一号', '旧'],
                ['2', '物品二号', '旧'],
                ['3', '物品三号', '新更新'],
                ['4', '物品四号', '新新增'],
            ],
        },
    };
    const { tablesByName } = processJsonData(raw);
    const diffMap = new Set([
        'sheet_items::cell::3::2',
        'sheet_items::row::4',
    ]);
    const state = {
        diffMap,
        pendingDeletes: new Map(),
        isMultiSelectMode: false,
        currentPage: 1,
        searchTerm: '',
    };

    const html = renderTablePanelHtml(tablesByName['物品表'], state, { ...DEFAULT_CONFIG, highlightNew: true });
    const i1 = html.indexOf('物品一号');
    const i2 = html.indexOf('物品二号');
    const i3 = html.indexOf('物品三号');
    const i4 = html.indexOf('物品四号');
    assert.ok(i1 > 0 && i1 < i2 && i2 < i3 && i3 < i4, '即使 3、4 号条目已高亮更新，也必须保持 1→2→3→4 从左到右顺序');
    assert.ok(html.includes('acu-highlight-changed'), '3、4 号变更项仍应在原地保留高亮类');
});

test('选项表特化与自定义绑定: 仅特化选项表，支持在设置内指定任意表或禁用', () => {
    const raw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_opt: {
            uid: 'sheet_opt',
            name: '选项表',
            orderNo: 0,
            content: [
                ['row_id', '选项一', '选项二', '选项三'],
                ['1', '推门直入', '先隔窗观察', '暂无'],
            ],
        },
        sheet_custom_opt: {
            uid: 'sheet_custom_opt',
            name: '行动建议',
            orderNo: 1,
            content: [
                ['row_id', '建议A', '建议B'],
                ['1', '联系线人', '撤回据点'],
            ],
        },
    };
    const { tablesByName } = processJsonData(raw);
    const state = {
        diffMap: new Set(),
        pendingDeletes: new Map(),
        isMultiSelectMode: false,
        currentPage: 1,
        searchTerm: '',
    };

    // 默认自动识别选项表并启用特化渲染（过滤占位文本“暂无”）
    const optHtml = renderTablePanelHtml(tablesByName['选项表'], state, DEFAULT_CONFIG);
    assert.ok(optHtml.includes('acu-option-table-panel'), '选项表应渲染为骰子前端特化选项面板');
    assert.ok(optHtml.includes('acu-option-table-row'), '选项表每条应渲染为可点击选项行');
    assert.ok(optHtml.includes('推门直入') && optHtml.includes('先隔窗观察'));
    assert.equal(optHtml.includes('暂无</span'), false, '应自动过滤“暂无”占位值');

    // 自定义将选项表特化绑定为“行动建议”：原选项表还原普通卡片，行动建议启用特化渲染
    const customOptCfg = { ...DEFAULT_CONFIG, optionTable: '行动建议' };
    const revertedHtml = renderTablePanelHtml(tablesByName['选项表'], state, customOptCfg);
    assert.equal(revertedHtml.includes('acu-option-table-panel'), false, '重绑后原选项表应还原为普通卡片视图');
    const customOptHtml = renderTablePanelHtml(tablesByName['行动建议'], state, customOptCfg);
    assert.ok(customOptHtml.includes('acu-option-table-panel') && customOptHtml.includes('联系线人'));

    // 禁用选项表特化后，所有表均按普通卡片渲染
    const disabledOptCfg = { ...DEFAULT_CONFIG, optionTable: 'none' };
    assert.equal(renderTablePanelHtml(tablesByName['选项表'], state, disabledOptCfg).includes('acu-option-table-panel'), false);
});

test('独立表格特化系统: 内置关键词匹配、优先级、按表指定覆盖与 4 种特化视图渲染', () => {
    // 默认仅开启选项列表，不擅自特化其他表格
    assert.equal(resolveTableSpecialization('选项表', DEFAULT_CONFIG), 'option');
    assert.equal(resolveTableSpecialization('纪要表', DEFAULT_CONFIG), 'default');
    assert.equal(resolveTableSpecialization('备忘录', DEFAULT_CONFIG), 'default');
    assert.equal(resolveTableSpecialization('物品表', DEFAULT_CONFIG), 'default');
    assert.equal(resolveTableSpecialization('核心人物表', DEFAULT_CONFIG), 'default');

    // 开启全部内置关键词规则后：按优先级准确命中（如“角色日记表”命中 timeline 而非 character）
    const allEnabled = createDefaultSpecializationsClone();
    for (const rule of Object.values(allEnabled.rules)) rule.enabled = true;
    const allOnCfg = { ...DEFAULT_CONFIG, specializations: allEnabled };
    assert.equal(resolveTableSpecialization('纪要表', allOnCfg), 'timeline');
    assert.equal(resolveTableSpecialization('角色日记表', allOnCfg), 'timeline');
    assert.equal(resolveTableSpecialization('备忘录', allOnCfg), 'checklist');
    assert.equal(resolveTableSpecialization('物品表', allOnCfg), 'catalog');
    assert.equal(resolveTableSpecialization('核心人物表', allOnCfg), 'character');

    // 支持自定义关键词与按表手动指定（含强制回退默认卡片）
    assert.deepEqual(parseKeywordInput('航行日志，星历; chronicle'), ['航行日志', '星历', 'chronicle']);
    allEnabled.rules.timeline.keywords.push('航行日志');
    assert.equal(matchSpecializationByKeywords('晨星号航行日志', allOnCfg), 'timeline');
    allEnabled.tableOverrides['选项表'] = 'default';
    allEnabled.tableOverrides['船舰货舱'] = 'catalog';
    assert.equal(resolveTableSpecialization('选项表', allOnCfg), 'default');
    assert.equal(resolveTableSpecialization('船舰货舱', allOnCfg), 'catalog');

    // 验证 4 套通用特化页面（timeline / checklist / catalog / character）完整渲染与 XSS 转义
    const xss = '<img src=x onerror=alert(1)>';
    const raw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_tl: {
            uid: 'sheet_tl',
            name: '纪要表',
            orderNo: 0,
            content: [
                ['row_id', '编码索引', '时间', '概览', '核心内容', '对话摘录'],
                ['1', 'AM001', '第1日', `事件${xss}`, '抵达码头', '“准备登船”'],
            ],
        },
        sheet_task: {
            uid: 'sheet_task',
            name: '备忘录',
            orderNo: 1,
            content: [
                ['row_id', '任务名称', '状态', '重要度', '详情'],
                ['1', '修复引擎', '已完成', '高', '已替换冷却管'],
            ],
        },
        sheet_cat: {
            uid: 'sheet_cat',
            name: '物品表',
            orderNo: 2,
            content: [
                ['row_id', '物品名称', '类型', '数量', '说明'],
                ['1', '脉冲扳手', '工具', '1', '维修必备'],
            ],
        },
        sheet_char: {
            uid: 'sheet_char',
            name: '核心人物表',
            orderNo: 3,
            content: [
                ['row_id', '姓名', '在场状态', '一句话介绍', '备注'],
                ['1', '林越,舰长', '在场', '冷静的舰长', '偏好黑咖啡'],
            ],
        },
    };
    const { tablesByName } = processJsonData(raw);
    const state = {
        regularTables: tablesByName,
        diffMap: new Set(['sheet_tl::row::1']),
        pendingDeletes: new Map(),
        isMultiSelectMode: false,
        currentPage: 1,
        searchTerm: '',
    };

    const tlHtml = renderTablePanelHtml(tablesByName['纪要表'], state, allOnCfg);
    assert.ok(tlHtml.includes('acu-spec-list-timeline') && tlHtml.includes('AM001') && tlHtml.includes('准备登船'), '单条记录的表默认展开');
    assert.ok(tlHtml.includes('acu-data-card acu-spec-row') && tlHtml.includes('data-row-id="1"'), '时间线卡片应承载完整多选删除 data-* 属性');
    assert.equal(tlHtml.includes('<img src=x'), false, '时间线视图必须完整转义 XSS');

    const taskHtml = renderTablePanelHtml(tablesByName['备忘录'], state, allOnCfg);
    assert.ok(/acu-spec-row [^"]*is-done/.test(taskHtml) && taskHtml.includes('修复引擎') && taskHtml.includes('<span>已完成</span>'));

    const catHtml = renderTablePanelHtml(tablesByName['物品表'], state, allOnCfg);
    assert.ok(catHtml.includes('acu-spec-list-catalog') && catHtml.includes('脉冲扳手') && catHtml.includes('工具'));

    const charHtml = renderTablePanelHtml(tablesByName['核心人物表'], state, allOnCfg);
    assert.ok(charHtml.includes('acu-spec-list-character') && charHtml.includes('林越') && charHtml.includes('冷静的舰长'));
    assert.equal(charHtml.includes('acu-spec-avatar'), false, '人物名册默认不显示头像');
});

test('兼容骰子前端显示: 关联角色胶囊与直览引用、人际关系拆分、属性网格、别名主名与开关切换', () => {
    const raw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_protag: {
            uid: 'sheet_protag',
            name: '主角信息表',
            orderNo: 0,
            content: [
                ['row_id', '姓名', '年龄', '外貌特征（给AI看）', '属性'],
                ['1', '周砚', '25', '黑发', '{"力量":80,"敏捷":70}'],
            ],
        },
        sheet_core: {
            uid: 'sheet_core',
            name: '核心人物表',
            orderNo: 1,
            content: [
                ['row_id', '姓名', '在场状态', '人际关系', '备注'],
                ['1', '千早爱音,千早,爱音', '在场', '周砚:旧友,搭档; 赵师傅:老板', '无'],
            ],
        },
        sheet_net: {
            uid: 'sheet_net',
            name: '关系网络表',
            orderNo: 2,
            content: [
                ['row_id', '网络名称', '关联角色', '关系说明', '标签'],
                ['1', '城东修理厂', '周砚;千早;赵师傅', '周砚日常工作的小型修理厂', '线索;活跃'],
            ],
        },
    };
    const { tablesByName } = processJsonData(raw);
    const refIndex = buildCharacterRefIndex(tablesByName, '周砚');

    assert.equal(parseCharacterName('千早爱音,千早,爱音').displayName, '千早爱音');
    assert.equal(formatCardTitleDisplay('核心人物表', '千早爱音,千早,爱音', DEFAULT_CONFIG), '千早爱音');
    assert.equal(formatDisplayHeader('外貌特征（给AI看）', true), '外貌特征');
    assert.deepEqual(parseAttributeString('力量:80; 敏捷:70'), [
        { name: '力量', value: '80' },
        { name: '敏捷', value: '70' },
    ]);
    assert.deepEqual(parseAttributeString('2025-10-14 09:00'), [], '时间戳绝不应被误拆为属性键值对');
    assert.deepEqual(parseRelationshipString('周砚:旧友,搭档; 赵师傅:老板'), [
        { name: '周砚', relation: '旧友,搭档' },
        { name: '赵师傅', relation: '老板' },
    ]);

    const state = {
        regularTables: tablesByName,
        diffMap: new Set(),
        pendingDeletes: new Map(),
        isMultiSelectMode: false,
        currentPage: 1,
        searchTerm: '',
    };

    // 1. 纯兼容模式（diceDisplayCompat=true, diceCharPreview=false）：只做纯骰子前端显示兼容，不注入点击弹窗链接
    const pureNetHtml = renderTablePanelHtml(tablesByName['关系网络表'], state, {
        ...DEFAULT_CONFIG,
        diceDisplayCompat: true,
        diceCharPreview: false,
    });
    assert.ok(pureNetHtml.includes('acu-tag-container'), '纯兼容模式下关联角色应渲染为胶囊标签容器');
    assert.ok(pureNetHtml.includes('>周砚<') && pureNetHtml.includes('>千早<') && pureNetHtml.includes('>赵师傅<'));
    assert.equal(pureNetHtml.includes('acu-char-ref-link'), false, '关闭“关联角色点击预览”时必须保持纯显示兼容，不注入点击弹窗链接');
    assert.ok(pureNetHtml.includes('>关系说明<') && pureNetHtml.includes('周砚日常工作的小型修理厂'), '纯叙述“关系说明”不应被关系拆分规则吞掉标签');

    // 1b. 开启进阶子选项“关联角色点击预览”（diceDisplayCompat=true, diceCharPreview=true）：命中已建档角色升级为可点击直览芯片
    const previewNetHtml = renderTablePanelHtml(tablesByName['关系网络表'], state, {
        ...DEFAULT_CONFIG,
        diceDisplayCompat: true,
        diceCharPreview: true,
    });
    assert.ok(previewNetHtml.includes('acu-char-ref-link'), '开启“关联角色点击预览”后已建档角色应生成可点击直览芯片');
    assert.ok(previewNetHtml.includes('data-ref-table="主角信息表"'), '“周砚”应命中主角信息表');
    assert.ok(previewNetHtml.includes('data-ref-table="核心人物表"'), '别名“千早”应命中核心人物表中的“千早爱音”');
    assert.ok(previewNetHtml.includes('>赵师傅<'), '未建档角色应保留普通胶囊展示');

    // 2. 核心人物表：别名主名、人际关系对齐行、隐藏无效占位值“无”
    const coreHtml = renderTablePanelHtml(tablesByName['核心人物表'], state, { ...DEFAULT_CONFIG, diceDisplayCompat: true });
    assert.ok(coreHtml.includes('>千早爱音<'), '逗号别名角色标题应显示主名称');
    assert.ok(coreHtml.includes('acu-relation-container') && coreHtml.includes('acu-hide-label'), '人际关系应按骰子前端关系列表拆分并隐藏重复标签');
    assert.ok(coreHtml.includes('acu-relation-badge') && coreHtml.includes('旧友,搭档'));
    assert.equal(coreHtml.includes('acu-char-ref-inline'), false, '纯兼容模式下人际关系仅展示普通文本名，不强制转为点击链接');
    assert.equal(coreHtml.includes('>备注<'), false, '无效占位值“无”在兼容模式下应隐藏该行');

    const corePreviewHtml = renderTablePanelHtml(tablesByName['核心人物表'], state, {
        ...DEFAULT_CONFIG,
        diceDisplayCompat: true,
        diceCharPreview: true,
    });
    assert.equal(corePreviewHtml.includes('acu-char-ref-inline'), false, '人际关系行保持清爽纯展示，不注入突兀跳转链接');
    assert.equal(corePreviewHtml.includes('acu-relation-badge acu-char-ref-link'), false, '关系说明胶囊不应强行绑定角色跳转');
    assert.ok(corePreviewHtml.includes('acu-relation-name') && corePreviewHtml.includes('旧友,搭档'));

    // 3. 主角信息表：列名括号清理 + JSON 双列属性网格 + 纯数字默认纯文本（开启“数值气泡徽章”后采用统一中性气泡，告别诡异发绿）
    const protagHtml = renderTablePanelHtml(tablesByName['主角信息表'], state, { ...DEFAULT_CONFIG, diceDisplayCompat: true, diceNumericBadge: false });
    assert.ok(protagHtml.includes('>外貌特征<') && !protagHtml.includes('给AI看'), '列名括号注释应自动清理');
    assert.ok(protagHtml.includes('acu-multi-attr-container') && protagHtml.includes('>力量<') && protagHtml.includes('>80<'));
    assert.equal(protagHtml.includes('acu-badge-green'), false, '默认纯显示兼容下，纯数字（如年龄 25）不应特化为绿色徽章');
    assert.ok(protagHtml.includes('>25<'), '纯数字应保持清爽普通文本展示');

    const protagNumericOptHtml = renderTablePanelHtml(tablesByName['主角信息表'], state, { ...DEFAULT_CONFIG, diceDisplayCompat: true, diceNumericBadge: true });
    assert.equal(protagNumericOptHtml.includes('acu-badge-green'), false, '开启数值气泡徽章后绝不应让年龄变成诡异荧光绿');
    assert.ok(protagNumericOptHtml.includes('acu-badge-neutral') && protagNumericOptHtml.includes('>25<'), '开启进阶优化“数值气泡徽章”后纯数字应渲染为统一主题气泡');

    // 4. <user> / {{user}} 占位符展示替换与 XSS 防护
    const userCell = renderDiceCellContent({
        rawHeaderName: '关联角色',
        cell: '<user>;<img src=x onerror=alert(1)>',
        config: { diceDisplayCompat: true },
        charRefIndex: refIndex,
        playerName: '周砚',
    });
    assert.ok(userCell.contentHtml.includes('周砚'), '应将 <user> 替换为当前玩家名称');
    assert.equal(userCell.contentHtml.includes('<img src=x'), false, '恶意脚本载荷必须完整转义');

    // 5. 关闭兼容开关后，彻底还原原始文本与原表头
    const rawNetHtml = renderTablePanelHtml(tablesByName['关系网络表'], state, { ...DEFAULT_CONFIG, diceDisplayCompat: false });
    assert.equal(rawNetHtml.includes('acu-char-ref-link'), false, '关闭兼容后不应生成关联角色芯片');
    assert.equal(rawNetHtml.includes('acu-tag-container'), false, '关闭兼容后不应拆分标签容器');
    assert.ok(rawNetHtml.includes('周砚;千早;赵师傅'), '关闭兼容后应原样展示原始文本');
    const rawCoreHtml = renderTablePanelHtml(tablesByName['核心人物表'], state, { ...DEFAULT_CONFIG, diceDisplayCompat: false });
    assert.ok(rawCoreHtml.includes('千早爱音,千早,爱音') && rawCoreHtml.includes('>备注<'), '关闭兼容后应完整显示原始标题与“无”字段');

    // 6. 关系说明与数值兼容（覆盖带冒号/括号的关系说明、多行结构化关系说明、分数/负数/百分比/范围复合数值与空格属性键值对）
    const relDescColon = renderDiceCellContent({
        rawHeaderName: '关系说明',
        cell: '核心定位：周砚日常工作的小型修理厂',
        config: { diceDisplayCompat: true },
    });
    assert.equal(relDescColon.hideLabel, false, '带冒号的叙述型“关系说明”绝不应隐藏列标签');
    assert.equal(relDescColon.contentHtml.includes('acu-relation-badge'), false, '叙述型“关系说明”绝不应被误拆为人物关系徽章');

    const relDescParen = renderDiceCellContent({
        rawHeaderName: '关系说明',
        cell: '城东修理厂（周砚日常工作处）',
        config: { diceDisplayCompat: true },
    });
    assert.equal(relDescParen.hideLabel, false, '带括号注释的“关系说明”绝不应隐藏列标签');
    assert.equal(relDescParen.contentHtml.includes('acu-relation-badge'), false);

    const relDescStructured = renderDiceCellContent({
        rawHeaderName: '关系说明',
        cell: '周砚:员工; 林川:库管; 赵师傅:老板',
        config: { diceDisplayCompat: true },
    });
    assert.equal(relDescStructured.hideLabel, false, '结构化“关系说明”应保留列标签便于识别');
    assert.ok(relDescStructured.contentHtml.includes('acu-relation-container') && relDescStructured.contentHtml.includes('库管'));

    const multilineRel = renderDiceCellContent({
        rawHeaderName: '人际关系',
        cell: '周砚:哥哥,依赖\n何敏:班主任',
        config: { diceDisplayCompat: true },
    });
    assert.equal(multilineRel.hideLabel, true);
    assert.ok(multilineRel.contentHtml.includes('acu-relation-container') && multilineRel.contentHtml.includes('班主任'));

    // 数值兼容：默认纯数字不套徽章，开启“数值气泡徽章”后统一采用清爽中性主题气泡（不再变绿）
    assert.equal(getDiceBadgeStyle('26', false), '', '默认关闭数值气泡徽章时纯数字不套徽章');
    assert.equal(getDiceBadgeStyle('80/100', false), '');
    assert.equal(getDiceBadgeStyle('80/100', true), 'acu-badge-neutral');
    assert.equal(getDiceBadgeStyle('-20', true), 'acu-badge-neutral');
    assert.equal(getDiceBadgeStyle('92.5%', true), 'acu-badge-neutral');
    assert.equal(getDiceBadgeStyle('Lv.5', true), 'acu-badge-neutral');
    assert.equal(getDiceBadgeStyle('3天后出发', true), 'acu-badge-neutral');

    assert.deepEqual(parseNumericCompoundValue('85,[0,100] 信赖'), { value: '85', range: '[0,100]', desc: '信赖' });
    assert.deepEqual(parseNumericCompoundValue('80/100,轻伤'), { value: '80/100', range: '', desc: '轻伤' });
    assert.equal(parseNumericCompoundValue('3天后出发'), null);

    const rangeCellPlain = renderDiceCellContent({
        rawHeaderName: '好感度',
        cell: '85,[0,100] 信赖',
        config: { diceDisplayCompat: true, diceNumericBadge: false },
    });
    assert.equal(rangeCellPlain.contentHtml.includes('acu-num-compound'), false, '未开启进阶优化时复合数值保持普通文本');

    const rangeCellOpt = renderDiceCellContent({
        rawHeaderName: '好感度',
        cell: '85,[0,100] 信赖',
        config: { diceDisplayCompat: true, diceNumericBadge: true },
    });
    assert.ok(rangeCellOpt.contentHtml.includes('acu-num-compound') && rangeCellOpt.contentHtml.includes('acu-badge-neutral') && rangeCellOpt.contentHtml.includes('[0,100]') && rangeCellOpt.contentHtml.includes('信赖'));

    assert.deepEqual(parseAttributeString('力量 80; 敏捷 70'), [
        { name: '力量', value: '80' },
        { name: '敏捷', value: '70' },
    ]);
    assert.deepEqual(parseAttributeString('HP:80/100; 好感:85,[0,100]'), [
        { name: 'HP', value: '80/100' },
        { name: '好感', value: '85 [0,100]' },
    ]);
    assert.deepEqual(parseAttributeString('{"HP":"80/100","暴击":"15%"}'), [
        { name: 'HP', value: '80/100' },
        { name: '暴击', value: '15%' },
    ]);
});

test('通用三列卡槽仪表盘: 零模板特化，对任意表名自动按单行/多行排版、支持自定义卡槽与更新高亮', () => {
    const raw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_a: {
            uid: 'sheet_a',
            name: '船舰状态',
            orderNo: 0,
            content: [
                ['row_id', '舰名', '护盾', '航向'],
                ['1', '晨星号', '92%', '猎户座旋臂'],
            ],
        },
        sheet_b: {
            uid: 'sheet_b',
            name: '船员名册',
            orderNo: 1,
            content: [
                ['row_id', '姓名', '职务'],
                ['1', '林越', '舰长'],
                ['2', '苏岚', '领航员'],
            ],
        },
        sheet_c: {
            uid: 'sheet_c',
            name: '星区航点',
            orderNo: 2,
            content: [
                ['row_id', '航点', '危险度'],
                ['1', '白矮星港', '低'],
                ['2', '尘埃带', '高'],
            ],
        },
        sheet_opt: {
            uid: 'sheet_opt',
            name: '选项表',
            orderNo: 3,
            content: [
                ['row_id', '选项一'],
                ['1', '启动跃迁'],
            ],
        },
    };
    const { tablesByName, orderedNames } = processJsonData(raw);
    const diffMap = new Set(['sheet_a::cell::1::2', 'sheet_b::row::2']);
    const html = renderDashboardHtml(tablesByName, {
        isEmbedded: false,
        orderedNames,
        config: DEFAULT_CONFIG,
        dashConfig: {},
        diffMap,
    });

    assert.ok(html.includes('acu-dash-bento-grid'), '应渲染全景 Bento 网格');
    assert.ok(html.includes('acu-dash-kv-grid'), '单行表“船舰状态”应自动采用紧凑双列 KV 卡片展示');
    assert.ok(html.includes('晨星号') && html.includes('92%'), '单行表应展示键值字段');
    assert.ok(html.includes('acu-dash-capsule-grid'), '多行表应自动采用条目总览 (capsule)');
    assert.ok(html.includes('林越') && html.includes('苏岚'), '多行表应展示条目胶囊');
    assert.ok(html.includes('acu-highlight-changed') && html.includes('acu-dash-item-changed'), '仪表盘内应实时同步高亮变更项');
    assert.ok(html.includes('acu-dash-diff-dot'), '含变更的卡槽标题应显示更新红点/高亮圆点');
    assert.ok(html.includes('acu-dash-search-input'), '仪表盘顶栏应内置即时搜索框');
    assert.equal(html.includes('启动跃迁'), false, '特化的选项表不应重复塞入自动卡槽');
    assert.ok(html.includes('acu-btn-dash-edit'), '顶栏应提供自定义卡槽编辑按钮');

    // 验证仪表盘即时搜索过滤（按关键词精准定位，不匹配卡片自动隐藏）
    const searchedHtml = renderDashboardHtml(tablesByName, {
        isEmbedded: false,
        orderedNames,
        config: DEFAULT_CONFIG,
        dashConfig: {},
        searchTerm: '苏岚',
    });
    assert.ok(searchedHtml.includes('苏岚'), '搜索应保留匹配条目');
    assert.equal(searchedHtml.includes('林越'), false, '搜索应过滤未匹配条目');
    assert.equal(searchedHtml.includes('晨星号'), false, '搜索应隐藏无匹配内容的卡槽卡片');

    // 验证旧版双槽配置 (slot_1_1 + slot_1_2) 均平铺完整展示，不再隐藏在嵌套第二标签页后
    const flatHtml = renderDashboardHtml(tablesByName, {
        isEmbedded: false,
        orderedNames,
        config: DEFAULT_CONFIG,
        dashConfig: {
            slot_1_1: { isEmpty: false, title: '主表A', tableName: '船舰状态', rule: 'kv' },
            slot_1_2: { isEmpty: false, title: '副表B', tableName: '船员名册', rule: 'capsule', capCol: 1 },
        },
    });
    assert.ok(flatHtml.includes('id="acu-dash-card-slot_1_1"') && flatHtml.includes('主表A'), '应平铺展示第一卡片');
    assert.ok(flatHtml.includes('id="acu-dash-card-slot_1_2"') && flatHtml.includes('副表B') && flatHtml.includes('林越'), '第二卡片内容应同屏完整可见不再被嵌套标签隐藏');

    // 验证自定义卡槽配置生效
    const customHtml = renderDashboardHtml(tablesByName, {
        isEmbedded: false,
        orderedNames,
        config: DEFAULT_CONFIG,
        dashConfig: {
            slot_1_1: { isEmpty: false, title: '核心航点', tableName: '星区航点', rule: 'capsule', capCol: 1, capCols: 2 },
        },
    });
    assert.ok(customHtml.includes('核心航点') && customHtml.includes('白矮星港'));
    assert.equal(customHtml.includes('晨星号'), false, '自定义卡槽后应严格按用户自定义渲染');
});

test('storage 配置迁移: 旧版 embedded 仪表盘自动迁至表格导航栏，非法主题自动回退极夜深空', () => {
    const map = new Map();
    map.set(STORAGE_KEYS.UI_CONFIG, JSON.stringify({
        theme: 'nonexistent_theme',
        dashboardPosition: 'embedded',
        fontSize: 15,
    }));

    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        document: { body: {}, querySelector: () => null },
        localStorage: {
            getItem: k => (map.has(k) ? map.get(k) : null),
            setItem: (k, v) => map.set(k, String(v)),
            removeItem: k => map.delete(k),
        },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();

    try {
        const cfg = getConfig();
        assert.equal(cfg.configVersion, CONFIG_VERSION);
        assert.equal(cfg.dashboardPosition, 'panel', '升级迁移后仪表盘应默认归位至表格导航栏');
        assert.equal(cfg.highlightNew, true, '升级迁移后更新高亮应默认启用');
        assert.equal(cfg.highlightColor, 'cyan', '升级迁移后高亮色应默认为独立极夜青色块 (cyan)');
        assert.equal(cfg.optionTable, 'auto', '选项表特化应默认为自动识别');
        assert.equal(cfg.dbTheme, 'sync', '升级迁移后数据库面板主题默认跟随前端 (sync)');
        assert.equal(cfg.syncDbPopup, true, '升级迁移后默认同步美化数据库浮动弹窗');
        assert.equal(cfg.theme, 'dark', '非法主题应安全回退至极夜深空 dark');
        assert.equal(cfg.fontSize, 15, '用户原有字体大小等配置应完整保留');

        // 验证清空本地缓存只清理本前端 STORAGE_KEYS，不误删无关酒馆/第三方键
        map.set(STORAGE_KEYS.TABLE_ORDER, JSON.stringify(['主角信息表']));
        map.set('sillytavern_unrelated_key', 'keep_me');
        const cleared = clearLocalFrontendCache();
        assert.ok(cleared.removedKeys >= 2, '应清理本前端已写入的缓存键');
        assert.equal(map.has(STORAGE_KEYS.UI_CONFIG), false, '应移除前端配置键');
        assert.equal(map.has(STORAGE_KEYS.TABLE_ORDER), false, '应移除前端排序键');
        assert.equal(map.get('sillytavern_unrelated_key'), 'keep_me', '绝不应误删酒馆或第三方 localStorage 键');
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
    }
});

test('computeDiffMap: 基于稳定 row_id 比对，删行后不误报后续未改行', () => {
    const prev = {
        sheet_inv: {
            name: '物品表',
            content: [
                ['row_id', '物品名称', '状态'],
                ['10', '旧药水', '背包中'],
                ['11', '青铜剑', '装备中'],
                ['12', '地图', '完好'],
            ],
        },
    };
    const curr = {
        sheet_inv: {
            name: '物品表',
            content: [
                ['row_id', '物品名称', '状态'],
                ['11', '青铜剑', '装备中'],
                ['12', '地图', '已展开'],
                ['13', '银币', '10枚'],
            ],
        },
    };

    const diff = computeDiffMap(prev, curr);
    assert.equal(diff.has('sheet_inv::row::11'), false);
    assert.equal(diff.has('sheet_inv::cell::11::1'), false);
    assert.equal(diff.has('sheet_inv::cell::12::1'), false);
    assert.equal(diff.has('sheet_inv::cell::12::2'), true);
    assert.equal(diff.has('sheet_inv::row::13'), true);
});

test('computeHiddenColIndices: 正确解析 hiddenPhysicalColumns 与 SQLite DDL 映射', () => {
    const sheet = {
        name: '纪要表',
        content: [['row_id', '编码索引', '内部标记', '概览']],
        sourceData: {
            ddl: `CREATE TABLE summary (
                row_id INTEGER PRIMARY KEY,
                am_code TEXT,
                internal_flag TEXT,
                overview TEXT
            );`,
            hiddenPhysicalColumns: ['internal_flag'],
        },
    };
    const hidden = computeHiddenColIndices(sheet);
    assert.equal(hidden.has(2), true);
    assert.equal(hidden.has(1), false);
    assert.equal(hidden.has(3), false);
});

test('crudService & 表锁: 严守锁定规则、绝不误降级 importTableAsJson、批量删除静默降序并单次刷新', async () => {
    const calls = [];
    const mockRaw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_inv: {
            uid: 'sheet_inv',
            name: '物品表',
            orderNo: 0,
            content: [
                ['row_id', '物品名称', '状态'],
                ['101', '锁定圣剑', '装备中'],
                ['102', '普通绷带', '背包中'],
                ['103', '干粮', '背包中'],
            ],
        },
    };

    const mockApi = {
        exportTableAsJson: () => mockRaw,
        getTableLockState: () => ({ rows: [0], cols: [], cells: ['1:1'] }),
        updateCell: async opts => { calls.push(['updateCell', opts]); return true; },
        updateRow: async opts => { calls.push(['updateRow', opts]); return true; },
        insertRow: async opts => { calls.push(['insertRow', opts]); return 4; },
        deleteRow: async opts => { calls.push(['deleteRow', opts]); return true; },
        refreshDataAndWorldbook: async () => { calls.push(['refreshDataAndWorldbook']); return true; },
        importTableAsJson: async () => { throw new Error('绝不应调用 importTableAsJson'); },
    };

    const { tablesByName } = processJsonData(mockRaw, mockApi);
    const inv = tablesByName['物品表'];

    assert.equal(isRowLocked(inv, 0), true);
    assert.equal(isCellLocked(inv, 0, 1), true);
    assert.equal(isCellLocked(inv, 1, 1), false);
    assert.equal(isCellLocked(inv, 1, 2), true);
    assert.equal(isRowDeleteBlockedByLock(inv, 0), true);
    assert.equal(isRowDeleteBlockedByLock(inv, 1), true);
    assert.equal(isRowDeleteBlockedByLock(inv, 2), false);

    const lockedRes = await crudService.updateCell(mockApi, {
        table: inv,
        tableName: '物品表',
        dataRowIdx: 1,
        contentColIdx: 2,
        headerName: '状态',
        newValue: '已消耗',
    });
    assert.equal(lockedRes.ok, false);
    assert.equal(lockedRes.reason, 'locked');
    assert.equal(calls.length, 0);

    const okCell = await crudService.updateCell(mockApi, {
        table: inv,
        tableName: '物品表',
        dataRowIdx: 2,
        contentColIdx: 2,
        headerName: '状态',
        newValue: '剩余2份',
    });
    assert.equal(okCell.ok, true);
    assert.deepEqual(calls[0], ['updateCell', {
        tableName: '物品表',
        rowIndex: 3,
        colIdentifier: '状态',
        value: '剩余2份',
        awaitFrontendReadback: false,
    }]);

    const insRes = await crudService.insertRow(mockApi, {
        tableName: '物品表',
        dataObj: { 物品名称: '火把', 状态: '点燃' },
    });
    assert.equal(insRes.ok, true);
    assert.equal(insRes.rowIndex, 4);
    assert.equal(mockRaw.sheet_inv.content.length, 4);

    calls.length = 0;
    const delRes = await crudService.batchDeleteRows(mockApi, [
        { sheetKey: 'sheet_inv', tableName: '物品表', rowId: '101' },
        { sheetKey: 'sheet_inv', tableName: '物品表', rowId: '102' },
        { sheetKey: 'sheet_inv', tableName: '物品表', rowId: '103' },
    ]);
    assert.equal(delRes.deleted, 1);
    assert.equal(delRes.skippedLocked, 2);
    assert.deepEqual(calls, [
        ['deleteRow', {
            tableName: '物品表',
            rowIndex: 3,
            skipNotify: true,
            skipRefresh: true,
            awaitFrontendReadback: false,
        }],
        ['refreshDataAndWorldbook'],
    ]);
});

test('样式生成: 极夜深空、数据库官方玄墨深色/素笺浅色、跟随酒馆与 #acu-app-v2 / noticeBubble 弹窗夺舍', () => {
    assert.equal(THEMES[0].id, 'native', '「跟随酒馆」应排在主题下拉列表最上方');
    assert.ok(THEMES.some(t => t.id === 'night-sky' && t.name === '夜幕深空'), '应还原原 V13.50 经典深空紫配色为“夜幕深空”');
    assert.equal(THEME_VARS['night-sky'].uiColor, '#6a5acd', '夜幕深空应保留原 V13.50 的 #6a5acd 主色调');
    assert.ok(THEMES.some(t => t.id === 'default-dark' && t.name === '玄墨深色'), '应内置数据库官方深色配色“玄墨深色”');
    assert.ok(THEMES.some(t => t.id === 'default-light' && t.name === '素笺浅色'), '应内置数据库官方浅色配色“素笺浅色”');
    assert.equal(THEME_VARS['default-dark'].v2Bg0, '#1F2428');
    assert.equal(THEME_VARS['default-dark'].v2Accent, '#7FD6CA');
    assert.ok(THEME_VARS.native.v2Bg0.includes('--SmartThemeBlurTintColor'), '跟随酒馆的 V2 Token 应真实读取酒馆 --SmartTheme* 变量');

    assert.equal(resolveEffectiveDbThemeId({ theme: 'default-dark', dbTheme: 'sync' }), 'default-dark');
    assert.equal(resolveEffectiveDbThemeId({ theme: 'dark', dbTheme: 'default' }), null);
    assert.equal(buildDatabaseThemeCss({ theme: 'dark', dbTheme: 'default' }), '', '不覆写时不应输出数据库覆写 CSS');

    const dbCss = buildDatabaseThemeCss({ theme: 'default-dark', dbTheme: 'sync', highlightColor: 'cyan', fontFamily: 'default', syncDbPopup: true }, ['.acu-pet-bubble[data-v-test123]'], ['.acu-pet-bubble__dot[data-v-test123]']);
    assert.ok(dbCss.includes('html body .acu-pet-bubble[data-v-test123]'), '深色主题下应覆写动态探测到的气泡外层白边选择器');
    assert.ok(dbCss.includes('html body .acu-pet-bubble__dot[data-v-test123]'), '深色主题下应消除气泡状态点的刺眼荧光光晕');
    assert.equal(dbCss.includes('html body #acu-app-v2 [class*="bubble"]:not(button)'), false, '绝不可使用宽泛通配给气泡内层正文 div 叠加暗色阴影盒');
    const mockStyleDoc = {
        querySelectorAll: () => [
            { id: 'shujuku-v2-style', textContent: '.acu-pet-bubble[data-v-abcd]{box-shadow:0 12px 28px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,0.55);} .acu-pet-bubble__body[data-v-abcd]{box-shadow:inset 0 1px 0 rgba(255,255,255,0.55);} .acu-pet-bubble__dot[data-v-abcd]{box-shadow:0 0 8px #7fd6ca;}' },
        ],
    };
    assert.deepEqual(discoverNoticeBubbleWhiteBevelSelectors(mockStyleDoc), ['.acu-pet-bubble[data-v-abcd]']);
    assert.deepEqual(discoverNoticeBubbleDotSelectors(mockStyleDoc), ['.acu-pet-bubble__dot[data-v-abcd]']);
    assert.ok(dbCss.includes('html body #acu-app-v2'), '应以高优先级 html body #acu-app-v2 压过懒加载注入的 #acu-app-v2');
    assert.ok(dbCss.includes('--acu-bg-0: #1F2428 !important'));
    assert.ok(dbCss.includes('--acu-accent: #7FD6CA !important'));
    assert.ok(dbCss.includes('--acu-radius-lg:') && dbCss.includes('--acu-font-mono:'), '应覆盖全部 23 项 V2 Token');
    assert.equal(/^\s*!important;\s*$/m.test(dbCss), false);

    // 验证 noticeBubble 浮动弹窗夺舍与恢复
    const bubbleUpdates = [];
    const bubbleResets = [];
    const storageMap = new Map();
    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        document: { head: null, body: null, querySelector: () => null },
        localStorage: {
            getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
            setItem: (k, v) => storageMap.set(k, String(v)),
            removeItem: k => storageMap.delete(k),
        },
        AutoCardUpdaterAPI: {
            noticeBubble: {
                updateAppearance: patch => bubbleUpdates.push(patch),
                resetAppearance: keys => bubbleResets.push(keys),
            },
        },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();
    try {
        // 1. 跟随前端（玄墨深色）推送全部具体色值
        assert.equal(syncDatabaseNoticeBubble({ theme: 'default-dark', dbTheme: 'sync', syncDbPopup: true, fontFamily: 'default' }), true);
        assert.equal(bubbleUpdates.length, 1);
        const darkColors = bubbleUpdates[0].colors;
        assert.equal(darkColors.background, '#2e3337', '深色气泡应采用比底层面板略微抬升的纯哑光表面色');
        assert.equal(bubbleUpdates[0].borderRadius, 10, '圆角应与当前主题风格匹配');
        assert.ok(dbCss.includes('background-image: none !important'), '应剥离数据库气泡浅色顶部白雾渐变层');
        assert.equal(darkColors.info.toLowerCase(), '#7fd6ca', '气泡标题强调色应与当前数据库面板主题强调色 (#7FD6CA) 完全一致');
        assert.equal(/^#[0-9a-f]{6}$/i.test(darkColors.info), true, '柔化后的气泡强调色应为合法十六进制色值');
        assert.notEqual(softenBubbleAccentColor('#00f3ff', true).toLowerCase(), '#00f3ff');
        for (const [k, v] of Object.entries(darkColors)) {
            assert.equal(/var\(|color-mix\(|;/i.test(v), false, `noticeBubble 颜色字段 ${k} 不得含 var()/color-mix()`);
        }

        // 2. 跟随酒馆（native）同样必须输出具体色值而非 var(...)
        const nativeAppearance = buildNoticeBubbleAppearance({ theme: 'native', dbTheme: 'sync', syncDbPopup: true, fontFamily: 'kaiti' });
        assert.ok(nativeAppearance && nativeAppearance.colors);
        for (const [k, v] of Object.entries(nativeAppearance.colors)) {
            assert.equal(/var\(|color-mix\(|;/i.test(v), false, `native 主题下 noticeBubble 颜色字段 ${k} 必须为具体色值`);
        }
        assert.equal(/[^\x20-\x7E]/.test(nativeAppearance.fontFamily), false, 'noticeBubble fontFamily 应清理非 ASCII 字符避免校验报错');

        // 3. 切回“不覆写”后自动 resetAppearance 释放夺舍
        assert.equal(syncDatabaseNoticeBubble({ theme: 'default-dark', dbTheme: 'default', syncDbPopup: true }), false);
        assert.equal(bubbleResets.length, 1);
        assert.deepEqual(bubbleResets[0], ['colors', 'fontFamily']);
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
    }

    const vars = buildCssVarsObject(DEFAULT_CONFIG);
    assert.equal(vars['--acu-highlight'], '#00d2d3', '默认更新高亮色应为骰子前端独立极夜青 (#00d2d3)');
    assert.equal(vars['--acu-highlight-bg'], 'rgba(0, 210, 211, 0.2)', '默认更新高亮底色应匹配极夜青半透明底');

    const mainCss = buildMainStylesText();
    assert.ok(mainCss.includes(`.acu-wrapper.${ROOT_CLASS} button.acu-nav-btn`));
    assert.ok(mainCss.includes(`.acu-wrapper.${ROOT_CLASS} .acu-title-main`));
    assert.ok(mainCss.includes('flex-direction: row !important'));
    assert.ok(mainCss.includes('.acu-theme-dark'));
    assert.ok(mainCss.includes('.acu-theme-default-dark'));
    assert.ok(mainCss.includes('.acu-theme-default-light'));
    assert.ok(mainCss.includes('--acu-bg-panel: #252525'));
    assert.ok(mainCss.includes('.acu-theme-native'));
    assert.ok(mainCss.includes('.acu-settings-dialog'));
    assert.ok(mainCss.includes('.acu-dash-grid'));
    assert.ok(mainCss.includes('.acu-option-table-row'), '应包含选项表特化样式');
    assert.ok(mainCss.includes('.acu-spec-list-timeline') && mainCss.includes('.acu-spec-row-head') && mainCss.includes('.acu-spec-avatar'), '应包含独立表格特化视图样式');
    assert.equal(mainCss.includes('.acu-nav-dash-btn i'), false, '仪表盘导航按钮图标应与其他表格按钮保持完全一致的美化样式');
    assert.ok(mainCss.includes('.acu-nav-container.acu-actions-bottom-right:not(.collapsed)'), '应包含骰子前端式导航布局样式');
    assert.ok(mainCss.includes('flex-wrap: wrap !important') && mainCss.includes('width: fit-content !important'), '兼容骰子前端导航默认应采用骰子前端原版紧凑流式换行与 fit-content 按钮宽度');
    assert.ok(mainCss.includes('flex: 0 0 100% !important') && mainCss.includes('justify-content: flex-end !important'), '操作按钮区应独立换行并靠右下角对齐');
    assert.ok(mainCss.includes('.acu-nav-container.acu-actions-bottom-right.acu-nav-aligned:not(.collapsed)'), '兼容骰子前端导航应支持切换等宽网格对齐变体');
    assert.ok(mainCss.includes('.acu-relation-container') && mainCss.includes('.acu-char-ref-link') && mainCss.includes('.acu-multi-attr-container'), '应包含骰子前端显示兼容样式');
    assert.equal(DEFAULT_CONFIG.actionsBottomRight, false, '兼容骰子前端导航默认关闭，开启后生效');
    assert.equal(DEFAULT_CONFIG.diceNavAligned, false, '兼容骰子前端导航默认采用骰子原版紧凑排布');
    assert.equal(DEFAULT_CONFIG.diceDisplayCompat, true, '兼容骰子前端显示应默认开启且可在兼容选项内关闭');
    assert.equal(DEFAULT_CONFIG.diceCharPreview, false, '关联角色点击预览为进阶增强子选项，默认关闭');
    assert.equal(DEFAULT_CONFIG.diceNumericBadge, false, '数值绿色徽章为进阶增强子选项，默认关闭');
    assert.equal(mainCss.includes('.acu-color-theme-chip'), false, '高亮色区不应存在“默认”按钮样式');
    assert.equal(mainCss.includes('.acu-cell-menu-item.is-info'), false, '单元格菜单应保持统一素雅配色，去除多色高亮');
    assert.equal(mainCss.includes('.acu-cell-menu-item.is-warn'), false, '单元格菜单不应出现橙色锁定项');
    assert.ok(mainCss.includes('color: var(--acu-menu-text, var(--acu-text-main)) !important;'), '单元格菜单常规项颜色应带 !important 隔离外部污染');
    assert.ok(mainCss.includes('scrollbar-width: none !important') && mainCss.includes('::-webkit-scrollbar'), '应隐藏卡片与面板内的浏览器原生滚动条');
    assert.ok(mainCss.includes('.acu-prefs-tabs') && mainCss.includes('.acu-prefs-search') && mainCss.includes('.acu-setting-row.is-sub'), '设置页应为单顶栏 + 横向分类 + 平铺表单结构');
    assert.equal(/border-left:\s*[23]px\s+solid/i.test(mainCss), false, '应彻底清除 2px/3px 厚重彩色左描边');
    assert.equal(/border-left-width:\s*3px/i.test(mainCss), false, '审核卡片应去除 3px 粗左描边');
    assert.ok(mainCss.includes('.acu-panel-content.acu-panel-scroll-y') && mainCss.includes('overflow-y: auto !important'), '更新审核/时间线等纵向列表面板在横向布局下也应支持鼠标滚轮滚动');
    assert.ok(mainCss.includes('.acu-settings-pane .acu-table-manager-list') && mainCss.includes('overflow-y: visible !important'), '设置页表格导航列表不应形成嵌套滚动容器阻塞滚轮');
    assert.ok(mainCss.includes('@media (max-width: 640px)') && mainCss.includes('height: 100dvh !important') && mainCss.includes('env(safe-area-inset-bottom)'), '设置页应完整适配手机端全屏与触控换行布局');
    assert.equal(mainCss.includes('@import url'), false);
});

test('showCellContextMenu: 使用独立 #acu-fe-act-* ID，彻底免疫骰子前端 #act-edit-card/#act-insert 撞色', () => {
    const appended = [];
    const makeStubJq = html => {
        const obj = {
            htmlStr: typeof html === 'string' ? html : '',
            append(...children) { appended.push(...children); return this; },
            remove() { return this; },
            find() { return obj; },
            on() { return this; },
            off() { return this; },
            css() { return this; },
            outerWidth() { return 170; },
            outerHeight() { return 220; },
            width() { return 1280; },
            height() { return 800; },
        };
        return obj;
    };
    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        innerHeight: 800,
        document: { head: null, body: {}, querySelector: () => null },
        jQuery: arg => makeStubJq(arg),
        localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
        AutoCardUpdaterAPI: { toggleTableRowLock: () => true },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();

    try {
        showCellContextMenu(
            { clientX: 120, clientY: 120 },
            null,
            {
                table: { key: 'sheet_a', name: '物品表', headers: ['row_id', '名称'], locks: { rows: new Set(), cols: new Set(), cells: new Set() } },
                row: { rowId: '1', dataRowIdx: 0, cells: ['1', '火把'] },
                colIdx: 1,
                state: { pendingDeletes: new Map() },
                actions: {},
            }
        );
        const menuNode = appended.find(n => typeof n.htmlStr === 'string' && n.htmlStr.includes('acu-cell-menu'));
        assert.ok(menuNode, '应挂载单元格上下文菜单');
        assert.ok(menuNode.htmlStr.includes('id="acu-fe-act-edit-card"'), '整体编辑必须使用独立前缀 ID');
        assert.ok(menuNode.htmlStr.includes('id="acu-fe-act-insert"'), '新增一行必须使用独立前缀 ID');
        assert.equal(menuNode.htmlStr.includes('id="act-edit-card"'), false, '绝不应使用与骰子前端冲突的裸 ID act-edit-card');
        assert.equal(menuNode.htmlStr.includes('id="act-insert"'), false, '绝不应使用与骰子前端冲突的裸 ID act-insert');
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
    }
});

test('showSettingsModal: 可零异常打开并挂载 380px 骰子风格设置弹窗', () => {
    const appended = [];
    const makeStubJq = html => {
        const obj = {
            htmlStr: typeof html === 'string' ? html : '',
            length: 1,
            append(child) { appended.push(child); return this; },
            remove() { return this; },
            find() { return obj; },
            on() { return this; },
            off() { return this; },
            addClass() { return this; },
            removeClass() { return this; },
            toggleClass() { return this; },
            hasClass() { return false; },
            attr() { return ''; },
            css() { return this; },
            prop() { return this; },
            text() { return '13px'; },
            val() { return 'dark'; },
            each() { return this; },
            closest() { return obj; },
            siblings() { return obj; },
            parent() { return obj; },
            html() { return this; },
        };
        return obj;
    };

    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        document: { head: null, body: {}, querySelector: () => null },
        jQuery: arg => makeStubJq(arg),
        localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();

    try {
        showSettingsModal(['全局数据表', '主角信息表', '选项表'], {});
        assert.equal(appended.length, 1, '设置弹窗应成功挂载到 body');
        const html = appended[0].htmlStr;
        assert.ok(html.startsWith('<div class="acu-edit-overlay'), 'HTML 应已 trim，确保 jQuery 单根节点');
        assert.ok(html.includes('acu-prefs-dialog') && html.includes('acu-prefs-tabs') && html.includes('id="acu-prefs-search-input"'), '设置页应提供横向分类与搜索');
        assert.equal((html.match(/acu-settings-close-trigger/g) || []).length, 1, '桌面与手机共用一条顶栏，只能有一个关闭按钮');
        assert.ok(html.includes(`>v${SCRIPT_VERSION}<`), '设置页顶部版本徽章应同步当前 SCRIPT_VERSION');
        for (const tabId of ['appearance', 'layout', 'tables', 'specialize', 'compat', 'tools']) {
            assert.ok(html.includes(`data-settings-tab="${tabId}"`) && html.includes(`data-settings-panel="${tabId}"`), `设置侧栏与内容区应包含分类 ${tabId}`);
        }
        assert.ok(html.includes('id="cfg-frontend-pos"') && html.includes('悬浮底部') && html.includes('跟随消息') && html.includes('固定底部'), '布局交互应提供 3 种导航盘位置');
        assert.ok(html.includes('id="cfg-actions-pos"') && html.includes('功能按钮位置'), '布局交互应提供底部/顶部功能按钮位置切换');
        assert.ok(html.includes('id="cfg-collapse-style"') && html.includes('浮球'), '收起样式应支持长条/胶囊/浮球三种模式');
        assert.ok(html.includes('id="cfg-open-icon-manager"') && html.includes('图标预设管理'), '工具维护应提供图标预设管理卡片入口');
        assert.ok(html.includes('id="cfg-open-regex-manager"') && html.includes('表格正则预设'), '工具维护应提供表格正则预设卡片入口');
        assert.ok(html.includes('id="cfg-open-debug-console"') && html.includes('Debug控制台'), '工具维护应提供 Debug控制台 卡片入口');
        assert.ok(html.includes('id="cfg-open-config-backup"') && html.includes('配置方案与备份'), '工具维护应提供配置方案与备份卡片入口');
        assert.ok(html.includes('id="cfg-db-toast"') && html.includes('数据库弹窗'), '兼容选项应包含数据库弹窗启用/禁用开关');
        assert.ok(html.indexOf('data-settings-panel="compat"') < html.indexOf('id="cfg-db-toast"'), '数据库弹窗开关应归入“兼容选项”分类内');
        assert.ok(html.includes(`data-nav-key="${TAB_CHANGES}"`) && html.includes(`data-nav-key="${TAB_VARIABLES}"`) && html.includes(`data-nav-key="${TAB_FAVORITES}"`), '表格导航应统一纳管审核、变量、收藏夹系统面板');
        assert.ok(html.includes('id="acu-spec-rules-list"') && html.includes('id="acu-spec-overrides-list"'), '表格特化应直接内嵌展示内置关键词规则与按表指定特化');
        assert.ok(html.includes('value="sync"') && html.includes('>跟随前端<') && html.includes('>不覆写<'), '数据库面板主题应提供清晰的“跟随前端 / 不覆写”，消除与“跟随酒馆”的歧义');
        assert.equal(html.includes('>保持原生<'), false, '不应再保留易与“跟随酒馆”混淆的“保持原生”标签');
        assert.ok(html.includes('id="row-sync-db-popup"') && html.includes('id="cfg-sync-db-popup"'), '外观样式应包含“同步数据库弹窗”内嵌子面板');
        assert.ok(html.includes('>玄墨深色<') && html.includes('>素笺浅色<'), '主题列表应包含数据库官方深色/浅色配色');
        assert.ok(html.includes('data-settings-panel="tools"') && html.includes('id="cfg-clear-local-cache"') && html.includes('id="acu-clear-cache-modal"'), '应包含“清空本地缓存”功能及确认弹窗');
        assert.ok(html.includes('id="cfg-dice-compat"') && html.includes('id="subpanel-dice-compat"'), '兼容选项应将进阶子项收入内嵌子面板');
        assert.ok(html.includes('id="row-dice-char-preview"') && html.includes('id="cfg-dice-char-preview"'), '开启兼容骰子前端显示后应展开“关联角色点击预览”子选项');
        assert.ok(html.includes('id="row-dice-numeric-badge"') && html.includes('id="cfg-dice-numeric-badge"'), '开启兼容骰子前端显示后应展开“数值绿色徽章”进阶子选项');
        assert.equal(html.includes('id="cfg-option-table"'), false, '旧版单一选项表下拉应由独立“表格特化”分类承接');
        assert.ok(html.includes('id="acu-table-manager-list"'), '表格导航应直接内嵌仪表盘与数据表统一列表');
        assert.ok(html.includes(`data-nav-key="${TAB_DASHBOARD}"`), '表格导航列表应包含仪表盘');
        assert.ok(html.includes('id="cfg-open-theme-studio"'), '外观样式应提供背景主题自定义入口按钮');
        assert.ok(html.includes('id="btn-add-custom-spec"') && html.includes('acu-spec-edit-btn'), '表格特化应支持新建与编辑自定义特化规则');
        // 验证“点击选项后”无论选项面板是否开启均始终可见（不带 hidden）
        assert.ok(html.includes('<div class="acu-setting-row" id="row-auto-send">'), '点击选项后应始终显示，不随选项面板开关隐藏');
        // 验证默认前四个导航面板顺序：仪表盘 -> 审核 -> 收藏夹 -> 变量 -> 常规数据表
        const idxDash = html.indexOf(`data-nav-key="${TAB_DASHBOARD}"`);
        const idxChg = html.indexOf(`data-nav-key="${TAB_CHANGES}"`);
        const idxFav = html.indexOf(`data-nav-key="${TAB_FAVORITES}"`);
        const idxVar = html.indexOf(`data-nav-key="${TAB_VARIABLES}"`);
        const idxReg = html.indexOf('data-nav-key="全局数据表"');
        assert.ok(idxDash > 0 && idxDash < idxChg && idxChg < idxFav && idxFav < idxVar && idxVar < idxReg, '默认顺序应为：仪表盘 -> 审核 -> 收藏夹 -> 变量 在最前面');
        assert.ok(html.includes('acu-table-move-up') && html.includes('acu-table-move-down'), '表格导航应直接提供上下排序按钮');
        assert.ok(html.includes('acu-drag-handle') && html.includes('fa-grip-vertical'), '表格与操作按钮管理列表应提供摇杆拖拽把手');
        assert.ok(html.includes('id="acu-action-manager-list"'), '表格导航应包含底部 5 个快捷操作按钮的顺序管理列表');
        assert.ok(html.includes('id="cfg-actions-bottom-right"'), '兼容选项应包含“兼容骰子前端导航”切换开关');
        assert.ok(html.includes('id="row-dice-nav-aligned"') && html.includes('id="cfg-dice-nav-aligned"'), '开启兼容骰子前端导航后应展开“导航按钮排布（紧凑/对齐）”内嵌子面板');
        assert.ok(html.indexOf('data-settings-panel="compat"') < html.indexOf('id="cfg-actions-bottom-right"'), '“兼容骰子前端导航”按钮应归入“兼容选项”分类内');
        for (const def of ACTION_BUTTON_DEFS) {
            assert.ok(html.includes(`data-action-id="${def.id}"`), `底部按钮排序列表应包含 ${def.label}`);
        }
        assert.equal(html.includes('acu-color-theme-chip'), false, '更新高亮色应仅为独立颜色圆点，不写“默认”标签');
        assert.ok(html.includes('data-val="cyan"'), '更新高亮色应包含独立的极夜青色块圆点');
        assert.equal(STORAGE_KEYS.TABLE_ORDER, 'acu_fe_nav_order_v1', '导航排序键应独立隔离，不受旧版遗留 acu_table_order 污染');
        assert.equal(html.includes('acu-setting-hint'), false, '设置页不应包含多余说明小字');
        assert.ok(html.includes('>极夜深空<'), '内置主题名应统一为四字纯中文格式');
        assert.ok(html.includes('>跟随酒馆<'), '内置主题名应包含跟随酒馆');
        assert.ok(html.includes('>奶油极简<'), '内置主题名应包含奶油极简');
        assert.ok(html.includes('>暗夜地雷<'), '内置主题名应包含暗夜地雷');
        assert.equal(html.includes('(Dark)'), false, '主题名不应包含英文括号后缀');
        assert.equal(html.includes('(V2)'), false, '主题名不应包含版本括号后缀');
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
    }
});

test('端到端打包产物: IIFE 语法合法、可干净挂载、支持设置/手动更新按钮并安全卸载', async () => {
    const built = buildBundle();
    assert.equal(built.scriptJsonObj.name, `可视化前端-V${SCRIPT_VERSION}`, '构建脚本名称应自动对齐 SCRIPT_VERSION');

    const registeredUpdateCbs = new Set();
    const registeredFillStartCbs = new Set();
    const createdStyles = new Map();
    const delegatedHandlers = [];
    const bodyAppends = [];
    let manualUpdateCalled = 0;

    const makeEl = (tag, id = '') => ({
        tagName: tag.toUpperCase(),
        id,
        textContent: '',
        attrs: {},
        style: { removeProperty() {} },
        setAttribute(k, v) { this.attrs[k] = v; },
        getAttribute(k) { return this.attrs[k] || null; },
        remove() { if (this.id) createdStyles.delete(this.id); },
    });

    const mockDoc = {
        readyState: 'complete',
        head: {
            appendChild(el) {
                if (el.id) createdStyles.set(el.id, el);
                return el;
            },
        },
        body: {},
        createElement: tag => makeEl(tag),
        getElementById: id => createdStyles.get(id) || null,
        querySelector: () => null,
        addEventListener() {},
    };

    const makeJqObj = (selectorOrHtml) => {
        const obj = {
            selectorOrHtml,
            length: selectorOrHtml === 'body' ? 1 : 0,
            0: null,
            attr(k) {
                if (typeof selectorOrHtml === 'object' && selectorOrHtml && k === 'data-action') return selectorOrHtml.dataAction;
                if (typeof selectorOrHtml === 'object' && selectorOrHtml && k === 'id') return selectorOrHtml.id;
                return this;
            },
            css() { return this; },
            html() { return this; },
            addClass() { return this; },
            removeClass() { return this; },
            toggleClass() { return this; },
            hasClass() { return false; },
            find() { return makeJqObj(''); },
            not() { return makeJqObj(''); },
            parent() { return makeJqObj(''); },
            closest() { return makeJqObj(''); },
            siblings() { return makeJqObj(''); },
            children() { return makeJqObj(''); },
            last() { return makeJqObj(''); },
            filter() { return makeJqObj(''); },
            append(child) {
                if (selectorOrHtml === 'body') bodyAppends.push(child);
                return this;
            },
            before() { return this; },
            remove() { return this; },
            on(ev, selOrFn, maybeFn) {
                if (selectorOrHtml === 'body' && typeof selOrFn === 'string' && typeof maybeFn === 'function') {
                    delegatedHandlers.push({ ev, sel: selOrFn, fn: maybeFn });
                }
                return this;
            },
            off() { return this; },
            each() { return this; },
            scrollTop() { return 0; },
            show() { return this; },
            hide() { return this; },
            toggle() { return this; },
            prop() { return this; },
            text() { return '13px'; },
            val() { return 'dark'; },
        };
        return obj;
    };

    const mockJQ = arg => {
        if (typeof arg === 'function') {
            arg();
            return makeJqObj('');
        }
        return makeJqObj(arg);
    };

    const storageMap = new Map();
    const listeners = {};
    let fillBusyFlag = false;
    const mockWindow = {
        innerWidth: 1280,
        innerHeight: 800,
        document: mockDoc,
        jQuery: mockJQ,
        localStorage: {
            getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
            setItem: (k, v) => storageMap.set(k, String(v)),
            removeItem: k => storageMap.delete(k),
        },
        AutoCardUpdaterAPI: {
            exportTableAsJson: () => ({
                mate: { type: 'chatSheets', version: 2 },
                sheet_global_data: {
                    uid: 'sheet_global_data',
                    name: '全局数据表',
                    orderNo: 0,
                    content: [['row_id', '全局状态'], ['1', '正常']],
                },
            }),
            manualUpdate: async () => {
                manualUpdateCalled++;
                fillBusyFlag = true;
                await new Promise(r => setTimeout(r, 15));
                fillBusyFlag = false;
                return false; // 即使返回 false 未发 updateCallback，加载态也必须复位
            },
            registerTableUpdateCallback: cb => registeredUpdateCbs.add(cb),
            unregisterTableUpdateCallback: cb => registeredUpdateCbs.delete(cb),
            registerTableFillStartCallback: cb => registeredFillStartCbs.add(cb),
            unregisterTableFillStartCallback: cb => registeredFillStartCbs.delete(cb),
            getTableHistoryContext: () => ({ version: 1, chatId: 'chat_1', characterId: 0, groupId: null, isolationKey: '' }),
            isTableFillInProgress: () => fillBusyFlag,
        },
        AutoCardUpdaterV2API: {
            open: async () => true,
            openVisualizer: async () => true,
        },
        addEventListener: (ev, fn) => { listeners[ev] = fn; },
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
        console,
    };
    mockWindow.parent = mockWindow;
    mockWindow.top = mockWindow;
    mockWindow.window = mockWindow;

    const ctx = vm.createContext(mockWindow);
    vm.runInContext(built.bundleJs, ctx);

    assert.equal(registeredUpdateCbs.size, 1, '首次挂载应注册 1 个更新回调');
    assert.equal(registeredFillStartCbs.size, 1, '首次挂载应注册 1 个填表开始回调');
    assert.ok(createdStyles.size >= 2, '应注入主样式与动态字体样式');

    // 验证通过动作按钮委托点击“设置”与“手动更新”
    const actionHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-action-btn'));
    assert.ok(actionHandler, '必须注册 .acu-action-btn click 事件委托');

    await actionHandler.fn.call(
        { id: 'acu-fe-btn-settings', dataAction: 'acu-btn-settings' },
        { preventDefault() {}, stopPropagation() {} }
    );
    assert.ok(
        bodyAppends.some(node => typeof node.selectorOrHtml === 'string' && node.selectorOrHtml.includes('acu-prefs-dialog')),
        '点击设置按钮必须成功打开设置页'
    );

    const inst = mockWindow.__ACU_VISUALIZER_FRONTEND_INSTANCE__;
    await actionHandler.fn.call(
        { id: 'acu-fe-btn-manual-update', dataAction: 'acu-btn-manual-update' },
        { preventDefault() {}, stopPropagation() {} }
    );
    assert.equal(manualUpdateCalled, 1, '点击手动更新应调用 manualUpdate');
    assert.equal(inst.state.isFillBusy, false, '手动更新返回 false 后忙碌态必须自动复位，不得卡死');

    // 模拟热重载：旧实例自动 dispose，不产生双份回调
    vm.runInContext(built.bundleJs, ctx);
    assert.equal(registeredUpdateCbs.size, 1, '热重载后仍应仅保留 1 个更新回调');
    assert.equal(registeredFillStartCbs.size, 1, '热重载后仍应仅保留 1 个填表开始回调');

    // 模拟卸载触发 pagehide
    assert.equal(typeof listeners.pagehide, 'function');
    listeners.pagehide();
    assert.equal(registeredUpdateCbs.size, 0, '卸载后必须注销全部更新回调');
    assert.equal(registeredFillStartCbs.size, 0, '卸载后必须注销全部填表开始回调');
    assert.equal(createdStyles.size, 0, '卸载后必须清理全部注入样式');
});

test('换行渲染支持: 真实换行、字面 \\n / \\\\n / \\r\\n、<br> 均安全渲染为 <br> 且防 XSS', () => {
    assert.equal(normalizeDisplayNewlines('第一行\\n第二行\\r\\n第三行'), '第一行\n第二行\n第三行');
    assert.equal(normalizeDisplayNewlines('A\\\\nB<br>C<br/>D<BR />E\u2028F'), 'A\nB\nC\nD\nE\nF');

    const safeBr = escapeHtmlWithLineBreaks('第1行\\n第2行<br><b>粗体</b><br onclick="alert(1)">');
    assert.equal(safeBr, '第1行<br>第2行<br>&lt;b&gt;粗体&lt;/b&gt;&lt;br onclick=&quot;alert(1)&quot;&gt;', '应仅将合法换行符转为 <br>，绝不放行带属性标签或脚本');
    assert.equal(safeBr.includes('\n'), false, '渲染后的 HTML 不含残余 \\n，避免 pre-wrap 下产生双倍空行');

    // 兼容开启与关闭均正确换行，且多行短词不套胶囊徽章
    const compatOn = renderDiceCellContent({
        rawHeaderName: '日记正文',
        cell: '清晨出门\\n午后下雨<br>夜晚归家',
        config: { diceDisplayCompat: true },
    });
    assert.equal(compatOn.contentHtml, '清晨出门<br>午后下雨<br>夜晚归家');

    const compatOff = renderDiceCellContent({
        rawHeaderName: '日记正文',
        cell: '行一\\n行二',
        config: { diceDisplayCompat: false },
    });
    assert.equal(compatOff.contentHtml, '行一<br>行二');

    assert.equal(getDiceBadgeStyle('早\n晚', false), '', '含换行的短文本不应强行塞入单行徽章');

    // 多行字面 \n 人际关系与属性拆分
    const rels = parseRelationshipString('周砚:挚友\\n何敏:同事<br>林川:同学');
    assert.equal(rels.length, 3);
    assert.equal(rels[2].name, '林川');
    const attrs = parseAttributeString('力量:80\\n敏捷:70');
    assert.deepEqual(attrs, [{ name: '力量', value: '80' }, { name: '敏捷', value: '70' }]);

    // 选项按钮支持换行显示且用 span 包裹避免 flex 破坏 <br>
    const optHtml = buildOptionsHtml(['选项甲\\n补充说明']);
    assert.ok(optHtml.includes('<span class="acu-opt-btn-text">选项甲<br>补充说明</span>'));
});

test('图标预设管理: URL/本地校验、导入导出与卡片渲染槽位', async () => {
    const map = new Map();
    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        document: { head: null, body: {}, querySelector: () => null },
        localStorage: {
            getItem: k => (map.has(k) ? map.get(k) : null),
            setItem: (k, v) => map.set(k, String(v)),
            removeItem: k => map.delete(k),
        },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearIconPresetCacheForTests();

    try {
        assert.equal(saveUrlIconPreset('世界地图点', '白辞家', 'javascript:alert(1)').ok, false, '应拒绝非法协议 URL');
        assert.equal(saveUrlIconPreset('世界地图点', '白辞家', 'https://example.com/a.svg').ok, false, '应拒绝 SVG URL');
        assert.equal(saveUrlIconPreset('世界地图点', '白辞家', 'https://example.com/home.png').ok, true);
        assert.equal(getIconPresetEntry('世界地图点', '白辞家')?.imageUrl, 'https://example.com/home.png');

        assert.equal(validateLocalIconFile({ type: 'image/svg+xml', size: 100 }).ok, false, '应拒绝本地 SVG 文件');
        assert.equal(validateLocalIconFile({ type: 'image/png', size: 1024 * 1024 + 1 }).ok, false, '应拒绝超过 1MB 的本地图标');
        assert.equal(validateLocalIconFile({ type: 'image/png', size: 2048 }).ok, true);

        const slotHtml = renderCustomIconSlotHtml('世界地图点', '白辞家', { sizeClass: 'sm' });
        assert.ok(slotHtml.includes('acu-custom-icon-slot') && slotHtml.includes('https://example.com/home.png'));

        const tables = {
            '世界地图点': { key: 'sheet_map', name: '世界地图点', visibleColIndices: [1], rows: [{ rowId: '1', dataRowIdx: 0, cells: ['1', '白辞家'] }] },
        };
        const cands = collectIconPresetCandidates(tables, ['世界地图点']);
        assert.equal(cands.length, 1);
        assert.equal(cands[0].name, '白辞家');

        const exported = await buildIconPackExportData();
        assert.equal(exported.entries.length, 1);
        await deleteIconPreset('世界地图点', '白辞家');
        assert.equal(getIconPresetEntry('世界地图点', '白辞家'), null);

        const imported = await importIconPackData(exported);
        assert.equal(imported.imported, 1);
        assert.equal(getIconPresetEntry('世界地图点', '白辞家')?.imageUrl, 'https://example.com/home.png');
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearIconPresetCacheForTests();
    }
});

test('表格正则预设: 默认 3 条规则、酒馆正则导入与严守表锁的增量应用', async () => {
    const map = new Map();
    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        document: { head: null, body: {}, querySelector: () => null },
        localStorage: {
            getItem: k => (map.has(k) ? map.get(k) : null),
            setItem: (k, v) => map.set(k, String(v)),
            removeItem: k => map.delete(k),
        },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearRegexPresetCacheForTests();

    try {
        const defPreset = getActiveRegexPreset();
        assert.equal(defPreset.rules.length, 3, '默认正则预设应内置 3 条通用清理规则');

        const created = createRegexPreset('自定义清理', defPreset.id);
        assert.equal(created.ok, true);
        assert.ok(created.preset.id);
        assert.equal(getAllRegexPresets().length, 2);

        const stConverted = convertTavernRegexToRule({
            scriptName: '去掉多余空格',
            findRegex: '/\\s{2,}/g',
            replaceString: ' ',
            disabled: false,
        });
        assert.equal(stConverted.pattern, '\\s{2,}');
        assert.equal(stConverted.flags.global, true);
        assert.equal(stConverted.flags.caseInsensitive, false);

        const impRes = importTavernRegexPayload([{ scriptName: '测试酒馆正则', findRegex: '/（测试）/g', replaceString: '' }]);
        assert.equal(impRes.imported, 1);

        // 验证 lock-safe 增量更新：锁定单元格跳过，未锁定单元格走 updateCell，绝不调用 importTableAsJson
        deleteRegexPreset(created.preset.id);
        resetDefaultRegexPreset();
        const raw = {
            mate: { type: 'chatSheets', version: 2 },
            sheet_memo: {
                uid: 'sheet_memo',
                name: '备忘录',
                orderNo: 0,
                content: [
                    ['row_id', '事项', '说明'],
                    ['1', '记录1', '她极其紧张地攥紧了衣角'],
                    ['2', '记录2', '他彻底崩溃了'],
                ],
            },
        };
        const updateCalls = [];
        const mockApi = {
            exportTableAsJson: () => raw,
            getTableLockState: () => ({ rows: [1], cols: [], cells: [] }),
            updateCell: async opts => { updateCalls.push(opts); return true; },
            importTableAsJson: async () => { throw new Error('正则应用绝不应调用 importTableAsJson'); },
        };
        const { tablesByName } = processJsonData(raw, mockApi);
        const applyRes = await applyActiveRegexPresetToDatabase(mockApi, tablesByName);
        assert.equal(applyRes.updated, 1, '仅未锁定的第 1 行应执行 updateCell');
        assert.equal(applyRes.skippedLocked, 1, '已锁定的第 2 行应安全跳过');
        assert.equal(updateCalls[0].value, '她紧张地攥紧了衣角');
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearRegexPresetCacheForTests();
    }
});

test('收藏夹与标签 + 审核面板 + 变量面板 + Debug控制台 + 配置备份与数据库弹窗静音', async () => {
    const map = new Map();
    const styles = new Map();
    const removedNodes = [];
    const mockDoc = {
        head: {
            appendChild(el) { if (el.id) styles.set(el.id, el); return el; },
        },
        body: {},
        createElement: tag => ({
            tagName: tag.toUpperCase(),
            id: '',
            textContent: '',
            remove() { if (this.id) styles.delete(this.id); },
        }),
        getElementById: id => styles.get(id) || null,
        querySelector: () => null,
        querySelectorAll: sel => (sel === '.acu-toast' ? [{ remove() { removedNodes.push('toast'); } }] : []),
    };

    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        document: mockDoc,
        localStorage: {
            getItem: k => (map.has(k) ? map.get(k) : null),
            setItem: (k, v) => map.set(k, String(v)),
            removeItem: k => map.delete(k),
        },
        Mvu: {
            getMvuData: () => ({ stat_data: { $meta: { hidden: 1 }, 角色状态: { 体力: 85, 心情: '平静\\n微喜' } } }),
        },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();
    clearFavoritesCacheForTests();
    clearDebugLogs();

    try {
        // 1. 数据库弹窗静音
        applyDatabaseToastMute({ dbToastEnabled: false });
        assert.ok(styles.has(STYLE_IDS.DB_TOAST_MUTE), '禁用数据库弹窗应注入静音样式');
        assert.equal(removedNodes.length, 1, '应清理当前已存在的数据库 toast');
        applyDatabaseToastMute({ dbToastEnabled: true });
        assert.equal(styles.has(STYLE_IDS.DB_TOAST_MUTE), false, '重新启用数据库弹窗后应移除静音样式');

        // 2. 收藏夹与标签
        const favTable = {
            key: 'sheet_a',
            name: '物品表',
            headers: ['row_id', '物品名', '说明'],
            visibleColIndices: [1, 2],
            rows: [{ rowId: '1', dataRowIdx: 0, cells: ['1', '旧钥匙', '生锈的铁钥匙\\n刻有数字7'] }],
        };
        const favToggle = toggleFavoriteRow(favTable, favTable.rows[0]);
        assert.equal(favToggle.favorited, true);
        assert.equal(isRowFavorited(favTable, favTable.rows[0]), true);
        assert.equal(createGlobalFavoriteTag('主线线索'), true);
        assert.equal(addTagToFavorite(favToggle.id, '主线线索'), true);
        assert.equal(renameGlobalFavoriteTag('主线线索', '核心线索'), true);
        assert.ok(getAllFavoriteTags().includes('核心线索'));

        const favTables = { '物品表': favTable };
        const favHtml = renderFavoritesPanelHtml(favTables, { config: DEFAULT_CONFIG, activeTag: '核心线索' });
        assert.ok(favHtml.includes('旧钥匙') && favHtml.includes('核心线索') && favHtml.includes('生锈的铁钥匙<br>刻有数字7'));
        removeTagFromFavorite(favToggle.id, '核心线索');
        deleteGlobalFavoriteTag('核心线索');
        assert.equal(getAllFavorites().length, 1);

        // 3. 变更审核与单项还原
        const prevRaw = {
            sheet_a: { name: '物品表', content: [['row_id', '物品名', '状态'], ['1', '旧钥匙', '背包中'], ['2', '火折子', '完好']] },
        };
        const currRaw = {
            sheet_a: { name: '物品表', content: [['row_id', '物品名', '状态'], ['1', '旧钥匙', '已使用'], ['3', '地图', '新获得']] },
        };
        const changes = collectDetailedChanges(prevRaw, currRaw);
        assert.equal(changes.length, 3, '应精确识别 1 修改 + 1 新增 + 1 删除');
        const changesHtml = renderChangesPanelHtml(changes);
        assert.ok(changesHtml.includes('背包中') && changesHtml.includes('已使用') && changesHtml.includes('火折子') && changesHtml.includes('地图'));

        const modChange = changes.find(c => c.type === 'cell_modified');
        const revertCalls = [];
        const { tablesByKey } = processJsonData(currRaw);
        const revRes = await revertSingleChange(
            { updateCell: async opts => { revertCalls.push(opts); return true; } },
            modChange,
            tablesByKey
        );
        assert.equal(revRes.ok, true);
        assert.equal(revertCalls[0].value, '背包中');

        // 4. 变量面板（MVU 探测 + 仅数值筛选 + $meta 过滤 + 换行 + 非变量框架不误读杂项聊天变量）
        const varSnap = readLiveVariablesSnapshot();
        assert.equal(varSnap.source, 'MVU');
        const varHtmlAll = renderVariablesPanelHtml(varSnap, { numericOnly: false });
        assert.ok(varHtmlAll.includes('角色状态') && varHtmlAll.includes('85') && varHtmlAll.includes('平静<br>微喜'));
        assert.equal(varHtmlAll.includes('$meta'), false, '应过滤内部 $meta 键');
        const varHtmlNum = renderVariablesPanelHtml(varSnap, { numericOnly: true });
        assert.ok(varHtmlNum.includes('85'));
        assert.equal(varHtmlNum.includes('微喜'), false, '仅数值模式应过滤纯文本变量');

        // 验证无 MVU / ERA / LWB 框架时绝不乱抓 SillyTavern.chatMetadata.variables 或 TavernHelper 杂项内部变量
        const savedMvu = globalThis.window.Mvu;
        globalThis.window.Mvu = undefined;
        globalThis.window.SillyTavern = { chatMetadata: { variables: { random_preset_flag: '1', some_internal_str: 'abc' } } };
        globalThis.window.TavernHelper = { getVariables: () => ({ some_plugin_var: 'foo' }) };
        const emptyVarSnap = readLiveVariablesSnapshot();
        assert.deepEqual(emptyVarSnap.data, {}, '非 MVU/ERA/LWB 卡时不应将酒馆/预设内部变量倾倒进变量面板');
        globalThis.window.Mvu = savedMvu;

        // 5. Debug 控制台日志与诊断
        pushDebugLog('info', '测试信息', 'detail');
        pushDebugLog('error', '测试错误');
        assert.equal(getDebugLogs().length, 2);
        const diag = collectRuntimeDiagnostics(favTables);
        assert.equal(diag.version, `V${SCRIPT_VERSION}`);
        assert.equal(diag.tableCount, 1);

        // 6. 配置方案与全量备份导入导出
        map.set(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ theme: 'aurora' }));
        const saveRes = saveCurrentAsProfile('夜航方案');
        assert.equal(saveRes.ok, true);
        assert.equal(getSavedConfigProfiles().length, 1);

        const backup = exportFullConfigBackup();
        backup.data.unknown_external_key = 'must_be_ignored';
        map.set(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ theme: 'modern' }));
        const restoreRes = importFullConfigBackup(backup);
        assert.ok(restoreRes.restoredKeys >= 1);
        assert.equal(restoreRes.ignoredKeys, 1, '导入备份时应忽略非本前端存储键');
        assert.equal(JSON.parse(map.get(STORAGE_KEYS.UI_CONFIG)).theme, 'aurora');
        assert.equal(map.has('unknown_external_key'), false);

        const applyProfRes = applyConfigProfile(saveRes.profile.id);
        assert.equal(applyProfRes.ok, true);
        assert.equal(deleteConfigProfile(saveRes.profile.id), true);
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
        clearFavoritesCacheForTests();
        clearDebugLogs();
    }
});

test('V14.80 新增能力: 自定义背景主题、自定义表格特化、按行聚合审核与安全校验', async () => {
    const map = new Map();
    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        document: { head: null, body: null, querySelector: () => null },
        localStorage: {
            getItem: k => (map.has(k) ? map.get(k) : null),
            setItem: (k, v) => map.set(k, String(v)),
            removeItem: k => map.delete(k),
        },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();
    clearCustomThemesCacheForTests();

    try {
        // 1. 自定义背景主题 CRUD、安全 URL 过滤、CSS 派生、配置持久化与导入导出
        assert.equal(sanitizeBackgroundImageUrl('javascript:alert(1)'), '');
        assert.equal(sanitizeBackgroundImageUrl('https://img.example.com/a.jpg);body{color:red}'), '');
        assert.equal(sanitizeBackgroundImageUrl('https://img.example.com/bg.webp'), 'https://img.example.com/bg.webp');

        const created = saveCustomTheme({
            name: '暮色茶馆',
            colorScheme: 'dark',
            palette: {
                bgPanel: '#1f1c19',
                bgNav: '#28231f',
                cardBg: '#2b2520',
                inputBg: '#191613',
                border: '#4a4038',
                textMain: '#f2eadf',
                textSub: '#b8aa99',
                accent: '#c89b6e',
                btnBg: '#362f29',
                btnActiveBg: '#a67a50',
                btnActiveText: '#ffffff',
                bgImage: 'https://img.example.com/tea.jpg',
                bgImageOpacity: 80,
                bgImageBlur: 4,
            },
        });
        assert.equal(created.ok, true);
        assert.equal(getCustomThemes().length, 1);
        const ctId = created.theme.id;
        assert.ok(getResolvedThemeVars(ctId)?.v2Bg0 === '#1f1c19');
        const customCss = buildCustomThemesCss();
        assert.ok(customCss.includes(`.acu-theme-${ctId}`) && customCss.includes('https://img.example.com/tea.jpg') && customCss.includes('backdrop-filter: blur(4px)'));

        map.set(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ theme: ctId, dbTheme: 'sync' }));
        clearStorageCacheForTests();
        const cfg = getConfig();
        assert.equal(cfg.theme, ctId, 'getConfig 应保留有效的自定义主题 ID');
        assert.equal(resolveEffectiveDbThemeId(cfg), ctId, '自定义主题应可同步到数据库面板与气泡');

        const exportedThemes = exportCustomThemesData();
        assert.equal(deleteCustomTheme(ctId), true);
        assert.equal(getCustomThemes().length, 0);
        const importedThemes = importCustomThemesData(exportedThemes);
        assert.equal(importedThemes.imported, 1);

        // 2. 自定义表格特化 CRUD、列映射、隐藏列、双列排布、选项布局与导入导出
        const customSpecRes = upsertSpecializationConfig(DEFAULT_CONFIG, {
            name: '世界地点卡',
            icon: 'fa-map-location-dot',
            keywords: '地点, 区域',
            baseLayout: 'card',
            enabled: true,
            mapping: {
                titleCols: '地点名',
                badgeCols: '所属区域, 危险度',
                subtitleCols: '一句话描述',
                hiddenCols: '内部备注',
                bodyStyle: 'grid',
                headerStyle: 'avatar',
            },
        });
        assert.equal(customSpecRes.ok, true);
        const cfgWithSpec = { ...DEFAULT_CONFIG, specializations: customSpecRes.specializations };
        assert.equal(resolveTableSpecialization('世界地点表', cfgWithSpec), customSpecRes.id, '自定义特化关键词应自动匹配命中');

        const mockPlaceTable = {
            key: 'sheet_loc',
            name: '世界地点表',
            headers: ['row_id', '地点名', '所属区域', '危险度', '一句话描述', '风土详情', '内部备注'],
            visibleColIndices: [1, 2, 3, 4, 5, 6],
            rows: [{
                rowId: '1',
                dataRowIdx: 0,
                cells: ['1', '江心洲', '水南里', '安全', '夏夜吹风看灯的小岛', '渡船每小时一班', '隐藏内容不可见'],
            }],
            locks: { rows: new Set(), cols: new Set(), cells: new Set() },
        };
        const specHtml = renderSpecializedRowsHtml(
            customSpecRes.id,
            mockPlaceTable,
            [{ row: mockPlaceTable.rows[0], hasChange: false }],
            { pendingDeletes: new Map(), diffMap: new Set(), isMultiSelectMode: false, regularTables: {} },
            cfgWithSpec
        );
        assert.ok(specHtml.includes('江心洲') && specHtml.includes('水南里') && specHtml.includes('夏夜吹风看灯的小岛') && specHtml.includes('view-grid') && specHtml.includes('acu-spec-avatar'));
        assert.equal(specHtml.includes('隐藏内容不可见'), false, '自定义隐藏列关键词应生效');

        const customOptRes = upsertSpecializationConfig(cfgWithSpec, {
            name: '剧情分支',
            icon: 'fa-bolt',
            keywords: '分支',
            baseLayout: 'option',
            enabled: true,
        });
        assert.equal(isTableOptionSpecialized('剧情分支表', { ...DEFAULT_CONFIG, specializations: customOptRes.specializations }), true, 'baseLayout 为 option 的自定义特化应识别为选项表');

        const exportedSpecs = exportSpecializationsData({ ...DEFAULT_CONFIG, specializations: customOptRes.specializations });
        const delSpecRes = deleteCustomSpecialization({ ...DEFAULT_CONFIG, specializations: customOptRes.specializations }, customSpecRes.id);
        assert.equal(delSpecRes.deleted, true);
        const reimportedSpecs = importSpecializationsData(DEFAULT_CONFIG, exportedSpecs);
        assert.equal(reimportedSpecs.customCount, 2);

        // 3. 更新审核 1:1 复刻骰子前端（按表分组折叠 + 同行多字段汇总 + 水平/纵向自动适配 + 单条接受写入快照）
        const prevOpt = {
            sheet_opt: { name: '选项表', content: [['row_id', '选项一', '选项二'], ['1', '旧选项A', '旧选项B']] },
            sheet_inv: { name: '物品表', content: [['row_id', '名称', '状态'], ['1', '钥匙', '旧状态']] },
        };
        const currOpt = {
            sheet_opt: { name: '选项表', content: [['row_id', '选项一', '选项二'], ['1', '新选项A', '新选项B']] },
            sheet_inv: { name: '物品表', content: [['row_id', '名称', '状态'], ['1', '钥匙', '新状态']] },
        };
        const multiChanges = collectDetailedChanges(prevOpt, currOpt);
        assert.equal(multiChanges.length, 3);
        const groupedHorizHtml = renderChangesPanelHtml(multiChanges, { layout: 'horizontal' });
        assert.ok(groupedHorizHtml.includes('acu-changes-horizontal') && groupedHorizHtml.includes('acu-changes-group') && groupedHorizHtml.includes('data-group-toggle="选项表"'), '水平布局下应按表分组横向卡片展示');
        assert.ok(groupedHorizHtml.includes('选项一、选项二') && groupedHorizHtml.includes('acu-badge-modified'), '同行多字段修改应汇总为紧凑单条');
        const groupedVertHtml = renderChangesPanelHtml(multiChanges, { layout: 'vertical' });
        assert.ok(groupedVertHtml.includes('acu-panel-scroll-y'), '纵向布局下应支持垂直滚动');

        // 验证单条接受将变更写入快照，后续不再重复检出
        const acceptedSnap = applyAcceptedChangesToSnapshot(prevOpt, currOpt, multiChanges.filter(c => c.tableName === '选项表'));
        const remainingChanges = collectDetailedChanges(acceptedSnap, currOpt);
        assert.equal(remainingChanges.length, 1, '已接受的选项表变更不应再重复出现在待审列表');
        assert.equal(remainingChanges[0].tableName, '物品表');

        const batchCalls = [];
        const { tablesByKey: optTablesByKey } = processJsonData(currOpt);
        const batchRes = await revertChangeBatch(
            { updateCell: async opts => { batchCalls.push(opts); return true; } },
            multiChanges.filter(c => c.tableName === '选项表'),
            optTablesByKey
        );
        assert.equal(batchRes.ok, true);
        assert.equal(batchRes.reverted, 2);
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
        clearCustomThemesCacheForTests();
    }
});

test('V14.81 新增能力: 选项面板位置、仪表盘删除槽位/清空/拖拽互换、可视化特化自由样式与安全CSS、手机3x2设置导航', () => {
    const map = new Map();
    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        document: { head: null, body: null, querySelector: () => null },
        localStorage: {
            getItem: k => (map.has(k) ? map.get(k) : null),
            setItem: (k, v) => map.set(k, String(v)),
            removeItem: k => map.delete(k),
        },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();

    try {
        // 1. 选项面板位置配置校验（bottom / message / viewport）
        assert.equal(DEFAULT_CONFIG.optionPanelPosition, 'message');
        map.set(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ optionPanelPosition: 'viewport' }));
        clearStorageCacheForTests();
        assert.equal(getConfig().optionPanelPosition, 'viewport');
        map.set(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ optionPanelPosition: 'invalid_pos' }));
        clearStorageCacheForTests();
        assert.equal(getConfig().optionPanelPosition, 'message');

        // 2. 仪表盘直接删除槽位、清空全部（_customMode 不回弹自动填满）、互换槽位与列数模式
        const sampleTables = {
            '全局数据表': { key: 's1', name: '全局数据表', headers: ['row_id', '时间'], visibleColIndices: [1], rows: [{ rowId: '1', dataRowIdx: 0, cells: ['1', '清晨'] }], locks: { rows: new Set(), cols: new Set(), cells: new Set() } },
            '物品表': { key: 's2', name: '物品表', headers: ['row_id', '名称'], visibleColIndices: [1], rows: [{ rowId: '1', dataRowIdx: 0, cells: ['1', '钥匙'] }], locks: { rows: new Set(), cols: new Set(), cells: new Set() } },
        };
        const orderedNames = ['全局数据表', '物品表'];

        // 自动模式下删除 slot_1_1 会保留其余有效自动槽位且开启 _customMode
        assert.equal(deleteDashboardSlot('slot_1_1', sampleTables, orderedNames, DEFAULT_CONFIG), true);
        const afterDel = getDashConfig();
        assert.equal(afterDel._customMode, true);
        assert.equal(Boolean(afterDel.slot_1_1), false);
        assert.equal(afterDel.slot_3_1.tableName, '物品表');

        // 互换槽位
        assert.equal(swapDashboardSlots('slot_3_1', 'slot_1_1', sampleTables, orderedNames, DEFAULT_CONFIG), true);
        const afterSwap = getDashConfig();
        assert.equal(afterSwap.slot_1_1.tableName, '物品表');
        assert.equal(Boolean(afterSwap.slot_3_1), false);

        // 列数模式
        setDashboardColumnMode(2);
        const editHtml = renderDashboardHtml(sampleTables, {
            isEmbedded: false,
            orderedNames,
            config: DEFAULT_CONFIG,
            isEditing: true,
        });
        assert.ok(editHtml.includes('acu-slot-delete-mini'), '仪表盘编辑态必须提供直接删除槽位按钮');
        assert.ok(editHtml.includes('acu-dash-edit-banner') && editHtml.includes('acu-btn-dash-clear-all'), '编辑态应提供清空全部与列数切换工具条');
        assert.ok(editHtml.includes('acu-dash-grid-flat') && editHtml.includes('column-count: 2'), '选择 2 列模式应采用紧凑 2 列瀑布流');

        // 清空全部后不回弹自动填充
        clearAllDashboardSlots();
        const { slots: resolvedSlots, isAutoGenerated } = resolveEffectiveDashSlots(sampleTables, orderedNames, DEFAULT_CONFIG);
        assert.equal(isAutoGenerated, false);
        assert.equal(Object.values(resolvedSlots).filter(s => !s.isEmpty).length, 0, '清空全部槽位后应保持空白而非自动回填');

        // 3. 可视化表格特化升级：自由样式 + 进度条识别 + 高亮列 + 安全隔离 CSS + 实时预览渲染器
        const richSpecRes = upsertSpecializationConfig(DEFAULT_CONFIG, {
            name: '角色属性板',
            icon: 'fa-chart-simple',
            keywords: '属性, 角色',
            baseLayout: 'card',
            enabled: true,
            mapping: {
                titleCols: '名称',
                badgeCols: '类型',
                progressCols: '好感度, 体力',
                highlightCols: '特长',
                headerStyle: 'icon',
            },
            style: {
                arrangement: 'grid',
                accentColor: '#58b89b',
                cardWidth: 300,
                radius: 'lg',
                density: 'compact',
                headerAccent: 'top-bar',
                bodyLayout: 'chips',
                showLabels: false,
                customCss: '.acu-data-card { letter-spacing: 0.5px; } @import url("https://evil.test/x.css");',
            },
        });
        assert.equal(richSpecRes.ok, true);
        const cfgRich = { ...DEFAULT_CONFIG, specializations: richSpecRes.specializations };
        const statTable = {
            key: 's_stat',
            name: '角色属性表',
            headers: ['row_id', '名称', '类型', '好感度', '体力', '特长'],
            visibleColIndices: [1, 2, 3, 4, 5],
            rows: [{ rowId: '1', dataRowIdx: 0, cells: ['1', '林雾', '同伴', '78/100', '85%', '剑术'] }],
            locks: { rows: new Set(), cols: new Set(), cells: new Set() },
        };
        const richHtml = renderSpecializedRowsHtml(
            richSpecRes.id,
            statTable,
            [{ row: statTable.rows[0], hasChange: false }],
            { pendingDeletes: new Map(), diffMap: new Set(), isMultiSelectMode: false, regularTables: {} },
            cfgRich
        );
        assert.ok(richHtml.includes('acu-spec-arrange-grid') && richHtml.includes('acu-spec-density-compact') && richHtml.includes('acu-spec-hdr-top-bar'));
        assert.ok(richHtml.includes('view-chips') && richHtml.includes('acu-spec-progress-fill') && richHtml.includes('width:78%') && richHtml.includes('width:85%'));
        assert.ok(richHtml.includes('acu-spec-field-emphasis') && richHtml.includes('--acu-accent:#58b89b'));

        const scopedCss = buildScopedSpecCustomCss(richSpecRes.id, '.acu-data-card { border-width: 2px; } @import url(https://evil.test); a { background: url(javascript:alert(1)); }');
        assert.ok(scopedCss.includes(`.acu-spec-scope-${richSpecRes.id} .acu-data-card`));
        assert.equal(/@import|javascript:|url\(/i.test(scopedCss), false, '自定义 CSS 必须彻底过滤 @import/url()/javascript:');

        const previewHtml = renderSpecializationPreviewHtml({
            id: richSpecRes.id,
            name: '角色属性板',
            baseLayout: 'card',
            mapping: { progressCols: '进度' },
            style: { arrangement: 'grid', radius: 'lg' },
        }, null, DEFAULT_CONFIG);
        assert.ok(previewHtml.includes('江心洲渡口') && previewHtml.includes('width:78%'), '实时预览器在无真表时应自动降级到示例表并渲染进度条');

        // 4. 窄屏恢复原版单行横滑分类栏 + 手机隐藏仅电脑端设置 + 手机顶栏双行防挤压 + 骰子前端导航兼容仅电脑端 + 导航栏字号与横向滚动条
        const mainCss = buildMainStylesText();
        assert.ok(mainCss.includes('overflow-x: auto !important;') && mainCss.includes('.acu-desktop-only-section'), '窄屏设置顶栏应保留单行横滑样式，且在手机端自动隐藏仅电脑端设置组');
        assert.ok(mainCss.includes('display: contents !important;') && mainCss.includes('.acu-spec-arrange-grid'), '手机端应确保面板标题完整可见且特化网格单列防溢出');
        assert.ok(mainCss.includes('flex-shrink: 0 !important;') && mainCss.includes('.acu-card-body.view-list'), '卡片内每一行必须禁止 flex-shrink 压缩，防止行内文字被纵向裁切');
        assert.ok(mainCss.includes('display: block !important;\n            height: 8px !important;'), '横向布局默认应显示可拖动的 8px 细横滚动条');
        assert.ok(mainCss.includes('@media (min-width: 769px)') && mainCss.includes('acu-hide-horizontal-scrollbar'), '兼容骰子前端导航应仅在电脑端 (>=769px) 生效，并支持隐藏横向滚动条');
        const desktopOnlyIdx = mainCss.indexOf('@media (min-width: 769px)');
        const bottomRightIdx = mainCss.indexOf('.acu-nav-container.acu-actions-bottom-right:not(.collapsed)');
        assert.ok(desktopOnlyIdx > 0 && bottomRightIdx > desktopOnlyIdx, '兼容骰子前端导航 CSS 必须位于 @media (min-width: 769px) 电脑端媒体查询内');

        const navMetrics = getNavigationFontMetrics(16);
        assert.equal(navMetrics.fontSize, 16);
        assert.equal(navMetrics.buttonSize, 39);
        const cssVars = buildCssVarsObject({ ...DEFAULT_CONFIG, navFontSize: 16, gridColumns: 3 });
        assert.equal(cssVars['--acu-nav-font-size'], '16px');
        assert.equal(cssVars['--acu-nav-button-size'], '39px');
        assert.equal(cssVars['--acu-mobile-nav-cols'], 'repeat(3, minmax(0, 1fr))');

        // 5. 酒馆服务端跨端配置存储（对齐 龙血玄黄·数据库：extensionSettings + saveSettingsDebounced）
        // 5a. 首次升级自动迁移电脑旧 localStorage -> 酒馆服务端 extensionSettings
        map.set(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ theme: 'night-sky', navFontSize: 15, showHorizontalScrollbar: false, configVersion: CONFIG_VERSION }));
        map.set(STORAGE_KEYS.ACTIVE_TAB, JSON.stringify('物品表'));
        let serverSaveCalls = 0;
        const serverExtSettings = {};
        globalThis.window.SillyTavern = {
            getContext: () => ({
                extensionSettings: serverExtSettings,
                saveSettingsDebounced: () => { serverSaveCalls++; },
            }),
        };
        resetHostCacheForTests();
        clearStorageCacheForTests();
        resetKvStoreForTests();

        assert.equal(isServerSettingsAvailable(), true);
        assert.ok(getStorageModeLabel().includes('酒馆服务端'));
        const migRes = syncLegacyLocalStorageToServer();
        assert.equal(migRes.migrated, true, '电脑端首次升级应自动把旧 localStorage 配置迁移到酒馆服务端');
        assert.equal(serverSaveCalls, 1, '迁移完成后应立即调用 saveSettingsDebounced 落盘');
        assert.ok(serverExtSettings[EXTENSION_SETTINGS_NAMESPACE]?.store?.[STORAGE_KEYS.UI_CONFIG], 'UI_CONFIG 应已写入酒馆服务端');
        assert.equal(Boolean(serverExtSettings[EXTENSION_SETTINGS_NAMESPACE]?.store?.[STORAGE_KEYS.ACTIVE_TAB]), false, '纯本机瞬时状态 ACTIVE_TAB 不应污染服务端跨端配置');

        // 5b. 换到手机端（本机 localStorage 全空）打开，直接从服务端还原电脑端全部设置
        const phoneLocalMap = new Map();
        globalThis.window.localStorage = {
            getItem: k => (phoneLocalMap.has(k) ? phoneLocalMap.get(k) : null),
            setItem: (k, v) => phoneLocalMap.set(k, String(v)),
            removeItem: k => phoneLocalMap.delete(k),
        };
        clearStorageCacheForTests();
        resetKvStoreForTests();
        const phoneCfg = getConfig();
        assert.equal(phoneCfg.theme, 'night-sky', '手机端应自动同步到电脑端设置的主题');
        assert.equal(phoneCfg.navFontSize, 15, '手机端应自动同步到电脑端设置的导航栏字号');
        assert.equal(phoneCfg.showHorizontalScrollbar, false, '手机端应自动同步横向滚动条开关');

        // 5c. 手机端修改设置会写回服务端并触发 saveSettingsDebounced
        kvSetItem(STORAGE_KEYS.TABLE_ORDER, JSON.stringify(['仪表盘', '物品表']));
        assert.equal(serverSaveCalls, 2);
        assert.equal(kvGetItem(STORAGE_KEYS.TABLE_ORDER), JSON.stringify(['仪表盘', '物品表']));

        // 5d. 清空缓存会同步清空服务端槽位并保持 initialized 标记，防止旧设备回魂
        clearLocalFrontendCache();
        assert.equal(serverSaveCalls, 3);
        assert.deepEqual(serverExtSettings[EXTENSION_SETTINGS_NAMESPACE].store, {});
        assert.equal(serverExtSettings[EXTENSION_SETTINGS_NAMESPACE].initialized, true);
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
        resetKvStoreForTests();
    }
});

test('V14.85 深度修复: 书签置顶与收藏夹分离、审核基线持久化与多组填表保护、3列仪表盘与卡片随标题滚动', async () => {
    const prevWin = globalThis.window;
    const localMap = new Map();
    const mockStorage = {
        getItem: k => (localMap.has(k) ? localMap.get(k) : null),
        setItem: (k, v) => localMap.set(k, String(v)),
        removeItem: k => localMap.delete(k),
    };
    const appended = [];
    const clickMap = new Map();
    const delegatedHandlers = [];
    const createdStyles = new Map();
    const mockHead = {
        lastElementChild: null,
        appendChild(el) { createdStyles.set(el.id, el); this.lastElementChild = el; return el; },
    };
    const mockDoc = {
        head: mockHead,
        body: {},
        getElementById: id => createdStyles.get(id) || null,
        createElement: tag => ({
            tagName: tag.toUpperCase(),
            id: '',
            textContent: '',
            style: {},
            remove() { createdStyles.delete(this.id); },
        }),
        querySelector: () => null,
        querySelectorAll: () => [],
    };
    const makeStubJq = htmlOrSel => {
        const str = typeof htmlOrSel === 'string' ? htmlOrSel : '';
        const obj = {
            htmlStr: str,
            length: 1,
            0: {
                style: {
                    setProperty() {},
                    removeProperty() {},
                },
                getBoundingClientRect: () => ({ top: 680, bottom: 760, left: 0, right: 900, width: 900, height: 80 }),
            },
            append(...children) { appended.push(...children); return this; },
            before() { return this; },
            remove() { return this; },
            find(sel) {
                if (typeof sel === 'string' && sel.startsWith('#acu-fe-act-')) {
                    return {
                        on(ev, fn) { if (ev === 'click') clickMap.set(sel, fn); return this; },
                        length: 1,
                    };
                }
                return obj;
            },
            on(ev, selOrFn, maybeFn) {
                if (typeof selOrFn === 'string' && typeof maybeFn === 'function') {
                    delegatedHandlers.push({ ev, sel: selOrFn, fn: maybeFn });
                }
                return this;
            },
            off() { return this; },
            css() { return this; },
            attr(k, v) { return v !== undefined ? this : ''; },
            html(v) { return v !== undefined ? this : ''; },
            text(v) { return v !== undefined ? this : ''; },
            val(v) { return v !== undefined ? this : ''; },
            prop(k, v) { return v !== undefined ? this : false; },
            addClass() { return this; },
            removeClass() { return this; },
            toggleClass() { return this; },
            hasClass() { return false; },
            not() { return obj; },
            filter() { return obj; },
            parent() { return obj; },
            children() { return { last: () => obj }; },
            closest() { return obj; },
            each() { return this; },
            scrollTop() { return 0; },
            outerWidth() { return 170; },
            outerHeight() { return 240; },
            width() { return 1280; },
            height() { return 800; },
        };
        return obj;
    };
    const mockWin = {
        innerWidth: 1280,
        innerHeight: 800,
        document: mockDoc,
        jQuery: arg => makeStubJq(arg),
        localStorage: mockStorage,
        addEventListener() {},
        removeEventListener() {},
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
    };
    mockWin.parent = mockWin;
    mockWin.top = mockWin;
    globalThis.window = mockWin;
    resetHostCacheForTests();
    clearStorageCacheForTests();
    clearFavoritesCacheForTests();
    clearBookmarksCacheForTests();
    resetKvStoreForTests();

    try {
        // 1. 书签置顶完全独立于收藏夹（且书签键列入跨端同步白名单）：把 #3 置顶到最前，收藏夹保持为空
        assert.equal(SYNCED_STORAGE_KEY_SET.has(STORAGE_KEYS.BOOKMARKS), true, '书签置顶键必须参与酒馆服务端跨端同步');
        const sampleRaw = {
            sheet_items: {
                uid: 'sheet_items',
                name: '物品表',
                orderNo: 1,
                content: [
                    ['row_id', '物品名称', '数量'],
                    ['r1', '手电筒', '1'],
                    ['r2', '干粮', '2'],
                    ['r3', '怀表', '1'],
                    ['r4', '旧地图', '1'],
                ],
            },
        };
        const { tablesByName } = processJsonData(sampleRaw, null);
        const state = {
            currentPage: 1,
            searchTerm: '',
            diffMap: new Set(),
            pendingDeletes: new Map(),
            isMultiSelectMode: false,
            regularTables: tablesByName,
        };

        const bmTable = tablesByName['物品表'];
        const bmRow = id => bmTable.rows.find(r => r.rowId === id);
        const bmRes = toggleBookmarkRow(bmTable, bmRow('r3'));
        assert.equal(bmRes.bookmarked, true);
        assert.equal(isRowBookmarked(bmTable, bmRow('r3')), true);
        assert.equal(getAllFavorites().length, 0, '点击书签只置顶条目，绝不应混入收藏夹');

        const pinnedHtml = renderTablePanelHtml(tablesByName['物品表'], state, DEFAULT_CONFIG);
        const posR3 = pinnedHtml.indexOf('data-row-id="r3"');
        const posR1 = pinnedHtml.indexOf('data-row-id="r1"');
        const posR2 = pinnedHtml.indexOf('data-row-id="r2"');
        const posR4 = pinnedHtml.indexOf('data-row-id="r4"');
        assert.ok(posR3 > 0 && posR3 < posR1 && posR1 < posR2 && posR2 < posR4, '加书签的条目 #3 必须置顶排在最前面，其余条目保持 1→2→4 原序');

        toggleBookmarkRow(bmTable, bmRow('r3'));
        const restoredHtml = renderTablePanelHtml(tablesByName['物品表'], state, DEFAULT_CONFIG);
        assert.ok(restoredHtml.indexOf('data-row-id="r1"') < restoredHtml.indexOf('data-row-id="r3"'), '取消书签后应恢复自然顺序');

        // 2. 单元格上下文菜单包含「复制内容」与「★ 收藏此行」，收藏后写入收藏夹且不影响书签
        showCellContextMenu(
            { clientX: 80, clientY: 80 },
            null,
            {
                table: tablesByName['物品表'],
                row: tablesByName['物品表'].rows[1],
                colIdx: 1,
                state,
                actions: { refresh: () => {}, onFavoriteChanged: () => {} },
            }
        );
        const menuNode = appended.find(n => typeof n.htmlStr === 'string' && n.htmlStr.includes('acu-cell-menu'));
        assert.ok(menuNode && menuNode.htmlStr.includes('id="acu-fe-act-copy"') && menuNode.htmlStr.includes('id="acu-fe-act-favorite"'), '菜单应包含复制内容与收藏此行');
        assert.equal(typeof clickMap.get('#acu-fe-act-favorite'), 'function');
        clickMap.get('#acu-fe-act-favorite')();
        assert.equal(isRowFavorited(bmTable, bmRow('r2')), true, '点击「收藏此行」应加入收藏夹');
        assert.equal(isRowBookmarked(bmTable, bmRow('r2')), false, '收藏不应同时触发书签置顶');

        // 3. 审核快照持久化至 localStorage + 表名回退匹配（sheetKey 变化仍精确检出差异）
        saveContextSnapshot('chat_persist_test', sampleRaw);
        clearStorageCacheForTests(); // 清空内存 Map 模拟页面刷新/脚本重载
        const reloadedSnap = loadContextSnapshot('chat_persist_test');
        assert.ok(reloadedSnap && reloadedSnap.sheet_items, '审核基线快照应持久化在 localStorage 中，重载后不丢失');

        const updatedRenamedKeyRaw = {
            sheet_items_v2: {
                uid: 'sheet_items_v2',
                name: '物品表',
                orderNo: 1,
                content: [
                    ['row_id', '物品名称', '数量'],
                    ['r1', '手电筒', '3'],
                    ['r2', '干粮', '2'],
                    ['r3', '怀表', '1'],
                    ['r4', '旧地图', '1'],
                    ['r5', '指南针', '1'],
                ],
            },
        };
        const persistedChanges = collectDetailedChanges(reloadedSnap, updatedRenamedKeyRaw);
        assert.equal(persistedChanges.length, 2, 'sheetKey 变化但表名一致时仍应精确检出 1 修改 + 1 新增');
        assert.ok(persistedChanges.some(c => c.type === 'cell_modified' && c.oldValue === '1' && c.newValue === '3'));
        assert.ok(persistedChanges.some(c => c.type === 'row_added' && c.title === '指南针'));

        // 4. 仪表盘 3 列模式清除 column-width 限制 + 卡片整体随标题滚动 + 特化排列高权重 CSS
        setDashboardColumnMode(3);
        const dash3Html = renderDashboardHtml(tablesByName, {
            isEmbedded: false,
            orderedNames: ['物品表'],
            config: DEFAULT_CONFIG,
            isEditing: true,
        });
        assert.ok(dash3Html.includes('acu-dash-cols-3') && dash3Html.includes('column-count: 3; column-width: auto;'), '3列模式必须显式重置 column-width: auto 避免被默认列宽卡死在 2 列');
        const mainCss = buildMainStylesText();
        assert.ok(mainCss.includes('.acu-dash-bento-grid.acu-dash-cols-3') && mainCss.includes('column-count: 3 !important;'));
        assert.ok(mainCss.includes('overflow-y: auto;\n            overflow-x: hidden;') && mainCss.includes('overflow: visible !important;'), '数据卡片应整体纵向滚动使标题随正文一并滚走');
        assert.ok(mainCss.includes('.acu-card-grid.acu-spec-arrange-scroll') && mainCss.includes('flex-direction: row !important;'), '特化横滑/通栏/网格/胶囊流规则权重应覆盖默认容器');

        // 5. E2E 多组连续填表 + 点击刷新绝不清空审核列表
        let currentDb = JSON.parse(JSON.stringify(sampleRaw));
        let fillStartCb = null;
        let updateCb = null;
        let fillingFlag = false;
        mockWin.AutoCardUpdaterAPI = {
            exportTableAsJson: () => JSON.parse(JSON.stringify(currentDb)),
            getTableHistoryContext: () => ({ chatId: 'c_review', characterId: 'ch1', groupId: '', isolationKey: 'iso1' }),
            isTableFillInProgress: () => fillingFlag,
            registerTableFillStartCallback: fn => { fillStartCb = fn; },
            unregisterTableFillStartCallback: () => { fillStartCb = null; },
            registerTableUpdateCallback: fn => { updateCb = fn; },
            unregisterTableUpdateCallback: () => { updateCb = null; },
        };
        resetHostCacheForTests();
        const app = createVisualizerApp();
        app.mount();
        assert.equal(typeof fillStartCb, 'function');
        assert.equal(typeof updateCb, 'function');

        // Group 1 开始填表并修改 r1
        fillingFlag = true;
        fillStartCb();
        currentDb.sheet_items.content[1][2] = '9';
        updateCb(currentDb);

        // Group 2 紧接开始填表并新增 r5（不应覆盖 Group 1 前的基线！）
        fillStartCb();
        currentDb.sheet_items.content.push(['r5', '铜钥匙', '1']);
        fillingFlag = false;
        updateCb(currentDb);
        // 等待 45ms 突发合并尾帧刷出
        await new Promise(r => setTimeout(r, 65));

        assert.equal(app.state.changesList.length, 2, '多组连续填表后审核必须同时保留第一组修改与第二组新增');

        // 点击刷新按钮绝不可抹除待审核变更列表
        const refreshHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('#acu-btn-refresh'));
        assert.ok(refreshHandler, '应注册 #acu-btn-refresh 委托点击处理器');
        await refreshHandler.fn.call({}, { stopPropagation() {} });
        assert.equal(app.state.changesList.length, 2, '点击刷新按钮绝不可清空待审核变更列表');
        app.dispose();
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
        clearFavoritesCacheForTests();
        clearBookmarksCacheForTests();
        resetKvStoreForTests();
    }
});

test('V14.86 统一缓存治理、最新数据库批写与历史快照接口、手机特化页与静默书签/浮球体验', async () => {
    const prevWin = globalThis.window;
    const store = new Map();
    const delegatedHandlers = [];
    const toastLog = [];
    let quotaThrowOnce = false;
    let serverSaveCalls = 0;

    const extSettings = {};
    const mockStorage = {
        getItem: k => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => {
            if (quotaThrowOnce && k !== STORAGE_KEYS.REVIEW_SNAPSHOT) {
                quotaThrowOnce = false;
                const err = new Error('QuotaExceededError');
                err.name = 'QuotaExceededError';
                throw err;
            }
            store.set(k, String(v));
        },
        removeItem: k => store.delete(k),
    };

    const makeEl = (tag) => ({
        tagName: String(tag || 'DIV').toUpperCase(),
        id: '',
        href: '',
        download: '',
        textContent: '',
        clicked: false,
        style: {
            setProperty() {},
            removeProperty() {},
        },
        click() { this.clicked = true; },
        remove() {},
        getBoundingClientRect: () => ({ left: 0, top: 1400, bottom: 1450, width: 360, height: 50 }),
    });

    const mockDoc = {
        head: { appendChild() {}, querySelectorAll: () => [] },
        body: { appendChild() {} },
        documentElement: { clientWidth: 390, clientHeight: 800 },
        createElement: tag => makeEl(tag),
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: () => [],
    };

    const makeStubJq = sel => {
        const obj = {
            selectorOrHtml: typeof sel === 'string' ? sel : '',
            length: sel === 'body' || sel === '.acu-wrapper.acu-fe-root' ? 1 : 0,
            0: makeEl('div'),
            append() { return this; },
            remove() { return this; },
            find() { return obj; },
            not() { return obj; },
            parent() { return obj; },
            children() { return obj; },
            last() { return obj; },
            filter() { return obj; },
            closest() { return obj; },
            on(ev, sOrFn, fn) {
                if (sel === 'body' && typeof sOrFn === 'string' && typeof fn === 'function') {
                    delegatedHandlers.push({ ev, sel: sOrFn, fn });
                }
                return this;
            },
            off() { return this; },
            addClass() { return this; },
            removeClass() { return this; },
            toggleClass() { return this; },
            hasClass() { return false; },
            attr(k, v) {
                if (arguments.length >= 2) return this;
                if (sel && typeof sel === 'object') {
                    if (k === 'data-tname') return sel.tname || '';
                    if (k === 'data-rowid') return sel.rowid || '';
                }
                return '';
            },
            css() { return this; },
            prop() { return this; },
            text() { return this; },
            val() { return ''; },
            html() { return this; },
            show() { return this; },
            hide() { return this; },
            scrollTop() { return 0; },
            each() { return this; },
        };
        return obj;
    };

    const mockWin = {
        innerWidth: 390,
        innerHeight: 800,
        document: mockDoc,
        jQuery: arg => makeStubJq(arg),
        localStorage: mockStorage,
        toastr: {
            info: m => toastLog.push({ type: 'info', m }),
            success: m => toastLog.push({ type: 'success', m }),
            warning: m => toastLog.push({ type: 'warning', m }),
            error: m => toastLog.push({ type: 'error', m }),
        },
        URL: {
            createObjectURL: () => 'blob:mock-config-backup',
            revokeObjectURL: () => {},
        },
        SillyTavern: {
            getContext: () => ({
                extensionSettings: extSettings,
                saveSettingsDebounced: () => { serverSaveCalls++; },
                chatId: 'st_chat_99',
                characterId: 7,
                groupId: null,
                chat: [
                    { is_user: true, mes: '你好' },
                    { is_user: false, mes: '回复1' },
                    { is_user: true, mes: '继续' },
                    { is_user: false, mes: '回复2' },
                ],
            }),
        },
        addEventListener() {},
        removeEventListener() {},
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
    };
    mockWin.parent = mockWin;
    mockWin.top = mockWin;
    globalThis.window = mockWin;
    resetHostCacheForTests();
    invalidateAllCaches({ keepSnapshots: false });
    resetKvStoreForTests();

    try {
        // 1. 统一缓存同步（kvSetItem 直接写时自动更新 storage.memCache，不再脑裂）+ 配额满自愈淘汰审核快照
        kvSetItem(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ theme: 'dark', configVersion: CONFIG_VERSION }));
        assert.equal(getConfig().theme, 'dark');
        kvSetItem(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ theme: 'aurora', configVersion: CONFIG_VERSION }));
        assert.equal(getConfig().theme, 'aurora', '直接 kvSetItem 更新配置后 storage.memCache 必须即时同步，不得返回脏缓存');

        store.set(STORAGE_KEYS.REVIEW_SNAPSHOT, JSON.stringify({ old_chat: { sheet_a: {} } }));
        quotaThrowOnce = true;
        kvSetItem(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ theme: 'forest', configVersion: CONFIG_VERSION }));
        assert.equal(store.has(STORAGE_KEYS.REVIEW_SNAPSHOT), false, 'localStorage 配额满时应自动淘汰本地审核快照以保障核心配置写入成功');
        assert.equal(getConfig().theme, 'forest');

        // 2. 配置备份排除超大 REVIEW_SNAPSHOT 与瞬时本机 UI 状态，downloadJsonFile 不抛 ReferenceError，批量导入仅触发 1 次服务端保存且清书签缓存
        assert.equal(BACKUP_KEYS.includes(STORAGE_KEYS.REVIEW_SNAPSHOT), false, '配置备份/方案绝不应夹带超大 REVIEW_SNAPSHOT 污染 settings.json');
        assert.equal(BACKUP_KEYS.includes(STORAGE_KEYS.UI_COLLAPSE), false, '配置备份不应夹带本机瞬时折叠态');
        assert.equal(BACKUP_KEYS.includes(STORAGE_KEYS.BOOKMARKS), true, '配置备份应包含书签置顶');
        const bmTable = { name: '物品表', headers: ['row_id', '名称'], visibleColIndices: [1] };
        const bmRow = { rowId: 'r1', cells: ['r1', '手电筒'] };
        toggleBookmarkRow(bmTable, bmRow);
        const backup = exportFullConfigBackup();
        assert.equal(Object.prototype.hasOwnProperty.call(backup.data, STORAGE_KEYS.REVIEW_SNAPSHOT), false);
        assert.equal(downloadJsonFile('test-backup.json', backup), true, 'downloadJsonFile 必须正常使用 getHostWindow，不再报 ReferenceError');

        toggleBookmarkRow(bmTable, bmRow); // 取消后验证导入备份恢复书签且书签缓存同步刷新
        assert.equal(isRowBookmarked(bmTable, bmRow), false);
        const beforeImportSaves = serverSaveCalls;
        importFullConfigBackup(backup);
        assert.equal(serverSaveCalls - beforeImportSaves, 1, 'importFullConfigBackup 应经 runKvBatch 合并为单次 saveSettingsDebounced 落盘');
        assert.equal(isRowBookmarked(bmTable, bmRow), true, '导入备份后必须通过统一 invalidateAllCaches 刷新书签缓存');

        // 3. host.js SillyTavern 上下文键回退 + 数据库能力矩阵探测 + 历史楼层只读快照读取
        assert.equal(getHistoryContextKey(), 'st::st_chat_99::7::', '无 getTableHistoryContext 时应回退 SillyTavern.getContext 隔离不同聊天');

        const histRaw = {
            sheet_items: {
                uid: 'sheet_items',
                name: '物品表',
                orderNo: 0,
                content: [['row_id', '名称', '数量'], ['1', '手电筒', '1'], ['2', '干粮', '2']],
            },
        };
        const currRaw = {
            sheet_items: {
                uid: 'sheet_items',
                name: '物品表',
                orderNo: 0,
                content: [['row_id', '名称', '数量'], ['1', '手电筒', '5'], ['2', '干粮', '2'], ['3', '地图', '1']],
            },
        };
        let lockReadCalls = 0;
        let worldbookRefreshCalls = 0;
        const batchUpdateCalls = [];
        const batchDeleteCalls = [];
        mockWin.AutoCardUpdaterAPI = {
            version: '2.4.0',
            exportTableAsJson: () => JSON.parse(JSON.stringify(currRaw)),
            getTableLockState: () => {
                lockReadCalls++;
                return { rows: [], cols: [], cells: [] };
            },
            toggleTableRowLock: () => true,
            toggleTableCellLock: () => true,
            updateCell: async opts => { batchUpdateCalls.push(opts); return true; },
            updateRow: async () => true,
            insertRow: async () => 4,
            deleteRow: async opts => { batchDeleteCalls.push(opts); return true; },
            refreshDataAndWorldbook: async () => { worldbookRefreshCalls++; return true; },
            getTableHistoryContext: () => ({ chatId: 'chat_v1486', characterId: 'c1', groupId: '', isolationKey: 'k1' }),
            exportTableSnapshotsAtMessages: async indices => ({ [indices[0]]: histRaw }),
            registerTableUpdateCallback: () => {},
            unregisterTableUpdateCallback: () => {},
            registerTableFillStartCallback: () => {},
            unregisterTableFillStartCallback: () => {},
            getTableTemplate: () => null,
            noticeBubble: { updateAppearance: () => {} },
        };
        mockWin.AutoCardUpdaterV2API = { open: async () => true, openVisualizer: async () => true };
        resetHostCacheForTests();

        const caps = inspectDatabaseCapabilities();
        assert.equal(caps.hasApi, true);
        assert.equal(caps.hasV2Api, true);
        assert.equal(caps.canCrud, true);
        assert.equal(caps.canLocks, true);
        assert.equal(caps.canHistorySnapshots, true);
        assert.equal(caps.canRefreshWorldbook, true);
        assert.equal(caps.canNoticeBubble, true);

        const histSnap = await readHistoricalTableSnapshot(mockWin.AutoCardUpdaterAPI, 2);
        assert.equal(histSnap?.sheet_items?.content?.[1]?.[2], '1', '应能正确读取 exportTableSnapshotsAtMessages 返回的历史快照');

        // 4. 批量表格正则 & 批量审核还原均启用 skipNotify/skipRefresh（但必须落盘，不得 skipChatSave）+ 批末单次 refreshDataAndWorldbook
        const multiRegexRaw = {
            sheet_memo: {
                uid: 'sheet_memo',
                name: '备忘录',
                orderNo: 0,
                content: [
                    ['row_id', '事项', '说明'],
                    ['1', '甲', '她极其紧张'],
                    ['2', '乙', '他剧烈的颤抖'],
                ],
            },
        };
        const { tablesByName: regexTables } = processJsonData(multiRegexRaw, mockWin.AutoCardUpdaterAPI);
        worldbookRefreshCalls = 0;
        batchUpdateCalls.length = 0;
        const regexRes = await applyActiveRegexPresetToDatabase(mockWin.AutoCardUpdaterAPI, regexTables);
        assert.equal(regexRes.updated, 2);
        assert.equal(batchUpdateCalls.every(c => c.skipNotify && c.skipRefresh && !c.skipChatSave && c.awaitFrontendReadback === false), true, '多单元格正则批写必须静默但照常落盘');
        assert.equal(worldbookRefreshCalls, 1, '多单元格正则批写批末仅应调用 1 次 refreshDataAndWorldbook');

        const { tablesByKey: revertTables } = processJsonData(currRaw, mockWin.AutoCardUpdaterAPI);
        const batchChanges = collectDetailedChanges(histRaw, currRaw);
        worldbookRefreshCalls = 0;
        batchUpdateCalls.length = 0;
        batchDeleteCalls.length = 0;
        const revBatch = await revertChangeBatch(mockWin.AutoCardUpdaterAPI, batchChanges, revertTables);
        assert.equal(revBatch.ok, true);
        assert.equal(revBatch.reverted, 2);
        assert.ok(!batchUpdateCalls[0].skipChatSave, '批量还原单元格必须落盘，否则批末刷新会被聊天回放撤销');
        assert.ok(!batchDeleteCalls[0].skipChatSave, '批量撤回新增行必须落盘，否则批末刷新后会复活');
        assert.equal(worldbookRefreshCalls, 1, '批量审核还原批末仅应调用 1 次 refreshDataAndWorldbook');

        // 5. dataRevision 记忆化（UI 仅重绘不重复打 28 次 getTableLockState）+ 历史基线自动恢复 + 书签点击静默无弹窗 + 浮球视口兜底展开
        clearStorageCacheForTests();
        lockReadCalls = 0;
        const app = createVisualizerApp();
        app.mount();
        const locksAfterMount = lockReadCalls;
        assert.ok(locksAfterMount >= 1);
        app.renderInterface(false);
        app.renderInterface(false);
        assert.equal(lockReadCalls, locksAfterMount, 'UI-only renderInterface(false) 命中 dataRevision 缓存后不应重复调用 getTableLockState');

        // 等待异步 exportTableSnapshotsAtMessages 历史基线恢复完成
        await new Promise(r => setTimeout(r, 30));
        assert.equal(app.state.changesList.length, 2, '首屏无本地基线时应自动通过 exportTableSnapshotsAtMessages 恢复上层历史快照并检出变更');

        // 验证书签点击静默生效，不再弹「已书签置顶」info 弹窗
        toastLog.length = 0;
        const bmHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-bookmark-btn'));
        assert.ok(bmHandler);
        bmHandler.fn.call({ tname: '物品表', rowid: '1' }, { preventDefault() {}, stopPropagation() {} });
        assert.equal(toastLog.length, 0, '点击卡片书签置顶应静默生效，绝不弹出烦人 toastr 提示');

        // 验证手机端浮球展开：原锚点在视口外（top: 1400 > 800）时自动启用 floatingOverlayActive，绝不消失
        kvSetItem(STORAGE_KEYS.UI_CONFIG, JSON.stringify({ ...DEFAULT_CONFIG, collapseStyle: 'floating', frontendPosition: 'bottom' }));
        app.state.isCollapsed = true;
        app.state.floatingOverlayActive = false;
        const expandHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-nav-container.collapsed'));
        assert.ok(expandHandler);
        expandHandler.fn.call({}, { stopPropagation() {} });
        assert.equal(app.state.isCollapsed, false);
        assert.equal(app.state.floatingOverlayActive, true, '浮球点击展开若锚点在视口外应自动切入悬浮视口显示，防止用户误以为前端消失');

        // 验证手机端表格特化设置页标题与 2x2 按钮栏结构与 CSS，及存储遥测
        const diag = collectRuntimeDiagnostics(app.state.tablesByName);
        assert.equal(diag.capabilities.canHistorySnapshots, true);
        assert.ok(diag.storage.registeredCaches.includes('bookmarks') && diag.storage.registeredCaches.includes('storage'));
        assert.ok(getStorageTelemetry().registeredCaches.length >= 6);
        const cssText = buildMainStylesText();
        assert.ok(cssText.includes('@keyframes acuNavExpandPop') && cssText.includes('.acu-floating-expanded'), '浮球展开应具备显眼动效与悬浮层样式');

        app.dispose();
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        invalidateAllCaches({ keepSnapshots: false });
        resetKvStoreForTests();
    }
});

test('V14.87~V14.88 移动端骰子前端1:1参数对齐、零掉帧高度拖拽、导航栏防跳动与面板开合缓冲动画', () => {
    // 1. computeSmartMobileGridCols 与骰子前端自动列数算法 1:1 一致
    assert.equal(computeSmartMobileGridCols(1), 2);
    assert.equal(computeSmartMobileGridCols(2), 2);
    assert.equal(computeSmartMobileGridCols(3), 3);
    assert.equal(computeSmartMobileGridCols(4), 4);
    assert.equal(computeSmartMobileGridCols(6), 3);
    assert.equal(computeSmartMobileGridCols(7), 4);
    assert.equal(computeSmartMobileGridCols(8), 4);
    assert.equal(computeSmartMobileGridCols(9), 3);
    assert.equal(computeSmartMobileGridCols(12), 4);
    assert.equal(computeSmartMobileGridCols(18), 3);

    const varsAuto18 = buildCssVarsObject({ ...DEFAULT_CONFIG, gridColumns: 0 }, {}, { navTabCount: 18 });
    assert.equal(varsAuto18['--acu-grid-cols'], '3');
    assert.equal(varsAuto18['--acu-mobile-nav-cols'], 'repeat(3, minmax(0, 1fr))');
    const varsExplicit4 = buildCssVarsObject({ ...DEFAULT_CONFIG, gridColumns: 4 }, {}, { navTabCount: 18 });
    assert.equal(varsExplicit4['--acu-grid-cols'], '4');
    assert.equal(varsExplicit4['--acu-mobile-nav-cols'], 'repeat(4, minmax(0, 1fr))');

    // 2. 样式系统断言：移动端导航栏不折叠平铺、气泡与正文基线平齐、开合缓冲动画、真实参数还原、防粘连右键菜单与紧凑编辑框
    const cssText = buildMainStylesText();
    assert.ok(cssText.includes('.acu-nav-container:not(.collapsed)') && cssText.includes('max-height: none !important;') && !cssText.includes('max-height: clamp(168px, 30dvh, 236px)'), '移动端导航栏应完整平铺不折叠裁切，与骰子前端一致且开合表格 0px 跳动');
    assert.ok(!cssText.includes('.acu-has-visible-panel .acu-nav-container'), '严禁在开合表格时动态切换导航栏 max-height 导致底部操作栏突然冒出或消失');
    assert.ok(cssText.includes('vertical-align: baseline !important;') && cssText.includes('font-size: 0.94em !important;') && cssText.includes('margin-top: 0;'), '气泡徽章应按基线与正文平齐且字号舒展，不再比正常文字偏矮下沉');
    assert.ok(cssText.includes('.acu-card-body.view-list .acu-card-row:has(> .acu-card-value > .acu-badge, > .acu-card-value > .acu-num-compound)') && cssText.includes('align-items: center !important;'), '列表视图中气泡行应改用 Flex 垂直居中对齐，彻底消除 float 标签置顶导致气泡文字下沉错位');
    assert.ok(cssText.includes('transform: translate3d(0, 12px, 0) scale(0.985);') && cssText.includes('visibility 0s linear 180ms;') && cssText.includes('@keyframes acuTabContentFade'), '数据面板应具备丝滑的打开、关闭与切页 GPU 合成缓冲动画');
    assert.ok(cssText.includes('.acu-data-display.acu-resizing') && cssText.includes('overflow-anchor: none;') && cssText.includes('.acu-height-control::before'), '高度拖拽应启用 resizing 轻量路径、防锚点抖动与移动端外扩触控热区');
    assert.ok(!cssText.includes('max(11px, calc(var(--acu-nav-font-size, 13px) - 1px))'), '移动端导航按钮不应偷偷缩小 navFontSize 1px');
    assert.ok(cssText.includes('min(calc(100vw - 32px), var(--acu-card-width, 280px))') && cssText.includes('justify-content: center !important;'), '移动端卡片应严格按用户 cardWidth 渲染且竖向布局居中对齐');
    assert.ok(!cssText.includes('min-height: 200px;'), '单元格编辑框严禁写死 200px 超高底高');
    assert.ok(cssText.includes('min-height: 44px;') && cssText.includes('max-height: min(36dvh, 220px);'), '单元格编辑框应采用紧凑自适应高度与移动端软键盘安全上限');
    assert.ok(cssText.includes('@media (hover: hover) and (pointer: fine)') && cssText.includes('max-height: min(76dvh, calc(100dvh - 16px));'), '单元格菜单应区分悬停指针并限高防裁切');
    assert.ok(cssText.includes('.acu-panel-header .acu-height-control') && cssText.includes('width: 34px !important;'), '移动端顶栏高度拖拽与控制按钮应具备 34px 触控热区');

    // 3. 运行时测试：窄屏 getConfig 不篡改 gridColumns、触屏高度拖拽跟手不丢帧 + 双点重置、触控坐标右键菜单与自适应编辑框
    const prevWin = globalThis.window;
    const lsStore = new Map();
    const delegatedHandlers = [];
    const docHandlers = [];
    let wrapperClasses = new Set(['acu-wrapper', ROOT_CLASS]);
    let panelHeightCss = '360px';
    let panelRequestedH = null;
    let panelManualMode = false;
    let panelVisible = false;
    let lastMenuCss = null;
    let lastTextareaStyleHeight = null;
    let lastTextareaEl = null;
    let capturedPointerId = null;
    let releasedPointerId = null;

    const mockPanelDom = {
        style: {
            setProperty(prop, val) {
                if (prop === 'max-height') mockPanelDom.style.maxHeight = val;
            },
            removeProperty() {},
            maxHeight: '300px',
            get height() { return panelHeightCss; },
            set height(v) { panelHeightCss = String(v); },
        },
        offsetWidth: 390,
        getBoundingClientRect: () => ({ height: parseInt(panelHeightCss, 10) || 360, top: 100, bottom: 460, left: 0, right: 390, width: 390 }),
    };

    const makeMockJqObj = (sel, meta = {}) => {
        const obj = {
            length: meta.length ?? 1,
            0: meta.el || (sel === '#acu-data-area' ? mockPanelDom : { style: { setProperty() {}, removeProperty() {} }, getBoundingClientRect: () => ({ top: 520, bottom: 680, left: 0, right: 390, width: 390, height: 160 }) }),
            on(ev, a, b) {
                if (typeof a === 'string' && typeof b === 'function') {
                    delegatedHandlers.push({ target: sel, ev, sel: a, fn: b });
                } else if (typeof a === 'function') {
                    const names = String(ev).split(/\s+/).filter(Boolean);
                    for (const name of names) {
                        docHandlers.push({ target: sel, ev: name, fn: a });
                    }
                }
                return obj;
            },
            off(ev) {
                const names = String(ev || '').split(/\s+/).filter(Boolean);
                for (let i = docHandlers.length - 1; i >= 0; i--) {
                    if (names.some(n => docHandlers[i].ev === n || docHandlers[i].ev.endsWith(n))) {
                        docHandlers.splice(i, 1);
                    }
                }
                return obj;
            },
            addClass(cls) {
                if (sel === '#acu-data-area') {
                    if (cls.includes('acu-manual-mode')) panelManualMode = true;
                    if (cls.includes('visible')) panelVisible = true;
                }
                if (sel === `.acu-wrapper.${ROOT_CLASS}`) {
                    String(cls).split(/\s+/).filter(Boolean).forEach(c => wrapperClasses.add(c));
                }
                return obj;
            },
            removeClass(cls) {
                if (sel === '#acu-data-area') {
                    if (cls.includes('acu-manual-mode')) panelManualMode = false;
                    if (cls.includes('visible')) panelVisible = false;
                }
                if (sel === `.acu-wrapper.${ROOT_CLASS}`) {
                    String(cls).split(/\s+/).filter(Boolean).forEach(c => wrapperClasses.delete(c));
                }
                return obj;
            },
            toggleClass(cls, force) {
                if (sel === '#acu-data-area' && cls === 'acu-manual-mode') panelManualMode = Boolean(force);
                return obj;
            },
            hasClass(cls) {
                if (sel === '#acu-data-area') {
                    if (cls === 'visible') return panelVisible;
                    if (cls === 'acu-manual-mode') return panelManualMode;
                    if (cls === 'acu-open-down') return false;
                }
                if (typeof sel === 'string' && sel.includes('.acu-wrapper')) return wrapperClasses.has(cls);
                return false;
            },
            attr(k, v) {
                if (sel === '#acu-data-area' && k === 'data-acu-requested-height') {
                    if (v === undefined) return panelRequestedH;
                    panelRequestedH = v;
                    return obj;
                }
                if (meta.attrs && v === undefined) return meta.attrs[k];
                if (typeof sel === 'string' && sel.includes('.acu-wrapper') && k === 'class' && typeof v === 'string') {
                    wrapperClasses = new Set(v.split(/\s+/).filter(Boolean));
                }
                return v === undefined ? '' : obj;
            },
            removeAttr(k) {
                if (sel === '#acu-data-area' && k === 'data-acu-requested-height') panelRequestedH = null;
                return obj;
            },
            css(k, v) {
                if (sel === '#acu-data-area') {
                    if (typeof k === 'string' && k === 'height' && v !== undefined) panelHeightCss = String(v);
                    else if (k && typeof k === 'object' && k.height !== undefined) panelHeightCss = String(k.height);
                }
                if (meta.isMenu && k && typeof k === 'object') lastMenuCss = { ...k };
                return obj;
            },
            html() { return obj; },
            val(v) {
                if (v !== undefined) {
                    meta.val = v;
                    return obj;
                }
                return meta.val ?? '';
            },
            focus() { return obj; },
            find(childSel) {
                if (childSel === '.acu-height-drag-handle') {
                    return makeMockJqObj(childSel, { attrs: { 'data-table': '物品表' } });
                }
                if (childSel === '.acu-edit-textarea') {
                    lastTextareaEl = {
                        scrollHeight: meta.mockScrollHeight ?? 30,
                        style: {
                            set height(val) { lastTextareaStyleHeight = val; },
                            get height() { return lastTextareaStyleHeight; },
                        },
                    };
                    return makeMockJqObj(childSel, { el: lastTextareaEl });
                }
                return makeMockJqObj(childSel);
            },
            filter() { return obj; },
            each() { return obj; },
            not() { return makeMockJqObj('', { length: 0 }); },
            last() { return obj; },
            text() { return obj; },
            closest() { return makeMockJqObj('', { length: 0 }); },
            parent() { return makeMockJqObj('', { length: 0 }); },
            append() { return obj; },
            remove() { return obj; },
            outerWidth() { return meta.isMenu ? 170 : 390; },
            outerHeight() { return meta.isMenu ? 260 : (parseInt(panelHeightCss, 10) || 360); },
            height() { return parseInt(panelHeightCss, 10) || 360; },
            width() { return 390; },
            scrollTop() { return 0; },
        };
        return obj;
    };

    const mockDoc = {
        head: { appendChild() {} },
        body: { appendChild() {} },
        documentElement: { clientWidth: 390, clientHeight: 700 },
        getElementById: () => null,
        querySelector: () => null,
        createElement: () => ({ id: '', textContent: '', setAttribute() {} }),
    };

    let currentMockScrollHeight = 30;
    const mockJQ = sel => {
        if (typeof sel === 'string' && sel.trim().startsWith('<')) {
            const isMenu = sel.includes('acu-cell-menu');
            return makeMockJqObj(sel, { isMenu, mockScrollHeight: currentMockScrollHeight });
        }
        if (sel && typeof sel === 'object' && sel.__isControl) {
            return makeMockJqObj('.acu-height-control', { el: sel, attrs: { 'data-table': '物品表' } });
        }
        if (sel && typeof sel === 'object' && sel.__isNav) {
            return makeMockJqObj('.acu-nav-btn', { el: sel, attrs: { 'data-table': sel.tableName || '物品表' } });
        }
        return makeMockJqObj(sel);
    };

    const mockWin = {
        innerWidth: 390,
        innerHeight: 700,
        visualViewport: { width: 390, height: 700, offsetLeft: 0, offsetTop: 0, addEventListener() {}, removeEventListener() {} },
        document: mockDoc,
        jQuery: mockJQ,
        $: mockJQ,
        toastr: { info() {}, success() {}, warning() {}, error() {} },
        localStorage: {
            getItem: k => (lsStore.has(k) ? lsStore.get(k) : null),
            setItem: (k, v) => lsStore.set(k, String(v)),
            removeItem: k => lsStore.delete(k),
        },
        AutoCardUpdaterAPI: {
            exportTableAsJson: () => ({
                sheet_items: {
                    name: '物品表',
                    orderNo: 0,
                    content: [['row_id', '名称', '说明'], ['1', '怀表', '旧银怀表']],
                },
            }),
        },
        addEventListener() {},
        removeEventListener() {},
    };
    mockWin.parent = mockWin;
    mockWin.top = mockWin;

    try {
        globalThis.window = mockWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();

        // 3a. 窄屏下默认 gridColumns 保持 0（auto），不再偷偷覆盖为 4
        assert.equal(getConfig().gridColumns, 0, '移动端默认 gridColumns 应与桌面端统一保持 0 (auto)');

        // 3b. 挂载 app，切入标签页验证 .acu-has-visible-panel 与文档级触屏高度拖拽 + 双点重置
        const app = createVisualizerApp();
        app.mount();
        const navBtnHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-nav-btn'));
        assert.ok(navBtnHandler);
        // 打开「物品表」面板，验证 wrapper 获得 .acu-has-visible-panel
        const { tablesByName } = processJsonData(mockWin.AutoCardUpdaterAPI.exportTableAsJson(), mockWin.AutoCardUpdaterAPI);
        assert.ok(tablesByName['物品表']);
        // 触发 switchTab（通过点击对应标签）
        const fakeNavBtn = { __isNav: true, tableName: '物品表' };
        navBtnHandler.fn.call(fakeNavBtn, { stopPropagation() {} });
        assert.equal(wrapperClasses.has('acu-has-visible-panel'), true, '打开表格面板后 wrapper 应具备 .acu-has-visible-panel 类');

        // 触发触屏高度拖拽：模拟 jQuery 包装事件（e.pointerId 为 undefined，真实值在 e.originalEvent 上）
        const heightDownHandler = delegatedHandlers.find(h => h.ev.startsWith('pointerdown') && h.sel.includes('.acu-height-control'));
        assert.ok(heightDownHandler, '高度拖拽应绑定在 .acu-height-control 整个触控热区上');
        const controlDom = {
            __isControl: true,
            setPointerCapture(id) { capturedPointerId = id; },
            releasePointerCapture(id) { releasedPointerId = id; },
        };
        panelHeightCss = '360px';
        heightDownHandler.fn.call(controlDom, {
            pointerId: undefined,
            clientY: undefined,
            button: undefined,
            preventDefault() {},
            stopPropagation() {},
            originalEvent: { pointerType: 'touch', pointerId: 7, clientY: 500, button: 0 },
        });
        assert.equal(capturedPointerId, 7, '应从 originalEvent 正确读取 pointerId 并捕获指针');
        const docMove = docHandlers.find(h => h.ev.startsWith('pointermove'));
        const docUp = docHandlers.find(h => h.ev.startsWith('pointerup'));
        assert.ok(docMove && docUp, '高度拖拽应在 document 级追踪 pointermove/pointerup，滑出小图标也不丢手');
        // 手指向上拖动 120px（面板从底部向上展开，高度应增至 480px）
        docMove.fn({
            preventDefault() {},
            originalEvent: { pointerType: 'touch', pointerId: 7, clientY: 380 },
        });
        assert.equal(panelHeightCss, '480px');
        assert.equal(panelManualMode, true);
        docUp.fn({
            type: 'pointerup',
            originalEvent: { pointerType: 'touch', pointerId: 7, clientY: 380 },
        });
        assert.equal(releasedPointerId, 7);
        assert.equal(getTableHeights()['物品表'], 480, '松手后应持久化拖动后的面板高度');

        // 触屏双点 .acu-height-control 快速重置高度为 auto
        for (let tap = 0; tap < 2; tap++) {
            heightDownHandler.fn.call(controlDom, {
                preventDefault() {},
                stopPropagation() {},
                originalEvent: { pointerType: 'touch', pointerId: 8 + tap, clientY: 500 },
            });
            const tapUp = docHandlers.find(h => h.ev.startsWith('pointerup'));
            tapUp.fn({
                type: 'pointerup',
                originalEvent: { pointerType: 'touch', pointerId: 8 + tap, clientY: 500 },
            });
        }
        assert.equal(panelHeightCss, 'auto', '移动端双点 ↕ 图标应将面板高度重置为自适应');
        assert.equal(panelManualMode, false);
        assert.equal(getTableHeights()['物品表'], undefined);

        // 3c. showEditCellModal：短文本紧凑显示（42px，不再 200px），超长文本受移动端安全上限裁切（220px）
        currentMockScrollHeight = 30;
        showEditCellModal({ title: '编辑：姓名', initialValue: '白辞' });
        assert.equal(lastTextareaStyleHeight, '42px', '移动端编辑短字段时输入框应贴合内容保持紧凑单行高度');
        currentMockScrollHeight = 900;
        showEditCellModal({ title: '编辑：经历', initialValue: '很长的一段文字'.repeat(60) });
        assert.equal(lastTextareaStyleHeight, '220px', '移动端编辑超长文本时输入框应受软键盘安全上限约束');

        // 3d. showCellContextMenu：支持触摸事件坐标并在 390×700 visualViewport 内安全防裁切
        lastMenuCss = null;
        showCellContextMenu(
            { originalEvent: { touches: [{ clientX: 380, clientY: 680 }] } },
            null,
            {
                table: tablesByName['物品表'],
                row: tablesByName['物品表'].rows[0],
                colIdx: 1,
                state: { pendingDeletes: new Map() },
                actions: {},
            }
        );
        assert.ok(lastMenuCss, '应成功定位并显示单元格菜单');
        const menuLeft = parseInt(lastMenuCss.left, 10);
        const menuTop = parseInt(lastMenuCss.top, 10);
        assert.ok(menuLeft >= 8 && menuLeft + 170 <= 390 - 8, `菜单横坐标应在移动端视口安全区内 (left=${menuLeft})`);
        assert.ok(menuTop >= 8 && menuTop + 260 <= 700 - 8, `菜单纵坐标应在移动端视口安全区内 (top=${menuTop})`);

        // 3e. V14.88 原生 passive:false 防滚动劫持 + 单次 rAF 合帧锁（高频触控绝不 cancel 饿死）+ 实时刷新旧 max-height + 松手冲刷末帧
        const nativeListeners = new Map();
        const rafQueue = [];
        let rafSeq = 0;
        let rafCancelCount = 0;
        mockDoc.addEventListener = (type, fn, opts) => {
            nativeListeners.set(type, { fn, opts });
        };
        mockDoc.removeEventListener = (type, fn) => {
            const cur = nativeListeners.get(type);
            if (cur && cur.fn === fn) nativeListeners.delete(type);
        };
        mockWin.requestAnimationFrame = cb => {
            const id = ++rafSeq;
            rafQueue.push({ id, cb });
            return id;
        };
        mockWin.cancelAnimationFrame = id => {
            rafCancelCount++;
            const idx = rafQueue.findIndex(item => item.id === id);
            if (idx >= 0) rafQueue.splice(idx, 1);
        };
        mockPanelDom.style.maxHeight = '300px'; // 模拟滚动聊天后遗留的过期旧 max-height
        panelHeightCss = '320px';
        heightDownHandler.fn.call(controlDom, {
            preventDefault() {},
            stopPropagation() {},
            originalEvent: { pointerType: 'touch', pointerId: 12, clientY: 500 },
        });
        assert.ok(parseInt(mockPanelDom.style.maxHeight, 10) >= 480, '按下 ↕ 时应立即刷新真实 max-height，打破滚动后遗留的旧上限卡墙');
        assert.equal(nativeListeners.get('pointermove')?.opts?.passive, false, '应以 passive:false 绑定原生 pointermove');
        assert.equal(nativeListeners.get('touchmove')?.opts?.passive, false, '拖拽期间应以 passive:false 绑定 touchmove 防止聊天区滚动劫持');

        let touchDefaultPrevented = false;
        nativeListeners.get('touchmove').fn({ cancelable: true, preventDefault() { touchDefaultPrevented = true; } });
        assert.equal(touchDefaultPrevented, true, '拖拽期间 touchmove 必须被拦截防滚动劫持');

        // 连续 3 次高频触控 move 落在同一帧内：只入队 1 次 rAF，0 次 cancelAnimationFrame（绝不饿死渲染帧）
        nativeListeners.get('pointermove').fn({ preventDefault() {}, pointerId: 12, clientY: 460 });
        nativeListeners.get('pointermove').fn({ preventDefault() {}, pointerId: 12, clientY: 420 });
        nativeListeners.get('pointermove').fn({ preventDefault() {}, pointerId: 12, clientY: 390 });
        assert.equal(rafQueue.length, 1, '同一渲染帧内多次高频触控应合并为单次 rAF');
        assert.equal(rafCancelCount, 0, '高频触控更新目标高度时绝不应 cancelAnimationFrame 导致掉帧卡顿');

        // 模拟未等 rAF 回调便直接松手：onEnd 必须立即冲刷末帧高度 320 + (500 - 390) = 430px 并清理全部监听
        nativeListeners.get('pointerup').fn({ type: 'pointerup', pointerId: 12, clientY: 390 });
        assert.equal(panelHeightCss, '430px', '松手时若存在未消费的 rAF 目标高度必须立即冲刷应用');
        assert.equal(getTableHeights()['物品表'], 430);
        assert.equal(nativeListeners.size, 0, '拖拽结束必须完整清理所有原生 document 监听器');

        // 验证关闭面板仅移除 visible 类以触发 180ms 缓动退场动画（不立刻清空 DOM），且不引起导航栏跳动
        const closeBtnHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('#acu-btn-close'));
        assert.ok(closeBtnHandler);
        closeBtnHandler.fn({ stopPropagation() {} });
        assert.equal(panelVisible, false, '点击关闭后应移除 visible 触发丝滑退场动画');

        app.dispose();
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        invalidateAllCaches({ keepSnapshots: false });
        resetKvStoreForTests();
    }
});

test('V14.89 根治PC/移动端拖拽回弹（拦截SETTINGS_UPDATED自回声+拖拽渲染锁+设备本地高度）与刷新页面全表误高亮自愈', async () => {
    // 1. TABLE_HEIGHTS 必须按设备本地存储（不进入跨端同步集合，拖动高度绝不触发酒馆 saveSettingsDebounced 回声）
    assert.equal(SYNCED_STORAGE_KEY_SET.has(STORAGE_KEYS.TABLE_HEIGHTS), false, '面板高度与屏幕尺寸强相关，不应写入服务端跨端同步集合');

    // 2. countSnapshotDataRows 与 isLikelyPoisonedBaseline 准确识别 0 行空模板与整库失真基线，绝不误杀正常小范围更新
    const emptyTemplate = {
        sheet_a: { uid: 'sheet_a', name: '主角信息表', orderNo: 0, content: [['row_id', '姓名']] },
        sheet_b: { uid: 'sheet_b', name: '物品表', orderNo: 1, content: [['row_id', '物品']] },
    };
    const realData = {
        sheet_a: {
            uid: 'sheet_a',
            name: '主角信息表',
            orderNo: 0,
            content: [['row_id', '姓名'], ['1', '白辞'], ['2', '希雅'], ['3', '晓兰']],
        },
        sheet_b: {
            uid: 'sheet_b',
            name: '物品表',
            orderNo: 1,
            content: [['row_id', '物品'], ['1', '怀表'], ['2', '手电筒'], ['3', '日记本']],
        },
    };
    const validPrevV2 = {
        _acuSnapVer: 2,
        sheet_a: {
            uid: 'sheet_a',
            name: '主角信息表',
            orderNo: 0,
            content: [['row_id', '姓名'], ['1', '白辞'], ['2', '希雅']],
        },
        sheet_b: {
            uid: 'sheet_b',
            name: '物品表',
            orderNo: 1,
            content: [['row_id', '物品'], ['1', '怀表'], ['2', '手电筒'], ['3', '日记本']],
        },
    };
    assert.equal(countSnapshotDataRows(emptyTemplate), 0);
    assert.equal(countSnapshotDataRows(realData), 6);
    assert.equal(isLikelyPoisonedBaseline(emptyTemplate, realData), true, '0 行空模板必须被识别为失真基线');
    assert.equal(isLikelyPoisonedBaseline(validPrevV2, realData), false, '带 _acuSnapVer=2 的正常基线绝不应被误判为污染');

    // 3. 运行时全链路验证：
    //    (a) 刷新页面若 localStorage 残留旧版失真基线或首帧先读到 0 行空模板，数据加载后必须 0 处误高亮；
    //    (b) getLatestHistoryFloorForBaseline 跳过用户消息层，精准指向前一条 AI 回复；
    //    (c) PC/移动端向下拖拽 ↕ 期间，即便触发 SETTINGS_UPDATED / renderInterface 也绝不重建 DOM 弹回顶上，松手后平稳落位。
    const prevWin = globalThis.window;
    const lsStore = new Map();
    const delegatedHandlers = [];
    const nativeDocListeners = new Map();
    const stListeners = new Map();
    let wrapperHtmlCalls = 0;
    let panelHeightCss = '520px';
    let panelVisible = true;
    let serverSaveCount = 0;

    // 预先写入一个 V14.86~V14.88 遗留的 0 行空模板脏基线到 localStorage
    lsStore.set(STORAGE_KEYS.REVIEW_SNAPSHOT, JSON.stringify({
        'chat_refresh::1::::': emptyTemplate,
    }));

    const extSettings = {};
    const mockPanelDom = {
        offsetHeight: 520,
        style: {
            setProperty() {},
            removeProperty() {},
            get height() { return panelHeightCss; },
            set height(v) {
                panelHeightCss = String(v);
                const parsed = parseInt(v, 10);
                if (Number.isFinite(parsed)) mockPanelDom.offsetHeight = parsed;
            },
        },
        getBoundingClientRect: () => ({ height: mockPanelDom.offsetHeight, top: 60, bottom: 580, left: 0, right: 1024, width: 1024 }),
    };

    const makeJqObj = (sel, meta = {}) => {
        const obj = {
            length: meta.length ?? 1,
            0: meta.el || (sel === '#acu-data-area' ? mockPanelDom : { style: { setProperty() {}, removeProperty() {} }, getBoundingClientRect: () => ({ top: 620, bottom: 720, left: 0, right: 1024, width: 1024, height: 100 }) }),
            on(ev, a, b) {
                if (typeof a === 'string' && typeof b === 'function') {
                    delegatedHandlers.push({ target: sel, ev, sel: a, fn: b });
                }
                return obj;
            },
            off() { return obj; },
            addClass(cls) {
                if (sel === '#acu-data-area' && cls.includes('visible')) panelVisible = true;
                return obj;
            },
            removeClass(cls) {
                if (sel === '#acu-data-area' && cls.includes('visible')) panelVisible = false;
                return obj;
            },
            toggleClass() { return obj; },
            hasClass(cls) {
                if (sel === '#acu-data-area' && cls === 'visible') return panelVisible;
                return false;
            },
            attr(k, v) {
                if (meta.attrs && v === undefined) return meta.attrs[k];
                return v === undefined ? '' : obj;
            },
            removeAttr() { return obj; },
            css(k, v) {
                if (sel === '#acu-data-area' && k === 'height' && v !== undefined) mockPanelDom.style.height = v;
                return obj;
            },
            html(val) {
                if (val !== undefined && typeof sel === 'string' && sel.includes('.acu-wrapper')) {
                    wrapperHtmlCalls++;
                }
                return obj;
            },
            find(childSel) {
                if (childSel === '.acu-height-drag-handle') {
                    return makeJqObj(childSel, { attrs: { 'data-table': '主角信息表' } });
                }
                return makeJqObj(childSel);
            },
            filter() { return obj; },
            each() { return obj; },
            not() { return makeJqObj('', { length: 0 }); },
            last() { return obj; },
            text() { return obj; },
            closest() { return makeJqObj('', { length: 0 }); },
            parent() { return makeJqObj('', { length: 0 }); },
            append() { return obj; },
            remove() { return obj; },
            outerHeight() { return mockPanelDom.offsetHeight; },
            height() { return mockPanelDom.offsetHeight; },
            scrollTop() { return 0; },
        };
        return obj;
    };

    let currentExportPayload = emptyTemplate; // 模拟浏览器刷新首帧 80ms 时数据库尚未加载出真实行数据
    const mockDoc = {
        head: { appendChild() {} },
        body: { appendChild() {}, style: { userSelect: '', cursor: '' } },
        documentElement: { clientWidth: 1024, clientHeight: 800, style: { overscrollBehaviorY: '' } },
        getElementById: () => null,
        querySelector: () => null,
        createElement: () => ({ id: '', textContent: '', setAttribute() {} }),
        addEventListener(type, fn, opts) { nativeDocListeners.set(type, { fn, opts }); },
        removeEventListener(type, fn) {
            const cur = nativeDocListeners.get(type);
            if (cur && cur.fn === fn) nativeDocListeners.delete(type);
        },
    };
    const mockJQ = sel => {
        if (sel && typeof sel === 'object' && sel.__isControl) {
            return makeJqObj('.acu-height-control', { el: sel, attrs: { 'data-table': '主角信息表' } });
        }
        return makeJqObj(sel);
    };
    const mockWin = {
        innerWidth: 1024,
        innerHeight: 800,
        document: mockDoc,
        jQuery: mockJQ,
        $: mockJQ,
        toastr: { info() {}, success() {}, warning() {}, error() {} },
        localStorage: {
            getItem: k => (lsStore.has(k) ? lsStore.get(k) : null),
            setItem: (k, v) => lsStore.set(k, String(v)),
            removeItem: k => lsStore.delete(k),
        },
        SillyTavern: {
            getContext: () => ({
                chatId: 'chat_refresh',
                characterId: '1',
                groupId: '',
                chat: [
                    { is_user: false, mes: 'AI #0' },
                    { is_user: true, mes: 'User #1' },
                    { is_user: false, mes: 'AI #2' },
                    { is_user: true, mes: 'User #3' },
                    { is_user: false, mes: 'AI #4' },
                ],
                extensionSettings: extSettings,
                saveSettingsDebounced: () => { serverSaveCount++; },
                eventSource: {
                    on(ev, fn) { stListeners.set(ev, fn); },
                    removeListener(ev) { stListeners.delete(ev); },
                },
                eventTypes: { APP_READY: 'app_ready', SETTINGS_UPDATED: 'settings_updated' },
            }),
        },
        AutoCardUpdaterAPI: {
            exportTableAsJson: () => JSON.parse(JSON.stringify(currentExportPayload)),
            getTableHistoryContext: () => ({ chatId: 'chat_refresh', characterId: '1', groupId: '', isolationKey: '' }),
            // 模拟历史接口返回空模板（验证防误报回退保护）
            exportTableSnapshotsAtMessages: async indices => ({ [indices[0]]: emptyTemplate }),
            registerTableUpdateCallback: () => {},
            unregisterTableUpdateCallback: () => {},
            registerTableFillStartCallback: () => {},
            unregisterTableFillStartCallback: () => {},
        },
        addEventListener() {},
        removeEventListener() {},
    };
    mockWin.parent = mockWin;
    mockWin.top = mockWin;

    try {
        globalThis.window = mockWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();

        // 验证跳过用户消息 #3，定位到上一条 AI 消息 #2
        const floor = getLatestHistoryFloorForBaseline();
        assert.equal(floor?.prevIndex, 2, '回溯基线楼层应跳过纯用户消息层，精准定位到上一条 AI 回复');

        // 模拟刷新浏览器启动：首帧 0 行空模板 → 不应写入脏基线；随后数据库水合出 realData → 历史为空模板则自动回退到干净基线，0 处误高亮！
        const app = createVisualizerApp();
        app.mount();
        assert.equal(loadContextSnapshot('chat_refresh::1::::'), null, '首帧 0 行空模板绝不应落盘为审核基线，且旧脏基线应自动清除');

        currentExportPayload = realData;
        app.renderInterface(true);
        await new Promise(r => setTimeout(r, 30));
        assert.equal(app.state.changesList.length, 0, '刷新页面加载完成后，不应把全部表格误高亮为更新');
        assert.equal(app.state.diffMap.size, 0, '刷新页面加载完成后 diffMap 应为 0');

        // 验证 SETTINGS_UPDATED 无关/自回声事件绝不触发多余整页重绘
        const rendersBeforeSettingsEcho = wrapperHtmlCalls;
        const onSettings = stListeners.get('settings_updated');
        assert.ok(onSettings);
        onSettings();
        assert.equal(wrapperHtmlCalls, rendersBeforeSettingsEcho, '本插件命名空间未变化时，SETTINGS_UPDATED 不应触发整页重绘');
        assert.equal(typeof getSyncedNamespaceSignature(), 'string');

        // 验证 PC 鼠标向下拖拽 ↕：拖拽期间即使外部强制触发 renderInterface / SETTINGS_UPDATED 也绝不中途弹回顶上
        const heightDown = delegatedHandlers.find(h => h.ev.startsWith('pointerdown') && h.sel.includes('.acu-height-control'));
        assert.ok(heightDown);
        const controlDom = { __isControl: true, setPointerCapture() {}, releasePointerCapture() {} };
        mockPanelDom.offsetHeight = 520;
        panelHeightCss = '520px';

        heightDown.fn.call(controlDom, {
            preventDefault() {},
            stopPropagation() {},
            originalEvent: { pointerType: 'mouse', pointerId: 1, button: 0, clientY: 100 },
        });
        assert.equal(app.state.isResizingPanel, true);
        assert.equal(nativeDocListeners.get('pointermove')?.opts?.capture, true, '应在 capture 捕获阶段追踪 pointermove 防止宿主拦截');
        assert.equal(mockDoc.body.style.cursor, 'ns-resize');

        // 向下拖动 180px：高度从 520px 降至 340px
        nativeDocListeners.get('pointermove').fn({ preventDefault() {}, pointerId: 1, clientY: 280 });
        assert.equal(panelHeightCss, '340px');

        // 拖拽中途遭遇外部 renderInterface 调用：必须被 isResizingPanel 渲染锁推迟，绝不破坏当前拖拽 DOM 或弹回 520px！
        const rendersDuringDrag = wrapperHtmlCalls;
        app.renderInterface(false);
        assert.equal(wrapperHtmlCalls, rendersDuringDrag, '拖拽过程中 renderInterface 必须推迟，绝不可中途重建 DOM 弹回顶上');
        assert.equal(panelHeightCss, '340px');

        // 松手落位：保存高度到本机 localStorage（0 次服务端保存）、释放锁、恢复光标并安全冲刷推迟的渲染
        const savesBeforeRelease = serverSaveCount;
        nativeDocListeners.get('pointerup').fn({ type: 'pointerup', pointerId: 1, clientY: 280 });
        assert.equal(app.state.isResizingPanel, false);
        assert.equal(mockDoc.body.style.cursor, '');
        assert.equal(getTableHeights()['主角信息表'], 340);
        assert.equal(serverSaveCount, savesBeforeRelease, '保存设备本地高度绝不应触发服务端 saveSettingsDebounced 回声');
        assert.equal(wrapperHtmlCalls, rendersDuringDrag + 1, '松手保存完新高度后应安全冲刷拖拽期间推迟的渲染');

        app.dispose();
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        invalidateAllCaches({ keepSnapshots: false });
        resetKvStoreForTests();
    }
});

test('V14.92: 刷新后通知弹窗上描边彻底清除（同步优先+BEM外壳+伪元素+Shadow DOM）与气泡下移 1px 视觉齐平', () => {
    // 1. 列表气泡 Flex 值容器下移 1px 视觉补偿
    const mainCss = buildMainStylesText();
    const flexValIdx = mainCss.indexOf('> .acu-card-value > .acu-num-compound) > .acu-card-value');
    assert.ok(flexValIdx > 0, '应包含列表气泡值容器 Flex 对齐规则');
    const flexValEnd = mainCss.indexOf('}', flexValIdx);
    const flexValRule = mainCss.slice(flexValIdx, flexValEnd + 1);
    assert.ok(flexValRule.includes('position: relative !important;') && flexValRule.includes('top: 1px !important;'), '气泡值容器应下移 1px 补偿中文视觉上浮');

    // 2. BEM 外壳 / 倒置 inset / var() inset / border-top / 注释 / 伪元素扫描与防误匹配
    const mockScanDoc = {
        querySelectorAll: () => [
            {
                id: 'shujuku-bubble-style',
                textContent: `
                    /* 气泡外层卡片 */
                    .acu-notice-bubble__card { box-shadow: 0 10px 24px rgba(0,0,0,0.28), 0 1px 0 rgb(255 255 255 / 0.6) inset; }
                    .acu-notify-panel { box-shadow: inset 0 1px 0 var(--acu-bevel); }
                    body .acu-pet-bubble { border-top: 1px solid #fffaf0; }
                    .acu-pet-bubble::before { content: ""; top: 0; height: 1px; background: linear-gradient(90deg, transparent, #fff, transparent); }
                    .acu-pet-bubble::after { content: ""; transform: rotate(45deg); border-top: 1px solid #fff; }
                    .acu-notice-bubble__text { box-shadow: inset 0 1px 0 #fff; }
                    .acu-notice-bubble-container { box-shadow: inset 0 1px 0 #fff; }
                `,
            },
        ],
    };
    const foundOuter = discoverNoticeBubbleWhiteBevelSelectors(mockScanDoc);
    assert.deepEqual(foundOuter, [
        '.acu-notice-bubble__card',
        '.acu-notify-panel',
        'body .acu-pet-bubble',
    ], '应精准捕获 BEM __card / notify / 倒置 inset / var() inset / border-top，并排除 __text、-container 与伪元素');

    const foundPseudos = discoverNoticeBubbleTopHighlightPseudos(mockScanDoc);
    assert.deepEqual(foundPseudos, ['.acu-pet-bubble::before'], '应仅捕获顶部高光伪元素，排除旋转三角箭头 ::after');

    const generatedCss = buildDatabaseThemeCss(
        { theme: 'default-dark', dbTheme: 'sync', highlightColor: 'cyan', fontFamily: 'default', syncDbPopup: true },
        foundOuter,
        [],
        foundPseudos
    );
    assert.equal(generatedCss.includes('html body body'), false, 'body 前缀选择器规范化后绝不可产生无效的 html body body');
    assert.ok(generatedCss.includes('html body .acu-pet-bubble'), 'body .acu-pet-bubble 应规范化为 html body .acu-pet-bubble');
    assert.ok(generatedCss.includes('html body .acu-notice-bubble__card'), '应覆盖 BEM 外壳 .acu-notice-bubble__card');
    assert.ok(generatedCss.includes('html body .acu-pet-bubble::before') && generatedCss.includes('border-top: none !important;'), '应清除气泡顶部高光伪元素');
    assert.ok(generatedCss.includes('border-top-width: 1px !important;') && generatedCss.includes('border-top-color:'), '应显式压平气泡顶边描边');

    // 3. 验证刷新时关键顺序：syncDatabaseNoticeBubble 先触发懒注入 <style>，随后扫描并将其覆写样式压到 head 最末尾 + 同步开放 Shadow DOM
    const prevWin = globalThis.window;
    const storageMap = new Map();
    const headChildren = [];
    const shadowChildren = [];
    let updateAppearanceCalls = 0;

    const makeStyleNode = (tag, parentList) => ({
        tagName: String(tag || 'style').toUpperCase(),
        id: '',
        textContent: '',
        _parentList: parentList,
        remove() {
            const list = this._parentList || parentList;
            const idx = list.indexOf(this);
            if (idx >= 0) list.splice(idx, 1);
        },
    });
    const appendTo = (list, el) => {
        if (el._parentList && el._parentList !== list) {
            const oldIdx = el._parentList.indexOf(el);
            if (oldIdx >= 0) el._parentList.splice(oldIdx, 1);
        }
        el._parentList = list;
        const idx = list.indexOf(el);
        if (idx >= 0) list.splice(idx, 1);
        list.push(el);
        return el;
    };

    const mockShadowRoot = {
        get lastElementChild() { return shadowChildren[shadowChildren.length - 1] || null; },
        appendChild: el => appendTo(shadowChildren, el),
        getElementById: id => shadowChildren.find(n => n.id === id) || null,
        querySelectorAll: sel => (sel === 'style' ? shadowChildren.filter(n => n.tagName === 'STYLE') : []),
    };
    // 预先在 Shadow DOM 里放一份带白边内阴影的气泡样式
    const srHostStyle = makeStyleNode('style', shadowChildren);
    srHostStyle.id = 'shujuku-shadow-bubble-style';
    srHostStyle.textContent = '.acu-shadow-bubble__card { box-shadow: 0 8px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.75); }';
    shadowChildren.push(srHostStyle);

    const mockDoc = {
        head: {
            get lastElementChild() { return headChildren[headChildren.length - 1] || null; },
            appendChild: el => appendTo(headChildren, el),
        },
        body: {
            children: [
                { id: 'acu-desk-pet-host', className: 'acu-pet-host', shadowRoot: mockShadowRoot },
            ],
        },
        createElement: tag => makeStyleNode(tag, headChildren),
        getElementById: id => headChildren.find(n => n.id === id) || null,
        querySelectorAll: sel => (sel === 'style' ? headChildren.filter(n => n.tagName === 'STYLE') : []),
    };

    globalThis.window = {
        innerWidth: 1280,
        document: mockDoc,
        localStorage: {
            getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
            setItem: (k, v) => storageMap.set(k, String(v)),
            removeItem: k => storageMap.delete(k),
        },
        AutoCardUpdaterAPI: {
            noticeBubble: {
                updateAppearance: () => {
                    updateAppearanceCalls++;
                    // 模拟数据库在刷新首次 updateAppearance 时才向 head 懒注入气泡样式
                    if (!headChildren.some(n => n.id === 'acu-lazy-bubble-style')) {
                        const lazyStyle = makeStyleNode('style', headChildren);
                        lazyStyle.id = 'acu-lazy-bubble-style';
                        lazyStyle.textContent = '.acu-lazy-pet-bubble__card { box-shadow: 0 12px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgb(255,255,255); }';
                        appendTo(headChildren, lazyStyle);
                    }
                },
            },
        },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();

    try {
        const cfg = { theme: 'default-dark', dbTheme: 'sync', highlightColor: 'cyan', fontFamily: 'default', syncDbPopup: true };
        injectDatabaseStyles(cfg);

        assert.equal(updateAppearanceCalls, 1, '首次刷新注入应触发一次 noticeBubble.updateAppearance');
        assert.equal(mockDoc.head.lastElementChild?.id, STYLE_IDS.DB_BEAUTIFY, '我方 db-beautify 样式必须排在懒注入气泡样式之后（head 最末尾）');
        const dbStyleEl = mockDoc.getElementById(STYLE_IDS.DB_BEAUTIFY);
        assert.ok(dbStyleEl.textContent.includes('html body .acu-lazy-pet-bubble__card'), '必须即时扫到 updateAppearance 刚懒注入的 BEM 气泡外壳选择器');

        // Shadow DOM 内注入的样式不得带 html body 前缀，并排在 shadowRoot 末尾
        assert.equal(mockShadowRoot.lastElementChild?.id, STYLE_IDS.DB_BEAUTIFY, 'Shadow DOM 气泡宿主内应同步追加 db-beautify 样式至末尾');
        const srStyleEl = mockShadowRoot.getElementById(STYLE_IDS.DB_BEAUTIFY);
        assert.ok(srStyleEl.textContent.includes('.acu-shadow-bubble__card'), 'Shadow DOM 样式应包含内部探测到的白边选择器');
        assert.equal(srStyleEl.textContent.includes('html body'), false, 'Shadow DOM 内样式绝不可带 html body 前缀');

        // 非强制补同步（如 observer / bootSyncTimers）在配置未变时不应重复写盘 updateAppearance，但仍保持样式置底
        const lateStyle = makeStyleNode('style', headChildren);
        lateStyle.id = 'acu-late-v2-style';
        lateStyle.textContent = '.acu-late-bubble { box-shadow: inset 0 1px 0 rgba(255,255,255,0.8); }';
        appendTo(headChildren, lateStyle);
        injectDatabaseStyles(cfg, { forceBubbleSync: false });
        assert.equal(updateAppearanceCalls, 1, '配置未变时的补同步不应重复调用 updateAppearance 造成闪屏或冗余写盘');
        assert.equal(mockDoc.head.lastElementChild?.id, STYLE_IDS.DB_BEAUTIFY, '迟到的宿主样式插入后，db-beautify 必须自动重压回 head 最末尾');
        assert.ok(dbStyleEl.textContent.includes('html body .acu-late-bubble'), '迟到的宿主气泡白边选择器应被即时补抓');

        // 卸载时干净移除 head 与 shadowRoot 内的样式
        uninstallAllStyles();
        assert.equal(mockDoc.getElementById(STYLE_IDS.DB_BEAUTIFY), null);
        assert.equal(mockShadowRoot.getElementById(STYLE_IDS.DB_BEAUTIFY), null);
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
    }
});

test('V14.93: 通知弹窗规划中与规划成功字色严格统一 + 单元格编辑菜单点击空白处即时关闭且不误关面板', () => {
    // 1. 通知弹窗 info（规划中）与 success（规划成功/完成）必须严格使用同一主题强调色
    const defaultDarkBubble = buildNoticeBubbleAppearance({ theme: 'default-dark', dbTheme: 'sync', syncDbPopup: true, fontFamily: 'default' });
    assert.equal(defaultDarkBubble.colors.info.toLowerCase(), '#7fd6ca');
    assert.equal(defaultDarkBubble.colors.success.toLowerCase(), '#7fd6ca', '玄墨深色下规划中(info)与规划成功(success)必须严格同色');
    assert.equal(defaultDarkBubble.colors.joke.toLowerCase(), '#7fd6ca');
    assert.equal(defaultDarkBubble.colors.jokeHeading.toLowerCase(), '#7fd6ca');

    const nightSkyBubble = buildNoticeBubbleAppearance({ theme: 'dark', dbTheme: 'sync', syncDbPopup: true, fontFamily: 'default' });
    assert.equal(nightSkyBubble.colors.info.toLowerCase(), '#9b8cd9');
    assert.equal(nightSkyBubble.colors.success.toLowerCase(), nightSkyBubble.colors.info.toLowerCase(), '极夜深空下规划中(info)与规划成功(success)必须严格同色');

    // 2. .acu-menu-backdrop 样式必须显式铺满视口并支持 iOS/Android 命中
    const mainCss = buildMainStylesText();
    const bdIdx = mainCss.indexOf('.acu-menu-backdrop {');
    assert.ok(bdIdx > 0);
    const bdRule = mainCss.slice(bdIdx, mainCss.indexOf('}', bdIdx) + 1);
    assert.ok(bdRule.includes('pointer-events: auto !important;') && bdRule.includes('cursor: pointer !important;') && bdRule.includes('rgba(0, 0, 0, 0.001)'), '遮罩层应显式开启触控/鼠标命中');

    // 3. 点击菜单内部不误关，点击菜单外空白处（pointerdown / touchstart / backdrop）立即关闭并吞并尾随 click
    const docListeners = new Map();
    const removedNodes = [];
    const appended = [];
    const makeNode = (htmlStr = '') => {
        const handlers = new Map();
        const domEl = {
            htmlStr,
            contains: target => target === domEl || (target && target._insideMenu === domEl),
        };
        const jq = {
            0: domEl,
            htmlStr,
            append(...children) { appended.push(...children); return jq; },
            remove() { removedNodes.push(jq); return jq; },
            find() { return jq; },
            on(evStr, fn) {
                for (const ev of String(evStr).split(/\s+/).filter(Boolean)) {
                    handlers.set(ev, fn);
                }
                return jq;
            },
            off() { return jq; },
            css() { return jq; },
            outerWidth() { return 170; },
            outerHeight() { return 240; },
            width() { return 1280; },
            height() { return 800; },
            _handlers: handlers,
        };
        return jq;
    };

    const mockDoc = {
        head: null,
        body: {},
        querySelector: () => null,
        addEventListener(type, fn, capture) {
            if (!docListeners.has(type)) docListeners.set(type, new Set());
            docListeners.get(type).add({ fn, capture: Boolean(capture) });
        },
        removeEventListener(type, fn) {
            const set = docListeners.get(type);
            if (!set) return;
            for (const entry of set) {
                if (entry.fn === fn) set.delete(entry);
            }
        },
    };

    const prevWin = globalThis.window;
    globalThis.window = {
        innerWidth: 1280,
        innerHeight: 800,
        document: mockDoc,
        jQuery: arg => makeNode(typeof arg === 'string' ? arg : ''),
        localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
        AutoCardUpdaterAPI: { toggleTableRowLock: () => true },
    };
    globalThis.window.parent = globalThis.window;
    globalThis.window.top = globalThis.window;
    resetHostCacheForTests();
    clearStorageCacheForTests();

    try {
        showCellContextMenu(
            { clientX: 200, clientY: 200 },
            null,
            {
                table: { key: 'sheet_a', name: '物品表', headers: ['row_id', '名称'], locks: { rows: new Set(), cols: new Set(), cells: new Set() } },
                row: { rowId: '1', dataRowIdx: 0, cells: ['1', '火把'] },
                colIdx: 1,
                state: { pendingDeletes: new Map() },
                actions: {},
            }
        );
        const backdropNode = appended.find(n => n.htmlStr.includes('acu-menu-backdrop'));
        const menuNode = appended.find(n => n.htmlStr.includes('acu-cell-menu'));
        assert.ok(backdropNode && menuNode, '应挂载遮罩与单元格菜单');
        assert.ok(docListeners.get('pointerdown')?.size === 1, '应注册文档捕获阶段 pointerdown 监听');

        // 点在菜单内部子元素：绝不应关闭菜单
        const pdEntry = Array.from(docListeners.get('pointerdown'))[0];
        assert.equal(pdEntry.capture, true, '外部点击监听必须运行在 capture 阶段');
        let prevented = false;
        pdEntry.fn({ type: 'pointerdown', target: { _insideMenu: menuNode[0] }, preventDefault() { prevented = true; }, stopPropagation() {} });
        assert.equal(removedNodes.includes(menuNode), false, '点击菜单内部时绝不应关闭菜单');
        assert.equal(prevented, false);

        // 点在菜单旁边空白处：立即关闭菜单与遮罩，并开启尾随 click 吞并护盾防止误关表格面板
        let stopped = false;
        pdEntry.fn({
            type: 'pointerdown',
            target: { _outside: true },
            preventDefault() { prevented = true; },
            stopPropagation() { stopped = true; },
            stopImmediatePropagation() {},
        });
        assert.equal(removedNodes.includes(menuNode), true, '点击空白处应立即关闭编辑菜单');
        assert.equal(removedNodes.includes(backdropNode), true, '点击空白处应同步移除遮罩');
        assert.equal(prevented, true);
        assert.equal(stopped, true);
        assert.equal(isCellMenuOutsideDismissGuardActive(), true, '外部关闭后应短暂激活护盾防止尾随 click 误关数据面板');
        assert.equal(docListeners.get('pointerdown')?.size || 0, 0, '关闭后应彻底注销文档外部点击监听');

        // 模拟紧随其后的尾随 click：被一次性吞并并自动注销
        assert.equal(docListeners.get('click')?.size, 1);
        let swallowed = false;
        const clickEntry = Array.from(docListeners.get('click'))[0];
        clickEntry.fn({ preventDefault() {}, stopPropagation() { swallowed = true; }, stopImmediatePropagation() {} });
        assert.equal(swallowed, true, '尾随合成 click 应被吞并');
        assert.equal(docListeners.get('click')?.size || 0, 0, '吞并一次后应立即清理临时 click 监听');
    } finally {
        closeActiveCellContextMenu();
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
    }
});

test('V14.94: 手机端悬浮球防顶出屏幕与消失（本机坐标隔离+visualViewport安全区+实测坐标自校正+输入框遮挡自动升格悬浮）', () => {
    // 1. FLOATING_POS 必须按设备本地存储（不进入服务端跨端同步集，避免电脑大屏坐标把手机浮球顶出屏幕）
    assert.equal(SYNCED_STORAGE_KEY_SET.has(STORAGE_KEYS.FLOATING_POS), false, '浮球坐标与屏幕尺寸强相关，不得跨端同步污染手机坐标');

    const prevWin = globalThis.window;
    const lsStore = new Map();
    const delegatedHandlers = [];
    const wrapperStyles = new Map();
    const navStyles = new Map();
    const panelStyles = new Map();
    let wrapperRect = { left: 460, top: -120, right: 508, bottom: -72, width: 48, height: 48 };
    let navRect = { left: 0, top: 640, right: 390, bottom: 720, width: 390, height: 80 };
    let panelOpenDown = false;

    // 预置用户状态：悬浮球收起态 + 来自 1920x1080 电脑同步过来的越界旧坐标
    lsStore.set(STORAGE_KEYS.UI_COLLAPSE, 'true');
    lsStore.set(STORAGE_KEYS.UI_CONFIG, JSON.stringify({
        configVersion: CONFIG_VERSION,
        collapseStyle: 'floating',
        frontendPosition: 'bottom',
        floatingCollapsePosition: { left: 1850, top: 960 },
    }));

    const makeStyleBag = bag => ({
        setProperty(k, v) { bag.set(k, String(v)); },
        removeProperty(k) { bag.delete(k); },
        getPropertyValue(k) { return bag.get(k) || ''; },
    });

    const mockWrapDom = {
        nodeType: 1,
        parentElement: null,
        style: makeStyleBag(wrapperStyles),
        getBoundingClientRect: () => ({ ...wrapperRect }),
    };
    const mockNavDom = {
        nodeType: 1,
        offsetHeight: 80,
        style: makeStyleBag(navStyles),
        getBoundingClientRect: () => ({ ...navRect }),
    };
    const mockPanelDom = {
        nodeType: 1,
        style: makeStyleBag(panelStyles),
        getBoundingClientRect: () => ({ left: 0, top: 100, right: 390, bottom: 400, width: 390, height: 300 }),
    };

    let bodyAppendCount = 0;
    const mockBody = {
        appendChild(el) {
            bodyAppendCount++;
            if (el) el.parentElement = mockBody;
            return el;
        },
    };
    const mockDoc = {
        head: { appendChild() {} },
        body: mockBody,
        documentElement: { clientWidth: 980, clientHeight: 844 },
        getElementById: () => null,
        querySelector: sel => {
            if (sel === '#top-bar') return { getBoundingClientRect: () => ({ top: 0, bottom: 44, left: 0, right: 390, width: 390, height: 44 }) };
            if (sel === '#send_form') return { getBoundingClientRect: () => ({ top: 630, bottom: 690, left: 0, right: 390, width: 390, height: 60 }) };
            return null;
        },
        createElement: () => ({ id: '', textContent: '', setAttribute() {} }),
        addEventListener() {},
        removeEventListener() {},
    };

    const makeJqObj = (sel, meta = {}) => {
        const el = meta.el || (
            sel === '#acu-data-area' ? mockPanelDom
                : (typeof sel === 'string' && sel.includes('#acu-nav-bar') ? mockNavDom : mockWrapDom)
        );
        const obj = {
            length: meta.length ?? 1,
            0: el,
            on(ev, a, b) {
                if (typeof a === 'string' && typeof b === 'function') {
                    delegatedHandlers.push({ ev, sel: a, fn: b });
                }
                return obj;
            },
            off() { return obj; },
            addClass() { return obj; },
            removeClass() { return obj; },
            toggleClass(cls, force) {
                if (sel === '#acu-data-area' && cls === 'acu-open-down') panelOpenDown = Boolean(force);
                return obj;
            },
            hasClass() { return false; },
            attr() { return obj; },
            removeAttr() { return obj; },
            css() { return obj; },
            html() { return obj; },
            find(childSel) {
                if (childSel === '#acu-nav-bar') return makeJqObj('#acu-nav-bar', { el: mockNavDom });
                return makeJqObj(childSel);
            },
            filter() { return obj; },
            each() { return obj; },
            not() { return makeJqObj('', { length: 0 }); },
            last() { return obj; },
            closest() { return makeJqObj('.acu-wrapper', { el: mockWrapDom }); },
            parent() { return makeJqObj('body', { el: mockWrapDom.parentElement || mockBody }); },
            append(child) {
                if (child && child[0]) child[0].parentElement = mockBody;
                return obj;
            },
            remove() { return obj; },
            scrollTop() { return 0; },
        };
        return obj;
    };

    const mockWin = {
        // 模拟手机真实场景：布局视口被撑大至 980x844，而实际可见屏幕 visualViewport 仅 390x700
        innerWidth: 980,
        innerHeight: 844,
        visualViewport: { width: 390, height: 700, offsetLeft: 0, offsetTop: 0, addEventListener() {}, removeEventListener() {} },
        document: mockDoc,
        jQuery: sel => makeJqObj(sel),
        $: sel => makeJqObj(sel),
        toastr: { info() {}, success() {}, warning() {}, error() {} },
        localStorage: {
            getItem: k => (lsStore.has(k) ? lsStore.get(k) : null),
            setItem: (k, v) => lsStore.set(k, String(v)),
            removeItem: k => lsStore.delete(k),
        },
        AutoCardUpdaterAPI: {
            exportTableAsJson: () => ({
                sheet_items: { name: '物品表', orderNo: 0, content: [['row_id', '名称'], ['1', '怀表']] },
            }),
        },
        addEventListener() {},
        removeEventListener() {},
    };
    mockWin.parent = mockWin;
    mockWin.top = mockWin;

    try {
        globalThis.window = mockWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();

        // 验证 getFloatingPos 拒绝空值/null，避免 Number(null)===0 陷阱
        lsStore.set(STORAGE_KEYS.FLOATING_POS, JSON.stringify({ left: null, top: '' }));
        clearStorageCacheForTests();
        assert.equal(getFloatingPos(), null, '无效的 null/空字符串坐标不应被误读为 0');
        saveFloatingPos({ left: 120.6, top: 240.2 });
        assert.deepEqual(getFloatingPos(), { left: 121, top: 240 });
        saveFloatingPos(null);

        // 2. 挂载后在 390x700 visualViewport 下，即便残留 PC 1850x960 坐标且宿主滚动根把 rect 顶到 (460, -120) 屏幕外，也必须强行约束并拉回可视区
        const app = createVisualizerApp();
        app.mount();

        const orbLeft = parseInt(wrapperStyles.get('left'), 10);
        const orbTop = parseInt(wrapperStyles.get('top'), 10);
        assert.ok(orbLeft >= 10 && orbLeft <= 390 - 48 - 10, `手机浮球 left 必须严格落在 390px visualViewport 内 (实际: ${orbLeft})`);
        assert.ok(orbTop >= 52 && orbTop <= 700 - 48 - 10, `手机浮球 top 必须严格落在 #top-bar 与 700px visualViewport 内 (实际: ${orbTop})`);
        assert.ok(String(wrapperStyles.get('transform') || '').includes('translate3d('), '实测 rect 越界出屏时必须自动用 translate3d 拉回可视区');
        assert.equal(mockWrapDom.parentElement, mockBody, '悬浮球必须直接挂载在 document.body 下');

        // 3. 点击展开浮球：原 #chat 锚点被 #send_form (top=630) 遮挡（rect.top=640, bottom=720）→ 必须立即升格为 floatingOverlayActive 视口悬浮展开，绝不让面板和浮球一起消失
        wrapperRect = { left: 0, top: 640, right: 390, bottom: 720, width: 390, height: 80 };
        navRect = { left: 0, top: 640, right: 390, bottom: 720, width: 390, height: 80 };
        const orbClick = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-nav-container.collapsed'));
        assert.ok(orbClick);
        orbClick.fn({ stopPropagation() {} });
        assert.equal(app.state.isCollapsed, false);
        assert.equal(app.state.floatingOverlayActive, true, '锚点被底部输入框遮挡时，点击浮球必须自动升格为可视区悬浮展开');
        assert.equal(wrapperStyles.get('width'), '390px', '移动端悬浮展开宽度必须严格贴合 390px visualViewport');

        // 4. 极端小屏/弹出软键盘场景：wrapper 上方仅剩 88px（top=150, topSafeY=52），绝不应强行给 180px 顶出屏幕上方，而应向下展开
        wrapperRect = { left: 0, top: 150, right: 390, bottom: 230, width: 390, height: 80 };
        navRect = { left: 0, top: 150, right: 390, bottom: 230, width: 390, height: 80 };
        const navBtnClick = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-nav-btn'));
        assert.ok(navBtnClick);
        navBtnClick.fn.call({ __isNav: true }, { stopPropagation() {} });
        app.renderInterface(false);
        // 触发一次 switchTab（带 data-table）以刷新 computePanelAvailableBounds
        const tabClick = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-nav-btn'));
        tabClick.fn.call(mockNavDom, { stopPropagation() {} });
        // 直接切到「物品表」并检查 panel 方向与上限（因 mock attr 返回 obj，改由 renderInterface 校验）
        lsStore.set(STORAGE_KEYS.ACTIVE_TAB, JSON.stringify('物品表'));
        clearStorageCacheForTests();
        app.renderInterface(false);
        assert.equal(panelOpenDown, true, '上方空间不足时数据面板应自动向下展开，绝不顶出屏幕上沿');
        assert.ok(parseInt(panelStyles.get('max-height'), 10) <= 460, '面板 max-height 必须严格受限于真实可视剩余空间');

        app.dispose();
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        invalidateAllCaches({ keepSnapshots: false });
        resetKvStoreForTests();
    }
});

test('V14.95: GitHub+多CDN自动更新体系、刷新首帧零白边缓存、紧贴气泡/正文高亮与同列统一短文本气泡', async () => {
    // 1. 版本比较与多镜像并发择优（镜像1故障、镜像2陈旧、镜像3最新）
    assert.equal(compareVersionStrings('14.95', '14.94'), 1);
    assert.equal(compareVersionStrings('v14.95', '14.95'), 0);
    assert.equal(compareVersionStrings('14.94', '14.95'), -1);
    assert.equal(compareVersionStrings('14.100', '14.95'), 1);

    const sampleMirror = { name: 'jsDelivr', baseTemplate: 'https://cdn.jsdelivr.net/gh/PlayerAlex/acu-visualizer@{ref}/' };
    assert.equal(
        buildMirrorUrl(sampleMirror, 'v14.95', 'dist/acu-visualizer.js'),
        'https://cdn.jsdelivr.net/gh/PlayerAlex/acu-visualizer@v14.95/dist/acu-visualizer.js'
    );

    const mockFetch = async url => {
        if (url.includes('cdn.jsdelivr.net')) {
            throw new Error('network timeout');
        }
        if (url.includes('fastly.jsdelivr.net')) {
            return {
                ok: true,
                status: 200,
                async json() {
                    return { version: '14.94', tag: 'v14.94', sha256: 'old', changelog: 'old' };
                },
            };
        }
        return {
            ok: true,
            status: 200,
            async json() {
                return { version: '14.96', tag: 'v14.96', sha256: 'newsha', changelog: 'fresh' };
            },
        };
    };
    const manifestHit = await fetchRemoteVersionManifest({ fetchImpl: mockFetch, timeoutMs: 2000 });
    assert.equal(manifestHit.version, '14.96', '并发探测多镜像应优先返回最高版本清单');
    assert.equal(manifestHit.tag, 'v14.96');

    // 2. 端到端沙箱执行自动更新引导脚本：脚本 ID 一致、镜像1降级镜像2、按不可变 Tag 拉包并挂载运行时桥接
    const built = buildBundle();
    assert.equal(built.loaderJsonObj.id, built.scriptJsonObj.id, '自动更新引导包与离线包必须共享相同脚本 id');
    assert.equal(built.versionManifestObj.version, SCRIPT_VERSION);
    assert.equal(built.versionManifestObj.tag, `v${SCRIPT_VERSION}`);
    assert.equal(built.versionManifestObj.sha256, built.bundleSha256);

    let executedBundleRuns = 0;
    const fetchedUrls = [];
    const loaderSandbox = {
        console,
        setTimeout,
        clearTimeout,
        AbortController,
        URL,
        __mockExecuted() {
            executedBundleRuns++;
        },
        fetch: async url => {
            fetchedUrls.push(String(url));
            if (String(url).includes('cdn.jsdelivr.net')) {
                return { ok: false, status: 503, async text() { return 'err'; }, async json() { return {}; } };
            }
            if (String(url).includes('dist/version.json')) {
                const payload = JSON.stringify({ ...built.versionManifestObj, sha256: '' });
                return {
                    ok: true,
                    status: 200,
                    async text() { return payload; },
                    async json() { return JSON.parse(payload); },
                };
            }
            if (String(url).includes(`@v${SCRIPT_VERSION}/dist/acu-visualizer.js`)) {
                const fakeBundle = `/* __ACU_VISUALIZER_FRONTEND_INSTANCE__ ${'a'.repeat(21000)} */\nwindow.__mockExecuted();`;
                return {
                    ok: true,
                    status: 200,
                    async text() { return fakeBundle; },
                };
            }
            return { ok: false, status: 404, async text() { return ''; }, async json() { return {}; } };
        },
    };
    loaderSandbox.window = loaderSandbox;
    loaderSandbox.globalThis = loaderSandbox;
    loaderSandbox.document = {};
    loaderSandbox.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };

    vm.runInNewContext(built.loaderJsonObj.content, loaderSandbox, { filename: 'acu-loader.test.js' });
    // 等待异步引导拉取完成
    await new Promise(resolve => setTimeout(resolve, 60));
    assert.equal(executedBundleRuns, 1, '自动更新引导脚本应在镜像1失败后自动切换备用镜像并执行最新主体');
    assert.ok(
        fetchedUrls.some(u => u.includes(`@v${SCRIPT_VERSION}/dist/acu-visualizer.js`)),
        '下载主体应优先使用不可变版本 Tag URL 以避开 @main 缓存延迟'
    );
    assert.ok(loaderSandbox.__ACU_VISUALIZER_UPDATER__, '引导脚本必须注册全局 __ACU_VISUALIZER_UPDATER__ 运行时桥接');
    assert.equal(loaderSandbox.__ACU_VISUALIZER_UPDATER__.mode, 'auto-loader');

    // 3. 刷新首帧零白边：预设本机持久化选择器缓存后，即使此时 document.head 尚未插入任何数据库 <style>，首帧注入也应精准命中真实气泡选择器
    const prevWin = globalThis.window;
    const lsStore = new Map();
    lsStore.set(STORAGE_KEYS.DB_BUBBLE_SELECTORS, JSON.stringify({
        outer: ['.acu-toast-card'],
        dot: ['.acu-toast-card__dot'],
        pseudo: ['.acu-toast-card::before'],
    }));
    const injectedStyles = new Map();
    const mockDoc = {
        head: {
            querySelectorAll() { return []; },
            appendChild(el) { if (el?.id) injectedStyles.set(el.id, el); },
            lastElementChild: null,
        },
        body: { getAttribute() { return ''; } },
        getElementById(id) {
            return injectedStyles.get(id) || null;
        },
        createElement() {
            const el = {
                id: '',
                textContent: '',
                remove() { if (el.id) injectedStyles.delete(el.id); },
            };
            return el;
        },
        querySelectorAll() { return []; },
    };
    const mockWin = {
        document: mockDoc,
        localStorage: {
            getItem: k => (lsStore.has(k) ? lsStore.get(k) : null),
            setItem: (k, v) => lsStore.set(k, String(v)),
            removeItem: k => lsStore.delete(k),
        },
        getComputedStyle: () => ({ getPropertyValue: () => '' }),
    };
    globalThis.window = mockWin;
    resetHostCacheForTests();
    resetKvStoreForTests();
    try {
        injectDatabaseStyles({ ...DEFAULT_CONFIG, beautifyDb: true, theme: 'deep_space' });
        const dbCss = injectedStyles.get(STYLE_IDS.DB_BEAUTIFY)?.textContent || '';
        assert.ok(dbCss.includes('.acu-toast-card'), '刷新首帧必须预注入本机缓存的数据库气泡外框去白边选择器');
        assert.ok(dbCss.includes('.acu-toast-card__dot'), '刷新首帧必须预注入本机缓存的数据库圆点去光晕选择器');
        assert.ok(dbCss.includes('.acu-toast-card::before'), '刷新首帧必须预注入本机缓存的顶部高光伪元素隐藏选择器');
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        invalidateAllCaches({ keepSnapshots: false });
        resetKvStoreForTests();
    }

    // 4. 卡片更新高亮重做：胶囊自身高优先级变色发光、纯文本用 .acu-hl-inline 紧贴不吞左侧标签、标题用 .acu-title-inner 居中紧贴
    const mainCss = buildMainStylesText();
    const neutralBadgeIdx = mainCss.indexOf('.acu-badge-neutral {');
    const hlBadgeOverrideIdx = mainCss.indexOf('.acu-highlight-changed .acu-badge-neutral');
    assert.ok(neutralBadgeIdx > 0 && hlBadgeOverrideIdx > neutralBadgeIdx, '高亮胶囊规则必须排在 .acu-badge-neutral 之后以胜出级联');
    assert.ok(
        mainCss.includes('.acu-card-value.acu-highlight-changed') && mainCss.includes('background-color: transparent !important;'),
        '卡片值容器不应铺满大块青色矩形底色'
    );
    assert.ok(
        mainCss.includes('.acu-hl-inline') && mainCss.includes('box-decoration-break: clone;'),
        '纯文本值应通过 .acu-hl-inline 紧贴文字高亮且支持多行断行'
    );

    const { tablesByName: statusTables } = processJsonData({
        mate: { type: 'chatSheets', version: 2 },
        sheet_status: {
            uid: 'sheet_status',
            name: '全局状态表',
            orderNo: 0,
            content: [
                ['row_id', '标识', '当前详细地点', '上轮场景时间', '经过的时间', '当前天气'],
                ['1', '全局状态', '偏院客房', '纪元127年10月12日 19:20', '25分', '小雨'],
            ],
        },
    });
    const statusTbl = statusTables['全局状态表'];
    const hlDiffMap = new Set([
        `${statusTbl.key}::cell::1::1`,
        `${statusTbl.key}::cell::1::2`,
        `${statusTbl.key}::cell::1::3`,
        `${statusTbl.key}::cell::1::4`,
        `${statusTbl.key}::cell::1::5`,
    ]);
    const hlHtml = renderTablePanelHtml(
        statusTbl,
        {
            regularTables: statusTables,
            searchTerm: '',
            currentPage: 1,
            diffMap: hlDiffMap,
            pendingDeletes: new Set(),
            multiSelectMode: false,
        },
        { ...DEFAULT_CONFIG, highlightNew: true, diceDisplayCompat: true }
    );
    assert.ok(hlHtml.includes('<span class="acu-title-inner">全局状态</span>'), '卡片标题应使用 .acu-title-inner 包裹以实现紧贴高亮');
    assert.ok(
        hlHtml.includes('<div class="acu-card-value acu-highlight-changed"><span class="acu-badge acu-badge-neutral">小雨</span></div>'),
        '气泡值应保留为 .acu-card-value 直接子元素以保持 1px Flex 对齐与胶囊自身高亮'
    );
    assert.ok(
        hlHtml.includes('<div class="acu-card-value acu-highlight-changed"><span class="acu-hl-inline">纪元127年10月12日 19:20</span></div>'),
        '纯文本值应使用 .acu-hl-inline 包裹，绝不吞没左侧标签'
    );

    // 5. 「同列气泡统一优化」开关（启用 / 禁用）：彻底消除同列一边有气泡一边没有气泡
    assert.equal(isDiceUnifiedBadgeEnabled(DEFAULT_CONFIG), true, '默认应启用同列气泡统一优化');
    assert.equal(isDiceUnifiedBadgeEnabled({ ...DEFAULT_CONFIG, diceUnifiedBadge: false }), false);
    assert.equal(isConciseShortBadgeCandidate('已焚毁'), true);
    assert.equal(isConciseShortBadgeCandidate('脱落在床榻边地板'), true);
    assert.equal(isConciseShortBadgeCandidate('洗得发硬的粗麻套衫，领口磨毛'), false);
    assert.equal(isConciseShortBadgeCandidate('纪元127年10月12日 19:20'), false);

    const { tablesByName: outfitTables } = processJsonData({
        mate: { type: 'chatSheets', version: 2 },
        sheet_outfit: {
            uid: 'sheet_outfit',
            name: '装扮表',
            orderNo: 0,
            content: [
                ['row_id', '名称', '类型', '当前状态', '外观描述', '年龄'],
                ['1', '粗麻奴隶套衫', '特殊装扮', '已焚毁', '洗得发硬的粗麻套衫，领口磨毛，沾满灰土麦屑', '约55岁'],
                ['2', '浅米色棉布睡裙', '居家服', '脱落在床榻边地板', '简朴', '26'],
            ],
        },
    });
    const outfitTbl = outfitTables['装扮表'];
    const outfitState = {
        regularTables: outfitTables,
        searchTerm: '',
        currentPage: 1,
        diffMap: new Set(),
        pendingDeletes: new Set(),
        multiSelectMode: false,
    };

    const eligibleMap = computeTableBadgeEligibleCols(outfitTbl, { ...DEFAULT_CONFIG, diceUnifiedBadge: true, diceNumericBadge: false });
    assert.equal(eligibleMap.get(2), true, '类型列全部为简洁短语，整列应统一套气泡');
    assert.equal(eligibleMap.get(3), true, '当前状态列（已焚毁 / 脱落在床榻边地板）均为简洁短语，整列应统一套气泡');
    assert.equal(eligibleMap.get(4), false, '外观描述列含长叙述句，整列（含“简朴”）应统一为纯文本');
    assert.equal(eligibleMap.get(5), false, '关闭数值气泡时，纯数字(26)与文字(约55岁)混排的列应统一纯文本，绝不一侧有气泡一侧无气泡');

    const unifiedHtml = renderTablePanelHtml(outfitTbl, outfitState, { ...DEFAULT_CONFIG, diceUnifiedBadge: true, diceNumericBadge: false });
    assert.ok(unifiedHtml.includes('<span class="acu-badge acu-badge-neutral">已焚毁</span>'));
    assert.ok(
        unifiedHtml.includes('<span class="acu-badge acu-badge-neutral">脱落在床榻边地板</span>'),
        '启用同列气泡统一优化后，同列“脱落在床榻边地板”必须与“已焚毁”一致套气泡，不再割裂'
    );
    assert.equal(
        unifiedHtml.includes('<span class="acu-badge acu-badge-neutral">简朴</span>'),
        false,
        '启用同列气泡统一优化后，长文描述列里的短词“简朴”应与同列长文保持一致纯文本'
    );
    assert.equal(
        unifiedHtml.includes('<span class="acu-badge acu-badge-neutral">约55岁</span>'),
        false,
        '关闭数值气泡时，年龄列“约55岁”不应在“26”无气泡的情况下单独挂气泡'
    );

    const unifiedWithNumericHtml = renderTablePanelHtml(outfitTbl, outfitState, { ...DEFAULT_CONFIG, diceUnifiedBadge: true, diceNumericBadge: true });
    assert.ok(
        unifiedWithNumericHtml.includes('<span class="acu-badge acu-badge-neutral">约55岁</span>')
        && unifiedWithNumericHtml.includes('<span class="acu-badge acu-badge-neutral">26</span>'),
        '同时开启数值气泡徽章与同列气泡统一优化后，年龄列“约55岁”与“26”应统一套气泡'
    );

    const disabledUnifiedHtml = renderTablePanelHtml(outfitTbl, outfitState, { ...DEFAULT_CONFIG, diceUnifiedBadge: false });
    assert.ok(disabledUnifiedHtml.includes('<span class="acu-badge acu-badge-neutral">已焚毁</span>'));
    assert.equal(disabledUnifiedHtml.includes('<span class="acu-badge acu-badge-neutral">脱落在床榻边地板</span>'), false, '禁用同列气泡统一优化后回退原版 ≤6 字规则');
    assert.ok(disabledUnifiedHtml.includes('<span class="acu-badge acu-badge-neutral">简朴</span>'));

    // 6. 设置弹窗必须包含「检查与自动更新」入口以及简洁的「同列气泡统一优化（启用/禁用）」子选项
    const modalSrc = fs.readFileSync(path.resolve(__dirname, '../src/modals.js'), 'utf8');
    assert.ok(modalSrc.includes("renderSettingLink('cfg-open-auto-update'"), '设置→工具维护必须内置「检查与自动更新」入口');
    assert.ok(
        modalSrc.includes("id: 'row-dice-unified-badge'") && modalSrc.includes("'cfg-dice-unified-badge'"),
        '设置→兼容选项必须内置简洁的「同列气泡统一优化」启用/禁用子选项'
    );
});

test('V14.97: 根治 NoticeBubble.vue is-anchored 白边与圆点光环 + 0ms 同步预注入 + 全新设置页视觉重构', () => {
    // 1. NoticeBubble.vue 真实选择器精准直击、防非法动态选择器连坐丢弃 & 严防 :not([class*="-anchor"]) 误排回归
    const dbCss = buildDatabaseThemeCss(
        { ...DEFAULT_CONFIG, dbTheme: 'default-dark', syncDbPopup: true },
        ['.bad-broken-sel(unclosed', '.valid-extra-bubble'],
        ['.bad-dot[unclosed', '.valid-extra-dot']
    );
    assert.equal(
        dbCss.includes(':not([class*="-anchor"])'),
        false,
        '绝不可再使用 :not([class*="-anchor"])，否则会误杀数据库 NoticeBubble.vue 的 .acu-notice-bubble.is-anchored'
    );
    assert.equal(dbCss.includes('bad-broken-sel'), false, '非法括号未闭合的动态选择器必须被过滤，绝不可污染 CSS 规则块');
    assert.equal(dbCss.includes('bad-dot['), false, '非法方括号未闭合的圆点选择器必须被过滤');
    assert.ok(dbCss.includes('html body .acu-notice-bubble.acu-notice-bubble.acu-notice-bubble'), '必须使用独立 (0,3,2) 高优先级规则块直击 NoticeBubble.vue');
    assert.ok(dbCss.includes('html body .acu-notice-bubble.is-anchored'), '必须精准覆写贴桌宠态 .acu-notice-bubble.is-anchored');
    assert.ok(dbCss.includes('html body .acu-desk-pet-layer .acu-notice-bubble'), '必须精准覆写 .acu-desk-pet-layer 内的通知气泡');
    assert.ok(dbCss.includes('html body .acu-notice-bubble.acu-notice-bubble .acu-notice-bubble__heading::before'), '必须精准抹除 .acu-notice-bubble__heading::before 状态色点光环');
    assert.ok(dbCss.includes('html body .acu-notice-bubble.acu-notice-bubble .acu-notice-bubble__tail'), '必须同步 .acu-notice-bubble__tail 指向箭头的底色与边框');
    // 确认真实 .acu-notice-bubble 专属规则块与动态选择器规则块完全分离（中间已闭合 }）
    const dedicatedStart = dbCss.indexOf('html body .acu-notice-bubble.acu-notice-bubble.acu-notice-bubble');
    const dedicatedEnd = dbCss.indexOf('}', dedicatedStart);
    const extraSelIdx = dbCss.indexOf('.valid-extra-bubble');
    assert.ok(dedicatedStart > 0 && dedicatedEnd > dedicatedStart && extraSelIdx > dedicatedEnd, 'NoticeBubble.vue 专属去白边规则块必须与动态抓取规则块物理隔离');

    // 2. 0ms 预注入缓存持久化与自动更新引导脚本首行同步挂载验证
    const built = buildBundle();
    assert.ok(
        built.loaderJs.includes(STORAGE_KEYS.DB_BEAUTIFY_PRELOAD)
        && built.loaderJs.indexOf('preloadDbBubbleCssNow') < built.loaderJs.indexOf('void boot()'),
        '自动更新引导包必须在异步 boot()/IndexedDB 之前 0ms 同步预注入数据库去白边样式'
    );

    const prevWin = globalThis.window;
    const lsStore = new Map();
    const injectedStyles = new Map();
    const mockDoc = {
        head: {
            querySelectorAll() { return []; },
            appendChild(el) {
                if (el?.id) injectedStyles.set(el.id, el);
                mockDoc.head.lastElementChild = el;
            },
            lastElementChild: null,
        },
        body: { getAttribute() { return ''; } },
        getElementById(id) { return injectedStyles.get(id) || null; },
        createElement() {
            const el = {
                id: '',
                textContent: '',
                remove() { if (el.id) injectedStyles.delete(el.id); },
            };
            return el;
        },
        querySelectorAll() { return []; },
    };
    globalThis.window = {
        document: mockDoc,
        localStorage: {
            getItem: k => (lsStore.has(k) ? lsStore.get(k) : null),
            setItem: (k, v) => lsStore.set(k, String(v)),
            removeItem: k => lsStore.delete(k),
        },
        getComputedStyle: () => ({ getPropertyValue: () => '' }),
    };
    resetHostCacheForTests();
    resetKvStoreForTests();
    try {
        injectDatabaseStyles({ ...DEFAULT_CONFIG, dbTheme: 'default-dark', syncDbPopup: true });
        assert.ok(lsStore.get(STORAGE_KEYS.DB_BEAUTIFY_PRELOAD)?.includes('.acu-notice-bubble.is-anchored'), '应持久化去白边预加载样式供刷新第 0ms 注入');
        // 模拟 F5 刷新后清空 head，立即调用 0ms 预注入
        injectedStyles.clear();
        mockDoc.head.lastElementChild = null;
        assert.equal(preloadDatabaseStylesFromCache(), true, 'F5 刷新第 0ms 预注入应成功');
        assert.ok(
            injectedStyles.get(STYLE_IDS.DB_BEAUTIFY)?.textContent.includes('.acu-notice-bubble__heading::before'),
            '预注入样式必须完整包含去白边与去圆点光环规则'
        );
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        invalidateAllCaches({ keepSnapshots: false });
        resetKvStoreForTests();
    }

    // 3. 设置页极简重构结构与样式校验（桌面单顶栏防重叠、36x20 精致开关、行内主题色球、高清下拉箭头与无套娃子面板）
    const mainCss = buildMainStylesText();
    assert.ok(mainCss.includes('button.acu-setting-switch') && mainCss.includes('.acu-switch-thumb'), '设置页应升级为现代胶囊拨动开关');
    assert.ok(mainCss.includes('.acu-theme-live-orb'), '背景主题行应具备紧凑的实时双色预览圆点');
    assert.ok(mainCss.includes('background-size: 12px 12px !important;'), '下拉箭头 SVG 必须显式指定 12px 尺寸，防止被宿主压缩成小点');
    assert.ok(mainCss.includes('backdrop-filter: blur(6px);'), '设置遮罩应具备柔和背景毛玻璃质感');

    const modalSrc = fs.readFileSync(path.resolve(__dirname, '../src/modals.js'), 'utf8');
    assert.ok(modalSrc.includes('function renderSwitch(') && modalSrc.includes('acu-theme-live-orb') && !modalSrc.includes('acu-theme-quick-strip'));

    // 4. V14.99: 悬浮球与悬浮展开态 z-index 必须严格低于设置弹窗 (.acu-edit-overlay: 31010)，绝不遮挡设置页
    const expandedZMatch = mainCss.match(/\.acu-floating-expanded\s*\{[^}]*z-index:\s*(\d+)/);
    const orbZMatch = mainCss.match(/\.acu-floating-collapsed\s*\{[^}]*z-index:\s*(\d+)/);
    const overlayZMatch = mainCss.match(/\.acu-edit-overlay[\s\S]*?z-index:\s*(\d+)/);
    assert.ok(expandedZMatch && orbZMatch && overlayZMatch);
    assert.ok(Number(expandedZMatch[1]) < Number(overlayZMatch[1]), '悬浮展开导航栏 z-index 必须低于设置/编辑弹窗遮罩');
    assert.ok(Number(orbZMatch[1]) < Number(overlayZMatch[1]), '悬浮球 z-index 必须低于设置/编辑弹窗遮罩');

    // 5. V15.00: 浮球内联 z-index 不得写死 31020，展开时优先把 #chat 滚到最底并留在聊天流底部（不浮盖正文）
    const appSrc = fs.readFileSync(path.resolve(__dirname, '../src/app.js'), 'utf8');
    assert.equal(appSrc.includes("'z-index', '31020'"), false, '悬浮球内联 z-index 不应高于设置弹窗');
    assert.ok(appSrc.includes('chatEl.scrollTop = chatEl.scrollHeight;') && appSrc.includes('isCompletelyBuried'), '悬浮球展开应滚到最底并保持在聊天最底下，仅整块不可见时兜底悬浮');
});

test('V15.01: 一键即时删行（取消二次同意）、手动删除自动记入审核并支持无幽灵恢复与审核内直接删行', async () => {
    const prevWin = globalThis.window;
    const localMap = new Map();
    const mockStorage = {
        getItem: k => (localMap.has(k) ? localMap.get(k) : null),
        setItem: (k, v) => localMap.set(k, String(v)),
        removeItem: k => localMap.delete(k),
    };
    const appended = [];
    const clickMap = new Map();
    const delegatedHandlers = [];
    const createdStyles = new Map();
    const toasts = [];
    const mockHead = {
        lastElementChild: null,
        appendChild(el) { createdStyles.set(el.id, el); this.lastElementChild = el; return el; },
    };
    const mockDoc = {
        head: mockHead,
        body: {},
        getElementById: id => createdStyles.get(id) || null,
        createElement: tag => ({
            tagName: tag.toUpperCase(),
            id: '',
            textContent: '',
            style: {},
            remove() { createdStyles.delete(this.id); },
        }),
        querySelector: () => null,
        querySelectorAll: () => [],
    };
    const makeStubJq = htmlOrSel => {
        const str = typeof htmlOrSel === 'string' ? htmlOrSel : '';
        const obj = {
            htmlStr: str,
            length: 1,
            0: {
                style: { setProperty() {}, removeProperty() {} },
                getBoundingClientRect: () => ({ top: 680, bottom: 760, left: 0, right: 900, width: 900, height: 80 }),
            },
            append(...children) { appended.push(...children); return this; },
            before() { return this; },
            remove() { return this; },
            find(sel) {
                if (typeof sel === 'string' && (sel.startsWith('#acu-fe-act-') || sel.startsWith('#acu-ce-'))) {
                    return {
                        on(ev, fn) { if (ev === 'click') clickMap.set(sel, fn); return this; },
                        length: 1,
                    };
                }
                return obj;
            },
            on(ev, selOrFn, maybeFn) {
                if (typeof selOrFn === 'string' && typeof maybeFn === 'function') {
                    delegatedHandlers.push({ ev, sel: selOrFn, fn: maybeFn });
                }
                return this;
            },
            off() { return this; },
            css() { return this; },
            attr(k, v) {
                if (v !== undefined) return this;
                if (htmlOrSel && typeof htmlOrSel === 'object' && htmlOrSel.attrs && k in htmlOrSel.attrs) {
                    return htmlOrSel.attrs[k];
                }
                return '';
            },
            html(v) { return v !== undefined ? this : ''; },
            text(v) { return v !== undefined ? this : ''; },
            val(v) { return v !== undefined ? this : ''; },
            prop(k, v) { return v !== undefined ? this : false; },
            addClass() { return this; },
            removeClass() { return this; },
            toggleClass() { return this; },
            hasClass() { return false; },
            not() { return obj; },
            filter() { return obj; },
            parent() { return obj; },
            children() { return { last: () => obj }; },
            closest() { return { length: 0 }; },
            each() { return this; },
            scrollTop() { return 0; },
            outerWidth() { return 170; },
            outerHeight() { return 240; },
            width() { return 1280; },
            height() { return 800; },
        };
        return obj;
    };

    const initialRaw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_items: {
            uid: 'sheet_items',
            name: '物品表',
            orderNo: 0,
            content: [
                ['row_id', '物品名称', '数量'],
                ['r1', '旧怀表', '1'],
                ['r2', '干粮', '3'],
                ['r3', '火折子', '2'],
            ],
        },
    };
    // 与真实数据库一致：liveRaw 为内存运行时，savedRaw 为聊天记录；刷新时以聊天记录回放覆盖运行时
    let liveRaw = JSON.parse(JSON.stringify(initialRaw));
    let savedRaw = JSON.parse(JSON.stringify(initialRaw));
    let ignoreDeletes = false;
    const persistUnlessSkipped = payload => {
        if (!payload?.skipChatSave) savedRaw = JSON.parse(JSON.stringify(liveRaw));
    };
    let nextRowId = 100;
    const apiLog = [];

    const mockWin = {
        innerWidth: 1280,
        innerHeight: 800,
        document: mockDoc,
        jQuery: arg => makeStubJq(arg),
        localStorage: mockStorage,
        toastr: {
            success: m => toasts.push({ type: 'success', m }),
            info: m => toasts.push({ type: 'info', m }),
            warning: m => toasts.push({ type: 'warning', m }),
            error: m => toasts.push({ type: 'error', m }),
        },
        AutoCardUpdaterAPI: {
            exportTableAsJson: () => JSON.parse(JSON.stringify(liveRaw)),
            getTableHistoryContext: () => ({ chatId: 'chat_del_v1501', characterId: 'ch_del', groupId: '', isolationKey: 'iso_del' }),
            deleteRow: async payload => {
                const { tableName, rowIndex } = payload || {};
                apiLog.push({ op: 'deleteRow', tableName, rowIndex });
                const sheet = Object.values(liveRaw).find(s => s && s.name === tableName);
                if (!sheet || !Array.isArray(sheet.content)) return false;
                if (!Number.isInteger(rowIndex) || rowIndex <= 0 || rowIndex >= sheet.content.length) return false;
                if (ignoreDeletes) return true;
                sheet.content.splice(rowIndex, 1);
                persistUnlessSkipped(payload);
                return true;
            },
            insertRow: async payload => {
                const { tableName, data } = payload || {};
                apiLog.push({ op: 'insertRow', tableName, data });
                const sheet = Object.values(liveRaw).find(s => s && s.name === tableName);
                if (!sheet || !Array.isArray(sheet.content)) return 0;
                const headers = sheet.content[0];
                const newRow = headers.map((h, i) => (i === 0 ? `r${++nextRowId}` : (data?.[h] ?? '')));
                sheet.content.push(newRow);
                persistUnlessSkipped(payload);
                return sheet.content.length - 1;
            },
            refreshDataAndWorldbook: async () => {
                apiLog.push({ op: 'refreshDataAndWorldbook' });
                liveRaw = JSON.parse(JSON.stringify(savedRaw));
                return true;
            },
        },
        addEventListener() {},
        removeEventListener() {},
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
    };
    mockWin.parent = mockWin;
    mockWin.top = mockWin;
    globalThis.window = mockWin;
    resetHostCacheForTests();
    clearStorageCacheForTests();
    resetKvStoreForTests();

    try {
        const { tablesByName } = processJsonData(liveRaw, null);
        const tbl = tablesByName['物品表'];

        // 1. 单元格上下文菜单点击「删除整行」立即触发 deleteRowImmediately，无「取消删除 / 待删除」二次确认分支
        let immediateDelCall = null;
        showCellContextMenu(
            { clientX: 90, clientY: 90 },
            null,
            {
                table: tbl,
                row: tbl.rows[0],
                colIdx: 1,
                state: { pendingDeletes: new Map() },
                actions: {
                    deleteRowImmediately: async (sKey, tName, rowId) => {
                        immediateDelCall = { sKey, tName, rowId };
                    },
                    refresh: () => {},
                },
            }
        );
        const menuNode = appended.find(n => typeof n.htmlStr === 'string' && n.htmlStr.includes('acu-cell-menu'));
        assert.ok(menuNode && menuNode.htmlStr.includes('删除整行') && !menuNode.htmlStr.includes('取消删除'), '右键菜单应直接提供一键「删除整行」而非两段式取消删除');
        await clickMap.get('#acu-fe-act-delete')();
        assert.deepEqual(immediateDelCall, { sKey: 'sheet_items', tName: '物品表', rowId: 'r1' }, '点击「删除整行」必须一步直接执行删除，无需二次同意');

        // 2. 多选模式提供独立 #acu-btn-delete-selected 一键批量删除按钮，绝不劫持 #acu-btn-refresh
        const multiHtml = renderTablePanelHtml(
            tbl,
            {
                currentPage: 1,
                searchTerm: '',
                diffMap: new Set(),
                pendingDeletes: new Map([['sheet_items::r2', { sheetKey: 'sheet_items', tableName: '物品表', rowId: 'r2' }]]),
                isMultiSelectMode: true,
                regularTables: tablesByName,
            },
            DEFAULT_CONFIG
        );
        assert.ok(multiHtml.includes('id="acu-btn-delete-selected"') && multiHtml.includes('acu-del-count'), '多选模式必须渲染独立的「删除所选」垃圾桶按钮与数量角标');
        assert.ok(multiHtml.includes('id="acu-btn-refresh"') && !multiHtml.includes('acu-save-mode'), '刷新按钮不再被劫持为保存删除确认键');
        assert.ok(multiHtml.includes('>已选<') && !multiHtml.includes('>待删除<'), '多选卡片角标应显示「已选」而非旧版「待删除」');

        // 3. 审核面板 UI：修改项提供 .acu-action-delete-row 直接删行按钮，已删除项提供查看/恢复/接受按钮
        const sampleChanges = [
            {
                id: 'mod::sheet_items::r1::2',
                type: 'cell_modified',
                sheetKey: 'sheet_items',
                tableName: '物品表',
                rowId: 'r1',
                colIdx: 2,
                header: '数量',
                title: '旧怀表',
                oldValue: '1',
                newValue: '5',
            },
            {
                id: 'del::sheet_items::r2',
                type: 'row_deleted',
                sheetKey: 'sheet_items',
                tableName: '物品表',
                rowId: 'r2',
                title: '干粮',
                rowObj: { 物品名称: '干粮', 数量: '3' },
                fields: [{ colIdx: 1, header: '物品名称', value: '干粮' }, { colIdx: 2, header: '数量', value: '3' }],
            },
        ];
        const reviewHtml = renderChangesPanelHtml(sampleChanges, { layout: 'horizontal' });
        assert.ok(reviewHtml.includes('acu-action-delete-row'), '审核面板的修改条目应支持直接点击垃圾桶按钮删除此行');
        assert.ok(reviewHtml.includes('acu-action-view-deleted') && reviewHtml.includes('acu-action-restore'), '审核面板的 [删] 条目应支持查看详情、恢复与接受删除');

        // 4. E2E：在审核中直接删除一行 -> 立即调用 deleteRow 且在审核中记录为 [删] -> 点击恢复后自动校准新 row_id（零幽灵差异）
        const app = createVisualizerApp();
        app.mount();
        // 模拟 r1 数值被 AI 修改，产生 1 条 [更] 审核记录
        liveRaw.sheet_items.content[1][2] = '9';
        savedRaw = JSON.parse(JSON.stringify(liveRaw));
        app.renderInterface(true);
        assert.equal(app.state.changesList.length, 1);
        assert.equal(app.state.changesList[0].type, 'cell_modified');
        const modChangeId = app.state.changesList[0].id;

        // 4a. 在审核中直接点击 .acu-action-delete-row 删除 r1（一步到位无需二次同意）
        const swipeHandler = delegatedHandlers.find(h => h.ev.includes('swiped-left') && h.ev.includes('swiped-right'));
        let swipeStopped = false;
        swipeHandler.fn({ stopPropagation() { swipeStopped = true; } });
        assert.ok(swipeStopped, '面板内横滑不得传到酒馆，否则会切换或重新生成回复');
        const delInReviewHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-action-delete-row'));
        assert.ok(delInReviewHandler, '必须注册审核面板 .acu-action-delete-row 点击处理器');
        await delInReviewHandler.fn.call({ attrs: { 'data-change-ids': modChangeId } }, { stopPropagation() {} });
        assert.equal(liveRaw.sheet_items.content.length, 3, '数据库应立即删除该行（表头 + 剩余2行）');
        assert.ok(apiLog.some(x => x.op === 'deleteRow' && x.tableName === '物品表' && x.rowIndex === 1));
        assert.equal(app.state.changesList.length, 1, '删除后该行应在审核面板中保留为 1 条 [删] 记录');
        assert.equal(app.state.changesList[0].type, 'row_deleted', '删除记录类型应为 row_deleted');
        assert.equal(app.state.changesList[0].title, '旧怀表');
        const delChangeId = app.state.changesList[0].id;

        // 4b. 点击 [删] 条目应弹出只读原快照详情并带恢复/接受按钮
        const viewDelHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-action-view-deleted'));
        assert.ok(viewDelHandler, '必须注册 .acu-action-view-deleted 查看已删内容处理器');
        viewDelHandler.fn.call({ attrs: { 'data-change-ids': delChangeId } }, { stopPropagation() {} });
        const delModalNode = [...appended].reverse().find(n => typeof n.htmlStr === 'string' && n.htmlStr.includes('acu-change-edit-overlay'));
        assert.ok(
            delModalNode && delModalNode.htmlStr.includes('已删除的原记录内容') && delModalNode.htmlStr.includes('acu-ce-restore-del'),
            '查看已删除条目应展示原记录字段快照与一键「恢复此行」按钮'
        );

        // 4c. 在审核中点击 .acu-action-restore 恢复此行 -> 恢复回数据库且基线新 row_id 自动对齐，审核清空无幽灵 [删]+[新]
        const restoreHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('.acu-action-restore'));
        assert.ok(restoreHandler, '必须注册审核面板 .acu-action-restore 处理器');
        await restoreHandler.fn.call({ attrs: { 'data-change-ids': delChangeId } }, { stopPropagation() {} });
        assert.equal(liveRaw.sheet_items.content.length, 4, '恢复后数据库应重新包含该记录');
        assert.equal(app.state.changesList.length, 0, '恢复已删除行后必须同步校准新 row_id 进基线，杜绝残留 [删]+[新] 幽灵条目');

        // 4d. 多选点击 #acu-btn-delete-selected 立即批量删除并自动记入审核（不再需要点刷新键确认）
        app.state.isMultiSelectMode = true;
        app.state.pendingDeletes.set('sheet_items::r2', { sheetKey: 'sheet_items', tableName: '物品表', rowId: 'r2' });
        const batchDelHandler = delegatedHandlers.find(h => h.ev.startsWith('click') && h.sel.includes('#acu-btn-delete-selected'));
        assert.ok(batchDelHandler, '必须注册多选模式独立批量删除按钮 #acu-btn-delete-selected');
        await batchDelHandler.fn.call({}, { stopPropagation() {} });
        assert.equal(liveRaw.sheet_items.content.length, 3, '多选点击「删除所选」应一步完成删除');
        assert.equal(app.state.isMultiSelectMode, false, '多选删除后自动退出多选模式');
        assert.equal(app.state.changesList.length, 1, '多选删除记录同样记入审核面板');
        assert.equal(app.state.changesList[0].type, 'row_deleted');
        assert.equal(app.state.changesList[0].title, '干粮');
        assert.equal(savedRaw.sheet_items.content.some(r => r[0] === 'r2'), false, '删除必须写入聊天记录，刷新后不得复活');

        // 4e. 数据库声称成功但行仍在时，不得提示「已删除」
        ignoreDeletes = true;
        toasts.length = 0;
        app.state.isMultiSelectMode = true;
        app.state.pendingDeletes.set('sheet_items::r3', { sheetKey: 'sheet_items', tableName: '物品表', rowId: 'r3' });
        await batchDelHandler.fn.call({}, { stopPropagation() {} });
        assert.equal(toasts.some(t => t.type === 'success'), false, '行仍存在时不得提示删除成功');
        assert.ok(toasts.some(t => t.type === 'error' && t.m.includes('仍在')), '行仍存在时应如实报错');

        app.dispose();
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
        resetKvStoreForTests();
    }
});

test('V15.02: 同列气泡统一优化按列用途判断（自由文本列始终纯文本，标签列与短值列才套气泡）', () => {
    for (const h of ['一句话介绍', '身份', '外貌特征', '穿着打扮', '当前详细地点', '次要地区', '状态与位置', '状态描述', '相关时间', '相处进展']) {
        assert.equal(getBadgeColumnKind(h), 'text', `${h} 应为自由文本列`);
    }
    for (const h of ['类型', '地点类型', '地点状态', '当前状态', '在场状态', '重要程度', '熟练度', '当前立场', '性别', '内容类型（选填）']) {
        assert.equal(getBadgeColumnKind(h), 'label', `${h} 应为标签列`);
    }
    assert.equal(getBadgeColumnKind('当前天气'), 'auto');

    const { tablesByName } = processJsonData({
        mate: { type: 'chatSheets', version: 2 },
        sheet_npc: {
            uid: 'sheet_npc',
            name: '重要角色表',
            orderNo: 0,
            content: [
                ['row_id', '姓名', '一句话介绍', '在场状态', '当前状态', '口味', '好感', '标签'],
                ['1', '赵师傅', '城东修理厂老板', '在场', '待处理', '清淡', '85', '剑术;骑术'],
                ['2', '何敏', '班主任', '离场', '已经超过八个字的状态', '偏爱街角面馆', '90,[0,100] 信赖', '木工'],
            ],
        },
    });
    const table = tablesByName['重要角色表'];
    const config = { ...DEFAULT_CONFIG, diceUnifiedBadge: true, diceNumericBadge: true };
    const cols = computeTableBadgeEligibleCols(table, config);
    assert.equal(cols.get(2), false, '介绍列即使全部很短也不套气泡');
    assert.equal(cols.get(3), true, '状态列应套气泡');
    assert.equal(cols.get(4), false, '标签列有一项超过 8 字时整列纯文本');
    assert.equal(cols.get(5), true, '普通列全部不超过 6 字时套气泡');
    assert.equal(cols.get(6), true, '数字与复合数值混排时统一套气泡');
    assert.equal(cols.get(7), true, '分号短标签与单个短词混排时统一套气泡');

    const render = (rawHeaderName, cell, cfg) => renderDiceCellContent({ rawHeaderName, cell, config: cfg }).contentHtml;
    assert.equal(render('一句话介绍', '班主任', config), '班主任', '未传列统计时介绍列也保持纯文本');
    assert.equal(render('一句话介绍', '学生;班长', config).includes('acu-badge'), false, '介绍列不拆成短标签');
    assert.ok(render('一句话介绍', '班主任', { ...config, diceUnifiedBadge: false }).includes('acu-badge'), '关闭开关后保留原版 6 字规则');
});

test('V15.03: 对话记录按人名与台词分两列显示（换行与旧分号格式均支持，非对话保持原样）', () => {
    const quoteA = '「建议先做检查，大概……还要半天。」';
    const quoteB = '「行，我去打电话；你先坐着」';
    const expected = [{ name: '白辞', quote: quoteA }, { name: '白海丰', quote: quoteB }];
    assert.deepEqual(parseDialogueLines(`白辞：${quoteA}\n白海丰：${quoteB}`), expected);
    assert.deepEqual(parseDialogueLines(`白辞：${quoteA}\n白海丰：${quoteB}`), expected, '字面 \n 也应换行');
    assert.deepEqual(parseDialogueLines(`白辞：${quoteA}；白海丰：${quoteB}`), expected, '旧分号格式也应拆开，台词内的分号不拆');
    assert.deepEqual(parseDialogueLines('暂无'), []);
    assert.deepEqual(parseDialogueLines(`白辞：${quoteA}\n两人随后离开。`), [], '混有叙述句时按普通文本显示');

    const cell = [`<b>：${quoteA}`, `白海丰：${quoteB}`].join('\n');
    const render = config => renderDiceCellContent({ rawHeaderName: '重要对话', cell, config });
    assert.equal(DEFAULT_CONFIG.specDialogueAlign, false, '默认关闭');
    assert.equal(render(DEFAULT_CONFIG).contentHtml.includes('acu-dialogue'), false, '默认按原样显示');
    for (const diceDisplayCompat of [true, false]) {
        const rendered = render({ ...DEFAULT_CONFIG, diceDisplayCompat, specDialogueAlign: true });
        assert.equal(rendered.isRichBlock, true);
        assert.equal(rendered.hideLabel, false);
        assert.equal((rendered.contentHtml.match(/acu-dialogue-name/g) || []).length, 2, '不受骰子兼容开关影响');
        assert.ok(rendered.contentHtml.includes('&lt;b&gt;'), '人名必须转义');
    }
    const modalSrc = fs.readFileSync(path.resolve(__dirname, '../src/modals.js'), 'utf8');
    const switchIdx = modalSrc.indexOf("id: 'row-spec-dialogue-align'");
    assert.ok(
        switchIdx > modalSrc.indexOf('        specialize: [') && switchIdx < modalSrc.indexOf('        compat: ['),
        '开关应位于表格特化页'
    );
});

test('V15.05: 批量改单元格按行合并写入，整行被拒时退回逐格', async () => {
    const calls = [];
    let rejectRow = false;
    const api = {
        updateRow: async o => { calls.push(['row', o.rowIndex, o.data, o]); return !rejectRow; },
        updateCell: async o => { calls.push(['cell', o.rowIndex, o.colIdentifier, o]); return o.colIdentifier !== '数量'; },
    };
    const mk = (dataRowIdx, contentColIdx, headerName, newValue) => ({ tableName: '物品表', dataRowIdx, contentColIdx, headerName, newValue });
    const edits = [mk(0, 1, '名称', 'a'), mk(1, 1, '名称', 'c'), mk(0, 2, '数量', 'b')];

    const merged = await crudService.updateCellsBatch(api, edits);
    assert.deepEqual(calls.map(c => c.slice(0, 3)), [['row', 1, { 名称: 'a', 数量: 'b' }], ['cell', 2, '名称']], '同一行多格应只写一次');
    assert.ok(calls.every(c => c[3].skipNotify && c[3].skipRefresh && !c[3].skipChatSave), '批写静默但必须落盘');
    assert.deepEqual(merged.map(r => r.ok), [true, true, true]);

    calls.length = 0;
    rejectRow = true;
    const fallback = await crudService.updateCellsBatch(api, edits);
    assert.deepEqual(calls.map(c => c[0]), ['row', 'cell', 'cell', 'cell']);
    assert.deepEqual(fallback.map(r => r.ok), [true, true, false], '结果应与传入顺序对应，仅失败的那格报错');
});

test('V15.05: 样式扫描只在内容变化时重新解析', () => {
    let serialized = 0;
    const mkRule = text => ({ get cssText() { serialized++; return text; } });
    const rules = [mkRule('.acu-pet-bubble { box-shadow: inset 0 1px 0 #fff; }'), mkRule('.unrelated { color: red; }')];
    const styleNode = { id: 'x', textContent: '.acu-notice-bubble__dot{box-shadow:0 0 8px #fff;}' };
    const doc = { querySelectorAll: () => [styleNode], styleSheets: [{ cssRules: rules }] };

    assert.deepEqual(discoverNoticeBubbleWhiteBevelSelectors(doc), ['.acu-pet-bubble']);
    assert.deepEqual(discoverNoticeBubbleDotSelectors(doc), ['.acu-notice-bubble__dot']);
    assert.equal(serialized, 2, '未变化的样式表不应重复序列化');

    rules.push(mkRule('.acu-toast-bubble { box-shadow: inset 0 1px 0 #fff; }'));
    styleNode.textContent = '.acu-new-bubble__dot{box-shadow:0 0 8px #fff;}';
    assert.deepEqual(discoverNoticeBubbleWhiteBevelSelectors(doc), ['.acu-pet-bubble', '.acu-toast-bubble'], '新增规则应被重新扫描');
    assert.deepEqual(discoverNoticeBubbleDotSelectors(doc), ['.acu-new-bubble__dot'], '样式文本变化应被重新扫描');
});

test('V15.06: 书签按聊天隔离、以名称识别行，旧版书签只归入首个打开的聊天', () => {
    const prevWin = globalThis.window;
    const store = new Map();
    let chatId = 'chat-a';
    const win = {
        document: {},
        localStorage: {
            getItem: k => (store.has(k) ? store.get(k) : null),
            setItem: (k, v) => store.set(k, String(v)),
            removeItem: k => store.delete(k),
        },
        SillyTavern: { getContext: () => ({ chatId }) },
    };
    win.parent = win;
    win.top = win;
    globalThis.window = win;
    resetHostCacheForTests();
    clearStorageCacheForTests();
    clearBookmarksCacheForTests();
    try {
        const table = (...rows) => ({ name: '物品表', headers: ['row_id', '名称'], visibleColIndices: [1], rows: rows.map(cells => ({ rowId: cells[0], cells })) });
        store.set(STORAGE_KEYS.BOOKMARKS, JSON.stringify(['物品表::2']));
        const inA = table(['1', '手电筒'], ['2', '怀表']);
        adoptLegacyBookmarks({ 物品表: inA });
        assert.deepEqual(inA.rows.map(r => isRowBookmarked(inA, r)), [false, true], '旧书签应归入首个打开的聊天');

        chatId = 'chat-b';
        const inB = table(['1', '长剑'], ['2', '盾牌']);
        adoptLegacyBookmarks({ 物品表: inB });
        assert.deepEqual(inB.rows.map(r => isRowBookmarked(inB, r)), [false, false], '书签不得串到其他聊天');
        toggleBookmarkRow(inB, inB.rows[0]);

        chatId = 'chat-a';
        clearBookmarksCacheForTests();
        const renumbered = table(['7', '怀表'], ['8', '手电筒']);
        assert.deepEqual(renumbered.rows.map(r => isRowBookmarked(renumbered, r)), [true, false], 'row_id 变化后仍应按名称识别');

        for (let i = 0; i < 25; i++) {
            chatId = `many-${i}`;
            toggleBookmarkRow(inB, inB.rows[1]);
        }
        assert.equal(Object.keys(JSON.parse(store.get(STORAGE_KEYS.BOOKMARKS)).chats).length, 20, '最多保留 20 个聊天的书签');
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
        clearBookmarksCacheForTests();
    }
});

test('选项表更新高亮：「文字」样式只紧贴更新的文字', () => {
    const raw = { sheet_o: { uid: 'sheet_o', name: '行动选项', orderNo: 0, content: [['row_id', '选项一', '选项二'], ['1', '推门', '离开']] } };
    const { tablesByName } = processJsonData(raw, null);
    const html = renderTablePanelHtml(tablesByName['行动选项'], {
        currentPage: 1, searchTerm: '', pendingDeletes: new Map(), isMultiSelectMode: false, regularTables: tablesByName,
        diffMap: new Set(['sheet_o::cell::1::1']),
    }, { ...DEFAULT_CONFIG, highlightNew: true });
    assert.ok(html.includes('<span class="acu-hl-inline">推门</span>'));
    assert.equal(html.includes('<span class="acu-hl-inline">离开</span>'), false);
    assert.equal(html.includes('acu-highlight-changed'), false, '不应再整行涂色');
});

test('V15.07: 收藏夹保存完整内容、按聊天归属、跟随原行更新，可编辑并匹配目标表', () => {
    const prevWin = globalThis.window;
    const store = new Map();
    let chatId = 'chat-a';
    const win = {
        document: {},
        localStorage: {
            getItem: k => (store.has(k) ? store.get(k) : null),
            setItem: (k, v) => store.set(k, String(v)),
            removeItem: k => store.delete(k),
        },
        SillyTavern: { getContext: () => ({ chatId }) },
    };
    win.parent = win;
    win.top = win;
    globalThis.window = win;
    resetHostCacheForTests();
    clearStorageCacheForTests();
    clearFavoritesCacheForTests();
    try {
        const tables = (name, headers, ...rows) => ({ [name]: { key: 's', name, headers: ['row_id', ...headers], visibleColIndices: headers.map((_, i) => i + 1), rows: rows.map((cells, i) => ({ rowId: cells[0], dataRowIdx: i, cells })) } });
        const cellsOf = id => getFavorite(id).cells;
        const a = tables('物品表', ['名称', '说明'], ['1', '怀表', '走时不准']);
        const { id } = toggleFavoriteRow(a.物品表, a.物品表.rows[0]);

        // 切换聊天的瞬间不得用别的聊天的同名行覆盖；数据库通知更新后跟随原行
        const updated = tables('物品表', ['名称', '说明'], ['1', '怀表', '已经修好']);
        syncFavoritesWithTables(updated);
        assert.deepEqual(cellsOf(id), ['怀表', '走时不准']);
        syncFavoritesWithTables(updated, { followSource: true });
        assert.deepEqual(cellsOf(id), ['怀表', '已经修好']);
        syncFavoritesWithTables(tables('物品表', ['名称', '说明']), { followSource: true });
        assert.deepEqual(cellsOf(id), ['怀表', '已经修好'], '原行删除后内容仍在');

        chatId = 'chat-b';
        const b = tables('物品表', ['名称', '说明'], ['1', '怀表', '另一块表']);
        assert.equal(isRowFavorited(b.物品表, b.物品表.rows[0]), false, '收藏不得串到其他聊天');
        syncFavoritesWithTables(b, { followSource: true });
        assert.deepEqual(cellsOf(id), ['怀表', '已经修好']);
        const html = renderFavoritesPanelHtml(b, { config: DEFAULT_CONFIG });
        assert.ok(html.includes('已经修好') && !html.includes('另一块表') && html.includes('acu-fav-send-btn'), '在其他聊天也能看到收藏的完整内容');

        // 编辑后不再被原行覆盖
        chatId = 'chat-a';
        assert.equal(updateFavoriteCells(id, { 说明: '我改过的说明' }), true);
        syncFavoritesWithTables(a, { followSource: true });
        assert.deepEqual(cellsOf(id), ['怀表', '我改过的说明']);

        // 目标表按列名匹配，忽略列名括号注释；没有相同列的表不列出
        const targets = findTablesForFavorite(getFavorite(id), {
            ...tables('任务表', ['目标']),
            ...tables('装备表', ['名称', '部位']),
            ...tables('道具表', ['名称', '说明（一句话）']),
        });
        assert.deepEqual(targets.map(c => [c.table.name, c.values]), [
            ['道具表', { 名称: '怀表', '说明（一句话）': '我改过的说明' }],
            ['装备表', { 名称: '怀表' }],
        ]);

        // 旧版收藏：行号与标题都对得上才补全，标签保留
        store.set(STORAGE_KEYS.FAVORITES, JSON.stringify({ items: [{ id: '物品表::1', tableName: '物品表', rowId: '1', title: '怀表', tags: ['线索'] }], allTags: ['线索'] }));
        clearFavoritesCacheForTests();
        syncFavoritesWithTables(tables('物品表', ['名称', '说明'], ['1', '长剑', '别的东西']));
        assert.equal(getFavorite('物品表::1').cells, undefined, '标题不符说明不是同一行，不得误认');
        assert.ok(renderFavoritesPanelHtml({}, { config: DEFAULT_CONFIG }).includes('怀表'));
        syncFavoritesWithTables(a);
        assert.deepEqual([cellsOf('物品表::1'), getFavorite('物品表::1').tags], [['怀表', '走时不准'], ['线索']]);

        // 超出同步上限时拒绝写入，原有内容不受影响
        assert.equal(updateFavoriteCells('物品表::1', { 说明: 'x'.repeat(1500000) }), false);
        assert.deepEqual(cellsOf('物品表::1'), ['怀表', '走时不准']);
    } finally {
        globalThis.window = prevWin;
        resetHostCacheForTests();
        clearStorageCacheForTests();
        clearFavoritesCacheForTests();
    }
});

test('更新高亮样式：默认整行，可切换为文字；整行新增框整张卡片；单独改标题也高亮', () => {
    assert.equal(DEFAULT_CONFIG.highlightStyle, 'row');
    assert.equal(getRootThemeClass({ theme: 'dark', highlightStyle: 'row' }), 'acu-theme-dark acu-hl-row');
    assert.equal(getRootThemeClass({ theme: 'dark', highlightStyle: 'text' }), 'acu-theme-dark');

    const { tablesByName } = processJsonData({
        sheet_i: { uid: 'sheet_i', name: '随身清单', orderNo: 0, content: [['row_id', '名称', '说明'], ['1', '怀表', '停在三点'], ['2', '钥匙', '生锈'], ['3', '车票', '已过期']] },
    }, null);
    const html = renderTablePanelHtml(tablesByName['随身清单'], {
        currentPage: 1, searchTerm: '', pendingDeletes: new Map(), isMultiSelectMode: false, regularTables: tablesByName,
        diffMap: new Set(['sheet_i::cell::1::1', 'sheet_i::cell::2::2', 'sheet_i::row::3']),
    }, DEFAULT_CONFIG);
    const cards = html.split('<div class="acu-data-card').slice(1);
    assert.match(cards[0], /acu-card-header acu-cell-changed/);
    assert.match(cards[0], /acu-editable-title acu-highlight-changed/);
    assert.equal(cards[0].includes('acu-card-new'), false);
    assert.match(cards[1], /acu-card-row acu-cell [^"]*acu-cell-changed/);
    assert.equal(/acu-card-header acu-cell-changed/.test(cards[1]), false);
    assert.ok(cards[2].startsWith(' acu-card-new'));
});

test('表格特化列表：先分组再分页、收起时提示更新与搜索命中的字段、展开后显示全文', () => {
    const memo = [['row_id', '备忘标题', '类型', '详细内容', '当前状态', '相关时间', '重要程度', '后续结果']];
    ['已收束', '进行中', '待处理', '已逾期', '进行中（等回信）', '未完成'].forEach((st, i) => {
        memo.push([String(i + 1), `事项${i + 1}`, '杂事', `正文${i + 1}`, st, '第1日', '高', `结果${i + 1}`]);
    });
    const { tablesByName } = processJsonData({ sheet_m: { uid: 'sheet_m', name: '备忘录', orderNo: 0, content: memo } }, null);
    const cfg = { ...DEFAULT_CONFIG, itemsPerPage: 3, specializations: { rules: { checklist: { enabled: true } } } };
    const render = extra => renderTablePanelHtml(tablesByName['备忘录'], {
        currentPage: 1, searchTerm: '', pendingDeletes: new Map(), isMultiSelectMode: false,
        regularTables: tablesByName, diffMap: new Set(), specRowOpen: new Map(), ...extra,
    }, cfg);
    const titles = html => [...html.matchAll(/acu-spec-row-title">(?:<span class="acu-hl-inline">)?([^<]+)/g)].map(m => m[1]);

    assert.deepEqual(titles(render()), ['事项4', '事项2', '事项5'], '同组条目不应被拆散到不同页');
    assert.deepEqual(titles(render({ currentPage: 2 })), ['事项3', '事项6', '事项1'], '「未完成」不算已完成，已收束排最后');
    assert.ok(render().includes('进行中（等回信）'), '状态原文比组名详细时应显示原文');

    const diffMap = new Set(['sheet_m::cell::4::7']);
    const closed = render({ diffMap });
    assert.ok(closed.includes('acu-card-changed') && closed.includes('更新：后续结果'));
    assert.equal(closed.includes('结果4'), false, '收起时不渲染完整字段');
    assert.ok(render({ searchTerm: '结果4' }).includes('匹配：后续结果'));

    const opened = render({ diffMap, specRowOpen: new Map([['sheet_m::4', true]]) });
    assert.ok(opened.includes('结果4') && opened.includes('正文4') && opened.includes('aria-expanded="true"'));
    assert.equal(opened.includes('更新：后续结果'), false, '展开后直接高亮字段，不再提示');
});

test('表格特化列表：排列方式选网格时仍为卡片；沿用旧默认关键词的配置自动补上新关键词', () => {
    const table = {
        key: 's', name: '物品表', headers: ['row_id', '物品名称', '类型', '说明'], visibleColIndices: [1, 2, 3],
        rows: [{ rowId: '1', dataRowIdx: 0, cells: ['1', '扳手', '工具', '维修'] }],
        locks: { rows: new Set(), cols: new Set(), cells: new Set() },
    };
    const res = upsertSpecializationConfig(DEFAULT_CONFIG, { name: '图鉴', baseLayout: 'catalog', style: { arrangement: 'grid' } });
    const html = renderSpecializedRowsHtml(
        res.id, table, [{ row: table.rows[0] }],
        { pendingDeletes: new Map(), diffMap: new Set(), isMultiSelectMode: false, regularTables: {} },
        { ...DEFAULT_CONFIG, specializations: res.specializations }
    );
    assert.ok(html.includes('acu-spec-catalog-card') && !html.includes('acu-spec-list'));

    const oldDefaults = ['物品', '背包', '道具', '装备', '装扮', '藏品', 'inventory', 'item', 'outfit'];
    const match = keywords => matchSpecializationByKeywords('世界地图点', {
        ...DEFAULT_CONFIG, specializations: { rules: { catalog: { enabled: true, keywords } } },
    });
    assert.equal(match(oldDefaults), 'catalog');
    assert.equal(match(['物品']), 'default', '用户改过的关键词保持不变');
});

test('V15.09: 在别的设备上聊过后再打开，只高亮最近一轮的更新；本机进度一致时保留原基线', async () => {
    const prevWin = globalThis.window;
    const sheetOf = (n, extra = {}) => ({
        sheet_a: {
            uid: 'sheet_a', name: '纪要表', orderNo: 0,
            content: [['row_id', '概览'], ...Array.from({ length: n }, (_, i) => [String(i + 1), `事件${i + 1}`])],
        },
        ...extra,
    });
    const addedTable = { sheet_b: { uid: 'sheet_b', name: '新增模板表', orderNo: 1, content: [['row_id', '名称'], ['1', '甲'], ['2', '乙']] } };
    const turns = n => Array.from({ length: n }, (_, i) => [
        { is_user: true, mes: `u${i}`, send_date: `d${i}` },
        { is_user: false, mes: `a${i}` },
    ]).flat();

    const store = new Map();
    const listeners = new Map();
    const historyCalls = [];
    const htmlLog = [];
    let blockWrites = false;
    let busy = false;
    let chat = turns(20);
    let live = sheetOf(20, addedTable);
    const jqObj = new Proxy({ length: 1, 0: { style: {} } }, {
        get(t, k) {
            if (k in t) return t[k];
            if (k === 'html') return v => { if (v !== undefined) htmlLog.push(String(v)); return jqObj; };
            if (k === 'hasClass' || k === 'is') return () => false;
            if (k === 'attr' || k === 'val' || k === 'text') return (...a) => (a.length > 1 ? jqObj : '');
            if (k === 'scrollTop') return () => 0;
            return () => jqObj;
        },
    });
    const win = {
        innerWidth: 390, innerHeight: 800,
        document: {
            head: { appendChild() {} }, body: { appendChild() {}, style: {} }, documentElement: { style: {} },
            getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
            createElement: () => ({ style: {}, setAttribute() {} }), addEventListener() {}, removeEventListener() {},
        },
        jQuery: () => jqObj,
        localStorage: {
            getItem: k => (store.has(k) ? store.get(k) : null),
            setItem: (k, v) => {
                if (blockWrites && k === STORAGE_KEYS.REVIEW_SNAPSHOT && v.includes('chat_x::1')) throw new Error('QuotaExceededError');
                store.set(k, String(v));
            },
            removeItem: k => store.delete(k),
        },
        SillyTavern: {
            getContext: () => ({
                chatId: 'chat_x', characterId: '1', groupId: '', chat, extensionSettings: {},
                eventSource: { on: (ev, fn) => listeners.set(ev, fn), removeListener: ev => listeners.delete(ev) },
                eventTypes: { CHAT_CHANGED: 'chat_changed', MESSAGE_SENT: 'message_sent' },
            }),
        },
        AutoCardUpdaterAPI: {
            exportTableAsJson: () => structuredClone(live),
            getTableHistoryContext: () => ({ chatId: 'chat_x', characterId: '1', groupId: '', isolationKey: '' }),
            isTableFillInProgress: () => busy,
            // 与数据库 2.2+ 源码一致：snapshots 为数组，每个 AI 楼层 (2n+1) 对应 n+1 行，且没有中途新增的表
            exportTableSnapshotsAtMessages: async ([i]) => {
                historyCalls.push(i);
                return { success: true, snapshots: [{ messageIndex: i, data: sheetOf((i + 1) / 2) }] };
            },
            registerTableUpdateCallback() {}, unregisterTableUpdateCallback() {},
            registerTableFillStartCallback() {}, unregisterTableFillStartCallback() {},
        },
        addEventListener() {}, removeEventListener() {},
    };
    win.parent = win;
    win.top = win;
    const settle = (ms = 30) => new Promise(r => setTimeout(r, ms));
    const apps = [];
    const open = async () => {
        apps.at(-1)?.dispose();
        clearStorageCacheForTests();
        const app = createVisualizerApp();
        apps.push(app);
        app.mount();
        await settle();
        return app;
    };
    const persisted = () => JSON.parse(store.get(STORAGE_KEYS.REVIEW_SNAPSHOT) || '{}')['chat_x::1::::'];

    try {
        globalThis.window = win;
        resetHostCacheForTests();

        // 手机上留着第 5 轮的旧基线，电脑上已聊到第 20 轮
        store.set(STORAGE_KEYS.REVIEW_SNAPSHOT, JSON.stringify({ 'chat_x::1::::': { ...sheetOf(5), _acuSnapVer: 2 } }));
        store.set(STORAGE_KEYS.ACTIVE_TAB, JSON.stringify('纪要表'));
        let app = await open();
        assert.deepEqual([...app.state.diffMap], ['sheet_a::row::20'], '只应高亮最近一轮新增的一行');
        assert.deepEqual(historyCalls, [37]);
        assert.ok(htmlLog.at(-1).includes('acu-card-new'), '历史基线恢复后当前表格应立即显示高亮');

        // 本机进度一致：刷新页面保留原基线与高亮，不再读取历史
        app = await open();
        assert.deepEqual([...app.state.diffMap], ['sheet_a::row::20']);
        assert.equal(historyCalls.length, 1);

        // 页面没关，别的设备又聊了 5 轮，重新进入同一聊天
        chat = turns(25);
        live = sheetOf(25, addedTable);
        listeners.get('chat_changed')();
        await settle(400);
        assert.deepEqual([...app.state.diffMap], ['sheet_a::row::25']);

        // 本机在填表期间发消息：不重新记录基线，但进度跟上，刷新后高亮仍在
        busy = true;
        chat = [...chat, { is_user: true, mes: 'u25', send_date: 'd25' }];
        listeners.get('message_sent')();
        busy = false;
        const callsBefore = historyCalls.length;
        app = await open();
        assert.deepEqual([...app.state.diffMap], ['sheet_a::row::25']);
        assert.equal(historyCalls.length, callsBefore);

        // 存储空间不足、新基线写不进去时，不能留下旧基线
        assert.ok(persisted());
        blockWrites = true;
        saveContextSnapshot('chat_x::1::::', live);
        assert.equal(persisted(), undefined);

        // 末尾是用户消息时，以最新一条 AI 回复为准
        assert.equal(getLatestHistoryFloorForBaseline().prevIndex, 49);
    } finally {
        apps.at(-1)?.dispose();
        clearStorageCacheForTests();
        globalThis.window = prevWin;
        resetHostCacheForTests();
    }
});

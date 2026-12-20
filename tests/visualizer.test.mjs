import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

import {
    computeDiffMap,
    computeHiddenColIndices,
    crudService,
    isCellLocked,
    isRowDeleteBlockedByLock,
    isRowLocked,
    processJsonData,
} from '../src/data.js';
import {
    escapeAttr,
    escapeHtml,
    getIconForTableName,
    normalizeCellValue,
} from '../src/utils.js';
import { buildCssVarsObject, buildDatabaseThemeCss, buildMainStylesText } from '../src/styles.js';
import { renderTablePanelHtml } from '../src/tableView.js';
import { renderDashboardHtml } from '../src/dashboard.js';
import { buildOptionsHtml, extractOptionItems } from '../src/optionsPanel.js';
import { showSettingsModal } from '../src/modals.js';
import { clearStorageCacheForTests, getConfig } from '../src/storage.js';
import { resetHostCacheForTests } from '../src/host.js';
import { ACTION_BUTTON_DEFS, CONFIG_VERSION, DEFAULT_CONFIG, ROOT_CLASS, SPECIAL_TABLE_SLOTS, STORAGE_KEYS, TAB_DASHBOARD } from '../src/constants.js';
import { buildBundle } from '../scripts/build.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHARACTER_TEMPLATE_PATH = path.resolve(__dirname, '../../biaoge/dist/人物日记表 1220.json');

test('processJsonData: 严格按 orderNo 对真实《人物日记表》14 张表排序', () => {
    assert.ok(fs.existsSync(CHARACTER_TEMPLATE_PATH), `找不到测试模板: ${CHARACTER_TEMPLATE_PATH}`);
    const raw = JSON.parse(fs.readFileSync(CHARACTER_TEMPLATE_PATH, 'utf8'));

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

test('选项表特殊化与特殊表格自定义映射: 选项表使用可点击叙事列表，且支持设置内自由重绑或禁用', () => {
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
        sheet_custom_player: {
            uid: 'sheet_custom_player',
            name: '档案卡',
            orderNo: 2,
            content: [
                ['row_id', '姓名', '身份', '近况'],
                ['1', '沈砚', '法医', '专注'],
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

    // 默认自动识别选项表并启用特殊化渲染（过滤占位文本“暂无”）
    const optHtml = renderTablePanelHtml(tablesByName['选项表'], state, DEFAULT_CONFIG);
    assert.ok(optHtml.includes('acu-option-table-panel'), '选项表应渲染为骰子前端特殊化选项面板');
    assert.ok(optHtml.includes('acu-option-table-row'), '选项表每条应渲染为可点击选项行');
    assert.ok(optHtml.includes('推门直入') && optHtml.includes('先隔窗观察'));
    assert.equal(optHtml.includes('暂无</span'), false, '应自动过滤“暂无”占位值');

    // 自定义将“选项表”绑定改为“行动建议”：原选项表还原普通卡片，行动建议启用特殊化渲染
    const customOptCfg = {
        ...DEFAULT_CONFIG,
        specialTables: { ...DEFAULT_CONFIG.specialTables, option: '行动建议' },
    };
    const revertedHtml = renderTablePanelHtml(tablesByName['选项表'], state, customOptCfg);
    assert.equal(revertedHtml.includes('acu-option-table-panel'), false, '重绑后原选项表应还原为普通卡片视图');
    const customOptHtml = renderTablePanelHtml(tablesByName['行动建议'], state, customOptCfg);
    assert.ok(customOptHtml.includes('acu-option-table-panel') && customOptHtml.includes('联系线人'));

    // 自定义将仪表盘主角槽位绑定为“档案卡”
    const customDashCfg = {
        ...DEFAULT_CONFIG,
        specialTables: { ...DEFAULT_CONFIG.specialTables, player: '档案卡' },
    };
    const dashHtml = renderDashboardHtml(tablesByName, { isEmbedded: false, config: customDashCfg });
    assert.ok(dashHtml.includes('沈砚'), '仪表盘应按特殊表格自定义映射读取“档案卡”作为主角表');
});

test('骰子前端三列仪表盘: 完整映射《人物日记表》时局、主角、当前地点高亮、在场角色排序与备忘', () => {
    const raw = {
        mate: { type: 'chatSheets', version: 2 },
        sheet_global_data: {
            uid: 'sheet_global_data',
            name: '全局数据表',
            orderNo: 0,
            content: [
                ['row_id', '全局状态', '当前详细地点', '当前次要地区', '当前主要地区', '当前时间', '当前天气'],
                ['1', '全局状态', '顶楼VIP套房', '中央商务区', '临江市', '2025-11-15 21:35', '入夜微凉晴朗'],
            ],
        },
        sheet_world_map: {
            uid: 'sheet_world_map',
            name: '世界地图点',
            orderNo: 1,
            content: [
                ['row_id', '详细地点', '次要地区', '地点类型'],
                ['1', '楼下包子铺', '中央商务区', '餐饮'],
                ['2', '顶楼VIP套房', '中央商务区', '住所'],
            ],
        },
        sheet_protagonist: {
            uid: 'sheet_protagonist',
            name: '主角信息表',
            orderNo: 2,
            content: [
                ['row_id', '姓名', '身份', '近况', '所在地点', '随身财物'],
                ['1', '白辞', '自由调查员', '略感疲惫', '顶楼VIP套房', '现金: 1200元; 门禁卡: 1张'],
            ],
        },
        sheet_skills: {
            uid: 'sheet_skills',
            name: '才艺技能表',
            orderNo: 3,
            content: [
                ['row_id', '名称', '分类', '熟练度'],
                ['1', '察言观色', '社交', '精通'],
            ],
        },
        sheet_core: {
            uid: 'sheet_core',
            name: '核心人物表',
            orderNo: 4,
            content: [
                ['row_id', '姓名', '所在地点', '在场状态'],
                ['1', '林晚', '公司', '不在场'],
                ['2', '莉莉', '顶楼VIP套房', '在场'],
            ],
        },
        sheet_inv: {
            uid: 'sheet_inv',
            name: '物品表',
            orderNo: 7,
            content: [
                ['row_id', '物品名称', '类型'],
                ['1', '加密U盘', '证物'],
            ],
        },
        sheet_outfit: {
            uid: 'sheet_outfit',
            name: '装扮表',
            orderNo: 8,
            content: [
                ['row_id', '装扮名称', '当前状态'],
                ['1', '深灰风衣', '穿着中'],
            ],
        },
        sheet_memo: {
            uid: 'sheet_memo',
            name: '备忘录',
            orderNo: 9,
            content: [
                ['row_id', '备忘标题', '当前状态', '重要程度'],
                ['1', '买早餐', '已完成', '普通'],
                ['2', '核对账本', '进行中', '紧急'],
            ],
        },
    };
    const { tablesByName } = processJsonData(raw);
    const html = renderDashboardHtml(tablesByName, { isEmbedded: false });

    assert.ok(html.includes('acu-dash-body'), '应渲染骰子前端三列仪表盘主体');
    assert.ok(html.includes('2025-11-15 21:35'), '顶部时局条应包含当前时间');
    assert.ok(html.includes('入夜微凉晴朗'), '顶部时局条应包含当前天气');
    assert.ok(html.includes('白辞'), '左列应显示主角姓名');
    assert.ok(html.includes('察言观色'), '左列应显示才艺技能');
    assert.ok(html.includes('acu-location-item acu-dash-clickable acu-dash-preview-trigger current'), '当前地点应高亮');
    assert.ok(html.includes('acu-current-badge'), '当前地点应带“当前”标记');
    assert.ok(html.indexOf('莉莉') < html.indexOf('林晚'), '在场角色应排在离场角色之前');
    assert.ok(html.includes('加密U盘'), '右列应显示物品');
    assert.ok(html.includes('深灰风衣'), '右列应显示装扮');
    assert.ok(html.indexOf('核对账本') < html.indexOf('买早餐'), '进行中备忘应排在已完成备忘之前');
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
        assert.equal(cfg.highlightColor, 'theme', '升级迁移后高亮色应默认跟随骰子前端主题色');
        assert.equal(cfg.theme, 'dark', '非法主题应安全回退至极夜深空 dark');
        assert.equal(cfg.fontSize, 15, '用户原有字体大小等配置应完整保留');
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

test('样式生成: 极夜深空纯色主题、跟随酒馆主题、2.2+ #acu-app-v2 Token 与 .acu-fe-root 强隔离', () => {
    const dbCss = buildDatabaseThemeCss({ dbTheme: 'dark', highlightColor: 'orange', fontFamily: 'default' });
    assert.ok(dbCss.includes('#acu-app-v2'));
    assert.ok(dbCss.includes('--acu-bg-0: #252525 !important'));
    assert.ok(dbCss.includes('--acu-accent: #9b8cd9 !important'));
    assert.equal(/^\s*!important;\s*$/m.test(dbCss), false);

    const vars = buildCssVarsObject(DEFAULT_CONFIG);
    assert.equal(vars['--acu-highlight'], 'var(--acu-hl-diff)', '默认更新高亮色应同步当前主题 --acu-hl-diff');
    assert.equal(vars['--acu-highlight-bg'], 'var(--acu-hl-diff-bg)', '默认更新高亮底色应同步当前主题 --acu-hl-diff-bg');

    const mainCss = buildMainStylesText();
    assert.ok(mainCss.includes(`.acu-wrapper.${ROOT_CLASS} button.acu-nav-btn`));
    assert.ok(mainCss.includes(`.acu-wrapper.${ROOT_CLASS} .acu-title-main`));
    assert.ok(mainCss.includes('flex-direction: row !important'));
    assert.ok(mainCss.includes('.acu-theme-dark'));
    assert.ok(mainCss.includes('--acu-bg-panel: #252525'));
    assert.ok(mainCss.includes('.acu-theme-native'));
    assert.ok(mainCss.includes('.acu-settings-dialog'));
    assert.ok(mainCss.includes('.acu-dash-body'));
    assert.ok(mainCss.includes('.acu-option-table-row'), '应包含选项表特殊化样式');
    assert.equal(mainCss.includes('@import url'), false);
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
        assert.ok(html.includes('acu-settings-dialog'), '应包含骰子风格设置弹窗容器');
        assert.ok(html.includes('acu-table-manager-list'), '应包含表格与导航管理列表');
        assert.ok(html.includes(`data-table="${TAB_DASHBOARD}"`), '表格与导航管理列表应包含仪表盘条目');
        assert.ok(html.includes('acu-action-manager-list'), '应包含底部 5 个快捷操作按钮的顺序管理列表');
        for (const def of ACTION_BUTTON_DEFS) {
            assert.ok(html.includes(`data-action-id="${def.id}"`), `底部按钮排序列表应包含 ${def.label}`);
        }
        assert.ok(html.includes('acu-special-tables-list'), '应包含特殊表格自定义映射分组');
        for (const slot of SPECIAL_TABLE_SLOTS) {
            assert.ok(html.includes(`data-slot="${slot.key}"`), `特殊表格配置应包含 ${slot.label}`);
        }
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
    const actionHandler = delegatedHandlers.find(h => h.sel.includes('.acu-action-btn'));
    assert.ok(actionHandler, '必须注册 .acu-action-btn 事件委托');

    await actionHandler.fn.call(
        { id: 'acu-fe-btn-settings', dataAction: 'acu-btn-settings' },
        { preventDefault() {}, stopPropagation() {} }
    );
    assert.ok(
        bodyAppends.some(node => typeof node.selectorOrHtml === 'string' && node.selectorOrHtml.includes('acu-settings-dialog')),
        '点击设置按钮必须成功挂载 .acu-settings-dialog'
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

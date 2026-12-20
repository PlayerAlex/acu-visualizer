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
import { buildDatabaseThemeCss, buildMainStylesText } from '../src/styles.js';
import { renderTablePanelHtml } from '../src/tableView.js';
import { renderDashboardHtml } from '../src/dashboard.js';
import { buildOptionsHtml, extractOptionItems } from '../src/optionsPanel.js';
import { DEFAULT_CONFIG } from '../src/constants.js';
import { buildBundle } from '../scripts/build.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHARACTER_TEMPLATE_PATH = path.resolve(__dirname, '../../biaoge/dist/人物日记表 1220.json');

test('processJsonData: 严格按 orderNo 对真实《人物日记表》14 张表排序', () => {
    assert.ok(fs.existsSync(CHARACTER_TEMPLATE_PATH), `找不到测试模板: ${CHARACTER_TEMPLATE_PATH}`);
    const raw = JSON.parse(fs.readFileSync(CHARACTER_TEMPLATE_PATH, 'utf8'));

    // 刻意打乱对象键顺序（复现截图中的乱序场景）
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

    const dashHtml = renderDashboardHtml(tablesByName, { isEmbedded: true, isDashEditing: false });
    assert.equal(dashHtml.includes('<script>'), false);

    const optItems = extractOptionItems([tablesByName['选项表']]);
    assert.deepEqual(optItems, [payload]);
    const optHtml = buildOptionsHtml(optItems);
    assert.equal(optHtml.includes('<script>'), false);
    assert.ok(optHtml.includes('&lt;script&gt;evil()&lt;/script&gt;'));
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
    // 删除了 row_id=10，修改了 row_id=12 的状态，新增了 row_id=13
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
    assert.equal(diff.has('sheet_inv::row::11'), false, 'row_id=11 未变动不应误高亮');
    assert.equal(diff.has('sheet_inv::cell::11::1'), false);
    assert.equal(diff.has('sheet_inv::cell::12::1'), false, 'row_id=12 未变列不应高亮');
    assert.equal(diff.has('sheet_inv::cell::12::2'), true, 'row_id=12 变更列应高亮');
    assert.equal(diff.has('sheet_inv::row::13'), true, 'row_id=13 新增行应高亮');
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

    // 锁状态核验（行0整行锁；行1列1即第2列'状态'单元格锁）
    assert.equal(isRowLocked(inv, 0), true);
    assert.equal(isCellLocked(inv, 0, 1), true);
    assert.equal(isCellLocked(inv, 1, 1), false);
    assert.equal(isCellLocked(inv, 1, 2), true);
    assert.equal(isRowDeleteBlockedByLock(inv, 0), true);
    assert.equal(isRowDeleteBlockedByLock(inv, 1), true);
    assert.equal(isRowDeleteBlockedByLock(inv, 2), false);

    // 1. 尝试编辑锁定单元格 -> 应被拒绝且不触发 API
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

    // 2. 编辑未锁定单元格 -> 使用对象参数 + awaitFrontendReadback: false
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

    // 3. 新增行 -> 调用 insertRow 且不篡改原对象
    const insRes = await crudService.insertRow(mockApi, {
        tableName: '物品表',
        dataObj: { 物品名称: '火把', 状态: '点燃' },
    });
    assert.equal(insRes.ok, true);
    assert.equal(insRes.rowIndex, 4);
    assert.equal(mockRaw.sheet_inv.content.length, 4, '不应原地篡改 exportTableAsJson 返回对象');

    // 4. 批量删除 -> 跳过锁定行(101, 102)，仅删除未锁定行(103)且使用 skipNotify+skipRefresh，最后只刷新一次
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

test('样式生成: 适配 2.2+ #acu-app-v2 Token 且主样式免疫宿主按钮宽度覆盖', () => {
    const dbCss = buildDatabaseThemeCss({ dbTheme: 'milk-dragon', highlightColor: 'orange', fontFamily: 'default' });
    assert.ok(dbCss.includes('#acu-app-v2'));
    assert.ok(dbCss.includes('--acu-bg-0:'));
    assert.ok(dbCss.includes('--acu-sidebar-bg:'));
    assert.ok(dbCss.includes('--acu-accent:'));
    assert.equal(/^\s*!important;\s*$/m.test(dbCss), false);

    const mainCss = buildMainStylesText();
    assert.ok(mainCss.includes('.acu-wrapper button.acu-nav-btn'));
    assert.ok(mainCss.includes('width: 100% !important'));
    assert.ok(mainCss.includes('flex: 1 1 0% !important'));
    assert.equal(mainCss.includes('@import url'), false);
});

test('端到端打包产物: IIFE 语法合法、可干净挂载并在热重载/卸载时释放全部回调与样式', () => {
    const built = buildBundle();

    const registeredUpdateCbs = new Set();
    const registeredFillStartCbs = new Set();
    const removedStyleIds = [];
    const createdStyles = new Map();

    const makeEl = (tag, id = '') => ({
        tagName: tag.toUpperCase(),
        id,
        textContent: '',
        attrs: {},
        style: {
            removeProperty() {},
        },
        setAttribute(k, v) { this.attrs[k] = v; },
        getAttribute(k) { return this.attrs[k] || null; },
        remove() {
            if (this.id) {
                createdStyles.delete(this.id);
                removedStyleIds.push(this.id);
            }
        },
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
        addEventListener() {},
    };

    const emptyJq = {
        length: 0,
        0: null,
        attr() { return this; },
        css() { return this; },
        html() { return this; },
        addClass() { return this; },
        removeClass() { return this; },
        toggleClass() { return this; },
        hasClass() { return false; },
        find() { return emptyJq; },
        parent() { return emptyJq; },
        children() { return emptyJq; },
        last() { return emptyJq; },
        filter() { return emptyJq; },
        append() { return this; },
        before() { return this; },
        remove() { return this; },
        on() { return this; },
        off() { return this; },
        each() { return this; },
        scrollTop() { return 0; },
        show() { return this; },
        hide() { return this; },
        toggle() { return this; },
    };

    const mockJQ = (arg) => {
        if (typeof arg === 'function') {
            arg();
            return emptyJq;
        }
        return emptyJq;
    };

    const storageMap = new Map();
    const listeners = {};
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
            registerTableUpdateCallback: cb => registeredUpdateCbs.add(cb),
            unregisterTableUpdateCallback: cb => registeredUpdateCbs.delete(cb),
            registerTableFillStartCallback: cb => registeredFillStartCbs.add(cb),
            unregisterTableFillStartCallback: cb => registeredFillStartCbs.delete(cb),
            getTableHistoryContext: () => ({ version: 1, chatId: 'chat_1', characterId: 0, groupId: null, isolationKey: '' }),
            isTableFillInProgress: () => false,
        },
        AutoCardUpdaterV2API: {
            open: async () => true,
            openVisualizer: async () => true,
        },
        addEventListener: (ev, fn) => { listeners[ev] = fn; },
        setTimeout,
        clearTimeout,
        console,
    };
    mockWindow.parent = mockWindow;
    mockWindow.window = mockWindow;

    const ctx = vm.createContext(mockWindow);
    vm.runInContext(built.bundleJs, ctx);

    assert.equal(registeredUpdateCbs.size, 1, '首次挂载应注册 1 个更新回调');
    assert.equal(registeredFillStartCbs.size, 1, '首次挂载应注册 1 个填表开始回调');
    assert.ok(createdStyles.size >= 2, '应注入主样式与动态字体样式');

    // 模拟热重载（再次运行脚本）：旧实例应被自动 dispose，不产生双份回调
    vm.runInContext(built.bundleJs, ctx);
    assert.equal(registeredUpdateCbs.size, 1, '热重载后仍应仅保留 1 个更新回调');
    assert.equal(registeredFillStartCbs.size, 1, '热重载后仍应仅保留 1 个填表开始回调');

    // 模拟 TavernHelper 禁用/卸载触发 pagehide
    assert.equal(typeof listeners.pagehide, 'function');
    listeners.pagehide();
    assert.equal(registeredUpdateCbs.size, 0, '卸载后必须注销全部更新回调');
    assert.equal(registeredFillStartCbs.size, 0, '卸载后必须注销全部填表开始回调');
    assert.equal(createdStyles.size, 0, '卸载后必须清理全部注入样式');
});

/**
 * 表格正则预设系统（通用、零模板写死、完整兼容 龙血玄黄·数据库 2.2+ 表锁与增量 CRUD）：
 * 1. 多预设管理：切换、复制、新建、删除、导出 JSON、导入 JSON、恢复默认预设
 * 2. 规则管理：新建/编辑/启用禁用/删除，支持全局 / 表级 / 列级作用范围、优先级与 /pattern/flags 自动解析
 * 3. 原生支持「导入酒馆正则」（SillyTavern Regex JSON，兼容单条对象与数组批量导入）
 * 4. 安全执行引擎：绝不调用危险的 importTableAsJson，严格尊重 2.2+ 单元格/整行锁，支持「立即应用」与可选「填表后自动应用」
 */

import { STORAGE_KEYS } from './constants.js';
import { crudService, isCellLocked } from './data.js';
import { kvGetItem, kvSetItem, registerCacheInvalidator } from './kvStore.js';
import { deepClone, normalizeCellValue } from './utils.js';

export const REGEX_PRESET_VERSION = '1.8.4';
export const DEFAULT_REGEX_PRESET_ID = 'regex_default';
const MAX_REGEX_INPUT_LEN = 12000;

let regexStoreCache = null;

export const BUILTIN_REGEX_RULES = [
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

export function clearRegexPresetCacheForTests() {
    regexStoreCache = null;
}

registerCacheInvalidator('tableRegex', () => {
    regexStoreCache = null;
});

/**
 * 解析标准 /pattern/flags 或纯 pattern 字符串
 */
export function parsePatternAndFlags(rawPattern, fallbackFlags = null) {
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

export function buildRegexFlagString(flags) {
    let out = '';
    if (flags?.global) out += 'g';
    if (flags?.caseInsensitive) out += 'i';
    if (flags?.multiline) out += 'm';
    if (flags?.dotAll) out += 's';
    if (flags?.unicode) out += 'u';
    return out;
}

export function normalizeRegexRule(raw) {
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
    let parsed = null;
    try {
        const raw = kvGetItem(STORAGE_KEYS.REGEX_PRESETS);
        if (raw) parsed = JSON.parse(raw);
    } catch {
        parsed = null;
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
    try {
        kvSetItem(STORAGE_KEYS.REGEX_PRESETS, JSON.stringify(nextStore));
    } catch (err) {
        console.warn('[ACU-FE] 保存表格正则预设失败:', err);
    }
}

export function getRegexStoreSnapshot() {
    return deepClone(readRegexStore());
}

export function getAllRegexPresets() {
    return readRegexStore().presets;
}

export function getActiveRegexPreset() {
    const st = readRegexStore();
    return st.presets.find(p => p.id === st.activePresetId) || st.presets[0];
}

export function isRegexAutoApplyEnabled() {
    return Boolean(readRegexStore().autoApply);
}

export function setRegexAutoApplyEnabled(enabled) {
    const st = readRegexStore();
    writeRegexStore({ ...st, autoApply: Boolean(enabled) });
}

export function setActiveRegexPreset(presetId) {
    const st = readRegexStore();
    if (!st.presets.some(p => p.id === presetId)) return false;
    writeRegexStore({ ...st, activePresetId: presetId });
    return true;
}

export function createRegexPreset(name, copyFromPresetId = null) {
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

export function deleteRegexPreset(presetId) {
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

export function resetDefaultRegexPreset() {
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

export function upsertRegexRule(ruleInput, editRuleId = null) {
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

export function toggleRegexRuleEnabled(ruleId, nextEnabled = null) {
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

export function deleteRegexRule(ruleId) {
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

export function exportActiveRegexPresetData() {
    const preset = getActiveRegexPreset();
    return {
        format: 'acu-table-regex-preset',
        version: REGEX_PRESET_VERSION,
        exportedAt: new Date().toISOString(),
        preset: deepClone(preset),
    };
}

export function importRegexPresetData(rawPayload) {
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
export function convertTavernRegexToRule(tavernRegex) {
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

export function importTavernRegexPayload(rawPayload) {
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

export function applyRegexRulesToText(value, tableName, columnName, rulesOverride = null) {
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
 * 对当前数据库全部表格安全应用激活预设的启用规则（严格尊重 2.2+ 表锁与增量 updateCell，多单元格自动启用静默批写 + 批末单次刷新世界书）
 */
export async function applyActiveRegexPresetToDatabase(api, tablesByName, rulesOverride = null) {
    if (!api || !tablesByName || typeof tablesByName !== 'object') {
        return { updated: 0, skippedLocked: 0, errors: 0 };
    }
    const rules = Array.isArray(rulesOverride)
        ? rulesOverride.filter(r => r && r.enabled)
        : (getActiveRegexPreset()?.rules || []).filter(r => r && r.enabled);
    if (rules.length === 0) {
        return { updated: 0, skippedLocked: 0, errors: 0 };
    }

    const pendingEdits = [];
    let skippedLocked = 0;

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
                pendingEdits.push({
                    table,
                    tableName: table.name,
                    dataRowIdx: row.dataRowIdx,
                    contentColIdx: cIdx,
                    headerName,
                    newValue: transformed.value,
                });
            }
        }
    }

    if (pendingEdits.length === 0) {
        return { updated: 0, skippedLocked, errors: 0 };
    }

    const isBatch = pendingEdits.length > 1;
    let updated = 0;
    let errors = 0;

    for (const edit of pendingEdits) {
        const res = await crudService.updateCell(api, {
            ...edit,
            silent: isBatch,
        });
        if (res.ok) updated++;
        else errors++;
    }

    if (isBatch && updated > 0) {
        await crudService.refreshWorldbook(api);
    }

    return { updated, skippedLocked, errors };
}

export function formatRuleScopeSummary(rule) {
    const scope = rule?.scope || { type: 'global' };
    if (scope.type === 'global') return '全局';
    const tables = (scope.tableNames || []).join(',') || '未指定表';
    if (scope.type === 'table') return tables;
    const cols = (scope.columnNames || []).join(',') || '全部列';
    return `${tables}.${cols}`;
}

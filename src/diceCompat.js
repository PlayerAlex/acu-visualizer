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

import { getSillyTavernUserName } from './host.js';
import {
    escapeAttr,
    escapeHtml,
    escapeHtmlWithLineBreaks,
    normalizeCellValue,
    normalizeDisplayNewlines,
} from './utils.js';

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
const BADGE_SENTENCE_PUNCT_RE = /[，,。！？；;!?\n]/;
const BADGE_TIMESTAMP_RE = /\d{1,2}:\d{2}/;
const BADGE_LABEL_MAX_WIDTH = 8;
const BADGE_AUTO_MAX_WIDTH = 6;
const BADGE_LABEL_HEADER_RE = /(?:类型|类别|分类|种类|状态|程度|熟练度|等级|级别|品质|稀有度|阶段|立场|阵营|性别)$/;
const BADGE_TEXT_HEADER_KEYWORDS = [
    '介绍', '简介', '描述', '说明', '详情', '内容', '备注', '概览', '纪要', '摘要', '总结', '对话', '日记',
    '身份', '外貌', '外观', '长相', '特征', '穿着', '打扮', '衣着', '想法', '心理', '近况', '经历', '背景', '过往',
    '来历', '由来', '意义', '寓意', '进展', '结果', '影响', '原因', '走向', '大纲', '指导', '环境', '财物',
    '地点', '位置', '地区', '区域', '时间', '日期', '期限',
];
const BADGE_DATE_RE = /\d{2,4}[年/\-.]\d{1,2}[月/\-.]\d{1,2}/;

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

export function isDiceDisplayCompatEnabled(config) {
    return config?.diceDisplayCompat !== false;
}

export function isDiceCharPreviewEnabled(config) {
    return isDiceDisplayCompatEnabled(config) && Boolean(config?.diceCharPreview);
}

export function isDiceNumericBadgeEnabled(config) {
    return isDiceDisplayCompatEnabled(config) && Boolean(config?.diceNumericBadge);
}

export function isDiceUnifiedBadgeEnabled(config) {
    return isDiceDisplayCompatEnabled(config) && config?.diceUnifiedBadge !== false;
}

/** 气泡文字宽度：中文等宽字符计 1，英文数字等窄字符计 0.5 */
function getBadgeTextWidth(text) {
    let width = 0;
    for (const ch of text) width += ch.codePointAt(0) > 0xff ? 1 : 0.5;
    return width;
}

/**
 * 按列名判断该列用途（开启「同列气泡统一优化」时生效）：
 * - label：类型 / 状态 / 程度等标签列，适合气泡
 * - text：介绍 / 外貌 / 经历 / 地点 / 时间等自由文本列，始终纯文本，不随内容长短来回变
 * - auto：其余列，按内容长度判断
 * 标签后缀优先，因此「地点类型」「内容状态」仍是标签列
 */
export function getBadgeColumnKind(headerName) {
    const header = formatDisplayHeader(headerName).toLowerCase();
    if (!header) return 'auto';
    if (BADGE_LABEL_HEADER_RE.test(header)) return 'label';
    if (BADGE_TEXT_HEADER_KEYWORDS.some(kw => header.includes(kw))) return 'text';
    return 'auto';
}

export function isConciseShortBadgeCandidate(text, maxWidth = BADGE_LABEL_MAX_WIDTH) {
    const str = String(text ?? '').trim();
    if (!str) return false;
    if (getBadgeTextWidth(str) > maxWidth) return false;
    if (str.includes('http://') || str.includes('https://')) return false;
    if (BADGE_SENTENCE_PUNCT_RE.test(str)) return false;
    if (BADGE_TIMESTAMP_RE.test(str) || BADGE_DATE_RE.test(str)) return false;
    return true;
}

/** 分号分隔且每项 ≤ 6 字的短标签；不符合时返回空数组 */
function parseShortTags(text) {
    if (!/[;；]/.test(text) || text.includes('http') || text.includes('\n')) return [];
    const parts = text.split(/[;；]/).map(s => s.trim()).filter(s => s && !isDiceInvalidValue(s));
    return parts.length > 1 && parts.every(p => p.length <= 6) ? parts : [];
}

/**
 * 统计整张表各列是否统一渲染为气泡（开启「同列气泡统一优化」时生效）：
 * - 自由文本列始终纯文本
 * - 标签列每项宽度 ≤ 8、其余列每项宽度 ≤ 6，且无句中标点/换行/时间日期/URL 时，整列统一套气泡
 * - 同列只要有一项不符合，整列统一纯文本
 * @returns {Map<number, boolean>}
 */
export function computeTableBadgeEligibleCols(table, config, playerName) {
    const map = new Map();
    if (!table || !Array.isArray(table.rows) || table.rows.length === 0) return map;
    if (!isDiceUnifiedBadgeEnabled(config)) return map;

    const numericBadgeOn = isDiceNumericBadgeEnabled(config);
    const visibleCols = Array.isArray(table.visibleColIndices) && table.visibleColIndices.length > 0
        ? table.visibleColIndices
        : (Array.isArray(table.headers) ? table.headers.map((_, i) => i).filter(i => i > 0) : []);

    for (const cIdx of visibleCols) {
        const kind = getBadgeColumnKind(normalizeCellValue(table.headers?.[cIdx]));
        if (kind === 'text') {
            map.set(cIdx, false);
            continue;
        }
        const maxWidth = kind === 'label' ? BADGE_LABEL_MAX_WIDTH : BADGE_AUTO_MAX_WIDTH;
        let validCount = 0;
        let allCanBeBadged = true;
        for (const row of table.rows) {
            const raw = normalizeDisplayNewlines(normalizeCellValue(row?.cells?.[cIdx])).trim();
            if (!raw || raw === 'auto_merged') continue;
            const displayStr = replaceUserPlaceholders(raw, playerName);
            if (!displayStr || isDiceInvalidValue(displayStr)) continue;
            validCount++;
            const isNumeric = NUMERIC_VALUE_TOKEN_RE.test(displayStr)
                || NUMERIC_LEVEL_RE.test(displayStr)
                || Boolean(parseNumericCompoundValue(displayStr));
            const canBeBadged = isNumeric
                ? numericBadgeOn
                : parseShortTags(displayStr).length > 0 || isConciseShortBadgeCandidate(displayStr, maxWidth);
            if (!canBeBadged) {
                allCanBeBadged = false;
                break;
            }
        }
        if (validCount > 0) {
            map.set(cIdx, allCanBeBadged);
        }
    }
    return map;
}

export function isDiceInvalidValue(value) {
    const lowered = String(value ?? '').trim().toLowerCase();
    if (!lowered) return false;
    return INVALID_VALUES.has(lowered);
}

export function formatDisplayHeader(rawHeaderName, diceCompat = true) {
    const raw = String(rawHeaderName ?? '').trim();
    if (!raw || !diceCompat) return raw;
    const stripped = raw.replace(/[\(（\[【][^)）\]】]*[\)）\]】]/g, '').trim();
    return stripped || raw;
}

export function replaceUserPlaceholders(text, playerName) {
    const str = String(text ?? '');
    if (!str) return str;
    const resolvedName = typeof playerName === 'string' ? playerName.trim() : getSillyTavernUserName();
    if (!resolvedName) return str;
    return str
        .replace(/<user>/gi, resolvedName)
        .replace(/\{\{user\}\}/gi, resolvedName);
}

export function isCharacterTableName(tableName) {
    const lower = String(tableName || '').toLowerCase();
    return CHARACTER_TABLE_KEYWORDS.some(kw => lower.includes(kw));
}

/**
 * 解析逗号分隔的角色名别名（与骰子前端一致：最长名称为主 key，同长靠前优先）
 */
export function parseCharacterName(rawName) {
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

export function formatCardTitleDisplay(tableName, rawTitle, config, playerName) {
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
export function buildCharacterRefIndex(allTables, playerName) {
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

export function lookupCharacterRef(charRefIndex, name, selfContext = null) {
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

export function getDiceBadgeStyle(text, numericBadgeEnabled = false, options = null) {
    const str = String(text ?? '').trim();
    if (!str || str.includes('\n')) return '';
    if (options?.unified && options.shortBadgeEligible === false) return '';
    if (NUMERIC_VALUE_TOKEN_RE.test(str) || NUMERIC_LEVEL_RE.test(str)) {
        return numericBadgeEnabled ? 'acu-badge-neutral' : '';
    }
    if (options && typeof options === 'object' && options.unified) {
        return isConciseShortBadgeCandidate(str) ? 'acu-badge-neutral' : '';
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
export function parseNumericCompoundValue(str) {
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
export function parseRelationshipString(str) {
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
export function parseAttributeString(str) {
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

const DIALOGUE_LINE_RE = /^([^：:「」『』“”"，。！？；;\n]{1,12})[：:]\s*([「『“"].*[」』”"])[；;]?$/;
const DIALOGUE_SEMICOLON_RE = /([」』”"])\s*[；;]\s*(?=[^：:「」『』“”"，。！？；;\n]{1,12}[：:]\s*[「『“"])/g;

/**
 * 解析对话记录：每句为 人名：「原话」，用换行或分号分隔。
 * 只要有一句不符合就返回空数组，按普通文本显示
 */
export function parseDialogueLines(text) {
    const lines = normalizeDisplayNewlines(text)
        .replace(DIALOGUE_SEMICOLON_RE, '$1\n')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
    const result = [];
    for (const line of lines) {
        const match = line.match(DIALOGUE_LINE_RE);
        if (!match) return [];
        result.push({ name: match[1].trim(), quote: match[2].trim() });
    }
    return result;
}

export function isDialogueAlignEnabled(config) {
    return config?.specDialogueAlign === true;
}

/** 对话渲染为「人名列 + 台词列」；不是对话时返回空字符串 */
export function renderDialogueHtml(text) {
    const lines = parseDialogueLines(text);
    if (lines.length === 0) return '';
    const cells = lines.map(({ name, quote }) =>
        `<span class="acu-dialogue-name">${escapeHtml(name)}</span><span class="acu-dialogue-text">${escapeHtml(quote)}</span>`
    ).join('');
    return `<span class="acu-dialogue">${cells}</span>`;
}

/**
 * 渲染单元格内容（兼容骰子前端显示）
 * @returns {{ headerName: string, contentHtml: string, hideLabel: boolean, shouldRender: boolean, isRichBlock: boolean }}
 */
export function renderDiceCellContent({
    rawHeaderName,
    cell,
    config,
    charRefIndex = null,
    selfContext = null,
    playerName,
    allowHideLabel = true,
    hideInvalid = true,
    shortBadgeEligible = null,
}) {
    const diceCompat = isDiceDisplayCompatEnabled(config);
    const activeCharRefIndex = isDiceCharPreviewEnabled(config) ? charRefIndex : null;
    const numericBadgeOn = isDiceNumericBadgeEnabled(config);
    const unifiedBadgeOn = isDiceUnifiedBadgeEnabled(config);
    const rawHeader = String(rawHeaderName ?? '').trim() || '属性';
    const isTextCol = unifiedBadgeOn && getBadgeColumnKind(rawHeader) === 'text';
    const badgeOpts = { unified: unifiedBadgeOn, shortBadgeEligible: isTextCol ? false : shortBadgeEligible };
    const headerName = formatDisplayHeader(rawHeader, diceCompat);
    const rawText = normalizeDisplayNewlines(normalizeCellValue(cell)).trim();

    // 表格特化「对话分列对齐」：独立于骰子兼容开关，默认关闭
    if (isDialogueAlignEnabled(config)) {
        const dialogueHtml = renderDialogueHtml(diceCompat ? replaceUserPlaceholders(rawText, playerName) : rawText);
        if (dialogueHtml) {
            return { headerName, contentHtml: dialogueHtml, hideLabel: false, shouldRender: true, isRichBlock: true };
        }
    }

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
        const badgeStyle = getDiceBadgeStyle(displayStr, numericBadgeOn, badgeOpts);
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
                const nameHtml = `<span class="acu-relation-name">${escapeHtml(rel.name)}</span>`;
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
        if (!isTextCol && parts.length > 1 && parts.every(p => p.length <= 6)) {
            const tagsHtml = parts.map(part => {
                const subStyle = getDiceBadgeStyle(part, numericBadgeOn, badgeOpts) || 'acu-badge-neutral';
                return `<span class="acu-badge ${subStyle}">${escapeHtml(part)}</span>`;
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

    // 5. 骰子/MVU 复合数值格式（开启「数值气泡徽章」时采用统一中性主题气泡，不再刺眼发绿）
    if (numericBadgeOn) {
        const numericCompound = parseNumericCompoundValue(displayStr);
        if (numericCompound) {
            const parts = [`<span class="acu-badge acu-badge-neutral">${escapeHtml(numericCompound.value)}</span>`];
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

    // 6. 普通短文本 / 状态小徽章（支持开启「同列气泡统一优化」消除同列一边有气泡一边无气泡）
    const badgeStyle = getDiceBadgeStyle(displayStr, numericBadgeOn, badgeOpts);
    const safeText = escapeHtmlWithLineBreaks(displayStr);
    return {
        headerName,
        contentHtml: badgeStyle ? `<span class="acu-badge ${badgeStyle}">${safeText}</span>` : safeText,
        hideLabel: false,
        shouldRender: true,
        isRichBlock: false,
    };
}

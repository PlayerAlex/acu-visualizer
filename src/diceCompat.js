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
import { escapeAttr, escapeHtml, normalizeCellValue } from './utils.js';

const INVALID_VALUES = new Set([
    '-', '--', '—', 'null', 'none', '无', '空', 'n/a', 'undefined', '/', 'nil',
]);

const IDENTITY_HEADER_KEYWORDS = ['身份'];
const RELATIONSHIP_HEADER_KEYWORDS = ['关系', '人际'];
const STATUS_BADGE_VALUES = new Set(['是', '否', '有', '无', '死亡', '存活']);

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

export function getDiceBadgeStyle(text) {
    const str = String(text ?? '').trim();
    if (!str) return '';
    if (/^[0-9]+%?$/.test(str) || /^Lv\.\d+$/i.test(str)) return 'acu-badge-green';
    if (str.length <= 6 && !str.includes('http')) return 'acu-badge-neutral';
    if (STATUS_BADGE_VALUES.has(str)) return 'acu-badge-neutral';
    return '';
}

function isIdentityHeader(headerName) {
    const lower = String(headerName || '').toLowerCase();
    return IDENTITY_HEADER_KEYWORDS.some(kw => lower.includes(kw));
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
 * 支持「人名:关系; 人名:关系」「与人名:关系」「人名(关系);人名(关系)」
 */
export function parseRelationshipString(str) {
    const rawStr = String(str ?? '').trim();
    if (!rawStr) return [];
    const results = [];
    const parts = rawStr.split(/[;；]/);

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

function isRelationshipCandidate(value, headerName) {
    const str = String(value ?? '').trim();
    if (!str) return false;
    const lowerHeader = String(headerName || '').toLowerCase();
    if (RELATIONSHIP_HEADER_KEYWORDS.some(kw => lowerHeader.includes(kw))) return true;
    return /^[^(（;；]+[(（][^)）]+[)）](?:[;；][^(（;；]+[(（][^)）]+[)）])+$/.test(str);
}

/**
 * 解析属性键值对 / JSON 对象：
 * - JSON 对象：{"力量": 80, "敏捷": 70}
 * - 键值对："力量:80; 敏捷:70" 或 "HP:100/100; MP:50/50"
 * 严格整段校验，绝不误吞普通句子或时间字段
 */
export function parseAttributeString(str) {
    const rawStr = String(str ?? '').trim();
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
                        } else if (typeof v === 'string' && /^-?\d+(?:\.\d+)?%?(?:\/\d+)?$/.test(v.trim())) {
                            parsed.push({ name: k, value: v.trim() });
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
    const parts = rawStr.split(/[,;，；\s]+/).map(s => s.trim()).filter(Boolean);
    if (parts.length === 0) return [];

    const results = [];
    for (const part of parts) {
        const m = part.match(/^"?([\u4e00-\u9fa5a-zA-Z_][\u4e00-\u9fa5a-zA-Z0-9_]*)"?\s*[:：]\s*"?(-?\d+(?:\.\d+)?%?(?:\/\d+)?)"?$/);
        if (!m) return [];
        results.push({ name: m[1], value: m[2] });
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
export function renderDiceCellContent({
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
    const rawHeader = String(rawHeaderName ?? '').trim() || '属性';
    const headerName = formatDisplayHeader(rawHeader, diceCompat);
    const rawText = normalizeCellValue(cell).trim();

    if (!diceCompat) {
        return {
            headerName: rawHeader,
            contentHtml: escapeHtml(rawText || '—'),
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
        const badgeStyle = getDiceBadgeStyle(displayStr);
        const safe = escapeHtml(displayStr);
        return {
            headerName,
            contentHtml: badgeStyle ? `<span class="acu-badge ${badgeStyle}">${safe}</span>` : safe,
            hideLabel: false,
            shouldRender: true,
            isRichBlock: false,
        };
    }

    // 1. 人际关系拆分渲染（须至少含一条有效 "人名:关系" 或 "人名(关系)" 结构，防止误吞“关系说明”等纯叙述列）
    if (isRelationshipCandidate(displayStr, headerName)) {
        const relations = parseRelationshipString(displayStr).filter(rel =>
            !rel.relation || !isDiceInvalidValue(rel.relation)
        );
        if (relations.length > 0 && relations.some(rel => rel.relation)) {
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
                hideLabel: allowHideLabel,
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

    // 4. 通用短标签分号拆分（骰子前端 shortTags：分号分隔且每项 ≤ 6 字）
    if (/[;；]/.test(displayStr) && !displayStr.includes('http')) {
        const parts = displayStr
            .split(/[;；]/)
            .map(s => s.trim())
            .filter(s => s && !isDiceInvalidValue(s));
        if (parts.length > 1 && parts.every(p => p.length <= 6)) {
            const tagsHtml = parts.map(part => {
                const refHit = lookupCharacterRef(activeCharRefIndex, part, selfContext);
                const subStyle = getDiceBadgeStyle(part) || 'acu-badge-neutral';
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
                contentHtml: escapeHtml(parts.join('; ')),
                hideLabel: false,
                shouldRender: true,
                isRichBlock: false,
            };
        }
    }

    // 5. 普通短文本 / 数值 / 状态小徽章
    const badgeStyle = getDiceBadgeStyle(displayStr);
    const safeText = escapeHtml(displayStr);
    return {
        headerName,
        contentHtml: badgeStyle ? `<span class="acu-badge ${badgeStyle}">${safeText}</span>` : safeText,
        hideLabel: false,
        shouldRender: true,
        isRichBlock: false,
    };
}

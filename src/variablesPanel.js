/**
 * 变量可视化面板（严格对齐骰子前端 MVU / ERA / LWB 框架探测，绝不误读酒馆/预设杂项内部变量）：
 * 1. 按 LWB（需存在 LWB_Guard 与显式 LWB_* 标记） / ERA（需存在 ERAMetaData 或 stat_data） / MVU（window.Mvu.getMvuData().stat_data）精准读取
 * 2. 若 TavernHelper.getVariables 返回显式 stat_data 对象亦可兼容读取，绝不把无关聊天变量塞进面板
 * 3. 自动过滤 $meta 等内部键，支持「全部 / 仅数值」模式切换与实时关键词过滤
 */

import { TAB_VARIABLES } from './constants.js';
import { getHostWindow } from './host.js';
import { escapeAttr, escapeHtml, escapeHtmlWithLineBreaks } from './utils.js';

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
export function readLiveVariablesSnapshot() {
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

export function renderVariablesPanelHtml(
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

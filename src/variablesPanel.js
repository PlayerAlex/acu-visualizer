/**
 * 变量可视化面板（兼容 MVU / ERA / LWB / SillyTavern & TavernHelper 聊天变量）：
 * 1. 自动探测多源变量（window.Mvu.getMvuData → TavernHelper.getVariables → SillyTavern.chatMetadata.variables）
 * 2. 将多层变量树以卡片分组形式直观呈现，自动过滤系统内部键（$meta / __*）
 * 3. 支持「全部 / 仅数值」模式切换与实时关键词过滤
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

function isNumericDisplayValue(v) {
    if (typeof v === 'number' && Number.isFinite(v)) return true;
    if (typeof v !== 'string') return false;
    const s = v.trim();
    return /^-?\d+(?:\.\d+)?%?(?:\/\d+(?:\.\d+)?)?$/.test(s)
        || /^-?\d+(?:\.\d+)?\s*[,，]?\s*\[\s*-?\d+/.test(s);
}

/**
 * 读取当前聊天的变量数据（按 MVU -> TavernHelper -> SillyTavern chatMetadata 优先级探测）
 */
export function readLiveVariablesSnapshot() {
    const wins = getCandidateWindows();

    // 1. 优先尝试 MVU 框架（window.Mvu.getMvuData）
    for (const w of wins) {
        try {
            if (w.Mvu && typeof w.Mvu.getMvuData === 'function') {
                const mvuData = w.Mvu.getMvuData({ type: 'message', message_id: 'latest' });
                if (isPlainObject(mvuData)) {
                    const stat = isPlainObject(mvuData.stat_data) ? mvuData.stat_data : mvuData;
                    if (Object.keys(stat).length > 0) {
                        return { source: 'MVU', data: stat };
                    }
                }
            }
        } catch {
            // ignore
        }
    }

    // 2. 其次尝试 TavernHelper / JS-Slash-Runner 变量 API
    for (const w of wins) {
        try {
            const getVars = (w.TavernHelper && typeof w.TavernHelper.getVariables === 'function' && w.TavernHelper.getVariables)
                || (typeof w.getVariables === 'function' && w.getVariables);
            if (getVars) {
                const msgVars = getVars({ type: 'message' });
                if (isPlainObject(msgVars)) {
                    const stat = isPlainObject(msgVars.stat_data) ? msgVars.stat_data : msgVars;
                    if (Object.keys(stat).length > 0) {
                        return { source: '酒馆消息变量', data: stat };
                    }
                }
                const chatVars = getVars({ type: 'chat' });
                if (isPlainObject(chatVars)) {
                    const stat = isPlainObject(chatVars.stat_data) ? chatVars.stat_data : chatVars;
                    if (Object.keys(stat).length > 0) {
                        return { source: '酒馆聊天变量', data: stat };
                    }
                }
            }
        } catch {
            // ignore
        }
    }

    // 3. 兜底读取 SillyTavern.chatMetadata.variables（ERA / LWB / 原生聊天变量）
    for (const w of wins) {
        try {
            const meta = w.SillyTavern?.chatMetadata;
            const vars = meta?.variables;
            if (isPlainObject(vars) && Object.keys(vars).length > 0) {
                if (isPlainObject(vars.stat_data) && Object.keys(vars.stat_data).length > 0) {
                    return { source: 'ERA / Stat', data: vars.stat_data };
                }
                return { source: '聊天变量', data: vars };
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
                <span>${Object.keys(rootData).length === 0 ? '当前聊天未检测到 MVU / ERA / 酒馆变量数据' : '未找到匹配的变量项'}</span>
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

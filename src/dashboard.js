/**
 * 仪表盘渲染（同时支持“嵌入最新消息内”与“导航悬浮窗”两种模式）
 * 已适配《人物日记表》14 表与通用模板自动初始化、安全 HTML 转义、展开状态持久化
 */

import { DASHBOARD_SLOT_IDS, TAB_DASHBOARD } from './constants.js';
import { getJQ } from './host.js';
import {
    getDashConfig,
    getDashEmbCollapsed,
    saveDashConfig,
    saveDashEmbCollapsed,
} from './storage.js';
import { escapeAttr, escapeHtml, getIconForTableName, normalizeCellValue } from './utils.js';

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

export function renderDashboardHtml(tablesByName, { isEmbedded = false, isDashEditing = false } = {}) {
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

export function findLastAiMessageBlock($) {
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

export function mountEmbeddedDashboard(htmlContent, themeClass, cssVarsInline, { isDashEditing = false } = {}) {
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

export function toggleEmbeddedDashboardCollapse($container) {
    const nextCollapsed = !getDashEmbCollapsed();
    saveDashEmbCollapsed(nextCollapsed);
    $container.find('.acu-dash-content-wrapper').toggleClass('is-collapsed', nextCollapsed);
    $container.find('.acu-dash-ctrl-bar').toggleClass('expanded', !nextCollapsed);
    $container.find('#acu-btn-dash-edit-emb').toggle(!nextCollapsed);
}

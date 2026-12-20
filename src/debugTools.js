/**
 * 轻量 Debug 控制台与运行时诊断模块：
 * - 环形日志缓存（最多 200 条 info / warn / error），零性能负担
 * - 汇总数据库 API / V2 API / 聊天上下文 / 表格数 / Diff / 收藏 / 图标 / 正则等诊断摘要
 */

import { ROOT_CLASS, SCRIPT_VERSION } from './constants.js';
import { getAllFavorites } from './favorites.js';
import { getDB, getDBv2, getHistoryContextKey, getHostWindow, getJQ, showToast } from './host.js';
import { getAllIconPresets } from './iconPresets.js';
import { getStorageModeLabel } from './kvStore.js';
import { getConfig } from './storage.js';
import { buildCssVarsObject, cssVarsToInlineStyle } from './styles.js';
import { getActiveRegexPreset, isRegexAutoApplyEnabled } from './tableRegex.js';
import { escapeAttr, escapeHtml } from './utils.js';

const MAX_DEBUG_LOGS = 200;
const debugLogs = [];

function formatTime(ts) {
    const d = new Date(ts);
    const pad = n => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function pushDebugLog(level, message, detail = '') {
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

export function getDebugLogs() {
    return [...debugLogs];
}

export function clearDebugLogs() {
    debugLogs.length = 0;
}

export function collectRuntimeDiagnostics(tablesByName = null) {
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
        storageMode: getStorageModeLabel(),
        favoritesCount: getAllFavorites().length,
        iconPresetsCount: getAllIconPresets().length,
        activeRegexPreset: activeRegex?.name || '无',
        regexAutoApply: isRegexAutoApplyEnabled(),
    };
}

export function showDebugConsoleModal(tablesByName = null) {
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
                <div class="acu-debug-diag-chip"><span>配置存放</span><strong title="${escapeAttr(d.storageMode)}">${escapeHtml(d.storageMode)}</strong></div>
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

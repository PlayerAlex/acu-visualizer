/**
 * 轻量 Debug 控制台与运行时诊断模块：
 * - 环形日志缓存（最多 200 条 info / warn / error），零性能负担
 * - 汇总数据库 API / V2 API / 聊天上下文 / 表格数 / Diff / 收藏 / 图标 / 正则等诊断摘要
 */

import { ROOT_CLASS, SCRIPT_VERSION } from './constants.js';
import { getAllFavorites } from './favorites.js';
import {
    getDB,
    getDBv2,
    getHistoryContextKey,
    getHostDocument,
    getHostWindow,
    getJQ,
    inspectDatabaseCapabilities,
    showToast,
} from './host.js';
import { getAllIconPresets } from './iconPresets.js';
import { getStorageModeLabel, getStorageTelemetry, invalidateAllCaches } from './kvStore.js';
import { getConfig, getStorageCacheStats } from './storage.js';
import { STYLE_IDS, buildCssVarsObject, cssVarsToInlineStyle } from './styles.js';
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

function formatBytesShort(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function collectRuntimeDiagnostics(tablesByName = null) {
    const api = getDB();
    const v2 = getDBv2();
    const caps = inspectDatabaseCapabilities();
    const storage = getStorageTelemetry();
    const cacheStats = getStorageCacheStats();
    const config = getConfig();
    const tables = tablesByName && typeof tablesByName === 'object' ? Object.values(tablesByName) : [];
    const totalRows = tables.reduce((acc, t) => acc + (Array.isArray(t?.rows) ? t.rows.length : 0), 0);
    const activeRegex = getActiveRegexPreset();
    let noticeBubbleDiag = null;
    try {
        const doc = getHostDocument();
        const win = getHostWindow();
        if (doc) {
            const dbStyleEl = doc.getElementById(STYLE_IDS.DB_BEAUTIFY);
            const bubbleEl = typeof doc.querySelector === 'function'
                ? (doc.querySelector('.acu-notice-bubble') || doc.querySelector('[class*="notice-bubble"]'))
                : null;
            const sfcStyles = typeof doc.querySelectorAll === 'function'
                ? Array.from(doc.querySelectorAll('style[data-acu-v2-sfc]')).length
                : 0;
            const cs = bubbleEl && win && typeof win.getComputedStyle === 'function'
                ? win.getComputedStyle(bubbleEl)
                : null;
            noticeBubbleDiag = {
                hasDbBeautifyStyle: Boolean(dbStyleEl),
                isDbBeautifyLastInHead: Boolean(dbStyleEl && doc.head && doc.head.lastElementChild === dbStyleEl),
                sfcStyleCount: sfcStyles,
                syncDbPopup: config.syncDbPopup !== false,
                bubblePresent: Boolean(bubbleEl),
                bubbleClass: bubbleEl ? String(bubbleEl.className || '') : '',
                bubbleBoxShadow: cs ? String(cs.boxShadow || '') : '',
                bubbleBorderTop: cs ? String(cs.borderTop || '') : '',
            };
        }
    } catch {
        noticeBubbleDiag = null;
    }
    return {
        version: `V${SCRIPT_VERSION}`,
        hasAcuApi: Boolean(api),
        hasAcuV2Api: Boolean(v2),
        apiVersion: caps.apiVersion || '',
        hasNoticeBubble: caps.canNoticeBubble,
        noticeBubbleDiag,
        capabilities: caps,
        storage,
        cacheStats,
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

export function showDebugConsoleModal(tablesByName = null, { onRefreshCaches } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-debug-console-overlay').remove();

    const config = getConfig();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const styleAttr = escapeAttr(cssVarsToInlineStyle(buildCssVarsObject(config)));
    let levelFilter = 'all';

    const renderDiagHtml = () => {
        const d = collectRuntimeDiagnostics(tablesByName);
        const caps = d.capabilities || {};
        const capTags = [
            caps.canCrud ? 'CRUD' : '',
            caps.canLocks ? '表锁' : '',
            caps.canHistorySnapshots ? '历史快照' : '',
            caps.canRefreshWorldbook ? '世界书刷新' : '',
            caps.canCallbacks ? '事件回调' : '',
            caps.canNoticeBubble ? '气泡同步' : '',
        ].filter(Boolean);
        const apiLabel = `${d.hasAcuApi ? '已连接' : '未检测'} / ${d.hasAcuV2Api ? (d.apiVersion || '2.2+ V2') : '旧版'}`;
        const storageDetail = d.storage?.serverAvailable
            ? `云端 ${formatBytesShort(d.storage.serverBytes)} (${d.storage.serverKeyCount}项) · 本地 ${formatBytesShort(d.storage.localBytes)}`
            : `本地 ${formatBytesShort(d.storage?.localBytes || 0)} (${d.storage?.localKeyCount || 0}项)`;
        const cacheDetail = `${d.cacheStats?.memCacheKeys || 0} 内存键 · ${d.storage?.registeredCaches?.length || 0} 缓存域 · 快照 ${formatBytesShort(d.storage?.snapshotBytes || 0)}`;
        return `
            <div class="acu-debug-diag-grid">
                <div class="acu-debug-diag-chip"><span>版本</span><strong>${escapeHtml(d.version)}</strong></div>
                <div class="acu-debug-diag-chip"><span>ACU / V2 API</span><strong>${escapeHtml(apiLabel)}</strong></div>
                <div class="acu-debug-diag-chip"><span>数据库能力</span><strong title="${escapeAttr(capTags.join(' / ') || '无')}">${escapeHtml(capTags.join(' · ') || '未检测到接口')}</strong></div>
                <div class="acu-debug-diag-chip"><span>当前数据</span><strong>${d.tableCount} 表 / ${d.totalRows} 行</strong></div>
                <div class="acu-debug-diag-chip"><span>主题 / 数据库</span><strong>${escapeHtml(d.theme)} / ${escapeHtml(d.dbTheme)}</strong></div>
                <div class="acu-debug-diag-chip"><span>配置存放</span><strong title="${escapeAttr(d.storageMode)}">${escapeHtml(d.storageMode)}</strong></div>
                <div class="acu-debug-diag-chip"><span>存储占用</span><strong title="${escapeAttr(storageDetail)}">${escapeHtml(storageDetail)}</strong></div>
                <div class="acu-debug-diag-chip"><span>缓存状态</span><strong title="${escapeAttr(cacheDetail)}">${escapeHtml(cacheDetail)}</strong></div>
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
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="acu-dialog-btn" id="acu-debug-refresh"><i class="fa-solid fa-rotate"></i> 刷新诊断</button>
                        <button type="button" class="acu-dialog-btn" id="acu-debug-reload-cache" title="重载全部内存缓存并重新读取服务端配置与数据库快照（不清除用户设置）"><i class="fa-solid fa-arrows-rotate"></i> 重载缓存</button>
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
    $overlay.find('#acu-debug-reload-cache').on('click', () => {
        invalidateAllCaches({ keepSnapshots: true });
        if (typeof onRefreshCaches === 'function') {
            try { onRefreshCaches(); } catch { /* ignore */ }
        }
        $overlay.find('#acu-debug-diag-box').html(renderDiagHtml());
        renderLogs();
        pushDebugLog('info', '已手动重载前端运行期缓存并同步最新数据');
        showToast('success', '已重载前端缓存并重新读取数据');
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

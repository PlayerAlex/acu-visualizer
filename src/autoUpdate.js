/**
 * 自动更新与远程版本检测模块（GitHub + 多 CDN 镜像容灾）：
 * - 兼容「在线自动更新版」引导脚本（实时热更新 + 缓存清理）与「离线完整版」手动版本检测
 * - 并发查询多镜像 dist/version.json 并优选最高版本号，兼顾国内直连速度与发布秒级可见性
 */

import {
    AUTO_UPDATE_BRANCH,
    AUTO_UPDATE_MIRRORS,
    AUTO_UPDATE_REPO,
    EVENT_NS,
    ROOT_CLASS,
    SCRIPT_VERSION,
    UPDATER_GLOBAL_KEY,
} from './constants.js';
import { getHostDocument, getHostWindow, getJQ, showToast } from './host.js';
import { getConfig } from './storage.js';
import { buildCssVarsObject, cssVarsToInlineStyle } from './styles.js';
import { escapeAttr, escapeHtml } from './utils.js';

export function compareVersionStrings(a, b) {
    const parse = val => String(val || '')
        .trim()
        .replace(/^v/i, '')
        .split(/[^0-9]+/)
        .filter(Boolean)
        .map(n => Number.parseInt(n, 10) || 0);
    const pa = parse(a);
    const pb = parse(b);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
        const na = pa[i] || 0;
        const nb = pb[i] || 0;
        if (na > nb) return 1;
        if (na < nb) return -1;
    }
    return 0;
}

export function buildMirrorUrl(mirror, ref, relPath, cacheBust = '') {
    const safeRef = encodeURIComponent(String(ref || AUTO_UPDATE_BRANCH));
    const base = String(mirror?.baseTemplate || '').replace('{ref}', safeRef);
    const cleanPath = String(relPath || '').replace(/^\/+/, '');
    const sep = cleanPath.includes('?') ? '&' : '?';
    return cacheBust ? `${base}${cleanPath}${sep}_t=${encodeURIComponent(cacheBust)}` : `${base}${cleanPath}`;
}

export function getLoaderRuntimeBridge() {
    const hostWin = getHostWindow();
    if (hostWin && hostWin[UPDATER_GLOBAL_KEY] && typeof hostWin[UPDATER_GLOBAL_KEY] === 'object') {
        return hostWin[UPDATER_GLOBAL_KEY];
    }
    if (typeof window !== 'undefined' && window[UPDATER_GLOBAL_KEY] && typeof window[UPDATER_GLOBAL_KEY] === 'object') {
        return window[UPDATER_GLOBAL_KEY];
    }
    return null;
}

export function getAutoUpdateRuntimeInfo() {
    const bridge = getLoaderRuntimeBridge();
    return {
        currentVersion: SCRIPT_VERSION,
        isAutoLoader: Boolean(bridge && bridge.mode === 'auto-loader'),
        repo: (bridge && bridge.repo) || AUTO_UPDATE_REPO,
        branch: (bridge && bridge.branch) || AUTO_UPDATE_BRANCH,
        source: (bridge && bridge.source) || 'offline-bundle',
        cachedVersion: (bridge && bridge.cachedVersion) || null,
        loaderVersion: (bridge && bridge.loaderVersion) || null,
        lastCheckedAt: (bridge && bridge.lastCheckedAt) || null,
    };
}

export function getLoaderDownloadUrl() {
    return `https://cdn.jsdelivr.net/gh/${AUTO_UPDATE_REPO}@${AUTO_UPDATE_BRANCH}/dist/${encodeURIComponent('可视化前端-自动更新版.json')}`;
}

export function getRepoReleasesUrl() {
    return `https://github.com/${AUTO_UPDATE_REPO}`;
}

async function fetchJsonWithTimeout(url, timeoutMs, fetchImpl) {
    const doFetch = fetchImpl || (typeof fetch === 'function' ? fetch : getHostWindow()?.fetch);
    if (typeof doFetch !== 'function') {
        throw new Error('当前环境不支持 fetch');
    }
    const AbortCtor = typeof AbortController === 'function' ? AbortController : getHostWindow()?.AbortController;
    const ctrl = AbortCtor ? new AbortCtor() : null;
    const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch { /* ignore */ } }, timeoutMs) : null;
    try {
        const res = await doFetch(url, {
            cache: 'no-store',
            signal: ctrl ? ctrl.signal : undefined,
        });
        if (!res || !res.ok) {
            throw new Error(`HTTP ${res ? res.status : 'unknown'}`);
        }
        return await res.json();
    } finally {
        if (timer) clearTimeout(timer);
    }
}

/**
 * 并发探测所有镜像的 dist/version.json，优选版本号最高且格式合法的清单
 */
export async function fetchRemoteVersionManifest({ timeoutMs = 5500, fetchImpl = null, mirrors = AUTO_UPDATE_MIRRORS } = {}) {
    const bust = String(Date.now());
    const tasks = (mirrors || AUTO_UPDATE_MIRRORS).map(async mirror => {
        const url = buildMirrorUrl(mirror, AUTO_UPDATE_BRANCH, 'dist/version.json', bust);
        const data = await fetchJsonWithTimeout(url, timeoutMs, fetchImpl);
        if (!data || typeof data !== 'object' || typeof data.version !== 'string' || !data.version.trim()) {
            throw new Error('清单缺少有效 version 字段');
        }
        return {
            version: data.version.trim(),
            tag: typeof data.tag === 'string' && data.tag.trim() ? data.tag.trim() : `v${data.version.trim()}`,
            bundleFile: typeof data.bundleFile === 'string' && data.bundleFile.trim() ? data.bundleFile.trim() : 'dist/acu-visualizer.js',
            sha256: typeof data.sha256 === 'string' ? data.sha256.trim() : '',
            size: Number(data.size) || 0,
            changelog: typeof data.changelog === 'string' ? data.changelog.trim() : '',
            source: mirror.name || 'CDN',
            url,
        };
    });

    const settled = await Promise.allSettled(tasks);
    const okList = settled.filter(r => r.status === 'fulfilled').map(r => r.value);
    if (okList.length === 0) {
        const firstErr = settled.find(r => r.status === 'rejected')?.reason;
        throw new Error(firstErr?.message || '所有镜像源均请求失败，请检查网络或代理设置');
    }

    okList.sort((a, b) => compareVersionStrings(b.version, a.version));
    return okList[0];
}

/**
 * 清理浏览器 Cache API 与自动更新引导器 IndexedDB 中的脚本缓存（绝不触碰用户配置、主题与收藏数据）
 */
export async function clearAutoUpdateCaches() {
    let removedCacheEntries = 0;
    const wins = [];
    if (typeof window !== 'undefined') wins.push(window);
    const hw = getHostWindow();
    if (hw && !wins.includes(hw)) wins.push(hw);

    const urlPatterns = [
        AUTO_UPDATE_REPO.toLowerCase(),
        'acu-visualizer.js',
        'dist/version.json',
    ];

    for (const w of wins) {
        try {
            if (!w || !w.caches || typeof w.caches.keys !== 'function') continue;
            const cacheNames = await w.caches.keys();
            for (const name of cacheNames) {
                const cache = await w.caches.open(name);
                const requests = await cache.keys();
                for (const req of requests) {
                    const lowerUrl = String(req?.url || '').toLowerCase();
                    if (urlPatterns.some(pat => lowerUrl.includes(pat))) {
                        const ok = await cache.delete(req);
                        if (ok) removedCacheEntries++;
                    }
                }
            }
        } catch {
            // ignore Cache API restrictions
        }
    }

    const bridge = getLoaderRuntimeBridge();
    if (bridge && typeof bridge.clearLoaderCache === 'function') {
        try {
            await bridge.clearLoaderCache();
        } catch {
            // ignore
        }
    }
    return removedCacheEntries;
}

export async function triggerImmediateScriptUpdate({ reload = false } = {}) {
    await clearAutoUpdateCaches();
    const bridge = getLoaderRuntimeBridge();
    if (!reload && bridge && typeof bridge.forceUpdate === 'function') {
        const res = await bridge.forceUpdate();
        return { ok: true, mode: 'hot-swap', version: res?.version || SCRIPT_VERSION, source: res?.source || '' };
    }
    const hw = getHostWindow();
    if (hw && hw.location && typeof hw.location.reload === 'function') {
        hw.location.reload();
        return { ok: true, mode: 'reload' };
    }
    if (typeof window !== 'undefined' && window.location && typeof window.location.reload === 'function') {
        window.location.reload();
        return { ok: true, mode: 'reload' };
    }
    return { ok: false, mode: 'unsupported' };
}

export function showAutoUpdateModal() {
    const $ = getJQ();
    const doc = getHostDocument();
    if (!$) return;
    $('.acu-auto-update-overlay').remove();

    const config = getConfig();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const styleAttr = escapeAttr(cssVarsToInlineStyle(buildCssVarsObject(config)));
    const info = getAutoUpdateRuntimeInfo();
    const loaderUrl = getLoaderDownloadUrl();
    const repoUrl = getRepoReleasesUrl();

    const modeBadge = info.isAutoLoader
        ? '<span class="acu-panel-pill" style="background:color-mix(in srgb, var(--acu-accent) 18%, transparent);color:var(--acu-accent);border:1px solid color-mix(in srgb, var(--acu-accent) 45%, transparent);">在线自动更新模式</span>'
        : '<span class="acu-panel-pill">离线完整包模式</span>';

    const $overlay = $(`
        <div class="acu-edit-overlay acu-sub-overlay acu-auto-update-overlay ${ROOT_CLASS} ${themeCls}" style="${styleAttr}">
            <div class="acu-edit-dialog ${themeCls}" role="dialog" aria-modal="true" style="width:min(94vw, 460px);">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-cloud-arrow-down"></i></span>
                        <span>脚本自动更新</span>
                    </div>
                    <div class="acu-settings-header-right">
                        <button type="button" class="acu-close-btn" id="acu-upd-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>
                <div class="acu-edit-body" style="display:flex;flex-direction:column;gap:12px;padding:14px 16px;">
                    <div class="acu-set-card" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                            <span style="font-weight:700;color:var(--acu-text-main);">当前版本：V${escapeHtml(info.currentVersion)}</span>
                            ${modeBadge}
                        </div>
                        <div style="font-size:12px;color:var(--acu-text-sub);word-break:break-all;">
                            更新源：GitHub (${escapeHtml(info.repo)}) · 多 CDN 镜像容灾${info.isAutoLoader && info.source ? ` · 当前线路：${escapeHtml(info.source)}` : ''}
                        </div>
                    </div>

                    <div id="acu-upd-status-box" class="acu-set-card" style="padding:12px;font-size:12.5px;line-height:1.55;color:var(--acu-text-main);">
                        <i class="fa-solid fa-spinner fa-spin" style="color:var(--acu-accent);margin-right:6px;"></i>正在并发检测多镜像最新版本...
                    </div>

                    <div class="acu-set-card" style="padding:10px 12px;display:flex;gap:10px;align-items:flex-start;">
                        <i class="fa-solid fa-shield-halved" style="color:var(--acu-accent);font-size:15px;margin-top:2px;flex:0 0 auto;"></i>
                        <div style="display:flex;flex-direction:column;gap:3px;font-size:12px;line-height:1.45;">
                            <strong style="color:var(--acu-text-main);">数据安全保证</strong>
                            <span style="color:var(--acu-text-sub);">您的外观主题、表格特化、仪表盘卡槽、排序、收藏夹与书签均保存在酒馆服务端与本机存储中，更新绝不丢失。</span>
                        </div>
                    </div>
                </div>
                <div class="acu-dialog-btns" style="flex-wrap:wrap;gap:8px;">
                    <button type="button" class="acu-dialog-btn" id="acu-upd-recheck"><i class="fa-solid fa-magnifying-glass"></i> 重新检查</button>
                    ${info.isAutoLoader ? `
                        <button type="button" class="acu-dialog-btn" id="acu-upd-force-reload" title="清空脚本缓存并刷新酒馆页面"><i class="fa-solid fa-arrows-rotate"></i> 清缓存刷新</button>
                        <button type="button" class="acu-dialog-btn acu-btn-confirm" id="acu-upd-apply-now"><i class="fa-solid fa-bolt"></i> 立即更新</button>
                    ` : `
                        <a class="acu-dialog-btn acu-btn-confirm" id="acu-upd-download-loader" href="${escapeAttr(loaderUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;"><i class="fa-solid fa-download"></i> 获取自动更新引导包</a>
                    `}
                </div>
            </div>
        </div>
    `.trim());

    $('body').append($overlay);

    const escNs = `${EVENT_NS}_upd_esc_${Date.now()}`;
    const close = () => {
        if (doc) $(doc).off(`keydown${escNs}`);
        $overlay.remove();
    };
    if (doc) {
        $(doc).on(`keydown${escNs}`, e => {
            if (e.key === 'Escape') {
                e.preventDefault();
                close();
            }
        });
    }

    const $statusBox = $overlay.find('#acu-upd-status-box');
    const runCheck = async () => {
        $statusBox.html('<i class="fa-solid fa-spinner fa-spin" style="color:var(--acu-accent);margin-right:6px;"></i>正在并发检测多镜像最新版本...');
        try {
            const manifest = await fetchRemoteVersionManifest();
            const cmp = compareVersionStrings(manifest.version, info.currentVersion);
            const changeLine = manifest.changelog
                ? `<div style="margin-top:6px;padding-top:6px;border-top:1px solid var(--acu-border);color:var(--acu-text-sub);font-size:12px;">更新说明：${escapeHtml(manifest.changelog)}</div>`
                : '';
            if (cmp > 0) {
                $statusBox.html(`
                    <div style="display:flex;align-items:center;gap:6px;font-weight:700;color:var(--acu-accent);">
                        <i class="fa-solid fa-circle-arrow-up"></i>
                        <span>发现新版本：V${escapeHtml(manifest.version)}（线路：${escapeHtml(manifest.source)}）</span>
                    </div>
                    ${changeLine}
                    ${info.isAutoLoader
                        ? '<div style="margin-top:6px;font-size:12px;color:var(--acu-text-sub);">点击下方「立即更新」即可秒级拉取最新脚本并热切换。</div>'
                        : `<div style="margin-top:6px;font-size:12px;color:var(--acu-text-sub);">导入一次「自动更新引导包」覆盖当前脚本，以后即可永久自动跟随最新版（保留同 ID 与全部设置）。<a href="${escapeAttr(repoUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--acu-accent);margin-left:4px;">查看 GitHub 仓库</a></div>`
                    }
                `);
            } else {
                $statusBox.html(`
                    <div style="display:flex;align-items:center;gap:6px;font-weight:700;color:var(--acu-text-main);">
                        <i class="fa-solid fa-circle-check" style="color:var(--acu-accent);"></i>
                        <span>当前已是最新版本（V${escapeHtml(info.currentVersion)} · 线路：${escapeHtml(manifest.source)}）</span>
                    </div>
                    ${changeLine}
                    ${!info.isAutoLoader
                        ? '<div style="margin-top:6px;font-size:12px;color:var(--acu-text-sub);">提示：如需后续像骰子前端一样免手动导入自动更新，可点击下方按钮获取「自动更新引导包」替换导入一次即可。</div>'
                        : ''
                    }
                `);
            }
        } catch (err) {
            $statusBox.html(`
                <div style="color:var(--acu-error-text, #ff6b6b);font-weight:600;">
                    <i class="fa-solid fa-triangle-exclamation" style="margin-right:6px;"></i>检测更新失败：${escapeHtml(err?.message || '网络不可达')}
                </div>
                <div style="margin-top:4px;font-size:12px;color:var(--acu-text-sub);">请稍后点击「重新检查」，或确认网络可访问 jsDelivr / GitHub。</div>
            `);
        }
    };

    $overlay.find('#acu-upd-close').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-auto-update-overlay')) close();
    });
    $overlay.find('#acu-upd-recheck').on('click', () => {
        void runCheck();
    });

    $overlay.find('#acu-upd-apply-now').on('click', async function () {
        const $btn = $(this);
        $btn.prop('disabled', true).html('<i class="fa-solid fa-spinner fa-spin"></i> 更新中...');
        try {
            const res = await triggerImmediateScriptUpdate({ reload: false });
            if (res.ok && res.mode === 'hot-swap') {
                close();
                showToast('success', `已热更新至 V${res.version}${res.source ? ` (${res.source})` : ''}`);
            }
        } catch (err) {
            showToast('error', `更新失败：${err?.message || '请尝试清缓存刷新'}`);
            $btn.prop('disabled', false).html('<i class="fa-solid fa-bolt"></i> 立即更新');
        }
    });

    $overlay.find('#acu-upd-force-reload').on('click', async function () {
        const $btn = $(this);
        $btn.prop('disabled', true).html('<i class="fa-solid fa-spinner fa-spin"></i> 清理并刷新...');
        try {
            await triggerImmediateScriptUpdate({ reload: true });
        } catch (err) {
            showToast('error', `清理缓存失败：${err?.message || '未知错误'}`);
            $btn.prop('disabled', false).html('<i class="fa-solid fa-arrows-rotate"></i> 清缓存刷新');
        }
    });

    void runCheck();
}

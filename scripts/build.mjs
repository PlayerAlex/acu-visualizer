/**
 * 零依赖确定性构建脚本：
 * 1. 将 src/*.js 模块打包为单文件 IIFE (dist/acu-visualizer.js)
 * 2. 生成离线完整版酒馆助手脚本 JSON (dist/可视化前端-V<SCRIPT_VERSION>.json)
 * 3. 生成 GitHub + 多 CDN 自动更新引导脚本 JSON (dist/可视化前端-自动更新版.json)
 * 4. 生成确定性版本与 SHA-256 清单 (dist/version.json)
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
    AUTO_UPDATE_BRANCH,
    AUTO_UPDATE_MIRRORS,
    AUTO_UPDATE_REPO,
    INSTANCE_KEY,
    SCRIPT_ID,
    SCRIPT_VERSION,
    STORAGE_KEYS,
    UPDATER_GLOBAL_KEY,
} from '../src/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const MODULE_ORDER = [
    './constants.js',
    './utils.js',
    './host.js',
    './kvStore.js',
    './customThemes.js',
    './storage.js',
    './data.js',
    './diceCompat.js',
    './iconPresets.js',
    './favorites.js',
    './tableRegex.js',
    './specialize.js',
    './styles.js',
    './autoUpdate.js',
    './changesPanel.js',
    './variablesPanel.js',
    './debugTools.js',
    './configBackup.js',
    './dashboard.js',
    './tableView.js',
    './optionsPanel.js',
    './modals.js',
    './app.js',
    './index.js',
];

const VERSION_TAG = `V${SCRIPT_VERSION}`;
const RELEASE_TAG = `v${SCRIPT_VERSION}`;
const LATEST_CHANGELOG = '收藏夹保存完整内容，跨聊天可用，可编辑并发送到表格；设置页重做并支持搜索；修复删除的行又回来；书签按聊天分开保存；手机横滑面板不再误触酒馆的切换/重新生成；刷新后保持页码与滚动位置；后台刷新大幅提速';

const SCRIPT_META = {
    type: 'script',
    enabled: true,
    name: `可视化前端-${VERSION_TAG}`,
    id: 'a718d1f6-9abe-455e-9490-bf448b8308ac',
    info: [
        '原作者:夏休期',
        '二改作者:a1185673398',
        '三改作者:星火（已休眠）',
        '四改作者:室崎美夜',
        '思路借鉴：九颜、Zaria',
        `${VERSION_TAG} ${LATEST_CHANGELOG}`,
    ].join('\n'),
    button: {
        enabled: true,
        buttons: [],
    },
    data: {},
};

export function buildAutoUpdateLoaderScript() {
    const mirrorsLiteral = JSON.stringify(AUTO_UPDATE_MIRRORS);
    return `/* 龙血玄黄·数据库 可视化前端 自动更新引导器 (GitHub + 多 CDN 容灾 + IndexedDB 秒启缓存 + 无缝热更新) */
(function () {
    'use strict';
    const REPO = ${JSON.stringify(AUTO_UPDATE_REPO)};
    const BRANCH = ${JSON.stringify(AUTO_UPDATE_BRANCH)};
    const LOADER_VERSION = '1.0';
    const UPDATER_KEY = ${JSON.stringify(UPDATER_GLOBAL_KEY)};
    const INSTANCE_MARKER = ${JSON.stringify(INSTANCE_KEY)};
    const DB_NAME = 'acu_visualizer_loader_cache_v1';
    const STORE_NAME = 'bundles';
    const CACHE_KEY = 'latest';
    const MIRRORS = ${mirrorsLiteral};

    function getHostWin() {
        try {
            if (window.parent && window.parent !== window && window.parent.document) return window.parent;
        } catch { /* ignore */ }
        try {
            if (window.top && window.top !== window && window.top.document) return window.top;
        } catch { /* ignore */ }
        return window;
    }

    // 0ms 同步预注入数据库气泡去白边样式（早于 IndexedDB 异步读盘），彻底消除刷新首帧闪白边
    (function preloadDbBubbleCssNow() {
        try {
            const hw = getHostWin();
            const ls = (hw && hw.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
            const css = ls && typeof ls.getItem === 'function' ? ls.getItem(${JSON.stringify(STORAGE_KEYS.DB_BEAUTIFY_PRELOAD)}) : '';
            if (!css || !css.trim()) return;
            const styleId = ${JSON.stringify(`${SCRIPT_ID}-db-beautify`)};
            const docs = [];
            try { if (hw && hw.document) docs.push(hw.document); } catch { /* ignore */ }
            try { if (typeof document !== 'undefined' && docs.indexOf(document) < 0) docs.push(document); } catch { /* ignore */ }
            for (const doc of docs) {
                try {
                    if (!doc || !doc.head) continue;
                    let el = doc.getElementById(styleId);
                    if (!el) {
                        el = doc.createElement('style');
                        el.id = styleId;
                        doc.head.appendChild(el);
                    } else if (doc.head.lastElementChild !== el) {
                        doc.head.appendChild(el);
                    }
                    if (el.textContent !== css) el.textContent = css;
                } catch { /* ignore */ }
            }
        } catch { /* ignore */ }
    })();

    function notify(level, msg) {
        const hw = getHostWin();
        const t = (hw && hw.toastr) || (typeof window !== 'undefined' && window.toastr);
        if (t && typeof t[level] === 'function') {
            try { t[level](msg); return; } catch { /* ignore */ }
        }
        console[level === 'error' ? 'error' : 'log']('[ACU-FE Loader]', msg);
    }

    function compareVer(a, b) {
        const parse = v => String(v || '').trim().replace(/^v/i, '').split(/[^0-9]+/).filter(Boolean).map(n => Number.parseInt(n, 10) || 0);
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

    function buildUrl(mirror, ref, relPath, bust) {
        const base = String(mirror.baseTemplate || '').replace('{ref}', encodeURIComponent(String(ref || BRANCH)));
        const clean = String(relPath || '').replace(/^\\/+/, '');
        return bust ? base + clean + '?_t=' + encodeURIComponent(bust) : base + clean;
    }

    function openCacheDb() {
        return new Promise((resolve, reject) => {
            const hw = getHostWin();
            const idb = (hw && hw.indexedDB) || (typeof indexedDB !== 'undefined' ? indexedDB : null);
            if (!idb) { resolve(null); return; }
            try {
                const req = idb.open(DB_NAME, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
            } catch (err) {
                reject(err);
            }
        });
    }

    async function readCache() {
        try {
            const db = await openCacheDb();
            if (!db) return null;
            return await new Promise(resolve => {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const req = tx.objectStore(STORE_NAME).get(CACHE_KEY);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            });
        } catch {
            return null;
        }
    }

    async function writeCache(entry) {
        try {
            const db = await openCacheDb();
            if (!db) return;
            await new Promise(resolve => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                tx.objectStore(STORE_NAME).put(entry, CACHE_KEY);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            });
        } catch { /* ignore */ }
    }

    async function clearCache() {
        try {
            const db = await openCacheDb();
            if (!db) return;
            await new Promise(resolve => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                tx.objectStore(STORE_NAME).delete(CACHE_KEY);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            });
        } catch { /* ignore */ }
    }

    async function sha256Hex(text) {
        try {
            const subtle = (typeof crypto !== 'undefined' && crypto.subtle) || (getHostWin().crypto && getHostWin().crypto.subtle);
            if (!subtle || typeof TextEncoder === 'undefined') return '';
            const buf = await subtle.digest('SHA-256', new TextEncoder().encode(text));
            return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        } catch {
            return '';
        }
    }

    async function fetchText(url, timeoutMs) {
        const doFetch = typeof fetch === 'function' ? fetch : getHostWin().fetch;
        if (typeof doFetch !== 'function') throw new Error('fetch unavailable');
        const AbortCtor = typeof AbortController === 'function' ? AbortController : getHostWin().AbortController;
        const ctrl = AbortCtor ? new AbortCtor() : null;
        const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch { /* ignore */ } }, timeoutMs) : null;
        try {
            const res = await doFetch(url, { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
            if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'err'));
            return await res.text();
        } finally {
            if (timer) clearTimeout(timer);
        }
    }

    async function fetchLatestManifest() {
        const bust = String(Date.now());
        const results = await Promise.allSettled(MIRRORS.map(async m => {
            const url = buildUrl(m, BRANCH, 'dist/version.json', bust);
            const raw = await fetchText(url, 5500);
            const data = JSON.parse(raw);
            if (!data || typeof data.version !== 'string' || !data.version.trim()) throw new Error('invalid manifest');
            return {
                version: data.version.trim(),
                tag: typeof data.tag === 'string' && data.tag.trim() ? data.tag.trim() : ('v' + data.version.trim()),
                bundleFile: typeof data.bundleFile === 'string' && data.bundleFile.trim() ? data.bundleFile.trim() : 'dist/acu-visualizer.js',
                sha256: typeof data.sha256 === 'string' ? data.sha256.trim().toLowerCase() : '',
                changelog: typeof data.changelog === 'string' ? data.changelog.trim() : '',
                source: m.name,
            };
        }));
        const ok = results.filter(r => r.status === 'fulfilled').map(r => r.value);
        if (!ok.length) return null;
        ok.sort((a, b) => compareVer(b.version, a.version));
        return ok[0];
    }

    async function fetchBundleCode(manifest) {
        const relPath = (manifest && manifest.bundleFile) || 'dist/acu-visualizer.js';
        const expectedSha = (manifest && manifest.sha256) || '';
        const refs = [];
        if (manifest && manifest.tag) refs.push(manifest.tag);
        if (!refs.includes(BRANCH)) refs.push(BRANCH);
        const bust = String(Date.now());
        let lastErr = null;

        for (const ref of refs) {
            for (const m of MIRRORS) {
                try {
                    const url = buildUrl(m, ref, relPath, ref === BRANCH ? bust : '');
                    const code = await fetchText(url, 12000);
                    if (!code || code.length < 20000 || !code.includes(INSTANCE_MARKER)) {
                        throw new Error('bundle signature mismatch');
                    }
                    if (expectedSha) {
                        const actualSha = await sha256Hex(code);
                        if (actualSha && actualSha !== expectedSha) {
                            throw new Error('sha256 mismatch');
                        }
                    }
                    return { code, source: m.name, ref };
                } catch (err) {
                    lastErr = err;
                }
            }
        }
        throw lastErr || new Error('所有镜像源均下载失败');
    }

    async function executeBundle(code, meta) {
        const srcTag = '\\n//# sourceURL=acu-visualizer-V' + String((meta && meta.version) || 'latest') + '.js';
        try {
            const runner = new Function(code + srcTag);
            runner();
        } catch (fnErr) {
            if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
                const blobUrl = URL.createObjectURL(new Blob([code + srcTag], { type: 'text/javascript' }));
                try {
                    await import(blobUrl);
                } finally {
                    URL.revokeObjectURL(blobUrl);
                }
            } else {
                throw fnErr;
            }
        }
    }

    const state = {
        mode: 'auto-loader',
        loaderVersion: LOADER_VERSION,
        repo: REPO,
        branch: BRANCH,
        currentVersion: '',
        cachedVersion: '',
        source: '',
        lastCheckedAt: 0,
        async checkForUpdate() {
            const m = await fetchLatestManifest();
            state.lastCheckedAt = Date.now();
            return m;
        },
        async clearLoaderCache() {
            await clearCache();
            state.cachedVersion = '';
        },
        async forceUpdate() {
            const manifest = await fetchLatestManifest();
            const fetched = await fetchBundleCode(manifest);
            const ver = (manifest && manifest.version) || '';
            const entry = {
                version: ver,
                sha256: (manifest && manifest.sha256) || '',
                source: fetched.source,
                code: fetched.code,
                cachedAt: Date.now(),
            };
            await writeCache(entry);
            state.currentVersion = ver;
            state.cachedVersion = ver;
            state.source = fetched.source;
            state.lastCheckedAt = Date.now();
            await executeBundle(fetched.code, entry);
            return { version: ver, source: fetched.source };
        },
    };

    const hostWin = getHostWin();
    try { hostWin[UPDATER_KEY] = state; } catch { /* ignore */ }
    try { window[UPDATER_KEY] = state; } catch { /* ignore */ }

    async function boot() {
        const cached = await readCache();
        if (cached && typeof cached.code === 'string' && cached.code.length > 20000 && cached.code.includes(INSTANCE_MARKER)) {
            state.currentVersion = cached.version || '';
            state.cachedVersion = cached.version || '';
            state.source = (cached.source || 'cache') + ' (本地秒启)';
            await executeBundle(cached.code, cached);

            // 后台静默检查更新：有新版本或校验变化时拉取并无缝热更新
            try {
                const remote = await fetchLatestManifest();
                state.lastCheckedAt = Date.now();
                if (!remote) return;
                const newer = compareVer(remote.version, cached.version) > 0;
                const sameVerDiffHash = compareVer(remote.version, cached.version) === 0
                    && remote.sha256 && cached.sha256 && remote.sha256 !== cached.sha256;
                if (newer || sameVerDiffHash) {
                    const fetched = await fetchBundleCode(remote);
                    const nextEntry = {
                        version: remote.version,
                        sha256: remote.sha256,
                        source: fetched.source,
                        code: fetched.code,
                        cachedAt: Date.now(),
                    };
                    await writeCache(nextEntry);
                    state.currentVersion = remote.version;
                    state.cachedVersion = remote.version;
                    state.source = fetched.source;
                    await executeBundle(fetched.code, nextEntry);
                    notify('success', '可视化前端已自动更新至 V' + remote.version);
                }
            } catch (bgErr) {
                console.warn('[ACU-FE Loader] 后台检查更新跳过:', bgErr);
            }
            return;
        }

        // 首次导入或缓存已清空：直接从多镜像拉取最新正式包并缓存
        try {
            const manifest = await fetchLatestManifest();
            state.lastCheckedAt = Date.now();
            const fetched = await fetchBundleCode(manifest);
            const ver = (manifest && manifest.version) || '';
            const entry = {
                version: ver,
                sha256: (manifest && manifest.sha256) || '',
                source: fetched.source,
                code: fetched.code,
                cachedAt: Date.now(),
            };
            await writeCache(entry);
            state.currentVersion = ver;
            state.cachedVersion = ver;
            state.source = fetched.source;
            await executeBundle(fetched.code, entry);
        } catch (err) {
            notify('error', '可视化前端自动更新拉取失败，请检查网络连接（jsDelivr/GitHub）后刷新重试');
            console.error('[ACU-FE Loader] 首次拉取失败:', err);
        }
    }

    void boot();
})();
`;
}

function transformEsmToFactoryBody(source, modId) {
    const exportedNames = [];

    // 1. 转换静态 import { a, b as c } from './xxx.js';
    let code = source.replace(
        /^import\s*\{([\s\S]*?)\}\s*from\s*['"](\.\/[^'"]+)['"]\s*;?/gm,
        (_, specifiers, target) => {
            const normalized = specifiers
                .replace(/\b([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)\b/g, '$1: $2')
                .replace(/\s+/g, ' ')
                .trim();
            return `const { ${normalized} } = __require('${target}');`;
        }
    );

    // 2. 转换 export const / let / async function / function
    code = code.replace(
        /^export\s+(const|let)\s+([A-Za-z_$][\w$]*)\b/gm,
        (_, decl, name) => {
            exportedNames.push(name);
            return `${decl} ${name}`;
        }
    );
    code = code.replace(
        /^export\s+(async\s+)?function\s+([A-Za-z_$][\w$]*)\b/gm,
        (_, asyncKw, name) => {
            exportedNames.push(name);
            return `${asyncKw || ''}function ${name}`;
        }
    );

    // 防御校验：不应残留未转换的顶层 import / export
    if (/^\s*(import|export)\s/m.test(code)) {
        throw new Error(`模块 ${modId} 存在未支持的 import/export 语法，请检查源码`);
    }

    const exportTail = exportedNames.length > 0
        ? `\n    Object.assign(exports, { ${exportedNames.join(', ')} });`
        : '';

    const indented = code
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map(line => (line ? `    ${line}` : ''))
        .join('\n');

    return `'${modId}': function (exports, __require) {\n${indented}${exportTail}\n  }`;
}

export function buildBundle() {
    const moduleEntries = MODULE_ORDER.map(modId => {
        const filePath = path.join(SRC_DIR, modId.slice(2));
        if (!fs.existsSync(filePath)) {
            throw new Error(`缺少源码模块: ${filePath}`);
        }
        const source = fs.readFileSync(filePath, 'utf8');
        return transformEsmToFactoryBody(source, modId);
    });

    const bundleJs = [
        `/* 龙血玄黄·数据库 可视化前端 ${VERSION_TAG} (Auto-generated from src/) */`,
        '(function () {',
        "  'use strict';",
        '  const __modules = {',
        moduleEntries.map(entry => `  ${entry}`).join(',\n'),
        '  };',
        '  const __cache = Object.create(null);',
        '  function __require(id) {',
        '    if (__cache[id]) return __cache[id];',
        '    const factory = __modules[id];',
        "    if (!factory) throw new Error('[ACU-FE] Unknown module: ' + id);",
        '    const exports = {};',
        '    __cache[id] = exports;',
        '    factory(exports, __require);',
        '    return exports;',
        '  }',
        "  __require('./index.js');",
        '})();',
        '',
    ].join('\n');

    // 语法预检：确保主产物与自动更新引导脚本 100% 为合法 JS
    new vm.Script(bundleJs, { filename: 'acu-visualizer.js' });
    const loaderJs = buildAutoUpdateLoaderScript();
    new vm.Script(loaderJs, { filename: 'acu-visualizer-loader.js' });

    const bundleSha256 = crypto.createHash('sha256').update(bundleJs, 'utf8').digest('hex');
    const bundleBytes = Buffer.byteLength(bundleJs, 'utf8');

    const scriptJsonObj = {
        type: SCRIPT_META.type,
        enabled: SCRIPT_META.enabled,
        name: SCRIPT_META.name,
        id: SCRIPT_META.id,
        content: bundleJs,
        info: SCRIPT_META.info,
        button: SCRIPT_META.button,
        data: SCRIPT_META.data,
    };

    const loaderJsonObj = {
        type: SCRIPT_META.type,
        enabled: SCRIPT_META.enabled,
        name: '可视化前端-自动更新版',
        id: SCRIPT_META.id,
        content: loaderJs,
        info: [
            '原作者:夏休期',
            '二改作者:a1185673398',
            '三改作者:星火（已休眠）',
            '四改作者:室崎美夜',
            '思路借鉴：九颜、Zaria',
            `自动更新引导版（只需导入一次，自动从 GitHub ${AUTO_UPDATE_REPO} + 多 CDN 镜像同步最新版，本地秒启且支持断网兜底；当前发布 ${VERSION_TAG}）`,
        ].join('\n'),
        button: SCRIPT_META.button,
        data: SCRIPT_META.data,
    };

    const versionManifestObj = {
        version: SCRIPT_VERSION,
        tag: RELEASE_TAG,
        repo: AUTO_UPDATE_REPO,
        branch: AUTO_UPDATE_BRANCH,
        bundleFile: 'dist/acu-visualizer.js',
        sha256: bundleSha256,
        size: bundleBytes,
        changelog: LATEST_CHANGELOG,
    };

    return {
        bundleJs,
        bundleSha256,
        loaderJs,
        scriptJsonObj,
        scriptJsonText: JSON.stringify(scriptJsonObj, null, 4) + '\n',
        loaderJsonObj,
        loaderJsonText: JSON.stringify(loaderJsonObj, null, 4) + '\n',
        versionManifestObj,
        versionManifestText: JSON.stringify(versionManifestObj, null, 2) + '\n',
        outputJsPath: path.join(DIST_DIR, 'acu-visualizer.js'),
        outputJsonPath: path.join(DIST_DIR, `${SCRIPT_META.name}.json`),
        outputLoaderPath: path.join(DIST_DIR, '可视化前端-自动更新版.json'),
        outputVersionPath: path.join(DIST_DIR, 'version.json'),
    };
}

function main() {
    const verifyOnly = process.argv.includes('--verify-dist');
    const built = buildBundle();

    if (verifyOnly) {
        const pairs = [
            [built.outputJsPath, built.bundleJs],
            [built.outputJsonPath, built.scriptJsonText],
            [built.outputLoaderPath, built.loaderJsonText],
            [built.outputVersionPath, built.versionManifestText],
        ];
        for (const [filePath, expected] of pairs) {
            if (!fs.existsSync(filePath)) {
                console.error(`[build --verify-dist] dist/ 产物缺失: ${filePath}，请先运行 npm run build`);
                process.exit(1);
            }
            const actual = fs.readFileSync(filePath, 'utf8');
            if (actual !== expected) {
                console.error(`[build --verify-dist] dist/ 产物与当前 src/ 不一致: ${filePath}，请重新运行 npm run build`);
                process.exit(1);
            }
        }
        console.log('[build --verify-dist] OK: dist/ 全部 4 项产物与源码 100% 一致');
        return;
    }

    fs.mkdirSync(DIST_DIR, { recursive: true });
    // 清理旧版本离线 JSON 产物，保持 dist/ 仅存在当前版本离线包 + 自动更新引导包 + version.json + acu-visualizer.js
    for (const file of fs.readdirSync(DIST_DIR)) {
        if (/^可视化前端-V.*\.json$/.test(file) && file !== path.basename(built.outputJsonPath)) {
            fs.unlinkSync(path.join(DIST_DIR, file));
        }
    }
    fs.writeFileSync(built.outputJsPath, built.bundleJs, 'utf8');
    fs.writeFileSync(built.outputJsonPath, built.scriptJsonText, 'utf8');
    fs.writeFileSync(built.outputLoaderPath, built.loaderJsonText, 'utf8');
    fs.writeFileSync(built.outputVersionPath, built.versionManifestText, 'utf8');

    console.log(`[build] 已生成: ${built.outputJsPath} (${Buffer.byteLength(built.bundleJs, 'utf8')} bytes)`);
    console.log(`[build] 已生成: ${built.outputJsonPath} (${Buffer.byteLength(built.scriptJsonText, 'utf8')} bytes)`);
    console.log(`[build] 已生成: ${built.outputLoaderPath} (${Buffer.byteLength(built.loaderJsonText, 'utf8')} bytes)`);
    console.log(`[build] 已生成: ${built.outputVersionPath} (${Buffer.byteLength(built.versionManifestText, 'utf8')} bytes)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main();
}

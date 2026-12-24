/**
 * 酒馆宿主窗口穿透、多窗口运行时扫描、jQuery/DOM 上下文与 龙血玄黄·数据库 2.2+ API 桥接
 */

let cachedHost = null;

/**
 * 收集当前及父级/顶层所有可访问的同源窗口（兼容 TavernHelper 沙箱 iframe 与顶层直注）
 */
export function collectAccessibleWindows() {
    const windows = [];
    if (typeof window === 'undefined') return windows;

    const tryAdd = target => {
        if (!target || windows.includes(target)) return;
        try {
            if (!target.document) return;
            windows.push(target);
        } catch {
            // 跨域跳过
        }
    };

    tryAdd(window);
    try {
        let cursor = window;
        while (cursor && cursor.parent && cursor.parent !== cursor) {
            const parentWin = cursor.parent;
            try {
                if (!parentWin.document) break;
            } catch {
                break;
            }
            tryAdd(parentWin);
            cursor = parentWin;
        }
    } catch {
        // ignore
    }
    try {
        tryAdd(window.top);
    } catch {
        // ignore
    }
    return windows;
}

/**
 * 优先定位承载 SillyTavern 主 DOM (#chat / #send_form) 的宿主窗口，否则取最外层可访问窗口
 * 注意：仅在命中真实宿主特征（DOM / AutoCardUpdaterAPI / SillyTavern）后才锁定缓存，避免脚本早于宿主加载时误锁空窗口
 */
export function resolveHost(forceRefresh = false) {
    if (!forceRefresh && cachedHost) return cachedHost;
    if (typeof window === 'undefined') {
        return { window: null, document: null };
    }

    const wins = collectAccessibleWindows();
    if (wins.length === 0) {
        return { window, document: window.document };
    }

    let picked = wins[wins.length - 1];
    let confirmed = false;
    for (let i = wins.length - 1; i >= 0; i--) {
        const w = wins[i];
        try {
            const doc = w.document;
            const hasDomAnchor = Boolean(doc && doc.body && doc.querySelector('#chat, #send_form, #send_textarea'));
            const hasRuntimeAnchor = Boolean(w.AutoCardUpdaterAPI || w.AutoCardUpdaterV2API || w.SillyTavern);
            if (hasDomAnchor || hasRuntimeAnchor) {
                picked = w;
                confirmed = true;
                break;
            }
        } catch {
            // continue
        }
    }

    const result = { window: picked, document: picked.document };
    if (confirmed) {
        cachedHost = result;
    }
    return result;
}

export function resetHostCacheForTests() {
    cachedHost = null;
}

export function getHostWindow() {
    return resolveHost().window;
}

export function getHostDocument() {
    return resolveHost().document;
}

/**
 * 始终优先使用宿主主窗口的 jQuery，防止在 TavernHelper iframe 内查询到空 iframe DOM
 */
export function getJQ() {
    const hostWin = getHostWindow();
    if (hostWin && hostWin.jQuery) return hostWin.jQuery;
    for (const w of collectAccessibleWindows()) {
        if (w.jQuery) return w.jQuery;
    }
    if (typeof window !== 'undefined' && window.jQuery) return window.jQuery;
    return null;
}

export function getDB() {
    const hostWin = getHostWindow();
    if (hostWin && hostWin.AutoCardUpdaterAPI) return hostWin.AutoCardUpdaterAPI;
    for (const w of collectAccessibleWindows()) {
        if (w.AutoCardUpdaterAPI) return w.AutoCardUpdaterAPI;
    }
    return (typeof window !== 'undefined' && window.AutoCardUpdaterAPI) || null;
}

export function getDBv2() {
    const hostWin = getHostWindow();
    if (hostWin && hostWin.AutoCardUpdaterV2API) return hostWin.AutoCardUpdaterV2API;
    for (const w of collectAccessibleWindows()) {
        if (w.AutoCardUpdaterV2API) return w.AutoCardUpdaterV2API;
    }
    return (typeof window !== 'undefined' && window.AutoCardUpdaterV2API) || null;
}

/**
 * 读取当前酒馆用户 / Persona 显示名（用于兼容骰子前端 <user> / {{user}} 占位符展示）
 */
export function getSillyTavernUserName() {
    for (const w of collectAccessibleWindows()) {
        try {
            const ctx = w.SillyTavern && typeof w.SillyTavern.getContext === 'function'
                ? w.SillyTavern.getContext()
                : null;
            const nameFromCtx = ctx && typeof ctx.name1 === 'string' ? ctx.name1.trim() : '';
            if (nameFromCtx) return nameFromCtx;
        } catch {
            // ignore
        }
        try {
            if (typeof w.name1 === 'string' && w.name1.trim()) {
                return w.name1.trim();
            }
        } catch {
            // ignore
        }
    }
    return '';
}

export function showToast(type, message, title = '') {
    try {
        const hostWin = getHostWindow();
        const toastr = (hostWin && hostWin.toastr) || (typeof window !== 'undefined' && window.toastr);
        if (toastr && typeof toastr[type] === 'function') {
            if (title) toastr[type](message, title);
            else toastr[type](message);
            return;
        }
    } catch {
        // fallback to console
    }
    const level = type === 'error' ? 'error' : type === 'warning' ? 'warn' : 'info';
    console[level](`[ACU-FE] ${title ? `${title}: ` : ''}${message}`);
}

/**
 * 获取当前聊天 + 角色 + 隔离槽身份键（优先 2.2+ getTableHistoryContext，缺省回退 SillyTavern.getContext 防跨聊天串用）
 */
export function getHistoryContextKey() {
    const api = getDB();
    try {
        if (api && typeof api.getTableHistoryContext === 'function') {
            const ctx = api.getTableHistoryContext();
            if (ctx && typeof ctx === 'object') {
                const key = `${ctx.chatId ?? ''}::${ctx.characterId ?? ''}::${ctx.groupId ?? ''}::${ctx.isolationKey ?? ''}`;
                if (key !== '::::::') return key;
            }
        }
    } catch {
        // ignore
    }
    for (const w of collectAccessibleWindows()) {
        try {
            const st = w.SillyTavern;
            if (st && typeof st.getContext === 'function') {
                const ctx = st.getContext();
                if (ctx && typeof ctx === 'object') {
                    const chatId = ctx.chatId ?? '';
                    const charId = ctx.characterId ?? '';
                    const groupId = ctx.groupId ?? '';
                    if (chatId !== '' || charId !== '' || groupId !== '') {
                        return `st::${chatId}::${charId}::${groupId}`;
                    }
                }
            }
        } catch {
            // ignore
        }
    }
    return 'default';
}

/**
 * 当前聊天的唯一标识（仅聊天本身，不含会随角色列表变动的角色序号），用于按聊天保存的本地数据
 */
export function getCurrentChatId() {
    for (const w of collectAccessibleWindows()) {
        try {
            const st = w.SillyTavern;
            if (!st) continue;
            const id = typeof st.getCurrentChatId === 'function'
                ? st.getCurrentChatId()
                : (typeof st.getContext === 'function' ? st.getContext()?.chatId : null);
            if (id) return String(id);
        } catch {
            // ignore
        }
    }
    return getHistoryContextKey();
}

/**
 * 只读探测当前聊天的楼层索引信息（配合 2.2+ exportTableSnapshotsAtMessages 恢复首屏审核基线）
 */
export function getLatestHistoryFloorForBaseline() {
    for (const w of collectAccessibleWindows()) {
        try {
            const st = w.SillyTavern;
            const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
            const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : (Array.isArray(w.chat) ? w.chat : null);
            if (!chat || chat.length < 2) continue;
            const lastIndex = chat.length - 1;
            // 定位最新一条 AI 回复，并回溯到上一条 AI 回复（跳过纯用户消息层，避免取到未建表/空模板快照）；
            // 末尾是用户消息时新一轮已经开始，与发送消息时记录基线的口径一致，直接取最新一条 AI 回复
            const lastIsUser = Boolean(chat[lastIndex]?.is_user);
            let targetAiIdx = lastIndex;
            while (targetAiIdx >= 0 && chat[targetAiIdx]?.is_user) {
                targetAiIdx--;
            }
            if (lastIsUser && targetAiIdx >= 0) {
                return { totalMessages: chat.length, lastIndex, prevIndex: targetAiIdx };
            }
            if (targetAiIdx <= 0) continue;
            let prevAiIdx = targetAiIdx - 1;
            while (prevAiIdx >= 0 && chat[prevAiIdx]?.is_user) {
                prevAiIdx--;
            }
            if (prevAiIdx >= 0) {
                return { totalMessages: chat.length, lastIndex, prevIndex: prevAiIdx };
            }
        } catch {
            // ignore
        }
    }
    return null;
}

/**
 * 当前聊天进度标记（最后一条用户消息的位置与发送时间），用于识别审核基线是否停留在更早的轮次。
 * 聊天尚未加载时返回 null，表示无法判断
 */
export function getChatProgressMark() {
    for (const w of collectAccessibleWindows()) {
        try {
            const st = w.SillyTavern;
            const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
            const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : (Array.isArray(w.chat) ? w.chat : null);
            if (!chat || chat.length === 0) continue;
            for (let i = chat.length - 1; i >= 0; i--) {
                if (chat[i]?.is_user) return `${i}|${chat[i].send_date ?? ''}`;
            }
            return 'none';
        } catch {
            // ignore
        }
    }
    return null;
}

/**
 * 探测当前宿主 龙血玄黄·数据库（AlbusKen/shujuku）开放的完整接口能力矩阵
 */
export function inspectDatabaseCapabilities() {
    const api = getDB();
    const v2 = getDBv2();
    const hasApi = Boolean(api && typeof api === 'object');
    const hasV2Api = Boolean(v2 && typeof v2 === 'object');
    const apiVersion = String(
        (hasV2Api && (v2.version || v2.apiVersion))
        || (hasApi && (api.version || api.apiVersion))
        || ''
    ).trim();

    return {
        hasApi,
        hasV2Api,
        apiVersion,
        canExportJson: Boolean(hasApi && typeof api.exportTableAsJson === 'function'),
        canCrud: Boolean(
            hasApi
            && typeof api.updateCell === 'function'
            && typeof api.updateRow === 'function'
            && typeof api.insertRow === 'function'
            && typeof api.deleteRow === 'function'
        ),
        canRefreshWorldbook: Boolean(hasApi && typeof api.refreshDataAndWorldbook === 'function'),
        canLocks: Boolean(
            hasApi
            && typeof api.getTableLockState === 'function'
            && typeof api.toggleTableRowLock === 'function'
            && typeof api.toggleTableCellLock === 'function'
        ),
        canHistoryContext: Boolean(hasApi && typeof api.getTableHistoryContext === 'function'),
        canHistorySnapshots: Boolean(hasApi && typeof api.exportTableSnapshotsAtMessages === 'function'),
        canCallbacks: Boolean(
            hasApi
            && typeof api.registerTableUpdateCallback === 'function'
            && typeof api.registerTableFillStartCallback === 'function'
        ),
        canNoticeBubble: Boolean(hasApi && api.noticeBubble && typeof api.noticeBubble.updateAppearance === 'function'),
        canTemplate: Boolean(hasApi && typeof api.getTableTemplate === 'function'),
    };
}

export function isFillInProgress() {
    const api = getDB();
    try {
        return Boolean(api && typeof api.isTableFillInProgress === 'function' && api.isTableFillInProgress());
    } catch {
        return false;
    }
}

const V2_OPEN_METHODS = ['open', 'openNewUI', 'openNewUi', 'openUi', 'openUI', 'openShell', 'showApp'];
const V2_MENU_ENTRY_SELECTOR = '#acu-v2-entry-btn, [data-acu-v2-entry], #auto-card-updater-v2-menu-item';

/**
 * 优先打开 2.2+ Vue 新 UI 主界面，支持多窗口扫描、菜单项点击兜底与旧版 openSettings 回退
 */
export async function openDatabaseHome() {
    for (const w of collectAccessibleWindows()) {
        const v2 = w.AutoCardUpdaterV2API;
        if (v2 && typeof v2 === 'object') {
            for (const m of V2_OPEN_METHODS) {
                if (typeof v2[m] !== 'function') continue;
                try {
                    const res = await v2[m].call(v2);
                    if (res !== false) return true;
                } catch (err) {
                    console.warn(`[ACU-FE] AutoCardUpdaterV2API.${m} 失败，继续尝试:`, err);
                }
            }
        }
    }

    for (const w of collectAccessibleWindows()) {
        try {
            const entry = w.document?.querySelector(V2_MENU_ENTRY_SELECTOR);
            if (entry && typeof entry.click === 'function') {
                entry.click();
                return true;
            }
        } catch {
            // ignore
        }
    }

    const api = getDB();
    if (api && typeof api.openSettings === 'function') {
        try {
            return (await api.openSettings()) !== false;
        } catch (err) {
            console.error('[ACU-FE] openSettings 失败:', err);
        }
    }
    showToast('error', '无法调用数据库主界面接口，请确认龙血玄黄·数据库已启用');
    return false;
}

/**
 * 优先打开 2.2+ V2 可视化表格编辑器，降级兼容旧版 openVisualizer 与全局函数
 */
export async function openDatabaseVisualizer() {
    for (const w of collectAccessibleWindows()) {
        const v2 = w.AutoCardUpdaterV2API;
        if (v2 && typeof v2.openVisualizer === 'function') {
            try {
                const res = await v2.openVisualizer.call(v2);
                if (res !== false) return true;
            } catch (err) {
                console.warn('[ACU-FE] AutoCardUpdaterV2API.openVisualizer 失败，尝试回退:', err);
            }
        }
    }

    const api = getDB();
    if (api && typeof api.openVisualizer === 'function') {
        try {
            return (await api.openVisualizer()) !== false;
        } catch (err) {
            console.error('[ACU-FE] openVisualizer 失败:', err);
        }
    }

    for (const w of collectAccessibleWindows()) {
        if (typeof w.openNewVisualizer_ACU === 'function') {
            try {
                await w.openNewVisualizer_ACU();
                return true;
            } catch {
                // ignore
            }
        }
    }

    showToast('error', '无法调用数据库表格编辑器接口');
    return false;
}

const MANUAL_UPDATE_METHODS = ['manualUpdate', 'runManualUpdate', 'startManualUpdate', 'triggerManualUpdate'];

export async function triggerManualUpdate({ confirm = false } = {}) {
    if (isFillInProgress()) {
        showToast('info', '数据库正在填表更新中，请稍候');
        return false;
    }

    for (const w of collectAccessibleWindows()) {
        for (const api of [w.AutoCardUpdaterV2API, w.AutoCardUpdaterAPI]) {
            if (!api || typeof api !== 'object') continue;
            for (const m of MANUAL_UPDATE_METHODS) {
                if (typeof api[m] !== 'function') continue;
                try {
                    // 对齐 AlbusKen/shujuku manualUpdate(options?: { confirm?: boolean }) 规范，默认免二次弹窗直达执行
                    return await api[m].call(api, { confirm: Boolean(confirm) });
                } catch (err) {
                    console.error(`[ACU-FE] ${m} 失败:`, err);
                    showToast('error', '手动更新调用异常');
                    return false;
                }
            }
        }
    }

    showToast('error', '无法调用数据库手动更新接口');
    return false;
}

export function fillOrSendOptionText(text, autoSend = false) {
    const doc = getHostDocument();
    if (!doc) return false;
    const ta = doc.getElementById('send_textarea');
    if (!ta) return false;

    const current = ta.value || '';
    const sep = current && !/\s$/.test(current) ? '\n' : '';
    ta.value = current + sep + text;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));

    if (autoSend) {
        const sendBtn = doc.getElementById('send_but');
        if (sendBtn) sendBtn.click();
    } else {
        ta.focus();
    }
    return true;
}

/**
 * 酒馆宿主窗口穿透、jQuery/DOM 上下文与 龙血玄黄·数据库 2.2+ API 桥接
 */

let cachedHost = null;

/**
 * 层层向上穿透到最外层可访问的 SillyTavern 主窗口（兼容顶层直接执行与 TavernHelper iframe 沙箱）
 */
export function resolveHost(forceRefresh = false) {
    if (!forceRefresh && cachedHost) return cachedHost;
    if (typeof window === 'undefined') {
        return { window: null, document: null };
    }

    let current = window;
    let outermost = { window, document: window.document };

    while (current) {
        try {
            const doc = current.document;
            if (!doc || !doc.body) break;
            outermost = { window: current, document: doc };
            const parent = current.parent;
            if (!parent || parent === current) break;
            current = parent;
        } catch {
            break;
        }
    }

    cachedHost = outermost;
    return cachedHost;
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
    if (typeof window !== 'undefined' && window.jQuery) return window.jQuery;
    return null;
}

export function getDB() {
    const hostWin = getHostWindow();
    return (hostWin && hostWin.AutoCardUpdaterAPI)
        || (typeof window !== 'undefined' && window.AutoCardUpdaterAPI)
        || null;
}

export function getDBv2() {
    const hostWin = getHostWindow();
    return (hostWin && hostWin.AutoCardUpdaterV2API)
        || (typeof window !== 'undefined' && window.AutoCardUpdaterV2API)
        || null;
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
 * 获取当前聊天 + 角色 + 隔离槽身份键（2.2+ getTableHistoryContext）
 * 用于切换聊天时自动重置 Diff 快照、多选状态与选项隐藏标记
 */
export function getHistoryContextKey() {
    const api = getDB();
    try {
        if (api && typeof api.getTableHistoryContext === 'function') {
            const ctx = api.getTableHistoryContext();
            if (ctx && typeof ctx === 'object') {
                return `${ctx.chatId ?? ''}::${ctx.characterId ?? ''}::${ctx.groupId ?? ''}::${ctx.isolationKey ?? ''}`;
            }
        }
    } catch {
        // ignore and fall back
    }
    return 'default';
}

export function isFillInProgress() {
    const api = getDB();
    try {
        return Boolean(api && typeof api.isTableFillInProgress === 'function' && api.isTableFillInProgress());
    } catch {
        return false;
    }
}

/**
 * 优先打开 2.2+ Vue 新 UI 主界面，降级兼容旧版 openSettings
 */
export async function openDatabaseHome() {
    const v2 = getDBv2();
    if (v2 && typeof v2.open === 'function') {
        try {
            const ok = await v2.open();
            if (ok !== false) return true;
        } catch (err) {
            console.warn('[ACU-FE] AutoCardUpdaterV2API.open 失败，尝试回退:', err);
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
    showToast('error', '无法调用数据库设置接口，请确认龙血玄黄·数据库已启用');
    return false;
}

/**
 * 优先打开 2.2+ V2 可视化表格编辑器，降级兼容旧版 openVisualizer
 */
export async function openDatabaseVisualizer() {
    const v2 = getDBv2();
    if (v2 && typeof v2.openVisualizer === 'function') {
        try {
            const ok = await v2.openVisualizer();
            if (ok !== false) return true;
        } catch (err) {
            console.warn('[ACU-FE] AutoCardUpdaterV2API.openVisualizer 失败，尝试回退:', err);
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
    showToast('error', '无法调用数据库表格编辑器接口');
    return false;
}

export async function triggerManualUpdate() {
    const api = getDB();
    if (!api || typeof api.manualUpdate !== 'function') {
        showToast('error', '无法调用数据库手动更新接口');
        return false;
    }
    if (isFillInProgress()) {
        showToast('info', '数据库正在填表更新中，请稍候');
        return false;
    }
    try {
        return await api.manualUpdate();
    } catch (err) {
        console.error('[ACU-FE] manualUpdate 失败:', err);
        showToast('error', '手动更新调用异常');
        return false;
    }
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

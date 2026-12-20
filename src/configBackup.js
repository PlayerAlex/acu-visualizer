/**
 * 配置方案与备份模块：
 * 1. 支持将当前全部前端配置（外观、特化、排序、仪表盘卡槽、图标映射、正则预设、收藏夹）保存为命名方案并随时切换/更新/删除
 * 2. 支持一键导出 JSON 全量配置备份与从 JSON 文件恢复备份（仅操作本前端 STORAGE_KEYS，绝不触碰酒馆或数据库数据）
 */

import { ROOT_CLASS, SCRIPT_VERSION, STORAGE_KEYS } from './constants.js';
import { clearCustomThemesCacheForTests } from './customThemes.js';
import { clearFavoritesCacheForTests } from './favorites.js';
import { getHostDocument, getHostWindow, getJQ, showToast } from './host.js';
import { clearIconPresetCacheForTests, safeFileReadAsText } from './iconPresets.js';
import { clearStorageCacheForTests, getConfig } from './storage.js';
import { buildCssVarsObject, cssVarsToInlineStyle } from './styles.js';
import { clearRegexPresetCacheForTests } from './tableRegex.js';
import { escapeAttr, escapeHtml } from './utils.js';

export const BACKUP_FORMAT_ID = 'acu-visualizer-config-backup';
export const BACKUP_SCHEMA_VERSION = 1;

const BACKUP_KEYS = Object.values(STORAGE_KEYS).filter(k =>
    k !== STORAGE_KEYS.CONFIG_PROFILES && k !== STORAGE_KEYS.DB_BUBBLE_SYNCED
);

function getStorageBackend() {
    try {
        const win = getHostWindow();
        if (win && win.localStorage) return win.localStorage;
    } catch {
        // ignore
    }
    try {
        if (typeof localStorage !== 'undefined') return localStorage;
    } catch {
        // ignore
    }
    return null;
}

export function exportFullConfigBackup() {
    const store = getStorageBackend();
    const data = {};
    if (store) {
        for (const key of BACKUP_KEYS) {
            try {
                const raw = store.getItem(key);
                if (raw !== null && raw !== undefined) {
                    data[key] = raw;
                }
            } catch {
                // ignore
            }
        }
    }
    return {
        format: BACKUP_FORMAT_ID,
        schemaVersion: BACKUP_SCHEMA_VERSION,
        appVersion: SCRIPT_VERSION,
        exportedAt: new Date().toISOString(),
        data,
    };
}

export function importFullConfigBackup(payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        throw new Error('备份文件格式无效');
    }
    if (payload.format !== BACKUP_FORMAT_ID || !payload.data || typeof payload.data !== 'object') {
        throw new Error('不是有效的可视化前端配置备份文件');
    }
    const store = getStorageBackend();
    const allowedSet = new Set(BACKUP_KEYS);
    let restoredKeys = 0;

    if (store) {
        for (const key of BACKUP_KEYS) {
            try {
                if (Object.prototype.hasOwnProperty.call(payload.data, key)) {
                    const val = payload.data[key];
                    if (val === null || val === undefined) store.removeItem(key);
                    else store.setItem(key, typeof val === 'string' ? val : JSON.stringify(val));
                    restoredKeys++;
                }
            } catch {
                // ignore
            }
        }
    }
    // 忽略未知键防止污染第三方存储
    const ignoredKeys = Object.keys(payload.data).filter(k => !allowedSet.has(k)).length;
    clearStorageCacheForTests();
    clearCustomThemesCacheForTests();
    clearIconPresetCacheForTests();
    clearRegexPresetCacheForTests();
    clearFavoritesCacheForTests();
    return { restoredKeys, ignoredKeys };
}

export function getSavedConfigProfiles() {
    const store = getStorageBackend();
    if (!store) return [];
    try {
        const raw = store.getItem(STORAGE_KEYS.CONFIG_PROFILES);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter(p => p && p.id && p.name && p.backup) : [];
    } catch {
        return [];
    }
}

function writeConfigProfiles(list) {
    const store = getStorageBackend();
    if (!store) return;
    try {
        store.setItem(STORAGE_KEYS.CONFIG_PROFILES, JSON.stringify(list));
    } catch (err) {
        console.warn('[ACU-FE] 保存配置方案失败:', err);
    }
}

export function saveCurrentAsProfile(name) {
    const cleanName = String(name || '').trim();
    if (!cleanName) return { ok: false, message: '请输入方案名称' };
    const profiles = getSavedConfigProfiles();
    const backup = exportFullConfigBackup();
    const existingIdx = profiles.findIndex(p => p.name === cleanName);
    const entry = {
        id: existingIdx >= 0 ? profiles[existingIdx].id : `prof_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        updatedAt: Date.now(),
        backup,
    };
    const next = existingIdx >= 0
        ? profiles.map((p, idx) => (idx === existingIdx ? entry : p))
        : [entry, ...profiles];
    writeConfigProfiles(next);
    return { ok: true, profile: entry, overwritten: existingIdx >= 0 };
}

export function applyConfigProfile(profileId) {
    const profiles = getSavedConfigProfiles();
    const target = profiles.find(p => p.id === profileId);
    if (!target || !target.backup) return { ok: false, message: '配置方案不存在' };
    const res = importFullConfigBackup(target.backup);
    return { ok: true, profile: target, restoredKeys: res.restoredKeys };
}

export function deleteConfigProfile(profileId) {
    const profiles = getSavedConfigProfiles();
    const next = profiles.filter(p => p.id !== profileId);
    writeConfigProfiles(next);
    return next.length !== profiles.length;
}

function downloadJsonFile(filename, dataObj) {
    const doc = getHostDocument();
    const win = getHostWindow();
    if (!doc || !doc.body || !win || typeof Blob === 'undefined' || !win.URL?.createObjectURL) return false;
    try {
        const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
        const url = win.URL.createObjectURL(blob);
        const a = doc.createElement('a');
        a.href = url;
        a.download = filename;
        doc.body.appendChild(a);
        a.click();
        a.remove();
        win.URL.revokeObjectURL(url);
        return true;
    } catch {
        return false;
    }
}

export function showConfigBackupModal({ onRestored } = {}) {
    const $ = getJQ();
    if (!$) return;
    $('.acu-config-backup-overlay').remove();

    const config = getConfig();
    const themeCls = `acu-theme-${escapeAttr(config.theme)}`;
    const styleAttr = escapeAttr(cssVarsToInlineStyle(buildCssVarsObject(config)));

    const buildProfilesHtml = () => {
        const list = getSavedConfigProfiles();
        if (list.length === 0) {
            return '<div class="acu-empty-hint">暂无已保存方案，在上方输入方案名称即可保存当前配置快照</div>';
        }
        return list.map(prof => {
            const dt = new Date(prof.updatedAt || Date.now());
            const dateText = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')} ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
            return `
                <div class="acu-table-manager-item" data-profile-id="${escapeAttr(prof.id)}">
                    <div class="acu-table-item-icon"><i class="fa-solid fa-layer-group"></i></div>
                    <div class="acu-regex-rule-info">
                        <div class="acu-regex-rule-name">${escapeHtml(prof.name)}</div>
                        <div class="acu-regex-rule-sub">更新于 ${escapeHtml(dateText)}</div>
                    </div>
                    <button type="button" class="acu-setting-action-btn acu-prof-apply-btn" data-profile-id="${escapeAttr(prof.id)}" style="min-width:58px; height:26px; padding:0 8px;">应用</button>
                    <button type="button" class="acu-table-mini-btn acu-prof-del-btn" data-profile-id="${escapeAttr(prof.id)}" title="删除方案"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
        }).join('');
    };

    const $overlay = $(`
        <div class="acu-edit-overlay acu-sub-overlay acu-config-backup-overlay ${ROOT_CLASS} ${themeCls}" style="${styleAttr}">
            <div class="acu-edit-dialog acu-regex-manager-dialog ${themeCls}" role="dialog" aria-modal="true">
                <div class="acu-settings-header">
                    <div class="acu-settings-title">
                        <span class="acu-settings-title-icon"><i class="fa-solid fa-layer-group"></i></span>
                        <span>配置方案与备份</span>
                    </div>
                    <div class="acu-settings-header-right">
                        <button type="button" class="acu-close-btn" id="acu-backup-close" title="关闭"><i class="fa-solid fa-times"></i></button>
                    </div>
                </div>
                <div class="acu-regex-mgr-body">
                    <div class="acu-settings-subhead acu-settings-subhead-first">
                        <i class="fa-solid fa-bookmark"></i>
                        <span>配置方案</span>
                    </div>
                    <div class="acu-backup-save-row">
                        <input type="text" id="acu-profile-name-input" class="acu-card-edit-input" placeholder="输入方案名（同名将更新覆盖）..." />
                        <button type="button" id="acu-btn-save-profile" class="acu-setting-action-btn"><i class="fa-solid fa-floppy-disk"></i> 保存方案</button>
                    </div>
                    <div class="acu-table-manager-list" id="acu-profiles-list">
                        ${buildProfilesHtml()}
                    </div>
                    <div class="acu-settings-subhead">
                        <i class="fa-solid fa-file-zipper"></i>
                        <span>全量备份导入 / 导出</span>
                    </div>
                    <div class="acu-regex-footer-actions">
                        <button type="button" class="acu-btn-block" id="acu-btn-export-backup">
                            <i class="fa-solid fa-file-export"></i> 导出全部配置
                        </button>
                        <button type="button" class="acu-btn-block" id="acu-btn-import-backup">
                            <i class="fa-solid fa-file-import"></i> 导入配置备份
                        </button>
                    </div>
                </div>
                <input type="file" id="acu-backup-file-input" accept=".json,application/json" hidden />
            </div>
        </div>
    `.trim());

    $('body').append($overlay);

    const refreshProfiles = () => {
        $overlay.find('#acu-profiles-list').html(buildProfilesHtml());
    };
    const close = () => $overlay.remove();

    $overlay.find('#acu-backup-close').on('click', close);
    $overlay.on('click', e => {
        if ($(e.target).hasClass('acu-config-backup-overlay')) close();
    });

    $overlay.find('#acu-btn-save-profile').on('click', () => {
        const name = String($overlay.find('#acu-profile-name-input').val() || '').trim();
        const res = saveCurrentAsProfile(name);
        if (!res.ok) {
            showToast('warning', res.message || '保存失败');
            return;
        }
        $overlay.find('#acu-profile-name-input').val('');
        refreshProfiles();
        showToast('success', res.overwritten ? `已更新方案「${res.profile.name}」` : `已保存方案「${res.profile.name}」`);
    });

    $overlay.find('#acu-profiles-list')
        .on('click', '.acu-prof-apply-btn', function () {
            const id = String($(this).attr('data-profile-id') || '');
            const res = applyConfigProfile(id);
            if (!res.ok) {
                showToast('error', res.message || '应用失败');
                return;
            }
            close();
            showToast('success', `已切换配置方案「${res.profile.name}」`);
            if (typeof onRestored === 'function') onRestored();
        })
        .on('click', '.acu-prof-del-btn', function () {
            const id = String($(this).attr('data-profile-id') || '');
            deleteConfigProfile(id);
            refreshProfiles();
            showToast('info', '已删除配置方案');
        });

    $overlay.find('#acu-btn-export-backup').on('click', () => {
        const payload = exportFullConfigBackup();
        const dateStr = new Date().toISOString().slice(0, 10);
        const ok = downloadJsonFile(`acu-visualizer-backup-${dateStr}.json`, payload);
        if (ok) showToast('success', '已导出全部前端配置备份');
        else showToast('error', '当前环境不支持导出下载');
    });

    $overlay.find('#acu-btn-import-backup').on('click', () => {
        const input = $overlay.find('#acu-backup-file-input')[0];
        if (input) {
            input.value = '';
            input.click();
        }
    });

    $overlay.find('#acu-backup-file-input').on('change', async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        try {
            const text = await safeFileReadAsText(file);
            const res = importFullConfigBackup(JSON.parse(text));
            close();
            showToast('success', `配置备份已恢复（共 ${res.restoredKeys} 项）`);
            if (typeof onRestored === 'function') onRestored();
        } catch (err) {
            showToast('error', `导入配置备份失败: ${err?.message || '格式无效'}`);
        }
    });
}

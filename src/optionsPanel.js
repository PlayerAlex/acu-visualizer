/**
 * 行动选项面板（骰子前端叙事条风）：
 * 从选项表提取有效选项，安全转义渲染并支持 3 种独立位置（跟随消息 / 悬浮底部 / 固定底部）
 */

import { ROOT_CLASS } from './constants.js';
import { findLastAiMessageBlock } from './dashboard.js';
import { getHostDocument, getHostWindow, getJQ } from './host.js';
import { getOptCollapsed, saveOptCollapsed } from './storage.js';
import {
    escapeAttr,
    escapeHtmlWithLineBreaks,
    normalizeCellValue,
    normalizeDisplayNewlines,
} from './utils.js';

export function extractOptionEntries(table) {
    const entries = [];
    if (!table || !Array.isArray(table.rows)) return entries;
    const headers = Array.isArray(table.headers) ? table.headers : [];
    for (const row of table.rows) {
        for (const cIdx of table.visibleColIndices) {
            const text = normalizeCellValue(row.cells[cIdx]).trim();
            if (!text || text === 'auto_merged' || text === '暂无') continue;
            entries.push({
                text,
                header: normalizeCellValue(headers[cIdx]).trim() || `选项${cIdx}`,
                dataRowIdx: row.dataRowIdx,
                rowId: row.rowId,
                colIdx: cIdx,
            });
        }
    }
    return entries;
}

export function extractOptionItems(optionTables) {
    const items = [];
    for (const table of optionTables || []) {
        for (const entry of extractOptionEntries(table)) {
            items.push(entry.text);
        }
    }
    return items;
}

export function computeOptionGridColumns(count) {
    if (count <= 0) return 4;
    if (count <= 4) return count;
    if (count % 4 === 0) return 4;
    if (count % 3 === 0) return 3;
    return 4;
}

export function buildOptionsHtml(items) {
    return items
        .map((text, idx) => `<button class="acu-opt-btn" type="button" data-opt-idx="${idx}" data-opt-val="${escapeAttr(normalizeDisplayNewlines(text))}"><span class="acu-opt-btn-text">${escapeHtmlWithLineBreaks(text)}</span></button>`)
        .join('');
}

/**
 * 同步固定底部模式（position === 'viewport' 且未并入 .acu-wrapper）下选项面板的精确屏幕边界
 */
export function syncViewportOptionsBounds() {
    const $ = getJQ();
    const doc = getHostDocument();
    const hostWin = getHostWindow();
    if (!$ || !doc) return;
    const $container = $(`.acu-embedded-options-container.${ROOT_CLASS}`);
    if (!$container.length) return;
    const el = $container[0];
    if (!el || !el.style) return;

    if (!$container.hasClass('acu-opt-mode-viewport')) {
        el.style.removeProperty('left');
        el.style.removeProperty('width');
        el.style.removeProperty('bottom');
        return;
    }

    const vv = hostWin && hostWin.visualViewport;
    const layoutW = (hostWin && hostWin.innerWidth) || (doc.documentElement && doc.documentElement.clientWidth) || 1024;
    const layoutH = (hostWin && hostWin.innerHeight) || (doc.documentElement && doc.documentElement.clientHeight) || 768;
    const vvLeft = vv && Number.isFinite(vv.offsetLeft) ? Math.max(0, vv.offsetLeft) : 0;
    const vvTop = vv && Number.isFinite(vv.offsetTop) ? Math.max(0, vv.offsetTop) : 0;
    const vw = vv && Number.isFinite(vv.width) && vv.width > 0 ? Math.min(layoutW, vv.width) : layoutW;
    const vh = vv && Number.isFinite(vv.height) && vv.height > 0 ? Math.min(layoutH, vv.height) : layoutH;
    const viewportBottom = vvTop + vh;
    let left = Math.round(vvLeft);
    let width = Math.max(240, Math.round(vw));
    if (vw > 768) {
        const anchorEl = doc.querySelector('#chat') || doc.querySelector('#sheld');
        if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
            const r = anchorEl.getBoundingClientRect();
            if (r.width > 120) {
                left = Math.max(0, Math.round(r.left));
                width = Math.max(260, Math.min(Math.round(vw) - left, Math.round(r.width)));
            }
        }
    }
    let bottomOffset = 10;
    const sendForm = doc.querySelector('#send_form') || doc.querySelector('#form_sheld');
    if (sendForm && typeof sendForm.getBoundingClientRect === 'function') {
        const sr = sendForm.getBoundingClientRect();
        if (sr.height > 10 && sr.top > vvTop + vh * 0.35 && sr.top < viewportBottom + 40) {
            bottomOffset = Math.max(10, Math.min(Math.round(vh * 0.5), Math.round(viewportBottom - sr.top + 8)));
        }
    }
    el.style.setProperty('left', `${left}px`, 'important');
    el.style.setProperty('right', 'auto', 'important');
    el.style.setProperty('width', `${width}px`, 'important');
    el.style.setProperty('max-width', `${width}px`, 'important');
    el.style.setProperty('bottom', `${bottomOffset}px`, 'important');
}

export function mountEmbeddedOptions(
    items,
    themeClass,
    cssVarsInline,
    {
        hidden = false,
        position = 'message',
        isNavViewport = false,
    } = {}
) {
    const $ = getJQ();
    if (!$) return;
    if (!items || items.length === 0 || hidden) {
        $('.acu-embedded-options-container').remove();
        return;
    }

    const pos = ['bottom', 'message', 'viewport'].includes(position) ? position : 'message';
    const $wrapper = $(`.acu-wrapper.${ROOT_CLASS}`);

    let $target = null;
    let insertBeforeWrapper = false;
    let mountInsideWrapper = false;
    let modeCls = '';

    if (pos === 'viewport') {
        if (isNavViewport && $wrapper.length) {
            // 导航盘也在固定底部时，将选项面板叠放在导航条正上方，杜绝重叠并共享同一固定视口边界
            $target = $wrapper;
            mountInsideWrapper = true;
            modeCls = 'acu-opt-in-wrapper';
        } else {
            $target = $('body');
            modeCls = 'acu-opt-mode-viewport';
        }
    } else if (pos === 'bottom') {
        const $chat = $('#chat');
        $target = $chat.length ? $chat : $('body');
        insertBeforeWrapper = Boolean($wrapper.length && $wrapper.parent()[0] === $target[0]);
        modeCls = 'acu-opt-mode-bottom';
    } else {
        $target = findLastAiMessageBlock($);
        if (!$target || !$target.length) {
            $('.acu-embedded-options-container').remove();
            return;
        }
        insertBeforeWrapper = Boolean($wrapper.length && $wrapper.parent()[0] === $target[0]);
    }

    const btnsHtml = buildOptionsHtml(items);
    const isCollapsed = getOptCollapsed();
    const fullClassStr = `acu-embedded-options-container ${ROOT_CLASS} ${themeClass} ${modeCls}`.replace(/\s+/g, ' ').trim();
    const innerHtml = `
        <div class="acu-opt-header">
            <span><i class="fa-solid fa-list-check"></i> 行动选项 (${items.length})</span>
            <span class="acu-opt-chevron" aria-hidden="true"></span>
        </div>
        ${btnsHtml}
    `;

    let $container = $('.acu-embedded-options-container');
    if ($container.length > 1) {
        $container.slice(1).remove();
        $container = $container.first();
    }

    if (!$container.length) {
        $container = $(`
            <div class="${escapeAttr(fullClassStr)}" style="${escapeAttr(cssVarsInline)}">
                <div class="acu-option-panel ${isCollapsed ? 'collapsed' : ''}">
                    ${innerHtml}
                </div>
            </div>
        `.trim());
    } else {
        $container
            .attr('class', fullClassStr)
            .attr('style', cssVarsInline)
            .show();
        $container.find('.acu-option-panel')
            .toggleClass('collapsed', isCollapsed)
            .html(innerHtml);
    }

    if (mountInsideWrapper) {
        const $navBar = $wrapper.find('#acu-nav-bar');
        if ($navBar.length) {
            if ($container.next()[0] !== $navBar[0]) $navBar.before($container);
        } else if ($container.parent()[0] !== $wrapper[0]) {
            $wrapper.append($container);
        }
    } else if (insertBeforeWrapper) {
        if ($container.next()[0] !== $wrapper[0]) {
            $wrapper.before($container);
        }
    } else if ($container.parent()[0] !== $target[0]) {
        $target.append($container);
    }

    syncViewportOptionsBounds();
}

export function toggleEmbeddedOptionsCollapse($container) {
    const nextCollapsed = !getOptCollapsed();
    saveOptCollapsed(nextCollapsed);
    $container.find('.acu-option-panel').toggleClass('collapsed', nextCollapsed);
}

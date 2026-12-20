/**
 * 行动选项面板（骰子前端叙事条风）：
 * 从选项表提取有效选项，安全转义渲染并嵌入最新 AI 消息底部
 */

import { ROOT_CLASS } from './constants.js';
import { findLastAiMessageBlock } from './dashboard.js';
import { getJQ } from './host.js';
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

export function mountEmbeddedOptions(items, themeClass, cssVarsInline, { hidden = false } = {}) {
    const $ = getJQ();
    if (!$) return;
    if (!items || items.length === 0 || hidden) {
        $('.acu-embedded-options-container').remove();
        return;
    }

    const $target = findLastAiMessageBlock($);
    if (!$target || !$target.length) {
        $('.acu-embedded-options-container').remove();
        return;
    }

    const btnsHtml = buildOptionsHtml(items);
    const isCollapsed = getOptCollapsed();
    let $container = $('.acu-embedded-options-container');

    if ($container.length && $container.parent()[0] === $target[0]) {
        $container
            .attr('class', `acu-embedded-options-container ${ROOT_CLASS} ${themeClass}`)
            .attr('style', cssVarsInline)
            .show();
        $container.find('.acu-option-panel')
            .toggleClass('collapsed', isCollapsed)
            .html(`
                <div class="acu-opt-header">
                    <span><i class="fa-solid fa-list-check"></i> 行动选项 (${items.length})</span>
                    <span class="acu-opt-chevron" aria-hidden="true"></span>
                </div>
                ${btnsHtml}
            `);
        return;
    }

    $container.remove();
    $container = $(`
        <div class="acu-embedded-options-container ${ROOT_CLASS} ${escapeAttr(themeClass)}" style="${escapeAttr(cssVarsInline)}">
            <div class="acu-option-panel ${isCollapsed ? 'collapsed' : ''}">
                <div class="acu-opt-header">
                    <span><i class="fa-solid fa-list-check"></i> 行动选项 (${items.length})</span>
                    <span class="acu-opt-chevron" aria-hidden="true"></span>
                </div>
                ${btnsHtml}
            </div>
        </div>
    `.trim());

    $target.append($container);
}

export function toggleEmbeddedOptionsCollapse($container) {
    const nextCollapsed = !getOptCollapsed();
    saveOptCollapsed(nextCollapsed);
    $container.find('.acu-option-panel').toggleClass('collapsed', nextCollapsed);
}

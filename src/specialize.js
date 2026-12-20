/**
 * 独立表格特化系统（通用、零模板写死）：
 * 1. 内置 5 套通用特化页面（选项列表 / 纪要时间线 / 任务备忘清单 / 物品图鉴格 / 人物档案卡）及内置匹配关键词
 *    - 默认仅开启「选项列表」（自动命中“选项”类表），其余内置类型预置关键词，可一键开启或自定义关键词
 * 2. 支持用户对当前模板任意数据表按表单独指定特化视图（或强制回退默认卡片）
 * 3. 所有特化页面完整保留 CRUD（点击单元格菜单、新增行、多选删除、表锁、正/倒序、搜索、分页、Diff 高亮与骰子显示兼容）
 */

import { DEFAULT_SPECIALIZATIONS, SPECIALIZATION_DEFS } from './constants.js';
import { isCellLocked, isRowLocked } from './data.js';
import {
    buildCharacterRefIndex,
    formatCardTitleDisplay,
    isDiceCharPreviewEnabled,
    renderDiceCellContent,
} from './diceCompat.js';
import { isRowFavorited } from './favorites.js';
import { renderCustomIconSlotHtml } from './iconPresets.js';
import {
    escapeAttr,
    escapeHtml,
    escapeHtmlWithLineBreaks,
    getIconForTableName,
    normalizeCellValue,
} from './utils.js';

const VALID_SPEC_IDS = new Set(SPECIALIZATION_DEFS.map(d => d.id));
const SPEC_DEF_BY_ID = new Map(SPECIALIZATION_DEFS.map(d => [d.id, d]));

export function parseKeywordInput(raw) {
    if (Array.isArray(raw)) {
        return raw.map(s => String(s ?? '').trim()).filter(Boolean);
    }
    return String(raw ?? '')
        .split(/[,，;；、\n]+/)
        .map(s => s.trim())
        .filter(Boolean);
}

export function getSpecializationDef(specId) {
    return SPEC_DEF_BY_ID.get(specId) || null;
}

export function getNormalizedSpecializations(config) {
    const raw = config && typeof config.specializations === 'object' && config.specializations
        ? config.specializations
        : {};
    const rawRules = raw.rules && typeof raw.rules === 'object' ? raw.rules : {};
    const rules = {};

    for (const def of SPECIALIZATION_DEFS) {
        const savedRule = rawRules[def.id];
        const enabled = savedRule && typeof savedRule.enabled === 'boolean'
            ? savedRule.enabled
            : def.defaultEnabled;
        const keywords = savedRule && Array.isArray(savedRule.keywords)
            ? parseKeywordInput(savedRule.keywords)
            : [...def.defaultKeywords];
        rules[def.id] = { enabled, keywords };
    }

    const rawOverrides = raw.tableOverrides && typeof raw.tableOverrides === 'object' ? raw.tableOverrides : {};
    const tableOverrides = {};
    for (const [tName, specId] of Object.entries(rawOverrides)) {
        const cleanName = String(tName || '').trim();
        if (!cleanName) continue;
        if (specId === 'default' || VALID_SPEC_IDS.has(specId)) {
            tableOverrides[cleanName] = specId;
        }
    }

    return { rules, tableOverrides };
}

/**
 * 仅按内置/用户自定义关键词规则自动匹配特化类型（不含按表手动覆盖）
 */
export function matchSpecializationByKeywords(tableName, config) {
    const name = String(tableName || '').trim();
    if (!name) return 'default';
    const lowerName = name.toLowerCase();
    const { rules } = getNormalizedSpecializations(config);

    // 兼容旧版 optionTable 配置：若用户旧配置设为 none 或指定了另一张表，则不自动命中其他表的 option 规则
    const legacyOpt = typeof config?.optionTable === 'string' ? config.optionTable.trim() : 'auto';

    for (const def of SPECIALIZATION_DEFS) {
        const rule = rules[def.id];
        if (!rule || !rule.enabled) continue;
        if (def.id === 'option' && legacyOpt && legacyOpt !== 'auto') {
            if (legacyOpt === 'none') continue;
            if (name === legacyOpt) return 'option';
            continue;
        }
        if (rule.keywords.some(kw => kw && lowerName.includes(kw.toLowerCase()))) {
            return def.id;
        }
    }
    return 'default';
}

/**
 * 解析单张表的最终特化视图类型：
 * 优先级：按表手动指定 (tableOverrides) > 关键词规则自动匹配 > 默认卡片 ('default')
 */
export function resolveTableSpecialization(tableName, config) {
    const name = String(tableName || '').trim();
    if (!name) return 'default';
    const { tableOverrides } = getNormalizedSpecializations(config);
    if (Object.prototype.hasOwnProperty.call(tableOverrides, name)) {
        return tableOverrides[name];
    }
    return matchSpecializationByKeywords(name, config);
}

export function isTableOptionSpecialized(tableName, config) {
    return resolveTableSpecialization(tableName, config) === 'option';
}

export function resolveSpecializedOptionTables(tablesByName, orderedNames, config) {
    const tables = tablesByName || {};
    const names = Array.isArray(orderedNames) && orderedNames.length > 0 ? orderedNames : Object.keys(tables);
    const result = [];
    for (const name of names) {
        if (tables[name] && isTableOptionSpecialized(name, config)) {
            result.push(tables[name]);
        }
    }
    return result;
}

export function createDefaultSpecializationsClone() {
    return {
        rules: Object.fromEntries(
            SPECIALIZATION_DEFS.map(def => [
                def.id,
                { enabled: def.defaultEnabled, keywords: [...def.defaultKeywords] },
            ])
        ),
        tableOverrides: {},
    };
}

function findColByPattern(headers, visibleCols, pattern, excludeSet = null) {
    for (const cIdx of visibleCols) {
        if (excludeSet && excludeSet.has(cIdx)) continue;
        const h = normalizeCellValue(headers[cIdx]).trim();
        if (h && pattern.test(h)) return cIdx;
    }
    return -1;
}

function findColsByPattern(headers, visibleCols, pattern, excludeSet, maxCount = 4) {
    const matched = [];
    for (const cIdx of visibleCols) {
        if (excludeSet && excludeSet.has(cIdx)) continue;
        const h = normalizeCellValue(headers[cIdx]).trim();
        if (h && pattern.test(h)) {
            matched.push(cIdx);
            if (matched.length >= maxCount) break;
        }
    }
    return matched;
}

function buildCellAttrs(table, row, cIdx) {
    return `data-key="${escapeAttr(table.key)}" data-tname="${escapeAttr(table.name)}" data-row="${row.dataRowIdx}" data-rowid="${escapeAttr(row.rowId)}" data-col="${cIdx}"`;
}

function isCellHighlighted(table, row, cIdx, state, config, isRowNew) {
    return Boolean(
        config.highlightNew && (
            isRowNew || state.diffMap.has(`${table.key}::cell::${row.rowId}::${cIdx}`)
        )
    );
}

function renderStandardFieldRows(table, row, colIndices, state, config, charRefIndex, isRowNew, rowLocked) {
    const headers = table.headers || [];
    const selfContext = { tableName: table.name, dataRowIdx: row.dataRowIdx };
    const rows = [];

    for (const cIdx of colIndices) {
        const rawHeaderName = normalizeCellValue(headers[cIdx]) || `属性${cIdx}`;
        const cellText = normalizeCellValue(row.cells[cIdx]);
        if (cellText.trim() === 'auto_merged') continue;
        const rendered = renderDiceCellContent({
            rawHeaderName,
            cell: cellText,
            config,
            charRefIndex,
            selfContext,
            allowHideLabel: true,
            hideInvalid: true,
        });
        if (!rendered.shouldRender) continue;
        const cellLocked = isCellLocked(table, row.dataRowIdx, cIdx);
        const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
        const lockedCls = cellLocked && !rowLocked ? 'acu-cell-locked' : '';
        const lockTag = (cellLocked || rowLocked) ? '<i class="fa-solid fa-lock acu-lock-icon" title="已锁定"></i>' : '';
        const hideLabelCls = rendered.hideLabel ? 'acu-hide-label' : '';
        rows.push(`
            <div class="acu-card-row acu-cell ${hideLabelCls} ${lockedCls}" ${buildCellAttrs(table, row, cIdx)}>
                <div class="acu-card-label"><span>${escapeHtml(rendered.headerName)}${lockTag}</span></div>
                <div class="acu-card-value ${hlCls}">${rendered.contentHtml}</div>
            </div>
        `);
    }
    return rows.join('');
}

function renderBookmarkButton(table, row, titleText) {
    const isFav = isRowFavorited(table.name, row.rowId);
    return `
        <button type="button" class="acu-bookmark-btn ${isFav ? 'bookmarked' : ''}"
                data-sheet-key="${escapeAttr(table.key)}"
                data-tname="${escapeAttr(table.name)}"
                data-rowid="${escapeAttr(row.rowId)}"
                data-title="${escapeAttr(titleText || '未命名')}"
                title="${isFav ? '取消书签' : '添加书签'}">
            <i class="fa-${isFav ? 'solid' : 'regular'} fa-bookmark"></i>
        </button>
    `;
}

function renderMultiSelectBox(table, row, state) {
    if (!state.isMultiSelectMode) return '';
    const deleteKey = `${table.key}::${row.rowId}`;
    const isPendingDelete = state.pendingDeletes.has(deleteKey);
    return `
        <input type="checkbox" class="acu-card-checkbox"
               data-delete-key="${escapeAttr(deleteKey)}"
               data-sheet-key="${escapeAttr(table.key)}"
               data-row-id="${escapeAttr(row.rowId)}"
               data-tname="${escapeAttr(table.name)}"
               ${isPendingDelete ? 'checked' : ''} />
    `;
}

/**
 * 渲染通用特化数据区 HTML（timeline / checklist / catalog / character）
 * 返回 null 时由调用方回退默认卡片渲染
 */
export function renderSpecializedRowsHtml(specId, table, slicedRows, state, config) {
    if (!specId || specId === 'default' || specId === 'option') return null;

    const headers = table.headers || [];
    const visibleCols = table.visibleColIndices || [];
    const charRefIndex = isDiceCharPreviewEnabled(config) ? buildCharacterRefIndex(state.regularTables) : null;
    const attrTableName = escapeAttr(table.name);
    const iconClass = getIconForTableName(table.name);

    // ===== 1. 纪要时间线 (timeline) =====
    if (specId === 'timeline') {
        const used = new Set();
        const codeCol = findColByPattern(headers, visibleCols, /编码|索引|编号|am码|am_code|序号/i, used);
        if (codeCol > 0) used.add(codeCol);
        const timeCol = findColByPattern(headers, visibleCols, /时间|日期|跨度|年份|纪元|发生|date|time/i, used);
        if (timeCol > 0) used.add(timeCol);
        const tagCol = findColByPattern(headers, visibleCols, /写作|作者|角色|人物|类型|分类|标签|author|type|tag/i, used);
        if (tagCol > 0) used.add(tagCol);
        const headlineCol = findColByPattern(headers, visibleCols, /概览|标题|摘要|事件名|主题|title|summary/i, used);
        if (headlineCol > 0) used.add(headlineCol);
        const quoteCol = findColByPattern(headers, visibleCols, /对话|台词|摘录|引语|quote|dialogue/i, used);
        if (quoteCol > 0) used.add(quoteCol);
        const bodyCols = visibleCols.filter(c => !used.has(c));

        const itemsHtml = slicedRows.map(({ row }) => {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const selfContext = { tableName: table.name, dataRowIdx: realIndex };

            const metaPills = [];
            for (const cIdx of [codeCol, timeCol, tagCol]) {
                if (cIdx <= 0) continue;
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged') continue;
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                const pillCls = cIdx === codeCol ? 'acu-spec-pill-accent' : 'acu-spec-pill';
                const rendered = renderDiceCellContent({
                    rawHeaderName: normalizeCellValue(headers[cIdx]) || '',
                    cell: val,
                    config,
                    charRefIndex,
                    selfContext,
                    allowHideLabel: false,
                    hideInvalid: true,
                });
                if (!rendered.shouldRender) continue;
                metaPills.push(`<span class="acu-cell ${pillCls} ${hlCls}" ${buildCellAttrs(table, row, cIdx)} title="${escapeAttr(rendered.headerName)}">${rendered.contentHtml}</span>`);
            }
            if (metaPills.length === 0) {
                metaPills.push(`<span class="acu-spec-pill-accent">#${realIndex + 1}</span>`);
            }

            let headlineHtml = '';
            if (headlineCol > 0) {
                const hVal = normalizeCellValue(row.cells[headlineCol]).trim();
                if (hVal && hVal !== 'auto_merged') {
                    const hlCls = isCellHighlighted(table, row, headlineCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    headlineHtml = `<div class="acu-cell acu-spec-tl-headline ${hlCls}" ${buildCellAttrs(table, row, headlineCol)}>${escapeHtmlWithLineBreaks(hVal)}</div>`;
                }
            }

            const bodyHtml = bodyCols.map(cIdx => {
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged') return '';
                const rendered = renderDiceCellContent({
                    rawHeaderName: normalizeCellValue(headers[cIdx]) || `列${cIdx}`,
                    cell: val,
                    config,
                    charRefIndex,
                    selfContext,
                    allowHideLabel: false,
                    hideInvalid: true,
                });
                if (!rendered.shouldRender) return '';
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                return `
                    <div class="acu-cell acu-spec-tl-body-block ${hlCls}" ${buildCellAttrs(table, row, cIdx)}>
                        ${bodyCols.length > 1 ? `<span class="acu-spec-inline-label">${escapeHtml(rendered.headerName)}：</span>` : ''}
                        <span class="acu-spec-tl-text">${rendered.contentHtml}</span>
                    </div>
                `;
            }).join('');

            let quoteHtml = '';
            if (quoteCol > 0) {
                const qVal = normalizeCellValue(row.cells[quoteCol]).trim();
                if (qVal && qVal !== 'auto_merged' && qVal !== '无' && qVal !== '暂无') {
                    const hlCls = isCellHighlighted(table, row, quoteCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    quoteHtml = `<div class="acu-cell acu-spec-tl-quote ${hlCls}" ${buildCellAttrs(table, row, quoteCol)}><i class="fa-solid fa-quote-left"></i><span>${escapeHtmlWithLineBreaks(qVal)}</span></div>`;
                }
            }

            return `
                <div class="acu-spec-tl-item">
                    <div class="acu-spec-tl-rail"><span class="acu-spec-tl-dot ${isRowNew ? 'is-new' : ''}"></span></div>
                    <div class="acu-spec-tl-card acu-data-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                        ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                        <div class="acu-spec-tl-header">
                            <div class="acu-spec-meta-row">
                                ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                                ${metaPills.join('')}
                            </div>
                            <div style="display:inline-flex; align-items:center; gap:6px; flex-shrink:0;">
                                ${renderBookmarkButton(table, row, (headlineCol > 0 && normalizeCellValue(row.cells[headlineCol]).trim()) || normalizeCellValue(row.cells[visibleCols[0] || 1]).trim() || `#${realIndex + 1}`)}
                                ${renderMultiSelectBox(table, row, state)}
                            </div>
                        </div>
                        ${headlineHtml}
                        <div class="acu-spec-tl-body">${bodyHtml || '<div class="acu-empty-hint">暂无记录</div>'}</div>
                        ${quoteHtml}
                    </div>
                </div>
            `;
        }).join('');

        return `<div class="acu-spec-timeline-list">${itemsHtml}</div>`;
    }

    // ===== 2. 任务备忘清单 (checklist) =====
    if (specId === 'checklist') {
        const used = new Set();
        const titleCol = findColByPattern(headers, visibleCols, /标题|名称|任务|目标|事项|走向|title|name|quest|task/i, used) || visibleCols[0] || 1;
        used.add(titleCol);
        const statusCol = findColByPattern(headers, visibleCols, /状态|进度|完成|阶段|status|state/i, used);
        if (statusCol > 0) used.add(statusCol);
        const priorityCol = findColByPattern(headers, visibleCols, /重要|优先|紧急|级别|等级|难度|类型|priority|importance|type/i, used);
        if (priorityCol > 0) used.add(priorityCol);
        const dueCol = findColByPattern(headers, visibleCols, /时间|期限|截止|日期|due|time/i, used);
        if (dueCol > 0) used.add(dueCol);
        const restCols = visibleCols.filter(c => !used.has(c));

        const cardsHtml = slicedRows.map(({ row }) => {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const rawTitle = normalizeCellValue(row.cells[titleCol]).trim() || '未命名事项';
            const statusText = statusCol > 0 ? normalizeCellValue(row.cells[statusCol]).trim() : '';
            const isDone = /完成|收束|结束|已解决|关闭|done|closed|resolved/i.test(statusText);
            const priorityText = priorityCol > 0 ? normalizeCellValue(row.cells[priorityCol]).trim() : '';
            const dueText = dueCol > 0 ? normalizeCellValue(row.cells[dueCol]).trim() : '';

            const badges = [];
            if (statusText && statusText !== 'auto_merged') {
                const hlCls = isCellHighlighted(table, row, statusCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                badges.push(`<span class="acu-cell ${isDone ? 'acu-spec-pill-done' : 'acu-spec-pill-accent'} ${hlCls}" ${buildCellAttrs(table, row, statusCol)}>${escapeHtml(statusText)}</span>`);
            }
            if (priorityText && priorityText !== 'auto_merged') {
                const hlCls = isCellHighlighted(table, row, priorityCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                badges.push(`<span class="acu-cell acu-spec-pill ${hlCls}" ${buildCellAttrs(table, row, priorityCol)}>${escapeHtml(priorityText)}</span>`);
            }
            if (dueText && dueText !== 'auto_merged' && dueText !== '暂无') {
                const hlCls = isCellHighlighted(table, row, dueCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                badges.push(`<span class="acu-cell acu-spec-pill ${hlCls}" ${buildCellAttrs(table, row, dueCol)}><i class="fa-regular fa-clock"></i> ${escapeHtml(dueText)}</span>`);
            }

            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked);

            return `
                <div class="acu-data-card acu-spec-task-card ${isDone ? 'is-done' : ''} ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                    <div class="acu-card-header acu-spec-task-header">
                        ${renderCustomIconSlotHtml(table.name, rawTitle, {
                            sizeClass: 'sm',
                            fallbackHtml: `<i class="fa-solid ${isDone ? 'fa-circle-check' : 'fa-circle-dot'} acu-spec-task-icon ${isDone ? 'is-done' : ''}"></i>`,
                        })}
                        <span class="acu-cell acu-editable-title acu-spec-title-left ${isRowNew ? 'acu-highlight-changed' : ''}" ${buildCellAttrs(table, row, titleCol)} title="${escapeAttr(rawTitle)}">${escapeHtml(rawTitle)}</span>
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        ${renderBookmarkButton(table, row, rawTitle)}
                        ${renderMultiSelectBox(table, row, state)}
                    </div>
                    ${badges.length > 0 ? `<div class="acu-spec-subbar">${badges.join('')}</div>` : ''}
                    <div class="acu-card-body view-list">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-checklist-grid">${cardsHtml}</div>`;
    }

    // ===== 3. 人物档案卡 (character) =====
    if (specId === 'character') {
        const used = new Set();
        const nameCol = findColByPattern(headers, visibleCols, /姓名|名称|名字|角色名|人物名|name/i, used) || visibleCols[0] || 1;
        used.add(nameCol);
        const introCol = findColByPattern(headers, visibleCols, /一句话|介绍|简介|身份|头衔|称号|intro|bio|identity/i, used);
        if (introCol > 0) used.add(introCol);
        const metaCols = findColsByPattern(headers, visibleCols, /性别|年龄|在场|状态|地点|位置|职业|阵营|种族|等级|gender|age|status|location/i, used, 4);
        metaCols.forEach(c => used.add(c));
        const restCols = visibleCols.filter(c => !used.has(c));

        const cardsHtml = slicedRows.map(({ row }) => {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const rawName = normalizeCellValue(row.cells[nameCol]).trim() || '未命名角色';
            const displayName = formatCardTitleDisplay(table.name, rawName, config);
            const avatarChar = Array.from(displayName)[0] || '?';

            const metaPills = metaCols.map(cIdx => {
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged' || val === '暂无' || val === '无') return '';
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                const isPresence = /在场/.test(val);
                const cls = isPresence ? 'acu-spec-pill-done' : 'acu-spec-pill';
                return `<span class="acu-cell ${cls} ${hlCls}" ${buildCellAttrs(table, row, cIdx)} title="${escapeAttr(normalizeCellValue(headers[cIdx]))}">${escapeHtml(val)}</span>`;
            }).filter(Boolean);

            let introHtml = '';
            if (introCol > 0) {
                const introVal = normalizeCellValue(row.cells[introCol]).trim();
                if (introVal && introVal !== 'auto_merged' && introVal !== '暂无' && introVal !== '无') {
                    const hlCls = isCellHighlighted(table, row, introCol, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                    introHtml = `<div class="acu-cell acu-spec-char-intro ${hlCls}" ${buildCellAttrs(table, row, introCol)}>${escapeHtmlWithLineBreaks(introVal)}</div>`;
                }
            }

            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked);

            return `
                <div class="acu-data-card acu-spec-char-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                    <div class="acu-card-header acu-spec-char-header">
                        ${renderCustomIconSlotHtml(table.name, rawName, {
                            sizeClass: 'avatar',
                            fallbackHtml: `<span class="acu-spec-avatar">${escapeHtml(avatarChar)}</span>`,
                        })}
                        <span class="acu-cell acu-editable-title acu-spec-title-left ${isRowNew ? 'acu-highlight-changed' : ''}" ${buildCellAttrs(table, row, nameCol)} title="${escapeAttr(rawName)}">${escapeHtml(displayName)}</span>
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        ${renderBookmarkButton(table, row, rawName)}
                        ${renderMultiSelectBox(table, row, state)}
                    </div>
                    ${metaPills.length > 0 ? `<div class="acu-spec-subbar">${metaPills.join('')}</div>` : ''}
                    ${introHtml}
                    <div class="acu-card-body view-list">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-char-grid">${cardsHtml}</div>`;
    }

    // ===== 4. 物品图鉴格 (catalog) =====
    if (specId === 'catalog') {
        const used = new Set();
        const nameCol = findColByPattern(headers, visibleCols, /名称|物品|道具|装备|装扮|技能|武器|name|item/i, used) || visibleCols[0] || 1;
        used.add(nameCol);
        const badgeCols = findColsByPattern(headers, visibleCols, /类型|分类|品质|稀有|等级|熟练|数量|状态|type|category|rarity|status|count|level/i, used, 3);
        badgeCols.forEach(c => used.add(c));
        const restCols = visibleCols.filter(c => !used.has(c));

        const cardsHtml = slicedRows.map(({ row }) => {
            const realIndex = row.dataRowIdx;
            const deleteKey = `${table.key}::${row.rowId}`;
            const isPendingDelete = state.pendingDeletes.has(deleteKey);
            const rowLocked = isRowLocked(table, realIndex);
            const isRowNew = Boolean(config.highlightNew && state.diffMap.has(`${table.key}::row::${row.rowId}`));
            const rawName = normalizeCellValue(row.cells[nameCol]).trim() || '未命名物品';

            const badgePills = badgeCols.map((cIdx, i) => {
                const val = normalizeCellValue(row.cells[cIdx]).trim();
                if (!val || val === 'auto_merged' || val === '暂无' || val === '无') return '';
                const hlCls = isCellHighlighted(table, row, cIdx, state, config, isRowNew) ? 'acu-highlight-changed' : '';
                return `<span class="acu-cell ${i === 0 ? 'acu-spec-pill-accent' : 'acu-spec-pill'} ${hlCls}" ${buildCellAttrs(table, row, cIdx)} title="${escapeAttr(normalizeCellValue(headers[cIdx]))}">${escapeHtml(val)}</span>`;
            }).filter(Boolean);

            const bodyHtml = renderStandardFieldRows(table, row, restCols, state, config, charRefIndex, isRowNew, rowLocked);

            return `
                <div class="acu-data-card acu-spec-catalog-card ${isPendingDelete ? 'acu-card-selected' : ''} ${rowLocked ? 'acu-card-locked' : ''}" data-sheet-key="${escapeAttr(table.key)}" data-row-id="${escapeAttr(row.rowId)}" data-row-idx="${realIndex}" data-tname="${attrTableName}">
                    ${isPendingDelete ? '<div class="acu-badge-pending">待删除</div>' : ''}
                    <div class="acu-card-header acu-spec-catalog-header">
                        ${renderCustomIconSlotHtml(table.name, rawName, {
                            sizeClass: 'sm',
                            fallbackHtml: `<span class="acu-spec-catalog-icon"><i class="fa-solid ${escapeAttr(iconClass)}"></i></span>`,
                        })}
                        <span class="acu-cell acu-editable-title acu-spec-title-left ${isRowNew ? 'acu-highlight-changed' : ''}" ${buildCellAttrs(table, row, nameCol)} title="${escapeAttr(rawName)}">${escapeHtml(rawName)}</span>
                        ${rowLocked ? '<i class="fa-solid fa-lock acu-lock-icon" title="此行已锁定"></i>' : ''}
                        ${renderBookmarkButton(table, row, rawName)}
                        ${renderMultiSelectBox(table, row, state)}
                    </div>
                    ${badgePills.length > 0 ? `<div class="acu-spec-subbar">${badgePills.join('')}</div>` : ''}
                    <div class="acu-card-body view-list">${bodyHtml || '<div class="acu-empty-hint">无其他字段</div>'}</div>
                </div>
            `;
        }).join('');

        return `<div class="acu-card-grid acu-spec-catalog-grid">${cardsHtml}</div>`;
    }

    return null;
}

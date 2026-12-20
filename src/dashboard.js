/**
 * 仪表盘渲染（骰子前端三列结构化总览，深度适配《人物日记表》14 表与通用数据库模板）：
 * - 顶部场景状态条（时间、天气、当前地点）
 * - 左列：主角摘要、随身财物/状态 + 才艺技能/属性
 * - 中列：世界地图点（当前位置高亮）+ 核心/重要角色（在场优先 + 首字母头像圆徽）
 * - 右列：物品 + 装扮/装备 + 备忘录/任务（状态排序与进度条）
 * - 点击区块标题直达对应表格，点击任意条目弹出骰子风格预览卡片
 */

import { ROOT_CLASS, TAB_DASHBOARD } from './constants.js';
import { getJQ } from './host.js';
import { getDashEmbCollapsed, saveDashEmbCollapsed } from './storage.js';
import { escapeAttr, escapeHtml, normalizeCellValue } from './utils.js';

function findTableByKeywords(tablesByName, keywords, excludeNames = new Set()) {
    const names = Object.keys(tablesByName || {});
    for (const kw of keywords) {
        const hit = names.find(n => !excludeNames.has(n) && n.includes(kw));
        if (hit) return tablesByName[hit];
    }
    return null;
}

function findColIdx(table, keywords) {
    if (!table || !Array.isArray(table.headers)) return -1;
    for (const kw of keywords) {
        const idx = table.headers.findIndex((h, i) => i > 0 && String(h || '').includes(kw));
        if (idx > 0) return idx;
    }
    return -1;
}

function readCell(row, idx) {
    if (!row || !Array.isArray(row.cells) || idx < 0) return '';
    return normalizeCellValue(row.cells[idx]).trim();
}

function parseKeyValuePairs(str) {
    if (!str) return [];
    const results = [];
    const parts = String(str).split(/[;；\n]+/);
    for (const part of parts) {
        const m = part.trim().match(/^([^:：]+)[:：]\s*(.+)$/);
        if (m) {
            results.push({ name: m[1].trim(), value: m[2].trim() });
        }
    }
    return results;
}

function checkIsInScene(statusText, locText, currentPlace) {
    const s = String(statusText || '').trim();
    if (s) {
        if (/(不在|离场|离开|未在|缺席|他处|异地)/.test(s)) return false;
        if (/(在场|当前|同处|身边|现场|同行|附近|在)/.test(s)) return true;
    }
    if (currentPlace && locText) {
        return locText.includes(currentPlace) || currentPlace.includes(locText);
    }
    return false;
}

function isTaskFinished(statusText) {
    return /(已完成|完成|已结束|结束|已失败|失败|已放弃|放弃|取消)/.test(String(statusText || ''));
}

function taskPriorityRank(priorityText) {
    const p = String(priorityText || '');
    if (/(紧急|极高|高|核心|主线)/.test(p)) return 0;
    if (/(重要|中|支线)/.test(p)) return 1;
    return 2;
}

export function renderDashboardHtml(tablesByName, { isEmbedded = false } = {}) {
    const tables = tablesByName || {};

    const globalTbl = findTableByKeywords(tables, ['全局数据', '全局']);
    const playerTbl = findTableByKeywords(tables, ['主角信息', '主角', '玩家']);
    const skillTbl = findTableByKeywords(tables, ['才艺技能', '技能', '能力', '功法']);
    const mapTbl = findTableByKeywords(tables, ['世界地图', '地图', '地点', '场景']);
    const coreCharTbl = findTableByKeywords(tables, ['核心人物', '核心角色']);
    const impCharTbl = findTableByKeywords(tables, ['重要角色', '重要人物', '周边人物', '人物', '角色'], new Set(coreCharTbl ? [coreCharTbl.name] : []));
    const itemTbl = findTableByKeywords(tables, ['物品', '背包', '道具', '物资']);
    const outfitTbl = findTableByKeywords(tables, ['装扮', '装备', '服饰', '穿搭']);
    const memoTbl = findTableByKeywords(tables, ['备忘录', '备忘', '任务', '日程']);

    // 1. 解析全局状态（时间、天气、当前地点）
    let currentTime = '';
    let currentWeather = '';
    let currentDetailLoc = '';
    let currentSubLoc = '';
    let currentMainLoc = '';
    let globalStateText = '';
    if (globalTbl && globalTbl.rows.length > 0) {
        const gRow = globalTbl.rows[0];
        globalStateText = readCell(gRow, findColIdx(globalTbl, ['全局状态', '状态']));
        currentDetailLoc = readCell(gRow, findColIdx(globalTbl, ['当前详细地点', '详细地点']));
        currentSubLoc = readCell(gRow, findColIdx(globalTbl, ['当前次要地区', '次要地区', '当前地点', '地点']));
        currentMainLoc = readCell(gRow, findColIdx(globalTbl, ['当前主要地区', '主要地区']));
        currentTime = readCell(gRow, findColIdx(globalTbl, ['当前时间', '时间']));
        currentWeather = readCell(gRow, findColIdx(globalTbl, ['当前天气', '天气']));
    }

    // 2. 解析主角信息
    const playerRow = playerTbl && playerTbl.rows.length > 0 ? playerTbl.rows[0] : null;
    const playerName = (playerRow && readCell(playerRow, findColIdx(playerTbl, ['姓名', '名称', '名字']) > 0 ? findColIdx(playerTbl, ['姓名', '名称', '名字']) : 1)) || '主角';
    const playerStatus = (playerRow && (readCell(playerRow, findColIdx(playerTbl, ['近况', '状态', '当前状态', '身份'])))) || '正常';
    const playerLoc = (playerRow && readCell(playerRow, findColIdx(playerTbl, ['所在地点', '位置', '地点']))) || '';
    const playerIdentity = (playerRow && readCell(playerRow, findColIdx(playerTbl, ['身份', '职业']))) || '';
    const playerWealth = (playerRow && readCell(playerRow, findColIdx(playerTbl, ['随身财物', '财物', '资源', '金钱']))) || '';

    const currentPlaceName = currentDetailLoc || currentSubLoc || playerLoc || '';

    // 主角摘要行 + 技能/属性列表
    const playerKvRows = [];
    if (playerIdentity) playerKvRows.push({ label: '身份', value: playerIdentity });
    if (playerLoc) playerKvRows.push({ label: '位置', value: playerLoc });
    if (playerWealth) {
        const wealthPairs = parseKeyValuePairs(playerWealth);
        if (wealthPairs.length > 0) {
            for (const wp of wealthPairs.slice(0, 4)) {
                playerKvRows.push({ label: wp.name, value: wp.value });
            }
        } else {
            playerKvRows.push({ label: '财物', value: playerWealth });
        }
    }
    if (playerKvRows.length === 0 && playerRow && playerTbl) {
        for (const cIdx of playerTbl.visibleColIndices.slice(1, 5)) {
            const val = readCell(playerRow, cIdx);
            if (!val || val === 'auto_merged') continue;
            playerKvRows.push({ label: normalizeCellValue(playerTbl.headers[cIdx]), value: val });
        }
    }

    // 兼容：若主角表含「属性」列则解析数值属性，否则取「才艺技能表」
    const skillOrAttrItems = [];
    let skillSectionTitle = skillTbl ? skillTbl.name.replace(/表$/, '') : '才艺技能';
    let skillJumpTable = skillTbl ? skillTbl.name : (playerTbl ? playerTbl.name : '');
    if (playerRow && playerTbl) {
        for (const cIdx of playerTbl.visibleColIndices) {
            const h = normalizeCellValue(playerTbl.headers[cIdx]);
            if (h.includes('属性')) {
                const pairs = parseKeyValuePairs(readCell(playerRow, cIdx));
                for (const p of pairs) {
                    skillOrAttrItems.push({
                        label: p.name,
                        value: p.value,
                        tableName: playerTbl.name,
                        rowIdx: 0,
                    });
                }
            }
        }
    }
    if (skillOrAttrItems.length === 0 && skillTbl && skillTbl.rows.length > 0) {
        const nameCol = Math.max(1, findColIdx(skillTbl, ['名称', '技能', '才艺']));
        const levelCol = findColIdx(skillTbl, ['熟练度', '等级', '分类', '级别']);
        for (const row of skillTbl.rows) {
            const sName = readCell(row, nameCol);
            if (!sName) continue;
            skillOrAttrItems.push({
                label: sName,
                value: levelCol > 0 ? readCell(row, levelCol) : '',
                tableName: skillTbl.name,
                rowIdx: row.dataRowIdx,
            });
        }
    } else if (skillOrAttrItems.length > 0) {
        skillSectionTitle = '属性';
    }

    // 3. 解析地点列表
    const locations = [];
    if (mapTbl && mapTbl.rows.length > 0) {
        const locNameCol = Math.max(1, findColIdx(mapTbl, ['详细地点', '地点', '名称', '区域']));
        const locTypeCol = findColIdx(mapTbl, ['地点类型', '类型', '次要地区']);
        for (const row of mapTbl.rows) {
            const name = readCell(row, locNameCol);
            if (!name) continue;
            const isCurrent = Boolean(
                currentPlaceName && (name.includes(currentPlaceName) || currentPlaceName.includes(name))
            );
            locations.push({
                name,
                sub: locTypeCol > 0 ? readCell(row, locTypeCol) : '',
                isCurrent,
                tableName: mapTbl.name,
                rowIdx: row.dataRowIdx,
            });
        }
        // 当前地点排前面，其余保持原序
        locations.sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent));
    }

    // 4. 合并核心人物与重要角色（在场排最前）
    const npcList = [];
    const seenNpcNames = new Set();
    const primaryNpcTableName = (coreCharTbl && coreCharTbl.name) || (impCharTbl && impCharTbl.name) || '';
    for (const cTbl of [coreCharTbl, impCharTbl].filter(Boolean)) {
        const nameCol = Math.max(1, findColIdx(cTbl, ['姓名', '名字', '名称', '角色']));
        const stateCol = findColIdx(cTbl, ['在场状态', '在场', '状态']);
        const locCol = findColIdx(cTbl, ['所在地点', '位置', '地点']);
        for (const row of cTbl.rows) {
            const name = readCell(row, nameCol);
            if (!name || seenNpcNames.has(name)) continue;
            seenNpcNames.add(name);
            const inScene = checkIsInScene(readCell(row, stateCol), readCell(row, locCol), currentPlaceName);
            npcList.push({
                name,
                initial: name.charAt(0) || '？',
                isInScene: inScene,
                tableName: cTbl.name,
                rowIdx: row.dataRowIdx,
            });
        }
    }
    npcList.sort((a, b) => Number(b.isInScene) - Number(a.isInScene));

    // 5. 物品列表
    const items = [];
    if (itemTbl && itemTbl.rows.length > 0) {
        const nameCol = Math.max(1, findColIdx(itemTbl, ['物品名称', '名称', '物品']));
        const metaCol = findColIdx(itemTbl, ['数量', '类型', '状态']);
        for (const row of itemTbl.rows) {
            const name = readCell(row, nameCol);
            if (!name) continue;
            items.push({
                name,
                meta: metaCol > 0 ? readCell(row, metaCol) : '',
                tableName: itemTbl.name,
                rowIdx: row.dataRowIdx,
            });
        }
    }

    // 6. 装扮 / 装备列表
    const outfits = [];
    if (outfitTbl && outfitTbl.rows.length > 0) {
        const nameCol = Math.max(1, findColIdx(outfitTbl, ['装扮名称', '装备名称', '名称']));
        const statusCol = findColIdx(outfitTbl, ['当前状态', '状态', '类型']);
        for (const row of outfitTbl.rows) {
            const name = readCell(row, nameCol);
            if (!name) continue;
            const st = statusCol > 0 ? readCell(row, statusCol) : '';
            const wearing = /(穿着|已穿|装备中|已装备|佩戴|使用中)/.test(st);
            outfits.push({
                name,
                status: st,
                wearing,
                tableName: outfitTbl.name,
                rowIdx: row.dataRowIdx,
            });
        }
        outfits.sort((a, b) => Number(b.wearing) - Number(a.wearing));
    }

    // 7. 备忘录 / 任务列表（未完成在前、高优在前）
    const memos = [];
    if (memoTbl && memoTbl.rows.length > 0) {
        const titleCol = Math.max(1, findColIdx(memoTbl, ['备忘标题', '任务名称', '标题', '名称']));
        const statusCol = findColIdx(memoTbl, ['当前状态', '状态']);
        const prioCol = findColIdx(memoTbl, ['重要程度', '优先级', '类型']);
        const progCol = findColIdx(memoTbl, ['进度']);
        for (const row of memoTbl.rows) {
            const title = readCell(row, titleCol);
            if (!title) continue;
            const st = statusCol > 0 ? readCell(row, statusCol) : '';
            const prio = prioCol > 0 ? readCell(row, prioCol) : '';
            const prog = progCol > 0 ? readCell(row, progCol) : '';
            const progMatch = prog.match(/(\d+)\s*%/);
            memos.push({
                title,
                status: st,
                priority: prio,
                done: isTaskFinished(st),
                progress: progMatch ? Math.min(100, Math.max(0, Number(progMatch[1]))) : null,
                tableName: memoTbl.name,
                rowIdx: row.dataRowIdx,
            });
        }
        memos.sort((a, b) => {
            if (a.done !== b.done) return Number(a.done) - Number(b.done);
            return taskPriorityRank(a.priority) - taskPriorityRank(b.priority);
        });
    }

    // 顶部世界时局条
    const locBreadcrumbs = [currentMainLoc, currentSubLoc, currentDetailLoc].filter(Boolean);
    const locDisplay = locBreadcrumbs.length > 0 ? locBreadcrumbs.join(' · ') : currentPlaceName;
    const contextParts = [];
    if (currentTime) {
        contextParts.push(`<span class="acu-dash-context-item"><i class="fa-solid fa-clock"></i><span>${escapeHtml(currentTime)}</span></span>`);
    }
    if (currentWeather) {
        contextParts.push(`<span class="acu-dash-context-item"><i class="fa-solid fa-cloud-sun"></i><span>${escapeHtml(currentWeather)}</span></span>`);
    }
    if (locDisplay) {
        contextParts.push(`<span class="acu-dash-context-item"><i class="fa-solid fa-location-dot"></i><span>${escapeHtml(locDisplay)}</span></span>`);
    }
    if (globalStateText && globalStateText !== '全局状态') {
        contextParts.push(`<span class="acu-dash-context-item"><i class="fa-solid fa-globe"></i><span class="acu-dash-context-label">${escapeHtml(globalStateText)}</span></span>`);
    }

    const contextStripHtml = contextParts.length > 0
        ? `<div class="acu-dash-context-strip ${globalTbl ? 'acu-dash-clickable acu-dash-preview-trigger' : ''}" ${globalTbl ? `data-tname="${escapeAttr(globalTbl.name)}" data-row="0"` : ''} title="点击查看全局数据详情">${contextParts.join('')}</div>`
        : '';

    const shortStatus = playerStatus.length > 10 ? `${playerStatus.slice(0, 10)}…` : playerStatus;
    const subSummary = [currentTime, currentPlaceName].filter(Boolean).join(' · ') || '综合状态总览';

    const bodyHtml = `
        ${contextStripHtml}
        <div class="acu-dash-body">
            <!-- 左列：主角状态 + 才艺技能/属性 -->
            <div class="acu-dash-player acu-dashboard-section">
                <h3 class="acu-dash-section-heading ${playerTbl ? 'acu-dash-clickable acu-dash-preview-trigger' : ''}" ${playerTbl ? `data-tname="${escapeAttr(playerTbl.name)}" data-row="0"` : ''} title="点击查看主角详情">
                    <span><i class="fa-solid fa-user-circle"></i> ${escapeHtml(playerName)}</span>
                    <span class="acu-dash-status-badge" title="${escapeAttr(playerStatus)}">${escapeHtml(shortStatus)}</span>
                </h3>
                ${playerKvRows.length > 0 ? `
                    <div class="acu-dash-kv-list">
                        ${playerKvRows.map(r => `
                            <div class="acu-dash-kv-row">
                                <span class="acu-dash-kv-label">${escapeHtml(r.label)}</span>
                                <span class="acu-dash-kv-val" title="${escapeAttr(r.value)}">${escapeHtml(r.value)}</span>
                            </div>
                        `).join('')}
                    </div>
                ` : '<div class="acu-empty-hint">暂无主角摘要</div>'}
                <h4 class="acu-dash-subheading ${skillJumpTable ? 'acu-dash-table-link' : ''}" ${skillJumpTable ? `data-table="${escapeAttr(skillJumpTable)}"` : ''} title="点击跳转到${escapeAttr(skillJumpTable || skillSectionTitle)}">
                    <span><i class="fa-solid fa-wand-magic-sparkles"></i> ${escapeHtml(skillSectionTitle)} (${skillOrAttrItems.length})</span>
                </h4>
                <div class="acu-dash-attr-list">
                    ${skillOrAttrItems.length > 0
                        ? skillOrAttrItems.map(item => `
                            <div class="acu-dash-attr-row acu-dash-clickable acu-dash-preview-trigger" data-tname="${escapeAttr(item.tableName)}" data-row="${item.rowIdx}" title="${escapeAttr(item.label)}${item.value ? `：${escapeAttr(item.value)}` : ''}">
                                <span class="acu-dash-metric-label">${escapeHtml(item.label)}</span>
                                ${item.value ? `<span class="acu-dash-attr-value">${escapeHtml(item.value)}</span>` : ''}
                            </div>
                        `).join('')
                        : '<div class="acu-empty-hint">暂无记录</div>'}
                </div>
            </div>

            <!-- 中列：地点 + 角色 -->
            <div class="acu-dash-locations acu-dashboard-section">
                <h3 class="acu-dash-section-heading ${mapTbl ? 'acu-dash-table-link' : ''}" ${mapTbl ? `data-table="${escapeAttr(mapTbl.name)}"` : ''} title="点击跳转到地点表">
                    <span><i class="fa-solid fa-map-location-dot"></i> 地点 (${locations.length})</span>
                </h3>
                <div class="acu-dash-location-list">
                    ${locations.length > 0
                        ? locations.map(loc => `
                            <div class="acu-location-item acu-dash-clickable acu-dash-preview-trigger ${loc.isCurrent ? 'current' : ''}" data-tname="${escapeAttr(loc.tableName)}" data-row="${loc.rowIdx}" title="${escapeAttr(loc.name)}${loc.sub ? ` (${escapeAttr(loc.sub)})` : ''}">
                                <span class="acu-location-item-main">
                                    <i class="fa-solid ${loc.isCurrent ? 'fa-location-dot' : 'fa-map-pin'}"></i>
                                    <span>${escapeHtml(loc.name)}</span>
                                </span>
                                ${loc.isCurrent ? '<span class="acu-current-badge">当前</span>' : ''}
                            </div>
                        `).join('')
                        : '<div class="acu-empty-hint">暂无地点数据</div>'}
                </div>

                <h3 class="acu-dash-section-heading ${primaryNpcTableName ? 'acu-dash-table-link' : ''}" ${primaryNpcTableName ? `data-table="${escapeAttr(primaryNpcTableName)}"` : ''} title="点击跳转到角色表">
                    <span><i class="fa-solid fa-users"></i> 角色 (${npcList.length})</span>
                </h3>
                <div class="acu-dash-role-list">
                    ${npcList.length > 0
                        ? npcList.map(npc => `
                            <div class="acu-dash-person-row acu-dash-clickable acu-dash-preview-trigger" data-tname="${escapeAttr(npc.tableName)}" data-row="${npc.rowIdx}" title="${escapeAttr(npc.name)} (${npc.isInScene ? '在场' : '不在场'})">
                                <span class="acu-dash-name-with-avatar">
                                    <span class="acu-dash-npc-avatar ${npc.isInScene ? 'in-scene' : 'off-scene'}">${escapeHtml(npc.initial)}</span>
                                    <span class="acu-dash-person-name ${npc.isInScene ? '' : 'acu-dash-muted'}">${escapeHtml(npc.name)}</span>
                                </span>
                            </div>
                        `).join('')
                        : '<div class="acu-empty-hint">暂无角色记录</div>'}
                </div>
            </div>

            <!-- 右列：物品 + 装扮 + 备忘 -->
            <div class="acu-dash-intel acu-dashboard-section">
                <h3 class="acu-dash-section-heading ${itemTbl ? 'acu-dash-table-link' : ''}" ${itemTbl ? `data-table="${escapeAttr(itemTbl.name)}"` : ''} title="点击跳转到物品表">
                    <span><i class="fa-solid fa-briefcase"></i> 物品 (${items.length})</span>
                </h3>
                <div class="acu-dash-items-list">
                    ${items.length > 0
                        ? items.map(it => `
                            <div class="acu-dash-item-row acu-dash-clickable acu-dash-preview-trigger" data-tname="${escapeAttr(it.tableName)}" data-row="${it.rowIdx}" title="${escapeAttr(it.name)}${it.meta ? ` (${escapeAttr(it.meta)})` : ''}">
                                <i class="fa-solid fa-cube"></i>
                                <span>${escapeHtml(it.name)}</span>
                            </div>
                        `).join('')
                        : '<div class="acu-empty-hint">暂无物品</div>'}
                </div>

                <h3 class="acu-dash-section-heading ${outfitTbl ? 'acu-dash-table-link' : ''}" ${outfitTbl ? `data-table="${escapeAttr(outfitTbl.name)}"` : ''} title="点击跳转到装扮/装备表">
                    <span><i class="fa-solid fa-shirt"></i> ${escapeHtml(outfitTbl ? outfitTbl.name.replace(/表$/, '') : '装扮')} (${outfits.length})</span>
                </h3>
                <div class="acu-dash-equipment-list">
                    ${outfits.length > 0
                        ? outfits.map(o => `
                            <div class="acu-dash-equipment-row acu-dash-clickable acu-dash-preview-trigger" data-tname="${escapeAttr(o.tableName)}" data-row="${o.rowIdx}" title="${escapeAttr(o.name)}${o.status ? ` · ${escapeAttr(o.status)}` : ''}">
                                <i class="fa-solid fa-shirt" style="${o.wearing ? 'color:var(--acu-accent);' : ''}"></i>
                                <span>${escapeHtml(o.name)}</span>
                            </div>
                        `).join('')
                        : '<div class="acu-empty-hint">暂无装扮</div>'}
                </div>

                <h3 class="acu-dash-section-heading ${memoTbl ? 'acu-dash-table-link' : ''}" ${memoTbl ? `data-table="${escapeAttr(memoTbl.name)}"` : ''} title="点击跳转到备忘/任务表">
                    <span><i class="fa-solid fa-clipboard-list"></i> ${escapeHtml(memoTbl ? memoTbl.name.replace(/表$/, '') : '备忘录')} (${memos.length})</span>
                </h3>
                <div class="acu-dash-quest-list">
                    ${memos.length > 0
                        ? memos.map(m => `
                            <div class="acu-task-item acu-dash-clickable acu-dash-preview-trigger" data-tname="${escapeAttr(m.tableName)}" data-row="${m.rowIdx}" title="${escapeAttr(m.title)}${m.status ? ` [${escapeAttr(m.status)}]` : ''}">
                                <span class="acu-task-name ${m.done ? 'is-done' : ''}">${escapeHtml(m.title)}</span>
                                ${m.progress !== null
                                    ? `<div class="acu-task-progress"><div class="acu-task-progress-fill" style="width:${m.progress}%;"></div></div>`
                                    : (m.status ? `<span class="acu-task-tag">${escapeHtml(m.status.slice(0, 6))}</span>` : '')}
                            </div>
                        `).join('')
                        : '<div class="acu-empty-hint">暂无备忘事项</div>'}
                </div>
            </div>
        </div>
    `;

    if (isEmbedded) {
        return `<div class="acu-dashboard-content">${bodyHtml}</div>`;
    }

    return `
        <div class="acu-panel-header">
            <div class="acu-panel-title">
                <div class="acu-title-main">
                    <i class="fa-solid fa-chart-line"></i>
                    <span class="acu-title-text">仪表盘</span>
                </div>
                <div class="acu-title-sub">${escapeHtml(subSummary)}</div>
            </div>
            <div class="acu-header-actions">
                <div class="acu-panel-control-set" style="border-left:none; padding-left:0;">
                    <div class="acu-height-control">
                        <i class="fa-solid fa-arrows-up-down acu-height-drag-handle" data-table="${TAB_DASHBOARD}" title="拖动调整高度 (双击顶栏重置)"></i>
                    </div>
                    <button type="button" class="acu-close-btn" id="acu-btn-close" title="关闭仪表盘">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
        </div>
        <div class="acu-panel-content acu-dashboard-content">
            ${bodyHtml}
        </div>
    `;
}

export function findLastAiMessageBlock($) {
    const $allMes = $('#chat .mes');
    const $aiMes = $allMes.filter(function () {
        const $el = $(this);
        if ($el.attr('is_user') === 'true' || $el.attr('is_system') === 'true' || $el.hasClass('sys_mes')) return false;
        if ($el.find('.name_text').text().trim() === 'System') return false;
        if ($el.css('display') === 'none') return false;
        return true;
    });
    if (!$aiMes.length) return null;
    const $last = $aiMes.last();
    const $block = $last.find('.mes_block');
    return $block.length ? $block : $last;
}

export function mountEmbeddedDashboard(htmlContent, themeClass, cssVarsInline) {
    const $ = getJQ();
    if (!$) return;
    if (!htmlContent) {
        $('.acu-embedded-dashboard-container').remove();
        return;
    }

    const $target = findLastAiMessageBlock($);
    if (!$target || !$target.length) {
        $('.acu-embedded-dashboard-container').remove();
        return;
    }

    const isCollapsed = getDashEmbCollapsed();
    let $container = $('.acu-embedded-dashboard-container');

    if ($container.length && $container.parent()[0] === $target[0]) {
        $container
            .attr('class', `acu-embedded-dashboard-container ${ROOT_CLASS} ${themeClass}`)
            .attr('style', cssVarsInline);
        $container.find('.acu-dash-content-wrapper')
            .toggleClass('is-collapsed', isCollapsed)
            .html(htmlContent);
        $container.find('.acu-dash-ctrl-bar').toggleClass('expanded', !isCollapsed);
        return;
    }

    $container.remove();
    $container = $(`
        <div class="acu-embedded-dashboard-container ${ROOT_CLASS} ${escapeAttr(themeClass)}" style="${escapeAttr(cssVarsInline)}">
            <div class="acu-dash-ctrl-bar ${isCollapsed ? '' : 'expanded'}">
                <div style="display:flex; align-items:center; gap:8px;">
                    <i class="fa-solid fa-chart-line" style="color:var(--acu-accent);"></i>
                    <span style="font-weight:700; color:var(--acu-text-main); font-size:13px;">仪表盘</span>
                </div>
                <i class="fa-solid fa-chevron-down" style="font-size:11px; color:var(--acu-text-sub);"></i>
            </div>
            <div class="acu-dash-content-wrapper ${isCollapsed ? 'is-collapsed' : ''}">
                ${htmlContent}
            </div>
        </div>
    `.trim());

    const $opts = $target.find('.acu-embedded-options-container');
    if ($opts.length) $opts.before($container);
    else $target.append($container);
}

export function toggleEmbeddedDashboardCollapse($container) {
    const nextCollapsed = !getDashEmbCollapsed();
    saveDashEmbCollapsed(nextCollapsed);
    $container.find('.acu-dash-content-wrapper').toggleClass('is-collapsed', nextCollapsed);
    $container.find('.acu-dash-ctrl-bar').toggleClass('expanded', !nextCollapsed);
}

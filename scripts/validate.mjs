/**
 * 工程校验门禁：
 * 1. 验证 dist/ 产物与 src/ 确定性构建完全一致
 * 2. 验证 JS 语法合法性（vm.Script）与酒馆助手 JSON 结构完整性
 * 3. 静态审计：确认无遗留屎山模式（损坏 CSS、危险全量覆写降级、阻塞 @import、未转义 textarea 插值）
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { SCRIPT_VERSION } from '../src/constants.js';
import { buildBundle } from './build.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../package.json'), 'utf8'));

const errors = [];

function check(cond, msg) {
    if (!cond) errors.push(msg);
}

const built = buildBundle();

// 1. dist 产物一致性检查
check(fs.existsSync(built.outputJsPath), `缺少构建产物: ${built.outputJsPath}`);
check(fs.existsSync(built.outputJsonPath), `缺少构建产物: ${built.outputJsonPath}`);

if (fs.existsSync(built.outputJsPath) && fs.existsSync(built.outputJsonPath)) {
    const diskJs = fs.readFileSync(built.outputJsPath, 'utf8');
    const diskJsonText = fs.readFileSync(built.outputJsonPath, 'utf8');
    check(diskJs === built.bundleJs, 'dist/acu-visualizer.js 与源码不一致，请运行 npm run build');
    check(diskJsonText === built.scriptJsonText, `dist/${built.scriptJsonObj.name}.json 与源码不一致，请运行 npm run build`);

    let parsed = null;
    try {
        parsed = JSON.parse(diskJsonText);
    } catch (e) {
        errors.push(`JSON 语法解析失败: ${e.message}`);
    }

    if (parsed) {
        check(parsed.type === 'script', 'JSON 字段 type 必须为 "script"');
        check(parsed.enabled === true, 'JSON 字段 enabled 必须为 true');
        check(parsed.name === `可视化前端-V${SCRIPT_VERSION}`, `JSON 字段 name 必须与 SCRIPT_VERSION 对齐 (期望: 可视化前端-V${SCRIPT_VERSION})`);
        const semverParts = String(pkg.version || '').split('.');
        const expectedScriptVer = semverParts.length === 3 ? `${semverParts[0]}.${semverParts[1]}${semverParts[2]}` : '';
        check(expectedScriptVer === SCRIPT_VERSION, `package.json version (${pkg.version}) 与 SCRIPT_VERSION (${SCRIPT_VERSION}) 不一致`);
        check(typeof parsed.id === 'string' && parsed.id.length > 0, 'JSON 字段 id 不能为空');
        check(typeof parsed.content === 'string' && parsed.content.length > 1000, 'JSON 字段 content 无效');
        check(parsed.button && typeof parsed.button === 'object', 'JSON 缺少 button 字段');
        check(parsed.data && typeof parsed.data === 'object', 'JSON 缺少 data 字段');

        try {
            new vm.Script(parsed.content, { filename: 'content.js' });
        } catch (e) {
            errors.push(`JSON content JS 语法错误: ${e.message}`);
        }

        // 静态安全与屎山回潮审计
        const js = parsed.content;
        check(!/\bimportTableAsJson\s*\(/.test(js), '禁止在前端 CRUD 中调用危险的 importTableAsJson 全量覆写');
        check(!/@import\s+url\(/i.test(js), '禁止在主样式中使用阻塞式 @import url(...)');
        check(!/^\s*!important;\s*$/m.test(js), '检测到损坏的悬空 !important; CSS 语法');
        check(!/<textarea[^>]*>\$\{/i.test(js), '禁止使用模板字符串向 <textarea> 直接插值（请用 .val() 防止 XSS）');
        check(!/subtree\s*:\s*true/.test(js), '禁止对 #chat 开启 subtree: true 的高开销 MutationObserver');
        check(js.includes('#acu-app-v2'), '缺少对 龙血玄黄·数据库 2.2+ V2 UI (#acu-app-v2) 的样式适配');
        check(js.includes('AutoCardUpdaterV2API'), '缺少对 AutoCardUpdaterV2API 的调用适配');
        check(js.includes('awaitFrontendReadback: false'), 'CRUD 调用缺少 awaitFrontendReadback: false 优化');
        check(js.includes('unregisterTableUpdateCallback'), '缺少卸载时的回调注销清理');
        check(js.includes('invalidateAllCaches'), '缺少统一缓存失效协调器 invalidateAllCaches');
        check(js.includes('exportTableSnapshotsAtMessages'), '缺少对最新数据库 exportTableSnapshotsAtMessages 历史快照接口的适配');
    }
}

if (errors.length > 0) {
    console.error(`[validate] 校验失败，共 ${errors.length} 个错误:`);
    errors.forEach((e, i) => console.error(`  ${i + 1}. ${e}`));
    process.exit(1);
}

console.log('[validate] 全部门禁校验通过 (0 errors)');

/**
 * 零依赖确定性构建脚本：
 * 将 src/*.js 模块打包为单文件 IIFE (dist/acu-visualizer.js)
 * 并生成可直接导入酒馆助手的 JSON 脚本 (dist/可视化前端-V<SCRIPT_VERSION>.json)
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { SCRIPT_VERSION } from '../src/constants.js';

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

const SCRIPT_META = {
    type: 'script',
    enabled: true,
    name: `可视化前端-${VERSION_TAG}`,
    id: 'a718d1f6-9abe-455e-9490-bf448b8308ac',
    info: [
        '原作者:夏休期',
        '二改作者:a1185673398',
        '三改作者:星火（已休眠）',
        '思路借鉴：九颜、Zaria',
        `${VERSION_TAG} 彻底修复手机端悬浮球及展开面板顶出屏幕外消失 Bug（visualViewport安全区+实测坐标自校正+设备本地浮球坐标+容器精准测高）`,
    ].join('\n'),
    button: {
        enabled: true,
        buttons: [],
    },
    data: {},
};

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

    // 语法预检：确保生成产物 100% 为合法 JS
    new vm.Script(bundleJs, { filename: 'acu-visualizer.js' });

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

    return {
        bundleJs,
        scriptJsonObj,
        scriptJsonText: JSON.stringify(scriptJsonObj, null, 4) + '\n',
        outputJsPath: path.join(DIST_DIR, 'acu-visualizer.js'),
        outputJsonPath: path.join(DIST_DIR, `${SCRIPT_META.name}.json`),
    };
}

function main() {
    const verifyOnly = process.argv.includes('--verify-dist');
    const built = buildBundle();

    if (verifyOnly) {
        if (!fs.existsSync(built.outputJsPath) || !fs.existsSync(built.outputJsonPath)) {
            console.error('[build --verify-dist] dist/ 产物缺失，请先运行 npm run build');
            process.exit(1);
        }
        const diskJs = fs.readFileSync(built.outputJsPath, 'utf8');
        const diskJson = fs.readFileSync(built.outputJsonPath, 'utf8');
        if (diskJs !== built.bundleJs || diskJson !== built.scriptJsonText) {
            console.error('[build --verify-dist] dist/ 产物与当前 src/ 不一致，请重新运行 npm run build');
            process.exit(1);
        }
        console.log('[build --verify-dist] OK: dist/ 产物与源码 100% 一致');
        return;
    }

    fs.mkdirSync(DIST_DIR, { recursive: true });
    // 清理旧版本 JSON 产物，保持 dist/ 仅存在当前版本脚本
    for (const file of fs.readdirSync(DIST_DIR)) {
        if (/^可视化前端-V.*\.json$/.test(file) && file !== path.basename(built.outputJsonPath)) {
            fs.unlinkSync(path.join(DIST_DIR, file));
        }
    }
    fs.writeFileSync(built.outputJsPath, built.bundleJs, 'utf8');
    fs.writeFileSync(built.outputJsonPath, built.scriptJsonText, 'utf8');

    console.log(`[build] 已生成: ${built.outputJsPath} (${Buffer.byteLength(built.bundleJs, 'utf8')} bytes)`);
    console.log(`[build] 已生成: ${built.outputJsonPath} (${Buffer.byteLength(built.scriptJsonText, 'utf8')} bytes)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main();
}

# 龙血玄黄·数据库 可视化前端（V14.00）

面向 **龙血玄黄·数据库（`AlbusKen/shujuku` 2.2+）** 与 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）重构的模块化可视化前端工程。

## 导入使用

将构建产物 [`dist/可视化前端-V14.00.json`](dist/可视化前端-V14.00.json) 直接导入酒馆助手（TavernHelper）脚本面板并启用即可（保留原脚本 `id` 与全部 `localStorage` 配置键，老版本设置与仪表盘布局无缝迁移）。

## 相比 V13.50 的核心升级与重构

### 1. 全面适配 龙血玄黄·数据库 2.2+
- **严格按 `orderNo` 排序**：修复表格按对象键乱序展示的问题，并可在设置中随时“恢复默认表序”。
- **原生接入 `AutoCardUpdaterV2API` 与 `#acu-app-v2` 主题契约**：点击数据库/编辑器按钮优先唤起 2.2+ Vue 新 UI；数据库主题美化覆写完整 23 项 V2 CSS Token 与 `color-scheme`；新增与新版数据库一致的「奶龙配色」「奶油风」「地雷色」前端主题。
- **SQLite & V2 增量帧安全 CRUD**：
  - 彻底移除旧版原地篡改 `exportTableAsJson()` 内存引用及退回 `importTableAsJson()` 全量覆写的危险逻辑；
  - 单元格/整行编辑与新增行严格走 `updateCell` / `updateRow` / `insertRow` 对象参数接口，并传 `awaitFrontendReadback: false` 消除 800ms 人工卡顿；
  - 批量删除按稳定 `row_id` 在最新快照中实时反查行号、降序静默删除（`skipNotify + skipRefresh`），批末仅执行一次 `refreshDataAndWorldbook()`。
- **2.2+ 表锁联动**：读取 `getTableLockState`，卡片/单元格直观显示锁角标，上下文菜单支持快捷锁定/解锁行与单元格，防止触碰锁定记录报错。
- **聊天/隔离槽作用域感知**：接入 `getTableHistoryContext()`，切聊天自动重置 Diff 快照与多选状态；Diff 改为按稳定 `row_id` 匹配，不再因删行误高亮后续行；快照迁出 `localStorage` 避免撑爆 5MB 存储配额。
- **适配《人物日记表》14 张表**：精准图标映射、隐藏物理列（`hiddenPhysicalColumns`）支持、仪表盘自动配置、空表头直接新增行入口、`isTableFillInProgress()` 更新中状态提示。

### 2. 清理原版“屎山代码”与性能/安全修复
- **修复酒馆宿主 CSS 击穿**：强隔离 `.acu-wrapper` 按钮网格与底部动作条布局，修复导航按钮长短不一与动作图标挤压。
- **消除全量 XSS 注入风险**：表格文本、表名、属性、仪表盘、选项按钮全面 HTML 转义；编辑弹窗改用 DOM `.val()` 赋值，彻底杜绝 `</textarea>` 与 HTML 注入。
- **性能与内存防泄漏**：
  - 全链路事件委托（单次绑定 `.acu_fe` 命名空间），彻底修复选项按钮重复绑定导致一次点击多次发送、以及 `switchTab` 重复绑定等 Bug；
  - `MutationObserver` 改为 `childList: true, subtree: false` + `requestAnimationFrame` 节流，AI 流式输出期间零卡顿；
  - 字体改为按需惰性加载，不再用 `@import` 阻塞首屏样式；
  - 新增 `dispose()` 热重载与 `pagehide`/`unload` 完整卸载清理。
- **清理死代码与修复隐性 Bug**：移除损坏的悬空 CSS、修复搜索后分页栏残留、修复设置中 `limitLongText` / `showOptionPanel` 布尔判定反转与关闭选项面板后选项表凭空消失的问题。

## 目录结构

```text
acu-visualizer/
├── package.json
├── README.md
├── src/
│   ├── constants.js       # 主题、字体、默认配置与存储键
│   ├── utils.js           # XSS 转义、颜色解析、图标映射、节流防抖
│   ├── host.js            # 宿主窗口穿透与 2.2+ API 桥接
│   ├── storage.js         # 缓存配置层与作用域隔离内存快照
│   ├── data.js            # orderNo 排序、隐藏列、表锁、row_id Diff 与安全 CRUD
│   ├── styles.js          # 宿主免疫主样式 + #acu-app-v2 主题覆写
│   ├── dashboard.js       # 嵌入/悬浮仪表盘渲染
│   ├── tableView.js       # 数据卡片、搜索、分页与锁状态渲染
│   ├── optionsPanel.js    # 行动选项面板
│   ├── modals.js          # 右键菜单、编辑/新增弹窗、快速查看与设置面板
│   ├── app.js             # 主控制器、事件委托、轻量观察器与 dispose 生命周期
│   └── index.js           # 酒馆助手挂载与卸载入口
├── scripts/
│   ├── build.mjs          # 零依赖 ESM -> IIFE + 酒馆 JSON 确定性构建
│   └── validate.mjs       # 语法、Schema 与反屎山静态审计门禁
├── tests/
│   └── visualizer.test.mjs # 自动化单元与端到端沙箱测试
└── dist/
    ├── acu-visualizer.js
    └── 可视化前端-V14.00.json
```

## 开发命令

```powershell
# 加载工作区便携 Node.js 环境（如系统未配 PATH）
. X:\gongzuoqu\qianzhi\env-dev.ps1

# 构建产物 (dist/acu-visualizer.js 与 dist/可视化前端-V14.00.json)
npm run build

# 运行静态门禁与构建一致性校验
npm run validate

# 运行完整自动化测试套件
npm run test

# 一键构建 + 校验 + 测试
npm run check
```

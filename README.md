# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.87）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.87.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.87.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.87 核心升级

1. **移动端页面逻辑与参数 1:1 对齐骰子前端（`storage.js` + `styles.js` + `app.js`）**：
   - **展开面板时限高导航栏（`.acu-has-visible-panel`）**：移动端打开任意数据面板时，导航栏自动限高至 `clamp(152px, 28dvh, 196px)`，标签区内部平滑纵向滚动、功能按钮区锚定不动，将主体屏幕空间完整交还给数据面板。
   - **智能列数与零篡改参数还原**：移除窄屏下悄悄把 `gridColumns` 改成 `4`、缩小 `navFontSize` `-1px` 以及强制把卡片宽度改写为 `86vw` / `100%` 的覆写逻辑；自动列数采用与骰子前端一致的 3/4 列最优平衡算法（`computeSmartMobileGridCols`），卡片宽度在横向与居中竖向布局下均忠实遵循用户 `cardWidth` 设置（步进器下限对齐至 `200px`，每页卡片数上限对齐至 `200`）；「固定底部」模式在手机端全面接入 `visualViewport` 对齐防漂移。
2. **高度拖拽手柄 `↕` 触控重构与双点重置（`app.js` + `styles.js`）**：
   - 修复原 `pointerdown` 直接从 jQuery 包装事件读取 `e.pointerId` 导致 `setPointerCapture(undefined)` 静默失效、手指滑离小图标立即断触卡手的根因。
   - 触控热区扩大至骰子前端同款 `34×34px`，事件改绑整个 `.acu-height-control` 并在 `document` 层全程追踪 `pointermove`/`pointerup` + `requestAnimationFrame` 平滑缩放；同步支持移动端**双点 `↕` 快速重置自适应高度**。
3. **单元格右键菜单触控防粘连 & 紧凑自适应编辑框（`modals.js` + `styles.js`）**：
   - 单元格菜单补齐触摸事件坐标提取与 `visualViewport` 安全区防裁切，并将悬停高亮限定于 `@media (hover: hover) and (pointer: fine)`，彻底消除移动端点击后「删除整行」红底粘连。
   - 移除单元格编辑框写死的 `min-height: 200px`，改为与骰子前端一致的按内容自适应伸缩（短字段紧凑单行 `42~44px`，长文本自动增高并在移动端受软键盘安全上限 `min(36dvh, 220px)` 约束），同时恢复紧凑编辑弹窗在手机端的外边距圆角卡片外观。

## V14.86 基础升级回顾

- 统一缓存治理与存储自愈层（`kvStore.js` + `storage.js` + `configBackup.js`）、`AlbusKen/shujuku` SQLite/V2 静默批写与 `exportTableSnapshotsAtMessages` 历史快照自动恢复、手机端「表格特化」2×2 工具栏与浮球视口展开兜底、书签/星标静默即时生效。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.87.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.94）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.94.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.94.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.94 核心修复（手机端悬浮球防顶出屏幕与消失）

1. **浮球坐标设备本地隔离 + `visualViewport` 真实安全区约束（`constants.js` + `storage.js` + `app.js`）**：
   - 将悬浮球坐标拆分为本机独立的 `acu_fe_floating_pos_v1`（移出跨端同步集，避免电脑大屏坐标污染手机端或拖动产生服务端保存回声）。
   - `clampFloatingPos` 全面接入 `visualViewport`（`offsetLeft`/`offsetTop`/`width`/`height` 与布局视口取交集），叠加 `#top-bar` 顶部安全线与 `#send_form` 底部避让。
2. **SillyTavern 移动端固定层实测坐标自校正（`app.js` + `styles.js`）**：
   - 借鉴骰子前端移动端实测校正机制：无论处于**收起悬浮球态**还是**展开悬浮/固定底部态**，每次定位后均立刻读取 `getBoundingClientRect()` 校验是否越界或被宿主滚动根位移，若有偏移自动以 `translate3d` 精确拉回可视区内，确保**物理上不可能漂移出屏幕之外**。
   - 展开悬浮球时严格校验原锚点是否完整处于 `#send_form` 上方的可见区域，一旦被输入框遮挡或滑出视野立即升格为屏幕内悬浮展开，杜绝「点了浮球后浮球和面板一起消失」。
3. **数据面板锚点精准测高防顶出顶部屏幕（`app.js`）**：
   - `computePanelAvailableBounds` 改为测量 `.acu-wrapper`（`.acu-data-display` 的真实定位父容器，计入内嵌选项条高度），并移除强行抬底 `Math.max(180, ...)` 溢出逻辑；极端小屏/弹出软键盘时动态约束导航栏上限与 `bottomOffset`，绝不把顶栏和面板顶到屏幕上方看不见的地方。
   - 升级浮球拖拽为原生 `capture: true, passive: false` 指针追踪 + `setPointerCapture` + `pointerId` 过滤，手机端拖动丝滑不丢手。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.94.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

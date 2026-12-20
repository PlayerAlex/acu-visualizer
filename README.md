# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.89）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.89.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.89.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.89 核心升级

1. **彻底根治 PC 与手机端 `↕` 高度拖拽“卡一下、弹回顶上再恢复”**（`app.js` + `kvStore.js`）：
   - **根除 `SETTINGS_UPDATED` 自回声重建风暴**：将面板高度（`TABLE_HEIGHTS`）移出服务端跨端同步集合改为按设备本地存储（PC 与手机视口高度本就不应互覆），并在 `onStSettingsSynced` 引入本插件命名空间指纹校验（`getSyncedNamespaceSignature`）——酒馆保存自回声与无关设置事件不再误触发整页 `renderInterface(false)` 拆毁正在拖拽的面板。
   - **拖拽期全链路渲染锁 + 捕获期追踪**：引入 `state.isResizingPanel` 渲染锁（拖拽中推迟任意后台重绘、视口重算与外部点击误关闭，松手保存后再平滑冲刷）；事件升级为 `capture: true` 捕获阶段追踪 + `window.blur` 兜底 + 临时 `overscroll-behavior-y: none` 防下拉刷新干扰，PC 鼠标与手机触屏统一丝滑零回弹。
2. **彻底根治刷新浏览器重进后全表误高亮更新**（`data.js` + `storage.js` + `host.js` + `app.js`）：
   - **拦截首屏 0 行空模板基线**：新增 `countSnapshotDataRows()` 与 `isLikelyPoisonedBaseline()`，严禁把刷新首帧数据库尚未加载完的 0 行空表头模板写入审核基线，并自动自愈清理旧版（V14.86~V14.88）可能遗留在 `localStorage` 中的失真/空模板基线。
   - **修正历史基线回溯楼层与别名兼容**：`getLatestHistoryFloorForBaseline()` 跳过纯用户消息层、精准回溯上一条 AI 回复楼层；若历史层返回空模板或跨度过大（整库 ≥85% 行误判新增），自动拒绝并锁定当前真实数据为干净基线；`loadContextSnapshot` 支持 `st::` 与数据库上下文键别名互认。

## V14.88 / V14.87 基础升级回顾

- **V14.88**：单次 `rAF` 合帧锁、手机端导航栏常态恒定安全限高（`0px` 跳动）与表格面板 GPU 合成开合/切页缓冲动画。
- **V14.87**：移动端智能列数（`computeSmartMobileGridCols`）与 `cardWidth`/`navFontSize`/`visualViewport` 参数 1:1 对齐骰子前端、单元格菜单防红底粘连与紧凑自适应编辑框。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.89.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

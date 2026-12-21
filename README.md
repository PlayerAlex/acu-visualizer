# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.93）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.93.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.93.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.93 核心升级

1. **统一通知弹窗“规划中”与“规划成功”字色（`styles.js`）**：
   - 将 `noticeBubble` 的 `colors.info`、`colors.success`、`colors.joke`、`colors.jokeHeading` 100% 统一对齐当前主题强调色（如玄墨深色 `#7FD6CA`、极夜深空 `#9b8cd9`），并在补同步检查中校验 `info` / `success` 实时色值一致性，彻底消除“规划中一种色、规划成功变另一种绿”的视觉割裂。
2. **单元格编辑菜单点击旁边空白处即时关闭（`modals.js` + `styles.js` + `app.js`）**：
   - 为 `.acu-menu-backdrop` 补齐显式全屏尺寸、`pointer-events: auto`、`cursor: pointer` 与 `rgba(0, 0, 0, 0.001)` 命中层（全兼容 PC 与 iOS/Android 触屏）。
   - 新增文档捕获阶段 `pointerdown` / `mousedown` / `touchstart` / `contextmenu` 外部点击关闭机制与 360ms 尾随 `click` 吞并护盾：点击菜单外任意空白处立即仅关闭编辑菜单，绝不穿透误关当前表格面板或误触底层单元格。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.93.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

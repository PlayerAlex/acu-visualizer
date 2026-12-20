# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.90）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.90.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.90.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.90 核心升级

1. **气泡标签与正文基线平齐（`styles.js`）**：
   - 修复 `.acu-badge` 此前使用 `vertical-align: middle` 与 `.acu-tag-container` `margin-top: 2px` 导致中文气泡整体比相邻标签/正常文字下沉偏矮的问题：改为 `vertical-align: baseline !important;`、消除多余上边距，并将 `.acu-badge` / `.acu-relation-badge` 字号与内边距微调至 `0.94em` / `0.9em` + `2px 9px`，与正文完全平齐舒展。
2. **手机端导航栏取消折叠、完整平铺对齐骰子前端（`styles.js`）**：
   - 移除手机端 `.acu-nav-container` 的 `max-height` 限高折叠裁切，全部表格标签与底部操作栏自然完整展开，既彻底与骰子前端手机端页面一致，又保持开合任意表格时导航栏 **0px 跳动**。

## V14.89 / V14.88 / V14.87 基础升级回顾

- **V14.89**：面板高度改按设备本地存储 + `SETTINGS_UPDATED` 命名空间指纹防自回声 + `isResizingPanel` 全链路渲染锁，根治 PC 与手机拖 `↕` 回弹卡顿；拦截首屏 0 行空模板基线并自动自愈旧脏缓存，根治刷新浏览器全表误高亮。
- **V14.88**：单次 `rAF` 合帧锁、表格面板 GPU 合成开合与切页缓冲动画。
- **V14.87**：移动端智能列数、卡片宽度/字体参数 1:1 对齐骰子前端、单元格菜单防红底粘连与紧凑自适应编辑框。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.90.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

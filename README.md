# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.85）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.85.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.85.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.85 核心特性

1. **书签置顶与收藏夹彻底分离（1:1 对齐骰子前端交互）**：
   - **书签置顶（`fa-bookmark`）**：点击卡片右上角书签将条目直接置顶到该表格最前面（跨端同步，不混入收藏夹）。
   - **右键/点击菜单收藏（`★ 收藏此行`）**：点击单元格弹出菜单新增 **`复制内容`** 与 **`★ 收藏此行 / 取消收藏`**，完整融入独立「收藏夹 + 自定义标签」系统。
2. **更新审核引擎重构（基线持久化 + 多组填表保护）**：
   - 审核基线快照持久化至本机 `localStorage`（重载不丢失），按 `sheetKey` 优先 + 表名/列名回退精准比对，支持监听酒馆 `MESSAGE_SENT` / `MESSAGE_RECEIVED` / `GENERATION_ENDED` / `CHAT_CHANGED` 全生命周期。
   - 多分组连续填表时锁定首轮基线不中途覆盖；点击「刷新」与手改单格不再抹掉其他待审 AI 变更；切到「审核」实时重算并同步 `审核(N)` 计数。
3. **动态视口限高防顶出 + 卡片随标题整体滚动 + 首屏无闪烁夺舍**：
   - 动态测量导航栏与酒馆顶栏之间的精确可用像素高度，面板顶栏与 `×` 关闭按钮绝不再被顶出屏幕顶部。
   - 数据卡片改为整卡纵向滚动，往上滑时卡片标题与内容一并顺滑滚走；监听 `<head>` 动态样式与 80ms 快速首屏同步，消除刚进酒馆时数据库气泡默认样式闪一下的现象。
4. **全景 Bento 仪表盘（真 1/2/3 列 + 瀑布流零留白）与全量按钮深度排查修复**：
   - 修复仪表盘 `3列` / `2列` 被默认 `column-width: 300px` 锁死失效的问题，同步修复表格特化「横滑 / 通栏 / 网格 / 紧凑 / 舒展 / 胶囊流」被默认容器样式覆盖失效的问题。
   - 人际关系行保持清爽纯展示不再附带突兀跳转链接，点击预览聚焦于明确的「关联角色」列。
5. **酒馆服务端跨端同步存储（对齐 龙血玄黄·数据库）**：
   - 全部核心配置与书签/收藏持久化至 `SillyTavern.getContext().extensionSettings['acu_visualizer_frontend_v1']` 并经 `saveSettingsDebounced()` 落盘服务器 `settings.json`，电脑调完换手机自动同步。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.85.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.86）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.86.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.86.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.86 核心升级

1. **统一缓存治理与存储自愈层（`kvStore.js` + `storage.js` + `configBackup.js`）**：
   - 全模块（`storage` / `customThemes` / `favorites` / `bookmarks` / `iconPresets` / `tableRegex`）接入中央 `invalidateAllCaches()` 与键级写入同步订阅，彻底消除缓存脑裂与遗漏清理。
   - `localStorage` 触发配额异常时自动淘汰可重建的本地审核快照并重试保存，保障核心配置不丢；`runKvBatch()` 将配置导入/恢复合并为单次 `saveSettingsDebounced()` 服务端落盘。
   - 修复配置备份导出缺失 `getHostWindow` 导致的异常，并从配置方案/备份中剥离超大审核快照与本机瞬时折叠态，防止膨胀酒馆 `settings.json`。
   - 数据处理与差异比对接入 `dataRevision` / `snapshotRevision` 记忆化，UI 交互重绘不再重复发起 `N×2` 次表锁 API 与全量 Diff；内置有界 DDL 列解析缓存与本地图标缓存。
2. **最新 `AlbusKen/shujuku` 数据库接口全面适配（`host.js` + `data.js` + `tableRegex.js` + `changesPanel.js` + `app.js`）**：
   - 适配最新 SQLite / V2 批写协议：批量删除、表格正则批处理与「拒绝全部变更」统一启用 `skipNotify` + `skipRefresh` + `skipChatSave` + `awaitFrontendReadback: false`，批末仅触发单次 `refreshDataAndWorldbook({ awaitFrontendReadback: false })`。
   - 适配 `exportTableSnapshotsAtMessages` 只读历史快照接口：首屏尚无本地基线时自动回溯上层历史快照恢复待审变更；`tableUpdateCallback(data, meta)` 直接复用有效数据负载并支持首帧 0ms + 45ms 突发合并；`manualUpdate({ confirm: false })` 直达执行；宿主探测防过早锁死，上下文键缺省回退 `SillyTavern.getContext()`。
   - 升级 **Debug 控制台**：实时展示数据库能力矩阵（CRUD / 表锁 / 历史快照 / 气泡 / V2）、云端与本地存储占用及一键「重载缓存」。
3. **手机端「表格特化」设置页布局重构 + 浮球点击展开优化 + 静默书签交互**：
   - 手机端「按表快速美化」标题独立成行不再折断，四个工具按钮改为带文字标签的对称 2×2 等宽网格（彻底消除空图标方框），同步优化行卡片、关键词输入框与特化预览编辑器在窄屏下的排版。
   - 修复「收起样式：浮球」点击后因原锚点在视口外导致前端“看似消失”的问题：优化移动端轻点/拖拽识别（10px 防误触），原锚点不在视口内时自动以悬浮视口模式立即在屏幕底部弹出，并附带显眼展开高亮动效与待审角标。
   - 卡片右上角书签置顶与收藏星标点击改为静默即时生效，不再弹出多余的蓝色通知横幅。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.86.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

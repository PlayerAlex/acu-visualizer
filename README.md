# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.92）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.92.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.92.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.92 核心升级

1. **彻底根治刷新浏览器后数据库通知弹窗仍带白色上描边（`styles.js` + `app.js`）**：
   - **修复注入顺序倒置 Bug**：将 `syncDatabaseNoticeBubble(config)` 提前至扫描与写入 `<style id="acu_visualizer_ui_v14-db-beautify">` 之前，避免 `updateAppearance()` 懒插入数据库气泡 `<style>` 排在我方覆写样式之后导致浅色顶边白色内阴影（`inset 0 1px`）胜出。
   - **扩大外壳匹配与全周期捕捉**：解除 BEM `__` 通配误排（仅排除 `__body`/`__text`/`__title`/`__dot`/`-container` 等内层子元素与透明包裹层，精准匹配 `__card`/`__panel`/`__surface` 外壳），支持任意 `box-shadow: ... inset ...`（含前后序与 `var()`）、`border-top`、`::before` 顶边高光条及开放 Shadow DOM 覆写，并联动 `APP_READY`、填表/更新回调、`body` 直接子节点监测与 `[250, 900, 2000, 4000]ms` 幂等补同步（去重 `updateAppearance` 防闪屏）。
2. **列表气泡视觉下移 1px 精准平齐（`styles.js`）**：
   - 在 Flex 垂直居中基础上对列表气泡值容器追加 `position: relative; top: 1px !important;`，补偿中文字体上偏视觉中心，使左侧字段名与气泡内文字视觉完全齐平。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.92.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

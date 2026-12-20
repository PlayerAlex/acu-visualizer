# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.88）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.88.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.88.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.88 核心升级

1. **手机端 `↕` 高度拖拽零掉帧重构（`app.js` + `styles.js`）**：
   - **修复高频触控掉帧卡顿**：移除此前每次 `pointermove` 都 `cancelAnimationFrame` 导致 120Hz/240Hz 手机触控采样饿死渲染帧的缺陷，升级为**单次 `rAF` 合帧锁**并在松手时立即冲刷最后一帧目标高度；拖拽帧内仅执行单行原生 `panelEl.style.height` 赋值，辅以 `.acu-resizing` 轻量化阴影与内容区 `pointer-events: none` 隔离。
   - **消除滚动后拖不动的隐形卡墙**：`pointerdown` 按下即按当前视口与滚动位置实时刷新 `#acu-data-area` 的 `max-height` 与 `--acu-panel-avail-h`（并严格遵循当前展开方向），杜绝上滑聊天后旧限高卡住拖拽的问题；挂载原生 `{ passive: false }` 的 `pointermove` + `touchmove` 防滚动劫持守卫，并扩大手机端 `↕` 周边触控热区（`::before` 外扩 5px）及 `overflow-anchor: none` 防锚点抖动。
2. **手机端导航栏防跳动稳定限高（`styles.js`）**：
   - 将手机端导航栏限高由「仅点开面板后突然收缩」改为常态恒定安全限高（`clamp(168px, 30dvh, 236px)`，排序模式自动解除），点击任意表格打开或关闭时下方导航栏与操作按钮 **0px 跳动**，彻底消除「点开表格导航栏突然跳出来」的突兀感。
3. **表格面板丝滑开合与切页缓冲动画（`styles.js` + `app.js`）**：
   - 放弃原先关闭瞬间消失的 `display: none` 切换，升级为 GPU 合成的 `opacity + translate3d + scale` 缓动动画（展开 `230ms` 弹性上浮渐显、关闭 `180ms` 轻柔下沉淡出、已打开态直接切表 `160ms` 内容平滑淡入，并完整尊重系统 `prefers-reduced-motion`）。

## V14.87 / V14.86 基础升级回顾

- **V14.87**：移动端智能列数（`computeSmartMobileGridCols`）与 `cardWidth`/`navFontSize`/`visualViewport` 参数 1:1 对齐骰子前端、单元格菜单防红底粘连与触控定位、单元格编辑框移除 `200px` 死高度改为按内容自适应紧凑伸缩。
- **V14.86**：统一缓存治理与存储自愈层（`kvStore.js`）、`AlbusKen/shujuku` SQLite/V2 静默批写与 `exportTableSnapshotsAtMessages` 历史快照自动恢复、手机端「表格特化」2×2 工具栏与浮球视口展开兜底、书签/星标静默生效。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.88.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

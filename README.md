# 龙血玄黄·数据库 可视化前端（acu-visualizer V15.03）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件（二选一，保留相同脚本 ID，配置无缝互通）

1. **🌟 推荐 · 在线自动更新引导包**（只需导入一次，以后永久自动跟随最新版）：
   - 本地产物：[dist/可视化前端-自动更新版.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-自动更新版.json)
   - 远程直链：`https://cdn.jsdelivr.net/gh/PlayerAlex/acu-visualizer@main/dist/%E5%8F%AF%E8%A7%86%E5%8C%96%E5%89%8D%E7%AB%AF-%E8%87%AA%E5%8A%A8%E6%9B%B4%E6%96%B0%E7%89%88.json`
   - 特性：GitHub + 多 CDN 镜像（`cdn.jsdelivr.net` / `fastly.jsdelivr.net` / `testingcf.jsdelivr.net` / `raw.githubusercontent.com`）自动容灾 + IndexedDB 本地秒启与断网兜底 + 发现新版后台拉取并无缝热更新 + 设置页「工具维护 → 检查与自动更新」随时一键手动拉新。
2. **离线完整版**（纯离线单文件，无需访问外网）：
   - 本地产物：[dist/可视化前端-V15.03.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V15.03.json)

> 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 覆盖导入升级自动无缝迁移。

## V14.95 ~ V15.03 核心升级

- **对话分列对齐（V15.03，默认关闭）**：在「设置 → 表格特化 → 内容排版」开启。整格内容都是 `人名：「原话」` 时，标签单独占一行，人名与台词分两列对齐；换行和分号分隔都支持。

- **气泡按列用途显示（V15.02）**：开启「同列气泡统一优化」时，介绍、身份、外貌、经历、地点、时间等文本列始终用纯文本；类型、状态、程度等标签列（每项 ≤ 8 字）和其余短值列（每项 ≤ 6 字）整列套气泡，有一项超出则整列纯文本。

- **一键即时删除与审核联动（V15.01）**：
  - 彻底移除旧版「点删除整行 → 标记待删除 → 再点变红刷新键确认」的繁琐二次同意流程：右键/点击菜单「删除整行」立即执行删除；多选模式提供独立「删除所选」垃圾桶按钮一键批量删除，不再劫持刷新按钮。
  - 手动删除自动保留在 **审核** 面板中显示为 `[删]` 条目（支持点击查看已删原记录完整字段、一键「恢复此行」并自动校准新 `row_id` 杜绝幽灵差异、或一键「接受删除」），零打扰且防误删。
  - **审核** 面板内的修改条目与对比编辑弹窗均新增直接「删除此行」按钮，无需跳转回原表即可在审核中直接删行。

0. **根治通知弹窗 `is-anchored` 白边与圆点光环 + 极简高质感设置页重构（V14.97 ~ V15.00）**：
   - 修复 `:not([class*="-anchor"])` 误排数据库 `NoticeBubble.vue` 贴桌宠态 `.acu-notice-bubble.is-anchored` 的根因 Bug，直接精准覆写 `.acu-notice-bubble`（抹除 `inset 0 1px 0 #fff` 顶部白边）、`.acu-notice-bubble__heading::before`（抹除圆点外光环）与 `.acu-notice-bubble__tail`，并在离线入口及自动更新引导器首行实现 `0ms` 同步预注入（早于 IndexedDB 读盘与 `DOMContentLoaded`）。
   - 极简重构设置页：桌面端一体式左栏 + 单一右侧标题与关闭按钮（杜绝双顶栏重叠）、无套娃全宽柔色子面板、36×20px 精致比例胶囊拨动开关、主题实时预览双色圆点、协调的控件底色与高清下拉箭头。

1. **骰子前端同款 GitHub + 多 CDN 自动更新体系（`autoUpdate.js` + `modals.js` + `build.mjs` + `ci.yml`）**：
   - 自动构建 4 项确定性产物：`dist/acu-visualizer.js`、`dist/version.json`（含版本、Tag 与 SHA-256）、`dist/可视化前端-自动更新版.json`（仅约 10KB 的智能容灾引导包）与 `dist/可视化前端-V14.95.json`（离线完整包）。
   - 引导包优先从 IndexedDB 本地秒启（< 10ms，断网可用），后台并发探测多镜像 `version.json` 优选最高版本，并通过 `@v14.95` 不可变 Tag URL 秒级拉取新包完成 SHA-256 校验与无缝热更新。
   - 设置 → 工具维护新增「检查与自动更新」弹窗：支持实时版本对比、更新说明展示、一键热更新与清缓存强制刷新。
2. **彻底根治刷新页面首帧通知弹窗「闪一下白边再消失」（`styles.js` + `app.js`）**：
   - 将探测到的数据库真实通知气泡外壳/状态圆点/顶部高光选择器持久化到本机 `acu_fe_db_bubble_selectors_v1`，浏览器 `F5` 刷新第 0 帧即提前预注入覆写样式，在数据库弹出「脚本启动」弹窗之前就已精准命中。
   - 将 `headObserver` / `bodyStyleObserver` 的样式压底与补扫从延迟到下一帧的 `rafThrottle` 升级为 `MutationObserver` 微任务同步执行，赶在浏览器首次绘制前完成级联压覆，消除刷新瞬间的白边闪烁。
3. **重做表格卡片更新高亮样式（`tableView.js` + `styles.js`）**：
   - 去除 `.acu-card-value.acu-highlight-changed` 与 `.acu-editable-title.acu-highlight-changed` 铺满整行的青色大矩形底块，改为让胶囊气泡（`.acu-badge`）自身高优先级变色发光、纯文本值通过 `.acu-hl-inline` 紧贴文字高亮且绝不吞没左侧字段名、卡片标题通过 `.acu-title-inner` 居中紧贴高亮。
4. **同列气泡统一优化开关（`diceCompat.js` + `modals.js` + 全视图同步）**：
   - 在「设置 → 兼容选项 → 兼容骰子前端显示」下与「数值气泡徽章」并列新增简洁的「同列气泡统一优化（启用 / 禁用）」子选项。
   - 开启时按列分析所有有效值：标签列与短值列均为简洁短语（字数上限见 V15.02，且无句中标点/换行/时间日期）时整列统一套气泡（如 `已焚毁` 与 `脱落在床榻边地板` 均统一套气泡），同列含长文叙述句或因关闭数值气泡导致纯数字无法套气泡时整列统一纯文本，彻底消除同列「一边有气泡、一边没气泡」的割裂感；关闭后回退原版骰子前端 `≤6` 字规则。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 4 项产物（acu-visualizer.js / 离线包 / 自动更新引导包 / version.json）
npm run validate   # 校验全部产物一致性、语法、SHA-256、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

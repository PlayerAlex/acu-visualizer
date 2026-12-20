# 龙血玄黄·数据库 可视化前端（acu-visualizer V14.91）

面向 SillyTavern 酒馆助手（TavernHelper / JS-Slash-Runner）与 **龙血玄黄·数据库（AlbusKen/shujuku 2.2+ / SP·数据库 VII）** 的现代化模块化可视化前端脚本。

## 成品导入文件

- 直接导入酒馆助手的脚本包：[dist/可视化前端-V14.91.json](file:///X:/gongzuoqu/acu-visualizer/dist/可视化前端-V14.91.json)
- 构建产物保留原脚本 `id`（`a718d1f6-9abe-455e-9490-bf448b8308ac`）与全部用户配置键名，从 V13.50 / V14.x 升级自动无缝迁移。

## V14.91 核心升级

- **彻底根治列表视图气泡文字相对左侧字段名下沉 3px 的错位（`styles.js`）**：对含 `.acu-badge` / `.acu-num-compound` / `.acu-tag-container` 的 `.acu-card-body.view-list .acu-card-row` 通过 `:has()` 启用 Flex 垂直居中/首行基线对齐并解除 `float: left`，使「性别 / 女」「年龄 / 约55岁」等左右文字中心线 0px 严丝合缝对齐；同时完整保留长段叙述行的 `float: left` 环绕排版。

## V14.90 / V14.89 / V14.88 基础升级回顾

- **V14.90**：移动端导航栏取消限高折叠裁切、完整平铺展示对齐骰子前端；气泡字号与内边距均衡微调。
- **V14.89**：面板高度改按设备本地存储 + `SETTINGS_UPDATED` 命名空间指纹防自回声 + `isResizingPanel` 全链路渲染锁，根治 PC 与手机拖 `↕` 回弹卡顿；拦截首屏 0 行空模板基线并自动自愈旧脏缓存，根治刷新浏览器全表误高亮。
- **V14.88**：单次 `rAF` 合帧锁、表格面板 GPU 合成开合与切页缓冲动画。

## 工程命令

```powershell
. X:\gongzuoqu\qianzhi\env-dev.ps1
cd X:\gongzuoqu\acu-visualizer
npm run build      # 打包 dist/acu-visualizer.js 与 dist/可视化前端-V14.91.json
npm run validate   # 校验源码/产物一致性、语法、JSON Schema 与静态安全审计
npm test           # 运行全部单元、交互与端到端沙箱测试
```

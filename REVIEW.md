# 对抗式审查记录（5 轮）

发布前按「功能 → 审美 → 微交互 → 启动性能 → 全量回归」做了 5 轮审查，每轮都修了问题，没有新增功能。

## 第 1 轮：功能正确性

发现并修复：

- 客户端 `cacheName / cacheDesc / tweakName / tweakDesc / regCategoryName / startupSource` 六个本地化辅助函数在重构中缺失，导致清理、注册表、启动项、优化页签空白。已补回，并配上 id → 文案键映射（14 个缓存项、10 个优化项、4 类注册表、7 类启动来源）。
- 检查所有确认门禁：`cache.clean / registry.clean / startup.set / tweaks.set / process.kill / network.flush / perf.reset / ai.apply / apps.uninstall / bios.reboot` 不带 `confirm` 全部拒绝。
- 检查 AI 执行上限：UI 12 步上限与服务端一致。
- 检查异步竞态：`run` 的 late-finally 不会清掉新操作的 busy 状态。

宿主调用验证（真实环境）：

| 动作 | 结果 | 耗时 |
|---|---|---|
| overview | OK | 1.6s |
| cache.scan | OK | 0.35s |
| registry.scan | OK | 0.70s |
| startup.list | OK | 0.31s |
| apps.list | OK | 0.33s |
| process.list | OK | 1.35s |
| network.adapters | OK | 0.26s |
| network.test | OK | 7.16s |
| tweaks.list | OK | 0.25s |
| bios.report | OK | 6.81s |
| health.check | OK | 8.09s |
| ai.map | OK | 1.62s |
| memory.clean | OK | 1.52s |

## 第 2 轮：界面审美

- 全站统一为深色“任务控制台”：`#05080f` 底、`#35e0d0` 主色、细网格、玻璃卡片、等宽数字。
- 修复星云球簇标签与节点标签重叠：标签矩形碰撞检测同时覆盖节点标签和簇标签。
- 页签吸顶，长列表滚动时仍可切换。
- 提高次级文字对比度（tertiary `#7d93b3`），保证深色底可读。
- 补 `focus-visible` 焦点环（页签、开关、复选框、按钮）。

## 第 3 轮：微交互

- 页签颜色/下划线/背景过渡。
- 按钮 hover 边缘光、active 下沉 1px、disabled 降透明度。
- 开关滑块与底色过渡。
- 对话框打开 180ms 上浮淡入。
- 列表行 hover 青色渐变。
- 尊重 `prefers-reduced-motion`：关闭动画与过渡。

## 第 4 轮：启动与运行性能

- `client.js` 165.8KB；模块解析 + 执行 2.2ms；factory 调用 0.88ms。
- 星云球每帧不再重新计算 150 颗背景星和 1000 颗星尘的哈希：几何一次生成并缓存，帧内只做投影。
- 只在打开 AI 页签时启动 canvas RAF；离开页签即取消。
- 其它页签的数据只在首次进入时加载；体检、网络、BIOS 等重扫描不会在启动时触发。
- 首屏只请求 `overview`。

## 第 5 轮：全量回归

- 12 个页签逐个打开并截图：概览、体检、AI、清理、注册表、启动项、卸载、进程、网络、优化、性能、BIOS。
- AI 分析全流程：星云球扫描（逐项高亮 + 进度）、方案生成、推荐橙色、勾选执行、确认框、结果。
- 缓存清理确认框打开/取消正常。
- 中英 386 个文案键，无缺失、无占位符不一致。
- `node --check` 全部通过。

## 已知限制

- 插件固定深色，不跟随 DSH 浅色主题；宿主侧边栏不在插件控制范围内。
- 体检评分、跑分是相对参考值，不是权威基准。
- AI 使用默认大模型，不是会话里临时切换的模型；每次分析消耗一次模型调用。
- 星云球需要 WebGL/Canvas 2D；极低端设备可感知帧率下降（已缓存几何，仍保留 60fps RAF）。

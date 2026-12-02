# 电脑优化大师

Windows 清理与优化插件，运行在 DeepSeek Harness 里。左侧栏点「电脑优化大师」打开。

![概览](docs/screenshots/电脑优化大师-新界面-概览.png)

## 功能

- **体检**：磁盘、内存、启动项、缓存、注册表、系统更新、安全与硬件，8 维评分 + 可跳转问题。只读。
- **AI 优化**：3D 星云球按项扫描，只把状态摘要交给默认大模型；最多 4 步保守方案，只能包含缓存清理、禁用自启、切换已收录优化项、释放内存、刷新 DNS，勾选并确认后才执行。
- **垃圾清理**：用户/系统临时文件、预读取、缩略图、网络缓存、着色器缓存、崩溃转储、错误报告、更新缓存、传递优化、日志、浏览器缓存、npm 缓存、回收站。只处理固定位置，被占用文件自动跳过。
- **注册表**：四类低风险无效项；删除前自动导出 `.reg` 备份。
- **启动项**：HKCU/HKLM 的 Run/RunOnce 与启动文件夹；禁用是移动到插件备份位置，随时恢复。
- **软件卸载**：调用程序自带卸载器，不自行删除文件。
- **进程**：按内存/CPU 排序，可结束进程；系统关键进程与宿主锁定。顶部提供不结束进程的「释放内存」。
- **网络**：网卡、网关、DNS、连通性与延迟探测；可刷新 DNS 缓存。
- **系统优化**：10 个可还原开关。
- **性能**：CPU/磁盘/内存固定负载跑分，本地保存历史。
- **BIOS**：只做诊断与检查清单；可二次确认后重启进入固件设置。

![AI 扫描](docs/screenshots/电脑优化大师-新界面-AI扫描.png)

## 安装

需要 Windows 10/11 与 DSH 0.2.2-rc.1 或更高。

市场：在 DSH 的 **插件 → 发现** 里搜索「电脑优化大师」或 `dsh-computer-optimizer`。

命令行：

```bash
dsh plugin --profile desktop add dsh-computer-optimizer
```

或直接从 GitHub Release 安装预构建包：

```bash
dsh plugin --profile desktop add https://github.com/tiandashu/dsh-computer-optimizer/releases/latest/download/dsh-computer-optimizer-1.0.0.tgz
```

安装后在左侧栏点「电脑优化大师」。若界面还是旧版本，按一次 `Ctrl+R`。

## 安全边界

- 所有修改系统的操作都要在确认框里二次确认；Agent 工具调用必须带 `confirm: true`。
- 注册表只碰四类低风险项，删除前有 `.reg` 备份。
- 启动项禁用是移动而非删除。
- 释放内存只回收工作集，不结束进程。
- 结束进程拒绝系统关键进程、宿主与杀毒进程。
- BIOS 只读诊断，不写入固件。
- 数据保存在 `~/.dsh/computer-optimizer`。除 AI 分析会把状态摘要发送给默认模型外，其余数据不上传。

## 卸载

```bash
dsh plugin --profile desktop remove dsh-computer-optimizer
```

插件数据可手动删除 `~/.dsh/computer-optimizer`。

## 开发

```bash
git clone https://github.com/tiandashu/dsh-computer-optimizer.git
```

插件是纯 ESM，无构建步骤；`client.js` 由 DSH 的客户端模块加载器直接执行。


## 宣传片

- 36 秒 1080p 演示片：`电脑优化大师-宣传片.mp4`（随 GitHub Release 附件发布）
- 封面：`docs/media/cover.png`
- 分镜、旁白、发布与复盘：`docs/media/VIDEO.zh.md`
## 许可

MIT。功能取舍与规划见 [docs/ROADMAP.zh.md](docs/ROADMAP.zh.md)。



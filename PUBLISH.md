# 发布与上架

发布包名：`dsh-computer-optimizer`，首个版本 `1.0.0`。

## 1. 推到 GitHub

需要已登录的 GitHub 账号（当前环境没有 `gh`/token，需你先登录）。

```bash
cd release/dsh-computer-optimizer
git init
git add .
git commit -m "feat: dsh-computer-optimizer 1.0.0"
git branch -M main
git remote add origin https://github.com/tiandashu/dsh-computer-optimizer.git
git push -u origin main
```

仓库名若不是 `dsh-computer-optimizer`，同步修改 `package.json` 的 `repository`/`homepage` 与 `market-entry.json`。

## 2. 发 Release（自动出 tarball）

```bash
git tag v1.0.0
git push origin v1.0.0
```

`.github/workflows/release.yml` 会在 tag 上执行 `npm pack` 并把 `dsh-computer-optimizer-1.0.0.tgz` 挂到 Release。也可以本地先打包验证：

```bash
npm pack
```

## 3. 上架市场

dshmarket 的「发现」读取社区目录索引（format 1），例如
`https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json`。
把本仓库加入目录即可出现在「发现」：

1. 给仓库加 topics：`dsh`、`dsh-plugin`、`deepseek-harness`、`dsh-market`、`windows`。
2. 向 `dsh-market` 的社区目录仓库提 PR，新增一条 `market-entry.json` 同构条目（name / repo / description / categories / screenshots）。
3. 目录合并后，在 DSH **插件 → 发现 → 索引源** 里添加对应 index（如果还没加），搜索「电脑优化大师」即可安装。

如果希望走 npm 分发，再执行：

```bash
npm publish --access public
```

需要 npm 账号与 2FA；当前环境没有登录信息。

## 4. 安装验证

```bash
dsh plugin --profile desktop add https://github.com/tiandashu/dsh-computer-optimizer/releases/latest/download/dsh-computer-optimizer-1.0.0.tgz
```

装完在左侧栏打开，确认 12 个页签与 AI 扫描都正常。

## 当前阻塞

本机没有 GitHub 凭据（无 `gh`、无 `GITHUB_TOKEN`、无 credential helper 登录），因此仓库已经初始化并提交，但 `git push` 与 Release 需要你登录后执行上面的命令。

## 已发布（2026-12-01）

- GitHub：https://github.com/tiandashu/dsh-computer-optimizer
- Release v1.0.0：https://github.com/tiandashu/dsh-computer-optimizer/releases/tag/v1.0.0
- 预构建包：https://github.com/tiandashu/dsh-computer-optimizer/releases/download/v1.0.0/dsh-computer-optimizer-1.0.0.tgz
- 市场目录 PR：https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20172
- 商店图标：https://raw.githubusercontent.com/tiandashu/dsh-computer-optimizer/main/docs/media/icon-180.png

安装：

```bash
dsh plugin --profile desktop add https://github.com/tiandashu/dsh-computer-optimizer/releases/latest/download/dsh-computer-optimizer-1.0.0.tgz
```

目录 PR 合并后，dshmarket 的「发现」会通过目录索引显示；如果本地索引缓存未更新，在 插件 → 发现 → 索引源 里添加对应 index 或稍后重试。

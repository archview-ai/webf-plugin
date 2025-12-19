# `webf`（Claude Code 插件）

[English](README.md) | [简体中文](README.zh-CN.md)

面向 OpenWebF/WebF 项目的开发者工具：WebF App 工作流 + Flutter Host 集成 + 离线文档/模板。

## 从这里开始

- `/webf:help`（推荐入口）
- `/webf:init`（引导式初始化 + 可选模板）
- `/webf:doctor`（仓库诊断 + 下一步建议）
- `/webf:docs <query>`（离线文档搜索）

## 安装

### 本地开发（本仓库）

1. 在仓库根目录启动 Claude Code。
2. 添加 marketplace：`/plugin marketplace add ./`
3. 安装插件：`/plugin install webf@openwebf`

### 从 GitHub 安装（推荐）

- 将本仓库发布（或 fork）到 GitHub 后：
  - `/plugin marketplace add <owner>/<repo>`
- `/plugin install webf@openwebf`

## 能做什么

- WebF App 工作流：Vite/React/TS + WebF Go、测试、CDN 部署
- Flutter Host 集成：嵌入、`WebFBundle` 加载、路由、主题、缓存、性能指标
- Bridge modules + Hybrid UI 组件
- 发布与合规清单（缓存/版本化/回滚 + 商店指南）
- 通过内置 MCP Server 提供离线优先的 OpenWebF 文档 + 模板

## 命令集

入口：`help`、`init`、`doctor`、`docs`

WebF App：`app-quickstart`、`app-dev-workflow`、`app-testing`、`app-deploy-assets`

Flutter Host：`host-add-webf`、`host-embedding`、`host-hybrid-routing`、`host-theming`、`host-caching`、`host-performance`

Bridge / Hybrid UI：`bridge-module`、`hybrid-ui`

发布 / 安全：`security-review`、`store-guidelines`、`release-check`

维护者：`docs-update`（刷新内置离线文档快照）

## Templates（模板）

插件内置模板按前缀分组：`host/*`、`routing/*`、`perf/*`、`bridge-module/*`、`hybrid-ui/*`、`app/*`。

在 Claude Code 中浏览/应用模板：

- `/webf:help`
- `/webf:init`

完整目录见：[DOCUMENTATION.zh-CN.md](DOCUMENTATION.zh-CN.md)。

## 文档

- 详细指南：[DOCUMENTATION.md](DOCUMENTATION.md) / [DOCUMENTATION.zh-CN.md](DOCUMENTATION.zh-CN.md)
- 变更记录：[CHANGELOG.md](CHANGELOG.md)
- 维护者 + 发布清单：[RELEASE.md](RELEASE.md)

## 排障

- 命令是 `/webf:*`（不是单独的 `webf` CLI 命令）。
- 如果你之前安装的是 `openwebf@openwebf`，请卸载并安装 `webf@openwebf`（命令从 `/openwebf:*` 迁移到 `/webf:*`）。
- 安装/更新后如果命令未出现，请重启 Claude Code。
- 不确定下一步做什么时，先跑 `/webf:doctor`。

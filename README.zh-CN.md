# OpenWebF Claude Code 插件市场（Marketplace）

[English](README.md) | [简体中文](README.zh-CN.md)

本仓库是一个开源的、自托管的 Claude Code 插件市场（marketplace），其中包含 `webf` 插件（可本地开发或直接从 GitHub 安装）。

## 安装

### 本地开发（本仓库）

1. 在仓库根目录启动 Claude Code。
2. 添加 marketplace：
   - `/plugin marketplace add ./`
3. 安装插件：
   - `/plugin install webf@openwebf`
4. 从这里开始：
   - `/webf:help`

### 从 GitHub 安装（推荐）

1. 将本仓库发布（或 fork）到 GitHub。
2. 将该仓库作为 marketplace source 添加并安装插件：
   - `/plugin marketplace add <owner>/<repo>`
   - `/plugin install webf@openwebf`

## 迁移（旧 `openwebf` 插件）

- `0.3.0` 将插件从 `openwebf` 重命名为 `webf`。
- Slash 命令从 `/openwebf:*` 变更为 `/webf:*`。
- 如果你之前安装的是 `openwebf@openwebf`，请先卸载再安装 `webf@openwebf`，然后重启 Claude Code。

## 文档

- 插件概览：[webf-plugin/README.md](webf-plugin/README.md) / [webf-plugin/README.zh-CN.md](webf-plugin/README.zh-CN.md)
- 详细指南：[webf-plugin/DOCUMENTATION.md](webf-plugin/DOCUMENTATION.md) / [webf-plugin/DOCUMENTATION.zh-CN.md](webf-plugin/DOCUMENTATION.zh-CN.md)
- 维护者 / 发布：[webf-plugin/RELEASE.md](webf-plugin/RELEASE.md)
- 变更记录：[webf-plugin/CHANGELOG.md](webf-plugin/CHANGELOG.md)

## 仓库结构

- marketplace 清单：`.claude-plugin/marketplace.json`
- 插件源码：`webf-plugin/`

## 维护者

见 [webf-plugin/RELEASE.md](webf-plugin/RELEASE.md)。

# OpenWebF Claude Code 插件市场（Marketplace）

[English](README.md) | [简体中文](README.zh-CN.md)

本仓库是一个 Claude Code 插件市场（marketplace），其中包含 `openwebf` 插件。

## 安装

### 本地开发（本仓库）

1. 在仓库根目录启动 Claude Code。
2. 添加 marketplace：
   - `/plugin marketplace add ./`
3. 安装插件：
   - `/plugin install openwebf@openwebf`
4. 从这里开始：
   - `/openwebf:help`

### GitHub marketplace

1. 将本仓库发布到 GitHub。
2. 添加 marketplace：
   - `/plugin marketplace add <owner>/<repo>`
3. 安装插件：
   - `/plugin install openwebf@openwebf`

## 仓库结构

- marketplace 清单：`.claude-plugin/marketplace.json`
- 插件源码：`webf-plugin/`
  - 文档：`webf-plugin/README.md`（或 `webf-plugin/README.zh-CN.md`）
  - 发布清单：`webf-plugin/RELEASE.md`

## 维护者

- 校验 manifests：
  - `claude plugin validate .`
  - `claude plugin validate webf-plugin`
- 运行文档/清单检查脚本：
  - `python3 webf-plugin/scripts/check-plugin-manifest-globs.py`
  - `python3 webf-plugin/scripts/check-commands-and-agents.py`
  - `python3 webf-plugin/scripts/check-skills.py`

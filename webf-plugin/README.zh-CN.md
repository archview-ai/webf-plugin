# `openwebf`（Claude Code 插件）

[English](README.md) | [简体中文](README.zh-CN.md)

为 OpenWebF/WebF 项目提供开发者工具（同时支持两条路线）：

- WebF App 工作流（WebF Go + Vite/React/TS、测试、部署）
- Flutter Host 集成（嵌入、Bundle、Hybrid Routing、缓存/主题/性能）
- 通过内置 MCP Server 提供离线优先的 OpenWebF 文档 + 模板

## 安装

### 本地开发（本仓库）

1. 在仓库根目录启动 Claude Code。
2. 添加 marketplace：
   - `/plugin marketplace add ./`
3. 安装插件：
   - `/plugin install openwebf@openwebf`

### GitHub marketplace（推荐）

- 将本仓库发布到 GitHub 后：
  - `/plugin marketplace add <owner>/<repo>`
  - `/plugin install openwebf@openwebf`

## 快速开始

- `/openwebf:help`（入口）
- `/openwebf:init`（引导式初始化 + 可选脚手架）
- `/openwebf:doctor`（诊断仓库 + 推荐下一步）
- `/openwebf:docs webf bundle loading modes`（离线文档搜索）

## Commands

- `doctor`：检测项目类型 + 建议下一步
- `docs`：离线 OpenWebF 文档搜索（MCP）
- `help`、`init`
- `app-quickstart`、`app-dev-workflow`、`app-testing`、`app-deploy-assets`
- `host-add-webf`、`host-embedding`、`host-hybrid-routing`、`host-theming`、`host-caching`、`host-performance`
- `bridge-module`、`hybrid-ui`
- `security-review`、`store-guidelines`、`release-check`
- `docs-update`（维护者）：刷新内置离线文档快照

## 模板目录（Template catalog）

使用 `/openwebf:help` 浏览模板，或使用 `/openwebf:init` 按项目类型应用模板。

### Flutter Host（`host/*`）

- `host/controller-manager-init`
- `host/prerender-controller`
- `host/webf-from-controllername`
- `host/http-cache-mode`
- `host/theme-sync-materialapp`

### Routing（`routing/*`）

- `routing/go-router-webfsubview`

### Performance（`perf/*`）

- `perf/loading-state-events`
- `perf/loadingstate-dump`
- `perf/lcp-content-verification`

### Bridge modules（`bridge-module/*`）

- `bridge-module/typescript-module-dts`
- `bridge-module/dart-webfbasemodule`
- `bridge-module/module-registration`
- `bridge-module/module-codegen-commands`

### Hybrid UI（`hybrid-ui/*`）

- `hybrid-ui/widgetelement`
- `hybrid-ui/children-single`
- `hybrid-ui/children-multiple`

### WebF App（`app/*`）

- `app/theming-prefers-color-scheme-css`
- `app/theming-matchmedia-listener`
- `app/vitest-config`
- `app/react-testing-library-example`

## 排障（Troubleshooting）

- WebF 放在 scrollable/layout 里报错：使用 `/openwebf:host-embedding`，并确保约束是有界的（全屏最安全）。
- 远程 bundle 不更新：使用 `/openwebf:host-caching`，明确设置 `HttpCacheMode`，并采用 cache-busting/版本化 + 回滚策略。
- 首屏慢/LCP 慢：使用 `/openwebf:host-performance`，接入 FP/FCP/LCP 回调，并用 `dumpLoadingState` 做诊断。

## 维护者（Maintainers）

- 校验 manifests：
  - `claude plugin validate .`
  - `claude plugin validate webf-plugin`
- 运行文档/清单检查脚本：
  - `python3 webf-plugin/scripts/check-plugin-manifest-globs.py`
  - `python3 webf-plugin/scripts/check-commands-and-agents.py`
  - `python3 webf-plugin/scripts/check-skills.py`

## MCP（离线文档）

插件内置一个名为 `openwebf` 的 MCP Server，配置在 `webf-plugin/.mcp.json`。

- 文档快照：`webf-plugin/mcp/data/openwebf-docs.json`
- 模板：`webf-plugin/mcp/data/templates.json`

### 更新文档快照（维护者）

- 离线方式（推荐）：
  - `python3 webf-plugin/mcp/scripts/update-docs.py --from-dir .docfetch`
  - 或：`cd webf-plugin/mcp && npm run docs:build-from-docfetch`
- 在线方式（需要网络）：
  - `python3 webf-plugin/mcp/scripts/update-docs.py`
  - 或：`cd webf-plugin/mcp && npm run docs:update`
- 验证：`cd webf-plugin/mcp && npm run self-test`

### 重新构建 MCP Server Bundle（维护者）

- `cd webf-plugin/mcp`
- `npm ci`
- `npm run build`
  - 同时运行：`npm run self-test && npm run mcp:smoke-test`

### 发布清单（维护者）

见 `webf-plugin/RELEASE.md`。

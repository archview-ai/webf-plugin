# `webf`（Claude Code 插件）— 详细指南

[English](DOCUMENTATION.md) | [简体中文](DOCUMENTATION.zh-CN.md)

本文档是 `webf` Claude Code 插件的“完整使用手册”：它能做什么、如何使用，以及它是如何组成的（commands、agents、MCP 离线文档、templates、hooks）。

如果你只需要快速概览，请看 [README.zh-CN.md](README.zh-CN.md)。

## 你将获得什么

该插件面向使用 OpenWebF/WebF 的团队，覆盖三种常见形态：

- **WebF App 层**：JavaScript/TypeScript 应用（通常是 Vite + React），运行在 WebF 中（通过 WebF Go 或 Flutter Host）。
- **Flutter Host 层**：Flutter 应用嵌入 WebF，负责加载 bundle，并集成路由/主题/缓存/性能等能力。
- **Monorepo**：同一仓库同时包含 WebF App 层与 Flutter Host 层。

核心能力：

- **仓库感知的指导**：`/webf:doctor` + `/webf:help` 自动识别项目类型并给出下一步建议。
- **引导式初始化向导**：`/webf:init` 生成项目感知的 plan，并可选择应用最小化脚手架模板。
- **离线优先文档搜索**：`/webf:docs` 通过内置 MCP Server 查询打包好的文档快照。
- **模板目录（Template catalog）**：为 Host 集成、路由、缓存、主题、性能指标、Bridge modules、Hybrid UI 提供可复制/可落地的模板。
- **专业化 agents**：可选的“角色化”协作方式，覆盖 app/host/bridge/perf/release/security 方向。
- **安全 hook（防误操作）**：阻止对 `.env`、keystore 等敏感文件的意外编辑。

## 安装

### 从本地 marketplace 目录安装（本仓库）

1. 在仓库根目录启动 Claude Code。
2. 添加 marketplace：
   - `/plugin marketplace add ./`
3. 安装插件：
   - `/plugin install webf@openwebf`

### 从 GitHub 安装（推荐）

1. 将本仓库发布（或 fork）到 GitHub。
2. 将该仓库作为 marketplace source 添加：
   - `/plugin marketplace add <owner>/<repo>`
3. 安装插件：
   - `/plugin install webf@openwebf`

安装后如果命令没有立刻出现，请重启 Claude Code。

迁移提示：`0.3.0` 将插件从 `openwebf` 重命名为 `webf`（命令从 `/openwebf:*` 迁移到 `/webf:*`）。如果你之前安装的是 `openwebf@openwebf`，请卸载并安装 `webf@openwebf`。

## 快速开始（建议流程）

### 1) “先看清楚这个仓库是什么？”（已有仓库）

运行：

- `/webf:help`（入口）
- `/webf:doctor`（更详细的 profile + recommendations）

这些命令会通过 MCP Server：

- 判断 `webf-app` vs `flutter-host` vs `monorepo`
- 扫描关键代码信号（bundle 加载、controller manager 初始化、cache mode、go_router/WebFSubView、性能回调等）
- 推荐下一步命令与可应用的 templates

### 2) 引导式初始化（新仓库或需要重整）

运行：

- `/webf:init`

`init` 会根据项目类型只问最少的澄清问题（bundle 加载模式、路由、devtools 等），然后：

- 生成有先后顺序的 setup plan（先 quick wins，再脚手架/手动步骤）
- 可选地应用 templates（最小化脚手架）
- 给出验证步骤（怎么跑、看什么现象/日志/指标）

建议：如果将要改动多个文件，先做一个 checkpoint（例如一次 git commit），便于随时回滚。

### 3) 离线文档检索

运行：

- `/webf:docs <你的 query>`

示例：

- `/webf:docs WebFBundle fromUrl cache`
- `/webf:docs dumpLoadingState LCP`
- `/webf:docs hybrid routing WebFSubView go_router`

## Slash 命令一览

所有插件命令都在 `/webf:*` 命名空间下。

| 命令 | 用途 | 参数 |
|---|---|---|
| `/webf:app-deploy-assets` | 将 WebF App 静态资源部署到 CDN（包含缓存策略、版本化与回滚）。 | `[path]` |
| `/webf:app-dev-workflow` | WebF App 日常开发工作流（热更新、DevTools、日志）。 | `[path]` |
| `/webf:app-quickstart` | WebF App 快速上手（Vite + WebF Go）。 | `[path]` |
| `/webf:app-testing` | WebF App 测试（Vitest + React Testing Library）。 | `[path]` |
| `/webf:bridge-module` | 构建 WebF Bridge module / 原生插件（module-codegen、Dart bindings、JS 用法）。 | `[path]` |
| `/webf:docs-update` |（维护者）刷新 MCP Server 使用的离线文档快照。 | `[--from-dir <dir>]` |
| `/webf:docs` | 通过 MCP 离线搜索 OpenWebF 文档，并提取相关 section/snippet。 | `[query]` |
| `/webf:doctor` | 识别项目类型（WebF App / Flutter Host / Monorepo）并推荐下一步。 | `[path]` |
| `/webf:help` | 入口命令：识别项目类型并展示最合适的 OpenWebF commands/templates。 | `[path]` |
| `/webf:host-add-webf` | 在 Flutter Host 中接入 WebF 并加载 bundle（remote/assets/localhost/inline）。 | `[path]` |
| `/webf:host-caching` | 配置与排查 WebF 缓存（模式、header、清理、adapter）。 | `[path]` |
| `/webf:host-embedding` | 在 Flutter 布局中安全嵌入 WebF（约束、scrollable、viewport）。 | `[path]` |
| `/webf:host-hybrid-routing` | 使用 WebFSubView + go_router 搭建 Hybrid Routing（可选 React router bridge）。 | `[path]` |
| `/webf:host-performance` | Flutter 中 WebF 的性能监控与优化（FP/FCP/LCP、dump、最佳实践）。 | `[path]` |
| `/webf:host-theming` | Flutter ↔ WebF 主题一致性（自动同步、覆盖、CSS/JS 模式、Tailwind 备注）。 | `[path]` |
| `/webf:hybrid-ui` | 构建 Hybrid UI 组件（由 Flutter widget 驱动的 custom elements）。 | `[path]` |
| `/webf:init` | OpenWebF/WebF 引导式初始化向导（WebF App、Flutter Host 或 Monorepo）。 | `[path]` |
| `/webf:release-check` | 跨 WebF App + Flutter Host 的发布前 checklist（缓存、性能、安全、合规）。 | `[path]` |
| `/webf:security-review` | OpenWebF/WebF 安全检查清单（不可信内容、插件审查、API key、存储）。 | `[path]` |
| `/webf:store-guidelines` | iOS App Store + Google Play Store 合规指南（发布检查清单）。 | `[path]` |

## 模板目录（Templates catalog）

Templates 是内置的代码片段/脚手架（常常包含完整文件），可以应用到你的仓库中。插件的“仓库感知流程”（尤其是 `/webf:init`）会根据扫描到的信号推荐模板。

Templates 存在 `mcp/data/templates.json` 中，并通过 MCP tools（`templates_list`、`templates_get`、`templates_render`）对外提供。

### `host/*`

| Template ID | 描述 | 文件 |
|---|---|---|
| `host/controller-manager-init` | 用推荐默认值初始化 WebFControllerManager（按你的应用需求调整）。 | `lib/openwebf/openwebf_controller_manager.dart` |
| `host/http-cache-mode` | 配置 HttpCacheMode，并提供安全的 cache 清理辅助方法。 | `lib/openwebf/openwebf_cache.dart` |
| `host/prerender-controller` | 预渲染 WebFController 以加速首屏，并附带简单的 LCP 回调示例。 | `lib/openwebf/openwebf_prerender.dart` |
| `host/theme-sync-materialapp` | MaterialApp 示例：ThemeMode.system（WebF 默认会跟随系统主题）。 | `lib/openwebf/openwebf_themed_app.dart` |
| `host/webf-from-controllername` | 小型 widget wrapper：用已有 controller name 嵌入 WebF。 | `lib/openwebf/openwebf_view.dart` |

### `routing/*`

| Template ID | 描述 | 文件 |
|---|---|---|
| `routing/go-router-webfsubview` | go_router 的 catch-all 路由：把 Flutter 路由映射到 WebF 路由并通过 WebFSubView 展示。 | `lib/router.dart` |

### `perf/*`

| Template ID | 描述 | 文件 |
|---|---|---|
| `perf/lcp-content-verification` | 创建带 `onLCPContentVerification` 的 WebFController，用于验证“有意义的 LCP”。 | `lib/openwebf/openwebf_controller_factory.dart` |
| `perf/loading-state-events` | 给 WebFController 绑定常见 loading state 事件监听，用于性能监控。 | `lib/openwebf/openwebf_loading_state_events.dart` |
| `perf/loadingstate-dump` | 在 final LCP 时 dump 详细 loading state 数据，用于定位慢启动。 | `lib/openwebf/openwebf_loading_state_dump.dart` |

### `bridge-module/*`

| Template ID | 描述 | 文件 |
|---|---|---|
| `bridge-module/dart-webfbasemodule` | Dart module 骨架：通过 WebF bridge modules 向 JS 暴露服务。 | `lib/src/example_module.dart` |
| `bridge-module/module-codegen-commands` | `webf module-codegen` 参考命令（按你的仓库路径/包名调整）。 | `openwebf/snippets/module-codegen.md` |
| `bridge-module/module-registration` | 注册 WebF module 的 helper（`WebF.defineModule()`）。 | `lib/webf_modules.dart` |
| `bridge-module/typescript-module-dts` | TypeScript `*.module.d.ts`：供 module-codegen 生成 Dart bindings。 | `lib/src/example.module.d.ts` |

### `hybrid-ui/*`

| Template ID | 描述 | 文件 |
|---|---|---|
| `hybrid-ui/children-multiple` | 示例：将多个 DOM child nodes 转换为 Flutter widgets。 | `lib/openwebf/hybrid_ui_multiple_children.dart` |
| `hybrid-ui/children-single` | snippet：从 WidgetElement 渲染单个 child node（约束安全）。 | `lib/openwebf/hybrid_ui_single_child.dart` |
| `hybrid-ui/widgetelement` | WidgetElement 示例：向 JS dispatch event，并提供注册 custom element 的 helper。 | `lib/src/flutter_button.dart`, `lib/webf_custom_elements.dart` |

### `app/*`

| Template ID | 描述 | 文件 |
|---|---|---|
| `app/react-testing-library-example` | React 组件测试示例（需要 react、@testing-library/react、vitest）。 | `src/App.test.tsx` |
| `app/theming-matchmedia-listener` | JS/TS 监听 `prefers-color-scheme` 变化（可用于切换 `.dark` class）。 | `src/theme/openwebf_theme_listener.ts` |
| `app/theming-prefers-color-scheme-css` | light/dark 的 CSS 骨架（基于 prefers-color-scheme）。 | `src/styles/openwebf_theme.css` |
| `app/vitest-config` | 最小 Vitest 配置与 setup 文件（你的项目需要安装 vitest + jsdom）。 | `vitest.config.ts`, `src/test/setup.ts` |

## 内置 agents（可选）

插件内置了若干专业 agents，可用于更聚焦的协作：

- `webf-app-engineer`：WebF App 层（Vite/React/TS、WebF Go 工作流、测试、部署）。
- `webf-host-engineer`：Flutter Host 集成（controllers、bundles、routing、theming、caching、lifecycle）。
- `webf-bridge-engineer`：Bridge modules / 原生插件集成（module-codegen、registration、JS 用法）。
- `webf-performance-engineer`：性能 profiling + FP/FCP/LCP + `dumpLoadingState` 与优化建议。
- `webf-release-engineer`：CDN 部署、cache headers、版本化、回滚与 rollout 规划。
- `webf-security-reviewer`：安全与合规审查（默认只读）。

如何选择 agent 取决于你运行 Claude Code 的方式。在支持的 CLI 场景下，可以通过 `claude --agent <agentName>` 启动指定 agent 的会话。

## MCP Server（离线文档 + 仓库智能）

插件内置一个名为 `openwebf` 的 MCP Server，配置在 `.mcp.json`：

- Server 入口：`mcp/dist/server.cjs`
- 文档快照：`mcp/data/openwebf-docs.json`
- 模板快照：`mcp/data/templates.json`

### MCP Server 提供的 tools

文档类：

- `docs_search`：对 section 进行排序搜索（支持 `codeOnly` / `lang` 等过滤）。
- `docs_get_section`：按 `id` 读取指定 section（包含文本 + code blocks）。
- `docs_list_pages`：列出快照中包含的所有 pages。
- `docs_get_page`：读取某个 page 的元数据与所有 sections。
- `docs_related`：给定 section id，返回同页相邻 sections + 父级 heading。

项目分析类：

- `project_detect`：识别项目类型 `webf-app` / `flutter-host` / `monorepo` / `unknown`。
- `project_profile`：更深度的分析（依赖 + 代码信号 + findings + 建议 templates）。
- `recommendations`：结合 profile 与目标（goals）返回优先级排序的建议。
- `project_checks`：按项目类型返回 checklist + 推荐命令。

模板类：

- `templates_list`：列出所有模板 ID。
- `templates_get`：按 ID 获取模板（包含文件内容）。
- `templates_render`：用 `{{placeholders}}` 渲染模板（当前模板以静态为主，但该能力已具备）。

### 更新离线文档快照（维护者）

规范流程以 [RELEASE.md](RELEASE.md) 为准（也可参考 `/webf:docs-update` 命令）。它会更新 `mcp/data/openwebf-docs.json`，然后执行 `cd mcp && npm run self-test && npm run mcp:smoke-test`。

## 安全 hook（Guardrails）

插件包含一个 `PreToolUse` hook（`hooks/hooks.json`），当 Claude 准备执行 `Edit`/`Write` 时会运行：

- `scripts/guard-sensitive-files.mjs`

当前会阻止对以下敏感路径的写入：

- `.env` 文件（但允许 `.env.example` / `.env.sample`）
- `.git/` 下的任何内容
- `android/key.properties`
- keystore/cert（`.jks` / `.keystore` / `.p12`）

如果你确实需要修改这些文件，请手动修改或在你的环境中调整 hook 配置。

## 维护者

验证、构建/测试、版本号同步与发布流程见 [RELEASE.md](RELEASE.md)；版本变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## Troubleshooting（排障）

### “我找不到 webf command”

- 插件不会提供单独的 `webf` CLI 命令；请使用 `/webf:help` 这类 slash commands。
- 确认 plugin 已安装：
  - `claude plugin marketplace list`
  - `claude plugin install webf@openwebf`
- 确认 plugin 已启用并重启 Claude Code：
  - `claude plugin enable webf@openwebf`

### MCP 文档搜索不可用/结果异常

- 确认环境里有 Node，并且 `mcp/dist/server.cjs` 存在。
- 重新执行 MCP 自检：
  - `cd mcp && npm run self-test && npm run mcp:smoke-test`

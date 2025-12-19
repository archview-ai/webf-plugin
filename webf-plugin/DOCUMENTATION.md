# `webf` (Claude Code plugin) — Detailed Guide

[English](DOCUMENTATION.md) | [简体中文](DOCUMENTATION.zh-CN.md)

This document is the “full manual” for the `webf` Claude Code plugin: what it does, how to use it, and how it’s built (commands, agents, MCP offline docs, templates, and hooks).

If you only want the quick overview, see [README.md](README.md).

## What you get

The plugin is designed for teams building with OpenWebF/WebF in one of these tracks:

- **WebF app layer**: a JavaScript/TypeScript app (often Vite + React) running in WebF (via WebF Go or a Flutter host).
- **Flutter host layer**: a Flutter app embedding WebF, loading bundles, and integrating routing/theming/caching/performance.
- **Monorepo**: both layers in one repo.

Key capabilities:

- **Repo-aware guidance**: `/webf:doctor` + `/webf:help` detect project type and suggest next steps.
- **Guided setup wizard**: `/webf:init` creates a project-aware plan and can apply minimal scaffolding templates.
- **Offline-first docs search**: `/webf:docs` queries a bundled docs snapshot via an included MCP server.
- **Templates catalog**: copy/paste ready scaffolds for host integration, routing, caching, theming, perf metrics, bridge modules, and hybrid UI.
- **Specialized agents**: optional focused “roles” for app/host/bridge/perf/release/security work.
- **Safety hook**: blocks accidental edits to sensitive files like `.env` and keystores.

## Install

### From a local marketplace directory (this repo)

1. Start Claude Code in the repo root.
2. Add this marketplace:
   - `/plugin marketplace add ./`
3. Install the plugin:
   - `/plugin install webf@openwebf`

### From GitHub repo (recommended)

1. Publish (or fork) this repo on GitHub.
2. Add the repo as a marketplace source:
   - `/plugin marketplace add <owner>/<repo>`
3. Install the plugin:
   - `/plugin install webf@openwebf`

After install, restart Claude Code if commands don’t appear immediately.

Migration note: `0.3.0` renamed the plugin from `openwebf` → `webf` (commands moved from `/openwebf:*` → `/webf:*`). If you previously installed `openwebf@openwebf`, uninstall it and install `webf@openwebf`.

## Quick start workflows

### 1) “What am I looking at?” (existing repo)

Run:

- `/webf:help` (entry point)
- `/webf:doctor` (more detailed profile + recommendations)

These commands use the MCP server to:

- detect `webf-app` vs `flutter-host` vs `monorepo`
- scan for code signals (bundle loading, controller manager init, cache mode, go_router/WebFSubView, perf hooks)
- suggest next commands + templates

### 2) Guided setup (new repo or cleanup)

Run:

- `/webf:init`

`init` will ask only the minimum clarifying questions (bundle loading mode, routing, devtools, etc.) and then:

- produce an ordered setup plan (quick wins first)
- optionally apply templates (minimal scaffolding)
- finish with verification steps (what to run, what to look for)

Tip: if this will change multiple files, create a checkpoint first (e.g. a git commit) so you can easily roll back.

### 3) Offline docs lookup

Run:

- `/webf:docs <your query>`

Examples:

- `/webf:docs WebFBundle fromUrl cache`
- `/webf:docs dumpLoadingState LCP`
- `/webf:docs hybrid routing WebFSubView go_router`

## Slash command reference

All plugin commands are namespaced under `/webf:*`.

| Command | Purpose | Args |
|---|---|---|
| `/webf:app-deploy-assets` | Deploy WebF app assets to CDN with cache strategy, versioning, and rollback. | `[path]` |
| `/webf:app-dev-workflow` | Development workflow for WebF apps (hot reload, DevTools, logs). | `[path]` |
| `/webf:app-quickstart` | Quickstart for WebF app development (Vite + WebF Go). | `[path]` |
| `/webf:app-testing` | Testing guidance for WebF apps (Vitest + React Testing Library). | `[path]` |
| `/webf:bridge-module` | Build a WebF bridge module/native plugin (module-codegen, Dart bindings, JS usage). | `[path]` |
| `/webf:docs-update` | (Maintainers) Refresh the bundled OpenWebF docs snapshot used by the MCP server. | `[--from-dir <dir>]` |
| `/webf:docs` | Search OpenWebF docs offline via MCP and pull relevant sections/snippets. | `[query]` |
| `/webf:doctor` | Detect project type (WebF app / Flutter host / monorepo) and recommend next steps. | `[path]` |
| `/webf:help` | Entry point: detect project type and show the right OpenWebF commands/templates to run next. | `[path]` |
| `/webf:host-add-webf` | Add WebF to a Flutter host app and load a WebF bundle (remote/assets/localhost/inline). | `[path]` |
| `/webf:host-caching` | Configure and debug WebF caching (modes, headers, clearing, adapters). | `[path]` |
| `/webf:host-embedding` | Embed WebF in Flutter layouts safely (constraints, scrollables, viewport sizing). | `[path]` |
| `/webf:host-hybrid-routing` | Set up hybrid routing with WebFSubView and go_router (and optional React router bridge). | `[path]` |
| `/webf:host-performance` | Performance monitoring and optimization for WebF in Flutter (FP/FCP/LCP, dumps, best practices). | `[path]` |
| `/webf:host-theming` | Theme WebF with Flutter (automatic sync, overrides, CSS/JS patterns, Tailwind notes). | `[path]` |
| `/webf:hybrid-ui` | Build hybrid UI components (custom elements backed by Flutter widgets). | `[path]` |
| `/webf:init` | Guided setup wizard for OpenWebF/WebF (WebF app, Flutter host, or monorepo). | `[path]` |
| `/webf:release-check` | Final release checklist across WebF app + Flutter host (caching, perf, security, store compliance). | `[path]` |
| `/webf:security-review` | Security checklist for OpenWebF/WebF apps (untrusted content, plugin vetting, API keys, storage). | `[path]` |
| `/webf:store-guidelines` | App Store + Play Store guidelines for WebF-based apps (compliance checklist). | `[path]` |

## Templates catalog

Templates are bundled code snippets (often entire files) you can apply to your repo. The plugin’s repo-aware flows (especially `/webf:init`) will recommend templates based on detected signals.

Templates are stored in `mcp/data/templates.json`, and surfaced via MCP tools (`templates_list`, `templates_get`, `templates_render`).

### `host/*`

| Template ID | Description | Files |
|---|---|---|
| `host/controller-manager-init` | Initialize WebFControllerManager with recommended defaults (edit values to fit your app). | `lib/openwebf/openwebf_controller_manager.dart` |
| `host/http-cache-mode` | Configure HttpCacheMode and provide safe cache clearing helpers. | `lib/openwebf/openwebf_cache.dart` |
| `host/prerender-controller` | Pre-render a WebFController for faster first render, with a simple LCP callback hook. | `lib/openwebf/openwebf_prerender.dart` |
| `host/theme-sync-materialapp` | MaterialApp example showing ThemeMode.system (WebF automatically syncs with system theme). | `lib/openwebf/openwebf_themed_app.dart` |
| `host/webf-from-controllername` | A small widget wrapper for embedding WebF using an existing controller name. | `lib/openwebf/openwebf_view.dart` |

### `routing/*`

| Template ID | Description | Files |
|---|---|---|
| `routing/go-router-webfsubview` | Catch-all go_router route that maps Flutter routes to WebF routes using WebFSubView. | `lib/router.dart` |

### `perf/*`

| Template ID | Description | Files |
|---|---|---|
| `perf/lcp-content-verification` | Create a WebFController with onLCPContentVerification for validating meaningful LCP. | `lib/openwebf/openwebf_controller_factory.dart` |
| `perf/loading-state-events` | Attach common loading state event listeners to a WebFController for performance monitoring. | `lib/openwebf/openwebf_loading_state_events.dart` |
| `perf/loadingstate-dump` | Dump detailed loading state data at final LCP for diagnosing slow startup. | `lib/openwebf/openwebf_loading_state_dump.dart` |

### `bridge-module/*`

| Template ID | Description | Files |
|---|---|---|
| `bridge-module/dart-webfbasemodule` | Dart module skeleton for exposing services to JavaScript via WebF bridge modules. | `lib/src/example_module.dart` |
| `bridge-module/module-codegen-commands` | Reference commands for running webf module-codegen (adjust paths/package name for your repo). | `openwebf/snippets/module-codegen.md` |
| `bridge-module/module-registration` | Helper that registers your WebF module(s) with WebF.defineModule(). | `lib/webf_modules.dart` |
| `bridge-module/typescript-module-dts` | TypeScript definition file used by webf module-codegen to generate Dart bindings. | `lib/src/example.module.d.ts` |

### `hybrid-ui/*`

| Template ID | Description | Files |
|---|---|---|
| `hybrid-ui/children-multiple` | Example for converting multiple DOM child nodes into Flutter widgets. | `lib/openwebf/hybrid_ui_multiple_children.dart` |
| `hybrid-ui/children-single` | Helper snippet for rendering a single child node from a WidgetElement (constraint-safe). | `lib/openwebf/hybrid_ui_single_child.dart` |
| `hybrid-ui/widgetelement` | WidgetElement example that dispatches an event to JS, plus a helper to register the custom element. | `lib/src/flutter_button.dart`, `lib/webf_custom_elements.dart` |

### `app/*`

| Template ID | Description | Files |
|---|---|---|
| `app/react-testing-library-example` | Example React component test (requires react, @testing-library/react, and vitest). | `src/App.test.tsx` |
| `app/theming-matchmedia-listener` | JS/TS listener for prefers-color-scheme changes (useful for toggling a .dark class). | `src/theme/openwebf_theme_listener.ts` |
| `app/theming-prefers-color-scheme-css` | CSS skeleton for light/dark styling based on prefers-color-scheme. | `src/styles/openwebf_theme.css` |
| `app/vitest-config` | Minimal Vitest config and setup file (install vitest + jsdom in your project). | `vitest.config.ts`, `src/test/setup.ts` |

## Included agents (optional)

The plugin ships specialized agents you can use for focused work:

- `webf-app-engineer`: web app layer (Vite/React/TS, WebF Go workflow, testing, deployment).
- `webf-host-engineer`: Flutter host integration (controllers, bundles, routing, theming, caching, lifecycle).
- `webf-bridge-engineer`: bridge modules / native plugin integration (module-codegen, registration, JS usage).
- `webf-performance-engineer`: profiling + FP/FCP/LCP + `dumpLoadingState` and optimization.
- `webf-release-engineer`: CDN deploy, cache headers, versioning, rollback, rollout planning.
- `webf-security-reviewer`: security + compliance review (read-only by default).

How you select an agent depends on how you run Claude Code. In CLI contexts that support it, you can start a session with an agent via `claude --agent <agentName>`.

## MCP server (offline docs + repo intelligence)

The plugin bundles an MCP server named `openwebf`, configured in `.mcp.json`.

- Server entrypoint: `mcp/dist/server.cjs`
- Docs snapshot: `mcp/data/openwebf-docs.json`
- Templates snapshot: `mcp/data/templates.json`

### MCP tools exposed by the server

Docs tools:

- `docs_search`: ranked search over docs sections (supports filters like `codeOnly` and `lang`).
- `docs_get_section`: load a specific section by `id` (text + code blocks).
- `docs_list_pages`: list all pages included in the snapshot.
- `docs_get_page`: fetch page metadata and all sections for a page.
- `docs_related`: fetch neighboring sections (same page neighbors + parent heading).

Project analysis tools:

- `project_detect`: classify repo as `webf-app`, `flutter-host`, `monorepo`, or `unknown`.
- `project_profile`: deeper analysis (dependencies + code signals + findings + suggested templates).
- `recommendations`: prioritized “what to do next” items based on the project profile and optional goals.
- `project_checks`: checklists + suggested commands by project type.

Templates tools:

- `templates_list`: list bundled template IDs.
- `templates_get`: fetch a template by ID (includes file contents).
- `templates_render`: render a template with `{{placeholders}}` (current templates are mostly static, but the tool is available).

### Updating the docs snapshot (maintainers)

The canonical workflow lives in [RELEASE.md](RELEASE.md) (and the `/webf:docs-update` command). It updates `mcp/data/openwebf-docs.json`, then runs `cd mcp && npm run self-test && npm run mcp:smoke-test`.

## Safety hook (guardrails)

The plugin includes a `PreToolUse` hook (`hooks/hooks.json`) that blocks `Edit`/`Write` operations on sensitive paths by running:

- `scripts/guard-sensitive-files.mjs`

Currently blocked patterns include:

- `.env` files (except `.env.example` / `.env.sample`)
- anything under `.git/`
- `android/key.properties`
- keystores/certs (`.jks`, `.keystore`, `.p12`)

If you truly need to change these, do it manually or adjust the hook configuration for your environment.

## Maintainers

See [RELEASE.md](RELEASE.md) for validation, MCP build/tests, version bumps, and publish steps. Version history is in [CHANGELOG.md](CHANGELOG.md).

## Troubleshooting

### “I can’t find the webf command”

- There is no standalone `webf` CLI command; use slash commands like `/webf:help`.
- Ensure the plugin is installed:
  - `claude plugin marketplace list`
  - `claude plugin install webf@openwebf`
- Ensure the plugin is enabled and restart Claude Code:
  - `claude plugin enable webf@openwebf`

### MCP docs/search seems broken

- Confirm Node is available and the built server exists at `mcp/dist/server.cjs`.
- Re-run MCP tests:
  - `cd mcp && npm run self-test && npm run mcp:smoke-test`

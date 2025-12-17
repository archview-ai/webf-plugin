# `openwebf` (Claude Code plugin)

[English](README.md) | [简体中文](README.zh-CN.md)

Developer tools for OpenWebF/WebF projects (supports both tracks):

- WebF App workflow (WebF Go + Vite/React/TS, testing, deployment)
- Flutter host integration (embedding, bundles, hybrid routing, caching/theming/performance)
- Offline-first OpenWebF docs + templates via an included MCP server

## Install

### Local dev (this repo)

1. Start Claude Code in the repo root.
2. Add the marketplace:
   - `/plugin marketplace add ./`
3. Install the plugin:
   - `/plugin install openwebf@openwebf`

### GitHub marketplace (recommended)

- Publish this repo to GitHub and then:
  - `/plugin marketplace add <owner>/<repo>`
  - `/plugin install openwebf@openwebf`

## Quick start

- `/openwebf:help` (entry point)
- `/openwebf:init` (guided setup + optional scaffolding)
- `/openwebf:doctor` (diagnose repo + next steps)
- `/openwebf:docs webf bundle loading modes` (offline docs search)

## Commands

- `doctor`: detect repo type + next steps
- `docs`: offline OpenWebF docs search (MCP)
- `help`, `init`
- `app-quickstart`, `app-dev-workflow`, `app-testing`, `app-deploy-assets`
- `host-add-webf`, `host-embedding`, `host-hybrid-routing`, `host-theming`, `host-caching`, `host-performance`
- `bridge-module`, `hybrid-ui`
- `security-review`, `store-guidelines`, `release-check`
- `docs-update` (maintainers): refresh the bundled docs snapshot

## Template catalog

Use `/openwebf:help` to browse templates, or `/openwebf:init` to apply them as part of a project-aware setup.

### Flutter host (`host/*`)
- `host/controller-manager-init`
- `host/prerender-controller`
- `host/webf-from-controllername`
- `host/http-cache-mode`
- `host/theme-sync-materialapp`

### Routing (`routing/*`)
- `routing/go-router-webfsubview`

### Performance (`perf/*`)
- `perf/loading-state-events`
- `perf/loadingstate-dump`
- `perf/lcp-content-verification`

### Bridge modules (`bridge-module/*`)
- `bridge-module/typescript-module-dts`
- `bridge-module/dart-webfbasemodule`
- `bridge-module/module-registration`
- `bridge-module/module-codegen-commands`

### Hybrid UI (`hybrid-ui/*`)
- `hybrid-ui/widgetelement`
- `hybrid-ui/children-single`
- `hybrid-ui/children-multiple`

### WebF app (`app/*`)
- `app/theming-prefers-color-scheme-css`
- `app/theming-matchmedia-listener`
- `app/vitest-config`
- `app/react-testing-library-example`

## Troubleshooting

- WebF inside a scrollable/layout errors: use `/openwebf:host-embedding` and ensure constraints are bounded (full-screen is safest).
- Remote bundles not updating: use `/openwebf:host-caching`, set `HttpCacheMode` intentionally, and adopt cache-busting/versioning + rollback.
- Slow first render / slow LCP: use `/openwebf:host-performance`, wire FP/FCP/LCP callbacks, and use `dumpLoadingState` to diagnose.

## Maintainers

- Validate manifests:
  - `claude plugin validate .`
  - `claude plugin validate webf-plugin`
- Run doc checks:
  - `python3 webf-plugin/scripts/check-plugin-manifest-globs.py`
  - `python3 webf-plugin/scripts/check-commands-and-agents.py`
  - `python3 webf-plugin/scripts/check-skills.py`

## MCP (offline docs)

The plugin ships an MCP server named `openwebf` configured in `webf-plugin/.mcp.json`.

- Docs snapshot: `webf-plugin/mcp/data/openwebf-docs.json`
- Templates: `webf-plugin/mcp/data/templates.json`

### Update docs snapshot (maintainers)

- Offline (preferred for this repo):
  - `python3 webf-plugin/mcp/scripts/update-docs.py --from-dir .docfetch`
  - Or: `cd webf-plugin/mcp && npm run docs:build-from-docfetch`
- Online (requires network):
  - `python3 webf-plugin/mcp/scripts/update-docs.py`
  - Or: `cd webf-plugin/mcp && npm run docs:update`
- Verify: `cd webf-plugin/mcp && npm run self-test`

### Rebuild MCP server bundle (maintainers)

- `cd webf-plugin/mcp`
- `npm ci`
- `npm run build`
  - Also run: `npm run self-test && npm run mcp:smoke-test`

### Release checklist (maintainers)

See `webf-plugin/RELEASE.md`.

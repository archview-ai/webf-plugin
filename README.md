# OpenWebF Claude Code Marketplace

[English](README.md) | [简体中文](README.zh-CN.md)

This repo is an open-source, self-hosted Claude Code marketplace containing the `webf` plugin (install from a local path or directly from GitHub).

## Install

### Local dev (this repo)

1. Start Claude Code in the repo root.
2. Add the marketplace:
   - `/plugin marketplace add ./`
3. Install the plugin:
   - `/plugin install webf@openwebf`
4. Start here:
   - `/webf:help`

### GitHub repo (recommended)

1. Publish (or fork) this repo on GitHub.
2. Add the repo as a marketplace source and install the plugin:
   - `/plugin marketplace add <owner>/<repo>`
   - `/plugin install webf@openwebf`

## Migration (old `openwebf` plugin)

- `0.3.0` renamed the plugin from `openwebf` → `webf`.
- Slash commands changed from `/openwebf:*` → `/webf:*`.
- If you previously installed `openwebf@openwebf`, uninstall it and install `webf@openwebf`, then restart Claude Code.

## Docs

- Plugin overview: [webf-plugin/README.md](webf-plugin/README.md) / [webf-plugin/README.zh-CN.md](webf-plugin/README.zh-CN.md)
- Full guide: [webf-plugin/DOCUMENTATION.md](webf-plugin/DOCUMENTATION.md) / [webf-plugin/DOCUMENTATION.zh-CN.md](webf-plugin/DOCUMENTATION.zh-CN.md)
- Maintainers / release: [webf-plugin/RELEASE.md](webf-plugin/RELEASE.md)
- Changelog: [webf-plugin/CHANGELOG.md](webf-plugin/CHANGELOG.md)

## Repo layout

- Marketplace manifest: `.claude-plugin/marketplace.json`
- Plugin source: `webf-plugin/`

## Maintainers

See [webf-plugin/RELEASE.md](webf-plugin/RELEASE.md).

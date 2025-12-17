# OpenWebF Claude Code Marketplace

[English](README.md) | [简体中文](README.zh-CN.md)

This repo is a Claude Code plugin marketplace containing the `openwebf` plugin.

## Install

### Local dev (this repo)

1. Start Claude Code in the repo root.
2. Add the marketplace:
   - `/plugin marketplace add ./`
3. Install the plugin:
   - `/plugin install openwebf@openwebf`
4. Start here:
   - `/openwebf:help`

### GitHub marketplace

1. Publish this repo to GitHub.
2. Add the marketplace:
   - `/plugin marketplace add <owner>/<repo>`
3. Install the plugin:
   - `/plugin install openwebf@openwebf`

## Repo layout

- Marketplace manifest: `.claude-plugin/marketplace.json`
- Plugin source: `webf-plugin/`
  - Docs: `webf-plugin/README.md`
  - Release checklist: `webf-plugin/RELEASE.md`

## Maintainers

- Validate manifests:
  - `claude plugin validate .`
  - `claude plugin validate webf-plugin`
- Run doc checks:
  - `python3 webf-plugin/scripts/check-plugin-manifest-globs.py`
  - `python3 webf-plugin/scripts/check-commands-and-agents.py`
  - `python3 webf-plugin/scripts/check-skills.py`

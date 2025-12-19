# Changelog

## Unreleased

- (none)

## 0.3.0

- Breaking: plugin renamed to `webf`; slash commands are now `/webf:*` (previously `/openwebf:*`).
  - Install is now `webf@openwebf` (previously `openwebf@openwebf`).
- Docs: consolidated plugin documentation and cross-links.

## 0.2.0

- Added `help` and `init` entrypoints.
- Improved command UX: argument hints for all commands; more project-aware flows.
- Expanded MCP tooling:
  - `docs_get_page`, `docs_related`, and richer `docs_search` filters.
  - `project_profile` and `recommendations` for repo-aware guidance.
  - `templates_render` for variable substitution.
- Expanded template catalog (20 templates) covering host integration, routing, caching, theming, performance, bridge modules, and hybrid UI.

## 0.1.0

- Initial marketplace + plugin skeleton with offline docs MCP server.

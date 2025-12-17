---
description: Entry point: detect project type and show the right OpenWebF commands/templates to run next.
argument-hint: [path]
allowed-tools: Read, Grep, Glob, mcp__openwebf__project_profile, mcp__openwebf__recommendations, mcp__openwebf__templates_list
---

# OpenWebF Help

Use this as the main entry point for the `openwebf` plugin.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__project_profile` with `{ "cwd": "<dir>" }` and summarize:
   - Type + confidence
   - Top 3 findings (if any)
1. Summarize what the plugin can do (very briefly):
   - WebF app workflow (Vite/React/TS + WebF Go)
   - Flutter host integration (controllers/bundles/routing/theming/caching/perf)
   - Bridge modules + hybrid UI
   - Offline docs search via MCP
1. Based on detected type, present a short ordered list of “start here” commands:
   - Always include `/openwebf:init` and `/openwebf:doctor`
   - Include the top 3 track-specific commands
1. Call `mcp__openwebf__recommendations` with `{ "cwd": "<dir>", "goals": [] }` and show the top recommendations as:
   - `severity`
   - `title`
   - `nextCommands`
   - `templates` (ids only)
1. Call `mcp__openwebf__templates_list` and show available template IDs grouped by category prefix:
   - `host/*`, `routing/*`, `bridge-module/*`, `hybrid-ui/*`, `app/*`, `perf/*`, `security/*`
1. Ask the user one question to route them:
   - “Are you working on the WebF app layer, the Flutter host layer, or both?”

---
description: Development workflow for WebF apps (hot reload, DevTools, logs).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section
---

# WebF App Dev Workflow

Help the user establish an efficient day-to-day workflow for WebF app development.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__docs_search` for “Development Workflow” and “Debugging and Performance”.
1. Provide a concise workflow:
   - Run dev server (Vite)
   - Load in WebF Go
   - Use Chrome DevTools for DOM/console
   - Collect logs via platform-specific instructions when needed
1. Provide troubleshooting checklist:
   - Dev server reachable
   - WebF Go URL correct
   - Caching disabled or cache-busting in dev
   - Performance pitfalls (too many bindings, heavy sync work)

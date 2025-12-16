---
description: Configure and debug WebF caching (modes, headers, clearing, adapters).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__project_profile, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section, mcp__openwebf__templates_get
---

# Caching (WebF)

Help the user configure caching for WebF bundles and debug stale content issues.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
2. Call `mcp__openwebf__project_profile` with `{ "cwd": "<dir>" }` and summarize caching signals/findings.
3. Call `mcp__openwebf__docs_search` for “Caching” and “Cache Management” (prefer code snippets).
2. Ask the target behavior:
   - Cache-first for static assets
   - Network-first for dynamic content
   - Offline-first
3. Recommend:
   - `HttpCacheMode` selection
   - Cache-busting/version strategy
   - How/when to clear caches (`WebF.clearAllCaches`)
4. Cover troubleshooting (headers, stale content, cache size).
5. If the user wants scaffolding, offer `mcp__openwebf__templates_get` with `host/http-cache-mode`.

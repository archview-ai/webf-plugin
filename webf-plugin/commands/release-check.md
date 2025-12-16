---
description: Final release checklist across WebF app + Flutter host (caching, perf, security, store compliance).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, mcp__openwebf__project_profile, mcp__openwebf__recommendations, mcp__openwebf__project_checks, mcp__openwebf__docs_search
---

# Release Check (WebF App + Flutter Host)

Run a final pre-release checklist that spans both layers.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
2. Call `mcp__openwebf__project_profile` and summarize:
   - Type + confidence
   - Top 5 findings to address before release
3. Call `mcp__openwebf__recommendations` with `{ "cwd": "<dir>", "goals": ["release"] }` and highlight any caching/perf/security/store related items.
4. Call `mcp__openwebf__project_checks` and tailor the output to the detected type.
3. Ensure the checklist covers:
   - Caching strategy + cache busting + rollback
   - Performance monitoring (FP/FCP/LCP)
   - Security review (remote content, plugins, sanitization, keys)
   - Store compliance (especially update/interpreter constraints)
4. Provide a short “go/no-go” summary and what to fix next.

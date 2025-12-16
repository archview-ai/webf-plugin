---
description: Detect project type (WebF app / Flutter host / monorepo) and recommend next steps.
argument-hint: [path]
allowed-tools: Read, Grep, Glob, mcp__openwebf__project_profile, mcp__openwebf__recommendations, mcp__openwebf__project_checks, mcp__openwebf__templates_list
---

# OpenWebF Doctor

Diagnose the current repo and recommend what to do next.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
2. Call `mcp__openwebf__project_profile` with `{ "cwd": "<dir>" }`.
3. Summarize:
   - Type + confidence
   - Top evidence/signals (include file paths when present)
   - Top 3 findings (errors/warnings), if any
4. Call `mcp__openwebf__recommendations` with `{ "cwd": "<dir>", "goals": [] }`.
5. Output:
   - Top 3 next actions (commands + template ids), in priority order
   - Top 5 checklist items from `mcp__openwebf__project_checks` for the detected type
6. Ask one routing question:
   - “Do you want to focus on the WebF app layer, the Flutter host layer, or both?”
7. If the user wants changes applied, suggest creating a checkpoint first, then route them to `/openwebf:init` to generate/apply a minimal safe patch.

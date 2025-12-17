---
description: Embed WebF in Flutter layouts safely (constraints, scrollables, viewport sizing).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section
---

# Embedding WebF in Flutter

Help the user embed WebF correctly in the widget tree and avoid layout pitfalls.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__docs_search` for “Embedding WebF in Flutter”.
1. Cover:
   - Full-screen (recommended) vs partial screen usage
   - Constraints and sizing patterns
   - “Inside scrollable” gotchas
   - Viewport sizing considerations for WebF apps
1. If the user shares their layout code, suggest minimal changes to fix constraints issues.

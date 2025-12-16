---
description: Theme WebF with Flutter (automatic sync, overrides, CSS/JS patterns, Tailwind notes).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section, mcp__openwebf__templates_get
---

# Theming (Flutter ↔ WebF)

Ensure the WebF app matches the host app theme correctly and safely.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
2. Call `mcp__openwebf__docs_search` for “Theming” (prefer code snippets).
2. Explain default behavior (automatic theme synchronization) and when to avoid manual overrides.
3. Provide patterns for:
   - CSS `prefers-color-scheme`
   - JS-driven theme toggles
   - React + Tailwind integration notes
4. If the user wants scaffolding, offer relevant templates:
   - `host/theme-sync-materialapp`
   - `app/theming-prefers-color-scheme-css`
   - `app/theming-matchmedia-listener`

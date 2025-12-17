---
description: Search OpenWebF docs offline via MCP and pull relevant sections/snippets.
argument-hint: [query]
allowed-tools: mcp__openwebf__docs_search, mcp__openwebf__docs_get_section, mcp__openwebf__docs_get_page, mcp__openwebf__docs_related
---

# OpenWebF Docs

Search the bundled OpenWebF documentation snapshot (offline-first) and return the most relevant sections.

## Steps

1. Use `$ARGUMENTS` as the query.
   - If empty, ask a clarifying question (what topic, SDK, platform, or error?).
1. Decide whether the user wants “code-only” results:
   - If they asked for snippets/implementation, set `filters.codeOnly=true`.
   - If they specified a language (e.g. Dart/TS/JS), set `filters.lang`.
1. Call `mcp__openwebf__docs_search` with `{ "query": "<query>", "limit": 8, "filters": { ... } }`.
1. Show results as:
   - `titlePath` (e.g. `Add WebF to Flutter > Loading WebF Apps with WebFBundle`)
   - `pageUrl`
   - `snippet`
1. If the user wants details (or if top results are close), call `mcp__openwebf__docs_get_section` for the best 1–3 section ids and summarize:
   - Key takeaways
   - Any code blocks worth applying
1. If a section is promising, call `mcp__openwebf__docs_related` to pull nearby sections (same page neighbors + parent headings).
1. If the user wants full context for a topic, call `mcp__openwebf__docs_get_page` with the result’s `page` and summarize the best headings to read.
1. If this is a “how do I implement X?” question, suggest the best follow-up command and (when relevant) the best template ids to apply.

---
description: Quickstart for WebF app development (Vite + WebF Go).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section
---

# WebF App Quickstart (Vite + WebF Go)

Set up a WebF app project and run it inside WebF Go.

## What to do

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect/create; otherwise use the current working directory.
1. Use `mcp__openwebf__docs_search` for “Developer Guide Getting Started” and “WebF Go” if you need authoritative steps.
1. Create a Vite project (React/TS recommended) and start the dev server.
1. Open WebF Go and load the dev server URL.
1. Confirm you can see:
   - DOM rendered
   - Console logs in DevTools
   - Hot reload loop working

## Output

- A short checklist of commands the user should run (`npm create vite@latest`, `npm install`, `npm run dev`) and where to paste the URL in WebF Go.
- Common pitfalls and fixes (wrong URL, firewall/port, missing devtools connection).

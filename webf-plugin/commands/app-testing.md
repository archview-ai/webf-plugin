---
description: Testing guidance for WebF apps (Vitest + React Testing Library).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section, mcp__openwebf__project_detect, mcp__openwebf__templates_get
---

# WebF App Testing

Provide a testing strategy and example setup for WebF apps.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
2. Call `mcp__openwebf__docs_search` for “Testing” and pull the relevant section(s).
2. Recommend a “testing trophy” approach:
   - Unit tests for business logic
   - Component tests for UI behavior
   - Minimal E2E where needed
3. If the repo is detected as a WebF app (optional: `mcp__openwebf__project_detect`), inspect existing tooling and propose:
   - A `vitest` configuration via `mcp__openwebf__templates_get` (`app/vitest-config`)
   - One example component test via `mcp__openwebf__templates_get` (`app/react-testing-library-example`)
   - One example unit test suited to the user’s codebase

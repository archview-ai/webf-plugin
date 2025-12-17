---
description: Set up hybrid routing with WebFSubView and go_router (and optional React router bridge).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__project_profile, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section, mcp__openwebf__templates_get
---

# Hybrid Routing (WebFSubView + go_router)

Help the user implement hybrid routing between Flutter routes and WebF routes.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__project_profile` with `{ "cwd": "<dir>" }` and summarize `usesGoRouter` + `usesWebFSubView`.
1. Call `mcp__openwebf__docs_search` for “Hybrid Routing” (prefer code snippets).
1. Provide:
   - Recommended `go_router` setup pattern
   - How to map Flutter route paths to WebF route paths
   - How to use sub-views for route-specific layouts
1. If the user wants a scaffold, offer the template from:
   - `mcp__openwebf__templates_get` with `routing/go-router-webfsubview`.

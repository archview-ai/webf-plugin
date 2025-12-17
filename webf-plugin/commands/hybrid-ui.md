---
description: Build hybrid UI components (custom elements backed by Flutter widgets).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section, mcp__openwebf__templates_get
---

# Hybrid UI Components

Build Flutter-backed components that can be used from WebF apps as custom elements.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__docs_search` for “Build Hybrid UI Components”.
1. Cover:
   - Architecture (Custom Element → WidgetElement → Flutter Widget)
   - Binding/codegen workflow
   - Children patterns (single/multiple/slotted)
   - Infinite constraints pitfalls and recommended properties/strategies
1. If user wants scaffolding, offer:
   - `mcp__openwebf__templates_get` with `hybrid-ui/widgetelement`
   - `mcp__openwebf__templates_get` with `hybrid-ui/children-single`
   - `mcp__openwebf__templates_get` with `hybrid-ui/children-multiple`

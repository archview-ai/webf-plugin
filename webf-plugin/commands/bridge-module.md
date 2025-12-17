---
description: Build a WebF bridge module/native plugin (module-codegen, Dart bindings, JS usage).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section, mcp__openwebf__templates_get
---

# Bridge Module / Native Plugin

Create a WebF native plugin via bridge modules.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__docs_search` for “Build Native Plugins” and pull the relevant sections.
1. Explain the high-level flow:
   - JS call → Bridge → Dart Module → Flutter Plugin/Service
1. If the user wants scaffolding:
   - Use `mcp__openwebf__templates_get` with `bridge-module/typescript-module-dts`
   - Use `mcp__openwebf__templates_get` with `bridge-module/dart-webfbasemodule`
   - Use `mcp__openwebf__templates_get` with `bridge-module/module-registration`
   - Use `mcp__openwebf__templates_get` with `bridge-module/module-codegen-commands`
1. Provide best practices:
   - Availability checks
   - Error handling
   - Permissions
   - Keep bindings minimal for performance

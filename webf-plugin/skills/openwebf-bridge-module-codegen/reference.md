# Bridge Module Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Design principles

- Minimal API surface
- Strong typing in `*.module.d.ts`
- Explicit error handling and capability checks
- Versioning strategy (avoid breaking changes silently)

## End-to-end flow

1. Define `my.module.d.ts`
2. Run codegen (`webf module-codegen`)
3. Implement the generated Dart base module
4. Register the module in the Flutter host
5. Call it from JS/TS with a clear usage example

## Common pitfalls

- Mismatched method names/types between TS and Dart
- Forgetting registration step
- High-frequency bridge calls causing performance issues

## Performance guidance

- Batch calls when possible
- Avoid chatty APIs across the bridge

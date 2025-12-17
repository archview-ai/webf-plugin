# Performance Monitoring Playbook (Flutter Host)

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## What to capture

- First paint / first contentful paint signals (as available)
- Largest contentful paint (LCP) approximation/verification
- Document ready / load-like milestones

## Diagnostic workflow

- Start with a reproducible baseline (same device/network conditions).
- Add instrumentation callbacks and log timings.
- Use `dumpLoadingState` to get detailed breakdowns.
- Identify whether bottlenecks are:
  - network
  - bundle parsing/execution
  - rendering/layout
  - bridge/native binding overhead

## Common high-leverage improvements

- Reduce work on critical path
- Use async rendering where supported
- Minimize native binding calls
- Move heavy UI to native/hybrid where appropriate

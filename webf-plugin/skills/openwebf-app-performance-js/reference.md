# JS Performance Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Measurement first

- Prefer production builds for profiling.
- Use DevTools performance profiling where possible.

## In-code instrumentation

- Use `performance.mark()` and `performance.measure()` around expensive operations.
- Log the resulting duration and repeat across devices to compare.

## Best practices (high leverage)

- Leverage async rendering where applicable.
- Minimize native binding calls when bridging is involved.
- Optimize images and assets.
- Use CSS transforms for animations.
- Debounce expensive operations.
- Monitor bundle size and use code splitting.

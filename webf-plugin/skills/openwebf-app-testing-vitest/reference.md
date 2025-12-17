# WebF App Testing Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Setup goals

- Fast feedback (unit + component tests)
- Stable CI behavior
- Minimal configuration surface

## Recommended approach

- Unit tests: pure logic utilities, data transforms, reducers, validation
- Component tests: user-visible behavior (click/type/async)
- Integration: only when multiple pieces must work together

## Template-first scaffolding

When the repo is a Vite/React/TS app, prefer applying:

- `app/vitest-config` for a baseline Vitest setup
- `app/react-testing-library-example` for a working component test pattern

Then tailor:

- jsdom vs happy-dom selection
- test environment config
- mocking strategy for network and bridge APIs

## Common pitfalls

- Over-mocking implementation details instead of behavior
- Flaky async tests (missing `await`/`findBy*`)
- Global state leakage between tests

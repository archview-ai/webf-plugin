# Debugging Playbook (WebF App)

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Baseline workflow

- Confirm the app actually loads the intended URL/build.
- Open DevTools and check:
  - Console: runtime errors, HMR errors
  - Network: failed requests, blocked resources, mixed content
  - Elements: unexpected layout or missing root elements

## Common issues

- Elements not measuring correctly:
  - verify layout constraints and container sizing
  - reduce layout thrash in render loops
- Network requests failing:
  - HTTPS requirements
  - CORS / blocked endpoints
  - wrong base URL in dev

## Debugging tips

- Use descriptive console logs around key lifecycle points.
- Use `debugger` sparingly; prefer logs and breakpoints when possible.
- Inspect component state and props in a small, isolated reproduction.

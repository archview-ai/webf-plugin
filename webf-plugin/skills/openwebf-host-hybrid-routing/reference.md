# Hybrid Routing Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Goals

- Keep Flutter in control of app-level navigation and shell UI.
- Use WebF for web-like screens/content areas where it adds value.

## Recommended structure

- Define a set of Flutter routes that host `WebFSubView`.
- Map each Flutter route to a WebF internal route (or entry path) explicitly.
- Avoid implicit stringly-typed route glue; centralize mapping.

## Verification checklist

- Back navigation is consistent
- Deep links route to the correct Flutter screen and WebF sub-route
- Each route has stable controller/bundle behavior

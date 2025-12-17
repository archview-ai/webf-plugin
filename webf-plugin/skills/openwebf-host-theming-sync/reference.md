# Theming Playbook (Flutter ↔ WebF)

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Strategy

- Prefer the default/automatic synchronization unless you have a strong reason to override.
- Keep a single “source of truth” for theme mode (Flutter or WebF), not both.

## Implementation patterns

- CSS `prefers-color-scheme` for simple auto mode.
- JS theme toggle for user-controlled themes; persist preference.
- Map Flutter theme tokens to CSS variables when designing a design-system bridge.

## Verification checklist

- Theme changes reflect immediately in WebF
- No flicker on startup (avoid late theme application)
- Dark mode assets and contrast are correct

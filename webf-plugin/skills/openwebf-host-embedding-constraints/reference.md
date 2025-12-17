# Embedding WebF in Flutter: Constraints Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## The core rule

WebF needs bounded constraints. Most “infinite size” issues are caused by placing it inside an unconstrained layout (often a scrollable).

## Safe patterns

- Full-screen embedding (simplest and safest)
- Wrap with a widget that provides explicit height/width
- Avoid unbounded constraints from nested scrollables unless you know the layout contract

## Diagnosing common errors

- “RenderBox was not laid out”
- “BoxConstraints forces an infinite height”
- “Vertical viewport was given unbounded height”

For each, find the nearest scrollable/unbounded parent and introduce bounds.

## Verification

- No layout exceptions on first build
- Content viewport matches expected device size
- Scrolling behavior is intentional (either WebF scrolls, or Flutter scrolls, but not both accidentally)

---
node: single_setup
title: "Single Setup Strategy"
primary: true
order: 10
tags: [orientation, setup, single]
---

# Single Setup

## When to Use

Single setup is the preferred approach whenever possible. The block sits on the table once, and all machining completes without repositioning. This gives you:

- **Best accuracy** — no registration error between setups
- **Fastest cycle time** — no flip, re-clamp, re-probe sequence
- **Simplest programming** — one coordinate system, one origin

## Requirements

- [ ] All critical features accessible from above or angled tool approach
- [ ] Sufficient Z-clearance for the tallest feature
- [ ] Flat bottom surface for stable table contact
- [ ] Adequate clamping area that doesn't interfere with toolpaths

## Typical Applications

| Application | Notes |
|------------|-------|
| Flat memorial panels | Lettering, borders, simple relief |
| Single-sided relief carvings | Decorative panels, architectural facades |
| 2.5D profiling | Countertops, sill pieces, copings |
| Top-accessed sculpture | When the "back" side doesn't matter |

## Tips for Maximizing Single-Setup Coverage

1. **Use 5-axis tilting** to access steep walls without flipping
2. **Extend roughing depth** slightly past the table plane for edge features
3. **Index the head** to 45-degree or 90-degree positions for side features
4. **Sacrifice non-critical surfaces** — if the bottom won't be seen, leave it rough

> **Tip:** A single-setup job that takes 8 hours is almost always better than a two-setup job that takes 6 hours of cutting plus 2 hours of setup, flip, probe, and re-alignment.

See also: [[Part Orientation]], [[Workholding]]

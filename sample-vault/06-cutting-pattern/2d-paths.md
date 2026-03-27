---
node: two_d_paths
title: "2D / 2.5D Toolpaths"
primary: true
order: 10
tags: [2d, profiling, pocketing]
---

# 2D / 2.5D Toolpaths

## When to Use

2D and 2.5D paths are for features with constant depth or stepped Z-levels. This includes most lettering, profiling, pocketing, and edge work.

## Common 2D Operations

| Operation | Description | Typical Use |
|-----------|------------|------------|
| Profile | Follow a 2D contour at fixed depth | Cutting shapes, edge finishing |
| Pocket | Clear material inside a boundary | Recessed panels, tray shapes |
| Engrave | V-bit following text paths | Lettering, detail lines |
| Drill | Point-to-point hole drilling | Datum holes, mounting holes |
| Chamfer | Angled edge break | Decorative edges, deburring |

## Lettering Best Practices

- [ ] Use a V-bit angle appropriate for letter size (60 deg for small, 90 deg for large)
- [ ] Set depth based on readability requirements (2-5mm typical)
- [ ] Program a spring pass (repeat at same depth) for clean bottoms
- [ ] Climb cut for cleaner edges on most stone types
- [ ] Reduce feed rate at corners and small radius curves

## Pocketing Strategy

For large pocket areas in stone:

1. **Spiral from outside in** — better chip evacuation
2. **Leave finish allowance** (0.3-0.5mm) on walls
3. **Multiple depth passes** — don't try to cut full depth in one pass
4. **Slow down in corners** — tool engagement increases in corners

> **Tip:** For lettering in dark granite that will be paint-filled, a slightly rough pocket bottom (one pass, no spring pass) actually gives the paint better adhesion than a polished bottom.

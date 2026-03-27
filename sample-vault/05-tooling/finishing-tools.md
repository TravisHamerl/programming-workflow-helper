---
node: finishing_tools
title: "Finishing Tools"
primary: true
order: 10
tags: [finishing, tooling, diamond]
---

# Finishing Tools

## Purpose

Finishing tools produce the final surface quality. They use finer diamond grit, softer bonds, and are run at higher spindle speeds with smaller stepovers. Surface finish is everything at this stage.

## Common Finishing Tools

| Tool | Diameter | Grit | Surface Finish | Best For |
|------|----------|------|---------------|----------|
| Ball nose diamond | 6-20mm | 200-400 | Excellent | 3D contour finishing |
| Flat end diamond | 10-20mm | 200-400 | Good | Flat areas, shallow contours |
| Tapered ball nose | 3-10mm | 200-400 | Excellent | Detail work, tight radii |
| Polishing pad | 50-100mm | 400-3000 | Mirror | Final polish (separate operation) |

## Programming Guidelines

- **Stepover:** 5-15% of tool diameter (smaller = smoother, slower)
- **Depth of cut:** 0.2-1.0mm (light finishing passes)
- **Scallop height:** Target < 0.05mm for polished surfaces
- **Tool path direction:** Parallel to grain when possible

## Surface Finish vs. Stepover

| Stepover (% of diameter) | Visual Result | Cycle Time Impact |
|--------------------------|--------------|-------------------|
| 5% | Near-mirror, minimal hand work | 4x slower |
| 10% | Good finish, light sanding needed | 2x slower |
| 15% | Visible scallops, moderate sanding | Baseline |
| 20% | Rough finish, significant hand work | Faster but defeats purpose |

> **Tip:** The time invested in a fine finishing pass almost always pays for itself by reducing hand polishing. A 10% stepover pass that takes 2 extra hours can save 6 hours of hand polishing on granite.

See also: [[Roughing Tools]], [[Cutting Pattern]]

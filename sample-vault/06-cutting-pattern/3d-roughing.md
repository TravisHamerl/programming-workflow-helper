---
node: three_d_rough
title: "3D Roughing Strategies"
primary: true
order: 10
tags: [3d, roughing, strategy]
---

# 3D Roughing

## Purpose

3D roughing removes the bulk of material to reveal the approximate shape. Speed and material removal rate matter more than surface quality — finishing passes will clean up the surface.

## Roughing Methods

| Method | Description | Best For |
|--------|------------|----------|
| Z-level (waterline) | Horizontal slices at fixed Z steps | Steep walls, general roughing |
| Parallel (raster) | Back-and-forth in one direction | Gentle slopes, large areas |
| Adaptive (trochoidal) | Constant tool engagement paths | Hard materials, tool life |
| Rest milling | Re-rough areas large tool missed | Corners, detail areas |

## Z-Level Roughing Guidelines

- **Step-down:** 2-5mm per level for granite, 3-8mm for limestone
- **Stepover:** 40-60% of tool diameter
- **Leave stock:** 0.5-1.0mm for semi-finish, 0.2-0.5mm for finish
- **Tool:** Largest diameter that fits the geometry

## Parallel Roughing Guidelines

- **Angle:** 0 or 45 degrees (whichever aligns with the geometry)
- **Stepover:** 40-60% of tool diameter
- **Bi-directional:** Zigzag to reduce air cutting time

## Common Roughing Mistakes

1. **Too aggressive first pass** — tool entry shock can chip stone
2. **No rest milling** — corners left unroughed, finish tool has to remove too much
3. **Wrong leave-stock** — too much = slow finishing, too little = finish tool overloaded
4. **No ramp entry** — plunging into stone breaks tools

> **Tip:** Run your roughing program at 80% feed rate for the first layer. Once you confirm the tool, material, and program are behaving, increase to full speed.

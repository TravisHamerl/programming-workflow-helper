---
node: three_d_finish
title: "3D Finishing Strategies"
primary: true
order: 10
tags: [3d, finishing, strategy]
---

# 3D Finishing

## Purpose

3D finishing produces the final surface. The goal is a consistent, smooth surface with minimal scallop height and no visible toolpath patterns.

## Finishing Methods

| Method | Description | Best For |
|--------|------------|----------|
| Parallel (raster) | Straight-line passes | Large, flowing surfaces |
| Scallop (constant cusp) | Even scallop height everywhere | Complex 3D surfaces |
| Pencil | Follows internal corners | Detail cleanup, fillets |
| Flow line | Follows surface UV direction | Organic shapes, sculpture |
| Hybrid | Combines methods per region | Mixed geometry |

## Surface Quality vs. Time

| Stepover | Scallop Height (12mm ball) | Relative Time |
|----------|---------------------------|--------------|
| 0.6mm (5%) | 0.004mm | 4.0x |
| 1.2mm (10%) | 0.015mm | 2.0x |
| 1.8mm (15%) | 0.034mm | 1.3x |
| 2.4mm (20%) | 0.060mm | 1.0x |

## Best Practices

- [ ] Use scallop method on complex geometry (constant visual quality)
- [ ] Use parallel on large flat-ish areas (faster, looks cleaner)
- [ ] Run pencil pass after main finish to clean corners
- [ ] Match finish direction to grain where possible
- [ ] Reduce feed rate on steep areas (tool tip engagement changes)

> **Tip:** On memorial work that will be viewed from a distance (monument, building facade), you can use a larger stepover than you think. From 3 meters away, 0.05mm scallops are invisible. Save the ultra-fine finishing for pieces that will be touched or viewed up close.

See also: [[3D Roughing]], [[Simulate & Verify]]

---
node: cutting_pattern
title: "Feed Rate Reference"
order: 20
tags: [feed-rate, parameters, reference]
---

# Feed Rate Reference

## Quick Reference Table

This table provides starting-point feed rates for common material/tool combinations. Always adjust based on actual cutting conditions.

| Material | Tool Dia | Operation | Feed (mm/min) | RPM | Stepover |
|----------|----------|-----------|--------------|-----|----------|
| Granite | 25mm flat | Roughing | 2000 | 5000 | 50% |
| Granite | 12mm ball | Finishing | 800 | 7000 | 10% |
| Granite | 6mm ball | Detail | 500 | 8000 | 8% |
| Marble | 25mm flat | Roughing | 3000 | 5000 | 50% |
| Marble | 12mm ball | Finishing | 1200 | 7000 | 10% |
| Limestone | 25mm flat | Roughing | 4000 | 4000 | 60% |
| Limestone | 12mm ball | Finishing | 1500 | 6000 | 12% |
| Sandstone | 25mm flat | Roughing | 1500 | 5000 | 40% |

## Adjustment Factors

| Condition | Adjust Feed | Adjust RPM |
|-----------|------------|-----------|
| New tool | +10-20% | No change |
| Worn tool | -20-30% | No change |
| Deep DOC (>5mm) | -20% | No change |
| Thin wall (<10mm) | -30% | -10% |
| Interrupted cut | -15% | No change |
| Hard vein in stone | -20-40% | No change |

## Calculating Surface Speed

`Surface Speed (m/min) = (π × Diameter × RPM) / 1000`

For diamond tools on stone, target surface speeds:
- **Roughing:** 15-25 m/s
- **Finishing:** 20-35 m/s

> **Tip:** Your ears are the best feed rate sensor. A smooth, consistent cutting sound means good parameters. A screaming or chattering sound means something is wrong — too fast, too deep, or worn tool.

---
node: cutting_pattern
title: "Cutting Pattern Overview"
primary: true
order: 10
tags: [cutting-pattern, strategy]
---

# Cutting Pattern

## The Final Pillar

Cutting pattern is where all previous decisions come together into actual toolpath code. Your orientation, workholding, and tooling choices constrain what patterns are possible — and the pattern you choose determines the final quality and cycle time.

## Pattern Categories

1. **[[2D / 2.5D Paths]]** — Flat profiling, pocketing, lettering. Z-level operations.
2. **[[3D Roughing]]** — Bulk material removal following 3D surfaces.
3. **[[3D Finishing]]** — Final surface passes on 3D geometry.
4. **[[5-Axis Paths]]** — Simultaneous multi-axis tool orientation.

## Key Parameters (All Patterns)

| Parameter | What It Controls | Typical Range |
|-----------|-----------------|---------------|
| Feed rate | Table speed (mm/min) | 500-5000 |
| Spindle speed | Tool rotation (RPM) | 3000-8000 |
| Stepover | Distance between passes | 5-60% of tool dia |
| Depth of cut | Material per pass | 0.2-10mm |
| Cutting direction | Climb vs. conventional | Usually climb |

## Decision Flow

1. What geometry are you cutting? (flat, 3D surface, full 3D)
2. Is this roughing or finishing?
3. What tool are you using? (determines max stepover, DOC, feed)
4. What surface quality do you need? (determines stepover, feed)
5. What's the cycle time target? (trade quality for speed)

> **Tip:** Always simulate your toolpath before running it on the machine. Even experienced programmers make errors that simulation catches — collision with clamps, air cutting over voids, gouges from retract moves.

See also: [[Tooling Selection]], [[Simulate & Verify]]

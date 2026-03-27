---
node: five_axis_paths
title: "5-Axis Toolpaths"
primary: true
order: 10
tags: [five-axis, toolpaths, advanced]
---

# 5-Axis Toolpaths

## Overview

5-axis toolpaths orient the tool relative to the surface normal, allowing cuts that are impossible in 3-axis. The tool can tilt and rotate to reach undercuts, maintain optimal cutting geometry on steep walls, and avoid collisions.

## 5-Axis Modes

| Mode | Tool Orientation | Complexity | Use Case |
|------|-----------------|-----------|----------|
| Indexed (3+2) | Fixed tilt, then 3-axis cut | Low | Side features, angled faces |
| Positional | Tilt varies per region | Medium | Multiple steep faces |
| Simultaneous | Continuous tilt adjustment | High | Sculpture, flowing surfaces |
| Swarf | Side of tool along wall | Medium | Ruled surfaces, moldings |

## When to Use Each Mode

- **Indexed:** When you need to access a face at a specific angle. Program as 3-axis at a tilted plane.
- **Positional:** Multiple areas at different angles. Tool repositions between zones.
- **Simultaneous:** Tool normal follows surface normal continuously. Best finish on compound curves.
- **Swarf:** Side-cutting along a ruled surface. Excellent for architectural moldings.

## 5-Axis Safety Checklist

- [ ] Full collision simulation completed (tool, holder, spindle head, table)
- [ ] Axis limits verified (A/B/C travel within machine range)
- [ ] Singularity zones identified and avoided
- [ ] Retract moves checked for clearance at all orientations
- [ ] Feed rate verified (effective tip speed changes with tilt)

## Common Issues

1. **Tool length too short** — at tilt angles, effective reach decreases
2. **Spindle head collision** — the head is larger than the tool; check clearance
3. **Axis reversal marks** — visible lines where rotary axes reverse direction
4. **Post-processor errors** — always verify G-code output for 5-axis

> **Tip:** Start with indexed 5-axis operations and only move to simultaneous when indexed can't achieve the geometry you need. Simultaneous 5-axis is powerful but much harder to verify and debug.

See also: [[5-Axis Reorient]], [[Simulate & Verify]]

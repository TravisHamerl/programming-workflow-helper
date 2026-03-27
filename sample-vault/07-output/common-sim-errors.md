---
node: simulate
title: "Common Simulation Errors"
order: 20
tags: [simulation, troubleshooting, errors]
---

# Common Simulation Errors

## Error Categories

### Collision Errors

| Error | Cause | Fix |
|-------|-------|-----|
| Tool holder hits clamp | Clamp too close to toolpath | Move clamp or add avoidance region |
| Spindle head hits block | Insufficient Z clearance | Reduce block height or use longer tool |
| Tool hits fixture | Fixture extends into cut zone | Redesign fixture or add clearance |
| Rapid move collision | Safe Z too low | Increase retract height |

### Geometry Errors

| Error | Cause | Fix |
|-------|-------|-----|
| Gouge on flat surface | Wrong tool offset | Verify tool diameter in tool table |
| Ridge between operations | Stock allowance mismatch | Match leave-stock between roughing and finishing |
| Undercut not reached | Tool too short or can't tilt enough | Use longer tool or add 5-axis operation |
| Corner not cleaned | Tool too large for corner radius | Add rest-milling pass with smaller tool |

### Motion Errors

| Error | Cause | Fix |
|-------|-------|-----|
| Excessive cycle time | Too much air cutting | Optimize toolpath boundaries |
| Jerky motion | Too many short segments | Increase tolerance or smooth toolpath |
| Feed rate spike | Post-processor error | Check post output, limit max feed |

## Reiteration Triggers

When simulation reveals these issues, you may need to go back to earlier steps:

- **Toolpath issue** → revisit [[Cutting Pattern]] — change strategy, stepover, or approach
- **Tool reach issue** → revisit [[Tooling Selection]] — different tool length or type
- **Access problem** → revisit [[Part Orientation]] — reorient for better access

> **Tip:** Keep a log of simulation failures. Over time, patterns emerge — the same mistakes tend to repeat, and your log helps you catch them during programming instead of during simulation.

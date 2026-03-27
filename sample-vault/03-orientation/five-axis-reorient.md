---
node: five_axis
title: "5-Axis Reorientation"
primary: true
order: 10
tags: [five-axis, orientation, advanced]
---

# 5-Axis Reorientation

## Concept

Instead of physically flipping the stone block, use the machine's 5-axis head to tilt and rotate the tool to reach features on multiple faces. The block stays clamped in one position throughout.

## Advantages

- **Zero registration error** — single setup, one coordinate system
- **Access undercuts** — tool can approach from angles impossible in 3-axis
- **Reduce setup time** — no flip, re-clamp, re-probe cycle

## Limitations

- [ ] Head clearance may limit tilt angle near clamps
- [ ] Spindle length limits depth reach at high angles
- [ ] Some machines have limited C-axis range
- [ ] Post-processor must handle simultaneous 5-axis correctly

## Common Applications

| Application | Typical Tilt Angles | Notes |
|------------|-------------------|-------|
| Steep wall finishing | 30-60 degrees | Better surface finish than 3-axis |
| Side feature access | 90 degrees (index) | Lettering on block edges |
| Undercut carving | 100-130 degrees | Requires careful collision checking |
| Full sculpture | Continuous 5-axis | Maximum flexibility, highest risk |

## Safety Checklist

- [ ] Collision simulation completed before running
- [ ] Maximum tool extension verified for all tilt angles
- [ ] Coolant nozzles repositioned for angled cutting
- [ ] Feed rate reduced for high-angle approaches (reduced rigidity)

> **Tip:** Start with indexed 5-axis (head tilts to a fixed angle, then cuts in 3-axis) before attempting simultaneous 5-axis. Indexed is simpler to verify and almost as capable for most stone work.

See also: [[Part Orientation]], [[Cutting Pattern]]

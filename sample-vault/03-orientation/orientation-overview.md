---
node: orientation
title: "Part Orientation Overview"
primary: true
order: 10
tags: [orientation, setup]
---

# Part Orientation

## The First Big Decision

Part orientation determines how the stone block sits on the machine table. This single decision cascades through every downstream choice — workholding, tool access, number of setups, and cutting strategy.

## Decision Factors

| Factor | Question | Impact |
|--------|----------|--------|
| Grain direction | Which way does the rift run? | Finish quality, chipping risk |
| Feature access | Can the tool reach all features? | Number of setups needed |
| Clamping surfaces | Where can you hold the block? | Workholding options |
| Material waste | Which orientation minimizes scrap? | Block cost |
| Setup count | Can you do it in one setup? | Time, accuracy |

## Three Orientation Strategies

1. **[[Single Setup]]** — Block sits flat, all features accessible from above/sides. The simplest and most accurate approach.
2. **[[Multi-Setup]]** — Block must be flipped or rotated between operations. Requires registration strategy.
3. **[[5-Axis Reorient]]** — Use 5-axis head tilt instead of physical repositioning. Maximum flexibility, highest complexity.

## General Rules

- [ ] Orient the longest dimension along the machine X-axis
- [ ] Place critical features facing up (best tool access)
- [ ] Align grain direction with primary finish passes
- [ ] Ensure clamp clearance for the largest tool
- [ ] Verify Z-height clearance with spindle head

> **Tip:** When choosing between orientations, prioritize the one that gives the best access to the most detailed features. Rough surfaces on hidden faces are acceptable; rough surfaces on the display face are not.

See also: [[Workholding]], [[Tooling Selection]]

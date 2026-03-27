---
node: multi_setup
title: "Multi-Setup Strategy"
primary: true
order: 10
tags: [orientation, setup, multi]
---

# Multi-Setup

## When to Use

Multi-setup is required when features exist on multiple faces of the block that can't all be reached in a single orientation. Common scenarios:

- Sculpture in the round (features on all sides)
- Architectural pieces with two finished faces
- Through-cut features (letters or openings that go all the way through)

## Registration Methods

| Method | Accuracy | Complexity | Best For |
|--------|----------|------------|----------|
| Datum pins | +/- 0.1mm | Medium | Flip jobs, architectural |
| Touch probe | +/- 0.05mm | High | Precision sculpture |
| Visual alignment | +/- 1mm | Low | Decorative, non-critical |
| Fixture plate | +/- 0.02mm | High | Repeat production |

## Multi-Setup Checklist

- [ ] Registration strategy chosen before first setup begins
- [ ] Reference features programmed in first setup (dowel holes, flats, scribe lines)
- [ ] Flip sequence planned (which face is machined in which order)
- [ ] Coordinate systems defined for each setup
- [ ] Rough stock left on registration surfaces until final setup

> **Tip:** Always rough all setups before finishing any setup. This way, if a registration error is discovered, you can re-rough and recover. Once you've finished a surface, any misalignment on the flip is permanent.

See also: [[Part Orientation]], [[Workholding]]

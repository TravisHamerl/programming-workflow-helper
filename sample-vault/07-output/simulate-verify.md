---
node: simulate
title: "Simulate & Verify"
primary: true
order: 10
tags: [simulation, verification, safety]
---

# Simulate & Verify

## Why Simulate

Running a toolpath on the machine without simulation is gambling with expensive material, tooling, and the machine itself. Simulation catches errors that are invisible in the toolpath preview.

## What to Check

### Collision Detection

- [ ] Tool body clears all clamps and fixtures
- [ ] Tool holder clears all geometry at all positions
- [ ] Spindle head clears all high features and clamps
- [ ] Retract moves don't collide with anything
- [ ] Rapid moves stay above safe Z-height

### Material Verification

- [ ] No gouges (tool cutting deeper than intended)
- [ ] No remaining excess stock (uncut areas)
- [ ] Transitions between operations are smooth (no ridges)
- [ ] Edge conditions are clean (no over-cuts past boundary)

### Motion Verification

- [ ] No excessive air cutting (tool traveling through empty space)
- [ ] Entry/exit moves are smooth (no plunging)
- [ ] Feed rate changes are in safe ranges
- [ ] Total cycle time is reasonable for the job

## Common Simulation Catches

| Issue | What Happens on Machine | How Simulation Shows It |
|-------|------------------------|------------------------|
| Clamp collision | Broken tool, damaged clamp | Red collision highlight |
| Gouge | Surface defect, scrap job | Below-tolerance indicator |
| Air cutting | Wasted time | Tool moving through empty space |
| Wrong tool offset | Wrong dimensions, scrap | Comparison overlay shows error |
| Missing retract | Crash during rapid move | Red collision on rapid |

## After Simulation

If simulation is clean:

1. Generate G-code (post-process)
2. Review the first 50 lines of G-code for header sanity
3. Load to machine controller
4. Run with rapid override at 25% for first piece

> **Tip:** Run the simulation at least twice — once looking at the overall motion and once zoomed in on the most complex area. Errors hide in corners and transitions that look fine at the overview zoom level.

See also: [[Generate G-code]], [[Cutting Pattern]]

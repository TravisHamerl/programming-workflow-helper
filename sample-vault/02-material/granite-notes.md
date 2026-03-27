---
node: material_check
title: "Granite Programming Notes"
order: 20
tags: [granite, material]
---

# Granite Programming Notes

## General Properties

Granite is the hardest common stone you'll encounter. It's crystalline, abrasive, and unforgiving of programming mistakes. However, it produces stunning results when machined correctly — crisp edges, high polish, and excellent durability.

## Feed Rate Guidelines

| Operation | Feed Rate (mm/min) | Spindle (RPM) | Notes |
|-----------|-------------------|---------------|-------|
| Roughing (flat) | 2000-3000 | 4000-6000 | Aggressive material removal |
| Roughing (3D) | 1500-2500 | 4000-6000 | Reduce on steep walls |
| Semi-finish | 1000-2000 | 5000-7000 | Consistent stepover critical |
| Finish | 500-1200 | 6000-8000 | Surface speed matters most |
| Lettering | 800-1500 | 6000-8000 | Depends on detail size |

## Key Considerations

1. **Tool wear is rapid.** Budget for tool changes mid-job on long runs. A worn diamond tool produces scallops and burns.
2. **Coolant is critical.** Granite generates extreme heat. Insufficient coolant = tool death + thermal cracking.
3. **Chip evacuation matters.** Granite chips are like sandpaper. If they recirculate, they scratch the finished surface.
4. **Exit strategy.** Tools tend to chip granite on exit edges. Program lead-outs or reduce feed on exits.

> **Tip:** When in doubt on feed rate, start 20% slower than your estimate and increase after confirming the cut quality. It's cheaper to run slow than to replace a $400 diamond tool.

---
node: roughing_tools
title: "Roughing Tools"
primary: true
order: 10
tags: [roughing, tooling, diamond]
---

# Roughing Tools

## Purpose

Roughing tools remove the bulk of material as quickly as possible, leaving a rough surface for finishing tools to clean up. Efficiency and tool life matter more than surface quality.

## Common Roughing Tools for Stone

| Tool | Diameter | Use Case | Notes |
|------|----------|----------|-------|
| Diamond finger bit | 20-35mm | General roughing, pockets | Most versatile |
| Diamond core drill | 10-50mm | Holes, plunge entry points | Good chip evacuation |
| Diamond end mill | 12-25mm | Profiling, 2.5D features | Better surface than finger |
| Flat segment wheel | 50-100mm | Surface planning | Fast on large flats |

## Programming Guidelines

- **Stepover:** 40-60% of tool diameter for roughing (more = faster, less = smoother)
- **Depth of cut:** 2-10mm per pass depending on material and machine rigidity
- **Entry strategy:** Ramp or helical entry — never plunge straight down into stone
- **Exit strategy:** Program lead-outs to prevent dwell marks at path ends

## Tool Life Expectations

| Material | Tool Life (roughing) | Notes |
|----------|---------------------|-------|
| Granite | 4-8 hours | Hardest on tools |
| Marble | 8-16 hours | Moderate wear |
| Limestone | 12-24 hours | Easy on tools |
| Sandstone | 2-4 hours | Extremely abrasive |

> **Tip:** Don't push a worn roughing tool "just one more pass." A worn tool generates heat instead of cutting, which can cause thermal damage to the stone and destroy the tool completely. Change it early.

See also: [[Finishing Tools]], [[Tooling Selection]]

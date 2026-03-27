---
node: material_check
title: "Material Identification"
primary: true
order: 10
tags: [material, stone]
---

# Material Identification

## Why Material Matters

Every stone type machines differently. Feed rates, tool selection, coolant strategy, and even workholding choices all depend on knowing exactly what material you're cutting.
![[Screenshot 2026-03-14 150936.png]]
## Common Stone Types

| Material | Hardness (Mohs) | Characteristics | Key Concerns |
|----------|-----------------|-----------------|--------------|
| Granite | 6-7 | Very hard, abrasive, crystalline | High tool wear, needs diamond tooling |
| Marble | 3-4 | Medium, can polish beautifully | Chips on exits, sensitive to heat |
| Limestone | 3-4 | Soft, porous, consistent | Dust buildup, clogging |
| Sandstone | 6-7 | Abrasive, variable density | Extreme tool wear, inconsistent |
| Slate | 3-4 | Layered, splits along planes | Delamination risk |
| Soapstone | 1-2 | Very soft, easy to carve | Gummy, clogs tools |

## Identification Checklist

- [ ] Visual inspection (color, grain, veining pattern)
- [ ] Hardness test (scratch test with known reference)
- [ ] Density check (weight vs. dimensions)
- [ ] Moisture content assessed
- [ ] Supplier documentation reviewed
- [ ] Previous machining history checked (if available)

## Impact on Programming

Material identification directly affects your choices at every downstream step:

- **Orientation:** Grain direction relative to critical features
- **Workholding:** Clamping force limits (soft stone crushes easily)
- **Tooling:** Diamond grade, bond type, segment height
- **Cutting Pattern:** Feed rates, stepovers, depth of cut

> **Tip:** If you receive an unlabeled block, always do a test cut on a corner before committing to your full program. A 30-second test cut tells you more than 30 minutes of guessing.

See also: [[Part Orientation]], [[Tooling Selection]]![[Screenshot 2026-03-16 090841.png]]
---
node: material_check
title: "Limestone Programming Notes"
order: 30
tags: [limestone, material]
---

# Limestone Programming Notes

## General Properties

Limestone is one of the more forgiving stones to machine. It's relatively soft, consistent in density, and produces clean cuts. The main challenges are dust management and the tendency for the soft material to clog tool flutes.

## Feed Rate Guidelines

| Operation | Feed Rate (mm/min) | Spindle (RPM) | Notes |
|-----------|-------------------|---------------|-------|
| Roughing | 3000-5000 | 3000-5000 | Can be aggressive |
| Semi-finish | 2000-3500 | 4000-6000 | Moderate stepover |
| Finish | 1000-2000 | 5000-7000 | Good surface quality achievable |
| Lettering | 1500-2500 | 5000-7000 | Crisp edges, low chipping |

## Key Considerations

1. **Dust management.** Limestone produces fine powder that clogs air filters and coats everything. Ensure coolant flow is adequate to suppress dust.
2. **Porosity varies.** Some limestone is dense and uniform; some has voids and fossils. Inspect the block before programming.
3. **Fossil inclusions.** Hard fossil patches in soft limestone can deflect tools. Reduce feed rate if you know the block contains fossils.
4. **Staining risk.** Coolant additives and handling oils can stain limestone permanently. Use clean coolant and handle with gloves.

> **Tip:** Limestone is excellent for test-cutting new toolpath strategies. Its low cost and easy machinability let you validate programs before running expensive granite.

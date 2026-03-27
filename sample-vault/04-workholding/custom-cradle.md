---
node: custom_cradle
title: "Custom Cradle"
primary: true
order: 10
tags: [cradle, fixture, workholding]
---

# Custom Cradle

## When to Use

A custom cradle is a purpose-built fixture that holds a specific stone shape securely. Worth building when:

- You have multiple identical pieces to machine (production run)
- The stone geometry is too irregular for any standard method
- You need repeatable positioning for multi-setup work
- The piece is very valuable and can't risk slipping

## Construction Methods

| Material | Cost | Durability | Build Time |
|----------|------|-----------|-----------|
| Foam (machined) | Low | Single-use | 1-2 hours |
| MDF (machined) | Low | 5-10 uses | 2-4 hours |
| Plywood (layered) | Low | 10-20 uses | 3-5 hours |
| Aluminum | High | Permanent | 4-8 hours |
| 3D printed | Medium | 5-15 uses | 3-8 hours |

## Design Principles

1. **Conform to the stone shape** — support at least 60% of the bottom surface
2. **Include clamping features** — bolt holes, T-slot access, strap slots
3. **Allow coolant drainage** — channels to prevent pooling
4. **Add locating features** — pins or walls for repeatable placement

## CNC-Machined Foam Cradle

The fastest approach for one-off pieces:

1. 3D scan or model the stone's bottom surface
2. Invert the surface as a pocket toolpath
3. Cut the pocket into rigid foam on the CNC
4. Nest the stone into the foam, clamp the foam to the table

> **Tip:** Machine the cradle on the same CNC that will cut the stone. This guarantees the coordinate system alignment between the cradle and your stone program.

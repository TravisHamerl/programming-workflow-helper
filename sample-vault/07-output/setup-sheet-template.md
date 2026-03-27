---
node: program_output
title: "Setup Sheet Template"
order: 20
tags: [setup-sheet, documentation, output]
---

# Setup Sheet Template

## What to Include

A setup sheet documents everything the machine operator needs to run the job. It should be clear enough that someone who didn't program the job can set up and run it successfully.

## Setup Sheet Checklist

### Job Information

- [ ] Job name / order number
- [ ] Customer name
- [ ] Material type and block dimensions
- [ ] Date programmed
- [ ] Programmer name

### Machine Setup

- [ ] Machine name / number
- [ ] Work offset (G54, G55, etc.)
- [ ] Origin location (corner, center, etc.) with sketch
- [ ] Workholding method and clamp positions
- [ ] Block orientation diagram

### Tool List

| Station | Tool Description | Diameter | Length | Notes |
|---------|-----------------|----------|--------|-------|
| T1 | 25mm diamond flat | 25mm | 80mm | Roughing |
| T2 | 12mm diamond ball | 12mm | 60mm | Finishing |
| T3 | 60-deg V-bit | 6mm tip | 50mm | Lettering |

### Program Information

- [ ] Program filename(s) and run order
- [ ] Estimated cycle time per program
- [ ] Total estimated run time
- [ ] Special instructions (pause points, tool check intervals)

### Safety Notes

- [ ] Required PPE beyond standard
- [ ] Coolant requirements
- [ ] Known hazards specific to this job

> **Tip:** Take a photo of the completed setup on the machine and attach it to the setup sheet. Next time this job repeats (and stone jobs often repeat), the photo eliminates all ambiguity about positioning and clamping.

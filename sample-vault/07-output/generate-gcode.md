---
node: program_output
title: "Generate G-code"
primary: true
order: 10
tags: [gcode, output, post]
---

# Generate G-code

## Post-Processing

Post-processing converts the CAM system's internal toolpath data into machine-specific G-code. Each machine has its own post-processor that handles:

- Coordinate system format (G54-G59, work offsets)
- Axis naming conventions (A, B, C for rotary axes)
- Tool change sequence (M6, tool number format)
- Coolant control (M7/M8/M9)
- Spindle commands (M3/M4/M5, S-word format)

## G-code Review Checklist

Before sending code to the machine, review:

- [ ] Correct post-processor selected for target machine
- [ ] Tool numbers match the machine's tool magazine
- [ ] Work offset is correct (G54, G55, etc.)
- [ ] Safe Z-height is above all clamps and fixtures
- [ ] Coolant on/off commands are present
- [ ] Program end returns to safe position (home or park)
- [ ] No unexpected M-codes or G-codes in the output

## File Management

| Practice | Why |
|----------|-----|
| Include job name in filename | Easy identification |
| Add date to filename | Version tracking |
| Save to network drive | Backup, accessible from machine |
| Keep CAM source file | Can regenerate G-code if needed |
| Archive completed jobs | Reference for repeat orders |

## First Run Protocol

1. Load program to machine controller
2. Set rapid override to 25%
3. Set feed override to 80%
4. Stand at the E-stop during first tool engagement
5. Watch and listen for the first 30 seconds
6. If everything looks and sounds good, increase to normal speeds
7. Monitor periodically throughout the run

> **Tip:** Always run the first piece of a new program with your hand near the feed hold button. It's much easier to pause and inspect than to recover from a crash. Once the first piece is verified, you can relax on subsequent runs.

See also: [[Simulate & Verify]]

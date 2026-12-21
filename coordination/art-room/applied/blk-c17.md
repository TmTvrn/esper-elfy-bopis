# c17 Lift level changes (model.mjs)
Shots in blk-c17/: top row before, bottom row after; columns are level 0, 1, 2. W (x -14 looking at x -20.6), E, N (z 41 looking at z 48.6) lifts, standing 1.65 m and cart 1.03 m.
- Found: every lift exit read only "PL-W0 / PL-W1" on all three levels; no floor ID and no way back down. N lifts showed no plate at all from the south.
- Changed (model.mjs lift block, PL-* only): two plates above each door at y+4.25 (floor ID, per-level colour: S0 GROUND/STATION, L1 LOOP, A2 ATTIC) and y+3.68 (return cue: up to Loop 1/Attic 2; Ground is S0). W/E on the plaza face (x -20.5 / 20.5), N on the south face (z 48.48).
- Left: signs.mjs (claimed by c15) court maps already list LIFTS fingers; the E lift cart view is partly hidden by a pillar at x 14 (camera choice, not a defect). Freight lifts untouched.

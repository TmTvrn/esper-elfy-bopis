# C13 train walk (blk-c13)

Stop 1, arrival arch to RAIL: rider eye (track y + 1.1) and platform eye. The RAIL pad (x 62-68, y 0) and the car flanks and roofs are the same tan, with a 0.35 m step between them and no edge marking (stop1-rail-platform).
Stop 2, up to SKY (y 6) and TREE / Orchard (y 12, highest): same tan-on-tan pads, dark and unmarked at night (stop2-sky-aerial, stop2-tree-platform, stop2-tree-night).

Fix (art-landscape.mjs, group Site, block 0): a 0.34 m dark safety band along the track-side edge of each platform (RAIL x 67.66-68, SKY z 87.66-88, TREE z 57.66-58), inside the existing pad footprints, with lit amber studs every 1.4 m. Track and pads untouched.

Handoff (model.mjs, claimed by c17, not edited):
- Station cars (model.mjs ~line 218) are solid 6.2 x 2.7 x 3.3 boxes with windows only painted on the outer faces: a seated rider (floor + 1.1 m) is inside the block (blank tan view) and the cars have no door openings. Add door gaps in the platform-side windows and an open interior.
- Orchard canopy posts (model.mjs ~line 185, x = -16..16 step 4, z 55.6) stand on the platform at x = 0 and +-4; the x = 0 post is directly in front of the middle car. Shift the posts to the car joints (x = +-3.5, +-10.5) or to the rear edge (z 54).
- Rider-eye note: the loop beam is clear of the 2.75 m envelope everywhere I sampled; no low beams found between the arch (z -22, y 5.7) and TREE.

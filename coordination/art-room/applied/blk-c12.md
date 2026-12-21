# blk-c12 · Spring ramp walk (task C12)

Walked the Spring helix (model.mjs spring(), r 11.1..13.9 about (0,28), 20 half-turns to y 12) up and down at 1.03 m and 1.65 m eye, custom views every ~18 m along the centreline.

Found: no rail intersections, low soffits or blind merges on the ramp itself. The one dominant problem is the inner handrail: a lit saturated orange (C[6]) cylinder 1.05 m above the deck, which is cart eye height. Both directions it is a bright orange slash across the whole inner half of the view and drowns the signs and the Seed court behind it. The outer rail is a calm beige.

Fix: art-volcano.mjs (end of build) adds a beige (#ecd1a5, unlit) sleeve r .052 over the same chord samples (from ctx.helix, r 11.17, +1.05 m). Footprint, slope and rail height unchanged.
Known cost: the orange rail glowed at night; the sleeve is dark at night like the outer rail.
Handoff for model.mjs owner: change beam(h,q,.045,C[6],true) to C[3], unlit, in spring() and delete the sleeve block.

Shots: applied/blk-c12/stop{1-up,2-down}-{cart,stand}-{day,night}-{before,after}.jpg

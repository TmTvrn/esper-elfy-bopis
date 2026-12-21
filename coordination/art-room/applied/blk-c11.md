# blk-c11: main entrance threshold (rotation 2)

Stop 1 (outside, doors) and stop 2 (first steps inside) from standing (1.65 m) and cart (1.0 m). The Tidekeeper glints stay hidden behind the lintel until about z 12 (first clear ray), so the reveal point is unchanged.

Problem: the lintel over "The sixth berth" (plan z 8.6, x +/-3, y 2.85 to 5.5) was a blank mauve slab above a small sign, which made the doorway read as unfinished from outside and from the first steps.

Fix (art-logos.mjs, group shell0, thin lit trim only): brass frame around the lintel face, quiet panel with a violet spring drop in two ripple rings, and a 2.5 cm brass sill across the portal at z 0.9. No walls, colliders or the Tidekeeper moved.

Handoff: art-art3.mjs lines 542-543 and 710-711 call ctx.sign with the colours after the angle slot (`...,bg,fg,PI`), so the rotation is a string and the planes have a NaN matrix (Riftwick, Rocks Crystals Minerals, two Rotten Glitch plates). They make study.eyeTest and proof.mjs report art30/mesh@NaN as a blocker at z 13.65 ("Reveal failed"). Change to `...,bg,PI,fg` (and `bg,0,fg`).

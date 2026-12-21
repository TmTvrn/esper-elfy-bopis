# prevNremodel: N49 Soft Apocalypse blocks, N50 Archways roller pod, F5 Pop Ops Rock Drop (geometry remodels, preview)

No image is printed and no payload is added: all three are flat-colour primitive remodels in existing displays, same footprints, no new fixtures.

| Item | Module / coordinates | Change | Shots (applied/prevNremodel/) |
|---|---|---|---|
| N49 Soft Apocalypse (#333) | art-cloud.mjs, Cloud Room plinth x -30.75..-27.65, z 31.1..32.1 | Level row of four separate chamfered charcoal felt cubes, 0.70 m with 0.10 m gaps (3.1 m). Swept cushion letters: orange S with black star, violet O with lime drip and lump, cobalt F (long top bar, shorter middle bar, empty lower right, slashed vents), red T with stitched round patch and ribs. Felt cones at corners, count/size/lean/tone vary per cube (cube 2 and 4 each lose one). Removed: base "Apocalypse" sign, the loose play cubes on the mat (no fifth cube), grey rubber spires. Added a soft night key light on the row. | soft-*, softside-* |
| N50 Archways pod (#294) | art-toys3.mjs, ARCH display (17.4, 3.1, level 2), 0.9 x 0.6 m | Tall egg-like orange dome on a low belly, lit amber seam, slim brass monocular, bulb antenna on a springy stalk, THREE ribbed plum wheels (1 front, 2 rear, per #294) on brass struts, belly clear of the moss, turned about 49 deg toward the viewer. | roller-*, rollerwide-* |
| F5 Rock Drop (#307) | art-toys3.mjs, ROCK display (32.95, 79.1), same plinth and backboard | One downhill translucent-orange chute on an X-braced trestle, one grey boulder with inset lime star between the rails (rail gap 0.156 m, boulder 0.19 m across, so it fits), lime scoop cup raised about 0.2 m off the base, grey seesaw lever on a lime fulcrum, red accordion mast with a smiling lime star, lime base with chevron stripes. Crystal spray and star port removed. A4 copy in art-vehicles.mjs untouched. | rock-before-*, rock-after-down-*, rock-after-raised-* |

Star raised: in art-toys3.mjs set `const STAR_UP=true` (search "STAR_UP"); the committed default is false (down). Raised seesaws the lever, tips the cup and extends the accordion. Chute end sits 0.07 m above the cup rim in the down state, which keeps clearance for the lever stroke.

Cameras: cart eye 1.03 m. Checks: build ok, deckcheck 0 errors, verify.py ok.

Known roughness: faceted shells (low poly), the roller's third wheel is partly hidden from the front-left view, and the cup tip is shown only by the raised toggle (no animation). The chute's translucency is a lit light-orange, not real transparency.

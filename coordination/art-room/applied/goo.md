# Art Room seat "goo" (Goo Sluice, S3)

Module: `docs/plans/park/spring-arcade/art-goo.mjs` (groups `goo0`, `night0`). Nothing else was edited. Coordinates below are plan metres (x, height, z north). The Goo Sluice is built in `theatre.mjs` at plan (-34, 0, 18), so sluice-local x/z + (-34, +18) = plan. The module authors in sluice-local metres and converts, so it lines up with the green tank.

Glossy materials are built in the module (a tiny dark cube-map with bright strips, so black stays black and only crests and edges flash). `lit` is used only for small glints (chrome streaks, a few teal slivers, the Galltank tap drips, the Glop's eye pupils).

Shots are in `applied/goo/`: `before-*` and `after-*`, day and `-night`.
- `g0-sluice` is the stock Sluice view.
- `g2-east` is the east bank from the grating.
- `g3-quiver` is Quiver Glop, straight on from the aisle.
- `g5-galltank` is the Galltank pocket.
- `g6-pool-close` is the black trough and pool from the south.

## Studio #12 Quiver Glop: keep (Awesome)
- Already present: only a square cast-wall portrait (`jelly_gardener`) on the S3/I run. No 3D piece.
- Built: a pink jelly comma. The tail climbs out of a hooped wooden bucket and hooks over into a big head with two bulging gloss eyes, pink drips and a small "QUIVER GLOP" stake sign. It sits on the green tank brim, between two green falls so it frames from the aisle.
  - Bucket at plan (-38.35, 1.3 to 1.7, 30.8).
  - Tail and head reach y 3.6, head centre (-38.3, 3.2, 30.45), facing east to the walk.
  - Stake sign at (-37.5, 1.9, 30.8).
- Goo area only: it is the only place it appears.
- Shots: `g3-quiver`.

## Studio #14 Galltank: keep (Awesome), Gloop display toy
- Already present: only a cast-wall portrait (`spout_tortoise`). No 3D piece.
- Built: a copper tortoise tank at toy scale. Four brass legs, riveted belly band, glass dome of green goo with pink bubbles, four taps on the aisle face with lime drips, and a brass neck that elbows west and pours into a glass beaker on the floor. A "GALLTANK" header plate hangs on the east wall behind it.
  - It stands in the 1 m pocket between the S3/W and S3/I shelf runs, at plan (-28.58, 0, 25.97).
  - Footprint is about 0.55 x 0.7, beaker at (-28.8, 0, 26.3).
  - Header at (-28.17, 1.22, 25.97).
  - Cart-height read, no shelf footprint used.
- Shots: `g5-galltank`.

## Studio #80 liquid-chrome black goo: rework
- Verdict: rework. Add a glossy, living black goo beside the green goo in the Goo Sluice, as mood only.
- Already present: the green goo channel (west tank, `theatre.mjs`) and nothing on the east bank floor. The east floor between the grating and the S3 shelf runs was bare.
- The black goo is original to BOPIS. I named it **Nightsilk** (proposed; easy to rename, it appears only on the header plate and in comments). No outside names, characters, marks or likenesses appear anywhere in the code, notes or commit.
- Built, all on the east bank, mirroring the green tank across the grating:
  - **Trough.** A low curbed channel, local x 2.3..3.6 so plan x -31.7..-30.4, z 20.25..33.25. The curb has a chrome lip. The surface is a glossy black slab with overlapping mounds, and teal sheen slivers.
  - **Crest.** One standing wave curls towards the aisle at plan z 25.0 to 25.6, with a chrome streak and a teal sheen.
  - **Plates.** Three steel crossing plates with amber guides, at z 22.3, 27.9 and 31.6, bridge the trough to the S3/W, S3/I and S3/E runs. The clear walk from the trough to the shelf faces is 1.25 m, so the 1.2 m aisle is kept.
  - **Drips.** Six strands weep from the overhead pipe at x -30.55: a sagging lump at the pipe, a thin strand, a teardrop bead, a frozen falling drop and a landing ripple. One long strand reaches the crest.
  - **Pool.** A round glossy sump at the end of the trough, centre (-30.8, 0, 34.3), r about 1.0 inside an iron plinth r 1.12. It has a chrome rim and three chrome swirl arcs. A black standing tongue rises to y 1.65 with a hanging liquid-chrome drop at (-30.3, 0.98, 34.3). The room has no shelf run past z 32.5 here.
  - **Header.** A "NIGHTSILK" plate on two brass posts at the trough head, facing the entrance, at (-31, 0.84, 20.05).
  - **Night.** A teal edge line along the curb in `night0`, nothing else. Day and night both read as glossy black with chrome flashes (see the `-night` shots).
- Shots: `g0-sluice`, `g2-east`, `g6-pool-close`.

## Checks
- `node build.mjs` passes. One load of the page gave no page errors, day and night, in the shots above.
- The pool plinth edge sits at sluice-local x 2.08, only just outside the amber guide strip at 2.018 to 2.076. Nothing in `layout.json` was touched.

## Flags for Steven
1. **Name.** Nightsilk is my invention for the black goo. Say if you want a different original name.
2. **Reading of #80.** I read the note as the black goo only, so there are no tin, lid or label elements. If you wanted a hero tin or display unit for the black goo (a small product-facing piece), it is a separate ask.
3. **Galltank as a toy.** The shelf runs are solid layout items with sign roundels and nothing to stand on, so Galltank stands in the floor pocket between runs instead of on a shelf. If you want it on a run top or a larger hero version, it needs a layout decision.
4. **Quiver Glop bucket.** It sits on the green tank brim. The brim rail partly hides the bucket from low angles, the head and tail read clearly.
5. **Not collidable.** Art meshes block nothing. The trough edge is visual only, and the crossing plates just show where people would step over it.

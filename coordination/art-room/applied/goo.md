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
  - **Pool.** A round glossy sump at the end of the trough, centre (-31.07, 0, 34.3), r 0.76 inside an iron plinth r 0.85 (resized after the cast seat put the Mutation Station display at x -29.0, z 33..36, so the walk between them is 1.22 m). It has a chrome rim and three chrome swirl arcs. A black standing tongue rises to y 1.6 with a hanging liquid-chrome drop at (-30.62, 0.98, 34.3).
  - **Header.** A "NIGHTSILK" plate on two brass posts at the trough head, facing the entrance, at (-31, 0.84, 20.05).
  - **Night.** A teal edge line along the curb in `night0`, nothing else. Day and night both read as glossy black with chrome flashes (see the `-night` shots).
- Shots: `g0-sluice`, `g2-east`, `g6-pool-close`.

## Products #155 Asphalt Jelly: keep (added after Products 148-157)
- Verdict (Products-148-157.md): keep the colourful product and logo. Preserve the transparent case lid, the asphalt-textured base and the yellow clasp. Place it in the goo area.
- Already present: nothing in the scene. The product exists only as stock (`asphalt-jelly`, S6/I, Marble Guild soft courses) in `placement-schedule.tsv`.
- Built (`art-goo.mjs`, same `goo0` group):
  - **Open carry case** on a low plinth in the 1 m pocket between the S3/I and S3/E runs, centre plan (-28.7, 0, 30.0), long axis north-south, about 0.9 x 0.36.
    - Charcoal base with orange and grey aggregate specks, five splat-shaped wells and a yellow clasp on the aisle face at (-28.88, 0.62, 30.0).
    - Clear hinged lid fully raised on the east edge, a translucent panel with a rim (y 0.62 to 1.0).
  - **Gel course** laid flat on the floor in front of the I and E runs, plan x about -29.7, z 26.9 to 32.0. Five connected lobed translucent pads run south to north: violet (-29.55, 27.3), cyan (-29.85, 28.4), lime (-29.55, 29.5), amber (-29.85, 30.6), pink (-29.55, 31.7). Dashed yellow lane markers follow the S bend, and the violet pad's south lip is curled up (peeling). Pads are 3 cm thick and walkable, so the 1.25 m clear walk beside the black goo trough is unaffected.
  - **Logo header** on the east wall at (-28.17, 2.7, 30.0), facing west, 1.5 x 0.88: black asphalt-aggregate "ASPHALT" with yellow stripes over a five-colour "JELLY" (pink, amber, lime, cyan, violet).
- #156 logo and #157 scene are references only. The logo was reused; the scene's children, web page furniture and "AJ" badge were not.
- Clear of the cast seat's pieces (Mutation Station display z 33.0..36.0, Goo Crew stand z 36.5..38.5) and of the Nightsilk pool.
- Shots: `before-aj-a1-course`, `after-aj-a1-course` (and `-night`), `before-aj-a2-case`, `after-aj-a2-case` (and `-night`).
- Flags for Steven:
  - Asphalt Jelly is also scheduled as stock in S6/I (floor course). This is a display piece only, so the stock row is unchanged. The director may want to move the stock or its feature tag into the goo area.
  - The case is empty, as in the reference, with the splats laid out beside it.

## Ledger rows to add (tab-separated; columns as in `ledger.tsv`)
I did not edit `ledger.tsv` (not my file). Copy these into the ledger seat's file.

```
Products	155	Peel-up course	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/asphalt-jelly-splat-course.png		Keep the colorful product and logo. Preserve the transparent case lid, asphalt-textured base and yellow clasp. Place it in the goo area.	keep	Goo area (Asphalt Jelly)	Keep. Placed in the goo area: open carry case with clear raised lid, speckled base and yellow clasp, plus a five-pad gel course on the floor (art-goo.mjs, applied/goo.md).		
Products	156	Asphalt Jelly Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/asphalt-jelly/asphalt-jelly-logo.png		Keep the logo as a supporting reference.	reference-only	Design reference (Asphalt Jelly logo)	Logo reused on the Asphalt Jelly header in the goo area.		
Products	157	Asphalt Jelly Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/asphalt-jelly/asphalt-jelly-scene.png		Keep the scene as a supporting reference.	reference-only	Design reference (Asphalt Jelly scene)	Design reference only. Not placed. No people, web UI or badge reused.		
```

## Checks
- `node build.mjs` passes. One load of the page gave no page errors, day and night, in the shots above.
- The pool plinth edge sits at sluice-local x 2.08, just outside the amber guide strip at 2.018 to 2.076, and its east edge (plan x -30.22) leaves 1.22 m to the cast seat's Mutation Station display. The Asphalt Jelly case (z 29.5..30.5) and course (z to 32.0) end before the display starts at z 33.0. Nothing in `layout.json` was touched.

## Flags for Steven
1. **Name.** Nightsilk is my invention for the black goo. Say if you want a different original name.
2. **Reading of #80.** I read the note as the black goo only, so there are no tin, lid or label elements. If you wanted a hero tin or display unit for the black goo (a small product-facing piece), it is a separate ask.
3. **Galltank as a toy.** The shelf runs are solid layout items with sign roundels and nothing to stand on, so Galltank stands in the floor pocket between runs instead of on a shelf. If you want it on a run top or a larger hero version, it needs a layout decision.
4. **Quiver Glop bucket.** It sits on the green tank brim. The brim rail partly hides the bucket from low angles, the head and tail read clearly.
5. **Not collidable.** Art meshes block nothing. The trough edge is visual only, and the crossing plates just show where people would step over it.

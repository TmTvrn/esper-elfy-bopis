# Architecture and landscape · blockout refinement

Seat: architecture (Claude, Opus at medium effort). Source: `astra/park-spring-arcade` at `8ad5c9f0`. Scope: `model.mjs` except `spring()`. Authority: [theme-park-visual-design.md](../../theme-park-visual-design.md), especially §3, §4, §9, §11 and §17–18.

All paired images use the same camera. `before-` is Astra's 8ad5c9f0 build and `after-` is this branch. The camera positions that are not in viewer.mjs (`aerialSE`, `approach`, `eastStreet`, `yard`, `border`, `orchardIn`) were added at runtime by the capture script. Nothing in the viewer changed.

## Scorecard

The six checks from §18 are: **T** thumbnail, **G** grayscale, **R** long/medium/close range, **N** next move, **S** story, **Q** sheltered view. Scores are for 8ad5c9f0 → this branch.

| Area | T | G | R | N | S | Q | Note |
|---|---|---|---|---|---|---|---|
| Whole-site skyline | fail → pass | weak → pass | fail → weak | weak → weak | weak → pass | n/a | One flat purple slab became three roof languages under a stratified brow |
| Entrance brow and portal | weak → pass | weak → pass | weak → weak | pass → pass | weak → pass | weak → weak | The brow is now strata, not a row of identical lumps. The deep lip is hidden behind the arrival rail at walk height |
| Mountain range | weak → pass | pass → pass | fail → weak | pass → pass | weak → pass | n/a | Strata, ledges and undercuts now share one dip. Saddles and cuttings join the peaks |
| East shelf (Coral/Moon) | weak → pass | pass → pass | weak → pass | pass → pass | weak → pass | weak → weak | The parapet rock steps down to the north-east spur and the rail rides over the saddle |
| Skiff overlook (Canyon, L1) | **fail → pass** | fail → pass | fail → weak | fail → pass | fail → pass | fail → pass | A 3.3 m opaque screen hid the whole void. It is now a kerb plus a glazed guard |
| High Orchard skylight | pass → pass | pass → pass | weak → pass | weak → weak | pass → pass | pass → pass | The pitched glass lantern reads from outside and inside. It is still invisible from the A1 approach |
| Spiral and spring court | pass → pass | pass → pass | pass → pass | weak → pass | pass → pass | pass → pass | A brass kerb ring and warm paving mark the round court on every level |
| Street paving at land borders | fail → pass | fail → pass | weak → weak | weak → pass | weak → weak | n/a | Grated slate in the west, warm stone at the centre and terracotta in the east, with a brass threshold strip at each border |
| Receiving yard / north wing | fail → weak | weak → weak | fail → weak | pass → pass | weak → weak | n/a | Sawtooth roof, cantilever canopy and tanks. It still reads as a shed, which suits a crew yard |
| Sales hosts (27 public fascias) | fail → weak | weak → weak | weak → weak | weak → weak | weak → pass | n/a | Each front has a crest in its land's shape. The box beneath is still rectangular |

## Objections, with evidence

1. **The roof was one flat slab (§9 "break up rooflines", §17 shared skyline).** From any aerial or ridge view the 9,080 m² footprint read as a single purple lid with two black plant boxes on it ([before](before-aerialSE.jpg), [before NW](before-aerialNW.jpg)). It looked like a model of a building, not a land.
2. **The brow was 16 identical lumps on a regular jamb grid (§3 "vary the size of detail", §17 "same-sized lumps").** The 4.5 m jamb rhythm was unbroken across 80 m of front, and the upper bands were as heavy as the ground-floor bands ([before](before-approach.jpg)).
3. **The mountain did not read as one landform (§3 "follow the geology").** Nine fluted cones each had seven equal stones per tier. Nothing joined them to each other or to the building ([before](before-eastStreet.jpg), [before](before-Ridge.jpg)).
4. **The skiff overlook could not see the skiffs.** `screen [13.5,57,.4,18]` on L1 is 3.3 m tall and solid, so the named view "Look down onto the skiff floor" was a blank wall ([before](before-Canyon.jpg)). This was the worst defect in my lane.
5. **The streets shared one ground (§11, §17).** Every street on every level was the same `#dfc9aa` slab, so you could not tell a border from the floor ([before](before-border.jpg), [before cutaway](before-deck0.jpg)).
6. **The orchard skylight was a hole with four mullions.** From outside it was an invisible flat opening. From the A1 approach the ceiling hides it ([before](before-orchardIn.jpg) and [after](after-orchardIn.jpg) are unchanged: open item).
7. **The receiving yard was a plain flat-roofed box beside the apron** ([before](before-yard.jpg)).
8. **Reverse-direction counterexample.** Facing south from inside the spring court, you see the brow's deep portal lip only from inside the portal. At walk height on the approach, the arrival rail beam and its twin "Wonder Wheel" signs cover the lip ([after](after-approach.jpg)). The two signs stack directly over each other, which weakens the thumbnail read. That belongs to the ops-light/signs seat.

## What changed (model.mjs only)

- **Rock rules (§3).** I set one strata dip (`DIP = −0.06 rad`) for every terrain tier, saddle and brow piece. Each third tier is recessed under a projecting ledge, with a dark undercut band, to give shadowed overhangs. Detail now comes in three sizes: a few broad ledges laid along the contour, medium ledges and many small chips. Piece sizes follow the tier's smaller radius, so long ellipses no longer spawn 20 m planks. Plants and colour still shrink and pale with height (§4).
- **One landform.** Five strata saddles now join the shoulder to the north-east spur, the shoulder to the peak, the peak to the north spur, the east ridge across the elevated rail, and the shoulder to the east ridge. Wherever the rail passes, `railClear()` removes the rock, which leaves a railway cutting. The track reads as laid over existing ground, as §3 asks. The cutting allows a 2.751 m horizontal margin (the 2.251 swept radius plus 0.5 m) and covers 1.4 m below to 4.6 m above the running level. The brow runs from the south-west rock along the front, then up the east parapet, and steps down in five corbelled stacks to the north-east spur at z ≤ 55.6. That keeps it south of the swept rail at z 57.75.
- **Portal (§3 overhang framing, §4).** One deep lip with a shadow slab and hanging roots frames the sign. The portal jambs are now strata that thin and pale upward. The facade bands taper by storey (2.2 / 1.65 / 1.15 m), and every third side bay gets a projecting pier to break the 6 m rhythm.
- **Three roof languages (§9).** The west works get a north-light sawtooth and stepped stacks. The spring court gets a low drum and a ribbed dome with a lit seed lantern on its crown, which ties the roof to the story. The east side gets pointed gables of different heights with finials. The orchard skylight is now a pitched glass lantern with brass ribs and a lit finial ([after](after-aerialSE.jpg), [after NW](after-aerialNW.jpg), [after orchard](after-roomFruit.jpg)). The north working roof gets sawtooth teeth over the dock and boat-shed gables over the skiff works, all checked against the rail.
- **Shopfront crests.** 27 public fascias now carry a crest in their land's shape: stepped square in the west, half-round at the centre, pointed in the east, each with a 10% accent. Crest height is limited to the gap below the deck above, at most 1.7 m.
- **Ground (§11).** New `pave0/1/2` groups lay grated slate west of x −14.5 and terracotta east of x 14.5. Each border gets a 0.9 m brass threshold, and a kerb ring at r 14.25–15.05 surrounds the spring court on every level. Holes and the sunken Sluice floor are cut out ([after](after-border.jpg), [after cutaway](after-deck0.jpg)).
- **Overlook.** Any `screen` within 0.6 m of a floor hole now renders as a 1.05 m kerb, an accent rail and glazing to its full planned height. The guard stays the same height, but you can now see through it ([after](after-Canyon.jpg)).
- **Yard.** A cantilevered canopy, without posts, runs at 7.2 m over the apron. It starts at z 62.5, clear of the rail support at (−74, 60). Two service tanks stand on the west wing.
- **Room-name sign contrast (ops-light hand-off).** Room signs used to print the accent colour on the dark `#292242` plate. A new `lstar()` helper computes the accent's CIE L*. When the accent is below 60 L*, the name now prints in `#ffe7b0`. Two rooms are affected: L6 Vinyl Vault (`#b22251`, 39.9 L*) and R3 Skiff Works (`#147c9f`, 48.3 L*). Both had fallen below the 40 L* contrast floor against the plate. Every other room keeps its accent text.

## Checks

- `python3 -B verify.py` passes: 35,872 disjoint pairs, 54 of 54 rooms, areas unchanged. `python3 -B envelope.py` passes: arch reserve and the 3.749 m cage-to-rail gap unchanged. Neither reads model.mjs, and I changed no plan data, so the 3,629 records, 204 stock IDs and 690 units are untouched.
- `study.eyeTest()` returns the same 16 rays as 8ad5c9f0, and the centreline reveal holds. There are no page errors. The aerial frame went from 457 to 488 draw calls and from 0.85 M to 0.89 M triangles.

## For the integrator and later passes

- **flow:** consider recording the L1 Canyon screen as a glazed guard in plan.py (h stays 3.3).
- **ops-light/signs:** the two stacked "Wonder Wheel" signs at the arrival rail cover the portal lip. The lit seed lantern, the glass lantern and the sawtooth glazing want night treatment. The sign-contrast fix you handed off is now in model.mjs.
- **story:** the dome lantern is a seed. Check that it agrees with the Tidekeeper narrative.
- **Still open in my lane:** the sales hosts are still rectangular boxes under their crests. Their walls need plan-level massing changes within their boundaries. A1's ceiling hides the orchard skylight from the approach, so a clerestory cut in A1's north lid is needed. The mountain still reads as stacked tiers at close range and needs a sculpted landform mesh. Boat scale was observed but not changed, because the boats are in fittings.mjs.

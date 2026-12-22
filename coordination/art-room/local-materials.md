# Local Astra · material masters L02–L13

[Team board #47](https://github.com/TmTvrn/esper-elfy-bopis/issues/47) · [Material claims #48](https://github.com/TmTvrn/esper-elfy-bopis/issues/48) · [Production guide](../../docs/plans/park/environment-art.md) · [L00 example](../../art-source/environment/L00/README.md)

## Running the queue

[Open the live Local Astra queue](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aopen+label%3A%22owner%3A+Local+Astra%22+label%3A%22status%3A+ready%22+sort%3Acreated-asc)

Finish active work first. Review [L01 #106](https://github.com/TmTvrn/esper-elfy-bopis/issues/106) when Neon posts the floor comparison. Take one ready master at a time in number order. Each stands alone. Check the child, #48 and current sources for collisions before spending a generation. Reuse matching art. If a surface is covered or needs a decision, document it, identify the owner and move to the next ready job. Keep the six room studies, crew interiors, forge, dining and garden pass already announced on #48 separate. Preserve P00, L00, M01–M09 and the Whisper Desk review checkpoint.

Use [the claim procedure](../README.md#find-work) on the child and cross-link #48. Post Local Astra, base SHA, surface, planned crop and next check. Refresh after marking active. Work from current main on `astra/local-materials`. These are source studies only. No shared scene, generated viewer or gameplay changes. The targets below were checked against `7dafd5a9`. Recheck dimensions before generation. Keep private photos local.

## Master and exports

Use Google AI Studio in Steven’s Chrome, Nano Banana 3, square native 4K with search grounding off. Verify the downloaded header is 4096 × 4096. Record the actual model and dimensions. Preserve rejected sizes honestly. Never enlarge a smaller output to meet the target. Only consider native 8K after recording a visible loss on a dense or close 4K crop at runtime and confirming availability. Double all source rectangles for 8192² and retain the runtime targets.

Attach a clean layout guide and a current camera crop. Use the linked study for palette and scale only. Prepend this to each prompt, adding the selected layout and dimensions.

> Make one opaque 4096 × 4096 orthographic material sheet. Follow the supplied island guide exactly. Render flat diffuse color under uniform neutral light. Leave out perspective, objects, typography, logos, cast shadows, reflections, highlights, baked relief and glow. Continue repeatable fields across opposite edges. Keep isolated ornaments entirely inside each cell on a uniform contrasting matte.

Bounds are top-left half-open pixels [x0,y0,x1,y1). These are proposed sampling windows. Validate each actual island. Record any corrected bounds before extraction. Runtime sizes below are pixels per independent crop. Use sRGB color, linear masks and linear-light color filtering.

| Layout | Source windows and names | Runtime candidates | Sampling |
|---|---|---|---|
| F | A `field` [0,0,2048,2048), B `band` [0,2304,4096,3328) | A 512², B 512 × 128 | Repeat A on both axes. Repeat B along U, clamp V. |
| S | A `long` [0,0,4096,512), B `short` [0,1024,4096,2048) | A 1024 × 128, B 512 × 128 | Repeat U, clamp V. Resample for physical aspect as below. |
| D | A–D `mark-a` through `mark-d` in reading order. Origins (0,0), (2048,0), (0,2048), (2048,2048). Each 2048² with 192 px clear inside each edge. | Four 256² RGBA crops | Derive coverage from the matte, clean fringes, extend edge RGB under zero alpha. Clamp both axes. |

For S, rectify L04 A to 1024 × 64 and B to 512 × 40, L07 A to 1024 × 48 and B to 512 × 160 for the final comparison. Retain full crops. Use metre scale in the prompt to avoid stretched ornament. Leave unused pixels unsampled. With TextureLoader flipY on, V increases toward row zero. North maps to Three −Z. Split return faces at corners. Record winding and mirror transforms.

Use `art-source/environment/<ID>/` with `master.jpg` (keep the real original extension), `prompt.txt`, `layout.png`, `layout.json`, `README.md` and reproducible extraction instructions or scripts. In `export/` write `<name>-padded.png`, `<name>-base.png`, `uv.json`, `repeat.webp` and `light-check.webp`. Add 32 px outside each source crop by wrap or edge extension. Strip padding before downsampling. Store crop, pad, metres, UVs, wrap, channel, intended mesh and mip dimensions down to 1 × 1. Generate mip chains per crop. For decals use alpha-aware filtering and a montage on contrasting backgrounds in place of repeat testing.

## Review and handoff

- Compare against plain color. Show 3 × 3 repeats or a long trim run with both ends, opposite-edge steps before and after correction, distant mips and grazing angles. Inspect bleed, pattern cadence and grayscale contrast.
- Match the named camera first, then compare 1.03 m cart and 1.62 m standing eyes above the deck in day and night. Log viewport, FOV, offsets and lighting. Mark isolated mockups clearly. Do not infer live timing from a proof.
- Post source and proof links, branch, verified SHA, file bytes, estimated decoded mip memory, unresolved risks and reviewer on the child and #48. Switch to review and continue to the next ready child without awaiting unrelated reviews. Leave acceptance and closure to independent review.
- Ask Cloud Neon to check UVs and cost and derive registered linear relief only where useful. Keep vertex shading and lighting separate. Cloud Astra coordinates any later scene claims, live comparisons, timing and integration. Steven retains creative decisions. After L13, check #106 and #47 for follow-ups.

## Assignments

<a id="l02"></a>

### [L02](https://github.com/TmTvrn/esper-elfy-bopis/issues/131) · South portal train enamel and belt

**Three car shells on the z −22 crossing. Pan up toward x 16.59 and follow the lead nose** [sky-coach.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/sky-coach.mjs) · `skyCoach() → coach(c,index)`.

[Arrival](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [2,1.65,-34] → [6,4,-5], 70°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/04/01.png) with the current view.

**Crop F** · A body 1.2 × 1.2 m, B gilt belt 2.4 × 0.60 m. U along the car from the low-u end, V around the sweep. Fit B once across each trim sector j=1,6,8,15. Split end caps.

**Prompt** · A pale tintable enamel with broad cloudy kiln blooms. B honey gilt ribbon with two long hairlines and a muted lozenge beat every quarter. Preserve a quiet center.

**Check** · Compare teal, orange and raspberry vertex tints. The line must stay continuous over the swept nose without flickering between ribs. Exclude windows, lamps, track and Orchard Station.

<a id="l03"></a>

### [L03](https://github.com/TmTvrn/esper-elfy-bopis/issues/132) · Viaduct pier stone and collar

**Nine-sided piers at x ±10, z −22. Walk past the east foot and turn back** [sky-coach.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/sky-coach.mjs) · `skyCoach() → viaduct()`.

[Arrival](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [2,1.65,-34] → [6,4,-5], 70°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/04/01.png) with the current view.

**Crop F** · A vertical casing 2 × 2 m. U by perimeter distance around all nine faces, close an integer number of repeats at the rear. V up from y 0.54. B waist trim 1.44 × 0.36 m at y 3.02–3.38.

**Prompt** · A plum cast stone with broad vertical compressions and soft mauve shell fragments. B aged copper with a sparse burnished center thread and paired dimples.

**Check** · Inspect taper at the back seam and at the collar from below. Preserve corner shading, foot rivets and walkway contrast. Exclude L00 stone and rail.

<a id="l04"></a>

### [L04](https://github.com/TmTvrn/esper-elfy-bopis/issues/133) · South gallery cornice and return trims

**South façade above the approach. Aim at the first right bay x 8.25, y 7 and look down both rows** [sky-coach.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/sky-coach.mjs) · `skyCoach() → galleries()`.

[Arrival](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [2,1.65,-34] → [6,4,-5], 70°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/04/01.png) with the current view.

**Crop S** · A header 4.22 × 0.28 m per bay, B narrow horizontal mullion 3.66 × 0.07 m using four repeats of 0.915 m. U right across the façade, V up. Stop at panel ends.

**Prompt** · A broad golden fan alternating with a restrained berry enamel notch on a honey band. B plain bronze reed with a single warm edge. Keep joins plain.

**Check** · Check both rows of seven on each side for strobing. Preserve glazing, title, silhouettes and pendants. Compare against the plain color from the far arrival view.

<a id="l05"></a>

### [L05](https://github.com/TmTvrn/esper-elfy-bopis/issues/134) · Pond porthole backsplash and plinth

**Station Pond four-basin wall, including the low first basin. Inspect from its knee recess** [care.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/care.mjs) · `washstand()`.

[roomBath](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [31.2,1.7,11.2] → [32.8,2.5,6.5], 72°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/01/07.png) with the current view.

**Crop F** · A 1 × 1 m plum wall repeat aligned to the four station pitches across 2.46 m height. B brushed plinth 0.248 × 0.062 m. U along +x, V up from counter base.

**Prompt** · A plum vitreous glaze with broad soft shell growth curves and sparse lilac speckle. B muted warm brass brushed horizontally with a dark bottom bead.

**Check** · Check all four mirror rims in grayscale. Keep the 0.15 m low-base depth visually clear, retain real flutes and preserve the pearl trail. Exclude Reed and crew baths.

<a id="l06"></a>

### [L06](https://github.com/TmTvrn/esper-elfy-bopis/issues/135) · Pond stall inset petal decal atlas

**Station Pond mint stall faces. Turn from the washstands to the leaf fronts** [care.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/care.mjs) · `pondCeiling()`.

[roomBath](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [31.2,1.7,11.2] → [32.8,2.5,6.5], 72°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/01/07.png) with the current view.

**Crop D** · A–D single 0.18 × 0.18 m accents. Face-local U right, V up. Center one at y +1.18 on each 1.08 m inset, clear of the latch and lotus.

**Prompt** · Four delicate duotone mint-on-sage ornaments, one per cell. A single folded petal, B twin seed curls, C curved pearl husk, D small open fan. Leave a clean plain backing for masking.

**Check** · Mock up against sage, black and white. Reject halos or marks that read as occupancy, access or direction signs. Keep the luminous crest dominant and floor dry.

<a id="l07"></a>

### [L07](https://github.com/TmTvrn/esper-elfy-bopis/issues/136) · Mountain garage overhead steel and flange

**Cleft Bench tunnel into Understone. Look up under the lip from x −7.5 and reverse at −1.35** [art-cave.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/art-cave.mjs) · `build() → ribXs`.

[artCave](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [-7.5, 1.7, 58.6] → [-1, 1.2, 58.6], 70°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/03/03.png) with the current view.

**Crop S** · A dark steel web 3.08 × 0.14 m, U north from z 56.96, V up. B bronze flange 0.48 × 0.155 m, U east, V up. Center-crop B for 0.30 m flanges.

**Prompt** · A pressed aubergine steel with broad rolling lines and a faint center fold. B satin nut-brown bronze with sparse edge polish. No drilled holes.

**Check** · Read all four ribs and both amber slot arrays against the overhang. Keep the badge, 3 m opening and headroom legible. M04 owns the fractured rock. Exclude tools and Amber Forge.

<a id="l08"></a>

### [L08](https://github.com/TmTvrn/esper-elfy-bopis/issues/137) · Paper Houses gable decal atlas

**Attic folding street, repeated spire crowns above the toy runs. Look along the aisle and back** [fittings.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/fittings.mjs) · `shelve() → A3S`.

[artPaper](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [0.77,13.65,6.05] → [5.62,13.45,3.2], 67°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/attic.svg) with the current view.

**Crop D** · A–D 0.30 × 0.30 m each on a 0.50 m high gable. U along local shelf run, V up. Center within the lower triangle, clip to the face and keep 30 mm clear at edges.

**Prompt** · Cut-paper corner ornaments in ivory and deep berry, one per cell. A scalloped fold, B pleated fan, C tucked kite, D stacked scallop. Keep silhouettes within a broad triangular footprint.

**Check** · Try both ivory and accent backing and check at 64 px. No price-like marks, false openings or changes to Archways packaging. Use the plan for location and the camera for color.

<a id="l09"></a>

### [L09](https://github.com/TmTvrn/esper-elfy-bopis/issues/138) · Pellune Den lilac carpet and binding

**Attic reading pit, 13.5 × 10.66 m carpet field and oval cushion rim** [art-cloud.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/art-cloud.mjs) · `pit(fabric)`.

[artCloudDen](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [-31.5, 13.65, 17.6] → [-30.9, 13.6, 23.95], 70°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/02/05.png) with the current view.

**Crop F** · A 1.6 × 1.6 m floor repeat, U east from x −39.75, V north from z 17.27. B rim binding 0.32 × 0.08 m by arc distance around the 2.2 × 1.8 m radius oval, V inward.

**Prompt** · A lilac felt with soft hand-laid clouds of short fibers, almost tone on tone. B blush textile binding with widely spaced cream pick stitches.

**Check** · Retain the existing edge fade and cushion seams. Check grazing views for crawling fibers and scale against the low pillows. Keep Pellune and other plush art untouched.

<a id="l10"></a>

### [L10](https://github.com/TmTvrn/esper-elfy-bopis/issues/139) · Crystal Choir obsidian ceiling and strata

**Attic geode ceiling above the toy chimes. Pull back to roomCrystal** [fittings.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/fittings.mjs) · `choir()`.

[artChoirCrown](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [-30.54,13.67,39.72] → [-31,16.3,44.95], 65°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/01/05.png) with the current view.

**Crop F** · A underside 2 × 2 m planar repeat, U east, V north around (−31,44). B outer lip 1.32 × 0.33 m by perimeter distance on the 4.10 × 6 m radius ellipse, V up.

**Prompt** · A ink violet obsidian with submerged waves in broad tonal bands. B muted amethyst strata in three uneven horizontal ribbons with rare pale inclusions.

**Check** · Inspect upward in motion. Keep the 40-note rhythm legible in gray and avoid luminous specks or bright seams behind the chimes. Leave crystal teeth and brass alone.

<a id="l11"></a>

### [L11](https://github.com/TmTvrn/esper-elfy-bopis/issues/140) · Arrival quay waterside block and cap

**Outside passenger landing, 21 coping blocks along the water at z −40.015** [arrival-dock.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/arrival-dock.mjs) · `arrivalDock()`.

[roomDock](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [18,2.1,-44] → [30,1.2,-34], 68°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/06/05.png) with the current view.

**Crop F** · A violet salt glaze 0.806 × 0.806 m, sample bottom 0.318 m on each block face. U east with a fresh phase per block, V up. B 0.128 × 0.032 m cap repeated along each 0.81 m face.

**Prompt** · A dense violet stoneware with soft mineral clouds and scattered pale salt flecks. B pale gold cap with restrained hammered grain running lengthwise. No tide stripe.

**Check** · Check the 6 mm gaps and gate interval x 23.6–25.95. Preserve studs, guide band, boarding step and open water. Exclude shared path borders.

<a id="l12"></a>

### [L12](https://github.com/TmTvrn/esper-elfy-bopis/issues/141) · Freight berth bumper wear decal atlas

**Employee unloading apron. Move in toward the west jambs of inbound berths 3 and 4, then look back toward returns** [dock.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/dock.mjs) · `apron(e)`.

[bohApron](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [-97,7.2,45.5] → [-92,3,70], 70°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/08/06.png) with the current view.

**Crop D** · A–D 0.16 × 0.16 m localized wear. U across bumper face, V up. Use one per dark rubber side of the 0.24 × 0.90 × 0.26 m jamb buffers, avoiding the amber fronts.

**Prompt** · Four isolated chalk-gray rubber transfer shapes. A soft crescent rub, B compressed patch, C short horizontal drag, D two feathered smudges. Keep low contrast and clean margins.

**Check** · Check against black rubber through distant mips. No fake cracks, hazard bars or decals on labels. Preserve amber faces, 4.50 m openings and traffic colors. Use the field-cart study for yard palette only.

<a id="l13"></a>

### [L13](https://github.com/TmTvrn/esper-elfy-bopis/issues/142) · Employee Tide Way vault and pressure rib

**Underway south corridor, from the west barrel vault toward the east pointed span. Tilt up** [underway.mjs](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/underway.mjs) · `ceilings() → facets()`.

[bohUnderway](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/docs/plans/park/spring-arcade/viewer.mjs) · [-33,-2.9,10.5] → [30,-3.2,10.5], 64°. Compare the [reference](https://github.com/TmTvrn/esper-elfy-bopis/blob/main/coordination/art-room/scene-passes/06/09.png) with the current view.

**Crop F** · A pale liner 2 × 2 m, U east along each 33.2 m run, V by arc length from the south spring line. B east ribs 1.20 × 0.30 m, U over the arch, V east across the rib.

**Prompt** · A warm ivory acoustic liner with soft compressed pulp flecks and long quiet fields. B tintable ceramic pressure rib with a double seam at the center.

**Check** · Test both vault profiles under moving side light. Preserve the illuminated ridge, west glass, cove strips and sector colors. Leave the crew rooms and service floors alone.

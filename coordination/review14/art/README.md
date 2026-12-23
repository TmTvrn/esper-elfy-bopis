# The Letter Wind · independent art and feasibility review

![Annotated player-height view of a shared Star Post rack with one winged crest and 50 numbered shelf positions](eye.svg)

[Review brief](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7858015216) · playable source snapshot 5c25f44f · [Neon #13](https://github.com/TmTvrn/esper-elfy-bopis/issues/13) had posted scope only and its advertised branch was absent on inspection. **Hold plan selection.** Repeat the test on both revision IDs when Neon posts maps and research. The illustration is a projected front plane. The HUD and C5 highlight demonstrate an intended interaction after aiming. The centered camera itself looks into the seam.

## What earns the space

Keep the existing [cold pillar](../../../art-source/shelf-atlas/display-lab/floor/chill-feature.js) for drinks. Its central mass makes a poor template for 50 positions visible together. Try the dry assortment against the perimeter of the checkout approach, with the back toward service and both ends open for 2.40 m. Keep the 1.55 m browsing lane separate from the 1.80 m passing lane and 1.35 m queue. Reject an island across the approach if its 2.10 m brow conceals a register light or the exit from cart height.

On approach, the Star Post envelope blows a single gold ribbon out like a post horn. Fold its ends back onto the two end panels so a shopper approaching along the shelf sees it edge-on as a curl. Keep every fold inside the 2.40 × 0.45 m footprint. Let the ribbon pick up turquoise from one habitat and rose from the next. Hold the recesses dark plum across the seam. Repeat the destination word on each half, with the same reading direction from both entries. Up close the high crest leaves view and the tiny silhouettes become the landmarks. Use a short tin stack to break the line of tall pouches. No flashing price tags, animated product halos or separate vendor pylons.

C1–C6 borrow sizes and prices from [Star Post](../../../art-source/shelf-atlas/display-lab/floor/post-stock.js#L5), with three 54 mm Mintkind tins at C6. The 44 dash tickets are unassigned. All icons are schematic. Reuse the [pack forms](../../../art-source/shelf-atlas/display-lab/floor/post-packs.js) with one pickup target per facing. Send oversized [N7 formats](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/n7/scale-guide.md) to a wider shelf. Shrinking a 400 mm box into a 200 mm opening would break scale.

## Fix first · the bottom row

The [current ticket](../../../art-source/shelf-atlas/display-lab/floor/chill-live.js#L68) at 24 mm tall occupies only 8.4 px at 1080p viewed squarely from 2 m. Try a 48 mm strip with a 32 mm position code and 36 mm price. Expected vertical pixel spans at 1080p follow.

| Height and glyph | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|
| Standing code |11.8|10.9|10.1|9.4|8.7|
| Standing price |13.3|12.3|11.4|10.5|9.8|
| Cart code |11.0|11.1|11.3|11.4|11.6|
| Cart price |12.3|12.5|12.7|12.9|13.1|

Use the [75° camera](../../../archive/gray-store/src/render/cameras.js#L9), [standing eye](../../../archive/gray-store/src/game/player-state.js#L5) 1.65 m and [cart eye](../../../art-source/shelf-atlas/display-lab/floor/shot-framing.js#L7) 0.95 m, both 2 m out looking at 1.05 m. For each glyph edge at height y, project with screen ordinate H/2 − H tan(atan((y−eye)/2) + atan((eye−1.05)/2))/(2 tan(37.5°)). Center each glyph 24 mm below its deck, starting at 1.55 m and descending by 0.28 m. These are geometric estimates before texture filtering.

Using the N7 study's 9 px screening threshold, enlarge E codes to 36 mm. At H=720 even the largest price falls below 9 px and H=568 is worse. **Always echo name, position and price in a high-contrast HUD**, with a movable placement that clears the low row. Test actual dollar signs and two-digit totals. A visible pack can still be unreachable. With a 2.12 m [targeting limit](../../../art-source/shelf-atlas/display-lab/floor/shop.js#L74), a centered viewer at 2 m reaches only ±0.70 m laterally. Let shoppers sidestep to the ends and suppress the take prompt beyond reach.

## Prototype gate

Start with one opaque frame and crest, two merged stock meshes and one rail mesh using the [existing batching pattern](../../../art-source/shelf-atlas/display-lab/floor/chill-live.js#L109). Target four additional draws with baked highlights. A 2048² pack sheet with padded 256 px cells and a 2048 × 1024 rail sheet consume about 32 MiB RGBA8 including mipmaps. Check the 256 px crops against the real package marks before accepting. Keep individual hit records separate from rendering.

Compare empty approach and stocked approach on identical walks from both ends at both eyes. Capture the first readable register, crest and shelf code at 6 m, 2 m and 1.2 m. Require clear exit cues, correct C5 versus C6 selection and an unobstructed E10 read at all three resolutions. Log draw and triangle deltas via [renderer counters](../../../art-source/shelf-atlas/display-lab/floor/renderer.js#L94), warm frame times and texture residency with [#12](https://github.com/TmTvrn/esper-elfy-bopis/issues/12). [Earlier loading measurements](../../vendor/explore-loading.md) concern startup and cannot certify frame rate. All budgets and sightlines remain untested in-engine.

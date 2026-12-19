# Can the return trip read the seed?

**Trial the folded face above the near relief.** It gives both approaches a 41.8 px silhouette at 568 px screen height, even with a paused shopper in the test position. Keep the low seed and flush brass inlay for the final metre. This is a projection study. Visibility in the stocked aisle remains open.

![Scaled route detail and projected bounds of the two treatments](seed-test.svg)

### Two treatments for the same 0.72 m square

Use the [previous pivot](revised-art.md) (19.50, 28.70). A looks +z from (19.50, 24.70), B looks +x from (15.50, 28.70). Coordinates are x,z. Heights start at the Attic slab. The prior 20 px return at 720 scales to **15.5 px** at 568.

| Treatment | A × B widths at 568 | Cart eye 0.95 m | Standing eye 1.65 m |
|---|---|---|---|
| 1 · Slide flat face west | 42.3 × 42.3 px | A loses a 27.9 × 6.0 px lower corner. B clear. | Both clear. A clears by only 13 mm. |
| 2 · Turn face 45° toward both arrivals | 41.8 × 41.8 px | Both clear. B clears by 73 mm. | Both clear. B clears by 327 mm. |

1. **Flat.** Center (19.324, 31.00), height 2.20, normal −z. Equal projected widths require x = 15.50 + √(6.30 × 2.30 + 0.36²). The return view still stretches vertically to 64–77 px.
2. **Fold.** Above the existing solid, run the face from (21.291, 31.000) to (21.800, 30.491), height 2.40–3.12. The 0.509 m offsets are 0.72 / √2. Equalize the center offsets from the pivot and aim the normal midway between −x and −z. Both views see 42–46 px tall edges. The upper corner leaves a level cart view 1.04 m before the pivot, standing 0.12 m before. Check the low cue during the handoff.

### Reproduction and limits

At [75° vertical FOV](https://github.com/TmTvrn/esper-elfy-bopis/blob/6026f1beab31a6bf0f67e1dea0ffdc2a1a872bb4/game/src/render/cameras.js#L9), project each corner as 370.116 × lateral or vertical offset / forward depth. Sample 1,001 rays along each lower edge against a stationary [player-sized box](https://github.com/TmTvrn/esper-elfy-bopis/blob/6026f1beab31a6bf0f67e1dea0ffdc2a1a872bb4/game/src/game/player-state.js#L2-L5) centered at (19.50, 30.35), 0.50 × 0.50 × 1.80 m. A’s folded rays pass east of it. B’s earliest intersection occurs 63.65% along the ray. Test more shopper positions before approval.

Neither option takes floor space or cuts the opaque ridge. The shopper’s nearest edge is 1.40 m from the pivot. The shaded 0.80 m radius illustrates the approach. A 0.90 × 1.52 m rectangle rotating about its center needs a 0.883 m radius, still leaving 0.517 m before allowing for steering. The fold provides 2.40 m clearance, over 1.79 m east of the pivot and outside R1’s x 11.55–14.45 seam. Keep this separate from the west race.

[6756c97e](https://github.com/TmTvrn/esper-elfy-bopis/blob/6756c97e38674d25ec296e5fd729cf1aedfff557/docs/plans/floor-redesign/plan-a-braided-ribbon.svg#L191-L231) moves the trellis to x 14.5–22.0. Both old probes now stop after 14.5 m. [J1](https://github.com/TmTvrn/esper-elfy-bopis/blob/6756c97e38674d25ec296e5fd729cf1aedfff557/docs/plans/wonder-wheel-floor-redesign.md#L200) clears it, but passes through the drawn quiet room at x 24.54–24.71. Mark a through route or bypass. Both A treatments still cross [bay 41’s current axis](https://github.com/TmTvrn/esper-elfy-bopis/blob/6026f1beab31a6bf0f67e1dea0ffdc2a1a872bb4/art-source/shelf-atlas/display-lab/floor/anchors.js#L19) at z 26. Confirm its replacement location and test the actual room doors, adjacent stock and approach turns before claiming recognition.

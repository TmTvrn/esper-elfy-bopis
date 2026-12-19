# 15 · Visual review from the aisle

**Prototype A’s Attic East turn first. Hold approval of both plans.** A has an actual ridge to test and space to tell a continuous story. B’s thresholds could make choosing a destination simpler, but its radial doors do little to divide the long interior of W7. A fully stocked B that preserves the return cue and costs less to draw should win the second trial.

![Scaled plan crops and section comparing Attic East at cart and standing height](art.svg)

## What the drawings establish

I compared [A](https://github.com/TmTvrn/esper-elfy-bopis/blob/f195b972/docs/plans/floor-redesign/plan-a-braided-ribbon.svg#L182-L219), [B](https://github.com/TmTvrn/esper-elfy-bopis/blob/f195b972/docs/plans/floor-redesign/plan-b-star-hub-constellation.svg#L166-L190), [the sections](https://github.com/TmTvrn/esper-elfy-bopis/blob/f195b972/docs/plans/floor-redesign/sections-and-reveals.svg) and [the visibility proposal](https://github.com/TmTvrn/esper-elfy-bopis/blob/184e783f/docs/plans/explore-performance-overhaul.md#L138-L141). Panel E lists intended reveals. It supplies no camera positions or rendered views. These are independent geometry probes, with no assumed shelf placement or playable path.

At 5.6 SVG units per metre, local plan u = 281 gives x = +20.18 m. From z = 4 to 34 m the line misses A’s vertical trellis (u = 272–277) and reading room (286–328). It hits the ridge (262–298) only at z = 31.43 m, leaving **27.43 m** before the first marked obstruction. B’s only east pier (242–248) misses the whole **30 m**. Even the more lenient 22 m ordinary sightline cap needs additional detail in both plans. A’s small gap between trellis and room is a view probe, too narrow for a main aisle.

I tested a hypothetical 3.40 m pod tip above the opposite approach with a solid 2.60 m ridge occupying the drawn depth. Interpolate eye + (3.40 − eye) × distance to near face / 6.50. All heights are local above the Attic slab. Forward looks toward increasing z. Reverse uses the opposite face at z = 32.32.

| Probe | Standing 1.62 m | Cart 0.95 m |
|---|---|---|
| A forward, z 27.50 → 34.00 | Ray at 2.70 m barely clears. A taller trim could hide it. | 2.43 m hits ridge. Repeat the seed shape before the fork. |
| A reverse, z 36.00 → 29.50 | 2.63 m clears by only 3 cm. Give the lift arrow its own face. | 2.34 m blocked. Continue the inlay around the open end. |
| B forward, same stations | Pier misses. Roof and trail can compete in one view. | Pier misses. A low tray can erase the root cue. Mount a matching relief above stock. |
| B reverse, same stations | Long open view gives no direction toward the off-axis hub. Turn a bright jamb toward W7. | A 1.10 m solid parapet rises above the eye. Give the route a local lift symbol independent of the Wheel. |

The marked bar thickness could be symbolic. Recheck both faces once solids exist. A high tip alone cannot carry the destination. A 0.65 m root top also sits 0.30 m below the cart eye, so screen it against a foreground shelf before relying on it. A 2.60 m screen can hide a sightline while failing to cull an entire object. [shelfScreens](https://github.com/TmTvrn/esper-elfy-bopis/blob/5c25f44f/art-source/shelf-atlas/display-lab/floor/visibility.js#L66-L112) insets edges, tests all eight bounds corners and initializes supplied opaque backs along constant z. Verify that vertical trellises and angled piers actually provide correctly oriented occluders. Never enlarge a proxy through a doorway to hit a draw budget.

## Make the two journeys distinct

- **A, a seed that grows in two directions.** Let a hollow, three-lobed kernel shed a brass negative shape into the floor. One face shows its shell, the other the eye-shaped mineral that grew inside. Its missing wedge points around the ridge. Carry the same cutout into the Ravine pack patch, with plain destination words above it. Shift the first trellis or add a staggered solid before 22 m, leaving the reading room entrance in view. Test that sweep with a cart beside a stopped reader.
- **B, a portal with two profiles.** Fold one opaque pier across W7. From the hub its asymmetric opening resembles a seed growing inside a floating stone. From inside the short face reveals a bright, split circle and a literal LIFT arrow. Echo that circle at the next choice. Use opaque facets with baked inner color. A single 1.8 m vestibule cannot establish acoustic isolation without testing the mix.
- **Keep promises across floors.** [Sections 3 and 4](https://github.com/TmTvrn/esper-elfy-bopis/blob/f195b972/docs/plans/wonder-wheel-floor-redesign.md#L149-L202) put B’s Split Grins on Loop and Odd Orchid on Attic. The promised direct return through the zipper into the runway needs a floor change. Either pair them on one level or show the lift first and repeat the clasp at its landing. At checkout preserve a low exit arrow on both approaches. Keep the shared crest clear of the register lights. In Basalt, expose the bright bypass before either dark entrance, including on return.

## Evidence and test

[Neon’s sources](https://github.com/TmTvrn/esper-elfy-bopis/blob/f195b972/docs/plans/wonder-wheel-floor-redesign.md#L97-L135) suggest useful trials. A rope-drop change cannot establish that open hubs prevent congestion. Opening sales cannot isolate a canopy’s effect. The quoted Rainforest warning supports avoiding surprise effects. The linked [flash criterion](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold) does not establish reduced-motion support or sensory comfort. The Smithsonian seated range cited there starts at 43 inches (1.09 m), above this cart. Physical lux and reflectance do not verify a tonemapped screen. External requests to Rainforest and W3C returned 403 here, so these are limits on the submitted evidence. I could not verify the quotations independently.

**Next trial.** Build matched temporary sections from z = 4 through the Crown turn including the return to the lift. Include actual stock, a shopper silhouette and final trim. Record both directions at both eyes in each plan, once normally and once muted with motion disabled and grayscale enabled (16 traversals). At 18, 10 and 8 m ask fresh viewers to point to the next world, then the lift or bypass on return. Log first correct distance, wrong turns, clipped cues and frame cost alongside the camera pose. Keep a recognizable preview between 10 and 18 m and readable destination by 8 m on every approach. Reject hidden exits, motion-only clues and any ordinary view exceeding 22 m. Check the quiet seat with neighboring demos active, then mute everything and confirm the same interactions remain discoverable. Keep the still version as the baseline.

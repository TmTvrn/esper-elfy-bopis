# Glopod · a light left on for the night shift

**Try one lit sample on the ledge above the moving tin.** [Steven’s scale correction for 179](https://github.com/TmTvrn/esper-elfy-bopis/issues/13#issuecomment-7859307464) makes this a small desk trinket. Give it a dark jade puddle foot, lopsided domes and curled vents. A yellow-green door works at aisle distance. Hide a single mixing cup in a window for visitors who get close. The suggested height is about 9 cm. The 80 mm width and depth are proposed limits including vents.

![Front and top of the shelf, the moving tin and the proposed desk sample. The sample sits back from the edge to protect the tin interaction.](glopod.svg)

## What changed during the fit test

The first position cleared the moving lid, but aiming **down** at the sample could still open the tin. The [selector](../../art-source/shelf-atlas/display-lab/floor/shop.js#L74-L97) extends that ray to the tin’s plane farther back. At 600 mm from the first position, a standing visitor aiming at the sample center projects to a height of 504 mm on the tin. The tin accepts up to 519 mm even before its small aiming allowance. At the same position with the sample recessed the ray reaches 761 mm. Preserve that separation.

| Proposed front, local v | Setback from front edge | Tin prompts on 7,074 exact aims | Tin prompts on 63,666 aims including ±2° |
|---:|---:|---:|---:|
| 624 mm | 18 mm | 1,085 | 11,013 |
| 500 mm | 142 mm | 0 | 435 |
| 470 mm | 172 mm | 0 | 8 |
| **450 mm** | **192 mm** | **0** | **0** |

These counts cover a fixed grid. Measure player error rates separately. Keep the display sample passive. Keep the existing Black Lagoon tin interaction below it. A future boxed Glopod needs a separate available facing and stock test. Do not replace the existing covers or count scenery as stock.

## A repeatable check against main

All measurements use [6026f1be](https://github.com/TmTvrn/esper-elfy-bopis/tree/6026f1be). Local u runs right when facing the fixture and v runs toward the aisle. Add (−20.50, 0, 26.197) to obtain world coordinates in metres. [Fixture origin](../../art-source/shelf-atlas/display-lab/floor/gunkworks-feature.js#L15) · [Drums and shelf](../../art-source/shelf-atlas/display-lab/floor/goo-shelf.js#L35-L115) · [Tin mechanism](../../art-source/shelf-atlas/display-lab/floor/lagoon-chart.js#L64-L127)

1. Bound the sample at u 2.130–2.210, y 0.743–0.833, v 0.370–0.450. Center in world space **(−18.330, 0.788, 26.607)**. The support ends at v 0.642. The sample clears the two neighboring drum boxes by 19.5 and 14 mm. The name strip tops out at 0.741. The [stack of three](../../art-source/shelf-atlas/display-lab/floor/goo-shelf.js#L159-L166) reaches 0.579 under the 0.631 underside, leaving only 52 mm there.
2. Trigger the existing demo with motion on. Sample the tin’s transformed mesh vertices, including the instanced bubbles, at 10 ms intervals from 0 to 1.32 s in both directions. In 266 samples the highest point was 0.54308, leaving 199.9 mm vertically. The chrome pulls were also clear. The [demo slot](../../art-source/shelf-atlas/display-lab/floor/lagoon-chart.js#L120-L126) has center height 0.376, height 0.286, width 0.51 and depth plane 0.426.
3. Use the current tin and Gunkworks banks with the unmodified shopTarget. Stand at u 1.77, 2.17 and 2.57. Test v from 0.924 through 2.224 every 0.010, one millimetre beyond the closest collision limit at the first mark. Aim at the nine combinations of left, center and right with bottom, middle and top. Use eye heights 0.95 and 1.65 and all nine yaw and pitch combinations of −2°, 0° and +2°, clamped to [player limits](../../archive/gray-store/src/game/player-state.js#L2-L17). Count every nonempty return. Only the tin responded in these runs.
4. Test sightlines separately. Send rays to a 9 × 9 grid over the front from each mark below, including 2 mm of inset at the top and bottom. Bound the upright rods at u 1.85 and 2.503 by full cylinders and the other fixture parts by boxes. Include the sampled lid bounds. All 972 rays cleared those volumes. A square box in place of a round drum falsely blocks some oblique views. Keep the round profiles through review.

| Mark in local u, v | Cart at 0.95 m | Standing at 1.65 m |
|---|---:|---:|
| Aisle (−0.33, 4.233) | 9.3 px | 9.0 px |
| Tin stop (2.125, 2.216) | 23.7 px | 19.3 px |
| Either side (1.72 or 2.62, 1.984) | 26.1 px | 20.5 px |
| Close (2.17, 1.224) | 52.3 px | 24.4 px |
| Nearest test (2.17, 0.924) | 79.8 px | 20.7 px |

Heights project the full sample onto a 720 px frame at 75° vertical field of view with the view centered on it. The tour stop normally aims lower, at the tin. The geometric test omits character meshes, other shoppers and hands. Before production, inspect Swarmhusk in place, the reflection on the label, fingertip space for restocking, the tin prompt and the pickup interaction from both sides. Keep illumination steady and check that the cup is optional with motion and sound off.

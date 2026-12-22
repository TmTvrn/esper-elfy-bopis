### M07 · Clock Garden · polished rose terrazzo

Baseline `1227babd`, SS03 NN02, camera `artClock` L1 eye (-27.4, 7.65, 44), target (-33, 8.4, 45), 78° FOV. [Scene study](https://github.com/TmTvrn/esper-elfy-bopis/blob/1227babd/coordination/art-room/scene-passes/03/02.png) and [original Clock Garden](https://github.com/TmTvrn/esper-elfy-bopis/blob/1227babd/docs/plans/park/clock-garden.png).

In `docs/plans/park/spring-arcade/art-clock.mjs`, `build()` floor quads in the `Clock Garden · clock1` batch start at (-35.293, 6.085, 39.201). The 9.09 × 12.602 m grid has 16 × 22 faces, each 0.560125 × 0.564818 m after 8 mm joints. Use a dedicated UV batch for this surface. U runs east (+X), V north (Three −Z), one repeat per four tile pitches (2.2725 × 2.2913 m). Preserve plum joints, the emerald path border, brass gear projections, chime plinth and counter contact shadows. Keep the existing vertex light gradients, replacing their baked pigment with neutral tint.

Nano Banana prompt — “Make a seamless orthographic diffuse tile of rose terrazzo flooring for an enchanted offworld clockmaker’s gallery, full bleed. Warm dusty salmon #d17969 with subdued coral clouds, tiny translucent peach and plum chips, sparse faint cream mineral flecks. Quiet polished stone planes, very fine worn patches from cart wheels. Match opposite edges. Flat color only. No reflections, lights, shadows, grout, borders, gears, lettering, logos, props or perspective.”

Highest native square master. Runtime 512² sRGB albedo, registered 256² linear roughness. Optional 256² +Y tangent normal for a lit trial only. Separate optional 512 × 64 brass lip wear strip, U along the rail, V upward. Compare day and night from the original camera and at cart height.

Please wait for the integration SHA before direct code patches.

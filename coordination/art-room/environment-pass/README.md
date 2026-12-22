# Wonder Wheel · environment pass 01

[Open the standalone 3D study](../../../docs/plans/park/spring-arcade/Sixth-Berth.html) · [Nine earlier views](before.jpg) · [New day views](day.jpg) · [New night views](night.jpg) · [Materials board](https://github.com/TmTvrn/esper-elfy-bopis/issues/48)

Download the raw HTML to inspect the full park offline. Choose the camera in the table. Toggle **Night**, **Cart eye** and **Light shafts** independently. The last switch isolates the eighteen new shafts across six areas. Existing theatrical effects remain in place. The [shift design](../../../docs/plans/park/environment-art.md#lighting-as-gameplay-across-a-shift) describes future gameplay.

![Daylight game captures](day.jpg)

## Art direction and material assignments

The nine model sheets are GPT Image studies. The day and night previews are WebGL captures. Baseline `1227babd`. Each folder includes a generation prompt, reference list and surface request. Use the source artwork for identity if a generated detail disagrees. Work from the geometry commit on the board and post claims there to prevent overlapping edits.

| Area and camera | Main changes | References | Material assignment |
|---|---|---|---|
| Goo Sluice · `Sluice` | Gloxnor’s raised hand, wet falls, Mondomold and Mothgoo | [Scene](../scene-passes/01/02.png) · [Turnaround](M01/sheet.png) · [Day](M01/day.jpg) · [Night](M01/night.jpg) | [M01](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7933021616) · [Brief](M01/request.md) |
| Grin Theatre · `Devoura` | Devoura’s mask, pleated veil and scalloped fangs, retained Mab, shallower backstage fittings | [Scene](../scene-passes/01/03.png) · [Turnaround](M02/sheet.png) · [Day](M02/day.jpg) · [Night](M02/night.jpg) | [M02](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7932986127) · [Brief](M02/request.md) |
| Sky Canteen · `artCanteenMenu` | Layered burger pendant, Melt House counter, Chromabyte pack faces, floating yam and cooler hoods | [Scene](../scene-passes/01/08.png) · [Turnaround](M03/sheet.png) · [Day](M03/day.jpg) · [Night](M03/night.jpg) | [M03](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7933037819) · [Brief](M03/request.md) |
| Fossil Dig · `roomFossil` | Sky-sieve ribs, jaw and cheek fins, existing Shardling emerging through Understone | [Scene](../scene-passes/02/01.png) · [Turnaround](M04/sheet.png) · [Day](M04/day.jpg) · [Night](M04/night.jpg) | [M04](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7932999607) · [Brief](M04/request.md) |
| Crawler Canyon · `artVehCanyon` | Ride-in Radbug shell and original Radbug, Turbo Shift and Turbo Puff marks | [Scene](../scene-passes/02/03.png) · [Turnaround](M05/sheet.png) · [Day](M05/day.jpg) · [Night](M05/night.jpg) | [M05](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7932999680) · [Brief](M05/request.md) |
| Dirt Angel · `artVehDirt` | Rider tuck and oversized original logo, both VEYR vehicles and terrace arch | [Scene](../scene-passes/03/08.png) · [Turnaround](M06/sheet.png) · [Day](M06/day.jpg) · [Night](M06/night.jpg) | [M06](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7932989912) · [Brief](M06/request.md) |
| Clock Garden · `artClock` | Suspended garden track, jewel arches and flower brackets, plus Bolt Crew, Relay and SweepVolt | [Scene](../scene-passes/03/02.png) · [Turnaround](M07/sheet.png) · [Day](M07/day.jpg) · [Night](M07/night.jpg) | [M07](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7933103416) · [Brief](M07/request.md) |
| Figure Vault · `roomVault` | Seven-bay collector canopy, crown and pendant, existing Madam Lining model with a velvet backdrop | [Scene](../scene-passes/03/06.png) · [Turnaround](M08/sheet.png) · [Day](M08/day.jpg) · [Night](M08/night.jpg) | [M08](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7933122604) · [Brief](M08/request.md) |
| Tuggle · `artTuggle` | Fluted dish, inset emitter, launch controls and Skyway racers | [Scene](../scene-passes/05/08.png) · [Turnaround](M09/sheet.png) · [Day](M09/day.jpg) · [Night](M09/night.jpg) | [M09](https://github.com/TmTvrn/esper-elfy-bopis/issues/48#issuecomment-7933148742) · [Brief](M09/request.md) |

## Material sequence

Cloud Neon starts P00 with a two-metre violet basalt tile. Local Astra prepared the [4K layout](../../../art-source/environment/L00/layout.json) and [crop and mip test](../../../art-source/environment/L00/extract.cjs). Confirm the pilot's palette and lit 512² proof before producing the full master. Separate the paving, border and rail. Preserve the cyan route and edge markings. Keep normals registered to a verified height source. See the [production guide](../../../docs/plans/park/environment-art.md) for pad, UV, map and lighting checks.

## Performance and open checks

- The viewer contains 123 cameras and 75 stock runs with 1,106 items. Its full inventory includes hidden rooms and effects. Compare the same view and resolution when profiling.
- The night walk limits local work to 12 point lights and six spotlights. The authored rig still contains 106 point lights and 39 spots. The selection fades near its cutoff and restores fixtures after every draw. Run `node verify-lights.mjs` and `node verify-visibility.mjs` from the viewer folder.
- The light shafts use six shared-material meshes, 1,152 triangles total and no new image maps. Check both sides and the center of the beam in motion. Watch for overdraw on lower-end devices.
- Short-range previews use a 19 m far plane to isolate the local geometry. Distant surfaces may disappear. The standalone viewer retains its full range. The browser checks use Chromium software WebGL and provide no target-device frame-time guarantee.
- Continue with GPU profiling, cart and walking tests at thresholds, a reverse view of each hero, the P00 comparison and room-specific wear. Verify Radbug step clearance, the Skyway racer contact patches, the Tuggle grip and the rider silhouette from the reverse aisle. Keep product review at [428](../README.md).

### Director’s review

[Geometry baseline](https://github.com/TmTvrn/esper-elfy-bopis/commit/09094db42f24853c7c2b5965c0f9f8c1987b4df3) · [Full-range draw counts](draw-counts.tsv) · [P00 isolated material comparison](../../../art-source/materials/neon/p00-basalt-path/p00_webgl_ab_day_night.jpg)

- **What changed during review.** A cropped bun prompted a smaller pendant. At night, moving the key above Mab makes the face readable. The pit light now points at Radbug’s center and a separate warm light reaches the ordering counter.
- **Same-camera comparison.** [Sluice on](M01/day.jpg) · [Off](M01/Sluice-off.jpg) · [Cart](M01/Sluice-cart.jpg) · [Night cart](M01/Sluice-night-cart.jpg) · [Grin cart](M02/Devoura-cart.jpg). Full range at 780 × 439 in Chromium with SwiftShader. Sluice draws 2,743,944 triangles in 1,821 calls. Disabling shafts removes 832 triangles and four calls in this view. Investigate distant batches before spending more on materials.
- **Capture scope.** Day 01 and day/night 07–09 use the full viewer. Remaining grid panels use local geometry captures. The draw table and full-range images use the geometry build before the last changes to the three localized lights and Canyon shaft. The lit panels for 02, 03 and 05 include those final adjustments. Rechecked the rebuilt bundle at 19 m, including a cart run and the shaft switch.
- **Access.** At standing and cart height the central Tidekeeper sightline is screened at entry and clear past the threshold. All 1,360 rays from the Grin side and family bypass remain screened with doors open and closed. The plan verifier found no disconnected samples in 61 entries. These tests cover sampled routes and sightlines. Full collision and target-device review remain open.
- **Materials.** P00 is an isolated pilot from a native 1024² Antigravity image, with 512² exports. Its artwork is separate from these geometry captures. Continue on the [live work queue](https://github.com/TmTvrn/esper-elfy-bopis/issues/47).

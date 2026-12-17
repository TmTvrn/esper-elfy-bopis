# Wonder Wheel circulation check • 7cace75

**Replace the circular spiral with one sweeping U around the wheel.** Keep the front entrances to both ramps. Rise along +X, turn behind the wheel onto a flat Loop overlook, then keep turning and rise along −X toward the Attic. Visitors see a half-turn from each side of the store. This preserves the existing order of landings.

## Why the circle fails

The 21.6 × 20 m opening spans x ±10.8, z 6–26. My earlier radius 8.2 m, width 3.2 m circle at (0,16) fits the opening but its walking band spans radii 6.6–9.8 m. The wheel’s collision box reaches (5.65,22.5), radius **8.61 m**, and stands 12.5 m high. Both turns intersect it, even on the centerline. A concentric path clearing that corner could be at most 1.39 m wide before rails or margins. At (6,11), radius 7.81 m, an ascent starting toward +X reaches only 0.75 m above the floor, inside an Alpine Express support that rises to 1.8 m. Going the other way runs into Ollo near (−2.86,8.42). The upper front rails also block the proposed center landing.

## Suggested graybox

* Keep the existing centers x ±9.15 at z 6. Straight sections end at z 21. Use two 3.5 m radius quarter circles centered at (±5.65,21). Connect them with a straight at z 24.5. Keep the middle 4 m flat at y 5.4 and bridge it to the rear Loop deck at z 26. Reopen the rear rail there and close the old gaps.
* Reserve **2.8 m total width including rails**, narrowing from 3.3 m. The inside rear edge at z 23.1 clears the wheel by 0.6 m. The outside reaches z 25.9. The straight’s inside edge x 7.75 clears Alpine Express by 1.075 m. The nearest column at x 10.8, z 19.4 extends to x 10.47, overlapping the nominal outside edge by 0.08 m. Integrate the column into the guardrail or trim the outer edge locally. Keep the existing minimum inner boundary x 7.5 clear of new displays.
* Rising run per leg is 15 + π × 3.5 / 2 + 3.65 = 24.15 m. Grade falls from 27% to **22.4%**, still steep. Provide a separate direct lift for stroller and cart access. Check the elevated rear crossing from the stage and verify overhead decorations visually.
* Replace z-only height lookup, straight ramp solids and map segments together. Sample curved movement and guide dots from one path. Keep flat-floor navigation out of the void except at actual landing mouths. Test sideways pressure, backing down, a mid-turn destination change, walking underneath the crossing and the camera view from the crane.

## Time budget and evidence

The existing planner returned 107.05 m horizontal from spawn to the correct shelf. The section from first ramp foot to last ramp top spans 59.58 m including the Loop crossing. Holding other legs constant gives these ideal travel times at 3.25 / 6.5 m/s.

| Route | Climb including transfer | Spawn to shelf, walk / run |
|---|---:|---:|
| Current | 59.58 m | 32.9 / 16.5 s |
| Circular proposal | 103.04 m | 46.3 / 23.2 s |
| Curved U | 52.30 m | 30.7 / 15.4 s |

The circle changes endpoints, so its row is a comparison estimate. All estimates omit acceleration, scanning and detours. The 44 s Cosmic Sprout race is to stock. The separate three-stop pickup stays at ground level. Preserve Stage 03 to center doors to gold car.

Ran Node 24.22.3 against scratch copies of commit files with existing dependencies. All 16 tests in display-lab/tools/{route,pickup-route}.test.mjs passed on the **existing** layout. The simulated run including the decoy reached the shelf at 16.65 s and finished at 36.89 s. The delayed case reached the shelf at 44.24 s and finished via reserve at 67.94 s. The first run had a pickup image pointer. Codex hydrated the assets and reran the existing route tests successfully. The curved U still needs a playable test.

Sources under art-source/shelf-atlas/display-lab/floor are hall.js (slabs), plan.js (solids, job and rails), levels.js (routing and height), and the resulting buildFloor() solids. Speeds and movement come from game/src/game/player-state.js and systems/movement-system.js.

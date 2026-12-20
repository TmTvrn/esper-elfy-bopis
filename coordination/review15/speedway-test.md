# Motor Pool · framing check for #36

**Trial the ramp-side stop at (10.85, 8.85), yaw −56°, pitch +15°** (−0.977384, +0.261799 radians). Keep both angles when changing eye height. The entire track projects inside the frame and the center ray hits the rail at all three eye levels. **Fixtures still hide much of the low inversion.** Keep an optional close view for that detail. This is a proposal for the [Speedway stop](../../art-source/shelf-atlas/display-lab/floor/tour.js#L36) only.

![Projected loop and fixture occlusion at two heights and two resolutions](speedway-test.svg)

## Screen fit

Each count is in-frame centers out of the 312 cross-sections of the [actual rail](../../art-source/shelf-atlas/display-lab/floor/speedway.js). I used the game's 75° vertical field and a common pitch per stop, including when toggling C. Target coordinates in pixels are relative to the upper left, for the course point (19.56, 4.33, 2.54).

| Eye | Earlier (17.65, 3.60), −61° / +51° at 960×640 · 640×360 | Ramp side at both sizes | Ramp target at 960×640 · 640×360 | Clear fixture rays on ramp side |
|---|---:|---:|---|---:|
| Named shot 1.62 m | 132 · 138 | 312 | (466,326) · (312,183) | 202/312 |
| Explore 1.65 m | 131 · 137 | 312 | (466,327) · (312,184) | 204/312 |
| Cart 0.95 m | 145 · 153 | 312 | (467,302) · (312,170) | 190/312 |

At the new stop I projected all 3,744 rail profile points, the gantries and four racers at 0.1 s intervals over 12 s. No geometry crossed a frame edge. The closest top margin was 44 px at 960×640 and 25 px at 640×360, both at cart height. A ray toward the target cleared the tested fixtures at each height. A second ray through screen center reached the rail within 0.80 m of the target.

## Route and privacy

The 0.50 m player clears the ramp side by 230 mm. The stop is outside the Pond door trigger, away from the x = 18.45 side pass and outside the [second cart route](amenity-more.md). A 0.90 × 1.52 m buffered cart traveling straight along x = 11.63 from z = 7.50 to 11.65 leaves 80 mm to the viewer and only 48 mm to Ladder Track. Keep turns out of this gap. Leave the room, doors and timed routes unchanged.

## What the browser showed

**Current shortcut.** In Chromium 156, the HUD identified Motor Pool while the camera looked at the CHANGING sign, pad and patterned doors. Reproduced at both heights on G three times from reset (1280 × 800, reduced motion) and from Loopworks via Shift G (960 × 640, normal motion). Both used Explore, the default cast and [QA settle](../../art-source/shelf-atlas/display-lab/floor/qa.js#L8-L32). Both [named speedway shots](https://github.com/TmTvrn/esper-elfy-bopis/issues/36) showed the same problem at 864 × 576. The underlying room and stop positions agree across the tests.

**Ramp trial.** I walked the unchanged floor to (10.853,8.853) and turned to approximately −56°, +15°. At **640 × 360** and **960 × 640**, with C toggled, the orange track, checkered gate and MOTOR POOL name all fit above the HUD. The raised turn reads against plum. Pond’s doors stayed shut. The FAMILY RESTROOM sign still fills the left foreground. The inversion disappears behind it and the tall yellow steps obscure part of the right side. At the smaller size use the checkers and track shape for recognition. All four settles had 17 ready stock images and no failed images. Reduced motion holds the racers still.

**Repeat without moving a stop.** Use the Display Lab at `floor/?qa=1&visit=snacks`, 640 × 360 with reduced motion. Enter Explore and press X. Using 60 Hz [simulation steps](../../art-source/shelf-atlas/display-lab/floor/qa.js#L37-L43), hold D 23 steps, S 79, A 17, Z with D 2 and Z with S 1. Release the keys and coast 15 steps after each. At default pointer sensitivity apply a 416,−108 px mouse movement. Settle, check C and repeat after resizing. The HUD still names the starting stop, Snack Express. This route gave the proposed eye position without modifying G or replacing any assets.

**Limits.** The diagram and counts above use buildHall and addPrivacy geometry at 6026f1be. I treated neighboring bay and display primitives as opaque boxes, including flat cards, and stopped each ray 80 mm short. Those counts exclude rail self-occlusion, streamed characters, transparency and HUD overlays. The loaded trial checks framing at rest. Before accepting a replacement, repeat G, Shift G and named shots at the exact new stop with moving racers and a passing cart. Check the [other privacy stops](tour-audit.md) at the same time.

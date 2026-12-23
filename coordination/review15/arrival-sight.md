# Tanglefin · keep Veyro’s skyline

**Test the west berth beyond the rail.** Let one coral coil curl around a floating mooring and the other hold a cream case by its handle. On the return, three dark cabin windows narrow together like one eyelid. Make the hull’s lower edge curl into the luggage coil so the visitor reads as alive even when still. Avoid a second glowing dial, route sign or boarding prompt.

[Steven’s floating ship and Local Astra’s proposal for 178](https://github.com/TmTvrn/esper-elfy-bopis/issues/13#issuecomment-7859303028) · [Team notes](critters.md). The design and dimensions here are proposals based on the written description.

![Two offshore options and measured horizontal separation from Veyro](arrival-sight.svg)

### Two berths on the current floor

Same envelope in metres, **5.20 wide × 2.60 high × 2.20 deep**, local axes aligned to world coordinates. The case measures 0.66 × 0.42 × 0.50. Keep both coils within the hull width.

- **West** · Hull center (−19, 4.40, −35.25), case (−19, 1.90, −33.50). Keep the full mooring assembly at z ≤ −33.25. That leaves 2.11 m beyond the [rail collision edge](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L363-L384). The existing west sidewalk gives this reveal an audience. Leave the [passenger deck](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L483-L517), center drop-off and [shipping dock](../../art-source/shelf-atlas/display-lab/floor/staff.js#L23) unchanged.
- **East** · Reject (10, 4.40, −37.60), case (10, 1.90, −35.85). From the shuttle camera, a ray through the x 4, z −29.9 [lamp stem](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L282-L290) crosses the hull at x 10.29. In the cart shot the ferry’s projected box covers columns 624–837 and rows 233–322, sharing screen space with the [cart canopy](../../art-source/shelf-atlas/display-lab/floor/arrival-links.js#L81-L105). The west [wayfinder](../../art-source/shelf-atlas/display-lab/floor/arrival-links.js#L15-L43) also rules out mirroring that close berth into the deck pocket.

### What reads in each direction

Inspected both existing **864 × 576** shuttle captures. The named view looks from x 0, z −25, pitch +0.245 rad, eye 1.62 m or 0.95 m. Both frames already have two foreground lamps. West remains completely outside that crop. Back at x 0, z −15 it appears on the left with over 180 px horizontal separation from moving Veyro. The straight walk back toward the store puts both ships behind the camera. Use the [sidewalk](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L214-L218) for the second reveal.

Walk z −28.50 in both directions. Turn toward the hull center in plan and retain the [shuttle pitch](../../art-source/shelf-atlas/display-lab/floor/site.js#L24). Values are projected horizontal spans through the centers of the hull and case in pixels, before occlusion.

| Station | Cart 0.95 m · hull / case | Standing 1.65 m · hull / case |
|---|---:|---:|
| West, leaving Luna at x −13 | 157 / 21 | 160 / 21 |
| West, broadside at x −19 | 264 / 49 | 271 / 50 |
| West, returning at x −25 | 157 / 21 | 160 / 21 |
| East, either end at x 4 or 16 | 145 / 21 | 147 / 21 |
| East, broadside at x 10 | 202 / 34 | 206 / 35 |

West’s case bottom is at y 1.69. The lowest cart ray reaches the near rail boundary at y 1.28, only 5 cm above the 1.228 m post cap. Keep the case steady. Test the handle and the gap under the hull against the sky with sound and motion off.

### How to check

At 6026f1be sample [lunaLine](../../art-source/shelf-atlas/display-lab/floor/luna-line.js#L164-L213) at 20 Hz over seven seconds. After each tick update transforms and project mesh vertices including the intake and vent instances. Use [75° vertical field](../../archive/gray-store/src/render/cameras.js#L9) and 288 / tan(37.5°) focal length. At the west return mark the moving silhouette starts at column 571 cart or 572 standing. Tanglefin’s box ends at 531 or 533. Even the static cabin’s approximate box starts beyond 567. Retain this gap through a full walk before approving.

These are sampled projections of the existing animation and proposed boxes. Check the final coils, skyline, parked traffic, reflections and passing shoppers in motion. No new passenger access, working berth or landing pad is assumed.

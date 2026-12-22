# Wonder Wheel · environment pass 03

[Next · nine polished scenes](polish.md)

The material measurements and images below capture the combined viewer at `39217c64`.

[Four comparisons](compare.jpg) · [Cart and night](low-light.jpg) · [Eight more surfaces](neon.jpg) · [Standalone viewer](../../../docs/plans/park/spring-arcade/Sixth-Berth.html) · [Measured draws](draws.tsv)

![Matched daylight views before and after](compare.jpg)

## Where the textures went

| Scene | New shapes and placement | Small captures |
|---|---|---|
| Pantry Row · `artPantrySip` | Brass frames divide pistachio blossom tiles at the two ends of the drinks and cookie run. Nine scalloped awning bays extend from the header over the cabinets. | [Before](1-before.jpg) · [Day](1-day.jpg) · [Cart](1-cart.jpg) · [Night](1-night.jpg) |
| Ember Peak · `artEmberPeak` | The authored volcanic clinker follows 30 rock shoulders and 17 hexagonal buttresses. The lava streams, colored side facets and hot bevels stay separate. | [Before](2-before.jpg) · [Day](2-day.jpg) · [Cart](2-cart.jpg) · [Night](2-night.jpg) |
| Bohemian Blends · `artAtelierScent` | Pleated fans open on each side of the existing sign. Brass ribs, cut stone clasps and folded paisley tails frame the perfume counter. | [Before](3-before.jpg) · [Day](3-day.jpg) · [Cart](3-cart.jpg) · [Night](3-night.jpg) |
| Relay Works · `roomKits` | Twin magnetic pickups hang on short coils from the gantry. Stripes wrap over folded shelf ends, controller uprights and the kickplate. | [Before](4-before.jpg) · [Day](4-day.jpg) · [Cart](4-cart.jpg) · [Night](4-night.jpg) |

The arrival promenade uses Local Astra’s [L00](../../../art-source/environment/L00/README.md) on the outer 21 m. Neon fitted paving, two borders and the curb rails, including normal and roughness maps. The cyan wayfinding path remains a separate layer. [Day](arrival-day.jpg) · [Cart](arrival-cart.jpg) · [Night](arrival-night.jpg) · [Neon’s mapping comparisons](../../../art-source/materials/neon/l00-paving-4k/l01_arrival_inpark_ab.jpg)

![Arrival, Canopy Dining, Seed Court, Bright Bypass, Tide Way, Star Post, Drifting Terrace and Crew Lounge](neon.jpg)

## Source and ownership ledger

| Local Astra originals | In the combined viewer | Next work |
|---|---|---|
| [Decorative set](../../../art-source/environment/nb3/review.webp) | Neon M10–16 at `5f3d73f9` cover the dining mosaic, seed frieze, bypass wings, service tiles, postal enamel, planter and upholstery. | [M17–21](https://github.com/TmTvrn/esper-elfy-bopis/issues/144) are five isolated mock-ups. Coordinate live placement with Claude. |
| [Fields](../../../art-source/environment/nb3/field/review.webp) | Quiet backgrounds awaiting comparison against those accents. | [Neon #158](https://github.com/TmTvrn/esper-elfy-bopis/issues/158) |
| [Worlds](../../../art-source/environment/nb3/worlds/review.webp) | Four color maps in this pass. | [Claude #157](https://github.com/TmTvrn/esper-elfy-bopis/issues/157) covers the other eight and four service scenes. |
| [Crew and vehicles](../../../art-source/environment/nb3/crew/review.webp) | Source art for fitting. | [Claude #159](https://github.com/TmTvrn/esper-elfy-bopis/issues/159) covers all twelve by camera. |

Check [#48](https://github.com/TmTvrn/esper-elfy-bopis/issues/48) for later ownership changes. The four sets above account for 48 originals. L00 is a separate earlier source.

## Technical notes

[Surface meshes](../../../docs/plans/park/spring-arcade/world-surfaces.mjs) · [Ember Peak](../../../docs/plans/park/spring-arcade/art-volcano.mjs) · [Runtime maps](../../../docs/plans/park/spring-arcade/materials/worlds/)

The 4096 px masters remain outside the bundle. Each of the four new surfaces uses one opaque draw with baked vertex gains and a night tint. The fit uses existing scene dimensions. The square strips reuse instanced boxes for short ornamental ribs. Clinker replaces facets in place, keeping the mesh clear of a second coplanar skin.

| Source ID | WebP bytes at 256 | WebP bytes at 512 | Mean edge jump at 256, U / V | Decision |
|---|---:|---:|---:|---|
| 02-06 | 11,134 | 30,118 | 40.6 / 44.1 | Fit cropped checks inside each framed unit. |
| 02-09 | 10,154 | 27,434 | 3.4 / 5.1 | Wrap around the cone, clamp vertically. |
| 03-05 | 32,330 | 107,602 | 22.5 / 27.3 | Fit each fan and tail to a single panel. |
| 03-07 | 24,220 | 62,114 | 11.5 / 26.6 | Repeat only along U. Clamp V at the trim. |

Both candidates were resized from the original JPEG with Sharp and encoded as WebP at quality 84 and effort 5. The edge check averages absolute per-channel differences between opposite edges in decoded 8-bit RGB. It is a screening measurement. Continuity also depends on the motif and UVs. The four selected 256 maps total 77,838 compressed bytes and an estimated 1.33 MiB for RGBA8 with full mips.

The 768 × 432 WebGL captures use Chromium with SwiftShader. Framing matches `b5adfe57` for the four comparisons. The capture harness uses a 19 m far plane indoors and 47 m at Arrival. Blue or black in the distance can be a capture cutoff. The standalone viewer retains 750 m. The cart eye is 1.03 m. These measurements cover the Spring Arcade study and do not establish gameplay FPS.

The combined standalone file grew from 42,982,293 to 43,997,170 bytes, including the arrival kit and Neon’s seven scene applications. The full scene inventory moved from 6,821,258 to 6,827,439 triangles before culling. The four primary material meshes and three arrival meshes passed decoded-image and UV checks. The viewer still reports 123 cameras and 1,106 items across 75 stock runs.

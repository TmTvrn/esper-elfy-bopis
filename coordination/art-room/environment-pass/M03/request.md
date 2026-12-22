### M03 · Sky Canteen pendant and Pantry Row

Baseline `1227babd`. Please wait for the integration SHA before any direct code patches. Match the [approved scene](https://github.com/TmTvrn/esper-elfy-bopis/blob/1227babd/coordination/art-room/scene-passes/01/08.png) and [Dripburger menu photo](https://github.com/TmTvrn/esper-elfy-bopis/blob/1227babd/docs/plans/park/spring-arcade/logos/dripburger-menu.png). The local turnaround is in `sheet.png`.

Review `artCanteenMenu` from [-13.48,7.32,5.26] toward [-18.72,8.09,6.63], FOV 69°, standing and cart, day and night. Check `artPantryCoolers` and `artPantryGondola` for adjacent fixture brightness.

**First priority** is the molded amber bun on the Dripburger ceiling lamp, in `docs/plans/park/spring-arcade/art-burger.mjs`, `build → burger → shell`. The pendant spans 2.00 × 1.59 × 1.88 m. The upper bun spans 1.81 m across and rises 0.616 m. Its UVs run one wrap along 5.69 m at the equator, U from east toward plan north, V from the underside center to the pole in nine profile steps. Use V .222–.889 for visible side and shoulder, fading detail at the pole. Isolate this profile before sampling a map because the other ingredients share UV space. Keep vertex shading, raised seeds and glowing underside. Leave the smaller burgers vertex colored.

**Nano Banana prompt**

> Orthographic seamless 4:1 horizontal material strip for the molded enamel shell of a giant toasted brioche bun lamp in a saturated fantasy food court. Subtle matte orange honey glaze, a few irregular caramel freckles in loose clusters 1–3 cm across on a 5.69 m wrap, soft baked amber mottling. Sparse, low contrast, abstract hand-painted theme park finish. Exact left-right tile, quiet edges top and bottom. Uniform neutral diffuse illumination. No sesame seeds, lettering, dark borders, perspective, gloss streaks, cast shadows, burger shapes or scenery.

Please supply a 4096 × 1024 master and a 512 × 128 sRGB WebP albedo modulation strip for the vertex-color batch. Optional registered linear roughness and tangent-space +Y normal at 512 × 128 for a lit-material test only. Skip extra decals. The winking girl, wordmark, Chromabyte, Bloom Tonic and Fireroot already use approved art. Keep the 512² pack atlas and 1024² cold-case atlas in `art-products.mjs` unchanged.

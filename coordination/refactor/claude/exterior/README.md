# Exterior prototype: mountain and candy meadow

Branch `claude/exterior-nature`. This is a prototype of the Explore store's outdoor surroundings in the private Display Lab. It is visual only and adds no colliders.

## What made the city

`floor/windows.js` built the city. It had two parts:

- A 2048 × 1024 canvas painted three rows of lit skyscraper silhouettes with spires on a 126 m sphere around the store. That sphere was also the sky.
- 37 3D towers stood 36–68 m in front of the shop. Each had window bulbs, roof bands, a spire, a gold mast and a ball tip.

You saw them through every front window, most clearly in the Attic (`before-skyline-color.jpg`). The flat `#211c47` background and the `#67507d` fog in `hall.js` only coloured the space between them. Toy displays inside that depict cities were left alone. The purple Starfall cliffs east of the forecourt also stay, because they read as crags.

## What changed

- **`floor/surroundings.js`** is new. `hall.js` calls it once with `surroundings(scene)`. It adds:
  - a gradient twilight sky dome with stars that follows the camera, so the far plane never clips it;
  - one terrain mesh: rolling meadow, a carved stream valley and a four-peak massif whose 270 m summit stands about 90 m behind the back wall. It uses vertex-colour bands for meadow, forest, violet rock and snow;
  - a glossy stream that only runs downhill. It comes off the mountain, passes behind the cliffs, crosses in front of the Luna deck and winds west;
  - instanced planting: broadleaf trees in candy colours, conifers up to the treeline, soft-serve swirl shrubs, giant lollipop flowers on cream sticks, petal flowers, spotted toadstools, boulders and puffy clouds.
- **Clear areas.** Planting stays outside a flat rectangle around the hall, annex, forecourt, Starfall cliffs, Luna deck and freight road (x −90…62, z −48…63). It also avoids the ORBIT 07 road tunnel lane, the freight road and the stream banks.
- **`floor/windows.js`** keeps the front glazing and the drifting lanterns. The skyline canvas, the sky sphere, the 37 towers and the 224 m ink ground box are gone. The lantern RNG starts from its old state, so the lanterns stay in place.
- **Fog.** Inside the hall and annex, the density stays 0.013. Outdoors it eases to 0.0045 over about 14 m. Exterior materials ignore scene fog and use baked distance haze toward `#c98aa8`, so the mountain reads as near and huge. The fog colour moved slightly from `#67507d` to `#6e5283`.
- **Assets.** There are no textures. Exterior meshes use 3 shared materials: Lambert, glossy Phong and the sky shader. The stream has its own Phong.

**Candy direction (Wonka and Disney principles only).** No characters, names or sets were recreated. I applied:

- oversized forms: lollipops 2.6–4.8 m tall and petal flowers up to 3 m;
- edible-looking shapes: two-tone spiral lollipops, soft-serve swirl shrubs and spotted toadstools;
- saturated candy colours on the planting;
- a glossy material on the sweets and the stream, with pale glints down the middle of the water.

The cheap waterfall is the existing Starfall falls. I didn't add a second waterfall.

## Numbers

These come from `renderer.info.render` after loading settled, with the same custom views, Playwright Chromium on SwiftShader and deviceScaleFactor 2.

| View | Draw calls before → after | Triangles before → after |
| --- | --- | --- |
| entrance (forecourt, facing store) | 540 → 554 (+14) | 1,289,864 → 1,562,762 (+272,898) |
| forecourt (west corner) | 534 → 548 (+14) | 1,311,585 → 1,584,483 (+272,898) |
| garden (Luna deck rail, facing out) | 10 → 21 (+11) | 35,388 → 298,718 (+263,330) |
| windows (ground floor, at the doors) | 36 → 50 (+14) | 145,370 → 398,732 (+253,362) |
| skyline (Attic front windows) | 33 → 47 (+14) | 168,888 → 422,250 (+253,362) |
| overview (high, south-west) | 1031 → 1045 (+14) | 2,248,995 → 2,502,357 (+253,362) |

Geometry added, per draw:

| Part | Triangles |
| --- | --- |
| Terrain and mountain | 57.8k |
| Swirl shrubs | 66.9k |
| Lollipops | 39.2k |
| Conifers | 24.8k |
| Crowns | 24.0k |
| Trunks | 21.4k |
| Flower heads, centres and stems | 31.0k |
| Clouds, toadstools, boulders, stream and sky | 17.0k |

That totals about 282k triangles in 15 draws, minus the retired 126 m sphere (one draw).

## Screenshots

Each view has a `-color.jpg` and a `-gray.jpg`: `entrance`, `forecourt`, `garden`, `windows`, `skyline` and `overview`. `before-entrance-color.jpg` and `before-skyline-color.jpg` show the city version.

## Tests

- `npm --prefix game test` passes (65/65).
- The Display Lab glob `node --test tools/*.test.mjs` passes 2264 of 2277 tests and skips 1. The 12 failures also fail on `origin/main` in this checkout: the cast and sculpt tests report `fetch failed`, and `originals.test.mjs` needs `pack-study` LFS PNGs that aren't hydrated here. They are unrelated to this change.
- One existing assertion in `tools/shuttle-life.test.mjs` required the retired town towers. It now checks only that the lanterns clear the mooring.
- No tests were added.

## Open questions for Steven

1. **Mountain placement.** It sits behind the roof, slightly east. It towers over the sign from the forecourt, but you can't see it from inside the store, because the store has no rear windows. Should it move beside the store so the front windows also frame it?
2. **Time of day.** I kept the existing twilight and stars. Would you rather have a brighter golden-hour or daytime sky for the candy meadow?
3. **Candy level.** Is this candy level right, or should it go further, for example with gumdrop hills, striped trees or a syrup-coloured stream?
4. **Triangle budget.** The change adds about 250–270k triangles in every view, even inside, because the sky and the terrain always draw. If that's too much, the easiest cuts are the terrain grid (170² cells), the swirl-shrub detail and the far conifers.
5. **Outdoor fog.** Outdoors, fog now thins as you leave the hall, so the forecourt and facade look less purple-hazed than before. Is that acceptable?
6. **Starfall cliffs.** Should the purple cliffs east of the forecourt be retinted to match the mountain rock, or kept as they are?

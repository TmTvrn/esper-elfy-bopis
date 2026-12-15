# Lighting study: simple geometry, stylized light

15 Dec 2026. Sources pinned to commits: noclip `2cebac2a`, three.js `d849e5cf`.

## Network report

Blocked by this session's proxy (the request to allow them was declined): youtube.com (8rCRsOLiO7k, mnxs6CR6Zrk, f1sUPUGu9iw), blog.mecheye.net, noclip.website, threejs.org, pedro876.github.io. **The three videos were not watched.** The video timestamps in `docs/art.html` are unverified here. Its link `Main.ts#L2661-L2720` is past the end of today's 1389-line file.

## Observations (read in source)

- **Vertex colors and textures are separate layers.** Wind Waker in noclip has the toggles "Enable Vertex Colors" and "Enable Textures" ([Main.ts L330-341](https://github.com/magcius/noclip.website/blob/2cebac2a5d1d7c44535397a14f51e764ca823767/src/ZeldaWindWaker/Main.ts#L330-L341)).
- **One palette for actors, four for scenery.** `actCol` and `bgCol[4]` (ambient C0 and diffuse K0) are blended between authored palettes over time ([d_kankyo.ts L56-57](https://github.com/magcius/noclip.website/blob/2cebac2a5d1d7c44535397a14f51e764ca823767/src/ZeldaWindWaker/d_kankyo.ts#L56-L57), [L387-395](https://github.com/magcius/noclip.website/blob/2cebac2a5d1d7c44535397a14f51e764ca823767/src/ZeldaWindWaker/d_kankyo.ts#L387-L395)).
- **Fog is atmospheric depth.** Each palette sets the fog color and start and end distances (same lines).
- **Toon ramps are textures.** `ZAtoon` and `ZBtoonEX` are bound per model ([Main.ts L206-218](https://github.com/magcius/noclip.website/blob/2cebac2a5d1d7c44535397a14f51e764ca823767/src/ZeldaWindWaker/Main.ts#L206-L218)).
- **Grounding uses cheap shadows.** A simple shadow is a box aligned to the floor normal. Its opacity fades with height above the ground. The code comment says the game keeps the shadow's shape consistent instead of projecting it accurately. ([d_drawlist.ts L736-786](https://github.com/magcius/noclip.website/blob/2cebac2a5d1d7c44535397a14f51e764ca823767/src/ZeldaWindWaker/d_drawlist.ts#L736-L786)). Actors pick a real or simple shadow ([d_a.ts L6843-6853](https://github.com/magcius/noclip.website/blob/2cebac2a5d1d7c44535397a14f51e764ca823767/src/ZeldaWindWaker/d_a.ts#L6843-L6853)). Mario Galaxy uses sphere, oval and cylinder shadow volumes ([Shadow.ts L490-656](https://github.com/magcius/noclip.website/blob/2cebac2a5d1d7c44535397a14f51e764ca823767/src/SuperMarioGalaxy/Shadow.ts#L490-L656)).
- **What three.js offers.** `MeshToonMaterial` has `gradientMap`, `lightMap` and `aoMap` ([L67-109](https://github.com/mrdoob/three.js/blob/d849e5cf9e21939bdf2a368e8fd4450956d59c50/src/materials/MeshToonMaterial.js#L67-L109)). There are also `Material.vertexColors` ([L102](https://github.com/mrdoob/three.js/blob/d849e5cf9e21939bdf2a368e8fd4450956d59c50/src/materials/Material.js#L102)), linear `Fog` ([L22](https://github.com/mrdoob/three.js/blob/d849e5cf9e21939bdf2a368e8fd4450956d59c50/src/scenes/Fog.js#L22)) and `HemisphereLight` ([L27](https://github.com/mrdoob/three.js/blob/d849e5cf9e21939bdf2a368e8fd4450956d59c50/src/lights/HemisphereLight.js#L27)).
- **The store today.** One `MeshLambertMaterial` with per-instance colors, plus ambient light, sun and fill. No fog and no shadows (`game/src/render/world-view.js`, `lights.js`, `instanced-boxes.js`).

## Proposals to test (not decisions)

1. **Floor-darkening vertex colors.** Bake an occlusion gradient onto gondola and wall boxes, darker at the floor. Toggle it the way noclip does to check it carries shape with textures off.
2. **Two palettes.** Light scenery and characters from separate ambient and diffuse colors, as `bgCol` and `actCol` do. Tune them per department.
3. **Fog for depth.** Try linear `Fog` with the ceiling gray, starting around 25 m. Compare long sightlines down the 80 m loop aisle.
4. **Blob shadows.** Put a soft circle decal under the player and shoppers, fading with height. Measure cost against one shadow-mapped key light.
5. **Toon ramp on characters only.** Use a 2–3 step `gradientMap` on characters and keep scenery Lambert. Rotate a character under the key light and check the face reads.
6. **A baked lightmap.** Try one on the counter area through `lightMap`. Confirm a pulled box leaves no baked shadow behind.

Check each at `?shot=entrance`, `shelf_close` and `overview`, with WebGPU and `&renderer=webgl`.

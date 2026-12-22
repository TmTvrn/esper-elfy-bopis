### M04 • Fossil Dig and Understone • baseline `1227babd`

Neon, please wait for the integration SHA before direct code patches. Keep the existing vertex shading, lights, route clearances, stock and switches. Both batches currently lack UVs. Please test at standing and cart heights in day and night.

**SS02 NN01 • [roomFossil concept](https://github.com/TmTvrn/esper-elfy-bopis/blob/1227babd/coordination/art-room/scene-passes/02/01.png)**
Level 0, eye [-9,1.68,58.2], aim [-11,3.22,64], 71°. In `docs/plans/park/spring-arcade/fittings.mjs`, `scenic()` sky-sieve, use on the 3.02 × 1.53 m local skull, 0.86 × 0.62 m cheek fins and 8.16 m spine. Local face +u right, +v up. For vertebrae use longitudinal +x and height +y. Repeat every 0.64 m. Mask off sockets, pores, metal, teeth and eye gems.

Nano Banana prompt — “Seamless 2048 square orthographic tile of polished fossilized alien bone for a colorful toy museum, warm saddle ivory, biscuit and pale apricot. Thin growth crescents, occasional flecks of amber calcite and sparse pin-sized pores. Gentle tonal variation, clean continuous surface. Flat diffuse color, no lights, shadows, bevels, holes, outlines, lettering or seams.”

**SS03 NN03 • [artCave concept](https://github.com/TmTvrn/esper-elfy-bopis/blob/1227babd/coordination/art-room/scene-passes/03/03.png)**
Level 0, eye [-7.5,1.7,58.6], aim [-1,1.2,58.6], 70°. In `docs/plans/park/spring-arcade/art-cave.mjs`, `build()` around `wallShardling()`, stepped basalt fracture surrounding the 2.1 × 1.9 m cavity. Use world −x across and +y up, one repeat per 1.2 m. Leave the hero, inner teal seam and clamps clear.

Nano Banana prompt — “Seamless 2048 square orthographic tile of matte dark plum basalt, broad subtle violet mineral layers sweeping up to the right, occasional thin dusty mauve inclusions, sparse slate chips and angular stress marks. Restrained contrast. Diffuse color only. No lighting, glowing veins, outlines, lettering, crystals, shadows or borders.”

For each supply sRGB base color plus aligned linear height, tangent normal and roughness for review. Start with 512² runtime base, neutralized for vertex modulation. Test 512² normal only if moving to a lit material. Keep height and roughness as masters. Optional 256 × 64 pale fossil growth-ring trim for jaw edges, U along the jaw.

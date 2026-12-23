# Save Sparky · Seven figures from the second Neon review

[Review index](../README.md) · [First seven](../neon-01/finished.md) · [Source sculpts](../../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/) · [Floor finish](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-2-finish.js)

**All seven are on the private floor when their files are installed.** The [selector](../../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js) admits each GLB independently. Use `?cast=vendor2` to see the incoming studies and `?cast=original` for the packed edition. The normal route applies the finish once to the copy shared by every shelf and the in-hand view. The source GLBs from `208a0bb`, `175312c` and `2cb25b2` remain unchanged.

## In hand

Read each row from the square Gallery portrait through packed, source, finished and a second angle of the finished figure. All four 3D views use the [pickup renderer](../../../../art-source/shelf-atlas/display-lab/floor/figure-preview.js), [game lights](../../../../archive/gray-store/src/render/lights.js), [layout intensities](../../../../archive/gray-store/data/layout/settings.json) and [hall colors](../../../../art-source/shelf-atlas/display-lab/floor/hall.js).

![Periscout, Trunkle and Patchgrowl compared with the portrait, original casts and Neon studies](trinkets.webp)

* **Periscout** tips the binocular head toward one shoulder. The pennant now swings out beside the striped saddle. Lighter brass separates the telescoping collars. The rebuilt flag, goggles and legs cost 384 extra triangles, the sole increase in this group.
* **Trunkle** has a dark violet throat and a brighter amethyst glow along the lip. The individual golden fangs stand out against the recess as the lid turns away.
* **Patchgrowl** keeps the red button on the portrait’s left, the crossed stitches, frayed stuffing and individual patterned paws. The light catches the zipper and the red and teal fabric without obscuring the plaid.

![Drizzle Bead, Bow Spectra, Lanterngrin and Orbitot in the same five views](lights.webp)

* **Drizzle Bead** has six harp strings with suspended drops and distinct ivory highlights. Cooler slate on the bowl separates the row of black eyes from the woven lid.
* **Bow Spectra** holds the arch against cool faceted stone. Softer emission keeps the individual stripes distinct across the raised knee.
* **Lanterngrin** keeps the light in the paper globe. A stronger red on the woven tassels and curled handle helps them read against the theater curtains.
* **Orbitot** opens the claws around its grin. The dark lining now curves forward behind the teeth. The chrome and dome catch moving highlights as the viewer turns the figure. The new coil and dome are painted onto an opaque surface. The original has a separate transparent shell. On a missing study the loader restores both original parts.

## Fixture fit

![Finished casts at their display heights, including both the large and pocket editions of Orbitot](fixtures.webp)

These isolated close views use the hall’s poses, fixture solids and lights. Neighboring figures, signs and the rest of the room are omitted. The seven figures occupy 30 positions at ten stops, all with direct pickup at both 1.65 m walking and 0.95 m cart eye height. The [focused test](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpts-2.test.mjs) checks bottom vertices against a single level support in both editions at the 22 wall positions. The [shared floor suite](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/batch-casts.test.mjs) covers the remaining displays, the rest of the installed creatures and the pickup rays.

| Display | Change and result |
| --- | --- |
| [Little Inventors](../../../../art-source/shelf-atlas/display-lab/floor/invent-wall.js) | The circular brass top now supports all four pegs. Several tips previously hung 32 mm above the lower disk. |
| [Puzzle Palace](../../../../art-source/shelf-atlas/display-lab/floor/puzzle-wall.js) | The small chests move back 16 mm. All four chests sit on the counter. The outer pair now clear the gold rail by 15.15 mm. |
| [Soft Studio](../../../../art-source/shelf-atlas/display-lab/floor/sky-walls.js) | The deeper sewing basket and shallower turn bring all four paws inside the scalloped edge. The former pose buried the new figure 93.61 mm into a scallop. |
| [Splashworks](../../../../art-source/shelf-atlas/display-lab/floor/splash-wall.js) | Centering the harpist on a 1.421 m cap supports all six feet. The packed version also clears the rear panel by 19.32 mm. |
| [Prism Play](../../../../art-source/shelf-atlas/display-lab/floor/prism-wall.js) | Ending the violet base below the ivory surface removes the flickering top faces beneath the planted foot. |

## Geometry and materials

| Gallery / ID | Triangles packed → floor | Stored vertices packed → floor | Closed shells | Finished span X, Y, Z | Pickup luma source → floor |
| --- | ---: | ---: | ---: | --- | ---: |
| 19 · `goggle_strider` | 2,224 → 2,608 | 2,294 → 4,545 | 56 | .497, 1, .526 | 84.8 → 110.7 |
| 31 · `maw_chest` | 4,079 → 2,446 | 4,518 → 3,132 | 72 | 1, .969, .745 | 42.9 → 65.5 |
| 48 · `patchgrowl` | 3,807 → 3,320 | 5,142 → 2,689 | 32 | .957, 1, .654 | 84.3 → 97.7 |
| 55 · `drip_harpist` | 6,848 → 3,132 | 8,082 → 2,574 | 65 | .867, 1, .596 | 91.6 → 110.6 |
| 64 · `prism_titan` | 5,744 → 3,272 | 6,669 → 6,641 | 51 | .992, 1, .439 | 93.3 → 103.5 |
| 111 · `lanterngrin` | 4,896 → 3,236 | 5,984 → 2,657 | 44 | 1, .975, .537 | 114.3 → 117.5 |
| 116 · `orbitot` | 5,796 → 3,360 | 6,051 → 2,343 | 32 | .848, 1, .700 | 112.4 → 129.4 |

Counting each design once and including Orbitot’s packed shell, the total falls from **33,394 to 21,374 triangles** and **38,740 to 24,581 stored vertices**. The finished casts contain 11,331 exact welded positions and 352 closed shells. Each forms a single contact assembly with no strict edge-through-face crossings. Luma is the mean Rec. 709 value of sRGB pixels with alpha at least 230 in the 640 px pickup image, on a 0–255 scale.

The seven files total 15,364,420 bytes. Each holds a single named mesh with one opaque, double-sided PBR material and four embedded 1,024 px PNG textures. Patchgrowl includes an emission map with glTF’s default zero factor. The other six emit light. Bow Spectra and Orbitot also specify `KHR_materials_emissive_strength`.

Three source corrections are applied only to the loaded geometry. Trunkle’s inner rim had eight reversed triangles starting at face 18. Bow Spectra’s rainbow had sixteen reversed cap triangles starting at face 2520. Reversing each group and its separate vertex normals restores a consistent winding. On Drizzle Bead, three triangles at the bow tip overlapped the first raindrop by 4.11 square texels in total. Pulling U back by seven texels on vertices 1586–1588 clears all three overlaps.

From `art-source/shelf-atlas/display-lab`, run `node --test tools/vendor-sculpts-2.test.mjs tools/batch-casts.test.mjs tools/cast-contacts.test.mjs`. The first suite pins the incoming files, reproduces the three source defects, checks the repaired geometry and exercises the missing-file fallback.

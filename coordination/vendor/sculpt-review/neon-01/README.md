# Save Sparky · Seven Neon exports

[Review index](../README.md) · [Source GLBs and build notes](../../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/) · [Source and fit tests](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpts.test.mjs)

**All seven now have [finished floor editions](finished.md).** The initial review below recommended six for installation and flagged Mercurial for a separate finish. These sheets record the incoming GLBs through Chalkfiend at `82bc214`. A later in-game finish can change color, silhouette, surface mapping or cost. Keep the packed versions available for comparison and partial installations.

## Pickup review

Each row starts with the square Gallery portrait. The other three views come from the [hand renderer](../../../../art-source/shelf-atlas/display-lab/floor/figure-preview.js) using [game lights](../../../../archive/gray-store/src/render/lights.js), [layout intensities](../../../../archive/gray-store/data/layout/settings.json) and [hall colors](../../../../art-source/shelf-atlas/display-lab/floor/hall.js). The last column turns the raw study a quarter turn.

![Mercurial, Rimefang and Cindermaw in the Gallery, packed and in both Neon inspection poses](ink-frost.webp)

* **Mercurial** has a stronger grin and better eye sockets. The metal reads as charcoal under the shop lights. The portrait shows five orbiting drops and the packed edition has four. The raw body lacks both sets. Restore the silver, pink and blue reflections and the five drops, then check the silhouette against both the Ink Parade island and the front window.
* **Rimefang** merits a specific budget of 3,242 triangles. The new profile restores a row of long icicles, an open jaw, the snowy crest and readable blue eyes. The 1,706-triangle original loses the mouth in the face.
* **Cindermaw** keeps visible cracks between the individual rocks, a molten brow and a bright center set behind the teeth. Keep the dark rocks. Confirm the brighter flow still stands out against the flames on the display.

![Embersight, Vesselwraith, Snorkmaw and Chalkfiend in the Gallery, packed and in both Neon inspection poses](shelf.webp)

* **Embersight** has the full thermal gradient, luminous face, claws and intact spine. The profile now separates the front and rear limbs. Keep the blue fingertips.
* **Vesselwraith** regains the missing bottle, bubbles and acid meniscus. Lift the amber face and clasped fingers without losing the smaller eye under its heavy brow.
* **Snorkmaw** saves 10,077 triangles and retains the warning stripes, bent pipes, tusks and raised fist. A little more contrast on the hands and lower jaw would help on the blue lift.
* **Chalkfiend** has clean scribbles across the board, distinct fingers and a dusty chalk tip. Lighten the claw outlines and flecks for the small hanging packets.

## Fixture review

![Unmodified Neon materials in eight isolated displays, including the two poses for Snorkmaw](fixtures.webp)

These are close views of the relevant fixture solids and raw GLBs at their floor positions. They use the same lights, local poses and geometry as the hall. Signs, neighboring merchandise and the rest of the room are omitted. The lift has its actual moving deck. Seven IDs occupy 13 positions across nine stops. All eight stationary stops allowed direct pickup at 1.65 m and 0.95 m eye heights. The moving copy of Snorkmaw at Lift Crew is display-only.

| Fixture | Adjustment | Minimum clearance with packed / incoming cast |
| --- | --- | --- |
| [Frostfire](../../../../art-source/shelf-atlas/display-lab/floor/duet-ends.js) | Move Rimefang 8 mm forward on the snow shelf | 47.43 / 4.69 mm to the blue panel |
| [Gloop Lab](../../../../art-source/shelf-atlas/display-lab/floor/island-casts.js) | Raise Vesselwraith 2 mm to clear the lime cap, shorten the three suspended drops and move them closer together | 13.00 / 13.00 mm vertically to the last drop |
| [Vinyl Vault](../../../../art-source/shelf-atlas/display-lab/floor/vinyl-walls.js) | Turn the large Chalkfiend from 0.211 to 0.080 radians. Moving it forward let a toe overhang. | 32.08 / 13.63 mm to the vault disk |

The former poses put Rimefang 3.31 mm inside its panel, Vesselwraith 24.96 mm inside a drop and Chalkfiend 55.85 mm inside the disk. The latter two also clipped in the packed edition. The new checks compare the full bounds to each obstruction and place the contact vertices inside the stand. Snorkmaw clears the rear wall, both cables and top beam throughout the vertical stroke. Downward rays from its feet hit the moving deck at both endpoints.

## Load and geometry checks

The [existing selector](../../../../art-source/shelf-atlas/display-lab/floor/collectibles.js) can use the same single named mesh and exact `extras.model` lookup. Unlike earlier edition paths, these files use `vendor-art/sculpts/<id>/<id>.glb` under `studies/neon/`. All seven packed bodies use baked vertex paint with no extra glass node to remove. Even the new bottle uses a single opaque, double-sided material. Each study contains four distinct 1,024 px PNG maps for base color, normals, combined occlusion/roughness/metalness and emission. No external texture requests are needed. All seven use emission, including Chalkfiend’s faint 0.01 factor. Cindermaw and Snorkmaw also use `KHR_materials_emissive_strength`.

| Gallery / ID | Triangles packed → study | Vertices packed → study | Welded / closed shells | Minimum corner dot | GLB MiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| 5 · `chrome_splat` | 2,770 → 1,924 | 2,068 → 4,269 | 970 / 4 | .436 | 1.00 |
| 7 · `ice_maw` | 1,706 → 3,242 | 1,264 → 6,220 | 1,779 / 79 | .477 | 3.63 |
| 8 · `magma_boulder` | 4,606 → 2,290 | 2,805 → 5,078 | 1,237 / 46 | .723 | 3.10 |
| 11 · `thermal_brute` | 4,597 → 3,472 | 4,373 → 2,586 | 1,828 / 46 | .559 | 1.41 |
| 15 · `flask_imp` | 6,530 → 3,348 | 6,893 → 2,628 | 1,784 / 62 | .498 | 2.10 |
| 18 · `hazard_ogre` | 13,281 → 3,204 | 14,390 → 2,770 | 1,696 / 49 | .257 | 2.35 |
| 70 · `chalkfiend` | 5,344 → 2,584 | 7,572 → 6,293 | 1,336 / 22 | 1.000 | 3.70 |

Unique meshes total 38,834 → 20,064 triangles and 39,365 → 29,844 stored vertices. The optional files total 18,129,768 bytes. All 308 shells have outward winding, positive corner normals and zero strict edge-through-face crossings. Each raw cast is one contact assembly. Welding uses exact shared positions across texture seams.

| Figure | Packed span → study span in X, Y, Z | Normal scale / effective emission | Pickup luma packed → study |
| --- | --- | ---: | ---: |
| Mercurial | 1, .980, .354 → 1, .980, .377 | .55 / .90 | 116.4 → 54.0 |
| Rimefang | .597, 1, .900 → .589, 1, .910 | .85 / 1.00 | 169.6 → 156.0 |
| Cindermaw | .922, 1, .863 → .951, 1, .913 | .90 / 1.65 | 68.4 → 63.0 |
| Embersight | .833, .872, 1 → .788, .852, 1 | .75 / .92 | 91.8 → 91.7 |
| Vesselwraith | .693, 1, .530 → .705, 1, .607 | .85 / .65 | 103.6 → 72.7 |
| Snorkmaw | .868, 1, .610 → .890, 1, .617 | .85 / 1.25 | 85.4 → 76.7 |
| Chalkfiend | 1, .800, .280 → 1, .826, .286 | .78 / .01 | 109.2 → 72.5 |

Cindermaw’s depth, Embersight’s width and Vesselwraith’s depth differ by over .04 units. Use the reviewed dimensions for these three. Luma is mean Rec. 709 luma on sRGB values from the 640 px pickup, excluding pixels with alpha below 230. It measures contrast changes at the same angle.

**Mercurial’s source has one UV fault.** The exported coordinates of triangles 42 and 717 overlap by 1.19 square texels. Moving only V on vertex 558 by +0.25/1024 clears it. The [guarded adjustment](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-finish.js) checks the original coordinate before touching the loaded UV attribute. All source GLBs stay unchanged.

From `art-source/shelf-atlas/display-lab`, run `node --test tools/vendor-sculpts.test.mjs`. The audit reproduces the Mercurial overlap and checks the corrected UVs before adding any satellites. It checks the other six exports directly.

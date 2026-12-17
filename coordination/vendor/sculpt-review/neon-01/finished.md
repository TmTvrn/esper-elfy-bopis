# Mercurial through Chalkfiend · floor editions

All seven [Neon studies](README.md) reached the private [Display Lab](../../../../art-source/shelf-atlas/display-lab/README.md) in `9cb854f`. The [finish](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-finish.js) runs on the loaded model. The GLBs and their embedded textures stay intact. Use a regular visit for the finished toy, add `&cast=vendor` for the source study or `&cast=original` for the packed figure.

![Square Gallery portraits, original packs, Neon studies and the finished Mercurial, Rimefang and Cindermaw](finished-ink-frost.webp)

## Silver, ice and lava

**Mercurial** gets five low-poly drops like the portrait. They share one material and draw with the main splash. The new geometry uses the empty gutter to the left of the atlas. A quarter-texel nudge to one texture coordinate clears the [incoming overlap](README.md#load-and-geometry-checks) between faces 42 and 717. A white ceiling stripe and two bands of reflected pink and blue move across the chrome as the figure turns. The eye and mouth textures stay clear of that effect.

The six pieces contain 2,324 triangles. That includes 400 triangles for all five droplets. The packed figure has 2,770 triangles, with only four detached drops. In the main inspection pose, the fraction of Mercurial below 40 luma fell from 23.1% to 3.3%. The number of pixels over 250 fell from 359 to 209.

**Rimefang** gets cooler blue ridges against white snow, with a distinct gap between the irregular rows of icicles. Its 3,242 triangles exceed the old 1,706-triangle budget to restore the crown and open jaw. **Cindermaw** has brighter basalt facets around the eyes and teeth so each rock reads against the molten core.

![Four square Gallery portraits and the original, Neon and final Embersight, Vesselwraith, Snorkmaw and Chalkfiend](finished-shelf.webp)

## Four more faces

* **Embersight** keeps a hot face above deep blue claws, with violet at the cool ends of the thermal gradient.
* **Vesselwraith** gets bronze highlights on the face and clasped hands. The smaller eye remains tucked under the brow. Look through the bottle for the row of bubbles.
* **Snorkmaw** gets lighter knuckles and warm planes on the lower jaw. Both Rampart copies and the moving Lift Crew rider share a single cast. The deck stays with the rider through the full stroke. Pick up either stationary copy at Rampart.
* **Chalkfiend** gets lighter chalk dust on the fingers, cool slate under the white lines and a bright outline on the scrawl.

## Measurements

The reference column uses the original square Gallery JPEGs. Each toy view uses the [hand renderer](../../../../art-source/shelf-atlas/display-lab/floor/figure-preview.js) with the [three hall light colors](../../../../art-source/shelf-atlas/display-lab/floor/hall.js). These are front-view means of Rec. 709 luma on sRGB channels from 0 to 255, measured on the 640 × 640 canvas before compression. Pixels with alpha below 230 are excluded.

| Figure | Packed | Neon input | Floor | Floor triangles | Positions |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mercurial | 116.4 | 54.0 | 118.9 | 2,324 | 2 |
| Rimefang | 169.6 | 156.0 | 168.7 | 3,242 | 1 |
| Cindermaw | 68.4 | 63.0 | 69.8 | 2,290 | 1 |
| Embersight | 91.8 | 91.7 | 94.4 | 3,472 | 1 |
| Vesselwraith | 103.6 | 72.7 | 94.2 | 3,348 | 1 |
| Snorkmaw | 85.4 | 76.7 | 84.7 | 3,204 | 3 |
| Chalkfiend | 109.2 | 72.5 | 96.0 | 2,584 | 4 |

For these seven distinct characters the total falls from 38,834 to 20,464 triangles. Counting all thirteen positions before culling gives 84,198 to 36,948 triangles. All thirteen use the existing figure IDs. Neither the eight static viewing stops nor the moving lift needs a copied character model.

From `art-source/shelf-atlas/display-lab`, run `node --test tools/{vendor-sculpts,vendor-sculpt-finish,batch-casts}.test.mjs` in Bash. The checks cover source hashes, the UV repair, mesh integrity, shell contacts, [fixture adjustments](README.md#fixture-review), lift travel, missing installations and direct pickup at 1.65 m and 0.95 m eye heights.

## Floor and installation checks

![Rimefang and Cindermaw at the live Frostfire endcap, with the pickup prompt on Rimefang](frostfire-floor.webp)

At the twenty-five figure milestone, Chromium verified 54 placement records across five installation modes. The full installation and the vendor comparison each requested 25 sculpts once. Simulated metadata for Mercurial, Snorkmaw and one new Cabinet file fetched four, including the previous matched pair. Empty metadata and the packed comparison fetched zero. The moving Snorkmaw used the same geometry and material as both stationary copies. No requests failed.

At all eight static visits, pressing **E** opened the expected figure. Its front view and the quarter turn with **.** matched the corresponding 640 × 640 hand renders byte for byte. These sixteen checks include both Mercurial stops.

Continue to [Periscout through Orbitot](../neon-02/) and [Groundkeep through Pluvia Grey](../neon-03/).

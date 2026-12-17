# Groundkeep through Pluvia Grey · nine floor editions

The [private Display Lab](../../../../art-source/shelf-atlas/display-lab/README.md) uses these nine studies when their GLBs are present. The [shared finish](../../../../art-source/shelf-atlas/display-lab/floor/cast-finish.js) applies [the group’s repairs](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-3-finish.js) once to each freshly loaded figure. Each placement and pickup shares that result. The source files and their four 1024 × 1024 maps are unchanged.

Each row starts with the square Save Sparky Gallery image. The three model columns use the lab’s hand renderer and hall lights. Compare the current floor with `&cast=vendor3` for the original Neon inputs or `&cast=original` for the packed figures.

## Five fingers, two boots and a tangled belt

![Groundkeep, Buzzglow and Countess Driftbell with the original portraits, packed models, Neon inputs and final finishes](reef.webp)

* **Groundkeep** opens the wrist so daylight shows between the five yellow-green prongs. The hood and eyelids retain their moss colors. The reef beside the main plinth clears the finished cast by 29.70 mm and the packed one by 34.63 mm.
* **Buzzglow** has a cool steel frame around the spiral eyes. Both boots had inward-facing tops and soles. Reversing 32 triangles and their flat normals restores two closed outward-facing boots. The LED bands keep their color.
* **Countess Driftbell** had two long whips crossing UV islands for the silver belt. Each now has its own strip in an aqua-to-orchid gradient. Six texels separate adjacent strips. All eleven belt links stay on their original paint. The dark velvet gloves pick up a cool highlight.

## Treads, flight gear and a fang

![Rollergeist, Dahl Ironbloom and Pipkin Wisp compared against the same Gallery portraits](accelerate.webp)

* **Rollergeist** gets a brighter teal chassis, magenta speaker rims and lighter tread. The antenna, paint drips and yellow wheel flashes remain separate from the face.
* **Dahl Ironbloom** gets a wider brow and four swept tufts of white hair above the horns. A narrow part of the cargo pocket now uses the intact cloth area beside the boot, clearing both UV islands. The gold bolt behind the hero sits farther back. The nearest decoration clears the floor and packed editions by 8.31 mm and 6.04 mm.
* **Pipkin Wisp** keeps the pointed fang. The two eyes slope down toward the nose, with their white highlights intact. The small arms pick up pale cyan against the darker body stripes.

## High wire, ice and rain

![Vault and Tumble, Isolde Coldfire and Pluvia Grey beside the Gallery portraits, packed editions and Neon inputs](stage.webp)

* **Vault and Tumble** keep the opposite expressions and red clubs. The pale vests have neutral highlights so both purple sleeves stand out.
* **Isolde Coldfire** has cooler knit panels and a brighter white coat. A blue disc supports the skates. The snowbank now curves behind them, leaving the spiked soles visible in either edition.
* **Pluvia Grey** keeps the single exposed eye. Blue highlights separate the seven teardrops from their fine thread. The cloud, hair and knit dress have different values against the yellow raincoat.

![Pluvia Grey beside the Cloud Choir sign, with the in-game pickup prompt](cloud-choir.webp)

## Costs and pickup measurements

The luma columns use Rec. 709 weights on sRGB values from the front-facing 640 × 640 pickup canvas, excluding alpha below 230. The measurements precede WebP compression. Triangle counts include every material part of the packed figure.

| Character | Packed triangles | Final triangles | Packed luma | Input luma | Final luma | Placements |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Groundkeep | 3,685 | 2,256 | 143.5 | 78.9 | 111.4 | 2 |
| Buzzglow | 3,914 | 3,198 | 69.8 | 62.5 | 86.6 | 5 |
| Countess Driftbell | 5,675 | 3,378 | 129.2 | 107.3 | 123.9 | 2 |
| Rollergeist | 2,564 | 2,080 | 95.1 | 77.5 | 95.2 | 5 |
| Dahl Ironbloom | 9,159 | 3,322 | 80.4 | 63.2 | 84.5 | 2 |
| Pipkin Wisp | 2,086 | 1,852 | 152.3 | 159.0 | 162.0 | 6 |
| Vault and Tumble | 5,358 | 3,488 | 140.1 | 122.9 | 131.5 | 3 |
| Isolde Coldfire | 5,475 | 3,276 | 183.2 | 157.5 | 171.8 | 4 |
| Pluvia Grey | 19,683 | 3,488 | 118.3 | 90.0 | 104.0 | 1 |

Across the nine distinct models, the count falls from 57,599 to 26,338 triangles. Counting all 30 placements before culling gives 139,601 to 82,470 triangles. All nine are single connected assemblies with no strict self-crossings. The photos and GLBs still belong to the private review collection.

## Verification

Run `node --test tools/{vendor-sculpt-3-finish,batch-casts,cast-contacts}.test.mjs` in Bash from `art-source/shelf-atlas/display-lab`. The tests cover source fingerprints, the three mesh repairs, pose changes, shelf support, carton fit and aiming at every stop from 1.65 m and 0.95 m eye heights.

The browser installation check covered 114 placements for 41 characters. Full installation and `vendor3` each fetched 41 GLBs once. Partial metadata for Driftbell, Isolde and half the Cabinet pair fetched four, including the previous matched pair. Empty metadata and `original` fetched zero. These five passes had no failed requests. The packed models for Driftbell and Pluvia each have an opaque body and a transparent shell. The replacement suppresses both parts. If either file disappears before loading, both packed parts return for that figure.

![Groundkeep and Countess Driftbell under the Abyss Club sign](abyss.webp)

A full-floor pass opened, turned and closed the figures at all fourteen static stops. The front and quarter-turn captures matched all 28 expected 640 px PNGs byte for byte. One unrelated Plume Shard sign returned 404 during the run. The same URL returned 200 after the server refreshed its asset list.

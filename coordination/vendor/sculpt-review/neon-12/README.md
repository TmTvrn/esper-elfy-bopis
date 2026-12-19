# Slyburrow through Smoulderjaw

These nine [installed figures](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-12-finish.js) use 17,716 triangles, down from 21,524 in the packed set. They have thirteen placements at twelve stops. Each comparison shows the Gallery, the prior toy, the Neon mesh and the finish in the store’s pickup light. The fixture views omit signs and surrounding stock.

## The puppet theatre and the orbit

![Slyburrow, Nebulurk and Gutterwick in four views](slyburrow.webp)

**Slyburrow** lifts a heel and tips the bowler. The split between the ears reveals the brass buttons on the checked vest. **Gutterwick** cups a hand beside the listening ear. A 22 mm move toward the edge of the [lower balcony](../../../../art-source/shelf-atlas/display-lab/floor/shadow-shelf.js) frees the trailing boot from the light behind it. Both toys have raised glass pupils.

**Nebulurk** banks left with one fin high. The tail sits on a wider blue disc [between the flippers](../../../../art-source/shelf-atlas/display-lab/floor/original-fronts.js). The closest measured vertex sits 17.65 mm from the sloping hoop. At the [Starline bench](../../../../art-source/shelf-atlas/display-lab/floor/plush.js), the smaller copy turns toward the aisle, clear of the larger Eddy Spiral.

![Two puppets on a shared balcony and Nebulurk above the orbital game and the sample counter](mounts-1.webp)

## A hanging bag and two games

![Ricketback, Palmseer and Voidwell from the Gallery to pickup](ricketback.webp)

**Ricketback** looks toward the scratching hand. The longer arm curls out toward the front of the bag. A folded [card tray](../../../../art-source/shelf-atlas/display-lab/floor/ring-shelf.js) catches both feet beneath the clear film.

**Palmseer** raises the two palms around a small purple stone set into the chest. The crest crossed the backlight in both the packed and incoming editions. A deeper [gilt step](../../../../art-source/shelf-atlas/display-lab/floor/attic-windows.js) moves the figure 35 mm forward, and the second copy sits on a 50 mm plinth [inside the vault case](../../../../art-source/shelf-atlas/display-lab/floor/puzzle-wall.js).

**Voidwell** spreads six hooks around a black aperture edged in violet. The lowest hook lands on a 287 mm [teal coin](../../../../art-source/shelf-atlas/display-lab/floor/quest-shelves.js), lifted 43 mm to clear the uphill tiles.

![Ricketback under the hanging card, Palmseer framed by matching jewels and Voidwell on a raised board](mounts-2.webp)

## Horns, needles and hot rock

![Hornwhisper, Quillbreach and Smoulderjaw from the Gallery to pickup](hornwhisper.webp)

**Hornwhisper** bends the neck and dips the bell to show two little glass pupils behind the teeth. Six gold pendants hang directly from the edge of the mantle.

**Quillbreach** turns toward the aisle, showing all ten extended needles in the pickup. The four retracted turrets on the reverse and the extended set bring this toy to 1,940 triangles, 120 above the packed figure. The [capsule lip](../../../../art-source/shelf-atlas/display-lab/floor/collector-fronts.js) reaches under the widest toe of the original tripod.

**Smoulderjaw** lowers the jaw and narrows the upper lip, exposing both eyes and the two rows of teeth. The brows stay dark above the yellow eyes. Hot seams run along the arms and crest.

![Hornwhisper in the choir, Quillbreach on a capsule lid and Smoulderjaw over Monster City](mounts-3.webp)

![Three smaller copies in Keepers of the Vault, Odd Squad and Vinyl Vault](mounts-4.webp)

## Measurements

Luma is the mean over pixels with alpha of at least 230 in each 640 px front pickup, on a scale of 0 to 255. Each figure retains its four embedded maps. The raised pupils, stone and bell fringe share that figure’s single draw call.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Slyburrow | 2,989 | 2,546 | 147.1 | 86.1 | 122.9 |
| Nebulurk | 2,986 | 2,060 | 88.9 | 73.4 | 87 |
| Gutterwick | 2,699 | 1,906 | 105.5 | 67.9 | 100.8 |
| Ricketback | 2,610 | 2,084 | 141.2 | 84.1 | 110.3 |
| Palmseer | 2,504 | 1,944 | 101.1 | 80.2 | 103.5 |
| Voidwell | 2,232 | 1,656 | 81.4 | 65.2 | 77.4 |
| Hornwhisper | 2,028 | 2,024 | 119.5 | 67.2 | 85.5 |
| Quillbreach | 1,820 | 1,940 | 106.5 | 95.1 | 117.2 |
| Smoulderjaw | 1,656 | 1,556 | 100 | 119.3 | 82.6 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-12-finish,batch-casts,cast-contacts,marionette-casts,performance-cast,plush-life,prop-windows,shop-windows,window-stock,forge-choir-lamps,sleepy-displays,trapeze-tower}.test.mjs` in Bash. All 316 tests passed. [Mount checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-12-finish.test.mjs) cover the packed, raw Neon and finished poses. Each installed figure is one connected assembly with no self-crossing shells. Every stop permits a direct pickup at walking and cart height.

The browser registered all 234 copies of 117 figures. Both the installed and `&cast=vendor12` runs fetched each GLB once. Partial metadata with Slyburrow, Hornwhisper and half the Cabinet pair fetched four files including both Cabinet partners. Empty metadata and `&cast=original` fetched zero. All five visits completed without failed requests. The nine installed toys matched the front and quarter-turn pickup renders pixel for pixel.

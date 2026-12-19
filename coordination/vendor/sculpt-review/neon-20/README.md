# Kaiser Unbroken through Hoarfrost Pane

[These nine figures](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-20-finish.js) occupy thirteen mounts. The four columns show the Gallery portrait, original toy, Neon study and installed finish. The fixture closeups use the shelf pieces without printed cards or neighboring toys.

## The belt, the press and the hammer

![The champion, the grinning squeeze toy and the stone mason](kaiser-unbroken.webp)

**Kaiser Unbroken** turns the gold visor toward the open side of the case. The crest follows the horn, and the spiked tail swings behind the belt. Both feet sit 5 mm lower on the [Tiny Titans stand](../../../../art-source/shelf-atlas/display-lab/floor/play-ends.js).

**Mudmaw** raises the hands either side of seven ivory teeth. A flat lime disc follows the arc of the [slime cushion](../../../../art-source/shelf-atlas/display-lab/floor/goo-shelf.js) under the press, keeping the toes clear of the bulge.

**Maul Granite** raises the hammer and turns the jaw toward the fist. Five chipped teeth sit below the quartz eye. Two little brass rivets secure the pockets on the apron.

![The champion in red, the bright throat and the raised hammer](mounts-1.webp)

## Three counters

![Old Fathom, Proof and Perfumoan](old-fathom.webp)

**Old Fathom** looks down at the aisle. The coat follows the reaching hand. A small light picks out the eye under the hood, and the brass token has two raised highlights.

**Proof** turns the scored smile away from the scorched peel. Eight brass centers follow the buttons on the coat. Both the carton and the [oven shelf](../../../../art-source/shelf-atlas/display-lab/floor/studio-shelves.js) now meet the feet.

**Perfumoan** lifts a lime bulb with three long fingers. Two glints trace the bulb and two gold studs mark the ruff. More velvet under the hem at the vanity and a deeper tray on the [front bow](../../../../art-source/shelf-atlas/display-lab/floor/jewel-fronts.js) support the full train.

![The dark hood, red oven and perfume mirror](mounts-2.webp)

## A gold tip, a crown and a blade

![Tonguesling, Antennarch and Hoarfrost Pane](tonguesling.webp)

**Tonguesling** twists the long tongue to show the gold barbs above the grin. A [folded card tray](../../../../art-source/shelf-atlas/display-lab/floor/ring-shelf.js) supports the front and rear toes.

**Antennarch** turns seven violet lights and a fan of nine wires with the helmet. The hands curl in different directions. A small gold ferrule gives the pointed foot three distinct contact points.

**Hoarfrost Pane** lifts the free hand as the sabre rises. Six small crystals trace the edge. White centers catch the light in both snowflake eyes.

![The folded card, the puppeteer and the ice blade](mounts-3.webp)

![Three boxed copies of Old Fathom, Proof and Perfumoan](mounts-4.webp)

![The fragrance bow and side views of Kaiser Unbroken and Mudmaw](mounts-5.webp)

## Geometry and light

One of each figure totals 33,388 triangles in the packed scene and 16,442 after fitting. Luma is the mean on the 0–255 scale over front pickup pixels with alpha at least 230.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kaiser Unbroken | 3,974 | 1,876 | 67.9 | 20.3 | 58 |
| Mudmaw | 3,856 | 1,958 | 102.5 | 59.4 | 81.8 |
| Maul Granite | 3,946 | 2,036 | 111.4 | 88.9 | 120.4 |
| Old Fathom | 3,843 | 1,818 | 99.6 | 53.8 | 97.9 |
| Proof | 3,823 | 2,064 | 177.7 | 124.1 | 152.1 |
| Perfumoan | 3,568 | 1,640 | 114 | 73.9 | 111.6 |
| Tonguesling | 3,496 | 1,704 | 101.2 | 71.1 | 100.6 |
| Antennarch | 3,198 | 1,540 | 131.6 | 73.4 | 105.5 |
| Hoarfrost Pane | 3,684 | 1,806 | 179.1 | 95.7 | 136.7 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-20-finish,batch-casts,cast-contacts,local-sculpt-finish,vendor-sculpt-{12,14,15,17,18,19}-finish,performance-cast,hero-clearance,casting,window-stock,toy-homes,softcourse,habitats,goo-casts,goowells,perfume-mirror}.test.mjs` in Bash. All 573 tests passed.

[The fitting checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-20-finish.test.mjs) cover all editions at every size, individual details at pickup and both aisle heights, and at least three points of support under each installed figure. Each study and installed finish forms one assembly with zero self-crossings.

The browser registered 335 copies of 196 figures. Both installed and `&cast=vendor20` fetched each GLB once. Partial metadata with Kaiser Unbroken, Hoarfrost Pane and half the Cabinet pair fetched four files including the previous matched pair. Empty metadata and `&cast=original` fetched none. All eighteen front and quarter-turn pickup views matched the installed meshes pixel for pixel. No request failed.

# Dame Clast through Triplicant

[These nine figures](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-21-finish.js) occupy thirteen mounts. The columns compare the Gallery portrait, packed toy, Neon study and installed finish. The fixture views show the shelf geometry without printed cards or neighboring toys.

## A crystal bloom, a dark hood and a red lens

![Dame Clast, Hexbloom and Longsight](dame-clast.webp)

**Dame Clast** turns toward three points of light at the tips of the crystal bloom. A gold cap steadies the pointed foot in the Deep Glow case and on the courier stand.

**Hexbloom** opens the two front petals to show one bright eye. All six lacquered claws move with the hands in the new pose.

**Longsight** raises the red lens and curls the long tail around it. A row of brass pins picks out the trumpet mouth. The wider lens helps the scout stand out against the wood of the small expedition pack.

![The geode, the Canopy City carton and the radar cabinet](mounts-1.webp)

## The brush, the pastry stand and the moonstone

![Kuro One-Stroke, Dinner Server and Abbess Sere](kuro-one-stroke.webp)

**Kuro One-Stroke** tilts the mask toward the upper hand. Four gold bands follow the long slant of the brush.

**Dinner Server** lifts the top cover over four glowing eyes. A [little foot](../../../../art-source/shelf-atlas/display-lab/floor/studio-shelves.js) supports the cherry tart just below the outstretched hand. The smaller stack sits 4 mm lower in its carton.

**Abbess Sere** turns toward the moonstone. Four amethyst glints trace the arc of the ash hand. A [gold pin](../../../../art-source/shelf-atlas/display-lab/floor/market-shelf.js) holds the gem clear of the curling fingers.

![The slashed mask, cherry tart and raised moonstone](mounts-2.webp)

## Pink quartz, a lime collar and three arguing lights

![Prisma Donna, Collarvent and Triplicant](prisma-donna.webp)

**Prisma Donna** spreads the crystal fan behind the outstretched arm. A tiny gold setting supports the pointed foot at both sizes.

**Collarvent** turns the visor and lifts the pointing hand. Three studs sit between the bright vents and another six follow the sloping coat hems.

**Triplicant** turns the two outside faces inward while the central blue one looks down. The three lights repeat across the collar.

![The runway, Coil City and the puppet stage](mounts-3.webp)

![Dame Clast at the window, Longsight on the pack and the small Dinner Server](mounts-4.webp)

![Prisma Donna in the carton and alternate angles on the radar and the moonstone](mounts-5.webp)

## Geometry and light

One copy of each figure totals 22,811 triangles in the packed scene and 13,248 after fitting. Luma is the mean on the 0–255 scale over front pickup pixels with alpha at least 230.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Dame Clast | 3,126 | 1,756 | 134.1 | 85.1 | 108.4 |
| Hexbloom | 2,938 | 1,600 | 90.5 | 50.3 | 79.3 |
| Longsight | 2,737 | 1,538 | 124.9 | 55.7 | 98.4 |
| Kuro One-Stroke | 2,966 | 1,664 | 125.6 | 80 | 119.3 |
| Dinner Server | 2,490 | 1,472 | 136.5 | 84 | 118.8 |
| Abbess Sere | 2,628 | 1,522 | 113.3 | 62.8 | 98.3 |
| Prisma Donna | 2,092 | 1,254 | 134.7 | 101.2 | 131 |
| Collarvent | 1,908 | 1,236 | 92.7 | 39.7 | 82.2 |
| Triplicant | 1,926 | 1,206 | 103.7 | 70.7 | 102.6 |

## Verification

In Bash from `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-21-finish,batch-casts,cast-contacts,local-sculpt-finish,vendor-sculpt-{12,14,15,17,18,19,20}-finish,performance-cast,hero-clearance,casting,window-stock,toy-homes,softcourse,habitats}.test.mjs`. All 582 tests passed.

[The fitting checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-21-finish.test.mjs) cover the packed, study and finished mounts, individual details at pickup and both aisle heights, and at least three points of support under each installed figure. [The sightline check](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/cast-sightlines.mjs) matches the floor ledger’s millimetre rounding for the two Metal & Moss cartons. Each study and finished toy forms a single assembly with zero self-crossings.

The browser registered 349 copies of 205 figures. Both installed and `&cast=vendor21` fetched each GLB once. Partial metadata naming Dame Clast, Triplicant and half the Cabinet pair fetched four files including the previous matched pair. Empty metadata and `&cast=original` fetched none. All eighteen front and quarter-turn pickup images matched the installed meshes pixel for pixel. No request failed.

# Keening Slab through Rimebellow

These nine [Neon figures in Gallery 121–250](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-13-finish.js) appear ten times across eight stops. Each row shows the Gallery portrait, the packed toy, the incoming Neon mesh and the installed finish. The fixture views omit printed signs and other stock.

## Six membranes and two magnets

![Keening Slab, Kilnmouth and Polewrack in four views](keening-slab.webp)

**Keening Slab** leans into its front pair of hooves. All six membranes face the aisle at Player Two. The packed feet and the replacement feet both missed the edge of the small seal on the [open book](../../../../art-source/shelf-atlas/display-lab/floor/electro-fronts.js). A 356 by 352 mm seal now supports both sets of hooves above the page corners.

**Polewrack** raises the blue magnet and the foot beneath it. The red pole tips down. Both ends keep their branching charge patterns under the glaze.

![Player Two, the raised seal on Spellbound and the magnet kit](mounts-1.webp)

## Roots, stitches and a feathered crest

![Leechbloom, Stitchmirth and Strutcrest from the Gallery to pickup](leechbloom.webp)

**Leechbloom** tilts the flower forward to reveal twelve gold teeth around a dark throat. The two high petals open in opposite directions.

**Stitchmirth** bows over a pair of clapping hands. A glass pupil sets off the wide eye against its heavy-lidded partner. The moon stage moves the striped breeches away from the left tassel. On the [sun stage opposite](../../../../art-source/shelf-atlas/display-lab/floor/collector-fronts.js), **Lurkgrin** lifts one hand, twists the hood and watches through two narrow glass pupils. The wider stage supports both original and replacement hands. Setting it back 140 mm keeps the apron within the existing cabinet footprint.

![Leechbloom on the seed packet shelf and the moon and sun stages in Cabinet 13](mounts-2.webp)

## The stadium, the forge and the bubble chamber

![Lurkgrin, Smogtusk and Rimebellow in four views](lurkgrin.webp)

**Strutcrest** lifts its chin and kicks high under a tilted blue and gold fan.

**Kilnmouth** steps up the conveyor with three new brass rivets set into the arch and a taller central chimney. **Smogtusk** follows the slope with a swinging arm. The five bars across the lower furnace and the seven across the upper one stay visible from the pickup camera and both aisle heights.

**Rimebellow** lifts the frost-rimmed trumpet in a different direction from the planted hand. The [extended lime rim](../../../../art-source/shelf-atlas/display-lab/floor/loop-windows.js) catches the original and replacement fingertips under the bubbles. The trumpet clears the chamber above it.

![Strutcrest’s kick, the two furnaces on the conveyor and the trumpet under the bubbles](mounts-3.webp)

## Measurements

The packed set uses 14,307 triangles. The incoming set uses 16,492. Three rivets and three glass pupils add 300 triangles, bringing the installed set to 16,792. Six of the nine figures use more triangles than their packed versions. Each has an explicit [triangle limit](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/batch-casts.test.mjs). All nine retain their four embedded maps and one draw call per model.

Luma is the mean over pixels with alpha of at least 230 in each 640 px front pickup, on a scale of 0 to 255.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Keening Slab | 1,584 | 1,928 | 95.4 | 37.6 | 74.4 |
| Kilnmouth | 1,578 | 1,564 | 53.2 | 35.5 | 68 |
| Polewrack | 1,526 | 2,092 | 82 | 38 | 76.2 |
| Leechbloom | 1,331 | 2,152 | 130.1 | 66.4 | 102.3 |
| Stitchmirth | 2,057 | 1,856 | 117.9 | 62.2 | 99.6 |
| Strutcrest | 1,224 | 2,016 | 164.1 | 118.8 | 145.8 |
| Lurkgrin | 1,986 | 1,788 | 113.6 | 61.4 | 97.7 |
| Smogtusk | 1,493 | 1,716 | 58.8 | 21.7 | 69 |
| Rimebellow | 1,528 | 1,680 | 133.2 | 72.9 | 128.7 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-12-finish,vendor-sculpt-13-finish,batch-casts,cast-contacts,foam-arcade,arcade-cases,game-shelf,prop-windows,shop-windows,window-stock,forge-choir-lamps,toy-homes}.test.mjs` in Bash. All 343 tests passed. Each figure has one connected assembly and no self-crossing shells. The [mount tests](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-13-finish.test.mjs) include individual triangles in all three editions and the footprint of each changed window. The [sightline tests](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/cast-sightlines.mjs) check individual details at pickup, at 1.65 m and at 0.95 m.

The browser registered all 244 copies of 126 figures. Both the installed and `&cast=vendor13` runs fetched each GLB once. Metadata with Keening Slab, Rimebellow and half the Cabinet pair fetched four files including both Cabinet partners. Empty metadata and `&cast=original` fetched zero. All five visits completed without failed requests. Front and quarter-turn pickup renders matched the installed figures pixel for pixel in all eighteen comparisons.

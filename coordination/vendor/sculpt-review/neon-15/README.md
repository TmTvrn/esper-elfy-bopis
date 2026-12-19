# Clover Dell through Murk Peddle

[These nine Neon studies](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-15-finish.js) share eleven mounts across eight stops. Each strip pairs the Gallery portrait with the packed figure, incoming study and installed finish. The fixture views omit printed faces and unrelated stock to show how the toys sit.

## Blossom pins, polished metal and a loom

![Clover Dell, Mimeograph and Prism Heddle in four views](clover-dell.webp)

**Clover Dell** plants her boots at different angles. The vines curl forward around her wicker pack, with five gold flower centers on the climbing stem and two in the hair. A [thinner lining](../../../../art-source/shelf-atlas/display-lab/floor/charms-wall.js) keeps the outer leaves clear of the box wall.

**Mimeograph** tilts its smooth mask to catch two long reflections. Lavender panels separate the silver claws from the cape. The rear foot reaches the far corner of a [wider ink oval](../../../../art-source/shelf-atlas/display-lab/floor/curios-shelf.js).

**Prism Heddle** tips six hands toward the aisle to show the new weave. Ten colored threads cross ten more between the rails, with one set raised just enough to catch the light.

![Two blossoms in the hair, a mirrored mask and the rainbow loom](mounts-1.webp)

## A pair of fists, a rope and a chain

![Kindlejaw, Knotwright Belay and Pledge Link in four views](kindlejaw.webp)

**Kindlejaw** raises both fists to show three brass studs on each glove. The grille glows between dark bars. Recessing the underside of the [furnace deck](../../../../art-source/shelf-atlas/display-lab/floor/forge-wall.js) by 22 mm clears the crest and leaves the display above at its existing height.

**Knotwright Belay** lifts the red ribbon and tips the rope mask. The gold loop, ball and hanging coil turn with the upper body.

**Pledge Link** swings the staff into the light. A streak of orange splits the helmet, matching the seven long links between the staff and the glowing cuffs.

![Six knuckle studs, a golden coil and the chain against a dark helmet](mounts-2.webp)

## Sand, teeth and fog

![Dune Riddle, Lord Gullet and Murk Peddle in four views](dune-riddle.webp)

**Dune Riddle** lifts the hood and turns both eyes toward the aisle. The sieve angles forward under a long arc of sand.

**Lord Gullet** throws both hands open. A pair of brass studs catches the light above the bronze belly. Two rows of nine pink teeth frame the figure at both sizes.

**Murk Peddle** beckons through a pale scarf of fog. Four little gold pins run down the coat and three cups hang from the belt.

![A backward stream of sand, two rows of glass teeth and fog winding around an outstretched hand](mounts-3.webp)

![The smaller Pledge Link and Lord Gullet beside the furnace belt with all three figures](mounts-4.webp)

## Measurements

The [foil oval](../../../../art-source/shelf-atlas/display-lab/floor/rampart-shelf.js) and [pink riser](../../../../art-source/shelf-atlas/display-lab/floor/ring-shelf.js) now meet their supports on the underside. The first photographs revealed dark patches where two colors occupied the same surface. Both retakes show solid color beneath the toys.

The packed figures use 68,614 triangles in total. The incoming studies use 21,530 and the installed versions use 22,150, including 620 for the new details. Each figure keeps its four embedded maps and one opaque draw, with fewer triangles than its packed counterpart. Luma is the mean on a 0–255 scale over pixels with alpha of at least 230 in each 640 px front pickup.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Clover Dell | 7,728 | 2,372 | 154.9 | 106.3 | 139.5 |
| Mimeograph | 8,020 | 2,300 | 166.2 | 53.2 | 144.1 |
| Prism Heddle | 8,385 | 2,680 | 148.7 | 96 | 138.4 |
| Kindlejaw | 7,410 | 2,696 | 80.9 | 28.6 | 72.6 |
| Knotwright Belay | 7,464 | 2,408 | 104.2 | 65.7 | 113.5 |
| Pledge Link | 7,570 | 2,484 | 105.8 | 75.2 | 112 |
| Dune Riddle | 7,502 | 2,634 | 147.5 | 91 | 141.3 |
| Lord Gullet | 7,254 | 2,048 | 100.3 | 85.3 | 96.6 |
| Murk Peddle | 7,281 | 2,528 | 117.7 | 67.1 | 115.6 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-14-finish,vendor-sculpt-15-finish,batch-casts,cast-contacts,pearl-palace,perfume-mirror,forge-choir-lamps,scoria-cast,hero-clearance,rail-relay,window-stock,toy-homes}.test.mjs` in Bash. All 387 tests passed. After separating the support surfaces, all 31 tests in `tools/{vendor-sculpt-15-finish,performance-cast,vendor-sculpt-12-finish,hero-clearance,rail-relay}.test.mjs` passed. The [mount tests](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-15-finish.test.mjs) cover all three editions. Each incoming and installed mesh forms one connected assembly with no self-crossing shells. The tests check sightlines from the pickup camera and both aisle heights, 1.65 m and 0.95 m.

The browser registered 270 copies of 147 figures. Both installed and `&cast=vendor15` fetched each GLB once. Metadata listing Clover Dell, Murk Peddle and one Cabinet partner selected four files, including both fallback partners. Empty metadata and `&cast=original` each fetched zero. All five visits completed without failed requests. All eighteen front and quarter-turn pickups matched the installed meshes pixel for pixel.

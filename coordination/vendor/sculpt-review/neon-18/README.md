# Lintel Ajar through Hollow Dray

[These nine figures](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-18-finish.js) occupy ten mounts. The four columns show the Gallery portrait, original toy, Neon study and installed finish. The fixture studies use the real shelf geometry with printed cards and neighboring figures removed.

## Doors, marbles and stars

![Gallery portraits and three editions of Lintel Ajar, Tithe Magnate and Encore](lintel-ajar.webp)

**Lintel Ajar** pushes a hand through a purple sky. Three raised stars move with the hinged oval. Two small reflections in the eye pick up the starlight. Both sizes carry four brass keys on a slant.

**Tithe Magnate** has five ivory teeth and two dark pupils. A white highlight on each marble traces the arc above the cape. The [Marble Guild display](../../../../art-source/shelf-atlas/display-lab/floor/marble-shelf.js) brings the whole figure forward 12 mm to clear the green disc behind it.

**Encore** tips the heart up and sweeps the pink and cyan ribbons to one side. Two raised points of light sit inside the star eyes. Both shoes have flat tips where they meet the stage.

![The upper door, the marble collector and the open fans](mounts-1.webp)

## Blades and flame

![Gallery portraits and three editions of Ossuary Vane, Hushblade and Pell Gutterlight](ossuary-vane.webp)

**Ossuary Vane** throws the fan of eight blades back and reaches forward with the free hand. The sockets glow aqua above three small enamel clasps.

**Hushblade** lifts the eyes toward the aisle under a scythe of dark steel. Three silver marks curve over the brow. The wrapped wrist turns to reveal the tips of the claws.

**Pell Gutterlight** raises a blue flame in one hand. Each wisp has its own pale core. The coat swings back to show scuffed boots and faded denim.

![The blade fan, the scythe and the three wisps on the hero shelf](mounts-2.webp)

## Lightning, ash and orbit

![Gallery portraits and three editions of Kiki Voltage, Tessel Morrow and Hollow Dray](kiki-voltage.webp)

**Kiki Voltage** leans into a wink. The two narrow lightning strokes follow the fingers while the two larger bolts sweep back from the face. A pair of white catches lights the blue eye.

**Tessel Morrow** turns the split mask with one hand. The scarf tails stream at different angles behind a red pendant and two silver studs.

**Hollow Dray** lifts the violet sphere with both tongs. Three violet dots trace the rim of the empty socket. A 13 mm shift along the [relay shelf](../../../../art-source/shelf-atlas/display-lab/floor/relay-wall.js) leaves room for the baton beside the figure.

![The twin lightning bolts, split mask and dark sphere on their mounts](mounts-3.webp)

![The little door and alternate views of the cape and the ribbons](mounts-4.webp)

## Geometry and light

One of each figure totals 45,859 triangles in the packed scene and 19,024 after fitting. Luma is the mean on the 0–255 scale over front pickup pixels with alpha at least 230.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lintel Ajar | 5,242 | 2,104 | 161 | 94.1 | 136.3 |
| Tithe Magnate | 5,332 | 2,396 | 106.3 | 66.3 | 109 |
| Encore | 5,197 | 2,312 | 147.9 | 101.2 | 140.6 |
| Ossuary Vane | 5,180 | 2,308 | 162.8 | 96.3 | 152.1 |
| Hushblade | 4,974 | 1,972 | 90.3 | 33.3 | 79.6 |
| Pell Gutterlight | 4,992 | 1,884 | 128.6 | 61.1 | 101.7 |
| Kiki Voltage | 5,154 | 2,094 | 193 | 161.9 | 179.7 |
| Tessel Morrow | 4,912 | 1,814 | 88.6 | 50.9 | 91.8 |
| Hollow Dray | 4,876 | 2,140 | 165.3 | 121.9 | 162.2 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-18-finish,batch-casts,cast-contacts,local-sculpt-finish,vendor-sculpt-17-finish,vendor-sculpt-16-finish,vendor-sculpt-14-finish,performance-cast,hero-clearance,casting,window-stock,toy-homes,softcourse,habitats}.test.mjs` in Bash. All 486 tests passed.

[The fitting checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-18-finish.test.mjs) cover all three editions, individual details at pickup and both aisle heights, and at least three distinct points of support for each installed figure. Encore has one exact contact on the incoming study and six on the finished pair of shoes. Each study and installed finish forms one assembly with zero self-crossings.

The browser registered 310 copies of 178 figures. Both installed and `&cast=vendor18` fetched each GLB once. Partial metadata with Lintel Ajar, Hollow Dray and half the Cabinet pair fetched four files including the previous matched pair. Empty metadata and `&cast=original` fetched none. All eighteen front and quarter-turn pickup views matched the installed meshes pixel for pixel. No request failed.

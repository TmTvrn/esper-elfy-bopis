# Tollmother Gong through Swarmhusk

[These nine figures](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-17-finish.js) occupy fourteen mounts. The four columns show the Gallery portrait, original toy, Neon study and installed finish. Closeups use the shelf pieces without printed faces or neighboring figures.

## Metal, smoke and stone

![The bell maker, chimney and miner from portrait to shelf finish](tollmother-gong.webp)

**Tollmother Gong** lifts the mallet beside her five amber eyes. The clappers swing apart, and a strip of reflected light moves across the two bronze bells as she turns.

**Whorl Soot** kicks one foot out under a row of four brass studs. All five hoops glow along their inner edges. The planted boot now sits flush on the [blue drum](../../../../art-source/shelf-atlas/display-lab/floor/island-casts.js).

**Deepvein Kol** turns the pick to expose the gold headlamp and a ridge of purple ore. Two little crystals stick out of a pocket on the overalls. The drums below Kol, Vug and Lumen Dabb now end inside the dark band of the [mineral case](../../../../art-source/shelf-atlas/display-lab/floor/mineral-case.js), keeping the colored tops free from flicker.

![A cream drum, the red and white prize drum and Kol beside the geode](mounts-1.webp)

## The captain and the acrobats

![Captain Brine Maw, Festival Herald and Knuckle Vesper](captain-brine-maw.webp)

**Captain Brine Maw** tilts his clouded eye over seven pale teeth. The gaff, rope coil and hand turn out together. The [porthole and carton](../../../../art-source/shelf-atlas/display-lab/floor/abyss-wall.js) both seat the figure 2 mm lower on the brass.

**Festival Herald** tips the cutout smile toward visitors looking up at the prize counter. Eight highlights circle the paper lanterns. The wider coin under one foot catches both the old pose and the new one.

**Knuckle Vesper** brings the wrapped fist down beside a pair of hot red eyes. The [window display](../../../../art-source/shelf-atlas/display-lab/floor/loop-windows.js) moves the fighter away from the bag and recesses the impact star behind the flying sash.

![The porthole, the balancing ball and a Tiny Titans carton](mounts-2.webp)

## Three ways to catch the light

![Wheelward, Lantern Vow and Swarmhusk](wheelward.webp)

**Wheelward** has a raised nose and two small cheek marks. Nine hands turn around the tilted face. The [new angle](../../../../art-source/shelf-atlas/display-lab/floor/optics-shelf.js) clears the teal disc behind the wheel.

**Lantern Vow** shades a green Fresnel lens with one glove. A short white reflection traces the curve between two ribs of the brass cage. The rope bundle swings away from the coat toggles.

**Swarmhusk** turns the honeycomb flank forward and looks back over one shoulder. The broad grin gains nine teeth. Both collector pods now have an [extended lip](../../../../art-source/shelf-atlas/display-lab/floor/collector-fronts.js) beneath the outer claws.

![The nine palms, the raincoat and the hive on the mint display](mounts-3.webp)

![Second mounts in the crystal window, the submarine carton and the circus display](mounts-4.webp)

![The bag and dial, open collector pod and a low look at the five smoke rings](mounts-5.webp)

## Geometry and light

One of each figure totals 51,347 triangles in the packed scene and 20,340 after fitting. Luma is the mean on the 0–255 scale over front pickup pixels with alpha at least 230.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tollmother Gong | 6,368 | 2,224 | 112.2 | 68.4 | 107 |
| Whorl Soot | 6,174 | 2,416 | 82.6 | 38 | 75.3 |
| Deepvein Kol | 5,562 | 2,060 | 104.8 | 71.7 | 116.4 |
| Captain Brine Maw | 6,196 | 2,580 | 79.8 | 40.7 | 79 |
| Festival Herald | 5,508 | 2,192 | 146.3 | 104.7 | 151.2 |
| Knuckle Vesper | 5,488 | 2,282 | 112.3 | 70.3 | 113.1 |
| Wheelward | 5,381 | 2,316 | 114.4 | 90.2 | 130.9 |
| Lantern Vow | 5,358 | 2,202 | 129.6 | 88.5 | 139.1 |
| Swarmhusk | 5,312 | 2,068 | 106.5 | 64.5 | 99.5 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-17-finish,batch-casts,cast-contacts,local-sculpt-finish,vendor-sculpt-14-finish,vendor-sculpt-15-finish,vendor-sculpt-16-finish,hero-clearance,window-stock,toy-homes,performance-cast,patina-cast,vendor-sculpt-12-finish,volt-cast,guardians-casts,vendor-sculpt-3-finish,habitats,brack-cast,gunkworks,casting,goo-casts,gloop-casts,treasures-casts}.test.mjs` in Bash. All 557 tests passed across three runs.

[The fitting checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-17-finish.test.mjs) cover all three editions at every size, individual details at pickup and both aisle heights, and the new contact patches under Whorl Soot, Captain Brine Maw and Wheelward. Each study and installed finish forms one assembly with zero self-crossings.

The browser registered 300 copies of 169 figures. Both installed and `&cast=vendor17` fetched each GLB once. Partial metadata with Tollmother Gong, Swarmhusk and half the Cabinet pair fetched four files including the previous matched pair. Empty metadata and `&cast=original` fetched none. All eighteen front and quarter-turn pickup views matched the installed meshes pixel for pixel. No request failed.

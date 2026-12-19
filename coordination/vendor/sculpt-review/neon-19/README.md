# Gildgrin through Silt Mender

[These nine figures](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-19-finish.js) occupy twelve mounts. The four columns show the Gallery portrait, original toy, Neon study and installed finish. The shelf closeups omit the printed cards and neighboring figures.

## Gold and silver

![Gildgrin, Boss Glower and Quillon Hush from Gallery portrait to final figure](gildgrin.webp)

**Gildgrin** tips the crown and shows four crooked teeth. The raised belt clears all five illuminated slots. Four small studs catch light on the warm metal.

**Boss Glower** draws both arms across the chest, bringing the three purple stones forward. Narrow dark pupils above the headband echo the lower glare. The feet now touch the [navy block](../../../../art-source/shelf-atlas/display-lab/floor/fast-ends.js).

**Quillon Hush** tips his head toward the fingertips. Eight bright silver leaves turn around the opposite palm. The wrist tag has a red stone, and the supporting toe sits flush on the [black oval](../../../../art-source/shelf-atlas/display-lab/floor/curios-shelf.js).

![The treasury counter, the blue riser and the collector carton](mounts-1.webp)

## Spore, vapor and flame

![Truffle Dot, Nod Corker and Cinder Voe](truffle-dot.webp)

**Truffle Dot** lifts the brim to reveal the wink. A tiny white reflection on each of the five spores diminishes as the chain rises.

**Nod Corker** lifts a small bottle. The nightcap swings clear of four corks, and three round toggles close the quilt. Both [Oddle cartons](../../../../art-source/shelf-atlas/display-lab/floor/oddle-wall.js) seat the curl on the blue card. The [larger night light](../../../../art-source/shelf-atlas/display-lab/floor/station-windows.js) rests on a lilac saucer.

**Cinder Voe** turns the ember net into profile and looks back at the aisle. The pale mask has three narrow black slits under the amber eyes. The ash cape sweeps back below the woven brim.

![The mushroom cap, the large night light and the flying embers](mounts-2.webp)

## Marble, enamel and clay

![Brother Null, Polisher and Silt Mender](brother-null.webp)

**Brother Null** raises a palm marked with a violet stone. The larger purple marble hangs on the original filament inside the armor. The sash stops at the hem so the whole folded robe rests on the shelf.

**Polisher** angles all six brushes on their ball joints. Eight tiny ivory teeth follow the painted smile under the teal iris.

**Silt Mender** raises the reed hat. Five catches of gold light trace the arc of wet clay to the top of the stack. A [yellow cap tile](../../../../art-source/shelf-atlas/display-lab/floor/station-windows.js) bridges all six studs so the boots and the stack share a level surface.

![The seated guardian, the brushes and the brick press](mounts-3.webp)

![Both Oddle cartons and the small boxed Silt Mender](mounts-4.webp)

## Geometry and light

One of each figure totals 41,300 triangles in the packed scene and 18,602 after fitting. Luma is the mean on the 0–255 scale over front pickup pixels with alpha at least 230.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Gildgrin | 4,876 | 1,988 | 134.8 | 70.7 | 121.5 |
| Boss Glower | 4,784 | 2,082 | 82.2 | 74 | 109.5 |
| Quillon Hush | 4,461 | 1,992 | 89.4 | 68.1 | 100.2 |
| Truffle Dot | 4,835 | 2,112 | 147.4 | 102.1 | 140.7 |
| Nod Corker | 4,822 | 2,122 | 168.3 | 130.2 | 167.6 |
| Cinder Voe | 4,412 | 1,928 | 88.4 | 77.5 | 116.2 |
| Brother Null | 4,776 | 2,076 | 123.1 | 58.6 | 109.9 |
| Polisher | 4,096 | 2,124 | 140.2 | 84.8 | 139.2 |
| Silt Mender | 4,238 | 2,178 | 125.2 | 78.3 | 126.1 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-19-finish,batch-casts,cast-contacts,local-sculpt-finish,vendor-sculpt-{12,13,14,15,16,17,18}-finish,performance-cast,hero-clearance,casting,window-stock,toy-homes,softcourse,habitats,foam-arcade,sleepy-displays,oddle-casts,game-shelf}.test.mjs` in Bash. All 572 tests passed.

[The fitting checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-19-finish.test.mjs) cover all three editions at every size, individual details at pickup and both aisle heights, and at least three distinct points of support under every installed figure. [Sightline checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/cast-sightlines.mjs) cover both adjacent cartons on Oddle and the night light in the window. Each study and installed finish forms one assembly with zero self-crossings.

The browser registered 322 copies of 187 figures. Both installed and `&cast=vendor19` fetched each GLB once. Partial metadata with Gildgrin, Silt Mender and half the Cabinet pair fetched four files including the previous matched pair. Empty metadata and `&cast=original` fetched none. All eighteen front and quarter-turn pickup views matched the installed meshes pixel for pixel. No request failed.

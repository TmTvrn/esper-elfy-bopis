# Four casts seen across an aisle

The largest figure appears at 2.44 metres. Here the first test is the outline seen from the next aisle. The second is the small detail you notice when you pick up the shelf copy. [Build the private turntable](../turntable/README.md) with `--all` to turn the old and new figures together. The [inventory](../roster/next.md) lists their display copies.

## Orbit League and Palm Charms

![Mitt Bolide and Nacre compared with the source portraits and original figures](bolide-nacre.webp)

[Mitt Bolide](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=sports&toy=mitt_bolide) catches a meteor through an open glove. Look through the four holes between its fingers and check the gap from the separate ball on the court. [Nacre](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=charms&toy=nacre) carries an unbroken pearl loop, with a small knife and net bag tucked behind her tunic.

## Vinyl and Metal

![Twinsprout and Ragebark in the Gallery, packed model and new edition](forest.webp)

[Twinsprout](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=vinyl&toy=twinsprout) and [Ragebark](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=metal&toy=ragebark) use painted edges and colored knots to hold their expressions in the dark parts of these shelves. Six mounts share those two sculpts. No new textures or lights are needed.

| Figure | Copies | Original triangles | New triangles |
| --- | ---: | ---: | ---: |
| Mitt Bolide | 3 | 3,757 | 3,442 |
| Nacre | 2 | 11,914 | 10,722 |
| Twinsprout | 4 | 2,410 | 2,350 |
| Ragebark | 2 | 2,476 | 2,430 |

Run `node --test tools/bolide-nacre-casts.test.mjs tools/forest-casts.test.mjs` from the [lab](../../../art-source/shelf-atlas/display-lab/README.md).

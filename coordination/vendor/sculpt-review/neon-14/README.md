# Dispensary Kiosk through Yolk

[These nine Neon studies](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-14-finish.js) appear twelve times across eleven stops. Each comparison reads from the Gallery portrait through the packed and incoming figures to the installed finish. The twelve display views isolate the mounts, omitting printed faces and unrelated stock.

## Five capsules, nine bells and three arcs of light

![Dispensary Kiosk, Hark Ninefold and Trice Fulgur in four views](dispensary-kiosk.webp)

**Dispensary Kiosk** raises its cap and waves. Brass pins hold the frame around its pixel grin. [Three shallower inlays](../../../../art-source/shelf-atlas/display-lab/floor/capsule-end.js) take the place of the thick dial that cut into the awning.

**Hark Ninefold** swings the horn to the right, carrying both hands and all four sound rings with it. The rear bells turn the other way so the eyes show above the mouthpiece. The [brass gallery](../../../../art-source/shelf-atlas/display-lab/floor/showtime-shelves.js) has a plum mat under the feet and another 25 mm of headroom under the upper shelf.

**Trice Fulgur** leans toward the aisle with the three lights still linked. Its lower hands turn the cups forward and the lifted knee bends back. The single foot rests on a wider [gold cap](../../../../art-source/shelf-atlas/display-lab/floor/island-casts.js).

![Kiosk against the dial, Hark on a plum mat and Trice on the balance ball](mounts-1.webp)

## A kiss, a rose and two charged combs

![Bijou Elytra, Dame Thornveil and Frizz Carder in four views](bijou-elytra.webp)

**Bijou Elytra** lifts a boot behind the standing leg. Five pink hearts rise from the open palm. The bob flashes green, blue and gold as the figure turns.

**Dame Thornveil** tips her crown, spreads both hands and turns the two thorn buds. A pale blue jewel and four gold beads form a necklace under the chin.

**Frizz Carder** brings the copper combs forward. Forty short glass links link the fourteen teeth in two runs of icy blue sparks, with a darker background between the tips.

![The charm box, the runway and the two combs at the relay](mounts-2.webp)

## A crystal, a bell and a new hatchling

![Plumb Deepwell, Wickwarden Tallow and Yolk in four views](plumb-deepwell.webp)

**Plumb Deepwell** leans the bar forward and shifts the orbit around the purple stone. A lowered jaw reveals all four amber lights at both shelf heights. Two brass studs pick out the harness. A [smaller pin](../../../../art-source/shelf-atlas/display-lab/floor/station-windows.js) at the turn of the marble track clears its left foot.

**Wickwarden Tallow** raises the bell clear of the three glowing wicks. The four candles on the cord keep their separate silhouettes under the dark scarf.

**Yolk** looks over the ragged rim of the egg, with two tiny carved nostrils between the glossy eyes. The ring of flying shell pieces turns with the raised hand.

![The marble lift, Tallow under the lantern and Yolk in the egg window](mounts-3.webp)

The [nursery](../../../../art-source/shelf-atlas/display-lab/floor/soft-ends.js) needed an extra check. The little egg had clear space around its stand, but the top of the hatchling crossed the hanging cocoon. Moving Yolk 116 mm toward the aisle on a flat moss disc gives every edition over 10 mm between its deepest point and the front of either Chrysalis sculpt. The disc stays inside the existing end panel's footprint.

![Dame on the small stage, Plumb at the guild and the small egg below Chrysalis](mounts-4.webp)

## Measurements

The packed figures total 86,026 triangles, including the separate glass on Hark, Trice and Yolk. The incoming set uses 25,350. The installed set uses 25,990 including 640 for the added details. Every figure costs fewer triangles than its packed counterpart. Each retains its four embedded maps and one opaque draw per model. Luma is the mean on a 0–255 scale over pixels with alpha of at least 230 in each 640 px front pickup.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Dispensary Kiosk | 9,880 | 2,492 | 111.8 | 74.8 | 111.8 |
| Hark Ninefold | 11,705 | 3,388 | 105.8 | 112.9 | 133 |
| Trice Fulgur | 11,046 | 3,508 | 130.6 | 79.9 | 123.3 |
| Bijou Elytra | 8,579 | 2,760 | 149 | 99 | 136.3 |
| Dame Thornveil | 8,573 | 2,900 | 116.9 | 79.5 | 130.2 |
| Frizz Carder | 9,266 | 3,428 | 155.3 | 131.3 | 172.1 |
| Plumb Deepwell | 9,028 | 2,094 | 117.1 | 66.7 | 117.1 |
| Wickwarden Tallow | 9,513 | 2,936 | 164.5 | 109.7 | 150.2 |
| Yolk | 8,436 | 2,484 | 130.1 | 118.3 | 152.3 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-14-finish,batch-casts,cast-contacts,local-sculpt-finish,vendor-sculpt-13-finish,gloop-casts,shimmer-casts,rail-relay,window-stock,softcourse,toy-homes}.test.mjs` in Bash. All 394 tests passed. The [mount tests](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/vendor-sculpt-14-finish.test.mjs) cover all three editions, including the separate packed glass. The study and installed versions each form one assembly with no self-crossing shells. Sightline checks cover the pickup view and both aisle heights, 1.65 m and 0.95 m.

The browser registered 259 copies of 138 figures. Both installed and `&cast=vendor14` fetched each GLB once. Metadata containing Dispensary Kiosk, Yolk and half of the Cabinet pair selected four files, including both fallback partners. Empty metadata and `&cast=original` each fetched zero. All five visits completed without failed requests. Front and quarter-turn pickups matched the installed meshes pixel for pixel in all eighteen comparisons.

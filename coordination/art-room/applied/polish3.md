# Applied · polish3 seat (readability fixes from the Opus walkthrough, issue 6 and the polish2 flags)

Scene files touched: `art-garden.mjs`, `art-outdoor.mjs`, `art-workshop.mjs` (all in `docs/plans/park/spring-arcade/`). Branch `claude/art-polish3`, based on `origin/claude/artroom` 5a33f6b8. Nothing in `coordination/art-room/` outside `applied/polish3*` was touched, no source art was deleted, no product was added and no approved colour was changed.

Method: cart-eye cameras (eye = floor + 1.03; floor y 12.08 on the Attic, 0.08 on level 0), same camera before and after, colour and grayscale (`study.settings(false,true,false)`) where asked. `node build.mjs` passes and every capture run loaded `Sixth-Berth.html` with 0 page errors. Each JPEG in [`polish3/`](polish3/) is a sheet, left column before, right column after (rows noted below).

Coordinates are plan metres (x east, height, z north).

## 1. Mudberry headers over the clay letters (art-garden.mjs)

Sheet: [mudberry.jpg](polish3/mudberry.jpg), three cart-eye views, before left, after right.

- Cause: the "MUDBERRY GARDEN CLUB" banner hung at y +3.9 (plate y +3.42..+4.37), the same height as the letter antennae and bead tips (up to y +3.3 seen in perspective), and the "CLAY LETTER BED" card stood up on the product table at y +1.28 right in the sightline to the letters from the south-west.
- Banner: lifted to y +4.95 (plate +4.47..+5.42), still at z 46.15, x 14.8..23.3, on its two stalks (stalks now run to y +5.5 with the bead at +5.6). The letters (centres x 15.25 + 1.12 i, z 45.6, height 2.1 m) are completely clear of it from the three approach views.
- Clay Letter Bed sign: moved from a card standing on the table (y +1.28, z 41.35) to a fascia on the table's south face (22.9, y +0.5, z 41.29). Same text, same size (1.3 x 0.34). The three standing price tags and the table are unchanged.
- The banner is kept, not removed: it still names the club from above, and the letters remain the sign.

## 2. FUZZWICK sign mirrored in the official High Orchard view (art-outdoor.mjs)

Sheet: [fuzzwick.jpg](polish3/fuzzwick.jpg), row 1 colour (before, after), row 2 grayscale (before, after). Camera is the viewer's `roomFruit` view.

- Cause: the pantry board was a single double-sided plane. The `roomFruit` camera is south of the table, behind the board, so it saw the text mirrored.
- Fix: the board is now two-faced. The original plane keeps its place and reads from the north (camp row and atrium); a second plane, turned 180 degrees and 3 cm south of it, carries the same FUZZWICK / PROVISIONS lettering and reads correctly from the south (threshold and the official view). A thin dark core box sits between them. Board centre (30.6, y +1.8 above floor, z 38.02), 2.1 x 0.62 m, unchanged in size and place.

## 3. Bolt Crew banner reads "B LT CREW" (art-workshop.mjs)

Sheet: [bolt-crew.jpg](polish3/bolt-crew.jpg), row 1 colour (before, after), row 2 grayscale (before, after), row 3 colour from 6 m (before, after).

- Cause: the O was a black tyre with a thin grey tread ring on a navy banner. At cart distance it dropped out, in colour and even more in grayscale.
- Fix: the O is now a letter O in the same yellow as BOLT, with the same dark outline weight and the same cap height as its neighbours (slightly taller for optical overshoot), a navy counter, and a lit silver hub with five bolts floating in it. It is a hub, not a tyre, so there is no Earth-style tyre left. Banner plate position and size are unchanged: east face of the west screen, centre (-3.83, y +2.93, z 64.4), 3.3 x 1.095 m. BOLT / LT / CREW keep their original size and spacing otherwise.

## 4. Canyon Daypack matches Products #134 (art-garden.mjs, art-outdoor.mjs)

Sheet: [daypack.jpg](polish3/daypack.jpg), two cart-eye views from the atrium, before left, after right.

- #134 verdict (Products-107-147.md): develop the daypack line near Mudberry, preserve the way the zipper follows the river. The outdoor seat had already built the #134 pack (canyon orange body, rust lower pocket, olive base and straps, strata ridges, a cobalt river that is also the zipper from a dark arch to the pull, the little river patch) in the nook. The garden pack at the trail wall was a navy box with an orange flap that matched none of it.
- Fix: the outdoor seat's pack builder is now an exported function, `daypack(x, y, z, s, bodyColour, pocketColour, trimColour, yaw)`, in `art-outdoor.mjs`, and the garden camp calls it. The nook pack output is unchanged. This keeps one design of the pack in two places.
- Placement: pack at (34.78, floor +0.45, 37.0) at scale 0.92, on the existing sandstone plinth (now x 34.35..35.15, z 36.6..37.4, up from 0.6 to 0.8 deep so the side pockets sit on it). Turned north-west (yaw -3 pi / 4): the tent at (33.15, 36.9) hid the river when the pack faced west. New name plate "Canyon Daypack" on the plinth's north face at (34.75, +0.22, 37.42), 0.7 x 0.16 m.
- Colours are the nook's: #e8731f body, #9c3a20 pocket, #6b6b2f trim, river #1f7ad8.

## 5. The nook in grayscale (art-outdoor.mjs)

Sheets: [nook.jpg](polish3/nook.jpg) (rows: nook colour, nook gray, close colour, close gray; before left, after right) and [zipzap.jpg](polish3/zipzap.jpg) (colour then gray; before left, after right).

- Packier P pack and the orange packs: they were dark on the navy stand. A pale sand canvas board (1.3 x 1.14 m, #e6dab4) with cream edge trim (#efe3c4) now sits on the stand behind the packs, at floor +0.30..+1.44, in the nook (centre x 22.15, z 36.59). The pack and P colours are unchanged, and the black-outlined cobalt P now has a light ground behind it.
- ZipZap fold-out: a cream mat (1.62 x 1.12 m, #efe3c4) now sits behind the navy pouch, and the zip border lines are cream where they were near-black. The pouch, its contents and the lettering are unchanged. The fold-out now has a bright edge against the lavender screen in grayscale. The contents are still dark navy on navy, which I left alone because they are the approved art colours.

## 6. Current positions (the ledger for the outdoor and garden2 notes)

`applied/outdoor.md` and `applied/garden2.md` still describe the old positions and were not edited, as asked. The true state of the High Orchard (A4) west half and the Attic plaza after polish2 and polish3 is:

| Piece | Current position | Source of truth |
|---|---|---|
| Twinmoon Ridge panel | west face of the Ridge screen, x 20.5..20.6, z 36.65..39.35, y +1.6..+3.8, facing the plaza | polish2 |
| Twinmoon steed statue | plinth centre (19.55, 38.6), head south | polish2 |
| Tallymark Press rack | (20.3, 36.5), facing west | polish2 |
| Rootlight bloom bench | centre (28.6, 40.2), x 28.15..29.05, z 39.3..41.1 | polish2 |
| Frond spiral planter | (27.2, 40.2), r 0.85 | polish2 |
| Leaf-badge pole | (28.6, 41.35) | polish2 |
| Stillgrove bonsai plinth | x 26.5..29.1, z 36.0..38.0, tray (27.8, 37.0) | garden2, unchanged |
| Lamp studio alcove | x 26.5..28.6, z 42.85..47.15, lamp (27.85, 45.0); Halo Stack base x 27.45..28.65, z 47.7..48.9 | garden2, unchanged |
| Fuzzwick mascot | (28.95, 38.4) | polish2 |
| Fuzzwick pantry table and two-faced board | table x 29.3..31.9, z 38.0..38.8; board at z 38.02, readable from both sides | outdoor, polish3 |
| Hum Pot vase | platform x 32.05..33.35, z 38.0..39.0, pot (32.7, 38.5) | polish2 |
| Ravine Club camp: tent and daypack plinth | tent (33.15, 36.9); plinth x 34.35..35.15, z 36.6..37.4 with the #134 Canyon Daypack | garden, polish3 |
| Backpack nook | plinth x 21.45..22.85, z 36.5..37.5, opening north; hero pack (22.15, 36.8); sand canvas board behind | outdoor, polish3 |
| ZipZap fold-out | east face of the Ridge screen, centre (21.3, floor +1.55, 37.7), facing east, cream mat | outdoor, polish3 |
| Mudberry banner and Clay Letter Bed fascia | banner centre (19.05, floor +4.95, 46.15); fascia (22.9, +0.5, 41.29) | garden, polish3 |

## Flags for Steven

1. The Mudberry banner is now 4.95 m above the Attic floor. If the hanging fruit canopy blocks a letter of the banner from some angles (one egg sits in front of the "E" in two of the three views), that is a canopy question, not a sign one.
2. The ZipZap pouch contents (tent roof, bag, compass) are still dark navy on the navy pouch. The mat gives the fold-out a clear silhouette in grayscale but not its detail. A lighter lining would fix that, and it would change the approved colour, so I did not.
3. `art-outdoor.mjs` now exports `daypack`; `art-garden.mjs` imports it. If a later seat wants a third Canyon Daypack, call that builder.

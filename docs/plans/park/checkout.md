# Star Post · what fits at checkout

[Station plan](README.md) · [Slot and stock ledger](checkout.tsv) · [All product homes](products.tsv) · [Stock before the move](../../../coordination/vendor/stock/inventory.tsv)

Test one shared assortment for both registers. In Explore, let a visitor scan a single row of brands from the approach, then see the chilled drinks and the separate frost chest on the return. Keep the through route clear. This is a fixture study. The employee shift, price targeting and till tests can wait until that slice resumes.

## Stock at full capacity

The [3D rehearsal](study/post/README.md) fits the 16 dry products, including the Void tray. Six original sample packs fill the remaining briefs for design review. They carry no stock and the stamp album is free to explore.

| Location | Current IDs | Visible units | Behind the front | Off-display reserve | Total units |
| --- | ---: | ---: | ---: | ---: | ---: |
| A and B · 14 makers + 6 unfilled briefs | 14 | 14 | 0 | 35 | 49 |
| A · Void variant tray | 2 | 2 | 0 | 4 | 6 |
| Chilled drinks · Sunpogo section | 3 | 12 | 0 | 0 | 12 |
| Chilled drinks · gravity lanes | 17 | 17 | 17 | 0 | 34 |
| Frozen chest | 2 | 2 | 3 | 0 | 5 |
| **S1** | **38** | **47** | **20** | **39** | **106** |

Visible counts front units, including every can in the two exposed Sunpogo rows. At full stock 67 units sit in fixtures. Hold the remaining 39 by product ID in dry backstock, and refill a facing from its own reserve. Behind counts the additional units already in a refrigerated lane. A demo, label, riser or accessory never adds stock. The six future slots have no ID and zero units. The [inventory](../../../coordination/vendor/stock/inventory.tsv) stays at 204 IDs and 690 units across the store.

## Two dry bays

Each 1,200 mm bay has two 20 mm end posts. The pitches below include divider space. Start each row 20 mm from the left edge. Each pack center goes half a pitch into its own slot. Allow a thin 4 mm divider inside each pitch. Hold the visible edge of every pack 30 mm back from the shelf nose and use removable backstops. Keep the 450 mm deck depth even though each facing holds just one pack. The deepest current pack is 203 mm. A 30 mm front setback and 30 mm rear allowance leave 187 mm clear behind it.

| Row | Left to right | Pitches in mm | Tallest current pack | Clear height |
| --- | --- | --- | ---: | ---: |
| A upper · bakery | 01–05 | 200 / 270 / 260 / 215 / 215 | 344 | 410 |
| A lower · crunch and toppings | 06–10 | 232 / 232 / 240 / 232 / 224 | 260 | 330 |
| B upper · chocolate and sweets | 11–15 | 390 / 170 / 240 / 180 / 180 | 361 | 410 |
| B lower · mints and chews | 16–20 | 232 / 232 / 232 / 232 / 232 | 290 | 330 |

Set lower decks at 840 mm and upper decks at 1,200 mm. Limit each new pack to 145 × 260 × 120 mm. Keep Sunspill beside the popcorn it dresses. Put Mintkind at 840 mm in position 16 so its 54 mm lid can be seen from a 950 mm eye height. Licoria goes beside the truffles. Keep Curlcrop and Sparktwist one deep in 240 mm cells. Fit the two other Void shapes in a fixed 400 mm wide tray directly below 06–07 at 500 mm above the floor. Two 200 mm cells and a 150 mm depth keep the tray recessed. Rings remains Void’s single maker facing in the main assortment.

The old Snack Express capacity depends on multiple columns and rows. For example, the four popcorn cartons used two columns on 182 mm centers and two rows on 192 mm centers. Four in one lane would budget 768 mm of depth. Slot 09 shows one carton and keeps three in reserve. No package shrinks to meet a count.

## Approach from the spring

Fit both adjacent bays on the **east face of the column** at x −10.44…−9.99, z 18.20…20.60. This moves the first proposal away from the new west seat. There is 4.34 m between rack and island before people arrive. Meter two lanes. Keep waiting lines south of z 13.68. Do not send a third lane past browsing customers. Hold the next cart at the corner when a seated visitor is standing up or a family occupies the turn. Verify the queue under load before building final shelves.

Use strict visible targets, a rail with ≤ 5 mm overhang, tickets ≤ slot pitch minus 20 mm, and occlusion at each seam. The [turn tests](tills.md) reproduced the 59 mm buffered clip with the existing 0.33 m cut. Start the Express turn sooner and use a 1.33 m cut. Keep both lanes on the shared exit, with the west foot of the entry arch shortened to z 1.20.

## Cold Snap on the return

- **Chilled drinks** occupy two adjacent sections. Retain Sunpogo’s three groups on 208 mm centers, each two cans across on 104 mm centers and two decks high. Keep the 17 other lines on the four existing cooler decks, two units deep on 233 mm centers. Top to bottom, group Tideglass, Sporesip, Bloom Tonic with Cap Fizz, then Prismmilk.
- **Frozen chest** keeps the three Prismelt pops to the left of the central sample and two Ghost Cream cups to the right. Keep the sample clear of the two stock lanes. Give the chest its own temperature control and footprint. No frozen item belongs on a drink deck.

## How to read the measurements

All dimensions are in millimetres. Slot pitch is the width allocated to a dry facing. Read dry centers from the left edge of the bay or variant tray. Chilled centers are offsets from each section’s midpoint, with the Sunpogo group centered between its two can columns. Cooler deck 1 is the lowest. For the frost chest, measure from the sample. Negative offsets run left as you face the case. A blank depth step means one unit deep. Dimensions for unfilled briefs are limits. The proposal preserves the cold modules’ internal spacing. Their combined placement and aisle clearances still need a walk in the blockout.

At `be26a345`, measure a single stocked unit’s axis-aligned bounding box, rounded to the nearest mm, including its label and lid. Isolate one unit with `shelfGoods().show` and use only the active indexed triangles for [Star Post](../../../art-source/shelf-atlas/display-lab/floor/post-packs.js). For [treats](../../../art-source/shelf-atlas/display-lab/floor/treats-molds.js), [bottles](../../../art-source/shelf-atlas/display-lab/floor/cooler-live.js) and [frozen goods](../../../art-source/shelf-atlas/display-lab/floor/frostbox-molds.js), measure the body after [pantry molding](../../../art-source/shelf-atlas/display-lab/floor/pantry.js). The [old treats lane widths and steps](../../../art-source/shelf-atlas/display-lab/floor/treats-feature.js) describe multi-unit layouts.

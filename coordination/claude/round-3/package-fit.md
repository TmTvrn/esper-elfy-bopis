# Package fit at b7b2f31: theater, capsule stands, seed trays and costume racks

Claude casting reviewer. Port 5214, `?shot=<key>&eye=cart`, rendered one at a time under the browser lock. The images are in `/tmp/claude-0/s/188646723268/scratchpad/r3/pf/`: `bay18`, `bay19`, `garden` and `dollhouse`. **V** = verified, **P** = proposal.

## Method (V)

- **Aspect.** `fit()` in `floor/presentation.js` uses `w=min(slot.w, slot.h·ratio)` and `h=w/ratio`. That is uniform scaling, so a crop cannot be stretched or squashed by construction.
- **Fill.** I measured how much of each slot the fitted face covers (`presentStock()` compared with the archive). Fill under 0.5 means a lot of empty card around the art.
- **Tickets.** I matched each changed ticket against the archive ticket at the same position.

## Findings

| Fixture | Faces changed | Fill (min / median) | Render | Tickets |
|---|---|---|---|---|
| Plush Theater, bay 18 (`plushStage`) | 123 | 0.28 / 0.36 | Coloured cartons with title bands; nothing floats. **Issue 1** below | Earth brands are renamed in place at the same price: Teddy Ruxpin → Dusk Dragon $69.99, Hatchimals → Violet egg $59.99, Furby → Lime hatchling $34.99, Elmo → Coral hatchling $29.99, Super Softies → Orchard & nest $24.99, Huggy Bear → Teal wings $19.99. The poster now reads "Starring Dusk Dragon" |
| Pocket Toys, bay 19 (`prizeCounter`) | 255 | 0.26 / 0.71 | Capsule and prize stock on the tiers. No floating or clipping visible at cart height | New cards: SQUISH SETS 3.99, BAGGED GLOOPS 5.00, GLOOP CREW 7.99, BLOB TAGS 6.99, PRIZE DIAL, CAPSULE EXCHANGE. The original numeric strips remain. **Issue 2** |
| Little Wild seed trays (`seedTray`) | 15 | 0.11 / 0.30 | Eight titled trays with one to four packets each. Packets are small but undistorted | Tray titles match `kits`. There are no prices on the trays |
| Otherself costume racks (STAR CAPES / MOON MASKS) | 15 | 0.51 / 0.70 | Capes, hats and masks sit in their frames; nothing floats | The rack titles describe the swapped products |

The theater's low fill is by design. `carton()` gives the art 69.5 % of the carton height and fills the rest with the band and foot. Square art (aspect 0.85–1.06) in tall cartons (0.36–0.47) leaves about 30 % of the front as colour band, but nothing is distorted.

## Issues

1. **The two front DUSK cartons interpenetrate** (V, low severity; sent early). The right carton's band reads "USK" (`crop18.png`).
   - The source composition already overlapped the two Teddy Ruxpin boxes: compare d9d0ba8 on 5208, `crop18b.png`.
   - The new solid band at the top of each carton makes the overlap visible.
   - **P:** move the second `'02-x'` carton half a width to the right, or drop it.
2. **Price strips at Pocket Toys may describe the old items** (P, unconfirmed).
   - The original numeric strips (for example 6.97, 4.97, 3.97, 9.97) are unchanged under products that did change.
   - The new category cards carry their own prices, so a shelf can show two prices.
   - This needs a close render to confirm which product each strip sits under.

I swapped no package art. The Earth-animal review belongs to the other reviewer.

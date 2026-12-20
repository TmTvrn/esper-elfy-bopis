# One home for each Save Sparky figure

[Cast ledger](cast.tsv) · [Bays](bays.tsv) · [Products](products.tsv) · [Portraits and original notes](../../../art-source/shelf-atlas/display-lab/casting/roster.tsv) · [Model files and fallbacks](../../../coordination/vendor/roster/inventory.tsv)

The park plan assigns **423 active designs** and keeps **16 more in reserve**. Fifteen additional source files are parts. All 454 model IDs survive. Each active design has one primary home. A home can be a demonstration or a set. Only 13 designs link directly to a current `product_id` among the park products. Do not create a separate purchase for every figure.

| Station | Active | Loop | Active | Attic | Active |
| --- | ---: | --- | ---: | --- | ---: |
| S2 Ink Arcade | 18 | L1 Grin Theatre | 32 | A1 Opal Atelier | 47 |
| S3 Goo Falls | 13 | L2 Pulse Arcade | 41 | A2 Crystal Choir | 19 |
| S5 Understone | 33 | L3 Clock Garden | 8 | A3 Cloud Room | 39 |
| S6 Tumble Yard | 8 | L5 Cast Parade | 43 | A4 High Orchard | 25 |
| S7 Tideworks | 52 | L6 Vinyl Vault | 27 | | |
| S8 Skyway | 18 | | | | |

All 47 numbered bays have a role. S1, S4, S9 and L4 need no primary figure stock. The five S4 arches can preview L6 editions. Rotate groups at the busiest shelves. At Tideworks alternate the pressure tank crew with weather instruments at 16, and Frostbound with bubbles at 31. Keep the Pond Pals kits together.

## Which repeats matter?

The [live counter](../../../art-source/shelf-atlas/display-lab/tools/casting.mjs) finds 729 appearances of 432 models including nine parts. Of the 168 repeated models, 95 repeat locally and 73 visit multiple stops. The [existing home review](../../../art-source/shelf-atlas/display-lab/tools/toy-homes.mjs) flags zero confirmed cross-line retail overlaps. A shopper can inspect a window sample without buying it there. Keep the role in `secondary` and point every offer to one home.

- **Windup Envoy** belongs at L3 bay 32 with Silica. Follow Phial’s marble from 28 to the clock. Keep the [Windwonder sample and two small copies](../../../art-source/shelf-atlas/display-lab/floor/islands.js#L639) under one ticket. The [clock tower](../../../art-source/shelf-atlas/display-lab/floor/station-windows.js#L235) is a preview. Its source island carries department 05, which would send the clock to robots.
- **Mab Milktooth** has a stage pose and a matching box at [Cabinet 13](../../../art-source/shelf-atlas/display-lab/floor/cabinet-wall.js). Her [retail pack](../../../art-source/shelf-atlas/display-lab/floor/grins-feature.js) is one edition. A [third mesh](../../../art-source/shelf-atlas/display-lab/floor/lockworks-toys.js#L63) borrows her geometry inside the Latch workshop outside the placement count. Use a brass key there so the workshop keeps its surprise and Mab stays at L1.
- **Crinkleton** has four claw samples and three performance appearances. Sell any matching prize through L2 bay 24. **Cerebrax** keeps the boss trial at 10. Replace the front35 preview with a neutral hero emblem. Keep **Edgewright** at 35 and **Voltkin** at 36. The kiosk winner is a cameo.

## Protect the reveal

Keep the six Split Grins editions at the lit side case. The other 26 active L1 designs rotate in the steadily lit side gallery beyond the opt-in turn. Keep their faces off P4, the vinyl windows and the main route. The show still requires a deliberate press. [Tessel Morrow](../../../art-source/shelf-atlas/display-lab/casting/refs/tessel_morrow.jpg) bares teeth on the red half of a split face. Put the duelist by Mab. Move [Grimhood](../../../art-source/shelf-atlas/display-lab/casting/refs/grimhood.jpg) out of Hero Hall and [Gorm](../../../art-source/shelf-atlas/display-lab/casting/refs/gorm_the_guzzler.jpg) out of public vinyl. Keep [Hatchlantern](../../../art-source/shelf-atlas/display-lab/casting/refs/hatchlantern.jpg) and Matron Clutch behind the curtain. Their exposed egg sacs would spoil the nursery. In the other direction, Sniffle’s floating tears suit Tideworks and Cinder Maud’s lava braid fits the forge.

For `access=conceal`, keep the answer, hatchling, haunted room or boss behind a flap until invited. This includes previews. Use a shut shell at front1 and a blank game sleeve at front10. Inspect flagged alien silhouettes against the portraits before rotation. A source nickname alone cannot settle the anatomy.

## Reading and checking the ledger

- Join by `model`. Gallery numbers repeat. The 361 Gallery rows have portraits. The other 93 have no Gallery JPEG. The roster labels all 93 as companion. Preserve that label. Fourteen parts inherit a model parent. The Drain Wyrm head belongs to `set-splashworks-drain`, a playset without a separate body ID. Keep all six held parts off sale.
- `current_home` is the existing proposed primary stop among live uses. `current_bay` is its recorded department. Read `target_bay` as text and join to `bay_id`, then use the new `address` for the physical location. The 212 changed department keys include switches to dedicated displays. Five additional models lack a primary department code. S5-G means the geology bench. Other named targets use the product table’s stop keys to locate the display only.
- The [inventory check](../../../coordination/vendor/roster/README.md) gives 279 selected GLBs, 104 custom sculpts, 49 original packed models and 22 reserves. Fit Chandelurk, Gourdmaestro, Edgewright and Husklimit first. Keep their originals until every stop and hand view passes. The other 45 packed models need a separate review including attached parts. A first-pass pose flag can survive a later fix. Portrait checks here were selective. No runtime model or placement changed.

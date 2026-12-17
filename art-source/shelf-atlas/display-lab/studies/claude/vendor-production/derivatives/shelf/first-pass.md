# Three first passes: placement

This covers the three first passes in `docs/bopis-brand-direction.md`, plus the food row from "Where the ideas belong". **Every position here is a proposal for Astra**, who owns the floor. No floor code was changed. Coordinates are floor metres (x across, z from the front doors toward the stage). Sizes are game millimetres. `check_footprints.mjs` tests each footprint against the live colliders from `buildFloor()`, and all 18 footprints and clearance zones pass.

## Where things go and why

The store keeps its main path through toys. Food and vendor stalls take two balconies that are off the timed order route:

- **Loop front balcony** (z 0.12–5.9) is the food side. The order 4472 route climbs ramp 0 to the Loop rear (x 1.36, z 24.5) and leaves by ramp 1 from the rear (`levels.js:13-18`), so it never crosses the front balcony. Chimepuff Picnic is already a food counter there (`terrace.js:7`). The BOPIS pickup and Star Post queues are one floor below.
- **Attic front-right** (x 8.4–28.3, z 0.12–3.5) is the garden side. Little Wild's greenhouse (`garden-wall.js:134`) and Cuddle Corner (bay 40) already sit there. Ramp 1 lands at the Attic front-left (x −9.05), so the right half is clear of order traffic.
- **Station right aisle** is the ride side. Zone A, between Motor Pool's rear run (x 21.51) and the Pit Lane wall (x 28.33), is a 7.0 × 7.8 m open aisle beside the Speedway.

Each balcony leaves the Lantern Lift landing free (x 4.6–8.1, z 3.4–6.0; mouth at `lift-shaft.js:5`).

```
 LOOP (front wall at z 0.12, wheel void beyond z 6)
 x: -19.5   -18.3 ......... -5.2  -3.7 ... 3.3   4.6..8.1  8.4 ... 12.6 13.2 .. 16.2 16.5 .. 18.9  19.1
     |Bit 33| K6 K5 K4 K3 K2 K1 | Chimepuff  |  lift     | BURGER  ▯  | MELT HOUSE | DAILY POUR |Hero 35|
                snack market      Picnic       landing     queue ↑ x9.0-12.2, z1.6-3.6   (sandwich board x12.9 z1.6)

 ATTIC
 x:  4.6..8.1  8.4..10.5  10.9 ........ 16.9  17.4..19.0   19-21      22.0 ....... 26.0   28.33
      lift     | THRUM  | BOHEMIAN ROOM     | DUET table | crescent | NURSERY GAME     | Little Wild wall
      landing  | stall  | z 0.12-3.5        | z 0.4-2.0  | overhead | z 1.0-2.4        |
                                             (Cuddle Corner bay 40 from z 2.65, x 19.04-20.77)
```

## 1 · Snack market (Loop front-left)

**Brief:** Sunspill drops beside Chromabyte crisps on a shared counter footprint, plus one adjustable shelf held for a possible supplement vendor.

### Common kiosk footprint

All six kiosks share one module, so rotating vendors can swap without floor changes. Each vendor brings its own materials.

| Part | Size (game mm) | Basis |
|---|---|---|
| Counter | 2100 W × 900 D, top at y 940 | Depth matches Snack Express (`snacks.js:19`). The top matches its rack shelf at y 941 (`snacks.js:104`). |
| Counter display | 2100 × 600 usable, 500 clear above | |
| Rear stock wall | 3 shelves × 2100 W at y 941 / 1398 / 1855, 450 D | 457 pitch, as at `snacks.js:104` |
| Projecting side sign | 600 × 400 at y 2400, perpendicular to the wall | Visible from the side, per floor revisions |
| Pitch | 2200 per kiosk (100 gap) | |

**Row:** six kiosks backed to the front wall at x −18.33 to −5.23, z 0.12–1.02. The walk in front is 4.9 m deep (z 1.02–5.9). Kiosk K1 sits 1.5 m from the Picnic counter's edge at x −3.73. K6 sits 1.2 m from Bit Parade (bay 33, x −19.54).

### K1: Sunspill + Chromabyte, shared footprint (x −7.33 to −5.23)

| Position | Product | Pack (W × H × D) | Facings × deep | Units |
|---|---|---|---|---|
| Counter front row, left 1000 | Sunspill drop bottle, flat foot, flush cap | 95 × 190 × 95 | 8 × 4 | 32 |
| Counter front row, right 1000 | Chromabyte tasting bowl and two open bags | — | — | display |
| Rear wall, lower (y 941) | Chromabyte pouch, bitten window | 260 × 350 × 110 | 7 × 4 | 28 |
| Rear wall, middle (y 1398) | Chromabyte pouch, second flavour mix | 260 × 350 × 110 | 7 × 4 | 28 |
| Rear wall, top (y 1855) | **Held empty: adjustable, for a possible supplement vendor.** Blank tag, no claims. If no vendor arrives, Brightseed tart mixer bottles (95 × 230 × 95, 18 × 4) can fill it. | — | — | 0 |

**Total:** 32 Sunspill and 56 Chromabyte on hand.

**The test this sets up:** from the Picnic end (about 6 m), the shopper sees a yellow row of drop silhouettes against magenta, green and gold disc windows. Both should read by shape and food colour alone. Chromabyte prints three discs across the rim, so a half-full pack still shows the mix. Check at cart eye (0.95 m, `&eye=cart`) and in grayscale.

**At the popcorn:** to honour "a yellow Sunspill dispenser by the popcorn", add a 6-drop clip strip on the gold trim of Snack Express (`snacks.js:108-119`, Station). Don't put drops on the sill: the six popcorn cartons sit on a 263 pitch with 69 between them.

### K2–K6

| Kiosk | x | Vendors | Main fixture use | Units |
|---|---|---|---|---|
| K2 tasting | −9.53 to −7.43 | Rootkind, Fireroot, Sapstone, Bluebellion flakes and spread | Counter: 3 jar runs of 700. Rear: 2 shelves. | about 160 jars |
| K3 pantry | −11.73 to −9.63 | Sunbraid, Curlcrop, Embercup everyday and gift, Void puffs | Rear: pouches and tins. Counter: Curlcrop jars. | about 120 |
| K4 confectioner | −13.93 to −11.83 | Quantum Cookies, Petalwhip, Veinlight, Licoria, Solarchew, Mintkind | Counter row plus a 2100 clip strip at y 700 | about 200 small packs |
| K5 drinks | −16.13 to −14.03 | Tideglass, Citralore, Bloom Tonic, Cap Fizz, plus a Thrum cap tester | 915 W cooler cloned from `snacks.js:51`: 4 shelves × 773, 5–6 across | about 40 cold |
| K6 Moonmilk | −18.33 to −16.23 | Moonmilk tasting cups and sky sleeves, Prismelt chest | 860 tasting counter, 1237 chest cloned from `snacks.js:145` | — |

Per-line numbers are in `plan.tsv`.

**Toy rule:** the market is an adult side trip with a view back to play. From any kiosk the shopper faces the wheel void and Two Player (`islands.js:25`) and Bit Parade (bay 33). Moonmilk tasting sits in K6, the farthest point from the Station pickup queue.

## 2 · The bohemian room (Attic front-right)

**Brief:** an assembled room with stock directly below it, a playable light or puzzle for a child, a full-size lamp or textile for an adult, and Thrum carrying the eye from the Stillgrove plant demo to the nectar stall.

| Element | Position | Size | Contents and packs |
|---|---|---|---|
| Thrum nectar stall (G1) | x 8.4–10.5, z 0.12–1.02 | K-module + 915 cooler | Thrum drizzle bottle 95 × 220 × 95 (8 × 6 on counter). Prismmilk flights 3 × (100 × 230 × 100) on 360 trays. Sporesip cans 113 × 208. Icespore cups 130 × 233 × 97. Zoomchews on clip strip. Brass-and-amber Thrum sculpture hung at y 2600. |
| Room platform | x 10.9–16.9, z 0.12–3.5, top 700 H | 6000 × 3400 | Open to +z (the walk) and +x (toward the nursery) |
| Glowcurl wall puzzle | back wall at x 13.0–15.0, y 600–1400 | child height | **Toy hook.** Carton 600 × 560 × 80, 2 × 7 in the cubby below |
| Root & Rising play rug | on the floor, centre of the room | 1400 roll | Rolled rugs in a 600 × 600 bin at the room's +z corner, 4 rolls |
| Solweft throw and sunrise pair | on the bench | — | **Adult hook.** Pouch 450 × 350 × 150, 3 × 4 per cubby |
| Pulse Garden rhythm lamp | side table | — | Carton 300 × 500 × 300, 5 × 2 |
| Glass Grove light tree, Ember Glass lantern | shelf behind the bench | — | Cartons 350 × 550 × 350 and 300 × 450 × 300 |
| Halo Stack mobile | hung at y 2400 over the rug | — | Carton 400 × 120 × 400 |
| Stock cubbies | under the platform front edge | 3 bays × 1800 W, 600 clear, 600 D | Flat boxes directly beneath their samples |
| Aster Duet / Calyx Orbit table | centre (18.2, 1.2) | 1600 × 1600, top 760 | Listening flower demo on top. Wands on the under-table shelf (1600 × 400 × 600). Orrery and flower pins on the far (adult) side. |
| Lunar Vine crescent | overhead at x 19.5–20.5, y 2200–3400 | no floor footprint | Frames the view from the room to the nursery game |
| Runaway nursery game | x 22.0–26.0, z 1.0–2.4 | 4000 × 1400, top 700 | Stillgrove Furrow and Ripple, Pod Guard, Rootlight, Drifting Terrace. Stock on the under-table shelves (3200 × 400 × 450, both sides). |

**Sightlines to verify** (from the idea checklist's "Room display" item):

1. A caregiver at the throw (x ≈ 14, z ≈ 2.5, standing eye 1.6 m) sees the Glowcurl wall puzzle 1.5 m away and the nursery table 8–12 m away through the crescent.
2. A child at the nursery table looks back and sees Thrum hanging over the stall.
3. Cuddle Corner (bay 40) is about 3 m away, a direct return to the toy aisle.

**Clearances:** 1.05 m all round the nursery table, and 2.3 m to the Little Wild face (x 28.33). The aisle between the Duet table and Cuddle Corner's end (z 2.65) is 2.5 m in x.

**Open item:** the brief also places Aster Duet "at the turn from the music toys". The only Attic music fixture is Cloud Choir (`choir-wall.js:196`), at the far end of this aisle. The alternative is to put the Duet table beside Noise Parade on the Station (`stock.js:111`) and leave only the Calyx floor flower here.

## 3 · Salvage yard (Station right aisle)

**Brief:** prototype one folding scrap bundle before styling the machines. Test the hook, the clear press, the pallet slots and the reset as one repeatable game. Check the Veyr Scout on the ride side after dimming.

| Element | Position | Size | Notes |
|---|---|---|---|
| Salvage yard table | centre (24.49, 10.8), long axis along z | 1220 × 2600, top 700 | Same x as the canal table (`play-tables.js:8`). In the pocket between Motor Pool's end (z 9.23), Model Kits (x 26.32) and Build & Rescue (x 22.81, z ≥ 12.37). Clearances: 1.22 to Model Kits, 2.37 to Motor Pool, 1.07 to Build & Rescue. |
| Player side | −x edge (facing Motor Pool and Zone A) | — | Cut & Grade digging tray, Scrap Snap pickup head, clear press and Stack Shift forks all within reach on this one side, in that order from z 9.5 to z 12.1 |
| Return | +x edge (toward Model Kits) | — | Loop Hauler carries the violet-cornered bundle back along the rear edge to the tray |
| Stock | under-table shelf, player side | 2400 W × 400 D × 450 H | 5 salvage kits at 480 × 360 × 240: 4 facings each, 1 deep |
| Bolt Crew crane wing | `bolt.js:73`, x 4.58, z 5.88 | 2 rows of 4 kits on an 880 pitch, 707 × 661 × 360 | Twin Claws and the Salvage Truck replace 2 of the 8 kit facings |
| Crystal quarry endcap | `endcaps.js:36`, bay 22 | 1840 × 550 | Fold-out service bay (400 × 300 × 160) beside the quarry |
| Veyr Scout | Pit Lane wall recess (`motor-wall.js:89`), faces Zone A | 1840 of the 6950 wall | Plinth lit by exactly two amber beams. Dim the recess, not the aisle. |

**One repeatable game:** pick up one bundle, carry it to the press, fork it into a pallet slot, then pull the loop to send it back. Count the reset time.

### Ride pad (Zone A, related)

The pad takes x 21.6–28.0, z 0.3–7.7: 6.4 × 7.4 m of the existing 7.0 m aisle behind Motor Pool. Ride cartons go on the Motor Pool rear run (`stock.js:158`, 5980 W × 4 × 560), which already faces the pad. The return dock and charging cradle sit against Pit Lane. The pad is off the order route and two floors from the food line. It narrows the aisle, though, so through traffic would detour round Motor Pool's front (the x ≈ 16 aisle).

## 4 · Food row (proposal for Astra)

**Brief:** a renamed plant-based burger restaurant (working name Sprout Riot, from `prompts/retail/sprout-riot-menu.txt`), then Melt House, then The Daily Pour, in that order. Jelly Milk on the burger side menu and possibly a sandwich board at the register queue. Keep the queue separate from BOPIS pickup and from the checkout fridges with Sunpogo.

| Counter | Position (Loop) | Size | Menu and signage | Retail |
|---|---|---|---|---|
| Plant burger | x 8.4–12.6, z 0.12–1.02. Register at the right end (x ≈ 12.2). | 4200 × 900, same footprint as Snack Express | Full menu 4000 × 1000 overhead at y 2200. Jelly Milk side panel 1000 W at the register end. | Ledge 1200 × 300 × 300 at the register: house seasoning tin 130 × 200 × 130, 8 × 2 |
| Queue | single file from the register, x 9.0–12.2, z 1.6–3.6 | 4 posts | Stops 0.9 m short of the lift landing (x 8.1) | — |
| Jelly Milk sandwich board | x 12.9, z 1.6 | 600 × 1100 × 400 | Between the burger queue and Melt House | — |
| Melt House | x 13.2–16.2, z 0.12–1.02 | 3000 × 900, curved case 2000 W | Red lacquer stroke along the menu topper. Ghost Cream lavender swirl at the case front. | Ledge 1200: Ghost Cream pints 150 × 170 × 150, 7 × 2 |
| The Daily Pour | x 16.5–18.9, z 0.12–1.02 | 2400 × 900 | Cobalt-glaze cup sleeve with a gap for the blue drink | — |

**Clearances:** the front walk is 4.88 m deep (z 1.02–5.9). Hero Hall (bay 35) begins at x 19.14, z 3.05, which leaves 2.0 m past The Daily Pour's corner. Column (10.8, 6) is outside the queue.

**Separation:** BOPIS pickup (`plan.js:145`, Station x −12.8 to −4.9) and Star Post (`checkout.js:7`) are both a floor below.

### Star Post cooler cap (Sunpogo)

| Element | Position (Station) | Size | Stock |
|---|---|---|---|
| Cooler cap | x −10.7 to −8.5, z 9.47–10.17, on the queue (+z) end of the till | 2200 × 700, two 1050 doors (one per lane), 5 shelves on a 300 pitch | Sunpogo cans 113 × 208 × 113 (the Snack Express can): 8 facings × 5 deep × 5 shelves per door = **200 per door** |

SipZip is a separate reusable range. It hangs on Adventure Club pegs (bay 37, Loop), not in the coolers.

**Check before adopting:** run `node --test tools/{checkout,shopper-route,shopper-service,star-shoppers}.test.mjs`. The express lane carts run about 0.25 m from the cooler face.

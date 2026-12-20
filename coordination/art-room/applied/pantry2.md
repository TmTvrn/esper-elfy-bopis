# Applied · Pantry2 seat (Art Room review, issue #45)

Scope: Products & Brands 59-79 (SipZip, Solarchew, Sporesip, Sunpogo and the held items). Presentation only: the schedule, `stock.json` and `merch.py` are untouched. Scene files changed: `docs/plans/park/spring-arcade/art-products.mjs` (Pantry Row and `sipzip()`) and `art-garden.mjs` (the mascot placard only). Coordinates are plan metres: x east, height above the floor, z north. Level 1 floor is y 6.08, level 2 is y 12.08. Screenshots are small JPEGs in [`pantry2/`](pantry2/) (`before-*` is `c4fa422f` plus Astra's `0224984a`, `after-*` is this branch). Steven's commentary files were not touched; only `applied/` was written.

Source images were viewed at reduced size from the Git LFS files. Steven's source art is untouched.

## Steven's direction

> SipZip are water bottles, not toys or drinks. They could go next to the outdoor stuff like backpacks, and maybe also next to the cafe area.
> All packaged food and drink sits together in one small food court (Pantry Row). The vegetarian burger place belongs to the burger seat.

## Decisions

| # | Verdict | Already in the blockout | What I changed or placed | Views |
|---|---|---|---|---|
| 59 | Six Spoons creature set aside for possible reuse; Bluebellion jam decision unchanged | Nothing | Ledger only (row 59 corrected: it now has an artwork row and the status `reference-only`) | none |
| 60-64 SipZip | Keep #60 lineup, #62 logo, #63/#64 scenes; skip #61; favour #64 styling | Two towers of round "bubble gel" bottles with a zip loop and straw, white-on-blue plate | Restyled `sipzip()` toward #64 (details below). Same two spots | [before daypack](pantry2/before-sipzip-daypack.jpg) / [after](pantry2/after-sipzip-daypack.jpg) / [front](pantry2/after-sipzip-daypack-front.jpg); [before Pantry Row](pantry2/before-pantry-east.jpg) / [after](pantry2/after-sipzip-pantry.jpg) |
| 65 Solarchew | Keep the starry eyes, sugar cubes with green gel, bitten cube on the pack; redesign sun and pack; place with Quantum Cookies and chips; retire #66 | Nothing | New `solarchew()` inside the cookie bay (details below) | [before](pantry2/before-pantry-lane-west.jpg) / [after](pantry2/after-pantry-lane-west.jpg) / [close](pantry2/after-solarchew.jpg) |
| 67 Sporesip | Tiny colourful vials of alien mushroom energy drink, the can's mushroom cloud on every vial, emissive liquid; no can, no cup-with-straw; retire #68, #69 | Nothing | Vial rack in the new drinks bay (details below) | [before](pantry2/before-pantry-lane-east.jpg) / [after](pantry2/after-pantry-lane-east.jpg) / [close](pantry2/after-sporesip.jpg) |
| 70-72 Sunpogo | Sunpogo is the drink. Real #71 logo. #70's three colourways and gel shapes with #72's fruit and the green gradient darkening at the base | Only the garden seat's mascot candidate named "Sunpogo" | Cooler section in the drinks bay; mascot renamed (details below) | [close](pantry2/after-sunpogo.jpg); [mascot before](pantry2/before-mascot.jpg) / [after](pantry2/after-mascot.jpg) |
| 73 | Isolate the S for future graphic use | n/a | Ledger only | none |
| 74 | Alien girl is inspiration for a separate future product with a new name, not perfume | n/a | Ledger only, no placement | none |
| 75-76 | Veinlight and Sweet Mycelia on hold | n/a | Ledger only | none |
| 77 | Taffy Circuit favoured tentatively over Studio #66 Pixel Pod; open comparison | n/a | Ledger only | none |
| 78 | No direction | n/a | Ledger only | none |
| 79 | Design reference ("Fun and Play" background, charging disc UI) | n/a | Ledger only | none |

The ledger ([ledger.tsv](ledger.tsv), [ledger.md](ledger.md)) now runs to Products 79 (295 rows). Statuses, counts, the decisions table and the unclear checklist were updated.

### SipZip towers (#60-64)

- **Silhouette:** upright capsule bottles, 0.34 m tall, radius 0.08 (round bottom, round top), instead of the old round bubble bottles. Three tiers of 8, 6 and 4 on the existing pole and discs (the discs are now pale lilac).
- **Liquid and shell:** the lower half is a glowing liquid (lit flag) with a white lit waterline. The upper half is a pale tinted shell. This stands in for the translucency in #64, which the flat materials cannot do.
- **Tape:** a clear pale band on a slant around each bottle, tilted alternately, as on the #60 pink bottle and the #64 capsules.
- **Colours:** the six colours of the #62 logo: cyan, blue, pink, orange, green, purple.
- **Caps (from #60):** bent straw on blue and orange, a spout on pink and purple, a carry loop on cyan and green.
- **Logo (#62):** a dark plum plate with "SipZip" in the six logo colours as glossy bubble lettering (a canvas plate, because `sign()` can only draw one colour), six small lit colour pills under it, a small "Water bottles" tag, and the two round i-dots as lit orange and green balls on top of the pole. The base is dark plum with a cyan glow ring.
- **Places (unchanged):** (34.8, 35.85) on level 2 beside the Canyon Daypack (A4 trail wall); (-17.05, 15.35) on level 1 at the east end of Pantry Row, on the cafe side (the Sky Canteen and Canopy dining are on this plaza).
- **Not carried over:** the woman in #63 and #64 (brand rule: no humans) and the website interface.

### Pantry Row additions

Pantry Row is still x -26.2..-17.7, z 12.4..16.6. The 1.6 m shopping aisle (z 13.2..14.8) and the through lane north of z 16.6 are clear: nothing new is in the aisle, and the new bay has the same depth as the cookie bay (0.6 m, z 15.95..16.55). The bench (x -19.2..-16.8, z 13..13.62) and the Spindle screen (x -17.6..-12.6, z 14..14.6) are untouched. Nothing was added to the Sky Canteen interior or to `art-burger.mjs`.

**Solarchew (#65), in the cookie bay beside Quantum Cookies.** The cookie bay is centred (-23.6, 16.25) and faces north, so world x = -23.6 + the bay's local position.
- **My take on the sun:** a "cube sun". A tilted gold-orange square with eight sugar-crystal rays, three pink star eyes and a wide grin. The original had a round sun with wavy flame rays. The face keeps the starry eyes from #65.
- **My take on the packaging:** a sunrise-gold pouch with an indigo band and a cream seal, not the pink and cream pouch of #65/#66. The band holds a "Solarchew" wordmark and a round window showing a bitten pink cube with a lime gel centre.
- **Top of the bay:** one big pouch (0.32 wide x 0.38 tall) at about (-23.7, y 7.5 base, z 16.1). It is low enough to stay under the bay's header sign. Beside it, a cream tray at about x -23.1 with four loose pink sugar cubes and one bitten cube showing the lime gel.
- **Lower shelf:** seven pouches (x -25.2 to -23.8, shelf 0.45 m above the floor) with a "Solarchew" shelf-edge tag. They sit across the court from the Chromabyte platform at (-25.3, 15.25), so the chips and the chews share the west end of the court.
- The bay header now reads "Cookies, chews, mints and pantry".

**Drinks bay (new): x -21.6..-18.0, z 15.95..16.55, centre (-19.8, 16.25), faces north.** A slim 3.6 m shelf unit that matches the cookie bay (plum body, teal top, shelves at 0.45, 0.85 and 1.2 m). It fits the free run between the cookie bay (ends x -21.8) and the east pennant pole (x -17.7). Two header logo plates sit on it.
- **Sunpogo section (west half, x -21.3..-19.8):** a cooler section with a pale lit back panel and cyan glowing shelf edges. 56 cans on two shelves in two rows, plus three shipper cartons on the lower shelf.
  - **#70 colourways:** purple with three pink gel discs, green with a yellow spiral, orange with a blue gel flower.
  - **#72 fruit and gradient:** every can is darker toward the base in three bands (the green can goes from light green to deep green), and carries a fruit with a leaf low on the front. The fruit on the orange can is a lime, so it does not vanish against the orange.
  - **Logo (#71):** a "Sunpogo" plate in multicolour glossy bubble lettering (blue S, then orange, yellow, pink, teal, orange, teal) on a near-black plate.
- **Sporesip section (east half, x -19.6..-18.2):** two stepped risers (on the 0.85 m and 0.45 m shelves) with 13 vials on each of 3 steps. Three hero vials at 1.55 times size on the top shelf.
  - **Vial:** glowing liquid (lit flag) in purple, pink, yellow, orange or green, a pale blue label band with an orange mushroom cloud (cap, stem, puffs) on the front, a glass shoulder and a white cap. No can and no cup-with-straw anywhere.
  - **Logo plate:** "sporesip" in dark lettering on a sky-blue plate with an orange cloud, taken from the can artwork of #67.

### Sunpogo mascot candidate (garden)

I renamed it rather than removing it. The sculpture at (-9.6, 0, 14.7) near Star Post is the Studio #32 character that Steven rated Awesome, so I kept it. The placard now reads "Scarfling · candidate" (a working name after its scarf), and the code comments in `art-garden.mjs` say it was renamed because Sunpogo is the drink. No geometry changed. It is **not** the alien-girl product from #74. See [before](pantry2/before-mascot.jpg) and [after](pantry2/after-mascot.jpg).

## Checks

- `node build.mjs` passes.
- `Sixth-Berth.html` loaded in headless Chromium for every shot with no page errors (`ERRORS []`). `Sixth-Berth.html` is not committed.
- Nothing else was run.

## Flagged for Steven

1. **Scarfling.** Keep the Studio #32 character as a mascot candidate under a new name, or retire it now that Sunpogo is the drink? Also, do the Studio #31 cooler cans now belong to the Sunpogo drink line?
2. **Glow vs. translucency.** Flat materials cannot be see-through. The SipZip bottles and Sporesip vials fake it with a glowing lit liquid and a pale shell. Fine for the blockout?
3. **Solarchew pack.** The cube sun and the gold and indigo pouch are my redesign. Is it the right distance from #65, or too far?
4. **Pre-existing overlap I left alone.** In the cookie bay, the Red Mill tins (z .78, .98, 1.18 local) and the Sapstone broth jars (1.1, 1.3) overlap by a few centimetres on the same shelf. It is outside this batch, but the next pass should space them.
5. **#59.** Recorded as `reference-only` (set aside). Say if you would rather count it as `keep`.
6. **#77 vs Studio #66,** and the Pixel Pod / Taffy Circuit name question, remain open in the ledger.
7. **Schedule.** The Solarchew, Sunpogo and Sporesip rows are still in S1 on the schedule (`solar`, `petals`, `coil`, `stars`, `car-can`, `car-sip-*`). Moving them to Pantry Row needs a plan seat. Sporesip still lists a can ("Sporesip Sun", `car-can`) that #67 and #68 retire.

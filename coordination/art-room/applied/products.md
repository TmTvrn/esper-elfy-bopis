# Applied · Products seat (Art Room review, issue #45)

Scope: Products & Brands 1–58 (food, drink and snack items) and the packaged-goods side of the café decisions. Presentation only. The 3,629-row schedule, `stock.json`, `merch.py` and the 204 IDs / 690 units / 10,171 play money are untouched (the only scene file changed is `docs/plans/park/spring-arcade/art-products.mjs`). Plan metres: x east, z north, height above the floor. Level 1 floor is y 6.08, level 0 is y 0.08. Screenshots are small JPEGs in [`products/`](products/) (`before-*` is the scaffold at `0de97a3f`, `after-*` is this branch).

## Steven's direction, as applied

> All food products should be near each other, like a food court but smaller. Bottled beverages, snacks, the tricolour crisps and the slush machine together. Bluebellion and Citralore are products near the café, not café menu. Jelly Milk and Melt House belong to the vegetarian burger place.

### 1 · One food court: **Pantry Row**

- **Site:** the grey plaza on level 1 directly north of the Sky Canteen's north wall, **x -26.2 to -17.7, z 12.4 to 16.6**. It sits between the Canteen (L4) and Canopy dining (DIN) and is reached from both.
- **Why here:** the pocket is free of fixed furniture. West lift lobby ends at x -26.6, the Plaza bench is at (-19.2, 13), the Spindle screen starts at x -17.6 (z 14), the grove starts at z 19, and the lintel crosses at z 16–18.8 but its underside is 3.15 m up. The Loop walk along the north of DIN and the hub ring stay clear: every piece is more than 21 m from the spring centre (0, 28), well outside the 14.2 m ring.
- **Routes kept:** a 1.6 m shopping aisle (z 13.2–14.8) between the two rows, a 2.4 m through lane north of the pantry bay (z 16.6–19), and the walk between the lifts and the Spindle court.
- **Shared identity:** plum bodies, teal tops, ivory sign plates, a header rail at 3 m with teal / ivory / orange pennants, one "Pantry Row" sign (three faces: south, east, north). Brand pieces keep their own colours.

| Zone | What | Coordinates | Source |
|---|---|---|---|
| Back row, faces north (z 12.4–13.0) | **Drink cooler A**, 3.2 m: Bloom Tonic bottles (petals in the drink), Fireroot tubs | centre (-24.6, 12.8) | #2, #12–13 |
| | **Drink cooler B**, 2.3 m: Cap Fizz mushroom kombucha (ridged base, cream wrap, mushroom-cap closure), Moonmilk crescent vessels, refrigerated Petalwhip jars | centre (-21.75, 12.8) | #31, #29–30, #36 |
| | **Prismmilk endcap**, 1.3 m: eight four-drink carriers (two columns of four), blue, purple, orange, pink with glowing bases | centre (-19.9, 12.75) | #42 |
| Front row, faces south (z 14.8–15.7) | **Chromabyte platform**: glass slab, big pouch, sliced alien tuber, twelve spare pouches in an open cabinet underneath, header board and topper | centre (-25.3, 15.25) | #7 |
| | **Snack and jam gondola**: Licoria beside Chromabyte, Embercup/Nutricoven tins with the glow and mushroom, Bluebellion and Citralore jars, oversized on top | centre (-23.4, 15.25) | #21, #33–35, #4, #9 |
| | **Ghost Cream freezer** with spiral-lid cups, hanging giant cup | centre (-21.2, 15.25) | #14 |
| | **Icespore** slush machine on a counter | centre (-19.35, 15.25) | #16 |
| | **Daily Pour** cobalt cup stand (no "coffee" in the name) | centre (-18.1, 15.25) | Studio #25/#76, #11 |
| Pantry bay, faces north (z 15.95–16.55) | **Cookie, mint and pantry bay**, 3.6 m: Quantum Cookies, Mintkind, Red Mill, Rootkind, Sapstone broth | centre (-23.6, 16.25) | #44, #45, #25, #50, #54, #55 |

Details by piece:
- **Quantum Cookies:** purple pouch with the blue creature (chocolate-chip pupils, antennae orbs) and the swirl, plus a cutout card with a rainbow swirl cookie and the creature peeking over the edge (#45). The three-cookie pack from Studio #102 is a tray of exactly three single-portion cookies in unusual colours (teal, magenta, orange) with chips. #47 stays reference only.
- **Mintkind (#25):** teal sliding metal tins with a leaf mint showing in the open slot, on a glowing glass platform, in the same bay as Quantum Cookies.
- **Red Mill (#50):** dark tin with a brass band, lid and knob, red "R" disc. Chosen over Studio #91 for its lid.
- **Rootkind (#54 root concept):** amber dip jar with a cream label and a magenta beet-like root with a tail. #53's chips are not carried over.
- **Sapstone broth (#55):** amber glass jar, wooden lid, cream wave label, on a small rock plinth. Typography is placeholder text.

### 2 · Star Post cleared

The Chromabyte platform, the Ghost Cream freezer and the oversized jam jars are removed from Star Post. Star Post's S1 cold wall is unchanged ([before](products/before-starpost-cleared.jpg) · [after](products/after-starpost-cleared.jpg)). The Sky Canteen interior pieces from the first pass (the Icespore counter, the grab-and-go cooler, the Daily Pour stand) are also gone; they now live in Pantry Row.

### 3 · The burger place has moved to its own seat

I removed everything for the vegetarian burger place from `art-products.mjs`: the Melt House dessert counter and vertical menu, the Jelly Milk cart, the Sprout Riot header and the sandwich board. Where I would put them, for the burger seat:
- **Melt House dessert counter** at the north end of the L4/W menu wall, centre (-20.5, 11.05), faces east. Vertical menu behind it, 2.2 m high, from #24: teal and red side columns, a brown centre board and a yellow splash band along the foot, with the cloud-shaped badge from #23. Subtle cone change only (twisted band, mint top scoop).
- **Jelly Milk** cart beside it, centre (-19.1, 11.3), facing south, with pudding cups and red heart gummies.
- **Sprout Riot header** above the wall at (-20.45, y 2.65, z 6), facing east.
- **Sandwich board** for Melt House along the queue at (-19.0, 9.7).
- The north end of the L4/W wall (x -20.9..-20.1, z 10.2..12) and the L4 front court are now empty of my pieces.

### 4 · Food and drink rows homed outside the food court or burger place

I did not change `merch.py`, `stock.json` or the schedule, so the 3,629 / 204 / 690 totals hold. Zone codes drive fixture generation, so moving rows needs a plan seat. The full list is in [`food-court-moves.tsv`](products/food-court-moves.tsv) (66 rows).

| Now | Rows | Proposed home |
|---|---:|---|
| S1 Star Post cold wall and checkout (all 38 rows) | 38 | Pantry Row: 20 bottled drinks to coolers and the Prismmilk endcap, 15 snacks to the gondola and bay, Ghost Cream and Prismelt to the freezer |
| L4 Sky Canteen, packaged items | 10 | Pantry Row: Icespore, Embercup, Moonmilk, Petalwhip, Bluebellion ×2, Citralore, Fireroot, Rootkind, Sapstone broth |
| L4 Sky Canteen, Brightseed Drops | 1 | Hold in Pantry Row. Studio #87 trashed the art |
| L4 Sky Canteen, Melt House (6) and Sprout Riot (8) | 14 | Stay put, burger seat |
| S7 Tideworks, SipZip (3) | 3 | **Answered:** water bottles. Towers beside the Canyon Daypack (A4 trail wall) and at Pantry Row's east end |

No clearly edible product sits on a toy floor. The toy rows with food-like names are Bramblepop and Asphalt Jelly (S6 soft play), Phantom Picnic (A3), Flipstone Kitchen and Map Flask & Mug (A4) and Parasite Picnic (L1 curio packs).

## Variant tracker, Products 1–58

**Keep** = use as chosen. **Salvage** = take named parts only. **Rework** = direction accepted, art to be redone. **Rejected** = retired or not selected. Originals are preserved; nothing was deleted or overwritten. "Placed" says where it is in the blockout.

| # | Image | Keep | Salvage | Rework | Rejected | Placed |
|---|---|---|---|---|---|---|
| 1 | Bloom Tonic (Neon kiosk) | | | | Rejected | none |
| 2 | Bloom Tonic Pack | | | Grab-and-go bottle, visible petals and flowers in the drink | | Cooler A |
| 3 | Bluebellion flakes (Neon) | | | | **Unclear.** No verdict for #3 alone | none |
| 4 | Bluebellion Flakes | Middle option, lightning-bolt tamper seal | | | | Jam jars, gondola |
| 5 | Bluebellion Spread | | | | Rejected | none |
| 6 | Chromabyte (face) | | | | Rejected | none |
| 7 | Chromabyte (pouch) | Preferred product, package, platform and stock beneath | | | | Platform display |
| 8 | Chromabyte Pack | | | | Retired | none |
| 9 | Citralore (kiosk) | The jar | | Refine the logo | | Jam jars, gondola |
| 10 | Citralore Pack | | | | Retired | none |
| 11 | Daily Pour Scene | | Right-hand cup shape | Pair it with the newer blue alien drink, no "coffee" | The scene and the photograph of a person | Cup stand |
| 12 | Fireroot (Neon kiosk) | Plastic lid, cardboard sleeve | | Red kimchi-like contents through the tub, refine logo, more alien | | Cooler A |
| 13 | Fireroot Pack | Plastic lid, cardboard sleeve | | Same as #12 | | Cooler A |
| 14 | Ghost Cream (kiosk) | Favoured. White packaging and the ghost | | Add a spiral lid that mirrors the swirl | | Freezer |
| 15 | Ghost Cream Pack | | | | Not selected ("favor #14") | none |
| 16 | Icespore | Preferred machine: handle, reservoir, logo, branded cups | | Glowing logo and slush | | Icespore counter |
| 17 | Icespore Drop | | | | **Unclear.** No intelligible verdict. #16 stands | none |
| 18 | Jelly Milk Logo | The product line | | | | burger seat |
| 19 | Jelly Milk Scene Cup | | | Café ad with an alien girl, website parts removed, red-jam flan | The person shown | burger seat |
| 20 | Jelly Milk Scene Menu | | Graphics for the ad and menu | | | burger seat |
| 21 | Licoria | Strand, package silhouette, spiral logo, lettering | | Refine the odd gel at the bottom | | Gondola, beside Chromabyte |
| 22 | Licoria Pack | | | | Retired | none |
| 23 | Melt House Logo | Approved as is | | | | burger seat |
| 24 | Melt House Scene | | Splash art, palette, graphic design | Vertical menu behind the dessert counter, sandwich board, subtle cone change | The hand holding the cone | burger seat |
| 25 | Mintkind | Sliding metal tin, mints visible | | Refine the display platform | | Pantry bay, beside Quantum Cookies |
| 26 | Mintkind Pack | | | | Retired (the later round) | none |
| 27 | Moonmilk night shakes (Neon) | | | | Passed | none |
| 28 | Moonmilk (project print) | | | | Passed | none |
| 29 | Moonmilk Collection | | Palette | | | Cooler B vessel colours |
| 30 | Moonmilk Pour | | The pour | Crescent-moon vessel, milk from a pointed tip, optional moon face | | Cooler B |
| 31 | Cap Fizz | Floating mushrooms, bubbles, ridged base, curved wrap label | | Mushroom kombucha, mushroom-cap graphic and closure | | Cooler B |
| 32 | Mycobucha Pack | | | | Retired | none |
| 33 | Embercup (tin) | | Glow | Combine with #34 and #35 | | Gondola tins |
| 34 | Nutricoven Ribbed | | Mushroom atop the bowl | Combine | | Gondola tins |
| 35 | Nutricoven Smooth | | Mushroom colours behind the bowl | Combine | | Gondola glow panel |
| 36 | Petalwhip | Glass container, pink speckled filling, fill level, white lid. Refrigerated | | | | Cooler B |
| 37 | Petalfast Pack | | | | Retired | none |
| 38–41 | Plume Shard | n/a here (jewelry seat) | | | | |
| 42 | Prismmilk cooler flight | Preferred four-drink carrier, glowing bases, blue/purple/orange/pink, endcap, two columns of four | | | | Prismmilk endcap |
| 43 | Prismmilk Line | | | | Retired | none |
| 44 | Quantum Cookies face | Creature, chocolate-chip pupils, breaking cookie, spirals | | Rewrite the image prompt, drop the 1960s styling, unusual cookie colours and ingredients | | Pantry bay |
| 45 | Quantum Cookies portal | Cookie cutout and right-hand display | | Combine with the three-cookie pack from Studio #102 | | Pantry bay |
| 46 | Quantum Cookies (project print) | | | | **Unclear.** No separate verdict | none |
| 47 | Quantum Cookies Pack | Reference only | | | | none |
| 48 | Spark Twist (sour centers) | | | | Retired (use Studio #52) | none |
| 49 | Rare Candy Jar | | | | Retired | none |
| 50 | House seasoning tin | Stronger container, with its lid (versus Studio #91) | | | | Pantry bay |
| 51 | Red Mill Logo | | | | Retired | none |
| 52 | Red Mill Scene | | | | Retired | none |
| 53 | Rootkind dip | | | Fresh redraw: plants, lettering, packaging. Do not carry over the Chromabyte chips | | Pantry bay |
| 54 | Rootkind Pack | Root concept | | | | Pantry bay |
| 55 | Sapstone broth | Image and logo artwork | | Rework the typography | | Pantry bay |
| 56 | Sap Soil Pack | | | | Retired | none |
| 57 | Secret Menu Logo | | | | Retired | none |
| 58 | Secret Menu Scene | Burger photo and plant-like sauce | | New name, new logo, alien-girl smiley sticker | Website interface | burger seat |

## Flagged for Steven

1. **Pantry Row location.** I put it on the plaza north of the Sky Canteen. It uses the free pocket between the lift lobby, bench, Spindle screen and grove, with the aisle and through lane preserved. The Loop walk north of DIN is unchanged. If you want it strictly on DIN's west end, the tables would need to move, which is outside my files.
2. **#3 Bluebellion flakes (Neon)** and **#17, #46, #59.** #3 has no verdict, #17's verdict was unintelligible, #46 has no separate verdict, and **#59 has no image in the index** (the note says the speaker returned to #58 with no Bluebellion verdict). I placed none of them. For #4, I read "the middle option" as the larger bolt-sealed jar.
3. **#12 vs #13 Fireroot.** Both got the same note. I built the shared tub, lid and sleeve and left the logo open.
4. **#15 Ghost Cream Pack** is "not favoured", not trashed. I treated it as set aside.
5. **Daily Pour.** The unnamed blue drink in #11 has no new name yet. I kept "Daily Pour" with no "coffee" and the cobalt bowl from Studio #25/#76.
6. **Quantum Cookies #44/#45** are blockout stand-ins. The creature is a blue blob with chocolate-chip pupils and orb stalks. The three-cookie colours (teal, magenta, orange) are my first guess at "unusual".
7. **Sapstone.** Studio #74 puts a Sapstone-style station in the employee area, "without Sapstone branding". #55 is the retail broth jar, so it is in Pantry Row. The employee tea station remains the crew seat's piece.
8. **Brightseed Drops** (L4, Studio #87 trashed its art) has a schedule row but no art, so it is on hold with no model.
9. **SipZip: answered by Steven.** SipZip are reusable water bottles, not toys and not drinks. They belong beside the outdoor gear (backpacks) and also near the café. Two bottle towers in the three colours are in `art-products.mjs`: one beside the Canyon Daypack on the Adventure Club trail wall (A4, 34.8, 35.85), one at the east end of Pantry Row (-17.05, 15.35). Shots are in `products/sipzip/`. The three S7 schedule rows still need the plan seat to move.
10. **Chromabyte wall face.** The S1/W stock face (z 2.33) stays in the schedule. The platform moved to Pantry Row. When the schedule moves the row, that face should go with it.
11. **Quantum Cookies and Mintkind adjacency (#25).** I put them side by side in the pantry bay. The schedule still homes Quantum Cookies at S1 until the moves in section 4 are made.
12. **Bay height.** The pantry bay faces the through lane and its back is 0.1 m from the header rail's posts. It stays below the lintel (underside 3.15 m). Check clearance at 3 m with the plan seat if the lintel is lowered.

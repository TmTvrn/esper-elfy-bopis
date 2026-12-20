# Shopping the Sixth Berth

**All 25 departments carry inventory.** The [placement schedule](placement-schedule.tsv) redistributes 24 products across departments while preserving the same 204 IDs, 690 units and 10,171 in play money. At opening, **304 units face guests**, 82 sit behind them and 304 remain in reserve. The [fixture model](stock.json) also shows empty samples, art panels and trial cartons. Only the stock ledger carries a price.

## What a guest finds

- **Build at Relay Works.** Follow Robots 05 to Model Kits 13. The 10 m G1 wall includes a walking robot study (023-03), a crane truck, N.E.O and Robot Commander. Compare the box shapes at 1 m, then turn to the 6 m workbench for Model Paints and Folding Paint Room. Reserve a staff-controlled cutting and assembly demonstration there. Paint and equipment can sell today. A boxed mecha kit still needs a product ID, packaging and approval. Understone keeps repair parts, Fossil Dig gets Building Sets 14 and the four Deep Glow geodes.
- **Play together.** Game Night sells Balance Tree, Bloom Turbo, Sector 13 and Finders and Keepers by the table. Tide Maze and Splash Targets stay with water play. Pixel Pod rejoins the other three pocketjam instruments in L2. Clock Garden pairs Drop Wall and Turning Tree with the escapement.
- **Collect on the Loop.** A stencil pack is the takeaway at the S4 preview. L5 has two 6 m stepped cases with character packs at 1.2 m and a Pilot Duo endcap. Round the corner to L6 for Dawn, Tide and Dusk Prisms and the Drowned Bather. Its seven 1.2 m windows show study cards at 1, 1.35 and 1.7 m. Reserve lit brass frames, dark backs and glare checks for detailing. Rotate a cleared original through each window. These are real collector purchases alongside studies. No existing inventory record proves a new soft-vinyl edition or bespoke adult figure line. Those lines still need commissioning.
- **Follow the thread upstairs.** Opal pairs an 11 m fashion wall with a 9 m wardrobe rail. The dome at 06 holds a blank for the adult fin couturier (R05-08). The four macabre scents are a deliberate opt-in cross-sell at the scent endcap, away from soft play, with no scare imagery. Paper Houses combines Rooms on a Reel with light tiles and building tiles. Its 14 m street wall and 10 m island take the Tiny Batch, Block Party and Heritage Manor study shapes. The Cloud Room carries the large furniture and rug samples.
- **Make a short trip.** The Star Post upper dry decks are fully stocked. A10 and B16–20 are six lower trial positions. Sunspill, Mintkind, Solarchew and Zoomchews move up. Keep Sweet Mycelia upright in B11 on a 390 mm pitch for its 351 mm front. The two Void variants, Sunpogo 2×2 blocks, five Sporesip flavours and separate freezer retain their original envelopes. Use the dry return for maker stories. Rotate one sample at a time through a fit and allergy review before opening a new slot. Fourteen makers can grow to twenty only after six new approvals.

## Fixture and unit budget

The 75 runs occupy **236.09 m²**. Each row counts its three single-sided runs once, including empty growth space. The area is the whole rectangular host in [plan.py](plan.py), including any play, show or queue. Density is run metres per 100 m². Reserve includes kitchen portions.

| Zone | m² | Run m | Density | IDs | Front | Behind | Reserve | Units |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| S1 | 356.25 | 12 | 3.4 | 38 | 47 | 20 | 39 | 106 |
| S2 | 28 | 5.5 | 19.6 | 5 | 15 | 18 | 5 | 38 |
| S3 | 288 | 10 | 3.5 | 5 | 13 | 0 | 15 | 28 |
| S4 | 28 | 4 | 14.3 | 1 | 3 | 0 | 1 | 4 |
| S5 | 143 | 14 | 9.8 | 5 | 13 | 6 | 5 | 24 |
| SD | 182 | 12 | 6.6 | 4 | 8 | 0 | 4 | 12 |
| S6 | 224 | 22 | 9.8 | 7 | 9 | 1 | 6 | 16 |
| S7 | 95 | 14 | 14.7 | 8 | 17 | 0 | 8 | 25 |
| S8 | 114 | 10 | 8.8 | 1 | 3 | 2 | 1 | 6 |
| G1 | 192 | 18 | 9.4 | 6 | 17 | 2 | 6 | 25 |
| GX | 144 | 14 | 9.7 | 4 | 8 | 2 | 4 | 14 |
| R1 | 96 | 7 | 7.3 | 1 | 2 | 0 | 1 | 3 |
| R2 | 204 | 12 | 5.9 | 1 | 2 | 0 | 1 | 3 |
| R3 | 350 | 12 | 3.4 | 3 | 3 | 1 | 7 | 11 |
| L1 | 440 | 10 | 2.3 | 11 | 12 | 2 | 23 | 37 |
| L2 | 240 | 10 | 4.2 | 7 | 14 | 3 | 7 | 24 |
| L3 | 123.5 | 7 | 5.7 | 2 | 4 | 0 | 2 | 6 |
| L4 | 264 | 11 | 4.2 | 25 | 0 | 0 | 96 | 96 |
| L5 | 161.5 | 14 | 8.7 | 3 | 6 | 0 | 3 | 9 |
| L6 | 88 | 17.4 | 19.8 | 4 | 7 | 0 | 3 | 10 |
| A1 | 168 | 23 | 13.7 | 21 | 27 | 2 | 21 | 50 |
| A2 | 152 | 10 | 6.6 | 2 | 2 | 0 | 2 | 4 |
| A3 | 266 | 22 | 8.3 | 9 | 8 | 0 | 13 | 21 |
| A3S | 285 | 26 | 9.1 | 3 | 8 | 6 | 3 | 17 |
| A4 | 161.5 | 19 | 11.8 | 28 | 56 | 17 | 28 | 101 |
| **All** | **4,793.75** | **335.9** | **7.0** | **204** | **304** | **82** | **304** | **690** |

The [review](../claude-floorplan-review/merch.md) proposed 10 m per 100 m² outside shows. Excluding checkout, canteen, theatre, sluice and the three test courses leaves 261.9 m in 2,795.5 m², **9.37 m per 100 m²**. The shortfall is 17.65 m. Keep the current play and circulation clearances for testing. A1, A3, A3S and S6 together have 93 m of fixtures, 52 visible units and 943 m². G1, GX, R1–3, S5, SD and S8 have 99 m, 56 visible units and 1,425 m². Merchandise exposure is close. The vehicles still take more space. Review the balance at seated eye height before extending a rack.

Of the 168 shelf products, 29 have two visible units, 49 have three and three have four. The other 87 have one. Eleven claims use sample volume and all sellable copies stay in OPS. A3/I protects a 1.8 × 0.6 × 0.9 m Pogoform sample and a sideways 1.4 × 0.5 × 0.5 m rug. R3/I holds Arc Forge and Zoomkin, A4 holds the packed shelter, and L1/W preserves the six Grins and Cabinet 13 order. The 25 canteen cards represent menu choices. Kitchen packaging, including the larger Melt Cloud carton, stays off the menu fixture.

## Read a location

Rebuild with `python3 -B merch.py` here, then regenerate the scene after any fixture change. The [Round 2 schedule](../astra-floorplan/placement-schedule.tsv) supplies the frozen source records, measurements and prior decisions. The compiler checks the [catalogue](../revision/catalog.tsv), [products](../products.tsv), [inventory](../../../../coordination/vendor/stock/inventory.tsv), [checkout](../checkout.tsv) and [research](../research.tsv). The original stop, Neon address and Round 2 zone, fixture, centre, deck, dimensions and rationale remain separate. `post_slot` gives the current checkout address. Compare differing vendor and floor sizes using the larger dimension on each axis for ordinary packs. Unknowns retain the previous allowances.

Each zone lists W wall, I island or secondary counter, then E endcap. The schedule uses millimetres, the model metres. Measure the centre along the run from its low-coordinate end, the deck up from the local floor. Pitch covers the **whole block**. The schedule gives individual width × height × depth. Geometry gives the block envelope, columns, rows and visible count. Ordinary packs allow 40 mm extra pitch per copy and 60 mm total depth clearance, plus 30 mm between copies. The checkout uses its own slot and depth rules. Trials and display faces have zero sale units. The compiler checks every face against its host and all its neighbours.

For Mab, read `L1/W` at 1,080 mm along and 970 mm up. The first `OPS5.1@2240x1` slot means one copy on bank 5, bottom tier, starting 2,240 mm in. Scan the claim and move that copy through dispatch. Leave the stage figure alone. The same rule prevents a second charge for a linked portrait.

## OPS and growth

- **208 units in OPS**, 96 kitchen portions. Ten 5 × 1 m banks have three tiers in 2.7 m, with 100 mm clear at both ends. Separate IDs by lane, allow 40 mm per copy in width and depth and fold tall garments once. Store all 11 claim lines at ground level. Nine banks reach a maximum lane end of 3,340 mm. Keep bank 10 clear for intake. Validate load, team lifts, wrapping and safe upper-tier retrieval before service.
- **154 online IDs** draw only from OPS. Stop listing a key when the last reserve is committed. The 22 cold checkout IDs and three singletons have no reserve. The 25 kitchen choices need a host. No public shelf picks for web orders.
- **100 trial fronts** use 20 m on two decks at a 400 mm pitch. Hold 6 m each at A1/W and G1/W and 2 m plus 6 m at L5/I and L6/I. Those give 30 fashion, 30 mecha and 40 collector places. A blank measures 360 × 500 × 240 mm. Larger packages take multiple pitches or a new shelf spacing. No units or replenishment are implied.
- Receive at DOCK, measure at OPS10, then test the assigned insert. Record a unique source key, rights owner, intended use, master path, width, height, depth, orientation, weight and proposed quantity before release. At that blank size, bank 10 fits 12 lanes per tier × 3 tiers × 3 copies deep, **36 distinct keys and 108 copies**. Batch the 100 trials and rotate overflow. A sellable release requires measured clearance, a unique inventory entry and a new reserve calculation.

## Art boundaries

All 3,629 source/key pairs remain. The 423 active cast comprise 410 square cards and 13 shared product positions. Keep the 47 headers and 151 scene records separate. No image, demo, reserve or part adds an inventory key.

All 237 research families carry a route note, including the 82 that depart from the source zone. Eight share an existing product face through `linked_key`, including R01-01 at Crown Chimes in L2. The 24 sofubi families share 29 distinct local masters. Read pipe-separated paths in `approved_art` in the same order as `billboard_fixture` window addresses. The first path is the proposed master and the second, when present, is for composition comparison. The study status permits planning only. The other 205 families carry explicit holds, including the empty dome. Never load the original research photos as visible fronts.

The model has 403 neutral atlas boxes including 48 front studies. They establish scale and can be removed. Restricted references and the 72 native redesign assignments remain off the shelf. Before art release check actual print sizes, assisted access at 850 mm, neighbour selection, reflections, upper-tier visibility and checkout receipts using seated and standing views. The static fit test cannot settle those questions.

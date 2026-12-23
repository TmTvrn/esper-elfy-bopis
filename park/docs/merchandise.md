# Shopping the Sixth Berth

The [placement schedule](../data/placement-schedule.tsv) keeps **204 product IDs and 690 historical units**. Fourteen retired products account for 50 units. Their historical capacities remain in the ledger, with zero units placed. The current assortment has **190 active products and 640 units** across shelves, claim counters and menus. There are 289 units in front, 73 behind and 278 in reserve. Samples, study art and the cast add no sale units.

## What a guest finds

- **Build at Relay Works.** Follow Robots 05 to Model Kits 13. The 10 m G1 wall includes a walking robot study (023-03), a crane truck, N.E.O and Robot Commander. Compare the box shapes at 1 m, then turn to the 6 m workbench for Model Paints and Folding Paint Room. Reserve a staff-controlled cutting and assembly demonstration there. Paint and equipment can sell today. A boxed mecha kit still needs a product ID, packaging and approval. Understone keeps repair parts, Fossil Dig gets Building Sets 14 and the four Deep Glow geodes.
- **Play together.** Game Night sells Balance Tree, Sector 13 and Finders and Keepers by the table. Tide Maze and Splash Targets stay with water play. Pixel Pod rejoins the other three pocketjam instruments in L2. Clock Garden pairs Drop Wall and Turning Tree with the escapement.
- **Collect on the Loop.** L5 has Dewdrop Minnow and Drizzle Bead on the wall and Wingman Pilot Duo on the endcap. Drowned Bather is the only active sale line in L6. Dawn, Tide and Dusk Prisms moved to the Opal jewelry counter at A1/J.
- **Follow the thread upstairs.** Opal combines a wardrobe rail, wall accessories and the jewelry counter. Keep the macabre scents on the optional route, away from soft play. Paper Houses pairs a lit miniature street with building tiles and the Cloud Room carries large furniture and rug samples.
- **Make a short trip.** Star Post keeps six lower trial slots at A10 and B16–20. Check the current fixture before placing snacks. Pantry Row on the Loop now holds 48 product lines. Give one-off brands a shared shelf. Keep chilled and frozen storage separate.

## Fixture and unit budget

The viewer's 75 standard runs have 1,106 display positions. The schedule adds 57 product entries at four separately drawn fixtures, including Pantry Row, the jewelry counter, the goo case and the orchard drink tower. The table includes both kinds of placement. Standard run metres exclude these four display envelopes. Room area covers the whole rectangular host, including circulation. Pantry Row has no separate room rectangle. Reserve includes menu portions.

| Zone | Room m² | Standard run m | Active IDs | Front | Behind | Reserve | Units |
|---|---:|---:|---:|---:|---:|---:|---:|
| S1 | 356.25 | 12 | 0 | 0 | 0 | 0 | 0 |
| S2 | 28 | 5.5 | 5 | 15 | 18 | 5 | 38 |
| S3 | 288 | 10 | 5 | 13 | 1 | 13 | 27 |
| S4 | 28 | 4 | 1 | 3 | 0 | 1 | 4 |
| S5 | 143 | 14 | 4 | 11 | 6 | 4 | 21 |
| SD | 182 | 16.5 | 4 | 8 | 0 | 4 | 12 |
| S6 | 224 | 22 | 6 | 6 | 0 | 5 | 11 |
| S7 | 95 | 14 | 5 | 11 | 0 | 5 | 16 |
| S8 | 114 | 11.2 | 1 | 3 | 2 | 1 | 6 |
| G1 | 192 | 18 | 6 | 17 | 2 | 6 | 25 |
| GX | 144 | 14 | 3 | 5 | 0 | 3 | 8 |
| R1 | 96 | 7 | 0 | 0 | 0 | 0 | 0 |
| R2 | 204 | 12 | 0 | 0 | 0 | 0 | 0 |
| R3 | 350 | 12 | 2 | 0 | 0 | 6 | 6 |
| L1 | 440 | 10 | 11 | 12 | 2 | 23 | 37 |
| L2 | 240 | 16 | 6 | 12 | 3 | 6 | 21 |
| L3 | 123.5 | 10 | 2 | 4 | 0 | 2 | 6 |
| L4 | 264 | 10.7 | 14 | 0 | 0 | 36 | 36 |
| L5 | 161.5 | 14 | 3 | 6 | 0 | 3 | 9 |
| L6 | 88 | 17.4 | 1 | 1 | 0 | 0 | 1 |
| A1 | 168 | 23 | 22 | 32 | 2 | 22 | 56 |
| A2 | 152 | 13 | 2 | 2 | 0 | 2 | 4 |
| A3 | 266 | 22 | 9 | 8 | 0 | 13 | 21 |
| A3S | 285 | 26 | 3 | 8 | 6 | 3 | 17 |
| A4 | 161.5 | 19 | 27 | 55 | 12 | 27 | 94 |
| PR | — | 0 | 48 | 57 | 19 | 88 | 164 |
| **All** | **4793.75** | **353.3** | **190** | **289** | **73** | **278** | **640** |

The active assortment contains 165 shelf products, 11 claim lines and 14 menu choices. On the shelves, 92 products have one visible copy, 25 have two, 45 have three and three have four. Keep the trial spaces available for fit tests. Retired IDs and linked portrait cards must never create another sale.

## Read a location

Rebuild with `python3 -B -m plan.merchandise` from `park/`, then regenerate the scene after any fixture change. The [Round 2 schedule](../../docs/plans/park/astra-floorplan/placement-schedule.tsv) supplies the frozen source records, measurements and prior decisions. The compiler checks the [catalogue](../../docs/plans/park/revision/catalog.tsv), [products](../../docs/plans/park/products.tsv), [inventory](../../coordination/vendor/stock/inventory.tsv), [checkout](../../docs/plans/park/checkout.tsv) and [research](../../docs/plans/park/research.tsv). The original stop, Neon address and Round 2 zone, fixture, centre, deck, dimensions and rationale remain separate. `post_slot` gives the current checkout address. Compare differing vendor and floor sizes using the larger dimension on each axis for ordinary packs. Unknowns retain the previous allowances.

Each zone lists W wall, I island or secondary counter, then E endcap. The schedule uses millimetres, the model metres. Measure the centre along the run from its low-coordinate end, the deck up from the local floor. Pitch covers the **whole block**. The schedule gives individual width × height × depth. Geometry gives the block envelope, columns, rows and visible count. Ordinary packs allow 40 mm extra pitch per copy and 60 mm total depth clearance, plus 30 mm between copies. The checkout uses its own slot and depth rules. Trials and display faces have zero sale units. The compiler checks every face against its host and all its neighbours.

For Mab, read `L1/W` at 1,080 mm along and 970 mm up. The first `OPS5.1@2240x1` slot means one copy on bank 5, bottom tier, starting 2,240 mm in. Scan the claim and move that copy through dispatch. Leave the stage figure alone. The same rule prevents a second charge for a linked portrait.

## OPS and growth

- **242 units in OPS** and 36 kitchen portions make up the reserve. Use the reserve slots in the current schedule. Check weight and upper-tier reach separately.
- **152 online IDs** draw from OPS. Stop listing a key when the last reserve is committed. Of the other active IDs, 24 are closed online and 14 need a host. No public shelf picks for web orders in this count. The playable shift differs on purpose: one line of each order comes from a public shelf, so the picker walks the park ([settings](shift.md)).
- **100 trial fronts** use 20 m on two decks at a 400 mm pitch. Hold 6 m each at A1/W and G1/W and 2 m plus 6 m at L5/I and L6/I. Those give 30 fashion, 30 mecha and 40 collector places. A blank measures 360 × 500 × 240 mm. Larger packages take multiple pitches or a new shelf spacing. No units or replenishment are implied.
- Receive at DOCK, measure at OPS10, then test the assigned insert. Record a unique source key, rights owner, intended use, master path, width, height, depth, orientation, weight and proposed quantity before release. At that blank size, bank 10 fits 12 lanes per tier × 3 tiers × 3 copies deep, **36 distinct keys and 108 copies**. Batch the 100 trials and rotate overflow. A sellable release requires measured clearance, a unique inventory entry and a new reserve calculation.

## Cast reuse before remodeling

The [454-model lookup](../data/cast-reuse.tsv) joins the [roster](../../art-source/shelf-atlas/display-lab/casting/roster.tsv) to the [Display Lab inventory](../../coordination/vendor/roster/inventory.tsv) and the park schedule by model ID. The preview column is based on the [shared registry at 7585425f](https://github.com/TmTvrn/esper-elfy-bopis/blob/7585425f/docs/plans/park/spring-arcade/park-cast.mjs). Paths start in the [display lab](../../art-source/shelf-atlas/display-lab/README.md). All 361 Gallery IDs have 640 × 640 JPEGs. The other 93 have no Gallery image.

| Action | Models | Next check |
|---|---:|---|
| In preview | 11 | Check the existing sculpt at every stage and retail scale. |
| Reuse check | 263 | A single-model GLB exists. Check for an intentional portrait or an existing appearance elsewhere before fitting it. |
| Fit study | 4 | Compare Chandelurk, Gourdmaestro, Edgewright and Husklimit against the pack at shelf and hand scale. Keep the original until review. |
| Inspect custom | 104 | Review the existing custom source and preserve moving parts. |
| Inspect packed | 41 | Check the original in its assembled context before extracting anything. |
| Off floor | 31 | Preserve 16 reserves, nine attached parts and six held parts. |

Within each group the lookup sorts by Display Lab appearances and then largest display height. Those measurements help prioritize inspection. They do not measure screen coverage in the park. Start with Crinkleton and Snickerling, each with seven lab appearances. Preserve the 410 portrait and 13 linked positions unless their placement changes are reviewed.

## Art boundaries

All 3,629 source/key pairs remain. The 423 active cast comprise 410 square cards and 13 shared product positions. Keep the 47 headers and 151 scene records separate. No image, demo, reserve or part adds an inventory key.

All 237 research families carry a route note, including the 82 that depart from the source zone. Eight share an existing product face through `linked_key`, including R01-01 at Crown Chimes in L2. The 24 sofubi families share 29 distinct local masters. Read pipe-separated paths in `approved_art` in the same order as `billboard_fixture` window addresses. The first path is the proposed master and the second, when present, is for composition comparison. The study status permits planning only. The other 205 families carry explicit holds, including the empty dome. Never load the original research photos as visible fronts.

The model has 403 neutral atlas boxes including 48 front studies. They establish scale and can be removed. Restricted references and the 72 native redesign assignments remain off the shelf. Before art release check actual print sizes, assisted access at 850 mm, neighbour selection, reflections, upper-tier visibility and checkout receipts using seated and standing views. The static fit test cannot settle those questions.

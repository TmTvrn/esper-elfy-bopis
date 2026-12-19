# Star Post · which shelf survives a missed aim?

**Try one 4.50 m face with three rows, a central price and an automatic pusher behind flexible packs and a gravity stack for tins.** Keep the compact [five-row study](../review14/) as a comparison. A fourth row gets more choices into a smaller space, but a shopper can still buy the wrong item by pointing at the price. No proposed rack has been installed.

![Front elevation with six live makers and 44 test positions](three-tier.svg)

The six samples are Quantum Cookies, Licoria, Void Snacks Rings, Solarchew, Chromabyte and Mintkind. **B11** is the $3 Chromabyte test between two $2 products. It was C5 in the old drawing. Keep the original sale IDs. Gray cards are placeholders. Provide test IDs only in a future isolated trial. The physical target count is 16 + 18 + 16. A Sunpogo cooler with three flavors adds one drink maker, outside the dry count.

[Check the two approaches beside Wonder Wheel](upstream-test.md) before choosing the long face. Start with one shared shelf of six makers and a walking signal.

## Why a label must own its pack

On [main at 6026f1be](https://github.com/TmTvrn/esper-elfy-bopis/tree/6026f1be), I reproduced [#27](https://github.com/TmTvrn/esper-elfy-bopis/issues/27) twice. At Cold Snap, aim at the Quantum Cookies price. E adds **Chromabyte**. Backspace empties the basket. Aim at the original pack instead and E adds Quantum Cookies. Both cost $3. Check receipt IDs as well as totals.

- Linux Chromium 156.0.8078.79, headless, DPR 1, reduced motion. Default cast 1280 × 800 with `floorQA.settle()` and original cast 1024 × 640. Use the private lab’s `floor/?qa=1&visit=checkout&perf`, then repeat with `&cast=original`.
- Choose Explore, press Q once, stand at (−9.19, 1.65, 13.322) and move the locked pointer +21 horizontally and +56 vertically at default sensitivity. Observe the prompt and basket before and after each action. No state override.
- The [ticket](../../art-source/shelf-atlas/display-lab/floor/chill-live.js#L60-L72) sits at local depth .289 m, the [hit plane](../../art-source/shelf-atlas/display-lab/floor/post-stock.js) at .250 m. At a downward slope of about .62, that 39 mm gap moves the hit roughly 24 mm lower. A label can intersect the wrong selection region even when a centered pack always works.

## Three racks, the same 50 targets

Each entry is **correct / neighbor / miss**, summed across two eyes and two approaches at **1.20 m**. Every pack and price center passed without jitter. The differences appear as soon as aim moves. [Breakdown by eye and distance](aim.tsv) · [Original study](../review14/shopper.md) · [Neon’s four-tier request](https://github.com/TmTvrn/esper-elfy-bopis/issues/14#issuecomment-7858644524)

| Rack and targeting | Pack ±2° | Price ±2° | Pack ±3° | Price ±3° |
|---|---:|---:|---:|---:|
| 2.40 m · 5 rows · right price | 1800 / 0 / 0 | 1080 / 600 / 120 | 1792 / 8 / 0 | 800 / 768 / 232 |
| 3.60 m · 4 rows · right price | 1800 / 0 / 0 | 1203 / 442 / 155 | 1800 / 0 / 0 | 800 / 318 / 682 |
| 4.50 m · 3 rows · right price | 1800 / 0 / 0 | 1242 / 0 / 558 | 1800 / 0 / 0 | 800 / 342 / 658 |
| 4.50 m · 3 rows · centered with explicit boundaries | 1800 / 0 / 0 | 1800 / 0 / 0 | 1782 / 0 / 18 | 1724 / 0 / 76 |

**Interpretation.** Widening the run alone does not solve the price problem. For centered tickets the last row suppresses ambiguous hits at the cost of retries. At 1.08 m there were zero neighbors and 64 misses across the two ±3° grids. At 2 m, the same ±3° pack test had four neighbors and 836 misses. Treat that as browsing distance. Retain the current name and price prompt, add a matched outline, and offer the existing guide to approach. Suppress a take when the target is uncertain. People still need to test this with E and touch.

**Stock matters.** At 1.20 m and ±2°, setting the last pack back 138 mm changed 1800 / 0 / 0 into 1624 / 92 / 84. Two 69 mm steps are plausible with the [existing pouches](../../art-source/shelf-atlas/display-lab/floor/post-packs.js). Keep the next front flush or move the interaction plane with it. Verify a sold-out ticket cannot buy a neighbor. These are synthetic rays through a plane, without mesh, hand, fin or other customer occlusion.

### Reproduction notes

Use [shopTarget](../../art-source/shelf-atlas/display-lab/floor/shop.js) with one bank at the origin facing +Z, yaw and front zero, reach 2.12 m. Position the viewer 100 mm either side of the nearest bay center. Use both 1.65 and .95 m eyes and repeat at the 1.62 m storyboard height separately. Aim yaw = atan2(viewer x − target x, depth + setback), pitch = atan2(target y − eye, horizontal distance). Add each combination of −θ, 0 and +θ independently to yaw and pitch. One nonzero grid gives 50 × 2 × 2 × 9 = 1,800 rays. Zero-angle rows use one tap per target, approach and eye. This is a deterministic stress grid, not a prediction of error rates.

- **2.40 m.** Two 1.20 m bays with five centers each, starting 160 mm in and stepping by 220 mm. Deck heights 1550, 1270, 990, 710 and 430 mm.
- **3.60 m.** Continuous run of 13 centers at 150 + 275i mm with two top corners omitted. Decks 1550, 1250, 950 and 650 mm. Treat the three 1.20 m sections as viewing stops only. An upright at 1200 mm would intersect a pack centered at 1250. Use a continuous support or reposition the posts. The separate `park` rows aim from the closer of the two fixed cart centers at .90 and 2.70 m, splitting the center column by direction.
- **4.50 m.** Three 1.50 m bays with six centers each at 150 + 240i mm. Omit the four outer corners. Decks 1450, 1090 and 730 mm. Even the highest primary aim point is at 1550 mm. Validate reach with players before approval.
- **Right price.** Aim 66.5 mm right and 24 mm below deck, pack at center 100 mm above deck. Use the revised 200 × 248 mm region centered 86 mm above the deck. Accept the normal tolerance.
- **Center.** Same vertical aims. Center the price horizontally. Use a 220 × 332 mm region centered 36 mm above deck. Reject any match outside that rectangle, even if the current tolerance would accept it. This is an analysis filter only. The four-tier parked comparison uses 220 × 272 mm.

## Can the player read it?

Project the top and bottom of the number relative to the centered price ray at 75° vertical field of view. At 1.20 m, across 100 price aims per eye, the 36 mm figures pass the 9 px screen on **60/100** standing views at 720p on five tiers and **74/100** on four. Both reach 100/100 at cart height or 1080p. The proposed 42 mm figures on three tiers reach 100/100 for either eye at 720p, with a minimum of 9.70 px standing and 12.69 px at cart height. Actual font weight, filtering, lighting and contrast remain untested.

At 568 px high the worst standing number is 7.66 px. At 800 high the minimum is 10.78 px, below the proposed 16 px target. Keep an unobstructed HUD with full name, position and price even on wide screens. Test the ink and cream strip under shadows, in grayscale and at half inventory.

### The N7 packs

Use [Claude’s corrected assortment](https://github.com/TmTvrn/esper-elfy-bopis/blob/0af5d420/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/n7/assortments.tsv) and [scale data](https://github.com/TmTvrn/esper-elfy-bopis/blob/0af5d420/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/n7/scale-guide.json). [The 30-row comparison](n7-fit.tsv) joins [stock](../vendor/stock/inventory.tsv) by source job for 23 rows, by name for four and leaves three unassigned. A name match needs confirmation. Twenty-nine dimensions are provisional and four examples are 2.5× counter displays.

- **Four** widths exceed the 240 mm gross share of a 1.20 m bay split five ways. Veinlight and Solarchew are displays, Icespore is a dispenser and Solweft is a folded throw. A 240 mm carton still consumes its full share before uprights or finger space.
- **Eight** exceed the proposed 180 mm pack width. Checking height ≤210 and depth ≤120 as well leaves **16 physical fits**. Spark Twist and Sunspill merit a dry trial after checking seals and agreeing which shelf owns each sale. Keep Mintkind on a gravity stack. Its tins step 7 mm back per level, so a pouch pusher would feed on the wrong axis.
- **Petalwhip** uses a 212 × 190 × 212 mm jar with a 170 mm clear art circle. The 381.6 mm teaching model belongs on the counter. On the 220 mm centers of the 2.40 m rack, the jar would leave just 8 mm between lids and overhang the 120 mm depth by 92 mm. Leave the jar at its tasting stop.

#### How many original marks fall below 9 pixels?

| Face-on distance | 1080 high | 900 | 800 | 720 | 640 | 568 |
|---|---:|---:|---:|---:|---:|---:|
| 2.00 m | 11 | 13 | 13 | 14 | 15 | 17 |
| 1.65 m | 9 | 11 | 12 | 13 | 13 | 15 |
| 1.20 m | 4 | 9 | 9 | 10 | 11 | 13 |

Divide mark height in mm times viewport height in pixels by `2 × distance in mm × tan(37.5°)`. Compare before rounding. The 1.65 m row describes **distance**. Use the actual standing and cart eyes of 1.65 and 0.95 m for the separate angled price test above. The [earlier comparison](https://github.com/TmTvrn/esper-elfy-bopis/pull/25) used different Brightseed, Embercup and Rootkind estimates. Rootkind at 23.1 mm instead of 19.0 mm accounts for one fewer failure at both 1.65 m / 1080 and 1.20 m / 720. Recheck the printed letters against the final packs.

### Rendering allowance

[Neon’s revised AT-5](https://github.com/TmTvrn/esper-elfy-bopis/blob/38236551/docs/plans/explore-performance-overhaul.md) incorporates the corrected memory total. Try one 2048 × 1920 RGBA8 atlas, eight columns by seven rows of 256 × 272 cells, leaving 16 px vertically. Each cell can hold a 168 × 196 front and a 240 × 56 ticket with separate padding. Fifty used cells leave six spare. Full mip chain = **20,971,484 bytes**, before driver overhead. Avoid triggering another global label page. Test gutters, distant bleed and dynamic price changes. Budget one frame with crest, two stock meshes, one price mesh and separate logical IDs. Four draws are a target. The earlier two-sheet estimate of 32 MiB is a fallback only.

# Checkout rack 14 · shopper review

**Hold for a playable rack test.** The proposed rail can buy the snack below the one whose price you read. The centered bypass also puts moving carts too close to stopped carts. Both problems have small prototype fixes.

This is a geometry study and a live baseline check at 5c25f44f. No new map, human playtest or rendered legibility test is assumed. Source paths below are relative to [display lab](../../art-source/shelf-atlas/display-lab/).

## Try to buy Chromabyte

Approach from either end. Find the $3 Chromabyte at C5 between $2 Solarchew and $2 Mintkind across the bay seam. Confirm the outlined pack, name and price before pressing E. Check the basket, undo with Backspace and follow Q to the tills. Repeat at cart height. Test with a queue in place and check that a shopper who skips snacks can go straight through. Record seconds to find, wrong selections and time to reach the till separately. Reverse the test direction between runs, keeping bypass traffic one way.

## Picking calculations

Used floor/shop.js shopTarget and shelfPitch on a synthetic bank with yaw and front zero and the 2.12 m reach from floor/post-stock.js. The rack spans x = 0–2.40 m. Test each bay 100 mm before its midpoint, 1.08 m from the face. Left arrivals stop at x = 0.50 and 1.70, right arrivals at 1.90 and 0.70. Eyes are 1.65 and 0.95 m. Cell centers are 0.16 + 0.22i for i = 0…4, plus 1.20 in bay two. Decks run from 1.55 down to 0.43 in steps of 0.28 m. The furthest horizontal package distance is 1.207 m. This tests game reach, not physical arm reach.

For each stop x and target (u,h), use yaw atan2(x−u,1.08) and pitch atan2(h−eye,hypot(x−u,1.08)). Aim at deck + 0.10 m for packages. Offset price targets 66.5 mm right. Jitter both angles independently by negative, zero and positive steps. Each column below reports correct selections across both approaches and both eyes.

| Aim | Original 200 × 220 mm | Revised 200 × 248 mm |
|---|---:|---:|
| Package center | 200/200 | 200/200 |
| Package ±2° grid | 1800/1800 | 1800/1800 |
| Package ±3° grid | 1788/1800 | 1792/1800 |
| Price center 24 mm below deck | 200/200 | 200/200 |
| Rail bottom 48 mm below deck | 0/200 | 200/200 |

Original hitboxes end 10 mm below the deck. At the rail bottom the 38 mm gap exceeds pick tolerance, and the lower package is just 22 mm away. Rows A–D give **160 wrong picks** and E gives 40 misses. Move hitbox center to deck + 86 mm while preserving the original top. The entire sampled price line then selects correctly, including digit bottoms at −42 mm. The ±3° errors change from 12 misses to eight incorrect standing selections. Prefer explicit rail ownership and suppress purchases at ambiguous boundaries. Show the selected outline and full name with price before accepting a tap. Retest with actual package depths and occlusion.

## Can I read the price?

The 48 mm flush rail reserves 67 mm on the right for 36 mm figures. The left field has 32 mm capitals. For each centered label measure its angular span between top and bottom, project each endpoint relative to aim pitch using tangent times viewport height divided by 2 tan(37.5°). Use the horizontal distance to the figure or mark center, respectively +66.5 or −33.5 mm from slot center. Compare against the [9 px study threshold](../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/n7/scale-guide.md). Each pair is price / mark, across 100 targets per eye.

| Eye | View height | Minimum px | Below threshold |
|---|---:|---:|---:|
| Standing | 1080 | 10.08 / 8.96 | 0 / 10 |
| Standing | 720 | 6.72 / 5.98 | 40 / 40 |
| Standing | 568 | 5.30 / 4.71 | 60 / 64 |
| Cart | 1080 | 16.82 / 15.07 | 0 / 0 |
| Cart | 720 | 11.21 / 10.05 | 0 / 0 |
| Cart | 568 | 8.84 / 7.93 | 2 / 40 |

Even centered, the bottom two rows fail standing at 720. At 320 × 568 a level view spans only 0.934 m at this distance, less than one bay. Keep a persistent readable name, price and stock prompt in floor/shop-view.js, allow panning and use letters and outlines alongside color. Check real textures under lighting before approving marks.

## Passing and waiting

Measure depth from the rack face. Keep 1.55 m for browsing, 1.80 m for one-way bypass and 1.35 m for queuing. With 0.10 m side and 0.16 m end allowances, a 0.70 × 1.20 m cart occupies 0.90 × 1.52 m. The 1.766 m diagonal fits a centered rotation on either clear 2.40 m square end pad. Moving turns still need a sweep test. A parked cart parallel to the rack at depth 1.08 reaches 1.53, leaving 20 mm. Two such carts at bay centers overlap. Reserve one cart stop for the rack and keep spillover off both pads.

In floor/shopper-route.js, roomFor checks radial center spacing of 1.47 m. The centered bypass at 2.45 passes a parked NPC at 1.08 with only 1.37 m. **Test depths 1.08, 2.60 and 4.15 m** for browse, bypass and queue. Aligned gaps become 1.52 and 1.55 m. Queue outer edge is 4.60 m. Check tracking drift under load and trial a 2.10 m bypass if these margins disappear. One buffered cart and a 0.50 m pedestrian leave 0.40 m in the original bypass. Keep turns out of it. Two queued carts need at least 2.67 m even without end allowances. Extend stacking downstream beyond the rack and away from the pickup crossing at (−4, 2.62).

## Live baseline

From display lab run

    node --test --test-name-pattern='walk order 4472|mixed rack selection' tools/route.test.mjs tools/post-shop.test.mjs

Three tests passed. Order 4472 reached shelf / handoff in 15.50 / 34.60 s. Forced reserve took 44.24 / 66.82 s. Both recorded 1.46 s curbside. Standard shelf headroom against 44 s is 28.50 s. A separate 90 s shopperFlow run at 60 Hz summed carts' served counts by lane side −1 / +1. Both empty-player and stationary Cold Snap stop (−9.19, 13.322) runs served 5 / 6. Repeat these checks with the new rack, occupied queue and both approaches before integration. Preserve Explore-only purchasing and the uninterrupted pickup route.

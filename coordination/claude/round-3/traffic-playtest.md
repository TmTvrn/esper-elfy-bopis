# Round 3 · Star Post / Owl Post traffic playtest (reviewer 3)

**Builds:**
- 27f5d21 (`codex/wonder-shift`, port 5201). This build includes 3f52f93, "eleven toy carts through Owl Post".
- dcfee6f (port 5202), covered in the delta at the end.

**Tags:** V = verified by code (file:line), Node sim or browser; P = proposal.

**Tools:**
- Node sims in `scratchpad/r2lf/`: `traffic.mjs`, `traffic2.mjs`, `traffic3r.mjs`, `standoff.mjs`, `roundtrip.mjs`. They use the build's own `shopperFlow`, `avoidShoppers`, `MovementSystem` and `CollisionWorld`; each takes the worktree root as its argument.
- Browser walk: `scratchpad/r3/traffic/playtest.js`, run under `flock`. Captures are in the same folder.

## Keys in this build (V)

| Key | Effect |
|---|---|
| **Q** | Jumps to the checkout stop at (−9.6, 13.68), facing the counter (`floor/play.js:433`, `checkout.js:7`). |
| **C** | Toggles the eye between standing and cart height, 0.95 m (`play.js:442`, `shot-framing.js:5`). It also leaves the train (`play.js:438`). |
| **0** | Shows or hides the shoppers (`play.js:394-397`). Traffic is **on** by default in Explore (`withTraffic`), so the first press hides it. |

Browser check: after Q, C and 0, then three runs of `floorQA.stepSim(60)`, the carts visibly advance between captures `05-sim60s` and `05-sim180s`. Pressing 0 removes the carts and riders, but the static checkout owls stay (`04-0.png`).

## 1 · Do both lanes move? (V)

**Free flow** (10 simulated minutes, no player):
- Lane 01 served 33 times and lane 02 served 42 times. Every one of the 11 carts was served 6–7 times.
- The longest wait outside service was 5.3 s, at the merge.
- The smallest gap between two carts (oriented 0.70 × 1.20 m boxes) was 0.27 m. While queued it dropped to 0.11 m, still with no overlap.
- Distance from the cart paths to fixtures: lane 01 stays 0.11 m from the till at (−11.39, 7.88); lane 02 stays 0.25 m from it. The moving carts jog to x −12.16 before the column, so they never touch it.

**A player who arrives later** is never hit: carts stop 0.14–0.19 m short. On the shared walk at (−3, 2.62) I measured an overlap of −0.60 m, but that was only cart 10's starting position (−3.21, 2.62).

**A standing player:**
- In a lane, the carts behind wait. Because all 11 carts share one circuit, the other lane drains too: in 5 minutes, a player at (−11.3, 7.1) allows lanes 01/02 only 1/21 services, and at (−7.9, 7.1) only 5/1.
- Traffic resumes as soon as the player leaves, so there is no permanent deadlock between carts.

### Bug T1 · The yield corridor covers nearly the whole doorway and pickup front (V, sent)

`roomFor` stops a cart whenever the player is ahead within 1.045 m of its centreline (`shopper-route.js:90-94`). The streams run at x ∓1.13 through the 4.3 m doorway.

Over 180 s, the baseline is 22 services. With a player standing in each position:

| Player position (x, z) | Services in 180 s |
|---|---|
| Doorway (0, −0.2) | 22 |
| Doorway (0.1, −0.2) | 8 |
| Doorway (0.3, −0.2) | 8 |
| Doorway (±1.9, −0.2) | 8–10 |
| Pickup counter, x −8.85, z 1.34–1.56 | 22 |
| Pickup counter, x −8.85, z 1.6 or 1.8 | 8 |
| Crossing (0, −20) and (3.2, −16) | 22 |
| Platform (0, −31.5) | 22 |

So the only doorway band where a player can stand without halting traffic is |x| ≤ 0.085 m.

**Fix (P):** yield only when the player's square meets the cart's swept OBB plus 0.15 m, which is about 0.75 m laterally. Alternatively, move the two streams to x ±1.5 in the doorway and the front walk to z ≥ 2.9.

### Bug T2 · The player and a waiting cart block each other (V, sent)

**Browser:** walking −z along x 0.1 from (0.1, 10.9), the player stalls for good at (0.1, 9.6), beside a queue of yielding inbound carts (`06-airship.png`).

**Node repro** (180 s warm-up, real movement): walking from (x, 11) toward (x, −2):
- x 0, 0.10, −0.14 and −0.6 reach the door in 4.05 s.
- x 0.14, 0.2, 0.4 and 0.6 are **stuck for 40 s or more** at z 1.6–2.2.
- With a 60 s warm-up, x 0.14 sticks at z −1.07, in the doorway.

**Cause:** `avoidShoppers` keeps the player at least 1.0 m from any cart centre (`shopper-route.js:100-113`), while `roomFor` holds the cart for the player out to 1.045 m. The cart waits for the player, and the player can't step forward past it.

**Fix (P):** make both use one test (cart OBB 0.70 × 1.20 plus `halfWidth`). While a cart is waiting, let the player move alongside it.

## 2 · Pickup bypass with both lanes busy (V)

- The front cart stream runs along z 2.62, so its envelope reaches z 2.27. The pickup counter face is at z 1.09 (`Pick up` solid). That leaves **1.18 m** of physical floor between them.
- The usable band is narrower. `avoidShoppers` keeps the player at z ≤ 1.62, and the counter keeps the player at z ≥ 1.34. The yield rule (T1) stops all traffic above z 1.575.
- So a shopper can collect at the counter, or walk past it, in a **0.23 m** band without stopping both lanes. Holding a cart, this bypass doesn't exist.
- `route-sweep.mjs --root shift2` (static solids only) gives output identical to 6572cbc.
  - Checkout lane 01's **drawn** centreline x −11.3 still runs into the column at x −11.13…−10.47 (shopper −0.08, cart −0.13, walk stalls at (−11.30, 6.58)). The moving carts avoid this by jogging to −12.16; customers following the painted lane don't.
  - Fix (P): paint lane 01's exit as the jog, or move the lane to x −11.7.

## 3 · Round trip outdoors with traffic (V)

The route goes from (x, 11) out through the doors to the airship platform edge at (x, −30), then back. The airship solid is at z −39.68…−35.52. Carts turn at z −33.5, 1.4 m short of it. Times are with traffic warmed for 180 s:

| Out x | Back x | Out | Back |
|---|---|---|---|
| 0 | 0 | 12.7 s | 12.7 s |
| −0.3 | −0.3 | 22.4 s (slowed) | **STUCK at (−0.3, −15.56)**, head-on with the outbound stream |
| −0.3 | 0 | 22.4 s | 12.7 s |
| +0.3 | +0.3 | **STUCK at (0.3, 1.96)** (T2) | n/a |
| 0 | −0.6 | 12.7 s | **STUCK at (−0.6, −21.45)** |

The crossing and platform themselves are fine. The only clean round trip uses the 0.17 m strip on the centre line, both ways. The browser walk hit T2 at (0.1, 9.6), so it never got outside (`06`–`08` captures). Fixing T1 and T2 should fix this too.

Minor: the HUD area label reads "Outside" everywhere in the Display Lab. `AreaSystem` falls back to it (`game/src/game/systems/area-system.js:11`). This is not specific to this build.

## 4 · Creatures and the no-Earth-animals rule

Build 27f5d21 (V, code):

| Creature | Location | Reads as | Original-species suggestion (P) |
|---|---|---|---|
| Moon Rabbit cart rider (moving) | `star-shoppers.js:146` `moonRabbit` | Rabbit | Replaced by Pellune at dcfee6f. See the check below. |
| Puddle Pilot cart rider (moving) | `star-shoppers.js` `puddlePilot` | Frog: green skin, wide mouth, bulging eyes | Replaced by Vellu at dcfee6f |
| Moth Family rider and cocoon baby (moving) | `star-shoppers.js:225` `mothFamily` | Moth: clubbed antennae, folded wings, cocoon | Replaced by the Lumae at dcfee6f |
| Twin "clockwork owls" checkout porters | `checkout.js:126-147` | Owl: ear tufts, disk eyes, beak gem | Replaced by the Folds (`post-folds.js`) at dcfee6f |
| Lily Pad Picnic frog chef and frog buns | `terrace.js:166-180` | Frog | Replaced by Chimepuff at dcfee6f |
| Tree-frog nursery over the restroom door | `guest.js:48` | Frog | Replaced by young Chimepuffs at dcfee6f |
| Scarab freight car crest (moving) | `freight-car.js` `scarab` | Scarab beetle | Replaced by Lockstep at dcfee6f |
| "Luna lantern" lift crest (moving) | `lantern-car.js:26-75` `luna()` | Luna moth: fore and hind wings, eyespots, veins | **Still present at dcfee6f.** Suggest a "glasswing lamplighter": four pleated sails that fold like a paper lantern, with one central light organ instead of paired eyespots, holding the cab roof with three hooked tendrils. |
| Abyss sky ray (moving) | `sky-ray.js:1-69` | Manta ray with a jointed tail | **Still present.** Suggest a "drift loom": a three-lobed hoop that swims by rippling a fringe of ribbons, senses through a ring of tuning pits along its rim, and has no tail. |
| Luna Line airship, "lantern beetle" | `arrival.js:504` | A beetle in name; the hull is a plain gondola | Rename it, or give it an original grazer motif such as six soft suction feet on the mooring mast (P). |

Original imported assets and archival material are not touched: the Save Sparky Gallery refs (`casting/refs/*.jpg`, 361 files), the numbered collectibles and casts (Hushlurk, Mab, Drippet, Ashen Tollbeast and others), and the Neon study GLBs. I saw no archival photos in these views.

## dcfee6f delta

1. **T1 and T2 are not fixed (V).** The door and pickup repro gives identical numbers: 22 services baseline, 8 at door x 0.1, 0.3 and ±1.9, 8 at pickup z 1.6 and 1.8. In the walk standoff, x 0.14, 0.2 and 0.4 are still stuck at z 1.64–2.07. `shopper-route.js` changed only a comment.
2. **Freight boarding passes everywhere (V).** db0863c compares the player's faces directly against the wall planes (`freight.js:7-11`).
   - In the real-collision walk, every wall and corner (rear wall, both rear and front corners) is aboard on 01, 02 and 03, with the usual 1 mm skin.
   - At exact zero-skin contact, the 27f5d21 predicate returns **false** for the right wall and the rear-right corner, because |−30.6 − (−31.9)| = 1.3000000000000007. The dcfee6f predicate returns true for all six contact points.
   - Codex's diagnosis is correct. My 6572cbc recheck didn't catch it because the collision skin always left 1 mm of slack.
3. **New Star Post residents (V code, P suggestions).** The rabbit, frog, moth, owls, frog chef and scarab are gone. Pellune, Vellu, the Lumae, the Folds, Chimepuff and Lockstep replace them (`casting/local-life.md`). Two findings and two carry-overs:
   - **Pellune** (`star-shoppers.js:146-227`): the two 43 cm "sound sails" are pointed oval loops on top of a round 23 cm head. They sit where the rabbit's ears were (head x ±9.1, y 9, compared with ±11, 13), and they're twice as tall. From behind and at aisle distance, the silhouette is still a long-eared bunny (capture `scratchpad/r3/traffic/dcfee6f-rush.png`: the two coral loops stand upright like paired ears). Suggestion: set the loops horizontally as a single halo ring around the head, or hang them from the collar, so the outline reads as a disk with a ring.
   - **All three species share one humanoid body** (`driver()`, `star-shoppers.js:122-138`): two booted feet and two hands gripping the bar. This isn't an Earth animal, but it doesn't meet the "own movement or way of holding things" part of the rule. Suggestions:
     - Pellune holds the bar in its sprung collar.
     - Vellu holds it with its drop curl.
     - The Lumae hang from the chime frame and push with a prism foot.
   - **Still present:** the Luna-moth lift crest and the sky ray, as above.
   - The **Folds** (ink-well paper clerks, `post-folds.js`) read as original: a pleated paper trunk, receipt tail and nib.

## Recheck at eba82d8 (shift4, includes 3b43523 and 49e9ce3)

Same scripts, same positions. A pass for T1 means 22 of 22 services in 180 s.

| Check | Result | Numbers |
|---|---|---|
| T1 doorway x 0, 0.1, 0.3, **0.42**, ±1.9 | **PASS** | 22/22 at every position (8–10 before) |
| T1 pickup counter z 1.34–1.8 | **PASS** | 22/22, including z 1.6 and 1.8 |
| T2 walk x 0.14, 0.2, 0.4, 0.45 (60 s and 180 s warm-up) | **PASS** | Door reached in 4.05 s |
| T2 walk x 0.5, 0.55, 0.6 | Stops (by design) | Stuck at z 2.29 (x 0.6 with 60 s warm-up: z −0.42). The player is inside the inbound cart's swept lane, since 1.13 − 0.35 − 0.25 = 0.53, and frees it by stepping sideways. |
| Round trip outdoors, x 0, ±0.3 | **PASS** | 12.7 s each way |
| Return at x −0.6 | Stops (by design) | Head-on in the outbound lane at (−0.6, −21.56) |
| Freight, exact right-wall contact and every corner | **PASS** | All six contact points aboard. Real-collision presses on 01–03 give 0 failures. |
| route-sweep `--root shift4` | Mostly unchanged | See below |

route-sweep details:
- Ollo moved to (−3.2, 9.8) with a 2.1 m square footprint. The cross aisle at z 11 now clips it, but between Ollo (z ≤ 10.85) and Ink Parade (z ≥ 12.33) a 1.475 m aisle remains. At z 11.59 that leaves 0.49 m for the shopper and 0.44 m for the cart.
- **Lane 01's drawn line still meets the column:** shopper −0.08, cart −0.13, walk stalls at (−11.30, 6.58).
- The dock and rack change widens S0: the jack has 1.12 m to the rack and 1.22 m to receiving.
- The new crew gate post at z ≈ 24.1 leaves 1.15 m for the jack.

The route-sweep polylines should move their z 11 cross aisle to z 11.59 for this build (P).

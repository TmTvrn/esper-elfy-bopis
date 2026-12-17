# The Ollo pinch: shortest site change

Reviewer 2 (visitor trip). Build `codex/wonder-shift` at `dcfee6f` (shift3). Nothing in the worktree was edited.

**Method.** Each candidate was applied to a scratch copy of shift3's `display-lab` (`*.js`, `*.mjs` and `*.json` only, with `game/` linked) under `/tmp/claude-0/s/188646723268/scratchpad/ollo/{base,A1,A2,B}`. Each copy was then put through:

1. `eval.mjs` (in that folder). It reports the gap, a fixed-heading walk through `CollisionWorld.slide`, the planner route, circuit clearance and `shopperFlow()` over 180 s.
2. `node --test tools/*.test.mjs`.
3. `route-sweep.mjs --root <copy>`.

Tags: **[V]** measured in that copy · **[P]** proposal.

## The pinch

- **Ollo** is one box from `plan.js:43,126`: `ollo={x:-2.86,z:8.42}` with ±0.56 × ±0.69, so x −3.42…−2.30, z 7.73…9.11.
- **Bolt Crew's west arm** is nine 1.22 m boxes along a rotated shelf (`bolt.js:18-21`). Its tip, i = −4, covers x −4.13…−2.91, z 6.38…7.56.
- **Gap: 0.17 m**, in z, from 7.56 to 7.73. [V]
- **Re-entry walk:** from (−0.9, 4.4) on a fixed heading toward the checkout rear at (−6.3, 11.0). It stops at (−2.66, 7.48), 5.06 m short. This reproduces the round-two browser stop at (−2.7, 7.5). [V]

## Candidates

| Candidate | Change | New gap | Re-entry walk | Planner door → checkout |
|---|---|---:|---|---|
| **A2: move Ollo +0.53 m in z** | `plan.js:43` z 8.42 → **8.95** | **0.70 m** | **Passes.** Ends 0.15 m from the target at 3.08 s. | 16.1 m via (−2.7, 7.9), (−3.8, 7.9), now through the gap (was 16.9 m) |
| A1: move Ollo +0.83 m in z | `plan.js:43` z 8.42 → 9.25 | 1.00 m | Passes (0.34 m, 3.00 s) | 16.0 m |
| B: trim Bolt Crew's west tip | `bolt.js:18` `for(let i=side<0?-3:-4;…)` | 0.44 m | **Fails.** Stops at (−2.92, 7.48). | 16.9 m (unchanged) |

- **B** is shorter than the 0.50 m player and leaves the solid shorter than the visible shelf. Rejected.
- **A1** gives a cart a 1.0 m slot, but it costs width in the cross aisle; see below.

## Effects on the timed runs, cart circuits and sweep

- **(b) Timed runs.** `route.test.mjs` prints the same figures for the base copy and all three variants: [V]
  - order 4472 via the shelf: **shelf 15.51 s, handoff 34.62 s, curbside 1.46 s**;
  - via reserve: **44.24 s, 66.84 s, 1.46 s**.
  - The 16.65 s and 36.89 s that Codex quoted come from another build or measurement. They are not reproduced at dcfee6f.
  - `pickup-route.test.mjs` and `checkout.test.mjs` pass in every variant.
  - The whole suite is **208 of 239** in every copy, and the same 31 tests fail in each. They all need binary assets I did not copy: GLB, PNG and the photo atlas.
- **(c) Cart circuits.** `shopperFlow()` over 180 s at 60 Hz gives **22 services (lane 01: 10, lane 02: 12)** in base, A1, A2 and B. [V]
  - Both circuits are fixed polylines that never pass Ollo.
  - Their tightest solid clearance stays 0.60 m, at the Star Post till: (−11.3, 8.6) and (−7.9, 8.6).
- **(d) `route-sweep.mjs`.** [V]
  - **A2 changes nothing material.** Route A2 entrance → lift keeps 2.05 m for a shopper and 2.00 m for a cart; only the location label of the nearest Ollo point moves.
  - **A1 narrows route B2** (entrance → lane 02 along z 11). Clearance drops from 1.08 m to **0.81 m** for a shopper and from 1.03 m to **0.76 m** for a cart, now against Ollo at (−1.5, 11).
  - **B** gives the same output as base.
  - The B1 lane 01 column block, (−11.3, 6.5) BLOCKED, is present in every copy, base included. It is unrelated to this change.
- **Overlaps.** With A2, Ollo's new footprint (z 8.26…9.64) touches no other solid. The nearest are Bolt Crew boxes at 0.70, 0.97, 1.24 and 1.54 m. [V]
- **Visuals.** The shade (`hall.js:171`), the sign and mascot pose (`signs.js:62`) and the bell music (`music.js:50,79`) all read `ollo` from `plan.js`, so the model, shadow and sound move together with no further edits. [V by grep; not rendered]

## Recommendation: A2, a one-line change

```diff
--- a/art-source/shelf-atlas/display-lab/floor/plan.js
+++ b/art-source/shelf-atlas/display-lab/floor/plan.js
@@ -40,7 +40,7 @@
   ...stacks.map(s => s.title),
 ]
 export const SPAWN = { spawn: [0, 0, 1.6], facing_degrees: 180 }
-export const ollo = { x: -2.86, z: 8.42 }
+export const ollo = { x: -2.86, z: 8.95 }
 // Step beyond Brickworks, Noise Parade and the Starline gondola when
 // framing the opposite bay. Explicit walking targets stay on the centerline.
 const approach = { '03':3.37, '14':3.38, '19':3.06 }
```

**[P]**

- A2 makes the slot a 0.70 m walking gap. A 70 cm cart can only roll straight through it.
- For a cart-width slot, z 9.05 to 9.10 gives about 0.80–0.85 m. I did not run that variant. By the same arithmetic, Ollo's north face at z 9.74–9.79 would leave a shopper about 1.0 m on the z 11 aisle, just under today's 1.08 m limit set by Ink Parade. Rerun the sweep before adopting it.
- I have not rendered or browser-walked A2 at cart height. Check `?shot=gate`, and walk the door → checkout rear on 5202 once the change is applied.

## Open questions

- Should Ollo's solid (1.12 × 1.38 m) match its shade (1.45 × 1.21 m, `hall.js:171`)? The two disagree in both axes.
- Should the slot be a designed path, with a floor inlay? Or should it be closed off visually so that families go round east of Ollo, which the planner already does (16.9 m)?

## Integration check (Claude lead)

- I applied the one-line patch to a full dcfee6f worktree with all LFS files present.
- `node --test tools/*.test.mjs` gives 264 pass and 1 fail, both before and after the patch. The one failure is the private atlas photo test ("island stock and tour photos point back to the original atlas"), which fails with or without the patch.
- On the full 69fef82 checkout the result is the same: 182 pass and 1 fail, before and after.
- `?shot=gate&eye=cart` renders cleanly with the patch, with Ollo standing clear of the Bolt Crew shelves.

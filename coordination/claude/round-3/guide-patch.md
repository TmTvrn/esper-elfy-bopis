# Guide patch: walking routes avoid the Star Post head-on band

> **Status: optional, for consistency only. Superseded by Codex 992eaf2** (see "Recheck at b7b2f31" below).

Reviewer 2 (visitor trip).

- **Base:** d9d0ba8. Built in my scratch worktree `/tmp/claude-0/s/188646723268/scratchpad/guidewt`, with scratch files in `scratchpad/r8/`.
- **Patch:** [guide.patch](guide.patch), 52 lines, `floor/levels.js` only. It changes no cart behaviour, collision solids or game code.
- **Newer builds:** `git -C shift8 apply --check guide.patch` passes at **dd5a7ae**. c8f3e32 touches bolt.js, signs.js and play.js, not levels.js, so there are no conflicts.

## Where routes come from

- `floorPlanner` (`levels.js:45`) builds one `createRoutePlanner` grid A* per floor (`game/src/game/route.js`) from the solids in that floor's 0.05–1.8 m band. It joins floors with the ramp polylines.
- The planner has no cost field and no route hints, only blocked cells and straight-line smoothing.
- The `pickup-walk.js` guide and the Explore directory both follow its output.

## The fix

On 01, a **second planner for westbound legs only** (`goal.x < from.x − 1`) adds two route-hint boxes. They are not collision solids, and the planner inflates them by 0.25 m like everything else.

| Hint box | Covers (walker centres kept out) | Why |
|---|---|---|
| x −12.2 … −4.6, z 1.87 … 3.4 | z 1.62 … 3.65 | The outbound stream on z 2.62 blocks a walker within 0.999 m and stops for anyone ahead within 1.04 m. |
| x −3.4 … −0.38, z 0.12 … 3.4 | x −3.65 … −0.13 | The stream's turn and door leg at x −1.13 |

**What it does:**

- Westbound walks leave the doors along x ≥ 0 and pass behind the stream at z ≈ 3.8.
- They cross it squarely in the 0.7 m gap at **x ≈ −4**, where an eastbound cart stops for a crossing walker, then follow z ≈ 1.5 along the counter.

**When it falls back to the plain search:**

- if a westbound route ends inside the band, it plans to the nearer edge and adds a square final step, provided that step is in sight; otherwise it falls back;
- if the leg is not westbound;
- if it starts inside the band;
- if the hint planner finds no route.

Eastbound walks (with the flow) are untouched.

## Results (60 traffic phases at 20 … 256 s; stall = no progress to the next waypoint in 20 s)

| Planner route on 01 | d9d0ba8 | Patched | Mean walk time with traffic, before → after |
|---|---|---|---|
| door (0, 1.6) → pickup counter (−8.85, 2.0) | **22 / 60** | **0 / 60** | 2.77 s (completed runs only) → 4.40 s. 13.3 m instead of 8.9 m. |
| door → counter stand (−8.85, 1.5) | 9 / 60, all at (−0.4…−1.0, 1.5), the door leg | **0 / 60** | 2.79 → 4.23 s |
| door → checkout (−9.6, 13.68) | 0 | 0 | 5.11 → 5.21 s; 16.1 → 16.3 m via (−0.2, 4.1) |
| door → Lantern Lift (6.35, 9.47) | 0 | 0 | 3.57 s (unchanged; eastbound) |
| counter → door (0, −1.5) | 0 | 0 | 3.20 s (unchanged; with the flow) |

- **Timed runs, unchanged:** Hatchwood shelf **15.50 / 34.60 s**, reserve **44.24 / 66.82 s**, curbside 1.46 s. Three-stop pickup, `pickup-route.test.mjs`: passes.
- **Lab suite:** `node --test tools/*.test.mjs` in guidewt gives **349 / 350**. The usual failure is "island stock and tour photos…", which needs the private atlas photos.
- **On dd5a7ae (port 5211):** c8f3e32 did **not** change the planner route. It is still 22 / 60 on door → pickup, with the same (−1.29, 1.68) first stall. With guide.patch applied to a copy of shift8's floor it is 0 / 60 on all four routes. route, pickup-route, pickup-order, front-doors and checkout tests pass, apart from the asset-only HUD crop test.
- **Upper floors:** unaffected. The hint applies to floor 0 only.

**Cost.** A westbound family walks about 4.4 m further to the counter: roughly 1.4 s at 3.25 m/s, but no 20 s deadlock. A human visitor would sidestep, but the guide and held-W walkers do not.

## recheck.mjs

- **New group `guide`**, 4 rows: `guide.doorToPickup.stalls`, `guide.doorToCheckout.stalls`, `guide.doorToLift.stalls` and `guide.pickupToDoor.stalls`. Each walks the planner's own route through `walkPoints` with live traffic and records the stall count over 60 phases (pass = 0). The group runs in about 4 s.
- **Additive edit only:** one block before `return rows`, plus `guide` added to the group list on line 6. I re-read the file immediately before editing; it already held another reviewer's uncommitted `lane01` and `liftpass` groups, which I left untouched.
- **baseline-d9d0ba8.json regenerated:** 255 rows. Compared with the previous file, the only differences are the four new guide rows. doorToPickup is recorded as **FAIL 22**, so the patch will show as `FIXED`.

```
node coordination/claude/round-3/tools/recheck.mjs --root <tree> --only guide \
  --baseline coordination/claude/round-3/tools/baseline-d9d0ba8.json
```

## Open

- The same head-on effect applies to the **inbound** stream at x +1.13. `standoff.steered.w180.x0.55/0.6` still fails on every build. Walkers leaving along x 0.55–0.6 meet carts coming in. The hint could add a third box at x 0.13…2.1 for southbound legs, but that is a separate change.
- If Codex prefers the simulation side, a cart could offset 0.5 m when it closes head-on on a walker. The guide hint is the smaller change and leaves the measured cart services (22 in 180 s) untouched.

## Recheck at b7b2f31 (port 5214, shift9)

**Who is right.** Codex is right for the route players actually walk. Our old `guide.doorToPickup` row measured the planner line under traffic, and no mode combines those two.

- **Where the planner line appears.** It is drawn and auto-walked only in Start order and Three-stop pickup:
  - `job.routePlanner` drives the shift system;
  - `pickup.js:35` builds its own `floorPlanner`;
  - the directory map line is empty unless an order or pickup is running (`directory.js:63,174`).
- **Where traffic runs.** Star Post traffic runs only in Explore: `crowd.enable(exploring&&withTraffic)` at `play.js:334`, and the 0 toggle sits inside `if(exploring)`.
- **What Explore shows instead.** There is no drawn route. `Q` and `?visit=` teleport. The only door-to-counter guidance is Codex's painted seal path.
- **The seal path is not read by the planner.** `counter-walk.js` exports `counterWalk` = (0, 1.6) → (0, 3.9) → (−4, 3.9) → (−4, 1.54) → (−8.85, 1.54). It is used only by `markCounterWalk`, through `site.js`, and by its own test.

| Walk with live traffic, 60 phases (my harness) | b7b2f31 |
|---|---|
| Painted seal path (`counterWalk`) | **0 / 60**, mean 4.40 s. Codex's `counter-walk.test.mjs`: 2/2. |
| Planner door → counter (−8.85, 2.0) | 22 / 60, first at (−1.29, 1.68). Unchanged, but never shown with traffic. |
| Planner door → counter (−8.85, 1.54) | 9 / 60 |

**guide.patch** still applies to b7b2f31 (`git apply --check` passes; it touches only `levels.js`) and does not conflict with `counter-walk.js`. Its boxes reproduce the seal route almost exactly: out along x ≥ 0, behind at z ≈ 3.8, across at x −4, then along z ≈ 1.5. It is now **optional consistency only**. It would make the drawn order and pickup line agree with the seals, and it would matter if a future mode ran traffic during orders.

**recheck.mjs changes.**

- `guide.doorToPickup.stalls` now walks `counterWalk` when `floor/counter-walk.js` exists, and the planner route otherwise, so older baselines keep their meaning.
- A new **informational** row, `guide.plannerDoorToPickup.stalls`, always passes and records the planner-with-traffic count (22 at b7b2f31).
- New **baseline-b7b2f31.json**: 263 rows. The guide rows are 0 / 0 / 0 / 0, with 22 informational. The other 48 failures belong to other groups and are unchanged by this edit.

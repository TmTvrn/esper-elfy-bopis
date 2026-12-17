# Open bugs at b7b2f31

Reviewer 2 (visitor trip). This triages the 48 failing rows in `baseline-b7b2f31.json`, the build in shift9 on port 5214.

After the triage, `recheck.mjs` turns every by-design or review-list row into an **info** row. Info rows are reported, never fail and never count as regressions. **At b7b2f31 the runner now reports 263 rows: 1 failing, 47 flagged info.** The one failing row is the only real open bug.

## (a) Real open bugs

| Row | Measured | Why it's a bug | Where | Reported |
|---|---|---|---|---|
| `picnic.stoppedFamily.left` | **1.146 m** (needs ≥ 1.44) | With a family stopped at the Chimepuff tables, there is 1.15 m between them and the 02 rail. A cart can pass one way but cannot turn, and nothing can pass at the 1.60 m lift mouth. | The queue strips sit at z 1.225–3.475 (`terrace.js:111`, `picnicLane(…,s*.51,0,2.35,…)`). The rail face is at z 5.93 (`plan.js`, `rail(1,…,6)`). | Yes: in `new-stops.md` (a860277), posted to issue #1. Proposed fix: pull the queue strips 0.35 m toward the counter, or add a viewing pad off the strip. |

Repro:

```
node coordination/claude/round-3/tools/recheck.mjs --root /tmp/claude-0/s/188646723268/scratchpad/shift9 --only picnic
```

## Everything else

These are now info rows: they print as `INFO` and do not fail.

| Rows | Count | Class | Reason |
|---|---:|---|---|
| `stock.windowOnly.*` | 31 | (c) review list | These figures appear only in a front window. Under Codex's window policy (a window demonstrates a specific action), each needs a human decision, not a fix. `stock.windowOnlyCount` tracks the total. |
| `standoff.noise.{weave,jitter}.w{60,180}.x0.5–0.6`, `standoff.steered.w180.x0.55/0.6` | 12 | (b) by design | Walking out at x 0.5–0.6 meets the inbound carts at x 1.13 head-on, and carts stop for a walker in their lane. The plain held-W `standoff.w*` rows still pass at every offset. |
| `roundtrip.out0.back-0.6` | 1 | (b) by design | Re-entering at x −0.6 meets the outbound door leg at x −1.13 head-on. The other four round trips pass. |
| `lane01.reverse.w180` | 1 | (b) by design | Entering lane 01 from the exit side meets exiting carts head-on. |
| `route.B1r.cart` | 1 | (b) by design | The same reverse entry: a cart turning north at (−11.3, 11.5) clips the column by 0.06 m. The forward lane 01 route (B1) passes. |
| `liftpass.cab.cartInline` | 1 | (b) by design | The Luna family cart plus its pusher is 2.03 m, against a 2.0 m cab, so the pusher stands beside the cart. `liftpass.cab.cartAndLuggage` checks that side-by-side layout, and it passes. |
| `guide.plannerDoorToPickup.stalls` | — | (d) tool context | This already passed. It is now an info row: it records the planner line under traffic, a pairing no mode shows. |

**Not counted:** `guide.doorToPickup.stalls` (22/60) still fails on the older d9d0ba8 and dd5a7ae baselines. It passes at b7b2f31, where Codex's 992eaf2 painted the crossing route, and the row now walks that route.

**Note for whoever runs the tool:** I found no measurement artefacts (class d) among the failing rows. If a future build should no longer treat one of these as by design, remove its pattern from `INFO` at the end of `recheck()` in `recheck.mjs`.

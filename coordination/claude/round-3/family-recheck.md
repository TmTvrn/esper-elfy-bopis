# Family trip recheck on 6572cbc

Reviewer 2 (visitor trip), recheck of [round-2/family-trip.md](../round-2/family-trip.md) (base `69fef82`). Build `codex/wonder-shift` at `6572cbc`, served on port 5200. Read-only.

Tags:

- **[V-walk]**: walked in headless Chromium on 5200 with `&debug&qa=1`. Keys are held while `floorQA.stepSim` runs, and x/z come from the HUD. Captures are `/tmp/claude-0/s/188646723268/scratchpad/r3/r3-*.png`.
- **[V-code]**: `buildFloor()` solids in Node.
- **[P]**: proposal.

The run used the three.js and LFS workarounds; neither changes any coordinates:

- Before the coordinator's fixes, the browser script served `game/node_modules/three` and any LFS-pointer image from the main checkout.
- The log counts 0 image substitutions in both final runs.

## Headline

**Every collision solid on 01 and 02 is identical between 69fef82 and 6572cbc.** [V-code] I diffed `buildFloor()` solids over x −30…30, z −1…46 on both levels and found no difference. The snack, picnic and island rework is visual, or uses flush inlays (`picnic-lane.js`). So every geometric failure from round two is **unchanged**, and none has regressed.

## Status of the round-two findings

| Round-two finding | 6572cbc | Evidence |
|---|---|---|
| Terrace rail strip with 4 parked carts and the queue in place | **Unchanged and passes: 2.43 m** | `terrace.js` adds two 0.86 × 2.25 m queue inlays at x −0.2 ± 0.51, z 1.225–3.475 (`terrace.js:111`). The union still ends at z ≤ 3.50. The rail face is z 5.93, so 2.43 m is clear. The new `tools/picnic-details.test.mjs:87-104` asserts the same bound. Walked x 4.1 → −4.5 at z 4.8 with no contact. [V-code, V-walk] `r3-1-strip.png` |
| 02 lift approach and mouth | **Unchanged and passes.** Mouth is 1.60 m. | Ride 01→02 and walk out to (6.4, 5.0). Back in at (6.3, 7.3), ride 02→01, walk out north to (6.3, 9.6). [V-walk] |
| 01 lift approach: blind south face | **Unchanged.** One extra confusion, below. | `lift-shaft.js:14` is unchanged. See the next section. |
| Planner and guide use ramps only; the lift is "Explore only" | **Unchanged** | `levels.js:43-45` and `directory.js:49` have no diff. |
| Checkout bypass with both queue footprints occupied | **Unchanged and passes** | Walked (−8, 15) → (−6.3, 11.15) → (−6.3, 8.3) → (−7.65, 6) → (−7.65, 3.2) → (−3, 2.45) → (0, 1.65). Every point was within 0.25 m. [V-walk] |
| Lane 02 straight exit at x −7.9 | **Passes** | (−7.9, 14) → (−7.9, 3.5). [V-walk] |
| Re-entry pinch between Bolt Crew and Ollo, 0.17 m | **Unchanged.** The walker stops at (−2.7, 7.5). | Same fixed-heading walk as round two, from (−0.9, 4.4) toward (−6.3, 11.0). [V-walk] A fix is in [ollo-pinch.md](ollo-pinch.md). |
| No door, gate or security; free re-entry | **Unchanged** | `plan.js:104-106` has no diff. |
| Picnic stop faces the town window, not the wheel | **Unchanged** | `terraceStop` is still yaw 0 (`terrace.js:4`). |
| Shuttle stop faces the airship | Not rechecked (outside scope) | `site.js` has no diff. |

## Lane 01 exit column: confirmed

The column blocks lane 01's straight exit, which confirms the route-sweep finding. [V-walk]

- Walking south at x −11.3 from the belt end (−11.3, 7.5), the player stops at **(−11.3, 6.6)**. That is the column face at z 6.33 (column x −11.13…−10.47, `plan.js:128-129`) plus the 0.25 m half-width.
- The exit only works with a jog west: (−12.2, 6.85) → (−12.2, 3.9) passes.
- The jog matches the `checkout.test.mjs` exit route. The painted lane line (x −11.3) leads straight into the column.
- Capture: `r3-2-lane01-column.png`.
- **[P]** Either curve the lane 01 floor inlay west to x −11.95 before z 7.4, or move the column guard paint so the line ends at the jog.

## Snacks and the 01 lift approach

- **Improvement (visual).** Snack Express now carries a **"FROG BUNS · PICNIC ↑ 02"** board (`r3-1-snacks.png`), the first pointer from 01 to the picnic. The stop moved to (10.5, 4.61) and now looks straight at the counter. Its queue inlay sits at x 11.58…12.44, z 1.12–3.37 (`snacks.js:21`). Between that queue and the column at (10.8, 6) there is 2.30 m clear. [V-code]
- **New confusion, a trap pocket at (6.0–6.5, 5.6–6.0), 01.** It exists on 69fef82 too, but I first walked it here. [V-walk, V-code]
  - From the snack stop, heading straight for the visible lift, the family ends up wedged at **(6.5, 5.9)**.
  - The pocket is bounded by the lift's solid south face (z 6.30), Bolt Crew's east arm (box x 4.50…5.72, z 4.74…5.92 and its neighbours) and the ramp side at x 7.73.
  - Westward progress stops at x **6.0**. The family has to back out south to (6.6, 3.8).
  - Here the HUD prompts **"Enter the Lantern Lift and choose a floor with 1, 2 or 3"** (`r3-1-pocket.png`), even though the car cannot be entered from this side.
  - The working path is (6.6, 3.8) → (4.5, 3.8) → (2.54, 6.12) → (2.54, 7.92) → (6.35, 9.47) → car. That is 15.2 m by the planner.
- **Correction to round two.** My fix 3 put an arrow from (4.5, 4.0) to (4.6, 8.9). That line runs through Bolt Crew's east arm. The arrow should follow the path above, round Bolt Crew's tip at (2.91, 7.56).
- **[P]** Either suppress the lift prompt unless the player is north of z 8.54 on 01, or put a "LIFT ↻ via the wheel side" sign on the south face at (6.35, y 2.4, 6.25).

## New blockages

- None from geometry: the solids are identical.
- The only new walking trouble found is the pocket and prompt above, and it predates this build.

## Remaining for the queue build

- I skipped the moving Owl Post queue (27f5d21) as instructed. Another reviewer covers it on port 5201.
- One code note from reading `shopper-route.js` at 27f5d21:
  - Inbound and outbound carts run at x ±1.13 through the 4.3 m door.
  - The player blocking radius is 0.999 m (`clearance − .045`).
  - So a family walking the door centreline at x 0 has only about ±0.13 m before carts block it. [V-code, not walked]

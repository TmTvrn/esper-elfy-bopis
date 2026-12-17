# Round two, reviewer 2: a family trip

Base `69fef82` (Codex combined lab), branch `claude/wonder-review-2`. Read-only apart from this file. Paths are relative to `art-source/shelf-atlas/display-lab/floor/` unless they say otherwise.

Tags: **[V-code]** checked against the cited line · **[V-walk]** walked in headless Chromium (SwiftShader WebGL 2) at `127.0.0.1:5199` with `&debug&qa=1`. W was held while `floorQA.stepSim` advanced the real 60 Hz movement and collision systems, and x and z were read from the HUD. Captures are in `/tmp/claude-0/s/188646723268/scratchpad/r2/`. · **[V-sim]** the same `buildFloor()` world in Node with `floorPlanner` and the `pickup-walk.js` guide, which uses the game's `CollisionWorld` · **[P]** proposal.

Distances are planner path lengths. Times use the in-game walk speed of 3.25 m/s (`game/src/game/player-state.js`). Working assumptions from the brief: a violet pin connects the floors, the U promenade is scenic, the glass Lantern Lift is separate and the 44 s race stays on the promenade.

## 1. The trip, step by step

| # | Step | Location x / z / level | What the family sees | Result | Exact point of confusion or blockage |
|---|---|---|---|---|---|
| 1 | Step off the Luna Line (`?visit=shuttle`) | 0 / −25 / outside | The stop starts with yaw 0, facing **away** from the store toward the airship at z −37.6. Turn round and you see the BOPIS façade, the gold double guide, ACCESS signs and PICKUP 03/06 (`trip-1-01-airship-to-store.png`). | Pass | **Confusion:** the first view is the moored airship, not the store. `site.js:17` (`shuttleStop` yaw 0) and `arrival.js:507,513` (airship at z −37.6). [V-code, V-walk] |
| 2 | Cross the drive aisle (`?shot=crossing`) | 0 / −13.5 / outside | Zebra bars and the brass wheel medallion. The guide runs straight through the doors. | Pass | None. Straight walk from −25 to −1.6 with no collision (logs C/D). [V-walk] `trip-1-02-crossing.png` |
| 3 | Enter | 0 / 1.5 / 01 | A 4.3 m open gap (x ±2.15). The wheel is framed between Bolt Crew and the Alpine Express (`trip-1-03-inside.png`). | Pass | **No visible checkout or lift sign from the door.** The CHECKOUT ticket (y 3.04, `checkout.js:21`) sits behind Bolt Crew, which is 4.6 m tall (see `trip-D-25-reentered.png`). [V-walk] |
| 4 | Family restroom (`?visit=guest`) | 15.25 / 7.5 → 15.2 / 2.9 / 01 | The lily-pond room beside Snack Express. The pocket doors opened as I approached and I walked in. | Pass | Doorway between the jamb solids: x 14.35…16.15, a **1.80 m** opening at z 4.08–4.44 (`guest.js:27`). 40.8 m from the shuttle stop. `trip-A-11-in-family-room.png` [V-walk, V-code] |
| 5 | Snacks | 10.86 / 3.65 / 01 | Snack Express at the front wall. | Pass | 5.8 m from the restroom. [V-sim] `trip-A-12-snacks.png` |
| 6 | Lantern Lift at 01 (`?visit=lanternLift`) | 6.35 / 9.47 → car 6.35 / 7.42 | A glass car with the wheel behind it. | Pass, with a detour | **Confusion:** seen from the snacks and the door, the lift's south face is a solid wall on 01 (`lift-shaft.js:14`, x 5.30–7.40, z 6.30–6.42, y 0–5.4). The east gap to the ramp side is only **0.33 m** (x 7.40 to 7.73). You have to walk round the west side, past the plinth at (4.5, 4.0), and turn back into the north mouth. That makes 15.2 m instead of 6.5 m in a straight line. [V-code, V-sim] |
| 7 | Ride to 02 | car → 6.3 / 5.0 / 02 | Press 2. The ride is 2.75 + 1.55 = 4.3 s plus 2 × 0.49 s for the gates (`lift.js:67,55`), then you walk straight out south onto the balcony. | Pass | None. The HUD read "02 ● The Loop" at (6.4, 7.6), then (6.3, 5.0) (log C). Mouth 1.60 m (`lift-shaft.js:5`). [V-walk] |
| 8 | Lunch at Lily Pad Picnic (`?visit=terrace`) | −0.2 / 5.43 / 02 | A frog stand, two tables and the red runner along the rail (`trip-C-15-terrace-strip.png`). | Pass | **Confusion:** the stop view (yaw 0) looks out of the front windows at the town (`trip-B-20-terrace.png`). The wheel is behind the family at z 20. The handoff says it "overlooks the wheel". This is 6.6 m from the lift landing. [V-walk] |
| 9 | Toy: Mab, signal aisle (`?shot=signalAisle`) | −27.2 / 33.8 / 02 | Cabinet 13 (Countess Carbuncle) beside the Split Grins header (`trip-E-21-mab-aisle.png`). | Pass | 45.8 m from the picnic via the west gallery. Walked without blockage. A straight line from (−11.4, 5.2) to (−17.9, 14.6) hits **Two Player** at (−14.9, 9.0) (x −15.08…−12.77, z 9.24…10.13). The planner path bends round it. [V-walk] |
| 10 | Back to 01 for checkout | −27.3 / 34 → 6.5 / 3.9 | The guide and planner send the family to the **rear landing (1.36, L1, 24.5)** and down the east "Sky ramp" (`trip-E-22-ramp-head.png`). | **Fail for a family** | The planner ignores the lift: "The two ramps are the only links" (`levels.js:43-45`). Mab to checkout is 78.9 m on the scenic U. Round one measured it at 22.4 %, with a 37 % inner edge. Taking the lift would be 52.0 + 16.8 = 68.8 m plus a 5.3 s ride. The directory offers the lift only to "Explore visitors" (`directory.js:49`). The descent itself was walkable, with no collision stops. [V-code, V-sim, V-walk] |
| 11 | Checkout (`?visit=checkout`) | −9.6 / 13.68 / 01 | The owl porters and the CHECKOUT ticket, approached from the rear (`trip-D-23-bypass.png`). | Pass | None. Bypass (−8, 15) → (−6.3, 11.15) → (−6.3, 8.3) → (−7.65, 6) → (−7.65, 3.2) → (−3, 2.45) → (0, 1.65) → (0, −1.6), with every point reached within 0.25 m (log D). [V-walk] |
| 12 | Out to the airship | 0 / −20 / outside | Nothing stops or questions the exit. | Pass | **No security sense or gate.** The front opening is just two wall solids with a 4.3 m gap (`plan.js:104-106`). [V-code, V-walk] |

## 2. Occupied-aisle tests

**A. Lily Pad Picnic rail strip, 02 (the main route from the lift to the west galleries).**

- Measured footprints (`tools/terrace.test.mjs`):
  - four parked 70 × 120 cm carts at x −3.57…−2.05 and 1.65…3.17, z 2.06–3.26;
  - the snack queue at x −1.14…0.74, z 1.19–3.50.
- The rail's inner face is at z 5.93 (`plan.js:137,160-161`, rail z 6 ± 0.07).
- **Clear width is 5.93 − 3.50 = 2.43 m.** The test checks 3.51…5.90, which is 2.39 m.
- This is the **only** east–west passage on 02 at the front. The picnic solids start at z 0.24, and the front wall ends at z 0.12. [V-code]
- Walked along z 4.8 from x 4.2 to −11.4 with no contact (log C). [V-walk]
- **Pass.** A cart needs 1.44 m to turn.
- Its pinch is the lift mouth, 1.60 m wide (`lift-shaft.js:5`). Two strollers cannot pass each other there. [V-code]

**B. Owl Post with both queue footprints occupied, 01.**

- Queue boxes are at x −11.9…−10.7 and −8.5…−7.3, z 8.15–10.65 (`tools/checkout.test.mjs:13-15`). The till is at x −10.7…−8.5, z 8.15–9.45 (`checkout.js:13`).

| Pinch on the bypass | Clear width | Source |
|---|---:|---|
| Queue 02 corner (−7.3, 10.65) to Ink Parade corner (−6.75, 12.35), diagonal | **1.79 m** (the tightest) | [V-code] |
| Queue 02 (x −7.3) to Ollo (x −3.42), z 8.3–10.65 | 3.88 m | [V-code] |
| Column (x −10.47) to Bolt Crew (x −5.45), z 5.0–6.2 | 5.02 m | [V-code] |
| Pick-up counter (z 1.09) to Bolt Crew's lowest arm (z 4.20) | 3.11 m | [V-code] |

- **Pass**, both in the browser (log D) and in the existing sweep test. [V-walk]
- **This 3.11 m strip is shared by exits through both lanes, the bypass and pickup arrivals**, and it is right beside the door. That is the first place where counter-flow would build up. [V-code, J]

## 3. Return-to-building test

- **Scenario:** a forgotten item after checkout. The family walks from the airship walk at (0, −20) back in.
- **The door allows it.**
  - The 4.3 m opening has no doors, gates, pedestals or one-way rule (`plan.js:104-106`).
  - Re-entry from (0, −20) to (0, 1.8) took one straight walk (log D). [V-code, V-walk]
- **Nothing tells paid from unpaid either.** A family could also leave without visiting Owl Post. There is no transaction (see `visit-review.md`) and no security sense. [V-code]
- **The point of blockage is at (−2.7, 7.5) on 01.**
  - Heading straight for the rear of the checkout, the family stops between **Bolt Crew** (z ≤ 7.56) and **Ollo** (x −3.42…−2.30, z 7.73…9.11).
  - The slot between them is 0.17 m (`plan.js:126`). [V-walk]
  - The routed path goes **east of Ollo**: (0, 1.6) → (−2.0, 9.5) → (−9.6, 13.7), which is 16.9 m. [V-sim]
  - From the door the CHECKOUT ticket is hidden, so the family is guessing (`trip-D-25-reentered.png`). [V-walk]
- **Bypass back to pickup:** the 3.11 m strip in 2B is also the re-entry path for anyone heading west to the pickup counter (x −12.8…−4.9, z 0–1.09). Inbound and outbound flows meet there. [V-code]

## 4. Top 3 fixes

1. **Route families by lift, and keep the race on the promenade.** [P]
   - Add a lift link to `floorPlanner` (`levels.js:45`) between (6.35, L0, 9.47), (6.35, L1, 4.9) and (6.35, L2, 4.9), with a cost of about 5.3 s plus 0.98 s.
   - Put it behind an option that the 44 s order (`pickup-route.js`) leaves off.
   - In `directory.js:49`, offer the Lantern Lift to every visitor, not only "Explore visitors".
   - Expected change: Mab to checkout goes from 78.9 m on the scenic U to 68.8 m plus the ride.
2. **Make the checkout and lift visible from the door.** [P]
   - Hang a CHECKOUT / LIFT blade sign at about (−1.0, y 3.6, 3.0), above the Bolt Crew sightline, with the violet pin.
   - Add a floor arrow from (0, 2) to (−2.0, 9.5), east of Ollo.
   - Either close the 0.17 m Bolt Crew/Ollo slot visually with a low planter at (−3.0, 7.65), or move Ollo 1.2 m east so it makes a real 1.4 m gap.
   - Mark the 3.11 m strip (z 1.09–4.20, x −7.65…−3) as exit-only, so returning families come in east of Ollo.
3. **Make the 01 lift approach readable from the entrance.** [P]
   - The south face is blind (`lift-shaft.js:14`). Put "LANTERN LIFT ↻ enter from the wheel side" on it at (6.35, y 2.4, 6.25).
   - Add a floor arrow round the west plinth at (4.5, 4.0) to (4.6, 8.9).
   - Alternatively, give 01 a south door as well, making it a three-sided car. That removes the 15.2 m dog-leg from the snacks.
   - Also: start `?visit=shuttle` at yaw π so the first frame is the store (`site.js:17`).

## 5. Open questions

- Should the picnic stop face the wheel (yaw π, looking across the rail) to match the handoff's "overlooks the wheel"? Or is the town window the intended lunch view?
- Is a checkout gate or security sense in scope for a toy prototype? If not, the handoff should say that exit and re-entry are unmanaged by design.
- Lift capacity: the car's walkable area is about 1.26 × 1.5 m (`lift.js:52`, `inCar` ±0.63/±0.75). Does a family of four with a 70 × 120 cm cart fit, and can the cart turn?
- Should the bypass, exit and re-entry be separated at the door? Today all three share x −7.65…−3, z 1.09–4.2.
- Not tested: crowds, a second simultaneous lift rider, or the Attic leg (03) of the trip.

## Best captures

- `?visit=lanternLift`, then Explore, walk in, press 2 and walk out onto the strip: `trip-C-15-terrace-strip.png`
- `?visit=checkout`, then walk to the door and back in: `trip-D-23-bypass.png`, `trip-D-25-reentered.png`

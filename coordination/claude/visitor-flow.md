# Visitor flow review: Wonder Wheel Display Lab

Reviewer: Claude, visitor-flow role. Base `7cace75`, branch `claude/wonder-review`. It also responds to Codex `1f4b870` (`coordination/flow-review.md`). Read-only apart from this file and [routes.svg](routes.svg).

Tags: **[V]** checked against the code (cited `file:line`; paths are relative to `art-source/shelf-atlas/display-lab/floor/` unless they say otherwise) · **[C]** cited external source · **[P]** proposal · **[J]** design judgement, uncited.

How I got the numbers: a scratch script imported `buildFloor()` from `plan.js` and read the real collision solids. It took the wheel envelope from the `wonder.js` vertices over one full turn and sampled every route at 0.25 m along its length and five points across its width. The rule was a deck 0.45 m thick plus 2.2 m clear headroom. Nothing in the repo was changed.

## 1. Baseline geometry [V]

| Item | Value | Source |
|---|---|---|
| Story height | 5.4 m (`STEP`) | `levels.js:4` |
| Vertical links | **Only the two straight 20 m ramps.** They run at x ±9.15, 3.3 m wide, at **27 % (15.1°)** with no intermediate landings. The planner says so too: "The two ramps are the only links." **There is no lift.** Every department on the Loop and Attic (17 + 14 = **31 of 47**, from `anchors.js:5-22`) therefore has no usable cart or stroller route. This matches the staff reviewer. | `levels.js:4-22,28`, `hall.js:234-247` |
| Ramp clear width | 3.18 m between the side solids. Columns at x ±10.8 intrude 0.27 m at z 6, 12.6, 19.4 and 26. | `plan.js:121-122,132-135` |
| Atrium opening | x −10.8…10.8, z 6…26 (21.6 × 20 m) on levels 1 and 2 | `levels.js:32`, `hall.js:197-199`, `plan.js:136-141` |
| Soffit | Slab underside sits about 0.48 m below each upper floor (4.92 m above the floor below) | `hall.js:260-265` |
| Wonder Wheel | At (0, 20). Axle 6.42 m, tire outer radius 5.31 m. **Moving parts sweep a radius of 5.35 m**, y 1.07–11.77, z 17.88–22.12. The collision box x ±5.65, z 17.5–22.5, y 0–12.5 covers it with about 0.3–0.4 m of margin. | `play.js:119`, `wonder.js:11,123`, `plan.js:117` |
| Wheel versus floors | Hub is at the Loop's eye height (5.4 + 1.65 = 7.05). The crown is only **0.97 m above the Attic floor**, so from the Attic it is at knee height, never below your feet. | derived |
| Hanging sweets | 12 sweets at x ±6.06…6.51, z 7…23.25, y 7.9–12.4, each with a rod up to the 18.47 m ceiling | `hall.js:314-320` (seeded RNG replicated) |
| Ground objects under the opening | Bolt Crew V z 4.2–7.56, 4.6 m tall. Ollo (−2.86, 8.42). Alpine Express x 2.92–6.68, z 10.22–12.48. Ink Parade x −6.75…−3.25, z 12.33–13.98 | `islands.js:17-18`, `plan.js:119` |
| Front zone, ground | Door gap x ±2.15, 4.8 m clear height. Pick-up counter x −12.8…−4.9. Stage 03 x −17.35…−13.65. Snack Express x 8.41–12.59, z 0.12–1.02. | `plan.js:101-103,123-124`, `snacks.js:2,16` |
| Restrooms | Only the crew Sun and Moon washrooms at (−47.7, 2.7) and (−43.2, 2.7), inside the staff wing. A public-side sign reads "CREW • RESTROOMS". | `staff.js:10-11,58-60`, `hall.js:209` |
| Checkout, stroller parking, seating, changing | **None in the code** (grep) | — |
| Car park | 32 marked stalls in rows z −6.84 and −24.55, plus Bays 03 and 06 at x −6.7 and −11. Centre walk x ±2.77. No accessible stalls. **Unbroken parapets on all three lot edges, so no vehicle entry is modelled.** | `arrival.js:213-246,268-269` |
| Player speeds | Walk 3.25 m/s, run 6.5 m/s | `game/src/game/player-state.js:6-7` |
| Current race route | Spawn to Hatchwood shelf: 100 m (measured with `job.routePlanner`; Codex measures 107 m between slightly different endpoints) | `plan.js:16-22` |

## 2. Accessibility yardstick

- **[C]** In the US the ADA caps public ramps at **1:12 (8.33 %)** and limits a single run before a landing to 30 ft (9.14 m), which is 30 in (0.76 m) of rise at 1:12. UK guidance is also 1:12. [Wikipedia: Wheelchair ramp](https://en.wikipedia.org/wiki/Wheelchair_ramp) The same page notes that a lift is often preferable to a long ramp.
- **To verify:** further clauses of the 2010 ADA Standards for Accessible Design, quoted from memory because ada.gov and access-board.gov are blocked from this session:
  - 405.7.3: landings at least 60 in (1.525 m) long.
  - 405.7.4: 60 × 60 in landings where a ramp changes direction.
  - 405.3: cross slope ≤ 1:48.
  - 405.5: clear width ≥ 36 in.
  - 307.4: headroom ≥ 80 in (2.03 m).
  - 403.3: a walking surface ≤ 1:20 is not a ramp.
- **Consequence:** at ≤ 8.33 % with a landing every 0.76 m of rise, one 5.4 m story needs at least 8 runs, which is **at least 75 m** including 7 landings. The opening's perimeter centreline is about 70 m, so no single compliant lap fits per story. Any compliant ramp is long. **The lift must be the primary accessible and cart route** [J].

## 3. Three routes (see [routes.svg](routes.svg))

### Route A: circular helix (Codex v1). Withdrawn by both reviewers. [V]

- As written: centre (0, 16), r 8.2, width 3.2, one revolution per story.
  - Centreline **10.48 %**, but the inner edge (r 6.6) is **13.0 %** and the outer 8.8 %.
  - It collides with the wheel at z 20: 142 samples at decks 1.7–8.6 m.
  - It also hits Bolt Crew (decks 0–4.8 m), Alpine Express (0.2–0.6 m) and 7 sweets.
  - About 160° of the ground lap sits 0.3–2.5 m up and has to be fenced.
- **A2, compliant variant [P]:** two revolutions per story, 8 runs plus 7 landings.
  - 5.85 % centreline, 7.26 % inner edge, 0.675 m rise per run, laps 2.65 m apart.
  - **206 m** for two stories.
  - It only works if the wheel moves to (0, 16) and Bolt Crew, Alpine Express, Ollo and the sweets are relocated.
  - Not recommended.

### Route U: Codex v2 "curved U", checked independently [V]

- **Numbers I reproduce:**
  - 15 m straight + π × 3.5 / 2 = 5.50 m quarter curve + 3.65 m straight = **24.15 m per leg**.
  - 5.4 / 24.15 = **22.36 %**.
  - The inner rear edge at z 23.1 clears the wheel box (22.5) by 0.6 m and the swept wheel (22.12) by 0.98 m.
  - The straight's inner edge at x 7.75 clears Alpine Express (6.68) by 1.07 m.
  - The column at (10.8, 19.4) overlaps the 2.8 m band by 0.08 m.
  - The climb is 2 × 24.15 + 4 = 52.3 m.
- **What their note omits [V]:**
  - On the 3.5 m-radius curve the slope varies across the width.
  - On the **inner edge (r 2.1) it is 22.36 % × 3.5 / 2.1 = 37 %**. On the outer edge (r 4.9) it is 16 %.
  - A 2.8 m band on a 3.5 m centreline radius is too tight for a sloped turn. ADA requires a level landing at a change of direction.
  - The U is a **scenic express ramp, not a route for strollers, carts or wheelchairs.**

### Route B: switchback in the existing ramp lanes, accessible [P, geometry V]

This differs from the U because it reaches **8.0 % with landings**.

- **Layout:** each existing 3.3 m lane becomes two 1.65 m sub-lanes, about 1.45 m clear between rails.
  - Four flights per story: outer lane north (z 6 to 24.4), inner lane south, outer again, inner again. Each flight has a mid landing.
  - Turn landings: rear ones at z 24.4–26 inside the opening, front ones at z 4.4–6 under the slab with 2.2 m headroom.
  - The **east lane** runs ground to Loop and the **west lane** runs Loop to Attic, so it keeps the current lane positions and order of landings.
  - Both arrive at the **front** balconies, which moves the Loop transfer from the rear to an 18 m walk along the front balcony.
- **Numbers [V]:**
  - **Slope 8.0 %**, 8 runs of 8.44 m, 0.675 m rise per run (≤ 0.76).
  - Laps stack 2.70 m apart, leaving about 2.25 m clear.
  - About **83 m per story**.
- **Conflicts [V]:** no island, wheel or sweet conflicts. The only one is the existing 0.27 m column pinch. The 2.15 m gap to the wheel is unchanged.
- **Sightlines [V]:** forecourt and door views of the wheel's hub, crown and low car are the same as today.
- **Costs [J]:**
  - Each lane becomes a three-deck stack, which blocks oblique views from the side galleries. Glass infill would help.
  - Sub-lanes have no passing width, so the turn landings serve as passing places.

### Lift options [P, free space V]

The staff finding confirms that no lift exists today.

- **L-B, atrium glass lift:** x 5.3–7.4, z 6.3–8.6. Only Sweet E0 has to be re-hung, and there is a free 1.5 m apron to the north.
  - Through-car doors: north on the ground floor, south onto the front balconies at levels 1 and 2. Carts never turn.
  - The ride passes the wheel face from 1 to 11 m, which delivers the reveal the helix was meant to give.
  - Compatible with Routes B and U. The car is small (2.1 × 2.3 m outside).
- **L-wall:** x 4.4–7.2, z 0.3–2.9, free on all three levels. It has a larger car but squeezes the exit corridor to 1.3 m against Bolt Crew's east arm.
- **A second lift at the rear** (x −7…−4.4, z 26.3–28.9, free on all levels) for freight and replenishment. It would cut it to 1 m against the kiosks. **[J]** It would give redundancy for a 3-level store with 31 departments upstairs.

### Pacing to the Hatchwood shelf, 44 s timer [V distances, J lift timing]

| Route | Path | Run 6.5 m/s | Walk 3.25 m/s |
|---|---:|---:|---:|
| Current ramps, 27 % | 100 m | 15 s | 31 s |
| U, 22.4 % (Codex) | ~93 m | ~14 s | ~29 s |
| A1 helix, 10.5 % | ~155 m | 24 s | 48 s |
| A2 helix, compliant | ~257 m | 40 s | 79 s |
| B switchback, 8 % | ~233 m | 36 s | 72 s |
| L-B lift: 48 m of walking plus a ride of about 19 s **[J]** | — | ~26 s | ~34 s |

[C] At the Guggenheim, visitors take the elevator up and descend the helical ramp, and a separate, steeper ramp serves as the emergency exit. [Wikipedia](https://en.wikipedia.org/wiki/Solomon_R._Guggenheim_Museum)

[C] In-game walking at 3.25 m/s is about 2–3× typical human speeds of 1.10–1.65 m/s. [Wikipedia: Preferred walking speed](https://en.wikipedia.org/wiki/Preferred_walking_speed)

## 4. Response to Codex flow-review (`1f4b870`)

**Agree**

- The circle must go. My sampling confirms it hits the wheel on both laps and hits Alpine Express (east start) or Ollo and Ink Parade (west start).
- The U's arithmetic checks out (24.15 m, 22.36 %, 0.6 m wheel clearance, 1.075 m Alpine clearance, 0.08 m column overlap).
- I agree on keeping the front feet and the order of landings, building one sampled path for the mesh, height, map and dots, and treating stroller and cart access as a **separate lift**.
- A U is a good fast and scenic link for the race (about 29 s walking, inside 44 s). Its flat rear overlook puts the hub at eye level.

**Disagree or add**

1. The 22.4 % figure is the centreline. **The inner edge of the curve is about 37 %.** Either widen the curve radius or make the turn a level landing. A level turn shortens the slope, so the grade goes up again, roughly to 27 %.
2. Calling the U a better ramp undersells the problem: 22 % is still about 2.7× the 1:12 limit. The U is **not an accessible route**, and the brief should say so plainly. It also does not fix the 31 departments without cart access; only a lift does.
3. The lift is a mandatory element, not an afterthought, so its location is part of the layout. I propose L-B (atrium glass lift, verified free) because it keeps the front zone clear and gives the wheel reveal.
4. If the owner wants an accessible ramp at all, Route B (8 %, landings, existing lanes, no island moves) is the option that fits. A U cannot reach it inside the opening.
5. Their "crossing at the doors" belongs at mid-lot: the centre walk crosses the drive aisle with no crossing marked, and the medallion sits in the traffic lane.

## 5. Amenities test

- **Checkout:**
  - Status: there are no registers [V].
  - **[P]** Put a ground register bank at x 13.2–19.0, z 0.2–4.6, with its queue at z 4.6–8.3 (both free [V]). **[J]** Suggested lanes: family 1.2 m, till 0.9 m, express 0.95 m, till 0.9 m, family 1.2 m.
  - **[P]** Add family tills beside the lift on the Loop and Attic front balconies (x −7.4…−3.6, z 0.4–3.4, free [V]).
  - **Pickup-cart bypass:** carts already stay on the −x side (crew door → front aisle → Stage 03 → doors → Bay 03).
    - **[P]** Stripe a 1.5 m cart lane on the door's west leaf (x −2.15…0).
    - **[P]** The service windows at x −6.7 and −11 (`hall.js:321-327`) sit directly behind Bays 03 and 06 and could become a pass-through hatch. This conflicts with the centre-door handoff, so it is a question for the owner.
- **Dining and snacks:**
  - Snack Express has no seating, and its queue (z 1–4) runs into the bottom of the east ramp at z 5.36 [V], which is **pinch 1**.
  - **[P]** Move it to a Loop front terrace facing the wheel (x −4…7.4, z 0.2–3.6, free [V]). Keep 2.4 m clear along the rail.
  - The old ground spot becomes stroller parking and a water refill.
- **Family toilets and changing:**
  - Status: there are no public toilets, and the "CREW • RESTROOMS" sign points into the private wing [V], which is **pinch 2**.
  - **[P]** Put a family hub on the Loop at x 11.2–19.0, z 0.2–4.6 (34 m², free [V]): two accessible single-user family rooms of about 2.4 × 2.6 m each with changing tables, plus an adult changing room of about 12 m² [J].
  - It sits next to the lift and terrace. It takes part of the level 1 shopfront windows.
  - [C] [Accessible toilets need extra room for a carer](https://en.wikipedia.org/wiki/Accessible_toilet).
  - Rename the crew sign "CREW ONLY".
- **Strollers [P]:** two parking places, one on the old ground snack wall and one beside the lift on the Loop.
- **Thresholds [V]:**
  - One 4.3 m door handles entry, exit, walk-up pickup and pickup carts, which is **pinch 4**.
  - The piers at x ±2.73 leave a 4.46 m gap.
  - The unmarked crossing of the drive aisle at z −9.9…−21.7 is **pinch 3**.

## 6. One family, car to exit

Two adults, a stroller and a 7-year-old who wants the Cosmic Sprout Night kit. Each step gives today's state, then the proposed fix.

1. **Park at (12, −6.84).**
   - Today: no accessible or family stalls exist, and the lot has no modelled entry.
   - **[P]** Make stalls at x 8 and 12 the two accessible spaces, one of them van-accessible.
2. **Walk in.**
   - Today: about 16 m along the flush sidewalk. From the back row, add a 12 m crossing of the unmarked drive aisle (**pinch 3**).
   - **[P]** Add a raised crossing table on the centre walk.
3. **Door at (0, 0).**
   - Today: the 4.3 m opening is shared with Stage 03 → Bay 03 carts and walk-up pickup (**pinch 4**). Snack Express sits 8 m to the left. Ollo and the Bolt Crew V funnel lead to the wheel.
   - **[P]** Stripe the cart leaf and add stroller parking at the old snack wall.
4. **Go up.**
   - Today: the only option is pushing the stroller up the 27 % east ramp from (9.15, 5.36), right behind the snack queue (**pinch 1**). There is no lift.
   - **[P]** Take L-B, the atrium lift, from its north apron to the Attic: about 19 s, riding past the wheel face. The ramp alternatives are Route B (8 %) or, with no stroller, the U.
5. **Hatchwood 23.**
   - About 38 m along the east gallery to the shelf at (0.54, 31.4). Reserve R1 is at (13, 30.5).
6. **Toilet.**
   - Today: none; the family has to ask the crew.
   - **[P]** Ride the lift to the Loop family hub, 5 m from the doors.
7. **Snack.**
   - **[P]** The Loop terrace is next to the hub, with the hub of the wheel at eye level about 14 m away.
8. **Pay.**
   - Today: there are no tills.
   - **[P]** Pay at the Loop family till, or at the ground family lane at x 13–19 and then follow the front wall west to the door. This needs Snack Express moved up first.
9. **Exit.**
   - **[P]** Use the east door leaf, with carts on the west leaf, then the sidewalk back to the car.

## 7. References [C]

- Toys "R" Us Times Square flagship: 110,000 sq ft, opened 17 November 2001, a signature indoor Ferris wheel. https://en.wikipedia.org/wiki/Toys_%22R%22_Us#Flagship_store_in_Times_Square
- Hamleys Regent Street: seven floors, 54,000 sq ft, a different category on each floor. https://en.wikipedia.org/wiki/Hamleys
- FAO Schwarz Beijing: 30,000 sq ft on two floors, clock tower, *Big* piano. https://en.wikipedia.org/wiki/FAO_Schwarz
- Nickelodeon Universe: indoor amusement parks inside Mall of America and American Dream. https://en.wikipedia.org/wiki/Nickelodeon_Universe
- Guggenheim: six-story helical ramp, elevator up and ramp down, a separate steeper egress ramp. https://en.wikipedia.org/wiki/Solomon_R._Guggenheim_Museum
- Inclined moving walkways move shopping carts and baby carriages between store floors (IKEA, Costco and Tesco Aberystwyth's criss-cross of six). Their carts have wheels that lock into the tread. https://en.wikipedia.org/wiki/Moving_walkway#Inclined_moving_walkways
- Ramp limits for the US (1:12, 30 ft run) and the UK (1:12): https://en.wikipedia.org/wiki/Wheelchair_ramp
- Not fetched and to verify: the ADA 2010 clauses in §2, the 12° limit on inclined walkways (EN 115) and lift car sizes (EN 81-70).

## 8. Outstanding questions

1. Is the ramp scenery (the U) or an accessible route (Route B)? I recommend the U plus lift L-B, with Route B only if the owner wants a compliant ramp.
2. Should the race clock assume the lift, the U, or both?
3. Where do cars enter the lot? The parapets are unbroken.
4. Are the service windows a permitted cart bypass, or must every handoff go through the centre doors?
5. Can Snack Express move to the Loop, and can the family hub take level 1 shopfront windows?
6. Does Route B's three-deck stack, or the U's 37 % inner curve, pass a visual check at cart height?
7. Should the "CREW • RESTROOMS" sign become "CREW ONLY" until public toilets exist?

## 9. Screenshots worth keeping (≤ 3)

- `?shot=gate` shows the Bolt Crew V, Ollo, Alpine Express and the wheel. This is the zone every route and L-B have to thread.
- `?shot=lot` shows the single door, Pickup 03 and 06, and the centre walk crossing the drive aisle.
- `?shot=overview` shows the directory with "Change ramps at the rear", which needs updating for Route B.

Not committed. Reproduce with `?shot=gate`, `?shot=lot` and `?shot=overview`.

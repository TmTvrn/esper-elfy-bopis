# Staff logistics review: Wonder Wheel Display Lab

Reviewer: Claude (staff logistics), base `7cace75`, branch `claude/wonder-review`. Paths are relative to `art-source/shelf-atlas/display-lab/floor/` unless they start at the repo root. Coordinates are meters `(x, z)` with y = 5.4 × level. **Verified** means I read it in code or saw it in a render. **Proposal** means it is my design suggestion. **Judgement** means the figure is a rule of thumb and not from a fetched source.

Fetched references:
- [Pallet (Wikipedia)](https://en.wikipedia.org/wiki/Pallet): a GMA 48×40 pallet is 1219 × 1016 mm.
- [Pallet jack (Wikipedia)](https://en.wikipedia.org/wiki/Pallet_jack): forks are 910, 1070 or 1220 mm long. The outer fork width is 510 or 690 mm. The forks lift to at least 190 mm. The article gives no turning radius.
- [Wheelchair ramp (Wikipedia)](https://en.wikipedia.org/wiki/Wheelchair_ramp): the ADA maximum slope is 1:12 (8.33%). The longest ADA run between landings is 9.14 m.
- [Loading dock (Wikipedia)](https://en.wikipedia.org/wiki/Loading_dock): a common North American dock height is 120–130 cm. The article gives no apron depth.

## 0. Site facts the review relies on (verified)

| Element | Where | Ref |
|---|---|---|
| Store shell, 3 levels | x −30…30, z 0…46. The entrance is at z = 0. | `hall.js:196-258`, `plan.js:101-107` |
| Only customer entrance | Center doors, x ±2.15 at z = 0 (4.3 m clear) | `plan.js:101-103` |
| Crew/freight wing | x −50…−30, z 0…46, **ground floor only** (roof at y 5.0) | `staff.js:52-57` |
| Store↔wing openings | x = −30. **Front** opening z 3–6.4 ("CREW • RESTROOMS / ‹ PICKUP ROOM"). **Rear** opening z 39–42.4 ("SHIPPING • DOCK"). Both are 3.4 m wide with no door leaf. | `hall.js:208-217`, `plan.js:106` |
| Wing → sales floor upstairs | None. The x = −30 wall is solid on levels 1 and 2. | `hall.js:257`, `plan.js:107` |
| Level links | Two straight ramps only: x = ±9.15, 3.3 m wide, rising 5.4 m over 20 m (**27%**). There is no lift. | `levels.js:4-22`, `levels.js:28` comment |
| Dock opening | z = 46, x −46…−36.5. The guards at x −45 and −37.5 leave **7.16 m** clear. | `staff.js:56-57,312-323` |
| Truck apron | x −50…−30, z 46…58 (20 × 12 m). Walls close it on the W, E and S sides. **No road in.** | `staff.js:334-343` |
| Truck | Body x −46.1…−34.0, z 49.8…54.2. It is parked **parallel** to the dock face, with its rear doors at x −34 facing the apron wall 4 m away. The bed is ≈1.6 m high and the apron is level with the floor. | `staff.js:311,359-372` |
| Customer lot | Raised terrace x −50…30, z −31…0, with parapets on all three open edges. **No vehicle entry.** | `arrival.js:267-278` |
| Pickup bays | Only 03 (x −6.7) and 06 (x −11) exist, with stalls at z −3.81…−9.89 and posts at z −3.4. The handheld study also uses Bay 04 (`staging/model.js:6`), which is missing in 3D. | `arrival.js:241-257` |

## 1. One order, truck to curb

The practice shift (`pickup.js:39`, `pickup-order.js`) covers only hops 6–9. Hops 1–5 are scenery. I traced the path a real cart or jack would take through the built geometry.

| # | Hop | Coordinates | Ref | Door / crossing / level / lift |
|---|---|---|---|---|
| 1 | Truck arrives | Parcel Express at (−40.05, 52) | `staff.js:359` | **Blocked.** The apron has no road in. The truck cannot reverse up to a door because it sits side-on. |
| 2 | Unload | Rear doors at x −34, z 50.2–53.8. Bed ≈1.6 m above the apron. | `staff.js:361-372` | **No dock leveler or tail-lift.** The bed is 1.6 m above a level apron (a normal dock is 1.2–1.3 m). The pallet must exit at the rear, turn twice in a 4 × 3.8 m pocket, and pass the guard at (−37.5, 47.07) to reach the door span x −46…−36.5. **Fail.** |
| 3 | Dock door | Opening x −46…−36.5 at z 46, outbound pallets at (−48.15, 44) and (−33.11, 44) | `staff.js:312-331` | Door 1 (no leaf, signal posts). The outbound pallet at x −33.11 also sits in the line from the truck's rear. |
| 4 | Receiving | Bench x −32.47…−30.25, z 27.2–35.8. Jack parked at (−31.4, 37.48). | `staff.js:292-309` | Staging aisle between rack C and the bench is 6.22 m. **Pass.** |
| 5 | Back stock | Racks A/B/C at x −47.92/−43.78/−39.64, z 25.9–37.6, beams at y 0.2/1.57/2.94/4.31 | `staff.js:273-290` | The aisles are **2.24 m**, and 1.13 m beside rack A. The beams at 1.57 m and above need a stacker or forklift, because a hand jack lifts only about 190 mm. The pallet props are 1.68 × 2.48 m, which is 1.4–2.4× a GMA pallet. **Fail.** |
| 6a | Replenish, Station | Rear opening (−30, 39–42.4) onto the rear cross aisle (z 40.4–42.7) beside the mineral case (−29.83, 37.29) and Little Inventors | `plan.js:106`, `hall.js:97` | Door 2 (no leaf). **Crosses customer flow** directly into a public aisle. |
| 6b | Replenish, alt route | Freight gate (−34.2, 23.8), 3.34 m clear → cart lane x −34.2 through the **pickup room** → door z 7.016 (2.94 m clear) → locker hall → front opening (−30, 3–6.4) → Station front aisle | `staff.js:74-77,87-90`, `holding.js:19-30,46-77` | Doors 3–5. **Freight passes through order holding.** It shares the 3.3 m locker hall with the washroom doors, then enters the busiest customer aisle. |
| 6c | Replenish, Loop or Attic | From (−30, 41) cross the Station to ramp 0 low end (9.15, 5.36). Climb 20 m at 27% to the Loop. Cross to ramp 1 (−9.15, 26.64). Climb 20 m at 27% to the Attic. | `levels.js:12-17` | **2 level changes, ≈52 m + 40 m of ramp + 18 m of Loop, all through customer space. No lift.** 31 of 47 departments (Loop 17, Attic 14, `anchors.js:11-21`) have no way in for carts or pallets. **Fail.** |
| 7 | Pick (practice) | Start (−16.1, 6.2). Stops at 30 Tumble Yard (−20.4, 6.5) +X → 21 Discovery Lab edge (−25.81, 12.5) → 17 Try Me edge (−19.07, 13.77). | `pickup.js:39`, `pickup-route.js:24-37`, `anchors.js:6-9` | All stops are on the customer floor in the Station west half. The shift starts mid-aisle with a virtual tote. It never collects a cart from the crew wing. |
| 7′ | Pick (race 4472) | Attic shelf (0.54, 31.4). Reserve R1 at (13, 30.5). | `plan.js:16-26`, `stations.js:3-8` | 2 ramp descents back to the Station |
| 8 | Pack | The bag count and label happen **at the Try Me shelf**, not at the packing bench (−36.93, 16.42). | `pickup-order.js:109-114`, `PICKUP.md:9`, `holding.js:209` | The bench and printer exist in holding but the shift never uses them. |
| 9 | Stage | Stage 03 rack x −17.35…−13.65, z 0–2.89, scanned from (−15.5, 4.35). Retrieve at x −14.32. | `plan.js:27,124`, `pickup-route.js:40-41` | Sits on the customer front cross aisle (z 3.31–6.21, `hall.js:96`). Holding (A03, B01) is a static snapshot (`PICKUP.md:46`). |
| 10 | Hand-off | Out the center doors (x ±2.15) → west along the sidewalk (z −0.5…−3.06) → stand at (−6.7, −1.19) facing the gold car at (−6.7, −6.92) | `pickup-route.js:42,50-52`, `arrival.js:210,241-259` | Door 6 is **the customer entrance itself**, so staff walk against inbound shoppers. The path doubles back about 22 m. Once on the sidewalk there is no road to cross, because the stalls nose straight onto it. |

Totals: 6 doorways and 2 pass-throughs of public aisles in the realistic chain. Upstairs stock needs 2 level changes and depends on a lift that does not exist. The practice route itself has 1 door (the entrance), no level change and no lift.

## 2. Tests

### 2a. Loaded pallet jack and cart turning (judgement from the cited dimensions)
A hand jack with 1220 mm forks carrying a 1219 × 1016 pallet is about 2.3 m long with the handle. The model's jack is 1.05 × 2.265 m (`staff.js:306`). Pivoting about the steer wheels, the pallet corner sweeps about 1.55 m and the operator and handle need about 1.2 m behind. A 90° turn into a rack face or a doorway therefore needs **≈2.8 m clear on both legs**. A pivot in place needs about a 3 m circle. This sits inside the brief's 1.6–2 m radius.

| Check | Clear width | Result |
|---|---|---|
| Rack aisles A–B and B–C | 2.24 m | **Fail.** Widen to ≥2.8 m, or ≥3.5 m if a walkie stacker serves the 1.57 m beam (judgement). |
| Aisle west of rack A | 1.13 m | Fail. Use it for walk-only access or close it. |
| Truck rear → dock door | 4 m pocket, 2 turns | **Fail** |
| Dock opening | 7.16 m | Pass |
| Freight gate z 23.8 | 3.34 m | Pass |
| Pickup room cold ↔ dry racks | 4.36 m. Bench ↔ carryout cart 3.20 m. | Pass |
| Pickup room door z 7.016 | 2.94 m | Pass for straight travel |
| Lane → locker hall → x −30 opening (z 3.1–6.4) | 3.3 m × 3.4 m | Marginal pass, but every crew flow shares this junction |
| 27% ramps | n/a | **Fail** for any cart. That is 3.2× the 1:12 limit. |
| Proposed helix, centerline 2π·8.2 = 51.5 m per 5.4 m | 10.5% | Steeper than 1:12. Shoppers can use it, but carts, strollers and wheelchairs need the lift. |

### 2b. Receiving apron and truck reversing
- **Verified:** the apron is 12 m deep and boxed in, and the truck has no way in or out. It parks side-on, and its bed (≈1.6 m) sits above a floor-level threshold (`staff.js:311`).
- **Proposal (judgement):** turn the dock 90° so the truck backs straight in.
  - Truck footprint x −43…−39, z 46.5…58.5, rear at the door.
  - Lower the apron 1.2 m as a truck well (the cited dock height). Alternatively, give the Parcel Express a tail-lift.
  - Open the west apron wall (`staff.js:335-337`, x = −50) onto a service road at x ≈ −56 that runs to the street at z −31.
  - Extend the apron to z ≈ 76 so the yard is about 30 m deep, roughly 2.5× truck length, for a reverse-in from the side road. That leaves room for the truck reversing area Codex mentions.
  - Move the outbound pallet at (−33.11, 44) to (−48.15, 40) so it clears the swing.

### 2c. Crew toilets and break space
- **Verified:** Sun (−47.75, 1.55) and Moon (−43.25, 1.55) are single-WC rooms. Their 1.88 m gates at z = 3.1 open onto the locker hall (`staff.js:59-64,112-144`). That hall opens through a **doorless** 3.4 m gap, signed "CREW • RESTROOMS", to the customer front aisle beside Tumble Yard (`hall.js:208-211`). The render `staff-entry.png` shows the lockers and the washroom hall straight from the sales floor. Customers will read "RESTROOMS" and walk in, so the rooms are **not private**.
- The break room (Comet Café, −45, 10.9) has gates at (−44.55, 6.4) and (−40, 10.15) (`staff.js:65-72`). It is private enough.
- **Fix (proposal):**
  - Put a badge door leaf in the x = −30, z 3–6.4 opening.
  - Rename the sign to "STAFF ONLY • PICKUP ROOM" and drop "RESTROOMS".
  - Put customer toilets by Snack Express, as Codex proposes.
  - No extra crew washroom is needed for a small crew. The fix is the door.

### 2d. Parking, roads and the air shuttle
- **Verified:** there is no employee lot, road, shuttle or lift anywhere (grep for `employee|shuttle|elevator|parking|reversing` returns nothing relevant).
  - The customer lot has rows at z −6.84 and −24.55 with 4 m stall pitch and a 12 m drive aisle (z −9.7…−21.7). A lamp base sits **inside the drive aisle** at z −10.65 (`arrival.js:279-280`).
  - The central walk (x ±2.77, `arrival.js:214`) crosses the drive aisle with no markings.
  - Codex's "rear employee lot" does not exist. Behind the wing (z > 46) is the dock apron.
- **Proposal:**
  - **Employee lot** west of the wing, at x −70…−52 and z −10…40, from the same service road. Add a crew door in the west wall at (−50, 4.7) into the locker hall (`staff.js:54`). Fence it off from the truck yard at z ≈ 42.
  - **Customer lot:** add an entry/exit gap in the street parapet (`arrival.js:268`) at x 10…18. Move the lamp at (−4, −10.65) into the stall row at z −6.84.
  - **Crosswalks:** stripe the crossing where the central walk crosses the drive aisle (z −9.7 and −21.7), not at the doors. The doors open straight onto the sidewalk.
  - **Air shuttle:** put the stop at the street end of the central walk (0, −33). Cover the walk from there to the doors (31 m). This keeps it about 50 m from the truck yard and the employee lot on the −X side. An east-side alternative is beside Starfall Pass at x ≈ 34, z −20, but it would need a new deck because the cliffs and falls occupy that area (`arrival.js:290-327`).

### 2e. Carts
- **Verified:** the only cart is the carryout cart in holding (−32.13, 16.25) (`holding.js:265-286`). The only jack is at (−31.4, 37.48).
  - The pick tote is a camera prop (`pickup-props.js:118-200`).
  - There are no shopper carts, no corrals and no "recesses off the spine".
- **Proposal:**
  - **Picking-cart park** in holding at x −39.9…−36.5, z 21.2…23.6. That holds 3 nested carts of 1.24 × 0.91 m. It stays clear of the dispatch gate at z 18.6–21 and the bench.
  - **Shopper corral** inside the front windows at x 3…7, z 0.2…1.6. This needs the Display Lab collision check.
- **Cart route that avoids the helix (proposal):** a **back-of-house goods lift**.
  - Shaft at x −33.4…−30.2, z 40.2…43.0 inside the wing. It opens west at ground level beside receiving, and east through x = −30 at z 40.3–42.5 on Loop and Attic, landing directly on the rear cross aisle (z 40.42–42.7, `hall.js:97`).
  - Car about 2.0 × 2.7 m inside, enough for a jack, a GMA pallet and an operator (judgement).
  - Conflicts to resolve:
    - Ground: the rear opening and the outbound pallet (−33.11, 44).
    - Loop: Abyss Club (z 32.9–44.9) must shrink to z 32.9–39.6.
    - Attic: Palace Charms (z 38.2–44.8) must move.
  - From the lift (−30, 41.4) to Reserve R1 (13, 30.5) is about 45 m of level walking, against about 110 m and two 27% ramps today.

## 3. Codex's proposals (`origin/codex/wonder-review:coordination/floor.md`, `README.md`)

| Proposal | Status | Fix |
|---|---|---|
| Practice route 30 → 21 → 17 → Stage 03 → center doors → Bay 03 | **Verified** in `pickup-route.js` and `plan.js:27-29` | Keep it for practice. Label it as a training simplification: packing happens at the shelf, and staff exit through the customer doors. |
| "Stripe a crossing at the doors" | Misplaced | No road separates the doors from Bay 03 (`arrival.js:210`). Stripe the central walk where it crosses the drive aisle (z −9.7/−21.7). Optionally add a staff lane on the sidewalk at z −0.5…−1.5. |
| Bulk freight in −X wing, rear receiving → pallet stock → packing | Matches layout, but the route is broken | Packing (−36.93, 16.42) is reached **through the pickup room**. Send freight to the Station via the rear opening and upstairs via the goods lift. Make the freight gate (−34.2, 23.8) a badge door so holding stops being a corridor. |
| Rear crew opening for replenishment, front one by Tumble Yard for holding | Verified openings, z 39–42.4 and 3–6.4 | Add door leaves to both. Replenishment through the rear opening still enters a public aisle, so it needs a before-open window or a marked staff route (judgement). |
| "Existing crew washrooms stay private" | **False today** | They open onto a doorless hall signed "RESTROOMS" (§2c). Add a door and change the sign. |
| Extend receiving apron and washrooms from a loaded-cart turning test | Apron: agree. Washrooms: not needed. | See §2a and §2b. The test fails at the racks, the truck pocket and the ramps, not at the washrooms. |
| Through-car lift beside the helix opening for carts | Agree for shoppers, strollers and wheelchairs | The lift is **mandatory** because 10.5% is steeper than 1:12. Staff freight should use the back-of-house lift instead of crossing the atrium. |
| Helix at (0, 16), r 8.2, w 3.2 | Fits the upstairs opening (outer r 9.8 → z 6.2–25.8). **Collides at ground level.** | The Wonder Wheel solid x ±5.65, z 17.5–22.5 (`plan.js:117`) reaches r = 8.6, and Ollo at (−2.86, 8.42) sits at r = 8.1. Both are inside the 6.6–9.8 band. Start the helix at the Loop, or move Ollo and the wheel base. |
| Covered walk vs elevated air shuttle, "away from rear employee lot and truck reversing" | Neither the lot nor the yard exists | Place them as in §2d. Put the employee lot and truck yard on the −X service road and the shuttle at the street end of the central walk. |
| Gold car at Bay 03 visible from Stage 03 | Plausible through the front windows. Stage solid (−17.35…−13.65) and post (−7.86, −3.4). | Not render-checked. Shoot `?shot=pickup` after any window change. |
| Separate nearby / parked check-ins | Matches `staging/model.js:8` | Add Bay 04 for Moro's van (oversize, low space) in `arrival.js:241`. Only 03 and 06 exist. |

**Main structural fix (proposal):** a curbside door from holding.
- Open a 2.4 m door in the wing's front wall (`staff.js:55`) at x −33.6…−31.2, z = 0. This keeps it clear of the lockers (x ≤ −35.94) and the plant (−35.17, 1.04).
- Move the "PICKUP COUNTER" plate (`holding.js:33-35`) off that spot.
- Move pickup bays 01–06 to the stalls in front of the wing (x −46…−30, z −3.8…−9.9), where customer cars park now (`arrival.js:261`).
- The existing "↑ CURBSIDE" sign at the holding door (`holding.js:78`) already points along this straight lane, matching PICKUP.md's "straight lane to curbside".
- Staff would then never use the customer doors.

## 4. Outstanding questions
1. Should the practice shift start at the holding room, with the cart collected at the picking rack (−31.37, 9.32), and finish via the bench and holding? Or does the front-window Stage 03 stay canonical?
2. Which vehicle is the Parcel Express: a rigid truck (≈12 m) or a van? Does it need a dock well or a tail-lift? This decides the apron depth.
3. Is upstairs replenishment done before opening (ramps acceptable for staff on foot) or during trading (lift required)?
4. Do the pallet props get rescaled to 1219 × 1016? The current 1.68 × 2.48 m pallets distort every turning check.
5. Should Bay 04 or oversize carryout be modeled, given that holding already labels X01 (`holding.js:203-205`)?
6. Can Loop Abyss Club and Attic Palace Charms give up about 3 m at z 40–43 for a goods-lift landing?

## Screenshots worth keeping (≤3)
These are not committed because they show private Display Lab art. Reproduce them with `?shot=dock`, a walk to the crew wall at x −30, z 4.7, and `?shot=lot`.
- `staff-dock.png`: truck parked side-on to the dock inside a closed apron.
- `staff-entry.png`: the doorless "CREW • RESTROOMS" opening seen from the sales floor.
- `staff-lot.png`: the forecourt with Bays 03 and 06 beside the only entrance.

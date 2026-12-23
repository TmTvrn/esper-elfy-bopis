# Spring Arcade · the busy hour

**Operate the six main cars as one dispatch system.** Send the call from the shop, station or audience seat. Announce a court, a boarding time and the accessible route. Give the same information in print and in person. With 309 requests in the test hour, the 95th percentile delay falls from 2,983 s with local queues to 119 s when dispatch can choose another court. Timing the walk to the landing then cuts its peak line from five parties to two. Neither improvement comes free. Guests have to accept a longer walk or wait in place, and every origin needs a staffed fallback.

These are proposals for Steven under [decision 15](../../coordination/refactor/README.md), addressing the [guest](../../docs/plans/park/claude-floorplan-review/guest.md) and [operations](../../docs/plans/park/claude-floorplan-review/operations.md) reviews. Counts below are operating targets. A massing reservation alone does not establish a usable fixture, a safe door or code compliance.

## Admission and everyday care

Use **3,600 visits in ten hours**, with 450 entrants/h sustained through the busiest two hours, mean stay two hours and three people per party. Cap simultaneous guest admissions at **900** including diners and audiences, checking entries against exits. Add 162 overlapping crew and visitors from the [shift study](../../docs/plans/park/astra-floorplan/service.md). This gives 1,062 people to plan for before any stricter area or assembly load. Keep the train and all ordinary lifts out of emergency capacity.

| Allocation | Reason and operating limit |
|---|---|
| Two full wet stacks, NW and SE, each on all three decks | Per room plan five general WCs, one accessible WC, a separate family WC, four basins, water, nursing, change and cleaning. Across six rooms that gives 30 general, six accessible, six family and 24 basins. At 0.4 visits/guest-hour and three minutes each, average use is 18 cubicles. Test pulses and uneven deck loads separately. Bring the Pond pearl trail through privacy returns. |
| 96 commons seats | Eight recessed four-place benches per deck serve about one guest in ten. Keep companion room and a clear turn, especially near the quiet rooms and water. DIN, audience seats and refuges remain separate. |
| HELP and reunion | 60 guest lockers serve a fifth of 300 parties. Separate 12 parcel holds cover three four-order batches. Staff every north court for reunion. Show first aid, lost guests, accessible hire, AEDs, fire points and quiet rooms on each map. Escalate a missing child to the duty lead immediately. |
| 60 carts in circulation | Assume one party in five. Allow 12 issue and 12 return places by the entrance and paid exit, two parking places per court per deck and the remainder at shop doors or in use. Redistribute empties off peak. Stop issue on a full return corral. Never require a visitor to leave a mobility aid. |
| 30 booked guest spaces | At two hours each these admit only 15 of 150 peak parties per hour. Secure transit, drop-off, walk and air capacity for the remaining 135 or cut admissions. A park circulation train cannot supply this external capacity. At 42 crew spaces, up to 120 staff need another way in. |

## Replay

Run `python3 -B -m plan.service_simulation` from `park/` against [layout.json](../data/layout.json) to regenerate the tables. The script verifies shaft alignment and counts the drawn benches, stalls, queues, tills, tables, Grin rows and OPS racks. It checks TREE holding area and sweeps the cart route below. They use whole seconds. **Delay triples are mean / nearest-rank p95 / maximum**, including reserved time and extra walking after the call. Family, stocker and till clocks instead give request / start / finish from second zero. In the till pools each cell gives parties · delay triple · peak waiting. Negative times warm up public and freight dispatch for ten minutes. Count requests in [0,3600), projecting their starts beyond the hour. Count till arrivals separately in that window. Fewer till arrivals in a failed run can mean guests are still upstairs.

<!-- replay -->

### Lift dispatch

| Case | Main calls | Main delay | Midway down | Grin pair | Landing peak | Midway held | Grin held | Late groups |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Local | 309 | 1236/2983/3109 | 1757/2875/2983 | 24/52/52 | 57 | 0 | 0 | 30 |
| Pooled | 309 | 65/119/141 | 77/120/124 | 24/52/52 | 5 | 0 | 0 | 0 |
| Timed | 309 | 65/119/141 | 77/120/124 | 24/52/52 | 2 | 7 | 2 | 0 |
| W1 off | 309 | 103/166/205 | 98/158/184 | 24/52/52 | 2 | 10 | 2 | 0 |
| G1 off | 309 | 65/119/141 | 77/120/124 | 102/197/197 | 2 | 7 | 3 | 0 |
| West shut + still | 310 | 704/1048/1114 | 663/1012/1060 | 24/52/52 | 2 | 20 | 2 | 56 |
| West shut + still, limited | 206 | 69/144/203 | 92/161/161 | 24/52/52 | 2 | 8 | 2 | 0 |
| 35 s | 309 | 89/147/170 | 92/139/158 | 28/62/62 | 2 | 9 | 2 | 0 |
| Surge | 375 | 211/306/332 | 202/291/309 | 202/348/353 | 2 | 10 | 9 | 57 |
| Surge, G1 off, 35 s | 375 | 590/954/1030 | 565/938/945 | 3682/6068/6434 | 2 | 20 | 45 | 113 |

### Thirty background patterns

| Case | Best p95 | Lower median p95 | Worst p95 | Landing peak | Runs with late groups |
| --- | --- | --- | --- | --- | --- |
| Timed | 109 | 123 | 134 | 2 | 0 |
| W1 off | 153 | 182 | 258 | 2 | 23 |
| W1 off, limited | 97 | 117 | 128 | 2 | 0 |
| West shut + still, limited | 132 | 148 | 192 | 2 | 5 |
| West shut + still, limited, early | 139 | 147 | 190 | 2 | 0 |

### Family clock

| Case | Station → Loop | Loop → Attic | Attic → Station | Till |
| --- | --- | --- | --- | --- |
| Local | E 245/989/1019 | W 1278/1308/1338 | W 1633/1633/1693 | 1736/1736/1916 |
| Pooled | N 245/320/350 | W 609/612/642 | W 937/973/1033 | 1076/1093/1273 |
| Timed | N 245/320/350 | W 609/612/642 | W 937/973/1033 | 1076/1093/1273 |
| W1 off | E 245/329/359 | W 618/692/722 | N 1017/1149/1209 | 1304/1304/1484 |
| G1 off | N 245/320/350 | W 609/612/642 | W 937/973/1033 | 1076/1093/1273 |
| West shut + still | N 245/574/604 | E 928/1364/1394 | N 1754/2517/2577 | 2672/2672/2852 |
| West shut + still, limited | E 245/352/382 | N 706/706/736 | N 1096/1200/1260 | 1355/1355/1535 |
| 35 s | W 245/335/370 | N 629/698/733 | N 1028/1152/1222 | 1317/1317/1497 |
| Surge | N 245/372/402 | N 661/748/778 | E 1073/1293/1353 | 1435/1435/1615 |
| Surge, G1 off, 35 s | W 245/470/505 | E 764/1058/1093 | E 1388/1933/2003 | 2085/2085/2265 |

### Tills

| Case | Hosted | Self |
| --- | --- | --- |
| Local | 87 · 33/86/86 · 6 | 115 · 1/13/27 · 2 |
| Pooled | 87 · 33/86/86 · 6 | 144 · 10/54/75 · 6 |
| Timed | 87 · 33/86/86 · 6 | 144 · 10/54/75 · 6 |
| Timed, 5+4, +25% | 87 · 76/204/204 · 7 | 144 · 25/89/111 · 7 |
| Timed, 6+3, +25% | 87 · 50/118/130 · 6 | 144 · 66/147/184 · 9 |
| W1 off | 87 · 33/86/86 · 6 | 144 · 6/30/36 · 3 |
| G1 off | 87 · 22/85/85 · 4 | 144 · 10/54/75 · 6 |
| West shut + still | 87 · 36/90/133 · 7 | 129 · 3/16/25 · 3 |
| West shut + still, limited | 54 · 27/88/103 · 6 | 114 · 5/30/55 · 4 |
| 35 s | 87 · 32/89/91 · 6 | 144 · 6/29/52 · 4 |
| Surge | 87 · 0/0/0 · 0 | 144 · 8/36/53 · 5 |
| Surge, G1 off, 35 s | 50 · 0/0/0 · 0 | 134 · 7/33/63 · 5 |

### Freight

| OPS service | Calls | Work | Delay | Stocker out | Stocker back |
| --- | --- | --- | --- | --- | --- |
| 2 active · 12 fills/h | 36 | 22% | 7/80/80 | 110/110/150 | 540/540/580 |
| 1 active · 12 fills/h | 36 | 53% | 32/160/160 | 110/180/220 | 610/610/650 |
| 2 active · 24 fills/h | 60 | 36% | 11/60/80 | 110/110/150 | 540/540/580 |
| 1 active · 24 fills/h | 60 | 88% | 55/150/220 | 110/140/180 | 570/610/650 |

### Order preparation

| Source | Drive-up | HELP | Through pack | Last pack vs hour |
| --- | --- | --- | --- | --- |
| OPS | 24 | 8 | 252/252/252 | 139 |
| OPS surge | 36 | 12 | 604/927/957 | 882 |
| Floor sensitivity | 24 | 8 | 810/1020/1020 | 907 |

### Prepacked curbside

| Spacing / minimum dwell / crew / bays | Cars | Holding peak | Bay to pull | Arrival to handoff |
| --- | --- | --- | --- | --- |
| 150 / 300 / 3 / 8 | 24 | 0 | 0/0/0 | 123/123/123 |
| 0 / 300 / 4 / 8 | 8 | 0 | 76/153/153 | 200/276/276 |
| 50 / 300 / 3 / 8 | 72 | 0 | 34/66/69 | 158/189/192 |
| 50 / 300 / 4 / 8 | 72 | 0 | 0/0/0 | 123/123/123 |
| 50 / 480 / 4 / 8 | 72 | 12 | 0/0/0 | 443/763/763 |
| 50 / 480 / 4 / 12 | 72 | 0 | 0/0/0 | 123/123/123 |

### Freight berths

| Hour at the dock | Loads | Wait at the gate, mean/longest | Trucks waiting at once | Loads that found their berth taken | Cold load out of the cold | After the hour |
| --- | --- | --- | --- | --- | --- | --- |
| Booked loads, three crews | 16 | 0/1 min | 1 | 0 | 6 min | 0 min |
| Oversize 20 min and rejected pallet 15 min together, three crews | 18 | 5/13 min | 4 | 8 | 6 min | 6 min |
| The same with two crews | 18 | 13/30 min | 7 | 9 | 6 min | 28 min |
| The same with three crews, oversize berth shut | 18 | 9/28 min | 6 | 10 | 6 min | 16 min |

### Cargo interlock with late trains

| Grant rule / trains | Requests | Cycles inside lock | Wait |
| --- | --- | --- | --- |
| timetable / on time | 30 | 0 | 62/149/215 |
| timetable / 30% late | 30 | 10 | 62/149/215 |
| timetable / 30% late + 240 s stall | 30 | 14 | 62/149/215 |
| timetable / on time + 300 s position loss | 30 | 0 | 62/149/215 |
| event / on time | 30 | 0 | 62/149/215 |
| event / 30% late | 30 | 0 | 62/149/154 |
| event / 30% late + 240 s stall | 30 | 0 | 127/330/403 |
| event / on time + 300 s position loss | 30 | 0 | 167/475/541 |

### West service spine

| Runner / stock trips per hour | Passes | Head-on meetings | Wait |
| --- | --- | --- | --- |
| 24 / 12 | 72 | 26 | 6/27/31 |
| 24 / 24 | 96 | 39 | 7/28/31 |
| 72 / 24 | 192 | 104 | 10/30/31 |

<!-- replay -->

## How to read the lift test

- Each W, E and N bank has two single-party cars serving 0, +6 and +12. A separate pair at Grin serves 0, +1.5 and +6. Allow **30 s per adjacent stop**, including boarding, also charged for empty repositioning. A two-floor ride consumes 60 s. Calls commit in time order to the earliest reachable car, with no overtaking or shared rides. Assume each party fits with its cart. Mock up clear door, turn and companion space before fixing car sizes.
- Use seed 15 for the clock and repeat with seeds 1–30 for the sensitivity table. Start 120 ordinary trips/h, one at a seeded random second in each 30 s period, evenly likely across courts and all six directed floor pairs. Add train and show demand on top. These are independent loads for stress, including repeat visits and visitors already inside. Till demand deliberately exceeds the 150 new parties/h. This is a queue experiment, with no attempt to force each customer through every activity.
- Keep the [two-train study](../../docs/plans/park/astra-floorplan/transit.md) at 163 s intervals including **150, 313 and 476 s**. A full RAIL unload gives 12 groups of three. Allow 12 s off, then 35 m to the east bank for three groups, alternating Loop and Attic. Two go directly to the tills after 65 m and seven stay local. Surge sends six upstairs instead. TREE needs gated waiting for at least 36 × 1.2 = 43.2 m² outside the edge and through strip. Admit after unloading. Test one-set service, loaded carts, longer dwells and actual gallery clearance before promising headways.
- Every ten minutes starting at 150 s release 28 at Midway (ten parties) and 32 at Grin (eleven), spaced four seconds per party at each outlet. Each audience has inbound calls seven minutes before release at nine-second intervals. Mark a group late if fewer than 120 s remain on arrival for seating and show. Keep the scheduled outbound wave even on failure to expose overload. Late counts and overlapping holds therefore indicate an impossible programme. Stop seating the next cohort until the first has left.
- Midway uses east or north up and starts at east going down. Grin assumes seven ambulatory parties choose the short stair to Station, about 64%. The four others ride, one arriving from Loop and three from Station. All four ride back to Station. Surge puts all eleven on lifts. The stair preference is unmeasured and is never a condition of admission.
- Nominal pace is 0.9 m/s. Allow 12 m from each show to its bank and 30/57/66/80 m from W/E/N/Grin to checkout. Use 35 s on the short stair plus 80 m to tills. A change of court adds a 48 m allowance. These are approach budgets for the massing, subject to routing with walls, companions and counterflow. Timed dispatch holds visitors at source until they can reach the landing ten seconds early. Peak held counts are simultaneous parties still at the show. Each bank has two waiting cells per level. Projected arrivals assume calls are kept. Rebook missed calls and pause admissions if a safe wait is unavailable. Keep emergency releases immediate.
- **Failure action.** A single west or Grin car out still fits the landing allowance with timing. Losing just one west car gives late audiences in 23 of 30 ordinary demand patterns. Use the limited programme even then. Closing the west bank and its approach sends west calls another 45 m toward north and slows walking to 0.7 m/s as a reduced-motion sensitivity. The full programme fails. Halve show frequency and prebook upper trips so one party transfers from each RAIL arrival in this test. Keep the 120 ordinary trips and protect accessible calls. With both west cars down, this still misses seating time in five of 30 runs. Call incoming audiences nine minutes before release in this case. The early test has zero late runs across the same patterns. Delay new reservations or throttle entry instead of directing anyone to stairs. A second stress combines 35 s legs, surge and one Grin car off. Suspend that programme.
- The family starts inside the door at 0.7 m/s, walks 45 m via Pond, spends three minutes there, requests Loop, takes 55 m plus three minutes for the bright bypass and a stop, rides to Attic, spends 38 m and four minutes browsing and returns to pay. This partial visit excludes parking, full meals and extended play. The first ten minutes include the lift up, the first stocker return and multiple curbside handoffs. The clock continues through payment.

## Late trains and the west spine

Claude's operations pass (blockout review, ops-light seat) replayed two risks the colour study left as prose. The third came with the redesign.

- **Grant cargo cycles from the train, never from the clock.** The `grant()` rule in [the rail check](../plan/checks/rail_and_dining_clearance.py) reads the timetable. It passes on time, but when 30% of departures run 5–90 s late it starts **10 of 30** cycles while a train is inside the 6 m buffer, and 14 with one 240 s stall. With lost train position it keeps granting blind. The event rule starts a 45 s cycle only after positive clearance of the last train, and only if the cycle ends before the departed train reaches the buffer. It produced no cycle inside the lock in any case. Because the lock closes 68.5 s after departure, a cycle that starts before the train leaves RAIL always finishes first, so the rule never needs to hold a train. The cost is waiting: the p95 rises to 330 s with a stall and 475 s after five minutes without position. Queue cargo, never the train. Keep envelope.py's assertion as the scheduled-case check and treat this table as the operating rule.
- **The DUG–OPS strip takes one cart.** The swept route in `check_layout()` is 1.8 m wide and 31 m long. With 24 runner and 12 stock round trips an hour, 26 of 72 passes meet a cart coming the other way. At the 72/h curbside surge, 104 of 192 passes do. Each meeting costs up to 31 s of reversing or waiting, and a loaded trolley cannot back out safely. Widen the strip to 3.6 m, add a passing bay at its corner (−58, 42), or run it one way with the return through CRW0. The Grin rear crossover (BACK, 4 m clear) can pass two carts and is not the limit, but keep performer escorts off it during the dock's waste runs.

- **An oversize truck and a refused pallet at the same minute.** Four separate berths (cold, dry, oversize, returns) take sixteen booked loads an hour almost without waiting when three crews unload. If a 20-minute oversize load and a 15-minute refusal arrive together, the longest wait at the gate is 13 minutes and four trucks stand in the yard. With two crews it is 30 minutes and seven trucks, and the last leaves 28 minutes after the hour. So roster three receiving crews for the busy hour, keep the returns berth free for refusals and book no dry load in the quarter hour after an oversize slot. A cold load stays shut in its truck until berth and crew are both free, so it spends six minutes out of the cold in every case. The crew brings the empty cages back within the unloading time.

## Checkout and dispatch

Keep **six hosted and four self** positions. Hosted Grin baskets take 105 s and a large family takes 180. Midway and train baskets take 45 s self. Every minute add a basket cycling large hosted, medium self, small self, medium hosted, small self, small self. Medium self takes 135 s then monopolizes the sole assistant for 40 s, blocking that terminal until complete. The slow test adds 25% to payment times. Allow two waiting carts per open lane. Losing one slow self lane leaves nine parties for six places. Call excess by number from existing seated or shopping areas and suspend the next pulse if those areas are full. Keep the paid exit, no-purchase path, off-axis quick counter and corral clear. A count cannot prove swept turns.

**Pick from OPS.** Accept only verified uncommitted dry reserve. The shelf and checkout ledger is a game abstraction. Keep singletons without reserve, chilled and frozen lines without backup and host-only kitchen items unavailable online. Offer a verified substitution or cancellation. Retain zoned Reserve addresses across ten banks. At 150 buying parties × 1.5 units plus 32 orders × two, 289 units/h would consume even all 690 nominal units in under 2.4 hours. Plan continuous receiving, count by SKU and stop selling absent stock. A larger dock alone does not close this gap.

- The [review](../../docs/plans/park/claude-floorplan-review/operations.md) proposed 31 m each way. Sweep a 1.8 m wide strip at Station from DUG (−58, 23) to (−58, 42), then east to OPS (−46, 42). Moving the crew lift west clears this 31 m route. Moving the racks west 1 m opens a 2.17 m gap to the second cart lift. Check the turn at x −45.25 and both west doors against solid boxes. Park outside the rack aisles and allow another 20 m on foot at 1 m/s. Recheck wall openings and turns with a loaded trolley. Two 30 s line picks and a 90 s pack bring a dry order to **232 s**. Four pickers begin from empty, with one shared packer. Compare a floor sensitivity of 510 s before pack based on the prior ten-minute route. The packer caps steady output at 40/h. At 48/h open another staffed bench or cap slots. Last pack is seconds past hour end.
- Of 32 hourly orders, dispatch eight prepaid walk-ins to HELP in two four-order batches through the Underway. Verify identity, release a sealed parcel and clear its hold. Use the same quota for tagged upstairs purchases. Offer the five-minute errand only after a ready notice. Hold late orders separately. Return cancellations to quarantine for inspection before release.
- Test **eight numbered bays, four holding places** and 12 carts. Independent curb runs begin with packed inventory. Spacing zero sends eight cars together. With four runners the last handoff completes at 276 s. At Stage 03 verify Bay 03, pull for 20 s, check for 15, walk 28 s, hand off for 60 and return covered in 30. Clock any future cold line from pull through handoff (123 s) and reject a broken seal or failed temperature. Separate ambient, chilled, frozen, exception and return positions. Keep both runner paths clear of the crew stair. Three runners can drift behind at 72/h. Bring in a fourth and throttle bookings before the four holding spots fill. Eight-minute dwell exceeds the holding limit even with relief.
- Keep 182 personal lockers plus 16 costume places. Check accessible handles and stagger changing. Preserve showers, charging, laundry, briefing and quiet rest with vibration isolation over dispatch. Nine active pickup posts cover four pickers, one packer, three runners and a lead. Fund relief for the fourth runner. The shift study's 96 active people require a separate break and relief roster.

## Cart, kitchen and building routes

The two FL-OPS cars share a lobby. Each transfer takes 40 s with the same empty-return rules. Send 12 stock carts/h, two HELP batches and four escorted performer trips, then return after 390/320/360 s respectively. Times include remote service as an allowance. For the stocker, allow two 110 s tunnel and hatch approaches, two 40 s remote lift transfers and 90 s opening the case and refilling. The first cart calls at 110 s. Work is loaded and empty seconds charged to requests divided by available car-seconds. Either identical car may fail. Defer extra refills in the single-car surge. Remote car contention, trolley collisions and sanitation turnaround need separate trials.

| Review concern | Operating instruction and detail to verify |
|---|---|
| Open freight doors and visible performers | Use screened recessed staging beside each landing. Park behind the hatch, show the final case opening and return empties by the same route. Take Mab through the west backstage route. Keep a level Grin door behind the wing. Escort Midway via the Underway and SE service vestibule, away from the toddler and train crowd. |
| Dock, dirty returns and power | Keep cold, dry, oversize and returns berths separate. Scan, inspect and quarantine rejects before unpacking. At 16 loads/h × 8.25 min, four interchangeable berths would run at 55%. Check individual streams. A 20 min oversize and 15 min rejected load arriving together require separate crews, barriers and holding. Bale cardboard separately. Seal waste for the dedicated apron compactor, clear of power, clean stock and DUG. Inhibit aerial drops on train approach, occupied apron or loss of position. |
| Food and tray return | Use the screened L4 service connection for clean transfer and a separate dirty return to scullery. Keep the waste door away from CAFE prep. Send sealed waste by dirty service to the apron. Reject any transfer across the guest aisle. Require zero-suffering sourcing, allergen separation, handwash and safe hot/cold holding for public and free crew meals. |
| Capacity and sound | 120 diners/h × 35 min needs 70 of 72 seats, leaving little surge capacity. At 50 min the theoretical maximum is 86/h. Recess the queue and verify clear dining aisles. Two 45 s finishers cover 144 meals/h, one cannot. Feed 64 crew/h at 25 min in 32 seats. Enclose Loop quiet space away from the canyon, isolate the upper garden floor and keep grease exhaust outside it. Test noise, odour and vibration in operation. |
| Pinches, care and choice | Keep the 6 m hub clear. Target 4.1 m minimum where two carts pass a stopped party, checking the north stair, DIN and behind PL-N. Route faster hover carts along the through path at walking speed near doors. Recess stalls before the scare and slime, at collectors and quiet rooms. Integrate wheelchair and companion seats in Grin before any moving effect. Maintain the bright bypass. Give every court a distinct name, glyph and compass. Mark facing direction at each spiral exit even with motion off. |
| Emergency movement | Check each exit width, step-free refuge and protected discharge, especially NW to outside, dock personnel doors, a second way out of the north tunnel and loss of one stair. Keep the south fire lane clear of aircraft, posts and queues. Require an assisted evacuation plan and communications for both upper decks. No evacuation lift is assumed. |
| Plant | Protect quadrant risers, southern roof plant, dedicated grease exhaust, sprinkler valve and pump space, smoke extraction and show control. Isolate clear water, lagoon and goo filtration. Keep the north train envelope free. Engineering and operating approvals remain open. |

The [guide](../../docs/plans/park/theme-park-visual-design.md) asks for a believable shift as well as a readable visit. Test each of these transfers with doors, furniture, noisy crowds and a stopped train before promising a throughput or signing off an accessible route.

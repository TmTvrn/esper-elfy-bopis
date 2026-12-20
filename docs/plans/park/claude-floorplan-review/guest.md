# Guest experience · independent review of the Spring Arcade (Astra R2, a7f16655)

Seat: guest. Diagram: [guest.svg](guest.svg). Tags: **[Plan]** = a defect in this document's geometry or data; **[3D]** = test during blockout.

Method. I re-ran `routes.py` and `peak.py` from a copy of the folder. Both reproduce `routes.json` and `peak.md` byte for byte. I then used the same `Grid` router (0.25 m lattice, 0.9 m half-width, commons only, department edges as thresholds) for new trips, ran a connectivity test at wider half-widths to find pinches, and made a patched `peak.py` with the lift leg as a variable (`guest-run/peakleg.py`). All metres below come from that router unless I say "scaled".

## 1. Verdict: not ready

The plan is well instrumented and honest about what it has not tested. The geometry still fails a first-time family on three counts before any art is involved. (1) Every cart, stroller, wheelchair and hover cart has to use three single-party lifts or one 2.6 m spiral to reach two of the three retail decks. (2) The whole building has one washroom stack, and that stack reserves no general toilets. (3) The busiest guest pocket on every deck is shared with a freight-lift door. These problems change footprints, so fix them before 3D. Everything else can be tested in blockout.

## 2. Preserve

- **One central landmark plus three lift courts at fixed compass points.** This is hub-and-spoke orientation (§2). The "Spring · Tills" brass band with the nearest-lift arrow (worksheets.md:13) is the right reassurance system (§1).
- **The Grin choice before the first scare.** A 4 m lit bypass with two opaque baffles (plan.py `baffles`) gives a genuine skip-the-show route (brief, §8).
- **The train is grade-separated from guests.** No guest crosses the track at grade. Lantern Dock is reached under the viaduct (transit.md:48). Boarding is held behind gates and never counted as an exit.
- **A fast front door.** P0 → S1F is 3.4 m and P0 → IMP 8.7 m. A pickup or impulse customer never has to go deep into the store.
- **Collector cluster on L1.** From L6 Vinyl Vault it is 27.9 m to the Grin door and 26.4 m to L5 Cast Parade, which keeps the horror family together.
- **Tumble Yard is 6.5 m from the Pond and its family change room.** That adjacency is right.
- **Peak replay and timed calls.** These are a useful operational idea, and the authors report their own failures (approvals E, N).

## 3. Critical defects

**1. Vertical circulation cannot carry a toy store with carts. Critical [Plan].** Public lifts PL-W, PL-E and PL-N are 3.2 × 3.2 m shafts (rooms.tsv, 10.24 m²) carrying one party per trip (peak.md:22). The only other step-free route is the spiral: ten 7.35 m runs plus 1.85 m flats per 6 m rise (verify.py:29). That is 92 m on the inner edge and about 103 m on the centre line per storey, or 205 m from L0 to L2, in 2.6 m clear. Audit 04 says "never pass two abreast on the spiral". The plan has no escalator, no cart travelator and no public feature stair; the seven stairs are enclosed egress cores. Shoppers with carts therefore all queue at three cars. Astra's model already shows the queue: in the *Open* run the family waits 193 s for a down car (ready 267 s, board 460 s), and peak lines reach 6 parties at a landing with 2 waiting cells. The 20 s leg "including boarding" is optimistic for a stroller and cart on a 6 m rise. My patched replay at 30 s per leg gives a longest down wait of 389 s instead of 239 s, a family finish of 796 s instead of 676 s, and 40 of 46 paid by 600 s instead of 43. With both outages it gives 946 s instead of 786 s. At 35 s per leg the figures are 414 s and 1,066 s. The model also routes no L2 calls and no ordinary shoppers through the lifts, so these are lower bounds. Audit 04 asks for a 2.2 × 2.6 m car with a 1.8 m door, which probably does not fit a 3.2 m outside-dimension shaft. Confirm with a supplier.

**2. One washroom stack, and no general toilets in it. Critical [Plan].** WC0, WC1 and WC2 are stacked at x 22–34, z 1–12. plan.py reserves the south row for family change, one accessible WC, nursing and a janitor chase. Audit 04 assigns the north band to a privacy screen, water and two cart stalls. No cubicles, urinals or basins are allocated anywhere. Public plates total about 14,756 m² (shapely: 5,926 + 5,143 + 3,687, excluding the eye). At a retail 5.57 m² per person that is about 2,650 occupants. Even the lenient mercantile floor (one WC per 500) implies about six, before adding 88 diners and 60 show seats. Routed threshold distances to the nearest WC are 85.3 m from G1, 76.8 m from S5, 75.5 m from Grin and 64.4 m from A2, before interior walking. The NW quadrant has no water, no WC and no nursing room.

**3. The south-east pocket mixes every flow. Major [Plan].** Between WC0 (z ≤ 12) and S6 (z ≥ 22) sit the EAST train door (38.75, 16), the WC entry (24, 14), the S6 door (24, 20.5), the ST-SE approach (37.5, 10.25) and two cart stalls. The FL-SE freight core occupies x 27.4–30.6, z 18.5–21.5, and its landing at (29, 17) opens into a clear strip only 6.5 m deep. The stack repeats upstairs: on L1 the 28-seat Midway releases into the same pocket, and on L2 the Opal Atelier does. A train dumps 36 riders past a toddler play area beside a freight door.

**4. Ring and aisle pinches fall below Astra's own 4.1 m rule. Major [Plan].** Audit 04 says a stopped party plus two moving carts needs 4.1 m. My connectivity test finds that at 3.6 m clear the three lift courts no longer connect on any deck. The pinches are:
- L1 behind PL-N, 3.55 m (L6 south edge z 53 against core north edge z 49.45);
- L1 south, 3.8 m, the DIN frontage where both DIN doors open and DIN queue space is reserved;
- L0 north aisle, 3.0 m (SD north edge z 68 against ST-N2 south edge z 71), the only ≥ 3 m way to G1, S5 and the NORTH exit, with the ST-N2 stair discharging into it;
- the alternatives at 3.1 m (S7 to FL-NW) and 2.5 m (FL-NW to S4).

The hover-cart "quicker through route" in the brief is not drawn at all. Carts share these pinches.

**5. The front door is overloaded and the checkout has no drawn exit. Major [Plan].** P0 at x 0 is the only guest door from parking and drop-off. S1 is entered at its north-east threshold (−11, 14.5), and guests queue north of counters set against the south wall. No route or door is drawn for leaving after payment: IMP (x −10…−7, z 0–9) blocks the walk along the wall. Arrivals, paid exits, no-purchase exits and HELP returns all pass through the 10 m gap between IMP and S1F. S1F's pickup and takeaway counter at (1.5, 4) faces the door axis 3.4 m in, so its queue stands in the entry flow. The brief's "direct exit for people who bought nothing" is asserted, not drawn.

**6. TREE has no waiting space, and the pulse ignores the headway. Major [Plan].** The TREE platform is 28 × 4 m, with 2.4 m through plus 1.6 m edge reserved (transit.md:15), leaving zero waiting area. Thirty-six riders need 43.2 m². Holding falls onto the L2 north cross-aisle (z 49.45–54), which has the back of PL-N in the middle and FL-NW and FL-NE freight doors at both ends. transit.md:42 gives a 163 s headway, but peak.py injects one train in a 600 s window where about three more arrive.

**7. The quiet rooms sit beside loud sources. Major [Plan] + [3D].** REST1 (22–35, 45–53) is 3 m from the 26 × 24 m canyon void above the Skiff and Crawler test courses, and about 5 m from L5 and the Midway. It claims a 32 dBA target (approvals H). The L2 REST quiet garden lies entirely over the L4 plant kitchen (x −34…−19, z 0–12, 100% overlap), so the kitchen exhaust must rise through or beside it. L0's only calm room is the 16 m² CALM-0 at the entrance.

**8. Mobility stalls are buried inside rooms. Major [Plan].** The Grin stalls at (−35.25, 76.55) sit behind the stage, 22 m straight-line from the door and past both baffles, which contradicts "choose before the scare". The S3 stalls are 15.5 m inside the Goo Sluice, and the GX stalls are inside Game Night. G1, S5, SD, R1–R3, L5, L6 and REST1 have none.

**9. Everyday care is missing. Major [Plan].** No public seating is drawn on any commons outside DIN and the shows (§2 prospect and refuge, §17 "no quiet space"). The plan has no guest lockers or parcel hold, no cart issue or return corral at P0 or the landings, and no lost-child point except HELP on L0. It draws no refuge lobbies, although audit 04 requires 2.4 × 3.6 m per stair, and designates no evacuation lift.

**10. Wayfinding problems. Minor [3D].** The plan is mirror-symmetric (PL-W/PL-E, four identical corner stairs, identical WC stacks), so the east and west halves read alike. Each storey of the spiral is 1.31 turns, so a guest leaves it rotated about 110° on every deck: south-south-east at L0 (4.3, 16.2), north-east at L1 (9.8, 36.3) and north-west at L2 (−11.3, 34.3). The spring is visible from everywhere, which is §17's "never a reveal". The north half of L0 is a seven-box grid with 3–4 m aisles, not the "bends, tunnels and quieter alternate walks" the brief asks for.

**11. Model assumptions that flatter the result. Minor [Plan].** routes.py uses thresholds only, so room interiors are not counted (G1 adds up to about 27 m). It ignores counterflow and does not subtract the 4 × 4 m lift landings from the commons. peak.py assumes 4-person parties, a 0.9 m/s family pace, a synchronized empty start, no L2 or background lift riders, and one train. The *family trip* is a WC stop and a bypass, not a family visit.

### Four walked trips (my router; speeds assumed as stated)

| Trip | Route and metres | Time |
|---|---|---|
| Family with stroller, 0.7 m/s | Car → P0 about 50 m (scaled from sheet 02; up to about 90 m) → WC0 31.8 → S6 6.5 → PL-E 6.2 → L1 DIN 19.9 → PL-W 29.9 → L2 A3 11.4 → PL-W 11.4 → L0 S1 13.5 → P0 18.4 (exit undefined) → car 50 | 249 m, 356 s walking. Three lift trips add 140 s on a quiet day (Astra's 20 s legs) or 210 s (30 s legs). At a pulse, add Astra's own 193–293 s down wait. The nearest nursing room from A3 is 57.8 m away, and from Grin 75.5 m. |
| Wheelchair to L2, 0.8 m/s | P0 → PL-E 31.6 → (2 levels) → A1 6.2 | 38 m and about 47 s plus the lift: good. With PL-E out: P0 → PL-W 31.3 → A1 51.6 = 83 m. With both lifts out, the spiral is about 14.7 + 205 + about 45 = 265 m, roughly 7 min uphill at 1:12.25 inner. In an alarm, ST-SE is 19 m away but no refuge is drawn. |
| Quick pickup | P0 → S1F 3.4 m each way; car leg about 2 × 50 m | About 2.5 min including a 60 s handoff. Two risks: the lot has only 30 guest spaces turning about 15 parties/h (transit.md:50), and the S1F queue sits in the door path. Curbside DUG served at 591 s in Astra's pulse. |
| Collector to Vinyl Vault (L1), 1.2 m/s | Lift: P0 → PL-N 58.7 → L6 9.7. Spiral: 14.7 + about 103 + 20.8 | About 57 s walking plus a lift wait (about 97 s quiet), or about 115 s by spiral with no wait. The L0 Vinyl annex S4 lies under L6 with no direct link. |

## 4. Overlooked opportunities

- **Send-to-pickup.** Let guests tag items upstairs for collection at S1F or DUG. This takes carts out of the lifts, which is the cheapest answer to defect 1.
- **A collector stair from S4 to L6.** The two overlap in plan (S4 at x −13…−5, z 51–55; L6 at x −12…8, z 53–66). One open stair there would be a showpiece, give an L1 route without a lift and suit §2 "elevation changes".
- **Rail benches.** Recessed benches every 15–20 m on the outer ring guard (about 89 m around at r 14.2) would give prospect-and-refuge seats on every deck.
- **REST1 as a canyon overlook.** It would make a lively seated overlook. The genuine low-sensory room belongs somewhere else.

## 5. Recommended changes

1. **Vertical circulation.** Take one of these options, or a mix:
   - Reserve a 36 × 4.5 m scissor band for paired 12° cart travelators (two 6 m rises at about 28 m plus landings) in the west ring band, x −22…−17.5, z 14–50, which is free on all three decks apart from PL-W. Fold PL-W into a two-car bank at PL-N.
   - Convert all three lift positions to two-car banks, each car about 3.4 × 3.6 m outside.

   Whichever is chosen, re-run peak with legs of 30 s or more, L2 calls and background cart riders.
2. **Second wet core in the NW.** Stack about 110–130 m² per deck beside ST-NW (around x −35…−24, z 44–54), taken from S7, L3 and A2, which already lose their strip to the z 40–43.6 cut-through. Fill both stacks with general WCs and basins, and set a fixture count against a stated design-day occupancy.
3. **South-east pocket.** Turn the FL-SE door to open east into a 3 m back-of-house vestibule shared with ST-SE. Pull the south edges of S6, SHOW and A1 from z 22 to z 24 so the strip is at least 8.5 m clear.
4. **Pinches.** Move the L6 south edge from z 53 to 54.5, giving 5.05 m behind PL-N. Recess a 6 × 2.5 m DIN queue pocket inside the DIN envelope (x −2…4, z 7.5–10). Trim the SD north edge from z 68 to 67 so the ST-N2 approach has 4 m.
5. **Front door.** Add an S1 exit door in the south wall at about x −20…−14, with cart return inside it. Turn the S1F counter to face north into a 3 m pocket at z 7–10, off the door axis.
6. **TREE.** Either deepen the platform to 6.5 m (z 54–60.5) or reserve a 28 × 3 m gated pen at z 51–54 and turn the FL-NW and FL-NE doors outward. Model trains at 150 s, 313 s and 476 s.
7. **Quiet rooms.** Move the L1 low-sensory room off the void edge. Route the L4 exhaust riser outside the REST footprint and give REST a floating floor.
8. **Mobility stalls.** Put the Grin stalls at the fork pocket (−35, 59.7) before the first baffle and the S3 stalls at its door (−23, 33). Add stalls at L6, REST1 and in the north aisle of L0.
9. **Care.**
   - Put a staffed reunion and help point at each PL-N landing.
   - Add guest lockers at HELP.
   - Draw a 2.4 × 3.6 m refuge lobby at each stair.
   - Give each lift court its own name, colour and floor compass to break the mirror symmetry, and put a "you are facing …" marker at each spiral exit.

## 6. Decisions for Steven and Astra (prioritized)

1. **Fix a design-day attendance.** Without it, no WC, lift, seat or locker count can be judged. The package never states one.
2. **Vertical strategy:** travelators, more lift cars, send-to-pickup, or lifts with timed calls only (the current plan).
3. **Washrooms:** one stack or two, and what fixture standard (retail code minimum or theme-park practice).
4. **Car arrival:** 30 guest spaces with booking and off-site transit, or more parking before a peak-admission promise.
5. **Front door:** a single shared door, or a separate Star Post exit.
6. **TREE:** reservation-only boarding, or a deeper platform.
7. **REST1:** quiet room or canyon overlook. Where does the L1 low-sensory room go?
8. **Accessible seating inside Grin:** where it sits, and whether it is reached before or after the scare.

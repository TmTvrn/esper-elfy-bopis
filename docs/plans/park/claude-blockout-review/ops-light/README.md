# Blockout review · Operations and light

Claude seat **ops-light**, refining Cloud Astra's colour blockout of [The Sixth Berth](../../../../../park/README.md) at `8ad5c9f0`. The [visual guide](../../theme-park-visual-design.md) has the final say. This seat covers Astra's priority 5: the 45 s cargo cycle with a late train, back-of-house routes, the night version (§12), signs and characters at night and in grey, and grayscale separation between neighbouring areas (§7).

All captures are 1088 × 648 from the built study in software WebGL, using the viewer's own camera choices. Day frames and the 32 eye rays match `8ad5c9f0` exactly. The day lighting is unchanged, and the reveal assertion in `proof.mjs` still passes.

## §18 scorecard

The six checks are: thumbnail, grey, long/medium/close range, where next, story, and a sheltered spot. Each is scored at night unless the cell says otherwise. **S** = street, **R** = room, **H** = hand. The second line of each area is after this pass.

| Area | Thumbnail | Grey | Range S/R/H | Where next | Story | Shelter |
|---|---|---|---|---|---|---|
| Arrival and mountain, before | weak | fail | fail / weak / weak | weak | pass | weak |
| after | pass | pass | pass / pass / weak | pass | pass | weak |
| Tidekeeper hub, before | pass | pass | pass / pass / pass | weak | pass | pass |
| after | pass | pass | pass / pass / pass | pass | pass | pass |
| Goo Sluice, before | pass | weak | weak / pass / pass | pass | pass | weak |
| after | pass | pass | pass / pass / pass | pass | pass | weak |
| Grin, Devoura, before | pass | weak | pass / weak / weak | pass | pass | pass |
| after | pass | pass | pass / pass / pass | pass | pass | pass |
| Courts (Spindle, Sundial, Seed), before | weak | weak | weak / weak / fail | fail | pass | pass |
| after | pass | pass | pass / pass / pass | pass | pass | pass |
| Star Post and paid exit, before | pass | pass | weak / pass / pass | weak | pass | weak |
| after | pass | pass | pass / pass / pass | pass | pass | weak |
| High Orchard, before | weak | fail | weak / weak / weak | weak | pass | pass |
| after | weak | weak | weak / pass / weak | weak | pass | pass |
| Receiving and cage (crew), before | n/a | weak | fail / fail / fail | weak | pass | n/a |
| after | n/a | pass | pass / pass / pass | weak | pass | n/a |

**Reverse direction.** [Seed court from the north](after-roomSeed.jpg) reads the back face of the same post. Its arrows are computed for a reader facing south, so Tidekeeper shows ↑ and Grin shows →. [At night in grey](after-roomSeed-night.jpg), the post and its floor pool are the brightest things in that corridor. **Seats occupied.** The Devoura frames keep Astra's scale figures in the front rows. The new front-of-house light comes from the footlight line, above head height for a seated guest. **Motion off.** The study is a frozen pose, so the motion-off check is the same as these frames. No layer depends on animation to read, and the night lights add no flicker.

## Objections and what changed

**1. The night version was the day version dimmed (§12, §17 "floodlights").** Before this pass, Night turned both scene lights down and tinted them purple. Every surface lost brightness by the same amount. Self-lit accents became the only structure, and nothing led anywhere. [Ridge before](before-Ridge-night.jpg) · [after](after-Ridge-night.jpg) · [Arrival before](before-Arrival-night.jpg) · [after](after-Arrival-night.jpg).
*Change:* the new `lights.mjs` builds all six layers for each area:
- **Base:** a low moon from the south-west, pushed tide-green as a story palette, over a dim blue sky fill.
- **Path:** warm additive pools, about 2 m across, along the dock walk, the main axis, every court, the Sluice grating, the Grin aisle, the dining edge and the paid exit.
- **Feature:** spots at ground level that rake across the four tallest rock masses, the basalt arch plinths and the brow seam. None lights rock from the front.
- **Windows:** warm panes on the south and side elevations, with a regular pattern of dark and dim bays.
- **Accent:** the existing self-lit lanterns, seeds and signs.
- **Landmark:** a seed lantern on the 46 m peak outside, and the spring inside, lit warm from under the boats and tide-green from the village above.

The night frames now span 0.4–86 L* where they used to span 5–20. Median brightness falls while highlights rise, so the night has hierarchy as well as darkness.

**2. Devoura's cheek and feet went dark at night (colour review).** [Before](before-Devoura-night.jpg) · [after](after-Devoura-night.jpg) · [grey](after-Devoura-night-gray.jpg). *Change:* a narrow, warm front-of-house spot from the footlight line onto Mab's face and a second onto her feet, plus a low side light on Devoura's folds from the left wing. The median L* on the left cheek rises from 26.8 to 42.6. The guardian stays dark as staged.

**3. Courts had names but no direction (§2, §18 "where next", service.md "name, glyph and compass").** [Spindle before](before-roomSpindle.jpg) · [after](after-roomSpindle.jpg). *Change:* the new `signs.mjs` adds a two-faced finger post to each of the nine courts. Each post carries a court plate with a glyph, the name and the level (S0, L1, A2), and the four nearest landmarks with arrows calculated for each face. The posts stand away from the spring's glass edge and turning circles. If any post lands within 0.4 m of a solid item in `layout.json`, the build fails. The plates have at least 60 L* contrast and are self-lit, so they work as the accent layer at night.

**4. The Sluice was flat dark rather than chosen dark (§12 "leave some areas dark").** [Before](before-Sluice-night.jpg) · [after](after-Sluice-night.jpg). *Change:* it stays the darkest public street. The dry grating gets a pool every 5 m and the hanging hand gets an acid-green side light. Nothing else in the street is lit.

**5. Back of house had no working light.** [Cage before](before-roomCage-night.jpg) · [after](after-roomCage-night.jpg). *Change:* even, cool work light in receiving, the cage, the drive-up bays and the OPS corridor. Guests never see these rooms (§15), so they need safe light rather than theatre.

**6. The cargo interlock trusted the clock.** `envelope.py` grants a 45 s cycle from the timetable phase. In the new `cargo()` replay in [simulation.py](../../../../../park/plan/service_simulation.py):
- With 30% of departures 5–90 s late, it started **10 of 30 cycles inside the lock**, and 14 with one 240 s stall.
- With lost train position it keeps granting.
- An event rule (actual departure plus positive clearance) had **zero** conflicts in all cases and never needs to hold a train, because the lock closes 68.5 s after departure, longer than a 45 s cycle. The cost is cargo waiting time: p95 330 s with the stall, 475 s with five minutes of lost position.

See [service.md, "Late trains and the west spine"](../../../../../park/docs/service.md#late-trains-and-the-west-spine).

**7. The DUG–OPS route takes only one cart.** The swept strip in `check_layout()` is 1.8 m wide. The new `spine()` replay finds 26 of 72 passes meeting oncoming traffic at 24 runner and 12 stock trips/h, and 104 of 192 at the 72/h curbside surge. *Proposal for flow/architecture:* widen it to 3.6 m, add a passing bay at (−58, 42), or make it one way with the return through CRW0. The Grin rear crossover (BACK, 4 m) passes two carts. Restock, kitchen and guest pickup tables are unchanged and still pass.

## Grayscale between neighbours (§7)

The script compared `palette.tsv` L* for every pair of guest-facing rooms on the same level that lie within 1.5 m of each other. In `model.mjs` the **frame** colour paints the walls, fascia and lids, and the **field** paints the floor and fittings, so both were tested. Four pairs collide. In each case, swapping that room's field and frame keeps its identity and clears every neighbour by at least 10 L*:

| Room | Collides with | Before field / frame L* | Proposed field / frame |
|---|---|---|---|
| S1F Collect | HELP 87.6 / 47.2 | 88.0 / 46.2 | `#b84853` / `#fdd893` (46.2 / 88.0) |
| S7 Agate Lagoon | REED0 87.6 / 47.2, S3 frame 49.4 | 79.7 / 46.9 | `#2e788d` / `#86d4c3` |
| S2 Print Shop | REED0 87.6, SD frame 31.5 | 81.6 / 37.5 | `#863e75` / `#f6bfa6` |
| L5 Cast Parade | SHOW 27.4 / 53.0 | 28.9 / 63.4 | `#899bb5` / `#48405c` |
| A4 High Orchard frame | A1 frame 38.4 | 36.2 | frame `#a77a95` (56.4) |
| G1 Relay Works frame | SD frame 31.5 | 35.6 | frame `#5279b3` (50.4) |

S4/S5 (frame ΔL* 8.1) and S6/S8 (9.6) are borderline. Their fields differ by 33 and 53, so they still separate. **I did not edit the palette.** It lives in `plan.py` and reaches the render through `layout.json`, which belongs to the flow seat. The integrator should apply these values in `plan.py` and regenerate.

Room-name signs in `model.mjs` print the accent colour on `#292242` (L* 15.5). The L6 (`#b22251`, ΔL* 24) and R3 (`#147c9f`, ΔL* 33) signs fall short of a 40 L* floor. *Proposal for architecture:* use `#ffe7b0` text whenever the accent is below 60 L*, and keep the accent for the side bars.

## Files

- `spring-arcade/lights.mjs` (new): the night rig, in groups `night0/1/2/G` and `nightSite`, so floor cutaways keep the right lights.
- `spring-arcade/signs.mjs` (new): the finger posts, in groups `signs0/1/2`.
- `spring-arcade/viewer.mjs`: night base light, a shared `show()` for group visibility (night groups only at night), and two new views, `roomSpindle` and `roomSeed` (reverse). `eyeTest` is untouched.
- `spring-arcade/simulation.py` and `service.md`: `cargo()` and `spine()` tables plus prose.

## Later pass

- Set real lamp positions and housings, and hide fixtures (§12 "keep fixtures out of sight"). The pools are decals and the spots are free-floating.
- A night soundscape (§13). The blockout has no audio.
- High Orchard is still weak at night. The black sky behind the skylight competes with the moonbeam. Try a faint tide-green sky dome or star field there only.
- Add Loop and Attic spiral-exit facing signs once the landing geometry from architecture is final.
- Gate the Loop/Attic court lamps on cutaway level if the frame cost in the full night scene (about 30 lights) matters on low-end GPUs.

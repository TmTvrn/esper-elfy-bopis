# Claude refinement of the Sixth Berth colour blockout

**Decision 15, Claude pass.** Five Claude seats (Opus, medium effort) refined Cloud Astra's colour gray-box ([`astra/park-spring-arcade`](../../../../park/README.md) at `8ad5c9f0`) against the [theme park visual design guide](../theme-park-visual-design.md) (decision 14), scoring each area on the six §18 final checks. Each seat owned separate files and worked on its own branch. The Claude director merged them, settled the cross-lane items, rebuilt the scene and re-captured every view. The [standalone scene](../../../../park/Sixth-Berth.html), [review book](../../../../park/docs/round-3/Review.pdf), [views](../../../../park/docs/), [frames](../../../../park/docs/round-3/frames.tsv) and [eyes](../../../../park/docs/round-3/eyes.tsv) are all regenerated from the merged sources. Live Explore, the game and main are untouched.

| Seat | Owns | Report |
|---|---|---|
| Story and sightlines | `theatre.mjs`, `spring()`, `eyeTest` | [story/](story/README.md) |
| Architecture and landscape | `model.mjs` (site, mountain, roofs, paving) | [architecture/](architecture/README.md) |
| Selling floor | `fittings.mjs` | [selling/](selling/README.md) |
| Guest and staff flow | `plan.py`, `layout.json`, `verify.py` | [flow/](flow/README.md) |
| Operations and light | `viewer.mjs`, `lights.mjs`, `signs.mjs`, `simulation.py` | [ops-light/](ops-light/README.md) |

Each report holds the per-area §18 scorecard, objections with before/after screenshots, the changes made with guide sections cited, and the open items.

## What changed, by guide section

- **§2–3 Story and reveal.**
  - **Grin Theatre:** a lined exit lock and an admission reveal flat take the stage eyes visible from the open doors from **154 of 680 sightlines to 0**, so the scare stays opt-in. The benchmark depth comes from swags, a valance, receding draped bays, rigging, longer fangs and a lit Mab.
  - **Goo Sluice:** the hand now arcs over the walk with splayed claws, lowest tip at 3.50 m. Acid falls recede toward the exit, and a pipe-mouth outfall room leads into the Lagoon. The stray upper-floor sign that showed through is gone.
  - **Tidekeeper:** standing-height eye highlights at z 13.65 went from **21 of 28 to 28 of 28** clear. The opaque inner spiral edge became a glass fin, and root column 8 moved 0.6 m west. The centreline reveal still holds: hidden at the entrance, clear at the stop.
- **§3–4, §9 Landform and shape.**
  - The mountain is one stratified landform: one dip, recessed undercuts and detail in three sizes. Saddles join the peaks, and railway cuttings take the track through the rock instead of clipping it.
  - A deep rock lip with hanging roots frames the entrance.
  - Each land has its own roof: sawtooth in the west works, a drum and dome over the spring, gables in the east and a glass lantern over the orchard.
  - The dome now has six ribs on the six boat bearings, five dark seed pods and one lit sixth berth.
- **§11 Ground.** Slate in the west and terracotta in the east, with brass strips at the borders and a kerb ring at the spring on every deck. Each shop front carries a crest in its land's shape.
- **Merchandising (§9 at hand distance).**
  - Ten fixture families replace one identical shelf: glass collector cases, pegboard, cubbies, strata ledges, a chiller, garment rails and a wardrobe, tables, bins, towers and kiosks.
  - The 75 repeated text headers are replaced by 25 original department marks with no text, brands or research art.
  - Trial reserves for feminine, mecha and collector lines read as marked blanks.
  - All **3,629 records, 204 stock IDs and 690 units are unchanged**. Five wall runs are extended as growth space only: 335.9 m to 353.6 m.
- **Flow.**
  - The worst guest approach went from 43.71 m to **35.56 m** (Canopy dining from 43.71 m to 34.71 m), and the worst staff approach from 50.64 m to **32.60 m**.
  - A new Pond stair with refuges discharges to the south fire lane.
  - A crew door connects the kitchen to the south-west stair.
  - The Sluice mouth moved back 0.8 m, so a 2.4 m cart reaches every Station room.
  - Cart corrals are off the through routes, and the OPS service strip has a passing bay.
  - Grin has a 1:13 ramp to the stage and a refuge.
  - Disconnected samples: 0.
- **§7, §12 Colour and night.**
  - The night version has six light layers per area: base moonlight, path pools, low side light on rock, lit windows, accents and a landmark lantern on the peak.
  - Devoura's left cheek went from L* 26.8 to 42.6 at night.
  - Grey-collision palette swaps were made for S1F, S7, S2 and L5, with new A4 and G1 walls.
  - Two-sided finger posts stand at all nine courts.
  - Stair signs on south cores now face the floor.
- **Operations.** New late-train and west-spine tests:
  - The cargo drop's timetable rule starts **10 of 30 cycles while a train is inside the lock zone** when 30% of trains run 5–90 s late. A rule based on actual departure plus confirmed clearance gives 0 conflicts (95th percentile cargo wait 330 s with a stall).
  - The OPS strip met oncoming carts on 26 of 72 passes, which is why the passing bay was added.

## Integration decisions (Claude director)

1. **Grin exit lock and ramp.** Story's lock and flow's new stage ramp overlapped. The ramp moved 0.8 m west, to x −24.5…−23.2, keeping the full **2.7 m** guest exit east of the baffle. Story's later alternative, a 2.1 m exit, was not taken. The baffle, return and reveal flat were added as solids, so the route grid sees them. Grin stays fully connected, with its worst approach at 20.61 m.
2. **Root column 8** moved 0.6 m west on every deck, at radius 14.75 m, still outside the 14.2 m coil.
3. **Spring dome:** story's six-rib, six-seed reading applied to architecture's dome.
4. **Stair signs** on cores south of z 20 face north, toward the floor.
5. **Arrival:** the rail-beam "Wonder Wheel" sign was removed. The facade sign carries the name, and the portal lip now reads.
6. **The Sluice camera** moved from z 18.42 to 19.0, inside the moved mouth.

## Checks at this commit

- `verify.py`: **36,212** disjoint pairs, 54 of 54 rooms, track 884.2 m at 6.90% and R20.
- `envelope.py` passes. Arch reserve 0.05 m, cage to rail 3.749 m.
- `merch.py` regenerates the schedule byte-identical: 3,629 / 204 / 690.
- `proof.mjs` gives 0 page errors, the reveal passes, 28 of 28 standing highlights are clear, and all 17 views are re-captured. The arrival frame draws 501 calls and 0.996 M triangles; the spring cart view 291 calls.
- The integration gate result is posted in the team thread with this SHA.

## Open for the next pass

- **Up-close rock** still reads as stacked tiers. It needs a sculpted mesh pass with draped edges.
- **Sales hosts** are still rectangles under their crests. The receiving yard and the shop boxes score weak.
- **Grin's floor is flat:** heads crop Mab's shoes from rows 3–4. A stepped rake needs architecture and flow together.
- **Night items:**
  - the High Orchard skylight shows a black sky;
  - lamps are decals with floating spots, and need hidden fixtures;
  - there is no night soundscape (§13);
  - the exit-sign wording is blank;
  - the spiral exits on the Loop and Attic have no signs.
- **Selling:** island runs have one pick side, so their backs look empty from the wall. The sparse test-course rooms (GX, R1–R3, S2, S4, S8, L4) and the Listening Room are weak. Density is 9.37 m per 100 m² against a 10 m goal.
- **Operations:**
  - `simulation.py` should credit the passing bay.
  - A reduced lift programme should send PL-N cars to the Attic first when PL-W fails. The worst step-free walk with one bank lost is 68.2 m.
  - The Grin side stair lands in Relay Works with no onward discharge.
  - The cargo lock should move to confirmed-clearance control.
- **Sheltered views:** the "sheltered spot with a view" check stays weak at Arrival, the Sluice and Star Post.

---
_Generated by [Claude Code](https://claude.ai/code)_

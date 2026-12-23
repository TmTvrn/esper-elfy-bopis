# Back-of-house blockout overhaul

**Steven's request.** Overhaul the blocking of the employee area, the docking area and a Disney-style underground employee pathway. It's still rough blocking, but it should look much better, and it includes a version of **the Tanglefin** (Critter ref 178) that floats in the air and lands in water. The [theme park visual design guide](../theme-park-visual-design.md) is the guiding light. Per Steven, modelling time was spent over test passes: each seat ran a build, a no-error load and before/after shots.

Nine Claude Sonnet seats (high effort) each owned one module, all wired through [`boh.mjs`](../../../../park/src/assembly/build-steps.mjs), which also holds the shared anchors. Open the [standalone scene](../../../../park/Sixth-Berth.html) locally, and use **Back of house ▸** in the footer to step through the eleven new views in shift order.

| Seat | Module | What it built | Notes |
|---|---|---|---|
| Tanglefin | `tanglefin.mjs` | A 27 m living freight carrier: riveted green hull, amber portholes, eye stalks, spired cabin, paddle wheel, gas bladders, a mass of pink front tentacles and an original alien lookout. It has three poses: hover-unload over the apron at y 23, clear of the train envelope with pallets in its tentacles; landed in the freight basin with gangway tentacles to the quay; and in flight over the west ridge. | [tanglefin/](tanglefin/README.md) |
| Dock | `dock.mjs` | **Follow a carton:** landing pad, then unload and scan, then unpack and inspect, a magenta quarantine cage, temperature-coded clean-stock lanes to OPS, baler and waste streams. **Follow an order:** Drive Up yard with eight numbered bays and canopies, stage, pack, verify and hand off. | [dock/](dock/README.md) |
| Harbour | `basin.mjs` | Freight basin and quay: stone and timber quay, bollards, slipway, pontoon and crane, a round harbour office, a breakwater with a striped lighthouse, layered banks and lit buoys. | [basin/](basin/README.md) |
| Underway | `underway.mjs` | The Disney-style utilidor: six colour-and-shape sectors (Crew, Spine, Tide, Works, Dock, Seed), "you are here" boards, split tugger and walking lanes, tote tuggers, overhead colour-coded services, barrel vaults, ribs and coffers, lit station portals, 19 break and cart niches. | [underway/](underway/README.md) |
| Crew campus | `crew.mjs` | Google-campus rest and social spaces: three sleep pods in screened coves, a planted quiet lounge with a pool, games (table tennis, arcade, bouldering), and a free kitchen with stations, coffee bar, booths and hanging gardens. A lantern-tree motif ties them together. | [crew/](crew/README.md) |
| Crew services | `crewfit.mjs` | Clock-in gateway and colour route, team briefing, three-size lockers, accessible showers, the "ready to go on stage" walk and stage door, wardrobe, show control, laundry and maintenance. | [crewfit/](crewfit/README.md) |
| Look | `bohlook.mjs`, `viewer.mjs` | A night rig with the six layers, where the Tanglefin portholes and buoys are the landmarks. A chalk-plate crew sign family keyed to the Underway sectors, the teal Jade Way route, eleven cameras and a back-of-house tour. | [look/](look/README.md) |
| Shell | `model.mjs` (back of house) | A campus-style crew wing with a planted terrace and garden roof; a ribbed 12.6 m dock hangar with an opened roof hatch, gantry and three roll-up doors; a freight lift tower; yard canopy and gatehouse; Station portals to the Underway; the basin ground cut. | [shell/](shell/README.md) |
| Plan | `plan.py`, `layout.json` | Basin, quay and shore data; the Underway widened from 2,264 to 3,526 m², with lanes, a junction plaza, niches and a tugger depot; new BRIEF, LAUN and MAINT rooms; dock lifts; every crew room within 15 m of a way down. Verify: 61 rooms all reachable. | [plan/](plan/README.md) |

## Integration (Claude director)

- **Hover height.** `ANCHOR.hover` is now (−91, 23, 70) in both `boh.mjs` and `plan.py`, clearing the train envelope over the apron. The hover camera was reframed so the hull reads level.
- **The tunnel.** The Underway seat draws the walls, vaults and dressing from the plan's floors, so the shell's plain base tunnel is switched off; the overlapping ceilings had clashed. The shell keeps its Station portals.
- **Guest-side portals stay plain Go Away Green**, with no "Underway" plaque, so guests never see the machinery (§15).
- **Signs match the stripes.** `bohlook.mjs` now reads sector colours, shapes and names from `underway.mjs`, so they can't drift apart. Freight-side signs use the Dock sector.
- **The basin water** sits at y −0.6 now that the ground is cut.
- **Checks:** the scene builds and loads with 0 errors; `verify.py` reports 61 rooms and 37,143 disjoint pairs. No other suites were run, per Steven.

[Integrated views](integrated/): the carrier hovering and on the water, the apron, the harbour by day and night, the Underway corridor and junction, the crew lounge, kitchen, lockers, briefing and clock-in.

## Open for the next pass

- The cross aisle past Show control is 1.2 m wide. Move CTRL or shorten the lockers, then re-place the crewfit props.
- The quay ramp is steep (2 m run). The shell's roof-hatch gantry and the apron hover are two unloading stories, so pick one or stage both.
- The Underway carve and the shell's ground cut both split the ground. Fold the carve into `site()`.
- Crew figures in the dock should move into the `people*` groups so Hide figures works.
- Animate the tentacles, ripples, lighthouse and tuggers.

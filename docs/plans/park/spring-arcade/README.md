# The Sixth Berth

A toy store inside a mountain, on a bay with a lake, a beach and a train that runs through the roof. Four floors turn round a spring: the Station, the Loop, the Attic and, underneath, the Underway, where the crew moves everything. You can walk all of it, watch a day pass, or work a pickup shift.

**Open it.** Save the raw [Sixth-Berth.html](Sixth-Berth.html) and open it in a desktop browser. It is a big scene, so give it up to a minute. To build it from source, install the game's dependencies once and run this here:

```sh
node build.mjs              # writes Sixth-Berth.html, one file, works offline
node build.mjs --web out    # writes a folder for a web server, quicker to load
```

| Key | |
|---|---|
| W A S D, mouse | walk, look |
| Shift, Z | hurry, go slowly |
| E or click | touch what is in front of you, call a lift, sit down |
| M, Tab | map; in a shift, map and jobs |
| Esc | let go of the mouse, then stop walking |

## The park today · Round 4

The [design guide](../theme-park-visual-design.md) leads. The plan was redrawn from it and the finished rooms were moved, not remade.

| Read | For |
|---|---|
| [The lands](lands.md) | One filled worksheet per area: story, landmark, light, sound, little things, what is still missing |
| [Work a shift](play/README.md) | The pickup game in the park: orders, cart, packing, staging, handover, floor jobs |
| [Service tests](service.md) | Lifts, doors, tills, meals and pickup at the busiest hour |
| [Merchandise](merchandise.md) | What stands where, and the counting rules |
| [Files in park/](park/README.md) | Which file draws what |

- **Plan.** `plan.py` with `plan_front`, `plan_north`, `plan_loop`, `plan_attic`, `plan_crew` and `plan_out` write [layout.json](layout.json). [authored.json](authored.json) keeps the old drawing, and `park/relocate.mjs` carries every finished room from the old place to the new one.
- **Little things.** `plan.py` places bins, seats, water, maps, clocks, lamps, extinguishers and defibrillators. `verify.py` fails when a guest would have to walk farther than the guide allows.
- **Light.** `park/light.mjs` works out lamps, floors and soft shadow from what stands in the park. **More, Plain light** shows the artwork in its own colours for comparison.
- **Checks.**

```sh
python3 -B plan.py && python3 -B verify.py     # plan, reach of every small thing, rooms
python3 -B merch.py && python3 -B simulation.py
node --test play/test/*.test.mjs               # whole shifts without a browser
```

Handy in the address bar: `?still` stops all motion, `?near=x,z,r` draws only what stands near a spot, `?shift=bot&seed=3` plays a shift by itself.

### Open for Steven

Three choices are built so they can be judged, and each is easy to turn back:

1. **Orders are picked from the public shelves first**, with the reserve as backup. The guide says the reserve. `pickFrom` in `play/sim/shift.mjs` switches it.
2. **Shelves look full.** Display copies of real products fill the faces. What can be sold is unchanged.
3. **The pickup shift lives in the park.** The gray store and order 4471 still work as before.

---

# Earlier record · Spring Arcade, Round 3

The rest of this page is the Round 3 record. Where it differs from the list above, Round 4 is current.


**P0 · [Environment art and day/night lighting](../environment-art.md)** — Read alongside the park brief before the next scene pass.

[Environment pass 03 · Local Astra textures in twelve scenes](../../../../coordination/art-room/environment-pass-03/README.md)

[Environment pass 02 · nine scenes, matching cameras and night views](../../../../coordination/art-room/environment-pass-02/README.md)

[Start with the 14-page review](Review.pdf) · [Download the standalone 3D study](Sixth-Berth.html) · [Walk the scenes and inspect the tests](colour-review.md) · [Six drawings in one PDF](Sixth-Berth.pdf) · [Stock ledger](placement-schedule.tsv) · [Service tests](service.md) · [Two show sections](benchmarks.md) · [Colour values](palette.tsv)

**Director’s decision** · Keep the spring, spiral and Night Circuit. Cut the floor for two major reveals and make the west aisle a continuous journey from the industrial sluice to a quiet lagoon. Seen from below, the looming hand carries a whole floor on its wrist. Upstairs the same stream of colour becomes the brass ball in Clock Garden. The last passenger in the spring is a seed. Its village now hangs above a standing adult on the top deck.

![Devoura’s Theatre from the seating aisle](views/02-Devoura.webp)

![The Sluice and its elevated pipe chase](views/02-Sluice.webp)

## Colour study · Stage 2

Save the raw HTML and open it locally. Start at Devoura, then visit Sluice and Spring. Use the menu for the bright bypass, checkout, crew garden, baths, freight, collectors and the orchard. **Open Grin** compares curtain positions. **Hide figures** clears the scale figures. Floor buttons cut the roof away. The [review](colour-review.md) records remaining blind spots, travel distances and the train interlock. The Stage 1 controls below still apply.

![Station plan](sheets/02-station.svg)

[The mountain and arrivals](sheets/01-site.svg) · [Station](sheets/02-station.svg) · [Loop](sheets/03-loop.svg) · [Attic](sheets/04-attic.svg) · [Grin and Underway](sheets/05-service.svg) · [Four sections](sheets/06-cuts.svg)

[Environment pass 01 · nine rebuilt displays and day/night comparisons](../../../../coordination/art-room/environment-pass/README.md)

## What changed after Claude’s review

[Decision 15](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7882233031) authorizes a final plan pass and a separate colour study. Three Astra specialists challenged shows, merchandising and operations. This package builds on [Claude’s five reports](../claude-floorplan-review/README.md) at b16ce621 and [Round 2](../astra-floorplan/README.md) at a7f16655. The [visual guide](../theme-park-visual-design.md) controls. Read the [area worksheets](../astra-floorplan/worksheets.md) with the replacements below. These decisions govern the study. Construction, mechanical safety and permanent asset release remain open.

| Decision | Chosen geometry and operation | Remaining test |
|---|---|---|
| 1 · Grin | At +1.5 the 32-seat auditorium gets 7.6 m to soffit, a west stage door to BACK and an independent stair and lift pair. Reserve a lined curtain at the foot of the descent. Leave the z 52–56 family bypass bright. | A full 20 m span exceeds the roof budget. Resolve short bearing bays, the staff transfer from wardrobe and accessible stage access. Test both directions with curtain open. |
| 2 · Streets | Pipe Row opens onto Agate Lagoon. The north Switchyard groups the workshop, fossil neck, mecha and tabletop test. Dinner and the collectors occupy the Loop. Dollhouses lead to crystal and orchard windows at the top. Use Spindle, Sundial and Seed courts to orient guests. | Slabs and fixtures define a first grain. Several sales hosts remain rectangular. Continue shaping the skyline inside their boundaries. |
| 3 · Goo | Trade 96 m² upstairs for a 6 × 16 m clear slot centred at x −34. Dry path 24 m, with a solid return at the lagoon. South entry gives over 19 m from the centreline entry to the edge of the spring. | Confirm drainage, stagnant sound, the 3.4 m clearance and quiet handover with a loaded cart. |
| 4 · Mountain | Anchor a 36 m shoulder against Skiffs, 46 m peak north of SKY and a 34 m spur east of RAIL. The shelf grows to 22 m. The arrival train passes above the walk, then inside the TREE rock shed. | Site contours are the maximum base ellipses. Retain track and aircraft setbacks. Price the bridge, arch and foundations independently. |
| 5 · Store | [75 mixed runs](merchandise.md) replace 25 single bars. All 25 departments carry stock. S1 remains shared. G1 owns mecha. Put the small racer at S8. Reserve trial stock for feminine lines, builders and collector editions. | The 9.37 m per 100 m² comparison remains short of the 10 m goal. Prefer room for assembly, fittings and cart turns before adding 17.65 m of untested shelves. |
| 6 · Vertical movement | Six pooled main cars. The nearest shaft face is 20.6 m from the hub, giving 6.4 m beyond the 14.2 m edge on each lift axis. Set the dining edge at z 7.5. Time calls before show release. Keep glass guards and lift access independent of the spiral. | Ring measurement is at the lift axes. Off-axis columns, turning radii and crowd spill require trials. A failed bank needs reduced programming. No travelators. |
| 7 · Attendance | Plan 3,600 visits per day, 900 concurrent guests and 162 crew at changeover. Pond and Reed each serve all three floors. Reserve six wet rooms, 96 commons seats, 60 guest lockers, 12 parcel holds, two checkout corrals and reunion at each north lift. | Test clustered breaks and spot volumes. The 30 booked car spaces depend on shuttles and other arrivals. |
| 8 · Operations | Two OPS cars. Pick locally from ten reserve banks. Treat 690 units as game inventory. HELP accepts walk-in orders. Separate waste at the west apron. Recess freight stages, turn the east court away from the wet stack and gate TREE in an 84 m² pen. | Use sealed transfer windows. Check each cold hold, the CAFE–L4 staff connection, and dedicated waste handling through the crew wing. Keep air operations locked out over people. |
| 9 · Safety | Reserve a 9 m fire lane along the south wall. Relocate flight clear of Luna. Seven stair positions include four on Attic, each public stair has a 2.4 × 3.6 m refuge. Target 2 m doors. Extend ST-N2 below. Separate pumps, four 2 × 3 m risers, grease stack, fire room and show control. | Resolve independent discharge, assisted evacuation, ratings, smoke, actual MEP distribution and cart doors. Stair rectangles and exits are study reservations. |
| 10 · Rights and colour | Keep research off visible faces. Use assigned volumes and link proposed artwork through `approved_art`. Retain native redesigns and holds. The [palette](palette.tsv) gives sRGB and D65 L* for each room. Apply field, frame and accent by role in roughly 60/30/10 proportions. | Test lit grayscale and accents with motion muted. The three sensitive colour groups pass the 20 L* swatch test. No screen-area or rights certification. |

## Measurement basis

The 9,080 m² footprint remains. Net horizontal plates from the drawing union before ramp, outside links or internal shaft deductions are Station 8,640, Loop 6,317.6, Attic 3,806.6, Underway 2,264 and raised theatre plus support 624 m². Count the raised section separately for pricing. The two lower routes overlap in projection over the entrance. Allow the full service connections and test that section before treating any floor below it as usable space. The area premium buys the undercroft connection to the north stair, divided wet plant and a real theatre volume.

[Access samples](access.tsv) cover the 54 room envelopes at 250 mm spacing after subtracting hard furnishings and a 0.5 m inward offset. Follow orthogonal and diagonal links to the closest tagged approach, then add 1.3 m. Staff use the west wing. The theatre side landing still needs its continuation to discharge. The [verifier](verify.py) tests hard fixtures for conflicts separately from host boxes and embedded fixtures, checks each run, terrain, track and lift axes, and rejects disconnected room samples. The updated run includes modelled end returns and tucked seats. It excludes unplaced walls, patrons, seats pulled out, scenery beyond the blocking shapes, slab construction, loaded turns and simultaneous collisions. The analytic tests are for design comparison only.

Use Python 3.12, Shapely 2, NumPy and SciPy in this checkout. Run the following from this directory. The print step needs Inkscape and Poppler.

```sh
python3 -B merch.py
python3 -B verify.py
python3 -B simulation.py
python3 -B sheets.py
sh print.sh
```

[Editable geometry](plan.py) · [Checks](verify.py) · [Drawing source](sheets.py) · [Stock compiler](merch.py) · [Demand model](simulation.py)

## Colour study · Stage 1

[Download the self-contained study](Sixth-Berth.html) via the raw file button and open the saved HTML in a WebGL 2 browser. Pick a view from the top menu or jump to a floor below. Drag to look around or orbit a cutaway. Scroll to zoom, use WASD to travel, Q/E to descend or rise and Shift for speed. H hides the interface. Reset restores the selected view. Cart eye resets to 1.03 m above its floor. The free camera passes through scenery. Explore runs independently.

[Mountain and rail](views/01-ridge.webp) · [Spiral through the Loop](views/01-clock.webp) · [Station structure](views/01-station.webp)

The southern ramp tread is clear in the study to open a view of the face. The rails remain opaque. The train is parked at the three stops to check scale. Site support locations, the envelope, glazings and massing of the unoccupied slopes are schematic. Rebuild with `node build.mjs` after installing the game dependencies. [Scene geometry](model.mjs) · [View controls](viewer.mjs) · [Plan data](layout.json)

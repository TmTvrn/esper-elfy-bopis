# Shell seat: back-of-house architecture (model.mjs)

All changes are in `spring-arcade/model.mjs`, called from the end of `structure()` through `bohShell()`, plus in-place edits in `site()`, `skyline()` and the DOCK lid. Guest-side architecture is untouched. Palette: §15 "Go Away Green" family (`GAG`) for service skins, crew navy and mist for the campus, warm orange and safety yellow as the 10 % accent (§7).

## West crew wing (§9 square and stepped, §3 rock, §5 layers)
- Rock podium (strata `brow`) at both stair cores and strata footings under the colonnade, so the building grows out of the landform.
- Station colonnade with a continuous navy fascia and lit soffit line, raking brackets carrying a cantilevered Loop terrace, a planted bed along its edge, a glazed curtain wall with orange sun fins, solid warm LOCK wall, deep lit eave.
- Clock-in entrance: glazed shopfront under a hood, rock piers, sign. Power room (MEP) in Go Away Green louvres.
- Roofline: stepped pylons, two rooftop stair pavilions with lit bands, crew garden roof with parapet, three planted terrace tiers, two clerestory monitors, goo tanks recoloured and louvred, pergola lawn with sunshade tables.

## DOCK air freight (§15)
- Hangar hall z 63.5 to 84 (12.6 m), ribbed with pilasters, courses and a lit clerestory; rock feet on the north and west.
- West wall has three roll-up doors for the dock seat's berths: berth 1 z 62 to 67, berth 3 z 71 to 76, berth 4 z 78 to 83 (4.8 m tall, props keep 0.3 m off x -65).
- Roof hatch x -60.5 to -48.5, z 67 to 81 with hazard coaming, two leaves opened 65 degrees on struts, a lit landing ring, a four-leg gantry with runway girders, bridge and trolley, and a pallet caught mid-lift.
- Low inspection zone z 56 to 63.5 stays under y 10.1 so the train envelope (track along z 60 at y 12) is clear. The freight lift head FL-DK0/1 is a Go Away Green tower with chevrons, lit shaft window and rock footings, topped at 9.9 m.

## Receiving yard
- Painted hover berth ring under ANCHOR.hover, bay lines, hazard edge, bollards, pallets waiting for the carrier, four light masts, planted screen wall to the crew yard with a gate gap, gate house and raised boom at the freight road.
- Loading canopy: four butterfly bays on navy columns with lit soffit stripes (replaces the old flat canopy).

## Underway base shell (level B) and portals
- Reads `D.floors.B`, so it follows the plan seat's wider floors. Boundary walls are found from a 0.5 m occupancy grid (junctions stay open): pale wall, dark plinth, sector stripe (spine coral, south teal, north amber, spur violet), cornice.
- Flat lit soffit plus stepped arch ribs every 3 m on straight runs, cove strips at the spring. The ground plates are now cut under the Station slab so the Underway is a real room, not a slot under the earth.
- Station portals: every Station core that has a B twin (stairs and lifts) gets a frame, lintel, chevrons and an "Underway" plaque on its door face. Crew-side cores are bright; cores inside the park are Go Away Green.

## Merged requests
- Covered `plan/model-basin.patch` in my own way: ground plates are cut around `D.site.Basin` and the entrance channel (x -125 to -116, z 112 to 139), the basin floor is 1.5 m below the water, the Basin site area is not paved, the north hedge starts east of x -112 (i >= 11), and `crest()` skips level B. **Do not apply the patch again.**

## For the integrator
- Track versus hover pose: the track passes (-92.5, 68) at y 11.2 and (-96, 77) at y 10.7, inside ANCHOR.hover (-91, 18, 70) whose hull spans y 12.5 to 23.5. Raise the hover pose above about y 22 or shift it east/south of x -80, or reroute the track.
- No plan.py change is required. If the DOCK room is ever made taller than 8.1 in plan, the hall roof (12.6 m) is drawn independently in model.mjs.

## Open ideas
- Night pass for the hatch beacon, soffit stripes and the portal chevrons (the `look` seat).
- Hangar door leaves, a tentacle-catch cradle on the west leaf, planted screens on the north wall.
- Ceiling is a lit flat colour (unshaded underside in the viewer); the lighting seat may want a real light rig.

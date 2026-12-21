# blk-c22: amenities along the longest family walk (level 0)

Walk measured on verify.py's 25 cm grid (public floor, spring and solids removed, 1.0 m body): north-east corner (39.2, 81.2) round the west side of the spring to the Star Post checkout (-34.8, 0.8), **119.9 m**. Levels 1 and 2 are shorter (104.9 m, 103.7 m).
Before: no guest bin, recycling, drinking water or extinguisher on it (the only extinguishers are crew-side in art-crew.mjs and crewfit.mjs). The one first-aid room (HELP, x 18..21.8, z 2.5..7.7) is 43 m of walking from the nearest route point and 105 m from the NE end.

File: art-candy.mjs only (`amenities()` at the end, group `amen0`). No plan.py solids, so verify.py is unchanged (61 rooms of 61, 37,143 disjoint pairs).

| Post | Wall face (solid) | Centre x, z | Faces | Route m | Contents |
|---|---|---|---|---|---|
| E | east shell wall, between the R3 and R2 runs | 39.85, 69.5 | west | 9 | extinguisher on a slate back plate |
| A | R3 west screen, x 15.0 | 15.0, 63.0 | west | 37 | waste + recycling, water, extinguisher, first-aid kit |
| B | PL-N1 east end, x 3.4 | 3.4, 50.3 | east | 49 | waste + recycling, water, extinguisher |
| C | PL-W1 north end, z 31.4 | -22.4, 31.4 | north | 80 | waste + recycling, water, extinguisher, first-aid kit |
| D | MEP0 riser east face, x -26.6 | -26.6, 14.5 | east | 102 | waste + recycling, water, extinguisher, first-aid kit |

Each post is at most 0.45 m deep, 2.6 m wide, 3 to 8 m from the route line, never on a lift door or a stair refuge. Waste = slate body, amber lid, flat slot. Recycling = green body, mint lid, diamond opening. Water = cream plate, steel low basin, lit blue filler. Fire = red cabinet, red plate. Aid = green cabinet, white plus, no red cross.

| Need | Worst walk to the nearest one, any point on the route | Before |
|---|---|---|
| waste, recycling, water (A B C D) | 35 m (at the NE end) | none on the route |
| extinguisher (E A B C D) | 23.7 m | none on the route (25.7 m even before B, so B was needed) |
| first aid (room + kits at A C D) | 35 m | 105 m |

Shots: `blk-c22/c22_<stop><post>[c|N]-before|after.jpg` (c = cart eye 1.03 m, N = night).
Handoff: signs.mjs has no arrows for these posts. Not edited (c10b holds it).

# crewfit: the working crew rooms

Seat file: `docs/plans/park/spring-arcade/crewfit.mjs` (blockout only: flat colours, instanced primitives, no textures). Before and after pairs sit beside this note, taken at eye height on the plan seat's merged base.

## What was built, and why

Guide anchors: §2 squeeze-and-reveal, §7 60/30/10 plus grayscale steps, §9 shape language and storytelling props, §12 night, §15 hiding the machinery. The crew side is still a designed place, so each job gets one colour and one shape idea.

| Room | Built | Why |
|---|---|---|
| CRW0 Clock in | Low gateway with sun crest, two time-clock pylons, living welcome wall with sun disc and lantern cloud, notice wall, small radio rack, directory totem, four colour stripes (clock in, lockers, wardrobe, show control) plus an amber one to BRIEF, Today screen corner | §2: compress at the door, then open to 5.2 m. The only round, warm gesture faces the door. Radio rack and notices stay here, the full briefing moved to BRIEF. |
| BRIEF Team briefing | Presenter dais and screen, lit lectern, radio wall with LED cradles over the plan's Radios locker, amber and slate benches with cushions, perch rail, rota cards over the board, baffles, pendants, tea and coffee station | Seats face south toward the screen, matching the plan's bench backs. Entrance stays open on the south-east. |
| LOCK Changing | Six locker banks in three sizes: bulky gear (indigo, tall doors, vents, kick flaps, drying cupboards), standard (teal, 2 tiers), compact (sky, 3 tiers). Benches with a 1.4 m turning gap, hook rails, bags, hanging size blades, full-length mirrors | Size reads three ways: colour, door rhythm and sign. L* steps (pale, mid, dark) survive grayscale (§7). |
| Showers and WC (inside the suite) | Roll-in stall with fold seat, rails and wheel badge, three curtained stalls, accessible WC with pull cord, three WCs, basin run with a knee-space bowl and mirrors, universal change room, wet/dry mat | Step-free throughout. Walls stop at 2.77 m under the plan's roof plate. |
| Ready walk | Teal to gold floor ribbon with chevrons, dressing-room mirror with bulbs and a "stand here" marker, plum stage door at the Loop partition gap (z 31 to 36) with brass frame, tied-back curtains, swags, lit sill, planters | §2 reveal: the first sight past the curtain is the Sluice void. |
| PERF Wardrobe | Fitting dais with three-panel bulb mirror and screen, costume lockers with crests and hat boxes, three garment rails, wig wall (30 blank heads, wigs), prop wall, costume care table, spare rail, chute hatch to the Laundry | Plum, rose and gold with the costume shapes as the storytelling props (§9). |
| CTRL Show control | Monitor wall (15 screens, one overview), console with faders and buttons, wing desks, status lights, light tower, three chairs, glazed gallery | Indigo and signal cyan so it reads as the cool room beside warm wardrobe. |
| LAUN Laundry (B) | Six washers facing six dryers across a drained aisle, bubble wall, folding stacks, clean costume rail, sorting trolleys, chute from the Wardrobe, ducts | Aqua zone on a CREW-palette room. |
| MAINT Maintenance (B) | Two shadow-board benches with silhouettes, parts shelving, machine guard and hoist, tugger cart on stands in a marked bay, red tool chests, eyewash, striped east doorway | Hazard yellow and ink. The story prop is a tugger on stands. |
| MEP Power | Four switchgear cabinets with LEDs, tape border, cable trays | Replaces my first maintenance corner. |

Night: warm pools in `nightcrewfit0`, `nightcrewfit1`, `nightcrewfitB`, one coloured light per zone.

## Notes for the integrator
- Groups are `crewfit0`, `crewfit1`, `crewfitB` and `nightcrewfit*`, so floor cutaways keep them.
- Ready walk uses the Loop partition gap at x −40.15, z 31 to 36 as the stage door. The cross aisle is 1.2 m wide where CTRL sits north of it (x −57.5 to −54). Consider moving CTRL 1 m north or shortening the locker banks by 1 m.
- The Showers suite roof plate (fittings.mjs) hides its interior in cutaway views. Eye-level views show it.
- The B level has no ceiling or base walls yet in the viewer, so LAUN and MAINT read open.
- Sign textures: about 40 canvas textures, fine at this size.

## Open ideas
- Real glazing between CTRL and PERF, a laundry hoist link up to PERF, and wet-room tile bands in the plan's shell seat.

# Crew campus (seat: crew)

Source: `docs/plans/park/spring-arcade/crew.mjs`. It dresses HUSH, CAFE and PLAY on the west Loop (level 1) and adds night lights in `night1` and alien crew figures in `people1`.

Design guide cites: "A shift worth working" (Wonder Wheel brief), §5 planting layers and "one thread through everything", §7 60/30/10 palette, §9 shape language and props that tell stories, §12 night layers, §13 sound zones.

## The shared thread
A **lantern tree** (timber trunk, layered round canopy, amber seed lanterns on cords) in a timber planter, plus warm timber slats and one amber glow, repeats in all three rooms. Each room keeps its own palette and value so they separate in grayscale:

| Room | Dominant / secondary / accent | Value |
| --- | --- | --- |
| HUSH | dusk indigo and moss green / sage and timber / peach glow | dark, calm |
| CAFE | cream, lime and teal / timber / orange | light, bright |
| PLAY | plum / orange / mint | mid, saturated |

## HUSH sleep garden
- Exactly three pods (the plan items), each with a timber-slat cocoon, a sage barrel canopy, a lit peach ring and underside, curtains, a step, rug, bedside lantern and pendant.
- Each pod sits in a cove: timber side fins and a staggered slat privacy screen, open at one side.
- Quiet lounge in the freed space: a hero lantern tree in a ring bench under a skylight well, two curved daybeds, a reflecting pool with stepping stones, reeds and glowing lilies, an egg chair, a meditation deck, a reading nook, a moss wall and a planted arbor entrance with a stepping-stone path.
- Buffer to the kitchen (§13): a full-height timber-fin acoustic wall along x -52.6 (z 0.3 to 11.4) backed by stepped planters and trees on the sleeper side, then thick planting along the north half. Lilac acoustic clouds hang from the ceiling.

## PLAY crew games
- Two table-tennis tables on a plum court mat with mint markings, a rally ladder board and felt baffles hung overhead.
- Arcade bay: six cabinets (abstract screens, lit marquees), two racing cabs and a prize cabinet along the east wall, neon ribbon overhead.
- Game table with hex inlay and stools, a game-box shelf, a bean-seat ring on a round rug, and a bouldering wall with three coloured routes beside a stacked-strata crag and crash mats.
- Slat-and-planter noise baffle against the Wardrobe side.

## CAFE free kitchen
- Dressed serving line with four colour-coded stations (Soup, Hot, Greens, Bakes), tray rail, lit heat bars, a suspended hood and menu signs.
- Varied seating: the eight communal tables with centrepieces, two east-wall booths, and a high bar with stools in the annex.
- Annex (see "For the integrator"): micro-kitchen wall, coffee bar with a queue, hydration station, tray return with three sorting bins, timber plank floor.
- Two skylight wells, hanging gardens, acoustic clouds and lantern trees.

## For the integrator
- crew.mjs keeps the existing plan items (3 pods, 8 CAFE tables, `prep` island, one PLAY table) and builds around them. Nothing in `plan.py` has to change.
- The CAFE annex uses floor just north of the room (x -52.5 to -40.2, z 11.5 to 16.3), which has no plan item in it. If the plan seat resizes CAFE, move or widen the room to cover this strip. The lift WL-W starts at z 16.5 and is kept clear.
- The second PLAY table and the arcade, bean and climbing pieces are decoration only and have no plan items.
- Keep the stair exit at (-41, 4.5) clear: booths stop at z 3.4.

## Open ideas
- Make the pod cores themselves openable (they are the plan's dark boxes) and show a visible bed.
- Real light wells need an opening in the Loop lid, which is the shell seat's file.
- Add a laundry nook and radio-charging wall near LOCK to complete the "lockers to floor" walk.

Images: `before-*.jpg` and `after-*.jpg` per room (eye height, 1280x720).

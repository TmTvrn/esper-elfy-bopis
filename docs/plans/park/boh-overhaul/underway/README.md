# Underway seat: the utilidor as a designed place

Branch `claude/boh-underway`, one source file: `docs/plans/park/spring-arcade/underway.mjs` (visual only; `simulation.py` untouched). Merged with `origin/claude/boh-plan` (03cb2386), so it dresses the widened Underway: south corridor z 9-18, north z 47-57, the west utilidor, PLAZ, the three plan niches, the dock lobby with FL-DK0 and FL-DK1, the CREW lift, LAUN, MAINT and the tugger depot.

Guide sections: §15 (hide the machinery from guests, design what crew see), §9 (shape language, props that tell stories), §7 (60/30/10 and grayscale), §12 (night), §2 (squeeze and reveal at the plaza).

## What is built

- **Six colour-coded sectors**: 1 CREW teal (west utilidor), 2 SPINE blue (spine, plaza), 3 TIDE amber (south corridor), 4 WORKS magenta (north), 5 DOCK green (lobby), 6 SEED violet (spur). Teal, amber and magenta are the plan's `SECW`, `SECS` and `SECN` accents, read from `layout.json`. Each sector has its own wall tint, band at hand height, pilasters, pipe rack, floor stripe, ceiling and badge (number inside a round, square or pointed plate, so it still reads in grayscale).
- **Street names inside sectors** (Tide Way and Orchard Row, Works Walk and Clock Lane), shown on split-colour **sector gates** at junctions. Each gate's two faces carry the badge of the sector you are entering. Nine **"you are here" map boards** are drawn from `D.floors.B` and the lift and stair items, with a red pin, sector chips and a pipe colour key. The plaza board is double size and a sign tree stands over a compass rose in the plaza.
- **Lanes from the data**: south, north and west tugger and walking lanes are read from `layout.json` items (`lane` TUG and WALK, `stripe`, `park`), then painted over the plan's pads (graphite lane, yellow edges, dashed centre, footprints in the walking lane). Raised kerbs with bollards separate them, the south lift island carries hazard-striped edges, and zebra crossings mark stair and spur crossings. The spine has no straight lane, so tuggers jog: east of WL-W (x -44.6..-41.6), across a hatched shared zone under the plaza (z 37-40), then west of the OPS lifts (x -47.9..-44.95, with a 0.7 m walking refuge). The depot gets charge posts.
- **Overhead**: colour-coded pipes (blue water, yellow air, orange steam, teal chilled, green drain, red fire, slate power), cable trays on brackets, spiral and square ducts on hangers, valve wheels. Ceilings change by place: round barrel vault (Tide Way), pointed ribs (Orchard Row), square beams and lit coffers (Works Walk and the spine), clock medallions with a different hour on each dial (Clock Lane), teal coffers (west), pointed lobby vault, narrow violet vault on the spur and rotundas over the plaza and corner plazas.
- **Portals**: all 17 stair and lift landings get lit jambs, an arch in the sector's shape, a name lintel, a canopy and a station mat. Stairs show a lit rising stairwell.
- **Living**: electric tuggers pulling tote trains on every lane, two parked and charging in the depot; 19 recesses beyond the walls (break niches with bench, water station, notice board, vending cabinet and a mascot head left on a bench beside a half-eaten lunch; wardrobe and prop carts); the plan's three niches get the same sector colour and rotated planters come from the plan; costumes drying in the laundry; wheels and a half-built machine in maintenance; mirror domes at blind corners.
- **Night**: sector-coloured LED lines on kerbs and wall feet, cyan island edges, lit portal mats and a lit plaza rose (group `nightB`).

Screenshots: `after-*.jpg` and `before-deck.jpg`, `before-under.jpg` (taken at 514374e7 before the plan widened the floors, so camera positions differ).

## For the integrator

1. **Ground slabs run through the Underway.** The three ground boxes in `model.mjs` `site()` (520 m, 300 m and 260 m) sit at y -2.3 to -0.1, so every Underway ceiling above 2.2 m reads as soil. `underway.mjs` wraps `ctx.finish` and splits them around x -71..41, z -1..83 (the Station slab at y 0 covers that whole hole; verified against `floors['0']`). The proper fix is to do the same in `site()`; then delete `carve()`. Note the basin patch also splits those slabs; the two edits do not overlap.
2. **Shell seat: level B base walls** need openings where my recesses poke beyond the boundary. The list is `NICHES` in `underway.mjs` (edge, line, range). Walls I draw (dado, band, pilasters) sit 0.14 to 0.3 m inside the footprint and skip those ranges.
3. **Plan seat pinches**: FL-SE (z 12-15) sits 0.35 m south of the island line; the OPS lifts leave only 0.7 m beside the spine tugger lane; ST-SW and ST-SE portals open onto the south tugger lane (zebra drawn); the north lane passes 0.2 m below the ST-NW core face (z 52.05 start used).
4. **Camera**: no viewer entries added (look seat). Good cameras: south lane (-33,-2.9,10.5) to (30,-3.2,10.5); plaza (-44,-2.9,31) to (-30,-3,35); west (-49,-2.9,25.5) to (-68,-3,25.5).

## Open ideas

Hand-painted sector murals (a different alien creature on each sector wall), a turntable in the plaza for tugger trains, wall-mounted tote chutes at the lift doors, a staff clock-in kiosk at CREW and a live tugger loop animation.

# Claude round two · combined lab at 69fef82

Four parallel reviewers checked [the combined lab](https://github.com/TmTvrn/esper-elfy-bopis/tree/69fef827ec6f572250a8114cc2cd50adcb979955/art-source/shelf-atlas/display-lab), one per item of the round-two assignment on issue #1. They used the owner's working assumptions:

- a violet pin connects the floors;
- windows may demonstrate their own line;
- a game piece may be a guest;
- a prop is preferred over unrelated repeat stock;
- both store and package names stay;
- the scenic promenade has a separate glass lift;
- the 44 s race stays on the promenade.

Each file tags its claims as verified (with file:line or a capture) or proposal. Screenshots stay local because they show private Display Lab art. Every file gives its repro queries.

| # | File | Result |
|---|---|---|
| 1 | [casting.md](casting.md) | The counts reproduce: 53 cross-line cases, 30 retail overlap and 23 borrowed windows. Read individually, 40 are true duplicates and 15 are legitimate. The tool flags six own-line figures as borrowed. There are ten keep, move or replace calls, all using live pickable figures. The controller window should use Tracewalker and The Ion Gremlin. None of the 22 reserves has a mesh. |
| 2 | [family-trip.md](family-trip.md) | The trip from Luna Line through the WC, lunch, lift, Mab and checkout is walkable. **The guide never uses the Lantern Lift** (`levels.js:43`), so coming down from 02 it routes the family onto the steep ramp. Re-entry gets stuck at the 0.17 m gap between Bolt Crew and Ollo, which also hides the CHECKOUT sign. The tightest point in the occupied checkout aisle is 1.79 m. |
| 3 | [lifts-freight.md](lifts-freight.md) | At 69fef82, **a freight passenger against a wall or rear corner can't choose a floor** (`freight.js:6`). Codex changes this check in 6572cbc; see the recheck section. The 3 m swept turn passes on all three floors, but the jack must start its turn on 02 within a 0.68 m band. Lantern 01 has 1.68 m of landing depth, facing Alpine Express. Several visuals and colliders don't match: scarab ornaments, corner posts, rail gems and the gate posts have no collision. |
| 4 | [visibility.md](visibility.md) | **Neon Hushlurk vanishes in gray** against the teal slot (67 vs 75). Adopt it for identity, but brighten it and darken the slot. For Mab, keep the original on the shelf for now. Of the five round-one bays, 12 and 21 are partly fixed and 07, 11 and 24 are not. The gallery walls disappear against the ceiling in gray. |

## Top fixes across the four reviews

1. Let the route planner use the Lantern Lift for families. Keep it off for the race. (`levels.js:43-45`, `directory.js:49`)
2. Make freight boarding cover the whole cabin interior, and add a test that walks into every wall and corner (`freight.js:6`). Recheck at 6572cbc.
3. Brighten Hushlurk's Neon colors by about 15% and change the Split Grins slot backs from `#137575` to `#123140` (`cabinet-wall.js:48`).
4. Put a CHECKOUT/LIFT sign above the Bolt Crew sightline. Add a floor arrow east of Ollo, and close or widen the 0.17 m gap.
5. Swap Tracewalker and The Ion Gremlin into front9. In `toy-homes.mjs:173`, count only pickable figures when checking that every stop keeps a toy.

Round three continues in [../round-3/](../round-3/).

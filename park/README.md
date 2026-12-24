# The Sixth Berth

![The way in at dusk: the lit Wonder Wheel sign over a tunnel that ends at the blue spring](docs/views/park-front.webp)

A toy store inside a mountain, on a bay with a lake, a beach and a train that runs through the roof. Three floors of shops, food and rides turn round a spring where a water keeper holds up a small boat. Underneath lies the Underway, where the crew moves everything. You can walk all of it, watch a day pass, take the guided tour or work a day at the pickup counter.

**Open it.** Save the raw [Sixth-Berth.html](Sixth-Berth.html) and open it in a desktop browser. It is a big scene, so give it up to a minute. That file is rebuilt when work reaches `main`, so on a branch it can be older than the source. To build the park as it stands, install its packages once with `npm ci` and run this here:
```sh
npm run dev                         # http://127.0.0.1:5180/, reloads when a file changes
npm run build                       # writes Sixth-Berth.html, one file, works offline
npm run build -- --web out          # writes a folder for a web server, quicker to load
npm run plan                        # after a change in plan/: writes data/layout.json
npm run check                       # everything that can be proved without a browser, about three minutes
```

The [handoff](HANDOFF.md) lists what to try first in the pickup game, what was checked and what is not finished.

The plan and its checks need Python 3 with numpy, scipy and shapely; the picture bakes also need Pillow.

| Key | |
|---|---|
| W A S D, mouse | walk, look |
| Shift, Z | hurry, go slowly |
| E or click | touch what is in front of you, call a lift, sit down |
| M, Tab | map; in a shift, map and jobs |
| Esc | let go of the mouse, then stop walking |

## The floor plan

![Station, the ground floor](docs/sheets/station.svg)

[Station](docs/sheets/station.svg) · [Loop](docs/sheets/loop.svg) · [Attic](docs/sheets/attic.svg) · [Underway](docs/sheets/underway.svg). They are drawn from [layout.json](data/layout.json), so they always show the park as it stands.

- **One center.** The front door opens onto the Keel, a straight view to the spring. A ring of open floor runs round it on every level, and most lands open onto it. A brass line in the floor leads home from the far corners.
- **Lands with edges.** Fourteen lands, each with its own roof, floor, metal, light and sound. You pass from one to the next through a gate, a change of floor or a narrow place.
- **Crew on one side, and below.** Everything west of the Goo Sluice belongs to the crew: drive-up, stock control, clock-in, kitchen, sleep garden, wardrobe and dock. The Underway joins it to every corner of the park, so stock and waste rarely cross a guest.

## Where things are

| Folder | Holds |
|---|---|
| [`src/`](src) | The park's code, by land and by job. It starts at [main.mjs](src/main.mjs) |
| [`plan/`](plan) | What stands where, in Python, and the checks that it can be walked and served |
| [`data/`](data) | What the plan and the bakes write, and the tables they read |
| [`assets/`](assets) | Pictures, models and fonts |
| [`tools/`](tools) | Development page, build, bakes and checks |
| [`docs/`](docs) | The documents below, floor plans and reports |

[Architecture](ARCHITECTURE.md) says how these work together and how to add something.

| Read | For |
|---|---|
| [The lands](docs/lands.md) | One filled worksheet per area: story, landmark, light, sound, little things, what is still missing |
| [Things to find](docs/things-to-find.md) | The small secrets, and where they are |
| [A day at work](docs/game-day.md) | The full pickup game: a week, a cart you ride, a crew, a manager and a spree. How it plays and how it is built. [Driving](docs/driving.md) has the numbers |
| [The interface](docs/interface.md) | How every screen is laid out, lettered, colored and moved, and what we took from six public design guidelines |
| [Work a shift](docs/shift.md) | The pickup game in the park, and [what it reads from the plan](docs/shift-data.md) |
| [Checked against the guide](docs/guide-check.md) | Every rule of the design guide, with the place in the park that meets it or still falls short |
| [Service tests](docs/service.md) | Lifts, doors, checkout, meals and pickup at the busiest hour |
| [Merchandise](docs/merchandise.md) | What stands where, and the counting rules |
| [Round 3 record](docs/round-3/README.md) | The drawing before this one, its decisions, tests and color study |

The [design guide](../docs/plans/park/theme-park-visual-design.md) leads. [Environment art and day/night lighting](../docs/plans/park/environment-art.md) comes next.

Handy in the address bar: `?still` stops all motion, `?near=x,z,r` draws only what stands near a spot, `?eye=1.05` walks at seated height, `?shift=bot&seed=3` plays a shift by itself, `?day=friday` opens the week of [a day at work](docs/game-day.md) on that day, `?guest` hides what is only for design review: map jumps, the list of views, cutaways and studio looks.

## Open for Steven

Four choices are built so they can be judged, and each is easy to turn back:

1. **Where orders are picked.** Most lines come from stock control, as the guide says. At least one line of each order comes from a public shelf, so every order also walks through the park. `pickFrom` in `src/shift/sim/shift.mjs` switches it.
2. **Shelves look full.** Display copies of real products fill the faces. What can be sold is unchanged.
3. **The pickup shift lives in the park.** Order 4471 is one of its shifts. The gray store it came from is [archived](../archive/README.md).
4. **Each land has its own metal and floor tone.** Brass is kept for the spring and the way home. `lands.mjs` holds them all.

## Third party

The signs are lettered in Fredoka, Copyright 2016 The Fredoka Project Authors, under the SIL Open Font License 1.1. The font (inlined) is in `src/style/lettering.mjs`, its license in `assets/fonts/Fredoka-OFL.md`. The interface is set in the two faces of `src/style/type-faces.mjs` (OFL 1.1, `assets/fonts/type-faces-OFL.md`). Each land also has a display letter of its own, sixteen fonts from Google Fonts under the same license: `src/style/land-letters.mjs` holds the letters in use, `assets/fonts/land-lettering-OFL.md` names every author and carries the license. None of them is covered by the park's own terms.

What falls over in a day at work is moved by Rapier 0.21 (https://rapier.rs), Copyright Dimforge, under the Apache License 2.0. It comes with the park's packages, unchanged; `tools/lib/engine-pack.mjs` only packs its WebAssembly smaller. The full license is in the first lines of the built page and in `node_modules/@dimforge/rapier3d-compat/LICENSE`.

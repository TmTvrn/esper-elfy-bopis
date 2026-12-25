# How the park is built

Python decides what stands where and writes it down as numbers. JavaScript reads the numbers and draws. Coordinates are meters in both: x east, z north, y up, and the front door is at 0, 0. Levels are named `0` Station, `1` Loop, `2` Attic, `B` Underway and `G` the Grin's lower floor.

## Folders

A file under `src/` imports only from its own folder and from rows above it, and no land imports from another land.

| Folder | Holds |
|---|---|
| `src/core` | Shared ground: the scene, the prop kit, the clock, math, colors, random numbers, the table of lands |
| `src/render` | Light, lens, sky, water, power, and leaving out what cannot be seen |
| `src/style` | Lettering, signs, walls, floors, ceilings and paintings in the manner of each land |
| `src/sound` | Every sound, made from oscillators and noise |
| `src/building` | The mountain, the slabs, towers, stairs, streets, the spring and the room fittings |
| `src/props` | Furniture and small things that more than one land uses |
| `src/people` | Figures, friends, hosts and walking crowds |
| `src/merchandise` | Packs, full shelves, shelf light, logos, and the prints of the [print shop](../studio/print-shop/README.md) |
| `src/motion` | What moves by itself, and the shows on the hour |
| `src/lands` | One folder for each land, holding what only that land has |
| `src/crew` | The crew's side and the Underway |
| `src/outdoors` | Lake, beach, train, car park, cliff and the way in |
| `src/guest` | The page around the picture: views, map, passport, tour, touching things |
| `src/shift` | The pickup shift. `sim/` is the whole job as plain data and runs without a page |
| `src/shift/day` and its neighbors | [A day at work](docs/game-day.md): the full pickup game, one folder for each part of it |
| `src/assembly` | What is built, and in which order: one list for the whole park, and one for each level or group of displays |
| `src/frame` | One frame after another: the clock, the picture, and `window.study` for the console |
| `src/main.mjs` | The page: builds the park, puts a camera and a light in it, starts the frames |
| `plan` | The floor plan. `areas/` lays out each part of the park, `checks/` walks it |
| `data` | `layout.json` and `stock.json` are the plan; the rest are tables and results of bakes |
| `tools` | `dev`, `build` and `check`; `bakes/` write pictures and tables that are kept; `lib/` is the one server and browser they share |

## From plan to picture

1. `plan/modelled_rooms.py` holds the rooms where they were first modelled. It is finished: the room code still draws at those places.
2. `plan/build_layout.py` runs the files in `plan/areas/`, which move those rooms and lay streets, walls, props, signs and jobs with the verbs of `plan/layout_kit.py`. The result is `data/layout.json`.
3. `plan/merchandise.py` puts the products on the shelves and writes `data/stock.json`.
4. The page loads both. `src/assembly/build-steps.mjs` lists every building step in order. The finished rooms draw first, at their modelled places. Then each land draws its new work, straight in the present plan. The streets come last, with every prop of the plan.
5. `src/core/relocation.mjs` carries the finished rooms from the modelled place to the present one.
6. `ctx.finish()` gathers the boxes and packs into a few large batches. Light, power and motion are wired to what then stands there.
7. `src/assembly/finished-rooms.mjs` takes the old things out of a room that was rebuilt after its picture and sets the new one in, while the page still loads. The first is the Little Lagoon. Products, guests and names stay as they were.
8. Each frame runs the clock, asks the culling what can be seen, and draws through the lens.

`data/modelled-rooms.json` is the drawing as it was first modelled. Nothing writes it any more, and nothing should.

## How to add

**A prop.** Call `define('mushroom_lamp', b => ...)` from `src/core/prop-kit.mjs` in `src/props`, or in the land's folder if only that land has it. The front looks along -z. Place it from the plan with `put('mushroom_lamp', '', '1', x, z, turn)`; a third part in the name, as in `bench_market`, is the land's own version. Give its footprint in `data/prop-sizes.json`, width then depth, or `null` if it hangs. Then run `npm run plan` and `npm run check`.

**A land room.** Add the room in the land's file in `plan/areas/` with `new_room`, and what blocks the way with `new_solid`. Draw it in a file of its own in `src/lands/<land>/` that exports one `buildSomething()`, and add that to its level's list in `src/assembly/`. Draw in the present plan's coordinates; new work is not carried.

**Something to touch.** A prop answers when its name belongs to a family in `src/guest/touch.mjs`. Anything else says so itself while it is built: `addTouchable({name, verb, level, x, y, z, r, h, mesh, act})` from `src/core/touchables.mjs`, where `act` returns `{title, text}`.

**Something that moves.** Use `every(fn)` from `src/core/clock.mjs`. At time 0 it stands in its still pose, so `?still` pictures always match. For a show on the hour, `since(x, z)` gives the seconds since the wave from the spring passed that spot, or -1.

**A sound.** Write a recipe among the others in `src/sound`, and play it with `cue(name)`, or `cueAt(name, x, y, z)` when it comes from a place. Sounds are silent until the guest presses Sound.

**Something in the pickup game.** Read [how it is built](docs/game-day.md#how-it-is-built). `node tools/day-shot.mjs out.jpg` takes a picture of a day without a window; with `--lab wrist` it opens one part alone.

**A check.** Rules about the plan go in `plan/checks/`, called from `walkability.py`. Rules about code go in `tools/checks/` as a plain Node script that throws. Add a line to `tools/check.mjs`.

**A baked file.** Put the tool in `tools/bakes/`. If it needs a browser, use `inPark(path, job)` from `tools/lib/browser.mjs`. A baked file names its tool in its first line where it can, and is kept in Git.

## Rebuild the bakes

Run from `park/`. All of them overwrite their results.

| After a change of | Run |
|---|---|
| the plan | `python3 -B -m tools.bakes.worn_floor` and `python3 -B -m tools.draw_floor_plans` |
| a label, box, marquee or poster drawn in `studio/print-shop` | `node studio/print-shop/print.mjs build` from the project root |
| a shelf, a display or the shelf fill tables | `python3 -B -m tools.bakes.shelf_fill`, then `node tools/bakes/shelf-fill-skip.mjs` |
| a character model | `node tools/bakes/figures.mjs` or `node tools/bakes/shelf-figures.mjs` |
| the sculpts or the friends' portraits | `python3 -B -m tools.bakes.cast_models`, `python3 -B -m tools.bakes.friends_album` |

The models and portraits are read from `art-source/`, fetched with `git lfs pull`.

## Rules that keep the picture the same

- **Names are data.** The key of a building step is written on everything it draws (`ctx.src`), and lifts, lamps and lighting choose by it. Group, mesh and prop names choose lights, touch and motion. Renaming a file or function is safe. Renaming a key is not.
- **Order is data.** Every `ctx.group()` call opens a section, and relocation keeps a section together. The order of steps, of areas in the plan and of calls inside them decides which thing gets which number.
- **Seeds are data.** Two random formulas that differ in one constant are two formulas. Do not merge them.
- **The keys of `layout.json` are fixed.** Its items use short ones: `l` level, `k` kind, `b` box, `h` height, `p` palette, `i` its place in the modelled drawing.
- **Saved games and links live long.** Keep the names of stored values and of the options in the address.
- **`LANDS` and `ANCHOR` keep their names.** Python tools look those two tables up in the code by name (`plan/source_values.py`). The files they are in may move.
- **The park stands alone.** `src/` imports nothing from outside `park/`; finished prints from `art-source/` are copied to `assets/brands`. Order 4471 keeps the rules of the [archived gray store](../archive/README.md) in `src/shift/sim/order.mjs`.

A change that should not alter the picture must leave `git diff data` empty after `npm run check`, and must look the same at `?still`.

## How the code is written

- A file is named after what stands there: `lands/switchyard/turbo-puff.mjs`. When several files make one thing they share a folder, and `index.mjs` is where to start.
- `buildSomething()` draws, `runSomething()` keeps something moving, `createSomething()` returns an object to use.
- Export only what another file needs. Look in `src/core` before writing a small helper: random numbers, colors, curves, polygons, canvas pictures and textures are there.
- Prettier with `.prettierrc.json`. Short lists of points may stay on one line, as a table reads better than a column. `git config blame.ignoreRevsFile .git-blame-ignore-revs` keeps the big formatting commit out of `git blame`.

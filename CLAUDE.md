# BOPIS

A browser game (three.js): drive-up order picking (Safeway Drive Up & Go) in a Willy Wonka–like Toys R Us of alien wonder. Mega Man Legends low poly, swapped faces, Animal Crossing–style voices. Week One is the first episode.

## The design bible is the source of truth

`docs/` is a dark-theme HTML wiki of 12 pages. Open `docs/index.html` in a browser (works from `file://`). The design pages are Game, Store, Toys, People & Story, Look & Sound, Tech & Pipeline and Plan; Reference holds techniques, glossaries and the props checklist.

- `docs/data/manifest.js`: the pages, their sidebar groups and colors. Update `updated` when the bible changes.
- `docs/data/decisions.js`: every decision (D-###). Append only. To change one, add a new decision with `replaces: 'D-###'`; the old one shows as replaced and stops counting. `by: 'Claude'` marks a call Claude made for the developer (D-140); it shows as "Claude's call" and the developer can overturn it.
- `docs/data/questions.js`: open questions (Q-###). Each is placed by `page` + `section` into a `<div class="slots" data-section="...">` on that page, and all of them show on `questions.html`. `fp: true` marks questions the floor plan depends on; `proposal` holds Claude's suggested answer awaiting a yes or no.
- `docs/data/backlog.js`: task board. `docs/data/craft.js`: Craft Reference (ideas, not decisions).
- Pages hold decided content as HTML (`.fact` cards citing `decisions.html#D-###`). The sidebar, page headers and lists render from the data files via `docs/assets/bible.js`; styles are in `docs/assets/bible.css`.

## Published copy and comments

The bible is published as a private artifact: https://claude.ai/artifact/A33qjYTzK91qQ4qYr77KEV
It declares the `db` and `user` capabilities. The developer edits it in place: every block has an Edit button, questions have Answer / Approve / Reject, each page has Your notes. Each change is a document in the `edits` collection (`kind`, `target`, `page`, `label`, `before`, `after`, `at`, `status: new|applied`) and shows on the page as "not yet applied".

To pull edits: `ArtifactData` list `edits`, apply each `new` one to `docs/` (the source of truth: decisions, questions, page HTML), mark it `status: applied` with `update`, then republish `docs/index.html` with every changed file to the same URL. Pages swap in place (bible.js `go()`), so keep every page loading all `data/*.js` files.

Comments sent to Claude also reach the session: act on them the same way and resolve the threads you addressed.

## Demo

The playable gray box is published as a private artifact: https://claude.ai/artifact/QUxc9z8KFpMqJocgM6cJcH
`npm --prefix game run demo` builds the game and writes `game/demo/index.html` plus `game/demo/app.js`; publish `index.html` with `app.js` as its one supporting file to that URL. (An older single-file demo at https://claude.ai/artifact/TxhtSHYhxax7wn8hu36GYE is out of date.)

## Whiteboard

The game dev board is a Whiteboard artifact: https://claude.ai/artifact/GMqzCPcfJaA986sEkYCFmw
It shows the core loop, the task board (Now, Next, Later) and Claude's calls to check first. Its content lives in the board's own store (`board/meta` and `elements/*`, written with `ArtifactData`). Read it fresh before changing it, and keep its task notes in step with `docs/data/backlog.js`.

## Working rules

- Plain, clear language. No themed jargon in labels or navigation.
- When something the work needs is undecided, Claude decides it, records it as a decision with `by: 'Claude'`, and cites it on the page. Things that can wait stay open questions.
- Say each thing once, on the page it belongs to. Other pages link to it.
- When a question is answered: remove it from `questions.js`, add the decision to `decisions.js`, then fill in the page.
- Keep page text short and scannable.

## Order of work

1. Gray-box the store with grayscale cubes and walk it (done).
2. The gray box layout is the floor plan (D-141); the Store page has a plan drawn from the layout zones; redraw it when the layout changes.
3. Next: give the front-store departments set pieces and denser, less grid-like displays (T-019), add the fridge and freezer aisle, then prototype the pick loop.

## Gray box (game/)

Plain JavaScript on three.js (WebGPU renderer, WebGL 2 fallback), bundled with Vite. Run it with the `game` server in `.claude/launch.json` (`preview_start`), or `npm --prefix game run dev` (http://localhost:5173). `npm --prefix game run build` writes `game/dist/`.

The store is two halls (D-141). The front store is 80 x 50 m: a loop aisle around four blocks of gondolas, a center court with the landmark, departments along the walls and an east wing (video games, bedroom showroom, cafeteria with the band stage). A portal in its back wall opens into the Worlds hall, 160 x 108 m (x -40 to 120, z 50 to 158): a 6 by 5 grid of 24 x 18 m bays around a plaza, holding 25 brand worlds, each with big set pieces. Staff areas run across the back (z 158 to 168).

- `game/data/layout/` is the whole layout, in meters, as small JSON files put together by `index.js`. Edit numbers here; the dev server reloads.
  - `palette.json`: every gray value by name. Change the value hierarchy here, not in code.
  - `areas/*.json`: each department, feature or staff area, with its `zone`, floor tint, `product_value`, product `profile`, plain `boxes`, `fixtures`, and for set pieces `shapes` (sphere, cylinder, cone, torus or box, with `at` as the center, `size`, optional `rotate` in degrees and `alpha`) and `solids` (`[x0, z0, x1, z1, height]` rectangles bodies stop at, since shapes never collide). One file per part of the store; `worlds-row-1.json` to `worlds-row-5.json` hold the Worlds hall from front to back.
  - `profiles.json`: how a department's stock looks. `shelving.json`: shelving sizes. `views.json`: named camera viewpoints. `settings.json`: seed, lights, player spawn, overview.
- The code is in layers, and each file does one job (none is over about 100 lines):
  - `src/world/`: turns the layout into a `WorldModel` (boxes, solids, zones, stock locations). Plain data, no three.js, so tools and future mechanics can use it without drawing anything. `fixtures/` has one file per fixture type.
  - `src/render/`: the only place that uses three.js. `backend.js` creates the renderer (WebGPU, falling back to WebGL 2; `?renderer=webgl` forces WebGL). `instanced-boxes.js` draws boxes as instanced meshes in 20 m chunks so chunks out of view are skipped. `shapes.js` draws set-piece shapes.
  - `src/game/`: the player as plain numbers, collision on a spatial grid, zones, and `systems/` (movement, stopwatch, area tracking, HUD, rendering).
  - `src/input/`: key bindings map keys to actions; the game only asks about actions. `src/ui/`: HUD and start screen. `src/app/loop.js`: fixed 60 Hz simulation steps with smooth drawing in between. `src/core/`: event bus, spatial grid, seeded random.
  - `src/main.js` is the only file that knows about everything: it builds each piece and hands it what it needs.
- To add a fixture type: write `(ctx, options)` in its own file in `src/world/fixtures/`, register it in `fixtures/index.js`, then use its `type` in an area file. Non-product pieces take `tone` for their gray; `value` is always the product value.
- To add a mechanic: write a system with `fixedUpdate(dt)` and/or `frame(alpha, dt, now)`, add it to the loop in `main.js`, and talk to other parts through the event bus (`action`, `look`, `control:active`, `area:changed`).
- Check a layout with `npm --prefix game run check` (counts boxes, reports fixtures that overlap), then look at it: add `?shot=<name>` to the URL using a name from `views.json` (or `overview`) and screenshot the page. `window.bopis` exposes the layout, world, player and renderer for scripted checks.
- Grayscale value only, no color. Set pieces may use simple shapes so they are recognizable (D-144), still very low detail. Order from dark to light: outside ground and asphalt, staff areas, shelving, sales floor, walkways, walls, ceiling, products (0.58 to 0.88 by department), then signs, big displays, order staging and the landmark near white.
- Controls: click to capture the mouse, WASD or arrows, Shift run, Tab top-down view, T stopwatch, Esc frees the mouse. The HUD names the area you are standing in.

## Layout

- `game/`: the web game (Vite + three.js)
- `data/`: game data shared by tools and game (catalog, roster, orders)
- `tools/`: custom tools
- `art-source/`: .blend files and GPT Image outputs (kept out of the game project)

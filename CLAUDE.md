# BOPIS

A browser game (three.js): drive-up order picking (Safeway Drive Up & Go) in a Willy Wonka–like Toys R Us of alien wonder. Mega Man Legends low poly, swapped faces, Animal Crossing–style voices. Week One is the first episode.

## The design bible is the source of truth

`docs/` is a dark-theme HTML wiki. Open `docs/index.html` in a browser (works from `file://`).

- `docs/data/manifest.js`: the pages, their sidebar groups and colors. Update `updated` when the bible changes.
- `docs/data/decisions.js`: every decision (D-###). Append only. To change one, add a new decision with `replaces: 'D-###'`; the old one shows as replaced and stops counting.
- `docs/data/questions.js`: open questions (Q-###). Each is placed by `page` + `section` into a `<div class="slots" data-section="...">` on that page, and all of them show on `questions.html`. `fp: true` marks questions the floor plan depends on; `proposal` holds Claude's suggested answer awaiting a yes or no.
- `docs/data/backlog.js`: task board. `docs/data/craft.js`: Craft Reference (ideas, not decisions).
- Pages hold decided content as HTML (`.fact` cards citing `decisions.html#D-###`). The sidebar, page headers and lists render from the data files via `docs/assets/bible.js`; styles are in `docs/assets/bible.css`.

## Published copy and comments

The bible is published as a private artifact: https://claude.ai/artifact/A33qjYTzK91qQ4qYr77KEV
It declares the `db` and `user` capabilities. The developer edits it in place: every block has an Edit button, questions have Answer / Approve / Reject, each page has Your notes. Each change is a document in the `edits` collection (`kind`, `target`, `page`, `label`, `before`, `after`, `at`, `status: new|applied`) and shows on the page as "not yet applied".

To pull edits: `ArtifactData` list `edits`, apply each `new` one to `docs/` (the source of truth: decisions, questions, page HTML), mark it `status: applied` with `update`, then republish `docs/index.html` with every changed file to the same URL. Pages swap in place (bible.js `go()`), so keep every page loading all `data/*.js` files.

Comments sent to Claude also reach the session: act on them the same way and resolve the threads you addressed.

## Working rules

- Plain, clear language. No themed jargon in labels or navigation.
- Never fill the bible with undecided content. Undecided things are open questions; suggestions are marked Proposed.
- When a question is answered: remove it from `questions.js`, add the decision to `decisions.js`, then fill in the page.
- Keep page text short and scannable.

## Order of work

1. Gray-box the store with grayscale cubes and walk it (done: first pass).
2. Draw the floor plan from what works in the gray box.
3. Keep answering the open questions alongside.

## Gray box (game/)

Plain JavaScript on three.js, bundled with Vite. Run it with the `game` server in `.claude/launch.json` (`preview_start`), or `npm --prefix game run dev` (http://localhost:5173). `npm --prefix game run build` writes `game/dist/`.
- `game/data/graybox_layout.json`: the whole layout in meters, corner-to-corner boxes plus `aisle_blocks` that generate gondolas and product boxes. Edit numbers here; the dev server reloads.
- `game/src/builder.js` builds the cubes; shelving and products are batched as InstancedMeshes. `game/src/player.js` is the first-person box player with simple box collision. `game/src/main.js` has the renderer, input and HUD. `game/src/rng.js` is the seeded random.
- Grayscale value only, no color. Check layouts with fixed viewpoints: add `?shot=<name>` to the URL (`1_parking`, `2_entrance`, `3_aisle`, `4_front`, `5_window`, `6_shelf_close`, `6b_peg_hooks`, `7_lot`, `8_employee_lot`, `overview`) and screenshot the page. `window.bopis` exposes the player and scene for scripted checks.
- Controls: click to capture the mouse, WASD or arrows, Shift run, Tab top-down view, T stopwatch, Esc frees the mouse.

## Layout

- `game/`: the web game (Vite + three.js)
- `data/`: game data shared by tools and game (catalog, roster, orders)
- `tools/`: custom tools
- `art-source/`: .blend files and GPT Image outputs (kept out of the game project)

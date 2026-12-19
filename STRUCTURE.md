# Repository structure

Where things live. The [design guide](docs/index.html) holds the decisions; this page only maps folders.

| Folder | Purpose |
| --- | --- |
| [`game/`](game/) | Public game (order 4471, Vite + three.js). `data/layout/` holds the store data, `src/` the code, `test/` the Node tests and `tools/` the layout check. |
| [`art-source/shelf-atlas/display-lab/`](art-source/shelf-atlas/display-lab/README.md) | Private Display Lab and the **Explore store**. `floor/` is the walkable store (`play.js`), `lab/` the bay renderer, `tools/` its server (`serve.mjs`), tests and print scripts, `studies/` per-seat art work. |
| [`art-source/`](art-source/) | Other art sources and their license records: departments, landmarks, prompts, toy tests and the shelf atlas pages. |
| [`docs/`](docs/index.html) | The design guide (four HTML pages), plans and brand notes. |
| [`coordination/`](coordination/README.md) | Team work queue, handoffs, reviews and per-seat notes. `vendor/` holds vendor briefs plus the model cache builder (`vendor/stream/`). |
| [`research/`](research/) | Field notes and lighting study. |
| [`tools/`](tools/) | Repository checks: `check-repo.mjs` (hygiene and links), `check-sculpt.mjs` (GLB preflight) and the shared `lfs-pointer.mjs`. |
| `.claude/` | Agent launch configurations (`docs`, `game`, `display-lab`). |

Run `node tools/check-repo.mjs` before pushing. Game commands are in [CLAUDE.md](CLAUDE.md).

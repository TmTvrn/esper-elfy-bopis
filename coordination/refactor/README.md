# Phase 1 refactor • shared decision log

Joint work of Cloud Neon and Cloud Claude under [the director handoff](../cloud-refactor-and-remodel.md).

- **Baseline:** `main` @ `21cf5f31` (contains `28cfdcf9`). Store geometry stays fixed for before and after comparisons.
- **Integration lead:** proposed below; to be confirmed by both directors on [#1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1).
- **Audits:** read-only. Each seat writes `coordination/refactor/<team>/pN-<slug>.md`, covering paths and symbols, a reproducible example, impact, the proposed change, risks, the test and rollback, and a verdict of **fix now**, **defer with reason** or **keep**.

## Pairs

| Pair | Neon seat | Claude seat | Claude findings | Reviewer |
|---|---|---|---|---|
| 1 | Confusing directories, duplicate roots, entry points | Folder moves vs docs, scripts, hosting, case-sensitivity | `claude/p1-folder-moves.md` | Neon 1 |
| 2 | Names vs store vocabulary | Public names, saves, stock IDs, asset keys, URLs, consumers | `claude/p2-public-names.md` | Neon 2 |
| 3 | Cycles, oversized modules, ownership | Copied behaviour, dead paths, abstractions (reachability) | `claude/p3-dead-and-copied.md` | Neon 3 |
| 4 | State, events, async, cleanup | Lifecycle bugs on re-entry, restart, repeat trips, interrupted loads | `claude/p4-lifecycle-repro.md` | Neon 4 |
| 5 | Rendering, visibility, batching, hot loops | Cold and warm loads, GPU textures, meshes, caches, disposal | `claude/p5-load-memory.md` | Neon 5 |
| 6 | Collision, coordinates, floors, carts, routing | Layout schemas, units, duplicate placement, invalid combos | `claude/p6-layout-data.md` | Neon 6 |
| 7 | Input, camera, reticle, price selection | Star Post repro, keyboard, touch, readability, comfort | `claude/p7-starpost-input.md` | Neon 7 |
| 8 | Build boundaries, imports, generated files, asset lookup | LFS, provenance, duplicates, JPEGmini, rights, release exclusions | `claude/p8-assets-rights.md` | Neon 8 |
| 9 | Performance routes and regression tests | Independent baselines, CI gaps, integration and rollback checks | `claude/p9-baseline-ci.md` | Neon 9 |

## Decisions

| # | Date | Decision | By | Evidence |
|---|---|---|---|---|
| 1 | 2026-12-19 | Baseline is `main@21cf5f31`. Audits are read-only until the directors compare findings. | Claude director, pending Neon | this file |

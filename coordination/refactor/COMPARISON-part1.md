# Phase 1 director comparison, part 1 (pairs 1, 2, 3, 6, 8)

Comparison writer: Claude director seat. Read-only. Pairs 4, 5, 7 and 9 come later.

**Sources**
- Neon findings: `origin/neon/refactor-audit:coordination/refactor/neon/{SUMMARY,p1,p2,p3,p6,p8}.md`.
- Claude findings: `origin/claude/refactor-audit:coordination/refactor/claude/{p1-folder-moves,p2-public-names,p3-dead-and-copied,p6-layout-data,p8-assets-rights}.md`.

**How the claims were checked.** Both teams audited `21cf5f31`. I spot-checked every conflict at `origin/main` **`91bad73c`** with `git show 91bad73c:<path>` and `git grep … 91bad73c`. `git diff --stat 21cf5f31 91bad73c -- game display-lab/floor display-lab/tools/serve.mjs coordination/vendor/stream` is empty, so every line number from both teams still holds.

**ID scheme.**
- Neon findings are `N<pair>-<nn>`.
- Claude findings are `C1-F<n>` (pair 1), `C2-P2-<n>`, `C3-P3-<nn>`, `C6-P6-<n>` and `C8-<A1|B1|C1…>`.
- Merged rows are `M<nn>`.
- `L` = `art-source/shelf-atlas/display-lab`.

---

## 1. Per-pair comparison

### Pair 1: directories, entry points and moves

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| Assert the `floorPage()` rewrite of `game/index.html`, with a server test first | N1-01 (part), N8-03 | C1-F1 |
| Delete the orphan `data/.gitkeep` | N1-03 | C1-F9 |
| `cache.mjs` is a runtime dependency of the server that lives in `coordination/` | N1-05, N8-03 | C1-F7 |
| Defer the `floor/` subfolder split, because the `serve.mjs` regex forbids subdirectories and the `new URL('../…')` depths change | N1-08, N3-08 | C1-F4, C2-P2-6 |
| Extend `check-repo` (lab syntax, boundary) | N1-06, N8-04 | C1-F3, C1-F5, C1-F6 |
| Keep root `tools/` | N1-18 | C1-F10 |
| Keep `game/` isolated and unrenamed | N1-15, N8-08 | C1-F13, C3 §3, C8 §3 |
| Keep the `export-ignore` roots | N1-16 | C1-F3 (Claude adds a guard) |
| Defer duplicate roots (`research`, `studies`, tool dirs) | N1-10…N1-12 | C1-F11 |
| Add the lab server to `launch.json` | N1-02 | C1-F15 |
| Zero case-insensitive collisions | N1 header | C1 §1 |

**Neon-only findings**
- N1-01: trailing-slash 404s. Confirmed at `serve.mjs:251,269`: only `lab+'floor/'` is special-cased, so `/floor` and `/floor/index.html` fall through to the allowlist and get a 404.
- N1-04: `app/loop.js` → `core/loop.js`. Verified as one caller (`game/src/run.js:5`), and `git grep app/loop` finds no private importers.
- N1-09: tools/test split (deferred).
- N1-13 and N1-14: asset and legacy roots (deferred).

**Claude-only findings**
- C1-F2: I simulated `git mv` of display-lab and it broke the server and the tests (ERR_MODULE_NOT_FOUND). Recommendation: keep the depth.
- C1-F3: moving out of `art-source` silently drops `export-ignore` (`git check-attr` reports `unspecified`).
- C1-F5: 4 broken Markdown links exist today, and about 670 Markdown files plus 600 localhost URLs have no link check.
- C1-F8: sibling-repo and machine-path generators. N8-07 overlaps this.
- C1-F14: LFS and `.gitignore` traps when moving files.

**Conflicts**

| # | Neon | Claude | Spot check at `91bad73c` | Verdict |
|---|---|---|---|---|
| 1a | N1-05 lists 3 callers of `cache.mjs`, including `stream/build.mjs` | C1-F7 defers the whole `coordination/vendor` move | `git grep cache.mjs`: only `L/tools/serve.mjs:4` and `coordination/vendor/stream/stream.test.mjs:13`. `cache.mjs` imports only `node:*` (lines 3–5). No Markdown cites it. | **Neon is right that the single-file move is safe now; the caller count is 2, not 3.** Claude's deferral applies to the other 531 vendor files. Merged as M19. |
| 1b | N1-07 (fix now): `Honeycap.jpg` appears twice; Title-Case study files "mismatch lowercase `serve.mjs` regexes"; enforce namespaced IDs | C1-F6 (keep): leave names alone | Both `art-source/studies/{critters,sofubi}/Honeycap.jpg` exist. But `serve.mjs` has **0** rules for `art-source/studies` (`grep -c` = 0), so these files are never served and the regex argument doesn't apply. | **Claude is right: don't rename.** Neon's real point, collision-free IDs, goes into the Phase 2 inventory's stable-ID column (`critters/honeycap`, `sofubi/honeycap`) without touching the files. M46. |
| 1c | N8-06 (fix now): shared `three-loader.mjs` for the 130–178 duplicated hooks | C1-F2: resolver module "defer, only if a move is approved" | 186 lab tool files hard-code `game/node_modules/three` (C1 count). It is test infrastructure only. | **Adopt Neon's version, but incrementally in wave 2.** One module covers both needs (three plus repo paths). Claude withdraws the deferral. M30. |
| 1d | N1-02 (fix now) | C1-F15 (defer, cosmetic) | `bible` has no references outside `.claude/launch.json:5`. | **Neon: fix now.** Trivial, and Claude p8 Q1 notes that `bible` serves LFS pointers without any check. M20. |

### Pair 2: names and public contracts

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| Frozen public contract: saves, `?visit/shot/toy/cast/qa`, SKU IDs, `floorQA`, DOM IDs, `roster.tsv` model slugs | N2-09 | C2 do-not-rename registry, P2-4, P2-7…P2-13 |
| Display name `'Chimepuff'` → **`'Chimepuff Cookies'`**, keeping `id:'express-puff'` | N2-02 | Claude Opus's independent catalog review on #29 recommended exactly this ("keep the cookie's display name as *Chimepuff cookies*, never bare *Chimepuff*"); High accepted it later in the same thread |
| Keep the stop and file mismatch (`chill` → `post-stock.js`, …) | N2-01 keeps `?visit=chill` and the `chill-*.js` names | C2-P2-9 |
| Keep the cast filenames | N2-08 (defer) | C2-P2-4 (toy IDs frozen) |
| Defer `game/data/layout` area names | N2-07 | — (consistent with C6 freeze) |

**Neon-only findings**
- N2-01: `Star Post • Cold Snap` → `Star Post • Snacks`.
- N2-03: `critter-160/180` vs `gallery-160/180` namespacing.
- N2-04: 7 generic default-export function names. Verified safe: `coordination/vendor/stock/build.mjs:37-40` maps modules by function identity, and `.name` appears only in an error message.
- N2-05a: renames for `renderer.js`, `show.js`, `wing.js` and `signs.js`.
- N2-06: overloaded locals (`slot.h`, `play.js` locals, the `stock.js` shadowing).

**Claude-only findings**
- C2-P2-1: Order 4472 has two meanings (Cosmic Sprout race in `floor/plan.js:22-23` vs Rill pickup in `staging/model.js:4`, `holding.js:249-252`).
- C2-P2-2 and P2-3: alias maps are duplicated in two directions (`tour.js:79-81` vs `play.js:190`; `figure-aim.js:76` vs `figure-study.js:44`).
- C2-P2-10: two of three localStorage keys have no tests (`bopis.rally.1`, `blueberry.best`).
- C2-P2-14: stale `?shot=overview` link.
- C2-P2-16: generated key copies (rally and stock).
- C2-P2-11: overloaded tokens `court`, `stage`, `bay` and `patchbay`. Document them; don't rename.

**Conflicts**

| # | Neon | Claude | Spot check | Verdict |
|---|---|---|---|---|
| 2a | N2-01 renames the label `Star Post • Cold Snap` | C2-P2-5 warns that names can double as `getObjectByName` keys | `chill-live.js:106` sets `root.name='Star Post • Cold Snap'`, but nothing looks it up (the only `getObjectByName('Star Post…')` is `'Star Post stamp 02'` in `tools/shopper-service.test.mjs:76`). Other consumers: `chill-feature.js:5`, generated `stock/inventory.tsv:2-12` and `README.md:14`, and the guide search test `tools/guide-topics.test.mjs:15` (`'Cold Snap $2'`). | **No technical conflict.** The rename is safe if the ledger is regenerated and the test query is updated. **The wording needs Steven**: `display-lab/README.md` calls this "the mixed shelf", and "Star Post • Snacks" is easy to confuse with the separate **Snack Express** register. M23. |
| 2b | N2-05a (fix now): `floor/renderer.js` → `culling.js` and 3 others | C2: file renames are allowed if the keys stay frozen; registry lists GitHub `blob/main` floor links | `renderer.js` is cited with line anchors in `docs/plans/explore-performance-overhaul.md` (5×) and `coordination/review14/art/README.md:34` (`renderer.js#L94`). It isn't in the GitHub `blob/main` list (that list is `workshop-passage-slate`, `treats-feature` and `chimepuff`). Neon 5's perf fixes edit this file. | **Defer** until the perf edits land, so the rename doesn't collide with them. Then rename with doc updates in the same commit. `show`, `wing` and `signs` are cosmetic: bundle them with any later floor reorganization. M44. |

### Pair 3: structure, dead and copied code

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| 0 file cycles; 815/815 floor modules reachable | N3 §1 | C3 headline (static = live, 0 dead modules) |
| Eager loading of opt-in cast code | N3-03 (`drippet.js`, 103 eager imports, ~1 MB) | C3-P3-08 (`cast-finish.js` loads 21 finish modules, ~5.1k lines) |
| Feature-named `*-parts.js` files are de facto shared kits | N3-05 | C3-P3-05, P3-10 |
| Public `game/src` is clean | N3-15 | C3 §3 |
| Defer large content builders and `lab/items.js` | N3-11, N3-12 | — |

**Neon-only findings**
- N3-01: split `play.js` (762 LOC).
- N3-04: `buildSite()` runs twice. Verified at `L/floor/plan.js:120` and `L/floor/hall.js:216`.
- N3-06: extract `envelope.js`.
- N3-09 and N3-10: split `directory.js`, `inspect.js` and `product-guide.js`.
- N3-07: DPR. Deferred to the pair 5 comparison.

**Claude-only findings**
- C3-P3-01: 8× copy-pasted `vendor-sculpt-14..21-finish`, with a shader cache-key trap (`customProgramCacheKey`).
- C3-P3-02 and P3-03: print-sheet and vendor-material copies.
- C3-P3-06 and P3-07: tiny dead code (`show.js:25 curve`, `star-shoppers.js:141 eye`, 6 dead exports).
- C3-P3-09: undiscoverable print recipes.
- C3-P3-12: test-suite duplication.

**Conflicts**

| # | Neon | Claude | Spot check | Verdict |
|---|---|---|---|---|
| 3a | N3-02 (fix now, **P0**): extract `wonder.js` `part`/`strut`/`bake` → `mesh-bake.js`; codemod 181 callers | C3 §3: "`cast-loft.js` and `wonder.js` hubs are genuine shared kits; leave alone" | The import split checks out: 163 `part`, 87 `bake`, 35 `strut`, 1 `addWonder` across 182 files. `wonder.js:8` imports `thumb-cast.js`. **But** `play.js:70` imports `addWonder` itself, and C3's live diff shows all 890 modules load on every boot, so the extraction **saves no load time**. Its only benefit is decoupling for tools and tests. | **Both are partly right. Not P0.** Do it in wave 2: create `mesh-bake.js`, and have `wonder.js` re-export `part`/`strut`/`bake` as a shim so the 181 callers don't change in the same commit. Migrate callers later or never. M31. |
| 3b | N3-03 (fix now): lazy `cast-registry.js` | C3-P3-08 (defer to pair 5): lazy handlers; `finishCast` must not reorder mount and finish | Both target the same class of cost. Neither team measured boot time on target hardware. | **Defer** until N9's `EX-LOOP-01` route measures it (the brief puts measured bottlenecks first). Then do both together, with C3's ordering rule. M32. |
| 3c | N3-05: neutral `floor/primitives.js` | C3-P3-05: neutral `parts-kit.js` with `gearbench-parts.js` kept as a shim | — | **Use C3's name, `parts-kit.js`.** It matches the existing `*-parts.js` and `feature-kit.js` terms, and the shim is the smaller safe change. Defer to wave 2, after M31. M35. |
| 3d | N3-07: Explore imports "unused" `game/data/layout/index.js` through `run.js` and `plan.js:11` | C6-P6-3: `runGame` actually uses public layout fallbacks in Explore | `game/src/run.js:38` (`views = layout.views`), `:62` (`layout.player`), `:64` (`layout.palette.player`), **`:66` `makeOverviewCamera(layout.overview)`** runs unconditionally, and `:67` maps `?shot=overview` to it. `plan.js:91` reads `layout.environment`. | **Claude is right: the layout is used.** Narrowing the import requires P6-3 first (the world carries `overview` and `playerGray`). M12, M52. |

### Pair 6: collision, coordinates and layout data

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| **No coordinate translation** between the 80×60 single-storey public store and the 60×46×3-storey private store; keep `game/data/layout` frozen in Phase 1; one manifest in Phase 2 | N6-01 | C6-P6-1 |
| Shared core is sound (`spatial-grid`, `route.js`, `curve`/`lift`, the `floorPlanner` pattern) | N6-11 | C6 §3 |
| Order 4472 is a risky identifier | N6-04 (racing shopper path) | C2-P2-1 (two meanings) |

**Neon-only findings**
- N6-02: bug #36. Tour stops sit inside the Pond restroom; camera stops only.
- N6-03: Express 01 cart clips Star Post by −59.1 mm.
- N6-04: the 4472 shopper walks through `Starline` and `Rail`.
- N6-05: `floorPlanner` holds 20.58 MB.
- N6-06: `STEP_HEIGHT` check (see 6b).
- N6-07 and N6-08: cart and plinth tolerances (deferred).
- N6-09: eye-height constants.
- N6-10: Bay 03 has two `z` values (deferred).

**Claude-only findings**
- C6-P6-2: `pickSite` hard-codes public coordinates.
- C6-P6-3: run.js overview fallback.
- C6-P6-4: no private overlap checker; 38 overlapping pairs at baseline.
- C6-P6-5: stock has no world coordinates.
- C6-P6-6: departments point at a bay on another storey (Cozy Construct, Windwonder).
- C6-P6-7: Star Post packs have no depth.
- C6-P6-9: camera stops are hand-typed absolutes.
- C6-P6-10: `queue/build.mjs` ignores `--check`.
- C6-P6-11: doc count "1,242 stock items" is really solids.

**Conflicts**

| # | Neon | Claude | Spot check | Verdict |
|---|---|---|---|---|
| 6a | N6-01: one *authored* declarative manifest compiled by a shared builder | C6-P6-1: the private floor is the authority; an *exporter* writes the manifest | — | **Not a Phase 1 conflict.** Both teams defer it and both forbid translation. Record "private floor = authority now" in the decision log and choose authored vs exported in Phase 2 step 1. M43. |
| 6b | N6-06 (fix now) changes `game/src/game/collision-world.js` | C2-P2-7: `game/src` exports are a frozen API, so public behaviour must not change | `collision-world.js:6` `STEP_HEIGHT=0.05`. The constructor (`:13-15`) inserts only solids with `maxY > 0.05` in *absolute* Y. `overlaps()` `:47` uses `body.y < s.maxY`. On upper storeys (`y = 5.4, 10.8`) a 5 cm strip therefore blocks, unlike `levels.js:48` (`s.maxY > base + 0.05`). At public `y = 0`, `0 + 0.05 < maxY` is exactly the constructor filter, so the **public result is unchanged**. | **Neon is right, and there is no API change.** Fix now, with a movement test at `y = 0` (no change) and `y = 5.4`. M08. |
| 6c | N2-07 and N6-01: keep `game/data/layout` untouched in Phase 1 | C6-P6-8 (fix now): rename the public JSON key `floor` → `floor_gray` | — | **Defer.** The freeze wins. Apply the clearer name in the Phase 2 manifest schema instead. M45. |
| 6d | — | C2-P2-14 says floor `?shot=overview` is "Unknown"; C6-P6-3 says it frames the public centre | `run.js:66-67` returns the overview camera for `shot === 'overview'` on any surface. C2's evidence came from `floorQA.settle()`, which uses the floor's own `views`. | **Internal Claude conflict; P6-3 matches `run.js`.** Confirm in a browser before M12 and M14. |

### Pair 8: build boundaries, LFS and rights

**Agreements**

| Topic | Neon | Claude |
|---|---|---|
| `serve.mjs` serves raw LFS pointers as HTTP 200 images and GLBs | N8-01 | C8-A2 |
| `check-repo` blind spots: LFS, docs pointers, boundary | N8-04 | C8-C3, C8-A6, C1-F3, C1-F5 |
| Sibling-repo generators: leave them as historical | N8-07 | C1-F8, C3 §1 |
| Public build boundary is clean | N8-08 | C8 §3 |
| `cache.mjs` is a cross-root dependency | N8-03 | C1-F7 |

**Neon-only findings**
- N8-02: the `realpath` root breaks symlinked checkouts (macOS `/tmp`). Verified: `serve.mjs:11` uses `path.resolve` without `realpathSync`, and `:274` compares `realpathSync(file) !== file`.
- N8-05: replace the 281-file `vendorFiles` list; 4 orphan webps; charset.
- N8-06: shared three loader.
- N8-04 (part): the absolute `/home/user/esper-elfy-bopis` importmap. Verified at `L/studies/claude/vendor-production/tools/workers/fits/render.html:4`.

**Claude-only findings**
- C8-A1: 62% of the shared checkout is unhydrated; no new JPEGmini objects are local.
- C8-A3 and A4: 817 unpinned provenance hashes went stale after JPEGmini and `1801eb3c`.
- C8-A5: `neon.test.mjs` fails on pointer checkouts.
- C8-B1 and B2: WebP stored outside LFS; collector photos in plain history.
- C8-C1: duplicates (keep).

**Conflicts**

| # | Neon | Claude | Spot check | Verdict |
|---|---|---|---|---|
| 8a | N8-01: return `503` + `X-LFS-Pointer: 1` | C8-A2: return `404` + `x-lfs-pointer: 1` | `serve.mjs`'s existing "unavailable" path is `miss()` → 404, and `installed()` treats pointers as absent. Image `onerror` and GLTFLoader reject on either status. | **Claude: 404.** It is consistent with `miss()`, and 503 wrongly suggests a retry. Keep the header. M06. |
| 8b | N8-01: 1,025 raw pointers | C8-A1: 3,495 pointers | The counts depend on the checkout (Neon's VM was partly hydrated; the shared checkout lacks all 1,336 JPEGmini objects). | **No conflict.** Each seat should log `git lfs ls-files \| grep -c ' - '` with its results (M05). |
| 8c | N8-04: `checkLfsPointers()` as a failing gate for docs and runtime assets | C8-A6: a *warning* only, because cloud CI lacks LFS; C8-C3: an index-level `lfs-tracked` failure | — | **Merge both.** Fail on index-level LFS tracking (no hydration needed). Only warn on working-tree pointers in `docs/` and served assets. M02. |
| 8d | N8-05: replace the manual `vendorFiles` list with directory-scoped regexes | C1 §3: keep the allowlist posture and "extend with care" | `serve.mjs:22-174` has about 150 lines of hand-listed files. The private directories are already served file by file. | **Accept, with conditions.** Use regexes scoped to `prints/vendors/*.webp` and `…/faces/<key>/(face(-[23])?\|mark)-512.webp`. Land N8-05's test first (every `floor/*.js` `new URL` and plate resolves and is allowed). Claude p8 reviews any deletion of the 4 orphan webps for provenance. M37. |

---

## 2. Merged ranked table

Waves: **0** = tests and gates, **1** = blockers and bugs, **2** = structure and moves. One writer team per row; the reviewer is from the other team.

**Shared-file writers**
- `L/tools/serve.mjs`: **Neon** (M01, M06, M07, M19, M37).
- `tools/check-repo.mjs`: **Claude** (M02).
- `game/src/run.js`: **Neon** (M12, plus the pair 5 DPR fix).
- `game/src/game/stations.js`: **Claude** (M26).
- `coordination/vendor/stock/*`: **Claude** (M22–M24 regeneration).
- `L/floor/play.js`: **Neon** (M33, and the #27 fix from pair 7).

| id | finding | evidence ids | verdict | wave | writer | reviewer | touched paths | depends on |
|---|---|---|---|---|---|---|---|---|
| M01 | Server characterization test: `GET floor/` contains the `play.js` script and the importmap; `floorPage()` returns 500 if a replacement misses; route table | N1-01, N8-03, C1-F1 | fix now | 0 | Neon | Claude | new `L/tools/serve-routes.test.mjs`, `serve.mjs` | — |
| M02 | `check-repo` gates: export-ignore guard; `--all-links` with case-sensitive resolution; index `lfs-tracked` failure; docs and served pointer warning; public boundary; lab syntax | C1-F3, C1-F5, C1-F6, C8-C3, C8-A6, N8-04, N1-06 | fix now | 0 | Claude | Neon | `tools/check-repo.mjs` (seed: `claude/p1-refs-scan.mjs`) | — |
| M03 | Pin save keys and schemas (`bopis.lookPercent`, `bopis.rally.1`, `blueberry.best`); `tourKey` alias test; rally `cards.js` keys equal `stops.json` keys | C2-P2-10, P2-2, P2-16 | fix now | 0 | Claude | Neon | `game/test/input.test.js`, new `L/tools/rally-keys.test.mjs` | — |
| M04 | Private overlap baseline (38 pairs allowlisted; fail on new ones); stop and stand-point checks | C6-P6-4, P6-9 (validator) | fix now | 0 | Claude | Neon | new `L/tools/plan-overlap.mjs` | — |
| M05 | Hydration step and pointer count logged by every seat; `neon.test.mjs` compares the pointer oid | C8-A1, C8-A5, N8-01 counts | fix now | 0 | Claude | Neon | `L/tools/neon.test.mjs`, checkpoint doc | — |
| M06 | Server returns **404** + `x-lfs-pointer: 1` for pointers; one shared `isPointer()` replaces the size test in `installed()` | N8-01, C8-A2 | fix now | 1 | Neon | Claude | `serve.mjs` | M01 |
| M07 | Server: `realpathSync` root; 302 redirects for directory paths that keep the query; print both URLs at startup | N8-02, N1-01 | fix now | 1 | Neon | Claude | `serve.mjs` | M01 |
| M08 | `CollisionWorld` checks `body.y + STEP_HEIGHT < s.maxY` (no public change at `y = 0`) | N6-06 (verified `collision-world.js:13-15,47`) | fix now | 1 | Neon | Claude | `game/src/game/collision-world.js`, `game/test/movement.test.js` | — |
| M09 | Bug #36: move the `speedway` and `island-claw` camera stops; add a privacy test | N6-02 | fix now | 1 | Neon | Claude | `L/floor/tour.js`, `L/tools/route.test.mjs` | M04 |
| M10 | Express 01 clip (−59.1 → +2.0 mm); extract `checkout-spec.js` | N6-03 | fix now | 1 | Neon | Claude | `shopper-route.js`, `express-inlay.js`, `checkout.js` | — |
| M11 | Order 4472 racing shopper: optional `job.shopperPath` | N6-04 | fix now | 1 | Neon | Claude | `game/src/render/shift-view.js`, `L/floor/plan.js` | — |
| M12 | The world carries `overview` and `playerGray`; `run.js` prefers them | C6-P6-3, N3-07 (3d) | fix now (after a browser check) | 1 | Neon (run.js writer) | Claude | `game/src/run.js`, `L/floor/plan.js` | 6d check |
| M13 | `floorPlanner`: clip the storey 2 and 3 bounds, build lazily, reuse the `CollisionWorld` (about 15 MB) | N6-05 | fix now (measured) | 1 | Neon | Claude | `L/floor/levels.js`, `pickup*.js` | N9 baseline |
| M14 | Fix the 4 broken Markdown links and the floor `?shot=overview` README link | C1-F5, C2-P2-14 | fix now | 1 | Claude | Neon | 3 sculpt READMEs, `astra/products/README.md:25`, `L/README.md:138` | 6d |
| M15 | Absolute importmap in `fits/render.html:4` → `/game/node_modules/three/…` | N8-04 | fix now | 1 | Claude | Neon | that file | — |
| M16 | `queue/build.mjs` honours `--check` | C6-P6-10 | fix now | 1 | Claude | Neon | `coordination/vendor/queue/build.mjs` | — |
| M17 | JPEGmini and lossless oid map (both passes, one row per conversion) plus live index refreshes. Historical receipts stay as they are. | C8-A3, A4; #1 7860825465 | fix now (map, in #38); keep (receipts) | 1 | **Map:** Astra High (#38, `coordination/vendor/jpegmini/`). **Indexes:** Claude for `studies/claude/vendor-production/**`; Neon for `studies/neon/vendor-art/**`; Astra for the studio inventory and `coordination/vendor/atlases/index.json`. | Claude seat 8 reviews #38 and the Neon and Astra indexes; Neon seat 8 reviews Claude's | #38, then three separate index commits | #38 merge |
| M18 | `git rm data/.gitkeep` | N1-03, C1-F9 | fix now | 2 | Claude | Neon | `data/` | — |
| M19 | `coordination/vendor/stream/cache.mjs` → `L/tools/model-cache.mjs` (2 callers) | N1-05, N8-03, C1-F7 (1a) | fix now | 2 | Neon | Claude | `serve.mjs:4`, `stream.test.mjs:13` | M01 |
| M20 | `launch.json`: add the `display-lab` server; `bible` → `docs` | N1-02, C1-F15 | fix now | 2 | Neon | Claude | `.claude/launch.json` | — |
| M21 | `game/src/app/loop.js` → `core/loop.js` | N1-04 | fix now (low priority) | 2 | Claude | Neon | `run.js:5` | — |
| M22 | `'Chimepuff'` → `'Chimepuff Cookies'` (keep `express-puff`); `frostbox` `treats` → `frostBank` | N2-02, #29 Claude review | fix now | 2 | Claude | Neon | `treats-feature.js:12`, `frostbox-feature.js:12`, `frostbox-live.js`, test, regenerated `inventory.tsv` | M03 |
| M23 | Rename the `Star Post • Cold Snap` label (wording to be decided) | N2-01 (2a) | fix now once named | 2 | Neon | Claude | `chill-feature.js:5`, `chill-live.js:106`, `guide-topics.test.mjs:15`, regenerated stock | Steven Q2 |
| M24 | 7 `*-live.js` default function names | N2-04 | fix now | 2 | Claude | Neon | 7 `*-live.js` files | — |
| M25 | One `VISIT_ALIASES`/`VIEW_FOR_VISIT` map and one `MODEL_FOR_TOY` map | C2-P2-2, P2-3 | fix now | 2 | Claude | Neon | `tour.js`, `play.js:190`, `figure-aim.js:76`, `figure-study.js:44` | M03; coordinate with M33 |
| M26 | `pickSite` split from the fixed public stations | C6-P6-2 | fix now | 2 | Claude | Neon | `game/src/game/stations.js` | — |
| M27 | `sculpt-finish-kit.js` for `vendor-sculpt-14..21` with a per-batch `customProgramCacheKey`; parity test first | C3-P3-01 (relates to N5 shader work) | fix now | 2 | Claude | Neon | 8 finish files, `cast-finish.js` | pair 5 review |
| M28 | Remove 2 dead functions and 6 dead exports; `curve.test` imports `grade` | C3-P3-06, P3-07a | fix now | 2 | Claude | Neon | named files | — |
| M29 | `faceUrl(key, kind)` helper (19 files) | C3-P3-02 (part) | fix now | 2 | Claude | Neon | art modules | — |
| M30 | Shared `L/tools/three-loader.mjs` with repo paths; migrate tests in batches | N8-06, C1-F2 (1c) | fix now (incremental) | 2 | Neon | Claude | `L/tools/*.test.mjs` | M01 |
| M31 | `mesh-bake.js` extracted; `wonder.js` re-exports it as a shim | N3-02, C3 §3 (3a) | fix now (not P0) | 2 | Neon | Claude | `wonder.js`, new `mesh-bake.js` | — |
| M32 | Lazy cast registry and lazy finish handlers | N3-03, C3-P3-08 (3b) | defer: needs the measured route | 2 | Neon | Claude | `drippet.js`, `cast-finish.js`, `collectibles.js` | N9 `EX-LOOP-01` |
| M33 | Split `play.js`; keep the `play.js` path and URL; fold in N2-06 locals | N3-01, N2-06 | fix now, after wave 1 | 2 | Neon | Claude | `L/floor/play.js` + new modules | #27 (pair 7), M01 |
| M34 | Single-pass `buildSite()` | N3-04 (verified) | fix now | 2 | Neon | Claude | `site.js`, `plan.js:120`, `hall.js:216` | N9 baseline |
| M35 | Neutral `parts-kit.js` plus a `gearbench-parts.js` shim | N3-05, C3-P3-05 (3c) | defer: after M31 | 2 | Claude | Neon | `*-parts.js` | M31 |
| M36 | `envelope.js`; named eye-height constants | N3-06, N6-09 | fix now | 2 | Neon | Claude | `plan.js`, `hall.js`, `visibility.js`, `player-state.js` (read-only add) | M10 |
| M37 | Scoped regexes replace the `vendorFiles` list; charset; orphan webps go to p8 | N8-05 (8d) | fix now (test first) | 2 | Neon | Claude | `serve.mjs` | M01 |
| M38 | Append `x,y,z,level` columns to the stock ledger | C6-P6-5 | fix now (additive) | 2 | Claude | Neon | `stock/build.mjs`, `inventory.tsv` | M22–M24 order |
| M39 | Integration checklist: `stock/build.mjs --check`, rally regeneration diff, headless `floor/?qa=1` with 0 404s and 0 unknown shots | C2-P2-8, P2-16 | fix now | 0 | Claude | Neon | checkpoint doc | — |
| M40 | `floor/` subfolder split | N1-08, N3-08, C1-F4, C2-P2-6 | defer: regex, 102 asset URLs, about 200 test imports; after Phase 2 | — | — | — | — | — |
| M41 | Promote display-lab, rename `game/` or `art-source/` | C1-F2, F13, N1-15 | keep | — | — | — | — | — |
| M42 | tools/test split, study roots, duplicate names, root `research/` | N1-09…N1-14, C1-F10, F11 | defer: churn > value | — | — | — | — | — |
| M43 | Unified placement manifest; the private floor is the authority now | N6-01, C6-P6-1 (6a) | defer to Phase 2 (record the decision now) | — | — | — | — | — |
| M44 | `renderer.js` → `culling.js`; rename `show`, `wing`, `signs` | N2-05a (2b) | defer: after the pair 5 perf edits, with doc updates | — | — | — | — | — |
| M45 | `floor` → `floor_gray` key | C6-P6-8 (6c) | defer: layout freeze; use it in the Phase 2 schema | — | — | — | — | — |
| M46 | `Honeycap.jpg` and Title-Case studies | N1-07, C1-F6 (1b) | keep files; namespaced IDs in the Phase 2 inventory | — | — | — | — | — |
| M47 | WebP to LFS; filtered public history | C8-B1, B2 | defer: one coordinated history rewrite after Phase 1 (Steven) | — | — | — | — | — |
| M48 | Sibling-repo and machine-path generators; provenance paths | N8-07, C1-F8 | keep (add a header note) | — | — | — | — | — |
| M49 | Order 4472 means two orders | C2-P2-1 | defer: Steven | — | — | — | — | — |
| M50 | Cross-storey departments (Cozy Construct, Windwonder) | C6-P6-6 | defer: owner intent; preserved area | — | — | — | — | — |
| M51 | Print sheet, vendor material, segment helpers, small clones, test kit | C3-P3-02…04, P3-11, P3-12 | defer (below threshold, or waits for p4/p8/p9 evidence) | — | — | — | — | — |
| M52 | Narrow the `floor/ → game/data/layout` import | N3-07 (3d) | modify: only after M12 | 2 | Neon | Claude | `plan.js:11`, `run.js` | M12 |
| M53 | Split `directory.js`, `inspect.js`, `product-guide.js` | N3-09, N3-10 | defer: do it when the file is touched (pair 7 is editing `inspect.js` and `product-guide.js`) | — | — | — | — | — |
| M54 | Namespace critter IDs in the Phase 2 docs | N2-03 | fix now (docs) | 2 | Neon | Claude | `docs/plans`, review15 docs | — |

---

## 3. Merged old → new path and symbol table

**Rules applied**
- **(a)** No change to anything in Claude p2's do-not-rename registry: save keys, URL keys, stop and rally keys, SKU and toy IDs, GLB node names, meta names, `floorQA`, game exports used by 121 private files.
- **(b)** No subfolders under `floor/`, `lab/` or `displays/` until `serve.mjs:184` changes (C1-F4).
- **(c)** Nothing leaves an `export-ignore` root (C1-F3).
- **(d)** `play.js`, `game/index.html` and `game/src/run.js` keep their paths (M01, N1-15).
- **(e)** Every move is a `git mv` plus same-commit updates to imports, `new URL('../…')`, `serve.mjs` rules, links and tests.

| old | new | reason | callers | migration | owner | status |
|---|---|---|---|---|---|---|
| `data/.gitkeep` | *(removed)* | Empty root shadowing `game/data/` | 0 | `git rm` | Claude | **accepted** |
| `coordination/vendor/stream/cache.mjs` | `L/tools/model-cache.mjs` | Runtime server code shouldn't live in `coordination/` | 2: `serve.mjs:4`, `stream.test.mjs:13` (not 3) | `git mv`; update both imports, or leave a 1-line re-export in `stream/` | Neon | **accepted** |
| `game/src/app/loop.js` | `game/src/core/loop.js` | Single-file directory | 1: `run.js:5`; 0 private | `git mv`, then edit 1 line | Claude | **accepted** (low priority) |
| `floor/wonder.js` `part`, `strut`, `bake` | `floor/mesh-bake.js` (flat, so allowed) | Decouple the kit from the wheel | 182 importers | Create the module; `wonder.js` re-exports it; migrate callers optionally | Neon | **modified**: shim, not a 181-file codemod; not P0 |
| `floor/drippet.js` `hasSculpt`, `castGeometry` | `floor/drippet-cast.js` + `floor/cast-registry.js` | Eager loading | `collectibles.js:7` + tests | After measurement | Neon | **deferred** (M32) |
| `floor/{gearbench,treats,sproutlab,firstcrack,gardenbench}-parts.js` shared exports | `floor/parts-kit.js` (C3 name; Neon proposed `primitives.js`) | Hidden shared kits | 112+ imports | New module; keep old files as re-export shims | Claude | **deferred** (M35) |
| `floor/renderer.js` | `floor/culling.js` | Misleading name | 3 code + 6 doc anchors (`explore-performance-overhaul.md`, `review14/art/README.md:34`) | After the pair 5 perf edits; update doc anchors | Neon | **deferred** (M44) |
| `floor/show.js`, `wing.js`, `signs.js` | `wander-stage.js`, `panel-frame.js`, `wayfinding-signs.js` | Vague names | 1, 6, 1 | — | — | **deferred**: cosmetic |
| `floor/play.js` internals | `views.js`, `start-banner.js`, `explore-nav.js`, `browse-hud.js`, `scene-assembly.js` (flat) | God entry point | — | **`play.js` stays as the entry** (`serve.mjs:225`) | Neon | **accepted**, wave 2 after #27 |
| *(new)* | `floor/envelope.js`, `floor/checkout-spec.js` | One source for the shell and the till | `plan.js`, `hall.js`, `visibility.js`, `shopper-route.js`, `express-inlay.js` | New modules; geometry values copied unchanged | Neon | **accepted** |
| *(new)* | `floor/sculpt-finish-kit.js` | 8 copied finish batches | `vendor-sculpt-14..21-finish.js` | Parity test first; per-batch `customProgramCacheKey` | Claude | **accepted** |
| *(new)* | `L/tools/three-loader.mjs` | 186 copied `registerHooks` hooks | `L/tools/*.test.mjs` | Migrate in batches | Neon | **accepted** |
| *(new)* | `L/tools/serve-routes.test.mjs`, `L/tools/plan-overlap.mjs`, `L/tools/rally-keys.test.mjs` | Characterization | — | Wave 0 | Neon / Claude / Claude | **accepted** |
| `tour.js:79-81` `tourKey` + `play.js:190` inline map | exported `VISIT_ALIASES`, `VIEW_FOR_VISIT` in `tour.js` | One alias table | `play.js` | Every existing key stays valid | Claude | **accepted** |
| `figure-aim.js:76` / `figure-study.js:44` aliases | `MODEL_FOR_TOY` | Same | 2 | Both strings stay valid | Claude | **accepted** |
| `game/src/game/stations.js` `pickSite` fixed coordinates | `pickSite` + `flashfoldStations` | Latent public-coordinate leak | `flashfold`, `plan.js:30-33` | `flashfold.stations` stays deep-equal | Claude | **accepted** |
| `treats-feature.js:12` `'Chimepuff'` | `'Chimepuff Cookies'` | Creature vs cookie (#29 decision) | display string; regenerate `inventory.tsv` | Keep `express-puff`; file name unchanged (cited in GitHub) | Claude | **accepted** |
| `frostbox-feature.js:12` `export const treats` | `frostBank` | Collides with `features.treats` | `frostbox-live.js:7`, `frostbox.test.mjs` | Same commit | Claude | **accepted** |
| `chill-feature.js:3` `cooler`; `chill-live.js:104` `coldShelf` | `starPostFrame`; `starPostSnacksLive` | Vocabulary | `post-stock.js:1`, `chill-live.js:8`, `features-live.js:59` | Keep `chill-*.js` file names (`stock/build.mjs:41` special-cases `chill-live.js`) | Neon | **accepted** |
| `'Star Post • Cold Snap'` (`chill-feature.js:5`, `chill-live.js:106`) | to be decided (Neon proposes `'Star Post • Snacks'`) | Phase 2 Cold Snap biome | `guide-topics.test.mjs:15`, generated stock README and TSV | Keep `?visit=chill` | Neon | **held for Steven** (Snack Express confusion) |
| `sipzip-live.js:82 rainCatcher`, `tide-live.js:164 launch`, `motion` ×3, `foodline-live.js:112 service`, `milktooth-live.js:5 windowCarton` | `sipzipLive`, `boatyardLive`, `orbitloomLive`, `terrainLive`, `zipperLive`, `foodlineLive`, `milktoothLive` | Profiles and error messages | 0 (default exports; `build.mjs:37-40` matches by identity) | One commit | Claude | **accepted** |
| `floor/` flat → subfolders | — | — | — | — | — | **rejected for Phase 1** (rule b) |
| `art-source/shelf-atlas/display-lab` → top level | — | — | — | — | — | **rejected** (rules c and d; C1-F2 simulation) |
| `coordination/vendor/**` → `L/vendor/` | — | — | 110 files, 692 path occurrences | — | — | **deferred** past Phase 2 |
| `display-lab/tools/*.test.mjs` → `test/` | — | — | — | — | — | **deferred** (N1-09) |
| `art-source/studies/*/Honeycap.jpg` and other Title-Case files | unchanged; inventory ID `critters/honeycap` | Not served by `serve.mjs` | — | — | — | **file rename rejected**; ID namespace accepted |
| `game/data/layout/areas/*.json` key `floor` | unchanged (`floor_gray` in the Phase 2 schema) | Layout freeze | — | — | — | **deferred** |
| Any stop, rally, visit, shot, toy, SKU or save key | unchanged | Registry rule (a) | 1,350 doc URLs, 72 GitHub-cited keys, saved passports | — | — | **frozen** |

---

## 4. Open questions for Steven

1. **Order 4472 has two meanings.** It is Tumbo's Cosmic Sprout race (`floor/plan.js:22-23`, CLAUDE.md, `display-lab/index.html:15`) and also Rill's three-toy pickup (`staging/model.js:4`, `floor/holding.js:249-252`, `pickup.js:85`). Should the staging orders move to 4473–4475, or get names? This is a behaviour and copy change, made in its own commit after Phase 1 (C2-P2-1). N6-04's shopper fix keys on `job` and is unaffected.
2. **Star Post label wording.** Rename `Star Post • Cold Snap` to free the name for the Cold Snap biome? If so, to what? `Star Post • Snacks` is easy to confuse with **Snack Express**, and the README calls the shelf "the mixed shelf" (N2-01).
3. **JPEGmini masters. Resolved** (Steven via Astra High, #1 7860935591): preserve history and keep both sets of bytes. The current working files stay as the Desktop delivered them. Original pins are used for reprinting and historical work. Restoring any master later is a normal forward commit, and no decision is needed to merge #38.
4. **History rewrite. Resolved:** don't rewrite. Private Git history stays intact, and `game/dist` is the public release boundary (#1 7860935591). C8-B1/B2 are closed as keep.
5. **Placement authority.** Confirm that the private Explore floor is the single placement source now, and that `game/data/layout` stays frozen as the 4471 baseline until the Phase 2 manifest is playable (N6-01 = C6-P6-1).
6. **Cozy Construct and Windwonder.** Their department numbers point at bays on other storeys. Is that intentional? Cozy Construct is a preserved area (C6-P6-6).

## 5. Agreed amendments (Neon director review, #1 7860963447; `neon/refactor-audit@5b71d975` `pair-review-1-2-3-6-8.md`)

Both directors accept part 1 with these seven amendments folded in:

1. **M06** ships with its consumer traps in the same PR. That means three fixes and one shared helper:
   - an `onError` fallback in `pondpals-live.js:24-30`;
   - `serve.mjs:226` gated on `installed()`, plus `Promise.allSettled` at `play.js:758` (boot crash on `?shot=hatchwood|pickup` when unhydrated);
   - `serve.mjs:196-198` scenes filtered by `installed()`.

   The helper is a zero-dependency `tools/lfs-pointer.mjs` shared by M06, M05 and M02.
2. **M22** also updates `tools/product-guide.test.mjs:19`.
3. **M33** keeps the returned property named `fixture` (`feature-kit.js:35` mutates it).
4. **Conflict 6d resolved:** `floor/?shot=overview` works (`run.js:68`, `play.js:337`, `directory.js`). Keep the README link (not dropped in M14), and keep M12 for Phase 2.
5. **M04** extends beyond point-in-box to A\* reachability from the entrance, privacy-door clearance ≥ 1.10 m and stop-to-target sightline. Bubbleform/Wand bin and the NE corner are allowlisted.
6. **M32** notes 14 non-floor readers of `drippet.js`, including the source regex in `roster/build.mjs:55`, and 11 of `cast-finish.js`.
7. **M02** checks only parse and structure on generated files. Hash freshness stays in `check_provenance.py --head`. **M19** updates `cache.mjs:7`. **M20** adds `display-lab` on :5199.

**#38** is confirmed clean by both pair 8 reviewers. The Claude review flagged the `verifyMaster` current-pin bug, which must be fixed before reuse. **Neon A4** scope: two files (vendor-art `MANIFEST.json` 81 rows; `surfaces/MANIFEST.json` 97 output fields). `FINAL_MANIFEST.json` is untouched. For Claude A4, `deliverables.py:262-268` must parse pointer oids.

**Wave 0 starts on the agreed part-1 items** (tests and gates only, no behaviour change), on `refactor/wave-0` from `main@91bad73c`. Each writer uses its own branch `<team>/w0-mNN` and the integration lead merges them. Neon writes M01. Claude writes M02, M03, M04, M05 and M39, with cross-team review. Part 2's wave-0 items (N9-02, N9-03, N9-06 and the p4/p7 tests) join when part 2 locks.

## 6. Scope change: Explore only (decision 8)

Steven set the BOPIS employee slice aside. These rows become **defer (decision 8)**:
- **M11:** the order 4472 racing shopper.
- **M21:** the `game/src/app/loop.js` move.
- **M26:** the `pickSite` split from the public stations.
- **M49:** the 4472 meanings, parked.

These rows stay **in scope**, because Explore runs them:
- **M08:** `CollisionWorld`, shared with Explore.
- **M12** and **M52:** Explore's `run.js` falling back to public layout data.
- **M13:** `floorPlanner`.
- **M15:** `fits/render.html`.

The public `game/` must still build and pass its tests, with no new work there. Wave-0 gates M02–M05 and M39 are unaffected. M39's smoke targets Explore, and the public game checks are reduced to "still passes".

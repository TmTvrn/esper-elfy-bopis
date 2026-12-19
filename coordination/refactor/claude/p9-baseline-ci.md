# Pair 9 (Claude): independent baselines, CI gaps, integration and rollback checks

## 1. Scope and method

- **Commit:** `21cf5f31` (origin/main at audit time). Worktree `/tmp/claude-0/s/188646723268/scratchpad/wt-p9` (detached, removed at the end). Node `v22.23.5`, npm, git-lfs 3.4.1. Headless Chromium 158.0.8127.88 via Playwright, ANGLE → **SwiftShader** Vulkan (no GPU). VM: 4 vCPU and 15 GB in one memory cgroup **shared with the other seats** (load average 8–9 during browser runs).
- **LFS:** this environment sets `filter.lfs.smudge = git-lfs smudge --skip`, so a fresh worktree starts as pointers. First pass: `git lfs checkout` from the shared cache left **3,148 of 5,599** LFS files as pointers (3.11 GB missing). I then ran `git lfs fetch origin --include="art-source/**"` (81 s) and `git lfs checkout`. **0 pointers remained.** Note for directors: the fetch added the missing objects to the shared `/home/user/esper-elfy-bopis/.git/lfs`. It wrote no tracked files. Other seats can now run `git lfs checkout <paths>` in their own worktrees without network access. See P8 A1 for the hydration policy.
- Commands (logs in `/tmp/claude-0/s/188646723268/scratchpad/p9logs/`):
  - `game/`: `npm ci`, `npm run check:repo`, `npm test`, `npm run check`, `npm run build`, `npm run verify`
  - `display-lab/`: `node --test tools/*.test.mjs`, unhydrated and hydrated; `node tools/smoke.mjs`
  - Suites that no script runs: `node --test coordination/check-in.test.mjs coordination/vendor/*/*.test.mjs docs/terms.test.mjs tools/check-sculpt.test.mjs`
  - `vendor-production`: `python tools/check_provenance.py`, `python tools/test_cutout.py`
  - Browser: `p9tools/public-smoke.mjs` (vite preview of `game/dist`), `p9tools/perf-route.mjs` (Explore route), a copy of `display-lab/tools/gauntlet.mjs --pickup` with `channel:'chrome'` swapped for the SwiftShader flags (`p9tools/gauntlet-p9.mjs`)
- All proposal scripts are in `/tmp/claude-0/s/188646723268/scratchpad/p9tools/`: `refactor-gate.sh`, `gate-compare.mjs`, `baseline-21cf5f31.json`, `perf-route.mjs`, `public-smoke.mjs` and `gauntlet-p9.mjs`. None are committed.

### 1.1 Baseline numbers @ 21cf5f31

| Check | Result | Wall time |
|---|---|---|
| `npm ci` | 16 packages, 0 vulnerabilities | 1.2 s |
| `npm run check:repo` | 7/7 PASS (851 links in 14 docs, 372 terms, 81 JS files `--check`, 15 JSON, 14 EOL, 16,798 tracked paths, 128 hardcoded-path scans) | 0.79 s |
| `npm test` | **65 tests: 65 pass, 0 fail, 0 skip** (TAP duration 436 ms) | 0.54 s |
| `npm run check` | 27 departments, 5,714 fixture boxes, 17,035 product boxes, 285 solids, 500 stock locations, no overlaps | 0.26 s |
| `npm run build` | 96 modules. `index.html` 2.44 kB, CSS 5.20 kB, `index-*.js` 85.05 kB (31.32 kB gzip), `three-*.js` 816.82 kB (220.57 kB gzip), `flashfold-*.webp` 161.89 kB. `dist` total 1,071,423 B in 5 files | 0.48 s |
| `npm run verify` | rc 0 (65/65 tests, layout OK, build OK) | 1.16 s |
| Display Lab tests, **unhydrated** | **2,147 tests: 1,570 pass, 575 fail, 2 skip** | 163.9 s |
| Display Lab tests, **hydrated** | **2,277 tests: 2,270 pass, 6 fail, 1 skip** | 136.2 s |
| `display-lab/tools/smoke.mjs` | 20 modules, 0 failing, 4,721 placements, 320 unique images, 0 shared | 0.25 s |
| Suites no script runs (21 files) | **64 tests: 57 pass, 7 fail, 0 skip** | 12.6 s |
| `check_provenance.py` | 255 atlases, 1,267 sources ok, 0 scratch paths | ~60 s |
| `test_cutout.py` | 2/2 PASS (poly smoke, Bloom TURBO 93.6% opaque) | ~10 s |
| Public build smoke (`public-smoke.mjs`) | `?shot=entrance`, `shelf_close`, `overview`, `entrance&renderer=webgl` and the menu → Explore → walk → scan → map: **0 console errors, 0 4xx**. `dist` has no `art-source`, `display-lab` or `research` strings and no LFS pointers | ~47 s |
| Explore pickup (`gauntlet --pickup`), full and `&cast=original` | **Blocked**: renderer OOM-killed by the cgroup (`dmesg`: chrome-headless anon-rss 2.0–3.2 GB) | n/a |

Astra's figure of **2,276** = 2,270 pass + the 6 current failures. The 6 failures are new since Astra's run (see F1).

### 1.2 Known failures (not refactor regressions; carry them in the baseline)

| Suite | Test | Cause |
|---|---|---|
| Display Lab | `gallery-glass.test.mjs:46`, ×6: stock_still, forecaster, mira_shoal, lumen_dabb, hatchlantern, proctor_ashlar ("uses the square reference…") | `:49` compares `sha256(casting/refs/<id>.jpg)` with `metrics.json.referenceSHA256`. JPEGmini `ad22f8ab` rewrote the refs: stock_still is `6c06d6bf…` before and `b1702dd8…` now |
| Display Lab | 1 skip: "private tour photographs are present in the local archive" | Local-only photos, as expected |
| Suites no script runs | `postcards.test.mjs:6,19,31` (3) | `postcards/build.mjs:26` asserts the `plate.json` `master.sha256`. The master `…/06-keepsakes/aftertone/aftertone.jpg` was rewritten by `ad22f8ab` |
| Suites no script runs | `boatyard.test.mjs:112,119`, `showroom.test.mjs:6`, `stream.test.mjs:39` (4) | `spawnSync magick ENOENT`. The VM has ImageMagick 6 (`/usr/bin/convert`) but no IM7 `magick`. Environment gap |

## 2. Findings

| id | paths:lines and symbols | reproducible example | impact | proposed change | risks | test | rollback | verdict |
|---|---|---|---|---|---|---|---|---|
| **F1** JPEGmini broke 9 SHA-pinned tests on main | `display-lab/tools/gallery-glass.test.mjs:49` with `studies/astra/local-sculpts/gallery/{6 ids}/metrics.json` `referenceSHA256`; `coordination/vendor/postcards/build.mjs:26` with `…/surfaces/*/plate.json` `master.sha256` | Hydrated worktree: `cd art-source/shelf-atlas/display-lab && node --test tools/gallery-glass.test.mjs` gives 6 `not ok`. `node --test coordination/vendor/postcards/postcards.test.mjs` gives 3 `not ok`. `git log -- casting/refs/stock_still.jpg` points at `ad22f8ab` | main has been red since `ad22f8ab` in every suite that pins image bytes, but no CI caught it. Without F1 fixed, a refactor diff cannot be told "green". | Apply P8 A3's JPEGmini map and record the 6 new hashes in a separate `fix:` commit: update `referenceSHA256` in the 6 `metrics.json`, or have the tests accept `old ∈ map`. For postcards, pass `VP_MASTERS` or apply the same map. Steven decides lossy vs. original masters | Changing pins hides a real swap. Use the map, not hand edits | Both commands give 0 `not ok`. Lab total becomes 2,276 pass / 0 fail / 1 skip | Revert the one commit | **fix now** (before refactor characterization; coordinate with P8 writer) |
| **F2** Display Lab test count depends on hydration | Tests are generated from the files on disk (e.g. `gallery-glass.test.mjs:33` loops over `galleryGlass`, and the vendor sculpt suites skip absent GLBs) | Unhydrated: 2,147 tests. Hydrated: 2,277. **130 tests disappear silently**, and 575 fail with `Git LFS pointer not hydrated for <id>` | A seat on a partly hydrated tree reports regressions that aren't real, or misses real ones when tests vanish. The pass count alone is meaningless | The gate must (a) assert 0 pointers before tests and (b) compare `tests` **and** `pass` against the baseline file. `gate-compare.mjs` already flags `tests 2277→2147` as REGRESSION | None | `gate-compare.mjs` on the unhydrated log exits 1; on the hydrated log it exits 0 (verified) | n/a | **fix now** (gate) |
| **F3** No CI at all | `.github/` has only `ISSUE_TEMPLATE/` and `pull_request_template.md`. `gh api …/actions/workflows` returns `total_count 0`. Branch protection gives HTTP 403 (private repo on the free plan) | `ls .github/workflows` → no such directory | Every check is manual. F1 landed unnoticed. The PR template asks for "Checks run" in free text | Add a minimal `.github/workflows/check.yml` on `pull_request` and `push: main`: Node 22, `npm --prefix game ci`, `check:repo`, `verify`, `node display-lab/tools/smoke.mjs`, `check-sculpt` and terms tests. These run in under 5 s without LFS. Optional LFS job (`lfs: true`, art-source only, ~5.7 GB) for the Display Lab suite, triggered by a label or `workflow_dispatch` | Actions minutes on a private repo. LFS bandwidth quota (5.7 GB per full hydrate). Without branch protection CI only advises | Open a PR with a deliberate `check:repo` break and confirm it goes red | Delete the workflow file | **fix now** (no-LFS job); **defer** the LFS job (quota: Steven) |
| **F4** 21 test files are never run by any script | `coordination/check-in.test.mjs`, `coordination/vendor/*/*.test.mjs` (16), `docs/terms.test.mjs`, `tools/check-sculpt.test.mjs`, plus `vendor-production/tools/test_cutout.py`. `game/package.json` `verify` covers only `game/test/*.test.js` | Command in §1. 64 tests, 7 fail (F1 and magick) | Untested code paths. The 3 postcards failures went unnoticed | Add a root-level runner, e.g. `tools/check-all.sh`, or an npm script `check:side`, that runs these. Make the `magick` tests `skip` when `magick` is absent rather than fail | Skips hide missing tools. Print a warning count | The runner exits 0 on a tree with F1 fixed and gives 4 explicit skips where IM7 is missing | Revert the script | **fix now** |
| **F5** `check:repo` has no LFS, provenance or release-exclusion checks | `tools/check-repo.mjs:290-298` `main()` runs docs-links, terms, syntax, JSON, EOL, junk and hardcoded paths only. `checkDocsLinks()` checks existence, so a pointer passes | Unhydrated tree: `check:repo` 7/7 PASS while `docs/index.html` shows 28 pointer images (P8 A6) | The gate everyone runs can't see the most common cloud failure | Add `[lfs]` (warning: tracked LFS paths that are pointers; failure: pointer-shaped text outside LFS patterns) and `[release]` (failure: `game/dist/**` or `game/src/**` contains `art-source/`, `display-lab`, `research/` or `coordination/`). Keep provenance in its own Python job | False failures in cloud without LFS if pointers fail the run. Keep that one a warning | Unit fixtures: a pointer file triggers the warning, and a fake `dist/x.js` with "art-source" fails | Revert the function | **fix now** |
| **F6** Provenance check writes a tracked file by default | `vendor-production/tools/check_provenance.py:92` `--out` defaults to `derivatives/PROVENANCE-CHECK.md`. The docstring says "read-only except for --out" | Running it with no args gives `git status` ` M …/PROVENANCE-CHECK.md` (header ref and SHA change) | CI or seats dirty the tree, and "read-only" audits produce diffs | In CI and the gate, always pass `--out $TMP/provenance.md`. Optionally change the default to stdout | Changing the default changes the documented workflow | `git status --porcelain` is empty after the gate | n/a | **fix now** (gate flag); **keep** the default unless the owner agrees |
| **F7** Explore cannot be browser-tested on a shared cloud VM | Full Explore and `&cast=original` both OOM in SwiftShader (`dmesg`: Memory cgroup OOM, chrome-headless anon-rss 2.0–3.2 GB). The original-cast cold run completed, the warm reload crashed at `dense-shelf-pan`, and `gauntlet --pickup` crashed after `01-cart.png` | `node p9tools/gauntlet-p9.mjs OUT --pickup` while other seats run browsers | The handoff's smoke list (navigation, full pickup, price beside adjacent packs, lift/ramp, restart, return visit) cannot be verified here until memory is free. Texture uploads grew 616 → 821 MB of RGBA8 over one route (upload counter only) | Serialize browser checks: the integration lead runs the gate **alone** (no other Chromium on the VM), or on Steven's Mac. Record "unverified" rather than pass | Delays integration | Gate rerun on a quiet VM | n/a | **fix now** (process) |
| **F8** `gauntlet.mjs` hardcodes `channel:'chrome'` and is not portable | `display-lab/tools/gauntlet.mjs:186` `chromium.launch({channel:'chrome',headless:true})`. `check-all.mjs:7` already uses SwiftShader flags | There is no Chrome channel on the cloud VM. My copy swaps in `--use-angle=swiftshader` | The only scripted full-pickup E2E can't run in cloud | `const channel = process.env.GAUNTLET_CHANNEL` (default undefined, i.e. bundled Chromium plus SwiftShader flags). Also make the port configurable (`5198` is hardcoded at `:27,34,185`) | None. Mac users set `GAUNTLET_CHANNEL=chrome` | `node tools/gauntlet.mjs OUT --smoke` on cloud | Revert 2 lines | **fix now** |
| **F9** No headless smoke for price selection, lift/ramp or return visits | `qa.js:58` exposes `settle/state/walk/pacing/stepSim/turnToNeighbor`. No lift, Star Post price or re-entry hooks. `gauntlet --pickup` covers order 4472 and replay only | n/a | Handoff checkpoint items (price beside adjacent packs, lift and ramp travel, return visit) have no automated check | Add `explore-smoke.mjs` (outlined in §2.2) built on `floorQA` plus real keys: `Q` → Star Post, aim at each of the 6 neighbouring packs and assert `state().hit` and the price; `O` → lantern lift, `Digit1-3` inside the car; leave and re-enter Explore (`#browse`) twice; assert `renderer.info.memory.textures` within ±15% (AT-3). Needs a read-only `floorQA.shop()` accessor (P7 to confirm the symbol) | Adding QA surface to `qa.js` (already opt-in with `?qa=1`) | Run on a quiet VM, then on the Mac | Revert `qa.js` and the script | **fix now** (characterization before refactor) |
| **F10** No machine-readable baseline | Counts live only in prose (`coordination/main-integration.md`: "540/541", "45/45", now stale) | Compare `main-integration.md` with §1.1 | Every seat re-derives the numbers and drifts | Commit `coordination/refactor/baseline-21cf5f31.json` (draft in p9tools) and update it only in a `baseline:` commit with a reason | Stale if not updated | `gate-compare.mjs` | Revert | **fix now** |

### 2.1 Proposed integration gate (`tools/refactor-gate.sh`, draft not committed)

The full text is in `/tmp/claude-0/s/188646723268/scratchpad/p9tools/refactor-gate.sh`. Given `<candidate-sha> [baseline=21cf5f31]` it does the following:

1. Creates a throwaway worktree. Asserts that `21cf5f31` is an ancestor. `git lfs fetch && git lfs checkout`. **Fails if any LFS path is still a pointer**, or if a committed text file outside LFS is pointer-shaped.
2. `npm ci`, `check:repo`, `verify`. Requires at least 65 public tests and no overlaps.
3. Display Lab `node --test tools/*.test.mjs`, `smoke.mjs`, the 21 side suites, and `check_provenance.py --out $OUT/…` (F6).
4. `gate-compare.mjs OUT baseline.json`. Fails if any of `tests` or `pass` drops, or `fail` or `skipped` rises, for public, lab or side. Prints the failing test names. (Verified: identical logs pass. The unhydrated lab log is flagged `REGRESSION lab: tests 2277->2147 pass 2270->1570 fail 6->575`.)
5. Browser, run **alone on the VM** (F7): `public-smoke.mjs` (5 views, console errors, 4xx, private strings and pointers in `dist`), `gauntlet --pickup` (full 4472 order with wrong scan, wrong package, wrong count, wrong shelf, wrong code, handoff and replay reset), `explore-smoke.mjs` (F9: Star Post price beside neighbours, lift and ramp, restart, return visit), `perf-route.mjs` cold and warm. `perf-route` also flags any image or model response whose body starts with `version https://git-lfs`.
6. Exits non-zero on any failure and writes all artefacts to `$OUT`.

### 2.2 `explore-smoke.mjs` outline (to write after P7 names the price accessor)

`?qa=1` → `#browse` → `settle()`; record `textures0`. Then:

1. Walk: `KeyW` for 2 s, assert the position changed and no collision escape.
2. `KeyX` (Snack Express): for each neighbour, `turnToNeighbor`-style look deltas, assert `state().hit` changes and the inspect card name.
3. `KeyQ` (Star Post): pan across the 6-brand rack, `E` on each, assert the price shown equals the pack under the reticle (P7's 27-pack map).
4. `KeyO` (lantern lift): `Digit2` and `Digit3` inside the car, assert the level. Ramp: `Digit1` landing, then walk the ramp with `stepSim`.
5. `Escape`, then `#browse` again ×2 (restart and return visit): assert no new console errors and `textures` within ±15% of `textures0`.

### 2.3 Rollback procedure per integrated phase

- **Tag before each merge:** `git tag refactor/p1-pre-<n> <main-sha>`, then push the tag. Each phase lands as **one merge commit** (`--no-ff`) of a reviewed branch, so `git revert -m 1 <merge>` undoes it without rewriting history. Never force-push `main`.
- **Phase order and checkpoints** (each runs the gate and records the result in the decision log):
  - **P0** characterization tests and F1/F8/F9 fixes
  - **P1** moves and renames (`git mv` only)
  - **P2** behaviour fixes (Star Post and lifecycle)
  - **P3** measured optimizations
  - **P4** the accepted refactor SHA, which the remodel branches from
- **Rolling back a phase:** `git revert -m 1 <merge-sha>` on a branch, run the gate against the baseline JSON for the *previous* phase, then merge the revert. Dependent later phases are reverted newest-first.
- **Moves (P1):** these also need the `.claude/launch.json`, `serve.mjs` allow-list (`serve.mjs:175-188` `allow` regexes), import maps (`serve.mjs:floorPage`) and doc links reverted in the same commit. `check:repo` docs-links verifies this.
- **Binary or LFS changes:** never rewrite history mid-refactor (P8 B1). If a JPEGmini-map or pin commit is wrong, revert it. Old objects are still on the LFS remote (P8: 1,322/1,322 ok).
- **User data:** before P2 and P3, snapshot `localStorage` keys used by both surfaces (P2 seat lists them). The rollback check loads a pre-refactor save into the reverted build.
- **Abort criteria:** any of the following blocks the merge until it is fixed or reverted:
  - a public test or layout regression
  - a lab `pass` drop not explained in the decision log
  - a new console error or 4xx in the smokes
  - an LFS pointer served
  - a perf-route draw-call or triangle increase above 10% at an identical pose

## 3. Performance route (Station → dense shelf → Star Post → return)

The script is `p9tools/perf-route.mjs`. An `addInitScript` wraps `WebGL2RenderingContext` draw and texture calls to count, per rAF frame, draw calls, triangles (by primitive mode, including instancing) and texture bytes uploaded (RGBA8 estimate). It also reads `performance.memory` (JS heap) and transferred bytes from Playwright `request.sizes()`. It makes no app changes and uses the existing `?qa=1` `floorQA.settle()`.

The route has 9 segments: Station idle 5 s, turn (`L`) 6 s, walk (`W`) 5 s; `X` Snack Express arrive 5 s, pan (`J`) 6 s; `Q` Star Post arrive 5 s, pan (`L`) 6 s; `Digit1` back to Station, then idle 5 s and turn 6 s. It runs cold first (fresh profile and server), then warm (reload in the same context). **The stops are teleports** (`X`/`Q`/`1`), not a continuous walk. A continuous walk needs `stepSim` with a guided route; that is a question for Neon 9.

**Conditions:** Linux cloud VM, no GPU. Chromium 158.0.8127.88, ANGLE → SwiftShader (Subzero) Vulkan. 1280×800, DPR 1, `?qa=1&debug&cast=original`. Load average ~9 on 4 vCPU, shared with other seats.

Cold load: QA bridge ready at 15.4 s, Station settled 49.8 s later (553 calls, 1,265,956 triangles, 91 textures, 701 geometries). **134.6 MB transferred in 1,293 requests**, 0 console errors, 0 LFS pointers served. Warm: QA ready at 10.8 s, settle 89.6 s (contention), then OOM-killed at the dense-shelf pan.

| segment (cold) | frames | median FPS | p95 ms | stalls >50 / >100 ms | draws avg / max | triangles avg | JS heap MB | tex uploaded MB (cumulative) |
|---|---|---|---|---|---|---|---|---|
| station-idle | 10 | 1.9 | 617 | 10 / 10 | 554 / 555 | 1,265,039 | 305 | 616 |
| station-turn | 23 | 2.7 | 567 | 23 / 19 | 239 / 555 | 604,135 | 306 | 713 |
| station-walk | 19 | 3.7 | 467 | 19 / 19 | 277 / 294 | 653,119 | 307 | 730 |
| dense-shelf-arrive | 7 | 1.5 | 1,133 | 7 / 7 | 107 / 107 | 365,063 | 306 | 730 |
| dense-shelf-pan | 9 | 0.9 | 1,867 | 9 / 9 | 177 / 316 | 485,333 | 306 | 761 |
| starpost-arrive | 10 | 1.8 | 1,117 | 10 / 10 | 191 / 192 | 614,860 | 306 | 790 |
| starpost-pan | 4 | 0.5 | 3,900 | 4 / 4 | 220 / 282 | 726,556 | 307 | 821 |
| station-return | 4 | 0.5 | 2,350 | 4 / 4 | 554 / 554 | 1,266,089 | 307 | 821 |
| station-return-turn | 20 | 2.7 | 1,150 | 20 / 20 | 249 / 553 | 627,651 | 306 | 821 |

**How to read these numbers:**

- FPS, p95 and stalls are **SwiftShader on a contended CPU**. They are only useful as an A/B at identical conditions on the same quiet VM, never as Mac numbers.
- Draw calls and triangles do not depend on the device at a fixed pose, so they are the useful regression metric here. Station facing the Wheel: **554 draws / 1.27 M triangles**, matching `settle()` (553 / 1,265,956).
- Texture uploads only grow: 616 → 821 MB of RGBA8 over one route, with 0 decrease (the hook doesn't see `deleteTexture`). This fits the "no disposal" claim in the performance plan but does not prove resident VRAM.

**Not measurable here:** real GPU frame time and CPU/GPU split, Retina DPR 2 fill-rate, GPU process memory and macOS memory pressure, Safari, the full 205-study cast (OOM), warm-run numbers (OOM), a sustained 60 s sample, and resident VRAM (only an upload counter). These go to Steven's MacBook Air (perf plan G1/S1–S7).

## 4. Good, leave alone

- `game/` verify is fast (1.2 s), deterministic and green. It has a seed-determinism test (`world.test.js`: `buildWorld is deterministic…`). Keep `verify` as the PR minimum.
- `tools/check-repo.mjs` is zero-dependency, runs in under 1 s, and its checks are precise. Extend it (F5); don't replace it.
- `display-lab/tools/smoke.mjs` checks finite bounds, crops and missing files in 0.25 s with no browser. It's an ideal CI step.
- `floor/qa.js` is opt-in (`?qa=1`), with no state overrides and no teleports in `walk()`. It's the right base for E2E. Extend it read-only.
- `serve.mjs` already gates optional GLBs with `installed()`. P8 A2 proposes the remaining 404-for-pointer fix.
- `check_provenance.py` resolves at the recorded commits, so it stays correct across JPEGmini. Keep it, and add a `--head` mode per P8.
- The public `dist` is clean: no private paths and no pointers. `vite.config.js` with `base: './'` is fine.

## 5. Questions for Neon 9

1. Should the perf route be a **continuous walk** (`floorQA.stepSim` along a guided route, or held keys with a fixed seed) instead of teleports? Which exact waypoints count as "dense shelf": Snack Express (`snackStop`, z 4.61) or Finders & Keepers?
2. Can we agree on **device-independent regression budgets** for cloud (draws and triangles at named poses, ±10%; transferred bytes cold, ±5%) and keep FPS and p95 budgets for the Mac only?
3. Will Neon run browser gates on a machine where the full cast fits? On this VM both the full cast and `&cast=original` hit cgroup OOM while other seats run Chromium.
4. Do you agree to land F1 (JPEGmini pins) and F8 (portable gauntlet) as P0, before any move, so the characterization baseline is 2,276/0/1?
5. Is Actions usage acceptable on this private repo (F3)? If not, the gate script run by the integration lead is the only enforcement. Record each run's `gate.log` in the decision log.

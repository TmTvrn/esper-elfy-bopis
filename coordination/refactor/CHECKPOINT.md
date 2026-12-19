# Phase 1 checkpoint: hydration, pointer counts and environment

This is the shared runbook for every seat that runs Phase 1 tests, smoke walks or measurements. Part of [the director handoff](../cloud-refactor-and-remodel.md#refactor-checkpoint). Owners: hydration and environment (M05, Claude). Integration checklist (M39, Claude). Reviewer: Neon 8.

A partly hydrated checkout makes tests and the Explore Store fail in ways that look like regressions. Hydrate first, then log your pointer count with every result.

## 1. Hydrate Git LFS

Run from the repository root. Counts were measured in a fresh worktree at `da616435` (5,598 LFS files).

| Set | Include | Files | Size | Needed for |
|---|---|---:|---:|---|
| Docs | `art-source/departments/**,art-source/landmarks/**,art-source/studies/**,art-source/toy-tests/**` | 212 | 0.53 GB | [design guide](../../docs/index.html) images and links. `docs/` refers to 105 LFS files under `studies/` and `toy-tests/`, including 7 `img` tags in `docs/index.html` |
| Display Lab | `art-source/shelf-atlas/display-lab/**` | 5,316 | 5.0 GB | Explore Store smoke walks, the display-lab `node --test` glob, `coordination/vendor/*/*.test.mjs` |
| Pack study | `art-source/shelf-atlas/pack-study/**` | 68 | 0.12 GB | the 50 `ORIGINAL_ITEMS` PNGs (`display-lab/tools/originals.test.mjs`) and `pack-study/2k/039-02.png`, the order image `serve.mjs` puts on the lab menu |
| Everything | *(no include)* | 5,598 | 5.7 GB | the integration gate |

### Scoped run (seats)

Use this for audits, single-row tests, docs review and smoke walks:

```sh
git lfs pull --include="art-source/departments/**,art-source/landmarks/**,art-source/studies/**,art-source/toy-tests/**,art-source/shelf-atlas/display-lab/**,art-source/shelf-atlas/pack-study/**"
```

Verified at `da616435` in a fresh worktree: **2 pointers / 5,596 hydrated**. The two remaining pointers are `art-source/ollo/ollo.glb` and `art-source/ollo/reference.jpg`. `docs/production.html` links only `ollo/README.md`, which isn't in LFS. No Display Lab, game, tools or coordination code reads either file.

Earlier versions of this runbook left out `studies/` and `toy-tests/`. That left 140 pointers. Display Lab and game tests don't read those files, but `docs/` refers to 105 of them. That's why the M02 `check:repo` warning reports unhydrated docs images. With the set above, the warning reports 0.

After this pull, `display-lab/tools/originals.test.mjs` passes 5 and skips 1. The skip is the local store photographs, which exist only on Steven's computer. Any scoped pointer count other than 2 at `da616435` means the hydration is incomplete. A later `main` can differ, so report any remaining pointers by root.

### Integration gate

Integration results, and any accepted Phase 1 SHA, require an **unfiltered** pull:

```sh
git lfs pull
```

The gate (M39) passes only when both hold:

- **0 pointers / 5,598 hydrated** (verified at `da616435`; a full pull after the scoped one took about 7 s);
- `node --test art-source/shelf-atlas/display-lab/tools/neon.test.mjs` reports **15/15 with 0 skipped**. Any skip means a Cabinet GLB is still a pointer.

Never report a scoped run as an integration result.

### Notes

- In a worktree that shares a populated `.git/lfs` cache, run `git lfs checkout "<pattern>"` instead. It hydrates from the cache without touching the network. Objects missing from the cache still need `git lfs pull`.
- For the Neon Cabinet GLBs alone (523 MB, 226 files), run `git lfs pull --include="art-source/shelf-atlas/display-lab/studies/neon/**/*.glb"`.
- The public game (`game/`) has no LFS files. `npm --prefix game run verify` needs no hydration.
- The JPEGmini-compressed files at HEAD are canonical (decision 6). `coordination/vendor/jpegmini/` (#38) records each conversion so older commit-pinned records can be read. It doesn't make the pre-conversion files a source.

## 2. Log the pointer count with every result

Before you report test counts, smoke walks or measurements, record:

```sh
git rev-parse --short HEAD
git lfs ls-files | awk '$2=="-"' | wc -l      # pointers (not hydrated)
git lfs ls-files | awk '$2=="*"' | wc -l      # hydrated files
```

Report it as `LFS: <pointers> pointers / <hydrated> hydrated at <sha> (scoped|gate)`. `git lfs ls-files | grep -c ' - '` gives the same pointer count. For a scoped run, list any pointers inside the scoped set by root. A result with pointers in a set it depends on counts as an environment failure, not a regression. Fix the hydration and rerun before you file it.

Known failures that come from hydration alone:

- `art-source/shelf-atlas/display-lab/tools/neon.test.mjs`: with pointers, the 13 close-out GLBs are still identified through their pointer oids (M05). The eight mesh checks and the carton-fit check **skip** with a `git lfs pull` hint and never fail. A round-3 normal fix also skips while its round-2 source is a pointer. When hydrated, all 15 run.
- `coordination/vendor/*/*.test.mjs`: about 11 to 18 cases fail on pointers with `Missing toy art`, `LFS pointer at … Run git lfs pull first` or `No installed models found`.
- The lab server (`tools/serve.mjs`) serves pointer bodies with `200 image/jpeg` until M06 lands. Expect broken textures where `casting/refs/*.jpg` load (deep glow, Split Grins live, Pond Pals).

## 3. Environment notes

- **ImageMagick 7 `magick`** is required by `coordination/vendor/{atlases,boatyard,gallery,rally,stream}` builds and tests. Containers with only ImageMagick 6 (`convert`, `identify`) fail four vendor cases with `spawnSync magick ENOENT`. Install ImageMagick 7, or, for a local run only, put a shim on `PATH` that forwards `magick identify …` to `identify` and everything else to `convert`. Record that you used the shim.
- **Disk:** allow about 6 GB for the scoped set (5.65 GB) in each worktree, plus the shared `.git/lfs` cache. Remove worktrees when you're done.
- **Node:** 22 or later for game and vendor tests. 24 is used by the lab browser checks.
- **Browser tests:** run Playwright or Chromium checks one at a time on shared VMs. Label every measurement with device, backend, resolution and pixel ratio. Software rendering can't stand in for target hardware.
- The vendor and terms suite on a hydrated checkout with `magick` passed 59 of 59 at #38 (`5b528354`).

## Integration checklist (M39)

Run this before merging a wave into `refactor/wave-0`, `main` or any accepted Phase 1 SHA. It's deliberately small: one script, one baseline file, one Explore smoke.

```sh
git lfs pull                                    # unfiltered; the gate needs 0 pointers
tools/refactor-gate.sh                          # the current tree
tools/refactor-gate.sh <sha>                    # a throwaway worktree, with its own unfiltered git lfs pull
tools/refactor-gate.sh --no-browser             # skip the Explore smoke (minutes under software WebGL)
```

[`tools/refactor-gate.sh`](../../tools/refactor-gate.sh) runs these steps in order and writes every log to `$GATE_OUT` (a temp folder by default):

1. **LFS.** Requires 0 pointers. With a pointer-only checkout the Display Lab suite generates 130 fewer tests and fails 575 more, so its counts mean nothing.
2. `npm --prefix game run check:repo` and `npm --prefix game run verify`. The public game gets no more than this (decision 8).
3. The Display Lab glob: `cd art-source/shelf-atlas/display-lab && node --test tools/*.test.mjs`. `neon.test.mjs` also runs as its own step and must be 15/15 with 0 skipped.
4. **Explore smoke.** [`tools/gate-floor-smoke.mjs`](../../tools/gate-floor-smoke.mjs) uses headless Chromium on `floor/?qa=1`. Run browsers one at a time on shared VMs. It checks:
   - A `Target crashed` runner error is the browser running out of memory, not a regression. Rerun the gate with no other browser running on the VM.
   - Every `floor/?…shot=` link in tracked files names a known view. `overview` comes from `game/src/run.js`.
   - `?qa=1&shot=gate` and Explore from the menu settle with 0 HTTP errors, 0 page errors, 0 `Unknown shot` warnings, 0 failed textures and 0 LFS pointers served.
   - **Walk.** Two simulated seconds of `W` move the visitor more than 1 m. Movement uses `floorQA.stepSim`, so it doesn't depend on the frame rate.
   - **Star Post price selection.** `Q` twice reaches the shelf. The aimed pack and then its neighbour (`floorQA.turnToNeighbor`) each land in the basket with the name and price the prompt showed (`Take <name>  ·  $<price>`).
   - **Lantern Lift.** From `O`, walk into the cabin, press `2`, and the eye rises more than 3 m.
   - **Restart and return.** `Esc` → End run → Explore returns to the Station. The Star Post shelf then resolves a pack again. Live texture growth between the two shelf visits is recorded for review, not judged; collectibles are never disposed today, see the [performance plan](../../docs/plans/explore-performance-overhaul.md).
5. **Counts.** [`tools/gate-compare.mjs`](../../tools/gate-compare.mjs) compares the TAP totals with [`gate-baseline.json`](gate-baseline.json). Totals and passes may not drop, fails and skips may not rise, and any failure not listed in the baseline fails the gate. A `not ok … # TODO` is an expected failure and doesn't count; a cancelled test does. After an intentional change to the suites, such as removing tests, regenerate the counts from a passing run with `node tools/gate-compare.mjs <GATE_OUT> coordination/refactor/gate-baseline.json --rebaseline`, then commit with a reason.

Baseline at `b62b710a` (`refactor/wave-0` plus M05), 0 pointers / 5,598 hydrated:

| Step | Result |
|---|---|
| `check:repo` | 15/15 |
| `verify` | 65 tests, 65 pass, 0 fail, 0 skip; layout has no overlaps; build OK |
| Display Lab glob | 2,277 tests, 2,276 pass, 0 fail, 1 skip (local store photographs), about 70 s |
| `neon.test.mjs` | 15 tests, 15 pass, 0 fail, 0 skip |
| Explore smoke | 148 cited shots, 0 unknown; 0 HTTP errors, page errors, console errors or pointers; walk, Star Post (2 adjacent packs), lift, restart and return all pass; Explore at the Station 534 draws, 1.18 M triangles; about 6 min (SwiftShader, 1280×800, DPR 1) |

Not in the gate:

- **Rarer generator checks.** After renaming floor stops, products or rally keys, also run `node coordination/vendor/stock/build.mjs --check`, which must print `Current` twice. Run `node coordination/vendor/rally/build.mjs` too. It needs ImageMagick 7 for the card WebPs, then `git diff --exit-code` on `rally/cards.js`, `floor/rally-route.js` and `coordination/vendor/rally/credits.tsv`. Both were clean at `91bad73c`.
- **The scripted pickup order** (`display-lab/tools/gauntlet.mjs --pickup`) is deferred with the employee slice. Note that `gauntlet.mjs` launches only installed Chrome (`channel:'chrome'`, line 186). Playwright's bundled Chromium with `--use-angle=swiftshader` works in the cloud, as `gate-floor-smoke.mjs` shows.
- **Ramps** have no scripted walk yet. Walk them by hand in both directions.
- **Performance figures.** FPS, frame-time percentiles and VRAM can't be measured on a GPU-less VM. Report them as unmeasured. Draw calls and triangles printed by the smoke are comparable at the same pose.

**CI.** `.github/workflows/check.yml` runs `check:repo` and `verify` without LFS on pull requests to `main`, in a few seconds. The full gate stays manual.

### Rollback

1. Tag the target before each merge: `git tag refactor/pre-<wave> <sha>` and push the tag.
2. Merge each wave as one `--no-ff` merge commit. Never force-push `main` or `refactor/wave-0`.
3. To undo a wave, run `git revert -m 1 <merge>` on a branch. Run `tools/refactor-gate.sh` on it against the baseline of the previous wave, then merge the revert. Revert later waves first.
4. A move that is reverted must take its import, `serve.mjs` allow-list, launch configuration and doc link updates with it. `check:repo` verifies the links.
5. Never rewrite history for LFS or binaries mid-refactor. Revert the commit instead; old objects stay on the LFS remote.
6. Record the gate log and the accepted or reverted SHA in the shared decision log (`coordination/refactor/README.md`).

# Phase 1 checkpoint: hydration, pointer counts and environment

This is the shared runbook for every seat that runs Phase 1 tests, smoke walks or measurements. Part of [the director handoff](../cloud-refactor-and-remodel.md#refactor-checkpoint). Owners: hydration and environment (M05, Claude). Integration checklist (M39, Claude). Reviewer: Neon 8.

A partly hydrated checkout makes tests and the Explore Store fail in ways that look like regressions. Hydrate first, then log your pointer count with every result.

## 1. Hydrate Git LFS

Run from the repository root. Counts were measured in a fresh worktree at `da616435` (5,598 LFS files).

| Set | Include | Files | Size | Needed for |
|---|---|---:|---:|---|
| Docs | `art-source/departments/**,art-source/landmarks/**` | 74 | 0.27 GB | the [design guide](../../docs/index.html) images (28 `img` tags) |
| Display Lab | `art-source/shelf-atlas/display-lab/**` | 5,316 | 5.0 GB | Explore Store smoke walks, the display-lab `node --test` glob, `coordination/vendor/*/*.test.mjs` |
| Pack study | `art-source/shelf-atlas/pack-study/**` | 68 | 0.12 GB | the 50 `ORIGINAL_ITEMS` PNGs (`display-lab/tools/originals.test.mjs`) and `pack-study/2k/039-02.png`, the order image `serve.mjs` puts on the lab menu |
| Everything | *(no include)* | 5,598 | 5.7 GB | the integration gate |

### Scoped run (seats)

Use this for audits, single-row tests and smoke walks:

```sh
git lfs pull --include="art-source/departments/**,art-source/landmarks/**,art-source/shelf-atlas/display-lab/**,art-source/shelf-atlas/pack-study/**"
```

Verified at `da616435`: **140 pointers / 5,458 hydrated**. The remaining 140 pointers are all outside the scoped set, and nothing in the Display Lab, docs or game reads them:

| Root | Pointers |
|---|---:|
| `art-source/studies/` (critters 61, sofubi 30, sludge 4, elves 2, 35 single studies) | 132 |
| `art-source/toy-tests/` (six FLASHFOLD, TUMBLEBUD and CLACKRUSH renders) | 6 |
| `art-source/ollo/` | 2 |

After this pull, `display-lab/tools/originals.test.mjs` passes 5 and skips 1. The skip is the local store photographs, which exist only on Steven's computer. Any scoped pointer count other than 140 at `da616435` means the hydration is incomplete. A later `main` can differ, so recount the outside-scope roots and report them by root.

### Integration gate

Integration results, and any accepted Phase 1 SHA, require an **unfiltered** pull:

```sh
git lfs pull
```

The gate passes only at **0 pointers / 5,598 hydrated** (verified at `da616435`; a full pull after the scoped one took about 7 s). Never report a scoped run as an integration result.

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

- `art-source/shelf-atlas/display-lab/tools/neon.test.mjs`: with pointers, the 13 close-out GLBs are still identified through their pointer oids (M05). The nine mesh and carton-fit checks **skip** with a `git lfs pull` hint and never fail. When hydrated, all 15 run.
- `coordination/vendor/*/*.test.mjs`: about 11 to 18 cases fail on pointers with `Missing toy art`, `LFS pointer at … Run git lfs pull first` or `No installed models found`.
- The lab server (`tools/serve.mjs`) serves pointer bodies with `200 image/jpeg` until M06 lands. Expect broken textures where `casting/refs/*.jpg` load (deep glow, Split Grins live, Pond Pals).

## 3. Environment notes

- **ImageMagick 7 `magick`** is required by `coordination/vendor/{atlases,boatyard,gallery,rally,stream}` builds and tests. Containers with only ImageMagick 6 (`convert`, `identify`) fail four vendor cases with `spawnSync magick ENOENT`. Install ImageMagick 7, or, for a local run only, put a shim on `PATH` that forwards `magick identify …` to `identify` and everything else to `convert`. Record that you used the shim.
- **Disk:** allow about 6 GB for the scoped set in each worktree, plus the shared `.git/lfs` cache. Remove worktrees when you're done.
- **Node:** 22 or later for game and vendor tests. 24 is used by the lab browser checks.
- **Browser tests:** run Playwright or Chromium checks one at a time on shared VMs. Label every measurement with device, backend, resolution and pixel ratio. Software rendering can't stand in for target hardware.
- The vendor and terms suite on a hydrated checkout with `magick` passed 59 of 59 at #38 (`5b528354`).

## Integration checklist (M39)

*M39 adds the integration checklist here.*

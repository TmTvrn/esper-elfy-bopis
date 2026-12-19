# Pair 1 · Neon Seat · Confusing Directories, Duplicate Roots & Entry Points

- **Baseline SHA:** `21cf5f31` (read-only audit; zero runtime edits)
- **Tracked footprint:** `16,798` files — `art-source/` (`15,962`), `coordination/` (`692`), `game/` (`105`), `docs/` (`23`), `tools/` (`3`), `.github/` (`3`), `research/` (`2`), `data/` (`1`), `.claude/` (`1`), root files (`6`).
- **Case-sensitivity check:** `0` case-insensitive path collisions across `git ls-files`, though `art-source/studies/{critters,sofubi,sludge,elves}` and `art-source/toy-tests/` mix Title-Case/UPPERCASE filenames with lowercase kebab-case elsewhere, and `Honeycap.jpg` repeats across two `art-source/studies/` subfolders (`N1-07`).

---

## 1. Boot, Serve & Path Resolution Across Both Surfaces

| Dimension | Public Game (Order 4471) | Private Explore Store (Order 4472 / Wonder Wheel) |
|---|---|---|
| **Server / Dev Entry** | `npm --prefix game run dev` → Vite `:5173` (`game/vite.config.js`, `base: './'`, builds to gitignored `game/dist/`) | `node art-source/shelf-atlas/display-lab/tools/serve.mjs [5199]` (zero-dep Node HTTP server on `127.0.0.1:5199`; no Vite, no bundling) |
| **HTML Entry** | `game/index.html` (real file on disk) | **Virtual route** `/art-source/shelf-atlas/display-lab/floor/` — no `floor/index.html` exists; `serve.mjs:269-271` intercepts `rel === lab + 'floor/'`, loads `game/index.html`, and rewrites it via `floorPage()` (`serve.mjs:192-227`) |
| **JS Boot Chain** | `game/index.html:45` → `game/src/main.js` → `game/src/run.js` (`runGame`) + `game/src/render/backend.js` (`WebGPURenderer` w/ WebGL 2 fallback) | `floorPage()` swaps `./src/main.js` → `/art-source/shelf-atlas/display-lab/floor/play.js`, injects `<base href="/game/">`, `<meta name="lab-*">`, `floor.css`, and Three.js `<script type="importmap">` pointing to `/game/node_modules/three/`. `play.js:60,759` imports `../../../../game/src/run.js` and overrides `createRenderer` with `WebGLRenderer` |
| **Layout / World Source** | `game/data/layout/index.js` (13 JSON files; single-floor graybox) | `floor/plan.js` (3-floor 47-bay procedural world using `WorldModel`, `layout.environment`, and 20 bay modules in `../displays/01.js..20.js`) |
| **Boundary Isolation** | **Clean:** 0 imports from `art-source/` or `coordination/` | **Cross-root coupled:** imports `../../../../game/src/*`, `../../../../game/data/layout/*`, `/game/node_modules/three/*`, and `serve.mjs:4` imports `../../../../coordination/vendor/stream/cache.mjs` |

---

## 2. Structured Findings (`N1-01` – `N1-18`)

| ID | Decision | Priority | Paths & Symbols | Summary & Proposed `old -> new` |
|---|---|---|---|---|
| **N1-01** | **fix now** | `P1` | `art-source/shelf-atlas/display-lab/tools/serve.mjs` (`floorPage` L192–227, L250–251, L269–271) | Trailing-slash 404 trap (`/floor`, `/floor/index.html`, `/display-lab`, `/casting`, etc. return `404`), `/` redirects to 20-bay reference aisle without printing Explore URL, and `floorPage()` silently fails if `game/index.html` script/head markers change. **Fix:** 302 redirect extensionless directory routes preserving query string, alias `/floor/index.html`, print both URLs at startup, assert `floorPage()` replacements. |
| **N1-02** | **fix now** | `P1` | `.claude/launch.json` (L5–24) | Stale `"bible"` server on `:8417` and missing Display Lab `:5199` server. **Fix:** add `"display-lab"` (`node art-source/shelf-atlas/display-lab/tools/serve.mjs 5199`), rename `"bible"` → `"docs"`. |
| **N1-03** | **fix now** | `P2` | `data/.gitkeep` | Empty orphan top-level `data/` shadowing `game/data/` (0 references repo-wide). **Fix:** `git rm data/.gitkeep`. |
| **N1-04** | **fix now** | `P2` | `game/src/app/loop.js` (`FixedLoop`), `game/src/run.js:5` | Single-file `game/src/app/` directory separated from `game/src/run.js` (1 caller: `run.js:5`). **Fix:** `git mv game/src/app/loop.js game/src/core/loop.js` and update `run.js:5`. |
| **N1-05** | **fix now** | `P2` | `display-lab/tools/serve.mjs:4`, `coordination/vendor/stream/cache.mjs` | Inverted runtime dependency: live server imports from `coordination/`. **Fix:** `git mv coordination/vendor/stream/cache.mjs art-source/shelf-atlas/display-lab/tools/model-cache.mjs` (keep 1-line re-export stub or update `stream.test.mjs`). |
| **N1-06** | **fix now** | `P2` | `tools/check-repo.mjs` (L165–198, L258–292) | Skips `display-lab/` JS syntax & hardcoded path checks. **Fix:** include `display-lab/tools/serve.mjs`, `display-lab/lab/*.js`, and `display-lab/floor/play.js` (with `--full` for all 815 `floor/*.js`). |
| **N1-07** | **fix now** | `P2` | `art-source/studies/{critters,sofubi}/Honeycap.jpg` & 97 Title-Case study files | Duplicate basename `Honeycap.jpg` across `critters/` & `sofubi/`; Title-Case filenames mismatch lowercase `serve.mjs` regexes. **Fix:** enforce namespace-qualified stable IDs (`critters/honeycap`, `sofubi/honeycap`); keep `art-source/toy-tests/` untouched (`docs/production.html:107` links `FLASHFOLD_ChatGPT.png`). |
| **N1-08** | **defer with reason** | `P1` | `art-source/shelf-atlas/display-lab/floor/` (825 flat files, 0 subdirs) | Flat monolith; `serve.mjs:184` regex currently forbids subdirs under `floor/`. **Defer** structural subdir split (`core/`, `casts/`, `features/`, `ui/`) until Pair 3/5 alignment & serialized `git mv` pass. |
| **N1-09** | **defer with reason** | `P2` | `art-source/shelf-atlas/display-lab/tools/` (267 `*.test.mjs` + 75 CLI/server/print scripts) | Mixes tests and operational tools. **Defer** `display-lab/tools/*.test.mjs` → `display-lab/test/*.test.mjs` until after Phase 1 refactor checkpoint to avoid doc/runbook churn. |
| **N1-10** | **defer with reason** | `P2` | 8 scattered `tools/` dirs across repo | 3 active (`tools/`, `game/tools/`, `display-lab/tools/`) + 5 archival study/coordination tool dirs (`studies/*/tools/` hardcode `..` depth math). **Defer** moves; document active vs archival roots. |
| **N1-11** | **defer with reason** | `P2` | `art-source/studies/` vs `display-lab/studies/`, `astra/` vs `astra-kit/`, superseded `studies/neon/jawbox-theater/` (~36 MB) | Overlapping study roots & provenance-pinned `astra-kit/`. **Defer** moves; clarify canonical vs superseded in READMEs and coordinate `jawbox-theater/` cleanup with Pair 8. |
| **N1-12** | **defer with reason** | `P2` | Duplicate names: `research/` (×2), `rally/` (×2), `catalog/` (×2), `gallery/` (×3) | Source generators in `coordination/vendor/*` vs served outputs in `display-lab/*`. **Defer** moves (`lab/api.js`, `serve.mjs`, `.gitattributes` depend on current paths); add directory map. |
| **N1-13** | **defer with reason** | `P3` | 11 fragmented private asset roots under `art-source/` | Hand-curated asset allowlists in `serve.mjs`. **Defer** binary relocation to Phase 2 Step 1 inventory; replace `serve.mjs` manual `vendorFiles` in Phase 1 (with Seat 8). |
| **N1-14** | **defer with reason** | `P3` | Legacy `art-source/shelf-atlas/*.html`, `coordination/vendor/*/*.html`, historical `coordination/*.md` | `docs/index.html:68-69` links `shelf-atlas/*.html`. **Defer** archival so `check-repo.mjs` stays green. |
| **N1-15** | **keep** | `P0` | `game/` (`index.html`, `vite.config.js`, `src/main.js`, `src/run.js`, `data/layout/`, `test/`, `tools/`) | Cleanest isolation boundary in repo (`0` imports from `art-source/` or `coordination/`). Keep `game/src/run.js` path stable for both `main.js` and `floor/play.js`. |
| **N1-16** | **keep** | `P0` | `.gitattributes:18-23` (`/art-source`, `/research`, `/coordination` `export-ignore`) | Protects private/third-party assets from leaking into public archives. |
| **N1-17** | **keep** | `P1` | `docs/` flat 4-page HTML guide & `docs/plans/` | Zero-build, link-verified by `check-repo.mjs` (`851` refs). |
| **N1-18** | **keep** | `P1` | Repo-root `tools/` (`check-repo.mjs`, `check-sculpt.mjs`, `check-sculpt.test.mjs`) | Canonical zero-dep cross-repo hygiene root; extend rather than relocate. |

---

## 3. Test & Rollback Notes
- Land `tools/serve-routes.test.mjs` before editing `serve.mjs` (`N1-01`).
- Every move uses serialized `git mv` (two-step temp rename for any case-only move on macOS APFS).
- Verification gate: `npm --prefix game run check:repo && npm --prefix game run verify && node --test coordination/vendor/stream/stream.test.mjs`. Each change is independently revertible via single-commit `git revert`.

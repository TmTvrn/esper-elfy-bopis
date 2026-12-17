# Neon Batch 2 — Four Low-Poly Pilot Cleanups (`neon/wonder-pilot`)

Approved in [Issue #1 (`07:17Z`)](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) from the full 481-mesh forensic triage at `f7d8f31`. All four pilots were built by separate production workers and verified by separate independent QA workers on branch `neon/wonder-pilot`, leaving all live packs, prior studies (`round-1`, `round-2`, `round-3`), `main`, and `codex/design-guide` untouched.

## Summary & Reconciled Metrics (Fresh GLB Re-Import)

| Wave | Model ID & Name | Live Pack Source | Paired `_shell`? | Orig Raw / Unique Tris | Batch-2 Tris (Δ vs Raw) | Welded Verts / Shells (`1e-5`) | Mats / 1K Maps | `extras.model` | Exact 2D UV Overlaps | Opposing Normals (`mean` / `corner`) | `check-sculpt.mjs` | Independent QA |
| --- | --- | --- | --- | ---: | ---: | ---: | --- | --- | ---: | --- | --- | --- |
| **2A** | `sporelight_drifter` · **Sporelight Drifter** | `scenery/collectibles.glb` | No (`glass: false`) | 5,329 / 3,486 | **2,436** (−54.3%) | 1,234 / 8 | 1 / 4 (`+emissive`) | `"sporelight_drifter"` | **0** | **0 / 0** | **PASS** | **PASS (17/17)** |
| **2A** | `hush_behind` · **Hush-Behind** | `scenery/attic.glb` | No (`glass: false`) | 15,679 / 13,876 | **4,740** (−69.8%) | 2,422 / 33 | 1 / 4 (`+emissive`) | `"hush_behind"` | **0** | **0 / 0** | **PASS** | **PASS (21/21)** |
| **2B** | `moon_harlequin` · **Lullabane** | `scenery/attic.glb` | No (`glass: false`) | 11,364 / 11,361 | **4,156** (−63.4%) | 2,144 / 34 | 1 / 4 (`+emissive`) | `"moon_harlequin"` | **0** | **0 / 0** | **PASS** | **PASS (21/21)** |
| **2B** | `bin_brawler` · **Crushbin** | `scenery/station.glb` | No (`glass: false`) | 19,560 / 9,720 | **3,528** (−82.0%) | 1,858 / 49 | 1 / 4 (`+emissive`) | `"bin_brawler"` | **0** | **0 / 0** | **PASS** | **PASS (21/21)** |
| **Total** | **4 Pilots** | 3 packs | 0 `_shell` | **51,932** / 38,443 | **14,860 (−71.4%)** | 7,658 / 124 | 4 / 16 | 4/4 verified | **0** | **0 / 0** | **4/4 PASS** | **4/4 PASS** |

All four GLBs also verified: `NM = 0`, `B = 0`, `W = 0`, `0` degenerate faces, `0` loose vertices, `0` inverted shells, `0` zero-area UV triangles, `0` OOB UVs, `0` discrepancies vs. worker `metrics.json`, origin `(0, 0, 0)`, resting flat on `Z = 0.000`, facing `-Y` Blender (`+Z` glTF), exact `max_extent = 1.0` match to live packs.

## Scale & Normalization Verification (Blender XYZ)

| Model | Live Pack BBox Size (`m`) | Batch-2 BBox Size (`m`) | Normalization Axis | Floor Max Scale (`casting.mjs`) |
| --- | --- | --- | --- | --- |
| `sporelight_drifter` | `0.59350 × 0.51696 × 1.00000` | `0.59794 × 0.50522 × 1.00000` | Unit height (`Z = 1.0`) | `1.60 m` (7× placed) |
| `hush_behind` | `1.00000 × 0.30336 × 0.86612` | `1.00000 × 0.30459 × 0.85178` | Unit width (`X = 1.0`) | `1.67 m` (1× hero) |
| `moon_harlequin` | `0.78182 × 0.55854 × 1.00000` | `0.77319 × 0.52930 × 1.00000` | Unit height (`Z = 1.0`) | `2.26 m` (3× placed) |
| `bin_brawler` | `1.00000 × 0.53798 × 0.82095` | `1.00000 × 0.53982 × 0.82480` | Unit width (`X = 1.0`) | `0.48 m` (1× endcap) |

## Deliverables & Matched QA Proof Index

### Wave 2A
1. **Sporelight Drifter (`sporelight_drifter`)**
   - Production: [`sporelight-drifter/sporelight_drifter_b2.glb`](sporelight-drifter/sporelight_drifter_b2.glb), [`.blend`](sporelight-drifter/sporelight_drifter_b2.blend), [`build_sporelight_drifter.py`](sporelight-drifter/build_sporelight_drifter.py), [`metrics.json`](sporelight-drifter/metrics.json), [`textures/`](sporelight-drifter/textures/)
   - Independent QA: [`qa/sporelight-drifter/qa_report.json`](qa/sporelight-drifter/qa_report.json), [`sporelight_drifter_4views_compare.png`](qa/sporelight-drifter/sporelight_drifter_4views_compare.png), [`sporelight_drifter_ref_closeup_cart.png`](qa/sporelight-drifter/sporelight_drifter_ref_closeup_cart.png)
   - *QA art notes:* Eliminates 5.0 cm floating orb (internal shadowed tether), black-crushed stubby hood, and diamond vertex-color aliasing; hood spiral curls `+X` matching `casting/refs/sporelight_drifter.jpg` (opposite to `collectibles.glb`'s `-X`).
2. **Hush-Behind (`hush_behind`)**
   - Production: [`hush-behind/hush_behind_b2.glb`](hush-behind/hush_behind_b2.glb), [`.blend`](hush-behind/hush_behind_b2.blend), [`build_hush_behind.py`](hush-behind/build_hush_behind.py), [`metrics.json`](hush-behind/metrics.json), [`textures/`](hush-behind/textures/)
   - Independent QA: [`qa/hush-behind/qa_report.json`](qa/hush-behind/qa_report.json), [`hush_behind_4views_compare.png`](qa/hush-behind/hush_behind_4views_compare.png), [`hush_behind_ref_closeup_cart.png`](qa/hush-behind/hush_behind_ref_closeup_cart.png)
   - *QA art notes:* Solid charcoal-plum exterior cape eliminates back-of-cape eye bleed-through; all **11 glowing golden slit-pupil lining eyes**, anatomical ribcage, braided rope belt, banded curved neck, and peeking porcelain head read cleanly in color and Rec.709 grayscale.

### Wave 2B
3. **Lullabane (`moon_harlequin`)**
   - Production: [`moon-harlequin/moon_harlequin_b2.glb`](moon-harlequin/moon_harlequin_b2.glb), [`.blend`](moon-harlequin/moon_harlequin_b2.blend), [`build_moon_harlequin.py`](moon-harlequin/build_moon_harlequin.py), [`metrics.json`](moon-harlequin/metrics.json), [`textures/`](moon-harlequin/textures/)
   - Independent QA: [`qa/moon-harlequin/qa_report.json`](qa/moon-harlequin/qa_report.json), [`moon_harlequin_4views_compare.png`](qa/moon-harlequin/moon_harlequin_4views_compare.png), [`moon_harlequin_ref_closeup_cart.png`](qa/moon-harlequin/moon_harlequin_ref_closeup_cart.png)
   - *QA art-direction flag (non-blocking):* Uses a twin-horned starry jester cap and deep starry-indigo bell skirt vs. the single curled tail and indigo/parchment patchwork skirt in `casting/refs/moon_harlequin.jpg`; flag if Codex/Steven prefer a single-tail patchwork revision pass.
4. **Crushbin (`bin_brawler`)**
   - Production: [`bin-brawler/bin_brawler_b2.glb`](bin-brawler/bin_brawler_b2.glb), [`.blend`](bin-brawler/bin_brawler_b2.blend), [`build_bin_brawler.py`](bin-brawler/build_bin_brawler.py), [`metrics.json`](bin-brawler/metrics.json), [`textures/`](bin-brawler/textures/)
   - Independent QA: [`qa/bin-brawler/qa_report.json`](qa/bin-brawler/qa_report.json), [`bin_brawler_4views_compare.png`](qa/bin-brawler/bin_brawler_4views_compare.png), [`bin_brawler_ref_closeup_cart.png`](qa/bin-brawler/bin_brawler_ref_closeup_cart.png)
   - *QA art notes:* Restores missing glowing lid eyes, top steel handle, and **4 sculpted magenta jaw bars** (replacing pitch-black void mouth and 50.3% double-sided triangles); lid eyes glow pink-white rather than warm amber-peach in `casting/refs/bin_brawler.jpg` (easy 1-line albedo/emissive tint tweak if preferred).

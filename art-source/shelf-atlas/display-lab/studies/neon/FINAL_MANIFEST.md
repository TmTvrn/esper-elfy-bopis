# Neon Final Close-Out Manifest (`neon/wonder-pilot`)

> **Generated (UTC):** `2026-12-17T14:23:48Z` · **Branch:** `neon/wonder-pilot` @ `d279b02` · **Codex Baseline:** `origin/codex/wonder-shift` @ `31d1d92`  
> **Reproducible Generator:** `art-source/shelf-atlas/display-lab/studies/neon/tools/build_final_manifest.py` (imports `neon_preflight.py` + `node tools/check-sculpt.mjs`)

## 1. Executive Close-Out Scorecard

| Gate / Metric | Result | Detail |
| :--- | :---: | :--- |
| **Shared `neon_preflight.py` (12 Gates × 13 Characters)** | **13/13 PASS** | Group A: 8/8 · Group B: 5/5 |
| **`node tools/check-sculpt.mjs` (13 Characters)** | **13/13 PASS** | All exit code `0`, valid glTF 2.0 binary, embedded 1024×1024 PNGs |
| **Git LFS Pointer SHA-256 Verification** | **13/13 HEAD LFS Verified** | Uncommitted local pending commit: `none` |
| **Geometry Hygiene (All 13 Combined)** | **0 Defects** | `43,264` total tris (`30.12 MiB`), `0` NM/B/inverted, `0/0` opposing normals, `0/0` same-shell crossings, `0` UV overlaps |
| **`origin/codex/wonder-shift` (`31d1d92`) Integration** | **3 latest · 6 older · 4 new** | 3 Batch-2 approved exact match; 6 older studies ready to bump; 4 new (`stripe_grinner`, Batch 4) |
| **Non-Character Deliverables Indexed** | **16 Items** | Jawbox Theater R2 (open/closed/anim), 8 Dimensional Signs + Rail Plate, 481-Mesh Triage, R3 Normal-Recess Study, Preflight & Manifest tools |

## 2. Group A — Astra's 8 Explicit Close-Out Candidates

| # | Model (`Gallery`) | Display Name & Revision | Tris | Shells / Assemblies (`exp`) | `nodes[0].name` & `extras.model` | Normals (`mean`/`corner`) | Crossings (`non-adj`/`1v`) | UV Ov | `check-sculpt` & Preflight | Git / LFS State | `codex/wonder-shift` Status |
| ---: | :--- | :--- | ---: | :---: | :---: | :---: | :---: | ---: | :---: | :---: | :--- |
| 1 | `hush_behind` (`G597`) | **Hush-Behind** · Batch 2 Polish (Hem-Fix) | 5,108 | 33 / **1** (`1`) | `hush_behind` / `hush_behind` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `63238c5` LFS OK | Upgrade from older (`opt_in_polish`) |
| 2 | `stripe_grinner` (`G10`) | **Skewshade** · Batch 3 (Exact Node Name) | 2,020 | 14 / **1** (`1`) | `stripe_grinner` / `stripe_grinner` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `63238c5` LFS OK | Not yet wired |
| 3 | `cone_tusker` (`G37`) | **Lodecone v2** · Batch 3 v2 (Tall Bark Wedge) | 2,846 | 47 / **1** (`1`) | `cone_tusker` / `cone_tusker` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `49d6aa8` LFS OK | Upgrade from older (`opt_in_batch3`) |
| 4 | `ranger_gecko` (`G38`) | **Moplurk v3** · Batch 3 Polish v3 (Half-Lidded Eyes) | 3,456 | 120 / **1** (`1`) | `ranger_gecko` / `ranger_gecko` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `e52541b` LFS OK | Upgrade from older (`opt_in_batch3`) |
| 5 | `spout_tortoise` (`G22`) | **Galltank v2** · Batch 3 Polish v2 | 3,824 | 25 / **1** (`1`) | `spout_tortoise` / `spout_tortoise` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `0a9d2e8` LFS OK | Upgrade from older (`opt_in_batch3`) |
| 6 | `vitreel` (`G47`) | **Vitreel** · Batch 4 Hero (8 Assemblies, 68.30% Iris) | 3,016 | 54 / **8** (`8`) | `vitreel` / `vitreel` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `697aad3` LFS OK | Not yet wired |
| 7 | `crinkleton` (`G107`) | **Crinkleton** · Batch 4 Hero (260→0 Crossings) | 3,116 | 20 / **1** (`1`) | `crinkleton` / `crinkleton` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `37bfa05` LFS OK | Not yet wired |
| 8 | `thornwail` (`G246`) | **Thornwail** · Batch 4 Hero (369→0 Crossings) | 4,340 | 111 / **1** (`1`) | `thornwail` / `thornwail` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `f213bf8` LFS OK | Not yet wired |

## 3. Group B — Earlier Accepted & R3 Zero-Crossing Flagship Candidates

| # | Model (`Gallery`) | Display Name & Revision | Tris | Shells / Assemblies (`exp`) | `nodes[0].name` & `extras.model` | Normals (`mean`/`corner`) | Crossings (`non-adj`/`1v`) | UV Ov | `check-sculpt` & Preflight | Git / LFS State | `codex/wonder-shift` Status |
| ---: | :--- | :--- | ---: | :---: | :---: | :---: | :---: | ---: | :---: | :---: | :--- |
| 9 | `mab_milktooth` (`G698`) | **Mab Milktooth R3 Zero-Cross** · Round 3 Zero-Crossing Fix (3 Assemblies) | 4,204 | 103 / **3** (`3`) | `mab_milktooth` / `mab_milktooth` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `d279b02` LFS OK | Upgrade from older (`live_default_neon3`) |
| 10 | `seam_stalker` (`G17`) | **Hushlurk R3 Zero-Cross** · Round 3 Zero-Crossing Fix (48→0 Crossings) | 1,382 | 35 / **1** (`1`) | `seam_stalker` / `seam_stalker` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `d279b02` LFS OK | Upgrade from older (`live_default_neon3`) |
| 11 | `sporelight_drifter` (`G79`) | **Sporelight Drifter B2** · Batch 2 Approved | 2,436 | 8 / **1** (`1`) | `sporelight_drifter` / `sporelight_drifter` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `07257cb` LFS OK | Integrated latest (`live_default_approved`) |
| 12 | `moon_harlequin` (`G29`) | **Lullabane B2 Refmatch** · Batch 2 Polish Refmatch Approved | 3,992 | 32 / **1** (`1`) | `moon_harlequin` / `moon_harlequin` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `9b775c1` LFS OK | Integrated latest (`live_default_approved`) |
| 13 | `bin_brawler` (`G34`) | **Crushbin B2 Refmatch** · Batch 2 Polish Refmatch Approved | 3,524 | 49 / **1** (`1`) | `bin_brawler` / `bin_brawler` | 0 / 0 | 0 / 0 | 0 | **PASS** (12/12) | `9b775c1` LFS OK | Integrated latest (`live_default_approved`) |

## 4. Exact GLB Paths, SHA-256 Digests, Git LFS Verification & Bounds

| # | Model | Repo-Relative GLB Path | Size | Maps (`alpha`) | Blender Dims (`X × Y × Z m`) | Disk SHA-256 | HEAD LFS Pointer Check |
| ---: | :--- | :--- | ---: | :---: | :---: | :--- | :---: |
| 1 | `hush_behind` | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb` | 1.79 MiB | 4×1K (+em) (`OPAQUE`) | `1.0000 × 0.3072 × 0.8745` | `e365d00027c1b8778ac731f96281a30e11b68ece9750f78864eeeab67f3c4f1f` | MATCH (`63238c5`) |
| 2 | `stripe_grinner` | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner/stripe_grinner_b3.glb` | 1.53 MiB | 3×1K (`OPAQUE`) | `0.6533 × 0.5534 × 1.0000` | `1605554c426494060918a2e223ccad34ab2e667b700ccaa6f6a3512896595479` | MATCH (`63238c5`) |
| 3 | `cone_tusker` | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2/cone_tusker_b3_v2.glb` | 4.31 MiB | 4×1K (+em) (`OPAQUE`) | `0.5911 × 1.0000 × 0.7789` | `3218aa0bf47289686b221299d840db809816ca8c0084cd65a1e5b1dac3d00247` | MATCH (`49d6aa8`) |
| 4 | `ranger_gecko` | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/ranger_gecko_b3_v3.glb` | 3.05 MiB | 3×1K (`OPAQUE`) | `1.0000 × 0.7259 × 0.9487` | `182ffc8d7b1452fceea4967e373f48c6142d9af0a8136092153f953ac4217478` | MATCH (`e52541b`) |
| 5 | `spout_tortoise` | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/spout_tortoise_b3_v2.glb` | 1.98 MiB | 4×1K (+em) (`OPAQUE`) | `0.8848 × 1.0000 × 0.9069` | `fe4016d66faf148ccd001da07bcf3e21819d831d3c6beb7c4ef173c5a1d99195` | MATCH (`0a9d2e8`) |
| 6 | `vitreel` | `art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel/vitreel_b4.glb` | 2.76 MiB | 4×1K (+em) (`OPAQUE`) | `0.5779 × 0.2558 × 1.0000` | `3c12695386484cd1b6adbfb98ecab057e7131f36ddef36f6db0b432ddec4bfad` | MATCH (`697aad3`) |
| 7 | `crinkleton` | `art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton/crinkleton_b4.glb` | 4.04 MiB | 4×1K (+em) (`OPAQUE`) | `0.8378 × 0.3772 × 1.0000` | `298d8b97f659699b254713ec95d98391cf2460dfdb9c6db06ac8f72a814954c8` | MATCH (`37bfa05`) |
| 8 | `thornwail` | `art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail/thornwail_b4.glb` | 2.11 MiB | 3×1K (`OPAQUE`) | `1.0000 × 0.5463 × 0.9271` | `f9f93fa92728cb16c24cd3ac63b275fa3ce68c2ff97812f11189d4d490a4cc8c` | MATCH (`f213bf8`) |
| 9 | `mab_milktooth` | `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/mab_milktooth_r3_zerocross.glb` | 1.86 MiB | 3×1K (`OPAQUE`) | `0.8179 × 0.3061 × 1.0000` | `6587bf84cd684af5d380f3cd7683b19cacc5f0f5c1f0f755991a0c535ecf8363` | MATCH (`d279b02`) |
| 10 | `seam_stalker` | `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk/hushlurk_r3_zerocross.glb` | 1.76 MiB | 3×1K (`OPAQUE`) | `0.8625 × 0.6016 × 1.0000` | `c5d0919a18f1fb781fb6b9744996f71719206100b37f5de52292a22f15be18a4` | MATCH (`d279b02`) |
| 11 | `sporelight_drifter` | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter/sporelight_drifter_b2.glb` | 1.41 MiB | 4×1K (+em) (`OPAQUE`) | `0.5979 × 0.5052 × 1.0000` | `eb50bf485157851c7e31e95efc16eea1eba4c127d1eb964cc7538e510243092f` | MATCH (`07257cb`) |
| 12 | `moon_harlequin` | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/moon_harlequin_b2_refmatch.glb` | 1.05 MiB | 4×1K (+em) (`OPAQUE`) | `0.7685 × 0.5193 × 1.0000` | `6f5c1c5460f2310e4ce84fed4943e5dca61eff1de6bcb275366f83d0272a16da` | MATCH (`9b775c1`) |
| 13 | `bin_brawler` | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/bin_brawler_b2_refmatch.glb` | 2.47 MiB | 4×1K (+em) (`OPAQUE`) | `1.0000 × 0.5398 × 0.8248` | `adc6744105e1e5e5811f3eac6958da9860da618697a32092f66ba000a3302cc4` | MATCH (`9b775c1`) |

## 5. Vitreel (`G47`) Dedicated Binary Verification — Prism Beam `68.30%` & 7 Floating Shards

- **Assemblies:** **8** contact components = **1 main window+wings assembly** (`47` welded shells, `2,600` tris) + **7 floating stained-glass shards** (`all_7_shards_single_shell=True`, min shard-to-main clearance = **`11.991 mm`**, min inter-assembly clearance = **`11.991 mm`**).
- **Prism Beam Coaxial Alignment (`target Z = 0.683000 m / 68.30%`):** Iris verified = **True**, Pupil verified = **True**.

| Concentric Eye Feature | QA Shell ID (`bmesh`) | Binary Shell ID (`np`) | Tris | BBox Midpoint `(X, Y, Z)` | Front Apex `(X, Y, Z)` | Height `%` | Error vs `Z = 0.6830` |
| :--- | :---: | :---: | ---: | :---: | :---: | ---: | ---: |
| **Iris** | `shell 35` | `shell 39` | 144 | `(0.000000, -0.104623, 0.683000)` | `(0.000000, -0.121950, 0.683000)` | **68.30%** | `0.000000 m` |
| **Vertical Slit Pupil** | `shell 40` | `shell 20` | 24 | `(0.000000, -0.114524, 0.683000)` | `(0.000000, -0.127891, 0.683000)` | **68.30%** | `0.000000 m` |
| **Almond Eye Frame** | `shell 34` | `shell 38` | 288 | `(0.000000, -0.104623, 0.683000)` | `(0.082171, -0.123930, 0.683000)` | **68.30%** | `0.000000 m` |
| **Outer Rose Leading Ring** | `shell 20` | `shell 44` | 384 | `(0.000000, -0.087296, 0.683000)` | `(0.139014, -0.109078, 0.683000)` | **68.30%** | `0.000000 m` |

| Floating Shard | Welded Shell ID (`np`) | Tris | Centroid `(X, Y, Z)` | Clearance to Main (`mm`) | Clearance to Nearest (`mm`) | Nearest Assembly |
| :--- | :---: | ---: | :---: | ---: | ---: | :---: |
| **Shard 1** | `shell 6` | 64 | `(-0.12698, -0.04773, 0.27233)` | `29.279 mm` | `29.279 mm` | `assembly 0` |
| **Shard 2** | `shell 12` | 64 | `(-0.07308, -0.05361, 0.22558)` | `12.653 mm` | `12.653 mm` | `assembly 0` |
| **Shard 3** | `shell 13` | 64 | `(-0.04740, -0.04966, 0.10027)` | `65.317 mm` | `28.931 mm` | `assembly 6` |
| **Shard 4** | `shell 21` | 64 | `(0.00821, -0.04969, 0.04321)` | `117.515 mm` | `32.918 mm` | `assembly 3` |
| **Shard 5** | `shell 27` | 64 | `(0.03378, -0.05563, 0.16457)` | `14.996 mm` | `14.996 mm` | `assembly 0` |
| **Shard 6** | `shell 9` | 48 | `(-0.09348, -0.05924, 0.15555)` | `74.689 mm` | `26.795 mm` | `assembly 2` |
| **Shard 7** | `shell 36` | 48 | `(0.07622, -0.04355, 0.23770)` | `11.991 mm` | `11.991 mm` | `assembly 0` |

### Mab Milktooth R3 Zero-Cross (`G698`) — 3-Assembly Breakdown

| Assembly | Welded Shells | Tris | Clearance to Main (`mm`) | Clearance to Nearest (`mm`) |
| :--- | ---: | ---: | ---: | ---: |
| **Main Character Body** | 95 | 3,732 | `0.000 mm` | `17.482 mm` |
| **Floating Spinner Crescent Arc #1** | 4 | 236 | `17.482 mm` | `17.482 mm` |
| **Floating Spinner Crescent Arc #2** | 4 | 236 | `53.735 mm` | `23.923 mm` |

## 6. Integration Diff vs. `origin/codex/wonder-shift` (`31d1d92`)

| # | Model | Status on `codex/wonder-shift` | Current `cabinet-casts.js` Path | Recommended Close-Out Path (`neon/wonder-pilot`) |
| ---: | :--- | :--- | :--- | :--- |
| 1 | `hush_behind` | **integrated_older_version** (`opt_in_polish`) | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind/hush_behind_b2_refmatch.glb` | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb` |
| 2 | `stripe_grinner` | **not_yet_wired** (`none`) | *(not wired)* | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner/stripe_grinner_b3.glb` |
| 3 | `cone_tusker` | **integrated_older_version** (`opt_in_batch3`) | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker/cone_tusker_b3.glb` | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2/cone_tusker_b3_v2.glb` |
| 4 | `ranger_gecko` | **integrated_older_version** (`opt_in_batch3`) | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/ranger-gecko/ranger_gecko_b3.glb` | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/ranger_gecko_b3_v3.glb` |
| 5 | `spout_tortoise` | **integrated_older_version** (`opt_in_batch3`) | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/spout-tortoise/spout_tortoise_b3.glb` | `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/spout_tortoise_b3_v2.glb` |
| 6 | `vitreel` | **not_yet_wired** (`none`) | *(not wired)* | `art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel/vitreel_b4.glb` |
| 7 | `crinkleton` | **not_yet_wired** (`none`) | *(not wired)* | `art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton/crinkleton_b4.glb` |
| 8 | `thornwail` | **not_yet_wired** (`none`) | *(not wired)* | `art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail/thornwail_b4.glb` |
| 9 | `mab_milktooth` | **integrated_older_version** (`live_default_neon3`) | `art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/mab_milktooth_r2_normals_fixed.glb` | `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/mab_milktooth_r3_zerocross.glb` |
| 10 | `seam_stalker` | **integrated_older_version** (`live_default_neon3`) | `art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/hushlurk_r2_normals_fixed.glb` | `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk/hushlurk_r3_zerocross.glb` |
| 11 | `sporelight_drifter` | **integrated_latest** (`live_default_approved`) | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter/sporelight_drifter_b2.glb` | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter/sporelight_drifter_b2.glb` |
| 12 | `moon_harlequin` | **integrated_latest** (`live_default_approved`) | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/moon_harlequin_b2_refmatch.glb` | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/moon_harlequin_b2_refmatch.glb` |
| 13 | `bin_brawler` | **integrated_latest** (`live_default_approved`) | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/bin_brawler_b2_refmatch.glb` | `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/bin_brawler_b2_refmatch.glb` |

## 7. Verified Reference QA View & Report Paths (All 13 Characters)

### 1. `hush_behind` — Hush-Behind (`G597`, Afterlight) · PASS (26/26)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/hush_behind_hemfix_qa.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/panels/front34.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/panels/bopis_cart_color.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/panels/bopis_cart_rec709_gray.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/preview_check.png`

### 2. `stripe_grinner` — Skewshade (`G10`, Afterlight) · PASS
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner/stripe_grinner_b3.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner/stripe_grinner_4views_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner/stripe_grinner_ref_closeup_cart.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner/preview_check.png`

### 3. `cone_tusker` — Lodecone v2 (`G37`, Moss & Moon) · PASS (13/13)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2/cone_tusker_b3_v2.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2/cone_tusker_v2_side_3q_match.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2/cone_tusker_v2_cart_pickup.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2/preview_side_3q.png`

### 4. `ranger_gecko` — Moplurk v3 (`G38`, Adventure Club) · PASS (14/14)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/ranger_gecko_b3_v3.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3/ranger_gecko_v3_qa.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3/ranger_gecko_v3_diagnostic_views.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/preview_3q_match.png`

### 5. `spout_tortoise` — Galltank v2 (`G22`, Gloop Lab) · PASS (12/12)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/spout_tortoise_b3_v2.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/spout_tortoise_v2_qa.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/panels/v2_portrait_3q.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/panels/bopis_cart_v1_vs_v2_color.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/preview_3q_match.png`

### 6. `vitreel` — Vitreel (`G47`, Prism Play) · PASS (29/29)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel/vitreel_b4.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/vitreel/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/vitreel/vitreel_4views_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/vitreel/vitreel_ref_closeup_cart.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel/preview_check.png`

### 7. `crinkleton` — Crinkleton (`G107`, Catch Me) · PASS (26/26)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton/crinkleton_b4.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton/crinkleton_side_3q_ref.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton/crinkleton_cart_case_pickup.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton/preview_side_3q.png`

### 8. `thornwail` — Thornwail (`G246`, Otherself Manor) · PASS (10/10)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail/thornwail_b4.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail/thornwail_side_3q_ref.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail/thornwail_cart_manor_pickup.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail/preview_side_3q.png`

### 9. `mab_milktooth` — Mab Milktooth R3 Zero-Cross (`G698`, Cabinet 13) · PASS (12/12 Preflight)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/mab_milktooth_r3_zerocross.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/metrics.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/preview_check.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/renders/normal_fix_macro_check.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/mab_r2_4views_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/mab_r2_closeup_and_cart.png`

### 10. `seam_stalker` — Hushlurk R3 Zero-Cross (`G17`, Collectors / Midnight Cabinet) · PASS (12/12 Preflight)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk/hushlurk_r3_zerocross.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk/metrics.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk/preview_check.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/renders/hushlurk_dark_blue_recess.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/hushlurk_r2_4views_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/hushlurk_r2_closeup_and_cart.png`

### 11. `sporelight_drifter` — Sporelight Drifter B2 (`G79`, Afterlight) · PASS (17/17)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter/sporelight_drifter_b2.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/sporelight-drifter/qa_report.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/sporelight-drifter/sporelight_drifter_4views_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/sporelight-drifter/sporelight_drifter_ref_closeup_cart.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter/preview_check.png`

### 12. `moon_harlequin` — Lullabane B2 Refmatch (`G29`, Afterlight) · PASS (Refmatch Approved)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/moon_harlequin_b2_refmatch.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/metrics.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/refmatch_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/moon-harlequin/moon_harlequin_4views_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/moon-harlequin/moon_harlequin_ref_closeup_cart.png`

### 13. `bin_brawler` — Crushbin B2 Refmatch (`G34`, Blockhead Bullies) · PASS (Refmatch Approved)
- **GLB:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/bin_brawler_b2_refmatch.glb`
- **QA / Metrics Report:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/metrics.json`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/refmatch_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/bin-brawler/bin_brawler_4views_compare.png`
- **QA View:** `art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/bin-brawler/bin_brawler_ref_closeup_cart.png`

## 8. Outstanding Exceptions & Transparent Close-Out Notes

- **`EXC-01` [non_blocking_art_note] — cone_tusker (Lodecone v2):** Darker albedo value key than 2D reference (`mean luma 57.4` vs `105.9` in `casting/refs/cone_tusker.jpg`). Silhouette, tall bark wedge (`Z = 0.779 m`), glowing cyan eyes, and blue-tipped tusks remain crisp at 2.0 m cart height.
- **`EXC-02` [non_blocking_art_and_geometry_note] — spout_tortoise (Galltank v2):** Minor inter-shell overlap where the 4th front acid drip meets the upper front thigh (`0 / 0` same-shell self-intersections, `1` unified contact assembly, `0` opposing normals, `0` UV overlaps). Claude also noted slightly conservative leg height / squat stance (non-blocking).
- **`EXC-03` [non_blocking_art_note] — vitreel (Vitreel, G47):** Claude's minor non-blocking note on wing splay angle. All 29/29 technical QA gates pass, including exact `68.30%` height (`Z = 0.683000`, `X = 0.000000`, `0.000000 m` error) concentric iris/pupil/eye-frame/outer-rose alignment for Color Lab's prism beam and 8 exact assemblies (1 main + 7 floating stained-glass shards, min clearance `11.991 mm`).
- **`EXC-04` [pending_git_commit] — mab_milktooth (R3 Zero-Cross) & seam_stalker (Hushlurk R3 Zero-Cross):** Both R3 zero-crossing flagship GLBs pass 12/12 `neon_preflight.py` checks (`0 / 0` same-shell crossings, `3` assemblies for Mab and `1` for Hushlurk) but are currently `uncommitted_local` under `round-3/hero-zero-crossing-fix/` pending commit & push to `neon/wonder-pilot`.
- **`EXC-05` [informational_provenance] — Dimensional Signs (`generate_image` plates):** All 8 dimensional sign raw plates (`*-plate.jpg`) and 1:1 previews (`*-preview.png`) preserve native `generate_image` `1344×756` (16:9, 300 DPI) output byte-for-byte with zero artificial upscaling; live editable SVG `<text>` overlays can be re-targeted cleanly if 2K plates are later dropped in.
- **`EXC-06` [environment_scope_restriction] — esper-elfy-save-sparky GitHub Repository Access:** HTTP 403 token scope restriction prevents accessing `TmTvrn/esper-elfy-save-sparky` from this workspace (only `TmTvrn/esper-elfy-bopis` is mounted/authorized); all character references were verified exclusively against the 361 in-repo references under `art-source/shelf-atlas/display-lab/casting/refs/`.
- **`EXC-07` [informational_provenance] — Runtime Model ID Provenance:** No literal runtime LLM model ID string is exposed inside the VM environment; all provenance records report the workspace identity (`Antigravity · Neon`) and deterministic build/audit scripts rather than guessing a literal runtime model ID.
- **`EXC-08` [verified_clean] — Batch-2 Group B Root Node & Preflight Check (#11-#13):** Explicitly audited `sporelight_drifter_b2.glb`, `moon_harlequin_b2_refmatch.glb`, and `bin_brawler_b2_refmatch.glb`: all three ALREADY carry exact unsuffixed `nodes[0].name == <model>`, `extras.model == <model>`, `alphaMode == OPAQUE`, `0` opposing normals, `0` UV overlaps, `0` same-shell crossings, and pass 12/12 `neon_preflight.py` gates with zero edits required.

## 9. Non-Character Deliverables Index (`neon/wonder-pilot`)

| Category | Deliverable | Repo-Relative Path | Size | Disk SHA-256 | Git / LFS | Notes |
| :--- | :--- | :--- | ---: | :--- | :---: | :--- |
| Jawbox Theater R2 (Freestanding Cabinet 13 Showcase) | **Jawbox Theater R2 (Animated)** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater/jawbox_theater_r2.glb` | 3.79 MiB | `6c70f10aa00bb800…` | `68ede90` LFS OK | 32,840 tris, 3 materials, 10 embedded maps (21.3 MiB VRAM w/ mips), 0 mm walkway sweep clearance; integrated in codex/wonder-shift jawbox-site.js · `check-sculpt`: **PASS** |
| Jawbox Theater R2 (Freestanding Cabinet 13 Showcase) | **Jawbox Theater R2 (Open — Reduced Motion Default)** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater/jawbox_theater_r2_open.glb` | 3.79 MiB | `cba1bb0c0baabb14…` | `68ede90` LFS OK | Static open-shutter stage pose for reduced-motion / static inspection · `check-sculpt`: **PASS** |
| Jawbox Theater R2 (Freestanding Cabinet 13 Showcase) | **Jawbox Theater R2 (Closed)** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater/jawbox_theater_r2_closed.glb` | 3.79 MiB | `66693b4e31b55aaa…` | `68ede90` LFS OK | Static closed-shutter pose · `check-sculpt`: **PASS** |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **Jawbox Theater R2 Sign (SVG + Plate + Preview)** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/sign-study/jawbox-theater-sign-plate.jpg` | 517.9 KiB | `01f06b6e2018ab0f…` | `68ede90` LFS OK | Editable SVG master: round-2/sign-study/jawbox-theater-sign.svg; native 1344×756 plate + preview; WCAG AAA |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **Jawbox Theater R2 Rail Plate (PNG)** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/sign-study/jawbox-theater-rail-plate.png` | 46.5 KiB | `94cb6c25f3dd7887…` | `68ede90` LFS OK | Editable SVG master: round-2/sign-study/jawbox-theater-rail-plate.svg |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **R2 Trio: Discovery Lab** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/signs-trio/discovery-lab/discovery-lab-plate.jpg` | 461.5 KiB | `1df21186fd21192c…` | `298bfed` LFS OK | Editable SVG: discovery-lab-sign.svg; native 1344×756; non-Earth crest; WCAG AAA |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **R2 Trio: Handhelds** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/signs-trio/handhelds/handhelds-plate.jpg` | 422.5 KiB | `7217bcac750df9d7…` | `298bfed` LFS OK | Editable SVG: handhelds-sign.svg; native 1344×756; non-Earth crest; WCAG AAA |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **R2 Trio: Mini Worlds** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/signs-trio/mini-worlds/mini-worlds-plate.jpg` | 431.4 KiB | `51b24b4d8a7ac823…` | `298bfed` LFS OK | Editable SVG: mini-worlds-sign.svg; native 1344×756; non-Earth crest; WCAG AAA |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **R3 Pair: Studio Arcade** | `art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-pair/studio-arcade/studio-arcade-plate.jpg` | 419.7 KiB | `6b5f22b83e7176b9…` | `6d50293` LFS OK | Editable SVG: studio-arcade-sign.svg; native 1344×756; WCAG AAA 15.91:1/15.70:1; zero Earth animals |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **R3 Pair: Star Post** | `art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-pair/star-post/star-post-plate.jpg` | 442.9 KiB | `f45ad99172aeb47e…` | `6d50293` LFS OK | Editable SVG: star-post-sign.svg; native 1344×756; WCAG AAA 15.00:1/13.85:1; perforated postal strip + 4-pt star seal |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **R3 Local-Life: Chimepuff Picnic** | `art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-local-life/chimepuff-picnic/chimepuff-picnic-plate.jpg` | 469.8 KiB | `803b25461e527b87…` | `16a0046` LFS OK | Editable SVG: chimepuff-picnic-sign.svg; native 1344×756; WCAG AAA 14.81:1/13.64:1; Chimepuff steam-belly & whistle pipes |
| Department & Local-Life Dimensional Signs (8 Crests + Rail Plate) | **R3 Local-Life: Luna Line** | `art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-local-life/luna-line/luna-line-plate.jpg` | 494.3 KiB | `066d9e5d18a99efb…` | `16a0046` LFS OK | Editable SVG: luna-line-sign.svg; native 1344×756; WCAG AAA 15.42:1/14.13:1; Veyro ribbed curl & pressure dial |
| Forensic Triage, Diagnostics & Shared Verification Tooling | **Full 481-Mesh Forensic Triage Report** | `art-source/shelf-atlas/display-lab/studies/neon/round-2/triage/triage_report.md` | 16.1 KiB | `2af170355bfe8cd1…` | `f7d8f31` blob | Full scan across station/loop/attic/collectibles (2,649,258 raw tris, 110,462 dup tris, 481/481 0 UVs); data in all_models_audit.json & candidates_ranked.json |
| Forensic Triage, Diagnostics & Shared Verification Tooling | **R3 Normal-Smoothing & Recess Diagnosis Study** | `art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/README.md` | 9.0 KiB | `a5efede5b89f9239…` | `fe43c69` blob | Exact 8/4 opposing-normal root cause & Hushlurk dark-blue recess study (r2_normals_fixed GLBs still live in codex/wonder-shift neon3) |
| Forensic Triage, Diagnostics & Shared Verification Tooling | **Shared Neon GLB Preflight Validator (neon_preflight.py)** | `art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py` | 13.4 KiB | `540e6af164a7ff60…` | `e52541b` blob | 12-gate fresh binary GLB preflight validator (check-sculpt, exact node name, OPAQUE, normals, watertight, 0 crossings, assemblies, UV overlaps) |
| Forensic Triage, Diagnostics & Shared Verification Tooling | **Close-Out Manifest Rebuilder (build_final_manifest.py)** | `art-source/shelf-atlas/display-lab/studies/neon/tools/build_final_manifest.py` | 68.7 KiB | `897d4286aa3d2112…` | `d279b02` blob | Re-runs full 13-character preflight + Vitreel alignment/shard audit + SHA-256/LFS verification + codex/wonder-shift diff in ~5s |

*Full 64-character SHA-256 digests and all QA render paths for non-character deliverables are recorded verbatim in `FINAL_MANIFEST.json`.*

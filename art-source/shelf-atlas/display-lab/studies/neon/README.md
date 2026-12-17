# Esper Elfy BOPIS — Wonder Wheel Pilot (Neon Studies & Independent QA Handoff)

**Branch:** `neon/wonder-pilot`  
**Base Commit:** `7cace75905960da86f3cfb81f85f696b8e7e7312`  
**Scope:** Independent 3D cleanup of two Cabinet 13 / Split Grins casting characters (`mab_milktooth`, `seam_stalker` → `hushlurk`), one original kinetic flagship display concept (**Jawbox Theater**), one original editable marquee sign study, and a fully independent technical + visual QA audit under `studies/neon/`.

> **Zero edits outside `studies/neon/`:** All original repo assets (`scenery/loop.glb`, `casting/refs/*`, `docs/*`, `tools/*`) remain byte-for-byte untouched (`git diff --name-only 7cace75905960da86f3cfb81f85f696b8e7e7312` is empty and `git status --short` contains only files under `art-source/shelf-atlas/display-lab/studies/neon/`).

---

## 1. Toolchain & Transparency Notes

| Component | Version / Detail |
|---|---|
| Rigid CSG Chassis | `sculta-3d@0.4.7` (`jawbox_chassis.sculta` → `jawbox_chassis.glb`, `NM=0`, `B=0`, LSCM UVs) |
| Assembly, Sculpt, PBR & QA Renders | Headless Blender `5.3.1` (`bpy`, `bmesh`, `Cycles CPU`, `Khronos PBR Neutral`, OpenImageDenoise) |
| GLB Preflight | `node tools/check-sculpt.mjs <file.glb>` |
| Vector Sign Rasterizer | Headless Chrome (`--force-device-scale-factor=1`, 1:1 native rasterization) |
| Model ID Transparency | This remote runtime does not expose a literal underlying model ID string; emblem backdrop generation used Antigravity's built-in `generate_image` tool (`AspectRatio: "16:9"`). |
| Resolution Honesty (`docs/production.html`) | `jawbox-theater-sign-plate.jpg` and `jawbox-theater-sign-preview.png` are preserved strictly at their **native `1344 × 756` (16:9)** resolution with **zero artificial upscaling** (distinguished honestly from native 2K). |

---

## 2. Independent QA Executive Summary (`qa/qa_report.json`)

Every deliverable was independently re-imported from scratch into Blender `5.3.1`, tested with `tools/check-sculpt.mjs`, measured across welded geometric topology, 512×512 per-material UV rasterization, 9-frame animation walkway clearance sweeps, marquee sightline geometry, XML/WCAG parsing, and locked-camera Cycles CPU comparison renders (`qa/renders/`).

**Final Status: `0 FAIL` · All 5 deliverables PASS (1 advisory M2 optimization WARN)**

| Deliverable | `check-sculpt.mjs` | Independent QA Verdict | Summary |
|---|---|---|---|
| **Mab Milktooth** (`mab-milktooth/mab_milktooth_study.glb`) | **PASS** (exit 0) | **PASS** | `3,978` tris (`-43.4%`), `NM=0 / B=0`, `95/95` closed outward shells, `0.000%` UV overlap, `0` OOB/zero-area UVs, scale within `4.4 mm` of `loop.glb`. |
| **Hushlurk** (`hushlurk/hushlurk_study.glb`) | **PASS** (exit 0) | **PASS** | `1,522` tris, `NM=0 / B=0`, `24/24` closed outward shells, `0.000%` UV overlap, `0` OOB/zero-area UVs, scale within `4.8 mm` of `loop.glb`; missing pinhole eyes & broken shoulder fixed. |
| **Jawbox Theater** (`jawbox-theater/jawbox_theater*.glb`) | **PASS** (exit 0, all 3) | **PASS** *(1 M2 advisory WARN)* | `29,470` tris, `NM=0 / B=0` (`298/298` closed outward shells), `0` zero-area UV tris, distinct closed (`±1.02 m`) vs open (`±1.77 m`) static GLBs, `0.0%` marquee occlusion at 2 m cart height & 8 m approach (`Z ∈ [3.855, 4.515] m`, `9.6 cm` recessed behind front lip), and all 9 animation frames pass walkway clearance (`1.480 m <= 1.52 m`, `0.000 m` intrusion). |
| **Sign Study** (`sign-study/jawbox-theater-sign.*`) | N/A (SVG/JPG/PNG/TXT) | **PASS** | Valid XML with live editable `<text id="sign-title">` & `<text id="sign-subtitle">`, native `1344 × 756`, independent WCAG AAA (`13.85:1` / `11.68:1`), verbatim prompt, `0` placeholders. |
| **Git & LFS Integrity** | N/A | **PASS** | `0` modified or untracked files outside `studies/neon/`; `32 / 32` binary deliverables under `studies/neon/` match `filter: lfs`. |

### Resolved QA Remediation Log & Advisory Note
- **Resolved during QA re-verification (all 4 items verified PASS):**
  1. `jawbox_theater_open.glb` re-exported with true Frame-65 open shutter transforms (`X ∈ [-1.77, +1.77]`, span `3.54 m`, distinct from `jawbox_theater_closed.glb`'s `[-1.02, +1.02]`).
  2. `Marquee_SignPlaque` & `marquee_pediment` raised above `theater_carcass` (`Z = 3.84 m`) and pitched 4.5° forward (`Z ∈ [3.855, 4.515] m`, front at `Y = -1.384 m`, still `9.6 cm` recessed behind the `1.48 m` shelf lip), achieving **`0.0%` occlusion** straight-on and at `2.0 m` cart height.
  3. Zero-area UV triangles across all 38 meshes in all 3 Jawbox GLBs reduced from `1,096` to **`0`**.
  4. Stray repo-root `package.json` removed (`repo_clean_outside_neon: true`).
- **[WARN — Advisory for M2 Runtime Integration]:** `jawbox_theater*.glb` currently packs `9` materials and `28` embedded `1024 × 1024` PNG textures (`8.96–8.97 MB` per GLB). Eight architectural materials intentionally use shared/tileable UVs (`94.8%–100%` overlap; `Mat_Marquee_Sign` is `0.12%`). Consolidate onto a shared trim-sheet atlas (`2–3` materials) prior to live M2 floor integration.

---

## 3. Flagged Missing Sources & JPEG-Inferred Details

### Missing Upstream Sources
- **`TmTvrn/esper-elfy-save-sparky` (`1dd77aad`):** Inaccessible (`HTTP 403` under the scoped project token) and no local checkout exists in the VM.
- **Editable 3D character masters (`.blend` / `.fbx`) & unbaked PBR texture maps:** Not present in this repository. Only the baked vertex-colored triangle-soup casts inside `art-source/shelf-atlas/display-lab/scenery/loop.glb` (`uv_layers: 0`) and the casting reference JPEGs under `casting/refs/` were available.

### Details Explicitly Inferred from Casting Reference JPEGs

| Character | Reference Source | Details Inferred Beyond `loop.glb` Geometry |
|---|---|---|
| **Mab Milktooth** | [`casting/refs/mab_milktooth.jpg`](../../casting/refs/mab_milktooth.jpg) | • Discrete square ivory milk-teeth lining a recessed dark maroon/pink gum canyon (replacing jagged vertex-color zigzags).<br>• Round black pin-dot pupils with crisp white specular catchlights centered inside pale mint-green irises (replacing horizontal slit bars).<br>• Frayed yellow satin hair-bows perched atop the upper head nubs.<br>• Woven macramé net pouch slung across the yellow dress, packed with sculpted spare teeth.<br>• Ribbed/scrunched cream knit socks (tall sock on viewer-left leg, bunched ankle sock on viewer-right leg).<br>• Glossy red Mary Jane shoes with antique-gold instep straps. |
| **Hushlurk (`seam_stalker`)** | [`casting/refs/seam_stalker.jpg`](../../casting/refs/seam_stalker.jpg) | • Two dark-smudged pinhole eyes flanking the vertical cleft (**completely missing** from `loop.glb`).<br>• Connected neck-to-torso and shoulder-to-arm anatomy (replacing the floating disconnected shoulder gap and collapsed neck kink in `loop.glb`).<br>• Mottled weathered ochre/parchment skin stained with dried-crimson margins, knuckle blush, and rib striping.<br>• 16 discrete square antique-ivory teeth recessed cleanly inside a vertical crimson cleft.<br>• Solid-thickness tattered dark mantle draped over the hunch with crimson-stained serrated hem (replacing loose zero-thickness floating triangles). |

---

## 4. Complete Independent Metrics & Comparison Tables

### 4.1 Character Studies vs `loop.glb` Originals

*Note on glTF vertex counts:* glTF 2.0 splits vertices along UV seams and hard-normal creases. Independent QA verifies **both** raw glTF split counts and position-welded (`dist = 1e-5 m`) geometric topology to prove true watertightness.

| Metric | `mab_milktooth` (Original) | `mab_milktooth_study.glb` | `seam_stalker` (Original) | `hushlurk_study.glb` |
|---|---:|---:|---:|---:|
| **Triangles** | 7,024 | **3,978** (`-43.4%`) | 815 (1,630 raw GLB) | **1,522** |
| **Vertices (Raw glTF / Welded)** | 7,766 / 3,673 | **3,772 / 2,167** | 1,522 / 579 | **2,611 / 819** |
| **Materials / Embedded Maps** | 1 / 0 (vertex color) | **1 / 3 (`1024×1024` PNG)** | 1 / 0 (vertex color) | **1 / 3 (`1024×1024` PNG)** |
| **File Size** | (in `loop.glb`) | `1.85 MB` | (in `loop.glb`) | `1.75 MB` |
| **Dimensions Blender XYZ (m)** | `0.822 × 0.302 × 1.000` | `0.827 × 0.302 × 1.000` | `0.870 × 0.610 × 1.000` | `0.874 × 0.605 × 1.000` |
| **Max Scale Delta vs Original** | — | **`+4.39 mm` (`+0.53%`)** | — | **`-4.82 mm` (`-0.79%`)** |
| **Origin / Ground `Z=0` Error** | `(0,0,0)` / `0.000 m` | **`(0,0,0)` / `0.000 m`** | `(0,0,0)` / `0.000 m` | **`(0,0,0)` / `0.000 m`** |
| **Welded Non-Manifold / Boundary / Wire** | `7,568 / 7,568 / 0` (raw) | **`0 / 0 / 0`** | `1,637 / 1,637 / 0` (raw) | **`0 / 0 / 0`** |
| **Degenerate Faces / Loose Verts** | `0 / 0` | **`0 / 0`** | `0 / 0` | **`0 / 0`** |
| **Connected Shells (Closed / Inverted)** | 618 (open soup) | **95 (`95` closed / `0` inverted)** | 314 (open soup) | **24 (`24` closed / `0` inverted)** |
| **Floating Shells (`> 3 mm` gap)** | Many loose strips | **`0`** *(halo ring rests on fingertip)* | Broken shoulder + strips | **`0`** |
| **UV0 Bounds / OOB / Zero-Area Tris** | No UV layer | `[0.008, 0.992]` / **`0`** / **`0`** | No UV layer | `[0.020, 0.980]` / **`0`** / **`0`** |
| **UV Overlap % (512×512 Raster)** | N/A | **`0.000%`** (`72.95%` utilization) | N/A | **`0.000%`** (`63.54%` utilization) |
| **`tools/check-sculpt.mjs`** | N/A | **PASS (exit 0)** | N/A | **PASS (exit 0)** |

### 4.2 Jawbox Theater Display Concept (`jawbox-theater/`)

| Metric | `jawbox_theater.glb` (Animated) | `jawbox_theater_closed.glb` | `jawbox_theater_open.glb` |
|---|---:|---:|---:|
| **Triangles / Mesh Objects** | `29,470` / `38` | `29,470` / `38` | `29,470` / `38` |
| **Vertices (Raw glTF / Welded)** | `56,450` / `15,331` | `56,450` / `15,331` | `56,450` / `15,331` |
| **Materials / Embedded Images** | `9` / `28` (`1024×1024` PNG) | `9` / `28` (`1024×1024` PNG) | `9` / `28` (`1024×1024` PNG) |
| **File Size** | `8.97 MB` | `8.96 MB` | `8.96 MB` *(distinct open pose)* |
| **Dimensions glTF W×H×D (m)** | `3.800 × 4.547 × 1.480` | `3.800 × 4.547 × 1.480` | `3.800 × 4.547 × 1.480` |
| **Root Origin / Ground Error** | `(0,0,0)` / `0.000 m` | `(0,0,0)` / `0.000 m` | `(0,0,0)` / `0.000 m` |
| **Welded NM / Boundary / Degenerate** | **`0 / 0 / 0`** (`298/298` closed, `0` inverted) | **`0 / 0 / 0`** | **`0 / 0 / 0`** |
| **UV0 OOB / Zero-Area Tris** | **`0` / `0`** | **`0` / `0`** | **`0` / `0`** |
| **Shutter Span `X` (m)** | `2.04 m` (closed) → `3.54 m` (open) | **`2.04 m` (`[-1.02, +1.02]`) — PASS** | **`3.54 m` (`[-1.77, +1.77]`) — PASS** |
| **Marquee Visibility vs Cornice** | **`0.0%` buried · `0.0%` occluded at 2 m — PASS** | **PASS** | **PASS** |
| **`tools/check-sculpt.mjs`** | **PASS (exit 0)** | **PASS (exit 0)** | **PASS (exit 0)** |

#### Independent 9-Frame Animation & Walkway Clearance Sweep (`jawbox_theater.glb`, Clip `JawShutters_Cycle`)

Cabinet 13 wall bay depth limit = **`1.520 m`**. Internal pocket width limit = **`[-1.830, +1.830] m`**. Raised & pitched marquee frontmost edge = **`1.3838 m`** (`9.6 cm` recessed behind the `1.480 m` shelf lip).

| Frame | State | Full Display Max Depth (glTF `Z`) | Margin Inside `1.52 m` | Walkway Intrusion | Shutter `X` Range (m) | Shutter Front glTF `Z` (m) | Turntable `Rot Z` | Status |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | Closed Hold | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.020, +1.020]` | `1.1142 m` | `0.0°` | **PASS** |
| 20 | Closed Hold | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.020, +1.020]` | `1.1142 m` | `57.5°` | **PASS** |
| 35 | Mid-Opening | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.395, +1.395]` | `1.0992 m` | `102.9°` | **PASS** |
| 50 | Open Hold | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.770, +1.770]` | `1.0842 m` | `148.2°` | **PASS** |
| 65 | Open Hold | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.770, +1.770]` | `1.0842 m` | `-166.4°` | **PASS** |
| 80 | Open Hold | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.770, +1.770]` | `1.0842 m` | `-121.0°` | **PASS** |
| 95 | Mid-Closing | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.395, +1.395]` | `1.0992 m` | `-75.6°` | **PASS** |
| 110 | Closed Hold | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.020, +1.020]` | `1.1142 m` | `-30.3°` | **PASS** |
| 120 | Loop End | `1.4800 m` | `+0.0400 m` | `0.000 m` | `[-1.020, +1.020]` | `1.1142 m` | `0.0°` | **PASS** |

*Shutters retract `3.0 cm` inward (away from shopper aisle, `1.1142 m → 1.0842 m`) as they glide into the internal side pockets (`±1.77 m`, leaving `6.0 cm` pocket clearance inside `±1.83 m`).*

### 4.3 Sign Study Independent Audit (`sign-study/`)

| Check | Result | Measured Value |
|---|---|---|
| SVG XML & Live Editable Text | **PASS** | Valid XML; `<text id="sign-title">` = `JAWBOX THEATER`, `<text id="sign-subtitle">` = `CABINET 13 · LIVE MINIATURE STAGE` |
| Native Plate & Preview Dimensions | **PASS** | Both `1344 × 756` px (`16:9`, RGB, zero upscaling) |
| WCAG 2.2 Title (`#FFF3DC`) vs Velvet | **PASS AAA** | `13.85:1` vs mean velvet `(72, 16, 42)` · `12.08:1` vs p90 velvet `(87, 23, 54)` |
| WCAG 2.2 Subtitle (`#EFE2A8`) vs Velvet | **PASS AAA** | `11.68:1` vs mean velvet · `10.19:1` vs p90 velvet |
| Provenance Prompt & Placeholders | **PASS** | Verbatim prompt recorded in `jawbox-theater-sign.txt`; `0` placeholder markers |

### 4.4 Git & LFS Integrity

| Check | Status | Details |
|---|---|---|
| Tracked files modified outside `studies/neon/` | **PASS** | `0` files (`git diff --name-only 7cace75905960da86f3cfb81f85f696b8e7e7312` empty) |
| Untracked files outside `studies/neon/` | **PASS** | `0` files (`repo_clean_outside_neon: true`) |
| Git LFS filter on binary deliverables | **PASS** | `32 / 32` `.glb`, `.blend`, `.png`, `.jpg` files under `studies/neon/` match `filter: lfs` |

---

## 5. Visual Proof Index (Locked-Camera QA Comparison Sheets)

All 10 comparison sheets were rendered independently in Cycles CPU (`Khronos PBR Neutral`, `#808080` studio backdrop, identical key/fill/rim rig) and visually inspected.

### Mab Milktooth (`mab_milktooth`)
- [4-View Locked-Camera Comparison](qa/renders/mab_milktooth_4views_compare.png) — Original vs Cleaned (`0°`, `+38°`, `+90°`, `180°`)
- [Face & Vertical Tooth Seam Close-Up (Color + Grayscale)](qa/renders/mab_milktooth_closeup_compare.png)
- [Cart-Height Shopper Readability (`Z=1.15 m`, `0.96 m` shelf, `2.0 m` dist, Color + Grayscale)](qa/renders/mab_milktooth_cart_height_compare.png)

![Mab Milktooth 4-View Comparison](qa/renders/mab_milktooth_4views_compare.png)
![Mab Milktooth Close-Up Comparison](qa/renders/mab_milktooth_closeup_compare.png)
![Mab Milktooth Cart-Height Comparison](qa/renders/mab_milktooth_cart_height_compare.png)

### Hushlurk (`seam_stalker`)
- [4-View Locked-Camera Comparison](qa/renders/hushlurk_4views_compare.png) — Original vs Cleaned (`Gallery Front-3/4`, `Front-Right 3/4`, `Profile Side`, `Back`)
- [Face, Pinhole Eyes & Tooth Seam Close-Up (Color + Grayscale)](qa/renders/hushlurk_closeup_compare.png)
- [Cart-Height Shopper Readability (`Z=1.15 m`, `0.96 m` shelf, `2.0 m` dist, Color + Grayscale)](qa/renders/hushlurk_cart_height_compare.png)

![Hushlurk 4-View Comparison](qa/renders/hushlurk_4views_compare.png)
![Hushlurk Close-Up Comparison](qa/renders/hushlurk_closeup_compare.png)
![Hushlurk Cart-Height Comparison](qa/renders/hushlurk_cart_height_compare.png)

### Jawbox Theater (`jawbox_theater`)
- [4-View Architecture, Reveal & Ortho Walkway Clearance Proof](qa/renders/jawbox_theater_4views.png) *(rendered directly from `jawbox_theater_closed.glb` & `jawbox_theater_open.glb`)*
- [Interior Lit Stage & Parted Tooth-Jaw Close-Up (Color + Grayscale)](qa/renders/jawbox_theater_closeup.png)
- [Cart-Height Shopper Readability (`8 m` Approach & `2 m` Stop, Closed vs Open, Color + Grayscale)](qa/renders/jawbox_theater_cart_height.png)

![Jawbox Theater 4-Views & Ortho Clearance Proof](qa/renders/jawbox_theater_4views.png)
![Jawbox Theater Interior Close-Up](qa/renders/jawbox_theater_closeup.png)
![Jawbox Theater Cart-Height Readability](qa/renders/jawbox_theater_cart_height.png)

### Sign Study (`jawbox-theater-sign.*`)
- [Sign Study QA Verification Card (Color, Grayscale, `2 m` / `8 m` Legibility & WCAG AAA)](qa/renders/sign_study_qa.png)

![Sign Study QA Verification Card](qa/renders/sign_study_qa.png)

---

## 6. Deliverables & Editable Source Index

- **Mab Milktooth:** [`mab_milktooth_study.glb`](mab-milktooth/mab_milktooth_study.glb) (LFS) · [`mab_milktooth_study.blend`](mab-milktooth/mab_milktooth_study.blend) (LFS) · [`build_mab_milktooth.py`](mab-milktooth/build_mab_milktooth.py) · [`metrics.json`](mab-milktooth/metrics.json) · [`textures/`](mab-milktooth/textures/) (`albedo`, `orm`, `normal` 1024×1024 PNGs)
- **Hushlurk:** [`hushlurk_study.glb`](hushlurk/hushlurk_study.glb) (LFS) · [`hushlurk_study.blend`](hushlurk/hushlurk_study.blend) (LFS) · [`build_hushlurk.py`](hushlurk/build_hushlurk.py) · [`metrics.json`](hushlurk/metrics.json) · [`textures/`](hushlurk/textures/) (`albedo`, `orm`, `normal` 1024×1024 PNGs)
- **Jawbox Theater:** [`jawbox_theater.glb`](jawbox-theater/jawbox_theater.glb) (LFS, animated) · [`jawbox_theater_closed.glb`](jawbox-theater/jawbox_theater_closed.glb) (LFS) · [`jawbox_theater_open.glb`](jawbox-theater/jawbox_theater_open.glb) (LFS) · [`jawbox_chassis.sculta`](jawbox-theater/jawbox_chassis.sculta) · [`jawbox_chassis.glb`](jawbox-theater/jawbox_chassis.glb) (LFS) · [`jawbox_theater.blend`](jawbox-theater/jawbox_theater.blend) (LFS) · [`build_jawbox_theater.py`](jawbox-theater/build_jawbox_theater.py) · [`concept.md`](jawbox-theater/concept.md) · [`metrics.json`](jawbox-theater/metrics.json)
- **Sign Study:** [`jawbox-theater-sign.svg`](sign-study/jawbox-theater-sign.svg) (editable master) · [`jawbox-theater-sign-plate.jpg`](sign-study/jawbox-theater-sign-plate.jpg) (LFS, `1344×756`) · [`jawbox-theater-sign-preview.png`](sign-study/jawbox-theater-sign-preview.png) (LFS, `1344×756`) · [`jawbox-theater-sign.txt`](sign-study/jawbox-theater-sign.txt)
- **Baseline Audit & Independent QA:** [`audit/originals_audit.json`](audit/originals_audit.json) · [`qa/run_qa.py`](qa/run_qa.py) · [`qa/render_qa_sheets.py`](qa/render_qa_sheets.py) · [`qa/qa_report.json`](qa/qa_report.json) · [`qa/renders/`](qa/renders/)

---

## 7. Open Decisions for Codex (Astra) & Claude (Opus)

1. **Mab Milktooth's Spinning Tooth Halo (Physical Toy Plausibility):**
   - Currently the bottom tooth of the halo ring touches Mab's raised right index fingertip cleanly (`0` floating shells `> 3 mm`), matching the floating-motion motif in `mab_milktooth.jpg`. Decide whether to keep this seamless fingertip contact or introduce a subtle translucent acrylic stem/peg for molded vinyl toy plausibility.
2. **Cabinet 13 / Split Grins Wall Bay Placement (`x = -25.6, z = 45.98`):**
   - Decide whether Jawbox Theater replaces or merges with the existing Cabinet 13 / Split Grins wall bay per the Claude/Codex casting swap, and whether the rotating stage turntable should dynamically mount `mab_milktooth_study.glb` (or a rotating featured SKU) in runtime instead of the geometric stand-in doll.
3. **M2 Runtime Texture & Draw-Call Consolidation (`jawbox_theater.glb`):**
   - Before integrating Jawbox Theater into the live BOPIS floor, decide whether to consolidate its `9` materials / `28 × 1024 px` PNG textures (`8.97 MB`) into `2–3` shared trim-sheet atlases to minimize draw calls and GPU VRAM on mid-tier devices.

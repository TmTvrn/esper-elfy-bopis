# Neon Round-2 Next-Candidates Forensic Triage & Batch-2 Pilot Plan

**Branch:** `neon/wonder-pilot`  
**Scope:** Full-store automated forensic scan across all four floor packs (`station.glb`, `loop.glb`, `attic.glb`, `collectibles.glb`), joined with `node art-source/shelf-atlas/display-lab/tools/casting.mjs --json` and `casting/roster.tsv`, followed by matched Cycles CPU (`Khronos PBR Neutral`, `#808080` studio) 3D-vs-Reference visual QA for the Top 10 JPEG-matched candidates.  
**Data & Scripts:**
- Scanner: [`scan_all_packs.py`](scan_all_packs.py) → [`all_models_audit.json`](all_models_audit.json), [`candidates_ranked.json`](candidates_ranked.json)
- Contact-Sheet Renderer: [`render_triage_sheets.py`](render_triage_sheets.py)
- Matched Contact Sheets: [`renders/triage_contact_sheet_top1_5.png`](renders/triage_contact_sheet_top1_5.png), [`renders/triage_contact_sheet_top6_10.png`](renders/triage_contact_sheet_top6_10.png)

---

## 1. Full-Store Fleet Forensic Summary

> **Key Forensic Discovery (Raw GLB vs Blender Import):** `station.glb`, `loop.glb`, and `attic.glb` store `KHR_mesh_quantization` INT16 positions and contain **110,462 exact back-to-back duplicate triangles** that Blender's glTF importer silently strips on import. `scan_all_packs.py` reads the raw GLB binary buffers directly (decoding `KHR_mesh_quantization` normalization faithfully) before running `1e-5` KDTree welding and `1.5 cm` BVHTree surface-gap checks, exposing the true on-disk triangle cost and double-sided face ratio for every model.

| Pack | Meshes | Raw Triangles | Unique Triangles | Duplicate Tris | Pack Size |
|---|---:|---:|---:|---:|---:|
| `station.glb` | 127 | 779,757 | 722,834 | 56,923 | 14.4 MB |
| `loop.glb` | 154 | 911,140 | 882,772 | 28,368 | 17.2 MB |
| `attic.glb` | 142 | 769,362 | 746,469 | 22,893 | 14.5 MB |
| `collectibles.glb` | 58 | 188,999 | 186,721 | 2,278 | 5.6 MB |
| **Total Fleet** | **481** | **2,649,258** | **2,538,796** | **110,462** | **51.7 MB** |

- **Model Breakdown:** `481` total meshes = **`439` base character/collectible models** + **`42` paired `_shell` translucent overlays** (`431` base models actively placed on the store floor).
- **Double-Sided / Duplicate Face Prevalence:**
  - `57` base models have `> 1%` duplicate faces (`39` exceed `5%`; `18` exceed `25%`).
  - **`10` base models have full ~50% double-sided back-to-back baking (`>= 45%` dup):** `cone_tusker` (51.4%), `bin_brawler` (50.3%), `chrome_splat` (50.6%), `magma_boulder` (50.3%), `ice_maw` (50.2%), `ranger_gecko` (50.0%), `spout_tortoise` (50.0%), `stripe_grinner` (50.0%), `seam_stalker` (50.0%, excluded), `brood_pod_3d` (46.8%).
- **High-Density Outliers:** **`60` base models exceed 10,000 raw triangles** (`61` when counting paired `_shell` overlays), peaking at `42,009` tris (`roe`).
- **Structural Fragmentation:** **`154` base models** contain one or more detached floating fragments (`> 1.5 cm` BVH surface gap from all other geometry); `100` base models are deployed at **hero stage scale (`>= 1.0 m`)**.
- **UV Coverage:** **`481 / 481` meshes (100%) have `0` UV layers** — every baked cast relies purely on per-vertex `COLOR_0`.

### Verified Exclusions (6 Models — Not Ranked or Included in Contact Sheets)

| Model ID | Display Name | Pack | Raw / Unique Tris | Dup % | Exclusion Reason |
|---|---|---|---:|---:|---|
| `wax_wailer` | Drippet | `loop.glb` | 23,189 / 23,189 | 0.0% | **Owned by Codex** |
| `bell_crawler` | Ashen Tollbeast (Crawling Bell) | `loop.glb` | 20,992 / 20,992 | 0.0% | **Owned by Codex** |
| `peony` | Peony | `attic.glb` | 10,836 / 10,836 | 0.0% | **Owned by Codex** |
| `brack` | Brack | `loop.glb` | 17,359 / 17,359 | 0.0% | **Owned by Codex** |
| `mab_milktooth` | Mab Milktooth | `loop.glb` | 7,024 / 7,024 | 0.0% | **Already in Neon Pilot Round 1/2** |
| `seam_stalker` | Hushlurk | `loop.glb` | 1,630 / 815 | 50.0% | **Already in Neon Pilot Round 1/2** |

---

## 2. Composite Scoring Formula (Transparent & Reproducible)

$$\text{Composite} = 0.40 \cdot S_{\text{defect}} + 0.35 \cdot S_{\text{prominence}} + 0.25 \cdot S_{\text{cost}} \in [0, 100]$$

- **Visible Defects (`40%`):** Double-sided duplicate-face ratio (up to 32 pts), detached floating fragments `> 1.5 cm` (26 pts, log-scaled), welded shell fragmentation (18 pts, log-scaled), welded non-manifold edge ratio (14 pts), excess inward-facing normals above 22% (7 pts), degenerate faces (3 pts).
- **Silhouette & Store Prominence (`35%`):** Max stage display size with hero-scale boost `>= 1.0 m` (45 pts), total floor placement count (22 pts), distinct stops (15 pts), editorial review tier (`hero`/`existing` boost, 12 pts), Gallery JPEG availability (3 pts), roster concern or paired `_shell` complexity (3 pts). Unplaced models are capped `<= 10`.
- **Triangle & Memory Cost (`25%`):** Effective triangles (`base + paired _shell`, 60 pts), floor-instance weighted triangles `tris × placements` (25 pts), unshared-vertex memory bloat ratio `raw_verts / welded_verts` (15 pts).

---

## 3. Top 12 Ranked Cleanup Candidates

> **Contact-Sheet Coverage Note:** Ranks #1, #3, #4, #5, #6, #8, #9, #10, #11, and #12 have matching `casting/refs/<id>.jpg` references and are rendered & visually verified in the two matched contact sheets below (numbered **#1–#10** on the sheets). Ranks **#2 (`cerebrax_3d`)** and **#7 (`molting_saint_3d`)** are high-priority `_3d` procedural models **without a Gallery JPEG** — flagged explicitly for Codex reference handoff. Neither `peony` nor `brack` appears in any ranked table or contact sheet.

| Rank | ID | Display Name | Pack | Stops / Placed / Max Size | Raw / Unique Tris (+Shell) | Dup % | Shells / Floats | Primary Defect (Visually Verified on Sheet #1–#10) | Clean Target | Est. Asset Savings |
|---:|---|---|---|---|---:|---:|---:|---|---:|---:|
| **1** | `sporelight_drifter` | Sporelight Drifter | `collectibles.glb` | 3 stops · **7x** · **1.60 m** | 5,329 / 3,486 | **34.6%** | 6 / **1** (5.0 cm) | *(Sheet #1)* Stubby black-crushed hood, jagged diamond cyan spots, detached floating violet orb, blocky legs | ~2,400 | **−2,929** (−55%) *(−20.5K floor)* |
| **2** | `cerebrax_3d` | The Magnificent Cerebrax | `loop.glb` | 2 stops · **4x** · **1.31 m** | 12,534 / 11,986 (+2,383) | 4.4% | 74 / **5** | *(No Gallery JPEG — Flagged for Codex)* 14.9K eff. tris w/ dome shell, 74 fragmented shells, 5 detached parts | ~4,800 | **−10,117** (−68%) *(−40.5K floor)* |
| **3** | `ranger_gecko` | Moplurk | `attic.glb` | 1 stop · 1x · 0.72 m | 16,276 / 8,138 | **50.0%** | **82** / 0 | *(Sheet #2)* Worst anatomy collapse: stick legs, boxy grey tin torso, empty wire hoop tail w/ flat neon-lime strips | ~3,800 | **−12,476** (−77%) |
| **4** | `bin_brawler` | Crushbin | `station.glb` | 1 stop · 1x · 0.48 m | 19,560 / 9,720 | **50.3%** | **75** / 0 | *(Sheet #3)* Pitch-black void mouth w/ neon-pink star pixels, missing lid eyes & top handle, flat paper slabs | ~3,600 | **−15,960** (−82%) |
| **5** | `hush_behind` | Hush-Behind | `attic.glb` | 1 stop · 1x · **1.67 m** | 15,679 / 13,876 | **11.5%** | 56 / 0 | *(Sheet #4)* Sawtooth crimson paper cape w/ blocky diamond eyes, collapsed stick ribcage, zebra neck, toothpick legs | ~4,800 | **−10,879** (−69%) |
| **6** | `cone_tusker` | Lodecone | `station.glb` | 1 stop · 1x · 0.80 m | 14,020 / 6,813 | **51.4%** | 32 / 0 | *(Sheet #5)* Pinecone scales vanish into dark-brown faceted lump, pale ruff shards obscure snout, needle tusks | ~3,000 | **−11,020** (−79%) |
| **7** | `molting_saint_3d` | The Molting Monarch | `loop.glb` | 1 stop · **2x** · **1.74 m** | 11,716 / 7,654 | **34.7%** | **118** / 0 | *(No Gallery JPEG — Flagged for Codex)* 34.7% double-sided dup faces, 118 shells on 1.74 m hero | ~4,500 | **−7,216** (−62%) *(−14.4K floor)* |
| **8** | `spout_tortoise` | Galltank | `station.glb` | 1 stop · 1x · 0.43 m | **29,340** / 14,670 | **50.0%** | 55 / 0 | *(Sheet #6)* #4 heaviest model in store on a 0.43 m mini; harsh faceted green dome, muddy checkerboard base noise | ~3,200 | **−26,140** (−89%) |
| **9** | `stripe_grinner` | Skewshade | `loop.glb` | 1 stop · 1x · 0.45 m | 15,874 / 7,937 | **50.0%** | 15 / 0 | *(Sheet #7)* Jagged sawtooth zebra stripes on crumbling ribbon limbs, bowed spine, flat triangle placard face | ~2,600 | **−13,274** (−84%) |
| **10** | `moon_harlequin` | Lullabane | `attic.glb` | 2 stops · **3x** · **2.26 m** | 11,364 / 11,361 | 0.0% | 55 / 0 | *(Sheet #8)* Tallest hero (2.26 m) has vanishing toothpick arms/leg stilt, washed-out flat pale skirt & hanging beads | ~4,200 | **−7,164** (−63%) *(−21.5K floor)* |
| **11** | `lather` | Lather | `station.glb` | 1 stop · 1x · 0.57 m | 16,020 / 16,020 (+4,404) | 0.0% | **107** / **12** (12.1 cm) | *(Sheet #9)* Muddy grey faceted disco-ball body despite 20.4K eff. tris, 12 floating foam blobs, jagged strip skirt | ~4,400 | **−16,024** (−78%) |
| **12** | `tundra_belle` | Tundra Belle | `attic.glb` | 2 stops · **2x** · **1.97 m** | 5,442 / 5,442 | 0.0% | **85** / **4** (3.9 cm) | *(Sheet #10)* 1.97 m centaur hero collapses into stiff mannequin: ball head w/ dot eyes, twig antlers, matchstick legs, banana tail | ~3,800 | **−1,642** (−30%) *(−3.3K floor)* |

---

## 4. Dedicated Breakdowns (Defect Urgency vs Triangle Budget ROI)

### (a) Top 6 Worst Visible-Defect Heroes (`max_size >= 0.85 m` or `hero`/`existing` tier)

| Rank | ID | Display Name | Pack | Max Size / Placed | Defect Score | Dup % | Shells / Floats | Eff. Tris | Gallery JPEG |
|---:|---|---|---|---:|---:|---:|---:|---:|:---:|
| 1 | `sporelight_drifter` | Sporelight Drifter | `collectibles.glb` | 1.60 m · 7x | 54.6 | **34.6%** | 6 / 1 | 5,329 | Yes |
| 2 | `cerebrax_3d` | The Magnificent Cerebrax | `loop.glb` | 1.31 m · 4x | 49.9 | 4.4% | 74 / 5 | 14,917 | **No (Flagged)** |
| 3 | `scrivener_3d` | The Scrivener | `station.glb` | 1.17 m · 1x | **60.4** | **26.5%** | 67 / 3 | 7,312 | **No (Flagged)** |
| 4 | `molting_saint_3d` | The Molting Monarch | `loop.glb` | 1.74 m · 2x | 51.8 | **34.7%** | 118 / 0 | 11,716 | **No (Flagged)** |
| 5 | `scoreblaze` | Scoreblaze | `collectibles.glb` | 1.30 m · 6x | 39.0 | 0.0% | **1,306** / 1 | 2,880 | Yes |
| 6 | `orbit_raver` | Lux Tripwire | `collectibles.glb` | 1.54 m · 3x | 41.9 | 0.0% | 84 / 4 | 4,527 | Yes |

*(Also flagged without Gallery JPEGs in the Top 25: `proprietress_3d` [15,982 tris, 32.9% dup], `abbot_barnacle_3d` [14,984 tris, 26.7% dup, 114 shells], `midas_jinn_3d` [12,333 eff. tris, 1.22 m], `harvester_3d` [9,975 tris, 17.7% dup, 1.12 m].)*

### (b) Top 6 Highest-Triangle Cost Outliers (Biggest Pure Triangle Budget ROI)

| Rank | ID | Display Name | Pack | Raw / Eff. Tris | Placements | Floor-Weighted Tris | Max Size | Dup % | Gallery JPEG |
|---:|---|---|---|---:|---:|---:|---:|---:|:---:|
| 1 | `roe` | Roe | `attic.glb` | **42,009** | 1x | 42,009 | 0.66 m | 0.0% | Yes |
| 2 | `brood_heart_3d` | The Brood Heart | `attic.glb` | **37,756** | 1x | 37,756 | 0.68 m | 0.0% | **No (Flagged)** |
| 3 | `wave_sprite` | Drainspout | `station.glb` | **32,894** | 1x | 32,894 | 0.78 m | 0.0% | Yes |
| 4 | `spout_tortoise` | Galltank | `station.glb` | **29,340** | 1x | 29,340 | 0.43 m | **50.0%** | Yes |
| 5 | `spume` | Spume | `station.glb` | **28,252** | 2x | **56,504** | 0.40 m | 0.0% | Yes |
| 6 | `storm_imp` | Galeherd Oss | `attic.glb` | **27,134** | 2x | **54,268** | 0.84 m | 0.0% | Yes |

---

## 5. Matched 3D-vs-Reference Contact Sheets (Visually Inspected)

Both contact sheets were rendered in headless Blender 5.3.1 Cycles CPU (`Khronos PBR Neutral`, `#808080` studio backdrop, matched front-3/4 camera, clean `Color` vertex-color shader) and visually inspected panel-by-panel against `casting/refs/<id>.jpg`:

### Ranks #1–#5 (JPEG-Matched)
![Triage Contact Sheet Top 1-5](renders/triage_contact_sheet_top1_5.png)

### Ranks #6–#10 (JPEG-Matched)
![Triage Contact Sheet Top 6-10](renders/triage_contact_sheet_top6_10.png)

---

## 6. Recommended Batch-2 Pilot Plan (4 Models · 2 Focused Waves)

Once Codex clears the Mab Milktooth / Hushlurk Round-2 model-quality gate, Neon recommends executing a **4-model Batch-2 Pilot** across two 2-model waves — all 4 already have hydrated Gallery JPEGs, exclude every Codex-owned asset (`wax_wailer`, `bell_crawler`, `peony`, `brack`), and deliver **`−36,932` asset triangles (`−71.1%`)** and **`−68,834` floor-instance triangles (`−64.6%`)** while eliminating the worst visually-verified defects at hero scale.

| Wave | Model ID (Display Name) | Pack | Current -> Target Tris | Asset / Floor Savings | Save Sparky Source for Codex Proportions | Why Selected |
|---|---|---|---:|---:|---|---|
| **Wave 2A** | `sporelight_drifter` (Sporelight Drifter) | `collectibles.glb` | 5,329 -> 2,400 | −2,929 / **−20,503** | `tools/art/gallery/sporelight_drifter_draw.mjs` | #1 overall; 1.60 m hero placed **7x** across 3 stops; 34.6% dup faces + black-crushed hood + detached orb |
| **Wave 2A** | `hush_behind` (Hush-Behind) | `attic.glb` | 15,679 -> 4,800 | **−10,879** / −10,879 | `tools/art/gallery/hush_behind_draw.mjs` | 1.67 m Midnight Market hero; jagged paper cape, blocky eyes & stick ribcage destroy iconic gothic silhouette |
| **Wave 2B** | `moon_harlequin` (Lullabane) | `attic.glb` | 11,364 -> 4,200 | −7,164 / **−21,492** | `tools/art/gallery/moon_harlequin_draw.mjs` | Tallest hero in Top 10 (**2.26 m**, **3x placed** across 2 stops); vanishing toothpick limbs & washed-out skirt |
| **Wave 2B** | `bin_brawler` (Crushbin) | `station.glb` | 19,560 -> 3,600 | **−15,960** / −15,960 | `tools/art/gallery/bin_brawler_draw.mjs` | Worst heavy double-sided defect (50.3% dup, 19.6K tris); black-void mouth & missing glowing lid eyes/handle |
| **Batch-2 Total** | **4 Models** | **3 packs** | **51,932 -> 15,000** | **−36,932 (−71.1%) / −68,834 floor** | 4 `_draw.mjs` proportion sheets | Balances storefront prominence, worst visual breakage, and massive tri reduction |

*(Optional Wave 2C / Fast-Follow Reserve: `ranger_gecko` [worst stick-bug anatomy collapse, 50% dup], `spout_tortoise` [29.3K -> 3.2K tris, −89%], `tundra_belle` [1.97 m centaur hero mannequin rescue], and `stripe_grinner` [`loop.glb`, 15.9K -> 2.6K tris, 50% dup]. Once Codex supplies reference renders/specs for `cerebrax_3d` and `molting_saint_3d`, those enter Batch 3.)*

### Per-Model QA Acceptance Gates (Before Pack Re-Bake)

1. **`sporelight_drifter` (Sporelight Drifter):**
   - `<= 2,500` tris, `0%` duplicate back-to-back faces, closed solid hood rim (no single-sided paper wall), `1` unified manifold body + cleanly anchored or intentionally suspended orb with smooth emissive radial halo.
   - Smooth curled tall wizard-hood silhouette matching `refs/sporelight_drifter.jpg`; crisp circular cyan/magenta bioluminescent spots via UV texture (eliminating diamond vertex-color aliasing); grayscale value separation between hood exterior, dark recess, and bright violet orb.
2. **`hush_behind` (Hush-Behind):**
   - `<= 5,000` tris, `0%` duplicate faces, clean double-walled pleated cloak thickness (no sawtooth silhouette edges), zero non-manifold open tears.
   - All **11 golden-orange vertical-slit eyes** crisp and distinct on the crimson cape lining at 1.67 m stage distance and cart-height view; sculpted 3D ribcage ribs & skeletal hands holding cloak edges; smoothly curving black-and-white banded neck with clean orb face.
3. **`moon_harlequin` (Lullabane):**
   - `<= 4,400` tris (`-61%+` from 11,364), `<= 12` clean welded structural assemblies (down from `55` shells), `0` disconnected hanging bead gaps.
   - Sturdy, readable sculptural arms, gloves, and striped jester leg that hold clean silhouette thickness in Rec.709 grayscale at 2.26 m stage height; rich dark indigo scalloped skirt with crisp starry swirl pattern & anchored glowing gold tassel bells; warm golden crescent moon face & curled jester cap matching `refs/moon_harlequin.jpg`.
4. **`bin_brawler` (Crushbin):**
   - `<= 3,800` tris (`-80%+` reduction from 19,560), `0%` duplicate faces, watertight beveled metal chassis & hinged lid (`<= 8` clean sub-assemblies, down from `75` shells).
   - Restored **glowing lime slit eyes** and **top metal handle** on the hinged lid; clearly lit, sculpted **magenta vertical jaw bars/teeth** inside the open mouth (no pitch-black void); chunky sculpted maroon boxing gloves with riveted cuff detail and weathered olive metal texture.

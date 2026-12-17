# Jawbox Theater Round 2 — Freestanding Flagship Display Concept

**Department:** Cabinet 13 · Standalone Dedicated Bay (Freestanding Showcase — does not displace Split Grins)  
**Pilot:** Esper Elfy BOPIS · Wonder Wheel Pilot (Round 2 Revision)  
**Pipeline:** Sculta 0.4.7 CSG architectural chassis (`jawbox_chassis_r2.sculta`) → Headless Blender 5.3.1 (`bpy`) assembly, `BVHTree` penetration audit, 3-material consolidation & glTF 2.0 export  
**Editable Sign Studies:**  
- Top Marquee: `../sign-study/jawbox-theater-sign.svg` (enlarged `96 px` `JAWBOX THEATER`, native `1344 × 756` plate preserved unmodified)  
- Eye-Height Rail Nameplate: `../sign-study/jawbox-theater-rail-plate.svg` (`1024 × 128` vector `CABINET 13 · LIVE MINIATURE STAGE`)

---

## 1. Round-2 Engineering & Art Revisions (Closing Codex Review #7796695941 / #7796785129)

| Audit Area | Round 1 Baseline | Round 2 Verified Result | Improvement |
|---|---|---|---|
| **3D Penetration Audit (Brass & Teeth)** | ~8 mm brass trim penetration into carcass; up to 11 mm closed tooth-to-gum penetration | **`0.00 mm` penetration (`0` overlapping triangle pairs)** verified via `mathutils.bvhtree.BVHTree` across Frames `1, 20, 35, 50, 65` | **100% eliminated** |
| **Tooth-to-Gum & Tooth-to-Tooth Clearances (Closed)** | `-11.0 mm` overlap | **`+25.0 mm`** left teeth → right gum, **`+25.92 mm`** right teeth → left gum, **`+18.61 mm`** tooth-to-tooth vertical stagger gap | **Bold interlocking zipper with zero contact** |
| **Brass Trim & Pilaster Clearances** | `-8.0 mm` embedded | **`+2.0 mm`** rails & shelf trims, **`+4.0–5.0 mm`** columns/pilasters/medallions, **`+4.0 mm`** marquee frame | **Strict positive reveal gaps** |
| **Material & Texture Memory Budget** | `9` PBR materials, `28 × 1K` PNGs (`149.33 MiB` RGBA8 + mipmaps, `9.4 MB` GLB) | **`3` PBR materials**, **`10` embedded PNGs** (`21.33 MiB` RGBA8 + mipmaps, **`3.8 MB` GLB**) | **`-85.7%` VRAM / `-60%` GLB size** |
| **Signage Legibility (`0.95 m` cart eye, `75°` vFOV, `1080p`)** | Embedded top subtitle projected to `2–3 px` at cabinet stop | Subtitle moved to eye-height rail plate (**`22.5 px` level / `19.3 px` aimed** @ `2.0 m` stop); top marquee `JAWBOX THEATER` enlarged `+39%` (`95.0 mm` physical cap height, pitched `10°` down → **`31.5 px` level / `12.0 px` aimed** @ `2.0 m`, `18.3 px` @ `3.5 m`) | **~7–10× subtitle legibility** |
| **Freestanding Placement & Reduced Motion** | Wall-bay backing; neutral closed/open | **Finished 4-sided freestanding architecture** (CSG-coffered rear & side wainscoting + brass inlays); **`jawbox_theater_r2_open.glb`** tagged as default **`prefers-reduced-motion`** pose | **Standalone bay-ready** |

---

## 2. Architectural Envelope, Coordinate Convention & Walkway Clearance

| Metric | Round 2 Specification | Limit / Requirement | Status |
|---|---|---|---|
| **Width (`X`)** | `3.800 m` (`[-1.900, +1.900]`) | `3.800 m` bay width | **Exact** |
| **Height (`Y` glTF / `Z` Blender)** | `4.543 m` (`[0.000, +4.543]`) | `<= 4.550 m` | **Pass** |
| **Depth (`Z` glTF / `-Y` Blender)** | `1.478 m` (`[0.000, +1.478]`) | `<= 1.520 m` | **Pass (-4.2 cm margin)** |
| **Max Shutter Front (`Z` glTF)** | `1.1136 m` (all frames `1..120`) | Recessed `0.3644 m` behind shelf lip | **`0.000 m` walkway intrusion** |
| **Origin `(0, 0, 0)`** | Floor center of finished rear wall | Grounded (`Y >= 0` glTF) | **Exact** |

---

## 3. Automated `BVHTree` Penetration & Sweep Verification (`metrics.json`)

`build_jawbox_theater_r2.py` evaluates world-space triangulated meshes with `mathutils.bvhtree.BVHTree.overlap()` across **5 sweep frames (`1` Closed, `20` Hold End, `35` Mid-Sweep, `50` Open Start, `65` Open Hold)**:

- `Shutter_Left` (body, gum, 7 teeth, brass frame, roller shoes, lilac inlays) vs `Shutter_Right` (body, gum, 6 half-pitch staggered teeth, brass frame, roller shoes, lilac inlays): **`0` overlapping triangle pairs** on all 5 frames.
- `Shutter_Left` & `Shutter_Right` vs `theater_carcass`, `lower_plinth`, `brass_hardware`, `Columns_Brass`, `Finials_Lilac`, `Theater_*`, `Stage_Turntable`, `StageApron_*`: **`0` overlapping triangle pairs** on all 5 frames.
- `brass_hardware`, `Columns_Brass`, `Marquee_BrassFrame`, `StageApron_RailFrame`, `StageApron_RailPlate` vs `theater_carcass`, `lower_plinth`, `marquee_pediment`: **`0` overlapping triangle pairs** on all 5 frames.
- Sculta chassis parts vs each other (`lower_plinth`, `theater_carcass`, `marquee_pediment`, `stage_collar`): **`0` overlapping triangle pairs**.
- UV Integrity Audit: **`32,840` UV triangles**, **`0` zero-area UV triangles**, **`0` out-of-bounds UVs**.

---

## 4. Consolidated 3-Material PBR Texture Architecture (`21.33 MiB` RGBA8 + Mipmaps)

| Material | Embedded Maps | Resolutions | GPU RGBA8 + Mipmaps | Role |
|---|---|---|---|---|
| **`M_Jawbox_ArchTrim`** | `albedo`, `orm`, `normal` (3 PNGs) | `1024×1024`, `512×512`, `512×512` | `8.00 MiB` | 3×2 trim sheet: lacquered plum wood, blackberry gothic lacquer, brushed antique brass/gold, antique-ivory porcelain teeth, crimson-berry velvet/gum trim, lilac enamel inlays. All 5 Sculta CSG parts remap LSCM UVs cleanly into their respective tiles. |
| **`M_Jawbox_TheaterAndStock`** | `albedo`, `orm`, `normal`, `emissive` (4 PNGs) | `1024×1024`, `512×512`, `512×512`, `512×512` | `9.33 MiB` | Native `1024×128` eye-height rail nameplate strip + emissive amber footlights, overhead glow scrim, starry crescent-moon backdrop, lit gothic dollhouse tower wings + Cabinet 13 & Split Grins lower window cartons. |
| **`M_Jawbox_MarqueeSign`** | `albedo`, `orm`, `normal` (3 PNGs) | `1024×512`, `512×256`, `512×256` | `4.00 MiB` | Dedicated crisp marquee plaque mapped directly from Round 2's enlarged-title `jawbox-theater-sign-preview.png` (`1208×524` crop → `1024×512`, matte velvet vs brushed gold roughness). |
| **Total** | **10 embedded PNGs** | — | **`21.33 MiB`** | **Down `85.7%` from Round 1 (`149.33 MiB`)** |

---

## 5. Freestanding 4-Sided Architecture & `prefers-reduced-motion` Default Pose

- **Freestanding Showcase Finish:** Both `lower_plinth` and `theater_carcass` feature CSG-recessed architectural wainscoting coffers on the rear face (`3 × 2` bays) and both outer flanks (`left` & `right`), accented with recessed brushed-brass frame moldings and lilac cabochons seated flush within `Y <= 0.000` and `|X| <= 1.900`. This enables Jawbox Theater to occupy a standalone showcase bay cleanly without displacing Split Grins.
- **Default `prefers-reduced-motion` Pose (`jawbox_theater_r2_open.glb`):** Tagged directly in glTF `asset.extras` (`"prefersReducedMotionDefault": true`, `"defaultPose": "prefers-reduced-motion"`), presenting the full lit miniature puppet theater, glowing amber footlights, starry backdrop, open grinning porcelain teeth, eye-height `CABINET 13 · LIVE MINIATURE STAGE` rail nameplate, and 6 lower retail stock bays with zero motion required.
- **Companion Exports:**
  - `jawbox_theater_r2.glb` — Full animated loop (`JawShutters_Cycle`, frames `1..120` @ `24 fps`, `5.0 s`).
  - `jawbox_theater_r2_open.glb` — Default static **`prefers-reduced-motion`** open showcase pose (Frame 65).
  - `jawbox_theater_r2_closed.glb` — Static closed silhouette comparison (Frame 1, showing the `0.00 mm`-penetration interlocking milk-tooth seam).
  - `jawbox_theater_r2.blend` — Master editable Blender scene with all 10 textures packed.
  - `jawbox_chassis_r2.sculta` / `jawbox_chassis_r2.glb` — Strictly manifold Sculta 0.4.7 CSG architectural chassis (`NM=0`, `B=0`, `1,316` tris).

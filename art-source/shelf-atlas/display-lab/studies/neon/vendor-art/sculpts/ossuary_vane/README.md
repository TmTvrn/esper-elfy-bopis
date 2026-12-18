# Ossuary Vane (`ossuary_vane`, Gallery `#473` — Heroes)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`ossuary_vane`** (**Ossuary Vane**, Gallery Source `#473`, home: `heroes`, `scenery/loop.glb`, `max_m: 0.539`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`ossuary_vane.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `5,180` | **`2,208`** | **`-57.37%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_OssuaryVane`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,066,380` bytes (`2.92 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `6,137` | `3,963` / `1,202` (`49` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.679, 0.282, 1.000]` | `[0.684, 0.300, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Heroic bone-armored warrior facing straight `-Y` (`+Z` glTF), standing in a wide combat stance with pointed armored sabaton feet flat on `Z = 0.000`, crowned by an asymmetric 8-sword radiating vertebrae fan erupting from his dorsal ossuary pack from behind his right arm over his crown, while extending a fierce clawed skeletal right hand (`-X`) and raising his armored left fist (`+X`) aloft to grip a drawn serrated bone greatsword — faithfully matching the `[0.679, 0.282, 1.000]` shelf footprint of `scenery/loop.glb`.
- **Key Anatomy (`49` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Crested Horned Bone Helm (`helm_head`, `helm_crown_fin`, `helm_horn_r/l`):** Sleek angular bone knight helm (`U = 0.50` dead-center `-Y`) with a tall central dorsal fin, twin swept brow horns, antique-gold brow chevron, dark vertical visor slit, and **2 glowing spectral cyan-aqua eyes (`#2EF5FF`)**.
  - **Muscular Dark-Teal Sinew Body & Carved Bone Cuirass (`torso_core`, `cuirass_front`, `ab_spine_guard`, `back_ossuary_pack`):** Heroic V-taper petrol-teal corded sinew under-body clad in a carved ivory ribcage breastplate with dark-teal sinew hollows, a bold gleaming antique-gold diamond sternum star, segmented abdominal spine plate, and hexagonal dorsal ossuary pack.
  - **Swept Pauldrons & Asymmetric Heroic Arms (`pauldron_r/l`, `arm_r/l_upper`, `arm_r/l_vambrace`, `hand_r_palm`, `claw_0..3`, `hand_l_fist`):** Wide layered bone shoulder pauldrons with gothic gold trim; right arm (`-X`) extended downward with spiked bone vambrace and 4 hooked skeletal claws; left arm (`+X`) raised high with armored fist clenched tightly around the drawn greatsword hilt.
  - **Flared War-Skirt & Power-Stance Legs (`tasset_r/l/front_c/back`, `thigh_r/l`, `thigh_plate_r/l`, `greave_r/l`):** Swept wing-like bone hip tassets with dark-teal filigree hollows and gold borders, central diamond codpiece, muscular petrol-teal thighs with bone cuisses, spiked diamond knee-cops, and pointed gothic sabaton greaves planted flat on `Z = 0.000`.
  - **Iconic 8-Sword Back Ossuary Vane Fan (`vane_sword_0..7`, `vane_guard_0..7`):** Eight radiating ribbed bone-vertebrae shafts anchored inside the dorsal ossuary pack, each fitted with a flared winged bone crossguard with antique-gold diamond centerpiece, petrol-teal cord-wrapped hilt, and flared bone/gold pommel.
  - **Drawn Serrated Bone Greatsword (`great_blade`, `great_guard`, `great_hilt`):** Broad notched bone greatsword blade emerging diagonally behind his left shoulder into a wide winged crossguard, wrapped hilt gripped by `hand_l_fist`, and bold flared pommel crown.
- **Single OPAQUE PBR Material (`M_OssuaryVane`, `4 × 1024×1024` PNGs):**
  - Ancient carved warm-ivory bone (`roughness 0.36–0.86`) with hairline fractures and high-contrast vertebra crevices, deep petrol-teal corded sinew (`roughness 0.30–0.72`), gleaming metallic antique gold filigree & diamond emblems (`metallic 0.90`, `roughness 0.16–0.36`), and emissive cyan-aqua visor eyes (`Emission Strength 2.0`).
  - Deterministic disjoint UV atlas across all 49 shells with **`15.4px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"ossuary_vane"`, `extras: {"model": "ossuary_vane", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS ossuary_vane 2208 triangles 49 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 49 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.898309`, `min_dot_corner = 0.694886`, `0` degenerate faces).
   - `watertight_manifold`: `49` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`ossuary_vane.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `5,180`-tri `loop.glb` asset.

## Deliverables

- `ossuary_vane.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_ossuary_vane.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/ossuary_vane_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

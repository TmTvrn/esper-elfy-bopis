# Dreadhinge (`flesh_cabinet`, Gallery `#1` — Cabinet)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`flesh_cabinet`** (**Dreadhinge**, Gallery Source `#1`, Cabinet 13, `scenery/loop.glb`, up to `0.475 m` placement).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`flesh_cabinet.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,801` | **`2,540`** | **`-33.18%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_FleshCabinet`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` (no `flesh_cabinet_shell` in `loop.glb`) | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,139,804` bytes (`2.99 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `3,667` | `2,169` / `1,332` (`32` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.390, 0.382, 1.000]` | `[0.403, 0.366, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Tall organically warped rectangular flesh-wrapped cabinet facing straight `-Y` (`+Z` glTF) on 4 slender bent blood-stained legs, matching the exact `[0.390, 0.382, 1.000]` footprint of `scenery/loop.glb`.
- **Key Anatomy (`32` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **U-Shaped Split-Front Cabinet Enclosure (`cabinet_back`, `cabinet_door_l`, `cabinet_door_r`):** Crisp angular warped monolith (`power = 0.22–0.24`) split full-height down its front face into a vertical pinched-teardrop chasm with genuine 3D recessed interior depth.
  - **Raw Bruised-Maroon Gums & Wet Gullet (`gum_ridge_l/r`, `gullet_meat`):** Sinuous torn fleshy gum ridges lining both vertical door edges and a deep wet crimson-black inner throat backing.
  - **Hero Peering Bloodshot Eyeball (`eye_socket`, `eyeball`):** Single glossy bloodshot eyeball nestled in a thick fleshy crimson eyelid ring at `z ≈ 0.74` staring straight `-Y` between the upper teeth, with vivid radial crimson capillaries, striated grey-hazel iris, jet-black pupil, and crisp wet specular catchlight.
  - **20 Chunky Aged Yellow-Ivory Molars (`tooth_l0..9`, `tooth_r0..9`):** Alternating blunt premolar/molar teeth solidly anchored into the torn gums from top to bottom.
  - **4 Slender Angular Bent Legs (`leg_0..3`):** Splayed knee-bent flesh-wrapped legs tapering to narrow flat hooves resting cleanly on `Z = 0.000` with explicit outward bottom-cap normal verification.
- **Single OPAQUE PBR Material (`M_FleshCabinet`, `4 × 1024×1024` PNGs):**
  - Weathered necrotic parchment-olive skin (`roughness 0.40–0.82`) webbed with bold branching crimson-maroon veins and dried-blood stains along the torn maw seam, base, and lower leg shins; wet dark crimson gullet (`roughness 0.18`); damp enamel molars (`roughness 0.26`); glassy wet bloodshot cornea (`roughness 0.06`, subtle inner-cavity `emissive` readability).
  - Deterministic disjoint UV atlas with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"flesh_cabinet"`, `extras: {"model": "flesh_cabinet", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS flesh_cabinet 2540 triangles 32 outward shells`** (**ZERO** repeated edge directions, **ZERO** open/non-manifold edges, consistent outward cap & shell winding on every shell including all 4 flat sole caps and cabinet top/bottom caps).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.8661`, `min_dot_corner = 0.7332`, `0` degenerate faces).
   - `watertight_manifold`: `32` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero disconnected parts).
   - `uv_clean`: `0` exact overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref, Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `3,801`-tri `loop.glb` asset.

## Deliverables

- `flesh_cabinet.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_flesh_cabinet.py` — Deterministic Blender 5.3 (`bpy`) build, PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/flesh_cabinet_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

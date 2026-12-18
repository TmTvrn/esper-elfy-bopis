# Dispensary Kiosk (`dispensary_kiosk`, Gallery `#316` — Pocket Toys / Caps)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`dispensary_kiosk`** (**Dispensary Kiosk**, Gallery Source `#316`, Pocket Toys • Snap Caps / Prize Claw, `scenery/loop.glb`, `max_m: 0.601`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`dispensary_kiosk.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw)** | `9,880` (`4,898` welded NM edges, `1,574` back-to-back dup faces, `37` components, `1` floating fragment, `0` UVs) | **`2,412`** (100% watertight outward manifold, full PBR) | **`-75.59%`** |
| **Triangles (Packed)** | `8,330` | **`2,412`** | **`-71.04%`** |
| **Materials / Draw Calls** | `1` (`Material_0`, `COLOR_0`) | **`1` (`M_DispensaryKiosk`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,995,948` bytes (`1.90 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `9,360` / `5,270` | `4,184` / `1,320` (`57` outward shells) | 100% manifold, 1 assembly |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.709, 0.924]` | `[1.000, 0.664, 0.887]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette, Pose & Shelf Footprint:** Whimsically weathered retro-carnival toy-capsule dispenser mascot facing straight `-Y` Blender (`+Z` glTF), matching the exact waving silhouette and `[1.000, ~0.664, ~0.887]` proportions of `casting/refs/dispensary_kiosk.jpg` and `scenery/loop.glb` (`max_m: 0.601`).
- **Key Anatomy (`57` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **12-Panel Scalloped Circus Canopy & Cupola Finial (`canopy_roof`, `canopy_finial`, `valance_0..11`):** Conical 12-sided dusty-rose & faded-cream weathered canopy topped by an 8-sided rose-pink cupola cap and ringed by 12 thick pointed pentagonal alternating dusty-pink & weathered-cream valance flaps positioned cleanly above the CRT screen.
  - **Hourglass-Waisted Vintage Kiosk Cabinet (`kiosk_body`, `scr_frame_*`, `bay_trim_*`):** Tapered dusty-rose cabinet with flared lower apron, weathered-cream vertical corner trim & recessed bay pillars, and heavy antique olive-umber grime patina.
  - **Recessed Glowing Pixel-Smile Screen (`screen_panel`):** Dedicated high-texel-density dark charcoal-green retro CRT monitor displaying the crisp glowing neon-lime 16×10 LED pixel-matrix face (two happy upturned arched pixel eyes + wide 2-row toothy grin with subtle phosphor bloom).
  - **5 Stacked Two-Tone Glowing Green Prize Capsules & Recessed Dispensing Chute (`capsule_bay`, `capsule_0..4`, `chute_*`):** Deep emerald recessed display bay holding 5 distinct smooth-shaded horizontal pill capsules (olive-lime left half + glowing neon-chartreuse right half, glossy `roughness 0.16`) above a protruding 3D recessed cream dispensing pickup tray.
  - **Asymmetric Waving Robot Arms & 5-Fingered Splayed Blocky Hands (`shoulder_*`, `arm_*`, `elbow_*`, `cuff_*`, `palm_*`, `finger_*`):** Chunky cream/pink shoulder sockets, thin jointed 6-sided pink arms (left arm raised wide in a high wave clear of the canopy, right arm lowered outward), pink wrist cuffs, and flat weathered-cream palms with 10 individually sculpted splayed blocky fingers.
  - **Splayed Stilt Legs & Flat-Soled Truncated-Pyramid Feet (`leg_0/1`, `foot_0/1`):** Sturdy angled pink legs anchored into twin mottled cream-and-pink truncated-pyramid feet resting dead flat on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_DispensaryKiosk`, `4 × 1024×1024` PNGs):**
  - Calibrated in both sRGB color and Rec.709 grayscale luma against `dispensary_kiosk.jpg`: matte-weathered dusty-rose & grimy cream paint (`roughness 0.54–0.95`), glossy dark CRT screen (`roughness 0.20`), glossy translucent-look prize capsules (`roughness 0.16`), and vibrant neon-lime `emissive` on the LED smile and stacked capsules.
  - Deterministic disjoint UV atlas with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` OOB, `0` cross-island seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`2,412` triangles, `4,184` positions/normals/UV0, `4` embedded `1024×1024` PNGs: `baseColor`, `metallicRoughness` + shared `occlusion` ORM, `normal`, `emissive`).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS dispensary_kiosk 2412 triangles 57 outward shells`** (**0** inconsistent edges, **0** open/non-manifold edges, consistent outward winding on every shell).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"dispensary_kiosk"`, `extras: {"model": "dispensary_kiosk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `clean_scene_graph` & `opaque_only`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform
   - `z_min_zero` & `max_extent_one`: `bbox_min_z = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.9880`, `min_dot_corner = 0.9370`, `0` degenerate faces)
   - `watertight_manifold`: `57` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`dispensary_kiosk.jpg`), Matched 3/4, Front (`-Y` Smile & Caps), Back/Side 3/4, and BOPIS Cart (`max_m=0.601m`, `Z=0.95m`, `75°` vFOV, `2.0m`) vs original `9,880`-tri `loop.glb` asset.

## Deliverables

- `dispensary_kiosk.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_dispensary_kiosk.py` — Deterministic Blender 5.3 (`bpy`) builder, PBR painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/dispensary_kiosk_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

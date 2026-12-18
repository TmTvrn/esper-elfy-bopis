# Keening Slab (`keening_slab`, Gallery `#216` — Glitch)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`keening_slab`** (**Keening Slab**, Gallery Source `#216`, home: `glitch`, `scenery/loop.glb`, `max_m: 0.465`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`keening_slab.glb`) | Notes |
| --- | ---: | ---: | --- |
| **Triangles (Raw)** | `1,584` | **`1,928`** | Crisp faceted monolith + 6 sculpted acoustic domes/collars + 4 articulated legs |
| **Materials / Draw Calls** | Vertex-colored packed mesh | **`1` (`M_KeeningSlab`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`4,179,980` bytes (`3.99 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `2,297` | `2,502` / `986` (`17` outward shells) | 100% watertight manifold |
| **Bounding Box (Blender XYZ)** | `[0.398, 0.591, 1.000]` (un-rotated) | **`[0.396, 0.596, 1.000]`** | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Tall, chiseled low-poly organic flesh-stone monolith facing straight `-Y` (`+Z` glTF) perched on 4 angular articulated spider/hopper legs, matching the exact `[0.398, 0.591, 1.000]` un-rotated shelf footprint (`max_m: 0.465`) of `scenery/loop.glb` within `<0.8%` on every axis.
- **Key Anatomy (`17` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Chiseled Faceted Monolith Body (`slab_body`):** Crisp flat-shaded (`smooth=False`) 10-sided angular monolith (`power = 0.26`) preserving the exact organic profile of `casting/refs/keening_slab.jpg` — beveled underside belly, broad lower haunch, pinched mid-waist, bold angular mid-upper ridge jut (`z ≈ 0.62–0.73`), slight backward front rake, and steep chiseled wedge crown.
  - **6 Stacked Glowing Hot-Magenta Socket Collars (`collar_0..5`):** Sleek, glossy smooth-shaded torus collars (`14×5` segs) stacked tightly ring-to-ring down the `-Y` front face (`z = 0.258..0.858`) and deeply embedded into `slab_body`.
  - **6 Taut Bulging Veined Acoustic Membrane Domes (`dome_0..5`):** Plump convex stretched-parchment domes (`12×5` segs) nestled inside each magenta collar with zero equator-facing UV pinching and bold per-dome radial + branching dark wine-crimson capillaries.
  - **4 Articulated Spider/Hopper Legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`):** Flat-shaded angular 6-sided limbs built with parallel-transport Bishop frames — 2 splayed forward knee-bent legs + 2 trailing **Z-bent double-kinked hopper legs** (hip -> lower elbow valley -> raised rear hock peak -> lower shin), all four terminating in flared dark-wine hooves resting flat on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_KeeningSlab`, `4 × 1024×1024` PNGs):**
  - Calibrated moody necrotic bone-parchment and bruised smoky-plum albedo webbed with bold branching dried-wine veins (`roughness 0.36–0.84`, `metallic 0.0`), recessed taut membrane domes (`roughness 0.30–0.58`, zero dome emissive), wet deep-burgundy hooves (`roughness 0.38`), and glossy deep hot-magenta fleshy collars (`roughness 0.20–0.38`) with controlled highlight-only emissive accent.
  - Deterministic 17-island disjoint UV atlas with **`>=16px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-island seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`1,928` triangles, `2,502` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS keening_slab 1928 triangles 17 outward shells`** (**ZERO** inconsistent, open, or non-manifold edges across all 17 shells including all 4 flat sole caps and Z-bent rear legs).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"keening_slab"`, `exact_extras_model`: `{"model": "keening_slab", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`.
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material.
   - `z_min_zero` & `max_extent_one`: `bbox_min = [-0.197895, -0.29775, 0.0]`, `dims = [0.395789, 0.5955, 1.0]`.
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.912231`, `min_dot_corner = 0.677242`, `0` degenerate faces).
   - `watertight_manifold`: `17` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `1 / 1` connected contact assembly.
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`keening_slab.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`max_m = 0.465m`, `Z = 0.95m`, `75° vFOV`, `2.0m`) vs original `1,584`-tri `loop.glb` asset.

## Deliverables

- `keening_slab.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_keening_slab.py` — Deterministic Blender 5.3 (`bpy`) build, PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and original-comparison telemetry
- `textures/keening_slab_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

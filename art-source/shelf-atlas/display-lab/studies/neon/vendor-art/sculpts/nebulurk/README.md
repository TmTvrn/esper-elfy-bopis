# Nebulurk (`nebulurk`, Gallery `#148` — Starline)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`nebulurk`** (**Nebulurk**, Gallery Source `#148`, Starline, `scenery/loop.glb`, up to `0.709 m` placement).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`nebulurk.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `2,986` | **`2,060`** | **`-31.01%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Nebulurk`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` (no `nebulurk_shell` in `loop.glb`) | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,692,424` bytes (`2.57 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `3,887` | `1,437` / `1,038` (`4` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.594, 0.791]` | `[1.000, 0.427, 0.774]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Cosmic Anatomy (`4` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Bulbous Cosmic Ghost-Manta Head (`head`, `26×16` smooth dome):** Plump rounded cosmic dome head facing straight `-Y` (`+Z` glTF) bearing **THREE** faithfully preserved luminous golden-cream **upward-curved crescent-moon eyes (`⋃`)** (larger center forehead crescent + flanking cheek crescents), a sleek mischievous glowing crescent grin (`◡`), a sapphire 4-point diffraction star-flare, and a swirling golden-white spiral galaxy on the crown.
  - **3-Point Scalloped Cosmic Bat/Manta Wings (`wing_l`, `wing_r`):** Gracefully arched 3D airfoil-cambered membranes with iconic 2-arch / 3-point scalloped trailing edges, flat-shaded crisp perimeter rims (`min_dot_corner = 0.7899`), swirling golden-white spiral galaxies in both wing membranes, and warm peach-gold stardust glow tracing the scalloped edges and tips.
  - **Fluid S-Curved Cosmic Ghost Tail (`body_tail`):** Sweeping cosmic chest-to-tail S-curve with electric-cyan & golden nebula galaxy swirls grounding cleanly on `Z_min == 0.0`.
- **Single OPAQUE PBR Material (`M_Nebulurk`, `4 × 1024×1024` PNGs):**
  - Ultra-high-texel-density 4-island UV atlas (`>=18px` inter-island spacing, **`6px` UV gutter dilation**, `0` overlaps, `0` seam bleed).
  - Velvety celestial satin nebula skin (`roughness 0.24–0.48`) combining deep cosmic indigo, violet-magenta nebula clouds, electric sapphire starlight, pinpoint starfields, 4-point diffraction flares, and `Emission Strength = 1.45` illuminating the 3 crescent eyes, wide grin, spiral galaxy cores, and stardust wing/tail rims.

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"nebulurk"`, `extras: {"model": "nebulurk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS nebulurk 2060 triangles 4 outward shells`** (**ZERO** repeated edge directions, **ZERO** open/non-manifold edges, consistent outward cap & shell winding on all 4 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.9298`, `min_dot_corner = 0.7899`, `0` degenerate faces).
   - `watertight_manifold`: `4` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero disconnected parts).
   - `uv_clean`: `0` exact overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref, Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `2,986`-tri `loop.glb` asset.

## Deliverables

- `nebulurk.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_nebulurk.py` — Deterministic Blender 5.3 (`bpy`) build, cosmic spiral-galaxy PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/nebulurk_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

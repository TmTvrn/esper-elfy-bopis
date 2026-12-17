# Mirebelly (`frill_gulper`, Gallery `#13` — Cabinet)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`frill_gulper`** (**Mirebelly**, Gallery Source `#13`, Cabinet, `scenery/loop.glb`, up to `0.442 m` placement).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`frill_gulper.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (vs Raw)** | `14,240` | **`2,724`** | **`-80.87%`** |
| **Triangles (vs Packed)** | `11,784` | **`2,724`** | **`-76.88%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_FrillGulper`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` (no `frill_gulper_shell` in `loop.glb`) | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,559,240` bytes (`2.44 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,428` / `1,466` (`53` watertight shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.667, 0.854]` | `[1.000, 0.987, 0.881]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Pose:** Heavy hunched hexapod amphibious swamp-gulper rotated to the `+52°` 3/4 gallery/shelf-aisle heading matching `frill_gulper.jpg` and `scenery/loop.glb`, simultaneously showcasing the arched barrel body, tall undulating dorsal frill, 3 right-side legs, and gaping vertical fanged maw.
- **Key Anatomy (`53` Watertight Shells, `1` Connected Contact Assembly):**
  - Heavy hunched barrel body with low-hanging sagged bog belly and front nose cleanly recessed behind the dark gullet cavity.
  - Tall undulating fleshy rose-pink ruffled dorsal frill (`3.75` smooth sinusoidal lobes, zero self-crossings) with pale creamy-ochre rolled edges sweeping from brow to rump.
  - Huge vertical teardrop-shaped gulper maw ringed with bruised fleshy lips, recessed deep wet dark crimson-black throat & tongue, and **12 razor-sharp curved ivory fangs** (6 per side) spanning cleanly across the open chasm.
  - **4 glossy milky-pearl bulbous eyes** clustered in twin dark wrinkled brow hoods directly above the vertical maw apex.
  - **6 stout horizontally-wrinkled elephantine legs** terminating in cushioned flat feet (`Z_min == 0.0`) with **3 blunt bone-ochre toenails** per foot (`18` claws total).
- **Single OPAQUE PBR Material (`M_FrillGulper`, `4 × 1024×1024` PNGs):**
  - Organic noise-warped mottled mossy-ochre & bruised-plum damp hide (`roughness 0.30–0.60`), silky rose-to-ochre ruffled frill (`roughness 0.24–0.46`), glistening wet dark crimson-black gullet (`roughness 0.20`), glassy milky-pearl eyes (`roughness 0.08`, subtle `emissive`), and matte bone/ivory teeth & claws.
  - Deterministic disjoint UV atlas with **`>=13px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Zero-Defect Preflight (`12/12` PASS)

- **`tools/check-sculpt.mjs`:** Exit `0` (exact root node `"frill_gulper"`, `extras: {"model": "frill_gulper", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, 1 scene / 1 node / 1 mesh / 1 `OPAQUE` material, identity transform).
- **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
  - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.8978`, `min_dot_corner = 0.6096`, `0` degenerate faces).
  - `watertight_manifold`: `53` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
  - **Cap Winding Verified:** Explicit outward normal assertion (`n_bot.z < 0.0`) verified on all 6 flat foot sole caps resting on `Z = 0.0`.
  - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
  - `expected_assembly_count`: `contact_components = 1 / 1` (zero disconnected parts).
  - `uv_clean`: `0` overlaps, `0` OOB, `0` zero-area UV triangles.
- **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref, Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `14,240`-tri `loop.glb` asset.

## Deliverables

- `frill_gulper.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_frill_gulper.py` — Deterministic Blender 5.3 (`bpy`) build, PBR texture painter, validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/frill_gulper_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

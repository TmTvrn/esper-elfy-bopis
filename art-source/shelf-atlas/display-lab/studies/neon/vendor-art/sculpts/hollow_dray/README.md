# Hollow Dray (`hollow_dray` · Gallery #535 · `relay`)

Low-poly OPAQUE PBR replacement sculpt for **Hollow Dray** (originally `4,876` raw tris in `scenery/loop.glb`, `max_m = 0.555`, `glass_nodes = 0`).

## Summary Metrics
| Metric | Value |
| --- | --- |
| **Root Node** | `hollow_dray` (identity transform) |
| **Node Extras** | `{"model": "hollow_dray", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Triangles** | **2,040** (down from `4,876` raw tris — **-58.16% / -2,836 tris saved**) |
| **Draw Calls / Materials** | **1** OPAQUE PBR (`M_HollowDray`) |
| **Embedded Textures** | **4 × 1024×1024 PNGs** (`albedo`, shared `orm` for AO + Metallic/Roughness, `normal`, `emissive`) with verified 6px UV gutter dilation |
| **GLB Size** | **1,115,344 bytes** (`1.06 MiB`) |
| **Normalized Bounds (Blender)** | `[-0.5, -0.180808, 0.0]` to `[0.5, 0.180808, 0.947921]`, dims `[1.0, 0.361616, 0.947921]` (matching `loop.glb` profile orientation) |
| **Topology** | 40 watertight outward shells, 1 connected assembly (`contact_components: 1`), 0 non-manifold edges, 0 boundary edges, 0 inverted shells |
| **Normals & UVs** | 0 opposing normals (`min_dot_mean: 0.7338`, `min_dot_corner: 0.3707`), 0 degenerate faces, 0 self-intersections, 0 UV overlaps, 0 OOB UVs |

## Silhouette & Anatomy Preserved
- **3D Recessed Hollow-Faced Pale Ivory Skull**: genuinely sculpted inward concave void portal rimmed in glowing electric neon-violet energy, crowned with a woven golden-saffron headband, rear knot, and two sweeping S-curved cloth tails streaming forward.
- **Weathered Cedar-Wood Back Dray Pack**: crisp hand-planed 3-rail × 4-crossbar wooden ladder rack strapped across the hunched back with golden-saffron cloth harness straps, waist sash, and signature double-rolled padded shoulder guards.
- **Spindly Ivory-Bone Courier Frame**: gaunt hunched torso, Z-bent digitigrade legs in dynamic crouched stride, and splayed 3-toed bone feet grounded cleanly at `Z = 0.0`.
- **Wooden Relay Tongs & Singularity Void Orb**: two long tapered wooden tong bars bound with coiled dark brown leather cord, gripping a pitch-black void orb wreathed in sleek attached electric-violet plasma arcs.

## Validation Results (All 3 Mandatory Validators PASS)
1. `node tools/check-sculpt.mjs .../hollow_dray.glb` — **exit 0** (`2040 triangles`, 4×1K embedded PNGs)
2. `node .../check-vendor-mesh.mjs .../hollow_dray.glb` — **`PASS hollow_dray 2040 triangles 40 outward shells`** (0 inconsistent edges)
3. `neon_preflight.py .../hollow_dray.glb --model hollow_dray --expected-assemblies 1` — **12/12 PASS (`all_passed: true`)**

## Deliverables
- `build_hollow_dray.py` — Reproducible Blender 5.3 procedural geometry, 4×1K PBR texture painter, validator, and 2×5 proof-sheet renderer
- `hollow_dray.glb` — Exported production GLB
- `proof_sheet.png` — 2×5 studio & BOPIS Cart 2.0m proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full `neon_preflight.py` 12-gate JSON report
- `metrics.json` — Re-imported GLB metrics & shell breakdown
- `textures/hollow_dray_{albedo,orm,normal,emissive}.png` — Source 1024×1024 PBR maps (6px gutter dilated)

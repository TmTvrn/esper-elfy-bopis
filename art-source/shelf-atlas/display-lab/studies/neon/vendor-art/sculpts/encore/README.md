# Encore (`encore` · Gallery #464 · `choir`)

Low-poly OPAQUE PBR replacement sculpt for **Encore** (originally `5,197` raw tris in `scenery/station.glb`, `max_m = 0.771`, `glass_nodes = 0`).

## Summary Metrics
| Metric | Value |
| --- | --- |
| **Root Node** | `encore` (identity transform) |
| **Node Extras** | `{"model": "encore", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| **Triangles** | **2,252** (down from `5,197` raw tris — **-56.67% / -2,945 tris saved**) |
| **Draw Calls / Materials** | **1** OPAQUE PBR (`M_Encore`) |
| **Embedded Textures** | **4 × 1024×1024 PNGs** (`albedo`, shared `orm` for AO + Metallic/Roughness, `normal`, `emissive`) with verified 6px UV gutter dilation |
| **GLB Size** | **1,043,864 bytes** (`1.00 MiB`) |
| **Normalized Bounds (Blender)** | `[-0.389628, -0.110441, 0.0]` to `[0.389628, 0.110441, 1.0]`, dims `[0.779257, 0.220881, 1.0]`, facing `-Y` Blender (`+Z` glTF) |
| **Topology** | 35 watertight outward shells, 1 connected assembly (`contact_components: 1`), 0 non-manifold edges, 0 boundary edges, 0 inverted shells |
| **Normals & UVs** | 0 opposing normals (`min_dot_mean: 0.5466`, `min_dot_corner: 0.1094`), 0 degenerate faces, 0 self-intersections, 0 UV overlaps, 0 OOB UVs |

## Silhouette & Anatomy Preserved
- **Heart-Shaped Glossy Rose-Pink Speaker-Grille Head** with pointed chin, deep top cleft, dark perforated honeycomb speaker grille, **two razor-sharp glowing aqua-cyan 5-point LED star eyes**, glowing back acoustic heart ring, and sweeping cyan/rose dorsal fin crest.
- **Giant Scalloped Betta-Fish Acoustic Fan Ears** featuring deeply scalloped outer edges, raised glossy rose-pink radial fin rays, and luminous ribbed aqua-cyan acoustic membranes anchored by pointed cheek spikes.
- **Glossy Jet-Black Cyber-Latex Bodysuit** with glowing aqua-cyan midriff and leg lightning stripes, topped with sculpted metallic rose-pink bust bodice, flared pointed shoulder pauldrons, sleek V-hip belt, and flared scalloped hip peplum petals with glowing cyan side inlays.
- **Iconic Stage-Diva Pose**: right hand resting sassily on hip, left arm raised diagonally pointing skyward, framed by bold flared rose-pink/cyan wrist cuffs, **four sweeping dual-tone silk ribbon streamers** (rose-pink on one face, aqua-cyan on the reverse), gracefully crossed legs, and sharp rose-pink & cyan stiletto ankle boots grounded cleanly at `Z = 0.0`.

## Validation Results (All 3 Mandatory Validators PASS)
1. `node tools/check-sculpt.mjs .../encore.glb` — **exit 0** (`2252 triangles`, 4×1K embedded PNGs)
2. `node .../check-vendor-mesh.mjs .../encore.glb` — **`PASS encore 2252 triangles 35 outward shells`** (0 inconsistent edges)
3. `neon_preflight.py .../encore.glb --model encore --expected-assemblies 1` — **12/12 PASS (`all_passed: true`)**

## Deliverables
- `build_encore.py` — Reproducible Blender 5.3 procedural geometry, 4×1K PBR texture painter, validator, and 2×5 proof-sheet renderer
- `encore.glb` — Exported production GLB
- `proof_sheet.png` — 2×5 studio & BOPIS Cart 2.0m proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full `neon_preflight.py` 12-gate JSON report
- `metrics.json` — Re-imported GLB metrics & shell breakdown
- `textures/encore_{albedo,orm,normal,emissive}.png` — Source 1024×1024 PBR maps (6px gutter dilated)

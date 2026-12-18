# Mercurial (`chrome_splat`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `chrome_splat`
- **Display Name:** Mercurial (Gallery Source `#5`, mini, Ink Parade)
- **Lore:** *"A silver splash with pink eyes makes a foil ink sample"*
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_ChromeSplat`), 4 × 1024×1024 PNG textures (`albedo`, `orm`, `normal`, `emissive`) packed into `chrome_splat.glb` and saved under `textures/`

## Proof Sheet

![Mercurial (chrome_splat) Proof Sheet](proof_sheet.png)

## Geometry & Footprint Summary (vs. `loop.glb` `chrome_splat`)

| Metric | Original (`loop.glb`) | New Replacement (`chrome_splat.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 2,770 | **1,924** | **−30.54%** |
| Welded Vertices (`1e-5`) | 2,068 (240 un-welded fragments) | **970** (4 watertight shells, 1 assembly) | Watertight manifold |
| Blender BBox Dims `(W × D × H)` | `1.0000 × 0.3543 × 0.9799` | **`1.0000 × 0.3766 × 0.9798`** | `Δ = [0.0000, 0.0223, 0.0001]` |
| Origin / Grounding | `Z_min = 0.0` (via floating drop) | **`(0, 0, 0)`, `Z_min = 0.0` (grounded base)** | Exact |
| Materials / Textures | Vertex color only (`COLOR_0`) | **1 OPAQUE PBR (`M_ChromeSplat`, 4×1K PNG)** | Full PBR upgrade |
| File Size | — | **1,045,124 bytes (~1.00 MB)** | Compact |

### Shell Breakdown
- `chrome_splash_body`: 1,280 tris (faceted liquid-chrome splash with carved beveled eye sockets & grin cavity)
- `eye_left`: 196 tris (recessed smooth glossy hot-pink almond eye)
- `eye_right`: 196 tris (recessed smooth glossy hot-pink almond eye)
- `mouth_grin`: 252 tris (recessed smooth glossy hot-pink wide crescent grin)

## Zero-Defect Preflight Verification (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs chrome_splat.glb`: **EXIT 0**
- `neon_preflight.py --model chrome_splat --expected-assemblies 1`: **`all_passed: true`**
  - Root node name: `chrome_splat`, `extras`: `{"model": "chrome_splat", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Scene hygiene: 1 scene, 1 node, 1 mesh, 1 material (`OPAQUE`), identity transform
  - Normalization: origin `(0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Topology: `0` non-manifold edges, `0` boundary edges, `0` inverted shells, `0` degenerate faces
  - Normals: `0` opposing mean normals, `0` opposing corner normals (`min_dot_corner = 0.4356`)
  - Self-intersections: `0` non-adjacent, `0` shared-1v
  - Assemblies: `1` contact component (`expected_assemblies = 1`)
  - UVs: `0` exact 2D overlaps, `0` OOB, `0` zero-area triangles

## Rebuild

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chrome_splat/build_chrome_splat.py
```

## Files
- `chrome_splat.glb` — Final validated OPAQUE PBR GLB asset
- `build_chrome_splat.py` — Deterministic Blender 5.3 (`bpy`) sculpt, texture baker, validator & renderer
- `textures/chrome_splat_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 PBR maps
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale QA proof sheet (including 2.0m BOPIS Cart comparison)
- `metrics.json` — Re-imported GLB geometry, footprint & reduction metrics
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report

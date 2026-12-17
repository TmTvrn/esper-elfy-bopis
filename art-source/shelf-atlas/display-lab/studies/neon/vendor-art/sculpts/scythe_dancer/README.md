# Hairsbreadth (`scythe_dancer`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `scythe_dancer`
- **Display Name:** Hairsbreadth (Gallery Source `#57`, Heroes)
- **Source Scenery:** `scenery/loop.glb` (up to `0.548 m`, `3,661` / `3,662` packed tris; no paired glass shell)
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_ScytheDancer`), 4 × 1024×1024 PNG textures (`albedo`, `orm`, `normal`, `emissive`) packed into `scythe_dancer.glb` and saved under `textures/` (with clean `>=6 px` inter-island UV gutter dilation and zero seam bleed)

## Proof Sheet

![Hairsbreadth (scythe_dancer) Proof Sheet](proof_sheet.png)

## Geometry & Footprint Summary (vs. `loop.glb` `scythe_dancer`)

| Metric | Original (`loop.glb`) | New Replacement (`scythe_dancer.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 3,662 (vertex-color only, missing blade) | **2,540** | **−30.64%** |
| Welded Vertices (`1e-5`) | 3,707 | **1,338** (36 watertight shells, 1 assembly) | Watertight manifold |
| Blender BBox Dims `(W × D × H)` | `1.0000 × 0.3386 × 0.9416` | **`1.0000 × 0.1825 × 0.9466`** | `ΔW = 0.0000, ΔH = 0.0050` |
| Origin / Grounding | `Z_min = 0.0` | **`(0, 0, 0)`, `Z_min = 0.0` (both blade-feet flat-grounded)** | Exact |
| Materials / Textures | Vertex color only (`COLOR_0`) | **1 OPAQUE PBR (`M_ScytheDancer`, 4×1K PNG)** | Full PBR upgrade |
| File Size | — | **1,274,300 bytes (~1.22 MB)** | Compact |

### Key Iconic Features
- **Crescent Scythe-Blade Head & Blazing Golden Eye:** Swept razor-edged dark forged gunmetal scythe-fin head arching up to a needle peak, inset with a fiery vertical molten-gold diamond eye (`albedo` + `emissive`, `Emission Strength 2.0`).
- **Blazing Golden Energy Blade & Triple Crescent Slash-Arcs:** Pinched cleanly inside the extended right twin-prong pincer hand, restoring `scythe_dancer.jpg`'s signature glowing golden horizontal blade and 3 sweeping crescent motion-arc blades — all solidly joined at the cutting tip as 1 watertight OPAQUE assembly.
- **High-Contrast Forged Gunmetal vs. Matte Cream Linen:** Sleek dark obsidian-gunmetal martial anatomy (`metallic 0.85`, `roughness 0.24–0.44`) contrasted dramatically against spiral-wrapped matte cream-linen forearm bandages (`roughness 0.86`), a dual-tail S-billowing linen waist sash, and 9 diagonal carved-ivory prayer beads slung across the wasp-waist torso.
- **Dynamic Grounded Martial Lunge:** Wide lunging right blade-shin and bent rear left anchor leg with both sharp martial foot-blades resting cleanly flat on `Z = 0.0` as `1` connected contact assembly.

## Zero-Defect Preflight Verification (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs scythe_dancer.glb`: **EXIT 0**
- `neon_preflight.py scythe_dancer.glb --model scythe_dancer --expected-assemblies 1`: **`all_passed: true`**
  - Root node name: `scythe_dancer`, `extras`: `{"model": "scythe_dancer", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Scene hygiene: 1 scene, 1 node, 1 mesh, 1 material (`OPAQUE`), identity transform
  - Normalization: origin `(0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Topology: `0` non-manifold edges, `0` boundary edges, `0` inverted shells, `0` degenerate faces
  - Normals: `0` opposing mean normals, `0` opposing corner normals (`min_dot_corner = 1.0`)
  - Self-intersections: `0` non-adjacent, `0` shared-1v
  - Assemblies: `1` contact component (`expected_assemblies = 1`)
  - UVs: `0` exact 2D overlaps, `0` OOB, `0` zero-area triangles

## Rebuild

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/scythe_dancer/build_scythe_dancer.py
```

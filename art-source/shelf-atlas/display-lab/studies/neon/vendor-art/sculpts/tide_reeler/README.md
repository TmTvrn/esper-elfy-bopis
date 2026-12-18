# Brimwinder Lull (`tide_reeler`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `tide_reeler`
- **Display Name:** Brimwinder Lull (Gallery Source `#48`, Bath)
- **Source Scenery:** `scenery/station.glb` (`tide_reeler` `9,158`t + transparent glass `tide_reeler_shell` `178`t = `9,336` packed tris, up to `0.776 m`)
- **Glass Consolidation:** Consolidates transparent `tide_reeler_shell` (`alphaMode: BLEND`) into **1 OPAQUE PBR material** (`replaces_transparent_shell: true`, `replaces_shell_id: "tide_reeler_shell"`)
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_TideReeler`), 4 × 1024×1024 PNG textures (`albedo`, `orm`, `normal`, `emissive`) packed into `tide_reeler.glb` and saved under `textures/` (with clean `>=6 px` inter-island UV gutter dilation and zero seam bleed)

## Proof Sheet

![Brimwinder Lull (tide_reeler) Proof Sheet](proof_sheet.png)

## Geometry & Footprint Summary (vs. `station.glb` `tide_reeler` + `tide_reeler_shell`)

| Metric | Original (`station.glb`) | New Replacement (`tide_reeler.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 9,336 (`9,158` body + `178` glass) | **2,958** | **−68.32%** |
| Welded Vertices (`1e-5`) | 9,186 (2 nodes) | **1,581** (53 watertight shells, 1 assembly) | Watertight manifold |
| Materials / Alpha Modes | 2 materials (`HASHED` + `BLEND` glass) | **1 OPAQUE PBR (`M_TideReeler`, 4×1K PNG)** | Eliminates glass pass |
| Blender BBox Dims `(W × D × H)` | `1.0000 × 0.5891 × 0.9537` | **`1.0000 × 0.6706 × 0.9591`** | `Δ = [0.0000, 0.0815, 0.0054]` |
| Origin / Grounding | `Z_min = 0.0` | **`(0, 0, 0)`, `Z_min = 0.0` (all 3 webbed feet grounded)** | Exact |
| File Size | — | **2,188,492 bytes (~2.09 MB)** | Full 4×1K PBR |

### Key Iconic Features
- **Consolidated OPAQUE Swirling Water Stream:** Replaces the separate translucent `tide_reeler_shell` mesh with a continuous watertight sculpted water ribbon anchored inside the seashell reel mouth, spiralling dynamically around the fishing-net torso, gripped through the raised left fist, and curling overhead into a frothy breaking ocean-wave crest (`roughness 0.08–0.34`, helical ripple normals, subtle luminous aqua-cyan `emissive`).
- **Five Clustered Googly Eyes & Jovial Toothy Grin:** Five asymmetrically clustered glossy creamy-white eyeballs with crisp dark round pupils & catchlights nestled in wet sea-teal brow sockets above a wide upturned coral-pink smile lined with 7 cute ivory conical teeth.
- **Wet Amphibious Skin & Knotted Fishing-Net Vest:** Plump deep-teal pebbled toad torso wrapped in a crisp diamond-lattice knotted hemp fishing-net vest baked into albedo, roughness contrast (`0.38` wet skin vs `0.86` matte rope), ambient occlusion, and normal relief.
- **Striped Scallop-Shell Reel, Bronze Crank & Sea-Float Necklace:** Giant fluted pearlescent cream-and-mauve seashell spool slung on a dark leather cross-body strap, turned via a weathered brushed-bronze Z-crank (`metallic 0.86`) gripped by the wide-arched right fist, topped with 5 pitted limestone float beads around the collar.
- **Grounded Three-Legged Amphibious Stance:** Three sturdy muscular legs with 3 splayed webbed toes each resting cleanly flat on `Z = 0.0` as `1` connected contact assembly.

## Zero-Defect Preflight Verification (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs tide_reeler.glb`: **EXIT 0**
- `neon_preflight.py tide_reeler.glb --model tide_reeler --expected-assemblies 1`: **`all_passed: true`**
  - Root node name: `tide_reeler`, `extras`: `{"model": "tide_reeler", "study": "neon-vendor-sculpts", "expected_assemblies": 1, "replaces_transparent_shell": true, "replaces_shell_id": "tide_reeler_shell"}`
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
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tide_reeler/build_tide_reeler.py
```

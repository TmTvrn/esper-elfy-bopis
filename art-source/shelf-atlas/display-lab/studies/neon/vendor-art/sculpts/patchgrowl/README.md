# Patchgrowl (`patchgrowl`) — Neon Vendor Replacement Sculpt

- **Model ID:** `patchgrowl`
- **Display Name:** Patchgrowl
- **Gallery Source:** `#48` (`existing`, **Soft Studio**, up to `1.931 m` hero centerpiece)
- **Concept:** *"A button eye and zippered grin join plaid and polka dots"*
- **Study:** `neon-vendor-sculpts`
- **Builder Script:** [`build_patchgrowl.py`](./build_patchgrowl.py)

## Deliverables

| File | Description |
|---|---|
| `patchgrowl.glb` | Clean, low-poly, watertight, OPAQUE glTF 2.0 sculpt (`3,320` tris, 1 material `M_Patchgrowl`, 4×1024×1024 embedded PNGs) |
| `textures/` | Standalone 1024×1024 PBR PNGs (`patchgrowl_albedo.png`, `patchgrowl_orm.png`, `patchgrowl_normal.png`, `patchgrowl_emissive.png`) |
| `build_patchgrowl.py` | Reproducible Blender 5.3 `bpy` geometry builder, procedural patchwork PBR painter, preflight runner, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale QA sheet (`Gallery Ref \| Matched 3/4 \| Front \| Side/Back 3/4 \| BOPIS Cart 2.0m`) |
| `metrics.json` | Re-imported GLB metrics, shell summary, and comparison against the original `collectibles.glb` `patchgrowl` node |
| `preflight.json` | Full 12-gate `neon_preflight.py` zero-defect audit output (`all_passed: true`) |

## Sculpt & Material Summary

- **Silhouette & Footprint Match:** Normalized to `origin (0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF). Dimensions `[0.9574 × 0.6538 × 1.0000]` closely match the original `collectibles.glb` shelf footprint `[0.9558 × 0.6201 × 1.0000]`.
- **Key Features:**
  - Plump super-ellipsoid pillow plush torso with full 360° patchwork: mustard-gold felt, bias-cut crimson/charcoal/gold tartan plaid, turquoise-teal cream-polka-dot belly, plum-purple felt with embroidered mustard starburst, and burnt-orange ribbed corduroy joined by chunky cream blanket stitches along every seam.
  - Two perky bi-color (purple + mustard) plush cat-ears with whip-stitched edges and four stubby flat-grounded patchwork legs with stitched ankle cuffs.
  - Sculpted 3D dished glossy red 4-hole Bakelite button eye (`-X`) stitched with crossed cream yarn `X`-thread, paired with a chunky 3D embroidered dark espresso `X`-eye (`+X`) seated into the tartan plaid.
  - Wide cheeky metallic zippered grin: curved antique-brass interlocking upper/lower zipper rails framing a recessed burgundy felt mouth cavern, 7 chunky cream-felt sawtooth teeth, and a 3D metallic brass slider + collar + dangling trapezoid pull-tab.
  - Fluffy white cotton batting stuffing puff bursting from the right-flank seam.
- **PBR Material Contrast (`M_Patchgrowl`, `OPAQUE`):** Ultra-matte fuzzy wool felt, corduroy, yarn, and cotton batting (`roughness 0.82–0.96`, `metallic 0.0`) contrasted against glossy red resin button (`roughness 0.16`) and true metallic antique-brass zipper hardware (`metallic 0.88–0.93`, `roughness 0.20–0.34`).

## Validation & Metrics

| Metric | Value | Status |
|---|---|---|
| Triangles | `3,320` (budget `2,200–3,800`; **`-12.79%`** raw reduction vs `3,807` broken vertex-color tris in `collectibles.glb`) | PASS |
| Root Node & Extras | `name == "patchgrowl"`, `extras == {"model": "patchgrowl", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` | PASS |
| Scene Graph & Alpha | `1 scene`, `1 node`, `1 mesh`, `1 material`, `alphaMode == OPAQUE`, identity transform | PASS |
| Normals | `0` opposing mean, `0` opposing corner (`min_dot_corner = 0.5921`), `0` degenerate faces | PASS |
| Welded Topology (`1e-5`) | `0` non-manifold edges, `0` boundary edges, `0` inverted shells (`32` watertight shells) | PASS |
| Self-Intersections | `0` non-adjacent, `0` shared-vertex same-shell crossings | PASS |
| Contact Assemblies | `1` (`expected_assemblies: 1`) | PASS |
| UVs | `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles | PASS |
| `tools/check-sculpt.mjs` | Exit `0` | PASS |
| `neon_preflight.py` | **12 / 12 PASS** (`all_passed: true`) | PASS |

## Rebuild

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/patchgrowl/build_patchgrowl.py
```

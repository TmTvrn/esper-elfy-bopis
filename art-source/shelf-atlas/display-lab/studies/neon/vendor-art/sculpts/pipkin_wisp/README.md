# Pipkin Wisp (`pipkin_wisp`)

- **Gallery Source:** `#42` (`casting/refs/pipkin_wisp.jpg`)
- **Department:** Theater (`scenery/collectibles.glb`, 6 pickable placements up to `1.327 m`)
- **Study:** `neon-vendor-sculpts`
- **Builder:** `build_pipkin_wisp.py` (deterministic Blender 5.3 `bpy` procedural sculpt + 4×1K PBR painter + Cycles proof sheet)

## Deliverables

| File | Description |
| :--- | :--- |
| `pipkin_wisp.glb` | Final low-poly OPAQUE PBR glTF 2.0 binary (`1,852` tris, `1` material `M_PipkinWisp`, `4×1024×1024` embedded PNGs) |
| `build_pipkin_wisp.py` | Reproducible end-to-end build, texture painting, GLB export, preflight, and proof-sheet script |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref \| Matched 3/4 \| Front \| Turned Side/Back \| BOPIS Cart 2.0m) |
| `metrics.json` | Reimported-GLB metrics, bounding-box comparison vs `collectibles.glb`, and per-shell summary |
| `preflight.json` | 12/12 zero-defect `neon_preflight.py` audit report (`all_passed: true`) |
| `textures/` | `pipkin_wisp_albedo.png`, `pipkin_wisp_orm.png`, `pipkin_wisp_normal.png`, `pipkin_wisp_emissive.png` (1024×1024 PNGs) |

## Technical Metrics & Comparison vs `collectibles.glb`

| Metric | Original `collectibles.glb` (`pipkin_wisp`) | New `pipkin_wisp.glb` | Delta / Status |
| :--- | ---: | ---: | :--- |
| Triangles | `2,086` | `1,852` | **`-11.22%`** (target `1,800–3,200`) |
| Raw / Welded Vertices | — | `3,458` / `940` | Watertight manifold (`NM=0, B=0, inv=0`) |
| Dimensions (Blender XYZ) | `0.7397 × 0.5721 × 1.0000` | `0.7980 × 0.5522 × 1.0000` | Matches shelf pose & silhouette |
| Root Node & Extras | `pipkin_wisp` | `pipkin_wisp` (`model: pipkin_wisp`, `study: neon-vendor-sculpts`, `expected_assemblies: 1`) | Exact match |
| Materials & Alpha Mode | Vertex-color (checkerboard stripes) | `1` OPAQUE PBR (`M_PipkinWisp`) | `OPAQUE` only |
| Normals (Opposing / Degen) | — | `0 / 0 / 0` (`min_dot_mean = 0.935`, `min_dot_corner = 0.793`) | PASS |
| Same-Shell Crossings | — | `0 non-adj / 0 shared-1v` | PASS |
| Contact Assemblies | — | `1` (expected `1`, grounded cleanly at `Z_min == 0.0`) | PASS |
| UV Cleanliness | — | `0` overlaps, `0` OOB, `0` zero-area | PASS |

## Material & Visual Craft Notes

- **Faceted Ice-Cyan Crystal Body & Curling Flame Hook:** 12-faceted beveled crystal diamond-teardrop silhouette tapering to a grounded crystal point at `Z_min == 0.0`, crowned by a chunky curling flame-wisp hook tendril sweeping up-right (`+X`) and curving inward, with two chunky faceted crystal diamond-nubbin arms.
- **Helical Cobalt Energy Stripes & Wisp Glow:** Crisp, clean 360° swirling periwinkle-cobalt energy ribbons over luminous frosted sky-aqua crystal (`roughness 0.16–0.34`), eliminating the vertex-color triangle jaggedness of the packed original, paired with balanced wisp `emissive` glow (`0.65` strength) that preserves crisp crystal-facet shading in both Color and Rec.709 Grayscale.
- **Expressive Impish Face:** Sculpted slanted wedge-shaped midnight-indigo eyes (`roughness 0.07`) with glowing royal-violet lower irises and large bright white emissive sparkles, paired with a cheeky dark smirk and grounded 3D white snaggletooth fang.

## Validation Commands

```bash
node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/pipkin_wisp/pipkin_wisp.glb
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/pipkin_wisp/pipkin_wisp.glb \
  --model pipkin_wisp --expected-assemblies 1
```

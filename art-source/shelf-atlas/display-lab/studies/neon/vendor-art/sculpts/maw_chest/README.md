# Maw Chest / Trunkle (`maw_chest`)

- **Gallery Source:** `#31` (`casting/refs/maw_chest.jpg`)
- **Department:** Puzzle Palace (`scenery/collectibles.glb`, 4 inspectable placements up to `1.795 m`)
- **Lore / Silhouette Cue:** *"A glowing purple interior makes the brass latches look like teeth"*
- **Study:** `neon-vendor-sculpts`
- **Builder:** `build_maw_chest.py` (deterministic Blender 5.3 `bpy` procedural sculpt + 4×1K PBR painter + Cycles proof sheet)

## Deliverables

| File | Description |
| :--- | :--- |
| `maw_chest.glb` | Final low-poly OPAQUE PBR glTF 2.0 binary (`2,446` tris, `1` material `M_MawChest`, `4×1024×1024` embedded PNGs) |
| `build_maw_chest.py` | Reproducible end-to-end build, texture painting, GLB export, preflight, and proof-sheet script |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref \| Matched 3/4 \| Front \| Turned Side/Back \| BOPIS Cart 2.0m) |
| `metrics.json` | Reimported-GLB metrics, bounding-box comparison vs `collectibles.glb`, and per-shell summary |
| `preflight.json` | 12/12 zero-defect `neon_preflight.py` audit report (`all_passed: true`) |
| `textures/` | `maw_chest_albedo.png`, `maw_chest_orm.png`, `maw_chest_normal.png`, `maw_chest_emissive.png` (1024×1024 PNGs) |

## Technical Metrics & Comparison vs `collectibles.glb`

| Metric | Original `collectibles.glb` (`maw_chest`) | New `maw_chest.glb` | Delta / Status |
| :--- | ---: | ---: | :--- |
| Triangles | `4,079` | `2,446` | **`-40.03%`** (target `2,200–3,800`) |
| Raw / Welded Vertices | — | `3,132` / `1,363` | Watertight manifold (`NM=0, B=0, inv=0`) |
| Dimensions (Blender XYZ) | `1.0000 × 0.7445 × 0.8449` | `1.0000 × 0.7445 × 0.9692` | Exact X×Y shelf footprint match (`0.00%` drift) |
| Root Node & Extras | `maw_chest` | `maw_chest` (`model: maw_chest`, `study: neon-vendor-sculpts`, `expected_assemblies: 1`) | Exact match |
| Materials & Alpha Mode | Vertex-color (dark interior, broken feet) | `1` OPAQUE PBR (`M_MawChest`) | `OPAQUE` only |
| Normals (Opposing / Degen) | — | `0 / 0 / 0` (`min_dot_mean = 0.954`, `min_dot_corner = 0.729`) | PASS |
| Same-Shell Crossings | — | `0 non-adj / 0 shared-1v` | PASS |
| Contact Assemblies | — | `1` (expected `1`, linked via rear brass hinges) | PASS |
| UV Cleanliness | — | `0` overlaps, `0` OOB, `0` zero-area | PASS |

## Material & Visual Craft Notes

- **Hollow Glowing Purple Maw Interior:** Both the tapered lower chest box and the hinged barrel-vault lid (`28°` open) are true watertight thick-walled hollow shells lined with luminous violet-purple arcane energy (`emissive` royal-indigo throat to glowing magenta-violet rim) so the open mouth radiates unmistakably even under shelf canopy shadows.
- **Aged Crimson Timber & Weathered Antique Brass:** Deep oxblood-crimson vertical plank staves with crisp plank-seam AO/normal grooves (`roughness 0.56–0.90`, `metallic 0.0`) framed by riveted antique bronze-brass rim bands, corner brackets, 5 arching vault straps, heavy rear hinges, chunky grounded brass-shod legs, and **15 faceted tooth-like pointed brass latch-clasps** (7 lower + 8 upper fangs; `metallic 0.66–0.88`, `roughness 0.26–0.52`).
- **Blazing Fiery Porthole Eyes:** Two riveted circular brass porthole bezels mounted prominently on the steep front brow of the lid, framing glossy domed lenses (`roughness 0.09`) with emissive magenta → fiery orange → golden-white hot cores facing directly toward the shopper.

## Validation Commands

```bash
node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/maw_chest/maw_chest.glb
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/maw_chest/maw_chest.glb \
  --model maw_chest --expected-assemblies 1
```

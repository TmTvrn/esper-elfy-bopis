# Flask Imp / Vesselwraith (`flask_imp`)

- **Gallery Source:** `#15` (`casting/refs/flask_imp.jpg`)
- **Scale Tier:** `mini`
- **Department:** Gloop Lab
- **Lore / Silhouette Cue:** *"A crooked cork tops a round bottle belly full of green liquid"*
- **Study:** `neon-vendor-sculpts`
- **Builder:** `build_flask_imp.py` (deterministic Blender 5.3 `bpy` procedural sculpt + 4×1K PBR painter + Cycles proof sheet)

## Deliverables

| File | Description |
| :--- | :--- |
| `flask_imp.glb` | Final low-poly OPAQUE PBR glTF 2.0 binary (`3,348` tris, `1` material `M_FlaskImp`, `4×1024×1024` embedded PNGs) |
| `build_flask_imp.py` | Reproducible end-to-end build, texture painting, GLB export, preflight, and proof-sheet script |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref \| Matched 3/4 \| Front \| Turned Side/Back \| BOPIS Cart 2.0m) |
| `metrics.json` | Reimported-GLB metrics, bounding-box comparison vs `station.glb`, and per-shell summary |
| `preflight.json` | 12/12 zero-defect `neon_preflight.py` audit report (`all_passed: true`) |
| `textures/` | `flask_imp_albedo.png`, `flask_imp_orm.png`, `flask_imp_normal.png`, `flask_imp_emissive.png` (1024×1024 PNGs) |

## Technical Metrics & Comparison vs `station.glb`

| Metric | Original `station.glb` (`flask_imp`) | New `flask_imp.glb` | Delta / Status |
| :--- | ---: | ---: | :--- |
| Triangles | `6,530` | `3,348` | **`-48.73%`** (target `1,800–3,400`) |
| Raw / Welded Vertices | `6,893` / — | `2,628` / `1,784` | Watertight manifold (`NM=0, B=0, inv=0`) |
| Dimensions (Blender XYZ) | `0.6934 × 0.5303 × 1.0000` | `0.7049 × 0.6073 × 1.0000` | Matches shelf pose & width (`+1.7%` X) |
| Root Node & Extras | `flask_imp` | `flask_imp` (`model: flask_imp`, `study: neon-vendor-sculpts`, `expected_assemblies: 1`) | Exact match |
| Materials & Alpha Mode | Vertex-color (`glass: false`, missing glass belly) | `1` OPAQUE PBR (`M_FlaskImp`) | `OPAQUE` only |
| Normals (Opposing / Degen) | — | `0 / 0 / 0` (`min_dot_mean = 0.825`) | PASS |
| Same-Shell Crossings | — | `0 non-adj / 0 shared-1v` | PASS |
| Contact Assemblies | — | `1` (expected `1`) | PASS |
| UV Cleanliness | — | `0` overlaps, `0` OOB, `0` zero-area | PASS |

## Material & Visual Craft Notes

- **Simulated Translucent Glass Belly (OPAQUE PBR):** Upper smoky translucent-look glass (`roughness 0.08–0.14`) with painted hunched internal torso silhouette and curved studio-window specular reflections; undulating glowing chartreuse liquid meniscus at ~54% fill; deep emerald-to-lime lower potion with 68 varied rising bubbles and controlled internal `emissive` glow (`0.65` strength) preserving full 3D spherical shading and Rec.709 grayscale depth.
- **Crooked Porous Cork Stopper:** Flanged bottle cork tilted jauntily (`-20° X, -12° Y`) atop the brass bottle mouth with porous pitted cellular cork normal map and dry matte roughness (`0.86–0.96`).
- **Character Fidelity:** Asymmetric bulging sage-green bug eyes with catchlights, furrowed brow hood, wrinkled amber-ochre goblin face, fleshy drooping pink tongue, diagonal riveted antique brass neck collar (`metallic 0.88`), horizontal riveted brass waist band, glossy oxblood-burgundy ceramic bowl base with brass bottom drain finial, wiry arms with clasped steepled fingers, brass hip sockets, and grounded 4-toed webbed clawed feet (`Z_min == 0.0`).

## Validation Commands

```bash
node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/flask_imp/flask_imp.glb
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/flask_imp/flask_imp.glb \
  --model flask_imp --expected-assemblies 1
```

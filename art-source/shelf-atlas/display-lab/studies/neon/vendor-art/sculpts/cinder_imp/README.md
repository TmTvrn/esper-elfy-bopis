# Cinder Imp / Rook Emberfang (`cinder_imp`) — Low-Poly OPAQUE PBR Replacement Sculpt

- **Gallery Source:** `#65` (**Rook Emberfang**, Forge)
- **Source Reference:** [`cinder_imp.jpg`](../../../../casting/refs/cinder_imp.jpg) & `scenery/station.glb` (`cinder_imp` node, `7,934` packed tris, `0.8945 × 0.6488 × 1.0000`)
- **Material:** Single OPAQUE PBR material (`M_CinderImp`) with 4 packed `1024×1024` PNG textures (`albedo`, `orm`, `normal`, `emissive`) featuring generous UV gutters and 7px texture dilation (zero seam bleed)
- **GLB Contract:** Root node `"cinder_imp"`, `extras: {"model": "cinder_imp", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, 1 scene, 1 node, 1 mesh, identity transform, `alphaMode == OPAQUE`, origin `(0, 0, 0)`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)

## Final Metrics (Re-imported GLB)

| Metric | Value | Comparison vs `station.glb` |
| --- | ---: | --- |
| Triangles | **`2,462`** | **`-68.97%`** vs `7,934` packed tris |
| Raw glTF Vertices | `3,507` | — |
| Welded `1e-5` Vertices / Shells | `1,351` / `60` | Watertight (`NM = 0`, `B = 0`, `inverted = 0`) |
| Dimensions (`W × D × H`, Blender) | `0.9461 × 0.4176 × 1.0000` | Matches `0.8945 × 0.6488 × 1.0000` stance |
| Normals | `0` opposing, `0` degenerate | `min_dot_mean = 0.7508`, `min_dot_corner = 0.3856` |
| Self-Intersections | `0` non-adjacent, `0` shared-1v | Clean |
| Contact Assemblies | `1` (expected `1`) | Single connected grounded contact assembly |
| UV Health | `0` overlaps, `0` OOB, `0` zero-area | Deterministic 1K atlas with 7px gutter dilation |
| File Size | `2,091,416` bytes (~1.99 MiB) | Includes 4 packed `1024×1024` PNGs |
| `check-sculpt.mjs` | **PASS** (exit `0`) | — |
| `neon_preflight.py` | **12 / 12 PASS** | `all_passed: true` |

## Sculpt & PBR Highlights

- **Expressive Imp Skull, Crest Horns & Wicked Grin:** Sculpted angular ash-bone head with brow/cheek contours, 2 swept pointed imp ears, 3 sweeping charcoal-tipped crest horns, slanted blazing golden-amber feline eyes (`emissive`) with dark rims and vertical slit pupils, and a crisp wide serrated fang grin.
- **Charred Volcanic Forearms & 3 Blazing Crescent Flame Blades:** Matte charcoal-soot forearms and clawed hands laced with glowing molten orange-amber fissure veins (`emissive`), outstretched right claw hand (`-X`) erupting into 3 sculpted sweeping crescent fire blades (`albedo + emissive`), and raised left hand (`+X`) in the signature upright two-finger martial gesture.
- **Crimson High-Collar Vest, Emerald Clasp & Twin Sash Tails:** Flared upturned crimson martial collar and open-front sleeveless vest secured by a gleaming faceted emerald-jade brooch clasp (`roughness ~0.10`), wrapped crimson waist obi, loincloth flaps, and two billowing watertight crimson sash tails sweeping left (`-X`).
- **Dynamic Digitigrade Lunge Stance:** Stretched right leg (`-X`) and sharply bent left leg (`+X`) wrapped with 4 crisp black thigh bands, both terminating in chunky 3-toed dark-soot feet with curved bone-ivory claws grounded cleanly on `Z = 0.0`.

## Deliverables

- `cinder_imp.glb` — Final validated low-poly OPAQUE PBR glTF 2.0 binary
- `build_cinder_imp.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter (7px dilation), preflight validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale visual QA sheet (Gallery Ref, Matched 3/4, Front, Side/Back 3/4, BOPIS Cart 2.0m Original vs New)
- `metrics.json` — Re-imported GLB geometry, topology, and comparison metrics
- `preflight.json` — Full 12-gate `neon_preflight.py` verification report
- `textures/` — `cinder_imp_albedo.png`, `cinder_imp_orm.png`, `cinder_imp_normal.png`, `cinder_imp_emissive.png`

# Palm Sentinel / Palmscope (`palm_sentinel`) — Low-Poly OPAQUE PBR Replacement Sculpt

- **Gallery Source:** `#33` (**Palmscope**, Robot Commander — *"A giant open palm brings its bright amber lens to the front of a box"*)
- **Source Reference:** [`palm_sentinel.jpg`](../../../../casting/refs/palm_sentinel.jpg) & `scenery/loop.glb` (`palm_sentinel` node, `2,628` packed tris, `0.9544 × 0.5531 × 1.0000`)
- **Material:** Single OPAQUE PBR material (`M_PalmSentinel`) with 4 packed `1024×1024` PNG textures (`albedo`, `orm`, `normal`, `emissive`)
- **GLB Contract:** Root node `"palm_sentinel"`, `extras: {"model": "palm_sentinel", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, 1 scene, 1 node, 1 mesh, identity transform, `alphaMode == OPAQUE`, origin `(0, 0, 0)`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)

## Final Metrics (Re-imported GLB)

| Metric | Value | Comparison vs `loop.glb` |
| --- | ---: | --- |
| Triangles | **`2,212`** | **`-15.83%`** vs `2,628` packed tris |
| Raw glTF Vertices | `3,763` | — |
| Welded `1e-5` Vertices / Shells | `1,248` / `71` | Watertight (`NM = 0`, `B = 0`, `inverted = 0`) |
| Dimensions (`W × D × H`, Blender) | `0.9311 × 0.5136 × 1.0000` | Matches `0.9544 × 0.5531 × 1.0000` footprint |
| Normals | `0` opposing, `0` degenerate | `min_dot_mean = 0.9884`, `min_dot_corner = 0.9602` |
| Self-Intersections | `0` non-adjacent, `0` shared-1v | Clean |
| Contact Assemblies | `1` (expected `1`) | Single connected grounded contact assembly |
| UV Health | `0` overlaps, `0` OOB, `0` zero-area | Deterministic non-overlapping 1K atlas |
| File Size | `1,914,552` bytes (~1.83 MiB) | Includes 4 packed `1024×1024` PNGs |
| `check-sculpt.mjs` | **PASS** (exit `0`) | — |
| `neon_preflight.py` | **12 / 12 PASS** | `all_passed: true` |

## Sculpt & PBR Highlights

- **Giant Raised Open Palm & Jewel-Amber Optical Lens:** Thick chamfered octagonal weathered sandstone housing with a recessed dark verdigris-patina inner bezel cradling a gleaming `20×7` cabochon amber lens dome painted with subtle mosaic-faceted optical cells (`roughness ~0.08–0.18`, controlled warm amber emissive glow retaining rich spherical tonal gradation in Rec.709 grayscale), topped by 4 monumental splayed articulated mechanical fingers with dark verdigris knuckle collars and patinated tips.
- **Lowered Right Open Palm & Articulated Curled Fingers:** Chunky striped octagonal gauntlet cuff and recessed octagonal palm housing a matching `14×6` glowing amber lens with 4 articulated downward-curled mechanical fingers.
- **Pyramidal Hooded Helm & Recessed Visor Eyes:** Crisp 4-sided faceted pyramidal hood split into weathered verdigris-teal (left slope) and sandstone-bronze (right slope) over a dark shadowed visor housing two angled glowing amber trapezoidal eyes.
- **Weathered Armor & 2-Tier Hinged Cape:** V-shaped chest gorget with sandstone tabards, layered upper-back mantle, angular pentagonal waist tassets, dynamic stance legs with chunky cuffs and spire boot grounded cleanly at `Z = 0.0`, and a sweeping 2-tier hinged armor-slat cape fanning diagonally behind the giant palm.

## Deliverables

- `palm_sentinel.glb` — Final validated low-poly OPAQUE PBR glTF 2.0 binary
- `build_palm_sentinel.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter, preflight validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale visual QA sheet (Gallery Ref, Matched 3/4, Front, Side/Back 3/4, BOPIS Cart 2.0m Original vs New)
- `metrics.json` — Re-imported GLB geometry, topology, and comparison metrics
- `preflight.json` — Full 12-gate `neon_preflight.py` verification report
- `textures/` — `palm_sentinel_albedo.png`, `palm_sentinel_orm.png`, `palm_sentinel_normal.png`, `palm_sentinel_emissive.png`

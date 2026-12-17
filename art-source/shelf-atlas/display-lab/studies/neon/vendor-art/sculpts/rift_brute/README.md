# Brand Harrow (`rift_brute`) — Low-Poly OPAQUE PBR Sculpt

- **Gallery Source:** `#67` — **Brand Harrow** (*Heroes / Hero Hall • Champions*)
- **Prompt / Concept:** *"A single oversized crimson claw sets off a slate-blue body"*
- **Original Pack Source:** `art-source/shelf-atlas/display-lab/scenery/loop.glb` (`2` placements up to `0.873 m`)
- **Replacement Triangles:** **`3,328` tris** (**`-66.72%`** vs `10,000` raw tris in `loop.glb`)
- **Material & Textures:** `1` OPAQUE PBR material (`M_RiftBrute`), `4 × 1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`) packed into `rift_brute.glb` and saved under `textures/`
- **GLB Contract:** Root node `"rift_brute"`, `extras: {"model": "rift_brute", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` material, identity transform, `alphaMode == OPAQUE`, origin `(0, 0, 0)`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)

## Metrics & Preflight Summary

| Metric | Original (`loop.glb`) | New Sculpt (`rift_brute.glb`) |
| --- | ---: | ---: |
| Triangles | `10,000` | **`3,328`** (`-66.72%`) |
| Welded Vertices | `5,267` | **`1,786`** |
| Welded Non-Manifold Edges | `338` | **`0`** |
| Welded Boundary Edges | `338` | **`0`** |
| Inverted Shells / Opposing Normals | `33.67%` inward | **`0` / `0`** (`min_dot_mean = 0.8026`) |
| Same-Shell Crossings | — | **`0`** |
| Contact Assemblies | `74` (`66` detached) | **`1`** (connected, grounded `Z = 0.0`) |
| UV Overlaps / OOB / Zero-Area | `0` UV layers (`COLOR_0` only) | **`0` / `0` / `0`** (`66` disjoint islands) |
| Dimensions (`X × Y × Z` Blender) | `1.000 × 0.654 × 0.980` | **`0.967 × 0.584 × 1.000`** |
| GLB Size | — | **`1.62 MiB`** (`1,697,588` bytes) |
| `tools/check-sculpt.mjs` | — | **EXIT 0 (PASS)** |
| `neon_preflight.py` (12 Gates) | — | **12 / 12 PASS (`all_passed: true`)** |

## Visual & Design Highlights

1. **Hunched Muscular Slate-Blue Torso & Towering Dorsal Ridge Spikes:** Broad V-tapered slate-blue torso backed by a towering muscular hump crowned with `9` faceted dorsal spikes (`5` top crest + `4` upper-back spine fins) and glowing molten-crimson energy fissures creeping across the `+X` chest.
2. **Expressive Grimacing Demon Head:** Tilted menacingly toward `-X` with a deep furrowed V-brow, asymmetric glowing crimson eyes (wide blazing red viewer's-left eye with pinpoint dark pupil; fierce narrowed glowing red viewer's-right slit), `11` bold interlocking sculpted bone-white fangs, two short broken ivory-bone horns, and a dark strap ring + rectangular brushed-steel dog-tag hanging beside his cheek.
3. **Viewer's-Left Arm (`-X`):** Normal-sized muscular slate-blue arm split cleanly at the elbow (`arm_l_upper` + `arm_l_fore`), accented with `3` gleaming tarnished antique-bronze forearm cuff bands and `4` slender bone-tipped clawed fingers clutching his cheek.
4. **Hero Oversized Crimson Rift Arm & Giant 4-Clawed Crystal Hand (`+X`):** Hulking dark slate-obsidian shoulder, bicep, and forearm spider-webbed with sharp glowing crimson Voronoi rift fissures transitioning into a faceted deep blood-ruby crystal hand with `4` massive hooked scythe claws blazing along every crystal ridge and tip.
5. **Tattered Ochre Loincloth & Predatory Stance:** Sculpted waist wrap with `6` overlapping jagged V-cut weathered sand-linen cloth panels flaring over crouched muscular slate-blue legs (with a crimson rift streak on the right thigh) grounded flush on `Z = 0.0` via broad 3-clawed bone-tipped feet.

## Deliverables

- `rift_brute.glb` — Production-ready OPAQUE PBR glTF 2.0 binary
- `build_rift_brute.py` — Deterministic Blender 5.3 `bpy` generator, PBR texture painter, validator, and Cycles proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale comparison (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Re-imported GLB geometry, topology, UV, and comparison metrics
- `preflight.json` — Full `neon_preflight.py` 12/12 zero-defect verification report
- `textures/` — `rift_brute_albedo.png`, `rift_brute_orm.png`, `rift_brute_normal.png`, `rift_brute_emissive.png` (`1024×1024`)

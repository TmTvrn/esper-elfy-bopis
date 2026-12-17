# Groundkeep (`porthole_golem`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `porthole_golem`
- **Display Name:** Groundkeep (Gallery Source `#30`, Existing — *Abyss Club*, `2` placements up to `1.446 m`)
- **Roster Design Note:** *"Two eyestalks and round green windows echo the little submarine."*
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/porthole_golem/`

## Deliverables

| File | Description |
| --- | --- |
| `porthole_golem.glb` | Production low-poly glTF 2.0 binary (`2,256` tris, `1` OPAQUE PBR material `M_PortholeGolem`, `4×1024×1024` embedded PNGs, `2,599,328` bytes) |
| `build_porthole_golem.py` | Deterministic Blender 5.3 `bpy` sculpt builder, bespoke 4×1K PBR weathered-hull/brass/aquatic-lens texture painter, preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `collectibles.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`porthole_golem_albedo.png`, `porthole_golem_orm.png`, `porthole_golem_normal.png`, `porthole_golem_emissive.png`) |

## Key Metrics & Comparison vs Original (`collectibles.glb`)

| Metric | Original (`collectibles.glb`) | New Replacement (`porthole_golem.glb`) |
| --- | ---: | ---: |
| **Triangles** | `3,685` | **`2,256`** (`-38.78%`) |
| **Raw Vertices** | `3,883` | **`4,167`** (`1,238` welded @ `1e-5`, crisp flat-shaded facets) |
| **Dimensions (Blender X × Y × Z)** | `0.8235 × 0.8858 × 1.0000` | **`0.8495 × 0.7711 × 1.0000`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, facing `-Y` | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs) | **`1` OPAQUE PBR (`M_PortholeGolem`)**, `4×1024×1024` packed PNGs |
| **Welded Non-Manifold / Boundary Edges** | `919` / `919` (`3,801` raw) | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | `20.11%` inward normals | **`0` / `0`** (`min_dot_mean = 0.8804`, `min_dot_corner = 0.6213`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | `39` components (`2` floating fragments, detached rear boot!) | **`1` single watertight assembly** (`61` cleanly interlocked shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Material Highlights

1. **Weathered Submarine-Stone & Mossy Armor Silhouette:** Heavy faceted barrel hull torso with mottled weathered limestone & barnacle-speckled stonework, arched mossy-ribbed submarine turtle carapace on the upper back, mossy-olive shoulder pauldrons, heavy utility belt with 4 chunky hip/front/back pouches, and grounded striding blocky boots (completely repairing the original's detached floating rear boot!).
2. **Three Riveted Antique-Brass Submarine Portholes (100% OPAQUE PBR):** Large hero center porthole (`8` 3D brass rivet studs) flanked by two side portholes (`5` studs each), fitted with smooth metallic weathered-brass bezels (`metallic = 0.58`) and ultra-glossy painted aquatic emerald-olive dome lenses (`roughness = 0.09`) with subtle glowing abyssal depth and curved glass catchlights via `emissive`.
3. **Expressive Diving-Helmet Snout & Dual Eyestalks:** Bold beveled diving-helmet snout with recessed 7-slot dark iron ventilation grille, crowned by two asymmetric mossy eyestalks (taller left eyestalk reaching `Z = 1.00`) topped with faceted hooded eye-pods, glowing chartreuse eyes, and deadpan sideways-glancing dark pupils.
4. **Asymmetric Dredge-Rake Claw Arm:** Compact right stone hand (`-X`) balanced against the massive flared left dredge arm (`+X`) wielding 5 blazing neon chartreuse-lime glowing rake prongs.

## Validation Summary (12/12 Zero-Defect PASS)

- `node tools/check-sculpt.mjs porthole_golem.glb` -> **exit `0`** (`2,256` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py porthole_golem.glb --model porthole_golem --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates (`check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`).

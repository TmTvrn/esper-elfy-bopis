# Brood and Bairn (`horned_hulk`) — Neon Vendor-Art Low-Poly Sculpt

- **Display Name:** Brood and Bairn
- **Engine Node ID:** `horned_hulk`
- **Gallery Source:** `#43` (Heroes · `scenery/loop.glb`, up to `0.529 m`)
- **Triangle Optimization:** **`3,200` tris** vs `10,426` raw Gallery tris (**`-69.31%` reduction**) / `10,096` packed `loop.glb` tris (**`-68.30%` reduction**) — retiring the final `10k+` raw-tri heavyweight in Gallery `1–120`!
- **Material & UV Hygiene:** **1 OPAQUE PBR material** (`M_HornedHulk`), `4 × 1024×1024` PNG textures with **`6 px` UV gutter dilation** and `>= 14 px` inter-material zone spacing (zero cross-material seam bleed). Note: `loop.glb` had no paired `_shell` glass node for `horned_hulk`.

## Visual Fidelity & Dual-Figure Material Separation (`horned_hulk.jpg`)
1. **Brood — Four-Armed Shaggy Golden-Ochre Horned Titan:**
   - Massive hunched golden-amber shaggy fur body (`roughness = 0.86`, directional fur-strand normal map) with pale cream tribal war-paint chevrons on brow and shoulders.
   - Fierce beast face featuring **4 glowing cyan-teal slit eyes** (2 stacked pairs), vertical ribbed dark maw, 2 thick curved ivory lower tusks, and **2 colossal spiraling ribbed pale-ivory ram horns** cleanly framing both sides of the head (fixing the raw `loop.glb` clipped left horn).
   - Crossed weathered dark-chocolate leather chest harness meeting at 2 heavy forged dark-iron chest rings (`metallic = 0.86`), leather waist trophy belt hung with 5 ivory bone fangs, and studded leather wrist bracers on both planted front forearms.
   - True 3D quadruped/four-armed stance: 2 colossal front knuckle-arms planted wide on `Z = 0.0`, 2 muscular upper back-arms reaching menacingly outward left (`-X`) and right (`+X`), and 2 sturdy hind legs planted behind on `Z = 0.0` — armed with `20` sculpted curved dark-steel claws (`roughness = 0.26`).
2. **Bairn — Glossy Iridescent Teal Cyclops Symbiote Rider (Perched on Brood's `+X` Shoulder):**
   - Sleek wet-chitin iridescent teal-turquoise body (`roughness = 0.08–0.20`) contrasting sharply against Brood's matte shaggy golden fur.
   - Dramatic swept webbed dorsal fin-crest, **HUGE luminous acid-yellow/chartreuse single cyclops eye** (`emissive` glow + razor-sharp vertical black slit pupil), 3 sinuous teal tentacles gripping Brood's shoulder harness & cheek collar, and a commanding slender arm pointing straight out right (`+X`).

## Zero-Defect Preflight & Contract Verification (`12 / 12 PASS`)

| Gate | Result | Metric |
| --- | --- | --- |
| `check_sculpt` (`tools/check-sculpt.mjs`) | **PASS** | Exit `0`, `3,200` tris, `2,991` raw verts, 4 embedded `1024×1024` PNGs |
| `exact_root_node_name` | **PASS** | `"horned_hulk"` |
| `exact_extras_model` | **PASS** | `{"model": "horned_hulk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` |
| `opaque_only` | **PASS** | `["OPAQUE"]` (`M_HornedHulk`) |
| `clean_scene_graph` | **PASS** | `1` scene / `1` node / `1` mesh / `1` primitive / identity transform |
| `z_min_zero` | **PASS** | `Z_min = 0.0` (grounded front knuckle-hands & hind feet) |
| `max_extent_one` | **PASS** | Blender dims `[1.0000, 0.6085, 0.9342]` (vs original `[1.0000, 0.5644, 0.9553]`) |
| `normals_zero_opposing` | **PASS** | `0` opposing mean/corner normals (`min_dot_mean = 0.777`, `min_dot_corner = 0.428`), `0` degenerate faces, outward-verified caps on all soles/hands/bracers/belts |
| `watertight_manifold` | **PASS** | `59` closed shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells |
| `zero_same_shell_crossings` | **PASS** | `0` non-adjacent crossings, `0` shared-vertex crossings |
| `expected_assembly_count` | **PASS** | `1` connected grounded contact component (`expected = 1`) |
| `uv_clean` | **PASS** | `0` exact 2D overlaps, `0` OOB UVs, `0` zero-area UV tris |

## Deliverables
- `horned_hulk.glb` (`2.12 MiB`) — Production low-poly OPAQUE PBR glTF 2.0 binary
- `build_horned_hulk.py` — Reproducible headless Blender 5.3 (`bpy`) geometry, 1K PBR painter (`6 px` dilation), glTF exporter, preflight runner & proof-sheet builder
- `proof_sheet.png` — Mandatory 2×5 Color + Rec.709 Grayscale studio & BOPIS Cart `2.0 m` (`Z=0.95m, 75° vFOV`) comparison sheet (`Khronos PBR Neutral`, `#808080` studio)
- `metrics.json` & `preflight.json` — Full re-imported GLB topology, UV, contact-assembly, and comparison metrics
- `textures/` — `horned_hulk_albedo.png`, `horned_hulk_orm.png`, `horned_hulk_normal.png`, `horned_hulk_emissive.png` (`4 × 1024×1024` PNG)

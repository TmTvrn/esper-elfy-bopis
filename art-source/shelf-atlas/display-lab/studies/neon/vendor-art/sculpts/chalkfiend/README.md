# Chalkfiend (`chalkfiend`) — Neon Vendor-Art Sculpt Replacement

- **Gallery Source:** `#70` — **Chalkfiend** (*Vinyl Vault*, 4 floor uses up to 2.4 m)
- **Visual Brief:** *"A white chalk horn tops a slate triangle covered in pastel doodles"*
- **Study:** `neon-vendor-sculpts`
- **Reference:** `art-source/shelf-atlas/display-lab/casting/refs/chalkfiend.jpg`

## Summary Metrics

| Metric | Original (`collectibles.glb`) | New (`chalkfiend.glb`) | Delta / Status |
| :--- | ---: | ---: | :--- |
| **Triangles** | 5,344 | **2,584** | **-51.65%** (budget 2,200–3,800) |
| **Raw glTF Vertices** | 7,572 | 6,293 | Welded (1e-5): 1,336 verts / 22 shells |
| **Dimensions (Blender W×D×H)** | `1.000 × 0.280 × 0.800` | **`1.000 × 0.286 × 0.826`** | Exact shelf footprint & pose match |
| **Materials** | — | **1 OPAQUE PBR (`M_Chalkfiend`)** | `alphaMode == OPAQUE` |
| **Embedded Textures** | — | **4 × 1024×1024 PNG** | Albedo, ORM, Normal, Emissive |
| **Root Node / Extras** | `chalkfiend` | `chalkfiend` / `{"model": "chalkfiend", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` | Exact contract match |
| **GLB File Size** | — | 3,876,832 bytes (~3.70 MB) | Clean single-buffer GLB 2.0 |

## Sculpt & Material Design (2.4 m Floor-Scale Ready)

1. **Chiseled Slate-Blackboard Triangle Monolith (`body_slate`, 616 tris):** 22-vertex sharp-angled polygonal rock silhouette with 2-step chiseled front/back stone bevels and layered cleavage sides. Dedicated high-density orthographic front UV island (~550×612 px of the 1024×1024 atlas) keeps pastel chalk doodles razor-sharp up to 2.4 m floor scale.
2. **White School-Chalk Horn (`chalk_horn`, 144 tris):** Chunky 12-sided matte chalk stick tilted up-right (`+X`) and slightly forward (`-Y`) with a worn beveled flat top face and crumbly powdery white chalk-dust collar rubbed into the slate apex.
3. **Pastel Chalkboard Artwork & 360° Polish:** Deep vintage schoolhouse pine-charcoal slate (`roughness ~0.81–0.87`) with diagonal chalk-eraser scuffs, grainy powdery pastel chalk strokes (`roughness ~0.90–0.95`), huge asymmetric white googly eyes, wide jagged monster grin, pink `X` marks, yellow brow sparks & spiral, lavender 5-point star, 3-band pink/yellow/sky-blue rainbow, white scalloped clouds, and matching pastel chalk doodles across the back face.
4. **Raised 3-Clawed Slate Arms & Wedge Feet:** Chunky chamfered stone arms, palms, and wide C-shaped 3-clawed hands accented with sketchy white-chalk bevel edge highlights, planted on short stubby ankles and flat-soled (`Z_min == 0.0`) wedge feet with 3 spaced white-chalk toe lines.

## Preflight Validation (12/12 PASS)

- `node tools/check-sculpt.mjs chalkfiend.glb`: **exit 0** (`2584 triangles, 6293 positions/normals/UV0, 4 embedded 1024×1024 PNGs`)
- `neon_preflight.py chalkfiend.glb --model chalkfiend --expected-assemblies 1`: **ALL 12 GATES PASS**
  - Normals: `opposing_mean_vn = 0`, `opposing_any_corner = 0`, `min_dot_corner = 1.0`, `degenerate_faces = 0`
  - Topology (welded 1e-5): `non_manifold_edges = 0`, `boundary_edges = 0`, `inverted_shells = 0`
  - Self-intersections: `same_shell_non_adj = 0`, `same_shell_shared1v = 0`
  - Contact assembly: `contact_components = 1` (`expected_assemblies = 1`)
  - UVs: `exact_2d_overlaps = 0`, `oob_uvs = 0`, `zero_area_uv_tris = 0`

## Deliverables

- `chalkfiend.glb` — Production OPAQUE glTF 2.0 binary
- `build_chalkfiend.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter, validator, and Cycles proof-sheet renderer
- `textures/chalkfiend_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 PBR maps (packed into `chalkfiend.glb`)
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio & BOPIS Cart 2.0m comparison sheet
- `metrics.json` — Re-imported GLB metrics and shell summary
- `preflight.json` — Full `neon_preflight.py` 12-gate validation report

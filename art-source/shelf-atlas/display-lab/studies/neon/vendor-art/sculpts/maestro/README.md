# Maestra Crescendo (`maestro`) — Neon Vendor-Art Sculpt Replacement

- **Gallery Source:** `#45` — **Maestra Crescendo** (*Orchestra Kits / Noise Parade*, `scenery/station.glb`, up to 0.928 m)
- **Study:** `neon-vendor-sculpts`
- **Reference:** `art-source/shelf-atlas/display-lab/casting/refs/maestro.jpg`

## Summary Metrics

| Metric | Original (`station.glb`) | New (`maestro.glb`) | Delta / Status |
| :--- | ---: | ---: | :--- |
| **Triangles** | 14,438 | **3,312** | **-77.06%** (budget 2,400–3,800) |
| **Raw glTF Vertices** | 12,089 | 4,465 | Welded (1e-5): 1,728 verts / 36 shells |
| **Dimensions (Blender W×D×H)** | `0.6631 × 0.5176 × 1.000` | **`0.7539 × 0.2730 × 1.000`** | Clean normalized shelf footprint |
| **Materials** | — | **1 OPAQUE PBR (`M_Maestro`)** | `alphaMode == OPAQUE` |
| **Embedded Textures** | — | **4 × 1024×1024 PNG** | Albedo, ORM, Normal, Emissive |
| **Root Node / Extras** | `maestro` | `maestro` / `{"model": "maestro", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` | Exact contract match |
| **GLB File Size** | — | 2,147,452 bytes (~2.05 MB) | Clean single-buffer GLB 2.0 |

## Sculpt & Material Design

1. **Porcelain Tuning-Fork Head & Ruby Eye Gem:** Smooth glazed bone-ivory ceramic tuning-fork head (`roughness = 0.17`, `metallic = 0.04`) with parallel tapered tines cradling a faceted crimson-ruby marquise eye gem (`roughness = 0.06`, luminous ruby inner `emissive`).
2. **5 Soaring Porcelain Back-Blade Wings:** Curved lenticular-section ivory crescent blades rooted into the upper spine (2 upright on viewer's left `-X`, 3 longer sweeping blades fanning up-right `+X` and curving back in `+Y`).
3. **Midnight-Velvet Tuxedo Tailcoat & Crimson Rose Boutonniere:** Plush obsidian-plum velvet bodice (`roughness ~0.68–0.88`) with micro-velvet fold sheen, satin peak lapels (`roughness = 0.40`) framing a slim porcelain V-neck, sculpted 5-part layered crimson velvet rose pinned to the left lapel (`+X`), crisp starched white cuffs (`roughness = 0.60`), and continuous crescent-swept twin swallowtail coattails (smooth velvet faces + flat-shaded crisp hem edges).
4. **Conducting Pose, Baton & Ballet-Pointe Legs (`Z_min == 0.0`):** Tall raised left conducting arm (`-X`) with poised porcelain fingers gripping a slender white ivory baton, sweeping right crescendo arm (`+X`) with fanned fingers, and smooth sculpted porcelain legs tapering cleanly to ballet-pointe tips grounded on `Z = 0.0`.

## Preflight Validation (12/12 PASS)

- `node tools/check-sculpt.mjs maestro.glb`: **exit 0** (`3312 triangles, 4465 positions/normals/UV0, 4 embedded 1024×1024 PNGs`)
- `neon_preflight.py maestro.glb --model maestro --expected-assemblies 1`: **ALL 12 GATES PASS**
  - Normals: `opposing_mean_vn = 0`, `opposing_any_corner = 0`, `min_dot_mean = 0.7307`, `min_dot_corner = 0.4129`, `degenerate_faces = 0`
  - Topology (welded 1e-5): `non_manifold_edges = 0`, `boundary_edges = 0`, `inverted_shells = 0`
  - Self-intersections: `same_shell_non_adj = 0`, `same_shell_shared1v = 0`
  - Contact assembly: `contact_components = 1` (`expected_assemblies = 1`)
  - UVs: `exact_2d_overlaps = 0`, `oob_uvs = 0`, `zero_area_uv_tris = 0`

## Deliverables

- `maestro.glb` — Production OPAQUE glTF 2.0 binary
- `build_maestro.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter, validator, and Cycles proof-sheet renderer
- `textures/maestro_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 PBR maps (packed into `maestro.glb`)
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio & BOPIS Cart 2.0m comparison sheet
- `metrics.json` — Re-imported GLB metrics and shell summary
- `preflight.json` — Full `neon_preflight.py` 12-gate validation report

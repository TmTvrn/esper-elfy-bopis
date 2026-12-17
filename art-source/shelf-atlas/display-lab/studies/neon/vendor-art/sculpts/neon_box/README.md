# Buzzglow (`neon_box`) — Neon Vendor-Art Sculpt Replacement

- **Gallery Source:** `#6` — **Buzzglow** (*Bit Parade*, `scenery/collectibles.glb`, 5 inspectable placements up to 1.521 m)
- **Visual Brief:** *"Spiral tube eyes and a trailing plug suit the charging dock"*
- **Study:** `neon-vendor-sculpts`
- **Reference:** `art-source/shelf-atlas/display-lab/casting/refs/neon_box.jpg`

## Summary Metrics

| Metric | Original (`collectibles.glb`) | New (`neon_box.glb`) | Delta / Status |
| :--- | ---: | ---: | :--- |
| **Triangles** | 3,914 | **3,198** | **-18.29%** (budget 2,200–3,600) |
| **Raw glTF Vertices** | 3,875 | 4,365 | Welded (1e-5): 1,703 verts / 52 shells |
| **Dimensions (Blender W×D×H)** | `0.9605 × 0.3541 × 1.000` | **`0.9683 × 0.3415 × 1.000`** | Exact shelf footprint & pose match |
| **Materials** | — | **1 OPAQUE PBR (`M_NeonBox`)** | `alphaMode == OPAQUE` |
| **Embedded Textures** | — | **4 × 1024×1024 PNG** | Albedo, ORM, Normal, Emissive |
| **Root Node / Extras** | `neon_box` | `neon_box` / `{"model": "neon_box", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` | Exact contract match |
| **GLB File Size** | — | 2,043,824 bytes (~1.95 MB) | Clean single-buffer GLB 2.0 |

## Sculpt & Material Design (1.521 m Inspectable Scale Ready)

1. **Weathered Open-Cage Industrial Frame:** 12 staggered non-coincident dark gunmetal steel beams with oxidized copper-worn bevels, 4 proud front hex bolts, solid bottom chassis plate, side junction box, recessed dark satin front mounting plate (with baked radial neon bounce light), rear electronics access panel (cooling louver vents + yellow/black high-voltage hazard decal), and looping internal red & black PVC feeder wires visible through the open top and sides.
2. **Iconic 3D Glowing Neon Face (`emissive`):** Smooth parallel-transport 3D neon glass tubes — blazing electric-cyan 2.15-turn spiral left eye, smaller half-dimmed flickering teal spiral right eye with crackling cyan top arc, and filleted hot-pink zigzag grin clamped cleanly to the dark faceplate with brushed steel brackets.
3. **Electric-Yellow Lightning-Bolt Antennae:** Pair of chunky `<` / `Z` bent electric-yellow neon horns with bolted top-rail sockets, steel clamp collars, and dark feeder wiring entering the open top cage.
4. **Trailing Power Cord & Metallic Plug (`+X`):** Smoothly arched matte-black vulcanized rubber cable with 2 brushed steel clamp bands, riveted beveled gunmetal plug housing, and 2 metallic brass-gold prongs (`metallic = 0.85, roughness = 0.22`) with warm electric tip glow.
5. **Grounded Robot Legs & Cyan-Trimmed Boots (`Z_min == 0.0`):** Angular knee-bent gunmetal legs anchored firmly into the chassis floor with bolted hinge pucks and flat-soled boots wrapped with blazing electric-cyan LED toe-bumper strips.

## Preflight Validation (12/12 PASS)

- `node tools/check-sculpt.mjs neon_box.glb`: **exit 0** (`3198 triangles, 4365 positions/normals/UV0, 4 embedded 1024×1024 PNGs`)
- `neon_preflight.py neon_box.glb --model neon_box --expected-assemblies 1`: **ALL 12 GATES PASS**
  - Normals: `opposing_mean_vn = 0`, `opposing_any_corner = 0`, `min_dot_mean = 0.7637`, `min_dot_corner = 0.4557`, `degenerate_faces = 0`
  - Topology (welded 1e-5): `non_manifold_edges = 0`, `boundary_edges = 0`, `inverted_shells = 0`
  - Self-intersections: `same_shell_non_adj = 0`, `same_shell_shared1v = 0`
  - Contact assembly: `contact_components = 1` (`expected_assemblies = 1`)
  - UVs: `exact_2d_overlaps = 0`, `oob_uvs = 0`, `zero_area_uv_tris = 0`

## Deliverables

- `neon_box.glb` — Production OPAQUE glTF 2.0 binary
- `build_neon_box.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter, validator, and Cycles proof-sheet renderer
- `textures/neon_box_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 PBR maps (packed into `neon_box.glb`)
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio & BOPIS Cart 2.0m comparison sheet
- `metrics.json` — Re-imported GLB metrics and shell summary
- `preflight.json` — Full `neon_preflight.py` 12-gate validation report

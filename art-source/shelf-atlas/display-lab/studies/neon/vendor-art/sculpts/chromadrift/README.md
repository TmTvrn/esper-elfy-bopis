# Chromadrift (`chromadrift`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `chromadrift`
- **Display Name:** Chromadrift (Gallery Source `#46`, Skycity)
- **Source Scenery:** `scenery/collectibles.glb` (`4` pickable placements up to `1.09 m`)
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_Chromadrift`), 4 × 1024×1024 PNG textures (`albedo`, `orm`, `normal`, `emissive`) packed into `chromadrift.glb` and saved under `textures/`

## Proof Sheet

![Chromadrift (chromadrift) Proof Sheet](proof_sheet.png)

## Geometry & Footprint Summary (vs. `collectibles.glb` `chromadrift`)

| Metric | Original (`collectibles.glb`) | New Replacement (`chromadrift.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 1,110 (vertex-color only) | **1,940** | Within `1,800–3,200` budget |
| Welded Vertices (`1e-5`) | 1,407 | **1,066** (48 watertight shells, 1 assembly) | Watertight manifold |
| Orientation | Sideways (`+X` snout) | **Facing `-Y` Blender (`+Z` glTF)** | Normalized |
| Blender BBox Dims `(W × D × H)` | `1.0000 × 0.7347 × 0.7750` (sideways) | **`0.7571 × 1.0000 × 0.7788`** (facing `-Y`) | Aspect matched (`ΔD/W = 0.022, ΔH = 0.004`) |
| Origin / Grounding | `Z_min = 0.0` | **`(0, 0, 0)`, `Z_min = 0.0`** | Exact |
| Materials / Textures | Vertex color only (`COLOR_0`) | **1 OPAQUE PBR (`M_Chromadrift`, 4×1K PNG)** | Full PBR upgrade |
| File Size | — | **514,116 bytes (~502 KB)** | Compact |

### Key Iconic Features
- **Prismatic Faceted Synthwave Jet-Shark Hull:** Razor-edged flat-shaded cyber-shark cranium, brow ridge, armored cheek ribs, and aggressive pointed lower jaw painted with a continuous 3D world-space gradient transitioning from hot magenta at the snout and jaw through electric violet and deep cobalt to laser-cyan blade tips (`metallic ~0.68–0.82`, `roughness ~0.18–0.28`).
- **Swept-Back Dorsal & Cheek Wing-Fins:** Tall swept-back dorsal fin with rear dorsal spine and symmetrical twin swept-back cheek wing-fins plus a pointed violet rear chin barb, matching `chromadrift.jpg`'s high-speed aerodynamic silhouette.
- **Glowing Wrap-Around 80s Sunset Visor:** Three-panel wrap-around visor (`visor_L`, `visor_center`, `visor_R`) framed in dark metallic obsidian bezels, featuring vivid glowing magenta → fiery orange → golden-yellow → warm-white retro sunset scanline stripes in both albedo and emissive channels.
- **28 Interlocking Icy-Cyan Zigzag Teeth:** 14 upper + 14 lower crisp 3D faceted pyramidal fangs lining both sides of the recessed dark obsidian mouth core for unmistakable silhouette and tonal contrast even at 2.0 m BOPIS shelf distance.
- **Rear Cyan Thruster Core & Grounded Keel Pad:** Dark obsidian rear jet ring framing an emissive laser-cyan thruster core and a grounded obsidian keel pad resting cleanly on `Z = 0.0` as `1` connected contact assembly.

## Zero-Defect Preflight Verification (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs chromadrift.glb`: **EXIT 0**
- `neon_preflight.py chromadrift.glb --model chromadrift --expected-assemblies 1`: **`all_passed: true`**
  - Root node name: `chromadrift`, `extras`: `{"model": "chromadrift", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Scene hygiene: 1 scene, 1 node, 1 mesh, 1 material (`OPAQUE`), identity transform
  - Normalization: origin `(0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Topology: `0` non-manifold edges, `0` boundary edges, `0` inverted shells, `0` degenerate faces
  - Normals: `0` opposing mean normals, `0` opposing corner normals (`min_dot_corner = 1.0`)
  - Self-intersections: `0` non-adjacent, `0` shared-1v
  - Assemblies: `1` contact component (`expected_assemblies = 1`)
  - UVs: `0` exact 2D overlaps, `0` OOB, `0` zero-area triangles

## Rebuild

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chromadrift/build_chromadrift.py
```

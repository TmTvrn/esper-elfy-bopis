# Dame Thornveil (`dame_thornveil`, Gallery `#666` — Dress Circle / Runway)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`dame_thornveil`** (**Dame Thornveil**, Gallery Source `#666`, Dress Circle • Jewel runway, `scenery/attic.glb`, `max_m: 0.772`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`dame_thornveil.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw)** | `8,573` (`1,481` welded NM/boundary edges, `169` fragmented components, `45.3%` inward normals, `0` UVs) | **`2,800`** (100% watertight outward manifold, full PBR) | **`-67.34%`** |
| **Materials / Draw Calls** | `1` (`Material_0`, `COLOR_0`) | **`1` (`M_DameThornveil`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,213,388` bytes (`2.11 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `10,618` / `5,229` | `6,749` / `1,518` (`59` outward shells) | 100% manifold, 1 assembly |
| **Bounding Box (Blender XYZ)** | `[0.966, 0.617, 1.000]` | `[0.891, 0.476, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette, Pose & Shelf Footprint:** Gothic-botanical runway enchantress facing straight `-Y` Blender (`+Z` glTF) in her theatrical outstretched-arm embrace, matching the exact silhouette, heart-loop vine frame, 8-legged root stance, and `0.772 m` Jewel Runway shelf footprint of `casting/refs/dame_thornveil.jpg` and `scenery/attic.glb`.
- **Key Anatomy (`59` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Giant Blooming 8-Petal Crimson-Magenta Flower Hood (`hood_petal_0..7`, `hood_calyx`):** Layered velvety wine-crimson-to-blush-ivory pointed petals cupping her face from behind, backed by a sculpted dark-moss green calyx dome.
  - **Alluring Botanical Face, High Leaf Collar & Dewdrop Necklace (`head`, `neck`, `torso`):** Poised pale pistachio-sage face with sultry slanted glowing golden-amber cat-eyes, dark plum eyeshadow/liner, deep plum-crimson velvet smirk, subtle forehead vine veins, high dark-moss turtleneck collar, and silver-pearl dewdrop necklace across a sweetheart decolletage above a bronze-laced forest-moss hourglass corset bodice.
  - **Outstretched Vine-Wrapped Arms & 4-Clawed Hands (`arm_0/1`, `palm_0/1`, `finger_*`):** Slender sage arms wrapped in spiral dark-moss vines opening into theatrical splayed palms tipped with 8 sharp obsidian-black claws.
  - **Twin Heart-Looping Thorny Vines & Snapping Rose-Bud Maws (`vine_0/1`, `thorn_0..11`, `bud_maw_0/1`):** Two sinuous dark-olive vines arching high from her back into symmetrical heart loops bristling with 12 sharp dark thorns, crossing in an "X" in front of her waist, and terminating in twin 3D recessed concave crimson rose-bud maws ringed with sharp pale-ivory teeth.
  - **Layered Veined Petal Ballgown & 8 Gnarled Root Legs (`skirt_core`, `skirt_petal_0..9`, `root_leg_0..7`):** Pleated inner skirt bell draped with 10 pointed antique blush-parchment petals veined in rose-plum and tinted rose-magenta at the hems, supported by 8 articulated mossy-bark spider-like root legs grounded cleanly on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_DameThornveil`, `4 × 1024×1024` PNGs):**
  - Calibrated in both sRGB color and Rec.709 grayscale luma against `dame_thornveil.jpg`: matte woodland moss & bark (`roughness 0.62–0.94`), satin veined blush-parchment petals (`roughness 0.42–0.70`), glossy obsidian claws & plum lips (`roughness 0.20–0.22`), metallic bronze corset lacing & pearl dewdrops, and glowing golden-amber `emissive` eyes.
  - Deterministic disjoint UV atlas with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` OOB, `0` cross-island seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`2,800` triangles, `6,749` positions/normals/UV0, `4` embedded `1024×1024` PNGs: `baseColor`, `metallicRoughness` + shared `occlusion` ORM, `normal`, `emissive`).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS dame_thornveil 2800 triangles 59 outward shells`** (**0** inconsistent edges, **0** open/non-manifold edges, consistent outward winding on every shell).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"dame_thornveil"`, `extras: {"model": "dame_thornveil", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `clean_scene_graph` & `opaque_only`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform
   - `z_min_zero` & `max_extent_one`: `bbox_min_z = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.8093`, `min_dot_corner = 0.5480`, `0` degenerate faces)
   - `watertight_manifold`: `59` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`dame_thornveil.jpg`), Matched 3/4, Front (`-Y` Runway), Back/Side 3/4, and BOPIS Cart (`max_m=0.772m`, `Z=0.95m`, `75°` vFOV, `2.0m`) vs original `8,573`-tri `attic.glb` asset.

## Deliverables

- `dame_thornveil.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_dame_thornveil.py` — Deterministic Blender 5.3 (`bpy`) builder, PBR painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/dame_thornveil_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

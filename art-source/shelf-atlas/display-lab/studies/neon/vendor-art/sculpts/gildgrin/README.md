# Gildgrin (`gildgrin`, Gallery `#291` — Vaultgame)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`gildgrin`** (**Gildgrin**, Gallery Source `#291`, home: `vaultgame`, `scenery/attic.glb`, `max_m: 0.31`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`gildgrin.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,876` | **`1,828`** | **`-62.51%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Gildgrin`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,131,552` bytes (`2.03 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `6,577` | `2,569` / `978` (`34` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.882, 0.615, 1.000]` | `[0.895, 0.629, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Rotund spinning-top gilded vault-cherub facing straight `-Y` (`+Z` glTF), balancing on a stepped faceted antique-gold dreidel finial resting cleanly on `Z = 0.000`, crowned by chunky faceted gold crown blocks and flanked by twin bold angular bent antique-gold urn handles, clutching chubby linen-bandaged arms cheerfully across its upper chest above a glowing 5-slot molten-gold furnace belly — faithfully matching the `[0.882, 0.615, 1.000]` shelf footprint of `scenery/attic.glb`.
- **Key Anatomy (`34` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Stepped Faceted Spinning-Top Finial (`top_finial`):** Three tiered octagonal antique-gold pyramid collars tapering down to a flat balancing point on `Z = 0.000`.
  - **Plump Spherical Mottled Vault-Belly (`belly_orb`):** Rotund rosy-bruised veined flesh body (`U = 0.50` dead-center `-Y`) wrapped in criss-crossing tattered off-white linen bandages and encrusted down the center front with a mosaic antique-gold furnace plate housing **5 bright glowing molten-gold coin/furnace slots**, plus a rear vertical antique-gold spine bar.
  - **Gleeful Double-Chinned Cherub Head (`head_orb`, `double_chin`, `nose_bud`):** Plump laughing cherub-goblin face with flushed rosy puffed cheeks, happy squinting crescent eyes with golden brow accents, upturned button nose, rolling double chin, and a wide open laughing grin with dark cavity, pink tongue, and crooked gap-toothed ivory teeth.
  - **Faceted Gold Crown & Angular Vault Side-Handles (`crown_band`, `crown_c/l/r`, `handle_r/l`):** Three chunky hammered antique-gold crown prongs rising from a coronet band to `Z = 1.000`, flanked by twin stepped geometric C-bracket antique-gold handles arching from upper back to mid-flanks.
  - **Bandaged Chubby Arms & Clasped Hands (`arm_r/l`, `hand_r/l`):** Short plump arms wrapped in soiled linen bandage strips and gold-leaf flecks, curving forward into sculpted rosy clasped hands tucked beneath the double chin.
  - **Lower Gold Rib-Cage Basket & Bulging Viscera Coils (`cage_ring_top/bot`, `cage_bar_0..5`, `viscera_r/l/back`):** Two faceted antique-gold equatorial hoops strapped by six vertical curved cage ribs cradling glossy segmented deep rose-crimson coils bulging around the lower flanks and rear.
  - **8 Embossed Antique-Gold Coins (`coin_0..7`):** Eight beveled hexagonal gold medallions embedded into the upper arms, front belly flanks, and upper back.
- **Single OPAQUE PBR Material (`M_Gildgrin`, `4 × 1024×1024` PNGs):**
  - Weathered rosy-bruised veined flesh (`roughness 0.36–0.78`), soiled tattered linen bandages, hammered mosaic antique gold (`metallic 0.72–0.96`, `roughness 0.16–0.58`), glossy segmented crimson viscera (`roughness 0.16–0.48`), and incandescent emissive molten-gold furnace slots (`Emission Strength 2.1`).
  - Deterministic disjoint UV atlas across all 34 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"gildgrin"`, `extras: {"model": "gildgrin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS gildgrin 1828 triangles 34 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 34 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.890356`, `min_dot_corner = 0.669081`, `0` degenerate faces).
   - `watertight_manifold`: `34` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`gildgrin.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `4,876`-tri `attic.glb` asset.

## Deliverables

- `gildgrin.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_gildgrin.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/gildgrin_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

# Cinder Voe (`cinder_voe`, Gallery `#513` — Relay)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`cinder_voe`** (**Cinder Voe**, Gallery Source `#513`, home: `relay`, `scenery/loop.glb`, `max_m: 0.545`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`cinder_voe.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,412` | **`1,828`** | **`-58.57%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_CinderVoe`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,826,344` bytes (`2.70 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,052` / `964` (`26` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.498, 0.923, 1.000]` | `[0.397, 0.921, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Gaunt ash-cracked dark-charcoal relay stilt-walker facing straight `-Y` (`+Z` glTF), striding on twin slender stilt-peg legs resting flat on `Z = 0.000`, craning a porcelain-masked skull forward, carrying a conical woven bamboo kasa hat slung on his back and three wind-swept tattered ash-gray linen cape pennants trailing behind, while wielding a long forged-iron chainmail ember-catcher net whose molten flames spiral cleanly up his left arm to `Z = 1.000` — faithfully preserving the `[0.498, 0.923, 1.000]` shelf footprint of `scenery/loop.glb`.
- **Key Anatomy (`26` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Gaunt Ash-Cracked Body & Stilt Legs (`torso_core`, `neck_tube`, `leg_r/l`, `arm_r/l`, `hand_r/l`):** Slender dark-charcoal kiln-cracked anatomy with pale ash crackle veins, twin spindly stilt-peg legs planted strictly flat on `Z = 0.000`, and elongated arms gripping the net shaft and iron hoop rim.
  - **Porcelain-Masked Cranium (`head_skull`):** Sleek dark-charcoal skull fitted dead-center at `U = 0.50` (`-Y`) with a pale antique-ivory porcelain mask featuring **2 glowing fiery-orange ember eyes** set in dark sockets and **3 crisp dark vertical chin breather slits**.
  - **Conical Woven Bamboo Kasa Hat & Cord (`kasa_hat`, `hat_cord`):** Tilted hollow-cone traveler's hat slung diagonally across the upper back with radial bamboo spokes, concentric rattan weave, and a twisted hemp neck cord looping around the collar.
  - **Draped Ash-Gray Tattered Linen Shroud & Cape Pennants (`robe_wrap`, `robe_loin`, `cape_tail_0..2`):** Weathered burlap shawl wrapping the torso, pointed hanging loin-drape between the stilt legs, and three wind-swept streaming tattered rear pennants with lengthwise drapery folds and soot-charred tips.
  - **Forged-Iron Wrist Shackle & Chainmail Ember-Catcher Net (`iron_shackle`, `net_shaft`, `net_pommel`, `net_hoop`, `net_pouch`, `ember_bed`):** Heavy forged-iron right wrist cuff, slender iron pole with spherical finial welded to a tilted oval iron hoop, sagging metallic diamond-link chainmail basket glowing molten red-orange from within, and recessed dark charred glowing embers.
  - **Continuous Coiling Flame Ribbon & Branching Fire Tongues (`flame_spiral`, `flame_lick_0..2`):** Smooth helical fire ribbon rising directly from `ember_bed`, wrapping organically around the left forearm and elbow, and branching into three connected wind-swept flame tongues reaching `Z = 1.000`.
- **Single OPAQUE PBR Material (`M_CinderVoe`, `4 × 1024×1024` PNGs):**
  - Kiln-cracked dark charcoal limbs (`roughness 0.38–0.86`), antique ivory porcelain mask, woven bamboo rattan (`roughness 0.52–0.92`), weathered ash-gray linen shroud (`roughness 0.62–0.94`), hammered forged iron (`metallic 0.62–0.92`, `roughness 0.22–0.68`), glowing metallic chainmail lattice, charred ember coals, and rich molten red-orange-gold emissive flames (`Emission Strength 1.6`).
  - Deterministic disjoint UV atlas across all 26 shells with **`>= 15px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"cinder_voe"`, `extras: {"model": "cinder_voe", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS cinder_voe 1828 triangles 26 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 26 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.798303`, `min_dot_corner = 0.348861`, `0` degenerate faces).
   - `watertight_manifold`: `26` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`cinder_voe.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `4,412`-tri `loop.glb` asset.

## Deliverables

- `cinder_voe.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_cinder_voe.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/cinder_voe_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

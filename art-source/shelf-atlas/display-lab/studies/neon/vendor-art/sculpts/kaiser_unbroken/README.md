# Kaiser Unbroken (`kaiser_unbroken`, Gallery `#479` — Flick)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`kaiser_unbroken`** (**Kaiser Unbroken**, Gallery Source `#479`, home: `flick`, `scenery/loop.glb`, `max_m: 0.484`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`kaiser_unbroken.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,974` | **`1,776`** | **`-55.31%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_KaiserUnbroken`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,779,760` bytes (`2.65 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `4,205` | `3,545` / `978` (`45` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.748, 0.654, 1.000]` | `[0.717, 0.762, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Imposing battle-scarred crimson-armored kaiju-knight champion facing straight `-Y` (`+Z` glTF) in a proud arms-crossed power stance, crowned by a sweeping crimson rhino-beetle horn to `Z = 1.000` and a dramatic swept-back fan of 7 obsidian scythe-blade mane plumes, braced in a wide 3-clawed armored boot stance squarely grounded on `Z = 0.000` with a thick curling spined crimson tail behind — faithfully matching the hero silhouette and shelf scale (`max_m = 0.484`) of `scenery/loop.glb`.
- **Key Anatomy (`45` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Visored Beetle-Knight Helm, Crenellated Jaw & Rhino Horn (`helm_head`, `helm_jaw`, `helm_horn`, `neck_collar`):** Overhanging crimson brow prow framing an incandescent golden-amber visor slit (`U = 0.50` dead-center `-Y`) seated cleanly above a crenellated forged gunmetal-steel mouthplate and crowned by a thick sweeping upward rhino horn.
  - **7 Arching Obsidian Mane Blades (`mane_0..6`):** Tiered fan of broad, sleek charcoal-obsidian scythe plumes arching back and curling gracefully downward behind the helm, neck, and upper back.
  - **Arched Pauldrons & Dynamic X-Crossed Armored Arms (`torso`, `pauldron_r/l`, `arm_upper_r/l`, `forearm_r/l`, `claw_hand_0/1`, `spur_l/r`):** Barrel-chested crimson plate torso flanked by sculpted arched shoulder pauldrons and heavy gauntlets folded dynamically across the chest, bristling with two burnished bronze-gold hand claws past the right bicep and bold downward elbow spurs.
  - **Championship Gold Belt, Crowned Emblem Buckle & Hip Tassets (`belt_band`, `belt_buckle`, `tasset_r/l`):** Forged steel and hammered gold waist belt centered on a proud beveled antique-gold shield buckle embossed with a 3-pointed crown-helm crest and flanking laurel wreath, paired with flared angular gold hip tassets.
  - **Muscular Kaiju Legs, Pointed Knee Cops & 6 Gold Boot Claws (`thigh_r/l`, `knee_r/l`, `shin_r/l`, `foot_r/l`, `toe_r0..2`, `toe_l0..2`):** Heavy crimson-plated thighs and flared shin greaves capped by pointed knee cops and wide flat-soled armored feet grounded squarely on `Z = 0.000`, each armed with three thick curved burnished bronze-gold claws.
  - **Curled Segmented Dragon Tail (`tail`, `tail_spike_0..3`):** Thick segmented crimson tail with dark armored belly underside sweeping back and curling upward, ridged with four sharp obsidian dorsal spikes.
- **Single OPAQUE PBR Material (`M_KaiserUnbroken`, `4 × 1024×1024` PNGs):**
  - Deep metallic carmine-burgundy armor plate (`metallic 0.58–0.94`, `roughness 0.14–0.58`) with dark plate grooves and fine brushed-steel battle scratches, forged crenellated gunmetal steel (`metallic 0.84`, `roughness 0.34`), sleek dark obsidian blades (`metallic 0.48`, `roughness 0.36`), burnished antique bronze-gold (`metallic 0.86–0.88`, `roughness 0.16–0.52`), and a blazing emissive golden-amber visor (`Emission Strength 3.4`).
  - Deterministic disjoint UV atlas across all 45 shells with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"kaiser_unbroken"`, `extras: {"model": "kaiser_unbroken", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS kaiser_unbroken 1776 triangles 45 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 45 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.878742`, `min_dot_corner = 0.696488`, `0` degenerate faces).
   - `watertight_manifold`: `45` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`kaiser_unbroken.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,974`-tri `loop.glb` asset.

## Deliverables

- `kaiser_unbroken.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_kaiser_unbroken.py` — Deterministic Blender (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/kaiser_unbroken_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps

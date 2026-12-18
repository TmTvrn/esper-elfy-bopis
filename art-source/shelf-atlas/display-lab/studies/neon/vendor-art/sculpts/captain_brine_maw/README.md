# Captain Brine Maw (`captain_brine_maw`, Gallery `#502` — Abyss)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`captain_brine_maw`** (**Captain Brine Maw**, Gallery Source `#502`, home: `abyss`, `scenery/loop.glb`, `max_m: 0.779`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`captain_brine_maw.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `6,196` | **`2,440`** | **`-60.62%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_CaptainBrineMaw`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,080,680` bytes (`1.98 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `7,309` | `3,088` / `1,302` (`46` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.779, 0.431, 1.000]` | `[0.885, 0.432, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Gritty abyssal whaler-captain standing grounded on `Z = 0.000` (scuffed leather sea-boot, driftwood peg-leg, and iron harpoon butt), facing `-Y` (`+Z` glTF), matching `scenery/loop.glb`'s shelf footprint (`max_m: 0.779`, depth `0.432` vs `0.431`) with a **60.62% triangle reduction** (`6,196` → `2,440` tris).
- **Key Anatomy (`46` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Barnacle-Encrusted Cyclops Whale-Maw Head (`head`, `eye_ball`, `eyelid_top`, `maw_baleen`, `barn_0..7`):** Hunched mottled gray-olive whale-hide cranium dome with `1` huge glossy cloudy milky-white cyclops eye under a brooding heavy eyelid slashed diagonally by twin crimson battle scars, an arched recessed vertical ivory baleen-tooth maw directly beneath the eye, and `8` calcareous volcano-shaped marine barnacles encrusting his crown and right peacoat shoulder/sleeve.
  - **Ribbed Knit Sailor Scarf & Double-Breasted Wool Peacoat (`scarf_lower/upper`, `coat_body`, `collar_back`, `lapel_r/l`, `btn_0..5`):** Chunky two-tier rust-crimson finely knitted wool scarf nested inside a wide upturned navy storm collar, crisp folded peacoat lapels, dark front overlap placket, and `6` cream-bone 4-hole maritime buttons (`2 × 3`).
  - **Webbed 3-Fingered Sea-Creature Hands (`uarm_r/l`, `farm_r/l`, `hand_r/l`, `rfin_0..2`, `lfin_0..1`):** Pinch-free articulated navy peacoat sleeves; mottled olive-gray webbed right hand with `3` splayed fleshy-webbed claws hanging low at his side, and left hand clasping his tall harpoon shaft.
  - **Asymmetric Sea-Captain Legs (`boot_shaft`, `boot_foot`, `peg_cuff`, `peg_leg`):** Scuffed black leather sailor boot with flat grounded sole (`-X`) paired with a barnacled whalebone knee-socket cuff and tapered driftwood peg-leg (`+X`), both resting cleanly on `Z = 0.000`.
  - **Barbed Rusted Iron Whaler Harpoon & Coiled Tarred Rope (`harpoon_shaft`, `harpoon_collar`, `harpoon_blade`, `harpoon_barb`, `rope_lash`, `rope_coil_0/1`):** Tall sea-rusted iron harpoon grounded on `Z = 0.000` with forged ferrule collar, sharp asymmetric single-barbed spearhead reaching `Z = 1.000`, thick shaft rope lashing, and dual heavy hanging coils of dark tarred whaling rope.
- **Single OPAQUE PBR Material (`M_CaptainBrineMaw`, `4 × 1024×1024` PNGs):**
  - High-contrast maritime materials: matte felt navy wool (`roughness 0.80–0.96`), rust-crimson knitted wool yarn, glossy milky cyclops cornea (`roughness 0.12–0.28`) cut by matte crimson battle scars, dark-grooved ivory baleen plates, scuffed semi-gloss black boot leather, weathered bone/driftwood grain, rusted forged iron (`metallic 0.22–0.88`), and matte tarred hemp rope.
  - Deterministic disjoint 46-tile UV atlas (`>= 15.6px` clear inter-island gutters) with verified **`6px` UV gutter dilation** (`0` exact 2D overlaps, `0` OOB, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`2,440` triangles, `3,088` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS captain_brine_maw 2440 triangles 46 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, all `46` shells strictly outward-wound).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"captain_brine_maw"`
   - `exact_extras_model`: `{"model": "captain_brine_maw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material
   - `z_min_zero` & `max_extent_one`: `Z_min = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.813242`, `min_dot_corner = 0.403456`, `0` degenerate faces)
   - `watertight_manifold`: `46` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Reference (`captain_brine_maw.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side with original `6,196`-tri `loop.glb` asset.

## Deliverables

- `captain_brine_maw.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_captain_brine_maw.py` — Deterministic Blender 5.3 (`bpy`) build, 46-tile PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/captain_brine_maw_{albedo,orm,normal,emissive}.png` — Unpacked `1024×1024` source PBR maps

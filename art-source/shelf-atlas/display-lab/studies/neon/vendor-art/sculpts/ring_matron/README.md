# Contessa Ballast (`ring_matron`, Gallery #74, Runway)

Clean, faithful, low-poly **OPAQUE PBR** GLB replacement sculpt for **`ring_matron`** (**Contessa Ballast**, Gallery Source `#74`, Runway, `scenery/attic.glb`, 2 placements up to `0.823 m`).

## Summary Metrics

| Metric | Original (`attic.glb`) | Neon Sculpt Replacement | Delta / Status |
|---|---:|---:|---|
| **Triangles** | `11,834` | **`3,386`** | **`-71.39%`** (within `2,400–3,800` budget) |
| **Vertices (raw glTF / welded)** | `12,207` | `2,999` / `1,769` | Clean low-poly |
| **Materials / Alpha Mode** | Multi | `1` (`M_RingMatron`) · `OPAQUE` | Engine contract compliant |
| **Textures** | — | `4 × 1024×1024` PNG (albedo, orm, normal, emissive) | Packed + saved in `textures/` |
| **Blender World BBox (`W × D × H`)** | `0.860 × 0.528 × 1.000` | `0.802 × 0.411 × 1.000` | `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` |
| **Contact Assemblies** | — | `1` (`expected_assemblies: 1`) | Single connected grounded assembly |
| **`tools/check-sculpt.mjs`** | — | Exit `0` | **PASS** |
| **`neon_preflight.py` (12 gates)** | — | **12 / 12 PASS** | `all_passed: true` |

## Sculpt & PBR Material Highlights

- **Expressive Orc Runway Matron Head & Cascading Braids:** Olive-emerald skin with expressive amber-gold eyes, crisp winged eyeliner & catchlights, arched dark brows, pointed orc ears, smug smile, upturned twin ivory tusks, lush dark-teal crown updo bun with gold crown clasp, and 3 thick cascading braided locs down her right back (`-X`) bound by 3 chunky engraved gold hair rings.
- **Couture Quilted Dark-Aubergine Velvet Bodice:** Hourglass diamond-quilted dark aubergine velvet corset (`roughness ~0.68–0.80`) with gleaming metallic gold princess boning & sweetheart neckline piping revealing her olive-green décolletage, dramatic sweeping open-front high standing collar with gold rim piping, flared quilted hip peplum, and puffed quilted sleeves with hammered gold wrist bracers.
- **Signature Orbiting Gold Rings on Luminous Arcane Halo (`1` Connected Assembly):** Raised right palm (`-X`) with upturned fingers touching a sleek glowing violet arcane halo (`emissive`) that threads solidly through the walls of 4 chunky engraved metallic gold rings — faithfully capturing `ring_matron.jpg` while guaranteeing `contact_components == 1` with zero floating shells.
- **Billowing Rose-Plum Silk Harem Trousers & Grounded Gold Wedge Sandals:** Opaque smoky rose-plum / dusty orchid draped silk trousers (distinctly lighter in value than the dark aubergine bodice in both Color and Rec.709 Grayscale), gathered into ornate gold ankle cuffs above flat-soled carved metallic gold wedge platform sandals (`Z_min == 0.0`) adorned with 3 sparkling amethyst cabochon toe-strap gems per foot.

## Preflight Verification (`12 / 12 PASS`)

- `check_sculpt`: **PASS** (exit `0`, 4 embedded `1024×1024` PNGs)
- `exact_root_node_name`: **PASS** (`"ring_matron"`)
- `exact_extras_model`: **PASS** (`{"model": "ring_matron", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- `opaque_only`: **PASS** (`["OPAQUE"]`)
- `clean_scene_graph`: **PASS** (`1` scene, `1` node, `1` mesh, `1` material)
- `z_min_zero`: **PASS** (`0.0`)
- `max_extent_one`: **PASS** (`1.0`)
- `normals_zero_opposing`: **PASS** (`0` opposing mean, `0` opposing corners, `0` degenerate)
- `watertight_manifold`: **PASS** (`0` non-manifold edges, `0` boundary edges, `0` inverted shells)
- `zero_same_shell_crossings`: **PASS** (`0` non-adjacent, `0` shared-1v)
- `expected_assembly_count`: **PASS** (`1 / 1`)
- `uv_clean`: **PASS** (`0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris)

## Deliverables

- `ring_matron.glb` — Production OPAQUE PBR replacement GLB (`2.75 MB`)
- `build_ring_matron.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter, preflight runner & proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale comparison (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Re-imported GLB metrics & per-shell breakdown
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `textures/ring_matron_{albedo,orm,normal,emissive}.png` — 4 × `1024×1024` PBR maps

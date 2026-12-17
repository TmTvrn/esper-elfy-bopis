# Arc Welter (`arc_welder`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `arc_welder`
- **Display Name:** Arc Welter (Gallery Source `#54`, home: `forge`, `scenery/station.glb`, `max_m: 0.504`)
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/arc_welder/`

## Deliverables

| File | Description |
| --- | --- |
| `arc_welder.glb` | Production low-poly glTF 2.0 binary (`3,016` tris, `1` OPAQUE PBR material `M_ArcWelder`, `4×1024×1024` embedded PNGs with 6px UV gutter dilation, `2,923,048` bytes) |
| `build_arc_welder.py` | Deterministic Blender 5.3 `bpy` sculpt builder, bespoke 4×1K forge welder PBR texture painter (`pad_px=6`), preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `station.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`arc_welder_albedo.png`, `arc_welder_orm.png`, `arc_welder_normal.png`, `arc_welder_emissive.png`) |

## Key Metrics & Comparison vs Original (`station.glb`)

| Metric | Original (`station.glb`) | New Replacement (`arc_welder.glb`) |
| --- | ---: | ---: |
| **Triangles** | `5,602` | **`3,016`** (`-46.16%`) |
| **Raw Vertices** | `5,912` | **`2,972`** (`1,592` welded @ `1e-5`) |
| **Dimensions (Blender X × Y × Z)** | `1.0000 × 0.7771 × 0.9369` | **`1.0000 × 0.6455 × 0.9564`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, facing `-Y` | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs, `glass_nodes: 0`) | **`1` OPAQUE PBR (`M_ArcWelder`)**, `4×1024×1024` packed PNGs (`6px` gutter dilation) |
| **Welded Non-Manifold / Boundary Edges** | Thin single-sided coat triangles | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | — | **`0` / `0`** (`min_dot_mean = 0.6885`, `min_dot_corner = 0.3479`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | No `arc_welder_shell` node | **`1` single watertight assembly** (`48` outward shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Material Highlights

1. **Chiseled Welding Shield Mask & Blazing Cyclops Eye:** Tapered burnished gunmetal-bronze welding mask over an armored steel head dome, featuring a recessed glossy pitch-black rectangular visor window and a blazing electric violet-white cyclops eye dot in `emissive` (restoring the iconic visor eye absent from `station.glb`).
2. **Burnt-Orange Leather Duster Coat, Bandolier & Welding Cable Coil:** Solid watertight stitched burnt-orange leather duster with high flared popped collar, open front lapels framing his hammered pewter-steel chest (`metallic = 0.84`), billowing outward-flared coat tails, heavy orange leather wrist gauntlets, a diagonal dark-brown leather bandolier strap sweeping cleanly across chest and back, and a 4-loop ribbed dark rubber welding cable coil slung over his left shoulder (`+X`).
3. **Double-Rod Welding Tongs, Restored Plasma Arc & Flat-Soled Boots:** Muscular split-elbow steel arms gripping two parallel dark-iron electrode rods flaring into circular steel electrode disks bridged by a blazing white-violet electric plasma arc (`contact_components == 1`), grounded solidly on `Z = 0.0` via wide braced hammered-steel legs and flat-soled 3-toed boots.
4. **Triple-Gate Outward Winding & 6px UV Gutter Dilation:** Verified across all 48 shells with `check-vendor-mesh.mjs` (`0` inconsistent/same-direction edges, `48` outward shells), `check-sculpt.mjs`, and `neon_preflight.py` (12/12 PASS), with `6px` UV gutter dilation and generous inter-material margins (`>= 15px`).

## Validation Summary (ALL 3 Validators PASS)

- `node tools/check-sculpt.mjs arc_welder.glb` -> **exit `0`** (`3,016` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py arc_welder.glb --model arc_welder --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates
- `node .../check-vendor-mesh.mjs arc_welder.glb` -> **`PASS arc_welder 3016 triangles 48 outward shells`**

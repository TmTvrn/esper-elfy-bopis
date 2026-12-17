# Neon Round-3 — Normal-Smoothing & Dark-Blue Recess Read Check

Verification study following Codex's Astra review of `298bfed`, executed strictly inside `studies/neon/round-3/normal-recess-check/` with `studies/neon/round-2/{mab-milktooth,hushlurk}/` preserved 100% untouched.

## 1. Exact Forensic Diagnosis (`diagnose_normals.py` → `normal_audit.json`)

Tested directly on raw glTF 2.0 `POSITION`, `NORMAL`, and `indices` buffers using Codex's exact criterion:
$$\text{dot}\big(\overline{\mathbf{v}_n},\; (\mathbf{b}-\mathbf{a}) \times (\mathbf{c}-\mathbf{a})\big) \le 0$$

Exact reproduction of **8 / 4** opposing-normal faces (topology passes: `NM=0`, `B=0`, `0` degenerate faces, `0` inverted shells):

### Mab Milktooth R2 — **8 / 4,204** opposing-normal faces (`43` faces with any single corner `vn·gn ≤ 0`)
All 8 faces belong to `vg=['bows']` — specifically **2 notch-cap triangles per notched ribbon tail × 4 bow tails**:

| Face | glTF Center `(x, y, z)` | Area (`mm²`) | `dot(mean_vn, gn)` | Angle | Max Dihedral | Sub-Part (`shell`) |
|---:|---|---:|---:|---:|---:|---|
| `862` | `(-0.1777, 0.8936, 0.0167)` | `88.53` | `-0.6756` | `132.5°` | `179.7°` | Left bow upper tail (`shell 35`, 28 tris) — front notch foldback |
| `863` | `(-0.1771, 0.8935, 0.0211)` | `88.53` | `-0.6726` | `132.3°` | `179.7°` | Left bow upper tail (`shell 35`, 28 tris) — back notch foldback |
| `881` | `(-0.1557, 0.8281, 0.0040)` | `67.78` | `-0.6656` | `131.7°` | `179.9°` | Left bow lower tail (`shell 36`, 28 tris) — front notch foldback |
| `882` | `(-0.1549, 0.8281, 0.0084)` | `67.78` | `-0.6648` | `131.7°` | `179.9°` | Left bow lower tail (`shell 36`, 28 tris) — back notch foldback |
| `971` | `(0.2737, 0.8566, 0.0323)` | `88.53` | `-0.6756` | `132.5°` | `179.7°` | Right bow upper tail (`shell 41`, 28 tris) — front notch foldback |
| `972` | `(0.2731, 0.8566, 0.0368)` | `88.53` | `-0.6726` | `132.3°` | `179.7°` | Right bow upper tail (`shell 41`, 28 tris) — back notch foldback |
| `990` | `(0.2517, 0.7912, 0.0197)` | `67.78` | `-0.6656` | `131.7°` | `179.9°` | Right bow lower tail (`shell 42`, 28 tris) — front notch foldback |
| `991` | `(0.2509, 0.7911, 0.0241)` | `67.78` | `-0.6648` | `131.7°` | `179.9°` | Right bow lower tail (`shell 42`, 28 tris) — back notch foldback |

- **Root Cause**: In `build_mab_milktooth_r2.py:823–833`, `p_notch = pts[-1] - t_end * (hw * 0.35)` steps backward along `-t_end` on the exact front/back ribbon planes (`±normal * ht`), creating `179.7°–179.9°` foldback triangles (`[r[0], r[1], vn_f]` and `[r[2], r[3], vn_b]`). Line `1589` sets `use_smooth = True` globally with no sharp edges, so the `13.5×` larger ribbon shaft faces drag the shared corner vertex normals `~136°` past the notch-cap geometric normal before UV-seam splitting on glTF export.

### Hushlurk R2 — **4 / 1,362** opposing-normal faces (`10` faces with any single corner `vn·gn ≤ 0`)

| Face | glTF Center `(x, y, z)` | Area (`mm²`) | `dot(mean_vn, gn)` | Angle | Max Dihedral | Sub-Part (`shell`) |
|---:|---|---:|---:|---:|---:|---|
| `183` | `(0.1880, 0.8707, -0.0023)` | `402.61` | `-0.0867` | `95.0°` | `157.6°` | Head-to-neck nape junction (`shell 0`, 338 tris) |
| `184` | `(0.1774, 0.8482, 0.0015)` | `769.96` | `-0.5016` | `120.1°` | `176.9°` | Head-to-neck nape junction (`shell 0`, 338 tris) |
| `186` | `(0.1996, 0.7512, -0.0197)` | `661.97` | `-0.2078` | `102.0°` | `165.5°` | Head-to-neck nape junction (`shell 0`, 338 tris) |
| `309` | `(-0.0726, 0.0413, 0.0259)` | `316.96` | `-0.5176` | `121.2°` | `167.5°` | Left front arm palm end-cap (`shell 18`, 72 tris) |

- **Root Cause**:
  1. `faces 183, 184, 186`: `build_hushlurk_r2.py:563,821` sets `smooth=True` on both the back-cranium ring (`v_mid_back → v_rear`) and the sharply turning S-swoop first neck ring (`neck_rings[0] → neck_rings[1]`) across a `157.6°–176.9°` crease; the `2.7–3.8×` larger cranium faces pull the shared nape vertex normals past `90°`.
  2. `face 309`: `build_hushlurk_r2.py:944–955` calls `add_closed_tube(..., cap_end=True, smooth=True)` on the left front arm whose palm pad flares sharply before a flat end-cap (`157.9°–167.5°` rim fold); the `6.45×` larger palm flank pulls the cap vertex normals `~121°` past the cap normal.

---

## 2. Verified `0`-Opposing-Face Fix & Reusable 3-Line Batch-2 Rule (`fix_normals_check.py`)

Applying a clean 3-line angle-based sharp-edge rule right before `bm.to_mesh(mesh)` (marking manifold edges with dihedral angle `> 60°` as sharp so glTF export splits vertex normals cleanly across sharp creases and caps):

```python
bm.normal_update()
for e in bm.edges:
    e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(60.0))
```

### Verification Summary (`normal_fix_verification.json`, macro sheet: `renders/normal_fix_macro_check.png`)

| Verification Copy | Tris | Raw Verts (R2 → Fixed) | Opposing Mean VN | Any Single Corner VN ≤ 0 | Min `dot(mean_vn, gn)` | Min Corner `vn·gn` | Topology & UVs | `check-sculpt.mjs` |
|---|---:|---|---:|---:|---:|---:|---|---|
| `mab_milktooth_r2_normals_fixed.glb` | `4,204` | `4,061 → 5,099` | **`0`** (was `8`) | **`0`** (was `43`) | `+0.8240` (was `-0.6756`) | `+0.4296` | `NM=0, B=0, UV overlaps=0`, identical bbox/textures/`extras` | **Exit 0** |
| `hushlurk_r2_normals_fixed.glb` | `1,362` | `2,531 → 2,717` | **`0`** (was `4`) | **`0`** (was `10`) | `+0.8676` (was `-0.5176`) | `+0.2751` | `NM=0, B=0, UV overlaps=0`, identical bbox/textures/`extras` | **Exit 0** |

Macro Cycles renders (`renders/normal_fix_macro_check.png`) confirm the muddy dark notch smudge on Mab's bow tails, the black shadow-terminator pinch under Hushlurk's nape, and the stretched shading across Hushlurk's left palm cap are all completely eliminated.

---

## 3. Hushlurk Light/Dark Read Against a Dark Blue Recess (`render_recess_study.py`)

- Comparison sheet: `renders/hushlurk_dark_blue_recess.png` (2×4 Cycles CPU, `Khronos PBR Neutral`; Top: Color, Bottom: Rec.709 Grayscale).
- Recess palette: `#0F1D3A` back wall, `#162B52` side walls, `#1D3564` shelf deck.
- Exact raycast-verified pixel luminance measurements (`recess_luminance_audit.json`):

| Condition & Framing | `L_face / L_recess` (sRGB / lin / Δ255) | `L_teeth / L_throat` (sRGB / lin / Δ255) | `L_mantle / L_recess` (sRGB / lin / Δ255) | Mantle Shadow `p10` / Recess | `L_claws / L_shelf` (sRGB / lin / Δ255) |
|---|---|---|---|---|---|
| **Store Ambient \| Gallery 17 Box** (`R2`) | `10.17×` (`42.15×`, `Δ+89`) | `12.78×` (`37.44×`, `Δ+109`) | `8.66×` (`33.50×`, `Δ+74`) | `2.18×` (`Δ+11.5`) | `2.08×` (`4.79×`, `Δ+44`) |
| **Store Ambient \| 0.95 m Cart 75° vFOV, 2.0 m** (`R2`) | `9.83×` (`40.03×`, `Δ+88`) | `6.62×` (`17.91×`, `Δ+103`) | `8.72×` (`33.39×`, `Δ+77`) | `3.05×` (`Δ+20.2`) | `2.06×` (`4.68×`, `Δ+44`) |
| **Box Rim-Fill \| Gallery 17 Box** (`Fixed`) | `11.11×` (`71.56×`, `Δ+181`) | `7.31×` (`15.76×`, `Δ+187`) | `7.65×` (`40.80×`, `Δ+119`) | `2.45×` (`Δ+24.3`) | `1.36×` (`2.25×`, `Δ+34`) |
| **Box Rim-Fill \| 0.95 m Cart 75° vFOV, 2.0 m** (`Fixed`) | `10.79×` (`62.38×`, `Δ+180`) | `3.24×` (`6.83×`, `Δ+149`) | `7.87×` (`38.62×`, `Δ+127`) | `2.70×` (`Δ+28.4`) | `1.43×` (`2.43×`, `Δ+42`) |

### Objective Assessment & Actionable Recommendations
1. **Primary silhouette & face read PASS cleanly**: Under un-spotlighted store ambient light, Hushlurk's ochre head (`10.17×` / `9.83×`), split-grin teeth-in-throat (`12.78×` / `6.62×`), and upper ash-taupe mantle dome (`8.66×` / `8.72×`) do **not** vanish into the `#0F1D3A` dark blue back wall in Rec.709 grayscale.
2. **Two subtle low-contrast zones flagged**:
   - **Lower crimson-dipped tattered mantle hem & shadowed underside pleats (`p10`)** drop to `Δ+11.5/255` (`2.18×`) against `#0F1D3A` under Store Ambient — because deep crimson (`#78241C`) converts dark in Rec.709 grayscale (`0.2126 R`), the jagged tatter tips partially soften into the rear box shadow.
   - **Front splayed claws on the `#1D3564` shelf deck** sit at a modest `2.08×` (`Δ+44/255`, WCAG `2.40:1`) under Store Ambient, and **degrade to `1.36×–1.43×`** when a downward front box light illuminates the `#1D3564` deck.
3. **Recommended solutions (preserving Gallery 17's gritty palette)**:
   - **Lighting / Staging (highest leverage)**: Avoid front-downward shelf spotlights that wash the deck. Instead, pair a **darker matte shelf plinth** (`#101E3A` / `cabinet-wall.js` `fir #123140` or `ink #150f27`) with a **baffled rear-only cool-teal rim strip** (or `cabinet-wall.js`'s Split Grins `#137575` teal back liner behind the lower haunches). This lifts shadowed mantle hem separation (`Δ+11.5 → Δ+24–28/255`) while keeping `L_claws / L_shelf > 2.5×`.
   - **Optional future texture polish (if placed in an unlit `#0F1D3A` box)**: Add a restrained `+12–15%` pale dusty-ash dry-brush highlight strictly along the 8 outer mantle pleat ridges and upper crimson hem rim so the tatter silhouette reads unmistakably in grayscale without brightening the core horror palette.

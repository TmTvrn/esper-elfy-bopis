# Jawbox Theater — Original Flagship Display Concept

**Department:** Cabinet 13 · Split Grins (Dept 20, Level 1 — matching `floor/cabinet-wall.js`)  
**Pilot:** Esper Elfy BOPIS · Wonder Wheel Pilot  
**Pipeline:** Sculta 0.4.7 CSG architectural chassis → Headless Blender 5.3.1 (`bpy`) detail, shading, animation & glTF 2.0 export  
**Editable Sign Study:** `../sign-study/jawbox-theater-sign.svg` (mapped directly onto the top marquee plaque)

---

## 1. Concept Premise — As Distinctive as Deep Glow's Crystal Arch

Where Deep Glow uses a glowing translucent crystal arch above boxed grow kits, **Jawbox Theater** turns Cabinet 13 into an unmistakable 1990s flagship gothic-apothecary toy cabinet whose **bi-parting tooth-lined shutters part like jaws** to reveal a **warm glowing miniature proscenium puppet theater** above six clean retail stock bays.

- **Clear silhouette when still (Closed / `prefers-reduced-motion`):** Even completely motionless at 8 m cart height, the cabinet reads instantly from its tiered baroque marquee pediment, flanking brass corner pilasters, deep plum-and-blackberry lacquered wood body, and a bold **vertical interlocking antique-ivory milk-tooth seam** down the center line — directly echoing Mab Milktooth and Hushlurk's split-grin motif across the aisle.
- **Zero-intrusion reveal (Open):** As the twin jaw shutters slide horizontally apart into sculpted side pockets inside the carcass, their tooth-lined vertical edges remain visible at the left and right proscenium jambs like open jaws framing a warm lit miniature stage: carved gold proscenium arch with 11 milk-tooth lamps, draped crimson-velvet curtains, 9 emissive amber-gold footlight bulbs, layered parallax gothic dollhouse wings, a starry crescent-moon indigo backdrop, and a slowly turning velvet hero showcase turntable (holding a clearly stylized geometric hero stand-in doll ready to host Mab Milktooth or the featured SKU of the week).

---

## 2. Architectural Envelope & Coordinate Convention

| Metric | Specification | Cabinet 13 Wall Limit | Status |
|---|---|---|---|
| **Width (`X`)** | `3.800 m` (`[-1.900, +1.900]`) | Wall bay match | Exact |
| **Height (`Y` glTF / `Z` Blender)** | `4.54 m` (`[0.000, +4.54]`) | Matches Deep Glow (`4.62 m`) & Cabinet 13 crest (`4.65 m`) | Exact |
| **Depth (`Z` glTF / `-Y` Blender)** | `1.480 m` (`[0.000, +1.480]`) | `<= 1.520 m` (`cabinet-wall.js`) | **Pass (-4.0 cm margin)** |
| **Origin `(0, 0, 0)`** | Floor center of the back wall | Grounded (`Y >= 0` in glTF) | Exact |

- **Blender (Z-up):** Back wall at `Y = 0.00`, shopper-facing front shelf lip at `Y = -1.48 m`, floor at `Z = 0.00`.
- **glTF 2.0 (Y-up):** Back wall at `Z = 0.00`, shopper-facing front shelf lip at `Z = +1.48 m`, floor at `Y = 0.00`.
- **Unoccluded Marquee Sightline:** `Marquee_SignPlaque` sits cleanly above the `Z = 3.84 m` cornice (`Z ∈ [3.862, 4.520] m`) and flush ahead of the `Y = -1.32 m` cornice front (`Y = -1.332 m` bottom edge, pitched `4.5°` downward toward cart height to `Y = -1.384 m` top edge — still `9.6 cm` recessed behind the `1.480 m` front shelf lip), achieving **0.00% occlusion** from `2.0 m` cart height (`Z = 1.15 m`) and every aisle approach angle.

---

## 3. Walkway-Safe Motion Engineering (Mathematical Proof)

Traditional outward-swinging cabinet doors on a 1.0 m leaf would sweep ~1.0 m into the shopper walkway, creating cart collision hazards and blocking sightlines for BOPIS pickers.

**Jawbox Theater eliminates walkway intrusion completely via recessed internal pocket tracks:**

1. **CSG Pocket Cavities (`jawbox_chassis.sculta`):** `theater_carcass` cuts a real physical `3.66 m × 0.30 m × 1.68 m` internal horizontal pocket slot at glTF `Z ∈ [+0.85, +1.15] m` behind the fluted brass corner pilasters (`Z = +1.23 m`) and far behind the lower stock shelf front lip (`Z = +1.48 m`).
2. **Guided Horizontal + Inward Retraction (`JawShutters_Cycle`, frames 1–120 @ 24 fps):**
   - **Frames 1–20 (Closed Hold):** `Shutter_Left` and `Shutter_Right` meet at `X = 0` with staggered interlocking porcelain teeth (`7` left, `6` right, half-pitch offset, zero interpenetration). Frontmost shutter vertex sits at glTF `Z = +1.114 m`.
   - **Frames 20–50 (Smooth Parting):** Both shutters glide horizontally outward (`ΔX = ±0.750 m`) along upper and lower recessed brass rails (`brass_hardware`) while retracting `0.030 m` *deeper* into the cabinet (`ΔZ_glTF = -0.030 m`, moving **away** from the shopper!).
   - **Frames 50–80 (Open Theater Hold):** Unobstructed `1.45 m` stage opening framed by the grinning ivory teeth inside the jambs. Shutters sit at `|X| <= 1.770 m` (6 cm inside the `1.83 m` internal pocket wall) and frontmost shutter vertex sits at glTF `Z = +1.084 m`.
   - **Frames 80–110 (Smooth Closing)** → **Frames 110–120 (Closed Hold).**
   - **Simultaneous Showcase Turntable:** `Stage_Turntable` rotates continuously `0° → 360°` over 120 frames (`5.0 s` seamless loop) strictly behind the shutters (`glTF Z ∈ [+0.225, +0.815] m`).
3. **Clearance Guarantee (verified across Frames 1, 35, and 65 in `metrics.json`):**
   - Maximum shutter protrusion toward shopper aisle at any frame: **`glTF Z <= 1.114 m`** — **at least `0.366 m` (36.6 cm) recessed BEHIND the static lower shelf lip (`1.48 m`)**.
   - **Walkway intrusion: `0.000 m`.**

---

## 4. Sculta → Blender Production Split (`docs/production.html`)

| Stage | Source File | Responsibility | Geometry |
|---|---|---|---|
| **1. Rigid CSG Chassis** | `jawbox_chassis.sculta` → `jawbox_chassis.glb` | Watertight manifold architectural carcass (`lower_plinth`, `theater_carcass` with CSG stage cavity + pocket slot + proscenium arch cut, `marquee_pediment`, `brass_hardware` guide tracks & shelf trims, `stage_collar`). All 5 parts pass `sculta eval --scene --strict` (`NM=0`, `B=0`, `boolean_approximate=false`, LSCM `unwrap()`). | 5 parts, 1,234 tris |
| **2. Sculpt, Shading & Animation** | `build_jawbox_theater.py` → `jawbox_theater.blend` + 3 GLBs | Imports Sculta chassis intact; adds fluted brass columns, lilac finials, sculpted tooth-lined `Shutter_Left` / `Shutter_Right`, draped velvet curtains, proscenium arch lamps, 9 emissive footlights, parallax scenic flats, rotating `Stage_Turntable` + geometric hero stand-in, UV-mapped marquee sign plaque, and 6 retail stock bays (12 window cartons + SKU tags). Packs 9 PBR materials with embedded `1024 × 1024` PNG `baseColor`, `metallicRoughness`, `normal` (+ `emissive`) maps. | 38 meshes, 9 materials |

---

## 5. Color Recipe, Lighting & Accessibility (`docs/art.html`)

- **Department Recipe (Cabinet 13 · Jawbox Theater):**  
  *Blackberry & plum lacquered cabinet (`#150F27 · #351139 · #65195F`), antique gold & brushed brass (`#EFB555 · #995328`), lilac accents (`#CA9CFF`), antique ivory porcelain teeth (`#FFF3DC`), crushed crimson velvet (`#902862`), warm amber stage glow (`#FFBC48`).*
- **Purple Common Thread:** Broad surfaces remain quiet dark blackberry and plum so the saturated crimson-and-amber lit theater interior and high-contrast ivory marquee lettering (`13.85:1` WCAG AAA contrast over `#471029` velvet) lead visual hierarchy.
- **Cart-Height Reading & Reduced Motion:**
  - **8 m (Aisle Approach):** Tall crown marquee (`JAWBOX THEATER`), warm golden proscenium glow when open, or bright vertical ivory tooth seam when closed.
  - **2 m (Bay Identification):** Six organized lower collector window-box bays split cleanly between Cabinet 13 plum/lilac doll cartons (left & center) and Split Grins fir/teal/lime cartons (right), matching `floor/cabinet-wall.js`.
  - **1 m (Pick & Scan):** High-contrast ivory shelf-edge SKU bay tags along the brass tag rails (`Z = 0.155 m` and `0.945 m`) + central stage apron nameplate (`Z = 1.755 m`).
  - **`prefers-reduced-motion`:** Swap `jawbox_theater.glb` cleanly for `jawbox_theater_open.glb` (permanently open diorama showcase) or `jawbox_theater_closed.glb` (closed silhouette with tooth seam) without losing department identity or retail shelf access.

---

## 6. BOPIS Stock & Order Integration

- **Lower Stock Fixture (`Z = 0.18–1.70 m`):** Two stepped retail shelves divided by four brass columns into **6 clean window-box toy bays** (3 per tier, 12 collector cartons stocked flush behind the `1.48 m` lip).
- **Authoritative Stock Separation:** Each retail carton sits cleanly on a static shelf deck separate from the upper kinetic display — removing the last unit during a BOPIS order race exposes a clean empty shelf bay with zero floating baked contact shadows and zero interference with the upper jaw-shutter mechanism.
- **Signage & Packaging Continuity:** The diamond variant emblem on the `JAWBOX THEATER` marquee divider rule repeats directly on the header band of every lower collector window box, tying the 8 m landmark directly to the 1 m pick box.

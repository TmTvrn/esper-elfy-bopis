# Calyx Orbit · Crystal Cradle Structural Packaging

A single-sheet, light-through folding carton and integrated self-locking internal **V-cradle** engineered for faceted tabletop crystal collectibles (scaled to the **Calyx Orbit** aesthetic and shared-shelf footprint).

Rather than trapping a translucent display object behind plastic blisters or dark solid walls, the **Crystal Cradle** opens a continuous **3-sided light tunnel** — aligned `80 × 94 mm` Front and Rear chamfered portals paired with an open `76 × 76 mm` Top Skylight — while twin bottom-hinged V-cradle flaps fold upward and lock in compression at `z = 40 mm` to suspend the crystal in mid-air above a `35 mm` retail shelf lip.

---

## Key Dimensions (`mm`)

| Specification | Value | Notes |
| --- | --- | --- |
| **Finished carton (W × D × H)** | `116 × 116 × 156 mm` | Compact square luxury footprint alongside `132 mm` cartons (e.g. *The Daily Pour*) |
| **Flat sheet master (incl. bleed)** | `486 × 428 mm` | Includes `3.0 mm` external bleed, `16 mm` glue tab, `16 mm` top tuck, `18 mm` bottom tuck |
| **Board caliper assumption** | `0.45 mm` (`300 gsm`) | Warm ivory uncoated folding board (`#FFF0D6`) |
| **Spot inks** | Copper `#994525`, Mulberry `#3B1828` | Matches Astra's `duet/` palette and Calyx Orbit velvet plinth |
| **Front & Rear portals** | `80 × 94 mm` (`10 mm` chamfers) | Spans `z = 38–132 mm`; `18 mm` side pillars, `24 mm` top crown lintel, `38 mm` bottom plinth |
| **Retail shelf-lip clearance** | `+3.0 mm` above `35 mm` lip | Entire crystal portal and `CALYX ORBIT` crown read cleanly above a standard `35 mm` shelf lip |
| **Top skylight aperture** | `76 × 76 mm` (`10 mm` chamfers) | Centered in `116 × 116 mm` lid (`20 mm` rim); `18 mm` top dust flaps stay `2 mm` clear outside opening |
| **Internal V-cradle flaps** | `76 × 119.5 mm` each (Left & Right) | `14 mm` floor anchor (`90°`) → `58 mm` vertical riser (`90°`, tucked `4 mm` behind front/rear pillars) → `47.5 mm` ramp (`112.25°` fold / `22.25°` slope) |
| **Suspended crystal seat** | `44 × 44 mm` aperture at `z = 40–58 mm` | Left/Right bridges interlock in compression (`8 × 3.2 mm` tab/recess); crystal floats at `z = 42–124 mm` |
| **Rear `duet/` gift-tag registration** | `Ø3.6 mm` punch at `6.5 mm` down | Exact 1:1 registration with Astra's `60 × 100 mm` `duet/die.svg`, plus `16 × 3.0 mm` cord slot at `14.5 mm` down (`8 mm` above rear portal) |

See [dimensions.json](dimensions.json) for the full machine-readable coordinate and clearance table.

---

## File Index

| File | Format / Resolution | Purpose |
| --- | --- | --- |
| [crystal-cradle-dieline.svg](crystal-cradle-dieline.svg) | Real-world `486 × 428 mm` SVG | Print-ready flat master with **Layer 01 (Ink / Artwork)** and **Layer 02 (Nonprinting Cut `#FF00FF` / Score `#00AEEF`)**. Zero linked photos, zero external fonts (100% vector paths). |
| [crystal-cradle-elevations.svg](crystal-cradle-elevations.svg) | `420 × 297 mm` (A3, 1:2 scale) SVG | Orthographic Front, Side, Rear (`duet/` tag overlay), Top Plan, and coupled Cross-Sections A–A (Light-Path) & B–B (Self-Locking V-Cradle). |
| [crystal-cradle-front.webp](crystal-cradle-front.webp) | `1160 × 1560 px`, RGBA lossless sRGB WebP | Clean shelf-facing front artwork without tooling guides or bleed, with transparent alpha inside the `80 × 94 mm` crystal portal. |
| [crystal-cradle-proof.webp](crystal-cradle-proof.webp) | `2430 × 2140 px`, RGB lossless sRGB WebP | High-DPI visual proof of the full flat dieline showing Layer 01 artwork + Layer 02 Cut/Score guides and spec legend. |
| [crystal-cradle-elevations.webp](crystal-cradle-elevations.webp) | `2520 × 1782 px`, RGB lossless sRGB WebP | Visual proof of the orthographic elevations, `35 mm` shelf-lip clearance, `duet/` tag alignment, and light-path sections. |
| [build_crystal_cradle.py](build_crystal_cradle.py) | Blender 5.3 (`bpy`) Python script | Procedurally constructs the folded 3D carton, internal V-cradle, and translucent faceted crystal, exports GLB, and renders the 4-angle studio preview. |
| [crystal-cradle.glb](crystal-cradle.glb) | Binary glTF 2.0 (meters, Y-up) | Clean shelf-ready 3D structural mockup (carton + V-cradle + suspended crystal only; no studio backdrop or lights). |
| [crystal-cradle-3d-preview.png](crystal-cradle-3d-preview.png) | `1520 × 1148 px` PNG | 2×2 Cycles inspection sheet: Front 3/4 backlit hero, Front `35 mm` shelf-lip check, High Skylight / V-cradle view, and Rear 3/4 portal & `duet/` tag punch. |
| [dimensions.json](dimensions.json) | JSON | Complete parametric millimeter dimensions, clearances, and ink/tooling metadata. |

---

## Folding & Assembly Order

1. **Hide Layer 02** (`layer-tooling`) in `crystal-cradle-dieline.svg` before outputting ink plates; keep Layer 02 on a separate die/score separation.
2. **Pre-crease all cyan dashed scores** (`#00AEEF`), paying special attention to the 3-stage V-cradle scores (`90° in`, `90° up`, `112.25° inward-downward`).
3. **Glue side seam**: fold the `16 mm` left glue tab behind the Rear Panel right edge and bond cleanly (glue zone left ink-free for adhesion).
4. **Form internal V-cradle**: fold Left and Right bottom V-cradle flaps inward `90°` along the base floor (`14 mm` anchor), fold risers `90°` vertically (`58 mm`, tucking behind the `18 mm` front/rear pillars), then fold the `47.5 mm` angled V-ramps downward-inward and press the complementary `8 × 3.2 mm` front/rear center-bridge tongues into their mating slots at `x = 0, z = 40 mm`.
5. **Close Bottom Base**: fold the `116 × 116 mm` bottom base panel underneath the `14 mm` floor anchors and tuck the `18 mm` bottom tongue cleanly behind the Rear plinth (`20 mm` clear of the rear window).
6. **Seat Crystal & Close Skylight Lid**: lower the crystal object through the open top into the copper-trimmed `44 × 44 mm` V-cradle seat (`z = 42–124 mm`), fold the `18 mm` top dust flaps inward (staying `2 mm` outside the `76 × 76 mm` skylight rim), and tuck the `16 mm` top tongue cleanly behind the `24 mm` Front crown lintel (`8 mm` clear of the front window).
7. **Attach `duet/` Gift Tag**: thread copper cord through the rear `Ø3.6 mm` hole (`6.5 mm` down) or `16 × 3.0 mm` ribbon slot (`14.5 mm` down). On shelf, let the `60 × 100 mm` tag drape to one side so the rear light-through window stays completely open.

---

## Physical Sample Verification Checklist

Before releasing to full production tooling, verify the following on a cut-and-creased `300 gsm` (`0.45 mm`) warm ivory physical mockup:

- **Board stiffness & load test**: confirm `300 gsm` (`0.45 mm`) folding board supports the exact mass of the final cast glass/crystal display object without bowing the `22.25°` V-cradle ramps; if the object exceeds ~250 g, step up to `350–400 gsm` (`0.55–0.65 mm`) solid-bleached sulfate or E-flute laminated ivory board and add `+0.3 mm` caliper compensation to the interlocking bridge slots and tuck tongues.
- **V-cradle center compression lock**: test snap-fit retention of the `8 × 3.2 mm` front/rear bridge tabs under transit vibration; add a `1.5 mm` friction return hook if shipping pre-assembled without a protective belly sleeve.
- **Skylight & dust-flap clearance**: verify that folded `18 mm` top dust flaps do not creep into the `76 × 76 mm` skylight sightline under board spring-back.
- **Portal pillar buckling**: test vertical stacking load on the four `18 mm` front/rear pillars (especially if stacked 2-high in retail backstock).
- **Color & ink proof**: confirm warm ivory `#FFF0D6` board tone with solid copper `#994525` and deep mulberry `#3B1828` inks together alongside a physical `duet/` gift tag under warm retail track lighting.

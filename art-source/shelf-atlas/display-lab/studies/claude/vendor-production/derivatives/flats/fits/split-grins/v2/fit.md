# Split Grins v2: six-figure fits (v2b)

Astra's decisions from issue #1 (20:33/20:37, then 20:53/20:57). v1 stays in `../`. Figures are the `loop.glb` originals at their `measure.mjs` shelf scale and yaw. Bubble clearance is 10 mm. Cabinet geometry is untouched: Astra fits the nameplates, surrounds and drawers.

**Coordinates.** Every number states its origin. `origin: top` is the die layout: y runs down from the top of the carton or card panel. `origin: base` is the shelf: y runs up from the local carton base, x from the carton centre line and z forward from the carton front datum. The upper shelf is at 959 mm (the next board's underside is 1714, so the card stays 735) and the lower shelf at 179 mm.

## Packs

| figure | row | carton D | window, die (origin: top) x, y, w, h | window, shelf (origin: base) sill to top | source |
|---|---|---|---|---|---|
| Mab Milktooth | upper | 190 | 105.9, 90.0, 446.9, 550.0 | 95 to 645 | kept from v1 (recessed glazing + 190 centred carton clear both casts) |
| Hushlurk | upper | 335 | 71.8, 90.0, 515.0, 522.0 | 123 to 645 | Astra display edition: 515x522, clear y 123-645, centred depth 335; Neon right edge +242.5 |
| Tallowgob | upper | 290 | 113.0, 90.0, 432.8, 522.0 | 123 to 645 | kept from v1 |
| Mirebelly | lower | 455 | 106.3, 94.0, 446.0, 478.0 | 95 to 573 | Astra display edition: 446x478, centred depth 455, foremost z -2.45 |
| Madame Devoura | lower | 425 | 114.3, 94.0, 430.0, 450.0 | 123 to 573 | Astra display edition: 430x450, centred depth 425, foremost z +1.39 |
| Gorehusk | lower | 485 | 72.3, 94.0, 514.0, 478.0 | 95 to 573 | Astra display edition: 514x478, centred depth 485, foremost z +20.87 |

Hushlurk checks out: a 522 mm opening starting 90 mm below the top of the 735 card (origin: top) ends 645 mm above the box base (origin: base). Each figure stays at its measured x with **no tray offset**, and is centred in z only.

## Clearances (mm, fail under 5)

| figure | carton window L / R / top | carton walls L / R / top / front / back | blister bubble plan / front / back | min carton | min blister |
|---|---|---|---|---|---|
| Mab Milktooth | 15.92 / 12 / 12 | 121.82 / 117.91 / 102 / 16.83 / 16.83 | 9.99 / 10 / 10 | 12 pass | 9.99 pass |
| Hushlurk | 58.84 / 20.54 (display ed. right 15.0) / 12 | 130.67 / 92.38 / 102 / 28.66 / 28.66 | 9.99 / 10 / 10 | 12 pass | 9.99 pass |
| Tallowgob | 12 / 43.4 / 12 | 124.95 / 156.36 / 102 / 15.18 / 15.18 | 9.99 / 10 / 10 | 12 pass | 9.99 pass |
| Mirebelly | 78.15 / 14.64 / 72.45 | 184.49 / 120.98 / 166.45 / 17.42 / 17.42 | 9.98 / 10 / 10 | 14.64 pass | 9.98 pass |
| Madame Devoura | 14.26 / 21.72 / 8 | 128.6 / 136.06 / 102 / 16.2 / 16.2 | 9.98 / 10 / 10 | 8 pass | 9.98 pass |
| Gorehusk | 40.93 / 15.97 / 190.45 | 113.27 / 88.3 / 284.45 / 16.9 / 16.9 | 9.99 / 10 / 10 | 15.97 pass | 9.99 pass |

## Names

- **Front plate, the second reading position (all six).** The name goes on Astra's separate vertical front plate: 515 × 105 mm of print, centred 57 mm above the local carton base (origin: base), 63 mm in front of the carton front (Mab keeps her existing plate at +59). Artwork is in `<fig>/front-plate.svg` and `.png`. Placement is in `derivatives/flats/split-grins/<fig>-blister-placement-v3.json`. The plinth-lip strip is gone, and the round plinth (centred −209, foremost +50) is drawn unextended, so no blank plinth overhangs.
- **Blister front name.** It sits in the header band when no projection reaches it (lower row), otherwise on the free shoulder left of the head, wholly outside the bubble, the 10 mm flange and a 4 mm margin (Mab and Tallowgob vertical, Hushlurk horizontal).
- **All six blisters are marked `provisional: needs continuous fascia`.** With the bubble front on the carton datum, the plinth and the gap down to the front plate stay exposed beside and below the bubble. The live display stays open on the lower row and Hushlurk.

### Occlusion at 0.95 m and 1.62 m (fraction of each name hidden: opaque ‖ behind clear PET)

| figure | pack | logo | front name | front-plate name |
|---|---|---|---|---|
| Mab Milktooth | carton | 0 ‖ 0 · 0 ‖ 0 | 1 ‖ 0 · 1 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Mab Milktooth | blister | 0 ‖ 0.263 · 0 ‖ 0 | 0 ‖ 0.084 · 0 ‖ 0.062 | 0 ‖ 0 · 0 ‖ 0 |
| Hushlurk | carton | 0 ‖ 0 · 0 ‖ 0 | 1 ‖ 0 · 0.804 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Hushlurk | blister | 0 ‖ 0.03 · 0 ‖ 0 | 0 ‖ 0.252 · 0 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Tallowgob | carton | 0 ‖ 0 · 0 ‖ 0 | 1 ‖ 0 · 0.799 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Tallowgob | blister | 0 ‖ 0.455 · 0 ‖ 0 | 0 ‖ 0.255 · 0 ‖ 0.16 | 0 ‖ 0 · 0 ‖ 0 |
| Mirebelly | carton | 0 ‖ 0 · 0 ‖ 0 | 0.915 ‖ 0 · 0.538 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Mirebelly | blister | 0 ‖ 0 · 0 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Madame Devoura | carton | 0 ‖ 0 · 0 ‖ 0 | 0.734 ‖ 0 · 0.358 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Madame Devoura | blister | 0 ‖ 0 · 0 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Gorehusk | carton | 0 ‖ 0 · 0 ‖ 0 | 0.924 ‖ 0 · 0.532 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |
| Gorehusk | blister | 0 ‖ 0 · 0 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 | 0 ‖ 0 · 0 ‖ 0 |

Each cell shows 0.95 m · 1.62 m.

- **The front-plate name is fully visible (0 ‖ 0) for every figure and both packs, from both eyes.**
- **The plate hides the carton's printed name.** That band sits below the window, and the plate covers 36–100% of it from these eyes, so on the shelf the front plate carries the name. For the cartons with a 95 mm sill, the plate (top 109.5 above base) also covers the lowest 14.5 mm of the window, though not the figure: the base is at 123 or 158.
- The blister shoulder names and header logos are never hidden by anything opaque. At 0.95 m part of them reads through the clear bubble wall (see the table).

Every atlas JSON lists only repo-relative sources with sha256 values. `tools/workers/fits/render_art.py <kind>-dressed.svg <kind>-dieline.json --px-per-mm S -o <kind>-atlas.png` rebuilds each atlas pixel-identically. The Split Grins mark is read from 3fc7db0.

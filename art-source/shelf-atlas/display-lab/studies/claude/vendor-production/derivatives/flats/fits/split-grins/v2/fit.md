# Split Grins v2: six-figure fits

This applies Astra's fit decisions from issue #1 (20:33 and 20:37). v1 stays in `../`. All six figures are the `loop.glb` original meshes at their `measure.mjs` shelf scale and yaw. Upper row: shelf 959, card and carton 658.67 × 735, which the next board's underside at 1714 caps. Lower row: shelf 179, 658.67 × 667. Bubble clearance stays at 10 mm. Cabinet geometry is untouched. Game mm.

Each `<figure>/carton|blister/renders/` folder holds front views at 1.62 m and 0.95 m (1.4 m out), a 3/4 view and a top-down cutaway, each in colour and gray, plus a sheet.

## Packs

| figure | row | carton D | window W × H (front-local x, y) | source |
|---|---|---|---|---|
| Mab Milktooth | upper | 190 | 446.9 × 550.0 @ 105.9, 90.0 | kept from v1 (recessed glazing + 190 centred carton clear both casts) |
| Hushlurk | upper | 335 | 515.0 × 522.0 @ 71.8, 90.0 | Astra display edition: 515x522, clear y 123-645, centred depth 335; Neon right edge +242.5 |
| Tallowgob | upper | 290 | 432.8 × 522.0 @ 113.0, 90.0 | kept from v1 |
| Mirebelly | lower | 455 | 446.0 × 478.0 @ 106.3, 94.0 | Astra display edition: 446x478, centred depth 455, foremost z -2.45 |
| Madame Devoura | lower | 425 | 430.0 × 450.0 @ 114.3, 94.0 | Astra display edition: 430x450, centred depth 425, foremost z +1.39 |
| Gorehusk | lower | 485 | 514.0 × 478.0 @ 72.3, 94.0 | Astra display edition: 514x478, centred depth 485, foremost z +20.87 |

Lower-row window tops sit at 573, so the header band is 94 mm deep. Window bottoms are at max(95, base − 35), as in v1. Each figure stays at its measured x with **no tray offset**. Only z is centred.

## Clearances (mm, fail under 5)

| figure | carton window L / R / top | carton walls L / R / top / front / back | blister bubble plan / front / back | min carton | min blister |
|---|---|---|---|---|---|
| Mab Milktooth | 15.92 / 12 / 12 | 121.82 / 117.91 / 102 / 16.83 / 16.83 | 9.99 / 10 / 10 | 12 pass | 9.99 pass |
| Hushlurk | 58.84 / 20.54 (display ed. right 15.0) / 12 | 130.67 / 92.38 / 102 / 28.66 / 28.66 | 9.99 / 10 / 10 | 12 pass | 9.99 pass |
| Tallowgob | 12 / 43.4 / 12 | 124.95 / 156.36 / 102 / 15.18 / 15.18 | 9.99 / 10 / 10 | 12 pass | 9.99 pass |
| Mirebelly | 78.15 / 14.64 / 72.45 | 184.49 / 120.98 / 166.45 / 17.42 / 17.42 | 9.98 / 10 / 10 | 14.64 pass | 9.98 pass |
| Madame Devoura | 14.26 / 21.72 / 8 | 128.6 / 136.06 / 102 / 16.2 / 16.2 | 9.98 / 10 / 10 | 8 pass | 9.98 pass |
| Gorehusk | 40.93 / 15.97 / 190.45 | 113.27 / 88.3 / 284.45 / 16.9 / 16.9 | 9.99 / 10 / 10 | 15.97 pass | 9.99 pass |

All 12 pass. Madame Devoura's 450 mm opening leaves 8 mm above her head (top 565 against a 573 window top). That passes but is the tightest. Hushlurk's display-edition right edge (+242.5) clears the 515 window by 15 mm.

## Blister names (v3 placement)

The name goes in the header band when no projection of the figure reaches it: orthographic, and from 0.95 m and 1.62 m eyes 1.4 m out. Otherwise it goes on the free card shoulder **left of the head**, at the largest size that stays 10 mm clear of every projection, above the plinth occlusion line and below the euro slot. A second name strip straddles the plinth's front top edge, 40 mm in front of the bubble (the card foot folded forward). That assumes Astra's plinth runs at least 40 mm in front of the bubble.

| figure | front name | plate mm (short side) | 0.95 m: logo / name / lip, opaque ‖ behind PET | 1.62 m: same |
|---|---|---|---|---|
| Mab Milktooth | shoulder left of the head, vertical (reads bottom to top) | 81 × 460 (81) | 0 / 0 / 0 ‖ 0.366 / 0.132 / 0 | 0 / 0 / 0 ‖ 0 / 0.095 / 0 |
| Hushlurk | shoulder left of the head | 245 × 63 (63) | 0 / 0 / 0 ‖ 0.177 / 0.363 / 0 | 0 / 0 / 0 ‖ 0 / 0 / 0 |
| Tallowgob | shoulder left of the head, vertical (reads bottom to top) | 84 × 365 (84) | 0 / 0 / 0 ‖ 0.763 / 0.385 / 0 | 0 / 0 / 0 ‖ 0 / 0.239 / 0 |
| Mirebelly | header band (clear of the figure in all three projections) | 269 × 40 (40) | 0 / 0 / 0 ‖ 0 / 0 / 0 | 0 / 0 / 0 ‖ 0 / 0 / 0 |
| Madame Devoura | header band (clear of the figure in all three projections) | 269 × 40 (40) | 0 / 0 / 0 ‖ 0 / 0 / 0 | 0 / 0 / 0 ‖ 0 / 0 / 0 |
| Gorehusk | header band (clear of the figure in all three projections) | 269 × 40 (40) | 0 / 0 / 0 ‖ 0 / 0 / 0 | 0 / 0 / 0 ‖ 0 / 0 / 0 |

- With the head over the old header name, the projected overlap was 40.5% (Hushlurk) and 63.4% (Tallowgob). Mab's ring arm reached 1% of it. All three now use the shoulder.
- Tallowgob's raised arms also crossed the grins mark (7.9% at 0.95 m), so the mark slides along the header band to a clear spot.
- **v2.1 fix.** The v2 shoulder plates ran into the bubble footprint, which is a die-cut hole in the card, so Tallowgob read only "TALL…". Each shoulder plate now sits wholly on the card outside the bubble and its 10 mm flange, with at least a 4 mm margin. Mab and Tallowgob go vertical in the left strip (reading bottom to top, 81 and 84 mm wide). Hushlurk fits horizontally above the bubble's left shoulder (63 mm tall). Every short side is at least 48 px at the 1.62 m view (Mab 81 px, Hushlurk 53 px, Tallowgob 70 px).
- **Opaque occlusion is 0% for every probe from both eyes.** Behind-plastic counts separately. The bubble's side wall projects up to about 55 mm outward from a centred eye, so part of the shoulder plate reads through clear PET: Mab 13% / 10%, Hushlurk 36% / 0%, Tallowgob 39% / 24% (0.95 m / 1.62 m). At 0.95 m the crown also puts the header logo behind PET (Mab 37%, Hushlurk 18%, Tallowgob 76%). Nothing is hidden, but a fair share is read through plastic. The lip strip is 0% in both classes.
- Placement files: `derivatives/flats/split-grins/<fig>-blister-placement-v3.json` for all six. Each card's projected occupancy is in `<fig>/occupancy-card.png`.

Sources and per-view probe pixel counts are in `fit.json`.

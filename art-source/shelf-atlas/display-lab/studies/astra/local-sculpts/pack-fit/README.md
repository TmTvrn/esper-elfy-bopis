# Split Grins · Crown and window fit

**Astra review · Cabinet 13 · game millimetres.** Start with [Crown and Window.png](Crown%20and%20Window.png). The [dielines](Dielines) contain four proposed layouts and one alternative. [placements.json](placements.json) carries the measurements. All coordinates below use the front panel’s upper-left corner, with x right and y down.

[Camera measurements in TSV](sightlines.tsv) cover both eye heights at 1,400 mm from the bubble front and at 1,400 mm from the backing card. Madame Devoura’s window is flat, so those origins coincide. See the two iris projections in [placements.json](placements.json). All measurements use game millimetres.

## Upper shelf

Keep the 658.67 × 735 cards, hanger slots, formed bubbles, bases, shelf heights and front nameplates. Move only the Split Grins mark. The proposed layouts retain the full 165.33 × 46.5 print. Tallowgob reads bottom to top.

| Figure | Existing x, y | Proposed x, y | Rotation | Cart view behind PET, vendor → estimate | Predicted gap at cart eye |
|---|---|---|---:|---:|---:|
| Mab Milktooth | 82, 33.5 | 11, 11 | 0° | 26.3% → 0% | 15.98 |
| Hushlurk | 82, 33.5 | 11, 11 | 0° | 3.0% → 0% | 55.88 |
| Tallowgob | 38, 33.5 | 601.17, 11 | −90° | 45.5% → 0% | 51.79 |

Tallowgob’s rotated footprint is 46.5 × 165.33. The percentages describe the rectangular logo area seen through transparent PET. The vendor found zero opaque masking. The gaps measure distance on the projected card plane. The existing physical film and figure clearances stay unchanged.

**Why the reports differ.** The vendor’s v2b camera is 1,400 mm from the bubble front. At a 950 mm eye, projecting the clear shell onto the printed card gives current overlap estimates of 26.12%, 3.13% and 45.22% in table order. Measuring 1,400 mm from the card moves the viewer closer and gives 36.37%, 17.55% and 76.10%, close to the earlier report. These figures use the same die outlines. The recommended marks clear both conventions at 950 and 1,620 mm. The smallest projected gap is 5.88 mm for Mab at the closer position.

**Optional horizontal Tallowgob.** The alternate SVG uses a 120 × 33.75 mark at (12, 12). It leaves 8.31 mm of projected space from the v2b cart camera. At 1,400 mm from the card, 14.07% still falls behind PET. The vertical version keeps the larger type and avoids that crossing.

## Madame Devoura

Keep the 658.67 × 667 × 425 carton, 407 figure scale, 158 base and 123 sill. Rotate the original Loop figure from −0.296 radians to 0. Keep x at the carton center and center the rotated depth bounds at z = −212.5 from the front. The six gold eyes on the dress and its open jaw now face the viewer together. The pale decoy face remains part of the sculpt.

| Item | Current | Proposed |
|---|---|---|
| Rounded aperture x, y, width, height | 114.335, 94, 430, 450 | 114.335, 74, 430, 470 |
| Corner radius | 12 | 12 |
| Centered logo width × height, y | 263.11 × 74, 10 | 192 × 54, 10 |
| Head to window top | 8 | 28 |
| Left / right to window | 14.26 / 21.72 | 20.25 / 20.25 |
| Front / back to carton | 16.20 / 16.20 | 17.27 / 17.27 |
| Standing eye projection of amber facial irises, y | 78.03–89.39 | 80.23–92.70 |

The current 94 mm cut covers both facial irises from the 1,620 mm eye. The new 74 mm cut leaves **6.23 mm above the iris pair**. The hair and comb remain partly behind the header from that height. Both eyes are visible from the cart. The smaller logo retains 10 mm of board above and below the art.

## Scope and reproduction

- Source checkout `cabinet-cleanup` at `5d823224`. Under `art-source/shelf-atlas/display-lab/`, use `studies/claude/vendor-production/derivatives/flats/fits/split-grins/v2/fit.json`, its dressed SVGs and dielines, and the v3 placements in `derivatives/flats/split-grins/`. The camera definitions come from `tools/workers/fits/{gen.py,v2b.py,render.html}` in vendor-production.
- The main checkout’s hydrated `scenery/loop.glb` matches the isolated checkout’s LFS hash. The sheet uses its original casts with measured shelf scales and yaws, the coral mark in `studies/astra/finishing/grins/` and the vendor’s plum stock. The preview uses a local triangle rasterizer and flat color. It shows the upper 225 mm of each card and crops of the lower carton. The blue contour represents the projected PET envelope. The opening for Devoura uses the original 12 mm corner radius.
- The estimate projects the full extrusion and 10 mm flange onto the card, then intersects their convex envelope with the logo box. It omits bevel shading and pixel sampling. Devoura’s sightline uses the 92 golden head-band vertices of `maw_maiden`. The study excludes alternate Neon casts, reflections, shelf hardware, surrounding trim and the continuous fascia still needed for blisters. Check the actual fascia against the 74 mm opening before integration. This is an offline geometry proposal. No game render, production atlas or physical proof was made.
- SVGs embed the referenced original vector art. Blister backs retain the vendor’s live text and its Inter font requirement. The carton’s companion JSON describes its revised cut. Shelf placement and camera measurements are in `placements.json`.

To rebuild the SVGs and measurement data with Python 3 and NumPy, supply the isolated checkout, the hydrated mesh pack and a separate output folder.

```sh
python3 crown_fit.py "/path/to/cabinet-cleanup/esper-elfy-bopis" "/path/to/loop.glb" "/tmp/sg-crown-fit"
```

# The Daily Pour · Ring Cup

One illustrated folding carton for the hollow-foot cup on the Loop café shelf. The counter art [retail/daily-pour-blue-coffee](../../production/series/retail/daily-pour-blue-coffee.png) informed the lettering, pour and palette. The blue sleeve follows [studies/finish-cobalt-glaze](../../production/series/studies/finish-cobalt-glaze.png). The wordmark, small capitals and illustrations are editable paths. The artwork has no linked photos or font dependencies.

## Flat master

Open [cup-carton.svg](cup-carton.svg) at actual size. The 556 × 466 mm page includes an 18 mm glue tab, two 19 mm tuck tongues and 3 mm of external color bleed. The proposed finished size is 132 × 132 × 154 mm for one lightweight display cup. The design assumes thin folding stock. Board caliper, protective insert, load strength and product clearance still need a physical sample.

Layer 01 holds the artwork. In layer 02 the solid magenta path cuts and the dashed cyan path scores. Hide layer 02 for ink output. The [WebP proof](cup-carton.webp) shows both layers. Fold the tab behind the concentric-ring side, glue the seam, fold the dust flaps inward and tuck the two ends from opposite sides. The lid turns 180° on the sheet to read from the front.

## Clean shelf faces

Each name below has an independent SVG and a matching sRGB WebP without guides, bleed or the thumb notch. Use these files on the rectangular carton mesh.

| File stem | Position | Pixels |
| --- | --- | --- |
| cup-front | Wordmark and cup | 792 × 924 |
| cup-pour | Right side, cream stream | 792 × 924 |
| cup-back | Enlarged grip | 792 × 924 |
| cup-rings | Left side, overhead view | 792 × 924 |
| cup-top | Upright lid | 792 × 792 |
| cup-base | Bottom | 792 × 792 |

## Fold it on screen

With the game dependencies installed, run `node build.mjs > /tmp/Daily-Pour.html` from this directory. Open the resulting private file in a WebGL 2 browser. It includes the source sheet, renderer and license.

Drag to rotate, use the wheel to zoom or focus the carton and press the arrow keys. **Watch it fold** moves the side seam, short dust flaps, tuck tongues and outer panels in turn. Pause or scrub the slider to inspect a fold. The guide switch reveals cut and score marks. Export the complete sheet or the art layer alone.

The view uses millimetre hinge positions and a small clearance between overlapping faces. It approximates thin card without simulating material stiffness, adhesive or the weight of the contents. Changes to the flat dimensions or trim require matching changes to the panel coordinates in `fold.js`.

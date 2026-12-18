# Gunkworks · High window carton

The top of Bubblepox now clears the carton at the low shelf. The opening reaches **252 mm above the base**, up from 144.3 mm. The pump, hose, cup, paddle and collars keep their [original packed positions](../measurements.json). The outer carton remains 420 × 320 × 200 mm.

| Standing · 1,650 mm | Cart · 950 mm |
|---|---|
| ![The full teal pump crown and purple stirrer below the title](standing.webp) | ![Bubblepox and the graduated lime cup from the lower angle](cart.webp) |

These isolated views draw the same meshes, clear film and six printed faces as the live shelf. Both cameras sit 1,650 mm in front of the window. [Compare the 1,620 mm view](eye-1620.webp) with [Claude’s earlier fit](../../../../claude/vendor-production/derivatives/flats/fits/gunkworks/v2/renders/front_eye_1620.png).

## On the shelf

| Standing · 1,650 mm | Cart · 950 mm |
|---|---|
| ![Both packed kits on the live Goo Crew shelf from standing height](shelf-standing.webp) | ![Both kits with the pump and stir station from the cart](shelf-cart.webp) |

The in-store cameras face both stock lanes from 1,650 mm in front of the first row. To repeat the framing at 1,136 × 710 pixels, place the camera at world X −21.506 m and Z 28.462 m, then aim at (−21.68, 0.385, 26.73) m. Use 22° vertical field of view when standing or 28° in the cart.

## Fold and print

[Complete artwork](carton.svg) · [Knife and crease layers](dieline.svg) · [Panel measurements and source hashes](dieline.json) · [Face](front.svg) · [Lid](lid.svg)

Cut a 366 × 230.2 mm opening with 20 mm corner radii. The upper left corner of its bounding box is 27 mm across and 68 mm down from the top left of the front panel. The lower rail stays 21.8 mm high. Above the opening, the 40 mm tongue has a further 28 mm of solid board before the film. This is a game-scale reverse tuck. Allow for stock thickness before physical manufacture.

The outlined title sits between a flask and a pressure gauge. The full illustrated mark moves onto the lid. The right spine, reverse, base and left panel use the earlier print, including the prototype notice. Keep the linked source art in place when opening the SVG files.

## Sightlines

The [projection report](sightlines.json) checks all 6,469 referenced vertices of the [five-part GLB](../gunkworks-packed.glb) at the front plane and 1.73 mm behind it. Each projected triangle lies within the opening when all its corners do, because the opening is convex. The figures include a 0.062 mm allowance at the curved corners for the renderer’s straight segments. These are clearances to the cardboard, independent of any overlap between the toys.

| Eye above floor | Highest point in projection | Top margin | Narrowest edge margin |
|---|---:|---:|---:|
| Cart · 950 mm | 190.514 mm | 61.486 mm | 6.810 mm |
| Original review · 1,620 mm | 230.083 mm | 21.917 mm | 16.895 mm |
| Standing · 1,650 mm | 232.583 mm | 19.417 mm | 17.346 mm |

The shelf is 223 mm above the floor. Both front boxes pass from the midpoint of the stock lanes at 1,531 mm distance. From the pump controls the nearer carton passes at all three heights, with 11.544 mm above the highest projection for a standing shopper. For the far carton, step across to face the pair. The reserve row feeds forward as the first row sells.

## Rebuild

Run these commands from the repository root with Node 24, the game dependencies, Inkscape and ImageMagick 7. The print command regenerates the vector art, both dielines and the lossless shelf atlas from the archived F1 files.

```sh
node art-source/shelf-atlas/display-lab/tools/gunkworks-print.mjs
node coordination/vendor/gunkworks/export-fit.mjs --check
node coordination/vendor/gunkworks/window-fit.mjs --check
node --test coordination/vendor/gunkworks/gunkworks.test.mjs art-source/shelf-atlas/display-lab/tools/gunkworks.test.mjs
```

Omit `--check` to write fresh measurements or a new sightline report.

# Inside Cabinet 13

Astra’s [local display studies](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/) keep the Gallery names and existing pickup points. The four columns show the Gallery portrait, the original toy, the incoming sculpt and the [installed finish](../../../../art-source/shelf-atlas/display-lab/floor/local-sculpt-finish.js). The outer carton photos use the walking and cart positions at the Cabinet stop, with a narrow lens to show the details. These views omit other figures, logos and labels.

## Matron Clutch

![Matron Clutch from the Gallery portrait to the fitted figure](matron-clutch.webp)

A second hand sprouts from the cracked amber pod. Lifting the other arm and turning the branch out at its root separates the two hands against the plum backing. Six slippers stand on the pink rim. The plinth beneath now ends at the rim’s underside, so the two surfaces no longer flicker between the slippers.

![Matron Clutch from walking height, at the carton and from cart height](matron-clutch-carton.webp)

The packed version’s fingertips came within 3.4 mm of the window. Seating both editions 22 mm deeper and shifting the figure 4 mm sideways gives the hands room without widening the box. Clearances at the front are 25.4 mm packed, 44.8 mm for the [incoming figure](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/matron_clutch/matron_clutch.glb) and 50.4 mm fitted.

![A full turn with eleven glossy amber pods and six slippers](matron-clutch-turns.webp)

The eleven pods simulate amber with painted depth and moving highlights. The shelf and pickup each draw one opaque mesh. If the study disappears, the two packed parts, including the old transparent shell, return together.

## Dame Pitch

![Dame Pitch with a hammered gold waist and split trails of black pitch](dame-pitch.webp)

[Dame Pitch](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/dame_pitch/dame_pitch.glb) fans her four pendants out at different angles. Each hand, its five gilt tips and the drips of black pitch turn together around the top of their strand. The closest point now sits 46.8 mm behind the window.

![Two aisle heights and a close look at the dark figure in Cabinet 13](dame-pitch-carton.webp)

The two coins keep their square black centers, and six threads cross the red smile. All thirty gold fingertips are visible at pickup and from both aisle heights.

![Dame Pitch from four sides, with an ivory wrap and a flowing veil](dame-pitch-turns.webp)

## Granny Tatter

![Granny Tatter, with the lavender lenses and net of stitches](granny-tatter.webp)

[Granny Tatter](../../../../art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/granny_tatter/granny_tatter.glb) leans toward her knitting. The two lavender lenses, five pins and single tooth follow the tilt. The loose ends spread out from a common knot.

![The knitting from walking and cart height and in the carton](granny-tatter-carton.webp)

One stitch rests on the colored rim. Both slippers hover as they do in the Gallery portrait. The lowest row of stitches stays inside the carton, with 69.5 mm between the figure’s foremost point and the front plane.

![A full turn showing the openwork in front and the mustard mantle behind](granny-tatter-turns.webp)

## Checks

Each figure has one opaque material, one connected assembly and four embedded 1,024 px maps. The fitted figures retain the triangle counts of the incoming meshes. Luma is the mean on the 0–255 scale over front pickup pixels with alpha at least 230.

| Figure | Packed triangles | Fitted triangles | Shells | Packed luma | Astra luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Matron Clutch | 11,212 | 11,046 | 226 | 110.8 | 84.6 | 107.8 |
| Dame Pitch | 10,488 | 10,370 | 207 | 55.9 | 50.5 | 85.4 |
| Granny Tatter | 5,959 | 5,782 | 126 | 137.1 | 100.1 | 126.8 |

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{local-sculpt-finish,neon,batch-five,batch-casts,cast-contacts,grins-display,casting,vendor-sculpt-12-finish,vendor-sculpt-13-finish}.test.mjs` in Bash. All 365 tests passed. [The local checks](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/local-sculpt-finish.test.mjs) exercise the packed, source and fitted clearances, individual details from three positions and Matron’s glass removal in either loading order.

The installed floor and `&cast=local` each fetched 129 GLBs once across 247 placements. All three new requests used `studies/astra/local-sculpts/`. The local comparison shows the original Astra meshes alongside other installed figures. Partial metadata with Matron and half the Neon pair fetched Matron and the previous matched pair. Empty metadata and `&cast=original` fetched zero studies. No requests failed. All twelve pickup images matched the installed shelf models pixel for pixel.

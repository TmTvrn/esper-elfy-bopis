# Save Sparky sculpt review · Crinkleton and Moplurk

These two [Gallery studies](../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js) complete the first eighteen Neon figures in the private [Display Lab](../../../art-source/shelf-atlas/display-lab/README.md). Their [finishing pass](../../../art-source/shelf-atlas/display-lab/floor/gallery-finish.js) runs on the loaded geometry once. It keeps the source files, textures, UVs and triangle indices intact. The regular shelf and the held toy share that geometry.

![Square Gallery reference, packed figure, unmodified study and finished figure for Crinkleton and Moplurk](gallery-finish.webp)

## What changed after the [likeness review](../../claude/round-3/neon-closeout.md)

**Crinkleton, Gallery 107.** A broader foil torso fills the gap beneath the face. The three short legs now tuck under the body. The inner ends of the eyebrows arch above brighter green eyes, and a warm silver lining catches the light across the grin. With no environment map in the shop, the old metallic finish lost almost all of its detail. Under the actual inspection lights, mean front-view luma went from 43.5 to 117.4. The fraction below 40 fell from 34.2% to 6.8%. Pixels above 250 fell from 378 to 102. Measurements use the 640 × 640 sRGB inspection canvas before compression, Rec. 709 channel weights and alpha of at least 230.

**Moplurk, Gallery 38.** The old broad gape is now a close grin. Two corner fangs stand out beyond the ten little teeth. The head tips down, and the longer snout carries its nostrils forward. Look for a low banded cap, broader cheek fins and muted yellow irises under dark lids. The climbing pack, tail, lime brush and splayed feet retain their source shapes.

![Front and three-quarter details of both faces in the original studies and after the final polish](gallery-faces.webp)

The [inspection renderer](../../../art-source/shelf-atlas/display-lab/floor/figure-preview.js) produced these views under the shop lights. A regular visit uses the finished figure. Add `&cast=gallery` to compare the unmodified study, `&cast=original` for the packed toy or `&cast=batch3` for Moplurk’s early design. The optional GLBs must be present for explicit comparisons.

![Both finished toys in all four inspection views](gallery-turns.webp)

## Fit and pickup

| Figure | Packed triangles | Finished triangles | Shells | Placements |
| --- | ---: | ---: | ---: | ---: |
| Crinkleton | 3,560 | 3,116 | 20 | 7 |
| Moplurk | 16,276 | 3,456 | 120 | 1 |

The seven Crinkletons share a single mesh. The first revision of the larger body overlapped the red wind-up button behind the 1.222 m bowling prize by 49 mm. The revised back and hip patches clear the button. A regression test checks every triangle against the bounding box of that cylinder expanded by 3 mm in every direction. Both toys now have one connected assembly, no self-crossings and a clear line of sight for pickup from 1.65 m and 0.95 m eye heights.

Chromium checked all 41 placements of these eighteen characters in six installation states. Full installation, the Gallery comparison and the Batch 5 comparison each fetched eighteen GLBs once. A partial installation containing one Cabinet file, Vitreel and Lux fetched four, including the two previous Cabinet sculpts. Missing metadata and the packed comparison fetched zero. Geometry, material, copy count and choice of finish matched between the shelf and inspection in every case. All six runs completed without failed requests. The eighteen optional GLBs total 39.67 MiB. Counting each distinct figure once, these sculpts use 62,596 triangles compared with 220,652 in the original packs. Counting each placement before distance culling gives 134,738 compared with 325,307.

Run `node --test tools/{neon,cast-contacts,batch-casts,batch-five,gallery-finish}.test.mjs` in Bash from `art-source/shelf-atlas/display-lab`. The source checksums pin the exact files. Moplurk’s teeth and claws share texture regions, so the finish uses the v3 head’s vertex order. Before replacing an export, check those ranges, rerun the tests and compare the new face in profile.

## On the floor

The first eighteen installed figures each matched their in-game pickup in two views. All 36 pre-compression canvas PNGs matched byte for byte after applying the [hall’s warm ambient, amber sun and blue fill](../../../art-source/shelf-atlas/display-lab/floor/hall.js) to the inspection renderer. This check includes the two finished faces. The original comparison sheet keeps the earlier input studies for reference.

| [Moplurk at Little Wild](moplurk-shelf.webp) | [Crinkleton at Catch Me](crinkleton-prize.webp) |
| --- | --- |
| ![Moplurk in front of the yellow trail marker and lantern at Little Wild](moplurk-shelf.webp) | ![Crinkleton selected inside Catch Me with the larger wind-up prize on the left](crinkleton-prize.webp) |

# Mirebelly through Swellcap

Nine [Display Lab](../../../../art-source/shelf-atlas/display-lab/README.md) figures go from 50,157 triangles in the packed fallback set to 23,604 in the [installed set](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-9-finish.js). The plates use the store's inspection camera to compare each toy with its Gallery portrait.

## Six feet behind the window

![Mirebelly, Chitinarch and Arc Welter beside the Gallery portraits, packed toys and Neon studies](welter.webp)

**Mirebelly** has six feet and four eyes above two rows of ivory teeth. Shortening the teeth and staggering the points opens a dark gap between the rows. The smaller two eyes now catch the light at the edges of the sockets.

![Mirebelly in the Split Grins carton, comparing the three editions with the same window and square art card](carton.webp)

The front of the Neon study projected 19.0 mm past the carton print. Compressing the figure along the carton depth and centering the result puts the installed toy 14.5 mm behind the print. Its narrowest margin at the die cut is 11.1 mm.

**Chitinarch** changes from pink to sea green as the shell turns. The dark pistons stop inside the three pointed boots. **Arc Welter** has a continuous diagonal strap and a bright eye in a dark visor. Nine sparks fall below the tongs. Their 180 triangles share the existing draw and use a free strip along the edge of the texture atlas.

## Take the cube with you

![Vessa Quell, Strawhollow and Scrapjaw compared with the original Gallery portraits](vessa.webp)

**Vessa Quell** used to leave a red frame on the shelf when picked up. The packed toy now carries [twelve red bars and eight gold corners](../../../../art-source/shelf-atlas/display-lab/floor/packed-cube.js) around the black bead. They add 208 triangles to the original 5,268. The Neon figure already has a cube. The installed finish turns the bead into view and fits the trousers inside the split coat.

**Strawhollow** sits 49 mm farther forward on the pincushion so the straw clears the cubby wall. **Scrapjaw** gains silver highlights on the teeth, bumper and exhausts. Moving the car forward and the key back leaves at least 13 mm between the toy and nearby solids above the base.

## Eyes above the shield

![Bulwark Oom, Dreadhinge and Swellcap in the same light before and after fitting](swellcap.webp)

**Bulwark Oom** looks over the shield with all three eyes visible. **Dreadhinge** turns to show four bent legs and a single eye between the teeth. **Swellcap** has a crooked grin. The cloth under the new smile comes from two turquoise stripes farther along the same texture. The glowing threads stop at the mouth.

## Measurements

Luma is the mean over pixels with alpha of at least 230 from each 640 px front pickup, on a scale of 0 to 255. All nine keep their four embedded maps.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mirebelly | 14,240 | 2,724 | 89.3 | 59.9 | 74.2 |
| Chitinarch | 5,744 | 2,772 | 101.6 | 67.8 | 127.9 |
| Arc Welter | 5,602 | 3,196 | 67.7 | 50 | 89.8 |
| Vessa Quell | 5,476 | 2,584 | 129.6 | 119 | 139.3 |
| Strawhollow | 5,083 | 2,808 | 131.1 | 106.1 | 123.5 |
| Scrapjaw | 4,020 | 2,536 | 114.9 | 47.6 | 91.7 |
| Bulwark Oom | 4,077 | 2,784 | 75.8 | 45.7 | 71.5 |
| Dreadhinge | 3,801 | 2,540 | 94.5 | 54.4 | 67.6 |
| Swellcap | 2,114 | 1,660 | 130.6 | 109.3 | 121.7 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test tools/{vendor-sculpt-9-finish,batch-casts,cast-contacts,grins-display}.test.mjs` in Bash. All 241 tests passed at this review. These cover the source hashes, UVs, shell contacts, carton and fixture margins, and direct pickup at both standing and cart height. Rays from the pickup camera hit all four of Mirebelly's eyes, Arc Welter's eye, Vessa's bead, all three of Bulwark Oom's eyes and Dreadhinge's pupil.

The browser registered 188 copies of 93 figures. The installed and `&cast=vendor9` runs fetched each GLB once. Partial metadata with Arc Welter, Mirebelly and half the Cabinet pair fetched four files including the earlier matched pair. Empty metadata and `&cast=original` fetched zero. The latter shows the untouched bead without the added frame. All five runs completed without failed requests.

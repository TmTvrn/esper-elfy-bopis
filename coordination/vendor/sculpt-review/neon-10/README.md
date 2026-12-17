# Level Dawn through Vertex Bruiser

The nine [installed figures](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-10-finish.js) use 18,960 triangles, down from 20,380 across the packed set. Rivet Warden, Gorehusk and Vertex Bruiser spend more triangles on the details that identify them in the Gallery. Six lighter models cover the difference.

## Read the faces

![Level Dawn, Batten Squall and Hexblight Totem compared at hand inspection distance](dawn.webp)

**Level Dawn** balances a plumb bob below a rule. Four small prisms make two red glints at the pencil and at the end of the beam. Each of the five orange lights above the six brass buttons stays visible from the pickup camera.

**Batten Squall** turns the nine cyan plates to one side and looks back over the forearm. Both gold eyes show in the dark slot. The four stone legs carrying the stack of slate now sit on the shelf.

**Hexblight Totem** has three masks at slightly different angles. The upper two pairs of eyes extend just beyond their brows so the green glow shows across all three faces.

## Under the brim

![Capblade, Kintsuga and Rivet Warden with the Gallery, packed toy, Neon study and installed figure side by side](capblade.webp)

**Capblade** lifts the near edge of the hat. Three gold eyes come out of the shade, with the back of each lens still inside the black mask. **Kintsuga** has a pair of dark inset eyes between the seams of gold.

**Rivet Warden** has two longer barrels and a pair of bolts that move with the visor. Both copies stand on their trays. The key has just over 6 mm of clearance at the back of the lower carton.

## A mouth between the shoulders

![Gorehusk, Hivelancer and Vertex Bruiser in the same pickup light before and after fitting](gorehusk.webp)

**Gorehusk** gains eight raised ribs following the four pale bands on each side. Twelve ivory teeth meet at the dark seam. The extra ribs add 160 triangles in the same draw as the body.

![Gorehusk in the Split Grins carton with its art card](carton.webp)

The front of the Neon study extended 37.1 mm beyond the print. The installed figure sits 37.9 mm behind it and has 28 mm of clearance in the window.

## Three mounts

![Hivelancer on the sloping board, Vertex Bruiser on the power-up pad and a second Bruiser inside the collector pack](mounts.webp)

These views isolate the [board](../../../../art-source/shelf-atlas/display-lab/floor/quest-shelves.js) and [power-up fixtures](../../../../art-source/shelf-atlas/display-lab/floor/island-casts.js) without signs or neighboring toys.

**Hivelancer** balances on a 380 mm coin raised 83 mm above its old position. The broader support catches all six feet and clears the rear tile even in the original Neon stance.

**Vertex Bruiser** leans into the punch with both feet planted. Moving the mint insert 46 mm deeper into the stand freed the raised glove. The same pose also fits in the collector pack.

## Measurements

Luma is the mean over pixels with alpha of at least 230 from each 640 px front pickup, on a scale of 0 to 255. Each installed toy keeps all four maps from the Neon study.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Level Dawn | 3,587 | 2,676 | 145.3 | 108 | 149.1 |
| Batten Squall | 3,262 | 2,730 | 91.4 | 120.9 | 117.1 |
| Hexblight Totem | 2,908 | 2,032 | 124.3 | 105.6 | 117 |
| Capblade | 3,018 | 2,020 | 106 | 45.4 | 83.6 |
| Kintsuga | 2,886 | 2,382 | 162.4 | 139.1 | 161.9 |
| Rivet Warden | 1,375 | 1,792 | 108.5 | 66.2 | 99.7 |
| Gorehusk | 1,108 | 2,740 | 73.6 | 47.2 | 77.5 |
| Hivelancer | 2,114 | 1,916 | 140.5 | 63.8 | 100.8 |
| Vertex Bruiser | 122 | 672 | 52.7 | 59.2 | 56.1 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-8-finish,vendor-sculpt-9-finish,vendor-sculpt-10-finish,batch-casts,cast-contacts,grins-display,island-stories}.test.mjs` in Bash. The 287 tests passed at this review. The fixtures support all eleven copies in their packed, Neon and installed forms. The tests also cover the source hashes, UVs, closed shells, contact, visibility at pickup and reach from both standing and cart height.

The browser registered 199 placements of 102 figures. Both the installed run and `&cast=vendor10` fetched every GLB once. Partial metadata with Level Dawn, Gorehusk and one Cabinet figure fetched four files including both Cabinet partners. Empty metadata and `&cast=original` fetched zero. No request failed in any of the five visits.

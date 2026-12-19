# Tidebauble through Boggleflop

The six [installed figures](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-11-finish.js) in this group use 16,544 triangles, down from 26,976 in the packed set. The pickup views use the same light as the store. The close-ups below each comparison isolate the toys and nearby fixtures, omitting signs and adjacent stock.

## Sea glass and gold

![Tidebauble, Nacrelle and Dreamdoor beside the Gallery, packed toy and Neon study](tidebauble.webp)

**Tidebauble** turns a little to the left, showing the amber eyes, bottle snout and barnacles. The blue feet and mint shell reflect the light when the toy turns in the hand.

**Nacrelle** has seven tapered gold curls. Each starts inside a shell and rises above the surface. The lower ribbons sweep out at different angles. Their color shifts through pink, green and pale blue as the viewer moves. The curls add 1,120 triangles in the same draw.

**Dreamdoor** swings the wooden panel and both sides of the brass knob around a shared hinge. The blue iris and the knob now both show from the pickup camera.

![The tall Tidebauble crest, the lyre window and Nacrelle on the bracelet display](mounts.webp)

The full-size Neon shell cut into the wall by 50 mm. Moving the [wave stand](../../../../art-source/shelf-atlas/display-lab/floor/bubbles-retail.js) forward leaves all three versions at least 20 mm clear. At the [lyre window](../../../../art-source/shelf-atlas/display-lab/floor/station-windows.js), moving the toy 32 mm forward and down 3.5 mm puts its feet on the mint disc with 17 mm to spare at the nearest bubble.

Nacrelle balances on a curled ribbon over the [center bracelet](../../../../art-source/shelf-atlas/display-lab/floor/islands.js). Widening the pearl cap from 306 to 370 mm seats the lowest tip.

## Keys, coils and spirals

![Wardenmoss, Snickerling and Boggleflop in four views from Gallery to installation](wardenmoss.webp)

**Wardenmoss** lowers the shoulder plate and looks out from beneath the hood. The raised palm faces forward, with all four fingers clear of the two yellow eyes. Eight green tufts along the hood and arms add 160 triangles. The keys pick up a dull brass reflection.

**Snickerling** tips one ear and bends the nearer hand toward the grin. The tip of the coiled tail touches the launch plate. **Boggleflop** leans over three planted legs with the tongue hanging to one side. The eyes tilt back to show the painted spirals.

![The lookout above the tower, Snickerling on the spring drum and Boggleflop above the wind-up stock](mounts-2.webp)

## Measurements

Luma is the mean over pixels with alpha of at least 230 from each 640 px front pickup, on a scale of 0 to 255. All six keep their four embedded maps.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tidebauble | 4,510 | 2,292 | 159.5 | 124.6 | 148.7 |
| Nacrelle | 6,708 | 3,804 | 174.9 | 104 | 162.2 |
| Dreamdoor | 4,266 | 2,608 | 142.5 | 125.8 | 138.5 |
| Wardenmoss | 4,466 | 3,220 | 113.2 | 59 | 87.8 |
| Snickerling | 4,306 | 2,456 | 168 | 105.2 | 125.2 |
| Boggleflop | 2,720 | 2,164 | 134.4 | 116.2 | 130.4 |

## Verification

From `art-source/shelf-atlas/display-lab`, run `node --test --test-concurrency=1 tools/{vendor-sculpt-11-finish,batch-casts,cast-contacts,prop-windows,pearl-palace,island-stories}.test.mjs` in Bash. All 272 tests passed at this review. In addition to the file hashes, UVs, closed shells and pickup checks, [the mount test](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/loft-mount.mjs) checks individual triangles against the fixtures and verifies support under the lowest points. The six characters have 22 placements at ten stops.

The browser registered 221 copies of 108 figures. Both the installed and `&cast=vendor11` runs fetched each GLB once. Partial metadata with Tidebauble, Boggleflop and half the Cabinet pair fetched four files including both Cabinet partners. Empty metadata and `&cast=original` fetched zero. All five visits completed without failed requests.

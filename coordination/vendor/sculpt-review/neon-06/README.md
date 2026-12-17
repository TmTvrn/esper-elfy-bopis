# Argent Drover through Lather Brill

Seven figures appear at nine stops in the [private Display Lab](../../../../art-source/shelf-atlas/display-lab/README.md). The left column uses the original square Gallery portraits. The remaining columns use the in-hand renderer with the packed model, the exported study and the [installed finish](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-6-finish.js).

## A falling arc of silver

![Argent Drover, Zippermaw, Vintner Sour and Stave Rumble compared with their portraits](drover.webp)

**Argent Drover** pours eight separate drops from the ladle into the hip flask. The exported stream looked like a dark cord under the store lights. The drops now follow a curved path in front of the scarf and grow smaller toward the flask. Bright and dark bands on the droplets, eyes and vessel move as the shopper turns the figure. The old stream’s texture island gives each new triangle its own space. This adds 100 triangles. The Clawbox drum cap now meets the soles.

**Zippermaw** has eight visible teeth around the open mouth. Both shoes and two parts of the back zipper had inward end caps. The [cap repair](../../../../art-source/shelf-atlas/display-lab/floor/cast-boot-caps.js) fixes just those 64 faces and their own normals.

**Vintner Sour** has two rows of narrow teeth around the green liquid. **Stave Rumble** grins through broader fangs behind the lit barrel. Each tooth turns around the root embedded in the jaw. The brass gallery and red curtains leave room for the raised arm and cask in both editions.

## Soap and sea spray

![Coverbreaker, Brimwinder Lull and Lather Brill compared with their portraits](bubbles.webp)

**Coverbreaker** picks up highlights around the rivets, with a warmer brown under the separate shoulder plates. **Brimwinder Lull** has nine drops around the curled stream. They add 180 triangles inside the original draw. The raised fist clears the bath display’s water jet. A foam bubble has moved forward to clear the other hand in both editions.

**Lather Brill** has three separate bubbles between the ring and the outstretched hand. A cutout in the large bubble lets the fingers show through. The glint and rim move with the view. This is a stylized film in one opaque draw. It has no refraction or sorted transparency.

## Measurements

Luma is the mean over pixels with alpha of at least 230 from each 640 px front pickup. Values run from 0 to 255. The source GLBs and four embedded maps per figure are unchanged.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma | Copies |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Argent Drover | 9,460 | 3,404 | 76.1 | 42.3 | 89.6 | 1 |
| Zippermaw | 4,199 | 3,064 | 100.2 | 88.2 | 104.3 | 2 |
| Vintner Sour | 14,831 | 3,512 | 95.3 | 77.1 | 98.9 | 1 |
| Stave Rumble | 11,673 | 3,484 | 91.1 | 77.7 | 99.3 | 1 |
| Coverbreaker | 11,708 | 3,632 | 91.3 | 50.8 | 93.5 | 2 |
| Brimwinder Lull | 9,336 | 3,138 | 96.6 | 81.2 | 110.6 | 1 |
| Lather Brill | 7,134 | 3,516 | 182.4 | 150.4 | 172.9 | 2 |

The seven figures go from 68,341 triangles to 23,750. Across ten copies before culling, the totals go from 91,382 to 33,962.

## Verification

Run `node --test tools/{vendor-sculpt-6-finish,batch-casts,cast-contacts}.test.mjs` in Bash from `art-source/shelf-atlas/display-lab`. Each assembled body remains connected. The only detached parts are the eight silver drops, nine spray drops and three floating bubbles. The finished meshes passed checks for winding, UV overlap and strict self-crossings. The display tests check all nine stops at 1.65 m and 0.95 m eye heights.

The browser checked 159 copies of 66 installed figures. The default and `&cast=vendor6` each fetched 66 GLBs once. Metadata with Brimwinder Lull, Argent Drover and half the Cabinet pair fetched four files including the previous matched pair. Empty metadata and `&cast=original` fetched zero. All five passes completed without failed requests. Brimwinder Lull and Vintner Sour replace both the opaque body and the transparent shell of their packed versions.

# Gallowsprig through Sowerby Drift

The [private Display Lab](../../../../art-source/shelf-atlas/display-lab/README.md) has eleven copies of these nine characters. Each plate starts with the square Gallery portrait and compares the packed toy, the Neon export and the [finished toy](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-7-finish.js) under the same pickup lights.

## Pulled by three strings

![Gallowsprig, Rook Emberfang and Hexgrin compared with their Gallery portraits](gallowsprig.webp)

**Gallowsprig** now hangs by the collar, wrist and hem in the little theater. The wrist thread is half as thick as the other two so it can travel between the long fingers. The three strings meet the puppet within 0.10 to 1.19 mm of their ends on the packed toy and within 0.12 to 5.15 mm on the new one.

**Rook Emberfang** has three curved claws of fire. A broad middle and a hot stripe through the red edge keep the blades separate in the hand. **Hexgrin** draws both spiral palms closer to the face. The pale points on the fingers still stand out against the striped arms.

## Metal, copper and shadow

![Matron Caliper, Tracewalker and Antecedent compared with their Gallery portraits](caliper.webp)

**Matron Caliper** has four silver arms framing her dark green dress. The finish reverses 160 inward cap triangles and their 174 split normals on the soles, heels and gears. The source files remain unchanged.

**Tracewalker** picks up moving highlights on the silver pins and copper tail. The nearby decorative bolt moved 17 mm to clear the board. **Antecedent** has pale eyes and a cool gray coat. The figure looking over the shoulder stays black even where the two meet.

## Pollen in the air

![Hairsbreadth, Lurklimb and Sowerby Drift compared with their Gallery portraits](sowerby.webp)

**Hairsbreadth** keeps the glow on the blades and single eye. The head, torso and legs now have enough light to reveal their shape. **Lurklimb** has a bright lure above a blue snout and three little jars. **Sowerby Drift** blows two loose puffs and ten bright flecks past the end of the pipe. Each of the 200 new triangles has a separate UV triangle in the atlas gutter. All twelve airborne pieces use the same draw as the body.

## Measurements

Luma is the mean over pixels with alpha of at least 230 from each 640 px front pickup. Values run from 0 to 255. Each source GLB keeps its four embedded maps.

| Figure | Packed triangles | Installed triangles | Packed luma | Neon luma | Lab luma | Copies |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gallowsprig | 6,531 | 2,972 | 123.5 | 72.6 | 98.3 | 1 |
| Rook Emberfang | 7,934 | 2,462 | 119.2 | 84.1 | 103.5 | 1 |
| Hexgrin | 6,744 | 2,608 | 105.2 | 113.3 | 120.7 | 1 |
| Matron Caliper | 9,387 | 3,508 | 84.0 | 46.4 | 87.4 | 1 |
| Tracewalker | 4,331 | 2,056 | 141.1 | 64.0 | 109.4 | 2 |
| Antecedent | 5,557 | 2,762 | 53.7 | 39.3 | 53.1 | 1 |
| Hairsbreadth | 3,662 | 2,540 | 87.8 | 70.8 | 102.3 | 1 |
| Lurklimb | 3,250 | 2,402 | 115.4 | 91.4 | 117.8 | 2 |
| Sowerby Drift | 12,323 | 3,598 | 138.0 | 103.6 | 119.2 | 1 |

The nine models go from 59,719 triangles to 24,908. Across the eleven placements before culling, the totals go from 67,300 to 29,366.

## Verification

Run `node --test tools/{vendor-sculpt-7-finish,batch-casts,cast-contacts}.test.mjs` in Bash from `art-source/shelf-atlas/display-lab`. The finished meshes passed winding, UV overlap and strict self-crossing checks. The fitting tests cover both the packed and finished versions, including a ray along each of the three actual threads in the puppet theater. All ten pickup links returned the requested character at 1.65 m and 0.95 m eye heights.

The browser checked 170 placements of 75 characters in five installation states. The default and `&cast=vendor7` each fetched all 75 GLBs once. Partial metadata with Tracewalker, Sowerby Drift and half the Cabinet pair fetched four files including the previous matched pair. Empty metadata and `&cast=original` fetched zero. All five passes completed without failed requests. The portable viewer also rendered the silver arms and ten extra flecks.

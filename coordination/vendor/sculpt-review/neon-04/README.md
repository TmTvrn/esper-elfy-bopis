# Maestra Crescendo through Gemini Rakk

Nine more Save Sparky sculptures are available on the [private floor](../../../../art-source/shelf-atlas/display-lab/README.md). The [shared finishing code](../../../../art-source/shelf-atlas/display-lab/floor/vendor-sculpt-4-finish.js) runs on installation. The original files and their four embedded maps remain unchanged. Add `&cast=vendor4` to any visit for the Neon input, or `&cast=original` for the packed edition.

## A pilot inside the canopy

![Maestra Crescendo, Galeherd Oss and Pilot Mite compared with the square Gallery portraits, packed models and original Neon inputs](pilot.webp)

The Gallery shows four arms inside Pilot Mite’s dome. The supplied study painted the driver on its outside. A [new 3D pilot](../../../../art-source/shelf-atlas/display-lab/floor/pilot-mite.js) works the two lower controls, raises a lever and points toward the flexing arm. The crest, brass goggles, teeth, four hands, controls and deck all turn with the mech.

| Front | Quarter turn |
| --- | --- |
| ![The pilot behind the clear canopy, pointing right](cockpit-0.webp) | ![The same pilot and control deck in profile](cockpit-1.webp) |

The front of the dome uses a cutout with a lit rim, curved highlight and a glint. The back shades the driver. The pilot uses a narrow empty strip of the existing atlas, preserving a single opaque draw. This is stylized glass with an open viewing area. It has no refraction. The cockpit adds 952 triangles to the 3,392-triangle input. The bottom of the red Robot Commander sign now clears the canopy by 8.51 mm.

**Maestra Crescendo** has brighter porcelain crossed legs, a ruby eye and a dark violet coat. **Galeherd Oss** keeps the lightning connected from the raised claw to the staff. The mask, quills, flask belt and cream cloak pick up distinct highlights.

## Through the air

![Puffpet, Tally Bloom and Chromadrift with the Gallery portraits and three editions](petals.webp)

* **Puffpet** has cream points around the face and pink glints against the plum eye sockets.
* **Tally Bloom** steps on the sloped rope bridge. A 2 mm lift clears the beam beneath the toes in both editions. The petal spiral stays connected above the baton.
* **Chromadrift** faces the aisle, with a magenta nose and cyan-tipped fins. Its swept wings and interlocking teeth add 830 triangles to the earlier 1,110. Three blue cradles catch the keels above the runway. Two staggered cables carry the large display under the overhead rail.

The hanging cables are thinner than the spacing of vertices on the wings. To check the surfaces, 24 vertical rays run along each lower cable rim. They measure gaps of 1.70 and 3.56 mm on the study, and 2.12 and 3.64 mm on the packed model.

## Hidden treasure

![Brand Harrow, Jellykeep and Gemini Rakk with the Gallery portraits and three editions](twins.webp)

* **Brand Harrow** has cool slate around the eye and a hotter edge on the oversized claw. The cuff rings and horn catch bronze highlights.
* **Jellykeep** has three visible gold coins, a key and a boot with a buckle. The middle coin and boot sit nearer the front of the jelly. Both packed parts return if the study is unavailable.
* **Gemini Rakk** turns both faces toward the aisle. The crests sweep outward and the raised jade hand clears the eyes. The connected tail stays fixed between the twins.

## Measurements

Each plate uses the original 1:1 Gallery print, the packed model, the Neon input and the lab finish. The luma samples use the same three hall lights and 640 × 640 hand renderer as [the previous group](../neon-03/). Means use Rec. 709 weights on sRGB values, excluding alpha below 230.

| Character | Packed triangles | Final triangles | Packed luma | Input luma | Final luma | Placements |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Maestra Crescendo | 14,438 | 3,312 | 136.8 | 96.4 | 114.0 | 1 |
| Galeherd Oss | 27,134 | 3,602 | 128.7 | 94.0 | 118.2 | 2 |
| Pilot Mite | 10,695 | 4,344 | 96.5 | 62.1 | 94.9 | 1 |
| Puffpet | 2,789 | 2,484 | 140.3 | 117.9 | 135.3 | 4 |
| Tally Bloom | 6,467 | 3,452 | 144.8 | 112.4 | 141.5 | 2 |
| Chromadrift | 1,110 | 1,940 | 151.5 | 70.7 | 106.9 | 4 |
| Brand Harrow | 10,000 | 3,328 | 71.2 | 64.6 | 76.8 | 2 |
| Jellykeep | 3,814 | 3,084 | 198.7 | 132.9 | 160.5 | 3 |
| Gemini Rakk | 13,431 | 3,608 | 113.8 | 60.6 | 95.0 | 1 |

The nine distinct casts drop from 89,878 to 29,154 triangles. Counting all twenty placements before culling gives 152,804 to 58,976. Each final model is one connected assembly with no strict self-crossings. All ten direct visits accept pickups from both 1.65 m and 0.95 m eye heights.

From `art-source/shelf-atlas/display-lab`, run `node --test tools/{vendor-sculpt-4-finish,batch-casts,cast-contacts}.test.mjs` in Bash to check source fingerprints, canopy geometry, UVs, the cable rims, fixture clearance and direct pickup.

## Seen from the aisle

| Robot Commander | Gloop Lab |
| --- | --- |
| ![Pilot Mite in front of the gear on the assembly belt](commander.webp) | ![Jellykeep at the front of the Gloop Lab island](gloop.webp) |

These 1184 × 768 captures come from standing visits on the full floor. The shopper can open the figure, turn it a quarter turn and close the view. Both 640 px pickup images for each of these two visits matched the approved hand renders byte for byte.

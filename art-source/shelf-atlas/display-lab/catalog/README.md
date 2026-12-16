# Shelf coverage

The first 20 displays drew from 320 of 530 [collector photos](../../research/index.html). That covered 197 of the 245 records with pictures. The other 186 of 431 research records have no saved picture. Some records describe the same toy, and several photos can come from one record.

The four original displays and order 4472 used 50 new package studies based on 50 of the 485 fictional sightings. The previous layout used none of the [1,412 original extracts](../../gallery.html) directly. Each study and its source share a six-character sighting ID.

## Added inventory

The private floor can draw from 1,242 additional images. These include all 210 remaining collector photos plus 1,032 concept extracts. A photo may show a loose toy, catalog, back or alternate angle. The extracts include 483 fictional, 386 generic and 163 branded sightings. The same toy can appear in several views. Bop It! and Simon are 047-15 and 047-16 in tabletop.

| Family | Research records with photos / total | Photos in first 20 | Photos added | Extracts for shelves | Gallery |
|---|---:|---:|---:|---:|---:|
| Tabletop | 19 / 45 | 0 | 47 | 49 | 24 |
| Figures | 32 / 32 | 48 | 11 | 142 | 61 |
| Soft vinyl and robots | 24 / 43 | 29 | 7 | 94 | 34 |
| Wheels | 24 / 45 | 6 | 25 | 102 | 55 |
| Dolls | 34 / 44 | 53 | 10 | 77 | 18 |
| Digital | 36 / 45 | 66 | 54 | 62 | 26 |
| Construction | 40 / 45 | 54 | 47 | 133 | 63 |
| Hands-on | 3 / 44 | 3 | 0 | 78 | 19 |
| Plush | 30 / 45 | 42 | 9 | 239 | 26 |
| Archives | 3 / 43 | 19 | 0 | 56 | 54 |
| **Total** | **245 / 431** | **320** | **210** | **1,032** | **380** |

The [reference gallery](index.html) keeps the other 380 crops searchable. It includes 292 displays, props or interface details, 33 uncertain sightings, 32 signs and 23 obscured subjects. Identifiable toy demos and some partly visible products still qualify as shelf references. Open the gallery on the Mac with the private media folder to inspect the full extracts.

## Verify

From the Display Lab folder, run `node tools/catalog.mjs --check --files` to compare the generated inventory and check 1,942 source image headers. Omit `--files` on a checkout without private media. To regenerate after changes, run `node tools/catalog.mjs` and rebuild the shelf prints. Preserve the source records and rights in the research manifests. Keep these studies private.

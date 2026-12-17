# Save Sparky sculpt review · Batch 5

All five [Neon inputs](../../../art-source/shelf-atlas/display-lab/studies/neon/batch-5/) are available as regular figures in the private [Display Lab](../../../art-source/shelf-atlas/display-lab/README.md). Alongside [the previous eleven](README.md), this brings the full installation to sixteen figures and 32.58 MiB of optional GLBs. These five account for 9.55 MiB.

The lab applies the [finishing pass](../../../art-source/shelf-atlas/display-lab/floor/batch-five.js) once to the loaded mesh. The original GLBs and their embedded textures stay unchanged. For a side-by-side check, try the regular visit, add `&cast=batch5` for the unmodified Neon input or add `&cast=original` for the packed figure. Press **E** and then **.** to inspect the profile.

## What changed after the [reference review](../../claude/round-3/batch5-review.md)

![Lather, Lux Tripwire and Scoreblaze in the Gallery, original pack, Neon export and finished lab](batch-five-lights.webp)

* **Lather** has lighter woven cloth between the five pegs. The bubbles are already part of this single iridescent surface. Keeping the old glass would add a second set of legs.
* **Lux Tripwire** keeps the gold jacket and three orbs. The six laser segments are 55% wider at the same endpoints. The inner triangle still floats independently. Her new jacket replaces the transparent copy in the pack.
* **Scoreblaze** keeps separate dark levels for the charcoal housing and recessed screen. Only dark paint receives the lift. Bright color and the LED emission map stay untouched.

![Roe and Tundra Belle in the Gallery, original pack, Neon export and finished lab](batch-five-roe-belle.webp)

* **Roe** has a face 18% larger, moved toward the opening of the hood. The shorter hem and lighter kelp reveal more of the body. The seven floating eggs keep their original spacing.
* **Tundra Belle** carries four floating ice flowers. Her crown is wider, taller and ice blue. Her fuller white plume and brighter coat help separate the silhouette. She retains the Gallery character’s four-legged stance and raised foreleg.

## Measured checks

These panels use the square Gallery portraits and the actual hand inspection renderer with [shop lights](../../../game/src/render/lights.js). The table measures the 640 × 640 inspection image before WebP compression. Values are mean Rec. 709 luma of sRGB channels on a 0–255 scale, excluding pixels below 230 alpha. The broad color masks are useful for comparing editions at the same angle.

| Region | Packed | Neon input | Lab finish |
| --- | ---: | ---: | ---: |
| Scoreblaze charcoal, channel range below 30 and luma below 110 | 58.2 | 25.8 | 57.8 |
| Roe kelp, green above red and 1.4 × blue, luma below 170 | 90.6 | 59.4 | 80.7 |
| Tundra Belle reds, red above 2.5 × green and 1.6 × blue, luma below 130 | 72.4 | 36.5 | 57.1 |

On Scoreblaze the fraction below 40 luma fell from 50.1% to 6.2%. The number of pixels above 250 stayed at 8,674. The five finished figures use 19,332 triangles, down from 75,282 in the installed packs, counting each unique body and shell once. The packed Lux body has 4,295 triangles plus its 232-triangle shell, one more than the study notes reported.

From `art-source/shelf-atlas/display-lab`, run `node --test tools/{neon,cast-contacts,batch-casts,batch-five}.test.mjs` in Bash. The 90 checks include all 13 placements and direct pickup from both heights at all ten Batch 5 stops. They check the original studies and the adjusted geometry, preserve the 17 intended assemblies and reject self-intersections. Tests also exercise both possible body and glass load orders with a synthetic moving copy, including a missing file after server startup.

Chromium also checked the real scene and inspection registrations for all 18 characters across 41 placements. A full install fetched 16 character files. Simulated partial metadata for Vitreel, Lux and a lone new Cabinet file fetched four, including both members of the older pair. Missing metadata and the original comparison each fetched zero. The unmodified Batch 5 comparison fetched 16 and the Gallery comparison fetched 18. All six runs had zero failed requests. The packed glass returned only when the corresponding figure used the packed body.

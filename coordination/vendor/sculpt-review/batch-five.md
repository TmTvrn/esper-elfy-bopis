# Save Sparky sculpt review · Batch 5

All five [Neon inputs](../../../art-source/shelf-atlas/display-lab/studies/neon/batch-5/) are available as regular figures in the private [Display Lab](../../../art-source/shelf-atlas/display-lab/README.md). This group added 9.55 MiB to [the previous eleven](README.md) for sixteen figures and 32.58 MiB of optional GLBs at this review. The later [Crinkleton and Moplurk finish](gallery-finish.md) brought the total to eighteen.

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

These panels use the square Gallery portraits and the actual hand inspection renderer with [shop lights](../../../archive/gray-store/src/render/lights.js) and the [hall’s three light colors](../../../art-source/shelf-atlas/display-lab/floor/hall.js). The five front and five side inspection canvases matched the full-floor pickup captures byte for byte. The table measures the 640 × 640 inspection image before WebP compression. Values are mean Rec. 709 luma of sRGB channels on a 0–255 scale, excluding pixels below 230 alpha. The broad color masks are useful for comparing editions at the same angle.

| Region | Packed | Neon input | Lab finish |
| --- | ---: | ---: | ---: |
| Scoreblaze charcoal, channel range below 30 and luma below 110 | 58.2 | 23.8 | 54.3 |
| Roe kelp, green above red and 1.4 × blue, luma below 170 | 90.6 | 55.3 | 75.5 |
| Tundra Belle reds, red above 2.5 × green and 1.6 × blue, luma below 130 | 72.4 | 34.8 | 55.0 |

On Scoreblaze the fraction below 40 luma fell from 51.4% to 7.2%. The number of pixels above 250 stayed at 8,478. The five finished figures use 19,332 triangles, down from 75,282 in the installed packs, counting each unique body and shell once. The packed Lux body has 4,295 triangles plus its 232-triangle shell, one more than the study notes reported.

From `art-source/shelf-atlas/display-lab`, run `node --test tools/{neon,cast-contacts,batch-casts,batch-five}.test.mjs` in Bash. At this review, 90 checks included all 13 placements and direct pickup from both heights at all ten Batch 5 stops. They check the original studies and the adjusted geometry, preserve the 17 intended assemblies and reject self-intersections. Tests also exercise both possible body and glass load orders with a synthetic moving copy, including a missing file after server startup.

Before the final two adoptions, Chromium checked the real scene and inspection registrations for all 18 characters across 41 placements. A full install fetched 16 character files. Simulated partial metadata for Vitreel, Lux and a lone new Cabinet file fetched four, including both members of the older pair. Missing metadata and the original comparison each fetched zero. The unmodified Batch 5 comparison fetched 16 and the Gallery comparison fetched 18. All six runs had zero failed requests. The packed glass returned only when the corresponding figure used the packed body.

## Floor visits

Chromium opened a regular visit for each of Lather, Lux Tripwire, Scoreblaze, Roe and Tundra Belle. The first pickup identified the correct toy at each stop. Turning it changed the rendered figure, then a second **E** closed inspection. No stock or page errors appeared.

| [Lather at Bubbleform](lather-shelf.webp) | [Tundra Belle at Dress Circle](tundra-belle-shelf.webp) |
| --- | --- |
| ![Lather at the top right of the Bubbleform shelf with a single set of legs](lather-shelf.webp) | ![Tundra Belle in the center of the Dress Circle runway, with a bright plume and blue flowers](tundra-belle-shelf.webp) |

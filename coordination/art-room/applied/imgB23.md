# Art Room applied: imgB23 (Image pass #45, B2 Wavy Stars and B3 Paintpuddle)

Masters (read from the separate review branch `astra/art-room-45-proofs` at 4505a68a, not merged, not committed here):
`b2-products-326-328-wavy-stars-r1.png` (1536 x 1024) and `b3-products-317-319-paintpuddle-r1.png` (1254 x 1254). Local Astra's notes: B2 size the trace to the orange stencil's inner edge and check nesting; B3 show the empty socket matching the teal refill. Scene file: `docs/plans/park/spring-arcade/art-art3.mjs`, group `art30`, Print Shop S2 art counter (x -14.0..-10.7, z 52.3..53.15, level 0). Both are remodels of the existing displays from [art3.md](art3.md). No new fixture, no moved counter, floor plan unchanged. Base origin/main 290c0760. Steven's commentary files untouched.

Frame note: counter-local lx runs south into the counter (0 at the north face, 0.88 at the back), lz runs east. A visitor standing north sees lz increase to the left, so Paintpuddle (lz -1.62..-0.1) is on the right and Wavy Stars (lz 0.5..1.6) on the left. Counter top surface is y 0.82 (the previous build had pieces at 0.80, 2 cm into the top; fixed).

## B3 Paintpuddle (#317, #319)

| Part | Built | Method |
|---|---|---|
| Wordmark | Paintpuddle with the purple asterisk and STUDIO, 1.62 m wide at y 1.8 on the 2.1 x 1.5 m wall | decal of `logos/paintpuddle-logo.png` (512 x 264, keyed clean alpha, palette-reduced, 24 KB). The old canvas lettering, asterisk and teal rule were removed; the cream canvas and #319 swatches (yellow top right, pink bottom left, teal splat) stay. |
| Lettering check against #317 | Letter order and colours match: P pink, a orange, i teal (teal dot), n blue, t yellow cross, p orange, u teal, d purple (hooked), d yellow, l pink, e blue; indigo STUDIO; purple splat asterisk over the t. The B3 master and #317 agree letter for letter, so the crop is the B3 wordmark only. | |
| Tray | Cream five-lobed pinwheel tray, centre (lx 0.46, lz -1.22), on a 0.155 m wedge so it reads at cart eye. Five bean seats on a 0.18 m arc, four clipped gel pods (orange, blue, yellow, pink) and one empty seat with a raised lip and a visible well. | extruded slabs (`slab()` helper), pods lit so the colours hold at night |
| Roller | Teal loop grip (a 0.32 x 0.19 m chunky oval tube), neck, body with a refill bay, grooved drum (13 ridges) with silver axle caps, lying with its handle toward the back-east. Drum centre (0.26, -0.64), scale 0.85. | roller frame, slabs and a closed tube |
| Refill and socket | The refill is the same bean outline as the empty seat and the four pods (one `BEAN` constant), under a clear lip with four clips. So the empty socket and the teal refill match in geometry. | shared outline |
| Trail | Ten touching ridged teal strands swept from the drum toward the front edge, ending short of the tray. | tubes |
| Kept | Name tile "Puddle Pods" on the counter front. | |

No human hand, web page or extra copy; the full product render is not printed on the wall.

## B2 Wavy Stars (#326, #328)

| Part | Built | Method |
|---|---|---|
| Case | Purple clamshell, puffy five-lobed outline (R 0.31 m) at (lx 0.46, lz 0.8), floor plus a raised rim, on a 0.19 m wedge. Hinge pins at the back, lid standing on them. | slabs |
| Lid | Upright puffy plate with a rim ring, the working lid name "Wavy Stars" as a decal, and the holographic disc below it (four pastel discs) with sparkle dots. | decal of `logos/wavystars-lid.png` (256 x 164, 12 KB); the old "Stencil Kit" placeholder plate is gone |
| Stencils | Three hollow wavy stars that nest: pink in the case, yellow inside it, the orange one lifted out onto the paper. | extruded rings with holes |
| Nesting | Tip radius R / wall w (valley is 0.56 R): pink 0.27 / 0.045, orange 0.184 / 0.029, yellow 0.125 / 0.0195. Each outer valley is at least 3 mm inside the next larger opening, so all three stack concentrically; with the orange out, a faint ghost of its outline marks its empty slot between pink and yellow. | |
| Proof correction | In the proof the orange stencil (about 315 px) is as wide as the yellow one (about 305 px) and its trace (about 270 px) is larger than the orange's own opening (about 225 px), so neither nests. Remodelled as above, the orange is the middle size. | |
| Trace | A wavy outline on the paper using exactly the orange stencil's inner edge (same function, same wall): it is the same size as the orange's opening. The orange stencil lies on the paper beside it, rotated 3 degrees with the paper. | tube path |
| Paper | 0.76 x 0.44 m white sheet with a tan edge so it reads on the cream counter (the first build lost it). | |
| Kept | The #328 gooey star (purple, salmon, orange, yellow, black star) moved to the west end of the kit, lz 0.17, since the paper now takes its old spot. Counter-front name tile "Wavy Stars" (header). | |

## Payload and checks

- New runtime images: `logos/paintpuddle-logo.png` 24 KB and `logos/wavystars-lid.png` 12 KB, 37 KB total (limit 400 KB). Both are cut from the masters with a border flood-fill key and 160-colour reduction; originals untouched. No master is committed.
- `node build.mjs` passes; one load of Sixth-Berth.html gives no page errors (errors []).
- Shots (cart eye 1.05 m; counter-top detail from above) are under [imgB23/](imgB23/):
  - Print Shop wide: [before](imgB23/before-s2-c.jpg), [color](imgB23/after-s2-c.jpg), [gray](imgB23/after-s2-g.jpg), [night](imgB23/after-s2-n.jpg)
  - Paintpuddle: [before](imgB23/before-pp-c.jpg), [color](imgB23/after-pp-c.jpg), [gray](imgB23/after-pp-g.jpg), [night](imgB23/after-pp-n.jpg), [from above](imgB23/detail-pp-plan.jpg)
  - Wavy Stars: [before](imgB23/before-sp-c.jpg), [color](imgB23/after-sp-c.jpg), [gray](imgB23/after-sp-g.jpg), [night](imgB23/after-sp-n.jpg), [from above](imgB23/detail-sp-plan.jpg)
  - Conflict as it stands: [s2](imgB23/conflict-s2-c.jpg), [pp](imgB23/conflict-pp-c.jpg), [sp](imgB23/conflict-sp-c.jpg)
- Shots before/after and the detail views were taken with the toys3 group hidden (see flag 1). Grayscale holds: the pink, yellow and ghost rings separate by value, the pods and roller read against the cream top, and the wordmark letters stay distinct.
- Night: the logos, stencil rings, pods and the refill are lit; the tray, roller body and counter fall dark like the rest of the counter. The roller body is dark teal at night.

## Flagged for Steven and the director

1. **The Doodlevolt hero case now stands in front of this counter.** `art-toys3.mjs` places DOODLE at (-12, 53.45) facing south: a 1.28 x 0.62 m black screen on a plinth, 0.3 m north of the counter face (53.15). It covers lz about -0.29..0.99, so at cart eye the Paintpuddle roller, the Wavy Stars case and most of the counter are hidden (see the conflict shots). Not my file; the director should move DOODLE (or the counter).
2. The lid name "Wavy Stars" is the proof's working name, as asked; the counter header tile also reads "Wavy Stars".
3. The cart eye is only 0.23 m above the counter top, so flat kits are seen edge-on. The case and the pod tray are on low wedges (0.19 m and 0.155 m) so the nested stencils and the five seats can be read; they would otherwise vanish.
4. The pods are glossy flat colours (a lighter streak per pod); the proof's clear covers are only a light lip and clips. Rough blockout, not a final finish.
5. Wavy lid decal and Paintpuddle wordmark are textures; if the logos change after review, only the two PNGs need replacing.

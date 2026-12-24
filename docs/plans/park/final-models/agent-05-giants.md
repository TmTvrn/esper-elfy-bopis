# Agent 5 · Giant toys and landmarks, then the joint bake

Read the [shared brief](README.md) first. Branch: `neon/final-05-giants`.

![Giant pieces before](before/05-giants.jpg)

Ten pieces taller than a guest mark departments from far away, and guests walk right up to them. A tool thinned them to 4,000 or 5,000 triangles. Print noise covers flat faces, straight edges wander and curves have flat spots. These are made things with clear geometry, so a clean model needs fewer triangles than the noisy one.

**Yours:** `art-source/final-models/<slug>.glb` and `art-source/final-models/src/<slug>.*` for the ten slugs below. At the end you also own `park/assets/figures.bin.mjs` and `park/data/figure-sizes.json`.

References are in `art-source/departments/<name>.jpg` and `art-source/landmarks/<name>.jpg`. Fetch them with `git lfs pull --include=<path>`.

## The ten

Size is width × height × depth now. Stay inside width and depth, and match the height.

| Slug | Reference | Size, m | Limit | What must read |
| --- | --- | --- | ---: | --- |
| `big_drums` | `drums.jpg` | 2.07 × 2.20 × 2.03 | 4,000 | A **soft** block castle. Each block is a puffy cushion with one color, in a clear pattern. Zip round the arch, round corner towers with cone roofs, crenels, flags. It now looks like loose bricks. |
| `wander_stage` | `wander-stage.jpg` | 3.60 × 3.00 × 2.20 | 5,000 | A stage arch of flowing ribbons in red, coral and cream that end in one curl. Even bands that follow the curve. Dark blue back wall with a few stars, three round steps, gold bead trim. |
| `the_forgotten` | `the-forgotten.jpg` | 3.07 × 2.80 × 1.48 | 5,000 | A huge half-buried jaw or claw shape in clean layers: plum, gold, pink, cream. Square sockets, one golden block, a crystal cluster on top. |
| `big_compact` | `compact.jpg` | 1.96 × 2.20 × 2.24 | 4,000 | Open heart-shaped mirror box. Two-tone mirror with a clean rim, three perfume bottles, comb, bow, four heart panels round the base. |
| `big_harp` | `harp.jpg` | 2.30 × 2.70 × 1.24 | 4,000 | Two joined heart halves. A faceted red gem on the left. On the right a small lavender castle with stairs in real relief. Bow and gold rims. |
| `big_crayons` | `crayons.jpg` | 1.65 × 2.40 × 0.83 | 3,200 | Orange box with a zigzag top, starburst relief and two blue corner bands. Five crayons with wrapper rings, and one three-headed. No scribble noise. |
| `big_skate` | `skate.jpg` | 2.30 × 2.00 × 0.92 | 4,000 | Red and white boot with clean panel borders, star, laces as real bars, cream cuff, gold plate, four clear wheels with hubs, toe stop. |
| `big_gloop` | `gloop.jpg` | 1.61 × 2.20 × 2.30 | 4,000 | Star press: screaming green star with three eyes, red and yellow star rings behind it, orange frame, hand wheel, crank, blue base with bolts. |
| `big_oven` | `oven.jpg` | 1.74 × 2.40 × 1.77 | 3,600 | Turquoise oven bulging open under a giant cupcake. Crumpled metal as four or five clean folds. Coil burners, three knobs, handle. |
| `big_rail` | `rail.jpg` | 2.30 × 2.00 × 1.23 | 3,200 | Wooden toy engine: round boiler with cream bands, red funnel, yellow cab with a real window, green wheels with pegs, spare wheels on the roof. |

## How to build them

- Build from exact primitives and bevels. Round parts need 16 to 24 sides at this size, because their edges are seen from 2 m.
- One bevel on every edge a child could touch, 2 to 4 cm wide.
- Repeat parts by hand-placed copies with the same mesh, not by sculpting.
- Give wood, enamel, leather, cloth and paper different edge shapes. That is what tells them apart without textures.
- Keep the undersides open where a podium hides them.
- The oven stands with its back to a wall behind a glass front at the open bakery. The crayon box stands against a wall in Paper Lane. Spend little on their backs. Guests walk all round the others.

## Look

```bash
node park/tools/bakes/figures.mjs big_drums wander_stage
```

```bash
node park/tools/model-sheet.mjs /tmp/giants.jpg src/people/figure-stands.mjs fig_big_drums fig_wander_stage
```

Views: `roomKits` (castle nearby), `roomFossil` (The Forgotten), `artMidway`, `frontPipe` and `Sluice` (star press), `northRelay` and `artCycles` (skate, engine), `northInk` (crayons), `loopMarket` (oven). For the others, make a camera as shown under Look in [plan 2](agent-02-hosts.md#look). Places are in `park/data/layout.json`, in rows that start with `fig_big_`, `fig_wander_stage` or `fig_the_forgotten`: name, level, x, north, turn, height, scale.

**Order:** as in the table.

## The joint bake

Do this once, after the branches of agents 3 and 4 are merged into `main`.

1. Commit your ten models and push. Then merge the newest `main` into your branch.
2. Fetch the GLB files in `art-source/final-models/` from LFS.
3. Run the bake with the slugs of every GLB in that folder, and only those. The other figures keep their present lines, so their large sources are not needed.
4. The bake prints each figure's size. Compare it with `git diff park/data/figure-sizes.json`. If a figure grew in width or depth, send it back to its maker.
5. Run the three checks from the shared brief. After this bake a change in `park/data/figure-sizes.json` is expected. If `npm run check` changes anything else in `park/data`, stop and report what moved.
6. Make one sheet with all new figures, in color and gray, for the final review with Steven.
7. Commit the two generated files alone, with the list of slugs in the message.

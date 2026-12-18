# Monster Maker · The Gloop Lab workshop

[Try the shelf](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=monstermaker) · [Shelf photograph](../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/monstermaker.webp) · [Source panels](../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/jobs/)

## Play a private copy

Use Node 24, the Git LFS prints and the game dependencies installed with `npm ci --prefix game`. Run from the repository root.

```sh
node coordination/vendor/monster-maker/build.mjs /tmp/Monster-Maker.html
node --test coordination/vendor/monster-maker/monster-maker.test.mjs art-source/shelf-atlas/display-lab/tools/monster-maker.test.mjs
```

Open the HTML file in a browser with WebGL 2. The three printed packages, models, synthesized sound cues and Three.js license travel in the file. The workshop makes no network requests and writes no saves.

Tap a toy or press **E**. Hold the main button halfway through a movement to inspect a join or the falling drop, then release. Drag or use the arrow keys to turn the piece. Choose **See the carton**, **See the tub** or **See the pouch** for a closer look. Press **B** to inspect or flip a package and **Escape** to put it down. Sound starts off. **Less motion** follows the device preference at startup and switches directly between poses.

| Key | Bench | What to look for |
| --- | --- | --- |
| 1 | Mutation Station | The blue crest lifts to reveal a spring with a keyed tip. Look for the second crest in the carton. |
| 2 | Mondomold | Squeeze the pink strand into the groove. Three curls grow in a new color each time the lid opens. |
| 3 | Swamp Club | The turntable lifts a collector to the nozzle. Find the tangerine fan, amber bellows, cobalt loop and pleated cup in the lettering. |
| 4 | Mix | Try all three benches to unlock the Hitchhiker. **B** swaps the rider and **D** dyes the wings. Try all 16 combinations. Press **E** to bounce, or lift and lower the rider in Less motion. |

## Shared pieces

[The shelf](../../../art-source/shelf-atlas/display-lab/floor/monster-live.js) drives the three experiments. The workshop reuses the same mechanisms, poses and printed layers. A freestanding pipe replaces the shelf header over the carousel. The pouch catches the light on a pressed dew ripple, a digital finish layered over the original print. The bonus toy is a workshop-only kitbash with two pivoting rails for the dough curls and an adaptor that seats a Swamp Club rider on the spring.

The retail pieces show a 417 × 538 × 227 mm window carton, a 300 mm diameter × 200 mm tub and a 120 × 160 × 40 mm pouch. The shelf and this private study display in-game prices. The source panels still carry prototype notices.

To rebuild the shared runtime print from the fitted panels and source marks, install ImageMagick 7 and run `node art-source/shelf-atlas/display-lab/tools/monster-print.mjs`. The recipe checks the atlas hashes before replacing the runtime WebP. The editable raised name on the dough tub is [doughWord](../../../art-source/shelf-atlas/display-lab/floor/monster-mold.js). This keeps the spelling **Mondomold** while preserving the original master.

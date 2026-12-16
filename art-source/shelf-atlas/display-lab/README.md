# BOPIS Display Lab

Run `node art-source/shelf-atlas/display-lab/tools/serve.mjs` from the repo root. On a fresh checkout, install the game's dependencies once with `npm --prefix game ci`. The server runs on loopback and uses local assets.

**Private reference only.** The [collector photos](../research/README.md) stay in their original folders. The viewer and photos are excluded from Git archives and live outside the game. Keep both out of any public repository, game build or CC0 release. Prices are sample text. A few stand-ins use catalog photos or loose toys on boxes.

## [Play the Wonder Wheel](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/)

**Explore store** starts by Ollo. Press **E** to ring the bell, **F** for a lap on the overhead train and **Tab** for the [directory](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=overview). Walk the two ramps or jump to the Station, Loop and Attic with **1**, **2** and **3**. Use **[ ]** to visit all 47 displays. Aim and press **E**, **Space** or click to inspect a package. Repeat or move to put it back. **C** changes eye height, **B** compares billboards and cartons, and **V** checks grayscale.

**Start order** races a shopper up to aisle 23 in the Attic. Scan the last [Cosmic Sprout Night kit](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=hatchwood) within 44 seconds or pick a spare from R1. Follow the gold trail down to staging and [Tumbo at pickup 03](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=pickup). The directory leaves the race clock running. Practice removes the shopper and timers. Travel shortcuts and shelf inspection are exclusive to Explore.

**Controls** · WASD to move, Shift to run, Z for fine movement and aim. Move the mouse to look freely, pan with two fingers or use IJKL. If the browser blocks mouse capture, the camera keeps turning at the window edge until you move back. R levels the view. Use + and − to adjust look speed, M to mute and Esc to pause.

The [inventory](catalog/README.md) covers all 530 saved research photos, 1,032 product crops and 50 new artwork studies including the order exclusive. Another 186 research records lack saved pictures. The [other 380 crops](catalog/index.html) stay in a separate searchable gallery that needs the local media folder.

The private WebGL 2 floor streams detailed shelf art over a distant preview. Individual images default to 512 px. Use `?detail` for 1024 px. The separate WebGPU game opens order 4471. Try `?shot=gate`, `midway`, `loop`, `attic`, `skyline`, `toys`, `cart` or `bay01` through `bay47`. Append `&look=gray` for a value study.

## Walk the reference aisle

Open the [low-memory walkthrough](http://127.0.0.1:5199/) or [full-resolution preview](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/). Both arrange the 20 reference displays along one straight aisle.

- **B** toggles ordinary upright packs between camera-facing cards and solid boxes. Cards pivot up to 35° at the printed face. Stacked lids and tilted stock stay on their supports. Free-standing cutouts can turn in either mode.
- **WASD** walks, **Shift** runs, dragging looks around, and the wheel steps forward or back. The arrow keys move and turn.
- **M** shows or hides the bay list. **[** and **]** change bays. Use 1–9 and 0 for bays 1–10, with Alt for 11–20.
- **F** faces the display, **O** alternates angles, **H** moves to the shelf, **C** moves to cart height, **G** looks down and **R** returns to the first bay.

Try the [game wall from an angle](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/?lowmem&bay=10&view=oblique) or [plush theater from the cart](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/?lowmem&bay=18&view=cart&boxes). Low-memory mode limits photo textures to 512 px and loads three at a time. The preview redraws when you move, resize, switch modes or receive a texture.

## Verify or change a bay

From this folder, `node --test tools/*.test.mjs` checks all 47 displays, the ramps, shelf inspection and both deliveries. Run `node tools/catalog.mjs --check --files` with the original media and `node tools/scenery.mjs --check` for the 15 lightweight models. Rebuild shelf textures on macOS with `node tools/print.mjs` (Swift and cwebp). Add `--preview-only` to update the distant artwork alone.

Run `node tools/smoke.mjs` to check all 20 reference modules, their file references, crops, geometry and photo reuse. Pass a two-digit bay number to narrow the check.

Each file under `displays/` builds one bay using [the shared contract](CONTRACT.md). Photo assignments in `lab/items.js` are pinned to the studied catalog. Some builds rely on their exact order. Review changes to those lists and crops together before regenerating.

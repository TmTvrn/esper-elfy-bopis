# BOPIS Display Lab

Run `node art-source/shelf-atlas/display-lab/tools/serve.mjs` from the repo root. On a fresh checkout, install the game's dependencies once with `npm --prefix game ci`. The server runs on loopback and uses local assets.

**Private reference only.** The [collector photos](../research/README.md) stay in their original folders. The viewer and photos are excluded from Git archives and live outside the game. Keep both out of any public repository, game build or CC0 release. Prices are sample text. A few stand-ins use catalog photos or loose toys on boxes.

## [Play order 4472](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/)

**Start order** at the entrance. Beat the shopper to the [Cosmic Sprout stand](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=hatchwood) at aisle 23. Scan Night within 18 seconds or collect the spare from R1. Scan at staging, then deliver to Tumbo in bay 03. Practice removes the shopper and timers. WASD moves, Shift runs, the mouse or arrow keys turn, E scans, Tab shows the map and Esc pauses.

**Explore store** starts in Hatchwood. Use **[ ]** to step through 24 displays, **C** to switch between eye and cart height, **V** to check value contrast and **B** to compare billboards with cartons. Compare [cart height in color](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=cart) and [grayscale](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=cart&look=gray). The [main aisle](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=midway) and individual displays (`?shot=bay01` through `?shot=bay24`) also have fixed views.

The floor combines the 20 reference displays with four original assortments. Of the 50 original designs, 49 sit on shelves and Night is reserved for the order. Only the order stations are scannable. This one-floor prototype uses WebGL 2 for the turning cards, streams nearby art at up to 512 px and leaves distant stock in flat colors. Add `?detail` for 1024 px. The game's WebGPU entry still opens order 4471.

## Walk the reference aisle

Open the [low-memory walkthrough](http://127.0.0.1:5199/) or [full-resolution preview](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/). Both arrange the 20 reference displays along one straight aisle.

- **B** toggles ordinary upright packs between camera-facing cards and solid boxes. Cards pivot up to 35° at the printed face. Stacked lids and tilted stock stay on their supports. Free-standing cutouts can turn in either mode.
- **WASD** walks, **Shift** runs, dragging looks around, and the wheel steps forward or back. The arrow keys move and turn.
- **M** shows or hides the bay list. **[** and **]** change bays. Use 1–9 and 0 for bays 1–10, with Alt for 11–20.
- **F** faces the display, **O** alternates angles, **H** moves to the shelf, **C** moves to cart height, **G** looks down and **R** returns to the first bay.

Try the [game wall from an angle](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/?lowmem&bay=10&view=oblique) or [plush theater from the cart](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/?lowmem&bay=18&view=cart&boxes). Low-memory mode limits photo textures to 512 px and loads three at a time. The preview redraws when you move, resize, switch modes or receive a texture.

## Verify or change a bay

Run `node --test tools/*.test.mjs` in this folder to check original stock, walk all 24 displays and deliver via both routes. Run `node tools/smoke.mjs` to check all 20 reference modules, their file references, crops, geometry and photo reuse. Pass a two-digit bay number to narrow the check.

Each file under `displays/` builds one bay using [the shared contract](CONTRACT.md). Photo assignments in `lab/items.js` are pinned to the studied catalog. Some builds rely on their exact order. Review changes to those lists and crops together before regenerating.

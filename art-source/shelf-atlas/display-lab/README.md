# BOPIS Display Lab

Walk a two-sided aisle with 20 display studies. Compare flat, turning package fronts with shallow cartons at the same viewing angle. Use these drafts to judge shelf density, sightlines and the space between a demo and its stock.

**Private reference only.** The [collector photos](../research/README.md) stay in their original folders. The viewer and photos are excluded from Git archives and live outside the game. Keep both out of any public repository, game build or CC0 release. Prices are sample text. A few stand-ins use catalog photos or loose toys on boxes.

## Walk the aisle

From the repo root, run `node art-source/shelf-atlas/display-lab/tools/serve.mjs`. Open the [low-memory walkthrough](http://127.0.0.1:5199/) or [full-resolution preview](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/). On a fresh checkout, install the game's dependencies once with `npm --prefix game ci`. No CDN is used.

- **B** toggles ordinary upright packs between camera-facing cards and solid boxes. Cards pivot up to 35° at the printed face. Stacked lids and tilted stock stay on their supports. Free-standing cutouts can turn in either mode.
- **WASD** walks, **Shift** runs, dragging looks around, and the wheel steps forward or back. The arrow keys move and turn.
- **M** shows or hides the bay list. **[** and **]** change bays. Use 1–9 and 0 for bays 1–10, with Alt for 11–20.
- **F** faces the display, **O** alternates angles, **H** moves to the shelf, **C** moves to cart height, **G** looks down and **R** returns to the first bay.

Try the [game wall from an angle](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/?lowmem&bay=10&view=oblique) or [plush theater from the cart](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/?lowmem&bay=18&view=cart&boxes). Low-memory mode limits photo textures to 512 px and loads three at a time. The preview redraws when you move, resize, switch modes or receive a texture.

## Verify or change a bay

Run `node tools/smoke.mjs` in this folder. It checks all 20 modules, their file references, crops, geometry and photo reuse. Pass a two-digit bay number to narrow the check. The optional screenshot scripts require a separate Playwright setup in the cloud.

Each file under `displays/` builds one bay using [the shared contract](CONTRACT.md). Photo assignments in `lab/items.js` are pinned to the studied catalog. Some builds rely on their exact order. Review changes to those lists and crops together before regenerating.

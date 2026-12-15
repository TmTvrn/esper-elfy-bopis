# BOPIS Display Lab (private study)

20 retail display studies, each a coded fixture stocked with real packages from the collector archive in
`../research/photos/`. **Third-party photos: private study only.** Not game assets, not CC0, not for public builds.
Textures are read in place by relative path; nothing is copied.

## Start
From the repo root (one time, installs three.js for the game too):

    npm --prefix game ci
    node art-source/shelf-atlas/display-lab/tools/serve.mjs

Open http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/ (`?bay=07&view=oblique` jumps; `?lowmem` caps textures at 512 px and pixel ratio 1).
No CDN or network use: three.js is served from `game/node_modules/three`.

## Controls
Drag to look, WASD/arrows walk, Shift run, wheel steps forward. Menu or 1–9, 0 (Alt for 11–20) picks a display; `[` `]` previous/next.
F front · O angled (toggles left/right) · H shelf height · C cart view · G overview · R reset · M hide menu.

## Checks
- `node tools/smoke.mjs [NN..]`: headless build of each module; files exist, finite sizes, rotated footprint in the bay, height, pool use.
- `node tools/shot.mjs NN OUT_PREFIX [front,oblique,cart]`: screenshots of one bay (server running).
- `node tools/check-all.mjs OUT_DIR [view]`: every bay in the browser; page errors, failed textures, draw calls.
- `node tools/gen-items.mjs`: rebuild `lab/items.js` and the per-display image pools from `../research/catalog.js`.

## Layout
- `lab/api.js` builder API (plain data). `CONTRACT.md` is the module contract.
- `lab/geometry.js`, `lab/render.js`: per-bay merged meshes (one solid mesh, one mesh per photo, labels in a canvas atlas,
  yaw-clamped billboard cards in a vertex shader). Photos load only for bays within ~16 m or in focus, cut to the
  region actually used and capped at 1024 px, and are released beyond ~26 m.
- `displays/NN.js` one module per display; `lab/registry.js` lists them; `lab/shell.js` the floor, walls and bay signs.
- Image pools (`POOLS` in `lab/items.js`) are disjoint, so no photo repeats between displays.

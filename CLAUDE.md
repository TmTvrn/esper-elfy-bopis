# Esper Elfy BOPIS

Open [the design guide](docs/index.html) directly in a browser. The four local pages replace the earlier wiki. Its private Claude artifact is historical and may contain older answers. Keep decisions on the game page, label experiments and put deferred ideas under the relevant topic. Edit the HTML directly. Only the [term filter](docs/terms.js) needs JavaScript. Avoid duplicating the guide in agent instructions.

## Working together

- Start from the newest pushed commit on the assigned branch. Give each cloud task a bounded change and a test. Push small working checkpoints. Keep one integration owner.
- Use remote Neon for modeling and headless Blender, remote Opus for independent review and the M2 for integration and pacing checks. Keep local concurrency low. See [production](docs/production.html) for the tested Sculta route.
- Keep sources and license records separate from runtime exports. Check the [NVIDIA inventory](NVIDIA-inventory.md) before using placeholders. Keep bulk source packages outside Git. Large art files use Git LFS.
- Review at cart height in color and grayscale. The existing gray layout is a baseline. See [art direction](docs/art.html) before defining new departments.

## Three.js walkthrough

Run `npm --prefix game run dev` and open the Vite URL. Use `npm --prefix game run check` for fixture overlaps and `npm --prefix game run build` for the bundle. Click to capture the mouse, move with WASD or arrows, Shift runs, Tab toggles overhead, T toggles the stopwatch and Escape releases the pointer.

- `game/data/layout/` holds the meters, area files, named views, palettes, stock profiles and shelf sizes. Try `?shot=entrance`, `?shot=shelf_close` and `?shot=overview`. Compare with `&renderer=webgl`.
- `game/src/world/` builds plain data. Register fixtures under `fixtures/`. Keep game state and fixed-step systems in `src/game/`, input actions in `src/input/`, drawing in `src/render/` and HUD in `src/ui/`. Wire them together in `src/main.js`.
- Simulation runs at 60 Hz with interpolated rendering. Keep stock independent of visibility and preserve the WebGL 2 fallback. Run the layout check and inspect affected views after layout changes.

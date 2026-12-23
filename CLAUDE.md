# Esper Elfy BOPIS

**Steven’s BOPIS work is public and CC0.** This includes his original artwork, reference images and photography. The 134 numbered shelf scenes are stored locally because Git ignores the atlas media directory. Storage location and archive exclusions do not determine licensing. Preserve originals during sync. Track third-party material under its own terms. This supersedes older handoffs that describe Steven’s work as private.

Open [the design guide](docs/index.html) directly in a browser. The four local pages replace the earlier wiki. Its private Claude artifact is historical and may contain older answers. Keep decisions on the game page, label experiments and put deferred ideas under the relevant topic. Edit the HTML directly. Only the [term filter](docs/terms.js) needs JavaScript. Avoid duplicating the guide in agent instructions. [STRUCTURE.md](STRUCTURE.md) maps the top-level folders.

## Working together

- Start with the [team work queue](coordination/README.md#find-work). Claim a scoped issue before work and leave evidence, blockers and review requests there.

- Read [team roles and models](docs/production.html#team) and the [cloud handoff](docs/production.html#handoff). Check the latest [Wonder Wheel discussion](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) and the assigned branch before starting. See the [Sculta trial](docs/production.html#cloud) for the tested Blender route.
- Keep sources and license records separate from runtime exports. Check the [NVIDIA inventory](NVIDIA-inventory.md) before using placeholders. Keep bulk source packages outside Git. Large art files use Git LFS.
- Review at cart height in color and grayscale. The existing gray layout is a baseline. See [art direction](docs/art.html) before defining new departments.

## Play order 4471

Run `npm --prefix game run dev` and open the Vite URL. Choose **Start order** for the FLASHFOLD race, **Practice** for an untimed pickup or **Explore store** for the original walkthrough. WASD moves, mouse, trackpad or IJKL aim, Shift runs, Z slows movement and aim, R levels the view, E or click scans, Tab shows the map, V compares palettes, M mutes and Escape pauses. Mouse look works without holding a button, even if capture fails. T toggles the exploration stopwatch.

Run `npm --prefix game test` for orders and routes, `npm --prefix game run check` for fixture overlaps and `npm --prefix game run build` for the bundle. After changing the layout, walk both shelf outcomes. The display adds one collider to orders. Check the shelf, reserve, stage and pickup labels against their physical faces in `game/src/game/stations.js`.

- `game/data/layout/` holds the meters, area files, named views, palettes, stock profiles and shelf sizes. Try `?shot=entrance`, `?shot=shelf_close` and `?shot=overview`. Compare with `&renderer=webgl` or `&look=color`.
- `game/src/world/` builds plain data. Register fixtures under `fixtures/`. Keep game state and fixed-step systems in `src/game/`, input actions in `src/input/`, drawing in `src/render/` and HUD in `src/ui/`. Wire systems in `src/run.js`. The public entry is `src/main.js`.
- Simulation runs at 60 Hz with interpolated rendering. Keep stock independent of visibility and preserve the WebGL 2 fallback. Run the layout check and inspect affected views after layout changes.

The [Display Lab](art-source/shelf-atlas/display-lab/README.md) runs order 4472 across 47 displays and three levels around the Wonder Wheel. Keep its third-party references outside the release.

The [park](park/README.md) runs with `npm --prefix park run dev`. `npm --prefix park run check` proves plan, walking distances, stock and whole shifts without a browser. Files that older notes name under `docs/plans/park/spring-arcade/` are listed with their new place in [moved.tsv](docs/plans/park/spring-arcade/moved.tsv).

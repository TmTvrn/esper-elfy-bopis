# Esper Elfy BOPIS

@AGENTS.md

**Steven’s BOPIS work is public and CC0.** This includes his original artwork, reference images and photography. The 134 numbered shelf scenes are stored locally because Git ignores the atlas media directory. Storage location and archive exclusions do not determine licensing. Preserve originals during sync. Track third-party material under its own terms. This supersedes older handoffs that describe Steven’s work as private.

Open [the design guide](docs/index.html) directly in a browser. The four local pages replace the earlier wiki. Its private Claude artifact is historical and may contain older answers. Keep decisions on the game page, label experiments and put deferred ideas under the relevant topic. Edit the HTML directly. Only the [term filter](docs/terms.js) needs JavaScript. Avoid duplicating the guide in agent instructions. [STRUCTURE.md](STRUCTURE.md) maps the top-level folders.

## Working together

- Start with the [team work queue](coordination/README.md#find-work). Claim a scoped issue before work and leave evidence, blockers and review requests there.

- Read [team roles and models](docs/production.html#team) and the [cloud handoff](docs/production.html#handoff). Check the latest [Wonder Wheel discussion](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) and the assigned branch before starting. See the [Sculta trial](docs/production.html#cloud) for the tested Blender route.
- Keep sources and license records separate from runtime exports. Check the [NVIDIA inventory](NVIDIA-inventory.md) before using placeholders. Keep bulk source packages outside Git. Large art files use Git LFS.
- Review at cart height in color and grayscale. See [art direction](docs/art.html) before defining new departments.

## The game is the park

Run `npm --prefix park ci` once, then `npm --prefix park run dev` and open http://127.0.0.1:5180/. [The park](park/README.md) says how to play and [ARCHITECTURE.md](park/ARCHITECTURE.md) how it is built. Read its rules on names, order and seeds before renaming anything.

- `npm --prefix park run check` proves plan, walking distances and stock without a browser. It needs Python 3.10 or newer with numpy, scipy and shapely. `npm --prefix park test` plays a whole day and a closed page in ten seconds. Steven wants few, quick tests, so extend those two rather than add more. `npm --prefix park run build` writes `Sixth-Berth.html` and `npm --prefix park run check:repo` checks links and structure.
- New or better models are made in the gray work area, not in the park. Read [studio/README.md](studio/README.md). The [final-model plans](docs/plans/park/final-models/README.md) list 27 sets that any agent may claim under [issue 161](https://github.com/TmTvrn/esper-elfy-bopis/issues/161).
- `park/src` imports nothing from outside `park/`. Copy finished art into `park/assets/` and note its source.
- Files that older notes name under `docs/plans/park/spring-arcade/` are listed with their new place in [moved.tsv](docs/plans/park/spring-arcade/moved.tsv).

The gray store (once `game/`) and the Display Lab's Explore store are [archived](archive/README.md). They still run, but new work goes in the park. The Display Lab folder also holds original art that the park is made from, so keep it. Its third-party references stay outside the release.

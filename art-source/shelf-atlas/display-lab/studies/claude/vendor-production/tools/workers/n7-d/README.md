# N7 worker D scripts

Face extraction (`engine.py`, `fx.py`), carrier flats (`flatbuild.py`) and per-job settings (`jobs.py`) for the N7 food and market jobs handled by worker D. These copies were first run from a session scratchpad and resolve paths from the environment:

- `VP_MASTERS` checkout holding the masters (codex/vendor-production @ 3fc7db0; default: this repo)
- `VP_QUEUE` vendor queue JSON (default: `coordination/vendor/queue/queue.json`)
- `VP_SCRATCH` folder for intermediates (default: `<vendor-production>/_scratch`, untracked)

Run `python jobs.py <job-id> ...` (all jobs when none given). `grid.py` and `mont.py` are review helpers.

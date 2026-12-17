# N7-B scripts

Face extraction `j_<job>.py` (helpers in `n7lib.py`), carriers `c_<job>.py` (helpers in `n7carrier.py`; Sunbraid uses `flatbuild.py` with `cfg_flat.json`), one-facing lockups `small.py <job> <mark width fraction> [backing colour]`, proof and game WebP `finish.py <job>`.
Run from this folder with VP_MASTERS set to a checkout of codex/vendor-production@3fc7db0 (LFS pulled), optional VP_QUEUE, VP_PY and VP_WORK; see the docstring in `n7lib.py`.

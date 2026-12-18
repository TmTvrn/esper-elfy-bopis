# Inlaid companion details

Each family has two self-contained Python 3 builders. The plain file produces the pickup figures. The file ending in `-shelf.py` builds that family for aisle viewing. Both take the pinned **BOPIS root** as the first argument and a **new, separate output directory** after `--out`. The only additional library is NumPy. Source poses and colors already live in the scenery packs.

Use `2b599ce0f997417e135ab6f1d68cbf5fadb55c73` with hydrated scenery packs in `art-source/shelf-atlas/display-lab/scenery`. The scripts check their input hashes. From this directory, for example, set BOPIS_REPO to the pinned checkout and run

```sh
out="$(mktemp -d)"
python3 parade.py "$BOPIS_REPO" --out "$out/close"
python3 parade-shelf.py "$BOPIS_REPO" --out "$out/aisle"
```

Each output is named by model ID. The file from `close` is the one named by ID in its study folder. The corresponding file from `aisle` is delivered there as `shelf.glb`. A study marked `shared` reuses the same geometry at both distances. Select only one tier at a time.

The scripts clip the hand-drawn inlays against existing surfaces in local coordinates. Source positions use the original signed-short quantization with a zero padding word. Palette colors are linear RGBA8. The scripts carry through the complete original material table, including the unused blend slot on opaque figures. The model and any translucent layer stay on the same root. They are static poses.

Each study has a proof sheet, handling notes and a metrics file with SHA-256 digests, placements and original bounds. The leftmost rendering shows the pickup figure turned slightly. The next three columns compare the archive, shelf and close-up files under matched cameras.

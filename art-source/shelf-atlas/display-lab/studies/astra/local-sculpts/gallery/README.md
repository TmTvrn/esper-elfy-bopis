# Gallery figures with transparent parts

Each folder holds one complete static character, its illustrated comparison, its measurements and a small Python builder. Use the named GLB in place of both original draws. The source pack, floor and placement tables remain unchanged in this work.

## At the fixture

Use the existing origin, mount and scale. Include the body and glass in the bounding box. Every study keeps the source integer minima and maxima along all three axes. Positions are signed normalized 16-bit triples in an eight-byte stride. The fourth short is padding. Each mesh has a linear RGBA8 color per vertex and unsigned 16-bit triangle indices. The node names and `extras.model`, `extras.baked` and `extras.glass` values match the original.

Render both nodes with unlit vertex color, front faces and depth testing. Draw the opaque node first. For the glass, use alpha blending with depth writes off. The colors include the painted highlight. The stock material table accompanies each figure. No additional shader, texture or floor transform is necessary.

## Portraits and comparison sheets

Each `metrics.json` records the SHA-256 of the JPEG at `square` in this checkout. The [JPEGmini pass](https://github.com/TmTvrn/esper-elfy-bopis/commit/ad22f8ab) changed the portrait bytes. The six GLBs and their comparison sheets stayed the same. To reproduce the original sheets, use the portraits in the pinned checkout below. The [earlier reports](https://github.com/TmTvrn/esper-elfy-bopis/tree/a0b1643c/art-source/shelf-atlas/display-lab/studies/astra/local-sculpts/gallery) record those original hashes.

## Rebuilding a figure

Use Python 3 with NumPy. Set `BOPIS_REPO` to a checkout of `2b599ce0f997417e135ab6f1d68cbf5fadb55c73` with the scenery packs present through Git LFS. Each build reads only its pinned pack and checks the source hash.

```sh
out="$(mktemp -d)"
python3 stock_still/build.py "$BOPIS_REPO" --out "$out/stock_still.glb"
```

The optional `--preview "$out/sheet.png"` reads the matching portrait in `casting/refs` and needs Pillow and a C compiler. The top row puts the original and revised models under the same front camera. The bottom row shows three additional views and the opaque body alone. The pictures depict the actual study files before any in-store lighting or animation.

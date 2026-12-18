# Game derivatives

Runtime-ready textures for the private Display Lab, made from approved masters by [`tools/game_derivative.py`](../../tools/game_derivative.py). They are not wired in. Astra decides when to place them. See [CONVENTIONS.md](CONVENTIONS.md) for the formats, the sheet layout and the reasons behind each choice.

```sh
PY=python3   # with Pillow and numpy
T=art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/game_derivative.py
$PY $T master.png --kind logo --out <dir> --name sunspill --status ready --prompt-file prompt.txt
$PY $T master.png --kind face|sign|cell --out <dir>
$PY $T a.png b.png c.png --sheet --out <dir> --name snack-market [--crop x,y,w,h - ...]
```

Each run writes `<slug>.webp` (1024 px, the drop-in file), `<slug>-512.webp`, a `<slug>.png` fallback (Git LFS) and `<slug>.json` provenance: source path, commit, sha256 and size, output size, bytes, sha256 and GPU bytes, the tool parameters and the status. Logos also get a `<slug>.txt` in the `prints/logos` format. Signs also get a premultiplied `<slug>.pm.webp`. Sheets get one JSON entry per cell, with its crop and source.

**WebP quality 92, method 4.** This matches the existing sheet encoder (`cwebp -q 92 -m 3`, `tools/sheets.swift:36`), so new art sits next to old art without a visible change in compression. Alpha uses `alpha_quality=100` and `exact=True`: the `alphaTest .46` cutout edge stays exact, and libwebp keeps the bled colour under clear texels.

## Practice outputs

Practice outputs are made from Astra's archival references, are marked `status: practice` and are not for release. They only prove the pipeline. The concept logos `phantom-picnic` and `swamp-club` plus `blinkcase` were chosen because they already have alpha. `phantom-picnic` carries a faint baked checkerboard (alpha 1–36), removed with `--alpha-floor 40`. The snack-market sheet packs the board's seven references in board order (`references/README.md`, "The snack market").

GPU bytes assume RGBA8 with a full mip chain, `w·h·4·4/3`. The runtime decodes WebP to RGBA8 and builds mips itself (`lab/render.js:289-290`).

| Output | Kind | Pixels | Bytes on disk | GPU bytes (RGBA8 + mips) |
|---|---|---|---:|---:|
| `practice/logos/phantom-picnic.webp` | logo | 1024×1024 | 272,486 | 5,592,404 |
| `practice/logos/phantom-picnic-512.webp` | logo | 512×512 | 85,866 | 1,398,100 |
| `practice/logos/phantom-picnic.png` | logo fallback | 1024×1024 | 1,121,234 | 5,592,404 |
| `practice/logos/swamp-club.webp` | logo | 1024×1024 | 348,404 | 5,592,404 |
| `practice/logos/swamp-club-512.webp` | logo | 512×512 | 104,840 | 1,398,100 |
| `practice/logos/swamp-club.png` | logo fallback | 1024×1024 | 1,214,113 | 5,592,404 |
| `practice/logos/blinkcase.webp` | logo | 1024×512 | 179,436 | 2,796,204 |
| `practice/logos/blinkcase-512.webp` | logo | 512×256 | 64,392 | 699,052 |
| `practice/logos/blinkcase.png` | logo fallback | 1024×512 | 687,927 | 2,796,204 |
| `practice/sheets/snack-market.webp` | 8×8 sheet, 7 cells | 1536×1536 | 45,174 | 12,582,904 (5,592,404 at the default 1024 load) |
| `practice/sheets/snack-market.png` | sheet fallback | 1536×1536 | 275,045 | 12,582,904 |

For comparison, existing files: `prints/logos/abyss-club.webp` is 1254×380 at 179,814 bytes, and the full sheet `prints/25.webp` is 1536×1536 at 753,232 bytes. Phantom Picnic and Swamp Club are close to 3:2, so they round up to a 1024² canvas. A future `--fit stretch` option could halve that memory if Astra prefers to pass an explicit `h`.

## Quality check

The sheet was viewed at full size: the cells are in row-major order, the cream background matches and the source aspect is stretched to the square as in the existing sheets. The lab restores it from `source_aspect_w_over_h`. The logos were checked flattened on mid-gray (no haze, no dark rim) and with alpha removed (the bled colour fills the clear area).

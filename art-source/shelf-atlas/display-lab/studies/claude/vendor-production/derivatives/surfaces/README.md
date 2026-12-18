# Surface plates (Wonder Wheel second print run)

Print plates made from Neon's surface masters. The 36 briefs are in `coordination/vendor/nano/surfaces/briefs.tsv` on `codex/vendor-production`. Neon commits the masters to `neon/vendor-art` under `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/<wave>/<slug>/`. Each master becomes one folder here, `derivatives/surfaces/<slug>/`, built by [`tools/surface_plate.py`](../../tools/surface_plate.py). Nothing here is wired into the floor. Astra handles the folding and moving parts and checks that the art lands on the right face.

Following Astra's direction, each plate keeps the full parent artwork and its source links. The plate SVG links the untouched master by its repo path. Every crop is a clip path or a die line on a separate layer, and the crop is described in `plate.json`.

## Making a plate

```sh
# Neon's master is in a separate checkout of neon/vendor-art at $NEON
python tools/surface_plate.py moonmilk \
  --master art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/01-night-market/moonmilk/<file>.png \
  --master-file "$NEON/art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/01-night-market/moonmilk/<file>.png"
```

`--branch` defaults to `neon/vendor-art`. `--commit` defaults to `git rev-parse origin/neon/vendor-art`; pass the delivery commit Neon posts on issue #1. Renders go through `VP_SCRATCH`.

## Outputs per slug

| File | What |
|---|---|
| `plate.svg` | Editable. Layers from the bottom: `art` (the master, linked), `pairing` (the parent's lockup, linked), `guide` (fold line, keep-clear strip, rim), `cut` (outline and splits) and `info`. Units are mm. |
| `plate.png`, `plate-textfree.png` | The plate at the master's own resolution, never upscaled; `px_per_mm` and `plate_crop_px` are in `plate.json`. For 16:9 masters on a 2:1 plate this is a pure crop of the centred band. `-textfree` leaves out our pairing mark. |
| `plate-preview.png` | 3 px/mm view with guides and cuts. |
| `atlas.png`, `atlas.json` | Square 1024 px game texture, tagged `game_atlas: true` with `source_px`. One region per printed face or field, all at the same px/mm. Gives `uv` (v down) and `uv_gl`. |
| `plate-game.webp` (+ `-512`, `.pm`, `.png`) | Game derivative from `tools/game_derivative.py --kind sign`, transparent outside non-rectangular plates. Provenance is in `plate-game.json`. |
| `master-uncut.jpg` | Byte-identical copy of Neon's master; its sha256 is checked and recorded under `master_uncut`. |
| `proof.jpg` | Master, plate face, pairing mark, plate, plus a 96 px mixed shelf row in colour and gray. |
| `plate.json` | The brief row and the parent job, then the master's `path`, `branch`, `commit`, `sha256` and pixel size, plus Neon's prompt and output sha256. Also the template, the size and where it came from, the crop note, and the pairing asset with its sha256 and commit. |

## Templates

The tool picks a template from the brief's `application` text by whole words (so "Slider reveal" is a panel, not a lid); the first matching rule wins.

| Template | Applications | Treatment |
|---|---|---|
| `pair` | Paired jar or dip stamps, paired patches, paired power cells, roller swatches, return tray tags | Equal fields (four for "tags") with cut lines between them. Each field is its own atlas face, and the mark is repeated small in each field's corner. |
| `fold` | Folding sleeve, folded field map | One rectangle with a centre fold line. Our additions stay out of an 8 mm keep-clear strip there; the art itself crosses the fold, as the briefs ask. |
| `band` | Pickle band, flask wrap, tray liner, charging rail | A wrap band. The master repeats along it at full band height (the briefs ask for edges that join), with an 8 mm glue overlap at the end. |
| `round` | Lids, medallion, clasp seal, coaster, dial, drum head, under the ring cup, compact, vault door, backplate, hidden under the tin lid, patch | Circular crop with a rim ring at 6 % of the radius; the mark sits on the rim. |
| `drop` | Slush handle | A teardrop die cut over the whole master. |
| `panel` | Inserts, interiors, mats, floors, thresholds, reveals | A rectangle with bleed. |

**Sizes** are provisional game mm and are always labelled as such. They come from the parent's N7 flat when there is one. The tool reads the dieline json in `derivatives/flats/n7/<parent>/`, then the fields different workers write to `flat.json`: template strings, `package_mm`, `dims_game_mm`, `label_mm` or `band_mm`, `bottle_mm` or `jar_mm`, and `cup_mm` for cup sleeves. The Moonmilk sleeve, for example, comes out at 160 × 80 from its 80 mm sleeve height.

- `round` uses the jar or can diameter (a label circumference divided by π).
- `band` uses the label circumference and height.
- `fold`, `panel` and `pair` use the label height at the brief's aspect.

Otherwise each template has a default: round 90 mm, drop 100 × 120, band 360 × 80, the others 120 mm tall at the brief's aspect. Use `--size WxH` to override. `size_source` in `plate.json` says which applied.

**Options.** `--clear-dia MM` keeps the art inside a smaller clear circle on a round plate, with a solid rim in the parent's darkest colour (Petalwhip: 212 outside, 170 clear). `--demo-scale` records an enlarged demo size. `--role` relabels the plate (Icespore: `inner decal`). `--reserve-front TEXT` leaves the front half of a fold empty for other art (Moonmilk: Astra's five-star art). `--fields round` makes paired fields into circle seals. `plate.json` has the exact `regenerate` command.

**Keepsakes (waves 05 and 06).** Picked automatically from the wave, or with `--keepsake`. These are text-free, with no lockup or packaging. A 05 scene's `plate.png` is the centred 2:1 crop at native px, full width. A 06 collectible's `plate.png` is the full square, and `round.png` is a circle at 90 % of the side with alpha outside. `plate.json` has `pair` (`worlds-keepsakes-NN`, scene, collectible, shared parent). The SVG guide shows Neon's 78 % subject circle.

**Pairing** takes, in order, `mark-small.png` (skipped when portrait), `mark.png` or `type-outlined.svg` from `derivatives/faces/<parent>/`. It is linked, not copied.

## Status

- **36 plated** from four waves (`RECEIPT.tsv`, `RECEIPT.md`). All sizes are provisional game mm.
- `_night-market-spoons/` holds a tasting-spoon sheet: eight cuts at one common 5.29 px/mm, with bounds in `spoons.json`.
- Earlier dry runs on stand-in masters were kept only in scratch.

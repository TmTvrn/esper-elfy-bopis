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
| `plate.png` | 3 px/mm preview with guides and cuts. |
| `atlas.png`, `atlas.json` | 1024 px atlas, one region per printed face or field, all at the same px/mm. Gives `uv` (v down) and `uv_gl`. |
| `plate.webp` (+ `-512`, `.pm`) | The art with a transparent perimeter for non-rectangular plates, from `tools/game_derivative.py --kind sign`. Provenance is in `plate.webp.json`. |
| `proof.jpg` | Master, plate face, pairing mark, plate, plus a 96 px mixed shelf row in colour and gray. |
| `plate.json` | The brief row and the parent job, then the master's `path`, `branch`, `commit`, `sha256` and pixel size. Also the template, the size and where it came from, the crop note, and the pairing asset with its sha256 and commit. |

## Templates

The tool picks a template from the brief's `application` text; the first matching rule wins.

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

**Pairing** takes, in order, `mark-small.png`, `mark.png` or `type-outlined.svg` from `derivatives/faces/<parent>/`. It is linked, not copied.

## Status

- **Ready.** No surface master exists yet; this folder fills as Neon delivers.
- **Dry run.** Three briefs ran end to end on stand-in masters, using the parent `face.png` in place of Neon's art: `moonmilk` (fold, 160 × 80 from the parent's cup sleeve), `petalwhip` (round lid, 242 mm from the parent's 760 mm label) and `prismmilk-flight` (four tags). Those outputs were marked `stand-in`, written only to scratch and are not kept here. On stand-ins the crops look wrong because the parent faces don't have the briefs' aspects.

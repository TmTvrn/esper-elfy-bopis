# Editable lettering

These are editable type lockups for the 21 proposed vendor brands on the first three department boards (the snack market, the tasting counter, and sweets and small finds), plus a shared packaging kit. Use them to replace or correct the words on Neon's masters without regenerating the art. Every file has the status `practice`, because the names are proposals from the [references README](../../../../astra/packaging/references/README.md) "Proposed use" column and Steven has not selected them yet. The lockups make no claims. Where Proposed use gives only a name, the lockup shows only that name (the spec's `source.notes` says so).

## Files

| Path | What it is |
|---|---|
| `specs/<brand>.json` | The source of truth: words, fonts, colours, effects and badge |
| `<brand>/<brand>-live.svg` | Live `<text>` and `<textPath>`. Edit the words in an editor. Needs the fonts installed |
| `<brand>/<brand>-outlined.svg` | Glyphs as paths (shaped by HarfBuzz, outlined by fontTools). Renders the same anywhere |
| `<brand>/<brand>-mark-*.svg` | Compact wordmark, with no arc, a pill instead of a roundel or shield, and no product line. Use it below about 120 px tall |
| `kit/specs/*.json` | Kit specs with `{{PLACEHOLDERS}}` and an `example` block |
| `kit/<item>-template.svg` | Live SVG that keeps `{{PLACEHOLDERS}}` literally, for find-and-replace |
| `kit/<item>-example-{live,outlined}.svg` | The template filled with its example values |
| `specimen.png` | Every lockup at sign size (200 px) and at 48 px (full lockup, then mark), and the kit |
| `*.json` beside each SVG/PNG | Provenance: source reference path, commit, sha256 and pixels; spec sha256; output size; fonts and licences |

## Edit

- **Change a word quickly.** Open `-live.svg` in a text editor, Inkscape or Illustrator. Each line is one `<text id="<brand>-line-N">` inside `<defs>`. The shadow, outline, fill and inner-shadow layers all `<use>` that element, so changing it once updates every layer. On an arc the words sit in a `<textPath>`.
- **Change it properly.** Edit `specs/<brand>.json`, then regenerate. Line fields override the top-level defaults. The fields are `text`, `font`, `weight`, `italic`, `size`, `tracking` (em), `case`, `fill`, `round` (a same-colour round-join stroke that makes chunky letters rounded), `outline {color,width}`, `shadow {type: drop|inner, dx, dy, color}`, `arc` (radius; positive curves over the top, negative curves underneath), `fit` (maximum width) and `gap`. The badge has `shape` (pill, roundel, banner, shield, rect, tag or none), `fill`, `stroke`, `stroke_width`, `dash` and `bleed`. The full list is at the top of `tools/lettering.py`.
- **Kit placeholders.** Replace `{{NAME}}`, `{{PRICE}}`, `{{UNIT}}`, `{{QTY}}` and `{{STUDY}}` in the template, or fill them and outline in one step:

```sh
PY=python3   # needs fonttools, uharfbuzz; cairosvg + Pillow for the specimen
cd art-source/shelf-atlas/display-lab/studies/claude/vendor-production
$PY tools/lettering.py build derivatives/lettering/specs/sunspill.json          # live + outlined
$PY tools/lettering.py build derivatives/lettering/kit/specs/shelf-ticket.json \
    --out /tmp/tickets --set NAME="Tideglass water" --set PRICE=2.49            # filled ticket
$PY tools/lettering.py template derivatives/lettering/kit/specs/price-tag.json  # keep {{…}}
$PY tools/lettering.py all        # every brand, every mark, the kit and specimen.png
$PY tools/lettering.py fonts      # families the tool can resolve
```

**Outline** by always running `build`. The outlined file is generated from the spec, not converted from the live SVG, so an edit made only in a live SVG is not carried into it. Copy that edit back into the spec first. Fonts resolve through `fc-list` by family, weight and italic. The nearest weight wins.

## Brand → type

All brand fonts are under the SIL Open Font License 1.1: Inter and Inter Display (Rasmus Andersson) and Caladea (Huerta Tipográfica). Outlined artwork does not embed font software. Each SVG's `<metadata>` and sibling `.json` name the exact font files. Live files fall back to `system-ui, sans-serif` or `Georgia, serif`. Snack brands get chunky Inter Display Black, rounded with `round`. Drinks and tonics get Caladea or light, widely tracked Inter.

| Proposed use | Spec | Fonts (wordmark / product line) | Wordmark effects | Badge | Licence |
|---|---|---|---|---|---|
| Sunspill · popcorn drizzle | `sunspill` | Inter Display 900 / Inter 700 | round 9, drop shadow, arc 520 | roundel | OFL 1.1 |
| Sunbraid · toasted twists | `sunbraid` | Inter Display 800 / Inter 600 | round 9, dashed "stitched" banner | banner | OFL 1.1 |
| Curlcrop · spiral crisps | `curlcrop` | Inter Display 900 / Inter 600 | inner shadow | pill | OFL 1.1 |
| Tideglass · sparkling water | `tideglass` | Inter Display 300 / Inter 400 | wide tracking | pill | OFL 1.1 |
| Prismelt · twin ice | `prismelt` | Inter Display 600 / Inter 500 | blue drop shadow | rect | OFL 1.1 |
| Moonmilk · night shakes / sky sleeve | `moonmilk` | Caladea 700 / Caladea 400 italic | arc 430 | roundel | OFL 1.1 |
| Chromabyte (Tricolor crisps, from its prompt) | `chromabyte` | Inter Display 900 / Inter 700 | round 6 | pill | OFL 1.1 |
| Rootkind dip | `rootkind` | Caladea 700 / Caladea 400 italic | — | banner | OFL 1.1 |
| Fireroot pickles | `fireroot` | Inter Display 900 / Inter 800 | outline | shield | OFL 1.1 |
| Sapstone broth | `sapstone` | Caladea 700 / Caladea 400 italic | arc 480 | roundel | OFL 1.1 |
| Bluebellion flakes · spread | `bluebellion` | Inter Display 800 / Inter 700 | round 2, yellow drop shadow | pill | OFL 1.1 |
| Citralore | `citralore` | Caladea 700 italic | outline | banner | OFL 1.1 |
| Bloom Tonic | `bloom-tonic` | Caladea 400 italic / Caladea 400 | arc 380 | roundel | OFL 1.1 |
| Quantum Cookies · complete the portal | `quantum-cookies` | Inter Display 900 / Inter 600 | round 8, teal and orange shadows, arc 560 | roundel | OFL 1.1 |
| Ghost Cream | `ghost-cream` | Inter Display 500 | lavender drop shadow | pill | OFL 1.1 |
| Cap Fizz | `cap-fizz` | Inter Display 900 | round 9, outline | banner | OFL 1.1 |
| Petalwhip | `petalwhip` | Caladea 700 italic | outline, drop shadow | roundel | OFL 1.1 |
| Veinlight | `veinlight` | Caladea 400 | wide tracking | shield | OFL 1.1 |
| Licoria | `licoria` | Inter Display 300 | airy lowercase | pill | OFL 1.1 |
| Solarchew | `solarchew` | Inter Display 900 | round 9, outline, arc 520 | roundel | OFL 1.1 |
| Mintkind | `mintkind` | Inter Display 700 | round 6 | pill | OFL 1.1 |

## Kit

| Item | Matches | Placeholders |
|---|---|---|
| `shelf-ticket` | The floor label atlas (`lab/labels.js`): a solid rectangle with centred text at weight 600, size 0.72 × height, shrunk to 92 % of the width. The `game-shelf.js` default is ink `#211934` on ivory `#fff1cb`, with two spaces before `$0.00`. The template is 480 × 48 | `NAME`, `PRICE` |
| `shelf-ticket-strip` | The rail strip in `game-shelf.js`: ivory on ink | `NAME`, `PRICE` |
| `shelf-ticket-feature` | The feature ticket in `game-shelf.js`: ivory on hot `#ef3d46` | `NAME`, `PRICE` |
| `price-tag` | A tag shape with a punched hole, floor gold `#ffbf48` and ink | `PRICE`, `UNIT` |
| `net-content` | A plain quantity line for the lower front panel | `QTY`, `UNIT` |
| `study-mark` | "Prototype · not for sale" in ruby `#c02c46` on paper `#fff2b9` (`shift-ticket.js`) | `STUDY` |

The floor uses `system-ui`. The kit's live files list `'Inter', system-ui, sans-serif`, and the outlined files use Inter SemiBold.

## Checks

- **Renderer parity.** The live and outlined files render alike in headless Chrome. CairoSVG ignores the heavier weights of the live text, so check live files in a browser and use the outlined files for raster work. The specimen is rendered from the outlined files.
- **Legibility at 48 px.** Full lockups lose their product line at 48 px. Use the `-mark` files, or the kit shelf ticket, which are legible at 48 px in `specimen.png`.
- **Inner shadow.** An inner shadow clips to the glyph shapes without `round`, so don't combine the two on one line.

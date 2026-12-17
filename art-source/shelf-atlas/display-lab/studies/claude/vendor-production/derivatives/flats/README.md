# Flats: dielines, flat package art and texture prep

Everything here is a **practice** derivative. It was made from geometry and archival reference prompts, not from an approved master. Nothing is wired into the game. Each SVG has a sibling JSON that holds its panel coordinates and its provenance: source paths, commits and sha256, output size, tool and parameters.

## Tools

| Tool | Does |
|---|---|
| `tools/dieline.py` | Writes parametric dielines as layered, editable SVG plus panel JSON. It also has the `split-grins`, `snacks` and `preview` presets. It's pure Python, and `preview` needs cairosvg. |
| `tools/flat_to_texture.py` | Maps flat art onto the dieline panels and writes a power-of-two RGBA box atlas with JSON UV rects per face. Die-cut windows become alpha holes. |

To regenerate everything, run these from `studies/claude/vendor-production/`:

```sh
python tools/dieline.py split-grins --measure derivatives/flats/split-grins/split-grins-measure.json --out derivatives/flats/split-grins
python tools/dieline.py snacks --out derivatives/flats/snacks
python tools/dieline.py preview derivatives/flats/split-grins/mab-window-carton.svg derivatives/flats/split-grins/mab-blister-card.svg -o derivatives/flats/split-grins/mab-pair-preview.png
python tools/flat_to_texture.py derivatives/flats/split-grins/mab-window-carton.json --placeholder --px-per-mm 2 -o derivatives/flats/texture-test/mab-window-carton-atlas.png
```

### SVG layers

The layers run bottom to top as Inkscape layers. The SVG units are mm.

| Layer | Contents |
|---|---|
| `bleed` | The outer cut offset by 3 mm, cyan. |
| `art` | One placeholder per panel, with an editable `<text>` label: FRONT, BACK, LEFT, RIGHT, TOP, BOTTOM or TUCK, plus its size. Replace or draw over it. |
| `safe` | Each panel inset by `--safe`, dashed blue. |
| `glue` | Glue flaps, heat-seal flanges and pouch seals, hatched. |
| `crease` | Dashed green. |
| `cut` | Solid red. |
| `window` | Die-cut windows are solid orange, with a 3 mm inner bleed. Clear (unprinted) pouch windows are dashed. |
| `hang` | Euro slots and eyelets. |
| `guide` | Locked. The figure hulls, formed-bubble plan, base lines, wave datum and carry loop. |
| `info` | The title, parameters and legend. |

Cut and crease lines are derived, not hand-drawn. An edge shared by two pieces declared as a fold is a crease. Every other edge is a cut. The JSON gives `cut_length_mm` and `crease_length_mm`.

### Templates and parameters

All sizes are finished outside dimensions in mm: W across the front, H tall and D front to back.

| Template | Command | Layout |
|---|---|---|
| (a) Tuck-end carton | `carton --w --h --d [--window SPEC] [--hang tab]` | Reverse tuck end, laid out as GLUE \| LEFT \| FRONT \| RIGHT \| BACK. TOP and its TUCK hinge on BACK. BOTTOM and its TUCK hinge on FRONT. It has four dust flaps and friction-lock slits. `--hang tab` adds a header tab with a euro slot on BACK and moves TOP to FRONT. The defaults are `glue = clamp(0.45 D, 8, 15)`, `tuck = clamp(0.35 D, 10, 40)` and `dust = min(0.7 D, 0.45 W)`. |
| (b) Blister card | `blister --w --h [--bubble SPEC] [--depth] [--hang tab\|hole]` | A FRONT card with the formed-bubble plan. The card hole equals the bubble plan, and the flange ring is on the glue layer. BACK is the reverse print side, shown beside it. The bubble can also be a polygon, as in the Split Grins preset. |
| (c) Stand-up pouch | `pouch --w --h --d GUSSET [--window SPEC] [--loop]` | A Doyen pouch laid out as FRONT / folded bottom gusset with a centre crease / BACK (upside down). It has side seals, top seals and corner seals, tear notches on both sides with a tear line, an optional clear window and an optional carry loop with two eyelets. |
| (d) Wrap label | `label --w CIRC (or --dia) --h [--window SPEC] [--shape egg]` | Laid out as BACK½ \| LEFT \| FRONT \| RIGHT \| BACK½ plus a glue overlap, with the seam at the back. There are no creases, only quadrant wrap guides. `--shape egg` cuts a single egg sticker on FRONT. |
| (e) Sleeve or band | `sleeve --w --h --d [--window SPEC]` | An open tube, laid out as FRONT \| RIGHT \| BACK \| LEFT \| GLUE. A band is the same tube with a small H. |

The window SPEC is relative to FRONT:

- `60%` is centred, 60 % of the panel each way.
- `60x45%@50,40` sets the size and the centre position.
- `x,y,w,h` is a rectangle in mm.
- An `ellipse:` or `crescent:` prefix sets the shape. The default is a rounded rectangle.

In the JSON, each panel has `rect`, `bleed_rect` and `safe_rect` in SVG mm (y down), plus its `face` and `rot`. `rot` is the clockwise turn applied to upright art, so that the art reads upright when the piece is folded. `flat_to_texture.py` undoes `rot` when it builds the atlas.

## Split Grins at Cabinet 13 (`split-grins/`)

The sizes come from [coordination/local-astra.md §1](../../../../../../../../coordination/local-astra.md) and `floor/cabinet-wall.js`, in game mm:

- The upper row is **658.67 W × 735 H**, on a 677.67 pitch.
- The cap is 610 deep, with 20 above the carton.

I measured the figures with `node studies/astra-kit/measure.mjs`. The output is kept with its provenance in `split-grins-measure.json`. It covers the originals from `scenery/loop.glb` only, because the Neon edition files (`display-lab/neon/`) are absent from this checkout. **The Neon editions of Mab and Hushlurk still need this check.**

Each figure has a window carton and a blister card at identical scale. The guide layer shows the figure's exact convex front hull, taken from transformed vertices. On the carton, the RIGHT panel also shows the side hull and the base line.

### Fitting rules

- **Carton depth.** The depth is the figure's depth plus 15 mm front and back, rounded up to 5 mm. The figure is centred front to back.
- **Window.** The window is a rounded rectangle that clears the hull by 12 mm left, right and top. It is symmetric about the carton centre, so one die serves mirrored stock. Its bottom edge sits at max(95, base − 35), so the feet and stage stay visible. It leaves a 90 mm header band for the logo, matching the current ink band.
- **Bubble.** The bubble is the hull plus the seat corners, offset by 10 mm. Its rim is flattened where the shell seats 20 mm down over the existing plinth (560 × base). The bubble depth is the figure's depth plus 2 × 10. The heat-seal flange is 10 mm.
- **Hanger.** The euro slot (40 × 11) sits 24 mm below the card top, inside the outline, because only 20 mm remains above the carton.

### Clearances (mm)

| Figure | Carton D | Window to hull | To front/back panel | Side clearance L/R | Bubble to hull | Bubble depth | Slot to flange |
|---|---|---|---|---|---|---|---|
| Mab Milktooth (base 123) | **190** | 12.0 | 16.8 / 16.8 | 121.8 / 117.9 | 10.0 | 176.3 | 52.5 |
| Hushlurk (base 158) | 310 | 12.0 | 16.2 / 16.2 | 130.7 / 92.4 | 10.0 | 297.7 | 52.5 |
| Tallowgob (base 158) | 290 | 12.0 | 15.2 / 15.2 | 125.0 / 156.4 | 10.0 | 279.7 | 52.5 |

- **No clearance falls below 5 mm.** The fitting rules build in at least 10 mm, and `checks.below_5mm` is empty in every JSON.
- **The tightest fixed number is the 20 mm headroom above the carton.** That's why the hanger stays inside the outline.
- **The hull is convex,** so the real silhouette clears by more than the stated figure.
- **These figures only check the hull against the window and the bubble.** The fit tool's caveats still apply. They don't validate the shell shape, the tray, the plinth lip, the shelf or factory tolerances.
- **A shared upper-row die** would need D 310 and a window 497.9 wide (Hushlurk sets both). Every window top sits at 645, because each figure reaches 633. Only the window bottom follows the base height: 95 for Mab and 123 for the other two. `clearance-summary.json` has the full numbers.
- **Mab in a shared carton.** A 310-deep carton would give Mab about 77 mm of air front and back. I'd use a removable stage or tray insert rather than a deeper die.

## Snack market (`snacks/`)

These are in real-world mm. `assumed_game_mm` in each JSON uses a suggested **2.5×** counter-stock scale. That's an assumption: the Split Grins cartons run at about 3.3× a typical 200 mm collectible carton. Check the counter footprint with Astra before fixing the scale.

| File | Pack | Assumed real size |
|---|---|---|
| `sunspill-drop-label.svg` | An egg sticker on the drop's belly (label template, egg shape) | The squeeze drop is 118 tall with a 62 mm belly (195 around). The sticker is 40 × 48 and wraps about 74°. The prompt asks for a sticker surrounded by yellow, not a full wrap. |
| `sunbraid-pouch.svg` | A stand-up pouch with a carry loop | 150 × 230 with a 40 mm half gusset (80 open), 8 mm side seals and a 10 mm top seal. Two 8 mm eyelets carry the braided loop. The clear crescent window sits low on the front. |
| `curlcrop-jar-label.svg` | A jar band with a clear window | The low jar is 90 dia × 75 with a 14 mm lid. The band is 48 high, 282.7 around, with a 10 mm overlap. The die-cut window is 70 × 32 (hand width). A guide marks where the seal strip crosses. |
| `curlcrop-seal-strip.svg` | A tamper strip | 18 × 60, creased at 22 mm (the lid edge). Print the gold spiral across the crease. |
| `tideglass-bottle-label.svg` | A bottle wrap | The 500 ml bottle is 65 dia (204.2 around). The label is 70 high with an 8 mm overlap. The wave datum sits 40 mm from the label top on all three bottles. Offset each bottle's wave phase by its shelf position. |

These packs use only the proposed vendor names. The reference logos stay in `studies/astra/packaging/references/` and are linked by path and sha256 only.

## Texture prep (`texture-test/`)

`mab-window-carton-atlas.png` is the test output. It's a 2048² RGBA atlas at 1.205 px per mm on every face, with 8 px edge-extended gutters. It was built from placeholder art: a solid colour per panel plus the panel's name and an "up" mark. The FRONT window is an alpha hole. `-flat.png` is the placeholder flat it was cut from.

The JSON gives each face's:

- `rect_px` and `size_mm`;
- `uv` (v down, as in glTF or three.js with `flipY=false`) and `uv_gl` (v up);
- the three.js `BoxGeometry` group index (0 +x right, 1 −x left, 2 +y top, 3 −y bottom, 4 +z front, 5 −z back).

Faces are turned upright as seen from outside, with the front toward the viewer. For real art, pass either `--art flat.png|svg` (covering the dieline viewBox) or `--panel-art DIR` (one upright `<face>.png` per face).

Packing maximises the density within `--max`. Pass `--atlas-px-per-mm` to hold a texel budget instead, for example 0.6 px per mm, which fits Mab's carton in 2048 × 512.

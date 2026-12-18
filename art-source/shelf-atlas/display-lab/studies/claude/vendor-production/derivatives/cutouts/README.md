# Cutouts and transparency

Alpha cutouts made with [`tools/cutout.py`](../../tools/cutout.py). Classical methods only (backdrop model, flood fill, colour-distance matte, OpenCV GrabCut, polygon-seeded GrabCut). No network models. `practice/` holds cutouts of Astra's archival references (`status: practice`). Real marks stay references and are not for release. Cutouts of Neon's approved masters will go in `ready/`.

## Usage

```sh
PY=python3   # needs Pillow, numpy, OpenCV
$PY tools/cutout.py in.png out.png [--mode auto|flat|chroma|grabcut|poly] [--feather 0.7] [--pad 16] \
    [--report out.json] [--rect X,Y,W,H] [--holes auto|punch|keep] [--shadow auto|drop|keep] [--choke PX] \
    [--poly X1,Y1,X2,Y2,...] [--fg-poly X1,Y1,...]... [--bg-poly X1,Y1,...]...
$PY tools/cutout.py sheet qa-sheet.png practice/*.png      # checker / black / white QA sheet, <= 2400 px wide
$PY tools/test_cutout.py [--bloom PATH]                    # regression checks (poly smoke test, Bloom TURBO pink)
```

The output is a straight-alpha RGBA PNG trimmed to the subject plus `--pad`. Edge colour is unmixed from the backdrop. Fully transparent pixels carry the nearest subject colour, so premultiplying, mipmapping or bilinear filtering never pulls in the old backdrop. The `--report` JSON records the input sha256 and size, output size, bbox, backdrop estimate and noise, mode, alpha coverage, fringe score, halo ratio and confidence. The practice `.json` files wrap that report in the provenance format from the folder README.

## Choosing a mode

| Master looks like | Use | Why |
|---|---|---|
| One subject on a plain, gray or softly graded studio sweep (typical Nano Banana) | `auto` (it picks `flat`) | A quadratic backdrop model absorbs vignettes. Flood fill from the border keeps interior whites. |
| Logo with open counters (O, A, rings) on a flat backdrop | `--holes punch` | Enclosed backdrop-coloured regions are kept by default because a white letter face on white looks like a counter. |
| Line art or a graphic on a saturated key colour | `--mode chroma` | Keys every backdrop-coloured pixel, connected or not. |
| A subject among props on a tabletop, or a busy backdrop | `--rect X,Y,W,H` (auto, so GrabCut) | GrabCut needs a box to know which object you mean. Pale labels inside the box are refilled when they differ from the backdrop. |
| A hero in a busy scene: a tree against a stone wall, an arch against sky and lawn, lettering beside an overlapping product | `--poly` around the subject, plus `--fg-poly` on parts that must stay and `--bg-poly` on openings that show the wall | Polygon-seeded GrabCut. Inside the polygon is probable subject and outside is definite backdrop, so neighbouring props can't leak in. The backdrop-model refill is skipped, so loop openings and gaps stay open. Coordinates are source pixels; each flag takes comma-separated x,y pairs and the seed flags repeat. Reported mode: `poly`. |
| A pack with a soft cast shadow on a flat sweep | `--shadow drop` | Shadows are dropped by default only in GrabCut. In flat mode the shaded side of a white pack could go too. |
| Fur, flock, felt or gel that darkens into a black backdrop | `--choke 2` to `3` | Shaves the baked-in dark rim that unmixing cannot reach. |
| Thin type or hairlines | flat (not GrabCut) | GrabCut drops 1–3 px strokes. |

Ask Neon for subjects on a mid-gray or plain off-white sweep with a gap around the subject, no props, no floor reflection, and no glow effects. Subjects must not be white on white.

## Reading the scores

- **Fringe** is the mean RGB distance (0–441) of output colour from the backdrop where 0.1 < alpha < 0.9. Under about 40 the edge still looks like the backdrop. It also depends on contrast, so compare it with the halo ratio.
- **Halo** is 0 when edge colour matches the subject and 1 when edge pixels are pure backdrop. Above 0.25, check the QA sheet.
- **Confidence** (0–1) combines backdrop noise, mode (GrabCut costs 0.2), plausible coverage, border contact, halo and soft-edge width. Use it to sort a batch for review. It cannot tell glass or glow from a clean edge. **Under 0.7 means look at it.** Rect-guided GrabCut always scores lower.

## Changes

- **Polygon mode** (`--poly`, `--fg-poly`, `--bg-poly`, `--mode poly`). Added for the W7 face run, where `--rect` GrabCut kept only the leaves of the Stillgrove Turning Tree and a 192 px scrap of the Archways A. Re-run through `--poly`: [Turning Tree mark](../faces/gear__yard-solutions-turning-tree/mark.png) and [Archways A mark](../faces/gear__abes-habitat-tiles/mark.png), whose `.json` records the exact polygons.
- **Fix for rect GrabCut on a noisy ring.** When the border ring is multicoloured or full-bleed art, the backdrop noise gets huge (about 171 on the Bloom TURBO master). The old seeding thresholds were `2 × noise` and `3 × noise`. They exceeded every RGB distance, so the whole frame started as probable backdrop and nothing in the box was seeded as subject. GrabCut then dropped the saturated hot-pink “Bloom” script, which went transparent and read as white on the checker. It was a seeding fault, not a colour fault, because opaque pixels never changed colour. Above a noise of 100, the tool now re-seeds with the noise taken as 20. Hot pink kept opaque rose from about 6 % to 94 %. Below 100 nothing changes: all 22 practice cutouts come out identical to the old tool with a fixed OpenCV RNG seed (Flowstate, at 69.9, is the noisiest).
- **Regression check:** `tools/test_cutout.py` runs a synthetic `--poly` scene and the Bloom TURBO master. That master is on `codex/vendor-production` @ `3fc7db0`; pass `--bloom PATH` when it isn't in the checkout. It requires 85 % or more of the hot pink to stay opaque with unchanged colour.
- The CLI and defaults are otherwise unchanged.

## Known limits (from the practice run)

- **Glass, crystal, clear drinks.** Lumnal (0.87) looks clean on checker, but the sparkle glows keep dark outlines and the clear crystal is fully opaque, so nothing refracts through it. A colour matte cannot recover real transmission. Glass needs a manual matte or a master rendered twice, on black and on white, for difference matting. Tideglass and Prismelt masters should come that way. The Flowstate wave photo was not attempted.
- **Translucent gel and jelly.** Ruby gummy and bubble gel look acceptable after `--choke`, but their bodies are opaque in the cutout. Dark refraction over black stays baked into the gel.
- **White on white.** Flowstate's sphere highlights touch the white backdrop. Flat mode ate half the sphere. GrabCut kept the sphere but dropped the thin `I` strokes (`SP RSTCOC NG`). Neither result is shippable without a manual touch-up.
- **Glows, smoke, sparkles, steam** become semi-opaque smudges carrying the backdrop's darkness.
- **Props and tabletops.** These need `--rect`. GrabCut can clip a pale lid top (Rootkind) or keep a contact shadow (PetalFast).
- **Foil** (Licoria) cut cleanly because the black pouch contrasts with the marble. Foil highlights matching the backdrop would fail like white on white.
- **Fuzzy plush and flock** cut well on black with `--choke 2`. Individual stray fibres are lost (the edge is a soft line, not hair).
- **Source alpha.** Pogoform and Melt House already had alpha. The tool keeps it and still decontaminates and trims.

## Practice files

All from `studies/astra/packaging/references/` at the commits recorded in each `.json`; all used `--feather 0.7 --pad 16` plus the args shown. QA sheet: [practice/qa-sheet.png](practice/qa-sheet.png).

| Cutout | Category | Args | Mode | Out px | Coverage % | Fringe | Halo | Confidence |
|---|---|---|---|---|---|---|---|---|
| [buck-wild-logo-coffee-jar](practice/buck-wild-logo-coffee-jar.png) | logo, white | `(defaults)` | flat | 914×1251 | 47.48 | 296 | 0.28 | 0.85 |
| [chromabyte-pack](practice/chromabyte-pack.png) | pack, gray sweep | `(defaults)` | grabcut | 835×594 | 27.61 | 100 | 0.14 | 0.67 |
| [clearspace-logo](practice/clearspace-logo.png) | logo, light gray, thin | `--holes punch` | flat | 503×558 | 5.41 | 143 | 0.13 | 0.83 |
| [flowstate-logo](practice/flowstate-logo.png) | logo, white + photo strip | `--rect 180,100,660,500` | grabcut | 601×460 | 5.57 | 241 | 0.17 | 0.54 |
| [ghost-cream-pack](practice/ghost-cream-pack.png) | cup, tabletop | `--rect 300,130,420,850` | grabcut | 418×833 | 21.67 | 114 | 0.12 | 0.64 |
| [junk-ops-logo-burst](practice/junk-ops-logo-burst.png) | logo, white | `(defaults)` | flat | 1255×1279 | 64.58 | 201 | 0.23 | 0.75 |
| [licoria-pack](practice/licoria-pack.png) | foil pouch, marble | `--rect 700,90,410,660` | grabcut | 414×645 | 19.1 | 164 | 0.12 | 0.65 |
| [lumnal-logo](practice/lumnal-logo.png) | glass crystal, dark | `(defaults)` | flat | 513×713 | 8.3 | 155 | 0.20 | 0.87 |
| [melt-house-logo](practice/melt-house-logo.png) | logo, black | `(defaults)` | source-alpha | 1214×1007 | 52.02 | 153 | 0.05 | 0.98 |
| [mintkind-pack](practice/mintkind-pack.png) | flat graphic, teal key | `--mode chroma` | chroma | 873×886 | 10.14 | 176 | 0.15 | 0.65 |
| [petalfast-pack](practice/petalfast-pack.png) | glossy jar, pink sweep | `--rect 460,160,360,610` | grabcut | 363×607 | 13.84 | 55 | 0.17 | 0.65 |
| [pogoform-logo](practice/pogoform-logo.png) | plush felt, source alpha | `(defaults)` | source-alpha | 2030×631 | 45.11 | 228 | 0.04 | 0.99 |
| [prana-pulse-logo](practice/prana-pulse-logo.png) | logo, navy, hairlines | `(defaults)` | flat | 1002×854 | 7.81 | 196 | 0.28 | 0.85 |
| [quantum-cookies-pack](practice/quantum-cookies-pack.png) | pack, white sweep | `--shadow drop` | flat | 2421×3752 | 42.05 | 209 | 0.17 | 0.87 |
| [rootkind-pack](practice/rootkind-pack.png) | jar, tabletop | `--rect 390,120,545,590` | grabcut | 539×504 | 19.17 | 102 | 0.22 | 0.64 |
| [solarchew-pack](practice/solarchew-pack.png) | pack, tabletop | `--rect 480,110,510,740` | grabcut | 501×722 | 28.38 | 88 | 0.09 | 0.68 |
| [solghee-drop](practice/solghee-drop.png) | product drop, tabletop | `--rect 290,110,420,700` | grabcut | 416×686 | 14.23 | 60 | 0.17 | 0.60 |
| [steven-casteel-bubble-gel](practice/steven-casteel-bubble-gel.png) | translucent gel, black | `--holes punch` | flat | 1089×879 | 43.63 | 139 | 0.29 | 0.88 |
| [steven-casteel-orange-blue-flock](practice/steven-casteel-orange-blue-flock.png) | plush flock, black | `--choke 2` | flat | 1063×869 | 44.42 | 263 | 0.02 | 0.97 |
| [steven-casteel-ruby-gummy](practice/steven-casteel-ruby-gummy.png) | translucent gel, black | `--choke 3 --holes punch` | flat | 1316×989 | 37.08 | 230 | 0.01 | 0.97 |
| [three-aces-logo-spades](practice/three-aces-logo-spades.png) | logo, white | `(defaults)` | flat | 1117×1232 | 69.62 | 116 | 0.19 | 0.91 |
| [tom-neff-tile-logo](practice/tom-neff-tile-logo.png) | logo, white | `(defaults)` | flat | 1187×1266 | 77.07 | 234 | 0.28 | 0.85 |

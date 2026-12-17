# Neon Round-3 — Local-Life Dimensional Signs: Chimepuff Picnic & Luna Line

**Branch:** `neon/wonder-pilot`  
**Scope:** Non-runtime art, Save-Sparky local-life anatomy, typography & cart-eye readability study strictly isolated inside `studies/neon/round-3/signs-local-life/` (zero edits to live signs, runtime files, or any other study folder).

Two wholly original 1990s flagship toy-store dimensional crests isolated on flat neutral `#808080` orthographic studio ground, grounded in `origin/codex/wonder-shift:art-source/shelf-atlas/display-lab/casting/local-life.md` (`floor/chimepuff.js`, `floor/terrace.js`, `floor/luna-line.js`, `floor/arrival.js`). Both crests feature **completely blank sculpted dark enameled cartouches** paired with **100% live editable bold SVG `<text>`**, a unifying **Wonder Wheel royal-violet wayfinding jewel/pin** (`#7540BC` / `#CA9CFF`), and strict compliance with the **zero-Earth-animal Save-Sparky local-life rule**.

---

## Master Contact Sheet (Color, Rec.709 Grayscale, Scale/Angle & 1080p Distance Proofs)

![Round-3 Local-Life Dimensional Signs Contact Sheet](./local_life_signs_qa.png)

Generated reproducibly by [`render_local_life_qa.py`](./render_local_life_qa.py).

---

## Quantitative Spec, Scale, Angle & WCAG 2.2 AAA Summary

| Sign | Grounded Save-Sparky Local-Life Silhouette | Native Plate & Preview | Proposed Physical Scale & Angle | 1080p Cap Height (`0.95 m` eye, `75°` vFOV) | Cartouche BG (mean / p90) | Primary Text Fill | WCAG 2.2 Contrast (mean / p90) | Editable SVG IDs |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **[Chimepuff Picnic](./chimepuff-picnic/)** | Glossy cream-porcelain & mint-jade **accordion-pleated Chimepuff steam-belly** crowned by **3 staggered brass organ/whistle steam pipes** releasing curling cream-and-mint steam puffs; bakery-brass & pleated porcelain trim; flanking frosted-amber picnic-lantern globes; spoked Wonder Wheel violet pin | `1344 × 756` (16:9, 300 DPI, 0× upscale) | `2.60 m W × 1.48 m H` active crest · Center `Y = 2.95 m` (sill `2.21 m`) · `-10°` downward pitch | **8 m terrace:** `9.5 px` cap (`222 px` crest) · **2 m stop:** `27.7 px` cap (`16.8 px` @ `480×270` ref) | `#2E1A2D` / `#342132` | `#FFF5D1` → `#F5DA9A` | **14.81:1** / **13.64:1** *(PASS AAA, `>= 12:1`)* | `#sign-title`, `#creamButterFill`, `#carvedDiningTitle` |
| **[Luna Line](./luna-line/)** | Translucent pearlescent moon-ivory & violet **Veyro ribbed breathing spiral curl** beside a **circular brass pressure-gauge dial & tilted golden needle** (zero digits); lunar-brass riveted rings + **4 taut diagonal golden mooring-cable turnbuckles**; **3 glowing aqua-mint sequential air vents**; Wonder Wheel violet 4-pt star jewel | `1344 × 756` (16:9, 300 DPI, 0× upscale) | `2.35 m W × 1.61 m H` active crest · Center `Y = 3.40 m` (sill `2.59 m`) · `-12°` downward pitch | **8 m concourse:** `15.8 px` cap (`198 px` crest) · **2 m stop:** `41.9 px` cap (`26.4 px` @ `480×270` ref) | `#151F3A` / `#1B2641` | `#F6F8FF` → `#DFE8FF` | **15.42:1** / **14.13:1** *(PASS AAA, `>= 13:1`)* | `#sign-title`, `#moonIvoryFill`, `#carvedTransitTitle` |

---

## Explicit Zero-Earth-Animal Local-Life Audit

Visually verified via full-resolution inspection of both raw unmodified plates (`*-plate.jpg`), both native 1:1 previews (`*-preview.png`), and the master contact sheet (`local_life_signs_qa.png`):

- **Zero Earth animals:** Zero birds, owls, cats, rabbits, dogs, bears, fish, ears, paws, wings, beaks, feathers, faces, or eyes anywhere on either crest.
- **Chimepuff Picnic (`local-life.md` + `floor/chimepuff.js`):** Pure non-Earth Chimepuff pneumatic bellows anatomy — horizontal accordion pleats drawing steam into a glazed porcelain vessel and sounding a chord through three staggered brass organ/whistle pipes with curling stylized steam puffs and rings.
- **Luna Line (`local-life.md` + `floor/luna-line.js`):** Pure non-Earth Veyro air-chamber anatomy — translucent pearlescent moon-ivory and violet ribbed breathing spiral coil paired with a numberless brass pressure-gauge dial with tilted golden needle, four taut diagonal golden mooring-cable turnbuckles, and three glowing aqua-mint sequential pneumatic vent outlets.
- **Zero generated text:** Both raw plates contain completely blank, smooth, uniform dark enameled inner cartouches (and a numberless pressure dial on Luna Line) with zero baked-in letters, digits, or artifacts.
- **Orthographic studio isolation:** Flat solid neutral `#808080` mid-gray background (sampled corners RGB `127, 127, 127` and `128, 128, 128`) with generous outer margins and zero cast shadows on the gray ground.
- **Honest native provenance:** Both raw plates are preserved byte-for-byte unmodified from `generate_image` (`1344 × 756`, 300 DPI JPEG, zero upscaling), with full SHA-256 digests and exact verbatim prompts recorded in `chimepuff-picnic/chimepuff-picnic-sign.txt` and `luna-line/luna-line-sign.txt`.

---

## Directory Layout

- `chimepuff-picnic/`
  - `chimepuff-picnic-plate.jpg` — Raw unmodified `generate_image` plate (`1344 × 756`, SHA-256 `803b2546...`)
  - `chimepuff-picnic-sign.svg` — Live editable SVG composite (`<text id="sign-title">CHIMEPUFF PICNIC</text>`)
  - `chimepuff-picnic-preview.png` — Native 1:1 Headless Chrome render (`1344 × 756`)
  - `chimepuff-picnic-sign.txt` — Verbatim prompt, tool, resolution, SHA-256, zero-Earth-animal audit, scale/angle spec, WCAG 2.2 AAA audit
- `luna-line/`
  - `luna-line-plate.jpg` — Raw unmodified `generate_image` plate (`1344 × 756`, SHA-256 `066d9e5d...`)
  - `luna-line-sign.svg` — Live editable SVG composite (`<text id="sign-title">LUNA LINE</text>`)
  - `luna-line-preview.png` — Native 1:1 Headless Chrome render (`1344 × 756`)
  - `luna-line-sign.txt` — Verbatim prompt, tool, resolution, SHA-256, zero-Earth-animal audit, scale/angle spec, WCAG 2.2 AAA audit
- `render_local_life_qa.py` — Reproducible Python QA telemetry & master contact sheet generator
- `local_life_signs_qa.png` — Master contact sheet (`1840 × 1872`): Full Color, Rec.709 Grayscale, 2 m (`480×270`) & exact 8 m `1080p` Color/Grayscale proofs, scale/angle, WCAG 2.2 AAA & zero-Earth-animal audit cards

---

## How to Edit Wording & Re-render

1. Open `chimepuff-picnic/chimepuff-picnic-sign.svg` or `luna-line/luna-line-sign.svg` in any text editor, Inkscape, Illustrator, or Figma.
2. Edit the wording inside `<text id="sign-title">...</text>` — all 3D extrusions, brass bevel steps, deep enamel outlines, subtle glow, and top specular highlights apply dynamically via SVG `<filter>` (`#carvedDiningTitle` / `#carvedTransitTitle`).
3. Re-render native 1:1 PNG previews and regenerate `local_life_signs_qa.png`:

```bash
/usr/bin/google-chrome --headless=new --disable-gpu --no-sandbox \
  --window-size=1344,756 --hide-scrollbars --force-device-scale-factor=1 \
  --screenshot=chimepuff-picnic/chimepuff-picnic-preview.png \
  "file://$(pwd)/chimepuff-picnic/chimepuff-picnic-sign.svg"

/usr/bin/google-chrome --headless=new --disable-gpu --no-sandbox \
  --window-size=1344,756 --hide-scrollbars --force-device-scale-factor=1 \
  --screenshot=luna-line/luna-line-preview.png \
  "file://$(pwd)/luna-line/luna-line-sign.svg"

/home/antigravity/.neon-tools/.venv/bin/python render_local_life_qa.py
```

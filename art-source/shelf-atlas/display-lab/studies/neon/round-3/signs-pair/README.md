# Neon Round-3 — Original Dimensional Signs Pair: Studio Arcade & Star Post

**Branch:** `neon/wonder-pilot`  
**Scope:** Non-runtime art, typography & cart-eye readability study only (strictly isolated inside `studies/neon/round-3/signs-pair/`; zero edits to live signs, runtime files, Round 1, or Round 2 studies).

Two wholly original 1990s flagship toy-store dimensional crests isolated on flat neutral `#808080` orthographic studio ground, featuring **completely blank sculpted dark cartouches** paired with **100% live editable bold SVG `<text>`**, unmistakable **tactile controls legible underneath both crests**, a unifying **Wonder Wheel royal-violet wayfinding accent** (`#7540BC` / `#CA9CFF`), and strict compliance with the **non-Earth Save-Sparky local-life rule** (zero Earth animals anywhere; Star Post carries its local creatures' sprung perforated postal paper strip and crimson 4-point star wax seal).

---

## Master Contact Sheet (Color, Rec.709 Grayscale, Scale/Angle & 1080p Distance Proofs)

![Round-3 Dimensional Signs Pair Contact Sheet](./pair_contact_sheet_qa.png)

Generated reproducibly by [`render_pair_qa.py`](./render_pair_qa.py).

---

## Quantitative Spec, Scale, Angle & WCAG 2.2 Summary

| Sign | Grounded Silhouette & Controls Underneath | Native Plate & Preview | Proposed Physical Scale & Angle | 1080p Cap Height (`0.95 m` eye, `75°` vFOV) | Cartouche BG (mean / p90) | Primary Text Fill | WCAG 2.2 Contrast (mean / p90) | Editable SVG IDs |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **[Studio Arcade](./studio-arcade/)** | Stepped 1990s arcade-cabinet marquee arch with coral/cyan LED pips + Wonder Wheel violet jewel; **underneath:** cherry-rose ball-top joystick, double gold coin-return slot, 4 convex push-buttons | `1344 × 756` (16:9, 300 DPI, 0× upscale) | `2.40 m W × 1.42 m H` active crest · Center `Y = 3.25 m` (sill `2.54 m`) · `-12°` downward pitch | **8 m aisle:** `13.5 px` cap (`203 px` crest) · **2 m stop:** `36.8 px` cap (`24.3 px` @ 480w ref) | `#131836` / `#141937` | `#FFF6C2` → `#FFE26B` | **15.91:1** / **15.70:1** *(PASS AAA)* | `#sign-title`, `#arcadeTitleFill`, `#arcadeMarqueeTitle` |
| **[Star Post](./star-post/)** | Scalloped brushed-brass stamped express parcel crest with **sprung perforated postal paper strip**, **crimson 4-point star wax seal**, Wonder Wheel violet wheel pin; **underneath:** teal scanner toggle, brass thermal receipt slot + stub, 3 mint ready pips | `1344 × 756` (16:9, 300 DPI, 0× upscale) | `1.85 m W × 1.15 m H` active crest · Center `Y = 2.65 m` (sill `2.08 m`) · `-10°` downward pitch | **8 m concourse:** `11.9 px` cap (`159 px` crest) · **2 m till stop:** `37.2 px` cap (`24.6 px` @ 480w ref) | `#201D39` / `#27243D` | `#FFF6DC` → `#F5E2B2` | **15.00:1** / **13.85:1** *(PASS AAA)* | `#sign-title`, `#ivoryParcelFill`, `#carvedPostalTitle` |

### Local-Life & Isolation Compliance
- **Zero Earth animals:** Visually verified across both raw plates (`*-plate.jpg`) and composites (`*-preview.png`) — zero owls, birds, wings, feathers, beaks, ears, paws, eyes, or faces. Star Post's local creature traits are strictly the **sprung accordion-curling perforated postal paper strip** (with crisp round sprocket holes) and the **glossy crimson-plum 4-point star wax seal**.
- **Zero generated text:** Both raw plates contain completely blank, uniform dark inner cartouches with zero baked-in letters, numbers, or artifacts.
- **Same studio isolation:** Orthographic front-facing views on flat neutral `#808080` mid-gray with generous outer margins and zero cast shadows on the ground.
- **Honest native provenance:** Both raw plates are preserved byte-for-byte unmodified from `generate_image` (`1344 × 756`, 300 DPI JPEG, zero artificial upscaling), with exact SHA-256 digests and verbatim prompts recorded in `studio-arcade/studio-arcade-sign.txt` and `star-post/star-post-sign.txt`.

---

## Directory Layout

- `studio-arcade/`
  - `studio-arcade-plate.jpg` — Raw unmodified `generate_image` plate (`1344 × 756`, SHA-256 `6b5f22b8...`)
  - `studio-arcade-sign.svg` — Live editable SVG composite (`<text id="sign-title">STUDIO ARCADE</text>`)
  - `studio-arcade-preview.png` — Native 1:1 Headless Chrome render (`1344 × 756`)
  - `studio-arcade-sign.txt` — Verbatim prompt, tool, resolution, SHA-256, scale/angle spec, palette (`floor/arcade.js`, `floor/department-signs.js`), WCAG 2.2 audit
- `star-post/`
  - `star-post-plate.jpg` — Raw unmodified `generate_image` plate (`1344 × 756`, SHA-256 `f45ad991...`)
  - `star-post-sign.svg` — Live editable SVG composite (`<text id="sign-title">STAR POST</text>`)
  - `star-post-preview.png` — Native 1:1 Headless Chrome render (`1344 × 756`)
  - `star-post-sign.txt` — Verbatim prompt, tool, resolution, SHA-256, zero-Earth-animal compliance note, scale/angle spec, palette (`floor/pickup-props.js`, `floor/holding.js`), WCAG 2.2 audit
- `render_pair_qa.py` — Reproducible Python QA & master contact sheet generator
- `pair_contact_sheet_qa.png` — Combined color, Rec.709 grayscale, 2 m / 8 m 1080p readability proofs, scale/angle, editable IDs & WCAG 2.2 contact sheet

---

## How to Edit Wording & Re-render

1. Open `studio-arcade/studio-arcade-sign.svg` or `star-post/star-post-sign.svg` in a text editor, Inkscape, Illustrator, or Figma.
2. Edit the wording inside `<text id="sign-title">...</text>` — all 3D extrusions, bevels, dark ink outlines, subtle glow, and top specular highlights are applied dynamically via SVG `<filter>` (`#arcadeMarqueeTitle` / `#carvedPostalTitle`).
3. Re-render native 1:1 PNG previews and regenerate `pair_contact_sheet_qa.png`:

```bash
/usr/bin/google-chrome --headless=new --disable-gpu --no-sandbox \
  --window-size=1344,756 --hide-scrollbars --force-device-scale-factor=1 \
  --screenshot=studio-arcade/studio-arcade-preview.png \
  "file://$(pwd)/studio-arcade/studio-arcade-sign.svg"

/usr/bin/google-chrome --headless=new --disable-gpu --no-sandbox \
  --window-size=1344,756 --hide-scrollbars --force-device-scale-factor=1 \
  --screenshot=star-post/star-post-preview.png \
  "file://$(pwd)/star-post/star-post-sign.svg"

/home/antigravity/.neon-tools/.venv/bin/python render_pair_qa.py
```

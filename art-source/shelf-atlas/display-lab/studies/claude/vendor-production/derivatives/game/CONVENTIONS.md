# Display Lab texture conventions

Read-only survey of how the private Display Lab ships and loads images, so game derivatives drop in without code changes. Paths are relative to `art-source/shelf-atlas/display-lab/` unless they start at the repo root. Line numbers are at `e1d2787`. Nothing here is wired into the floor; Astra owns that code.

## Formats and colour

| Rule | Value | Source |
|---|---|---|
| Runtime format | Lossy WebP for sheets and logos; the `.webp` files are plain Git blobs, not LFS | `tools/sheets.swift:36`, repo `.gitattributes:3-4` (only PNG and JPG go to LFS) |
| Encoder settings | `cwebp -q 92 -m 3` | `tools/sheets.swift:36` |
| Colour space | sRGB in, sRGB out. Every map is tagged `SRGBColorSpace` | `tools/sheets.swift:11`, `lab/render.js:91`, `lab/render.js:289`, `floor/collectibles.js:99`, `lab/main.js:11` |
| Anisotropy | 4 | `lab/render.js:92`, `lab/render.js:289`, `floor/collectibles.js:100` |
| Mips | Not stored. The runtime builds them (`generateMipmaps = true`, `LinearMipmapLinearFilter`) | `lab/render.js:289-290` |
| Orientation | Files are top-down. The streamer flips at decode (`imageOrientation: 'flipY'`, `flipY = false`) | `lab/render.js:287-289` |
| Alpha | Straight (unpremultiplied). Logos are cut out with `alphaTest .46` plus `alphaToCoverage`; small plates use `alphaTest .5`. The preview code states canvas data is straight alpha | `floor/collectibles.js:101`, `floor/pickup-props.js:42`, `floor/figure-preview.js:9` |

**Consequence for alpha.** A premultiplied file would print dark rims under `alphaTest`, because the loader does not set `premultiplyAlpha`. Game derivatives therefore ship straight alpha with the edge colour bled 16 px into the clear texels, so mip levels and bilinear taps never pull in black. Signs also get an optional `<slug>.pm.webp` premultiplied copy for a future blended material (`transparent: true`, `premultipliedAlpha: true`). The default straight file is the drop-in.

## Sizes and streaming

| Rule | Value | Source |
|---|---|---|
| Individual images | 512 px by default, 1024 px with `?detail` | `README.md:121`, `floor/play.js:162` |
| Lab default and low-memory mode | 1024 px, or 512 px with `?lowmem`, three loads at a time | `lab/main.js:12`, `README.md:136`, `lab/render.js:272` |
| Load-time downscale | `k = min(1, limit / max(sw, sh))`. Images are resized at decode, never upscaled | `lab/render.js:285-287` |
| Sheets in `prints/` | Get twice the limit: 1024 px by default, 2048 px with `?detail` | `lab/render.js:285` |
| Streaming radius | 10.5 m at 512 px and 12 m at 1024 px; released 1.5 m or 6 m beyond | `lab/render.js:53`, `lab/render.js:252` |
| Pixel ratio | 1, or 1.5 with `?detail` | `floor/play.js:126` |

Because the loader downsizes, one 1024 px file serves both modes. `game_derivative.py` writes `<slug>.webp` at 1024 px as the drop-in file and `<slug>-512.webp` for bandwidth or `?lowmem` trials.

**Power of two.** The existing files are not power-of-two: the sheets are 1536 px and the logos are about 1254 × 400 px (survey of `prints/*.webp` and `prints/logos/*.webp`). WebGL 2 mips NPOT textures, so this works. Our individual derivatives follow the vendor-production rule of power-of-two canvases (README in this folder). The art keeps its aspect inside the canvas; the JSON gives `content_px`, which is the pixel `crop` to pass to `api.pack` / `api.art`, so the lab computes the right aspect (`lab/api.js:30-33`, `lab/api.js:40-41`, `lab/api.js:49-50`). The short edge rounds up to the next power of two, which can leave up to half the canvas empty. That costs memory, not quality. Sheets stay at 1536 px so the 192 px crops match.

## Bay sheets (8 × 8 × 192 px)

| Rule | Value | Source |
|---|---|---|
| Sheet size | 1536 × 1536 px. Sheet `00`, the distant preview, is 2048 px | `tools/sheets.swift:9` |
| Grid | 8 × 8 cells of 192 px, at most 64 items per sheet | `tools/sheets.swift:27`, `floor/stacks.js:25` |
| Order | Row-major from top-left. Index = item order in the stack, which is immutable | `floor/stacks.js:5-6`, `tools/sheets.swift:27` (CG origin is bottom-left, hence `7-i/8`) |
| Sampled crop | `[192*(i%8)+4, 192*floor(i/8)+4, 184, 184]`, a 4 px inset on every side | `floor/stacks.js:77`, `tools/shop-windows.test.mjs:38` |
| Cell fill | Each source crop is **stretched** to fill the 192 px square. The carton restores the real aspect from `item.crop` | `tools/sheets.swift:24-27`, `floor/stacks.js:72-74` |
| Background | Opaque, no alpha, cream `0.98, 0.94, 0.83` (250, 240, 212) | `tools/sheets.swift:11-13` |
| Source decode | Thumbnail capped at 480 px before cropping | `tools/sheets.swift:18` |
| Naming | `prints/<stack id>.webp`, ids from 25 upward | `floor/stacks.js:26-27`, `tools/print.mjs:11` |

The existing generator draws the art over the full 192 px, so the 4 px inset trims a sliver of art from each edge. `game_derivative.py --sheet` and `--kind cell` stretch the art into the inner 184 px and extend its edge pixels 4 px outwards. The crops stay the same, no art is lost, and mip taps stay inside the cell. A cell's 4 px bleed survives mips down to about level 2 (48 px cells); below that, neighbours blend, as in the current sheets.

## Logo sheets and logo files

| Rule | Value | Source |
|---|---|---|
| Store logos | Come from transparent ~1254 px sheets `prints/66…98.webp`, cut by row bounds in pixels | `floor/brand-sheets.js:1-3`, `floor/collectibles.js:97-108` |
| Individual logos | `prints/logos/<slug>.webp`, kebab-case, transparent | `prints/logos/README.md:3` |
| `.txt` sibling | Line 1 the name; line 2 `<generator> · Transparent background · <row> · Sheet <n>`; blank; the individual brief; blank; `Exact original generation prompt`; blank; the full prompt | `prints/logos/README.md:3`, `prints/logos/abyss-club.txt:1-7`, `prints/logos/afterlight.txt:1-7` |

Our `.txt` keeps that shape: line 2 becomes `BOPIS game derivative · Transparent background · Logo · <Status>`, and the prompt block holds the Neon prompt (`--prompt-file`) or says that none was recorded.

## Texel density targets

There is no stated texel budget in the repo (searched `docs/`, `display-lab/*.md`, `floor/`, `game/data/`). These targets are derived from existing geometry, at `?detail`, and are proposals for Astra to confirm.

| Fixture | Existing reference | Target | What to ship |
|---|---|---|---|
| Shelf box face | Sheet cell 184 px on a carton up to ~0.3 m wide (`floor/stacks.js:72-77`) gives ~600 px/m at `?detail` and ~400 px/m by default (sheet loaded at 1024) | ≥ 600 px/m | Faces ≤ 0.3 m: a sheet cell. Hero faces: `--kind face` (1024 px → ~1700 px/m at 0.6 m) |
| Wall sign / logo | Bolt logo 1.995 × 0.737 m (`floor/bolt.js:91`) from a 1254 px sheet row gives ~630 px/m | ≥ 500 px/m | `--kind logo` or `sign`: 1024 px covers 2 m |
| Poster | No posters in the floor yet. At cart height (2–3 m), 1080 p, pixel ratio 1–1.5, a 1 m poster spans about 400–600 screen px | ≈ 512 px/m | `--kind sign` (opaque art works too): 512 px per metre, 1024 px for 2 m |

## Memory notes

- GPU cost is `w × h × 4` bytes for RGBA8, times 4/3 for the full mip chain. 1024² is 5.6 MB, 512² is 1.4 MB, and a 1536² sheet is 12.6 MB (`lab/render.js:289-290`; WebP decodes to RGBA8, and three.js applies no GPU compression here).
- By default the loader shrinks sheets to 1024 px, about 5.6 MB each, and individual images to 512 px, about 1.4 MB (`lab/render.js:285`). Bytes on disk do not change GPU cost.
- Brand sheets are loaded at full size by `TextureLoader` with no downscale (`floor/collectibles.js:98`). A 1254 px logo sheet costs about 8.4 MB.
- Concurrency is three loads at 512 px and six at 1024 px (`lab/render.js:272`). Unloading closes the bitmap and disposes the texture (`lab/render.js:295-297`).
- There is no KTX2 or Basis path: `toktx` is unavailable, and the loader takes only browser-decodable images. Compressed GPU formats would need Astra's loader change.

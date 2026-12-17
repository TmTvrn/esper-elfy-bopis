# Companion merchandise

W9 · practice studies for selling more than figures. Brand direction asks for clothing, makeup, fragrances, charms, lighting, art materials, science kits, reusable bottles, furniture and things to ride. For each strong brand, this folder says what goes on the shelf, what a shopper does with it and the sign above it. The store stays mostly toys: 96 of the 126 items are toy-led, and adult pieces are short side trips with a view back to play. Everything here is a proposal until Steven selects it. Nothing is wired into the game.

## Contents

| Path | What it is |
| --- | --- |
| [`merch.tsv`](merch.tsv) | 126 companion items for 33 proposed vendor brands, 3–5 per brand. Columns: brand, board (as headed in Astra's references README), reference path, item, category, toy-led, hero cue, package format, nearby fixture, sign line (≤6 words), what the shopper does and priority A/B/C. |
| [`sets/`](sets/) | One-page set briefs for the top 10 brands: hero product, companions, the in-use moment with a resident from `casting/local-life.md` and its gallery refs, a sampled palette with file and pixel coordinates, and materials. |
| [`swatches/`](swatches/) | A 1024×320 palette card per top-10 brand, with a sibling JSON giving source path, commit, sha256, pixel size, crop, the tool parameters and each swatch's file and x,y. |
| [`make_swatches.py`](make_swatches.py) | Rebuilds the swatches deterministically (k-means in Lab, seed 7, 5×5 median at a flat pixel). `python make_swatches.py [brand…]`. |
| [`neon-requests.md`](neon-requests.md) | The 12 companion items that need a Neon master, each with a ready prompt in the `prompts/retail` style, reference images and a casting ref for any resident. |
| [`flats-requests.md`](flats-requests.md) | Dielines for W6: 20 A-priority and 14 B-priority formats with proposed finished sizes in mm and the common SVG spec. |

## Top 10 sets

| Brand | Board | Category lead | Resident in use |
| --- | --- | --- | --- |
| [Bohemian Blends](sets/bohemian-blends.md) | From poster to fitting rail | apparel | Pellune |
| [SipZip](sets/sipzip.md) | Burger line and checkout coolers | bottle | Vellu |
| [Calyx Orbit](sets/calyx-orbit.md) | Calyx Orbit | charm, lighting | Lumae |
| [BlobLight](sets/bloblight.md) | The reading fort | lighting | Liloon |
| [Pogoform](sets/pogoform.md) | The reading fort | furniture | young Tirri |
| [Zoomkin](sets/zoomkin.md) | Try a ride and bring it back | ride-on | young Veyro |
| [Gunkworks](sets/gunkworks.md) | The hidden workshop | science | Fold |
| [Precision Finish](sets/precision-finish.md) | Make a room glow | art | Rill |
| [Dead Battery Society](sets/dead-battery-society.md) | At the fragrance counter | fragrance, beauty | existing fragrance casting, pose preserved |
| [Ravine Club](sets/ravine-club.md) | Pick a trail, pack a camp | outdoor | Sapwell |

## Notes

- **Provenance.** References were read from `studies/astra/packaging/references/` at `e24008f` and never copied. The swatch JSON checksums match `sources.tsv`. All outputs are `practice`. They become `ready` only when made from an approved master.
- **Palette crops.** Calyx Orbit is sampled from a flower crop plus the pin image so the plum backdrop doesn't swamp the metals. Dead Battery Society uses the logo plus two scene crops that exclude the model's face. Colour names are automatic and approximate. The hex and coordinates are authoritative.
- **Brand safety.** The proposed vendor names are used, such as Sunspill rather than SolGhee and Solweft rather than Solbird. The table makes no product claims: no safety, health, waterproof or ingredient language. Residents are original nonhuman species, and the casting refs guide anatomy only.
- **Not done here.** No masters, cutouts, dielines or game textures. Those are the hand-offs above.

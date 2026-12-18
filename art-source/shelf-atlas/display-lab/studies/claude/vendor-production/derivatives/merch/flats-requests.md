# Merch dielines requested from W6 (flats)

W9 hand-off · Packaging for the companion items in [`merch.tsv`](merch.tsv) that need a measured, unfolded template. Sizes are proposed finished dimensions at real-world scale. They have not been fitted to a model. Please adjust them to the object once a master or mesh exists, and note the change in the flat's JSON.

**Common spec**, unless a row says otherwise:

- SVG dieline in mm with separate layers for `cut`, `crease`, `window`, `bleed` (3 mm), `safe` (3 mm inside the cut) and `art`. Keep lettering editable (see `derivatives/lettering/`).
- Art layer exports at 300 ppi at finished size. The game texture comes later from `derivatives/game/`.
- Peg-hung items get a 32 mm wide euro slot centred 8 mm below the top cut.
- Colours come from `swatches/<brand>.json` where a card exists. Otherwise use the reference named in `merch.tsv` and record the sampled pixel.
- Status stays `practice` until the related Neon master is approved. Masters are numbered in [`neon-requests.md`](neon-requests.md).

## Priority A: start with these

| Flat ID | Brand · item | Format | Finished size (mm) | Key features | Art source |
| --- | --- | --- | --- | --- | --- |
| `bohemian-blends-hangtag` | Bohemian Blends · wrap and hat tags | Die-cut hangtag, 2 sizes | 70 × 110 (wrap), 50 × 80 (hat) | Two clipped upper corners, rounded lower corners, 5 mm eyelet hole, back face for care symbols left blank | Reference tag + swatch card; master 1 for the garment |
| `sipzip-grip-sleeve-card` | SipZip · swap-on sleeves, 3 colours | Blister card + formed blister outline | Card 120 × 210; blister 90 × 150 × 30 | Euro slot; blister flange 6 mm; card back has a band-fitting diagram area | Master 8 |
| `sipzip-kids-bottle-sleeve` | SipZip · kids grip-band bottle | Open-ended wrap sleeve with hang tab | Wrap 230 × 90 for a 70 mm Ø bottle | Diagonal cut-away so the grip band shows; hang tab 40 × 35 | Swatch card |
| `calyx-orbit-bracelet-card` | Calyx Orbit · six-petal kids bracelet | Header card + blister | 100 × 160; blister 70 × 70 × 20 | Child-height peg; petal-shaped blister | Swatch card |
| `calyx-orbit-orrery-box` | Calyx Orbit · orrery pin stand | Rigid two-piece gift box (lid + base) | 140 × 140 × 120 | Lid wrap in mauve; blind-debossed three-petal panel; insert with pin recess | Master 5 |
| `bloblight-drop-carton` | BlobLight · blob drop night light | Tuck-end carton with die-cut window | 150 × 120 × 180 (W × D × H) | Window follows the blob outline, hollow aligned with the lamp | Master 7 |
| `pogoform-mini-tray` | Pogoform · mini play set | Tray box with lift-off lid | 320 × 220 × 70 | Lid shows the sofa layout; tray has six-piece insert | Master 6 |
| `pogoform-pouf-band` | Pogoform · corduroy pouf | Fabric belly band (print flat) | 900 × 120 band for a 400 mm Ø pouf | Stitch-line border; tie-off tab | Swatch card |
| `zoomkin-helmet-carton` | Zoomkin · helmet | Open-front carton (tray + sleeve) | 260 × 300 × 220 | Front opening shows the shell; back panel carries the brushstroke | Master 3 |
| `zoomkin-desk-scooter-box` | Zoomkin · desk hover scooter | Window box | 220 × 70 × 140 | Window shows the air gap under the lift pads; one-piece insert | Swatch card |
| `gunkworks-jar-tray` | Gunkworks · gauge-cap specimen jars | Open-front tray with printed sleeve | 210 × 75 × 95 | Three 60 mm Ø jar cut-outs; sleeve front has a number-plate tab | Master 4 |
| `gunkworks-apron-pouch` | Gunkworks · Gloop Lab apron | Insert card for a clear pouch | 200 × 280 | Printed card shows the folded apron's pocket gauge | Swatch card |
| `precision-finish-brush-box` | Precision Finish · ribbon brush set | Window box | 240 × 40 × 160 | Long window for four brushes; footer band space for working copy | Swatch card |
| `precision-finish-shell-clamshell` | Precision Finish · paint-your-own shell | Clamshell card | 150 × 200; shell 90 × 90 × 50 | Card shows the bare grey half beside a painted half | Master 9 |
| `dead-battery-mini-spray-carton` | Dead Battery Society · battery-cap mini spray | Slim tuck-end carton | 45 × 45 × 110 | Battery-cell window; torn-paper wrap continues around all four faces | Master 2 |
| `dead-battery-charm-card` | Dead Battery Society · heart bottle charm | Peg card | 70 × 120 | Heart-shaped cut-out holds the charm | Swatch card |
| `ravine-club-patch-card` | Ravine Club · river and spire patches | Peg card, 3 patches | 110 × 190 | Three 60 mm Ø patch windows | Master 10 |
| `ravine-club-zip-pull-card` | Ravine Club · river zipper pull | Peg card | 60 × 130 | Pull hangs through a river-shaped slot | Swatch card |
| `bolt-crew-ride-on-box` | Bolt Crew · push salvage truck ride-on | Large open-window shipper | 650 × 340 × 480 | Truck visible through front and side; handle cut-out | Master 11 |
| `thrum-plush-tag` | Thrum · pollinator plush | Hangtag | 60 × 60 | Three-loop die-cut; single dark ink on ivory | Master 12 |

## Priority B: when the A list is clear

| Flat ID | Brand · item | Format | Finished size (mm) | Notes |
| --- | --- | --- | --- | --- |
| `bohemian-blends-dye-kit` | Sunset dip-dye kit | Lidded tub label + lid disc | Tub Ø 150 × 110 | Gradient wrap tangerine to magenta |
| `bloblight-drop-lamp-carton` | Suspended-drop table lamp | Heavy carton with handle | 260 × 260 × 340 | Adult side trip; one large window |
| `calyx-orbit-flower-lamp` | Listening-flower table lamp | Window carton | 200 × 200 × 220 | Six-petal window |
| `zoomkin-grip-card` | Pinstripe grip covers | Peg card | 90 × 220 | One orange stripe runs off the card edge |
| `gunkworks-notebook-band` | Experiment Kit 01 notebook | Paper band | 450 × 60 | Number-plate tab overlaps the fold |
| `dead-battery-nail-trio` | Battery-gradient nail colour trio | Strip carton, 3 cells | 120 × 35 × 80 | Lime, amber, red cell windows |
| `ravine-club-bottle-sleeve` | Canyon bottle | Wrap sleeve | 230 × 100 | Stepped canyon edge die-cut |
| `basement-ufo-star-card` | Glowing star charm | Peg card | 70 × 110 | Dome-pocket outline printed around the star |
| `velvet-zip-heart-card` | V heart-pull coin pouch | Peg card | 90 × 140 | Heart pull left free for testing |
| `charmstorm-refill-card` | Plush, chrome and glitter rings | Blister card | 100 × 170 | Three-chamber blister |
| `split-grins-toothbrush-stand` | Grin toothbrush stand | Window box | 90 × 90 × 140 | Match Mab Milktooth's carton family |
| `stillgrove-watering-can` | Ribbon-tree watering can | Open carton | 180 × 90 × 160 | Three-ribbon cut-out |
| `campoodle-puzzle-mug` | Kids map puzzle mug | Window box | 110 × 110 × 120 | Window shows the map seam |
| `bad-apple-lip-tint` | Bite-window lip tint | Tuck-end carton | 30 × 30 × 100 | Bite-shaped window |

Category C items use stock formats (flat bags, paper bands, roll bands) and need no custom dieline. Print a label from the swatch card.

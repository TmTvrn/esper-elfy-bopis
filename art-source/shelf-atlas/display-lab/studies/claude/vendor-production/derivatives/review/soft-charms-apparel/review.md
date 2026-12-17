# Soft, charms and apparel review at cart height

Scope: the 23 ready faces in the N6 plush, early-years and fashion families plus the charm jobs, and the 13 hang carriers in `derivatives/flats/hang/`. Packier is skipped (Astra design).
Grades: **12 ok, 8 weak, 3 mismatched.** 10 marks have a new `mark-small.png`.

## Viewer

Eye 950 mm, 2 m away, 75° vertical FOV, 1280 px viewport, so 0.417 px/mm. Rows are rendered at that scale, then shown 2x nearest-neighbour so you judge the real pixels. Every facing has a second unit behind it: a carton one pack depth back, the next card on the peg, or the next garment on the rail, darkened. Each also has its real carrier: a 38 mm shelf lip, a peg hook, or a hanger with the hang tag or header card at `carrier_mm`.

| Sheet | What |
|---|---|
| [shelf.png](shelf.png) | Soft and early-years cartons on a 1000 mm deck, colour then gray |
| [peg.png](peg.png) | Charms on 1450 mm hooks, with the Loopie stand on the deck below and the hang tags beside the cards |
| [hanger.png](hanger.png) | Apparel on a 1650 mm rail, with the hanger, the next garment and the hang tag |
| [carriers.png](carriers.png) | All 13 hang carriers at real size from 2 m (4x nearest) |
| [marks-soft.png](marks-soft.png), [marks-charms-apparel.png](marks-charms-apparel.png) | Each mark at one-facing size (55 % of pack width, max 330 mm), colour and gray, with mark-small beside it where fixed |
| [review.tsv](review.tsv), [metrics.json](metrics.json) | Grades, sizes in viewport px and gray spread (p95−p5 of mark luminance) |

## Weak or mismatched

- **toys/fuzzy-theory-plush-and-clip** (mismatched, fixed: mark-small): Mark is the yellow clip twin, which is not on the boxed face, and the brand never appears. The FUZZY THEORY lockup is now in mark-small.
- **studies/snugbug-nook** (weak, fixed: mark-small): Pale blue cushion vanishes in gray (narrow gray spread) and carries no name. Snugbug Home plaque lockup added.
- **toys/phantom-picnic-pouch** (weak, fixed: mark-small): Gingham lettering turns to noise below about 80 px and is flat in gray. Clean two-line lockup added.
- **retail/bohemian-blends-hangtag** (mismatched, fixed: mark-small): Mark was an opaque square crop of the spiral (no alpha, no name, a lettering fragment at the bottom edge). Tag-shaped lockup added.
- **retail/odd-orchid-apparel** (weak, on hold): Thin serif lettering: dd and the blue d merge into the moon in gray. The portrait also has one very human-looking model, against the nonhuman-residents rule. On hold, so not touched.
- **gear/blinkcase-orbit-charm** (weak, fixed: mark-small): Clear charm on purple, only 66 mm wide at one facing; it merged with the card in gray and had no name. Stacked blink / case lockup added; a one-line pill was too thin at 66 mm.
- **gear/charmstorm-letter-studio** (weak, fixed: mark-small): Bead-sticker wordmark is illegible and flat in gray. Dark plate with a white outlined name added.
- **gear/clink-club-chime-bracelet** (weak, fixed: mark-small): Thin balloon script with dangling charms breaks up. Pink-on-teal plate lockup added; at 66 mm only Clink Club survives.
- **retail/velvet-comet-orbit-pouch** (weak, fixed: mark-small): Dark navy pouch hero went nearly black in gray and had no name. Gold and pink Velvet Comet lockup on navy added.
- **studies/static-bloom-ear-cuffs** (mismatched, fixed: mark-small): Mark was the cuffs, whose four-petal flower in a circle reads as a luxury-house monogram motif. The flower is also on the face: face.json now carries runtime: hold until it is re-arted. STATIC BLOOM lockup added.
- **toys/loopie-charm-stand** (weak, fixed: mark-small): Translucent pink tube script has almost no gray contrast. Outlined pill lockup added.

## Fixes

Each fix is `derivatives/faces/<job>/mark-small.png` (512 px wide): a simplified, high-contrast lettering lockup on a solid plate, built with `tools/lettering.py`. It comes with `mark-small-live.svg`, `mark-small-outlined.svg`, `mark-small-spec.json` and `mark-small.json` provenance (repo-relative paths, face and mark sha256, gray spread). `face.png` and `mark.png` are unchanged. Use mark-small wherever a mark shows below about 120 px: peg headers, shelf talkers, hang tags, price strips.

## Carriers

Hang tags of 56–64 × 98–130 mm are only 23–27 × 41–54 px at 2 m. They work as colour chips and are never read from the aisle, so keep the brand on the garment or the header card. The Velvet Zip header card (110 × 60 mm) and the base labels (Loopie 120 × 74, Pogoform 180 × 128) are the only carriers whose name survives at 2 m.

## Stock behind

The second unit stays hidden behind cartons and peg cards. On the apparel rail the next garment shows as an edge on the right, which is fine. The Basement UFO and Cloudberry posters are vertical faces whose name sits at the top, so it stays clear above the next garment and the hanger bar.

## Next

1. Static Bloom face: re-art the four-petal flower (face.json has `runtime: hold`).
2. Odd Orchid: once released from hold, replace the human-looking model and thicken the serif for gray.

Scripts: `tools/workers/review-soft/` (fix_marks.py, review.py, write_review.py).

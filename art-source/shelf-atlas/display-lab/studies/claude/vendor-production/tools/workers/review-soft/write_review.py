#!/usr/bin/env python3
"""Write review.tsv and review.md for derivatives/review/soft-charms-apparel from the grades below and metrics.json."""
import json, csv
from pathlib import Path
VP = Path('/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production')
OUT = VP / 'derivatives/review/soft-charms-apparel'
met = json.load(open(OUT / 'metrics.json'))
R = {r['job_id']: r for r in csv.DictReader(open(VP / 'DELIVERABLES.tsv'), delimiter='\t')}
G = [  # job, group, grade, fixed, note
 ('toys/baby-muscles-grip-rattle', 'early shelf', 'ok', '', 'Bold green rattle hero reads at one facing in colour and gray. The name lives on the face only.'),
 ('toys/fuzzy-theory-plush-and-clip', 'soft shelf', 'mismatched', 'mark-small', 'Mark is the yellow clip twin, which is not on the boxed face, and the brand never appears. The FUZZY THEORY lockup is now in mark-small.'),
 ('gear/bloblight-lamp-pair', 'soft shelf', 'ok', '', 'Amber lamp silhouette is strong in colour and gray.'),
 ('gear/pogoform-play-furniture', 'loose (sofa)', 'ok', '', 'Stitched wordmark legible. Large loose item with a base label carrier.'),
 ('studies/snugbug-nook', 'soft shelf', 'weak', 'mark-small', 'Pale blue cushion vanishes in gray (narrow gray spread) and carries no name. Snugbug Home plaque lockup added.'),
 ('toys/peppermoon-crescent-light', 'soft shelf', 'ok', '', 'Dark plum, but the lit crescent carries the mark in gray.'),
 ('toys/phantom-picnic-pouch', 'soft shelf', 'weak', 'mark-small', 'Gingham lettering turns to noise below about 80 px and is flat in gray. Clean two-line lockup added.'),
 ('toys/plushtosh-pillow-wrap', 'soft shelf', 'ok', '', 'Lilac plush silhouette and heart read. The name is on the wooden sign face. Lilac-on-lilac is low in gray but the shape carries it.'),
 ('toys/nibbin-letter-board', 'early shelf', 'ok', '', 'Rounded wordmark legible at one facing.'),
 ('toys/oddbean-learning-goods-slider-panel', 'early shelf', 'ok', '', 'Busy but legible, with a good value range in gray.'),
 ('toys/oddsock-club-letter-drawer', 'early shelf', 'ok', '', 'Striped sock U hero reads. The brand is on the face.'),
 ('toys/soft-apocalypse-blocks', 'early shelf', 'ok', '', 'SOFT reads. APOCALYPSE is not in the mark (it is on the face rail).'),
 ('gear/basement-ufo-star-jacket', 'apparel rail', 'ok', '', 'Saucer patch reads in colour and gray. Hang tag 64x100 mm.'),
 ('gear/cloudberry-rain-loop-cape', 'apparel rail', 'ok', '', 'Cloud patch silhouette reads. The rainbow drips fade in gray but are not needed.'),
 ('retail/bohemian-blends-hangtag', 'apparel rail', 'mismatched', 'mark-small', 'Mark was an opaque square crop of the spiral (no alpha, no name, a lettering fragment at the bottom edge). Tag-shaped lockup added.'),
 ('retail/velvet-zip-letter-pockets', 'apparel rail', 'ok', '', 'Pink V charm is strong. Header card 110x60 mm.'),
 ('retail/odd-orchid-apparel', 'apparel rail', 'weak', 'held', 'Thin serif lettering: dd and the blue d merge into the moon in gray. The portrait also has one very human-looking model, against the nonhuman-residents rule. On hold, so not touched.'),
 ('gear/blinkcase-orbit-charm', 'charms peg', 'weak', 'mark-small', 'Clear charm on purple, only 66 mm wide at one facing; it merged with the card in gray and had no name. Stacked blink / case lockup added; a one-line pill was too thin at 66 mm.'),
 ('gear/charmstorm-letter-studio', 'charms peg', 'weak', 'mark-small', 'Bead-sticker wordmark is illegible and flat in gray. Dark plate with a white outlined name added.'),
 ('gear/clink-club-chime-bracelet', 'charms peg', 'weak', 'mark-small', 'Thin balloon script with dangling charms breaks up. Pink-on-teal plate lockup added; at 66 mm only Clink Club survives.'),
 ('retail/velvet-comet-orbit-pouch', 'charms peg', 'weak', 'mark-small', 'Dark navy pouch hero went nearly black in gray and had no name. Gold and pink Velvet Comet lockup on navy added.'),
 ('studies/static-bloom-ear-cuffs', 'charms peg', 'mismatched', 'mark-small', 'Mark was the cuffs, whose four-petal flower in a circle reads as a luxury-house monogram motif. The flower is also on the face: face.json now carries runtime: hold until it is re-arted. STATIC BLOOM lockup added.'),
 ('toys/loopie-charm-stand', 'charms stand', 'weak', 'mark-small', 'Translucent pink tube script has almost no gray contrast. Outlined pill lockup added.'),
]
rows = ['job_id\tgroup\tpackage\tgrade\tfix\tmark_px_2m\tmark_gray_spread\tsmall_px_2m\tsmall_gray_spread\tnote']
for j, grp, grade, fix, note in G:
    m = met['marks'].get(j, {}); a = m.get('mark', {}); b = m.get('small', {})
    rows.append('\t'.join([j, grp, R[j]['package_format'] + ' ' + R[j]['package_mm'], grade, fix,
                           'x'.join(map(str, a.get('px', []))), str(a.get('gray_spread', '')), 'x'.join(map(str, b.get('px', []))), str(b.get('gray_spread', '')), note]))
(OUT / 'review.tsv').write_text('\n'.join(rows) + '\n')
n = {k: sum(1 for g in G if g[2] == k) for k in ('ok', 'weak', 'mismatched')}
car = met['carriers']
md = ['# Soft, charms and apparel review at cart height', '',
 f'Scope: the {len(G)} ready faces in the N6 plush, early-years and fashion families plus the charm jobs, and the {len(car)} hang carriers in `derivatives/flats/hang/`. Packier is skipped (Astra design).',
 f'Grades: **{n["ok"]} ok, {n["weak"]} weak, {n["mismatched"]} mismatched.** 10 marks have a new `mark-small.png`.', '',
 '## Viewer', '',
 f'Eye 950 mm, 2 m away, 75° vertical FOV, 1280 px viewport, so {met["params"]["px_per_mm"]} px/mm. Rows are rendered at that scale, then shown 2x nearest-neighbour so you judge the real pixels. Every facing has a second unit behind it: a carton one pack depth back, the next card on the peg, or the next garment on the rail, darkened. Each also has its real carrier: a 38 mm shelf lip, a peg hook, or a hanger with the hang tag or header card at `carrier_mm`.', '',
 '| Sheet | What |', '|---|---|',
 '| [shelf.png](shelf.png) | Soft and early-years cartons on a 1000 mm deck, colour then gray |',
 '| [peg.png](peg.png) | Charms on 1450 mm hooks, with the Loopie stand on the deck below and the hang tags beside the cards |',
 '| [hanger.png](hanger.png) | Apparel on a 1650 mm rail, with the hanger, the next garment and the hang tag |',
 '| [carriers.png](carriers.png) | All 13 hang carriers at real size from 2 m (4x nearest) |',
 '| [marks-soft.png](marks-soft.png), [marks-charms-apparel.png](marks-charms-apparel.png) | Each mark at one-facing size (55 % of pack width, max 330 mm), colour and gray, with mark-small beside it where fixed |',
 '| [review.tsv](review.tsv), [metrics.json](metrics.json) | Grades, sizes in viewport px and gray spread (p95−p5 of mark luminance) |', '',
 '## Weak or mismatched', '']
for j, grp, grade, fix, note in G:
    if grade != 'ok':
        md.append(f'- **{j}** ({grade}{", fixed: " + fix if fix and fix != "held" else ", on hold" if fix == "held" else ", not fixed"}): {note}')
md += ['', '## Fixes', '',
 'Each fix is `derivatives/faces/<job>/mark-small.png` (512 px wide): a simplified, high-contrast lettering lockup on a solid plate, built with `tools/lettering.py`. It comes with `mark-small-live.svg`, `mark-small-outlined.svg`, `mark-small-spec.json` and `mark-small.json` provenance (repo-relative paths, face and mark sha256, gray spread). `face.png` and `mark.png` are unchanged. Use mark-small wherever a mark shows below about 120 px: peg headers, shelf talkers, hang tags, price strips.', '',
 '## Carriers', '',
 'Hang tags of 56–64 × 98–130 mm are only 23–27 × 41–54 px at 2 m. They work as colour chips and are never read from the aisle, so keep the brand on the garment or the header card. The Velvet Zip header card (110 × 60 mm) and the base labels (Loopie 120 × 74, Pogoform 180 × 128) are the only carriers whose name survives at 2 m.', '',
 '## Stock behind', '',
 'The second unit stays hidden behind cartons and peg cards. On the apparel rail the next garment shows as an edge on the right, which is fine. The Basement UFO and Cloudberry posters are vertical faces whose name sits at the top, so it stays clear above the next garment and the hanger bar.', '',
 '## Next', '',
 '1. Static Bloom face: re-art the four-petal flower (face.json has `runtime: hold`).',
 '2. Odd Orchid: once released from hold, replace the human-looking model and thicken the serif for gray.', '',
 'Scripts: `tools/workers/review-soft/` (fix_marks.py, review.py, write_review.py).', '']
(OUT / 'review.md').write_text('\n'.join(md))
print(n)

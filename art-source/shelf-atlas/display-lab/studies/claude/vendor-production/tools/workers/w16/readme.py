# --- provenance paths (added by the provenance audit) -------------------------------------------
# This script first ran from a session scratchpad. Paths now resolve from the environment:
#   VP_MASTERS  checkout holding the masters (codex/vendor-production @ 3fc7db0; default: this repo)
#   VP_QUEUE    vendor queue JSON (default: <repo>/coordination/vendor/queue/queue.json)
#   VP_SCRATCH  working folder for intermediates (default: <vendor-production>/_scratch, untracked)
import os as _os, sys as _sys
from pathlib import Path as _Path
def _repo_root():
    p = _os.path.dirname(_os.path.abspath(__file__))
    while p != _os.path.dirname(p) and not _os.path.exists(_os.path.join(p, '.git')):
        p = _os.path.dirname(p)
    return p
_VP = _os.path.join(_repo_root(), 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production')
_MASTERS = _os.environ.get('VP_MASTERS', _repo_root())
_QUEUE = _os.environ.get('VP_QUEUE', _os.path.join(_repo_root(), 'coordination/vendor/queue/queue.json'))
_SCR = _os.environ.get('VP_SCRATCH', _os.path.join(_VP, '_scratch'))
# -------------------------------------------------------------------------------------------------
import json
from pathlib import Path
D = Path('/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/mixed-rows')
m = json.load(open(D / 'mixed-rows.json')); P = m['params']; S = m['shelves']
L = []
L += ['# Mixed shelf rows', '',
 'Steven’s placement direction (issue #1): one-off products get a spot alongside other brands on an existing shelf. Each pack face stays separate, and readability is tested in a mixed row at shelf size. This folder groups the finished faces (`derivatives/faces/*/face.png` with status `ready`) into 12 shared shelves. It renders each one at true relative scale, scores it, and proposes an order. Astra’s checkout snacks and the Star Post shelf are left out. Signs, menus and finish swatches are not placed. Nothing here is wired into the game.', '',
 '## Method', '',
 f'- **Sizes.** Each face is fitted, keeping its aspect, inside the package front W×H from `derivatives/faces/face-specs.tsv` (`package_mm_WxHxD`), or from `derivatives/shelf/plan.tsv` where face-specs has no entry. It stands on the deck.',
 f'- **Elevation.** {P["px_per_mm_elevation"]} px/mm. Facings are {P["gap_mm"]:.0f} mm apart. A {P["lip_mm"]:.0f} mm price-channel lip sits in front of the deck. Each sheet shows the grouping order and the recommended order, in colour and in gray.',
 f'- **From 2 m.** Eye at {P["eye_mm"]:.0f} mm, {P["vfov_deg"]:.0f}° vertical FOV, {P["viewport_h_px"]} px viewport. That gives {P["px_per_mm_2m"]} px/mm on a shelf face 2 m away. The deck is at {P["deck_mm"]:.0f} mm, just above the eye line (the yellow line). Each 2 m sheet shows the grouping order, then the recommended order in colour and gray.',
 '- **Above the lip.** A face is flagged when its bottom band, the part hidden by the lip, has more edge detail than the face average (×1.15 or more), which usually means lettering or a signature detail there. It is also flagged when its strongest detail sits in the lowest 20 %.',
 '- **Neighbours.** Each adjacent pair is compared by mean CIELAB colour (ΔE), gray value (ΔL) and the difference between their saturated hue mixes. A pair is a **conflict** when ΔE < 15 with mostly shared hues (similar colour), or when ΔL < 6 (they merge in gray). The pair score is 0.5·min(ΔE/20,1) + 0.3·min(ΔL/12,1) + 0.2·hue difference. The recommended order minimises conflicts first, then maximises the weakest pair, then the total. It is exhaustive for up to 8 faces, and greedy plus 2-opt above that.',
 '- **Data.** `mixed-rows.json` holds every face (drawn mm, size source, Lab, dominant hue, share hidden by the lip, flags), every pair for both orders, and the face sha256 values.', '',
 '## Shelves', '',
 '| Shelf | Fixture | Faces | Width mm | Conflicts (grouping → recommended) | Weakest pair score | Files |', '|---|---|---|---|---|---|---|']
for sid, s in S.items():
    L.append(f'| {s["title"]} | {s["fixture"]} | {len(s["faces"])} | {s["width_mm"]} | {s["score_grouping"]["conflicts"]} → {s["score_recommended"]["conflicts"]} | {s["score_grouping"]["min"]} → {s["score_recommended"]["min"]} | [{sid}-elevation.png]({sid}-elevation.png), [{sid}-2m.png]({sid}-2m.png) |')
L += ['']
for sid, s in S.items():
    L += [f'### {s["title"]} (`{sid}`)', '', f'Recommended order, left to right: ' + ' → '.join(s['recommended_order']) + '.', '']
    cg = [p for p in s['pairs_grouping'] if p['conflict']]
    if cg:
        L.append('Conflicts in the grouping order:')
        for p in cg: L.append(f'- {p["left"]} | {p["right"]}: {"; ".join(p["conflict"])}')
        L.append('')
    cr = [p for p in s['pairs_recommended'] if p['conflict']]
    if cr:
        L.append('Still in conflict after reordering:')
        for p in cr: L.append(f'- {p["left"]} | {p["right"]}: {"; ".join(p["conflict"])}')
        L.append('')
    fl = [f for f in s['faces'] if f['flags']]
    if fl:
        L.append('Faces with detail at or under the lip:')
        for f in fl: L.append(f'- {f["title"]} ({f["job"]}): {"; ".join(f["flags"])}')
        L.append('')
    small = [f for f in s['faces'] if f['h_px_2m'] < 60]
    if small:
        L.append('Small at 2 m (under 60 px tall): ' + ', '.join(f'{f["title"]} ({f["h_px_2m"]} px)' for f in small) + '.')
        L.append('')
L += ['## Notes', '',
 '- **Build and salvage** is the one shelf that stays weak. Most of its cartons share a mid-gray orange-brown value (L* 38–51), so three gray conflicts remain in every order. Space Fold-out service bay and Breakaway wall apart, or swap one of them for a brighter one-off from another board, such as Pocket tide puzzle or Bloom Turbo.',
 '- **Lip risk.** Packs whose lettering sits on the bottom rail (for example Pop Ops cartons and several build sets) lose part of the product line behind a 38 mm price channel. Either raise them on a riser or use a 20 mm lip on that shelf.',
 '- **Small packs.** Pouches, cans and blisters under 60 px tall at 2 m (Four small discoveries, the Black Lagoon tin, several charms) need a peg or riser near eye height, or a facing of two or three, to read from the aisle.',
 '- **Sizes.** These come from face-specs and plan. Some faces are partial prints (header strips, label wraps), so they draw shorter than their package. That is honest to the face file, but those packs need the full pack art before final placement.',
 ('- **Next.** Astra owns the floor code and can place these orders on the named fixtures. Re-run with `' + _SCR + '/w16/mixed.py` (claude/vendor-production) once face-specs is complete.'), '']
(D / 'README.md').write_text('\n'.join(L))
print(len(L))

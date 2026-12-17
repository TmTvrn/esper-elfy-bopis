#!/usr/bin/env python3
"""Build mark-small lockups (simplified high-contrast lettering) for weak soft/charms/apparel marks.
Run from the repo root with the vendor-production venv. Writes into derivatives/faces/<job>/:
mark-small-spec.json, mark-small-live.svg, mark-small-outlined.svg (+ their .json from tools/lettering.py),
mark-small.png (512 px wide render of the outlined SVG) and mark-small.json (provenance)."""
import json, hashlib, subprocess, sys, io
from pathlib import Path
REPO = Path('/home/user/esper-elfy-bopis')
VP = REPO / 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = VP / 'derivatives/faces'
PY = sys.executable

def rel(p): return str(Path(p).resolve().relative_to(REPO))
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def head():
    return subprocess.run(['git', '-C', str(REPO), 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()

def L(text, size, fill, font='Inter Display', weight=900, **kw):
    d = dict(text=text, size=size, fill=fill, font=font, weight=weight, case=kw.pop('case', 'as-is')); d.update(kw); return d

FIX = {
 'toys/fuzzy-theory-plush-and-clip': ('Fuzzy Theory', 'Mark was the yellow clip twin only; the brand never shows at one facing.',
    [L('FUZZY', 120, '#2f6cf5', outline={'color': '#ffffff', 'width': 8}, round=6), L('THEORY', 120, '#ff7a1a', outline={'color': '#ffffff', 'width': 8}, round=6)],
    {'shape': 'rect', 'fill': '#1b1826', 'rx': 26}),
 'studies/snugbug-nook': ('Snugbug Home', 'Pale blue cushion mark vanished in gray; the plaque name was not in the mark.',
    [L('Snugbug', 130, '#1f4466', round=4), L('HOME', 54, '#c2552f', weight=800, tracking=0.3, case='upper')],
    {'shape': 'pill', 'fill': '#f6eedb', 'stroke': '#1f4466', 'stroke_width': 8}),
 'toys/phantom-picnic-pouch': ('Phantom Picnic', 'Busy gingham lettering turned to noise below about 80 px.',
    [L('PHANTOM', 110, '#fbf3ff', outline={'color': '#5b2370', 'width': 8}, case='upper'), L('PICNIC', 110, '#ff6f91', outline={'color': '#3a1238', 'width': 8}, case='upper')],
    {'shape': 'rect', 'fill': '#24182f', 'rx': 24}),
 'gear/charmstorm-letter-studio': ('Charmstorm Studio', 'Bead-sticker wordmark is illegible and flat in gray at one facing.',
    [L('Charmstorm', 120, '#ffffff', outline={'color': '#e0258c', 'width': 9}, round=4), L('STUDIO', 52, '#47e3d4', weight=800, tracking=0.3, case='upper')],
    {'shape': 'rect', 'fill': '#1d0f33', 'rx': 26}),
 'gear/clink-club-chime-bracelet': ('Clink Club', 'Thin balloon script with dangling charms breaks up at shelf size.',
    [L('Clink Club', 130, '#ff4fa3', outline={'color': '#ffffff', 'width': 8}, round=6), L('MIX A CHIME', 46, '#d8ff3a', weight=800, tracking=0.2, case='upper')],
    {'shape': 'rect', 'fill': '#0d3a40', 'rx': 26}),
 'toys/loopie-charm-stand': ('Loopie', 'Translucent pink tube script has almost no gray contrast.',
    [L('Loopie', 150, '#ff5aa5', outline={'color': '#ffffff', 'width': 9}, round=8)],
    {'shape': 'pill', 'fill': '#2a1030'}),
 'studies/static-bloom-ear-cuffs': ('Static Bloom', 'Mark was the cuffs, whose four-petal flower reads as a luxury monogram motif; the brand name was absent.',
    [L('STATIC', 120, '#eef1f6', italic=True, outline={'color': '#14122a', 'width': 6}, case='upper'), L('BLOOM', 120, '#c8ff2e', italic=True, outline={'color': '#14122a', 'width': 6}, case='upper')],
    {'shape': 'rect', 'fill': '#14122a', 'stroke': '#ff3b6b', 'stroke_width': 6, 'rx': 20}),
 'retail/bohemian-blends-hangtag': ('Bohemian Blends', 'Mark was an opaque square crop of the spiral with no name and no transparency.',
    [L('BOHEMIAN', 104, '#ffd760', font='Caladea', weight=700, case='upper', outline={'color': '#5a1230', 'width': 6}),
     L('BLENDS', 104, '#ffd760', font='Caladea', weight=700, case='upper', outline={'color': '#5a1230', 'width': 6})],
    {'shape': 'tag', 'fill': '#d8351c'}),
 'gear/blinkcase-orbit-charm': ('Blinkcase', 'Clear orbit charm merged with its purple card in gray at 66 mm and carried no name.',
    [L('blink', 140, '#ffffff', outline={'color': '#b23cff', 'width': 9}, round=6), L('case', 140, '#ffe14d', round=6)],
    {'shape': 'rect', 'fill': '#170c2e', 'stroke': '#ff4fd8', 'stroke_width': 6, 'rx': 26}),
 'retail/velvet-comet-orbit-pouch': ('Velvet Comet', 'Dark navy pouch hero went nearly black in gray and carried no name.',
    [L('Velvet', 120, '#ffd27a', font='Caladea', weight=700, italic=True, outline={'color': '#3a0f2a', 'width': 6}),
     L('Comet', 120, '#ff7aa8', font='Caladea', weight=700, italic=True, outline={'color': '#3a0f2a', 'width': 6})],
    {'shape': 'rect', 'fill': '#14183f', 'stroke': '#ffd27a', 'stroke_width': 5, 'rx': 22}),
}

def build(job):
    name, why, lines, badge = FIX[job]
    d = FACES / job.replace('/', '__')
    spec = {'name': 'mark-small', 'badge': badge, 'lines': lines, 'mark_lines': len(lines),
            'source': {'board': None, 'proposed_use': name, 'notes': 'Simplified high-contrast shelf lockup. ' + why,
                       'files': [rel(d / 'face.png'), rel(d / 'mark.png')]}}
    sp = d / 'mark-small-spec.json'; sp.write_text(json.dumps(spec, indent=2, ensure_ascii=False) + '\n')
    subprocess.run([PY, str(VP / 'tools/lettering.py'), 'build', str(sp), '--out', str(d)], check=True, stdout=subprocess.DEVNULL)
    import cairosvg
    from PIL import Image
    png = cairosvg.svg2png(url=str(d / 'mark-small-outlined.svg'), output_width=512)
    im = Image.open(io.BytesIO(png)).convert('RGBA'); im.save(d / 'mark-small.png', optimize=True)
    g = im.convert('LA'); import numpy as np
    a = np.array(im)[..., 3] > 128; Lc = np.array(g)[..., 0][a]
    rec = {'job_id': job, 'output': rel(d / 'mark-small.png'), 'output_px': list(im.size), 'alpha': True,
           'kind': 'mark-small: simplified high-contrast lockup for one-facing shelf size',
           'brand': name, 'reason': why, 'status': 'ready', 'worker': 'review-soft',
           'tool': 'tools/lettering.py build + cairosvg render of mark-small-outlined.svg at 512 px wide',
           'script': 'tools/workers/review-soft/fix_marks.py', 'spec': rel(sp), 'spec_sha256': sha(sp),
           'svg': [rel(d / 'mark-small-live.svg'), rel(d / 'mark-small-outlined.svg')],
           'gray_spread_L': [int(Lc.min()), int(Lc.max())],
           'sources': [{'path': rel(d / f), 'branch': 'claude/vendor-production', 'commit': head(), 'sha256': sha(d / f)} for f in ('face.png', 'mark.png')],
           'notes': 'face.png and mark.png are unchanged; use mark-small.png where the mark is shown below about 120 px wide (peg headers, shelf talkers, hang tags).'}
    (d / 'mark-small.json').write_text(json.dumps(rec, indent=2, ensure_ascii=False) + '\n')
    return d / 'mark-small.png'

if __name__ == '__main__':
    for j in (sys.argv[1:] or FIX):
        print(build(j))

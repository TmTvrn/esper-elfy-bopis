#!/usr/bin/env python3
"""Small-label lockups (mark-small) for N7 products whose marks fall under the 9 px legibility threshold at 2 m.

usage (from anywhere):  python tools/workers/n7-a/lockup.py [job ...]      (default: every job in SPECS)

For each job it writes, in derivatives/faces/<job with / -> __>/:
  mark-small.spec.json    the tools/lettering.py spec (editable; re-run this script after editing SPECS)
  mark-small.svg          live text (tools/lettering.py 'live' flavour)
  mark-small-outlined.svg glyphs as paths (renders anywhere)
  mark-small.png          the outlined SVG rendered 256 px high, transparent around the badge
  mark-small*.json        provenance: spec, fonts, colour sources (repo paths + sha256), placement maths at 2 m,
                          and the exact regenerate command.
The repo root is found from this file's location (git rev-parse), so no scratch paths are needed.
Needs Python 3 with fonttools, uharfbuzz, cairosvg, Pillow and numpy.

Lockups are wordmark-led and compact (stacked where the one-facing front is narrow), on a solid badge in the
brand's own colours, so the name lands at >= 9 px at 2 m: the scale guide (derivatives/shelf/n7/scale-guide.md)
places a decal at 72 % of the front width, capped at 60 % of the pack height; the 2 m scale is 0.352 px/mm.
"""
import hashlib, json, math, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = subprocess.check_output(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], text=True).strip()
VP = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
VPR = os.path.relpath(VP, REPO)
FACES = os.path.join(VP, 'derivatives', 'faces')
PX_PER_MM_2M = 1080 / (2 * 2000 * math.tan(math.radians(75 / 2)))   # game camera, 1080 px tall
THRESH_PX = 9

# job: (front width mm used for the one-facing decal, pack height mm, colour sources, spec)
SPECS = {
 'retail/mintkind-kiosk': (150, 42, ['type.spec.json'], {
    'font': 'Inter Display', 'weight': 900, 'fill': '#ffffff', 'round': 3,
    'badge': {'shape': 'pill', 'fill': '#0f6c69', 'stroke': '#ffffff', 'stroke_width': 6}, 'padding': 22,
    'lines': [{'text': 'Mintkind', 'case': 'as-is', 'size': 150, 'tracking': -0.01}]}),
 'retail/solbird-grove': (260, 80, ['../retail__solweft/textile-emblem.svg', 'type.svg'], {
    'font': 'Caladea', 'weight': 700, 'fill': '#fbefd9',
    'badge': {'shape': 'rect', 'fill': '#a43d1e', 'stroke': '#e68122', 'stroke_width': 8, 'rx': 10}, 'padding': 24,
    'lines': [{'text': 'Solweft', 'case': 'upper', 'size': 140, 'tracking': 0.08}]}),
 'retail/wildcell-brightseed': (52, 150, ['type.svg'], {
    'font': 'Inter Display', 'weight': 900, 'fill': '#fff6ea',
    'badge': {'shape': 'rect', 'fill': '#c41e3a', 'stroke': '#141414', 'stroke_width': 8, 'rx': 12}, 'padding': 18,
    'lines': [{'text': 'Bright', 'case': 'upper', 'size': 150, 'tracking': -0.03},
              {'text': 'seed', 'case': 'upper', 'size': 150, 'tracking': -0.03, 'gap': 22}], 'rotate': -90}),
 'retail/solghee-sunspill': (62, 118, ['type.spec.json', 'face.png'], {
    'font': 'Caladea', 'weight': 700, 'fill': '#3a1f12',
    'badge': {'shape': 'rect', 'fill': '#f6bd2c', 'stroke': '#3a1f12', 'stroke_width': 8, 'rx': 16}, 'padding': 18,
    'lines': [{'text': 'Sun', 'case': 'upper', 'size': 150, 'tracking': 0.02},
              {'text': 'spill', 'case': 'upper', 'size': 150, 'tracking': 0.02, 'gap': 22}]}),
 'retail/citralore-kiosk': (110, 110, ['type.svg'], {
    'font': 'Caladea', 'weight': 700, 'fill': '#4a1a34',
    'badge': {'shape': 'rect', 'fill': '#f6cdb8', 'stroke': '#1f8a86', 'stroke_width': 8, 'rx': 12}, 'padding': 18,
    'lines': [{'text': 'Citra', 'case': 'upper', 'size': 150, 'tracking': 0.02},
              {'text': 'lore', 'case': 'upper', 'size': 150, 'tracking': 0.02, 'gap': 22}]}),
 'retail/nutricoven-embercup': (95, 102, ['type.svg'], {
    'font': 'Caladea', 'weight': 700, 'fill': '#f6e2bf',
    'badge': {'shape': 'rect', 'fill': '#4a1c16', 'stroke': '#e9b07a', 'stroke_width': 8, 'rx': 12}, 'padding': 18,
    'lines': [{'text': 'Ember', 'case': 'upper', 'size': 150, 'tracking': 0.02},
              {'text': 'cup', 'case': 'upper', 'size': 150, 'tracking': 0.02, 'gap': 22}]}),
 'retail/rootkind-kiosk': (100, 105, ['type.svg'], {
    'font': 'Caladea', 'weight': 700, 'fill': '#f3e8d0',
    'badge': {'shape': 'rect', 'fill': '#6b1238', 'stroke': '#d9573f', 'stroke_width': 8, 'rx': 12}, 'padding': 18,
    'lines': [{'text': 'Root', 'case': 'upper', 'size': 150, 'tracking': 0.02},
              {'text': 'kind', 'case': 'upper', 'size': 150, 'tracking': 0.02, 'gap': 22}]}),
}


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def rel(p):
    return os.path.relpath(p, REPO)


def commit_of(p):
    return subprocess.run(['git', '-C', REPO, 'log', '-1', '--format=%H', '--', rel(p)], capture_output=True, text=True).stdout.strip() or None


def rotate_svg(svg, deg):
    """Turn a lockup 90 degrees (reads bottom to top on a slim bottle): new viewBox, content in a rotated group."""
    import re
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
    x, y, w, h = vb
    head_end = svg.index('>', svg.index('<svg')) + 1
    head = svg[:head_end]
    head = re.sub(r'viewBox="[^"]+"', f'viewBox="0 0 {h:g} {w:g}"', head)
    head = re.sub(r'width="[^"]+"', f'width="{h:g}"', head, count=1); head = re.sub(r'height="[^"]+"', f'height="{w:g}"', head, count=1)
    body = svg[head_end:svg.rindex('</svg>')]
    tr = f'translate(0 {w:g}) rotate(-90) translate({-x:g} {-y:g})' if deg == -90 else f'translate({h:g} 0) rotate(90) translate({-x:g} {-y:g})'
    return head + f'<g transform="{tr}">' + body + '</g></svg>\n'


def build(job):
    import cairosvg
    from PIL import Image
    front_w, pack_h, colour_src, spec = SPECS[job]
    d = os.path.join(FACES, job.replace('/', '__'))
    spec = dict(spec, name='mark-small', source={'proposed_use': f'{job} small-label lockup (one facing at 2 m)'})
    sp = os.path.join(d, 'mark-small.spec.json')
    json.dump(spec, open(sp, 'w'), indent=1, ensure_ascii=False)
    cmd = f'python {VPR}/tools/workers/n7-a/lockup.py {job}'
    with tempfile.TemporaryDirectory() as td:
        subprocess.run([sys.executable, os.path.join(VP, 'tools', 'lettering.py'), 'build', sp, '--out', td], check=True, capture_output=True)
        fonts = json.load(open(os.path.join(td, 'mark-small-live.json'))).get('fonts')
        for fl, nm in (('live', 'mark-small.svg'), ('outlined', 'mark-small-outlined.svg')):
            svg = open(os.path.join(td, f'mark-small-{fl}.svg')).read()
            if spec.get('rotate'):
                svg = rotate_svg(svg, spec['rotate'])
            open(os.path.join(d, nm), 'w').write(svg)
    png = os.path.join(d, 'mark-small.png')
    cairosvg.svg2png(url=os.path.join(d, 'mark-small-outlined.svg'), write_to=png, output_height=256)
    im = Image.open(png); w, h = im.size; aspect = w / h
    # placement maths, as the scale guide places a decal
    dw = 0.72 * front_w; dh = dw / aspect
    if dh > 0.6 * pack_h:
        dh = 0.6 * pack_h; dw = dh * aspect
    # the name's cap height is about 0.62 of the badge height per line (two lines share it)
    px_badge = dh * PX_PER_MM_2M
    srcs = [{'path': rel(os.path.normpath(os.path.join(d, s))), 'sha256': sha(os.path.normpath(os.path.join(d, s))),
             'commit': commit_of(os.path.normpath(os.path.join(d, s)))} for s in colour_src if os.path.exists(os.path.normpath(os.path.join(d, s)))]
    fj = json.load(open(os.path.join(d, 'face.json'))) if os.path.exists(os.path.join(d, 'face.json')) else {}
    base = {'job_id': job, 'status': 'ready', 'worker': 'N7-A', 'kind': 'small-label lockup (mark-small)',
            'master': fj.get('master_path') or fj.get('master'), 'master_branch': 'codex/vendor-production',
            'master_commit': fj.get('master_commit'), 'master_sha256': fj.get('master_sha256'),
            'spec': rel(sp), 'fonts': fonts, 'colour_sources': srcs,
            'placement_at_2m': {'front_width_mm': front_w, 'pack_height_mm': pack_h, 'decal_mm': [round(dw, 1), round(dh, 1)],
                                'badge_px_at_2m': round(px_badge, 1), 'threshold_px': THRESH_PX,
                                'rule': 'decal at 72 % of the front width, capped at 60 % of the pack height (scale guide); 0.352 px/mm at 2 m'},
            'tool': f'{VPR}/tools/workers/n7-a/lockup.py (tools/lettering.py, cairosvg)', 'regenerate': cmd}
    for name, extra in (('mark-small.svg', {'flavour': 'live'}), ('mark-small-outlined.svg', {'flavour': 'outlined'}),
                        ('mark-small.png', {'output_size': [w, h], 'alpha': True, 'render': 'mark-small-outlined.svg at 256 px high'})):
        rec = dict(base, output=rel(os.path.join(d, name)), sha256=sha(os.path.join(d, name)), **extra)
        stem = name[:-4]
        json.dump(rec, open(os.path.join(d, stem + '.json'), 'w'), indent=2, ensure_ascii=False)
    print(f'{job}: {w}x{h} px, decal {dw:.1f} x {dh:.1f} mm, badge {px_badge:.1f} px at 2 m')
    return job, png, px_badge


if __name__ == '__main__':
    for j in sys.argv[1:] or list(SPECS):
        build(j)

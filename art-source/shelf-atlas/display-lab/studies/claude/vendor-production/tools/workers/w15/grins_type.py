"""W15: Split Grins figure lettering, placement and previews."""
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
import json, os, subprocess, hashlib, io
import cairosvg
from PIL import Image, ImageDraw, ImageOps, ImageFont

PY = _sys.executable
REPO = '/home/user/esper-elfy-bopis'
VP = REPO + '/art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FLATS = VP + '/derivatives/flats/split-grins'
OUT = VP + '/derivatives/lettering/split-grins'
SRC = _MASTERS
GRINS_REL = 'art-source/shelf-atlas/display-lab/studies/astra/finishing/grins'
GRINS = SRC + '/' + GRINS_REL
SPECS = (_SCR + '/w15/specs')
os.makedirs(SPECS, exist_ok=True); os.makedirs(OUT, exist_ok=True)
SRC_COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
HEAD = subprocess.run(['git', '-C', REPO, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rel(p): return os.path.relpath(p, REPO)

# Palette sampled from Astra's split-grins.svg (gradients lacquer / gilt / plum edge)
PAL = {'coral': '#ff3d64', 'coral_deep': '#9c1237', 'gilt': '#f6bb52', 'gilt_light': '#ffdf79',
       'plum': '#421531', 'plum_dark': '#211028', 'cream': '#fff5dc'}

FIG = [  # id, display name, slug, row, height (game mm) per split-grins-measure.json
    ('mab_milktooth', 'Mab Milktooth', 'mab', 'upper', 735.0),
    ('seam_stalker', 'Hushlurk', 'hushlurk', 'upper', 735.0),
    ('apron_ghoul', 'Tallowgob', 'tallowgob', 'upper', 735.0),
    ('frill_gulper', 'Mirebelly', 'mirebelly', 'lower', 667.0),
    ('maw_maiden', 'Madame Devoura', 'madame-devoura', 'lower', 667.0),
    ('ribcage_brute', 'Gorehusk', 'gorehusk', 'lower', 667.0),
]
W = 658.67

def specs(name, slug):
    base_src = {'board': 'cabinet', 'figure': name, 'palette_source': GRINS_REL + '/split-grins.svg',
                'palette_source_commit': SRC_COMMIT,
                'notes': 'Figure name only, no claims. Colours sampled from the Split Grins enamel (coral lacquer, gilt edge, plum). The Split Grins mark itself is Astra\'s and is not redrawn here.'}
    name_plate = {'name': f'{slug}-name', 'source': dict(base_src, role='front name plate'),
        'badge': {'shape': 'pill', 'fill': PAL['plum_dark'], 'stroke': PAL['gilt'], 'stroke_width': 6},
        'padding': 30,
        'lines': [{'text': name, 'font': 'Inter Display', 'weight': 900, 'size': 120, 'tracking': 0.03, 'case': 'upper',
                   'fill': PAL['coral'], 'round': 5, 'outline': {'color': PAL['plum'], 'width': 10},
                   'shadow': {'type': 'drop', 'dx': 0, 'dy': 6, 'color': PAL['coral_deep']}, 'fit': 1500}]}
    side = {'name': f'{slug}-side', 'source': dict(base_src, role='spine / side line'),
        'badge': {'shape': 'pill', 'fill': PAL['plum_dark'], 'stroke': PAL['gilt'], 'stroke_width': 4},
        'padding': 18,
        'lines': [{'text': name, 'font': 'Inter Display', 'weight': 800, 'size': 80, 'tracking': 0.12, 'case': 'upper',
                   'fill': PAL['gilt_light'], 'fit': 1500}]}
    back = {'name': f'{slug}-back', 'source': dict(base_src, role='back panel: name over {{BLURB}} placeholder'),
        'badge': {'shape': 'rect', 'fill': PAL['plum_dark'], 'stroke': PAL['gilt'], 'stroke_width': 4, 'rx': 18},
        'padding': 34,
        'lines': [{'text': name, 'font': 'Inter Display', 'weight': 900, 'size': 96, 'tracking': 0.03, 'case': 'upper',
                   'fill': PAL['coral'], 'round': 4, 'outline': {'color': PAL['plum'], 'width': 8}},
                  {'text': '{{BLURB}}', 'font': 'Inter', 'weight': 400, 'size': 40, 'tracking': 0.0, 'case': 'as-is',
                   'fill': PAL['cream'], 'gap': 30}]}
    return {'name': name_plate, 'side': side, 'back': back}

def build(spec, d):
    p = os.path.join(SPECS, spec['name'] + '.json'); json.dump(spec, open(p, 'w'), indent=2)
    r = subprocess.run([PY, VP + '/tools/lettering.py', 'build', p, '--out', d], capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)
    rec = json.load(open(os.path.join(d, spec['name'] + '-outlined.json')))
    for fl in ('live', 'outlined'):
        jp = os.path.join(d, f"{spec['name']}-{fl}.json"); j = json.load(open(jp))
        j['status'] = 'ready'; j['spec'] = spec
        j['palette_source'] = {'path': GRINS_REL + '/split-grins.svg', 'commit': SRC_COMMIT, 'sha256': sha(GRINS + '/split-grins.svg')}
        json.dump(j, open(jp, 'w'), indent=2, ensure_ascii=False)
    return rec['output_size']

def fit_box(aspect, bx, by, bw, bh, align='center'):
    w, h = bw, bw / aspect
    if h > bh: h, w = bh, bh * aspect
    x = bx + (bw - w) / 2; y = by + (bh - h) / 2
    return [round(x, 2), round(y, 2), round(w, 2), round(h, 2)]

MARK_ASPECT = 1536 / 432

def load_dieline(slug, kind):
    p = f'{FLATS}/{slug}-{kind}.json'
    return (json.load(open(p)), p) if os.path.exists(p) else (None, p)

def plan(fig, sizes):
    fid, name, slug, row, H = fig
    asp = {k: v[0] / v[1] for k, v in sizes.items()}
    out = {}
    # ---- window carton (upper row only: cartons exist for the three upper figures)
    d, dp = load_dieline(slug, 'window-carton')
    if d:
        P = {p['name']: p for p in d['panels']}
        f = P['front']['rect']; win = d['windows'][0]['bbox']
        wy0 = win[1] - f[1]; wy1 = wy0 + win[3]
        items = []
        items.append(dict(element='split-grins mark (Astra, referenced)', file=GRINS_REL + '/split-grins.svg', panel='front',
                          box=fit_box(MARK_ASPECT, 40, 10, W - 80, wy0 - 10 - 6)))
        items.append(dict(element='front name plate', file=f'{slug}/{slug}-name-outlined.svg', panel='front',
                          box=fit_box(asp['name'], 30, wy1 + 8, W - 60, (f[3] - 10) - (wy1 + 8))))
        sw = P['left']['rect'][2]
        for side in ('left', 'right'):
            # rotated 90 deg: the plate reads bottom-to-top along the panel height. box is the unrotated plate.
            plate_h = min(64, sw - 24); plate_w = min(560, plate_h * asp['side'])
            plate_h = plate_w / asp['side']
            cx, cy = sw / 2, f[3] / 2 + 60
            items.append(dict(element='side line', file=f'{slug}/{slug}-side-outlined.svg', panel=side, rot=-90,
                              box=[round(cx - plate_h / 2, 2), round(cy - plate_w / 2, 2), round(plate_h, 2), round(plate_w, 2)],
                              note='box is the footprint on the panel; the artwork is rotated -90 deg (reads bottom to top)'))
        items.append(dict(element='back panel: name + {{BLURB}}', file=f'{slug}/{slug}-back-live.svg', panel='back',
                          box=fit_box(asp['back'], 40, 40, W - 80, 260),
                          blurb_area=[50, 330, W - 100, 340], note='blurb_area is the reserved text frame for the wrapped {{BLURB}} copy below the plate'))
        for it in items:
            pr = P[it['panel']]['rect']; b = it['box']
            it['sheet_box'] = [round(pr[0] + b[0], 2), round(pr[1] + b[1], 2), b[2], b[3]]
        out['window-carton'] = dict(dieline=rel(dp), dieline_sha256=sha(dp), panel_size={k: P[k]['rect'][2:] for k in ('front', 'left', 'back')}, items=items)
    # ---- blister card
    d, dp = load_dieline(slug, 'blister-card')
    if d:
        P = {p['name']: p for p in d['panels']}; f = P['front']['rect']
        win = d['windows'][0]['bbox']; wy1 = win[1] + win[3]
        slot = d['hang'][0]['bbox']; top = slot[1] + slot[3] + 4
        derived = False
    else:  # lower row: no dieline yet. Card W x 667 (Astra split-grins README, lower row), window rule from flats README
        P = {'front': {'rect': [0, 0, W, H]}, 'back': {'rect': [W + 99.04, 0, W, H]}}; f = P['front']['rect']
        wy1 = H - 95; top = 15.2 + 14.3 + 4; win = [None, 92]
        derived = True
    items = []
    items.append(dict(element='split-grins mark (Astra, referenced)', file=GRINS_REL + '/split-grins.svg', panel='front',
                      box=fit_box(MARK_ASPECT, 40, top, W - 80, win[1] - top - 6)))
    items.append(dict(element='front name plate', file=f'{slug}/{slug}-name-outlined.svg', panel='front',
                      box=fit_box(asp['name'], 30, wy1 + 8, W - 60, (f[3] - 10) - (wy1 + 8))))
    items.append(dict(element='side line (header strip on the back, blister cards have no side panel)', file=f'{slug}/{slug}-side-outlined.svg', panel='back',
                      box=fit_box(asp['side'], 60, top, W - 120, 46)))
    items.append(dict(element='back panel: name + {{BLURB}}', file=f'{slug}/{slug}-back-live.svg', panel='back',
                      box=fit_box(asp['back'], 40, top + 60, W - 80, 230),
                      blurb_area=[50, top + 310, W - 100, f[3] - (top + 310) - 40]))
    for it in items:
        pr = P[it['panel']]['rect']; b = it['box']
        it['sheet_box'] = [round(pr[0] + b[0], 2), round(pr[1] + b[1], 2), b[2], b[3]]
    rec = dict(panel_size={'front': f[2:], 'back': P['back']['rect'][2:]}, items=items)
    if derived:
        rec.update(dieline=None, derived_panel=f'{W} x {H} game mm card (lower-row height from studies/astra/packaging/prompts/split-grins/README.md); window bottom assumed at H - 95 and the euro slot at y 15.2-29.5 as on the upper cards. Re-place once a lower-row dieline exists.')
    else:
        rec.update(dieline=rel(dp), dieline_sha256=sha(dp))
    out['blister-card'] = rec
    return out

def svg_png(path, w_px, h_px):
    return Image.open(io.BytesIO(cairosvg.svg2png(url=path, output_width=max(1, int(round(w_px))), output_height=max(1, int(round(h_px)))))).convert('RGBA')

def composite(fig, pl, ppm=0.75):
    fid, name, slug, row, H = fig
    d = os.path.join(OUT, slug)
    mark = Image.open(GRINS + '/split-grins.webp').convert('RGBA')
    sheets = []
    for kind, rec in pl.items():
        if rec.get('dieline'):
            dl = json.load(open(REPO + '/' + rec['dieline'])); vb = dl['viewBox']
            svg = REPO + '/' + rec['dieline'][:-5] + '.svg'
            base = svg_png(svg, vb[2] * ppm, vb[3] * ppm).convert('RGB')
            ox, oy = -vb[0], -vb[1]
            panels = {p['name']: p['rect'] for p in dl['panels']}
        else:
            vb = [-15, -15, W * 2 + 99.04 + 30, H + 30]
            base = Image.new('RGB', (int(vb[2] * ppm), int(vb[3] * ppm)), 'white'); ox, oy = 15, 15
            panels = {'front': [0, 0, W, H], 'back': [W + 99.04, 0, W, H]}
            dr = ImageDraw.Draw(base)
            for pn, r in panels.items():
                dr.rectangle([(r[0] + ox) * ppm, (r[1] + oy) * ppm, (r[0] + r[2] + ox) * ppm, (r[1] + r[3] + oy) * ppm], outline=(0, 0, 0), width=2)
                dr.text(((r[0] + ox + 8) * ppm, (r[1] + oy + 8) * ppm), pn.upper() + ' (derived panel, no dieline yet)', fill=(120, 120, 120))
            r = panels['front']
            dr.rounded_rectangle([(110 + ox) * ppm, (92 + oy) * ppm, (W - 110 + ox) * ppm, (H - 95 + oy) * ppm], 20, outline=(200, 0, 0), width=2)
            sx = (W / 2 - 20 + ox) * ppm
            dr.rounded_rectangle([sx, (15.2 + oy) * ppm, sx + 40 * ppm, (29.5 + oy) * ppm], 4, outline=(200, 0, 0), width=2)
        # tint the printable panels plum so the lettering reads as on stock
        tint = Image.new('RGBA', base.size, (0, 0, 0, 0)); td = ImageDraw.Draw(tint)
        for pn in ('front', 'back', 'left', 'right'):
            if pn in panels:
                r = panels[pn]
                td.rectangle([(r[0] + ox) * ppm, (r[1] + oy) * ppm, (r[0] + r[2] + ox) * ppm, (r[1] + r[3] + oy) * ppm], fill=(66, 21, 49, 70))
        base = Image.alpha_composite(base.convert('RGBA'), tint)
        for it in rec['items']:
            x, y, w, h = it['sheet_box']
            if it['file'].endswith('split-grins.svg'):
                art = mark.resize((int(w * ppm), int(h * ppm)), Image.LANCZOS)
            elif it.get('rot'):
                art = svg_png(os.path.join(OUT, it['file']), h * ppm, w * ppm).rotate(90, expand=True)
            else:
                f = it['file'].replace('-live.svg', '-outlined.svg')
                art = svg_png(os.path.join(OUT, f), w * ppm, h * ppm)
            base.alpha_composite(art, (int((x + ox) * ppm), int((y + oy) * ppm)))
        sheets.append(base.convert('RGB'))
    Wt = max(s.width for s in sheets); Ht = sum(s.height for s in sheets) + 20 * len(sheets)
    prev = Image.new('RGB', (Wt, Ht), 'white'); yy = 0
    for s in sheets: prev.paste(s, (0, yy)); yy += s.height + 20
    out = os.path.join(d, f'{slug}-preview.png'); prev.save(out, optimize=True)
    json.dump({'status': 'ready', 'kind': 'composite preview', 'figure': name, 'output': {'path': rel(out), 'width': prev.width, 'height': prev.height, 'px_per_mm': ppm},
               'sources': [{'path': rec.get('dieline'), 'sha256': rec.get('dieline_sha256')} for rec in pl.values()] +
                          [{'path': GRINS_REL + '/split-grins.webp', 'commit': SRC_COMMIT, 'sha256': sha(GRINS + '/split-grins.webp'), 'use': 'referenced for preview only, not copied'}],
               'note': 'Plum tint on printable panels is a preview aid only.', 'tool': 'tools/workers/w15/grins_type.py', 'repo_head': HEAD},
              open(out[:-4] + '.json', 'w'), indent=2)
    return out

def main():
    allplans = {}
    for fig in FIG:
        fid, name, slug, row, H = fig
        d = os.path.join(OUT, slug); os.makedirs(d, exist_ok=True)
        sizes = {k: build(s, d) for k, s in specs(name, slug).items()}
        pl = plan(fig, sizes)
        rec = {'status': 'ready', 'figure': name, 'figure_id': fid, 'row': row, 'units': 'game mm',
               'coords': 'box = [x, y, w, h] in the panel\'s own frame (origin top-left of the panel rect, y down); sheet_box = the same in the dieline SVG user units',
               'cart_height_check': 'see ../proof.png', 'packaging': pl}
        json.dump(rec, open(os.path.join(d, f'{slug}-placement.json'), 'w'), indent=2, ensure_ascii=False)
        composite(fig, pl)
        allplans[slug] = (fig, pl, sizes)
    proof(allplans)

def proof(allplans):
    """Cart-height readability: each front name plate at 48 px tall, colour and gray, beside the front panel at that scale."""
    rows = []
    fnt = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf', 15)
    for slug, (fig, pl, sizes) in allplans.items():
        name = fig[1]
        rec = pl.get('window-carton') or pl['blister-card']
        it = next(i for i in rec['items'] if i['element'] == 'front name plate')
        plate = svg_png(os.path.join(OUT, slug, f'{slug}-name-outlined.svg'), 48 * sizes['name'][0] / sizes['name'][1], 48)
        ppm = 48 / it['box'][3]   # the front panel at the scale where the plate is 48 px tall
        pw, ph = rec['panel_size']['front']
        panel = Image.new('RGBA', (int(pw * ppm), int(ph * ppm)), (66, 21, 49, 255))
        dd = ImageDraw.Draw(panel)
        for i in rec['items']:
            if i['panel'] != 'front': continue
            x, y, w, h = i['box']
            if i['file'].endswith('split-grins.svg'):
                art = Image.open(GRINS + '/split-grins.webp').convert('RGBA').resize((max(1, int(w * ppm)), max(1, int(h * ppm))), Image.LANCZOS)
            else:
                art = svg_png(os.path.join(OUT, i['file']), w * ppm, h * ppm)
            panel.alpha_composite(art, (int(x * ppm), int(y * ppm)))
        row = Image.new('RGB', (40 + panel.width + 30 + plate.width * 2 + 60, max(panel.height, 48) + 40), (128, 128, 128))
        row.paste(panel.convert('RGB'), (20, 30))
        bg = Image.new('RGBA', plate.size, (128, 128, 128, 255)); bg.alpha_composite(plate)
        row.paste(bg.convert('RGB'), (40 + panel.width + 10, 30))
        row.paste(ImageOps.grayscale(bg.convert('RGB')).convert('RGB'), (40 + panel.width + 30 + plate.width, 30))
        ImageDraw.Draw(row).text((20, 8), f'{name}: front at {ppm:.3f} px/mm (plate 48 px tall), plate colour, plate gray', fill=(255, 255, 255), font=fnt)
        rows.append(row)
    Wt = max(r.width for r in rows); s = Image.new('RGB', (Wt + 20, sum(r.height for r in rows) + 60), (232, 230, 224))
    ImageDraw.Draw(s).text((10, 10), 'Split Grins figure lettering: cart-height check, name plate at 48 px tall', fill=(20, 20, 20), font=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf', 20))
    y = 50
    for r in rows: s.paste(r, (10, y)); y += r.height
    p = os.path.join(OUT, 'proof.png'); s.save(p, optimize=True)
    json.dump({'status': 'ready', 'kind': 'readability proof', 'output': rel(p), 'size': list(s.size), 'rule': 'front name plate rendered 48 px tall (about cart-height read size); panel shown at the same scale',
               'tool': 'tools/workers/w15/grins_type.py', 'repo_head': HEAD}, open(p[:-4] + '.json', 'w'), indent=2)

if __name__ == '__main__':
    main()

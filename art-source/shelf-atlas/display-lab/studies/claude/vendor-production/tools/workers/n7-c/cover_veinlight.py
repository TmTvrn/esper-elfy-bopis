#!/usr/bin/env python3
"""Veinlight book-box cover: plum cloth wrap (back | spine | front) with one continuous stamped gold vein.

Astra (issue #1, 23:02): "a plum cloth book with a stamped gold vein running continuously across both covers
and the spine. Four tiny gold pores match the four chocolates. A small oval deboss at the right fits a thumb
to open it. Please make a working vector cover and keep the existing interior."

Regenerate from the repo root:
  VP_MASTERS=<checkout of codex/vendor-production @ 3fc7db0> python <vendor-production>/tools/workers/n7-c/cover_veinlight.py
Writes derivatives/flats/n7/retail__sweet-mycelia-kiosk/cover/ (cover.svg, cover.png, cover-dieline.json, atlas.png,
atlas.json, cover.json) and derivatives/faces/retail__sweet-mycelia-kiosk/face-cover.png (+ .json, proof-cover.jpg),
plus game WebPs in derivatives/game/faces/retail__sweet-mycelia-kiosk/.
"""
import os, re, io, json, math, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit as K
import cairosvg

JOB = 'retail/sweet-mycelia-kiosk'
job = K.Job(JOB, {'brand': 'Veinlight'})
OUT = job.flat + 'cover/'; os.makedirs(OUT, exist_ok=True)

# native book-box proportions: real 160 x 176 x 40 mm (flat.json real_mm) at the 2.5x counter-stock scale
W, H, D = 400.0, 440.0, 100.0          # front/back panel W x H, spine width = closed depth (game mm)
T = 30.0                               # cloth turn-in around the boards (12 mm real)
B = 3.0                                # bleed beyond the turn-in
X0 = T; XB, XS, XF = X0, X0 + W, X0 + W + D   # back, spine, front panel left edges
TW, TH = 2 * T + 2 * W + D, 2 * T + H
PLUM, PLUM_D, PLUM_L, GOLD, GOLD_L = '#4b1f38', '#3a1529', '#5c2a46', '#c9973f', '#f0cf86'

cy = T + H / 2
# one continuous vein, back -> spine -> front, as a Catmull-Rom spline written out as cubic Beziers
KNOTS = [(XB - T - B, cy + 150), (XB + 110, cy + 125), (XB + 270, cy + 30), (XS + D / 2, cy - 20),
         (XF + 130, cy - 5), (XF + 270, cy + 70), (XF + W + T + B, cy + 150)]
def catmull(P):
    P = [P[0]] + P + [P[-1]]; segs = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        segs.append((p1, c1, c2, p2))
    return segs
SEGS = catmull(KNOTS)
vein = f'M {SEGS[0][0][0]:.1f} {SEGS[0][0][1]:.1f} ' + ' '.join(f'C {c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p[0]:.1f} {p[1]:.1f}' for _, c1, c2, p in SEGS)
def on_vein(x):
    best = None
    for p0, c1, c2, p3 in SEGS:
        for t in np.linspace(0, 1, 60):
            q = [(1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * c1[k] + 3 * (1 - t) * t ** 2 * c2[k] + t ** 3 * p3[k] for k in (0, 1)]
            if best is None or abs(q[0] - x) < abs(best[0] - x): best = q
    return best
# four pores in a 2 x 2 group on the front (one per chocolate), each fed by a side vein that leaves the main vein
pores = [(XF + 150, cy - 82), (XF + 300, cy - 48), (XF + 150, cy + 105), (XF + 300, cy + 165)]
def twig(root, tip, bend):
    mx, my = (root[0] + tip[0]) / 2 + bend[0], (root[1] + tip[1]) / 2 + bend[1]
    return f'M {root[0]:.1f} {root[1]:.1f} Q {mx:.1f} {my:.1f} {tip[0]:.1f} {tip[1]:.1f}'
branches = [twig(on_vein(px - 70), (px, py), (-18 if py < cy else 18, 0)) for px, py in pores]
branches += [twig(on_vein(XB + 140), (XB + 210, cy + 215), (25, 0)), twig(on_vein(XB + 230), (XB + 300, cy - 70), (-20, 0)),
             twig(on_vein(XB + 60), (XB + 110, cy + 60), (10, -10))]
thumb = (XF + W - 26, cy, 13, 30)      # oval thumb deboss on the opening (right) edge of the front

def weave():
    return ('<pattern id="cloth" width="4" height="4" patternUnits="userSpaceOnUse">'
            f'<rect width="4" height="4" fill="{PLUM}"/>'
            f'<path d="M0 1 H4 M0 3 H4" stroke="{PLUM_L}" stroke-width="0.6" stroke-opacity="0.35"/>'
            f'<path d="M1 0 V4 M3 0 V4" stroke="{PLUM_D}" stroke-width="0.6" stroke-opacity="0.45"/></pattern>'
            '<pattern id="slub" width="37" height="23" patternUnits="userSpaceOnUse">'
            f'<path d="M3 5 h9 M20 14 h11 M8 19 h6 M27 3 h5" stroke="{PLUM_L}" stroke-width="0.9" stroke-opacity="0.35"/></pattern>'
            f'<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{GOLD_L}"/><stop offset="0.5" stop-color="{GOLD}"/>'
            '<stop offset="1" stop-color="#8f6427"/></linearGradient>'
            f'<radialGradient id="deboss"><stop offset="0" stop-color="{PLUM_D}"/><stop offset="0.8" stop-color="{PLUM_D}"/><stop offset="1" stop-color="{PLUM_L}"/></radialGradient>')

def type_nested(x, y, w):
    """type.svg inlined, plum artboard removed so the gold sits straight on the cloth."""
    s = open(job.out + 'type.svg').read()
    s = re.sub(r'<\?xml[^>]*\?>|<!--.*?-->', '', s, flags=re.S).strip()
    s = re.sub(r'<rect id="artboard"[^>]*/>', '', s)
    s = s.replace('id="type-line-1"', 'id="cv-type-line-1"').replace('#type-line-1"', '#cv-type-line-1"').replace('id="type-line-1-layers"', 'id="cv-type-layers"')
    s = s.replace('fill="#d9a650"', 'fill="url(#gold)"')
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    h = w * vb[3] / vb[2]
    s = re.sub(r'<svg\b[^>]*>', f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" '
               f'x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" data-source="derivatives/faces/retail__sweet-mycelia-kiosk/type.svg">', s, count=1)
    return s

def build_svg(marks=True):
    L = []
    L.append(f'<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art">')
    L.append(f'<rect x="{-B}" y="{-B}" width="{TW + 2 * B}" height="{TH + 2 * B}" fill="url(#cloth)" data-role="plum cloth weave"/>')
    L.append(f'<rect x="{-B}" y="{-B}" width="{TW + 2 * B}" height="{TH + 2 * B}" fill="url(#slub)" data-role="cloth slubs"/>')
    L.append(f'<rect x="{XS}" y="{-B}" width="{D}" height="{TH + 2 * B}" fill="{PLUM_D}" fill-opacity="0.18" data-role="spine shade"/>')
    L.append('<g id="gold-vein" data-role="stamped gold vein, continuous across back, spine and front">'
             f'<path d="{vein}" fill="none" stroke="#5e3a17" stroke-width="7" stroke-linecap="round" stroke-opacity="0.55" transform="translate(0.8 1.2)"/>'
             f'<path d="{vein}" fill="none" stroke="url(#gold)" stroke-width="5.5" stroke-linecap="round"/>'
             + ''.join(f'<path d="{b}" fill="none" stroke="url(#gold)" stroke-width="2.6" stroke-linecap="round"/>' for b in branches) + '</g>')
    L.append('<g id="gold-pores" data-role="four pores, one per chocolate">' + ''.join(
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="6" fill="url(#gold)" stroke="#7a521f" stroke-width="0.8"/>'
        f'<circle cx="{x - 1.6:.1f}" cy="{y - 1.8:.1f}" r="1.6" fill="{GOLD_L}"/>' for x, y in pores) + '</g>')
    tx, ty, rx, ry = thumb
    L.append(f'<g id="thumb-deboss" data-role="oval thumb deboss"><ellipse cx="{tx}" cy="{ty}" rx="{rx}" ry="{ry}" fill="url(#deboss)"/>'
             f'<ellipse cx="{tx}" cy="{ty}" rx="{rx}" ry="{ry}" fill="none" stroke="#260c1a" stroke-width="1.4"/>'
             f'<path d="M {tx - rx + 2} {ty + 6} A {rx - 2} {ry - 2} 0 0 0 {tx + rx - 2} {ty + 6}" fill="none" stroke="{PLUM_L}" stroke-width="1.2" stroke-opacity="0.8"/></g>')
    L.append('<g id="wordmark" data-role="Veinlight, gold foil">' + type_nested(XF + 70, T + 60, W - 150) + '</g>')
    L.append(f'<g id="spine-title" transform="translate({XS + D / 2:.1f} {T + H / 2:.1f}) rotate(90)">' + type_nested(-95, -31, 190) + '</g>')
    L.append('</g>')
    if marks:
        cut = f'<rect x="0" y="0" width="{TW}" height="{TH}" fill="none" stroke="#e4002b" stroke-width="0.8"/>'
        crease = ''.join(f'<line x1="{x}" y1="0" x2="{x}" y2="{TH}" stroke="#00a651" stroke-width="0.8" stroke-dasharray="4 2"/>' for x in (XS, XF))
        board = ''.join(f'<rect x="{x}" y="{T}" width="{w}" height="{H}" fill="none" stroke="#0071bc" stroke-width="0.6" stroke-dasharray="3 2"/>'
                        for x, w in ((XB, W), (XS, D), (XF, W)))
        bleed = f'<rect x="{-B}" y="{-B}" width="{TW + 2 * B}" height="{TH + 2 * B}" fill="none" stroke="#00aeef" stroke-width="0.5"/>'
        L.append(f'<g inkscape:groupmode="layer" inkscape:label="bleed" id="layer-bleed" sodipodi:insensitive="true">{bleed}</g>')
        L.append(f'<g inkscape:groupmode="layer" inkscape:label="board" id="layer-board" sodipodi:insensitive="true">{board}</g>')
        L.append(f'<g inkscape:groupmode="layer" inkscape:label="crease" id="layer-crease">{crease}</g>')
        L.append(f'<g inkscape:groupmode="layer" inkscape:label="cut" id="layer-cut">{cut}</g>')
        L.append('<g inkscape:groupmode="layer" inkscape:label="info" id="layer-info" sodipodi:insensitive="true">'
                 f'<text x="{-B}" y="{TH + 16}" style="font-family:Inter;font-size:9px;fill:#333">Veinlight book-box cover · back | spine | front · '
                 f'boards {W:g}×{H:g}, spine {D:g}, turn-in {T:g} · provisional size, game mm (real ×2.5) · cut red · crease green · board blue</text></g>')
    vb = f'{-B - 6} {-B - 6} {TW + 2 * B + 12} {TH + 2 * B + (34 if marks else 12)}'
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            'xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" '
            f'viewBox="{vb}" width="{TW + 2 * B + 12:.2f}mm" height="{TH + 2 * B + (34 if marks else 12):.2f}mm">\n'
            f'<title>Veinlight book-box cover</title>\n<defs>{weave()}</defs>\n' + '\n'.join(L) + '\n</svg>\n'), [float(v) for v in vb.split()]

svg, vb = build_svg(True)
open(OUT + 'cover.svg', 'w').write(svg)
cairosvg.svg2png(bytestring=svg.encode(), write_to=OUT + 'cover.png', output_width=int(round(vb[2] * 3)))
art, avb = build_svg(False)
artpng = os.path.join(K.TMP, 'veinlight-cover-art.png')
cairosvg.svg2png(bytestring=art.encode(), write_to=artpng, output_width=int(round(avb[2] * 4)))

# dieline JSON in the tools/dieline.py panel format (front, back and spine as the box's left face)
dl = {'template': 'book-box cover wrap', 'units': 'mm', 'coords': 'SVG user units = mm, y down', 'viewBox': avb, 'bleed': B, 'safe': 5,
      'params': {'W': W, 'H': H, 'spine': D, 'turn_in': T},
      'panels': [{'name': 'back', 'label': 'BACK', 'face': 'back', 'rot': 0, 'rect': [XB, T, W, H]},
                 {'name': 'spine', 'label': 'SPINE', 'face': 'left', 'rot': 0, 'rect': [XS, T, D, H]},
                 {'name': 'front', 'label': 'FRONT', 'face': 'front', 'rot': 0, 'rect': [XF, T, W, H]}],
      'windows': [], 'glue': [], 'hang': [], 'guides': [],
      'notes': ['Spine maps to the BoxGeometry left face (-x): the book opens on the right, where the thumb deboss sits.',
                'Turn-ins wrap the board edges and are not textured.']}
djp = OUT + 'cover-dieline.json'; json.dump(dl, open(djp, 'w'), indent=1)
subprocess.run([K.PY, os.path.join(K.VP, 'tools/flat_to_texture.py'), djp, '--art', artpng, '-o', OUT + 'atlas.png', '--max', '2048',
                '--status', 'ready'], check=True, capture_output=True)
aj = json.load(open(OUT + 'atlas.json'))
aj['sources'] = [{'path': K.rel(djp), 'sha256': K.sha(djp), 'branch': 'claude/vendor-production'},
                 {'path': K.rel(OUT + 'cover.svg'), 'sha256': K.sha(OUT + 'cover.svg'), 'branch': 'claude/vendor-production',
                  'note': 'art layer only (no dieline marks) rendered at 4 px/mm'}]
aj['tool'] = {'script': 'tools/flat_to_texture.py', 'argv': [K.rel(djp), '--art', K.rel(OUT + 'cover.svg'), '--px-per-mm', '4', '-o', K.rel(OUT + 'atlas.png')],
              'note': 'the run renders the art layer of cover.svg without marks; regenerate with tools/workers/n7-c/cover_veinlight.py'}
json.dump(aj, open(OUT + 'atlas.json', 'w'), indent=1)

# front cover as a shelf face
full = Image.open(artpng).convert('RGB'); s = full.width / avb[2]
fx0, fy0 = (XF - avb[0]) * s, (T - avb[1]) * s
fc = full.crop((round(fx0), round(fy0), round(fx0 + W * s), round(fy0 + H * s)))
fc.thumbnail((1200, 1320), Image.LANCZOS)
regen = 'VP_MASTERS=<codex/vendor-production@3fc7db0 checkout> python art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/n7-c/cover_veinlight.py'
job.outputs = []
job.save('face-cover.png', np.array(fc), {'kind': 'face', 'face': 'closed book-box front cover: plum cloth, continuous gold vein, four pores, thumb deboss, gold Veinlight',
                                          'method': 'vector cover (cover.svg) art layer rendered at 4 px/mm and cropped to the front board; not cut from the master',
                                          'source_vector': K.rel(OUT + 'cover.svg'), 'regenerate': regen,
                                          'direction': 'Astra, issue #1 23:02: plum cloth book, stamped gold vein across both covers and the spine, four pores, oval thumb deboss',
                                          'alpha': {'present': False}})
tp = os.path.join(K.TMP, 'veinlight-type.png')
Image.open(io.BytesIO(cairosvg.svg2png(url=job.out + 'type-outlined.svg', output_height=240))).save(tp)
K.proof(job, tp, face='face-cover.png')
os.replace(job.out + 'proof.jpg', job.out + 'proof-cover.jpg'); os.replace(job.out + 'proof.json', job.out + 'proof-cover.json')
pj = json.load(open(job.out + 'proof-cover.json')); pj['output'] = K.rel(job.out + 'proof-cover.jpg'); pj['face'] = 'face-cover.png'
json.dump(pj, open(job.out + 'proof-cover.json', 'w'), indent=1)
# the interior proof stays: re-run the original proof so proof.jpg is the interior one again
K.proof(job, tp, face='face.png')
K.game(job, [('face-cover.png', 'face')])
rec = dict(job.base(), kind='book-box cover wrap', form='plum cloth book-box cover (back | spine | front), vector',
           direction='Astra, issue #1 2026-12-17 23:02 UTC', dims_game_mm={'board_w': W, 'board_h': H, 'spine': D, 'turn_in': T},
           real_mm={'board_w': 160, 'board_h': 176, 'spine': 40, 'turn_in': 12}, scale='2.5 game mm per real mm (provisional)',
           colours={'plum': PLUM, 'gold': GOLD}, pores=[[round(x, 1), round(y, 1)] for x, y in pores], thumb_deboss={'cx': thumb[0], 'cy': thumb[1], 'rx': thumb[2], 'ry': thumb[3]},
           type_svg={'path': K.rel(job.out + 'type.svg'), 'sha256': K.sha(job.out + 'type.svg'), 'embedded': 'inline live SVG, artboard removed, gold gradient fill'},
           outputs={'cover.svg': 'editable layers art/bleed/board/crease/cut/info', 'cover.png': '3 px/mm', 'atlas.png': list(Image.open(OUT + 'atlas.png').size),
                    'cover-dieline.json': 'panel rects (spine = left face)'},
           interior='unchanged: ../flat.svg, ../atlas.png (inside cover and insert)', regenerate=regen)
json.dump(rec, open(OUT + 'cover.json', 'w'), indent=1, ensure_ascii=False)
print('cover ok', K.check_no_scratch(job))

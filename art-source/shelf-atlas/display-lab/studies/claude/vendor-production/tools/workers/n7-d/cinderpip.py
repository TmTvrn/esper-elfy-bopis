#!/usr/bin/env python3
"""Cinderpip: vector rebuild of the house seasoning tin (job studies/red-mill-counter-tin).

Astra, issue #1 (23:02): "Call the seasoning Cinderpip. Use CINDERPIP over HOUSE SPICE. Carry the brick red,
olive, ochre, near-black and fine gold arch from the palette study. A split ember-red seed lets out a curling
spice plume. A little round aperture repeats the hole in the seed. Remove the prior source name from every new
shelf face."

The tin layout follows the master (giant cropped initial on the left, thin gold arch, rayed emblem above the
name, small capitals line, brick-red rules and a sweep at the foot). No pixels of the master are reused, so the
master's printed name appears nowhere in these outputs. The palette was sampled from the master's label
(k-means, 8 clusters) because no separate palette-study file exists for this job.

Run from anywhere:  VP_MASTERS=<checkout of codex/vendor-production> VP_QUEUE=<queue.json> python cinderpip.py
Writes derivatives/faces/studies__red-mill-counter-tin/, derivatives/flats/n7/studies__red-mill-counter-tin/
and derivatives/game/faces/studies__red-mill-counter-tin/.
"""
import io, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import REPO, VP, FACES, COMMIT, SRC, SCR, load, outdir, prov, lettering, proof, sha, run, TOOLS, PY
import flatbuild as FB
import cairosvg
import numpy as np
from PIL import Image

JOB = 'studies/red-mill-counter-tin'
TOOLREL = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/n7-d/cinderpip.py'
PAL = {  # sampled from the master label (k-means), named for Astra's palette words
    'near_black': '#1b0b05', 'umber': '#362310', 'olive': '#4b4528', 'brick': '#8a1c0c', 'brick_dark': '#540903',
    'ember': '#b43f10', 'ochre': '#de8321', 'gold': '#e2a640', 'ivory': '#f4c684', 'paper_ivory': '#f1e2c4'}
P = PAL


def seed(cx, cy, s=1.0, gap=8, plume=True, ring=True, detail=True):
    """Split ember-red seed with a round hole, three curling plume strands and a small aperture ring."""
    def T(x, y): return f'{cx + (x - 200) * s:.1f},{cy + (y - 270) * s:.1f}'
    g = gap / 2
    left = (f'M{T(200 - g, 178)} C{T(160 - g, 200)} {T(122 - g, 250)} {T(132 - g, 302)} '
            f'C{T(140 - g, 340)} {T(176 - g, 362)} {T(200 - g, 366)} Z')
    right = (f'M{T(200 + g, 178)} C{T(240 + g, 200)} {T(278 + g, 250)} {T(268 + g, 302)} '
             f'C{T(260 + g, 340)} {T(224 + g, 362)} {T(200 + g, 366)} Z')
    out = [f'<g id="seed">',
           f'<path d="{left}" fill="url(#ember)" stroke="{P["gold"]}" stroke-width="{3 * s:.1f}" transform="rotate(-5 {T(200, 366).replace(",", " ")})"/>',
           f'<path d="{right}" fill="url(#ember)" stroke="{P["gold"]}" stroke-width="{3 * s:.1f}" transform="rotate(5 {T(200, 366).replace(",", " ")})"/>']
    if detail:
        out.append(f'<path d="M{T(158, 232)} C{T(150, 260)} {T(152, 300)} {T(170, 330)}" fill="none" stroke="{P["ochre"]}" stroke-width="{3 * s:.1f}" stroke-linecap="round" opacity=".7"/>')
        out.append(f'<path d="M{T(242, 232)} C{T(250, 260)} {T(248, 300)} {T(230, 330)}" fill="none" stroke="{P["ochre"]}" stroke-width="{3 * s:.1f}" stroke-linecap="round" opacity=".7"/>')
    # the seed's hole
    out.append(f'<circle id="seed-hole" cx="{cx:.1f}" cy="{cy + 5 * s:.1f}" r="{15 * s:.1f}" fill="{P["near_black"]}" stroke="{P["ochre"]}" stroke-width="{4 * s:.1f}"/>')
    out.append('</g>')
    if plume:
        strands = [
            (f'M{T(200, 182)} C{T(188, 150)} {T(232, 132)} {T(224, 100)} C{T(216, 70)} {T(176, 76)} {T(182, 104)} C{T(186, 122)} {T(210, 120)} {T(208, 104)}', 11),
            (f'M{T(206, 184)} C{T(232, 162)} {T(266, 152)} {T(272, 120)} C{T(278, 94)} {T(258, 80)} {T(244, 92)}', 8),
            (f'M{T(194, 184)} C{T(168, 166)} {T(144, 152)} {T(142, 124)} C{T(140, 104)} {T(158, 96)} {T(168, 106)}', 8)]
        out.append('<g id="plume" fill="none" stroke-linecap="round" stroke-linejoin="round">')
        for d, w in strands:
            out.append(f'<path d="{d}" stroke="{P["ochre"]}" stroke-width="{w * s:.1f}"/>')
            if detail:
                out.append(f'<path d="{d}" stroke="{P["ivory"]}" stroke-width="{w * 0.3 * s:.1f}" opacity=".85"/>')
        out.append('</g>')
    if ring:   # small round aperture, repeating the hole in the seed, at the heart of the main curl
        out.append(f'<circle id="aperture" cx="{cx + (196 - 200) * s:.1f}" cy="{cy + (100 - 270) * s:.1f}" r="{7 * s:.1f}" fill="{P["near_black"]}" stroke="{P["ivory"]}" stroke-width="{3 * s:.1f}"/>')
    return '\n'.join(out)


DEFS = f'''<defs>
<linearGradient id="ember" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{P['ember']}"/><stop offset=".55" stop-color="{P['brick']}"/><stop offset="1" stop-color="{P['brick_dark']}"/></linearGradient>
<radialGradient id="glow" cx=".68" cy=".25" r=".55"><stop offset="0" stop-color="{P['olive']}"/><stop offset=".7" stop-color="{P['umber']}"/><stop offset="1" stop-color="{P['near_black']}"/></radialGradient>
<linearGradient id="gilt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{P['ochre']}"/><stop offset=".5" stop-color="#f7d58a"/><stop offset="1" stop-color="{P['gold']}"/></linearGradient>
</defs>'''


def svg_doc(w, h, body, bg=None):
    bgr = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">\n{DEFS}\n{bgr}\n{body}\n</svg>\n'


def rays(cx, cy, r0, r1, n=13, a0=200, a1=340, w=5):
    import math
    out = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * i / (n - 1))
        x0, y0, x1, y1 = cx + r0 * math.cos(a), cy + r0 * math.sin(a), cx + r1 * math.cos(a), cy + r1 * math.sin(a)
        out.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="{P["ochre"]}" stroke-width="{w}" stroke-linecap="round"/>')
    return '\n'.join(out)


def face_svg():
    W, H = 628, 540
    body = f'''<rect width="{W}" height="{H}" fill="url(#glow)"/>
<text x="-34" y="520" font-family="Caladea" font-weight="700" font-size="660" fill="{P['brick']}" opacity=".92">C</text>
<path id="gold-arch" d="M30,214 C60,70 230,18 352,22 C470,26 580,70 612,128" fill="none" stroke="url(#gilt)" stroke-width="3.2"/>
<circle id="arch-aperture" cx="352" cy="22" r="7" fill="{P['near_black']}" stroke="{P['gold']}" stroke-width="2.4"/>
{rays(430, 150, 58, 96)}
<g transform="translate(0,0)">{seed(430, 152, s=0.46)}</g>
<rect x="262" y="198" width="356" height="5" fill="{P['brick']}"/>
<text x="440" y="285" text-anchor="middle" font-family="Caladea" font-weight="700" font-size="66" letter-spacing="1.5" fill="{P['paper_ivory']}">CINDERPIP</text>
<rect x="282" y="304" width="316" height="3" fill="{P['gold']}"/>
<text x="440" y="346" text-anchor="middle" font-family="Inter Display" font-weight="500" font-size="27" letter-spacing="6" fill="{P['ivory']}">HOUSE SPICE</text>
<rect x="262" y="372" width="356" height="5" fill="{P['brick']}"/>
<path id="sweep" d="M0,470 C150,420 330,500 470,452 C540,428 600,410 628,412 L628,436 C590,440 540,456 470,478 C330,524 150,452 0,500 Z" fill="{P['brick']}"/>
<path d="M0,500 C150,452 330,524 470,478 C540,456 590,440 628,436" fill="none" stroke="{P['gold']}" stroke-width="1.6" opacity=".8"/>'''
    return svg_doc(W, H, body), (W, H)


def mark_svg():
    W = H = 400
    return svg_doc(W, H, f'<g>{rays(200, 255, 112, 160, n=15, a0=195, a1=345, w=7)}</g>\n{seed(200, 262, s=0.95)}')


def mark_small_svg():
    W, H = 520, 300
    body = f'''<rect x="6" y="6" width="{W - 12}" height="{H - 12}" rx="26" fill="{P['near_black']}" stroke="{P['gold']}" stroke-width="5"/>
{seed(118, 186, s=0.62, gap=10, plume=True, ring=True, detail=False)}
<text x="338" y="168" text-anchor="middle" font-family="Caladea" font-weight="700" font-size="64" fill="{P['paper_ivory']}">CINDER</text>
<text x="338" y="232" text-anchor="middle" font-family="Caladea" font-weight="700" font-size="64" fill="{P['paper_ivory']}">PIP</text>
<rect x="232" y="186" width="212" height="4" fill="{P['brick']}"/>'''
    return svg_doc(W, H, body)


def render(svg_text, path, w, h, grain=0.0, trim=False):
    png = cairosvg.svg2png(bytestring=svg_text.encode(), output_width=w, output_height=h)
    im = Image.open(io.BytesIO(png)).convert('RGBA')
    if grain:   # rough printing grain, as on the master tin
        a = np.array(im).astype(np.float32)
        rng = np.random.default_rng(7)
        n = rng.normal(0, 1, a.shape[:2]).astype(np.float32)
        from PIL import ImageFilter
        nb = np.array(Image.fromarray(((n * 40) + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32) - 128
        a[..., :3] = (a[..., :3] * (1 + grain * nb[..., None] / 128)).clip(0, 255)
        im = Image.fromarray(a.astype(np.uint8))
    if trim:
        bb = im.getbbox(); im = im.crop((max(bb[0] - 4, 0), max(bb[1] - 4, 0), min(bb[2] + 4, im.width), min(bb[3] + 4, im.height)))
    im.save(path, optimize=True)
    return im.size


def main():
    t, m, p, master = load(JOB)
    d = outdir(JOB)
    base = {'source_reference': {'master': m, 'master_ref': 'codex/vendor-production@3fc7db0:' + m, 'sha256': sha(p)},
            'visible_name_replaced': 'The master\'s printed brand name was replaced with CINDERPIP (Astra, issue #1, 23:02). No master pixels are reused; the label is redrawn as vector art following the master\'s tin layout.',
            'vendor_name': 'Cinderpip', 'palette': PAL, 'palette_source': 'sampled from the master label (k-means); no separate palette-study file exists for this job',
            'tool': TOOLREL, 'archive': 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/_archive/studies__red-mill-counter-tin__source-name/'}
    fs, (W, H) = face_svg()
    open(os.path.join(d, 'face.svg'), 'w').write(fs)
    render(fs, os.path.join(d, 'face.png'), W * 2, H * 2, grain=0.10)
    prov(JOB, os.path.join(d, 'face.png'), m, p, 'vector rebuild of the tin front label (face.svg rendered at 2x with a light print grain); layout follows the master: cropped giant initial, gold arch, rayed emblem, name, small capitals, brick rules and foot sweep',
         extra=dict(base, face='tin wrap front, redrawn (CINDERPIP / HOUSE SPICE)', editable='face.svg', unwrap_reference={'cx': 693, 'R': 310, 'deg': 58, 'band': [462, 1002]}))
    ms = mark_svg(); open(os.path.join(d, 'mark.svg'), 'w').write(ms)
    render(ms, os.path.join(d, 'mark.png'), 1024, 1024, trim=True)
    prov(JOB, os.path.join(d, 'mark.png'), m, p, 'vector emblem (mark.svg): split ember-red seed with a round hole, curling spice plume and a small aperture ring repeating the hole, over ochre rays',
         extra=dict(base, editable='mark.svg'))
    ss = mark_small_svg(); open(os.path.join(d, 'mark-small.svg'), 'w').write(ss)
    render(ss, os.path.join(d, 'mark-small.png'), 520, 300)
    prov(JOB, os.path.join(d, 'mark-small.png'), m, p, 'small-label lockup (mark-small.svg): simplified seed and plume beside CINDER/PIP on a near-black badge, for one-facing shelf reads',
         extra=dict(base, editable='mark-small.svg'))
    for n in ('mark', 'mark-small', 'face'):
        jp = os.path.join(d, n + '.json'); j = json.load(open(jp)); j.pop('runtime', None); j.pop('runtime_note', None); j['crop_quad'] = None
        json.dump(j, open(jp, 'w'), indent=2, ensure_ascii=False)
    spec = {'name': 'cinderpip', 'source': {'board': 'food', 'job': JOB, 'proposed_use': 'Cinderpip',
            'notes': 'Astra, issue #1 23:02: CINDERPIP over HOUSE SPICE. Ivory serif capitals over spaced small capitals, as laid out on the tin.'},
            'badge': {'shape': 'rect', 'fill': P['near_black'], 'stroke': P['brick'], 'stroke_width': 4, 'rx': 8}, 'padding': 30,
            'lines': [{'text': 'Cinderpip', 'font': 'Caladea', 'weight': 700, 'size': 110, 'tracking': 0.03, 'case': 'upper', 'fill': P['paper_ivory']},
                      {'text': 'House spice', 'font': 'Inter Display', 'weight': 500, 'size': 36, 'tracking': 0.3, 'case': 'upper', 'fill': P['ivory'], 'gap': 12}]}
    typepng = lettering(JOB, spec)
    for n in ('type.json', 'type-outlined.json'):
        r = json.load(open(os.path.join(d, n))); r.update(master_ref='codex/vendor-production@3fc7db0:' + m, master_sha256=sha(p), tool=TOOLREL)
        json.dump(r, open(os.path.join(d, n), 'w'), indent=2, ensure_ascii=False)
    proof(JOB, p, os.path.join(d, 'face.png'), os.path.join(d, 'mark-small.png'), typepng)
    json.dump({'job_id': JOB, 'output': os.path.relpath(os.path.join(d, 'proof.jpg'), REPO), 'master_ref': 'codex/vendor-production@3fc7db0:' + m,
               'master_sha256': sha(p), 'tool': 'tools/face_proof.py', 'mark_shown': 'mark-small.png', 'status': 'ready', 'worker': 'N7-D', 'driver': TOOLREL},
              open(os.path.join(d, 'proof.json'), 'w'), indent=2)
    # carrier: tin wrap (same dims as before) + lid
    out = FB.build(JOB, 'label', ['--w', 251, '--h', 70, '--dia', 80], span_deg=116,
                   copy='Cinderpip house spice from the burger counter. Twist the knob and shake over the tray.',
                   size_line='Provisional size: tin 80 mm across, wrap 70 mm tall (game mm)', ink=P['ivory'], paper=P['near_black'])
    lid(out, m, p)
    FB.game(JOB, ['face', 'mark', 'mark-small'])


def lid(out, m, p):
    D = 80.0; b = 3
    dl = {'template': 'lid', 'params': {'D': D}, 'units': 'mm', 'coords': 'SVG user units = mm, origin top-left, y down',
          'viewBox': [-15.0, -15.0, D + 30, D + 30], 'bleed': b, 'safe': 4,
          'panels': [{'name': 'top', 'label': 'LID', 'face': 'top', 'rot': 0, 'rect': [0.0, 0.0, D, D],
                      'bleed_rect': [-b, -b, D + 2 * b, D + 2 * b], 'safe_rect': [4.0, 4.0, D - 8, D - 8]}],
          'windows': [], 'glue': [], 'hang': [], 'guides': [{'name': 'lid_circle', 'bbox': [0, 0, D, D]}],
          'notes': ['Round lid insert, 80 mm across (provisional). The square panel holds the circle; corners are trimmed by the round cut.'],
          'tool': 'tools/workers/n7-d/cinderpip.py (lid)'}
    json.dump(dl, open(os.path.join(out, 'lid-dieline.json'), 'w'), indent=1)
    s = 80 / 400
    art = (f'<circle cx="40" cy="40" r="{40 + b}" fill="{P["near_black"]}"/>'
           f'<circle cx="40" cy="40" r="36.5" fill="none" stroke="url(#gilt)" stroke-width="0.7"/>'
           f'<g transform="translate(4,-10) scale({s * 0.9})">{rays(200, 250, 90, 140, n=15, a0=195, a1=345, w=6)}{seed(200, 262, s=0.8)}</g>'
           f'<circle cx="40" cy="6.5" r="1.8" fill="{P["near_black"]}" stroke="{P["gold"]}" stroke-width="0.5"/>'
           f'<text x="40" y="69" text-anchor="middle" font-family="Caladea" font-weight="700" font-size="6.4" letter-spacing=".3" fill="{P["paper_ivory"]}">CINDERPIP</text>')
    cut = f'<circle cx="40" cy="40" r="40" fill="none" stroke="#e4002b" stroke-width="0.5"/><circle cx="40" cy="40" r="{40 + b}" fill="none" stroke="#00aeef" stroke-width="0.25"/>'
    vb = '-15 -15 110 110'
    svg = (f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="110mm" height="110mm" viewBox="{vb}">\n'
           f'<title>Cinderpip lid · provisional 80 mm · game mm</title>\n{DEFS}\n<rect x="-15" y="-15" width="110" height="110" fill="#ffffff"/>\n'
           f'<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art">{art}</g>\n<g id="dieline-layers"><g inkscape:groupmode="layer" inkscape:label="cut" id="layer-cut">{cut}</g></g>\n</svg>\n')
    open(os.path.join(out, 'lid.svg'), 'w').write(svg)
    cairosvg.svg2png(bytestring=svg.encode(), write_to=os.path.join(out, 'lid.png'), output_width=330, output_height=330)
    import re
    artonly = re.sub(r'<g id="dieline-layers">.*</g>', '', svg, flags=re.S)
    tmp = os.path.join(SCR, 'cinderpip-lid-art.png')
    cairosvg.svg2png(bytestring=artonly.encode(), write_to=tmp, output_width=660, output_height=660)
    run(TOOLS + '/flat_to_texture.py', os.path.join(out, 'lid-dieline.json'), '--art', tmp, '-o', os.path.join(out, 'lid-atlas.png'), '--max', '1024', '--status', 'ready')
    aj = os.path.join(out, 'lid-atlas.json'); a = json.load(open(aj))
    rel = lambda x: os.path.relpath(x, REPO)
    a['sources'] = [s_ if 'lid-dieline' in s_['path'] else {'path': rel(os.path.join(out, 'lid.svg')), 'commit': None, 'sha256': sha(os.path.join(out, 'lid.svg')),
                    'note': 'art layer of lid.svg rendered at 6 px/mm'} for s_ in a['sources']]
    a['sources'] = [dict(s_, path=rel(os.path.join(REPO, s_['path'])) if not s_['path'].startswith('art-source/') and os.path.isabs(s_['path']) else s_['path']) for s_ in a['sources']]
    a['tool']['argv'] = [rel(x) if x.startswith(REPO) else (rel(os.path.join(out, 'lid.svg')) if x == tmp else x) for x in a['tool']['argv']]
    a['tool']['note'] = 'run by tools/workers/n7-d/cinderpip.py; --art was a temporary 6 px/mm render of the lid.svg art layer'
    json.dump(a, open(aj, 'w'), indent=2, ensure_ascii=False)
    fj = os.path.join(out, 'flat.json'); f = json.load(open(fj))
    f['lid'] = {'svg': rel(os.path.join(out, 'lid.svg')), 'png': rel(os.path.join(out, 'lid.png')) + ' (3 px/mm)', 'atlas': rel(os.path.join(out, 'lid-atlas.png')),
                'dieline': rel(os.path.join(out, 'lid-dieline.json')), 'size': 'provisional 80 mm round lid (game mm)'}
    f['vendor_name'] = 'Cinderpip'; f['visible_name_replaced'] = True
    f['tool'] = {'script': TOOLREL, 'uses': ['tools/workers/n7-d/flatbuild.py', 'tools/dieline.py', 'tools/flat_to_texture.py']}
    json.dump(f, open(fj, 'w'), indent=2, ensure_ascii=False)
    md = os.path.join(out, 'dimensions.md')
    open(md, 'a').write('- Lid: round, 80 mm across (provisional), `lid.svg` / `lid.png` / `lid-atlas.png`\n- Name: Cinderpip (Astra, issue #1, 23:02). The earlier source-name edition is archived in `../_archive/studies__red-mill-counter-tin__source-name/`.\n')


if __name__ == '__main__':
    main()

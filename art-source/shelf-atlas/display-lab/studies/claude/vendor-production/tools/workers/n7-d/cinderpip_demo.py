#!/usr/bin/env python3
"""Cinderpip twist-demo cuts for Sprout Riot (Astra, issue #1, 00:00).

  front-225x113   front art area 225 x 113 mm: emblem beside CINDERPIP / HOUSE SPICE
  control-354x73  control strip 354 x 73 mm: mark and name, no price

Built from the same vector parts as cinderpip.py (seed emblem, rays, gilt arch, palette). The full tin art,
faces and flats are left untouched. Each cut gets an editable SVG in mm, a 4 px/mm PNG, 1024 and 512 WebPs
(long edge, lossy q92 method 4, matching derivatives/game/CONVENTIONS.md) and a JSON record.

Regenerate (from anywhere):
  VP_MASTERS=<checkout of codex/vendor-production> VP_QUEUE=<queue.json> python tools/workers/n7-d/cinderpip_demo.py
"""
import io, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import REPO, VP, COMMIT, load, sha
from cinderpip import seed, rays, DEFS, PAL as P, JOB, TOOLREL as FULLTOOL
import cairosvg
from PIL import Image, ImageFont

TOOLREL = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/n7-d/cinderpip_demo.py'
OUT = os.path.join(VP, 'derivatives/faces/studies__red-mill-counter-tin/demo')
PXMM = 4
FONT_NAME = '/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf'
FONT_LINE = '/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf'


def fit_size(text, font, width_mm, max_mm, tracking=0.0):
    """Font size (mm) so the text set in `font` spans width_mm, capped at max_mm."""
    f = ImageFont.truetype(font, 1000)
    w = f.getlength(text) / 1000 + tracking * (len(text) - 1)
    return min(max_mm, width_mm / w)


def emblem(cx, cy, h):
    """Seed + plume + rays scaled so the emblem is about h mm tall (seed units are 400 tall)."""
    s = h / 300
    return f'<g>{rays(cx, cy - 10 * s, 112 * s, 160 * s, n=15, a0=195, a1=345, w=7 * s)}{seed(cx, cy, s=0.95 * s)}</g>'


def doc(W, H, body):
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">\n'
            f'<title>Cinderpip twist demo · {W} × {H} mm · Sprout Riot</title>\n{DEFS}\n{body}\n</svg>\n')


def front(W=225, H=113):
    eh = 92
    ex, ey = 52, 66
    nx0, nx1 = 104, W - 10
    ns = fit_size('CINDERPIP', FONT_NAME, nx1 - nx0, 26)
    ls = fit_size('HOUSE SPICE', FONT_LINE, (nx1 - nx0) * 0.78, 9, tracking=0.0) * 0.9
    cxn = (nx0 + nx1) / 2
    body = f'''<rect width="{W}" height="{H}" fill="url(#glow)"/>
<path id="gold-arch" d="M6,{H * 0.62:.1f} C18,{H * 0.12:.1f} 70,4 {W * 0.5:.1f},4 C{W * 0.75:.1f},4 {W - 14},{H * 0.18:.1f} {W - 4},{H * 0.42:.1f}" fill="none" stroke="url(#gilt)" stroke-width="0.9"/>
<circle id="arch-aperture" cx="{W * 0.5:.1f}" cy="4" r="2.1" fill="{P['near_black']}" stroke="{P['gold']}" stroke-width="0.7"/>
{emblem(ex, ey, eh)}
<rect x="{nx0}" y="{H * 0.33:.1f}" width="{nx1 - nx0}" height="1.6" fill="{P['brick']}"/>
<text x="{cxn:.1f}" y="{H * 0.33 + 3 + ns * 0.72:.1f}" text-anchor="middle" font-family="Caladea" font-weight="700" font-size="{ns:.2f}" fill="{P['paper_ivory']}">CINDERPIP</text>
<rect x="{nx0 + 8}" y="{H * 0.33 + 6 + ns * 0.72:.1f}" width="{nx1 - nx0 - 16}" height="0.9" fill="{P['gold']}"/>
<text x="{cxn:.1f}" y="{H * 0.33 + 9 + ns * 0.72 + ls:.1f}" text-anchor="middle" font-family="Inter Display" font-weight="500" font-size="{ls:.2f}" letter-spacing="{ls * 0.18:.2f}" fill="{P['ivory']}">HOUSE SPICE</text>
<rect x="{nx0}" y="{H * 0.33 + 13 + ns * 0.72 + ls:.1f}" width="{nx1 - nx0}" height="1.6" fill="{P['brick']}"/>
<path id="sweep" d="M0,{H - 9} C{W * 0.25:.1f},{H - 16} {W * 0.55:.1f},{H - 3} {W},{H - 12} L{W},{H} L0,{H} Z" fill="{P['brick']}"/>'''
    return doc(W, H, body), {'emblem_box_mm': [ex - eh / 2, ey - eh * 0.62, eh, eh], 'name_font_mm': round(ns, 2), 'line_font_mm': round(ls, 2)}


def control(W=354, H=73):
    eh = 64
    ex, ey = 40, 44
    nx0, nx1 = 78, W - 14
    ns = fit_size('CINDERPIP', FONT_NAME, (nx1 - nx0) * 0.98, 38)
    ls = 8.5
    cxn = (nx0 + nx1) / 2
    body = f'''<rect width="{W}" height="{H}" fill="{P['near_black']}"/>
<rect x="1.5" y="1.5" width="{W - 3}" height="{H - 3}" rx="5" fill="none" stroke="url(#gilt)" stroke-width="0.9"/>
{emblem(ex, ey, eh)}
<text x="{cxn:.1f}" y="{8 + ns * 0.72:.1f}" text-anchor="middle" font-family="Caladea" font-weight="700" font-size="{ns:.2f}" fill="{P['paper_ivory']}">CINDERPIP</text>
<rect x="{nx0 + 10}" y="{11 + ns * 0.72:.1f}" width="{nx1 - nx0 - 20}" height="1.2" fill="{P['brick']}"/>
<text x="{cxn:.1f}" y="{14 + ns * 0.72 + ls * 0.75:.1f}" text-anchor="middle" font-family="Inter Display" font-weight="500" font-size="{ls}" letter-spacing="{ls * 0.25:.2f}" fill="{P['ivory']}">HOUSE SPICE</text>'''
    return doc(W, H, body), {'emblem_box_mm': [ex - eh / 2, ey - eh * 0.62, eh, eh], 'name_font_mm': round(ns, 2), 'line_font_mm': ls}


def main():
    t, m, p, _ = load(JOB)
    os.makedirs(OUT, exist_ok=True)
    rel = lambda x: os.path.relpath(x, REPO)
    for name, (svg, info), (W, H), role in (
            ('front-225x113', front(), (225, 113), 'front art area of the Sprout Riot twist demo: emblem beside CINDERPIP / HOUSE SPICE'),
            ('control-354x73', control(), (354, 73), 'control strip below the demo: mark and name, no price')):
        sp = os.path.join(OUT, name + '.svg'); open(sp, 'w').write(svg)
        pp = os.path.join(OUT, name + '.png')
        cairosvg.svg2png(bytestring=svg.encode(), write_to=pp, output_width=W * PXMM, output_height=H * PXMM)
        im = Image.open(pp).convert('RGB')
        webps = {}
        for edge in (1024, 512):
            k = edge / max(im.size)
            w = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            wp = os.path.join(OUT, f'{name}-{edge}.webp'); w.save(wp, 'WEBP', quality=92, method=4)
            webps[str(edge)] = {'path': rel(wp), 'px': list(w.size), 'sha256': sha(wp)}
        rec = {'job_id': JOB, 'vendor_name': 'Cinderpip', 'cut': name, 'role': role, 'status': 'ready', 'worker': 'N7-D',
               'size_mm': [W, H], 'units': 'mm (SVG viewBox = mm)', 'px_per_mm': PXMM,
               'outputs': {'svg': {'path': rel(sp), 'sha256': sha(sp)}, 'png': {'path': rel(pp), 'px': list(im.size), 'sha256': sha(pp)}, 'webp': webps},
               'layout': info, 'price': None,
               'request': 'Astra, issue #1, 00:00: Cinderpip is a free twist demo in Sprout Riot; front art area 225 x 113 mm, control 354 x 73 mm, no price.',
               'source_reference': {'master': m, 'master_ref': 'codex/vendor-production@3fc7db0:' + m, 'sha256': sha(p),
                                    'note': 'vector art from the Cinderpip parts in tools/workers/n7-d/cinderpip.py; no master pixels reused; the master\'s printed name is not shown'},
               'full_art': rel(os.path.join(VP, 'derivatives/faces/studies__red-mill-counter-tin/face.svg')) + ' (630 mm tin layout, unchanged)',
               'palette': P, 'fonts': {'name': 'Caladea Bold (SIL OFL 1.1)', 'line': 'Inter Display Medium (SIL OFL 1.1)'},
               'webp_encoding': 'Pillow WebP lossy q92 method 4, long edge 1024 and 512 (derivatives/game/CONVENTIONS.md)',
               'regenerate': 'VP_MASTERS=<checkout of codex/vendor-production @ 3fc7db0> VP_QUEUE=<vendor queue JSON> python ' + TOOLREL,
               'tool': {'script': TOOLREL, 'parts_from': FULLTOOL}, 'master_commit': COMMIT, 'runtime_wired': False}
        json.dump(rec, open(os.path.join(OUT, name + '.json'), 'w'), indent=2, ensure_ascii=False)
        print(name, im.size)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Zoomchews mark v2 (Astra, issue #1 23:02): teeth as a varied rhythm of translucent wedges with a single
spiral gap, on a straight lime rail (no smile curve), above the existing ZOOMCHEWS wordmark (type-outlined.svg).

usage: python tools/workers/zoomchews/mark_v2.py          (from anywhere in the repo; no arguments)
writes derivatives/faces/retail__zoomchews-nectar/: mark.svg, mark.png (1200 px wide), mark.json,
       mark-small.svg, mark-small.png (256 px high, on a violet plate), mark-small.json
The master is never read or changed; the palette was sampled from it once and is fixed below.
"""
import hashlib, io, json, math, os, re, subprocess
from pathlib import Path
import cairosvg
from PIL import Image

HERE = Path(__file__).resolve().parent
VP = HERE.parents[2]
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip())
JOB = 'retail/zoomchews-nectar'
D = VP / 'derivatives/faces/retail__zoomchews-nectar'
rel = lambda p: str(Path(p).resolve().relative_to(REPO))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

# palette sampled from the master (lime jaw rim, aqua gear resin, pink and blue spiral, violet base, white letters)
LIME, LIME_D = '#c6ee1c', '#8fb312'
AQUA = '#4fd8c6'
PINK, BLUE = '#ff4f9e', '#38a9ec'
VIOLET, VIOLET_D = '#5c22b4', '#36106e'
WHITE = '#f7f3ff'

# varied wedge rhythm (width, depth) left to right; None is the single spiral gap
RHYTHM = [(64, 118), (42, 78), (86, 142), (54, 96), (38, 64), None, (72, 128), (46, 84), (94, 150), (58, 102), (40, 70)]
W0, X0, RAIL_Y, RAIL_H = 1000, 40, 40, 54


def spiral_path(cx, cy, r, turns=3.2, n=240):
    pts = []
    for i in range(n + 1):
        t = i / n; a = t * turns * 2 * math.pi; rr = r * t
        pts.append(f'{cx + rr * math.cos(a):.2f},{cy + rr * math.sin(a):.2f}')
    return 'M' + ' L'.join(pts)


def emblem():
    total = sum(w for w in (x[0] if x else 120 for x in RHYTHM)) + 8 * (len(RHYTHM) - 1)
    x = X0 + (W0 - 2 * X0 - total) / 2
    g = [f'<rect x="{X0}" y="{RAIL_Y}" width="{W0 - 2 * X0}" height="{RAIL_H}" rx="{RAIL_H / 2}" fill="{LIME}"/>',
         f'<rect x="{X0 + 14}" y="{RAIL_Y + RAIL_H - 12}" width="{W0 - 2 * X0 - 28}" height="8" rx="4" fill="{LIME_D}"/>']
    top = RAIL_Y + RAIL_H - 4
    for k, item in enumerate(RHYTHM):
        if item is None:                                     # the single spiral gap
            cx, r = x + 60, 52; cy = top + 64
            g.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="{WHITE}"/>')
            g.append(f'<path d="{spiral_path(cx, cy, r - 6)}" fill="none" stroke="{PINK}" stroke-width="11" stroke-linecap="round"/>')
            g.append(f'<path d="{spiral_path(cx, cy, r - 6, turns=3.2)}" transform="rotate(180 {cx:.1f} {cy:.1f})" fill="none" stroke="{BLUE}" stroke-width="7" stroke-linecap="round"/>')
            g.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="none" stroke="{VIOLET}" stroke-width="5"/>')
            x += 120 + 8; continue
        w, h = item
        tip = x + w * (0.42 if k % 2 else 0.58)               # slightly off-centre tips vary the rhythm
        pts = f'{x:.1f},{top} {x + w:.1f},{top} {tip:.1f},{top + h}'
        g.append(f'<polygon points="{pts}" fill="{AQUA}" fill-opacity="0.62" stroke="{WHITE}" stroke-opacity="0.9" stroke-width="3" stroke-linejoin="round"/>')
        g.append(f'<polygon points="{x + w * 0.18:.1f},{top + 6} {x + w * 0.36:.1f},{top + 6} {tip - w * 0.06:.1f},{top + h * 0.62:.1f}" fill="{WHITE}" fill-opacity="0.55"/>')
        x += w + 8
    return '\n'.join(g), top + 160


def wordmark():
    s = (D / 'type-outlined.svg').read_text()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    inner = s[s.index('>', s.index('<svg')) + 1: s.rindex('</svg>')]
    inner = re.sub(r'<metadata>.*?</metadata>', '', inner, flags=re.S)
    return inner, vb


def build_svg(small=False):
    em, em_h = emblem()
    inner, vb = wordmark()
    ww = W0 - 2 * X0; sc = ww / vb[2]; wh = vb[3] * sc
    H = em_h + wh + 30
    bg = f'<rect x="0" y="0" width="{W0}" height="{H:.1f}" rx="48" fill="{VIOLET_D}"/>' if small else ''
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {W0} {H:.1f}" width="{W0}" height="{H:.1f}">\n'
           f'<title>Zoomchews mark v2: varied translucent wedges, one spiral gap, wordmark</title>\n{bg}\n'
           f'<g id="emblem">\n{em}\n</g>\n'
           f'<svg id="wordmark" x="{X0}" y="{em_h:.1f}" width="{ww}" height="{wh:.1f}" viewBox="{" ".join(f"{v:g}" for v in vb)}">{inner}</svg>\n</svg>\n')
    return svg, (W0, H)


def render(svg_path, png_path, **kw):
    Image.open(io.BytesIO(cairosvg.svg2png(url=str(svg_path), **kw))).convert('RGBA').save(png_path, optimize=True)


def main():
    face = json.load(open(D / 'face.json'))
    base = {k: face[k] for k in ('job_id', 'master', 'master_path', 'master_commit', 'master_branch', 'master_sha256', 'master_size', 'placement') if k in face}
    cmd = f'python {rel(__file__)}'
    for small, stem, kw in ((False, 'mark', dict(output_width=1200)), (True, 'mark-small', dict(output_height=256))):
        svg, size = build_svg(small)
        (D / f'{stem}.svg').write_text(svg)
        render(D / f'{stem}.svg', D / f'{stem}.png', **kw)
        im = Image.open(D / f'{stem}.png')
        rec = dict(base, output=rel(D / f'{stem}.png'), output_size=list(im.size), alpha=True, svg=rel(D / f'{stem}.svg'),
                   version='v2', supersedes=f'derivatives/faces/_archive/retail__zoomchews-nectar__v1/{stem}.png',
                   method=('vector mark: a straight lime rail with a varied rhythm of translucent aqua wedges and a single pink and blue spiral gap '
                           '(no smile curve, no human teeth), above the ZOOMCHEWS wordmark from type-outlined.svg'
                           + ('; compact one-facing lockup on a deep violet plate' if small else '')),
                   direction='Astra, issue #1 2026-12-17 23:02: Zoomchews can have teeth, use a varied rhythm of translucent wedges with a single spiral gap and avoid a human smile.',
                   palette=dict(lime=LIME, aqua=AQUA, pink=PINK, blue=BLUE, violet=VIOLET, white=WHITE),
                   sources=[{'path': rel(D / 'type-outlined.svg'), 'sha256': sha(D / 'type-outlined.svg')}],
                   status='ready', worker='claude', tool=rel(__file__), regenerate=cmd)
        (D / f'{stem}.json').write_text(json.dumps(rec, indent=1, ensure_ascii=False) + '\n')
        print(stem, im.size)


if __name__ == '__main__':
    main()

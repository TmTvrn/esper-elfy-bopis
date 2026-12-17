#!/usr/bin/env python3
"""Solweft production trim (Astra, issue #1 23:49: "use six cords, grouped 1+2+3, preserve the master").

usage: python tools/workers/solweft/trim.py      (no arguments; needs VP_MASTERS and VP_QUEUE for the tag rebuild)

Writes derivatives/faces/retail__solbird-grove/:
  trim.svg / trim.png / trim.json              the throw's cord fan redrawn as vector: six cream cords from one
                                               stem, fanned in three groups of 1, 2 and 3, on the rust knit colour
  trim-strip.svg / trim-strip.png / trim-strip.json   the same six cords as a straight trim strip (1+2+3 across its height)
Then rebuilds the swing tag derivatives/flats/n7/retail__solbird-grove/ with tools/workers/n7-d/flatbuild.py,
which links trim-strip.svg along the bottom of the front panel. The master and face PNGs are not touched.
"""
import hashlib, io, json, math, os, subprocess, sys
from pathlib import Path
import cairosvg
from PIL import Image

HERE = Path(__file__).resolve().parent
VP = HERE.parents[2]
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip())
JOB = 'retail/solbird-grove'
D = VP / 'derivatives/faces/retail__solbird-grove'
rel = lambda p: str(Path(p).resolve().relative_to(REPO))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
RUST, RUST_D, CREAM, CREAM_D = '#8a3a22', '#6b2a17', '#efe0c2', '#c9b48f'   # from the master (tag paper #8a3a22, cord cream)
GROUPS = (1, 2, 3)


def cord(d, w):
    """A twisted cord: dark edge, cream body, short diagonal twist marks."""
    return (f'<path d="{d}" fill="none" stroke="{CREAM_D}" stroke-width="{w * 1.25:.2f}" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="{CREAM}" stroke-width="{w:.2f}" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="{CREAM_D}" stroke-width="{w * 0.5:.2f}" stroke-dasharray="{w * 0.35:.2f} {w * 0.9:.2f}" stroke-linecap="butt" opacity="0.55"/>')


def fan_svg():
    W, H = 120.0, 96.0
    stem = (24.0, 92.0)
    # tip angles (deg from vertical, clockwise) per group, with wider gaps between groups than inside them
    angles, a, inner, between = [], 2.0, 4.2, 24.0
    for gi, n in enumerate(GROUPS):
        for k in range(n):
            angles.append(a); a += inner
        a += between - inner
    cords = []
    for i, ang in enumerate(angles):
        r = 66
        tx = stem[0] + r * math.sin(math.radians(ang)) * 1.25
        ty = stem[1] - 18 - r * math.cos(math.radians(ang))
        c1 = (stem[0] + 2, stem[1] - 30)
        c2 = (stem[0] + (tx - stem[0]) * 0.35, ty + 8)
        sx = stem[0] - 1.6 + i * 0.64
        cords.append(cord(f'M{sx:.2f},{stem[1]:.2f} C{c1[0]:.2f},{c1[1]:.2f} {c2[0]:.2f},{c2[1]:.2f} {tx:.2f},{ty:.2f}', 2.6))
    body = (f'<rect width="{W}" height="{H}" fill="{RUST}"/>'
            + ''.join(f'<line x1="{x:.1f}" y1="0" x2="{x:.1f}" y2="{H}" stroke="{RUST_D}" stroke-width="0.35" opacity="0.45"/>' for x in [i * 1.6 for i in range(int(W / 1.6) + 1)])
            + ''.join(cords))
    return W, H, body, angles


def strip_svg():
    W, H = 120.0, 7.2
    w, inner, between, y = 0.6, 0.82, 2.3, 0.75
    ys = []
    for n in GROUPS:
        for k in range(n):
            ys.append(y); y += inner
        y += between - inner
    s = H / (ys[-1] + 0.75)
    ys = [v * s for v in ys]
    body = f'<rect width="{W}" height="{H}" fill="{RUST}"/>' + ''.join(cord(f'M0.6,{v:.3f} L{W - 0.6},{v:.3f}', w * s) for v in ys)
    return W, H, body, ys


def write(stem, W, H, body, title, extra):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">\n<title>{title}</title>\n'
           f'<g id="trim">{body}</g>\n</svg>\n')
    p = D / f'{stem}.svg'; p.write_text(svg)
    ppm = 12
    Image.open(io.BytesIO(cairosvg.svg2png(url=str(p), output_width=round(W * ppm), output_height=round(H * ppm)))).convert('RGBA').save(D / f'{stem}.png', optimize=True)
    face = json.load(open(D / 'face.json'))
    rec = {k: face[k] for k in ('job_id', 'master', 'master_path', 'master_commit', 'master_branch', 'master_sha256', 'master_size') if k in face}
    rec.update(output=rel(D / f'{stem}.png'), svg=rel(p), output_size=list(Image.open(D / f'{stem}.png').size), px_per_mm=ppm, size_mm=[W, H],
               kind='production trim (vector)', cords=6, grouping='1+2+3', colours={'knit': RUST, 'cord': CREAM, 'cord_shadow': CREAM_D},
               direction='Astra, issue #1 2026-12-17 23:49: For the Solweft production trim use six cords, grouped 1+2+3, preserve the master.',
               note='The master (seven tassels at the hem) is preserved unchanged; this is the production drawing for the trim.',
               status='ready', worker='claude', tool=rel(__file__), regenerate=f'python {rel(__file__)}', **extra)
    (D / f'{stem}.json').write_text(json.dumps(rec, indent=1, ensure_ascii=False) + '\n')
    return D / f'{stem}.png'


def main():
    W, H, body, ang = fan_svg()
    print(write('trim', W, H, body, 'Solweft production trim: six cords fanned 1+2+3', {'fan_angles_deg': [round(a, 1) for a in ang]}))
    W, H, body, ys = strip_svg()
    print(write('trim-strip', W, H, body, 'Solweft trim strip: six cords 1+2+3', {'cord_y_mm': [round(v, 3) for v in ys]}))
    # rebuild the swing tag with the strip on the front (config in tools/workers/n7-d/jobs.py)
    sys.path.insert(0, str(VP / 'tools/workers/n7-d'))
    import jobs as NJ, flatbuild as FB
    f = NJ.J[JOB]['flat']
    out = FB.build(JOB, f['template'], f['args'], copy=f['copy'], size_line=f['size_line'], ink=f.get('ink'), face=f.get('face'), paper=f.get('paper'), extras=f.get('extras'))
    fj = Path(out) / 'flat.json'; d = json.load(open(fj))
    d['trim'] = {'svg': rel(D / 'trim-strip.svg'), 'sha256': sha(D / 'trim-strip.svg'), 'panel': 'front', 'rect_mm': f['extras'][0]['rect'], 'grouping': '1+2+3'}
    d['regenerate'] = f'python {rel(__file__)}'
    fj.write_text(json.dumps(d, indent=2, ensure_ascii=False) + '\n')
    aj = Path(out) / 'atlas.json'; a = json.load(open(aj)); a['regenerate'] = f'python {rel(__file__)}'; aj.write_text(json.dumps(a, indent=1) + '\n')
    print(out)


if __name__ == '__main__':
    main()

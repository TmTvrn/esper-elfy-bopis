#!/usr/bin/env python3
"""Turn flat package art on a dieline into a power-of-two box atlas with UV rects.

Usage
  flat_to_texture.py DIELINE.json (--art flat.png|flat.svg | --panel-art DIR | --placeholder)
                     -o atlas.png [--max 2048] [--gutter 8] [--px-per-mm N] [--atlas-px-per-mm N]
                     [--status practice|ready]

Inputs
  DIELINE.json  written by tools/dieline.py (panel rects in mm, y down, art rotation).
  --art         one raster (or SVG, via cairosvg) covering the dieline's whole viewBox.
                Any size: it is mapped to the viewBox, so keep the viewBox aspect.
  --panel-art   a folder of <face>.png (front.png, back.png, ...) drawn upright; each is
                fitted to its face without cropping (letterboxed with edge colour).
  --placeholder solid colour per panel plus its label, rendered at 4 px/mm (or
                --px-per-mm). The placeholder flat is saved as <atlas>-flat.png.

Die-cut windows are cleared to alpha 0 on the flat, so the atlas keeps the hole and a
material with alphaTest can show the figure inside.

Output
  atlas.png   RGBA, power-of-two width and height (not necessarily square), one region
              per box face (front, back, left, right, top, bottom; faces the dieline lacks
              are skipped), every face at the same px/mm, each padded by --gutter px of
              edge extension against mip bleeding.
  atlas.json  per face: rect_px, size_mm, uv [u0, v0, u1, v1] with v DOWN from the top
              (glTF / three.js with flipY=false) and uv_gl with v UP (OpenGL, flipY=true),
              plus the three.js BoxGeometry group index (+x right, -x left, +y top,
              -y bottom, +z front, -z back), px_per_mm, texel budget and provenance.

Each face crop is turned upright by undoing the panel's "rot", so u runs left to right
and v top to bottom as seen from outside with the front toward the viewer (top seen
from above with the front edge at the bottom; bottom seen from below, front edge up).
Needs Pillow and numpy; cairosvg only for SVG art.
"""
import argparse
import hashlib
import io
import json
import math
import os
import subprocess
import sys
from datetime import datetime, timezone

import numpy as np
from PIL import Image, ImageDraw, ImageFont

TOOL = 'tools/flat_to_texture.py'
FACES = ['right', 'left', 'top', 'bottom', 'front', 'back']   # three.js BoxGeometry material order
COLOURS = {'front': (214, 72, 92), 'back': (70, 110, 180), 'left': (90, 160, 110), 'right': (230, 170, 60),
           'top': (150, 100, 190), 'bottom': (80, 170, 180)}


def font(px):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf',
              '/System/Library/Fonts/Supplemental/Arial Bold.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, max(8, int(px)))
    return ImageFont.load_default()


def to_px(rect, vb, s):
    x, y, w, h = rect
    return (x - vb[0]) * s, (y - vb[1]) * s, w * s, h * s


def placeholder_flat(dl, s):
    vb = dl['viewBox']
    im = Image.new('RGBA', (round(vb[2] * s), round(vb[3] * s)), (255, 255, 255, 255))
    dr = ImageDraw.Draw(im)
    for p in dl['panels']:
        x, y, w, h = to_px(p['rect'], vb, s)
        c = COLOURS.get(p['face'], (200, 190, 170))
        dr.rectangle([x, y, x + w, y + h], fill=c + (255,))
        # Label drawn upright then turned by the panel's rot, like real art would be.
        tw, th = max(1, round(w if p['rot'] % 180 == 0 else h)), max(1, round(h if p['rot'] % 180 == 0 else w))
        lab = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lab)
        f = font(min(tw / max(4, len(p["label"])) * 1.1, th * 0.35))
        ld.text((tw / 2, th / 2), p['label'], font=f, fill=(255, 255, 255, 255), anchor='mm')
        ld.rectangle([2, 2, tw - 3, th - 3], outline=(255, 255, 255, 160), width=max(1, round(s)))
        ld.polygon([(tw / 2 - th * .06, 4), (tw / 2 + th * .06, 4), (tw / 2, 4 + th * .08)], fill=(255, 255, 255, 220))  # "up" mark
        lab = lab.rotate(-p['rot'], expand=True)
        im.alpha_composite(lab, (round(x), round(y)))
    return im


def load_art(path, dl, s):
    vb = dl['viewBox']
    if path.lower().endswith('.svg'):
        import cairosvg
        im = Image.open(io.BytesIO(cairosvg.svg2png(url=path, output_width=round(vb[2] * s), output_height=round(vb[3] * s))))
    else:
        im = Image.open(path)
    im = im.convert('RGBA')
    s_art = im.width / vb[2]
    if abs(im.height / vb[3] - s_art) / s_art > 0.02:
        sys.exit(f'art aspect {im.width}x{im.height} does not match the viewBox {vb[2]:.1f}x{vb[3]:.1f} mm')
    return im, s_art


def clear_windows(im, dl, s):
    vb = dl['viewBox']
    mask = Image.new('L', im.size, 255)
    dr = ImageDraw.Draw(mask)
    for w in dl.get('windows', []):
        if w['kind'] == 'die-cut':
            dr.polygon([((x - vb[0]) * s, (y - vb[1]) * s) for x, y in w['points']], fill=0)
    a = np.minimum(np.array(im.getchannel('A')), np.array(mask))
    im.putalpha(Image.fromarray(a))
    return im


def face_crops(dl, flat, s):
    """Upright crops per face, merging split faces (a label's two BACK halves)."""
    vb = dl['viewBox']
    out = {}
    for p in dl['panels']:
        if p['face'] not in COLOURS:
            continue
        x, y, w, h = to_px(p['rect'], vb, s)
        crop = flat.crop((round(x), round(y), round(x + w), round(y + h))).rotate(p['rot'], expand=True)
        mm = (p['rect'][2], p['rect'][3]) if p['rot'] % 180 == 0 else (p['rect'][3], p['rect'][2])
        if p['face'] in out:   # wrap seam: the later half sits to the left of the earlier one
            prev, pmm = out[p['face']]
            both = Image.new('RGBA', (prev.width + crop.width, max(prev.height, crop.height)))
            both.paste(crop, (0, 0)); both.paste(prev, (crop.width, 0))
            out[p['face']] = (both, (pmm[0] + mm[0], max(pmm[1], mm[1])))
        else:
            out[p['face']] = (crop, mm)
    return out


def fit_panel_art(folder, dl):
    out = {}
    for p in dl['panels']:
        f = os.path.join(folder, p['face'] + '.png') if p['face'] else None
        if not f or not os.path.exists(f) or p['face'] in out:
            continue
        mm = (p['rect'][2], p['rect'][3]) if p['rot'] % 180 == 0 else (p['rect'][3], p['rect'][2])
        out[p['face']] = (Image.open(f).convert('RGBA'), mm, f)
    return out


def pack(sizes, W, gutter):
    """Shelf packing of (name, w, h) into width W. Returns placements and used height."""
    x = y = shelf = 0
    place = {}
    for name, w, h in sorted(sizes, key=lambda t: -t[2]):
        w2, h2 = w + 2 * gutter, h + 2 * gutter
        if w2 > W:
            return None, math.inf
        if x + w2 > W:
            x, y, shelf = 0, y + shelf, 0
        place[name] = (x + gutter, y + gutter, w, h)
        x += w2; shelf = max(shelf, h2)
    return place, y + shelf


def pot(n):
    return 1 << max(0, math.ceil(math.log2(max(1, n))))


def layout(mm, max_size, gutter, density=None):
    def attempt(d):
        sizes = [(f, max(1, round(w * d)), max(1, round(h * d))) for f, (w, h) in mm.items()]
        best = None
        for W in (pot(max(s[1] for s in sizes) + 2 * gutter) << k for k in range(0, 6)):
            if W > max_size:
                break
            place, H = pack(sizes, W, gutter)
            if place and pot(H) <= max_size:
                cand = (W * pot(H), W, pot(H), place)
                best = min(best, cand, key=lambda c: c[0]) if best else cand
        return best
    if density:
        r = attempt(density)
        if not r:
            sys.exit('faces do not fit --max at that --px-per-mm')
        return density, r
    lo, hi = 0.01, 64.0
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if attempt(mid) else (lo, mid)
    return lo, attempt(lo)


def extend_edges(atlas, rect, g):
    x, y, w, h = rect
    a = np.array(atlas)
    for i in range(1, g + 1):
        if y - i >= 0: a[y - i, x:x + w] = a[y, x:x + w]
        if y + h - 1 + i < a.shape[0]: a[y + h - 1 + i, x:x + w] = a[y + h - 1, x:x + w]
    for i in range(1, g + 1):
        y0, y1 = max(0, y - g), min(a.shape[0], y + h + g)
        if x - i >= 0: a[y0:y1, x - i] = a[y0:y1, x]
        if x + w - 1 + i < a.shape[1]: a[y0:y1, x + w - 1 + i] = a[y0:y1, x + w - 1]
    return Image.fromarray(a)


def record(path, root):
    raw = open(path, 'rb').read()
    rel = os.path.relpath(os.path.abspath(path), root) if root else path
    commit = None
    try:
        commit = subprocess.check_output(['git', '-C', root, 'log', '-1', '--format=%H', '--', rel], text=True).strip() or None
    except Exception:
        pass
    return {'path': rel, 'commit': commit, 'sha256': hashlib.sha256(raw).hexdigest()}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('dieline')
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument('--art'); g.add_argument('--panel-art'); g.add_argument('--placeholder', action='store_true')
    ap.add_argument('-o', '--output', required=True)
    ap.add_argument('--max', type=int, default=2048); ap.add_argument('--gutter', type=int, default=8)
    ap.add_argument('--px-per-mm', type=float, help='flat raster density (placeholder or SVG art)')
    ap.add_argument('--atlas-px-per-mm', type=float, help='fixed atlas density instead of the largest that fits --max')
    ap.add_argument('--status', default='practice')
    a = ap.parse_args(argv)
    dl = json.load(open(a.dieline))
    os.makedirs(os.path.dirname(os.path.abspath(a.output)), exist_ok=True)
    try:
        root = subprocess.check_output(['git', '-C', os.path.dirname(os.path.abspath(a.output)), 'rev-parse', '--show-toplevel'], text=True).strip()
    except Exception:
        root = None
    sources = [record(a.dieline, root)]
    base = os.path.splitext(a.output)[0]
    os.makedirs(os.path.dirname(os.path.abspath(a.output)), exist_ok=True)
    if a.panel_art:
        art = fit_panel_art(a.panel_art, dl)
        crops = {f: (im, mm) for f, (im, mm, _) in art.items()}
        sources += [record(p, root) for _, _, p in art.values()]
    else:
        if a.placeholder:
            s = a.px_per_mm or 4.0
            flat = placeholder_flat(dl, s)
        else:
            flat, s = load_art(a.art, dl, a.px_per_mm or 4.0)
            sources.append(record(a.art, root))
        flat = clear_windows(flat, dl, s)
        if a.placeholder:
            flat.save(base + '-flat.png')
            with open(base + '-flat.json', 'w') as f:
                json.dump({'status': a.status, 'kind': 'placeholder flat (solid colour + panel name per panel)',
                           'sources': [record(a.dieline, root)], 'output': {'width': flat.width, 'height': flat.height, 'px_per_mm': s},
                           'tool': {'script': TOOL, 'argv': sys.argv[1:]}}, f, indent=1)
        crops = face_crops(dl, flat, s)
    if not crops:
        sys.exit('no box faces found in the dieline')
    mm = {f: m for f, (_, m) in crops.items()}
    d, (_, W, H, place) = layout(mm, a.max, a.gutter, a.atlas_px_per_mm)
    atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    faces = {}
    for f, (x, y, w, h) in place.items():
        im = crops[f][0]
        if a.panel_art:   # fit without cropping, pad with the edge colour
            fit = Image.new('RGBA', (w, h), tuple(np.array(im).reshape(-1, 4)[0]))
            k = min(w / im.width, h / im.height)
            r = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            fit.alpha_composite(r, ((w - r.width) // 2, (h - r.height) // 2)); im = fit
        else:
            im = im.resize((w, h), Image.LANCZOS)
        atlas.paste(im, (x, y))
        atlas = extend_edges(atlas, (x, y, w, h), a.gutter)
        faces[f] = {'rect_px': [x, y, w, h], 'size_mm': [round(v, 2) for v in mm[f]],
                    'uv': [round(x / W, 6), round(y / H, 6), round((x + w) / W, 6), round((y + h) / H, 6)],
                    'uv_gl': [round(x / W, 6), round(1 - (y + h) / H, 6), round((x + w) / W, 6), round(1 - y / H, 6)],
                    'box_group': FACES.index(f), 'has_alpha_hole': bool((np.array(im.getchannel('A')) < 128).any())}
    atlas.save(a.output, optimize=True)
    raw = open(a.output, 'rb').read()
    rec = {'status': a.status, 'kind': 'box texture atlas', 'sources': sources,
           'output': {'path': os.path.relpath(a.output, root) if root else a.output, 'width': W, 'height': H,
                      'sha256': hashlib.sha256(raw).hexdigest(), 'gpu_bytes_rgba8_with_mips': int(W * H * 4 * 4 / 3)},
           'px_per_mm': round(d, 4), 'gutter_px': a.gutter, 'max': a.max,
           'texel_budget': f'{W}x{H} RGBA8, {d:.3f} px per mm on every face',
           'uv_convention': 'uv: origin top-left, v down (glTF, three.js flipY=false); uv_gl: origin bottom-left, v up',
           'box_groups': 'three.js BoxGeometry material index: 0 +x right, 1 -x left, 2 +y top, 3 -y bottom, 4 +z front, 5 -z back',
           'faces': faces, 'source_dieline': {'template': dl['template'], 'params': dl['params']},
           'tool': {'script': TOOL, 'argv': sys.argv[1:], 'made': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}}
    with open(base + '.json', 'w') as f:
        json.dump(rec, f, indent=1)
    print(a.output, W, H, f'{d:.3f} px/mm')


if __name__ == '__main__':
    main()

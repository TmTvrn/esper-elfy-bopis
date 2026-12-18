#!/usr/bin/env python3
"""Turn an approved master into runtime-ready Display Lab textures (not wired in).

Usage
  game_derivative.py in.png --kind logo|face|sign|cell --out <dir> [--name slug]
                     [--sizes 512,1024] [--quality 92] [--status practice|ready]
                     [--title "Name"] [--brief "..."] [--prompt-file p.txt]
                     [--key auto] [--alpha-floor 4] [--no-premultiply]
  game_derivative.py --sheet a.png b.png ... --out <dir> --name slug
                     [--crop x,y,w,h ...] [--bg 250,240,212]

Kinds (see derivatives/game/CONVENTIONS.md for the reasons and file:line sources)
  logo  Transparent wordmark. Trimmed to its alpha bounds, straight alpha with the
        colour bled 16 px into the clear area (the floor samples logos with
        alphaTest .46 and runtime mipmaps), placed on a power-of-two canvas.
        Writes a prints/logos-style <slug>.txt sibling.
  face  Opaque package front for a box face. Aspect kept, padded to a power-of-two
        canvas by edge extension; the JSON gives the content uv rect and aspect.
  sign  Transparent sign. Same as logo (no .txt) plus a premultiplied
        <slug>.pm.webp for blended materials with premultipliedAlpha: true.
  cell  One 192 px sheet cell: art stretched into the inner 184 px, 4 px edge
        bleed, matching the [192*c+4, 192*r+4, 184, 184] crops in floor/stacks.js.
  --sheet  Packs up to 64 inputs row-major into a 1536 px 8x8 sheet of 192 px
        cells on the sheet cream, opaque, plus <slug>.json with cell -> source.

Outputs per image: <slug>.webp (long edge 1024, the ?detail size; the loader
downsizes it for the 512 default), <slug>-512.webp, <slug>.png (1024 fallback)
and <slug>.json provenance. WebP is lossy q92 method 4 to match the existing
sheet encoder (tools/sheets.swift:36, cwebp -q 92 -m 3); alpha is lossless-quality
(alpha_quality 100) and exact=True so the colour bleed survives encoding.

Python 3 with Pillow and numpy. OpenCV is not required.
"""
import argparse, hashlib, io, json, os, subprocess, sys
from datetime import datetime, timezone
import numpy as np
from PIL import Image, ImageCms

TOOL = 'tools/game_derivative.py'
CELL, GRID, INSET = 192, 8, 4
SHEET_BG = (250, 240, 212)  # tools/sheets.swift:12, 0.98/0.94/0.83
QUALITY, METHOD = 92, 4
BLEED = 16


def repo_root(path):
    try:
        return subprocess.check_output(['git', '-C', os.path.dirname(os.path.abspath(path)) or '.',
                                        'rev-parse', '--show-toplevel'], text=True).strip()
    except Exception:
        return None


def source_record(path):
    raw = open(path, 'rb').read()
    root = repo_root(path)
    rel, commit = os.path.abspath(path), None
    if root:
        rel = os.path.relpath(os.path.abspath(path), root)
        try:
            commit = subprocess.check_output(['git', '-C', root, 'log', '-1', '--format=%H', '--', rel],
                                             text=True).strip() or None
        except Exception:
            pass
    im = Image.open(io.BytesIO(raw))
    return {'path': rel, 'commit': commit, 'sha256': hashlib.sha256(raw).hexdigest(),
            'bytes': len(raw), 'width': im.width, 'height': im.height, 'mode': im.mode}, root


def load_srgb(path):
    im = Image.open(path)
    icc = im.info.get('icc_profile')
    if icc:  # Normalise to sRGB; the runtime tags every map SRGBColorSpace.
        try:
            src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
            mode = 'RGBA' if 'A' in im.getbands() else 'RGB'
            im = ImageCms.profileToProfile(im.convert(mode), src, ImageCms.createProfile('sRGB'), outputMode=mode)
        except Exception as e:
            print('warning: ICC conversion skipped:', e, file=sys.stderr)
    return im.convert('RGBA')


def auto_key(im, soft=(18, 48)):
    """Key out a flat background estimated from the border (for RGB references)."""
    a = np.asarray(im).astype(np.float32)
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])[:, :3]
    bg = np.median(border, axis=0)
    d = np.linalg.norm(a[..., :3] - bg, axis=2)
    alpha = np.clip((d - soft[0]) / (soft[1] - soft[0]), 0, 1) * 255
    a[..., 3] = np.minimum(a[..., 3], alpha)
    return Image.fromarray(a.astype(np.uint8), 'RGBA'), [int(v) for v in bg]


def trim(im, threshold=32, margin=0.02):
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > threshold)
    if not len(xs):
        return im, [0, 0, im.width, im.height]
    m = int(round(max(im.size) * margin))
    box = [max(0, xs.min() - m), max(0, ys.min() - m), min(im.width, xs.max() + 1 + m), min(im.height, ys.max() + 1 + m)]
    return im.crop(box), [int(box[0]), int(box[1]), int(box[2] - box[0]), int(box[3] - box[1])]


def clean_alpha(im, floor=4):
    """Drop near-invisible haze (generator fringes) so it neither trims large nor blends grey."""
    a = np.asarray(im).copy()
    a[..., 3][a[..., 3] < floor] = 0
    return Image.fromarray(a, 'RGBA')


def bleed(im, px=BLEED):
    """Spread edge colour into fully transparent texels, keeping alpha. Without it
    mip levels and bilinear taps pull black or matte colour into the edge."""
    a = np.asarray(im).astype(np.float32)
    rgb, known = a[..., :3].copy(), a[..., 3] > 0
    if known.all() or not known.any():
        return im
    w = known.astype(np.float32)
    acc = rgb * w[..., None]
    for _ in range(px):
        pa = np.pad(acc, ((1, 1), (1, 1), (0, 0)))
        pw = np.pad(w, 1)
        s = sum(pa[1 + dy:pa.shape[0] - 1 + dy, 1 + dx:pa.shape[1] - 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        n = sum(pw[1 + dy:pw.shape[0] - 1 + dy, 1 + dx:pw.shape[1] - 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        grow = (w == 0) & (n > 0)
        acc[grow] = s[grow] / n[grow, None]
        w[grow] = 1
    fill = w > 0
    mean = acc[fill].mean(axis=0) if fill.any() else np.zeros(3)
    acc[~fill] = mean
    out = a.copy()
    out[..., :3] = np.where(known[..., None], rgb, acc)
    return Image.fromarray(np.clip(out + .5, 0, 255).astype(np.uint8), 'RGBA')


def premultiply(im):
    a = np.asarray(im).astype(np.float32)
    a[..., :3] *= a[..., 3:4] / 255
    return Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8), 'RGBA')


def pot_ceil(n):
    p = 1
    while p < n:
        p <<= 1
    return p


def place_pot(im, long_edge, opaque):
    """Fit im so its long edge equals long_edge, on a power-of-two canvas. Opaque art is
    edge-extended into the padding; transparent art gets clear padding (bled later)."""
    k = long_edge / max(im.size)
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    W, H = (long_edge, pot_ceil(h)) if im.width >= im.height else (pot_ceil(w), long_edge)
    fit = im.resize((w, h), Image.LANCZOS)
    x, y = (W - w) // 2, (H - h) // 2
    if opaque:
        arr = np.asarray(fit.convert('RGB'))
        arr = np.pad(arr, ((y, H - h - y), (x, W - w - x), (0, 0)), mode='edge')
        canvas = Image.fromarray(arr, 'RGB')
    else:
        canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        canvas.paste(fit, (x, y))
    uv = [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H]  # lab/api.js uv order [u0,v0,u1,v1], v up
    return canvas, {'content_px': [x, y, w, h], 'uv': [round(v, 6) for v in uv], 'aspect_h_over_w': round(h / w, 6)}


def make_cell(im, bg=SHEET_BG):
    """192 px cell: art stretched into the inner 184 px (the crop the floor samples),
    4 px edge-extended bleed so mip and bilinear taps stay inside the art."""
    flat = Image.new('RGB', im.size, bg)
    flat.paste(im, mask=im.split()[3])
    inner = flat.resize((CELL - 2 * INSET, CELL - 2 * INSET), Image.LANCZOS)
    arr = np.pad(np.asarray(inner), ((INSET, INSET), (INSET, INSET), (0, 0)), mode='edge')
    return Image.fromarray(arr, 'RGB')


def write_image(img, path, alpha, quality):
    if path.endswith('.webp'):
        kw = dict(quality=quality, method=METHOD)
        if alpha:
            kw.update(alpha_quality=100, exact=True)
        img.save(path, 'WEBP', **kw)
    else:
        img.save(path, 'PNG', optimize=True)
    raw = open(path, 'rb').read()
    return {'file': os.path.basename(path), 'width': img.width, 'height': img.height,
            'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(),
            'gpu_bytes_rgba8_mips': gpu_bytes(img.width, img.height)}


def gpu_bytes(w, h):
    total = 0
    while True:
        total += w * h * 4
        if w == 1 and h == 1:
            return total
        w, h = max(1, w // 2), max(1, h // 2)


def status_for(src_rel, requested):
    if 'packaging/references/' in src_rel and requested == 'ready':
        print('warning: archival references are practice only; status forced to practice', file=sys.stderr)
        return 'practice'
    return requested


def slugify(s):
    out = ''.join(c.lower() if c.isalnum() else '-' for c in s)
    while '--' in out:
        out = out.replace('--', '-')
    return out.strip('-')


def stamp(root):
    commit = None
    if root:
        try:
            commit = subprocess.check_output(['git', '-C', root, 'rev-parse', 'HEAD'], text=True).strip()
        except Exception:
            pass
    return {'script': TOOL, 'repo_head': commit, 'made': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}


def single(args):
    src, root = source_record(args.input[0])
    slug = args.name or slugify(os.path.splitext(os.path.basename(args.input[0]))[0])
    os.makedirs(args.out, exist_ok=True)
    im = load_srgb(args.input[0])
    steps, extra = ['srgb'], {}
    if args.key == 'auto':
        im, bgc = auto_key(im)
        steps.append('auto-key')
        extra['keyed_background_rgb'] = bgc
    transparent = args.kind in ('logo', 'sign')
    if transparent:
        im = clean_alpha(im, args.alpha_floor)
        im, box = trim(im)
        steps += [f'alpha-floor-{args.alpha_floor}', 'trim-alpha>32+2%']
        extra['trim_box_px'] = box
    sizes = sorted({int(s) for s in args.sizes.split(',')}, reverse=True)
    outputs = []
    if args.kind == 'cell':
        cell = make_cell(im)
        outputs.append(write_image(cell, os.path.join(args.out, slug + '.webp'), False, args.quality))
        outputs.append(write_image(cell, os.path.join(args.out, slug + '.png'), False, args.quality))
        extra['sample_crop_px'] = [INSET, INSET, CELL - 2 * INSET, CELL - 2 * INSET]
        steps += ['flatten-on-sheet-cream', 'stretch-184', 'edge-bleed-4']
    else:
        for i, size in enumerate(sizes):
            canvas, geo = place_pot(im, size, opaque=not transparent)
            if transparent:
                canvas = bleed(canvas)
            base = slug if i == 0 else f'{slug}-{size}'
            outputs.append(dict(write_image(canvas, os.path.join(args.out, base + '.webp'), transparent, args.quality), **geo))
            if i == 0:
                outputs.append(dict(write_image(canvas, os.path.join(args.out, slug + '.png'), transparent, args.quality), **geo))
                if args.kind == 'sign' and args.premultiply:
                    outputs.append(dict(write_image(premultiply(canvas), os.path.join(args.out, slug + '.pm.webp'), True, args.quality),
                                        alpha='premultiplied', **geo))
        steps += ['lanczos-fit', 'pot-canvas'] + ([f'colour-bleed-{BLEED}'] if transparent else ['edge-extend'])
    rec = {
        'name': slug, 'title': args.title or slug.replace('-', ' ').title(), 'kind': args.kind,
        'status': status_for(src['path'], args.status),
        'release': False if 'packaging/references/' in src['path'] else None,
        'source': src,
        'tool': dict(stamp(root), params={'kind': args.kind, 'sizes': sizes, 'webp_quality': args.quality,
                                          'webp_method': METHOD, 'key': args.key, 'alpha_floor': args.alpha_floor, 'premultiply': args.premultiply,
                                          'steps': steps}),
        'colour_space': 'sRGB', 'alpha': 'straight' if transparent else 'none',
        'mips': 'none stored; runtime generateMipmaps (lab/render.js:289-290)',
        'outputs': outputs, **extra,
    }
    if rec['release'] is None:
        del rec['release']
    if rec['status'] == 'practice':
        rec['note'] = 'Practice derivative from an archival reference. Pipeline proof only; not for release.'
    json.dump(rec, open(os.path.join(args.out, slug + '.json'), 'w'), indent=2)
    if args.kind == 'logo':
        write_txt(args, slug, rec)
    print(slug, ' '.join(f"{o['file']}:{o['width']}x{o['height']}:{o['bytes']}" for o in outputs))


def write_txt(args, slug, rec):
    """Mirror prints/logos/*.txt: title, a credit line, blank, brief, blank,
    'Exact original generation prompt', blank, prompt."""
    alpha = 'Transparent background'
    credit = f"BOPIS game derivative · {alpha} · {rec['kind'].title()} · {rec['status'].title()}"
    brief = args.brief or f"From {rec['source']['path']} ({rec['source']['width']}×{rec['source']['height']}, sha256 {rec['source']['sha256'][:12]})."
    if args.prompt_file:
        prompt = open(args.prompt_file, encoding='utf-8').read().strip()
    else:
        prompt = 'None recorded. The source is an archival reference, not a generated master.' \
            if rec['status'] == 'practice' else 'None recorded.'
    text = f"{rec['title']}\n{credit}\n\n{brief}\n\nExact original generation prompt\n\n{prompt}\n"
    open(os.path.join(args.out, slug + '.txt'), 'w', encoding='utf-8').write(text)


def sheet(args):
    if not args.name:
        sys.exit('--sheet needs --name')
    if len(args.input) > GRID * GRID:
        sys.exit(f'at most {GRID * GRID} cells per sheet (floor/stacks.js:25)')
    crops = [None] * len(args.input)
    for i, c in enumerate(args.crop or []):
        crops[i] = [int(v) for v in c.split(',')] if c != '-' else None
    bg = tuple(int(v) for v in args.bg.split(','))
    os.makedirs(args.out, exist_ok=True)
    size = CELL * GRID
    canvas = Image.new('RGB', (size, size), bg)
    cells, root, statuses = [], None, set()
    for i, path in enumerate(args.input):
        src, root = source_record(path)
        im = load_srgb(path)
        if args.key == 'auto':
            im, _ = auto_key(im)
        if crops[i]:
            x, y, w, h = crops[i]
            im = im.crop((x, y, x + w, y + h))
        c, r = i % GRID, i // GRID
        canvas.paste(make_cell(im, bg), (c * CELL, r * CELL))
        st = status_for(src['path'], args.status)
        statuses.add(st)
        cw, ch = (crops[i][2], crops[i][3]) if crops[i] else (src['width'], src['height'])
        cells.append({'index': i, 'col': c, 'row': r,
                      'crop_px': [CELL * c + INSET, CELL * r + INSET, CELL - 2 * INSET, CELL - 2 * INSET],
                      'source_aspect_w_over_h': round(cw / ch, 6), 'source_crop_px': crops[i],
                      'status': st, 'source': src})
    slug = args.name
    outs = [write_image(canvas, os.path.join(args.out, slug + '.webp'), False, args.quality),
            write_image(canvas, os.path.join(args.out, slug + '.png'), False, args.quality)]
    status = 'practice' if 'practice' in statuses else args.status
    rec = {'name': slug, 'kind': 'sheet', 'status': status,
           'layout': {'grid': [GRID, GRID], 'cell_px': CELL, 'inset_px': INSET, 'sheet_px': size,
                      'order': 'row-major from top-left; crop = [192*(i%8)+4, 192*floor(i/8)+4, 184, 184]',
                      'background_rgb': list(bg), 'alpha': 'none'},
           'tool': dict(stamp(root), params={'webp_quality': args.quality, 'webp_method': METHOD, 'key': args.key}),
           'colour_space': 'sRGB', 'mips': 'none stored; runtime generateMipmaps (lab/render.js:289-290)',
           'outputs': outs, 'cells': cells}
    if status == 'practice':
        rec['note'] = 'Practice sheet from archival references. Pipeline proof only; not for release.'
    json.dump(rec, open(os.path.join(args.out, slug + '.json'), 'w'), indent=2)
    print(slug, len(cells), 'cells', ' '.join(f"{o['file']}:{o['bytes']}" for o in outs))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('input', nargs='+')
    p.add_argument('--kind', choices=['logo', 'face', 'sign', 'cell'])
    p.add_argument('--sheet', action='store_true')
    p.add_argument('--out', required=True)
    p.add_argument('--name')
    p.add_argument('--sizes', default='1024,512')
    p.add_argument('--quality', type=int, default=QUALITY)
    p.add_argument('--status', choices=['practice', 'ready'], default='practice')
    p.add_argument('--title')
    p.add_argument('--brief')
    p.add_argument('--prompt-file')
    p.add_argument('--key', choices=['none', 'auto'], default='none')
    p.add_argument('--crop', nargs='*', help='per-input x,y,w,h for --sheet, or - for whole image')
    p.add_argument('--bg', default=','.join(map(str, SHEET_BG)))
    p.add_argument('--alpha-floor', type=int, default=4, help='zero alpha below this (drops generator haze)')
    p.add_argument('--no-premultiply', dest='premultiply', action='store_false')
    args = p.parse_args()
    if args.sheet:
        sheet(args)
    elif args.kind:
        if len(args.input) != 1:
            sys.exit('one input per --kind run; use --sheet for several')
        single(args)
    else:
        sys.exit('give --kind or --sheet')


if __name__ == '__main__':
    main()

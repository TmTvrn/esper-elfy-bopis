#!/usr/bin/env python3
"""Shelf-strip (price-strip insert) labels for the N7 marks the scale guide flags under 9 px at 2 m.

usage (from anywhere):  python tools/workers/strip-labels/build.py [--queue QUEUE.json]

Per flagged product (derivatives/shelf/n7/scale-guide.json, 'flag' contains px_at_2m):
  - the ORIGINAL logo, linked unaltered (derivatives/faces/<job>/mark.png; Solweft: derivatives/faces/retail__solweft/textile-emblem.png),
  - the brand name as the readable secondary line, Inter Display ExtraBold caps at 35 mm cap height,
  - an optional short descriptor from the queue title (text after the '·', or after the brand name).
Strip: 40 mm tall (no strip height is defined in archive/gray-store/data/layout or derivatives/shelf; provisional). The width
follows the content; for narrow packs it is wider than one facing (recorded per label).

Writes derivatives/shelf/n7/strip-labels/:
  <job>.svg                one editable label per product (live text, logo linked by relative path), units mm
  strip-labels-2k.png      2048 x 2048 master: labels in a grid at one scale, with a mm ruler
  strip-labels-2k.webp     the same, lossy q92 (game_derivative encoder settings)
  strip-labels.json        cells {x, y, w, h} px, job, text, text sources, mm per px, sources (repo path, sha256, commit)
The repo root is found from this file (git rev-parse). The queue title comes from --queue, VP_QUEUE, or
`git show origin/codex/vendor-production:coordination/vendor/queue/queue.json`.
Needs Pillow, numpy, cairosvg and fontTools.
"""
import argparse, csv, hashlib, io, json, math, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = subprocess.check_output(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], text=True).strip()
VP = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
VPR = os.path.relpath(VP, REPO)
OUT = os.path.join(VP, 'derivatives', 'shelf', 'n7', 'strip-labels')
FACES = os.path.join(VP, 'derivatives', 'faces')
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf'
FONT_D = '/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf'
STRIP_H, CAP, PAD, GAP = 40.0, 35.0, 2.5, 4.0
DESC_CAP = 9.0
LOGO_OVERRIDE = {'retail/solbird-grove': 'retail__solweft/textile-emblem.png'}
# Astra 00:33: where the original mark is itself a wordmark spelling the brand, the sign shows the wordmark alone
# (no typed repeat of the name), scaled so its capitals match the typed cap height. Pure icons keep icon + one name.
WORDMARKS = {'retail/nutricoven-embercup': 'EMBERCUP', 'retail/wildcell-brightseed': 'BRIGHTSEED',
             'retail/rootkind-kiosk': 'ROOTKIND', 'retail/mintkind-kiosk': 'MINTKIND'}
T_WORDMARK = 'wordmark alone (the mark spells the brand; no typed repeat)'
T_ICON = 'icon + one typed name'


def wordmark_metrics(png, name):
    """Ink bbox of a wordmark (px) and the cap height, measured on the first letter's columns."""
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(png).convert('RGBA'))[..., 3] > 100
    ys, xs = np.where(a); x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    sl = a[y0:y1, x0:x0 + max(1, int((x1 - x0) / len(name) / 1.3))]
    r = np.where(sl.any(1))[0]
    return {'size_px': [a.shape[1], a.shape[0]], 'ink_bbox_px': [x0, y0, x1, y1], 'cap_px': int(r.max() - r.min() + 1),
            'cap_rule': 'ink height of the first letter (its columns of the ink bbox)'}


def place_ink(m, x, y, h):
    """Image rect so the mark's ink bbox lands at (x, y) with height h (mm). Returns (ix, iy, iw, ih, ink_w)."""
    x0, y0, x1, y1 = m['ink_bbox_px']; k = h / (y1 - y0)
    return x - x0 * k, y - y0 * k, m['size_px'][0] * k, m['size_px'][1] * k, (x1 - x0) * k


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def rel(p):
    return os.path.relpath(p, REPO)


def commit_of(p):
    return subprocess.run(['git', '-C', REPO, 'log', '-1', '--format=%H', '--', rel(p)], capture_output=True, text=True).stdout.strip() or None


def cap_ratio(font):
    from fontTools.ttLib import TTFont
    f = TTFont(font)
    return f['OS/2'].sCapHeight / f['head'].unitsPerEm


def text_width_mm(text, font, size_mm, tracking=0.0):
    from PIL import ImageFont
    k = 20   # px per mm for measuring
    f = ImageFont.truetype(font, int(round(size_mm * k)))
    return f.getlength(text) / k + tracking * size_mm * (len(text) - 1)


def queue_titles(path):
    if path:
        q = json.load(open(path))
    else:
        txt = subprocess.run(['git', '-C', REPO, 'show', 'origin/codex/vendor-production:coordination/vendor/queue/queue.json'],
                             capture_output=True, text=True).stdout
        q = json.loads(txt)
    return {t['id']: t['title'] for t in q['tasks']}


def luminance_of(png):
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(png).convert('RGBA')).astype(float)
    m = a[..., 3] > 128
    rgb = a[..., :3][m] if m.any() else a[..., :3].reshape(-1, 3)
    return float((0.2126 * rgb[:, 0] + 0.7152 * rgb[:, 1] + 0.0722 * rgb[:, 2]).mean())


def main(argv=None):
    import cairosvg
    from PIL import Image, ImageDraw, ImageFont
    ap = argparse.ArgumentParser()
    ap.add_argument('--queue', default=os.environ.get('VP_QUEUE'))
    a = ap.parse_args(argv)
    os.makedirs(OUT, exist_ok=True)
    guide = json.load(open(os.path.join(VP, 'derivatives', 'shelf', 'n7', 'scale-guide.json')))
    rows = guide['rows'] if isinstance(guide, dict) and 'rows' in guide else guide
    flagged = [r for r in rows if 'px_at_2m' in (r.get('flag') or [])]
    assort = {r['job_id']: r for r in csv.DictReader(open(os.path.join(VP, 'derivatives', 'shelf', 'n7', 'assortments.tsv')), delimiter='\t')}
    titles = queue_titles(a.queue)
    capk = cap_ratio(FONT); capk_d = cap_ratio(FONT_D)
    fs = CAP / capk; fs_d = DESC_CAP / capk_d
    labels = []
    for r in flagged:
        job = r['job_id']; jd = job.replace('/', '__')
        brand = assort[job]['brand']
        title = titles.get(job, '')
        desc = title.split('·', 1)[1].strip() if '·' in title else (title[len(brand):].strip() if title.lower().startswith(brand.lower()) else '')
        logo = os.path.join(FACES, LOGO_OVERRIDE.get(job, f'{jd}/mark.png'))
        from PIL import Image as _I
        lw, lh = _I.open(logo).size
        dark = luminance_of(logo) > 185          # light logo: dark strip
        bg, ink, sub = ('#1d2430', '#fbf5e8', '#cfd6dd') if dark else ('#fbf6ec', '#1d1b1f', '#4a4650')
        desc_w = text_width_mm(desc.upper(), FONT_D, fs_d, 0.06) if desc else 0
        base = STRIP_H - PAD   # baseline: caps fill 35 of 40 mm
        logo_rel = os.path.relpath(logo, OUT)
        wm = WORDMARKS.get(job)
        if wm:
            m = wordmark_metrics(logo, wm); x0, y0, x1, y1 = m['ink_bbox_px']
            ink_h = min(CAP * (y1 - y0) / m['cap_px'], STRIP_H - 2.0)   # caps at 35 mm if the strip allows
            cap_wm = ink_h * m['cap_px'] / (y1 - y0)
            ix, iy, iw_, ih_, ink_w = place_ink(m, PAD, (STRIP_H - ink_h) / 2, ink_h)
            name = None; name_w = -GAP
            W = PAD + ink_w + (GAP + desc_w if desc else 0) + PAD
            logo_svg = f'<image id="logo" href="{logo_rel}" xlink:href="{logo_rel}" x="{ix:.2f}" y="{iy:.2f}" width="{iw_:.2f}" height="{ih_:.2f}" preserveAspectRatio="none"/>\n'
            logo_w = ink_w; treat = {'treatment': T_WORDMARK, 'wordmark_cap_mm': round(cap_wm, 1), 'wordmark': m}
        else:
            logo_h = STRIP_H - 2 * PAD; logo_w = min(logo_h * lw / lh, 120.0); logo_h = logo_w * lh / lw
            name = brand.upper(); name_w = text_width_mm(name, FONT, fs)
            W = PAD + logo_w + GAP + name_w + (GAP + desc_w if desc else 0) + PAD
            logo_svg = f'<image id="logo" href="{logo_rel}" xlink:href="{logo_rel}" x="{PAD:.2f}" y="{(STRIP_H - logo_h) / 2:.2f}" width="{logo_w:.2f}" height="{logo_h:.2f}" preserveAspectRatio="xMidYMid meet"/>\n'
            treat = {'treatment': T_ICON}
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W:.2f}mm" height="{STRIP_H:g}mm" viewBox="0 0 {W:.2f} {STRIP_H:g}">\n'
               f'<title>{brand} shelf-strip label (provisional 40 mm strip)</title>\n'
               f'<rect id="strip" x="0" y="0" width="{W:.2f}" height="{STRIP_H:g}" fill="{bg}"/>\n'
               + logo_svg
               + (f'<text id="name" x="{PAD + logo_w + GAP:.2f}" y="{base:.2f}" font-family="Inter Display" font-weight="800" font-size="{fs:.3f}" fill="{ink}">{name}</text>\n' if name else '')
               + (f'<text id="descriptor" x="{PAD + logo_w + GAP + name_w + GAP:.2f}" y="{base:.2f}" font-family="Inter Display" font-weight="600" font-size="{fs_d:.3f}" letter-spacing="{0.06 * fs_d:.3f}" fill="{sub}">{desc.upper()}</text>\n' if desc else '')
               + '</svg>\n')
        sp = os.path.join(OUT, f'{jd}.svg'); open(sp, 'w').write(svg)
        facing = float(assort[job]['w_mm'])
        labels.append({'job_id': job, 'brand': brand, 'svg': sp, 'w_mm': round(W, 1), 'h_mm': STRIP_H, 'logo': logo,
                       'text': {'name': name, 'descriptor': desc.upper() or None}, **treat,
                       'text_source': {'name': ('none typed: the wordmark carries the name' if wm else 'derivatives/shelf/n7/assortments.tsv brand (matches the brand type.svg)'),
                                       'descriptor': f'queue title "{title}"' if desc else None},
                       'cap_height_mm': (None if wm else CAP), 'descriptor_cap_mm': DESC_CAP if desc else None,
                       'facing_w_mm': facing, 'wider_than_facing': round(W / facing, 2),
                       'px_at_2m_guide': r.get('px_at_2m')})
    # layout: one scale for all, rows packed greedily, ruler on top
    A, M, G, RUL = 2048, 16, 24, 70
    widths = [l['w_mm'] for l in labels]
    best = None
    for s in [x / 100 for x in range(800, 100, -5)]:
        x = M; y = M + RUL; rowh = STRIP_H * s; ok = True; cells = []
        for w in widths:
            pw = w * s
            if pw > A - 2 * M:
                ok = False; break
            if x + pw > A - M:
                x = M; y += rowh + G
            cells.append((round(x), round(y), round(pw), round(rowh))); x += pw + G
        if ok and y + rowh + 16 <= A - M - 30:
            best = (s, cells); break
    s, cells = best
    sheet = Image.new('RGB', (A, A), (232, 230, 224))
    with tempfile.TemporaryDirectory() as td:
        for l, (x, y, w, h) in zip(labels, cells):
            src = open(l['svg']).read().replace(f'href="{os.path.relpath(l["logo"], OUT)}"', f'href="{l["logo"]}"')
            tp = os.path.join(td, 'l.svg'); open(tp, 'w').write(src)
            im = Image.open(io.BytesIO(cairosvg.svg2png(url=tp, output_width=w, output_height=h, unsafe=True))).convert('RGB')
            sheet.paste(im, (x, y)); l['cell'] = {'x': x, 'y': y, 'w': w, 'h': h}
    d = ImageDraw.Draw(sheet)
    fnt = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 18)
    # mm ruler: 0..N mm, ticks every 1 mm (short), 5 mm (mid), 10 mm (long, numbered)
    N = int((A - 2 * M) / s // 10 * 10)
    y0 = M + 40
    d.line([(M, y0), (M + N * s, y0)], fill=(30, 30, 30), width=2)
    for mm in range(0, N + 1):
        x = M + mm * s; t = 18 if mm % 10 == 0 else (11 if mm % 5 == 0 else 6)
        if s >= 2.5 or mm % 5 == 0:
            d.line([(x, y0 - t), (x, y0)], fill=(30, 30, 30), width=2 if mm % 10 == 0 else 1)
        if mm % 50 == 0:
            d.text((x + 2, M), f'{mm} mm', fill=(30, 30, 30), font=fnt)
    d.text((M, A - M - 24), f'N7 shelf-strip labels · {s:.3f} px/mm · strip 40 mm (provisional) · name caps 35 mm', fill=(30, 30, 30), font=fnt)
    for l in labels:
        c = l['cell']; d.text((c['x'] + 2, c['y'] + c['h'] + 1), f"{l['job_id']}", fill=(60, 60, 60), font=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf', 12))
    png = os.path.join(OUT, 'strip-labels-2k.png'); sheet.save(png, optimize=True)
    wp = os.path.join(OUT, 'strip-labels-2k.webp'); sheet.save(wp, 'WEBP', quality=92, method=4)
    rec = {'title': 'N7 shelf-strip labels for marks under 9 px at 2 m', 'status': 'ready',
           'request': 'Astra, issue #1 (23:16): small alternative shelf label per undersize N7 mark; original logos; readable secondary line >= 35 mm letter height; one 2K WebP with cell coordinates, text source and a ruler',
           'scale_guide': {'path': f'{VPR}/derivatives/shelf/n7/scale-guide.json', 'sha256': sha(os.path.join(VP, 'derivatives', 'shelf', 'n7', 'scale-guide.json')),
                           'commit': commit_of(os.path.join(VP, 'derivatives', 'shelf', 'n7', 'scale-guide.json')), 'flagged': [l['job_id'] for l in labels]},
           'strip': {'h_mm': STRIP_H, 'provisional': True, 'basis': 'no strip height in archive/gray-store/data/layout (shelving.json has none) or derivatives/shelf notes; 40 mm per the request'},
           'type': {'name': 'Inter Display ExtraBold, caps, cap height 35 mm', 'descriptor': 'Inter Display SemiBold caps, cap height 9 mm, from the queue title', 'cap_ratio': round(capk, 4)},
           'sheet': {'png': rel(png), 'webp': rel(wp), 'size_px': [A, A], 'px_per_mm': round(s, 4), 'mm_per_px': round(1 / s, 4),
                     'ruler': f'top, 0-{N} mm, ticks 1/5/10 mm'},
           'labels': [{k: (rel(v) if k in ('svg', 'logo') else v) for k, v in l.items()} | {
                      'logo_sha256': sha(l['logo']), 'logo_commit': commit_of(l['logo'])} for l in labels],
           'tool': f'{VPR}/tools/workers/strip-labels/build.py', 'regenerate': f'python {VPR}/tools/workers/strip-labels/build.py'}
    json.dump(rec, open(os.path.join(OUT, 'strip-labels.json'), 'w'), indent=1, ensure_ascii=False)
    for l in labels:
        print(f"{l['job_id']}: {l['w_mm']} x {STRIP_H:g} mm (facing {l['facing_w_mm']:g} mm, x{l['wider_than_facing']}) cell {l['cell']}")
    print('scale', s, 'px/mm')


if __name__ == '__main__':
    sys.exit(main())

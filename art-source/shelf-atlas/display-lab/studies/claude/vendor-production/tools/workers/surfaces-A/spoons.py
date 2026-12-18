#!/usr/bin/env python3
"""Night Market spoon-samples sheet: the six tasting cuts on one WebP with per-cut bounds (Astra, issue #1, 00:00).

usage (from anywhere):  python tools/workers/surfaces-A/spoons.py

The six spoon samples are read as the six Night Market tasting surfaces (wave 01, lanes 4-9 of briefs.tsv):
brightseed (mixer bottle medallion), embercup (cocoa lid), bluebellion (two separate spoon seals), fireroot
(wide pickle band), rootkind (matched before/after dip pair) and citralore (wheel on the clasp seal).
Each cut is taken from derivatives/surfaces/<slug>/plate-textfree.png (source resolution, no lettering) using the
plate's own faces in mm and its px_per_mm, then placed on a 2048 x 2048 sheet at ONE common scale (mm-true
sizes, never above any cut's source px/mm). Writes derivatives/surfaces/_night-market-spoons/spoons.webp,
spoons.png and spoons.json (per-cut bounds on the sheet, size mm, source plate, crop in plate px, sha256).
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = subprocess.check_output(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], text=True).strip()
VP = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
VPR = os.path.relpath(VP, REPO)
SURF = os.path.join(VP, 'derivatives', 'surfaces')
OUT = os.path.join(SURF, '_night-market-spoons')
SLUGS = ['fireroot', 'bluebellion', 'rootkind', 'brightseed', 'embercup', 'citralore']
ASTRA = {'bluebellion': 'two separate spoon seals', 'rootkind': 'a matched before/after pair', 'fireroot': 'a wide band',
         'citralore': 'a wheel on the clasp', 'brightseed': 'mixer bottle medallion', 'embercup': 'cocoa lid'}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def main():
    os.makedirs(OUT, exist_ok=True)
    cuts = []
    for s in SLUGS:
        d = os.path.join(SURF, s); pj = json.load(open(os.path.join(d, 'plate.json')))
        tf = os.path.join(d, 'plate-textfree.png'); im = Image.open(tf).convert('RGBA')
        kx, ky = pj['px_per_mm']
        faces = json.load(open(os.path.join(d, 'atlas.json')))['faces']
        for name, (fx, fy, fw, fh) in face_rects(pj, faces):
            box = (round(fx * kx), round(fy * ky), round((fx + fw) * kx), round((fy + fh) * ky))
            cuts.append({'slug': s, 'face': name, 'size_mm': [round(fw, 2), round(fh, 2)], 'src_px_per_mm': kx,
                         'crop_in_plate_px': [box[0], box[1], box[2] - box[0], box[3] - box[1]],
                         'image': im.crop(box), 'plate': os.path.relpath(tf, REPO), 'plate_sha256': sha(tf),
                         'application': pj['brief']['application'], 'astra': ASTRA[s]})
    A, M, G, TOP, LAB = 2048, 24, 28, 60, 22
    smax = min(c['src_px_per_mm'] for c in cuts)
    for s in [x / 100 for x in range(int(smax * 100), 50, -5)]:
        x, y, rowh, ok, pos = M, TOP, 0, True, []
        for c in cuts:
            w, h = c['size_mm'][0] * s, c['size_mm'][1] * s
            if w > A - 2 * M: ok = False; break
            if x + w > A - M: x = M; y += rowh + G + LAB; rowh = 0
            pos.append((round(x), round(y), round(w), round(h))); x += w + G; rowh = max(rowh, h)
        if ok and y + rowh + LAB + M <= A:
            break
    sheet = Image.new('RGBA', (A, A), (236, 233, 226, 255)); dr = ImageDraw.Draw(sheet)
    f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf', 15)
    ft = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 20)
    dr.text((M, 18), f'Night Market spoon samples · one scale {s:.2f} px/mm (mm-true) · text-free cuts from each plate at source resolution', fill=(30, 30, 30), font=ft)
    for c, (x, y, w, h) in zip(cuts, pos):
        cut = c.pop('image').resize((w, h), Image.LANCZOS); sheet.alpha_composite(cut, (x, y))
        dr.rectangle([x - 1, y - 1, x + w, y + h], outline=(150, 150, 150))
        dr.text((x, y + h + 3), f"{c['slug']} · {c['face']} · {c['size_mm'][0]:g} x {c['size_mm'][1]:g} mm", fill=(50, 50, 50), font=f)
        c['bounds_px'] = {'x': x, 'y': y, 'w': w, 'h': h}
    png = os.path.join(OUT, 'spoons.png'); sheet.save(png, optimize=True)
    wp = os.path.join(OUT, 'spoons.webp'); sheet.save(wp, 'WEBP', quality=92, method=4, exact=True)
    json.dump({'title': 'Night Market spoon samples', 'status': 'ready', 'sheet': {'webp': os.path.relpath(wp, REPO), 'png': os.path.relpath(png, REPO),
               'size_px': [A, A], 'px_per_mm': s, 'mm_per_px': round(1 / s, 4)},
               'which_six': 'the six Night Market tasting surfaces, wave 01 lanes 4-9 of briefs.tsv (brightseed, embercup, bluebellion, fireroot, rootkind, citralore); Astra did not list them by name, so this is our reading',
               'cuts': cuts, 'tool': f'{VPR}/tools/workers/surfaces-A/spoons.py', 'regenerate': f'python {VPR}/tools/workers/surfaces-A/spoons.py'},
              open(os.path.join(OUT, 'spoons.json'), 'w'), indent=1, ensure_ascii=False)
    print('scale', s, 'cuts', len(cuts))


def face_rects(pj, faces):
    """Face rects (x, y, w, h) in plate mm, from plate.svg-style template rules recorded in plate.json."""
    W, H = pj['size_mm']; tpl = pj['template']
    if tpl == 'pair' and pj.get('fields_shape') == 'round':
        n = len(faces); fw = W / n; rr = min(fw, H) / 2 - 2
        return [(f'seal-{i + 1}', ((i + 0.5) * fw - rr, H / 2 - rr, 2 * rr, 2 * rr)) for i in range(n)]
    if tpl == 'pair':
        n = len(faces); fw = W / n
        return [(f'field-{i + 1}', (i * fw, 0, fw, H)) for i in range(n)]
    name = next(iter(faces))
    return [(name, (0, 0, W, H))]


if __name__ == '__main__':
    sys.exit(main())

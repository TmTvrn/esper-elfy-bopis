#!/usr/bin/env python3
"""Proof sheet for one extracted pack face, plus a mixed-row shelf readability check.

usage:
  face_proof.py --job <job-id> --master M.png --face F.png [--mark K.png] [--type T.png]
                [--neighbors N1.png N2.png ...] [--shelf-h 96] --out proof.jpg

Row 1: master (letterboxed) | face | mark on checker | type render.
Row 2: mixed shelf row. The face sits among neighbour faces from other brands, all
scaled to the same height (--shelf-h px, about a cart-height shopper view of a
small pack), on a shelf colour, in colour and in grayscale. Steven's direction:
one-off packs share a shelf with other brands, so each face must read in a mixed row.
"""
import argparse, os
from PIL import Image, ImageDraw, ImageFont, ImageOps

TILE = 420
FONT = None
for f in ("/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf", "/usr/share/fonts/opentype/inter/Inter-Medium.otf",):
    if os.path.exists(f):
        FONT = f
def font(sz):
    try:
        return ImageFont.truetype(FONT, sz) if FONT else ImageFont.load_default()
    except Exception:
        return ImageFont.load_default()

def checker(w, h, s=12):
    im = Image.new("RGB", (w, h), (205, 205, 205))
    d = ImageDraw.Draw(im)
    for y in range(0, h, s):
        for x in range(0, w, s):
            if (x // s + y // s) % 2:
                d.rectangle([x, y, x + s - 1, y + s - 1], fill=(240, 240, 240))
    return im

def fit(im, w, h, bg=None):
    im = im.copy()
    im.thumbnail((w, h), Image.LANCZOS)
    base = checker(w, h) if bg is None else Image.new("RGB", (w, h), bg)
    if im.mode == "RGBA":
        base.paste(im, ((w - im.width) // 2, (h - im.height) // 2), im)
    else:
        base.paste(im.convert("RGB"), ((w - im.width) // 2, (h - im.height) // 2))
    return base

def shelf_row(paths, h, gap=10, shelf=(196, 172, 128)):
    ims = []
    for p in paths:
        im = Image.open(p).convert("RGBA")
        r = h / im.height
        ims.append(im.resize((max(1, int(im.width * r)), h), Image.LANCZOS))
    w = sum(i.width for i in ims) + gap * (len(ims) + 1)
    row = Image.new("RGB", (w, h + 2 * gap + 8), (128, 128, 128))
    x = gap
    for i in ims:
        row.paste(i, (x, gap), i)
        x += i.width + gap
    ImageDraw.Draw(row).rectangle([0, h + gap, w, h + 2 * gap + 8], fill=shelf)
    return row

def main():
    a = argparse.ArgumentParser()
    a.add_argument("--job", required=True); a.add_argument("--master", required=True)
    a.add_argument("--face", required=True); a.add_argument("--mark"); a.add_argument("--type")
    a.add_argument("--neighbors", nargs="*", default=[]); a.add_argument("--shelf-h", type=int, default=96)
    a.add_argument("--out", required=True)
    o = a.parse_args()
    cells = [("master", Image.open(o.master), (128, 128, 128)), ("face", Image.open(o.face), None)]
    if o.mark: cells.append(("mark", Image.open(o.mark), None))
    if o.type: cells.append(("type", Image.open(o.type), (250, 248, 240)))
    W = TILE * len(cells) + 10 * (len(cells) + 1)
    neigh = [p for p in o.neighbors if os.path.exists(p)][:4]
    row_paths = neigh[:2] + [o.face] + neigh[2:]
    row = shelf_row(row_paths, o.shelf_h)
    gray = ImageOps.grayscale(row).convert("RGB")
    H = 40 + TILE + 30 + row.height * 2 + 60
    sheet = Image.new("RGB", (max(W, row.width + 20), H), (232, 230, 224))
    d = ImageDraw.Draw(sheet)
    d.text((10, 10), f"{o.job}  ·  face proof  ·  shelf row at {o.shelf_h}px", fill=(20, 20, 20), font=font(18))
    x = 10
    for name, im, bg in cells:
        sheet.paste(fit(im, TILE, TILE, bg), (x, 40))
        d.text((x, 40 + TILE + 4), f"{name}  {im.width}×{im.height}", fill=(40, 40, 40), font=font(14))
        x += TILE + 10
    y = 40 + TILE + 30
    sheet.paste(row, (10, y)); sheet.paste(gray, (10, y + row.height + 10))
    d.text((10, y + 2 * row.height + 16), "mixed row: colour, then grayscale  (centre = this face)", fill=(40, 40, 40), font=font(14))
    if sheet.width > 2400:
        sheet = sheet.resize((2400, int(sheet.height * 2400 / sheet.width)), Image.LANCZOS)
    sheet.save(o.out, quality=88)
    print(o.out, sheet.size)

if __name__ == "__main__":
    main()

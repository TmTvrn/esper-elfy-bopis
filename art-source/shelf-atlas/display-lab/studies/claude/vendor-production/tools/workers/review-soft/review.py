#!/usr/bin/env python3
"""Cart-height review sheets for the soft, charms and apparel groups (N6 plus charm jobs) and the hang carriers.
Writes derivatives/review/soft-charms-apparel/{shelf,peg,hanger,carriers,marks}.png, review.tsv and metrics.json.
Viewer: eye 950 mm at 2 m, 75 deg vFOV, 1280 px viewport -> 0.417 px/mm. Rows are drawn at that scale (LANCZOS),
then shown 2x nearest-neighbour so legibility is judged on the real viewport pixels. Each facing has a second
unit of stock behind it (offset up and right, darkened, scaled by depth) and its real carrier: shelf lip, peg hook
or hanger, and the hang tag / base label from derivatives/flats/hang at its carrier_mm size."""
import csv, json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageEnhance

REPO = Path('/home/user/esper-elfy-bopis')
VP = REPO / 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = VP / 'derivatives/faces'; HANG = VP / 'derivatives/flats/hang'
OUT = VP / 'derivatives/review/soft-charms-apparel'; OUT.mkdir(parents=True, exist_ok=True)
FONT = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
def font(s): return ImageFont.truetype(FONT, s)
EYE, DIST, VFOV, VH = 950.0, 2000.0, 75.0, 1280
FOC = (VH / 2) / math.tan(math.radians(VFOV / 2)); K = FOC / DIST
ZOOM = 2
BG = (64, 54, 78); PEGBOARD = (176, 168, 150); RAIL = (150, 150, 158)

R = {r['job_id']: r for r in csv.DictReader(open(VP / 'DELIVERABLES.tsv'), delimiter='\t')}
HS = {r['job_id']: r for r in csv.DictReader(open(HANG / '_status.tsv'), delimiter='\t')}

SHELF = ['toys/baby-muscles-grip-rattle', 'toys/fuzzy-theory-plush-and-clip', 'gear/bloblight-lamp-pair', 'studies/snugbug-nook', 'toys/peppermoon-crescent-light',
         'toys/phantom-picnic-pouch', 'toys/plushtosh-pillow-wrap', 'toys/nibbin-letter-board', 'toys/oddbean-learning-goods-slider-panel', 'toys/oddsock-club-letter-drawer',
         'toys/soft-apocalypse-blocks']
PEG = ['gear/blinkcase-orbit-charm', 'studies/static-bloom-ear-cuffs', 'gear/charmstorm-letter-studio', 'gear/clink-club-chime-bracelet', 'retail/velvet-comet-orbit-pouch', 'toys/loopie-charm-stand']
HANGER = ['gear/basement-ufo-star-jacket', 'gear/cloudberry-rain-loop-cape', 'retail/bohemian-blends-hangtag', 'retail/velvet-zip-letter-pockets', 'retail/odd-orchid-apparel']
LOOSE = ['gear/pogoform-play-furniture']

def dims(job):
    pm = R[job]['package_mm']
    try: w, h, d = [float(x) for x in pm.split('x')]
    except Exception: w, h, d = 300, 300, 100
    return w, h, d

def face(job): return Image.open(FACES / job.replace('/', '__') / 'face.png').convert('RGBA')
def mark(job, small=False):
    p = FACES / job.replace('/', '__') / ('mark-small.png' if small else 'mark.png')
    return Image.open(p).convert('RGBA') if p.exists() else None
def carrier(job):
    p = HANG / job.replace('/', '__') / 'flat.png'
    if not p.exists() or job not in HS: return None
    w, h = [float(x) for x in HS[job]['carrier_mm'].split()[0].split('x')]
    return Image.open(p).convert('RGBA'), (w, h), HS[job]['carrier']

def fit(im, wmm, hmm):
    s = min(wmm / im.width, hmm / im.height); return im.width * s, im.height * s

def put(cv, im, x, y, wmm, hmm):
    w, h = max(1, int(wmm * K)), max(1, int(hmm * K))
    r = im.resize((w, h), Image.LANCZOS); cv.paste(r, (int(x * K), int(y * K)), r)

def behind(im):
    b = ImageEnhance.Brightness(im).enhance(0.7); return b

def y_of(mm_above_floor):   # viewport row (at 1x) for a height above the floor at 2 m
    return VH / 2 - FOC * (mm_above_floor - EYE) / DIST

def row_canvas(width_mm, top_mm, bottom_mm, bg):
    W = int(width_mm * K); y0, y1 = y_of(top_mm), y_of(bottom_mm)
    cv = Image.new('RGB', (W, int(y1 - y0)), bg)
    return cv, y0

def mm_y(mm, y0):   # convert floor-height mm to canvas mm-units (canvas y in px / K)
    return (y_of(mm) - y0) / K

def draw_shelf():
    deck = 1000.0; lip = 38.0; gap = 40.0
    items = [(j, *fit(face(j), *dims(j)[:2])) for j in SHELF]
    width = sum(w for _, w, _ in items) + gap * (len(items) + 1)
    cv, y0 = row_canvas(width, deck + 700, deck - 120, BG); d = ImageDraw.Draw(cv)
    x = gap; place = []
    for j, w, h in items:
        dep = dims(j)[2]; sc = DIST / (DIST + dep)            # unit behind, one pack depth back
        f = face(j)
        put(cv, behind(f), x + 0.12 * w, mm_y(deck, y0) - h * sc - 0.05 * h, w * sc, h * sc)
        put(cv, f, x, mm_y(deck, y0) - h, w, h)
        place.append((j, x, w, h)); x += w + gap
    dy = mm_y(deck, y0) * K
    d.rectangle([0, dy, cv.width, dy + 20 * K], fill=(140, 120, 96))
    d.rectangle([0, dy - lip * K, cv.width, dy + 6 * K], fill=(232, 226, 210))
    return cv, place, 'Soft and early-years shelf · deck 1000 mm, 38 mm lip · second unit behind each facing'

def draw_peg():
    hook = 1450.0; gap = 60.0
    items = []
    for j in PEG:
        w, h, dep = dims(j); fw, fh = fit(face(j), w, h); items.append((j, fw, fh, dep))
    width = sum(i[1] + ((carrier(i[0]) or (0, (0, 0)))[1][0]) for i in items) + gap * (len(items) + 1)
    cv, y0 = row_canvas(width, hook + 80, hook - 560, PEGBOARD); d = ImageDraw.Draw(cv)
    for yy in range(0, cv.height, max(2, int(25 * K))):
        for xx in range(0, cv.width, max(2, int(25 * K))): d.point((xx, yy), fill=(140, 132, 118))
    x = gap; place = []
    for j, w, h, dep in items:
        loose = R[j]['package_format'] == 'loose'
        top = (mm_y(hook - 520, y0) - h) if loose else mm_y(hook, y0) + 12
        cx = (x + w / 2) * K
        f = face(j); sc = DIST / (DIST + 30)
        put(cv, behind(f), x + 8, top - 6, w * sc, h * sc)       # next card on the same peg
        put(cv, f, x, top, w, h)
        hy = mm_y(hook, y0) * K
        if loose:
            dy = mm_y(hook - 520, y0) * K; d.rectangle([x * K - 10, dy, (x + w) * K + 10, dy + 18 * K], fill=(120, 100, 80))
        else:
          d.line([(cx, hy), (cx, hy + 14 * K)], fill=(60, 60, 64), width=max(1, int(4 * K)))   # 150 mm wire hook seen end-on
          d.ellipse([cx - 4 * K, hy - 4 * K, cx + 4 * K, hy + 4 * K], fill=(220, 220, 226))
        c = carrier(j); cw = 0
        if c:
            im, (cw, chh), kind = c; put(cv, im, x + w + 6, top + (h - chh if loose else 10), cw, chh)
        place.append((j, x, w, h)); x += w + cw + gap
    return cv, place, 'Charms peg row · hooks at 1450 mm, the Loopie stand on the deck below · next card behind each facing · hang tag / base label at carrier size'

def draw_hanger():
    rail = 1650.0; gap = 120.0
    items = []
    for j in HANGER:
        w, h, dep = dims(j); fw, fh = fit(face(j), w, h); items.append((j, fw, fh))
    width = sum(i[1] for i in items) + gap * (len(items) + 1) + 200
    cv, y0 = row_canvas(width, rail + 120, rail - 1250, (92, 86, 98)); d = ImageDraw.Draw(cv)
    ry = mm_y(rail, y0) * K
    d.rectangle([0, ry - 12 * K, cv.width, ry + 12 * K], fill=RAIL)
    x = gap; place = []
    for j, w, h in items:
        top = mm_y(rail, y0) + 120
        cx = (x + w / 2) * K
        f = face(j)
        put(cv, behind(f), x + 40, top - 10, w * 0.97, h * 0.97)   # next garment on the rail
        # hanger: hook over the rail, 420 mm shoulder bar
        d.arc([cx - 30 * K, ry - 30 * K, cx + 30 * K, ry + 30 * K], 180, 360, fill=(40, 40, 44), width=max(1, int(6 * K)))
        d.line([(cx, ry + 12 * K), (cx, (top - 10) * K)], fill=(40, 40, 44), width=max(1, int(6 * K)))
        d.line([(cx - 210 * K, top * K), (cx, (top - 70) * K), (cx + 210 * K, top * K)], fill=(30, 30, 34), width=max(1, int(10 * K)))
        put(cv, f, x, top, w, h)
        c = carrier(j)
        if c:
            im, (cw, chh), kind = c; put(cv, im, x + w * 0.62, top + 40, cw, chh)
        place.append((j, x, w, h)); x += w + gap
    return cv, place, 'Apparel hanger rail · 1650 mm · next garment behind each facing · hang tag or header card at carrier size'

def gray_metrics(im):
    a = np.array(im.convert('RGBA')); m = a[..., 3] > 128
    g = np.array(ImageOps.grayscale(im.convert('RGB'))).astype(float)
    if not m.any(): return 0, 0
    inner = g[m]
    p5, p95 = np.percentile(inner, 5), np.percentile(inner, 95)
    return float(p95 - p5), float(inner.mean())

def marks_strip(jobs, bg, title):
    """Each mark at one-facing size: 55 % of the pack width at 2 m, original and mark-small, colour and gray."""
    cells = []; met = {}
    for j in jobs:
        w = dims(j)[0]; target_mm = min(0.55 * w, 330.0)   # a mark is never printed wider than a 600 mm header
        for small in (False, True):
            m = mark(j, small)
            if m is None: continue
            s = target_mm * K / m.width
            mm = m.resize((max(1, int(m.width * s)), max(1, int(m.height * s))), Image.LANCZOS)
            spread, meanL = gray_metrics(mm)
            met.setdefault(j, {})['small' if small else 'mark'] = dict(px=[mm.width, mm.height], gray_spread=round(spread, 1), gray_mean=round(meanL, 1))
            cells.append((j, small, mm))
    W = 0; rows = []
    for j, small, mm in cells:
        c = Image.new('RGB', (max(mm.width, 60) * 2 + 18, mm.height + 6), bg)
        c.paste(mm, (3, 3), mm); g = ImageOps.grayscale(mm.convert('RGB')).convert('RGB'); c.paste(g, (mm.width + 12, 3), mm)
        rows.append((j, small, c))
    # one row per mark, at ZOOM
    W = max(r[2].width for r in rows) * ZOOM + 270
    H = sum(max(r[2].height * ZOOM, 40) + 8 for r in rows) + 50
    sheet = Image.new('RGB', (W, H), (232, 230, 224)); d = ImageDraw.Draw(sheet)
    d.text((8, 6), title, fill=(20, 20, 20), font=font(18))
    y = 34
    for j, small, c in rows:
        cz = c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST)
        sheet.paste(cz, (260, y))
        d.text((8, y + 4), j.split('/')[-1][:30], fill=(20, 20, 20), font=font(13))
        d.text((8, y + 22), 'mark-small (fix)' if small else 'mark', fill=(170, 40, 40) if small else (60, 60, 60), font=font(12))
        y += max(cz.height, 40) + 8
    return sheet, met

def compose(cv, place, title, fname):
    z = cv.resize((cv.width * ZOOM, cv.height * ZOOM), Image.NEAREST)
    g = ImageOps.grayscale(z).convert('RGB')
    lab = Image.new('RGB', (z.width, 26), (232, 230, 224)); d = ImageDraw.Draw(lab)
    for j, x, w, h in place:
        d.text((int(x * K * ZOOM) + 2, 5), j.split('/')[-1][:max(4, int(w * K * ZOOM / 7))], fill=(20, 20, 20), font=font(12))
    out = Image.new('RGB', (z.width + 20, z.height * 2 + 26 * 2 + 70), (232, 230, 224)); d = ImageDraw.Draw(out)
    d.text((10, 8), f'{title}  ·  2 m, eye 950 mm, 75° vFOV, 1280 px viewport ({K:.3f} px/mm), shown {ZOOM}x nearest', fill=(20, 20, 20), font=font(16))
    out.paste(z, (10, 34)); out.paste(lab, (10, 34 + z.height))
    out.paste(g, (10, 34 + z.height + 30)); out.paste(lab, (10, 34 + 2 * z.height + 30))
    out.save(OUT / fname, optimize=True)

def carriers_sheet():
    items = [(j, *carrier(j)) for j in sorted(HS) if carrier(j)]
    gap = 30.0
    width = sum(c[1][0] for _, *c in [(i[0], i[1], i[2], i[3]) for i in items]) + gap * (len(items) + 1)
    hmax = max(i[2][1] for i in items)
    cv = Image.new('RGB', (int(width * K), int((hmax + 80) * K)), (176, 168, 150))
    x = gap
    for j, im, (w, h), kind in items:
        put(cv, im, x, 40, w, h); x += w + gap
    place = [(j, 0, 0, 0) for j, *_ in items]
    z = cv.resize((cv.width * 4, cv.height * 4), Image.NEAREST); g = ImageOps.grayscale(z).convert('RGB')
    out = Image.new('RGB', (z.width + 20, z.height * 2 + 200), (232, 230, 224)); d = ImageDraw.Draw(out)
    d.text((10, 8), f'Hang carriers at real size from 2 m ({K:.3f} px/mm), shown 4x nearest; colour then gray', fill=(20, 20, 20), font=font(16))
    out.paste(z, (10, 34)); out.paste(g, (10, 44 + z.height))
    y = 54 + 2 * z.height; x = 10
    for j, im, (w, h), kind in items:
        d.text((x, y), f'{j.split("/")[-1][:22]}  {kind} {w:.0f}x{h:.0f}', fill=(20, 20, 20), font=font(11)); y += 14
    out.save(OUT / 'carriers.png', optimize=True)
    return {j: dict(carrier=kind, mm=[w, h], px_2m=[round(w * K), round(h * K)]) for j, im, (w, h), kind in items}

if __name__ == '__main__':
    for fn, name in ((draw_shelf, 'shelf.png'), (draw_peg, 'peg.png'), (draw_hanger, 'hanger.png')):
        cv, place, title = fn(); compose(cv, place, title, name)
    met = {}
    sh, m1 = marks_strip(SHELF + LOOSE, BG, 'Marks at one-facing size (55 % of pack width, max 330 mm, at 2 m), colour | gray, 2x nearest · soft and early'); sh.save(OUT / 'marks-soft.png', optimize=True)
    sh, m2 = marks_strip(PEG + HANGER, PEGBOARD, 'Marks at one-facing size (55 % of pack width, max 330 mm, at 2 m), colour | gray, 2x nearest · charms and apparel'); sh.save(OUT / 'marks-charms-apparel.png', optimize=True)
    met.update(m1); met.update(m2)
    car = carriers_sheet()
    json.dump(dict(params=dict(eye_mm=EYE, distance_mm=DIST, vfov_deg=VFOV, viewport_h=VH, px_per_mm=round(K, 4), zoom=ZOOM),
                   marks=met, carriers=car), open(OUT / 'metrics.json', 'w'), indent=1)
    print('ok')

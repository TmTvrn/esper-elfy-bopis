#!/usr/bin/env python3
"""Game sheets of N7 shelf signs fitted to the real rail sizes (Astra, issue #1, 23:21 and 23:28).

usage (from anywhere):  python tools/workers/strip-labels/game.py [--queue QUEUE.json]

Sheet one (game-sheet-2k.webp): the ten undersize marks. Each sign keeps the ORIGINAL printed mark (unaltered,
linked) plus the brand name at 35 mm caps where the rail allows. The layout is tried in this order:
  1. mark left of the name, at 35 mm caps (or the sign's cap target);
  2. the pictogram above the name (narrow rail);
  3. smaller caps, to fit the width.
The price zone is an empty dashed box (no prices); prices stay separate.
Sheet two (sheet-2-2k.webp): the other N7 brands. Each applies its small lockup (mark-small.png; for Sunpogo and
Spark Twist, which have none, the brand lettering type-outlined.svg) on a provisional 630 x 100 rail.
The 40 mm studies (build.py) stay the masters.

Writes derivatives/shelf/n7/strip-labels/game/:
  <job>.svg, <job>.png          one sign at its exact mm (PNG at 4 px/mm, dpi tagged)
  game-sheet-2k.png/.webp/.json one scale for the sheet, mm ruler, cells
  sheet-2-2k.png/.webp/.json
The JSON gives each cell's px, mm size, job, text, text source and the price-zone rect (mm and px).
The repo root is found from this file (git rev-parse). Needs Pillow, numpy, cairosvg and fontTools.
"""
import argparse, csv, hashlib, io, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build as B   # shared helpers: REPO, VP, sha, rel, commit_of, cap_ratio, text_width_mm, queue_titles, luminance_of

OUT = os.path.join(B.VP, 'derivatives', 'shelf', 'n7', 'strip-labels', 'game')
FA = B.FACES
PXMM = 4.0
PAD = 6.0
# job: (W, H, price_w, cap target mm, rail note)
SHEET1 = {
 'retail/nutricoven-embercup': (630, 100, 110, 35, '630 x 100 rail, separate price space'),
 'retail/wildcell-brightseed': (630, 100, 110, 35, '630 x 100 rail; two columns share one 866 mm shelf, one sign'),
 'retail/icespore-nectar': (630, 100, 110, 35, '630 x 100 rail, separate price space'),
 'retail/citralore-kiosk': (630, 100, 110, 35, '630 x 100 rail, separate price space'),
 'retail/rootkind-kiosk': (630, 100, 110, 35, '630 x 100 rail, separate price space'),
 'retail/prismmilk-nectar': (650, 103, 110, 35, '650 x 103 across the four mini bottles'),
 'retail/solghee-sunspill': (298, 83, 67, 35, '298 x 83 for two columns including the price: 67 mm price zone on the right, left blank'),
 'retail/mintkind-kiosk': (150, 40, 0, 16, '150 x 40 badge in a 157 mm Star Post column; 14-16 mm caps for the 0.6 m checkout view'),
 'retail/licoria-kiosk': (150, 40, 0, 16, '150 x 40 badge in a 157 mm Star Post column; 14-16 mm caps for the 0.6 m checkout view'),
 'retail/solbird-grove': (1345, 243, 0, 90, 'wall sign 1345 x 243 (no price); 90 mm caps for the wall, larger than the shelf target'),
 'studies/red-mill-counter-tin': (630, 100, 110, 35, 'provisional 630 x 100 rail (no real rail given), separate price space'),
}
# optional descriptor line: job -> (text, source)
DESCRIPTORS = {'studies/red-mill-counter-tin': ('HOUSE SPICE', 'assortments.tsv size_basis "(Cinderpip / House Spice)"; the brand type.svg second line')}
SHEET2 = ['retail/zoomchews-nectar', 'retail/sunpogo-cooler-cans', 'retail/rare-candy-nectar', 'retail/solthread-sunbraid',
          'retail/forest-curlcrop', 'retail/flowstate-tideglass', 'retail/sweet-mycelia-kiosk', 'retail/petalfast-kiosk']
RAIL2 = (630, 100, 110, 'provisional 630 x 100 rail (no smaller real rail found in archive/gray-store/data/layout or derivatives/shelf)')


def img_size(p):
    if p.endswith('.svg'):
        vb = [float(v) for v in re.split(r'[\s,]+', re.search(r'viewBox="([^"]+)"', open(p).read()).group(1).strip())]
        return vb[2], vb[3]
    from PIL import Image
    return Image.open(p).size


def sign_svg(job, W, H, price_w, items, bg, out_dir):
    """items: list of ('image', path, x, y, w, h) or ('text', str, x, y, size, weight, fill, extra)."""
    parts = [f'<rect id="sign" x="0" y="0" width="{W:g}" height="{H:g}" fill="{bg}"/>']
    for it in items:
        if it[0] == 'image':
            _, p, x, y, w, h = it; r = os.path.relpath(p, out_dir)
            parts.append(f'<image id="mark" href="{r}" xlink:href="{r}" x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="xMidYMid meet"/>')
        else:
            _, t, x, y, size, weight, fill, extra = it
            parts.append(f'<text id="{extra.get("id", "name")}" x="{x:.2f}" y="{y:.2f}" font-family="Inter Display" font-weight="{weight}" '
                         f'font-size="{size:.3f}" fill="{fill}"{" text-anchor=" + chr(34) + extra["anchor"] + chr(34) if extra.get("anchor") else ""}>{t}</text>')
    price = None
    if price_w:
        px0 = W - price_w + 4; price = [round(px0, 2), 4.0, round(price_w - 8, 2), round(H - 8, 2)]
        stroke = '#888' if bg.startswith('#f') else '#9aa3ad'
        parts.append(f'<rect id="price-zone" x="{price[0]}" y="{price[1]}" width="{price[2]}" height="{price[3]}" rx="3" fill="none" '
                     f'stroke="{stroke}" stroke-width="1.2" stroke-dasharray="5 3"><title>price zone: left empty, prices stay separate</title></rect>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W:g}mm" height="{H:g}mm" viewBox="0 0 {W:g} {H:g}">\n'
           f'<title>{job} shelf sign {W:g} x {H:g} mm</title>\n' + '\n'.join(parts) + '\n</svg>\n')
    return svg, price


def layout_sheet1(job, spec, assort, titles):
    W, H, price_w, cap, note = spec
    brand = assort[job]['brand']; name = brand.upper()
    logo = os.path.join(FA, B.LOGO_OVERRIDE.get(job, f'{job.replace("/", "__")}/mark.png'))
    lw, lh = img_size(logo)
    dark = B.luminance_of(logo) > 185
    bg, ink = ('#1d2430', '#fbf5e8') if dark else ('#fbf6ec', '#1d1b1f')
    capk = B.cap_ratio(B.FONT)
    avail_w = W - price_w - 2 * PAD
    text_w = lambda c: B.text_width_mm(name, B.FONT, c / capk)
    # 1. side by side
    c = min(cap, H - 2 * PAD)
    mh = H - 2 * PAD; mw = min(mh * lw / lh, avail_w * 0.45); mh = mw * lh / lw
    desc = DESCRIPTORS.get(job)
    dcap = 9.0; capd = B.cap_ratio(B.FONT_D)
    desc_w = B.text_width_mm(desc[0], B.FONT_D, dcap / capd, 0.06) if desc else 0
    wm = B.WORDMARKS.get(job)
    if wm:   # Astra 00:33: the mark spells the brand; show it alone with its capitals at the cap target
        m = B.wordmark_metrics(logo, wm); x0, y0, x1, y1 = m['ink_bbox_px']; r = (y1 - y0) / m['cap_px']
        ink_h = min(cap * r, H - 2 * PAD)
        ink_w = ink_h * (x1 - x0) / (y1 - y0); room = avail_w - ((PAD + desc_w) if desc else 0)
        if ink_w > room:
            ink_h *= room / ink_w; ink_w = room
        tot = ink_w + ((PAD + desc_w) if desc else 0); xs = PAD + (avail_w - tot) / 2
        ix, iy, iw_, ih_, _ = B.place_ink(m, xs, (H - ink_h) / 2, ink_h)
        items = [('image', logo, ix, iy, iw_, ih_)]
        info = {'layout': 'wordmark alone, centred left of the price zone', 'treatment': B.T_WORDMARK,
                'cap_mm': round(ink_h / r, 1), 'name': None, 'logo': logo, 'wordmark': m}
        if desc:
            items.append(('text', desc[0], xs + ink_w + PAD, H / 2 + ink_h / 2, dcap / capd, 600, ink, {'id': 'descriptor'}))
            info.update(descriptor=desc[0], descriptor_source=desc[1], descriptor_cap_mm=dcap)
        return items, bg, info
    if mw + PAD + text_w(c) + ((PAD + desc_w) if desc else 0) <= avail_w:
        tot = mw + PAD + text_w(c) + ((PAD + desc_w) if desc else 0)
        x0 = PAD + (avail_w - tot) / 2
        items = [('image', logo, x0, (H - mh) / 2, mw, mh), ('text', name, x0 + mw + PAD, H / 2 + c / 2, c / capk, 800, ink, {})]
        info = {'layout': 'mark left of the name', 'treatment': B.T_ICON, 'cap_mm': round(c, 1), 'name': name, 'logo': logo}
        if desc:
            items.append(('text', desc[0], x0 + mw + PAD + text_w(c) + PAD, H / 2 + c / 2, dcap / capd, 600, ink, {'id': 'descriptor'}))
            info.update(descriptor=desc[0], descriptor_source=desc[1], descriptor_cap_mm=dcap)
        return items, bg, info
    # 1b. small badges (14-16 mm caps): shrink the mark into the width the name leaves
    if cap < 20:
        for c in (16, 15, 14):
            mw = avail_w - PAD - text_w(c)
            if mw >= 24:
                mh = min(H - 2 * PAD, mw * lh / lw); mw = mh * lw / lh
                x0 = PAD + (avail_w - (mw + PAD + text_w(c))) / 2
                items = [('image', logo, x0, (H - mh) / 2, mw, mh), ('text', name, x0 + mw + PAD, H / 2 + c / 2, c / capk, 800, ink, {})]
                return items, bg, {'layout': 'mark left of the name (badge)', 'treatment': B.T_ICON, 'cap_mm': c, 'name': name, 'logo': logo}
    # 2. pictogram above the name
    c = min(cap, (H - 3 * PAD) * 0.5)
    mh = H - 3 * PAD - c; mw = min(mh * lw / lh, avail_w); mh = mw * lh / lw
    while text_w(c) > avail_w and c > 6:
        c -= 0.5
    mh = min(H - 3 * PAD - c, mw * lh / lw); mw = mh * lw / lh
    cx = PAD + avail_w / 2
    items = [('image', logo, cx - mw / 2, PAD, mw, mh), ('text', name, cx, H - PAD, c / capk, 800, ink, {'anchor': 'middle'})]
    return items, bg, {'layout': 'pictogram above the name (narrow rail)', 'treatment': B.T_ICON, 'cap_mm': round(c, 1), 'name': name, 'logo': logo}


def layout_sheet2(job, assort):
    W, H, price_w, note = RAIL2
    d = os.path.join(FA, job.replace('/', '__'))
    lock = os.path.join(d, 'mark-small.png')
    src = 'mark-small.png (small lockup)'
    if not os.path.exists(lock):
        lock = os.path.join(d, 'type-outlined.svg'); src = 'type-outlined.svg (brand lettering; no mark-small.png)'
    lw, lh = img_size(lock)
    avail_w = W - price_w - 2 * PAD; mh = H - 2 * PAD; mw = min(mh * lw / lh, avail_w); mh = mw * lh / lw
    if lock.endswith('.svg'):
        bg = '#fbf6ec'
    else:
        bg = '#1d2430' if B.luminance_of(lock) > 185 else '#fbf6ec'
    items = [('image', lock, PAD + (avail_w - mw) / 2, (H - mh) / 2, mw, mh)]
    return items, bg, {'layout': 'small lockup, centred left of the price zone', 'treatment': 'small lockup alone (no typed name)', 'lockup_mm': [round(mw, 1), round(mh, 1)],
                       'name': assort[job]['brand'].upper(), 'logo': lock, 'lockup_source': src}, (W, H, price_w, note)


def render_png(svg, out_png, W, H):
    import cairosvg
    from PIL import Image
    with tempfile.TemporaryDirectory() as td:
        src = re.sub(r'((?:xlink:)?href)="(?!#)([^"]+)"', lambda m: f'{m.group(1)}="{os.path.normpath(os.path.join(OUT, m.group(2)))}"', svg)
        tp = os.path.join(td, 's.svg'); open(tp, 'w').write(src)
        im = Image.open(io.BytesIO(cairosvg.svg2png(url=tp, output_width=round(W * PXMM), output_height=round(H * PXMM), unsafe=True))).convert('RGB')
    im.save(out_png, dpi=(PXMM * 25.4, PXMM * 25.4), optimize=True)
    return im


def sheet(name, recs, title):
    from PIL import Image, ImageDraw, ImageFont
    A, M, G, RUL = 2048, 16, 28, 70
    best = None
    for s in [x / 100 for x in range(600, 50, -2)]:
        x = M; y = M + RUL; rowh = 0; ok = True; cells = []
        for r in recs:
            pw, ph = r['W'] * s, r['H'] * s
            if pw > A - 2 * M:
                ok = False; break
            if x + pw > A - M:
                x = M; y += rowh + G; rowh = 0
            cells.append((round(x), round(y), round(pw), round(ph))); x += pw + G; rowh = max(rowh, ph)
        if ok and y + rowh + 16 <= A - M - 30:
            best = (s, cells); break
    s, cells = best
    sh = Image.new('RGB', (A, A), (232, 230, 224)); d = ImageDraw.Draw(sh)
    f18 = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 18)
    f12 = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf', 13)
    for r, (x, y, w, h) in zip(recs, cells):
        im = Image.open(r['png_abs']).convert('RGB').resize((w, h), Image.LANCZOS); sh.paste(im, (x, y))
        r['cell'] = {'x': x, 'y': y, 'w': w, 'h': h}
        if r.get('price_zone_mm'):
            p = r['price_zone_mm']; r['price_zone_px'] = [round(x + p[0] * s), round(y + p[1] * s), round(p[2] * s), round(p[3] * s)]
        d.text((x + 2, y + h + 2), f"{r['job_id']} · {r['W']:g} x {r['H']:g} mm", fill=(60, 60, 60), font=f12)
    N = int((A - 2 * M) / s // 50 * 50); y0 = M + 40
    d.line([(M, y0), (M + N * s, y0)], fill=(30, 30, 30), width=2)
    step = 5 if s >= 1.2 else 10
    for mm in range(0, N + 1, step):
        x = M + mm * s; t = 18 if mm % 100 == 0 else (11 if mm % 50 == 0 else 6)
        d.line([(x, y0 - t), (x, y0)], fill=(30, 30, 30), width=2 if mm % 100 == 0 else 1)
        if mm % 100 == 0:
            d.text((x + 2, M), f'{mm} mm', fill=(30, 30, 30), font=f18)
    d.text((M, A - M - 24), f'{title} · {s:.3f} px/mm ({1 / s:.3f} mm/px) · dashed boxes = price zones, left empty', fill=(30, 30, 30), font=f18)
    png = os.path.join(OUT, f'{name}.png'); sh.save(png, optimize=True)
    wp = os.path.join(OUT, f'{name}.webp'); sh.save(wp, 'WEBP', quality=92, method=4)
    return s, png, wp


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument('--queue', default=os.environ.get('VP_QUEUE'))
    a = ap.parse_args(argv)
    os.makedirs(OUT, exist_ok=True)
    assort = {r['job_id']: r for r in csv.DictReader(open(os.path.join(B.VP, 'derivatives', 'shelf', 'n7', 'assortments.tsv')), delimiter='\t')}
    titles = B.queue_titles(a.queue)
    for sheet_name, jobs, title in (('game-sheet-2k', list(SHEET1), 'N7 game signs, sheet one: original marks on the real rails'),
                                    ('sheet-2-2k', SHEET2, 'N7 game signs, sheet two: small lockups on provisional 630 x 100 rails')):
        recs = []
        for job in jobs:
            if sheet_name == 'game-sheet-2k':
                W, H, price_w, cap, note = SHEET1[job]
                items, bg, info = layout_sheet1(job, SHEET1[job], assort, titles)
                text_src = ('none typed: the original wordmark carries the name, unaltered' if info.get('name') is None else
                            'derivatives/shelf/n7/assortments.tsv brand (matches the brand type.svg); mark = derivatives/faces original, unaltered')
            else:
                items, bg, info, (W, H, price_w, note) = layout_sheet2(job, assort)
                text_src = f'lettering inside the lockup: {info["lockup_source"]}'
            jd = job.replace('/', '__')
            svg, price = sign_svg(job, W, H, price_w, items, bg, OUT)
            sp = os.path.join(OUT, f'{jd}.svg'); open(sp, 'w').write(svg)
            pp = os.path.join(OUT, f'{jd}.png'); render_png(svg, pp, W, H)
            logo = info.pop('logo')
            recs.append({'job_id': job, 'brand': assort[job]['brand'], 'W': W, 'H': H, 'size_mm': [W, H], 'rail': note,
                         'svg': B.rel(sp), 'png': B.rel(pp), 'png_px_per_mm': PXMM, 'png_abs': pp, 'text': info.get('name'),
                         'text_source': text_src, 'price_zone_mm': price, **info,
                         'mark': {'path': B.rel(logo), 'sha256': B.sha(logo), 'commit': B.commit_of(logo), 'unaltered': True}})
        s, png, wp = sheet(sheet_name, recs, title)
        for r in recs:
            r.pop('png_abs')
        json.dump({'title': title, 'status': 'ready', 'sheet': {'png': B.rel(png), 'webp': B.rel(wp), 'size_px': [2048, 2048],
                   'px_per_mm': round(s, 4), 'mm_per_px': round(1 / s, 4), 'ruler': 'top, mm'},
                   'rules': 'Astra issue #1 00:33: a mark that is itself a wordmark appears alone at the cap target, never followed by the typed name; icons keep icon + one name. 23:21 and 23:28: group facings of one SKU under one sign, never span another brand, pictogram above the name on narrow rails, prices separate (empty dashed price zone), 35 mm caps on the roomier shelves, original printed marks unaltered',
                   'masters': 'the 40 mm studies in derivatives/shelf/n7/strip-labels/ stay the masters', 'cells': recs,
                   'tool': f'{B.VPR}/tools/workers/strip-labels/game.py', 'regenerate': f'python {B.VPR}/tools/workers/strip-labels/game.py'},
                  open(os.path.join(OUT, f'{sheet_name}.json'), 'w'), indent=1, ensure_ascii=False)
        print(sheet_name, f'{s:.3f} px/mm')
        for r in recs:
            print(f"  {r['job_id']}: {r['W']}x{r['H']} {r.get('layout')} cap {r.get('cap_mm', '-')} lockup {r.get('lockup_mm', '-')} cell {r['cell']}")


if __name__ == '__main__':
    sys.exit(main())

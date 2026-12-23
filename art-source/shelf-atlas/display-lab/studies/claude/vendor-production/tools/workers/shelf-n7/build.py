#!/usr/bin/env python3
"""N7 shared shelves: two thematic assortments + a scale guide, re-runnable from derivatives/shelf/n7/assortments.tsv.

usage (from anywhere):  python tools/workers/shelf-n7/build.py [--no-render]

1. For every TSV row it looks for committed N7 art (git ls-files): a flats/n7 atlas (wrap, pouch or sticker faces),
   else a faces/<job>/mark-small.png or mark.png decal, else it builds a labelled EMPTY slot. Prepared textures go
   to derivatives/shelf/n7/textures/ with a JSON record (sources by repo path + sha256).
2. It writes scene.json (repo-relative URLs) for tools/workers/shelf-n7/shelf.html, serves the repo root on
   127.0.0.1:5240, renders both assortments with drive.mjs (headless Chromium, SwiftShader), stops the server, and
   writes colour + gray renders to derivatives/shelf/n7/renders/.
3. It measures a legibility threshold on the committed marks and writes scale-guide.png / scale-guide.md / scale-guide.json.
"""
import argparse, csv, hashlib, io, json, math, os, subprocess, sys, time
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
REPO = subprocess.check_output(['git', '-C', VP, 'rev-parse', '--show-toplevel'], text=True).strip()
OUT = os.path.join(VP, 'derivatives', 'shelf', 'n7')
TEX = os.path.join(OUT, 'textures')
FL = os.path.join(VP, 'derivatives', 'flats', 'n7')
FA = os.path.join(VP, 'derivatives', 'faces')
# game camera (archive/gray-store/src/render/cameras.js FIELD_OF_VIEW = 75, vertical) on a 1080-px-tall viewport
GAME_FOV, VIEW_H = 75.0, 1080
# Legibility threshold, pinned at the published 9 px (scale guide v1, used by Astra for shelf labels).
# The measured median is still reported, for information only. Override with --threshold-px.
THRESHOLD_PX = 9
def px_per_mm_at(dist_mm): return VIEW_H / (2 * dist_mm * math.tan(math.radians(GAME_FOV / 2)))

def rel(p): return os.path.relpath(p, REPO)
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
TRACKED = set(subprocess.check_output(['git', '-C', REPO, 'ls-files', rel(FL), rel(FA)], text=True).split())
def tracked(p): return rel(p) in TRACKED

def font(n):
    for f in ('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()

def crop_uv(im, uv):
    W, H = im.size; u0, v0, u1, v1 = uv
    return im.crop((round(u0 * W), round(v0 * H), round(u1 * W), round(v1 * H)))

def prepare(row):
    """Return the product's texture record (kind, file, sizes) or an EMPTY record."""
    jd = row['job_id'].replace('/', '__'); fd = os.path.join(FL, jd)
    aj, ap = os.path.join(fd, 'atlas.json'), os.path.join(fd, 'atlas.png')
    rec = {'job_id': row['job_id'], 'brand': row['brand'], 'form': row['form']}
    ROUND = ('can', 'jar', 'tin', 'tub', 'bottle', 'cup')
    if row.get('art') == 'face':   # counter displays and printed glass: the extracted faces on a matching proxy
        ft = {n: rel(os.path.join(FA, jd, n)) for n in ('face.png', 'face-2.png', 'face-3.png') if tracked(os.path.join(FA, jd, n))}
        if ft:
            main_face = ft.get('face-2.png') if row['form'] == 'carrier4' else ft.get('face.png')
            rec.update(kind='face', faces=ft, texture=main_face, sources=[{'path': v, 'sha256': sha(os.path.join(REPO, v))} for v in ft.values()],
                       note='extracted faces on a proxy matching the face form (see size_basis)')
            return rec
    if row.get('art', 'auto') != 'mark' and tracked(aj) and tracked(ap):
        a = json.load(open(aj)); im = Image.open(ap).convert('RGBA'); faces = a['faces']
        rec['sources'] = [{'path': rel(ap), 'sha256': sha(ap)}, {'path': rel(aj), 'sha256': sha(aj)}]
        rec['atlas_px_per_mm'] = a.get('px_per_mm'); rec['atlas_side_px'] = max(im.size)
        if row['form'] == 'carton' and all(k in faces for k in ('front', 'back', 'left', 'right', 'top', 'bottom')):
            rec['kind'] = 'box6'; rec['faces'] = {}
            for k in ('right', 'left', 'top', 'bottom', 'front', 'back'):
                fp = os.path.join(TEX, f'{jd}-{k}.png'); crop_uv(im, faces[k]['uv']).save(fp, optimize=True); rec['faces'][k] = rel(fp)
            rec['texture'] = rec['faces']['front']; return rec
        if row['form'] == 'throw' and 'front' in faces:
            strip = crop_uv(im, faces['front']['uv']); rec['kind'] = 'decal'; rec['decal_mm'] = faces['front']['size_mm']
        elif row['form'] in ROUND and 'front' in faces and 'back' in faces and 'left' not in faces:
            f, b = crop_uv(im, faces['front']['uv']), crop_uv(im, faces['back']['uv'])
            b = b.resize((round(b.width * f.height / b.height), f.height)); strip = Image.new('RGBA', (f.width + b.width, f.height)); strip.paste(f, (0, 0)); strip.paste(b, (f.width, 0))
            fw, bw = faces['front']['size_mm'][0], faces['back']['size_mm'][0]
            rec['kind'] = 'wrap'; rec['wrap_mm'] = [fw + bw, faces['front']['size_mm'][1]]; rec['front_fraction'] = [0.0, fw / (fw + bw)]
        elif 'wrap' in faces:
            strip = crop_uv(im, faces['wrap']['uv']); rec['kind'] = 'wrap'; rec['wrap_mm'] = faces['wrap']['size_mm']
        elif all(k in faces for k in ('left', 'front', 'right', 'back')) and row['form'] in ROUND:
            parts = [crop_uv(im, faces[k]['uv']) for k in ('left', 'front', 'right', 'back')]
            h = max(p.height for p in parts); parts = [p.resize((round(p.width * h / p.height), h)) for p in parts]
            strip = Image.new('RGBA', (sum(p.width for p in parts), h)); x = 0
            for p in parts: strip.paste(p, (x, 0)); x += p.width
            rec['kind'] = 'wrap'; rec['wrap_mm'] = [sum(faces[k]['size_mm'][0] for k in ('left', 'front', 'right', 'back')), faces['front']['size_mm'][1]]
            rec['front_fraction'] = [faces['left']['size_mm'][0] / rec['wrap_mm'][0], (faces['left']['size_mm'][0] + faces['front']['size_mm'][0]) / rec['wrap_mm'][0]]
        elif 'front' in faces and 'back' in faces:
            strip = crop_uv(im, faces['front']['uv']); back = crop_uv(im, faces['back']['uv'])
            rec['kind'] = 'box'; rec['front_mm'] = faces['front']['size_mm']
            bp = os.path.join(TEX, f'{jd}-back.png'); back.save(bp, optimize=True); rec['back'] = rel(bp)
        elif 'front' in faces:
            strip = crop_uv(im, faces['front']['uv']); rec['kind'] = 'decal'; rec['decal_mm'] = faces['front']['size_mm']
        else:
            return dict(rec, kind='empty', reason='atlas has no usable faces')
        tp = os.path.join(TEX, f'{jd}.png'); strip.save(tp, optimize=True); rec['texture'] = rel(tp)
        return rec
    for m in ('mark-small.png', 'mark.png'):
        mp = os.path.join(FA, jd, m)
        if tracked(mp):
            why = 'art override in assortments.tsv (face on hold): the brand mark as a decal' if row.get('art') == 'mark' else 'no committed flat: the one-facing mark as a decal'
            rec.update(kind='mark', texture=rel(mp), sources=[{'path': rel(mp), 'sha256': sha(mp)}], note=why); return rec
    # EMPTY slot: a labelled card
    im = Image.new('RGB', (600, 300), (236, 232, 224)); d = ImageDraw.Draw(im)
    d.rectangle([4, 4, 595, 295], outline=(150, 140, 130), width=4)
    d.text((24, 40), 'EMPTY SLOT', fill=(120, 110, 100), font=font(48)); d.text((24, 120), row['brand'], fill=(60, 50, 45), font=font(40)); d.text((24, 190), row['job_id'], fill=(110, 100, 90), font=font(28))
    tp = os.path.join(TEX, f'empty-{jd}.png'); im.save(tp, optimize=True)
    rec.update(kind='empty', texture=rel(tp), reason='no committed N7 flat or face'); return rec

def mark_threshold(path):
    """Smallest mark height (px) at which the mark survives: IoU >= 0.8 between its 256-px alpha mask and the mask
    after downsampling to h px (box filter) and upsampling back."""
    im = Image.open(path).convert('RGBA'); a = im.getchannel('A')
    if a.getextrema()[0] == 255:   # opaque mark: use luminance contrast to its median
        g = np.array(ImageOps.grayscale(im)).astype(float); a = Image.fromarray(((np.abs(g - np.median(g)) > 40) * 255).astype(np.uint8))
    bb = a.getbbox(); a = a.crop(bb); W0 = max(8, round(a.width * 256 / a.height))
    ref = np.array(a.resize((W0, 256), Image.LANCZOS)) > 127
    for h in range(4, 129):
        w = max(1, round(W0 * h / 256))
        small = a.resize((W0, 256), Image.LANCZOS).resize((w, h), Image.BOX).resize((W0, 256), Image.BILINEAR)
        m = np.array(small) > 127
        iou = (m & ref).sum() / max(1, (m | ref).sum())
        if iou >= 0.8: return h, round(float(iou), 3)
    return None, None

def main():
    global THRESHOLD_PX
    ap = argparse.ArgumentParser(); ap.add_argument('--no-render', action='store_true')
    ap.add_argument('--threshold-px', type=int, default=9, help='legibility threshold in px (default: the published 9 px)'); a = ap.parse_args()
    THRESHOLD_PX = a.threshold_px
    os.makedirs(TEX, exist_ok=True); os.makedirs(os.path.join(OUT, 'renders'), exist_ok=True)
    for f in os.listdir(TEX): os.remove(os.path.join(TEX, f))   # textures are rebuilt from the TSV every run
    rows = list(csv.DictReader(open(os.path.join(OUT, 'assortments.tsv')), delimiter='\t'))
    items = []
    for r in rows:
        rec = prepare(r)
        for k in ('w_mm', 'h_mm', 'd_mm', 'label_h_mm'): rec[k] = float(r[k])
        rec.update(assortment=r['assortment'], level=int(r['level']), pos=int(r['pos']), body=r['body'], size_basis=r['size_basis'], provisional='provisional' in r['size_basis'])
        if rec.get('texture'):   # records live only under derivatives/shelf/n7/textures/, never next to a face or flat file
            jd = r['job_id'].replace('/', '__')
            json.dump({k: rec.get(k) for k in ('job_id', 'kind', 'texture', 'faces', 'sources', 'note', 'reason')}, open(os.path.join(TEX, f'{jd}-{rec["kind"]}.json'), 'w'), indent=1)
        items.append(rec)
    SHELF = {'night-market-cold': {'title': 'Night Market cold · drinks, freezer and sweets', 'levels_m': [0.30, 0.62, 0.94], 'depth_mm': 420},
             'tasting-counter': {'title': 'Tasting counter · jars, dips, tins and mixers', 'levels_m': [0.55, 0.90, 1.25], 'depth_mm': 380}}
    scene = {'run_mm': 1200, 'assortments': {}}
    for key, s in SHELF.items():
        lv = {}
        for it in sorted([i for i in items if i['assortment'] == key], key=lambda i: (i['level'], i['pos'])):
            lv.setdefault(it['level'], []).append(it)
        for L, its in lv.items():
            used = sum(i['w_mm'] for i in its); gap = (1200 - used) / (len(its) + 1)
            x = -600 + gap
            for i in its:
                i['x_mm'] = round(x + i['w_mm'] / 2, 1); x += i['w_mm'] + gap
                i['fits_run'] = gap >= 10
        scene['assortments'][key] = dict(s, items=[i for i in items if i['assortment'] == key])
    json.dump(scene, open(os.path.join(OUT, 'scene.json'), 'w'), indent=1)
    if not a.no_render:
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', '5240', '--bind', '127.0.0.1', '--directory', REPO], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.0)
        try:
            outs = []
            for key in SHELF:
                outs += [rel(os.path.join(OUT, 'scene.json')), key, rel(os.path.join(OUT, 'renders'))]
            subprocess.run(['node', os.path.join(HERE, 'drive.mjs'), *outs], check=True)
        finally:
            srv.terminate(); srv.wait()
        for f in sorted(os.listdir(os.path.join(OUT, 'renders'))):
            if f.endswith('.png') and not f.endswith('-gray.png'):
                p = os.path.join(OUT, 'renders', f); ImageOps.grayscale(Image.open(p).convert('RGB')).save(p[:-4] + '-gray.png', optimize=True)
    scale_guide(items)

FORM_ROWS = [('can', 'retail/sporesip-nectar'), ('cup', 'retail/ghost-cream-kiosk'), ('tub', 'retail/fireroot-kiosk'), ('pouch', 'retail/solarchew-kiosk'),
             ('jar band', 'retail/bluebellion-kiosk'), ('tin', 'retail/nutricoven-embercup'), ('sticker', 'retail/solghee-sunspill'), ('plaque', None)]

def mark_mm(it):
    """Brand mark height on the pack front, in mm.
    Decal products: the decal's printed height as placed in shelf.html (72 % of the front width, capped at 60 % of the height).
    Printed art: faces/<job>/mark-small.png or mark.png is found on the front print by multiscale template matching
    (grayscale, normalised correlation >= 0.4, best of mark.png and mark-small.png); the matched height over the print's px/mm gives mm."""
    import cv2
    jd = it['job_id'].replace('/', '__')
    cands = [p for p in (os.path.join(FA, jd, 'mark.png'), os.path.join(FA, jd, 'mark-small.png')) if tracked(p)]
    mp = cands[-1] if cands else None   # mark-small (the one-facing mark) for the threshold when it exists
    if not mp or it['kind'] == 'empty': return None, None, None
    m = Image.open(mp).convert('RGBA'); m = m.crop(m.getbbox())
    if it['kind'] == 'mark':
        pw = 0.72 * it['w_mm']; ph = pw * m.height / m.width
        if ph > 0.6 * it['h_mm']: ph = 0.6 * it['h_mm']
        return round(ph, 1), mp, 'decal as placed'
    if it['kind'] == 'face' and it['form'] in ('dispenser', 'carrier4'):
        # the nameplate face is the brand lettering: height of the light-ink text band on the plate
        g = np.array(ImageOps.grayscale(Image.open(os.path.join(REPO, it['texture'])).convert('RGB'))).astype(float)
        rows = (g > max(170, np.percentile(g, 85))).mean(1) > 0.02
        runs, start = [], None
        for y, on in enumerate(list(rows) + [False]):
            if on and start is None: start = y
            if not on and start is not None: runs.append((y - start, start)); start = None
        if runs:
            hpx = max(runs)[0]; return round(hpx / g.shape[0] * it['label_h_mm'], 1), mp, f'light-ink text band {hpx} of {g.shape[0]} px on the {os.path.basename(it["texture"])} nameplate x {it["label_h_mm"]:g} mm'
    tex = Image.open(os.path.join(REPO, it['texture'])).convert('RGBA')
    if it['kind'] == 'wrap' and 'front_fraction' in it:
        f0, f1 = it['front_fraction']; tex = tex.crop((round(f0 * tex.width), 0, round(f1 * tex.width), tex.height))
    print_h_mm = it['decal_mm'][1] if it['kind'] == 'decal' else (it['front_mm'][1] if it['kind'] == 'box' and it.get('front_mm') else it['label_h_mm'])
    if it['kind'] == 'box6': print_h_mm = it['h_mm']
    ppm = tex.height / print_h_mm
    bg = Image.new('RGB', tex.size, (128, 128, 128)); bg.paste(tex, (0, 0), tex); T = cv2.cvtColor(np.array(bg), cv2.COLOR_RGB2GRAY)
    best = (-1, None)
    for cp in cands:
      m = Image.open(cp).convert('RGBA'); m = m.crop(m.getbbox())
      mb = Image.new('RGB', m.size, (128, 128, 128)); mb.paste(m, (0, 0), m); M0 = cv2.cvtColor(np.array(mb), cv2.COLOR_RGB2GRAY)
      for f in np.linspace(0.08, 1.0, 47):
        h = int(round(T.shape[0] * f)); w = int(round(M0.shape[1] * h / M0.shape[0]))
        if h < 8 or w < 8 or w > T.shape[1] or h > T.shape[0]: continue
        r = cv2.matchTemplate(T, cv2.resize(M0, (w, h), interpolation=cv2.INTER_AREA), cv2.TM_CCOEFF_NORMED).max()
        if r > best[0]: best = (r, h)
    if best[0] < 0.4: return None, mp, f'mark not found on the front print (best match {best[0]:.2f})'
    return round(best[1] / ppm, 1), mp, f'matched on the front print (r = {best[0]:.2f})'

RECORD_FIRST = {'retail/licoria-kiosk', 'retail/bloom-tonic-kiosk', 'retail/wildcell-brightseed', 'retail/solghee-sunspill', 'retail/rootkind-kiosk',
                'retail/solbird-grove', 'retail/solthread-sunbraid', 'retail/rare-candy-nectar', 'retail/sunpogo-cooler-cans', 'retail/prismmilk-nectar'}

def record_mark_mm(it):
    """Mark height from the committed records instead of pixels on the print:
    a) mark.json 'derived from face.png (crop ...)' or a face-px crop  -> mark px over face.png px x printed face height;
    b) mark.json crop_rect / grabCut in master px + face.json crop_quad or unwrap y-range (master px) -> ratio of master spans;
    c) otherwise the brand lettering placed on the flat: <image id="type"> in flat.svg (mm, meet-fitted to type-outlined.svg's viewBox)."""
    import re
    jd = it['job_id'].replace('/', '__'); fd = os.path.join(FA, jd)
    print_h = it['decal_mm'][1] if it['kind'] == 'decal' else (it['front_mm'][1] if it['kind'] == 'box' and it.get('front_mm') else it['label_h_mm'])
    mj, fj, mp = os.path.join(fd, 'mark.json'), os.path.join(fd, 'face.json'), os.path.join(fd, 'mark.png')
    if tracked(mj) and tracked(fj) and tracked(mp):
        m, f = json.load(open(mj)), json.load(open(fj)); meth = m.get('method') or ''
        mb = Image.open(mp).getbbox(); mh = mb[3] - mb[1]; fw, fh = f['output_size']
        c = re.search(r'crop \[(\d+), (\d+), (\d+), (\d+)\]', meth)
        if 'derived from face.png' in meth or (c and int(c.group(1)) + int(c.group(3)) <= fw and int(c.group(2)) + int(c.group(4)) <= fh and not m.get('crop_rect')):
            return round(mh / fh * print_h, 1), f'mark.json crop in face.png px: {mh} of {fh} px x {print_h:g} mm printed'
        fq = f.get('crop_quad'); u = re.search(r'\[\[(\d+), (\d+), (\d+), (\d+), \d+\]', f.get('method') or '')
        span = (max(p[1] for p in fq) - min(p[1] for p in fq)) if fq else (int(u.group(4)) - int(u.group(3)) if u else None)
        if span is None and 'grabCut' in (f.get('method') or ''): span = fh   # grabCut faces are 1:1 crops of the master
        if span and (m.get('crop_rect') or 'grabCut' in meth or c):
            return round(mh / span * print_h, 1), f'mark.json master-px height {mh} over the face span {span:g} px (face.json) x {print_h:g} mm printed'
    fl = os.path.join(FL, jd, 'flat.svg')
    if tracked(fl):
        svg = open(fl).read(); t = re.search(r'<image id="type" x="[^"]+" y="[^"]+" width="([^"]+)" height="([^"]+)" href="([^"]+)"', svg)
        if t:
            w, h = float(t.group(1)), float(t.group(2)); ts = os.path.normpath(os.path.join(os.path.dirname(fl), t.group(3)))
            vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', open(ts).read()).group(1).split()]
            k = min(w / vb[2], h / vb[3]); return round(vb[3] * k, 1), f'type-outlined.svg placed on flat.svg at {w:g} x {h:g} mm (meet) = {vb[3] * k:.1f} mm lettering'
    return None, 'no record'

def scale_guide(items):
    by = {i['job_id']: i for i in items}
    thresholds = {}
    for i in items:
        mm, mp, how = mark_mm(i)
        rmm, rhow = record_mark_mm(i) if i['kind'] not in ('empty', 'mark') else (None, None)
        i['mark_mm_match'] = mm; i['mark_mm_record'] = rmm
        if i['job_id'] in RECORD_FIRST and rmm: mm, how = rmm, rhow
        elif i['job_id'] in RECORD_FIRST: how = (how or '') + f'; record: {rhow}'
        i['mark_mm'] = mm; i['mark_how'] = how
        if not mp:
            mp = next((p for p in (os.path.join(FA, i['job_id'].replace('/', '__'), n) for n in ('mark-small.png', 'mark.png')) if tracked(p)), None)
        if mp: thresholds[i['job_id']] = mark_threshold(mp)
    hs = sorted(h for h, _ in thresholds.values() if h)
    measured = hs[len(hs) // 2] if hs else None
    T = THRESHOLD_PX
    p2m, p165 = px_per_mm_at(2000), px_per_mm_at(1650)
    rows = []
    for i in items:
        mm = i['mark_mm']
        rec = {'job_id': i['job_id'], 'brand': i['brand'], 'form': i['form'], 'pack_mm': [i['w_mm'], i['h_mm'], i['d_mm']], 'provisional': i['provisional'], 'art': i['kind'], 'mark_mm': mm, 'mark_measure': i.get('mark_how'), 'mark_mm_template_match': i.get('mark_mm_match'), 'mark_mm_from_records': i.get('mark_mm_record')}
        if mm:
            rec['px_at_2m'] = round(mm * p2m, 1); rec['px_at_1_65m'] = round(mm * p165, 1)
            if i.get('atlas_px_per_mm'):
                for dec in (512, 1024): rec[f'px_at_{dec}_decode'] = round(mm * i['atlas_px_per_mm'] * dec / i['atlas_side_px'], 1)
            th = thresholds.get(i['job_id'], (None, None))[0]
            rec['own_threshold_px'] = th
            rec['flag'] = [k for k in ('px_at_2m', 'px_at_512_decode', 'px_at_1024_decode') if rec.get(k) is not None and rec[k] < T]
            if th and rec['px_at_2m'] < th: rec['detail_note'] = f'its own detail needs {th} px'
        rows.append(rec)
    json.dump({'threshold_px': T, 'threshold_rule': 'pinned at the published 9 px (THRESHOLD_PX in tools/workers/shelf-n7/build.py, --threshold-px to override)', 'measured_median_px': measured, 'measured_median_rule': 'informational: median over committed marks of the smallest height at which the mark survives a down/up-sample with IoU >= 0.8',
               'per_mark_threshold_px': {k: v[0] for k, v in thresholds.items()}, 'px_per_mm_at_2m': round(p2m, 4), 'px_per_mm_at_1_65m': round(p165, 4),
               'camera': f'game FOV {GAME_FOV} deg vertical, {VIEW_H}-px-tall viewport', 'rows': rows}, open(os.path.join(OUT, 'scale-guide.json'), 'w'), indent=1)
    # ---- sheet: one ruler row per form
    S = 2.0; RW = 1800; rh = 300; sheet = Image.new('RGB', (RW, 90 + rh * len(FORM_ROWS)), 'white'); d = ImageDraw.Draw(sheet)
    d.text((20, 20), f'N7 scale guide · game mm · ruler at {S:g} px/mm · legibility threshold {T} px (pinned; measured median {measured} px, informational) · game camera {GAME_FOV:g}° on {VIEW_H} px: {p2m:.3f} px/mm at 2 m', fill='black', font=font(22))
    for n, (form, job) in enumerate(FORM_ROWS):
        y0 = 70 + n * rh; d.line([(0, y0), (RW, y0)], fill=(200, 200, 200))
        it = by.get(job) if job else None
        if it is None:
            w, h, mm = 200.0, 60.0, 36.0; name = 'shelf plaque (generic, provisional 200 × 60, 36 mm lettering)'; art = None
        else:
            w = it['w_mm'] * (math.pi if form not in ('pouch', 'sticker') else 1) / (4 if form not in ('pouch', 'sticker') else 1)
            h = it['label_h_mm'] if form != 'sticker' else 48.0; w = 40.0 if form == 'sticker' else w
            mm = it['mark_mm']; name = f"{it['brand']} · {it['job_id']} · pack {it['w_mm']:g} × {it['h_mm']:g} mm{' (provisional)' if it['provisional'] else ''}"
            art = os.path.join(REPO, it['texture']) if it.get('texture') and it['kind'] != 'empty' else None
        x0 = 30; bw, bh = round(w * S), round(h * S)
        if bh > rh - 70: k = (rh - 70) / bh; bw, bh = round(bw * k), round(bh * k); scale_note = f' (drawn at {S * k:.2f} px/mm)'
        else: scale_note = ''
        if art:
            im = Image.open(art).convert('RGB')
            if it['kind'] == 'wrap' and 'front_fraction' in it:
                f0, f1 = it['front_fraction']; im = im.crop((round(f0 * im.width), 0, round(f1 * im.width), im.height))
            sheet.paste(im.resize((bw, bh)), (x0, y0 + 40))
        else:
            d.rectangle([x0, y0 + 40, x0 + bw, y0 + 40 + bh], outline=(150, 140, 130), width=2); d.text((x0 + 6, y0 + 46), 'no art yet', fill=(120, 110, 100), font=font(16))
        for t in range(0, int(h) + 1, 10):   # mm ruler
            yy = y0 + 40 + bh - round(t * bh / h); d.line([(x0 + bw + 6, yy), (x0 + bw + (16 if t % 50 == 0 else 11), yy)], fill='black')
        d.text((x0, y0 + 8), f'{form.upper()} · {name}{scale_note}', fill='black', font=font(18))
        tx = 520
        if mm:
            p2 = mm * p2m; line = [f'front {w:.0f} × {h:.0f} mm', f'mark height {mm} mm', f'{p2:.1f} px at 2 m · {mm * p165:.1f} px at 1.65 m']
            if it and it.get('atlas_px_per_mm'):
                line.append(f"texture: {mm * it['atlas_px_per_mm'] * 512 / it['atlas_side_px']:.1f} px at 512 decode · {mm * it['atlas_px_per_mm'] * 1024 / it['atlas_side_px']:.1f} px at 1024")
            ok = p2 >= T; line.append(('OK' if ok else 'UNDER THRESHOLD') + f' at 2 m (threshold {T} px)')
            for k, l in enumerate(line): d.text((tx, y0 + 50 + 30 * k), l, fill=(0, 120, 0) if (k == len(line) - 1 and ok) else ((190, 0, 0) if k == len(line) - 1 else 'black'), font=font(18))
            mpth = os.path.join(FA, job.replace('/', '__'), 'mark.png') if job else None
            if mpth and os.path.exists(mpth):   # the mark as it lands at 2 m, shown 4x nearest
                m = Image.open(mpth).convert('RGBA'); bb = m.getbbox(); m = m.crop(bb); hh = max(1, round(p2)); ww = max(1, round(m.width * hh / m.height))
                small = m.resize((ww, hh), Image.BOX).resize((ww * 4, hh * 4), Image.NEAREST)
                bg = Image.new('RGB', small.size, (128, 128, 128)); bg.paste(small, (0, 0), small)
                sheet.paste(bg, (1250, y0 + 50)); d.text((1250, y0 + 20), 'mark at 2 m (4× nearest)', fill='black', font=font(16))
        else:
            d.text((tx, y0 + 50), f'front {w:.0f} × {h:.0f} mm · mark height {mm or "n/a"} mm' + (f' → {mm * p2m:.1f} px at 2 m' if mm else ' (no committed mark yet)'), fill='black', font=font(18))
            if not job: d.text((tx, y0 + 80), f'{36 * p2m:.1f} px at 2 m · {"OK" if 36 * p2m >= T else "UNDER THRESHOLD"} (threshold {T} px)', fill='black', font=font(18))
    sheet.save(os.path.join(OUT, 'scale-guide.png'), optimize=True)
    flagged = [r for r in rows if r.get('flag')]
    L = ['# N7 scale guide', '', f'Generated by `tools/workers/shelf-n7/build.py` from `assortments.tsv`. Sizes are game mm. **Every pack size here is provisional** (see `size_basis` in the TSV); Astra owns the final numbers.', '',
         '- **Projection.** Projection is face-on at the stated distance and ignores the vertical viewing angle to each shelf level; '
         'the 1.65 m column is a viewing distance, not an eye height. Live eyes: standing 1.65 m (`archive/gray-store/src/game/player-state.js` `PLAYER.eyeHeight`), cart 0.95 m.',
         f'- **Viewing scale.** The game camera has a 75° vertical FOV (`archive/gray-store/src/render/cameras.js`). On a 1080-px-tall view that gives {p2m:.3f} px per mm at 2 m and {p165:.3f} at 1.65 m. A mark *h* mm tall lands at *h* × {p2m:.3f} px at 2 m.',
         f'- **Legibility threshold: {T} px, pinned** at the published value. It is the `THRESHOLD_PX` constant (or `--threshold-px`) in `tools/workers/shelf-n7/build.py`, because Astra sizes the shelf labels from it, so a rebuild must not move it. A product is flagged when its mark lands under {T} px.',
         f'- **Measured median: {measured} px** (informational; the threshold stays {T} px per the published guide). Each committed mark is shrunk to *h* px (box filter) and scaled back up. The median of the smallest *h* where the result still overlaps the original shape by at least 80% (IoU) is taken over {len(hs)} marks (mark-small.png where it exists). Per-mark values (the size each mark\'s own detail needs; very high values come from fine texture rather than lettering): ' + ', '.join(f'{k.split("/")[1]} {v[0]}' for k, v in thresholds.items()) + '.',
         '- **Texture decode.** px at 512 / 1024 is the mark height in mm × the pack atlas px/mm × (512 or 1024) / atlas side. That is the mark\'s height in texels when the game loads that atlas downscaled to 512 or 1024.', '',
         '| form | product | pack mm (W × H × D) | mark mm | px at 2 m | px at 1.65 m | px at 512 | px at 1024 | flags · notes |', '|---|---|---|---|---|---|---|---|---|']
    for r in rows:
        L.append(f"| {r['form']} | {r['brand']} (`{r['job_id']}`) | {' × '.join(f'{v:g}' for v in r['pack_mm'])}{' (prov.)' if r['provisional'] else ''} | {r['mark_mm'] or '–'} | {r.get('px_at_2m', '–')} | {r.get('px_at_1_65m', '–')} | {r.get('px_at_512_decode', '–')} | {r.get('px_at_1024_decode', '–')} | {', '.join(r.get('flag', [])) or ''}{(' · ' + r['detail_note']) if r.get('detail_note') else ''}{(' · ' + r['mark_measure']) if r.get('mark_measure') and (not r['mark_mm'] or r['job_id'] in RECORD_FIRST) else ''} |")
    L += ['', f'**Under the {T} px threshold:** ' + ('; '.join(f"{r['brand']} ({', '.join(r['flag'])})" for r in flagged) if flagged else 'none') + '.', '',
          'The ruler sheet `scale-guide.png` shows one row per form: can, cup, tub, pouch, jar band, tin, sticker and plaque. Each row has the front print at 2 px/mm with a 10 mm ruler and, where a mark is committed, that mark as it lands at 2 m (4× nearest).']
    open(os.path.join(OUT, 'scale-guide.md'), 'w').write('\n'.join(L) + '\n')
    print('threshold', T, 'measured median', measured, 'flagged', [r['brand'] for r in flagged])

if __name__ == '__main__':
    main()

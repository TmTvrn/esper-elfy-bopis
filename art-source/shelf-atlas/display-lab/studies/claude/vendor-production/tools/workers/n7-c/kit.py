#!/usr/bin/env python3
"""N7-C kit: product faces, marks, lettering, proofs, game WebPs and carrier flats for N7 treats.

Paths resolve from the environment (no scratch paths are written into outputs):
  VP_MASTERS  checkout of codex/vendor-production @ 3fc7db0 holding the masters (default: repo root)
  VP_QUEUE    vendor queue JSON (default: <repo>/coordination/vendor/queue/queue.json)
  VP_SCRATCH  intermediates (default: <vendor-production>/_scratch, untracked)
Usage: python kit.py <job> [<job> ...]   (job configs live in jobs_n7c.py beside this file)
"""
import os, re, io, json, glob, math, hashlib, subprocess, shutil, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
def _repo_root(p=HERE):
    while p != os.path.dirname(p) and not os.path.exists(os.path.join(p, '.git')):
        p = os.path.dirname(p)
    return p
REPO = os.environ.get('VP_REPO', _repo_root())
VPREL = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
VP = os.path.join(REPO, VPREL)
MASTERS = os.environ.get('VP_MASTERS', REPO)
QUEUE = os.environ.get('VP_QUEUE', os.path.join(REPO, 'coordination/vendor/queue/queue.json'))
SCR = os.environ.get('VP_SCRATCH', os.path.join(VP, '_scratch'))
TMP = os.path.join(SCR, 'n7c'); os.makedirs(TMP, exist_ok=True)
PY = sys.executable
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
TOOLREL = VPREL + 'tools/workers/n7-c/kit.py'
SCRATCH_RX = r'(?<![\w])/' + 'tmp/|' + 'scratch' + 'pad|' + 'vp' + 'src'  # split so provenance scans do not match this line
SCALE = 2.5  # game mm per real mm, the counter-stock scale assumed in derivatives/flats/snacks
sys.path.insert(0, os.path.join(VP, 'tools'))
import dieline as DL
import cairosvg

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rel(p): return os.path.relpath(p, REPO)

class Job:
    def __init__(self, jid, cfg):
        self.id = jid; self.cfg = cfg; self.jd = jid.replace('/', '__')
        q = {t['id']: t for t in json.load(open(QUEUE))['tasks']}[jid]
        self.q = q; m = q['masters'][0]
        self.mrel = m['image']; self.prel = m['prompt']
        self.mpath = os.path.join(MASTERS, self.mrel)
        self.src = cv2.cvtColor(cv2.imread(self.mpath), cv2.COLOR_BGR2RGB)
        self.H, self.W = self.src.shape[:2]
        self.msha = sha(self.mpath)
        self.out = os.path.join(VP, 'derivatives/faces', self.jd) + '/'
        self.flat = os.path.join(VP, 'derivatives/flats/n7', self.jd) + '/'
        self.game = os.path.join(VP, 'derivatives/game/faces', self.jd) + '/'
        os.makedirs(self.out, exist_ok=True)
        self.outputs = []

    def base(self):
        return {'job_id': self.id, 'title': self.q['title'], 'brand': self.cfg.get('brand', self.q['title']),
                'master': self.mrel, 'master_branch': 'codex/vendor-production',
                'master_commit': COMMIT, 'master_sha256': self.msha, 'master_size': [self.W, self.H],
                'master_prompt': self.prel, 'placement': {'board': self.q.get('board'), 'note': self.q.get('note')},
                'status': 'ready', 'worker': 'N7-C',
                'tool': 'tools/workers/n7-c/kit.py', 'tool_source': {'path': TOOLREL, 'branch': 'claude/vendor-production'}}

    def save(self, name, arr, rec):
        p = self.out + name
        Image.fromarray(arr.astype(np.uint8), 'RGBA' if arr.shape[2] == 4 else 'RGB').save(p, optimize=True)
        r = dict(self.base(), output=rel(p), output_size=[arr.shape[1], arr.shape[0]], output_sha256=sha(p), **rec)
        json.dump(r, open(p[:-4] + '.json', 'w'), indent=1, ensure_ascii=False)
        self.outputs.append(name); return p

# ------------------------------------------------------------------ geometry
def cutout_full(rgb, args, key):
    inp = os.path.join(TMP, key + '-in.png'); Image.fromarray(rgb).save(inp)
    out = os.path.join(TMP, key + '.png'); rep = os.path.join(TMP, key + '.json')
    subprocess.run([PY, os.path.join(VP, 'tools/cutout.py'), inp, out, '--pad', '0', '--report', rep] + args, check=True, capture_output=True)
    r = json.load(open(rep)); x, y, w, h = r['bbox']
    cut = np.array(Image.open(out).convert('RGBA'))
    A = np.zeros(rgb.shape[:2], np.float32); RGB = rgb.copy()
    A[y:y + h, x:x + w] = cut[..., 3] / 255.0; RGB[y:y + h, x:x + w] = cut[..., :3]
    return A, RGB, r

def grabcut_poly(rgb, poly, band=10, iters=6):
    """Polygon-seeded grabcut: inside eroded polygon sure-fg, outside dilated polygon sure-bg."""
    h, w = rgb.shape[:2]
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(poly)], 255)
    k = np.ones((band * 2 + 1, band * 2 + 1), np.uint8)
    inner = cv2.erode(m, k); outer = cv2.dilate(m, k)
    mask = np.full((h, w), cv2.GC_BGD, np.uint8); mask[outer > 0] = cv2.GC_PR_BGD; mask[m > 0] = cv2.GC_PR_FGD; mask[inner > 0] = cv2.GC_FGD
    bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
    cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), mask, None, bgd, fgd, iters, cv2.GC_INIT_WITH_MASK)
    A = ((mask == 1) | (mask == 3)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(A)
    if n > 1:
        A = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    A = cv2.morphologyEx(A, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return cv2.GaussianBlur(A.astype(np.float32), (0, 0), 0.8)

def quad_warp(rgb, A, quad, size=None):
    q = np.float32(quad)
    if size is None:
        w = int(round((np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2))
        h = int(round((np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2))
    else:
        w, h = size
    M = cv2.getPerspectiveTransform(q, np.float32([[0, 0], [w, 0], [w, h], [0, h]]))
    rgba = np.dstack([rgb, (np.clip(A, 0, 1) * 255).astype(np.uint8)])
    return cv2.warpPerspective(rgba, M, (w, h), flags=cv2.INTER_LANCZOS4, borderValue=(0, 0, 0, 0))

def frustum_unwrap(rgb, top, bot, theta=70, out_h=None, A=None):
    """Unwrap the visible front of a cylinder or tapered cup.
    top/bot = (cx, y, r, e): centre x, rim centre-line y (front point = y + e), radius px and ellipse minor semi-axis px."""
    tcx, ty, tr, te = top; bcx, by, br, be = bot
    th = math.radians(theta)
    rm = (tr + br) / 2
    out_w = int(round(rm * 2 * th)); out_h = out_h or int(round(by - ty))
    v = np.linspace(0, 1, out_h)[:, None]; u = np.linspace(-th, th, out_w)[None, :]
    cx = tcx + (bcx - tcx) * v; r = tr + (br - tr) * v; y0 = ty + (by - ty) * v; e = te + (be - te) * v
    mx = (cx + r * np.sin(u)).astype(np.float32); my = (y0 + e * np.cos(u)).astype(np.float32)
    img = cv2.remap(rgb, mx, my, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    a = np.full(img.shape[:2], 255, np.uint8) if A is None else cv2.remap((A * 255).astype(np.uint8), mx, my, cv2.INTER_LINEAR)
    return np.dstack([img, a]), {'top': top, 'bottom': bot, 'theta_deg': theta, 'mean_radius_px': rm}

def ellipse_rectify(rgb, A, center, axes, angle, out=512):
    """Map a rotated ellipse (cv2 convention: center, full axes, angle deg) to a circle of diameter out."""
    (cx, cy), (aw, ah), ang = center, axes, angle
    t = math.radians(ang)
    ux = np.array([math.cos(t), math.sin(t)]) * aw / 2; uy = np.array([-math.sin(t), math.cos(t)]) * ah / 2
    src = np.float32([[cx, cy], [cx + ux[0], cy + ux[1]], [cx + uy[0], cy + uy[1]]])
    dst = np.float32([[out / 2, out / 2], [out, out / 2], [out / 2, out]])
    M = cv2.getAffineTransform(src, dst)
    rgba = np.dstack([rgb, (np.clip(A, 0, 1) * 255).astype(np.uint8)])
    o = cv2.warpAffine(rgba, M, (out, out), flags=cv2.INTER_LANCZOS4, borderValue=(0, 0, 0, 0))
    disc = np.zeros((out, out), np.uint8); cv2.circle(disc, (out // 2, out // 2), out // 2 - 1, 255, -1, cv2.LINE_AA)
    o[..., 3] = (o[..., 3].astype(np.float32) * disc / 255).astype(np.uint8)
    return o

def ink(crop, kind, lo, hi, colour=None):
    """Alpha from ink contrast. kind: dark (dark ink on light), light (light ink on coloured ground),
    chan:<c> uses a channel, dist:<r,g,b> distance from a ground colour."""
    f = crop.astype(np.float32)
    if kind == 'dark':
        s = 255 - f.max(axis=2)
    elif kind == 'darklocal':
        g = f.max(axis=2); bg = cv2.dilate(g, np.ones((41, 41), np.uint8)); bg = cv2.GaussianBlur(bg, (0, 0), 15)
        s = (1 - g / np.maximum(bg, 1)) * 255
    elif kind == 'light':
        s = f.min(axis=2)
    elif kind == 'sat':
        s = cv2.cvtColor(crop, cv2.COLOR_RGB2HSV)[..., 1].astype(np.float32)
    elif kind.startswith('chan:'):
        s = f[..., 'rgb'.index(kind[5])]
    elif kind.startswith('dist:'):
        g = np.array([float(x) for x in kind[5:].split(',')]); s = np.linalg.norm(f - g, axis=2)
    a = np.clip((s - lo) / (hi - lo), 0, 1)
    rgb = crop if colour is None else np.broadcast_to(np.array(colour, np.uint8), crop.shape).copy()
    return np.dstack([rgb, (a * 255).astype(np.uint8)])

def trim(arr, pad=4):
    ys, xs = np.nonzero(arr[..., 3] > 8)
    return arr[max(0, ys.min() - pad):ys.max() + 1 + pad, max(0, xs.min() - pad):xs.max() + 1 + pad]

def specks(arr, min_frac=0.0015):
    a = (arr[..., 3] > 40).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(a)
    keep = np.zeros_like(a)
    for i in range(1, n):
        if st[i, 4] >= min_frac * a.size: keep[lab == i] = 1
    keep = cv2.dilate(keep, np.ones((3, 3), np.uint8))
    arr = arr.copy(); arr[..., 3] = (arr[..., 3] * keep).astype(np.uint8); return arr

# ------------------------------------------------------------------ type, proof, game
def lettering(job, spec):
    spec = dict(spec); spec['name'] = 'type'
    spec['source'] = {'board': job.q.get('board'), 'proposed_use': job.cfg.get('brand', job.q['title']), 'prompt': job.prel,
                      'notes': spec.pop('notes', '') + f' Master codex/vendor-production@{COMMIT[:7]}:{job.mrel}.'}
    sp = job.out + 'type.spec.json'; json.dump(spec, open(sp, 'w'), indent=1, ensure_ascii=False)
    subprocess.run([PY, os.path.join(VP, 'tools/lettering.py'), 'build', sp, '--out', job.out], check=True, capture_output=True)
    os.replace(job.out + 'type-live.svg', job.out + 'type.svg'); os.replace(job.out + 'type-live.json', job.out + 'type.json')
    for n in ('type.json', 'type-outlined.json'):
        r = json.load(open(job.out + n)); r['output'] = rel(job.out + n.replace('.json', '.svg'))
        r.update({k: v for k, v in job.base().items() if k not in ('tool',)}); r['kind'] = 'type'; r['status'] = 'ready'
        r['spec_source'] = {'path': rel(sp), 'branch': 'claude/vendor-production'}
        json.dump(r, open(job.out + n, 'w'), indent=1, ensure_ascii=False)
    job.outputs += ['type.svg', 'type-outlined.svg']
    png = os.path.join(TMP, job.jd + '-type.png')
    Image.open(io.BytesIO(cairosvg.svg2png(url=job.out + 'type-outlined.svg', output_height=240))).save(png)
    return png

def proof(job, type_png, face='face.png', neighbors=None):
    nb = neighbors or []
    if not nb:
        mine = set()
        cands = sorted(glob.glob(os.path.join(VP, 'derivatives/faces/*/face.png')))
        pick = [p for p in cands if '/retail__' in p and job.jd not in p and 'kiosk' in p] + [p for p in cands if job.jd not in p]
        for p in pick:
            try:
                Image.open(p).load(); nb.append(p)
            except Exception:
                pass
            if len(nb) == 3: break
    out = job.out + 'proof.jpg'
    subprocess.run([PY, os.path.join(VP, 'tools/face_proof.py'), '--job', job.id, '--master', job.mpath, '--face', job.out + face,
                    '--mark', job.out + 'mark.png', '--type', type_png, '--neighbors'] + nb + ['--shelf-h', '96', '--out', out], check=True, capture_output=True)
    json.dump(dict(job.base(), output=rel(out), kind='proof', tool='tools/face_proof.py', neighbors=[rel(p) for p in nb], shelf_h=96),
              open(job.out + 'proof.json', 'w'), indent=1)
    job.outputs.append('proof.jpg')

def game(job, files):
    os.makedirs(job.game, exist_ok=True)
    for f, kind in files:
        subprocess.run([PY, os.path.join(VP, 'tools/game_derivative.py'), job.out + f, '--kind', kind, '--out', job.game,
                        '--name', f[:-4], '--status', 'ready', '--title', job.cfg.get('brand', job.q['title'])], check=True, capture_output=True)
    for j in glob.glob(job.game + '*.json'):
        txt = open(j).read()
        if re.search(SCRATCH_RX, txt):
            raise SystemExit('scratch path leaked into ' + j)

# ------------------------------------------------------------------ carrier flats
def wrap_text(t, n):
    words, lines, cur = t.split(), [], ''
    for w in words:
        if len(cur) + len(w) + 1 > n and cur: lines.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    return lines + [cur]

_n = [0]
def nested(svgpath, x, y, w, h):
    _n[0] += 1; p = f'i{_n[0]}-'
    s = open(svgpath).read()
    s = re.sub(r'<\?xml[^>]*\?>', '', s).strip(); s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'\bid="([^"]+)"', lambda m: f'id="{p}{m.group(1)}"', s)
    s = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{p}{m.group(1)}"', s)
    s = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{p}{m.group(1)})', s)
    m = re.match(r'<svg\b([^>]*)>', s); attrs = m.group(1)
    vb = re.search(r'viewBox="([^"]+)"', attrs).group(1)
    ns = ' '.join(re.findall(r'xmlns(?::\w+)?="[^"]+"', attrs))
    return (f'<svg {ns} viewBox="{vb}" x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="xMidYMid meet" '
            f'data-source="{os.path.relpath(svgpath, VP)}">' + s[m.end():])

def img(href, iw, ih, box, mode='contain'):
    x, y, w, h = box; s = (max if mode == 'cover' else min)(w / iw, h / ih)
    pw, ph = iw * s, ih * s
    return (f'<image href="{href}" xlink:href="{href}" x="{x + (w - pw) / 2:.2f}" y="{y + (h - ph) / 2:.2f}" width="{pw:.2f}" height="{ph:.2f}" '
            f'preserveAspectRatio="none"/>', 1 / s)

def flat(job, F):
    """F: template, dims (game mm), panel content, copy, flood, ink."""
    os.makedirs(job.flat, exist_ok=True)
    t = F['template']; d = F['dims']; title = f'{job.id} · {job.cfg.get("brand")} · provisional size, game mm'
    if t == 'label':
        D = DL.label(d['circ'], d['h'], title=title)
    elif t == 'pouch':
        D = DL.pouch(d['w'], d['h'], d['d'], window=F.get('window'), title=title)
    elif t == 'sleeve':
        D = DL.sleeve(d['w'], d['h'], d['d'], title=title)
    elif t == 'carton':
        D = DL.carton(d['w'], d['h'], d['d'], title=title)
    tmpsvg = os.path.join(TMP, job.jd + '-dl.svg')
    D.write(tmpsvg, {'tool': {'script': 'tools/dieline.py', 'call': f'{t}({d})'}})
    dj = json.load(open(tmpsvg[:-4] + '.json')); base = open(tmpsvg).read()
    r = lambda p: os.path.relpath(p, job.flat)
    flood = F['flood']; inkc = F['ink']; typ = job.out + 'type.svg'
    tvb = [float(v) for v in re.search(r'viewBox="([^"]+)"', open(typ).read()).group(1).split()]; tasp = tvb[2] / tvb[3]
    mark = job.out + F.get('mark', 'mark.png'); mi = Image.open(mark)
    study = os.path.join(VP, 'derivatives/lettering/kit/study-mark-example-live.svg')
    s = dj['safe']; art = []; clips = []; lowres = []
    for poly in re.findall(r'<g[^>]*id="layer-bleed"[^>]*>(.*?)</g>', base, re.S)[0].split('/>'):
        m = re.search(r'points="([^"]+)"', poly)
        if m: art.append(f'<polygon points="{m.group(1)}" fill="{flood}" data-role="bleed-flood"/>')
    def typebox(box, frac=0.9):
        x, y, w, h = box; tw = w * frac; th = tw / tasp
        if th > h: th = h; tw = th * tasp
        return nested(typ, x + (w - tw) / 2, y + (h - th) / 2, tw, th)
    def copy_block(uw, uh, y0, y1, size, xr=(0.1, 0.9)):
        cxp = uw * (xr[0] + xr[1]) / 2; bw = uw * (xr[1] - xr[0])
        lines = wrap_text(F['copy'], max(10, int(bw / (size * 0.55))))
        out = []
        for i, l in enumerate(lines):
            out.append(f'<tspan x="{cxp:.2f}" dy="{size * 1.3 if i else 0:.2f}">{l}</tspan>')
        return (f'<text x="{cxp:.2f}" y="{y0:.2f}" text-anchor="middle" data-role="back-copy" '
                f'style="font-family:Inter;font-weight:500;font-size:{size:.2f}px;fill:{inkc}">' + ''.join(out) + '</text>')
    # wrap labels: the face spans the front and part of each side, centred on the front
    span = None
    if t == 'label':
        fr = [p for p in dj['panels'] if p['name'] == 'front'][0]['rect']
        fi = Image.open(job.out + F['front'])
        fw = d['h'] * fi.width / fi.height
        if F.get('front_mm'): fw = F['front_mm']
        fx = fr[0] + fr[2] / 2 - fw / 2
        span = f'<g data-role="face-wrap" data-arc-mm="{fw:.1f}">' + img(r(job.out + F['front']), fi.width, fi.height, (fx, 0, fw, d['h']), 'contain')[0] + '</g>'
        if fi.width / fw < 0.4: lowres.append(F['front'])
    for pn in dj['panels']:
        x, y, w, h = pn['rect']; rot = pn['rot']; f = pn['name']
        uw, uh = (w, h) if rot in (0, 180) else (h, w)
        cid = f'clip-{f}'; clips.append(f'<clipPath id="{cid}"><rect x="0" y="0" width="{uw:.2f}" height="{uh:.2f}"/></clipPath>')
        body = [f'<rect x="0" y="0" width="{uw:.2f}" height="{uh:.2f}" fill="{flood}" data-role="flood"/>']
        items = F['panels'].get(f, [])
        for it in items:
            k = it[0]
            if k == 'image':
                p = job.out + it[1]; im = Image.open(p); box = it[3] if len(it) > 3 else (0, 0, uw, uh)
                if callable(box): box = box(uw, uh, s)
                svg, ppm = img(r(p), im.width, im.height, box, it[2]); body.append(f'<g data-role="{it[1]}">{svg}</g>')
                if ppm < 0.4: lowres.append(it[1])
            elif k == 'type':
                body.append(typebox(it[1](uw, uh, s), it[2] if len(it) > 2 else 0.9))
            elif k == 'mark':
                box = it[1](uw, uh, s); svg, _ = img(r(mark), mi.width, mi.height, box); body.append(f'<g data-role="mark">{svg}</g>')
            elif k == 'copy':
                body.append(copy_block(uw, uh, it[1](uw, uh, s), None, it[2], *(it[3:4] or [])))
            elif k == 'study':
                xr = it[1] if len(it) > 1 else (0.1, 0.9)
                bw = min(uw * (xr[1] - xr[0]), 70); bx = uw * (xr[0] + xr[1]) / 2 - bw / 2
                body.append(nested(study, bx, uh - s - bw * 64 / 380 - 2, bw, bw * 64 / 380))
        cx, cy = x + w / 2, y + h / 2
        art.append(f'<g id="art-{f}" data-face="{pn["face"]}" data-rot="{rot}" transform="translate({cx:.3f} {cy:.3f}) rotate({rot}) translate({-uw / 2:.3f} {-uh / 2:.3f})">'
                   f'<g clip-path="url(#{cid})">' + ''.join(body) + '</g></g>')
    if span:
        allx = [p['rect'] for p in dj['panels']]; x0 = min(a[0] for a in allx); x1 = max(a[0] + a[2] for a in allx)
        clips.append(f'<clipPath id="clip-wrap"><rect x="{x0}" y="0" width="{x1 - x0}" height="{d["h"]}"/></clipPath>')
        art.append(f'<g clip-path="url(#clip-wrap)">{span}</g>')
    layer = f'<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art">\n<defs>{"".join(clips)}</defs>\n' + '\n'.join(art) + '\n</g>'
    svg = re.sub(r'<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art">.*?\n</g>', lambda m: layer, base, count=1, flags=re.S)
    svg = svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
    open(job.flat + 'flat.svg', 'w').write(svg)
    vx, vy, vw, vh = dj['viewBox']
    cairosvg.svg2png(url=job.flat + 'flat.svg', write_to=job.flat + 'flat.png', output_width=int(round(vw * 3)), unsafe=True)
    art_only = re.sub(r'(<g inkscape:groupmode="layer" inkscape:label="(?!art")[^"]+"[^>]*>).*?\n</g>', r'\1</g>', svg, flags=re.S)
    art_only = re.sub(r'href="(?!#)([^"]+\.png)"', lambda m: 'href="file://' + os.path.normpath(job.flat + m.group(1)) + '"', art_only)
    ap = os.path.join(TMP, job.jd + '-art.svg'); open(ap, 'w').write(art_only)
    cairosvg.svg2png(url=ap, write_to=os.path.join(TMP, job.jd + '-art.png'), output_width=int(round(vw * 3)), unsafe=True)
    dja = dict(dj); dja['windows'] = []
    djp = job.flat + 'dieline.json'; json.dump(dict(dj, tool={'script': 'tools/dieline.py', 'call': f'{t}({d})'}), open(djp, 'w'), indent=1)
    ajp = os.path.join(TMP, job.jd + '-dl-atlas.json'); json.dump(dja, open(ajp, 'w'))
    subprocess.run([PY, os.path.join(VP, 'tools/flat_to_texture.py'), ajp, '--art', os.path.join(TMP, job.jd + '-art.png'),
                    '-o', job.flat + 'atlas.png', '--max', str(F.get('atlas_max', 2048)), '--status', 'ready'], check=True, capture_output=True)
    aj = json.load(open(job.flat + 'atlas.json'))
    aj['sources'] = [{'path': rel(djp), 'sha256': sha(djp), 'branch': 'claude/vendor-production', 'note': 'dieline panels (windows dropped for the atlas: no product model)'},
                     {'path': rel(job.flat + 'flat.svg'), 'sha256': sha(job.flat + 'flat.svg'), 'branch': 'claude/vendor-production',
                      'note': 'art layer rendered at 3 px/mm by tools/workers/n7-c/kit.py'}]
    aj['tool'] = {'script': 'tools/flat_to_texture.py', 'argv': [rel(djp), '--art', rel(job.flat + 'flat.svg'), '--px-per-mm', '3', '-o', rel(job.flat + 'atlas.png'),
                  '--max', str(F.get('atlas_max', 2048))], 'note': 'run from the repo root; the original run passed a temporary 3 px/mm raster of the art layer'}
    if F.get('usage'): aj['usage'] = F['usage']
    json.dump(aj, open(job.flat + 'atlas.json', 'w'), indent=1)
    srcs = sorted({it[1] for v in F['panels'].values() for it in v if it[0] == 'image'} | ({F['front']} if t == 'label' else set()) | {F.get('mark', 'mark.png')})
    rec = dict(job.base(), kind='carrier flat', template=t, form=F['form'], dims_game_mm=d, scale=f'{SCALE} game mm per real mm (provisional)',
               real_mm=F.get('real'), copy=F['copy'], flood=flood, ink=inkc,
               faces=[{'file': f, 'path': rel(job.out + f), 'sha256': sha(job.out + f)} for f in srcs],
               type_svg={'path': rel(typ), 'sha256': sha(typ), 'embedded': 'inline live SVG, ids prefixed per instance'},
               outputs={'flat.svg': 'layered; face PNGs linked by relative path', 'flat.png': '3 px/mm', 'atlas.png': list(Image.open(job.flat + 'atlas.png').size),
                        'dieline.json': 'panel rects in mm'}, flags=(['lowres:' + '+'.join(sorted(set(lowres)))] if lowres else []) + F.get('flags', []))
    if F.get('usage'): rec['usage'] = F['usage']
    json.dump(rec, open(job.flat + 'flat.json', 'w'), indent=1, ensure_ascii=False)
    L = [f'# {job.cfg.get("brand")} · {F["form"]}', '', f'**Provisional size, game mm.** Real sizes are an estimate from the master and are scaled ×{SCALE} '
         '(the counter-stock scale assumed in `derivatives/flats/snacks`). Astra owns the final numbers.', '',
         '| Part | Real mm | Game mm |', '|---|---|---|']
    for k, v in (F.get('real') or {}).items():
        L.append(f'| {k} | {v} | {round(v * SCALE, 1)} |')
    L += ['', f'Template `{t}` with {", ".join(f"{k}={v}" for k, v in d.items())}. Panels: ' +
          ', '.join(f'{p["name"]} {p["rect"][2]}×{p["rect"][3]}' for p in dj['panels']) + '.', '',
          f'Back copy ({len(F["copy"].split())} words): “{F["copy"]}”', '', F.get('note', '')] + ([f'', f'**Usage:** {F["usage"]}.'] if F.get('usage') else [])
    open(job.flat + 'dimensions.md', 'w').write('\n'.join(L).strip() + '\n')
    return rec

def check_no_scratch(job):
    bad = []
    for p in glob.glob(job.out + '*.json') + glob.glob(job.flat + '*.json') + glob.glob(job.game + '*.json') + glob.glob(job.flat + '*.md') + glob.glob(job.flat + '*.svg') + glob.glob(job.out + '*.svg'):
        if re.search(SCRATCH_RX, open(p).read()): bad.append(rel(p))
    return bad

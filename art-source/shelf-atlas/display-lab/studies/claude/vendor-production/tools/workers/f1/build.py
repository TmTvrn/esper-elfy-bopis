"""F1 flat-packaging builder: dieline + face art + type -> flat.svg/png, atlas, provenance."""
# --- provenance paths (added by the provenance audit) -------------------------------------------
# This script first ran from a session scratchpad. Paths now resolve from the environment:
#   VP_MASTERS  checkout holding the masters (codex/vendor-production @ 3fc7db0; default: this repo)
#   VP_QUEUE    vendor queue JSON (default: <repo>/coordination/vendor/queue/queue.json)
#   VP_SCRATCH  working folder for intermediates (default: <vendor-production>/_scratch, untracked)
import os as _os, sys as _sys
from pathlib import Path as _Path
def _repo_root():
    p = _os.path.dirname(_os.path.abspath(__file__))
    while p != _os.path.dirname(p) and not _os.path.exists(_os.path.join(p, '.git')):
        p = _os.path.dirname(p)
    return p
_VP = _os.path.join(_repo_root(), 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production')
_MASTERS = _os.environ.get('VP_MASTERS', _repo_root())
_QUEUE = _os.environ.get('VP_QUEUE', _os.path.join(_repo_root(), 'coordination/vendor/queue/queue.json'))
_SCR = _os.environ.get('VP_SCRATCH', _os.path.join(_VP, '_scratch'))
# -------------------------------------------------------------------------------------------------
import hashlib, io, json, os, re, subprocess, sys, csv
import numpy as np, cv2, cairosvg
from PIL import Image

REPO = '/home/user/esper-elfy-bopis'
ROOT = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
VP = f'{REPO}/{ROOT}'
FACES = f'{VP}/derivatives/faces'
JOBS = f'{VP}/derivatives/flats/jobs'
PY = _sys.executable
MCOMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
SPECS = list(csv.DictReader(open(f'{FACES}/face-specs.tsv'), delimiter='\t'))
STUDY = f'{VP}/derivatives/lettering/kit/study-mark-example-live.svg'


def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def run(*a):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True)
    if r.returncode: print(r.stdout, r.stderr); raise SystemExit(f'failed: {a[:3]}')
    return r.stdout


def dominant(path, k=5):
    im = np.array(Image.open(path).convert('RGBA')).reshape(-1, 4)
    px = im[im[:, 3] > 200][:, :3].astype(np.float32)
    if len(px) > 60000: px = px[np.random.default_rng(0).choice(len(px), 60000, replace=False)]
    _, lbl, cen = cv2.kmeans(px, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5), 3, cv2.KMEANS_PP_CENTERS)
    c = cen[np.bincount(lbl.ravel()).argmax()]
    return '#%02x%02x%02x' % tuple(int(v) for v in c)


def edge_colour(path):
    a = np.array(Image.open(path).convert('RGBA'))
    ring = np.concatenate([a[:3].reshape(-1, 4), a[-3:].reshape(-1, 4), a[:, :3].reshape(-1, 4), a[:, -3:].reshape(-1, 4)])
    ring = ring[ring[:, 3] > 200]
    if len(ring) < 20: return None
    return '#%02x%02x%02x' % tuple(int(v) for v in np.median(ring[:, :3], 0))


def has_alpha(path):
    a = np.array(Image.open(path).convert('RGBA'))[..., 3]
    return (a < 250).mean() > 0.02


def symbol_from_svg(path, sid):
    """Inline an SVG file as a <symbol> (ids prefixed). Returns (symbol_xml, vb_w, vb_h)."""
    s = open(path).read()
    m = re.search(r'<svg[^>]*viewBox="([^"]+)"[^>]*>', s)
    vb = [float(v) for v in m.group(1).split()]
    body = s[m.end():s.rfind('</svg>')]
    body = re.sub(r'<metadata>.*?</metadata>', '', body, flags=re.S)
    ids = re.findall(r'id="([^"]+)"', body)
    for i in sorted(set(ids), key=len, reverse=True):
        body = body.replace(f'id="{i}"', f'id="{sid}-{i}"').replace(f'#{i}"', f'#{sid}-{i}"').replace(f'#{i})', f'#{sid}-{i})')
    return f'<symbol id="{sid}" viewBox="{m.group(1)}" overflow="visible">{body}</symbol>', vb[2], vb[3]


def contain(bw, bh, iw, ih, align='center'):
    k = min(bw / iw, bh / ih); w, h = iw * k, ih * k
    y = (bh - h) / 2 if align == 'center' else (0 if align == 'top' else bh - h)
    return (bw - w) / 2, y, w, h


class Flat:
    def __init__(self, job, template, args, out_name='flat'):
        self.job = job; self.jd = job.replace('/', '__'); self.out = f'{JOBS}/{self.jd}'
        os.makedirs(self.out, exist_ok=True)
        self.fdir = f'{FACES}/{self.jd}'; self.rel = f'../../../faces/{self.jd}'
        self.name = out_name; self.template = template; self.args = [str(a) for a in args]
        self.spec = [r for r in SPECS if r['job_id'] == job]
        self.pkg = self.spec[0]['package_mm_WxHxD']; self.fmt = self.spec[0]['package_format']
        dl = f'{self.out}/{out_name}-dieline.svg'
        run(PY, f'{VP}/tools/dieline.py', template, *self.args, '--title', f'{job} · {self.spec[0]["title"]}', '-o', dl)
        self.svg = open(dl).read(); self.dl = json.load(open(dl[:-4] + '.json'))
        self.dlpath = dl[:-4] + '.json'
        self.art = []; self.defs = []; self.extra_cut = []; self.extra_bleed = ''; self.flags = set(); self.sources = {}
        self.dom = dominant(f'{self.fdir}/face.png')
        self.panels = {p['name']: p for p in self.dl['panels']}
        self.clip_n = 0; self.fit = None
        tsym = f'{self.fdir}/type.svg'
        if os.path.exists(tsym):
            x, self.tw, self.th = symbol_from_svg(tsym, 'brand-type'); self.defs.append(x); self.src(tsym)
        else:
            self.tw = None
        x, self.sw, self.sh = symbol_from_svg(STUDY, 'study-mark'); self.defs.append(x); self.src(STUDY)

    def src(self, p):
        self.sources[os.path.relpath(p, REPO)] = {'sha256': sha(p), 'size': list(Image.open(p).size) if p.endswith('.png') else None}

    def frame(self, pname):
        p = self.panels[pname]; x, y, w, h = p['bleed_rect']
        rot = p['rot'] % 360
        uw, uh = (w, h) if rot % 180 == 0 else (h, w)
        cx, cy = x + w / 2, y + h / 2
        return f'translate({cx:.3f},{cy:.3f}) rotate({rot}) translate({-uw / 2:.3f},{-uh / 2:.3f})', uw, uh

    def group(self, pname, inner, clip=True):
        tr, uw, uh = self.frame(pname)
        self.clip_n += 1; cid = f'clip-{pname}-{self.clip_n}'
        if clip:
            self.defs.append(f'<clipPath id="{cid}"><rect x="0" y="0" width="{uw:.3f}" height="{uh:.3f}"/></clipPath>')
        self.art.append(f'<g id="art-{pname}-{self.clip_n}" transform="{tr}"' + (f' clip-path="url(#{cid})"' if clip else '') + f'>{inner}</g>')

    def image(self, fname, x, y, w, h, mode='meet'):
        p = f'{self.fdir}/{fname}'; self.src(p)
        return f'<image href="{self.rel}/{fname}" xlink:href="{self.rel}/{fname}" x="{x:.3f}" y="{y:.3f}" width="{w:.3f}" height="{h:.3f}" preserveAspectRatio="xMidYMid {mode}"/>'

    def px_check(self, fname, w_mm):
        iw = Image.open(f'{self.fdir}/{fname}').size[0]
        if iw / w_mm < 0.4: self.flags.add('lowres')

    def type_use(self, x, y, w, h, allow_rot=True):
        if not self.tw: return ''
        k0 = min(w / self.tw, h / self.th); k1 = min(h / self.tw, w / self.th)
        if allow_rot and k1 > k0 * 1.25:   # run the lettering up a tall panel
            cx, cy = x + w / 2, y + h / 2; tw, th = self.tw * k1, self.th * k1
            return f'<use href="#brand-type" xlink:href="#brand-type" x="{-tw / 2:.3f}" y="{-th / 2:.3f}" width="{tw:.3f}" height="{th:.3f}" transform="translate({cx:.3f},{cy:.3f}) rotate(-90)"/>'
        tw, th = self.tw * k0, self.th * k0
        return f'<use href="#brand-type" xlink:href="#brand-type" x="{x + (w - tw) / 2:.3f}" y="{y + (h - th) / 2:.3f}" width="{tw:.3f}" height="{th:.3f}"/>'

    def flood_all(self):
        layer = re.search(r'id="layer-bleed"[^>]*>(.*?)</g>', self.svg, re.S).group(1)
        polys = re.findall(r'<polygon points="([^"]+)"', layer)
        self.art.insert(0, '<g id="flood">' + ''.join(f'<polygon points="{p}" fill="{self.dom}"/>' for p in polys) + '</g>')

    def front(self, fname='face.png', mode='auto', align='center', band=None, pad=0.04, flood=None, pname='front'):
        tr, uw, uh = self.frame(pname); b = self.dl['bleed']
        fp = f'{self.fdir}/{fname}'; iw, ih = Image.open(fp).size
        alpha = has_alpha(fp); pw, ph = uw - 2 * b, uh - 2 * b
        if mode == 'auto':
            mode = 'slice' if (not alpha and abs((iw / ih) / (pw / ph) - 1) <= 0.15 and band is None) else 'meet'
        if mode == 'slice':
            inner = self.image(fname, 0, 0, uw, uh, 'slice')
            k = max(uw / iw, uh / ih); self.px_check(fname, iw * k)
            self.fit = {'mode': 'fill and trim to bleed', 'mm_per_px': k, 'x0_mm': (uw - iw * k) / 2 - b, 'y0_mm': (uh - ih * k) / 2 - b}
        else:
            bg = flood or (edge_colour(fp) if not alpha else None) or self.dom
            inner = f'<rect x="0" y="0" width="{uw:.3f}" height="{uh:.3f}" fill="{bg}"/>'
            bx, by, bw, bh = b + pw * pad, b + ph * pad, pw * (1 - 2 * pad), ph * (1 - 2 * pad)
            if band: by, bh = b + ph * band[0], ph * (band[1] - band[0])
            x, y, w, h = contain(bw, bh, iw, ih, align)
            inner += self.image(fname, bx + x, by + y, w, h, 'meet'); self.px_check(fname, w)
            self.fit = {'mode': f'letterbox on {bg}', 'mm_per_px': w / iw, 'x0_mm': bx + x - b, 'y0_mm': by + y - b}
        self.group(pname, inner)

    def wrap(self, fname, wrap_mm):
        f = self.panels['front']; x, y, w, h = f['rect']
        iw, ih = Image.open(f'{self.fdir}/{fname}').size
        ww = wrap_mm; hh = ww * ih / iw; cx, cy = x + w / 2, y + h / 2
        sides = [p for p in self.dl['panels'] if p['face'] in ('front', 'left', 'right', 'back')]
        x0 = min(p['bleed_rect'][0] for p in sides); x1 = max(p['bleed_rect'][0] + p['bleed_rect'][2] for p in sides)
        fb = f['bleed_rect']; self.clip_n += 1; cid = f'clip-wrap-{self.clip_n}'
        self.defs.append(f'<clipPath id="{cid}"><rect x="{x0:.3f}" y="{fb[1]:.3f}" width="{x1 - x0:.3f}" height="{fb[3]:.3f}"/></clipPath>')
        self.art.append(f'<g id="art-wrap" clip-path="url(#{cid})">{self.image(fname, cx - ww / 2, cy - hh / 2, ww, hh, "meet")}</g>')
        self.px_check(fname, ww)
        self.fit = {'mode': f'cylinder unwrap {ww:.1f} mm arc centred on FRONT', 'mm_per_px': ww / iw}

    def panel_type(self, pname, frac=(0.1, 0.9)):
        tr, uw, uh = self.frame(pname); b = self.dl['bleed']; s = self.dl['safe']
        x, y = b + s, b + s + (uh - 2 * b - 2 * s) * frac[0]
        w, h = uw - 2 * b - 2 * s, (uh - 2 * b - 2 * s) * (frac[1] - frac[0])
        self.group(pname, self.type_use(x, y, w, h), clip=False)

    def panel_image(self, pname, fnames, frac=(0.06, 0.94), size_mm=None, flood=None):
        tr, uw, uh = self.frame(pname); b = self.dl['bleed']; s = self.dl['safe']
        x0, y0 = b + s, b + s + (uh - 2 * b - 2 * s) * frac[0]
        W, H = uw - 2 * b - 2 * s, (uh - 2 * b - 2 * s) * (frac[1] - frac[0])
        inner = f'<rect x="0" y="0" width="{uw:.3f}" height="{uh:.3f}" fill="{flood}"/>' if flood else ''
        n = len(fnames); gap = 4; cw = (W - gap * (n - 1)) / n
        for i, fn in enumerate(fnames):
            iw, ih = Image.open(f'{self.fdir}/{fn}').size
            if size_mm and i == 0:
                w, h = size_mm; x, y = (cw - w) / 2, (H - h) / 2
            else:
                x, y, w, h = contain(cw, H, iw, ih)
            inner += self.image(fn, x0 + i * (cw + gap) + x, y0 + y, w, h); self.px_check(fn, w)
        self.group(pname, inner, clip=bool(flood))

    def back(self, pname='back', images=None, size_mm=None):
        tr, uw, uh = self.frame(pname); b = self.dl['bleed']; s = self.dl['safe']
        W, H = uw - 2 * b - 2 * s, uh - 2 * b - 2 * s; x0, y0 = b + s, b + s
        inner = ''
        if images:
            self.panel_image(pname, images, frac=(0.04, 0.60), size_mm=size_mm); ty = (0.62, 0.76)
        else:
            inner += self.type_use(x0, y0 + H * 0.06, W, H * 0.30, allow_rot=False); ty = (0.42, 0.70)
        fs = max(4.0, min(W / 14, 12))
        inner += (f'<text id="blurb" x="{x0 + W / 2:.3f}" y="{y0 + H * (ty[0] + ty[1]) / 2:.3f}" text-anchor="middle" '
                  f'font-family="Inter, sans-serif" font-size="{fs:.2f}" font-weight="600" fill="{self.ink()}">{{{{BLURB}}}}</text>')
        mw = min(W * 0.62, 120); mh = mw * self.sh / self.sw
        inner += f'<use href="#study-mark" xlink:href="#study-mark" x="{x0 + (W - mw) / 2:.3f}" y="{y0 + H - mh - 2:.3f}" width="{mw:.3f}" height="{mh:.3f}"/>'
        self.group(pname, inner, clip=False)

    def ink(self):
        c = self.dom.lstrip('#'); r, g, b = (int(c[i:i + 2], 16) for i in (0, 2, 4))
        return '#1a1a1a' if (0.299 * r + 0.587 * g + 0.114 * b) > 140 else '#f4f1ea'

    def add_lid(self, fname=None, dia=None):
        vb = self.dl['viewBox']; b = self.dl['bleed']
        x = vb[0] + vb[2] + 5; y = 0; d = dia
        p = {'name': 'top', 'label': 'TOP (lid)', 'face': 'top', 'rot': 0, 'rect': [x, y, d, d],
             'bleed_rect': [x - b, y - b, d + 2 * b, d + 2 * b], 'safe_rect': [x + 5, y + 5, d - 10, d - 10]}
        self.dl['panels'].append(p); self.panels['top'] = p
        nvb = [vb[0], vb[1], vb[2] + d + 2 * b + 20, max(vb[3], d + 2 * b + 20 - vb[1])]
        self.dl['viewBox'] = nvb
        self.svg = re.sub(r'width="[^"]+mm" height="[^"]+mm" viewBox="[^"]+"',
                          f'width="{nvb[2]:.2f}mm" height="{nvb[3]:.2f}mm" viewBox="{nvb[0]:.2f} {nvb[1]:.2f} {nvb[2]:.2f} {nvb[3]:.2f}"', self.svg, count=1)
        self.svg = re.sub(r'<rect x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+" fill="#ffffff"/>',
                          f'<rect x="{nvb[0]:.2f}" y="{nvb[1]:.2f}" width="{nvb[2]:.2f}" height="{nvb[3]:.2f}" fill="#ffffff"/>', self.svg, count=1)
        cx, cy, r = x + d / 2, y + d / 2, d / 2
        self.extra_cut.append(f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{r:.3f}" style="fill:none;stroke:#e4002b;stroke-width:0.5"/>')
        self.extra_bleed = f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{r + b:.3f}" style="fill:#00aeef;fill-opacity:0.10;stroke:#00aeef;stroke-width:0.25"/>'
        inner = f'<rect x="0" y="0" width="{d + 2 * b:.3f}" height="{d + 2 * b:.3f}" fill="{self.dom}"/>'
        if fname:
            inner += self.image(fname, 0, 0, d + 2 * b, d + 2 * b, 'meet'); self.px_check(fname, d)
            self.group('top', inner)
        else:
            self.group('top', inner); self.panel_type('top', (0.25, 0.75))
        self.dl.setdefault('notes', []).append('F1: TOP (lid) disc added beside the label by the flat builder; its square rect is the texture face.')

    def write(self, extra_prov=None, atlas=True):
        svg = self.svg; art = '\n'.join(self.art)
        svg, n = re.subn(r'(<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art"[^>]*>).*?(</g>\s*<g inkscape:groupmode="layer" inkscape:label="safe")',
                         lambda m: m.group(1) + '\n' + art + '\n' + m.group(2), svg, count=1, flags=re.S)
        assert n == 1, 'art layer not found'
        svg = svg.replace('<defs>', '<defs>' + ''.join(self.defs), 1)
        if 'xmlns:xlink' not in svg[:800]:
            svg = svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
        if self.extra_cut:
            svg = re.sub(r'(id="layer-cut"[^>]*>)', lambda m: m.group(1) + ''.join(self.extra_cut), svg, count=1)
            svg = re.sub(r'(id="layer-bleed"[^>]*>)', lambda m: m.group(1) + self.extra_bleed, svg, count=1)
        fsvg = f'{self.out}/{self.name}.svg'; open(fsvg, 'w').write(svg)
        json.dump(self.dl, open(self.dlpath, 'w'), indent=1)
        vb = self.dl['viewBox']
        tmpv = f'{_SCR}/f1/tmp-{self.jd}-{self.name}-view.svg'
        open(tmpv, 'w').write(svg.replace(f'href="{self.rel}/', f'href="{self.fdir}/'))   # cairosvg: absolute paths
        png = cairosvg.svg2png(url=tmpv, output_width=round(vb[2]), output_height=round(vb[3]), unsafe=True)
        Image.open(io.BytesIO(png)).convert('RGB').save(f'{self.out}/{self.name}.png', optimize=True)
        res = {}
        if atlas:
            art_only = re.sub(r'(<g inkscape:groupmode="layer" inkscape:label="(?!art")[a-z_]+")', r'\1 style="display:none"', svg)
            art_only = re.sub(r'<rect x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+" fill="#ffffff"/>', '', art_only, count=1)
            s = min(4.0, 7000 / max(vb[2], vb[3]))
            tmp = f'{_SCR}/f1/tmp-{self.jd}-{self.name}'
            open(tmp + '.svg', 'w').write(art_only.replace(f'href="{self.rel}/', f'href="{self.fdir}/'))
            png = cairosvg.svg2png(url=tmp + '.svg', output_width=round(vb[2] * s), output_height=round(vb[3] * s), unsafe=True)
            Image.open(io.BytesIO(png)).save(tmp + '.png')
            aname = 'atlas' if self.name == 'flat' else f'atlas-{self.name[5:]}'
            run(PY, f'{VP}/tools/flat_to_texture.py', self.dlpath, '--art', tmp + '.png', '-o', f'{self.out}/{aname}.png', '--status', 'ready')
            aj = json.load(open(f'{self.out}/{aname}.json'))
            aj['sources'] = [x for x in aj['sources'] if 'scratchpad' not in json.dumps(x)]
            aj['art_note'] = f'Art raster rendered from {self.name}.svg (art layer only, linked face PNGs) at {s:.2f} px/mm; that temporary raster is not kept.'
            json.dump(aj, open(f'{self.out}/{aname}.json', 'w'), indent=1)
            res = {'atlas': f'{aname}.png', 'atlas_size': [aj['output']['width'], aj['output']['height']], 'atlas_px_per_mm': aj['px_per_mm']}
        fj = json.load(open(f'{self.fdir}/face.json'))
        prov = {'job_id': self.job, 'title': self.spec[0]['title'], 'status': 'ready', 'worker': 'F1',
                'output': f'{ROOT}/derivatives/flats/jobs/{self.jd}/{self.name}.svg', 'preview': f'{self.name}.png',
                'preview_px_per_mm': 1.0, 'package_format': self.fmt, 'package_mm_WxHxD': self.pkg,
                'template': self.template, 'dieline_args': self.args, 'dieline': os.path.basename(self.dlpath),
                'master_path': fj.get('master_path') or fj.get('master'), 'master_sha256': fj.get('master_sha256'), 'master_commit': MCOMMIT,
                'sources': self.sources, 'dominant_colour': self.dom, 'front_fit': self.fit, 'flags': sorted(self.flags),
                'tool': 'tools/workers/f1/build.py, using tools/dieline.py, tools/flat_to_texture.py and lettering type.svg as an inline <symbol>',
                'layers': 'art (face PNGs linked by relative path, pack-colour flood, brand-type <use>, {{BLURB}} text, study mark) sits under safe/glue/crease/cut/window/hang/guide/info'}
        prov.update(res)
        if extra_prov: prov.update(extra_prov)
        json.dump(prov, open(f'{self.out}/{self.name}.json', 'w'), indent=1)
        return prov

"""W8 face-extraction helpers. Run with the vp python."""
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
import hashlib, json, os, shutil, subprocess, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

SCR = Path(_SCR)
SRC = _Path(_MASTERS)
REPO = Path('/home/user/esper-elfy-bopis')
VP = REPO / 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = VP / 'derivatives/faces'
PY = str(SCR / 'vp/bin/python')
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
JOBS = {j['id']: j for j in json.load(open(SCR / 'w8jobs.json'))}
TMP = SCR / 'w8/tmp'; TMP.mkdir(parents=True, exist_ok=True)


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


class Job:
    def __init__(self, jid):
        self.id = jid
        self.j = JOBS[jid]
        self.master = SRC / self.j['image']
        self.dir = FACES / jid.replace('/', '__')
        self.dir.mkdir(parents=True, exist_ok=True)
        self.img = np.asarray(Image.open(self.master).convert('RGB'))
        self.H, self.W = self.img.shape[:2]
        self.sha = sha(self.master)
        self.outputs = []

    def rec(self, out, **kw):
        out = Path(out)
        im = Image.open(out) if out.suffix == '.png' else None
        r = {'job_id': self.id, 'output': str(out.relative_to(REPO)),
             'master': self.j['image'], 'master_commit': COMMIT, 'master_sha256': self.sha,
             'master_size': [self.W, self.H]}
        if im is not None:
            r['output_size'] = list(im.size)
            r['alpha'] = im.mode == 'RGBA'
        r.update(kw)
        r.setdefault('placement', {'board': self.j['board'], 'note': self.j['note'], 'title': self.j['title']})
        r.setdefault('status', 'ready')
        r['worker'] = 'W8'
        out.with_suffix('.json').write_text(json.dumps(r, indent=2, ensure_ascii=False) + '\n')
        self.outputs.append(out.name)

    # ---- faces
    def warp(self, name, quad, size=None, poly=None, ellipse=False, round_px=0, method_note=''):
        """quad: TL,TR,BR,BL in source px. poly: optional source-space polygon kept as alpha.
        ellipse: alpha = ellipse inscribed in output rect. size: (w,h) or None for measured."""
        q = np.float32(quad)
        if size is None:
            w = int(round((np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2))
            h = int(round((np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2))
        else:
            w, h = size
        dst = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
        M = cv2.getPerspectiveTransform(q, dst)
        rgb = cv2.warpPerspective(self.img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        a = np.full((h, w), 255, np.uint8)
        if poly is not None:
            m = np.zeros((self.H, self.W), np.uint8)
            cv2.fillPoly(m, [np.int32(poly)], 255)
            m = cv2.GaussianBlur(m, (3, 3), 0)
            a = cv2.warpPerspective(m, M, (w, h), flags=cv2.INTER_LINEAR)
        if ellipse:
            e = np.zeros((h * 4, w * 4), np.uint8)
            cv2.ellipse(e, (w * 2, h * 2), (w * 2 - 2, h * 2 - 2), 0, 0, 360, 255, -1)
            a = np.minimum(a, cv2.resize(e, (w, h), interpolation=cv2.INTER_AREA))
        if round_px:
            r = np.zeros((h * 4, w * 4), np.uint8); R = round_px * 4
            cv2.rectangle(r, (R, 0), (w * 4 - R, h * 4), 255, -1); cv2.rectangle(r, (0, R), (w * 4, h * 4 - R), 255, -1)
            for cx, cy in [(R, R), (w * 4 - R, R), (R, h * 4 - R), (w * 4 - R, h * 4 - R)]:
                cv2.circle(r, (cx, cy), R, 255, -1)
            a = np.minimum(a, cv2.resize(r, (w, h), interpolation=cv2.INTER_AREA))
        out = self.dir / f'{name}.png'
        Image.fromarray(np.dstack([rgb, a]), 'RGBA').save(out, optimize=True)
        self.rec(out, crop_quad=[[round(float(x), 1), round(float(y), 1)] for x, y in quad],
                 crop_polygon=None if poly is None else [[int(x), int(y)] for x, y in poly],
                 method=('cv2.getPerspectiveTransform + warpPerspective (cubic)'
                         + ('; polygon alpha' if poly is not None else '')
                         + ('; ellipse alpha' if ellipse else '')
                         + (f'; rounded corners r={round_px}' if round_px else '')
                         + (('; ' + method_note) if method_note else '')))
        return out

    # ---- marks
    def mark_cutout(self, rect, name='mark', args=(), method_note=''):
        """Crop rect (x,y,w,h) from master and run tools/cutout.py on it."""
        x, y, w, h = rect
        crop = TMP / f"{self.id.replace('/', '__')}_{name}_crop.png"
        Image.fromarray(self.img[y:y + h, x:x + w]).save(crop)
        out = self.dir / f'{name}.png'
        rep = TMP / f"{self.id.replace('/', '__')}_{name}_rep.json"
        cmd = [PY, str(VP / 'tools/cutout.py'), str(crop), str(out), '--report', str(rep)] + list(args)
        subprocess.run(cmd, check=True, capture_output=True)
        r = json.load(open(rep))
        self.rec(out, crop_rect=[x, y, w, h], method=f"crop + tools/cutout.py {' '.join(args)} {method_note}".strip(),
                 cutout_report={k: r.get(k) for k in ('mode', 'confidence', 'fringe', 'halo_ratio', 'alpha_coverage', 'bbox') if k in r})
        return out, r

    def mark_poly(self, poly, name='mark', feather=1.5, method_note=''):
        m = np.zeros((self.H, self.W), np.uint8)
        cv2.fillPoly(m, [np.int32(poly)], 255)
        return self._mask_out(m, name, feather, f'polygon mask {method_note}', crop_polygon=[[int(a), int(b)] for a, b in poly])

    def mark_ellipse(self, cx, cy, rx, ry, name='mark', ang=0, feather=1.5):
        m = np.zeros((self.H, self.W), np.uint8)
        cv2.ellipse(m, (int(cx), int(cy)), (int(rx), int(ry)), ang, 0, 360, 255, -1)
        return self._mask_out(m, name, feather, 'ellipse mask', crop_ellipse=[cx, cy, rx, ry, ang])

    def mark_mask(self, m, name='mark', feather=1.5, note='mask'):
        return self._mask_out(m, name, feather, note)

    def _mask_out(self, m, name, feather, note, **kw):
        if feather:
            m = cv2.GaussianBlur(m, (0, 0), feather)
        ys, xs = np.where(m > 8)
        x0, x1, y0, y1 = max(xs.min() - 4, 0), min(xs.max() + 5, self.W), max(ys.min() - 4, 0), min(ys.max() + 5, self.H)
        out = self.dir / f'{name}.png'
        Image.fromarray(np.dstack([self.img[y0:y1, x0:x1], m[y0:y1, x0:x1]]), 'RGBA').save(out, optimize=True)
        self.rec(out, crop_rect=[int(x0), int(y0), int(x1 - x0), int(y1 - y0)], method=note, **kw)
        return out

    # ---- type
    def type(self, spec, proof_bg=None):
        spec = dict(spec); spec['name'] = 'type'
        spec.setdefault('source', {'job': self.id, 'master': self.j['image'], 'master_commit': COMMIT,
                                   'master_sha256': self.sha})
        sp = self.dir / 'type.spec.json'
        sp.write_text(json.dumps(spec, indent=1, ensure_ascii=False) + '\n')
        subprocess.run([PY, str(VP / 'tools/lettering.py'), 'build', str(sp), '--out', str(self.dir)], check=True,
                       capture_output=True)
        live, outl = self.dir / 'type-live.svg', self.dir / 'type-outlined.svg'
        shutil.move(live, self.dir / 'type.svg')
        lj = self.dir / 'type-live.json'
        for svg, js in ((self.dir / 'type.svg', lj), (outl, self.dir / 'type-outlined.json')):
            d = json.load(open(js)); js.unlink()
            self.rec(svg, method='tools/lettering.py build type.spec.json', spec='type.spec.json',
                     fonts=d.get('fonts'), text=d.get('text'), output_size=d.get('output_size'),
                     output_units='SVG px')
        import cairosvg
        png = TMP / f"{self.id.replace('/', '__')}_type.png"
        cairosvg.svg2png(url=str(outl), write_to=str(png), output_height=400)
        if proof_bg:
            t = Image.open(png).convert('RGBA'); b = Image.new('RGBA', t.size, proof_bg); b.alpha_composite(t); b.convert('RGB').save(png)
        self.type_png = png
        return png

    def proof(self, neighbors):
        args = [PY, str(VP / 'tools/face_proof.py'), '--job', self.id, '--master', str(self.master),
                '--face', str(self.dir / 'face.png'), '--out', str(self.dir / 'proof.jpg')]
        if (self.dir / 'mark.png').exists():
            args += ['--mark', str(self.dir / 'mark.png')]
        png = TMP / f"{self.id.replace('/', '__')}_type.png"
        if png.exists():
            args += ['--type', str(png)]
        args += ['--neighbors'] + [str(n) for n in neighbors]
        r = subprocess.run(args, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stderr[-800:])
        self.rec(self.dir / 'proof.jpg', method='tools/face_proof.py', neighbors=[str(Path(n).relative_to(REPO)) for n in neighbors])


def overlay(jid, quads, out, polys=()):
    j = Job.__new__(Job); j.j = JOBS[jid]
    im = Image.open(SRC / j.j['image']).convert('RGB'); d = ImageDraw.Draw(im)
    for q in quads:
        d.line([tuple(p) for p in q] + [tuple(q[0])], fill=(255, 0, 255), width=2)
    for p in polys:
        d.line([tuple(x) for x in p] + [tuple(p[0])], fill=(0, 255, 255), width=2)
    im.save(out)

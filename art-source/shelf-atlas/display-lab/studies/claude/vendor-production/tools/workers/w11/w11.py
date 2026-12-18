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
import sys, json, shutil, subprocess
sys.path.insert(0, (_SCR + '/w2'))
import faces as F
from faces import *
W11 = S / 'w11'
F.W2 = W11  # cut/ and type pngs go to w11
TOOLS = VP / 'tools'
def prov(job, path, *a, **k):
    F.prov(job, path, *a, **k)
    p = Path(path).with_suffix('.json'); r = json.loads(p.read_text()); r['worker'] = 'W11'
    p.write_text(json.dumps(r, indent=2, ensure_ascii=False) + '\n')
N9 = 'art-source/shelf-atlas/display-lab/studies/neon/vendor-art/09-storefronts-signage-env'

def jd(job):
    d = OUT / job.replace('/', '__'); d.mkdir(parents=True, exist_ok=True); return d

def pow2(n):
    p = 1
    while p * 2 <= n: p *= 2
    return p

def tileable(img):
    """Seamless tile: blend the crop with its half-shifted copy under a centre-weighted pyramid mask."""
    h, w = img.shape[:2]
    f = img.astype(np.float32)
    r = np.roll(np.roll(f, h // 2, 0), w // 2, 1)
    wy = 1 - np.abs(np.linspace(-1, 1, h))[:, None]
    wx = 1 - np.abs(np.linspace(-1, 1, w))[None, :]
    m = np.minimum(wy, wx)
    m = np.clip(m * 2.2, 0, 1)[..., None] ** 1.5
    return (f * m + r * (1 - m)).clip(0, 255).astype(np.uint8)

def swatch(job, mim, rect, name, master, note):
    x0, y0, x1, y1 = rect
    w, h = pow2(x1 - x0), pow2(y1 - y0)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    X0, Y0 = cx - w // 2, cy - h // 2
    crop = mim[Y0:Y0 + h, X0:X0 + w]
    t = tileable(crop)
    d = jd(job); save(t, d / name)
    prov(job, d / name, master, mim, kind='seamless tileable texture swatch (finish study), not a pack face',
         crop_rect=[int(X0), int(Y0), int(w), int(h)], texel_size=[w, h], power_of_two=True,
         method='native crop (no resampling) made seamless by blending with its half-period roll under a centre-weighted pyramid mask; tile 2x2 to check', material=note)
    return d / name

def tile_preview(p):
    im = Image.open(p).convert('RGB'); w, h = im.size
    t = Image.new('RGB', (w * 2, h * 2))
    for i in range(2):
        for j in range(2): t.paste(im, (i * w, j * h))
    out = W11 / f'tile_{p.parent.name}_{p.stem}.png'; t.save(out); return out

def whole(job, mim, master, rect=None, note='flat print artwork, already square to camera; identity warp'):
    d = jd(job)
    H, W_ = mim.shape[:2]
    x0, y0, x1, y1 = rect or (0, 0, W_, H)
    face = np.dstack([mim[y0:y1, x0:x1], np.full((y1 - y0, x1 - x0), 255, np.uint8)])
    save(face, d / 'face.png')
    prov(job, d / 'face.png', master, mim, crop_quad=[[x0, y0], [x1, y0], [x1, y1], [x0, y1]], method=note)
    return d / 'face.png'

def quadface(job, mim, master, quad, name='face.png', note=''):
    d = jd(job)
    rgb, (w, h) = warp(mim, quad)
    save(np.dstack([rgb, np.full((h, w), 255, np.uint8)]), d / name)
    prov(job, d / name, master, mim, crop_quad=quad, method='cv2.getPerspectiveTransform on four visible corners; aspect from measured edge lengths. ' + note)
    return d / name

def fill_holes(rgba):
    a = rgba[:, :, 3]
    m = (a > 128).astype(np.uint8)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    f = np.zeros_like(m); cv2.drawContours(f, cs, -1, 1, -1)
    rgba = rgba.copy(); rgba[:, :, 3] = np.where(f > 0, np.maximum(a, 255 * (cv2.erode(f, np.ones((3, 3), np.uint8)))), a).astype(np.uint8)
    return rgba

def keymark(job, mim, master, rect, keys, note, fill=True, name='mark.png', minarea=300, openk=3):
    x0, y0, x1, y1 = rect
    sub = mim[y0:y1, x0:x1]
    hsv = cv2.cvtColor(sub, cv2.COLOR_RGB2HSV).astype(int)
    H, S_, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = np.zeros(sub.shape[:2], bool)
    for k in keys: m |= eval(k, {}, {'H': H, 'S': S_, 'V': V})
    m = cv2.morphologyEx(m.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (openk, openk)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros(n, bool); keep[1:] = st[1:, 4] > minarea
    m = np.where(keep[lab], 255, 0).astype(np.uint8)
    rgba = np.dstack([sub, m])
    if fill: rgba = fill_holes(rgba)
    rgba[:, :, 3] = cv2.GaussianBlur(rgba[:, :, 3], (0, 0), 0.9)
    t, bb = bbox_trim(rgba, 2); d = jd(job); save(t, d / name)
    prov(job, d / name, master, mim, bbox=[bb[0] + x0, bb[1] + y0, bb[2], bb[3]], keys_hsv_opencv=keys,
         method='HSV colour key inside rect %s, closed 7 px, enclosed holes filled=%s, 0.9 px blur. %s' % (list(rect), fill, note))
    return d / name

def grabmark(job, mim, master, rect, note, name='mark.png', fill=False):
    d = jd(job); mk, mb = grab(mim, rect)
    if fill: mk = fill_holes(mk); note += ' Enclosed holes filled.'
    save(mk, d / name)
    prov(job, d / name, master, mim, bbox=mb, method='OpenCV GrabCut inside rect %s, feather 1 px. %s' % (list(rect), note))
    return d / name

def chromamark(job, mim, master, note):
    d = jd(job); src = SRC / master
    subprocess.run([PY, str(TOOLS / 'cutout.py'), str(src), str(d / 'mark.png'), '--mode', 'chroma', '--pad', '8', '--report', str(W11 / f'{d.name}_mark_cut.json')], check=True)
    r = json.load(open(W11 / f'{d.name}_mark_cut.json'))
    prov(job, d / 'mark.png', master, mim, bbox=r.get('bbox'), method='tools/cutout.py --mode chroma against the uniform black ground. ' + note, cutout_confidence=r.get('confidence'))
    return d / 'mark.png'

def spec(job, name, notes, lines, badge=None, extra=None):
    t = Q[job]
    s = {'name': name, 'source': {'board': t['board'], 'prompt': t['prompt'], 'proposed_use': t['title'], 'notes': notes}, 'lines': lines}
    if badge: s['badge'] = badge
    if extra: s.update(extra)
    return s

def L(text, size, fill, font='Inter Display', weight=800, **kw):
    d = {'text': text, 'size': size, 'fill': fill, 'font': font, 'weight': weight, 'case': kw.pop('case', 'as-is')}
    d.update(kw); return d

NEIGH = None
def neighbors(job):
    mine = job.replace('/', '__')
    others = sorted(p for p in OUT.glob('*/face.png') if p.parent.name != mine and p.parent.name not in MINE)
    return others[:4]

def proof(job, master, face, mark, typ):
    d = jd(job); nb = neighbors(job)
    args = [PY, str(TOOLS / 'face_proof.py'), '--job', job, '--master', str(SRC / master), '--face', str(face), '--out', str(d / 'proof.jpg')]
    if mark: args += ['--mark', str(mark)]
    if typ: args += ['--type', str(typ)]
    args += ['--neighbors', *map(str, nb)]
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL)
    m = Q[job]['masters'][0]
    rec = {'job_id': job, 'output': f'{REL}/{d.name}/proof.jpg', 'tool': 'tools/face_proof.py', 'params': {'shelf_h': 96},
           'master': m['image'], 'master_commit': COMMIT, 'master_sha256': sha(SRC / m['image']),
           'face_in_proof': Path(face).name, 'neighbors': [p.parent.name + '/face.png' for p in nb], 'status': 'ready', 'worker': 'W11'}
    (d / 'proof.json').write_text(json.dumps(rec, indent=2) + '\n')

MINE = []
JOBS = {}
def job(fn):
    JOBS[fn.__name__] = fn; return fn

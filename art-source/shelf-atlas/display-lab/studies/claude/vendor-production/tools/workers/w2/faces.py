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
import sys, json, hashlib, subprocess, shutil
from pathlib import Path
import numpy as np, cv2
from PIL import Image

S = Path(_SCR); W2 = S / 'w2'
SRC = _Path(_MASTERS)
VP = Path('/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production')
OUT = VP / 'derivatives/faces'
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
PY = str(S / 'vp/bin/python')
Q = {t['id']: t for t in json.load(open(S / 'queue.json'))['tasks']}
REL = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces'

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def load_master(job):
    m = Q[job]['masters'][0]['image']
    im = np.array(Image.open(SRC / m).convert('RGB'))
    return m, im

def full_alpha(cutname, shape):
    """Place cut/<name>.png alpha back on the master canvas."""
    a = np.zeros(shape[:2], np.uint8)
    c = np.array(Image.open(W2 / 'cut' / f'{cutname}.png'))[:, :, 3]
    x, y, w, h = json.load(open(W2 / 'cut' / f'{cutname}.json'))['bbox']
    a[y:y + h, x:x + w] = c[:h, :w]
    return a

def warp(img, quad, size=None):
    q = np.float32(quad)
    if size is None:
        w = int(round((np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2))
        h = int(round((np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2))
    else:
        w, h = size
    M = cv2.getPerspectiveTransform(q, np.float32([[0, 0], [w, 0], [w, h], [0, h]]))
    return cv2.warpPerspective(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), (w, h)

def bbox_trim(rgba, pad=0):
    ys, xs = np.nonzero(rgba[:, :, 3] > 8)
    y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + 1 + pad, max(xs.min() - pad, 0), xs.max() + 1 + pad
    return rgba[y0:y1, x0:x1], [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]

def grab(img, rect, iters=6, feather=1.0):
    """GrabCut inside rect (x0,y0,x1,y1) of img; returns trimmed RGBA and bbox in img coords."""
    x0, y0, x1, y1 = rect
    pad = 12
    X0, Y0 = max(x0 - pad, 0), max(y0 - pad, 0)
    X1, Y1 = min(x1 + pad, img.shape[1]), min(y1 + pad, img.shape[0])
    sub = np.ascontiguousarray(img[Y0:Y1, X0:X1])
    mask = np.zeros(sub.shape[:2], np.uint8)
    bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.grabCut(sub, mask, (x0 - X0, y0 - Y0, x1 - x0, y1 - y0), bg, fg, iters, cv2.GC_INIT_WITH_RECT)
    a = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(a)
    if n > 1:
        keep = np.zeros(n, bool); big = st[1:, 4].max()
        keep[1:] = st[1:, 4] > big * 0.02
        a = np.where(keep[lab], 255, 0).astype(np.uint8)
    a = cv2.GaussianBlur(a, (0, 0), feather)
    rgba = np.dstack([sub, a])
    t, bb = bbox_trim(rgba, 2)
    return t, [bb[0] + X0, bb[1] + Y0, bb[2], bb[3]]

def save(arr, path):
    Image.fromarray(arr).save(path, optimize=True)

def prov(job, path, master, mim, **kw):
    t = Q[job]; m = t['masters'][0]
    im = Image.open(path)
    rec = {
        'job_id': job, 'output': f'{REL}/{job.replace("/", "__")}/{Path(path).name}',
        'master': m['image'], 'master_studio': m.get('studio'), 'master_commit': COMMIT,
        'master_branch': 'codex/vendor-production', 'master_sha256': sha(SRC / m['image']),
        'master_px': [mim.shape[1], mim.shape[0]], 'master_prompt': m.get('prompt'),
        'output_px': list(im.size), 'alpha': im.mode == 'RGBA',
        'placement': {'board': t['board'], 'title': t['title'], 'note': t.get('note')},
        'status': 'ready', 'worker': 'W2',
    }
    rec.update(kw)
    Path(path).with_suffix('.json').write_text(json.dumps(rec, indent=2, ensure_ascii=False) + '\n')

def lettering(job, spec, master, mim):
    d = OUT / job.replace('/', '__')
    sp = d / 'type-spec.json'
    sp.write_text(json.dumps(spec, indent=2, ensure_ascii=False) + '\n')
    tmp = W2 / 'let' / d.name
    if tmp.exists(): shutil.rmtree(tmp)
    subprocess.run([PY, str(VP / 'tools/lettering.py'), 'build', str(sp), '--out', str(tmp)], check=True)
    for fl, name in (('live', 'type.svg'), ('outlined', 'type-outlined.svg')):
        shutil.copy(tmp / f'{spec["name"]}-{fl}.svg', d / name)
        rec = json.loads((tmp / f'{spec["name"]}-{fl}.json').read_text())
        rec['output'] = f'{REL}/{d.name}/{name}'
        rec['status'] = 'ready'; rec['job_id'] = job
        m = Q[job]['masters'][0]
        rec['sources'] = [{'path': m['image'], 'commit': COMMIT, 'sha256': sha(SRC / m['image']),
                           'pixels': [mim.shape[1], mim.shape[0]]}]
        rec['placement'] = {'board': Q[job]['board'], 'title': Q[job]['title'], 'note': Q[job].get('note')}
        (d / name).with_suffix('.json').write_text(json.dumps(rec, indent=2, ensure_ascii=False) + '\n')
    import cairosvg, io
    png = cairosvg.svg2png(url=str(d / 'type-outlined.svg'), output_height=360)
    Image.open(io.BytesIO(png)).save(W2 / f'type_{d.name}.png')
    return W2 / f'type_{d.name}.png'

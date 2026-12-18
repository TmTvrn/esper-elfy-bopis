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
import hashlib, json, os, subprocess
import numpy as np, cv2
from PIL import Image
REPO = '/home/user/esper-elfy-bopis'
SRC = _MASTERS
ROOT = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = f'{REPO}/{ROOT}/derivatives/faces'
MCOMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
Q = {t['id']: t for t in json.load(open(_QUEUE))['tasks']}

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

class Job:
    def __init__(self, jid):
        self.id = jid; self.t = Q[jid]; m = self.t['masters'][0]
        self.mrel = m['image']; self.mpath = f'{SRC}/{self.mrel}'
        self.out = f'{FACES}/{jid.replace("/", "__")}'; os.makedirs(self.out, exist_ok=True)
        im = Image.open(self.mpath); self.msize = im.size
        self.rgb = np.array(im.convert('RGB')); self.msha = sha(self.mpath)
    def prov(self, name, method, extra=None, status='ready'):
        p = f'{self.out}/{name}'
        if name.endswith('.svg'):
            size = None
        else:
            im = Image.open(p); size = list(im.size); alpha = im.mode == 'RGBA'
        rec = {'job_id': self.id, 'title': self.t['title'], 'output': f'{ROOT}/derivatives/faces/{self.id.replace("/", "__")}/{name}',
               'output_sha256': sha(p), 'output_size': size,
               'alpha': (alpha if size else None), 'master_path': self.mrel, 'master_commit': MCOMMIT,
               'master_sha256': self.msha, 'master_size': list(self.msize), 'method': method,
               'placement': {'board': self.t.get('board'), 'note': self.t.get('note')}, 'status': status,
               'worker': 'W3'}
        if extra: rec.update(extra)
        json.dump(rec, open(p.rsplit('.', 1)[0] + '.json' if not name.endswith('-outlined.svg') else p[:-4] + '.json', 'w'), indent=1)

def warp_quad(rgb, quad, w, h):
    M = cv2.getPerspectiveTransform(np.float32(quad), np.float32([[0, 0], [w, 0], [w, h], [0, h]]))
    return cv2.warpPerspective(rgb, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

def cyl_unwrap(rgb, cx, R, top, bot, b_top, b_bot, tmax_deg=72, h=None):
    """Orthographic cylinder unwrap. top/bot: y of label edge at the silhouette (theta=90);
    edge at angle theta is y + b*cos(theta)."""
    tmax = np.radians(tmax_deg); W = int(round(2 * tmax * R))
    if h is None: h = int(round((bot + b_bot) - (top + b_top)))
    u = (np.arange(W) + 0.5) / W * 2 * tmax - tmax
    xs = cx + R * np.sin(u)
    y0 = top + b_top * np.cos(u); y1 = bot + b_bot * np.cos(u)
    v = (np.arange(h) + 0.5) / h
    mapx = np.tile(xs[None, :], (h, 1)).astype(np.float32)
    mapy = (y0[None, :] + v[:, None] * (y1 - y0)[None, :]).astype(np.float32)
    return cv2.remap(rgb, mapx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), W, h

def save_rgba(arr, path, alpha=None):
    if alpha is None: alpha = np.full(arr.shape[:2], 255, np.uint8)
    Image.fromarray(np.dstack([arr, alpha]).astype(np.uint8), 'RGBA').save(path, optimize=True)

def run(*a):
    r = subprocess.run(list(map(str, a)), capture_output=True, text=True)
    if r.returncode: print(r.stdout, r.stderr); raise SystemExit(1)
    return r.stdout
PY = _sys.executable
TOOLS = f'{REPO}/{ROOT}/tools'

def key_board(rgb, board=None, t0=18, t1=40, min_area=60, fill_holes=400, feather=1.0, sample=None, surface=False, drop_gray=0):
    """Matte an illustration off a near-uniform dark print board. Distance in Lab from the
    board colour (median of `sample` region or border ring), soft ramp t0..t1, remove small specks,
    fill small holes. Returns (rgba_array_trimmed, bbox)."""
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
    if board is None:
        if sample is None:
            ring = np.concatenate([lab[:4].reshape(-1, 3), lab[-4:].reshape(-1, 3), lab[:, :4].reshape(-1, 3), lab[:, -4:].reshape(-1, 3)])
        else:
            x0, y0, x1, y1 = sample; ring = lab[y0:y1, x0:x1].reshape(-1, 3)
        board = np.median(ring, 0)
    else:
        board = cv2.cvtColor(np.uint8([[board]]), cv2.COLOR_RGB2LAB)[0, 0].astype(np.float32)
    d = np.linalg.norm(lab - board, axis=2)
    if surface:
        h, w = d.shape; yy, xx = np.mgrid[0:h, 0:w]; xx = xx / w - .5; yy = yy / h - .5
        A = np.stack([np.ones_like(xx), xx, yy, xx * xx, yy * yy, xx * yy], -1).reshape(-1, 6)
        L = lab.reshape(-1, 3)
        for it in range(3):
            sel = (d.reshape(-1) < (t0 * 1.2 if it else t1))
            coef, *_ = np.linalg.lstsq(A[sel][::7], L[sel][::7], rcond=None)
            B = (A @ coef).reshape(h, w, 3)
            d = np.linalg.norm(lab - B, axis=2)
    a = np.clip((d - t0) / (t1 - t0), 0, 1)
    hard = (a > 0.5).astype(np.uint8)
    n, lbl, st, _ = cv2.connectedComponentsWithStats(hard, 8)
    keep = np.zeros(n, bool); keep[1:] = st[1:, cv2.CC_STAT_AREA] >= min_area
    if drop_gray:
        chroma = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
        for i in range(1, n):
            if keep[i] and np.median(chroma[lbl == i]) < drop_gray: keep[i] = False
    m = keep[lbl]
    inv = (~m).astype(np.uint8)
    n2, l2, s2, _ = cv2.connectedComponentsWithStats(inv, 4)
    small = np.zeros(n2, bool); small[1:] = s2[1:, cv2.CC_STAT_AREA] < fill_holes
    holes = small[l2]
    a = np.where(m | holes, np.maximum(a, holes.astype(np.float32)), 0)
    a = cv2.dilate((m | holes).astype(np.uint8), np.ones((3, 3))) * a
    if feather: a = cv2.GaussianBlur(a, (0, 0), feather) * (cv2.dilate((a > 0).astype(np.uint8), np.ones((3, 3))))
    al = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    ys, xs = np.nonzero(al > 8)
    pad = 6
    x0, y0 = max(xs.min() - pad, 0), max(ys.min() - pad, 0); x1, y1 = min(xs.max() + pad + 1, rgb.shape[1]), min(ys.max() + pad + 1, rgb.shape[0])
    return np.dstack([rgb, al])[y0:y1, x0:x1], (int(x0), int(y0), int(x1), int(y1)), [float(v) for v in board]

import glob, shutil
def finish(j, spec, type_note, neighbors=None, shelf_h=96, mark=True):
    out = j.out
    if spec:
        tmp = f'{_SCR}/w3/lt_{os.path.basename(out)}'
        shutil.rmtree(tmp, ignore_errors=True)
        run(PY, f'{TOOLS}/lettering.py', 'build', spec, '--out', tmp)
        name = json.load(open(spec))['name']
        shutil.copy(f'{tmp}/{name}-live.svg', f'{out}/type.svg')
        shutil.copy(f'{tmp}/{name}-outlined.svg', f'{out}/type-outlined.svg')
        specj = json.load(open(spec))
        for n, kind in (('type.svg', 'live <text> (Inter family), tools/lettering.py build'), ('type-outlined.svg', 'glyphs outlined by fontTools after HarfBuzz shaping, tools/lettering.py build')):
            j.prov(n, kind, {'lettering_spec': specj, 'note': type_note})
        run(PY, (_SCR + '/w3/render.py'), f'{out}/type-outlined.svg', f'{tmp}.png', 900)
    if neighbors is None:
        mine = os.path.basename(out)
        neighbors = sorted(p for p in glob.glob(f'{FACES}/*/face.png') if '/' + mine + '/' not in p and 'toys__black-lagoon' not in p)
        w3 = {'toys__gunkworks-mixing-kit','toys__slime-division-tubs','toys__sludge-bunny-local-creature','toys__swamp-club-local-life','toys__mondomold-spiral-mold','toys__mutation-station-letter-kit','toys__black-lagoon-ooze-tin'}
        other = [p for p in neighbors if p.split('/')[-2] not in w3]
        other = sorted(other, key=lambda p: (not p.split('/')[-2].startswith('toys'), p))
        neighbors = (other or neighbors)[:4]
        if len(neighbors) < 2:
            refs = f'{REPO}/art-source/shelf-atlas/display-lab/studies/astra/packaging/references'
            neighbors += [f'{refs}/gunkworks/gunkworks-logo.png', f'{refs}/slime-division/slime-division-logo.png']
    args = [PY, f'{TOOLS}/face_proof.py', '--job', j.id, '--master', j.mpath, '--face', f'{out}/face.png', '--shelf-h', shelf_h, '--out', f'{out}/proof.jpg']
    if mark and os.path.exists(f'{out}/mark.png'): args += ['--mark', f'{out}/mark.png']
    if spec: args += ['--type', f'{tmp}.png']
    args += ['--neighbors', *neighbors]
    run(*args)
    j.prov('proof.jpg', 'tools/face_proof.py', {'neighbors': [p.replace(REPO + '/', '') for p in neighbors], 'shelf_h': shelf_h})
    return neighbors

def ellipse_to_disc(rgb, cx, cy, a, b, D, rot_deg=0.0):
    """Affine-map an ellipse (centre, semi-axes a horizontal, b vertical) to a D x D disc with a circular alpha."""
    r = D / 2; c, s = np.cos(np.radians(rot_deg)), np.sin(np.radians(rot_deg))
    # dst->src: p = C + Rot * diag(a/r, b/r) * (q - r)
    A = np.array([[c * a / r, -s * b / r], [s * a / r, c * b / r]])
    t = np.array([cx, cy]) - A @ np.array([r, r])
    M = np.hstack([A, t[:, None]])
    out = cv2.warpAffine(rgb, M, (D, D), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    yy, xx = np.mgrid[0:D, 0:D]; d = np.hypot(xx + .5 - r, yy + .5 - r)
    alpha = (np.clip(r - d + 0.5, 0, 1) * 255).astype(np.uint8)
    return out, alpha

def silhouette_mask(rgb, Lmin=45, Cmin=28, close=15, dilate=3, feather=1.0, keep=1):
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
    L = lab[..., 0] * 100 / 255; C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    fg = ((L > Lmin) | (C > Cmin)).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close, close)))
    n, lbl, st, _ = cv2.connectedComponentsWithStats(fg, 8)
    order = np.argsort(-st[1:, cv2.CC_STAT_AREA])[:keep] + 1
    m = np.isin(lbl, order).astype(np.uint8)
    inv = 1 - m; n2, l2, s2, _ = cv2.connectedComponentsWithStats(inv, 4)
    border = set(np.unique(np.concatenate([l2[0], l2[-1], l2[:, 0], l2[:, -1]])))
    holes = np.isin(l2, [i for i in range(1, n2) if i not in border])
    m = (m | holes).astype(np.uint8)
    if dilate: m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * dilate + 1, 2 * dilate + 1)))
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), feather) if feather else m.astype(np.float32)
    al = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    ys, xs = np.nonzero(al > 8); pad = 4
    x0, y0 = max(xs.min() - pad, 0), max(ys.min() - pad, 0); x1, y1 = min(xs.max() + pad + 1, rgb.shape[1]), min(ys.max() + pad + 1, rgb.shape[0])
    return np.dstack([rgb, al])[y0:y1, x0:x1], (int(x0), int(y0), int(x1), int(y1))

"""W1 face-extraction helpers."""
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
import hashlib, json, os, subprocess, math
import cv2, numpy as np
from PIL import Image, ImageDraw

SRC = _MASTERS
REPO = '/home/user/esper-elfy-bopis'
VP = REPO + '/art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = VP + '/derivatives/faces'
TOOLS = VP + '/tools'
PY = _sys.executable
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
Q = json.load(open(_QUEUE))


def task(job):
    return next(t for t in Q['tasks'] if t['id'] == job)


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def outdir(job):
    d = os.path.join(FACES, job.replace('/', '__'))
    os.makedirs(d, exist_ok=True)
    return d


def load(job):
    t = task(job)
    m = t['masters'][0]['image']
    p = os.path.join(SRC, m)
    im = Image.open(p)
    return t, m, p, im


def quad_size(q):
    q = np.float32(q)
    w = (np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2
    h = (np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2
    return int(round(w)), int(round(h))


def warp(rgba, q, size=None):
    """q = TL, TR, BR, BL in source px. rgba: numpy HxWx4."""
    W, H = size or quad_size(q)
    M = cv2.getPerspectiveTransform(np.float32(q), np.float32([[0, 0], [W, 0], [W, H], [0, H]]))
    out = cv2.warpPerspective(rgba, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT,
                              borderValue=(0, 0, 0, 0))
    return out, M


def rounded_alpha(W, H, r, ss=4):
    m = Image.new('L', (W * ss, H * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, W * ss - 1, H * ss - 1], r * ss, fill=255)
    return np.array(m.resize((W, H), Image.LANCZOS))


def poly_alpha(W, H, pts, ss=4):
    m = Image.new('L', (W * ss, H * ss), 0)
    ImageDraw.Draw(m).polygon([(x * ss, y * ss) for x, y in pts], fill=255)
    return np.array(m.resize((W, H), Image.LANCZOS))


def rgba_of(im):
    return np.array(im.convert('RGBA'))


def save(arr, path):
    Image.fromarray(arr).save(path, optimize=True)
    return path


def run(*args):
    r = subprocess.run([PY, *map(str, args)], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stdout + r.stderr)
    return r.stdout


def cutout(inp, out, *extra):
    rep = out[:-4] + '.cutout-report.tmp.json'
    run(TOOLS + '/cutout.py', inp, out, '--report', rep, *extra)
    d = json.load(open(rep)); os.remove(rep)
    return d


def prov(job, out_path, master, master_path, method, quad=None, extra=None):
    t = task(job)
    im = Image.open(out_path) if out_path.endswith('.png') or out_path.endswith('.jpg') else None
    src = Image.open(master_path)
    rec = {
        'job_id': job,
        'output': os.path.relpath(out_path, REPO),
        'master': master,
        'master_commit': COMMIT,
        'master_branch': 'codex/vendor-production',
        'master_sha256': sha(master_path),
        'master_size': list(src.size),
        'output_size': list(im.size) if im else None,
        'alpha': (im.mode == 'RGBA') if im else None,
        'crop_quad': quad,
        'method': method,
        'placement': {'board': t.get('board'), 'note': t.get('note'), 'title': t.get('title')},
        'status': 'ready',
        'worker': 'W10',
    }
    if extra:
        rec.update(extra)
    p = os.path.splitext(out_path)[0] + '.json'
    json.dump(rec, open(p, 'w'), indent=2, ensure_ascii=False)
    open(p, 'a').write('\n')
    return p


def lettering(job, spec):
    """Build type.svg + type-outlined.svg (+ render type.png for proof)."""
    d = outdir(job)
    sp = os.path.join((_SCR + '/w10'), job.replace('/', '__') + '-type.json')
    json.dump(spec, open(sp, 'w'), indent=2)
    run(TOOLS + '/lettering.py', 'build', sp, '--out', d)
    stem = spec['name']
    live, outl = os.path.join(d, stem + '-live.svg'), os.path.join(d, stem + '-outlined.svg')
    os.replace(live, os.path.join(d, 'type.svg'))
    os.replace(outl, os.path.join(d, 'type-outlined.svg'))
    # lettering.py writes one or two json records; normalise to type.json / type-outlined.json
    for suf, tgt in (('-live.json', 'type.json'), ('-outlined.json', 'type-outlined.json'), ('.json', 'type.json')):
        p = os.path.join(d, stem + suf)
        if os.path.exists(p):
            rec = json.load(open(p))
            rec['job_id'] = job
            rec['status'] = 'ready'
            rec['spec'] = spec
            txt = json.dumps(rec, indent=2, ensure_ascii=False)
            txt = txt.replace(stem + '-live.svg', 'type.svg').replace(stem + '-outlined.svg', 'type-outlined.svg')
            open(os.path.join(d, tgt), 'w').write(txt + '\n')
            os.remove(p)
    import cairosvg
    png = (_SCR + '/w10/') + job.replace('/', '__') + '-type.png'
    cairosvg.svg2png(url=os.path.join(d, 'type-outlined.svg'), write_to=png, output_height=400)
    return png


def neighbors(job, n=3):
    import glob
    me = job.replace('/', '__')
    c = [p for p in sorted(glob.glob(FACES + '/*/face.png')) if f'/{me}/' not in p]
    if len(c) >= 2:
        return c[:n]
    refs = REPO + '/art-source/shelf-atlas/display-lab/studies/astra/packaging/references'
    return [refs + '/hazard-berry/hazard-berry-scene-jar.png', refs + '/wingman/wingman-logo.png']


def proof(job, master_path, face, mark=None, typepng=None):
    d = outdir(job)
    args = [TOOLS + '/face_proof.py', '--job', job, '--master', master_path, '--face', face, '--out',
            os.path.join(d, 'proof.jpg'), '--neighbors', *neighbors(job)]
    if mark: args += ['--mark', mark]
    if typepng: args += ['--type', typepng]
    return run(*args)


def key_mask(rgb, col, t0, t1):
    dist = np.linalg.norm(rgb[:, :, :3].astype(np.float32) - np.float32(col), axis=2)
    return np.clip((dist - t0) / (t1 - t0), 0, 1)


def clean_alpha(a, min_area=400, fill=True, close=3):
    """a float 0..1. keep components >= min_area, fill enclosed holes."""
    hard = (a > 0.5).astype(np.uint8)
    if close:
        hard = cv2.morphologyEx(hard, cv2.MORPH_CLOSE, np.ones((close, close), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(hard, 8)
    keep = np.zeros_like(hard)
    for i in range(1, n):
        if st[i, 4] >= min_area:
            keep[lab == i] = 1
    if fill:
        ff = np.pad(keep, 1); h, w = ff.shape
        m = np.zeros((h + 2, w + 2), np.uint8)
        inv = (1 - ff).astype(np.uint8)
        cv2.floodFill(inv, m, (0, 0), 0)
        keep = keep | inv[1:-1, 1:-1]
    soft = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 0.6)
    region = cv2.dilate(keep, np.ones((3, 3), np.uint8)).astype(bool)
    out = np.where(keep.astype(bool), 1.0, np.where(region, soft, 0.0))
    return out


def trim(arr, pad=2):
    ys, xs = np.nonzero(arr[:, :, 3] > 4)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, arr.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, arr.shape[1])
    return arr[y0:y1, x0:x1], (int(x0), int(y0), int(x1), int(y1))

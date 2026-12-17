"""Generic face extraction from a small per-job op list (W10)."""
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
import sys
sys.path.insert(0, (_SCR + '/w10'))
from fx import *

TMP = (_SCR + '/w10/tmp')
os.makedirs(TMP, exist_ok=True)


def circle_alpha(W, H, ss=4):
    m = Image.new('L', (W * ss, H * ss), 0)
    ImageDraw.Draw(m).ellipse([0, 0, W * ss - 1, H * ss - 1], fill=255)
    return np.array(m.resize((W, H), Image.LANCZOS))


def keyed(arr, mode, **k):
    rgb = arr[:, :, :3].astype(np.float32)
    if mode == 'bg':
        col = k.get('col')
        if col is None:
            b = k.get('sample', 6)
            ring = np.concatenate([rgb[:b].reshape(-1, 3), rgb[-b:].reshape(-1, 3), rgb[:, :b].reshape(-1, 3), rgb[:, -b:].reshape(-1, 3)])
            col = np.median(ring, 0)
        a = key_mask(arr, col, k.get('t0', 30), k.get('t1', 60))
    elif mode == 'sat':
        hsv = cv2.cvtColor(arr[:, :, :3], cv2.COLOR_RGB2HSV).astype(np.float32)
        a = np.clip((hsv[:, :, 1] - k.get('t0', 60)) / (k.get('t1', 110) - k.get('t0', 60)), 0, 1)
        if 'vmin' in k:
            a *= np.clip((hsv[:, :, 2] - k['vmin']) / 30, 0, 1)
    elif mode == 'lum':
        lum = rgb.mean(2)
        t0, t1 = k.get('t0', 80), k.get('t1', 120)
        a = np.clip((lum - t0) / (t1 - t0), 0, 1)
        if k.get('dark'):
            a = 1 - a
    else:
        raise ValueError(mode)
    a = a * (arr[:, :, 3] / 255.0)
    a = clean_alpha(a, min_area=k.get('min_area', 80), fill=k.get('fill', False), close=k.get('close', 0))
    if k.get('hull'):
        big = (a > 0.5).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(big, 8)
        idx = [i for i in range(1, n) if st[i, 4] >= k['hull']]
        if idx:
            pts = np.concatenate([np.column_stack(np.nonzero(lab == i))[:, ::-1] for i in idx])
            h = np.zeros_like(big)
            cv2.fillConvexPoly(h, cv2.convexHull(pts.astype(np.int32)), 1)
            h = cv2.dilate(h, np.ones((9, 9), np.uint8))
            a = a * h
    out = arr.copy()
    out[:, :, 3] = (a * 255).astype(np.uint8)
    return out


def do_job(job, ops, type_spec=None, product=None):
    t, m, p, im = load(job)
    d = outdir(job)
    A = rgba_of(im)
    H, W = A.shape[:2]
    made = {}
    for op in ops:
        name, kind = op['out'], op['kind']
        q = None
        extra = {'face': op.get('label')}
        if kind == 'full':
            arr = A.copy(); arr[:, :, 3] = 255
            q = [[0, 0], [W, 0], [W, H], [0, H]]
            meth = 'whole master: the job is flat campaign artwork already straight-on'
        elif kind == 'quad':
            q = op['q']
            arr, _ = warp(A, q, op.get('size'))
            h, w = arr.shape[:2]
            if op.get('round'):
                arr[:, :, 3] = rounded_alpha(w, h, op['round'])
            else:
                arr[:, :, 3] = 255
            meth = 'cv2.getPerspectiveTransform on the four visible corners' + (f", {op['round']} px rounded-corner mask" if op.get('round') else '')
        elif kind == 'circle':
            x0, y0, x1, y1 = op['box']
            q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
            s = op.get('size') or int(round(((x1 - x0) + (y1 - y0)) / 2))
            arr, _ = warp(A, q, (s, s))
            arr[:, :, 3] = circle_alpha(s, s)
            meth = 'ellipse bounding box warped to a square, circular mask (round object seen near straight-on)'
        elif kind == 'ellipse':
            x0, y0, x1, y1 = op['box']
            arr = A[y0:y1, x0:x1].copy()
            arr[:, :, 3] = circle_alpha(x1 - x0, y1 - y0)
            q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
            meth = 'crop with an elliptical mask (round object in perspective, not rectified)'
        elif kind == 'poly':
            arr = A.copy(); arr[:, :, 3] = poly_alpha(W, H, op['poly'])
            arr, bb = trim(arr, 0)
            q = [[bb[0], bb[1]], [bb[2], bb[1]], [bb[2], bb[3]], [bb[0], bb[3]]]
            extra['polygon'] = op['poly']
            meth = 'polygon mask, cropped to its bbox (no warp)'
        elif kind == 'grab':
            x0, y0, x1, y1 = op['crop']
            tmp = f'{TMP}/{job.replace("/", "__")}-{name}.png'
            Image.fromarray(A[y0:y1, x0:x1]).save(tmp)
            r = op.get('rect') or (10, 10, x1 - x0 - 20, y1 - y0 - 20)
            o = os.path.join(d, name + '.png')
            rep = cutout(tmp, o, '--mode', 'grabcut', '--rect', ','.join(map(str, r)), '--shadow', 'drop', '--pad', '3', *op.get('args', []))
            arr = np.array(Image.open(o).convert('RGBA'))
            q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
            extra['cutout_confidence'] = rep.get('confidence')
            meth = f'crop + tools/cutout.py grabcut --rect {r}, shadow drop (object not rectified)'
        elif kind == 'cyl':
            cx, R, b = op['cx'], op['R'], op['b']
            tm = math.radians(op['deg']); y_top, y_bot = op['band']
            Wo = int(round(R * 2 * tm)); Ho = int(round(y_bot - y_top))
            u = np.linspace(-tm, tm, Wo, dtype=np.float32); v = np.linspace(y_top, y_bot, Ho, dtype=np.float32)
            U, V = np.meshgrid(u, v)
            mx = (cx + R * np.sin(U)).astype(np.float32); my = (V + op.get('sign', -1) * b * (1 - np.cos(U))).astype(np.float32)
            arr = cv2.remap(A, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT); arr[:, :, 3] = 255
            extra['unwrap'] = {k: op[k] for k in ('cx', 'R', 'b', 'deg', 'band')}
            meth = 'cylinder unwrap with cv2.remap: x = cx + R sin(t), y = v -/+ b (1 - cos t)'
        elif kind == 'from':
            src = np.array(Image.open(os.path.join(d, op['src'] + '.png')).convert('RGBA'))
            if 'crop' in op:
                x0, y0, x1, y1 = op['crop']; src = src[y0:y1, x0:x1]
            arr = src.copy()
            extra['derived_from'] = op['src'] + '.png'
            if 'crop' in op: extra['crop_in_source_output'] = op['crop']
            meth = f"derived from {op['src']}.png" + (f" (crop {op['crop']})" if 'crop' in op else '')
            q = None
        elif kind == 'crop':
            x0, y0, x1, y1 = op['crop']
            arr = A[y0:y1, x0:x1].copy(); arr[:, :, 3] = 255
            q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
            meth = 'axis-aligned crop'
        else:
            raise ValueError(kind)
        if 'key' in op:
            km = dict(op['key']); mode = km.pop('mode')
            arr = keyed(arr, mode, **km)
            meth += f'; alpha keyed ({mode}, {km})'
        if op.get('post'):
            arr = op['post'](arr)
            meth += '; ' + op.get('post_note', 'post-clean')
        if op.get('largest'):
            k = op['largest']
            hard = (arr[:, :, 3] > 128).astype(np.uint8)
            hard = cv2.morphologyEx(hard, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
            n, lab, st, _ = cv2.connectedComponentsWithStats(hard, 8)
            if n > 1:
                big = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
                big = cv2.dilate(big, np.ones((k + 2, k + 2), np.uint8))
                arr[:, :, 3] = (arr[:, :, 3] * big).astype(np.uint8)
            meth += f'; kept the largest component after a {k} px opening (drops thin rods, rings, strings)'
        if 'circle_mask' in op:
            h, w = arr.shape[:2]; arr[:, :, 3] = np.minimum(arr[:, :, 3], circle_alpha(w, h))
        if op.get('trim', kind in ('grab', 'from') or 'key' in op):
            arr, bb = trim(arr, 3)
        out = os.path.join(d, name + '.png')
        save(arr, out)
        if op.get('note'): meth += '. ' + op['note']
        prov(job, out, m, p, meth, quad=q, extra=extra)
        made[name] = out
    typepng = None
    if type_spec:
        type_spec.setdefault('source', {}).update(job=job, master=m, master_commit=COMMIT, board=t.get('board'))
        typepng = lettering(job, type_spec)
        for n in ('type.json', 'type-outlined.json'):
            r = json.load(open(d + '/' + n)); r.update(master=m, master_commit=COMMIT, master_sha256=sha(p))
            json.dump(r, open(d + '/' + n, 'w'), indent=2)
    proof(job, p, made['face'], made.get('mark'), typepng)
    json.dump({'job_id': job, 'output': os.path.relpath(d + '/proof.jpg', REPO), 'master': m, 'master_commit': COMMIT,
               'master_sha256': sha(p), 'master_size': [W, H], 'tool': 'tools/face_proof.py',
               'neighbors': [os.path.relpath(x, REPO) for x in neighbors(job)], 'status': 'ready', 'worker': 'W10'},
              open(d + '/proof.json', 'w'), indent=2)
    return d


def T(name, lines, badge=None, padding=28, notes=''):
    s = {'name': name, 'lines': lines, 'padding': padding, 'source': {'notes': notes}}
    if badge: s['badge'] = badge
    return s

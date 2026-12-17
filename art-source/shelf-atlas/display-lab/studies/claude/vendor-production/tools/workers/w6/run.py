#!/usr/bin/env python3
"""W6 face extraction pipeline. usage: run.py JOBID [JOBID...]  (configs in jobs.py)"""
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
import sys, os, json, hashlib, subprocess, shutil, glob, io
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from jobs import JOBS

PY = _sys.executable
SRC = (_MASTERS + '/')
REPO = '/home/user/esper-elfy-bopis/'
VP = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
TOOLS = REPO + VP + 'tools/'
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
TMP = (_SCR + '/w6/mine/tmp/')
QUEUE = {t['id']: t for t in json.load(open(_QUEUE))['tasks']}
os.makedirs(TMP, exist_ok=True)

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def cutout_full(img_path, args, key):
    """run cutout.py with pad 0, return full-size float alpha (0..1) and RGB."""
    out = TMP + key + '.png'; rep = TMP + key + '.json'
    subprocess.run([PY, TOOLS + 'cutout.py', img_path, out, '--pad', '0', '--report', rep] + args, check=True,
                   capture_output=True)
    r = json.load(open(rep)); x, y, w, h = r['bbox']
    src = cv2.imread(img_path, cv2.IMREAD_UNCHANGED)
    H, W = src.shape[:2]
    cut = np.array(Image.open(out).convert('RGBA'))
    A = np.zeros((H, W), np.float32); RGB = cv2.cvtColor(src[..., :3], cv2.COLOR_BGR2RGB).copy()
    A[y:y + h, x:x + w] = cut[..., 3] / 255.0
    RGB[y:y + h, x:x + w] = cut[..., :3]
    return A, RGB, r

def roundrect_mask(w, h, r):
    m = np.zeros((h, w), np.uint8)
    cv2.rectangle(m, (r, 0), (w - 1 - r, h - 1), 255, -1); cv2.rectangle(m, (0, r), (w - 1, h - 1 - r), 255, -1)
    for cx, cy in ((r, r), (w - 1 - r, r), (r, h - 1 - r), (w - 1 - r, h - 1 - r)):
        cv2.circle(m, (cx, cy), r, 255, -1, cv2.LINE_AA)
    return m.astype(np.float32) / 255

def outline_mask(rgb, dark=70, close=3):
    """letters with a continuous dark outline: background = flood from border over non-dark pixels."""
    g = rgb.max(axis=2)
    nd = (g > dark).astype(np.uint8)
    nd = cv2.erode(nd, np.ones((close, close), np.uint8))  # seal hairline gaps in the outline
    n, lab = cv2.connectedComponents(nd)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    bg = cv2.dilate(bg.astype(np.uint8), np.ones((close, close), np.uint8)) > 0
    m = (~bg).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] > 0.002 * m.size: keep[lab == i] = 1
    return cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 0.7)

def warp(rgb, alpha, quad, size=None, extend_top=0):
    q = np.float32(quad)
    if size is None:
        w = int(round((np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2))
        h = int(round((np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2))
    else:
        w, h = size
    dst = np.float32([[0, extend_top], [w, extend_top], [w, h + extend_top], [0, h + extend_top]])
    M = cv2.getPerspectiveTransform(q, dst)
    rgba = np.dstack([rgb, (alpha * 255).astype(np.uint8)])
    out = cv2.warpPerspective(rgba, M, (w, h + extend_top), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT,
                              borderValue=(0, 0, 0, 0))
    return out, (w, h + extend_top)

def save_rgba(arr, path):
    Image.fromarray(arr.astype(np.uint8), 'RGBA').save(path, optimize=True)

def trim_alpha(arr, pad=4):
    ys, xs = np.nonzero(arr[..., 3] > 5)
    y0, y1, x0, x1 = max(0, ys.min() - pad), min(arr.shape[0], ys.max() + 1 + pad), max(0, xs.min() - pad), min(arr.shape[1], xs.max() + 1 + pad)
    return arr[y0:y1, x0:x1], (x0, y0)

def run(jid):
    J = JOBS[jid]; T = QUEUE[jid]; m = T['masters'][0]
    mpath = SRC + m['image']; out = REPO + VP + 'derivatives/faces/' + jid.replace('/', '__') + '/'
    os.makedirs(out, exist_ok=True)
    src = cv2.cvtColor(cv2.imread(mpath), cv2.COLOR_BGR2RGB); H, W = src.shape[:2]
    base = {'job_id': jid, 'title': T['title'], 'master': m['image'], 'master_prompt': m['prompt'],
            'master_commit': COMMIT, 'master_sha256': sha(mpath), 'master_size': [W, H],
            'placement': {'board': T.get('board'), 'note': T.get('note')}, 'status': 'ready', 'worker': 'W6'}
    def prov(name, rec):
        p = out + name
        rec = dict(base, output=VP + 'derivatives/faces/' + jid.replace('/', '__') + '/' + os.path.basename(p), **rec)
        json.dump(rec, open(os.path.splitext(p)[0] + '.json', 'w'), indent=1)
    # faces
    full_alpha = {}
    for i, F in enumerate(J['faces']):
        name = 'face.png' if i == 0 else f'face-{i + 1}.png'
        rgb = src.copy(); A = np.ones((H, W), np.float32); asrc = []; aparams = {}
        if 'cutout' in F:
            k = json.dumps(F['cutout'])
            if k not in full_alpha: full_alpha[k] = cutout_full(mpath, F['cutout'], jid.replace('/', '__') + f'_f{i}')
            A, rgb, rep = full_alpha[k]; asrc.append('cutout'); aparams['cutout'] = {'args': F['cutout'], 'pad': 0, 'mode': rep.get('mode'), 'confidence': rep.get('confidence')}
        if F.get('poly'):
            pm = np.zeros((H, W), np.uint8); cv2.fillPoly(pm, [np.int32(F['poly'])], 255, cv2.LINE_AA)
            A = A * (pm / 255.0); asrc.append('polygon'); aparams['polygon_src_px'] = F['poly']
        quad = F.get('quad', [[0, 0], [W, 0], [W, H], [0, H]])
        arr, size = warp(rgb, A, quad, F.get('size'), F.get('extend_top', 0))
        if F.get('round'):
            rm = roundrect_mask(arr.shape[1], arr.shape[0], F['round'])
            arr[..., 3] = (arr[..., 3].astype(np.float32) * rm).astype(np.uint8); asrc.append('roundrect'); aparams['roundrect_px'] = F['round']
        if F.get('trim'):
            arr, off = trim_alpha(arr, 2); size = (arr.shape[1], arr.shape[0])
        save_rgba(arr, out + name)
        prov(name, {'output_size': list(size), 'kind': 'face', 'face': F['what'],
                    'crop_quad_tl_tr_br_bl': quad, 'extend_top_px': F.get('extend_top', 0),
                    'alpha': {'present': bool((arr[..., 3] < 250).any()), 'coverage_pct': round(float((arr[..., 3] > 127).mean() * 100), 1), 'source': asrc},
                    'alpha_params': aparams,
                    'method': 'cv2.getPerspectiveTransform + warpPerspective (Lanczos4), native resolution, no upscale' + ('; full-bleed flat artwork, identity quad' if 'quad' not in F else ''),
                    'tool': 'scratch w6/run.py using tools/cutout.py', 'notes': F.get('notes')})
    # mark
    K = J['mark']; x, y, w, h = K['rect']; crop = src[y:y + h, x:x + w].copy()
    if K['method'] == 'cutout':
        tmpin = TMP + jid.replace('/', '__') + '_markin.png'; Image.fromarray(crop).save(tmpin)
        A, rgb, rep = cutout_full(tmpin, K.get('args', []), jid.replace('/', '__') + '_mark'); a_par = {'cutout': K.get('args', []), 'confidence': rep.get('confidence'), 'mode': rep.get('mode')}
    elif K['method'] == 'gc':
        p = 24; ins = K.get('inset', 2)
        big = cv2.copyMakeBorder(crop, p, p, p, p, cv2.BORDER_REPLICATE)
        mk = np.zeros(big.shape[:2], np.uint8); bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
        cv2.grabCut(cv2.cvtColor(big, cv2.COLOR_RGB2BGR), mk, (p + ins, p + ins, w - 2 * ins, h - 2 * ins), bgd, fgd, 8, cv2.GC_INIT_WITH_RECT)
        A = ((mk == 1) | (mk == 3)).astype(np.uint8)[p:-p, p:-p]
        n, lab, st, _ = cv2.connectedComponentsWithStats(A); keep = np.zeros_like(A)
        for i in range(1, n):
            if st[i, 4] > 0.003 * A.size: keep[lab == i] = 1
        A = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 0.8); rgb = crop; a_par = {'cv2.grabCut_rect_inset': ins, 'iters': 8, 'edge_replicate_pad': p}
    elif K['method'] == 'outline':
        A = outline_mask(crop, K.get('dark', 70), K.get('close', 3)); rgb = crop; a_par = {'outline_dark': K.get('dark', 70)}
    elif K['method'] == 'plain':
        A = np.ones((h, w), np.float32); rgb = crop; a_par = {}
    elif K['method'] == 'roundrect':
        A = roundrect_mask(w, h, K['r']); rgb = crop; a_par = {'roundrect_px': K['r']}
    elif K['method'] == 'from_face':
        A = full_alpha[list(full_alpha)[0]][0][y:y + h, x:x + w]; rgb = full_alpha[list(full_alpha)[0]][1][y:y + h, x:x + w]; a_par = {'from': 'face cutout alpha'}
    if K.get('darkcut'):
        y0, thr = K['darkcut']; dk = (crop.max(axis=2) < thr); dk[:y0] = False
        dk = cv2.morphologyEx(dk.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
        A = A * (~dk); A = cv2.GaussianBlur(A.astype(np.float32), (0, 0), 0.7); a_par['darkcut'] = K['darkcut']
    if K.get('poly'):
        pm = np.zeros((h, w), np.uint8); cv2.fillPoly(pm, [np.int32(K['poly']) - [x, y]], 255, cv2.LINE_AA); A = A * (pm / 255.0); a_par['poly'] = K['poly']
    arr = np.dstack([rgb, (np.clip(A, 0, 1) * 255).astype(np.uint8)])
    arr, off = trim_alpha(arr, 4)
    save_rgba(arr, out + 'mark.png')
    prov('mark.png', {'output_size': [arr.shape[1], arr.shape[0]], 'kind': 'mark', 'face': K['what'],
                      'crop_rect_xywh': K['rect'], 'alpha': {'present': True, 'coverage_pct': round(float((arr[..., 3] > 127).mean() * 100), 1), 'source': [K['method']]},
                      'alpha_params': a_par, 'method': 'axis-aligned crop of master, alpha by ' + K['method'], 'tool': 'scratch w6/run.py'})
    # type
    spec = dict(J['type']); spec['name'] = 'type'
    spec.setdefault('source', {})
    spec['source'].update({'board': T.get('board'), 'proposed_use': T['title'], 'prompt': m['prompt'],
                           'notes': spec['source'].get('notes', '') + f' Master {m["image"]} @ {COMMIT[:7]}.'})
    sp = out + 'type.spec.json'; json.dump(spec, open(sp, 'w'), indent=1)
    subprocess.run([PY, TOOLS + 'lettering.py', 'build', sp, '--out', out], check=True, capture_output=True)
    os.replace(out + 'type-live.svg', out + 'type.svg'); os.replace(out + 'type-live.json', out + 'type.json')
    for n in ('type.json', 'type-outlined.json'):
        r = json.load(open(out + n)); r['output'] = VP + 'derivatives/faces/' + jid.replace('/', '__') + '/' + n.replace('.json', '.svg')
        r.update({k: v for k, v in base.items() if k not in r or k == 'status'}); r['kind'] = 'type'
        json.dump(r, open(out + n, 'w'), indent=1)
    import cairosvg
    tpng = TMP + jid.replace('/', '__') + '_type.png'
    Image.open(io.BytesIO(cairosvg.svg2png(url=out + 'type-outlined.svg', output_height=240))).save(tpng)
    # proof
    nb = [p for p in sorted(glob.glob(REPO + VP + 'derivatives/faces/*/face.png')) if jid.replace('/', '__') not in p]
    mine = {k.replace('/', '__') for k in JOBS}
    def ok(p):
        try:
            Image.open(p).load(); return p.split('/')[-2] not in mine
        except Exception: return False
    nb = J.get('neighbors') or [p for p in nb if ok(p)][:3]
    nb = [p if p.startswith('/') else REPO + VP + 'derivatives/faces/' + p + '/face.png' for p in nb]
    subprocess.run([PY, TOOLS + 'face_proof.py', '--job', jid, '--master', mpath, '--face', out + 'face.png',
                    '--mark', out + 'mark.png', '--type', tpng, '--neighbors'] + nb + ['--out', out + 'proof.jpg'], check=True)
    pim = Image.open(out + 'proof.jpg')
    prov('proof.jpg', {'output_size': list(pim.size), 'kind': 'proof', 'tool': 'tools/face_proof.py',
                       'neighbors': [os.path.relpath(p, REPO) for p in nb], 'shelf_h': 96})
    print(jid, 'ok')

if __name__ == '__main__':
    for j in sys.argv[1:]: run(j)

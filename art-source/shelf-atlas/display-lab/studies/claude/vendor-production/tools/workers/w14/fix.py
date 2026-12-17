#!/usr/bin/env python3
"""W14 mark cleanup: polygon-seeded grabCut + 1 px choke.
usage: fix.py JOB_DIR_NAME CFG_JSON [--dry OUT.png]
CFG: {"poly": [[x,y],...] master px, "band": 6, "holes": [[poly],...], "fg": "sure"|"probable",
      "force_fg": [[poly],...], "force_bg": [[poly],...], "note": "..."}
Writes mark.png (or --dry preview on magenta), updates mark.json, regenerates proof.jpg.
"""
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
import json, sys, subprocess, hashlib, tempfile
from pathlib import Path
import numpy as np, cv2
from PIL import Image, ImageDraw

REPO = Path('/home/user/esper-elfy-bopis')
VP = REPO / 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = VP / 'derivatives/faces'
SRC = Path(_MASTERS)
PY = _sys.executable


def polymask(shape, polys, val=255):
    m = Image.new('L', (shape[1], shape[0]), 0)
    d = ImageDraw.Draw(m)
    for p in polys:
        d.polygon([tuple(map(float, q)) for q in p], fill=val)
    return np.array(m)


def run(job, cfg, dry=None):
    out = FACES / job
    mj = json.loads((out / 'mark.json').read_text())
    master = SRC / mj['master']
    rgb = np.array(Image.open(master).convert('RGB'))
    H, W = rgb.shape[:2]
    poly = cfg['poly']
    band = cfg.get('band', 6)
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    pad = band * 4 + 10
    x0, y0 = max(0, int(min(xs)) - pad), max(0, int(min(ys)) - pad)
    x1, y1 = min(W, int(max(xs)) + pad), min(H, int(max(ys)) + pad)
    crop = rgb[y0:y1, x0:x1]
    sh = lambda P: [[p[0] - x0, p[1] - y0] for p in P]
    inside = polymask(crop.shape, [sh(poly)])
    if cfg.get('holes'):
        inside &= ~polymask(crop.shape, [sh(h) for h in cfg['holes']])
    k = np.ones((2 * band + 1,) * 2, np.uint8)
    sure_fg = cv2.erode(inside, k)
    maybe = cv2.dilate(inside, k)
    gm = np.full(inside.shape, cv2.GC_BGD, np.uint8)
    gm[maybe > 0] = cv2.GC_PR_BGD
    gm[inside > 0] = cv2.GC_PR_FGD
    gm[sure_fg > 0] = cv2.GC_FGD if cfg.get('fg', 'sure') == 'sure' else cv2.GC_PR_FGD
    if cfg.get('force_fg'):
        gm[polymask(crop.shape, [sh(p) for p in cfg['force_fg']]) > 0] = cv2.GC_FGD
    if cfg.get('force_bg'):
        gm[polymask(crop.shape, [sh(p) for p in cfg['force_bg']]) > 0] = cv2.GC_BGD
    bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(cv2.cvtColor(crop, cv2.COLOR_RGB2BGR), gm, None, bgd, fgd, cfg.get('iters', 6), cv2.GC_INIT_WITH_MASK)
    mm = np.where((gm == cv2.GC_FGD) | (gm == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # largest components only, then fill small pinholes
    n, lab, st, _ = cv2.connectedComponentsWithStats(mm)
    if n > 1:
        big = st[1:, 4].max()
        mm = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= big * cfg.get('keep_frac', 0.02)]).astype(np.uint8) * 255
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats((mm == 0).astype(np.uint8), connectivity=4)
    for i in range(1, n2):
        if st2[i, 4] < cfg.get('pinhole', 60):
            mm[lab2 == i] = 255
    if cfg.get('holes'):
        mm &= ~polymask(crop.shape, [sh(h) for h in cfg['holes']])
    mm = cv2.erode(mm, np.ones((3, 3), np.uint8), iterations=1)        # 1 px choke
    a = cv2.GaussianBlur(mm, (3, 3), 0.7)
    # premultiplied-safe colour under transparent pixels
    solid = a > 0
    col = crop.copy()
    _, labn = cv2.distanceTransformWithLabels((~(a > 200)).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    yy, xx = np.nonzero(a > 200)
    lut = np.zeros((labn.max() + 1, 3), np.uint8); lut[labn[yy, xx]] = crop[yy, xx]
    col = np.where((a > 200)[..., None], crop, lut[labn])
    res = np.dstack([col, a])
    ys_, xs_ = np.nonzero(a > 8)
    t0, t1 = max(0, ys_.min() - 8), min(a.shape[0], ys_.max() + 9)
    l0, l1 = max(0, xs_.min() - 8), min(a.shape[1], xs_.max() + 9)
    res = res[t0:t1, l0:l1]
    img = Image.fromarray(res.astype(np.uint8), 'RGBA')
    if dry:
        bg = Image.new('RGBA', img.size, (255, 0, 255, 255)); bg.alpha_composite(img)
        s = min(1.0, 900 / max(img.size)) if max(img.size) > 900 else 1
        bg.convert('RGB').resize((int(img.width * s), int(img.height * s))).save(dry)
        print('dry', img.size); return
    img.save(out / 'mark.png', optimize=True)
    prev = {k: mj.get(k) for k in ('method', 'seed_poly', 'status', 'source_rect_xywh', 'crop_box_xywh') if k in mj}
    mj.update(output_size=list(img.size),
              method='cv2.grabCut seeded from a hand-traced polygon (GC_INIT_WITH_MASK: outside dilated polygon = bg, '
                     f'inside eroded polygon = {"sure" if cfg.get("fg", "sure") == "sure" else "probable"} fg, {band} px band probable), 1 px choke, 0.7 px feather',
              seed_poly=poly, seed_band_px=band, seed_holes=cfg.get('holes'), force_fg=cfg.get('force_fg'), force_bg=cfg.get('force_bg'),
              crop_box_xywh=[int(x0 + l0), int(y0 + t0), int(img.width), int(img.height)],
              status='ready', cleanup={'worker': 'W14', 'tool': 'tools/workers/w14/fix.py', 'note': cfg.get('note'), 'previous': prev})
    (out / 'mark.json').write_text(json.dumps(mj, indent=1, ensure_ascii=False) + '\n')
    # proof
    pj = json.loads((out / 'proof.json').read_text()) if (out / 'proof.json').exists() else {}
    neigh = [str(REPO / p) for p in pj.get('neighbors', []) if (REPO / p).exists()]
    import cairosvg
    tp = Path(tempfile.mkdtemp(dir=(_SCR + '/w14'))) / 'type.png'
    cmd = [PY, str(VP / 'tools/face_proof.py'), '--job', mj.get('job_id', job), '--master', str(master),
           '--face', str(out / 'face.png'), '--mark', str(out / 'mark.png'), '--out', str(out / 'proof.jpg')]
    if (out / 'type-outlined.svg').exists():
        cairosvg.svg2png(url=str(out / 'type-outlined.svg'), write_to=str(tp), output_height=300)
        cmd += ['--type', str(tp)]
    if neigh:
        cmd += ['--neighbors', *neigh]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr)
    if pj:
        pj['output_size'] = list(Image.open(out / 'proof.jpg').size)
        pj['regenerated_by'] = 'W14 mark cleanup'
        (out / 'proof.json').write_text(json.dumps(pj, indent=1, ensure_ascii=False) + '\n')
    print(job, 'mark', img.size)


if __name__ == '__main__':
    job, cfgp = sys.argv[1], sys.argv[2]
    cfg = json.loads(Path(cfgp).read_text())
    dry = sys.argv[4] if len(sys.argv) > 3 and sys.argv[3] == '--dry' else None
    run(job, cfg, dry)

#!/usr/bin/env python3
"""Local cleanup on an existing mark: polygon-seeded grabCut in a box, alpha = min(old, new) there.
usage: local.py JOB CFG.json [--dry OUT]
CFG: {"box": [x0,y0,x1,y1] master px, "poly": [[x,y]...] master px (foreground side), "band": 4, "note": ...}"""
import json, sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
import fix
from locate import locate

job, cfg = sys.argv[1], json.loads(Path(sys.argv[2]).read_text())
dry = sys.argv[4] if len(sys.argv) > 3 and sys.argv[3] == '--dry' else None
out = fix.FACES / job
mj = json.loads((out / 'mark.json').read_text())
master = fix.SRC / mj['master']
rgb = np.array(Image.open(master).convert('RGB'))
K = np.array(Image.open(out / 'mark.png').convert('RGBA'))
ox, oy = locate(master, out / 'mark.png')
H, W = rgb.shape[:2]
x0, y0, x1, y1 = cfg['box']
band = cfg.get('band', 4)
p = band * 4 + 8
cx0, cy0, cx1, cy1 = max(0, x0 - p), max(0, y0 - p), min(W, x1 + p), min(H, y1 + p)
crop = rgb[cy0:cy1, cx0:cx1]
inside = fix.polymask(crop.shape, [[[q[0] - cx0, q[1] - cy0] for q in cfg['poly']]])
k = np.ones((2 * band + 1,) * 2, np.uint8)
gm = np.full(inside.shape, cv2.GC_BGD, np.uint8)
gm[cv2.dilate(inside, k) > 0] = cv2.GC_PR_BGD
gm[inside > 0] = cv2.GC_PR_FGD
gm[cv2.erode(inside, k) > 0] = cv2.GC_FGD
bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
cv2.grabCut(cv2.cvtColor(crop, cv2.COLOR_RGB2BGR), gm, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
mm = np.where((gm == 1) | (gm == 3), 255, 0).astype(np.uint8)
mm = cv2.erode(mm, np.ones((3, 3), np.uint8))
mm = cv2.GaussianBlur(mm, (3, 3), 0.7)
# paste into mark space, only inside box
A = K[..., 3].astype(np.int32)
for yy in range(max(y0, oy), min(y1, oy + K.shape[0])):
    my = yy - oy
    xa, xb = max(x0, ox), min(x1, ox + K.shape[1])
    new = mm[yy - cy0, xa - cx0:xb - cx0]
    A[my, xa - ox:xb - ox] = new if cfg.get("replace") else np.minimum(A[my, xa - ox:xb - ox], new)
K[..., 3] = A.astype(np.uint8)
img = Image.fromarray(K, 'RGBA')
if dry:
    bg = Image.new('RGBA', img.size, (255, 0, 255, 255)); bg.alpha_composite(img); bg.convert('RGB').save(dry); print('dry', (ox, oy)); sys.exit()
img.save(out / 'mark.png', optimize=True)
prev = {k: mj.get(k) for k in ('method', 'status') if k in mj}
mj['method'] = (mj.get('method') or '') + f"; W14 local fix: cv2.grabCut seeded from a hand-traced polygon in box {cfg['box']} (master px), alpha = " + ("grabCut (replaces previous in box)" if cfg.get("replace") else "min(previous, grabCut)") + ", 1 px choke"
mj['status'] = 'ready'
mj['cleanup'] = {'worker': 'W14', 'tool': 'tools/workers/w14/local.py', 'box': cfg['box'], 'seed_poly': cfg['poly'], 'band_px': band,
                 'mark_origin_in_master': [int(ox), int(oy)], 'note': cfg.get('note'), 'previous': prev}
(out / 'mark.json').write_text(json.dumps(mj, indent=1, ensure_ascii=False) + '\n')
# proof via fix's proof code path
import subprocess, tempfile, cairosvg
pj = json.loads((out / 'proof.json').read_text()) if (out / 'proof.json').exists() else {}
neigh = [str(fix.REPO / q) for q in pj.get('neighbors', []) if (fix.REPO / q).exists()]
cmd = [fix.PY, str(fix.VP / 'tools/face_proof.py'), '--job', mj.get('job_id', job), '--master', str(master), '--face', str(out / 'face.png'),
       '--mark', str(out / 'mark.png'), '--out', str(out / 'proof.jpg')]
if (out / 'type-outlined.svg').exists():
    tp = Path(tempfile.mkdtemp(dir=str(Path(__file__).parent))) / 'type.png'
    cairosvg.svg2png(url=str(out / 'type-outlined.svg'), write_to=str(tp), output_height=300); cmd += ['--type', str(tp)]
if neigh: cmd += ['--neighbors', *neigh]
r = subprocess.run(cmd, capture_output=True, text=True)
if r.returncode: raise SystemExit(r.stderr)
if pj:
    pj['output_size'] = list(Image.open(out / 'proof.jpg').size); pj['regenerated_by'] = 'W14 mark cleanup'
    (out / 'proof.json').write_text(json.dumps(pj, indent=1, ensure_ascii=False) + '\n')
print(job, 'local fix at', (ox, oy))

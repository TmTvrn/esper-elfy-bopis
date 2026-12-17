"""W7 face extraction pipeline. usage: run.py CONFIG.json [job-id ...]"""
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
import json, sys, os, hashlib, subprocess, glob, shutil
import numpy as np, cv2
from PIL import Image

SCR = _SCR
PY = SCR + '/vp/bin/python'
SRC = _MASTERS
REPO = '/home/user/esper-elfy-bopis'
VP = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = f'{REPO}/{VP}/derivatives/faces'
TOOLS = f'{REPO}/{VP}/tools'
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
REFS = f'{REPO}/art-source/shelf-atlas/display-lab/studies/astra/packaging/references'
JOBS = json.load(open(SCR + '/w7/jobs.json'))
MINE = set(j.replace('/', '__') for j in JOBS)

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def rel(p):
    return os.path.relpath(p, REPO)

def warp(img, quad, size=None):
    q = np.float32(quad)
    if size is None:
        w = (np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2
        h = (np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2
        size = (int(round(w)), int(round(h)))
    W, H = size
    M = cv2.getPerspectiveTransform(q, np.float32([[0, 0], [W, 0], [W, H], [0, H]]))
    return cv2.warpPerspective(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), M

def cutout(inp, out, args):
    rep = out[:-4] + '.cut.json'
    cmd = [PY, f'{TOOLS}/cutout.py', inp, out, '--report', rep] + [str(a) for a in args]
    subprocess.run(cmd, check=True, capture_output=True)
    r = json.load(open(rep)); os.remove(rep)
    return r

def do_job(jid, cfg):
    job = JOBS[jid]
    d = f'{FACES}/{jid.replace("/", "__")}'
    os.makedirs(d, exist_ok=True)
    mpath = f'{SRC}/{job["master"]}'
    msha = sha(mpath)
    img = cv2.imread(mpath)
    Hm, Wm = img.shape[:2]
    base = dict(job_id=jid, master=job['master'], master_commit=COMMIT, master_branch='codex/vendor-production',
                master_sha256=msha, master_size=[Wm, Hm])
    placement = dict(board=job['board'], note=job.get('note'), title=job['title'])
    tmp = f'{SCR}/w7/tmp'; os.makedirs(tmp, exist_ok=True)
    outs = []

    def write_rec(path, extra):
        rec = dict(base); rec['output'] = rel(path)
        im = Image.open(path); rec['output_size'] = list(im.size); rec['alpha'] = im.mode == 'RGBA'
        rec.update(extra); rec.update(placement=placement, status='ready', worker='W7')
        json.dump(rec, open(path[:-4] + '.json', 'w'), indent=2, ensure_ascii=False)

    def region(spec, name):
        """spec: quad (+size) | rect -> warped BGR, quad, M; then alpha."""
        quad = spec.get('quad') or [[0, 0], [Wm, 0], [Wm, Hm], [0, Hm]]
        size = spec.get('size')
        w, M = warp(img, quad, tuple(size) if size else None)
        out = f'{d}/{name}.png'
        extra = dict(crop_quad=quad, face=spec.get('desc', ''))
        a = spec.get('alpha', 'none')
        if a == 'none':
            Image.fromarray(cv2.cvtColor(w, cv2.COLOR_BGR2RGB)).convert('RGBA').save(out)
            extra['method'] = 'cv2.getPerspectiveTransform on four face corners' if spec.get('quad') else 'full-bleed flat artwork, whole frame'
        elif a == 'poly':
            mask = np.zeros((Hm, Wm), np.uint8)
            if isinstance(spec['poly'], str):
                cx, cy, r = map(int, spec['poly'].split(':')[1].split(','))
                cv2.circle(mask, (cx, cy), r, 255, -1, lineType=cv2.LINE_AA)
                if not spec.get('quad'):
                    quad = [[cx - r - 2, cy - r - 2], [cx + r + 2, cy - r - 2], [cx + r + 2, cy + r + 2], [cx - r - 2, cy + r + 2]]
                    w, M = warp(img, quad); extra['crop_quad'] = quad
            else:
                cv2.fillPoly(mask, [np.int32(spec['poly'])], 255)
            mask = cv2.GaussianBlur(mask, (3, 3), 0)
            mw = cv2.warpPerspective(mask, M, (w.shape[1], w.shape[0]), flags=cv2.INTER_LINEAR)
            rgba = np.dstack([cv2.cvtColor(w, cv2.COLOR_BGR2RGB), mw])
            ys, xs = np.where(mw > 8)
            rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            Image.fromarray(rgba).save(out)
            extra['method'] = 'perspective warp + hand polygon alpha (source px)'; extra['alpha_poly'] = spec['poly']
        elif a == 'gc-poly':
            mask = np.full((Hm, Wm), cv2.GC_BGD, np.uint8)
            cv2.fillPoly(mask, [np.int32(spec['poly'])], cv2.GC_PR_FGD)
            for fg in spec.get('fg', []):
                cv2.fillPoly(mask, [np.int32(fg)], cv2.GC_FGD)
            for bg in spec.get('bg', []):
                cv2.fillPoly(mask, [np.int32(bg)], cv2.GC_BGD)
            bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
            cv2.grabCut(img, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
            m = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
            n, lab, st, _ = cv2.connectedComponentsWithStats(m)
            if n > 1:
                keep = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 0.01 * st[1:, cv2.CC_STAT_AREA].max()]
                m = np.isin(lab, keep).astype(np.uint8) * 255
            m = cv2.GaussianBlur(m, (3, 3), 0)
            mw = cv2.warpPerspective(m, M, (w.shape[1], w.shape[0]), flags=cv2.INTER_LINEAR)
            rgba = np.dstack([cv2.cvtColor(w, cv2.COLOR_BGR2RGB), mw])
            ys, xs = np.where(mw > 8)
            rgba = rgba[max(0, ys.min() - 4):ys.max() + 5, max(0, xs.min() - 4):xs.max() + 5]
            Image.fromarray(rgba).save(out)
            extra['method'] = 'cv2.grabCut seeded from hand polygon (source px)'; extra['seed_poly'] = spec['poly']
        else:  # cutout
            t = f'{tmp}/{name}_warp.png'
            cv2.imwrite(t, w)
            r = cutout(t, out, spec.get('cut', []))
            extra['method'] = 'perspective warp + tools/cutout.py ' + ' '.join(map(str, spec.get('cut', [])))
            extra['cutout_confidence'] = r.get('confidence'); extra['cutout_mode'] = r.get('mode')
        if isinstance(spec.get('post'), dict):
            k = spec['post']
            im = np.asarray(Image.open(out).convert('RGBA')).astype(np.float32)
            dist = np.linalg.norm(im[..., :3] - np.array(k['key'], np.float32), axis=2)
            yy = np.arange(im.shape[0])[:, None] * np.ones((1, im.shape[1]))
            ramp = np.clip((dist - k['lo']) / (k['hi'] - k['lo']), 0, 1)
            im[..., 3] = np.where(yy < k['ymax_frac'] * im.shape[0], im[..., 3] * ramp, im[..., 3])
            Image.fromarray(im.astype(np.uint8)).save(out)
            extra['method'] += f" + backdrop colour key {k['key']} (ramp {k['lo']}-{k['hi']}) above {k['ymax_frac']:.2f} of the height"
        if spec.get('post') == 'vibrance':
            im = np.asarray(Image.open(out).convert('RGBA')).astype(np.float32)
            bgc = np.array([248, 231, 216], np.float32)
            dist = np.linalg.norm(im[..., :3] - bgc, axis=2)
            yy = np.arange(im.shape[0])[:, None] * np.ones((1, im.shape[1]))
            cut = (dist < 26) & (yy < 0.70 * im.shape[0])
            k = np.clip((dist - 9) / 9, 0, 1)
            im[..., 3] = np.where(yy < 0.70 * im.shape[0], im[..., 3] * k, im[..., 3])
            Image.fromarray(im.astype(np.uint8)).save(out)
            extra['method'] += ' + key of enclosed ivory backdrop above the plinth (RGB dist ramp 9-18 from #f8e7d8)'
        if spec.get('crop_earth'):
            extra['earth_motif_note'] = spec['crop_earth']
        write_rec(out, extra)
        return out

    faces = cfg['faces']
    for i, f in enumerate(faces):
        outs.append(region(f, 'face' if i == 0 else f'face-{i + 1}'))
    if cfg.get('mark'):
        outs.append(region(cfg['mark'], 'mark'))
    # type
    spec = cfg['type']
    spec.setdefault('name', 'type')
    sp = f'{tmp}/{jid.replace("/", "__")}_type.json'
    json.dump(spec, open(sp, 'w'), indent=1)
    td = f'{tmp}/type_{jid.replace("/", "__")}'
    shutil.rmtree(td, ignore_errors=True)
    subprocess.run([PY, f'{TOOLS}/lettering.py', 'build', sp, '--out', td], check=True, capture_output=True)
    import cairosvg
    for fl, nm in (('live', 'type.svg'), ('outlined', 'type-outlined.svg')):
        shutil.copy(f'{td}/type-{fl}.svg', f'{d}/{nm}')
        lr = json.load(open(f'{td}/type-{fl}.json'))
        rec = dict(base); rec.update(output=rel(f'{d}/{nm}'), output_size=lr['output_size'], output_units='SVG px',
                   alpha=True, method=f'tools/lettering.py build ({fl})', fonts=lr.get('fonts'), text=lr.get('text'),
                   lettering_spec=spec, type_note=cfg.get('type_note', ''), placement=placement, status='ready', worker='W7')
        json.dump(rec, open(f'{d}/{nm[:-4]}.json', 'w'), indent=2, ensure_ascii=False)
        outs.append(f'{d}/{nm}')
    tpng = f'{tmp}/{jid.replace("/", "__")}_type.png'
    cairosvg.svg2png(url=f'{d}/type-outlined.svg', write_to=tpng, output_height=300)
    # proof
    def ok(p):
        try:
            Image.open(p).load(); return True
        except Exception:
            return False
    neigh = [p for p in sorted(glob.glob(f'{FACES}/*/face.png')) if p.split('/')[-2] not in MINE and ok(p)]
    if len(neigh) < 2:
        neigh += [f'{REFS}/fireroot/fireroot-pack.png', f'{REFS}/mintkind/mintkind-pack.png']
    else:
        import random; random.seed(jid); neigh = random.sample(neigh, min(3, len(neigh)))
    cmd = [PY, f'{TOOLS}/face_proof.py', '--job', jid, '--master', mpath, '--face', f'{d}/face.png',
           '--type', tpng, '--out', f'{d}/proof.jpg', '--neighbors'] + neigh
    if cfg.get('mark'):
        cmd[cmd.index('--type'):cmd.index('--type')] = ['--mark', f'{d}/mark.png']
    subprocess.run(cmd, check=True, capture_output=True)
    pr = dict(base); pr.update(output=rel(f'{d}/proof.jpg'), output_size=list(Image.open(f'{d}/proof.jpg').size),
              alpha=False, method='tools/face_proof.py', neighbors=[rel(n) for n in neigh], placement=placement,
              status='ready', worker='W7')
    json.dump(pr, open(f'{d}/proof.json', 'w'), indent=2)
    if cfg.get('notes'):
        open(f'{d}/notes.md', 'w').write(cfg['notes'].strip() + '\n')
    sizes = {os.path.basename(o): Image.open(o).size for o in outs if o.endswith('.png')}
    print(jid, 'OK', sizes)
    return outs

if __name__ == '__main__':
    C = json.load(open(sys.argv[1]))
    for jid in (sys.argv[2:] or list(C)):
        do_job(jid, C[jid])

#!/usr/bin/env python3
"""W9 face-extraction driver. usage: facekit.py JOBS.py JOB_ID [JOB_ID ...]
JOBS.py defines JOBS = {job_id: cfg}. Writes only under derivatives/faces/<job>/.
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
import hashlib, json, os, subprocess, sys, glob, shutil, tempfile, importlib.util
from pathlib import Path
import numpy as np, cv2
from PIL import Image, ImageDraw

REPO = Path('/home/user/esper-elfy-bopis')
VP = REPO / 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = VP / 'derivatives/faces'
SRC = Path(_MASTERS)
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
PY = _sys.executable
QUEUE = json.load(open(_QUEUE))
TASKS = {t['id']: t for t in QUEUE['tasks']}
MINE = set(json.load(open(FACES / 'worker-jobs.json')).get('9', []))
sys.path.insert(0, str(VP / 'tools'))
import cutout as CUT  # noqa

REFS = REPO / 'art-source/shelf-atlas/display-lab/studies/astra/packaging/references'
REF_NEIGH = [REFS / 'arc-forge/arc-forge-scene.png', REFS / 'asphalt-jelly/asphalt-jelly-scene.png']


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def rel(p):
    return str(Path(p).resolve().relative_to(REPO))


def subject_rgba(master, a_cfg):
    """Master-size RGBA. a_cfg: None (opaque), {'poly': [[...outer], [...hole]...]},
    {'cutout': {kwargs}} or {'cutout':..., 'poly':...} (intersection)."""
    rgb = np.array(Image.open(master).convert('RGB'))
    H, W = rgb.shape[:2]
    alpha = np.full((H, W), 255, np.uint8)
    out = rgb.copy()
    if not a_cfg:
        return np.dstack([out, alpha])
    if a_cfg.get('master_alpha'):
        alpha = np.array(Image.open(master).convert('RGBA'))[..., 3]
    if 'cutout' in a_cfg:
        kw = dict(a_cfg['cutout'])
        img, rep = CUT.cutout(str(master), **kw)
        a = np.array(img.convert('RGBA'))
        x0, y0, w, h = rep['bbox']; pad = rep['pad']
        full = np.zeros((H, W), np.uint8)
        full[y0:y0 + h, x0:x0 + w] = a[pad:pad + h, pad:pad + w, 3]
        out[y0:y0 + h, x0:x0 + w] = a[pad:pad + h, pad:pad + w, :3]
        alpha = full
    if 'sat' in a_cfg:
        c = a_cfg['sat']
        hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
        mm = ((hsv[..., 1] >= c.get('s_min', 60)) | (hsv[..., 2] <= c.get('v_dark', 0))).astype(np.uint8) * 255
        x0, y0, w0, h0 = c['rect']
        lim = np.zeros_like(mm); lim[y0:y0 + h0, x0:x0 + w0] = 255
        mm &= lim
        mm = cv2.morphologyEx(mm, cv2.MORPH_CLOSE, np.ones((c.get('close', 9),) * 2, np.uint8))
        n2, lab2, st2, _ = cv2.connectedComponentsWithStats((mm == 0).astype(np.uint8), connectivity=4)
        for i in range(1, n2):
            if st2[i, 4] < c.get('hole_px', 400) and st2[i, 0] > 0 and st2[i, 1] > 0:
                mm[lab2 == i] = 255
        n, lab, st, _ = cv2.connectedComponentsWithStats(mm)
        if n > 1:
            keep = [i for i in range(1, n) if st[i, 4] >= c.get('min_px', 200)]
            mm = np.isin(lab, keep).astype(np.uint8) * 255
        alpha = cv2.GaussianBlur(mm, (3, 3), 0.8)
    if 'poly' in a_cfg:
        m = Image.new('L', (W, H), 0)
        d = ImageDraw.Draw(m)
        polys = a_cfg['poly']
        d.polygon([tuple(p) for p in polys[0]], fill=255)
        for hole in polys[1:]:
            if hole and hole[0] == 'ellipse':
                d.ellipse(hole[1], fill=0)
            else:
                d.polygon([tuple(p) for p in hole], fill=0)
        m = np.array(m)
        m = cv2.GaussianBlur(m, (3, 3), 0.7)
        alpha = np.minimum(alpha, m)
    return np.dstack([out, alpha])


def warp(rgba, quad, size=None, aspect=None):
    q = np.float32(quad)
    top = np.linalg.norm(q[1] - q[0]); bot = np.linalg.norm(q[2] - q[3])
    lef = np.linalg.norm(q[3] - q[0]); rig = np.linalg.norm(q[2] - q[1])
    w, h = (top + bot) / 2, (lef + rig) / 2
    if size:
        w, h = size
    elif aspect:
        area = w * h
        h = (area / aspect) ** 0.5; w = h * aspect
    w, h = int(round(w)), int(round(h))
    M = cv2.getPerspectiveTransform(q, np.float32([[0, 0], [w, 0], [w, h], [0, h]]))
    # warp premultiplied to avoid backdrop bleed
    f = rgba.astype(np.float32)
    a = f[..., 3:4] / 255
    pm = np.dstack([f[..., :3] * a, f[..., 3]])
    o = cv2.warpPerspective(pm, M, (w, h), flags=cv2.INTER_AREA if w * h < rgba.shape[0] * rgba.shape[1] / 4 else cv2.INTER_CUBIC,
                            borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    o = np.clip(o, 0, 255)
    oa = o[..., 3:4] / 255
    rgb = np.where(oa > 1e-3, o[..., :3] / np.maximum(oa, 1e-3), 0)
    res = np.dstack([np.clip(rgb, 0, 255), o[..., 3]]).astype(np.uint8)
    # fill transparent colour with nearest subject colour (premultiplied-safe)
    if (res[..., 3] < 255).any() and (res[..., 3] > 0).any():
        solid = res[..., 3] > 0
        _, lab = cv2.distanceTransformWithLabels((~solid).astype(np.uint8), cv2.DIST_L2, 5,
                                                 labelType=cv2.DIST_LABEL_PIXEL)
        ys, xs = np.nonzero(solid)
        lut = np.zeros((lab.max() + 1, 3), np.uint8)
        lut[lab[ys, xs]] = res[ys, xs, :3]
        fill = lut[lab]
        res[..., :3] = np.where(solid[..., None], res[..., :3], fill)
    return res, [round(w), round(h)], M


def trim(rgba, pad=4):
    a = rgba[..., 3]
    ys, xs = np.nonzero(a > 8)
    if not len(ys):
        return rgba
    y0, y1 = max(0, ys.min() - pad), min(a.shape[0], ys.max() + 1 + pad)
    x0, x1 = max(0, xs.min() - pad), min(a.shape[1], xs.max() + 1 + pad)
    return rgba[y0:y1, x0:x1]


def run(cfgs, jid):
    cfg = cfgs[jid]
    t = TASKS[jid]
    m = t['masters'][0]
    master = SRC / m['image']
    msha = sha(master)
    mw, mh = Image.open(master).size
    out = FACES / jid.replace('/', '__')
    out.mkdir(parents=True, exist_ok=True)
    base = dict(job_id=jid, title=t['title'], master=m['image'], master_prompt=m['prompt'],
                master_commit=COMMIT, master_sha256=msha, master_size=[mw, mh],
                placement={'board': t.get('board'), 'note': t.get('note')}, status=cfg.get('status', 'ready'),
                worker='W9')
    written = []
    rgba_cache = {}
    for fc in cfg['faces']:
        key = json.dumps(fc.get('alpha'), sort_keys=True)
        if key not in rgba_cache:
            rgba_cache[key] = subject_rgba(master, fc.get('alpha'))
        res, size, M = warp(rgba_cache[key], fc['quad'], fc.get('size'), fc.get('aspect'))
        if fc.get('trim'):
            res = trim(res)
        p = out / f"{fc['name']}.png"
        Image.fromarray(res, 'RGBA').save(p, optimize=True)
        a = res[..., 3]
        rec = dict(base, output=rel(p), output_size=list(res.shape[1::-1]), kind='face',
                   face=fc.get('label', fc['name']), crop_quad_tl_tr_br_bl=fc['quad'],
                   alpha={'present': bool((a < 255).any()), 'coverage_pct': round(float((a > 127).mean() * 100), 1),
                          'source': fc.get('alpha') and list(fc['alpha'].keys())},
                   alpha_params=fc.get('alpha'),
                   method='cv2.getPerspectiveTransform + warpPerspective (premultiplied), ' +
                          ('alpha from ' + '+'.join(fc['alpha'].keys()) + ' in master space' if fc.get('alpha') else 'opaque rectangle'),
                   aspect_basis=fc.get('aspect_basis', 'measured edge lengths' if not (fc.get('size') or fc.get('aspect')) else 'set'),
                   tool='tools/workers/w9/facekit.py (vendored tools/cutout.py for alpha)', notes=fc.get('notes'))
        p.with_suffix('.json').write_text(json.dumps(rec, indent=1) + '\n')
        written.append((p, res))
    face_p = out / 'face.png'
    # mark
    mk = cfg.get('mark')
    mark_p = None
    if mk:
        srcimg = master if mk.get('src', 'master') == 'master' else out / mk['src']
        im = Image.open(srcimg).convert('RGBA')
        x, y, w, h = mk['rect']
        crop = im.crop((x, y, x + w, y + h))
        tmpd = Path(tempfile.mkdtemp(dir=(_SCR + '/w9')))
        cp = tmpd / 'crop.png'
        if mk.get('mode') == 'gc':
            arr = np.array(crop.convert('RGB'))
            gm = np.zeros(arr.shape[:2], np.uint8)
            bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
            cv2.grabCut(cv2.cvtColor(arr, cv2.COLOR_RGB2BGR), gm, tuple(mk['inner']), bgd, fgd, 8, cv2.GC_INIT_WITH_RECT)
            mm = np.where((gm == 1) | (gm == 3), 255, 0).astype(np.uint8)
            n, lab, st, _ = cv2.connectedComponentsWithStats(mm)
            if n > 1:
                keep = [i for i in range(1, n) if st[i, 4] >= st[1:, 4].max() * mk.get('keep_frac', 0.2)]
                mm = np.isin(lab, keep).astype(np.uint8) * 255
            n2, lab2, st2, _ = cv2.connectedComponentsWithStats((mm == 0).astype(np.uint8), connectivity=4)
            for i in range(1, n2):
                x_, y_, w_, h_, a_ = st2[i]
                if x_ > 0 and y_ > 0 and x_ + w_ < mm.shape[1] and y_ + h_ < mm.shape[0] and a_ < mm.size * mk.get('hole_max', 0.01):
                    mm[lab2 == i] = 255
            if mk.get('shrink'): mm = cv2.erode(mm, np.ones((mk['shrink'] * 2 + 1,) * 2, np.uint8))
            mm = cv2.GaussianBlur(mm, (3, 3), 0.8)
            res = trim(np.dstack([arr, mm]), 8)
            rep = None; kw = {'mode': 'gc'}
        elif mk.get('mode') == 'sat':
            arr = np.array(crop.convert('RGB'))
            hsv = cv2.cvtColor(arr, cv2.COLOR_RGB2HSV)
            mm = (hsv[..., 1] >= mk.get('s_min', 80)) & (hsv[..., 2] >= mk.get('v_min', 0))
            mm &= (hsv[..., 1] <= mk.get('s_max', 255)) & (hsv[..., 2] <= mk.get('v_max', 255))
            if 'h_range' in mk:
                h0, h1 = mk['h_range']; mm &= (hsv[..., 0] >= h0) & (hsv[..., 0] <= h1)
            mm = cv2.morphologyEx(mm.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((mk.get('close', 7),) * 2, np.uint8))
            mm = cv2.morphologyEx(mm, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
            n, lab, st, _ = cv2.connectedComponentsWithStats(mm)
            keep = [i for i in range(1, n) if st[i, 4] >= st[1:, 4].max() * mk.get('keep_frac', 0.5)]
            mm = np.isin(lab, keep).astype(np.uint8) * 255
            n2, lab2, st2, _ = cv2.connectedComponentsWithStats((mm == 0).astype(np.uint8), connectivity=4)
            hmax = mm.size * mk.get('hole_max', 0.02)
            for i in range(1, n2):
                x_, y_, w_, h_, a_ = st2[i]
                if x_ > 0 and y_ > 0 and x_ + w_ < mm.shape[1] and y_ + h_ < mm.shape[0] and a_ < hmax:
                    mm[lab2 == i] = 255
            if mk.get('shrink'): mm = cv2.erode(mm, np.ones((mk['shrink'] * 2 + 1,) * 2, np.uint8))
            if mk.get('grow'): mm = cv2.dilate(mm, np.ones((mk['grow'] * 2 + 1,) * 2, np.uint8))
            mm = cv2.GaussianBlur(mm, (3, 3), 0.8)
            res = trim(np.dstack([arr, mm]), 8)
            rep = None; kw = {'mode': 'sat'}
        elif mk.get('mode', 'grabcut') == 'none':
            res = np.array(crop)
            if 'poly' in mk:
                mm = Image.new('L', crop.size, 0)
                ImageDraw.Draw(mm).polygon([(px - x, py - y) for px, py in mk['poly']], fill=255)
                res[..., 3] = np.minimum(res[..., 3], np.array(mm))
            res = trim(res, 8)
            rep = None; kw = {'mode': 'none'}
        else:
            crop.convert('RGB').save(cp)
            kw = dict(mk.get('kw', {}))
            kw['mode'] = mk.get('mode', 'grabcut')
            img, rep = CUT.cutout(str(cp), **kw)
            res = np.array(img.convert('RGBA'))
            if 'alpha_and' in mk:  # keep source alpha (e.g. face die-cut)
                pass
        mark_p = out / 'mark.png'
        Image.fromarray(res, 'RGBA').save(mark_p, optimize=True)
        rec = dict(base, output=rel(mark_p), output_size=list(res.shape[1::-1]), kind='mark',
                   mark=mk.get('label'), mark_params={k: v for k, v in mk.items() if k not in ('label', 'notes')}, source_image=(rel(srcimg) if mk.get('src', 'master') != 'master' else m['image']),
                   source_rect_xywh=mk['rect'], method=('tools/cutout.py ' + kw['mode']) if rep else ({'sat': 'HSV saturation mask, holes filled, largest components', 'gc': 'cv2.grabCut with inner rect, 8 iterations'}.get(mk.get('mode'), 'polygon mask')),
                   cutout_report={k: rep[k] for k in ('mode', 'alpha_coverage_pct', 'fringe', 'halo_ratio', 'confidence') if k in rep} if rep else None,
                   cutout_params=(rep or {}).get('params'), tool='tools/workers/w9/facekit.py', notes=mk.get('notes'))
        mark_p.with_suffix('.json').write_text(json.dumps(rec, indent=1) + '\n')
        shutil.rmtree(tmpd, ignore_errors=True)
    # type
    ty = cfg.get('type')
    type_png = None
    if ty:
        spec = dict(ty)
        spec['name'] = 'type'
        spec.setdefault('source', {})
        spec['source'].update({'proposed_use': f"Pack lettering for {t['title']} ({jid})", 'board': t.get('board'),
                               'files': [m['image'], m['prompt']],
                               'notes': ty.get('source', {}).get('notes') if isinstance(ty.get('source'), dict) else None})
        sp = out / 'type.spec.json'
        sp.write_text(json.dumps(spec, indent=1, ensure_ascii=False) + '\n')
        r = subprocess.run([PY, str(VP / 'tools/lettering.py'), 'build', str(sp), '--out', str(out)],
                           capture_output=True, text=True, cwd=VP)
        if r.returncode:
            print(r.stdout, r.stderr); raise SystemExit('lettering failed')
        # lettering reads master paths relative to REPO; fix source records to our checkout
        for fl, dst in (('live', 'type'), ('outlined', 'type-outlined')):
            sv = out / f'type-{fl}.svg'; js = out / f'type-{fl}.json'
            sv.rename(out / f'{dst}.svg')
            rec = json.loads(js.read_text()); js.unlink()
            rec['output'] = rel(out / f'{dst}.svg')
            rec['status'] = base['status']
            rec['sources'] = [{'path': m['image'], 'commit': COMMIT, 'sha256': msha, 'pixels': [mw, mh]},
                              {'path': m['prompt'], 'commit': COMMIT, 'sha256': sha(SRC / m['prompt'])}]
            rec.update(job_id=jid, kind='type', placement=base['placement'], worker='W9',
                       corrections=ty.get('corrections'))
            (out / f'{dst}.json').write_text(json.dumps(rec, indent=1, ensure_ascii=False) + '\n')
        import cairosvg
        type_png = Path(tempfile.mkdtemp(dir=(_SCR + '/w9'))) / 'type.png'
        cairosvg.svg2png(url=str(out / 'type-outlined.svg'), write_to=str(type_png), output_height=300)
    # proof
    neigh = [p for p in sorted(glob.glob(str(FACES / '*/face.png')))
             if Path(p).parent.name.replace('__', '/', 1) not in MINE]
    def _ok(p):
        try:
            with Image.open(p) as im_: im_.load()
            return True
        except Exception:
            return False
    neigh = [p for p in neigh if _ok(p)]
    if len(neigh) >= 2:
        import random
        random.Random(jid).shuffle(neigh)
        neigh = neigh[:3]
    else:
        neigh = [str(p) for p in REF_NEIGH]
    proof = out / 'proof.jpg'
    cmd = [PY, str(VP / 'tools/face_proof.py'), '--job', jid, '--master', str(master), '--face', str(face_p),
           '--out', str(proof), '--neighbors', *neigh]
    if mark_p: cmd += ['--mark', str(mark_p)]
    if type_png: cmd += ['--type', str(type_png)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr); raise SystemExit('proof failed')
    pi = Image.open(proof)
    rec = dict(base, output=rel(proof), output_size=list(pi.size), kind='proof', tool='tools/face_proof.py',
               neighbors=[rel(p) for p in neigh], inputs=[rel(face_p)] + ([rel(mark_p)] if mark_p else []) +
               ([rel(out / 'type-outlined.svg')] if ty else []))
    proof.with_suffix('.json').write_text(json.dumps(rec, indent=1) + '\n')
    sizes = {p.name: list(r_.shape[1::-1]) for p, r_ in written}
    print(jid, 'OK', sizes, 'mark' if mark_p else '-', 'type' if ty else '-')
    return sizes


if __name__ == '__main__':
    spec = importlib.util.spec_from_file_location('jobs', sys.argv[1])
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    for j in sys.argv[2:]:
        try:
            run(mod.JOBS, j)
        except BaseException as e:
            print(j, 'FAILED', repr(e))

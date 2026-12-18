"""N7-A faces: cylinder unwraps, warps and cutouts -> derivatives/faces/<job>/. usage: face.py CONF.json [job ...]"""
import glob, hashlib, json, os, random, shutil, subprocess, sys
import numpy as np, cv2
from PIL import Image

SCR = os.environ['VP_SCRATCH']   # session scratch: venv, queue copy, temp files
PY = SCR + '/vp/bin/python'
SRC = os.environ['VP_MASTERS']   # checkout of codex/vendor-production @ 3fc7db0
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), *['..'] * 9))
VP = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = f'{REPO}/{VP}/derivatives/faces'
GAME = f'{REPO}/{VP}/derivatives/game/faces'
TOOLS = f'{REPO}/{VP}/tools'
WTOOL = f'{VP}/tools/workers/n7-a/face.py'
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
Q = {t['id']: t for t in json.load(open(os.environ.get('VP_QUEUE', SCR + '/queue.json')))['tasks']}
TMP = SCR + '/n7a-tmp'


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def rel(p):
    return os.path.relpath(p, REPO)


def cyl(img, x0, x1, y0, y1, theta=62):
    """Unwrap the visible front of an upright cylinder (orthographic approx)."""
    R = (x1 - x0) / 2; cx = (x0 + x1) / 2; t = np.radians(theta)
    W = int(round(2 * R * t)); H = int(round(y1 - y0))
    u = (np.arange(W) + 0.5) / W * 2 - 1
    xs = cx + R * np.sin(u * t)
    mx = np.tile(xs.astype(np.float32), (H, 1))
    my = np.tile((np.arange(H) + y0).astype(np.float32)[:, None], (1, W))
    return cv2.remap(img, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def warp(img, quad):
    q = np.float32(quad)
    w = int(round((np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2))
    h = int(round((np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2))
    M = cv2.getPerspectiveTransform(q, np.float32([[0, 0], [w, 0], [w, h], [0, h]]))
    return cv2.warpPerspective(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def gc_poly(img, poly, fg=(), bg=()):
    H, W = img.shape[:2]
    mask = np.full((H, W), cv2.GC_BGD, np.uint8)
    cv2.fillPoly(mask, [np.int32(poly)], cv2.GC_PR_FGD)
    for q in fg:
        cv2.fillPoly(mask, [np.int32(q)], cv2.GC_FGD)
    for q in bg:
        cv2.fillPoly(mask, [np.int32(q)], cv2.GC_BGD)
    b, f = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.setRNGSeed(0)
    cv2.grabCut(img, mask, None, b, f, 6, cv2.GC_INIT_WITH_MASK)
    m = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:
        big = st[1:, cv2.CC_STAT_AREA].max()
        m = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 0.01 * big]).astype(np.uint8) * 255
    return cv2.GaussianBlur(m, (3, 3), 0)


def key_light(img, lmin=175, smax=0.38):
    """Alpha from light, low-saturation ink (cream or white lettering)."""
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    v, s = hsv[..., 2], hsv[..., 1] / 255
    a = np.clip((v - lmin) / 30, 0, 1) * np.clip((smax - s) / 0.12, 0, 1)
    return (cv2.GaussianBlur(a, (3, 3), 0) * 255).astype(np.uint8)


def key_dark(img, vmax=90):
    v = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)[..., 2].astype(np.float32)
    return (np.clip((vmax - v) / 30, 0, 1) * 255).astype(np.uint8)


def trim_rgba(rgb, a, pad=4):
    ys, xs = np.nonzero(a > 8)
    y0, y1, x0, x1 = max(0, ys.min() - pad), ys.max() + pad + 1, max(0, xs.min() - pad), xs.max() + pad + 1
    return np.dstack([cv2.cvtColor(rgb, cv2.COLOR_BGR2RGB), a])[y0:y1, x0:x1]


def extract(img, spec, faces_done):
    """Returns RGBA array and a method description."""
    src = faces_done[spec['from']] if spec.get('from') else img
    k = spec['kind']
    if k == 'cyl':
        parts = [cyl(src, *c[:4], theta=c[4] if len(c) > 4 else 62) for c in spec['cyl']]
        h = min(p.shape[0] for p in parts)
        out = np.hstack([p[:h] for p in parts])
        a = np.full(out.shape[:2], 255, np.uint8)
        meth = f"cylinder unwrap of the visible front (orthographic, ±{spec['cyl'][0][4] if len(spec['cyl'][0]) > 4 else 62}°), x0,x1,y0,y1 per part: {spec['cyl']}"
    elif k == 'quad':
        out = warp(src, spec['quad']); a = np.full(out.shape[:2], 255, np.uint8)
        meth = f"cv2.getPerspectiveTransform on four corners {spec['quad']}"
    elif k == 'crop':
        x, y, w, h = spec['rect']; out = src[y:y + h, x:x + w].copy(); a = np.full(out.shape[:2], 255, np.uint8)
        meth = f'axis-aligned crop {spec["rect"]}'
    elif k == 'gc':
        a = gc_poly(src, spec['poly'], spec.get('fg', ()), spec.get('bg', ())); out = src
        meth = 'cv2.grabCut seeded from a hand polygon (source px)'
    elif k == 'light':
        x, y, w, h = spec['rect']; out = src[y:y + h, x:x + w].copy(); a = key_light(out, *spec.get('args', []))
        meth = f'crop {spec["rect"]} + light-ink key (value/saturation ramp)'
    elif k == 'hue':
        x, y, w, h = spec['rect']; out = src[y:y + h, x:x + w].copy()
        hmin, hmax, smin, vmin = spec['args']
        hsv = cv2.cvtColor(out, cv2.COLOR_BGR2HSV).astype(np.float32)
        a = ((hsv[..., 0] >= hmin) & (hsv[..., 0] <= hmax)).astype(np.float32) * np.clip((hsv[..., 1] - smin) / 30, 0, 1) * np.clip((hsv[..., 2] - vmin) / 30, 0, 1)
        a = (cv2.GaussianBlur(a, (3, 3), 0) * 255).astype(np.uint8)
        meth = f'crop {spec["rect"]} + hue key (OpenCV H {hmin}-{hmax}, S>{smin}, V>{vmin})'
    elif k == 'dark':
        x, y, w, h = spec['rect']; out = src[y:y + h, x:x + w].copy(); a = key_dark(out, *spec.get('args', []))
        meth = f'crop {spec["rect"]} + dark-ink key'
    else:
        raise SystemExit(k)
    if spec.get('capsule'):
        hh, ww = out.shape[:2]; m = np.zeros((hh, ww), np.uint8); r = hh // 2
        cv2.rectangle(m, (r, 0), (ww - r, hh - 1), 255, -1); cv2.circle(m, (r, r), r, 255, -1, cv2.LINE_AA); cv2.circle(m, (ww - r, r), r, 255, -1, cv2.LINE_AA)
        a = np.minimum(a, cv2.GaussianBlur(m, (3, 3), 0)); meth += ' + capsule (stadium) alpha'
    if spec.get('poly_alpha'):
        m = np.zeros(out.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(spec['poly_alpha'])], 255)
        a = np.minimum(a, cv2.GaussianBlur(m, (3, 3), 0)); meth += ' + polygon alpha'
    return trim_rgba(out, a, spec.get('pad', 0 if k in ('cyl', 'quad', 'crop') else 4)), meth, out


def do_job(jid, cfg):
    t = Q[jid]; m = t['masters'][0]
    mrel = m['image']; mpath = f'{SRC}/{mrel}'
    img = cv2.imread(mpath)
    H, W = img.shape[:2]
    d = f'{FACES}/{jid.replace("/", "__")}'; os.makedirs(d, exist_ok=True); os.makedirs(TMP, exist_ok=True)
    base = dict(job_id=jid, master=mrel, master_path=mrel, master_commit=COMMIT,
                master_branch='codex/vendor-production', master_sha256=sha(mpath), master_size=[W, H])
    place = dict(board=t['board'], note=t.get('note'), title=t['title'], form=cfg.get('form'))
    done = {}; outs = []
    for name, spec in cfg['outputs'].items():
        rgba, meth, raw = extract(img, spec, done)
        done[name] = cv2.cvtColor(rgba[..., :3], cv2.COLOR_RGB2BGR) if rgba[..., 3].min() > 250 else raw
        p = f'{d}/{name}.png'
        Image.fromarray(rgba, 'RGBA').save(p)
        rec = dict(base); rec.update(output=rel(p), output_size=[rgba.shape[1], rgba.shape[0]], alpha=bool(rgba[..., 3].min() < 250),
                                     method=meth, face=spec.get('desc', ''), placement=place, status='ready', worker='N7-A',
                                     tool=WTOOL)
        if spec.get('note'):
            rec['note'] = spec['note']
        json.dump(rec, open(p[:-4] + '.json', 'w'), indent=2, ensure_ascii=False)
        outs.append(p)
    # type
    spec = dict(cfg['type']); spec.setdefault('name', 'type')
    sp = f'{TMP}/{jid.replace("/", "__")}_type.json'; json.dump(spec, open(sp, 'w'), indent=1)
    json.dump(spec, open(f'{d}/type.spec.json', 'w'), indent=1, ensure_ascii=False)
    td = f'{TMP}/type_{jid.replace("/", "__")}'; shutil.rmtree(td, ignore_errors=True)
    subprocess.run([PY, f'{TOOLS}/lettering.py', 'build', sp, '--out', td], check=True, capture_output=True)
    for fl, nm in (('live', 'type.svg'), ('outlined', 'type-outlined.svg')):
        shutil.copy(f'{td}/type-{fl}.svg', f'{d}/{nm}')
        lr = json.load(open(f'{td}/type-{fl}.json'))
        rec = dict(base); rec.update(output=rel(f'{d}/{nm}'), output_size=lr['output_size'], output_units='SVG px', alpha=True,
                                     method=f'tools/lettering.py build ({fl}) from type.spec.json', fonts=lr.get('fonts'),
                                     text=lr.get('text'), spec=rel(f'{d}/type.spec.json'), type_note=cfg.get('type_note', ''),
                                     placement=place, status='ready', worker='N7-A', tool=WTOOL)
        json.dump(rec, open(f'{d}/{nm[:-4]}.json', 'w'), indent=2, ensure_ascii=False)
    import cairosvg
    tpng = f'{TMP}/{jid.replace("/", "__")}_type.png'
    cairosvg.svg2png(url=f'{d}/type-outlined.svg', write_to=tpng, output_height=300)
    # proof with a mixed shelf row of other N7 / food faces
    pool = [p for p in sorted(glob.glob(f'{FACES}/retail__*/face.png')) if os.path.dirname(p) != d]
    random.seed(jid); neigh = random.sample(pool, min(3, len(pool)))
    cmd = [PY, f'{TOOLS}/face_proof.py', '--job', jid, '--master', mpath, '--face', f'{d}/{cfg.get("proof_face", "face")}.png',
           '--mark', f'{d}/{cfg.get("proof_mark", "mark")}.png', '--type', tpng, '--shelf-h', '96', '--out', f'{d}/proof.jpg', '--neighbors'] + neigh
    subprocess.run(cmd, check=True, capture_output=True)
    pr = dict(base); pr.update(output=rel(f'{d}/proof.jpg'), output_size=list(Image.open(f'{d}/proof.jpg').size), alpha=False,
                               method='tools/face_proof.py --shelf-h 96', neighbors=[rel(n) for n in neigh], placement=place,
                               status='ready', worker='N7-A', tool=WTOOL)
    json.dump(pr, open(f'{d}/proof.json', 'w'), indent=2)
    if cfg.get('notes'):
        open(f'{d}/notes.md', 'w').write(cfg['notes'].strip() + '\n')
    # game derivatives (not wired)
    gd = f'{GAME}/{jid.replace("/", "__")}'; os.makedirs(gd, exist_ok=True)
    for name, kind in cfg.get('game', {'face': 'face', 'mark': 'logo'}).items():
        subprocess.run([PY, f'{TOOLS}/game_derivative.py', f'{d}/{name}.png', '--kind', kind, '--out', gd,
                        '--name', name, '--status', 'ready', '--title', t['title']], check=True, capture_output=True)
    for j in glob.glob(f'{gd}/*.json'):   # repo-relative provenance only
        s = open(j).read()
        if REPO in s or SCR in s:
            open(j, 'w').write(s.replace(REPO + '/', '').replace(SRC + '/', ''))
    print(jid, {os.path.basename(o): Image.open(o).size for o in outs})


if __name__ == '__main__':
    C = json.load(open(sys.argv[1]))
    for j in sys.argv[2:] or list(C):
        do_job(j, C[j])

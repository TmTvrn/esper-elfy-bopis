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
sys.path.insert(0, (_SCR + '/w2'))
from faces import *

def jd(job):
    d = OUT / job.replace('/', '__'); d.mkdir(parents=True, exist_ok=True); return d

def opaque_warp(mim, quad, alpha_full=None, inset=0):
    rgb, (w, h) = warp(mim, quad)
    if alpha_full is not None:
        a, _ = warp(alpha_full, quad); a = a.astype(np.uint8)
    else:
        a = np.full((h, w), 255, np.uint8)
    if inset:
        a[:inset] = 0; a[-inset:] = 0; a[:, :inset] = 0; a[:, -inset:] = 0
    return np.dstack([rgb, a])

def circle_art(mim, c, r):
    x, y = c; r = int(r)
    sub = mim[y - r:y + r, x - r:x + r].copy()
    a = np.zeros(sub.shape[:2], np.uint8)
    cv2.circle(a, (r, r), r - 1, 255, -1, lineType=cv2.LINE_AA)
    return np.dstack([sub, a])

def orange_mark(img, rect, hue=(3, 22)):
    x0, y0, x1, y1 = rect
    sub = img[y0:y1, x0:x1]
    hsv = cv2.cvtColor(sub, cv2.COLOR_RGB2HSV)
    m = ((hsv[..., 0] >= hue[0]) & (hsv[..., 0] <= hue[1]) & (hsv[..., 1] > 110) & (hsv[..., 2] > 70)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros(n, bool); keep[1:] = st[1:, 4] > 400
    m = np.where(keep[lab], 255, 0).astype(np.uint8)
    # fill counters smaller than 150 px
    inv = 255 - m; n, lab, st, _ = cv2.connectedComponentsWithStats(inv)
    for i in range(1, n):
        if st[i, 4] < 150: m[lab == i] = 255
    m = cv2.GaussianBlur(m, (0, 0), 0.8)
    t, bb = bbox_trim(np.dstack([sub, m]), 2)
    return t, [bb[0] + x0, bb[1] + y0, bb[2], bb[3]]

def key_mark(img, rect, keys, dil=2, minarea=300):
    x0, y0, x1, y1 = rect
    sub = img[y0:y1, x0:x1]
    hsv = cv2.cvtColor(sub, cv2.COLOR_RGB2HSV).astype(int)
    H, S_, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = np.zeros(sub.shape[:2], bool)
    for k in keys:
        Y = np.arange(sub.shape[0])[:, None] + y0
        m |= eval(k, {}, {'H': H, 'S': S_, 'V': V, 'Y': Y})
    m = m.astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    if dil: m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * dil + 1, 2 * dil + 1)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros(n, bool); keep[1:] = st[1:, 4] > minarea
    m = np.where(keep[lab], 255, 0).astype(np.uint8)
    inv = 255 - m; n, lab, st, _ = cv2.connectedComponentsWithStats(inv)
    for i in range(1, n):
        if st[i, 4] < 250: m[lab == i] = 255
    m = cv2.GaussianBlur(m, (0, 0), 0.9)
    t, bb = bbox_trim(np.dstack([sub, m]), 2)
    return t, [bb[0] + x0, bb[1] + y0, bb[2], bb[3]]

def proof(job, master, face, mark, typ, neigh):
    d = jd(job)
    subprocess.run([PY, str(VP / 'tools/face_proof.py'), '--job', job, '--master', str(SRC / master), '--face', str(face),
                    '--mark', str(mark), '--type', str(typ), '--neighbors', *map(str, neigh), '--out', str(d / 'proof.jpg')], check=True)

def neighbors(job):
    mine = job.replace('/', '__')
    others = sorted(p for p in OUT.glob('*/face.png') if p.parent.name != mine and p.parent.name not in W2JOBS)
    if len(others) >= 2:
        return others[:4], 'other-jobs'
    own = sorted(p for p in OUT.glob('*/face.png') if p.parent.name != mine)
    if len(own) >= 2:
        return own[:3], 'w2-faces'
    ref = Path('/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/astra/packaging/references')
    return [ref / 'junk-ops/junk-ops-logo-burst.png', ref / 'ghoul-patrol/ghoul-patrol-logo.png'], 'references'

W2JOBS = [j.replace('/', '__') for j in ['retail/sector-13-puzzle-vault', 'studies/fort-collins-turn-gate', 'studies/jireh-updraft',
          'studies/junk-ops-cloud-stack', 'studies/junk-ops-rock-drop', 'toys/crush-protocol-heart-lock',
          'toys/ghoul-patrol-searchlight', 'toys/renewal-portal']]

def spec_base(name, job, notes):
    t = Q[job]
    return {'name': name, 'source': {'board': t['board'], 'prompt': t['prompt'], 'proposed_use': t['title'], 'notes': notes}}

# ------------------------------------------------------------------ jobs
def J_sector():
    job = 'retail/sector-13-puzzle-vault'; d = jd(job); master, mim = load_master(job)
    quad = [[420, 314], [936, 262], [944, 702], [422, 750]]
    face = opaque_warp(mim, quad); save(face, d / 'face.png')
    prov(job, d / 'face.png', master, mim, crop_quad=quad, method='cv2.getPerspectiveTransform on the hinged front door plate (front face of a 3D vault); aspect from measured edge lengths; opaque, the plate fills the quad')
    q = np.float32(quad); w, h = face.shape[1], face.shape[0]
    M = cv2.getPerspectiveTransform(q, np.float32([[0, 0], [w, 0], [w, h], [0, h]]))
    p = cv2.perspectiveTransform(np.float32([[[440, 325], [945, 325], [945, 545], [440, 545]]]), M)[0]
    rect = [int(max(p[:, 0].min(), 0)), int(max(p[:, 1].min(), 0)), int(min(p[:, 0].max(), w)), int(min(p[:, 1].max(), h))]
    mk, bb = grab(np.ascontiguousarray(face[:, :, :3]), rect); save(mk, d / 'mark.png')
    prov(job, d / 'mark.png', master, mim, source='face.png', bbox_in_face=bb, method='OpenCV GrabCut inside the Sector badge on the rectified door, feather 1 px')
    spec = spec_base('sector-13', job, 'Re-sets the bolted ivory badge wordmark; the 1 and 3 drum digits are set as the product line with the queue title Vault 13.')
    spec.update({'badge': {'shape': 'rect', 'fill': '#2b2d31', 'stroke': '#e2562b', 'stroke_width': 4, 'rx': 18},
                 'lines': [{'text': 'Sector', 'font': 'Inter Display', 'weight': 900, 'size': 120, 'tracking': 0.01, 'case': 'as-is',
                            'fill': '#ece5d3', 'outline': {'color': '#17181b', 'width': 10}, 'round': 3},
                           {'text': 'VAULT 13', 'font': 'Inter Display', 'weight': 800, 'size': 50, 'tracking': 0.18, 'case': 'upper', 'fill': '#f2b21c'}],
                 'mark_lines': 1})
    typ = lettering(job, spec, master, mim)
    return job, master, d / 'face.png', d / 'mark.png', typ, f'face {w}x{h} door plate; mark Sector badge'

def J_fort():
    job = 'studies/fort-collins-turn-gate'; d = jd(job); master, mim = load_master(job)
    a = full_alpha('fort', mim.shape)
    face, bb = bbox_trim(np.dstack([mim, a]), 0); save(face, d / 'face.png')
    x, y, w, h = bb
    prov(job, d / 'face.png', master, mim, crop_quad=[[x, y], [x + w, y], [x + w, y + h], [x, y + h]],
         method='tools/cutout.py auto (grabcut, pad 0) of the whole portal toy; master is already straight-on, so the quad is the axis-aligned box (identity warp)')
    mk, mb = grab(mim, (298, 680, 854, 812)); save(mk, d / 'mark.png')
    prov(job, d / 'mark.png', master, mim, bbox=mb, method='OpenCV GrabCut on the clipped Renewal / TURN GATE base badge')
    art = circle_art(mim, (577, 423), 200); save(art, d / 'art.png')
    prov(job, d / 'art.png', master, mim, circle={'center': [577, 423], 'r': 200}, method='circular crop of the printed scenery drum seen through the bore (no lettering)')
    spec = spec_base('fort-collins-turn-gate', job, 'Master letters the Renewal base badge with TURN GATE on the rail; the queue title The crossing is the proposal name and is not printed on the pack.')
    spec.update({'badge': {'shape': 'rect', 'fill': '#1d2a44', 'stroke': '#9aa1a8', 'stroke_width': 5, 'rx': 14},
                 'lines': [{'text': 'Renewal', 'font': 'Inter Display', 'weight': 800, 'size': 110, 'tracking': 0.0, 'case': 'as-is', 'fill': '#efe6cf'},
                           {'text': 'TURN GATE', 'font': 'Inter', 'weight': 600, 'size': 34, 'tracking': 0.3, 'case': 'upper', 'fill': '#c9ccd1'}]})
    typ = lettering(job, spec, master, mim)
    return job, master, d / 'face.png', d / 'mark.png', typ, f'face {w}x{h} toy silhouette; mark badge; art scenery'

def J_updraft():
    job = 'studies/jireh-updraft'; d = jd(job); master, mim = load_master(job)
    a = full_alpha('updraft', mim.shape)
    poly = np.int32([[290,157],[573,157],[640,195],[698,224],[732,245],[732,287],[744,312],[794,332],[811,362],[798,395],[752,412],
                     [723,424],[690,445],[590,470],[432,478],[273,470],[182,445],[148,428],[123,412],[73,399],[57,362],[73,332],
                     [136,291],[119,278],[123,249],[148,228],[219,187]])
    pm = np.zeros_like(a); cv2.fillPoly(pm, [poly], 255, lineType=cv2.LINE_AA); pm = cv2.GaussianBlur(pm, (0, 0), 1.0)
    a = np.maximum(a, pm)
    face, bb = bbox_trim(np.dstack([mim, a]), 0); save(face, d / 'face.png')
    x, y, w, h = bb
    prov(job, d / 'face.png', master, mim, crop_quad=[[x, y], [x + w, y], [x + w, y + h], [x, y + h]], lid_polygon=poly.tolist(),
         method='tools/cutout.py --rect 50,80,765,1000 (grabcut) of the whole toy, unioned with a hand polygon of the navy lid (lid_polygon) where it matched the navy backdrop; straight-on master, identity warp. The clear bell keeps the dark studio colour seen through it.')
    band = mim[262:428, 118:748]; f2 = np.dstack([band, np.full(band.shape[:2], 255, np.uint8)]); save(f2, d / 'face-2.png')
    prov(job, d / 'face-2.png', master, mim, crop_quad=[[118, 262], [748, 262], [748, 428], [118, 428]], method='axis-aligned crop of the lid band carrying UPDRAFT (front of a cylinder, shallow curve)')
    mk, mb = orange_mark(mim, (150, 272, 712, 418)); save(mk, d / 'mark.png')
    prov(job, d / 'mark.png', master, mim, bbox=mb, method='HSV key of the raised orange UPDRAFT letters on the navy lid (hue 3-22, S>110, V>70), counters filled, 0.8 px blur')
    spec = spec_base('jireh-updraft', job, 'Raised orange UPDRAFT on the lid band; SKY SEEDS in navy on the ivory base.')
    spec.update({'badge': {'shape': 'pill', 'fill': '#1f2a44'},
                 'lines': [{'text': 'UPDRAFT', 'font': 'Inter Display', 'weight': 900, 'size': 120, 'tracking': 0.0, 'case': 'upper', 'fill': '#ec6a2c',
                            'shadow': {'type': 'drop', 'dx': 0, 'dy': 6, 'color': '#9a3a12'}},
                           {'text': 'SKY SEEDS', 'font': 'Inter Display', 'weight': 800, 'size': 46, 'tracking': 0.08, 'case': 'upper', 'fill': '#efe8d6'}]})
    typ = lettering(job, spec, master, mim)
    return job, master, d / 'face.png', d / 'mark.png', typ, f'face {w}x{h} toy silhouette; face-2 lid band; mark UPDRAFT'

def popops(job, name, ops, line2, line2fill, notes):
    spec = spec_base(name, job, notes)
    spec.update({'canvas': [760, 300], 'badge': {'shape': 'rect', 'fill': '#24262b' if ops != '#b5d334' else '#1b2b55', 'rx': 22},
                 'lines': [{'text': 'POP', 'x': 372, 'y': 170, 'anchor': 'end', 'font': 'Inter Display', 'weight': 900, 'size': 168, 'tracking': -0.01,
                            'case': 'upper', 'fill': '#eee4cc', 'outline': {'color': '#16171a', 'width': 10}},
                           {'text': 'OPS', 'x': 392, 'y': 170, 'anchor': 'start', 'font': 'Inter Display', 'weight': 900, 'size': 168, 'tracking': -0.01,
                            'case': 'upper', 'fill': ops, 'outline': {'color': '#16171a', 'width': 10}},
                           {'text': line2, 'x': 380, 'y': 258, 'anchor': 'middle', 'font': 'Inter Display', 'weight': 800, 'size': 54, 'tracking': 0.12,
                            'case': 'upper', 'fill': line2fill}]})
    return spec

def J_cloud():
    job = 'studies/junk-ops-cloud-stack'; d = jd(job); master, mim = load_master(job)
    quad = [[166, 45], [697, 45], [699, 1107], [165, 1107]]
    face = opaque_warp(mim, quad, full_alpha('cloud', mim.shape)); save(face, d / 'face.png')
    prov(job, d / 'face.png', master, mim, crop_quad=quad, method='cv2.getPerspectiveTransform on the carton front corners; alpha from tools/cutout.py flat mode warped with it')
    keys = ['(S < 80) & (V > 150)', '((H < 9) | (H > 170)) & (S > 120) & (V > 70)']
    mk, mb = key_mark(mim, (190, 885, 676, 1040), keys); save(mk, d / 'mark.png')
    prov(job, d / 'mark.png', master, mim, bbox=mb, keys_hsv_opencv=keys, method='HSV key (cracked ivory POP + red OPS) inside the lockup, closed 7 px, dilated 2 px to keep the dark bevel, counters under 250 px filled, 0.9 px blur')
    spec = popops(job, 'junk-ops-cloud-stack', '#d8261e', 'Cloud Stack', '#efe4c8', 'Cracked ivory POP, red OPS (the star counter is a die detail left to the art), cream CLOUD STACK rail.')
    typ = lettering(job, spec, master, mim)
    return job, master, d / 'face.png', d / 'mark.png', typ, f'face {face.shape[1]}x{face.shape[0]} carton front; mark lockup'

def J_rock():
    job = 'studies/junk-ops-rock-drop'; d = jd(job); master, mim = load_master(job)
    quad = [[41, 44], [1494, 45], [1494, 983], [39, 981]]
    face = opaque_warp(mim, quad, full_alpha('rock', mim.shape)); save(face, d / 'face.png')
    prov(job, d / 'face.png', master, mim, crop_quad=quad, method='cv2.getPerspectiveTransform on the landscape carton corners; alpha from tools/cutout.py flat mode warped with it')
    mk, mb = grab(mim, (55, 722, 792, 948)); save(mk, d / 'mark.png')
    prov(job, d / 'mark.png', master, mim, bbox=mb, method='OpenCV GrabCut of the POP OPS / ROCK DROP lockup with its winged rail')
    spec = popops(job, 'junk-ops-rock-drop', '#b5d334', 'Rock Drop', '#efe4c8', 'Ivory POP, acid yellow-green OPS, cream ROCK DROP, matching Cloud Stack.')
    typ = lettering(job, spec, master, mim)
    return job, master, d / 'face.png', d / 'mark.png', typ, f'face {face.shape[1]}x{face.shape[0]} carton front; mark lockup'

def J_crush():
    job = 'toys/crush-protocol-heart-lock'; d = jd(job); master, mim = load_master(job)
    a = full_alpha('crush', mim.shape)
    face, bb = bbox_trim(np.dstack([mim, a]), 0); save(face, d / 'face.png'); x, y, w, h = bb
    prov(job, d / 'face.png', master, mim, crop_quad=[[x, y], [x + w, y], [x + w, y + h], [x, y + h]],
         method='tools/cutout.py auto (grabcut, pad 0): die-cut blister card with hang slot on the lilac sweep; straight-on master, identity warp')
    mk, mb = grab(mim, (222, 100, 888, 458)); save(mk, d / 'mark.png')
    prov(job, d / 'mark.png', master, mim, bbox=mb, method='OpenCV GrabCut of the Crush / PROTOCOL heart badge on the card header')
    spec = spec_base('crush-protocol-heart-lock', job, 'Domed red-to-pink Crush over a silver PROTOCOL capsule. Queue title Heart lock is the product name; the pack prints only the brand.')
    spec.update({'badge': {'shape': 'pill', 'fill': '#1a1840', 'stroke': '#ff3d9a', 'stroke_width': 5},
                 'lines': [{'text': 'Crush', 'font': 'Inter Display', 'weight': 900, 'italic': True, 'size': 130, 'tracking': -0.02, 'case': 'as-is',
                            'fill': '#ff2f6d', 'outline': {'color': '#5c0a2a', 'width': 8}, 'round': 4},
                           {'text': 'PROTOCOL', 'font': 'Inter Display', 'weight': 800, 'italic': True, 'size': 46, 'tracking': 0.12, 'case': 'upper', 'fill': '#dfe2ea'}]})
    typ = lettering(job, spec, master, mim)
    return job, master, d / 'face.png', d / 'mark.png', typ, f'face {w}x{h} blister card; mark badge'

def J_ghoul():
    job = 'toys/ghoul-patrol-searchlight'; d = jd(job); master, mim = load_master(job)
    a = full_alpha('ghoul', mim.shape)
    face, bb = bbox_trim(np.dstack([mim, a]), 0); save(face, d / 'face.png'); x, y, w, h = bb
    prov(job, d / 'face.png', master, mim, crop_quad=[[x, y], [x + w, y], [x + w, y + h], [x, y + h]],
         method='tools/cutout.py auto (flat, pad 0): card with raised Euro-punch tab on the warm-gray sweep; straight-on master, identity warp')
    keys = ['(S < 60) & (V > 165)', '(H >= 30) & (H <= 50) & (S > 120) & (V > 120) & (Y < 590)', '(H >= 4) & (H <= 22) & (S > 140) & (V > 110)']
    mk, mb = key_mark(mim, (150, 165, 965, 660), keys); save(mk, d / 'mark.png')
    prov(job, d / 'mark.png', master, mim, bbox=mb, keys_hsv_opencv=keys, method='HSV key of white GHOUL, acid-green drips and orange PATROL with the eyeball thumbwheel, excluding the violet gasket; closed 7 px, dilated 2 px, counters filled, 0.9 px blur')
    spec = spec_base('ghoul-patrol-searchlight', job, 'White drippy GHOUL over flared orange PATROL, NIGHT SWEEP tracked white on the lower card.')
    spec.update({'badge': {'shape': 'rect', 'fill': '#26222b', 'stroke': '#9be21f', 'stroke_width': 4, 'rx': 24},
                 'lines': [{'text': 'GHOUL', 'font': 'Inter Display', 'weight': 900, 'size': 124, 'tracking': 0.02, 'case': 'upper', 'fill': '#f3efe6',
                            'outline': {'color': '#6a2bb0', 'width': 10}, 'round': 4},
                           {'text': 'PATROL', 'font': 'Inter Display', 'weight': 900, 'italic': True, 'size': 100, 'tracking': 0.0, 'case': 'upper', 'fill': '#ff6a1a',
                            'outline': {'color': '#2a0f3a', 'width': 6}},
                           {'text': 'NIGHT SWEEP', 'font': 'Inter', 'weight': 700, 'size': 36, 'tracking': 0.42, 'case': 'upper', 'fill': '#ffffff'}]})
    typ = lettering(job, spec, master, mim)
    return job, master, d / 'face.png', d / 'mark.png', typ, f'face {w}x{h} card; mark title'

def J_renewal():
    job = 'toys/renewal-portal'; d = jd(job); master, mim = load_master(job)
    quad = [[76, 26], [1176, 26], [1179, 1220], [76, 1220]]
    face = opaque_warp(mim, quad, full_alpha('renewal', mim.shape)); save(face, d / 'face.png')
    prov(job, d / 'face.png', master, mim, crop_quad=quad, method='cv2.getPerspectiveTransform on the open-front carton corners; alpha from tools/cutout.py flat mode warped with it')
    mk, mb = grab(mim, (226, 940, 874, 1152)); save(mk, d / 'mark.png')
    prov(job, d / 'mark.png', master, mim, bbox=mb, method='OpenCV GrabCut of the Renewal / TURN GATE plinth badge')
    art = circle_art(mim, (612, 552), 232); save(art, d / 'art.png')
    prov(job, d / 'art.png', master, mim, circle={'center': [612, 552], 'r': 232}, method='circular crop of the scenery drum through the cyan bore (no lettering)')
    spec = spec_base('renewal-portal', job, 'Broad ivory Renewal in the clipped navy badge, TURN GATE in spaced navy capitals on the brushed rail.')
    spec.update({'badge': {'shape': 'rect', 'fill': '#1c2a4a', 'stroke': '#b9bec6', 'stroke_width': 6, 'rx': 16},
                 'lines': [{'text': 'Renewal', 'font': 'Inter Display', 'weight': 800, 'size': 120, 'tracking': 0.0, 'case': 'as-is', 'fill': '#ece3cc'},
                           {'text': 'TURN GATE', 'font': 'Inter', 'weight': 700, 'size': 38, 'tracking': 0.32, 'case': 'upper', 'fill': '#cfd4db'}]})
    typ = lettering(job, spec, master, mim)
    return job, master, d / 'face.png', d / 'mark.png', typ, f'face {face.shape[1]}x{face.shape[0]} carton front; mark badge; art scenery'

ALL = {'sector': J_sector, 'fort': J_fort, 'updraft': J_updraft, 'cloud': J_cloud, 'rock': J_rock, 'crush': J_crush, 'ghoul': J_ghoul, 'renewal': J_renewal}
if __name__ == '__main__':
    names = sys.argv[1:] or list(ALL)
    res = [ALL[n]() for n in names]
    for job, master, face, mark, typ, note in res:
        nb, kind = neighbors(job)
        proof(job, master, face, mark, typ, nb)
        print(job, '|', note, '| neighbors:', kind)

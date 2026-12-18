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
import sys, json, math, itertools, csv, hashlib
sys.path.insert(0, (_SCR + '/w16'))
exec(open((_SCR + '/w16/load.py')).read())
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageOps

OUTD = V / 'shelf/mixed-rows'; OUTD.mkdir(parents=True, exist_ok=True)
REL = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives'
FONT = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
def font(s): return ImageFont.truetype(FONT, s)

PX_MM = 0.6
EYE, DIST, VFOV, VH = 950.0, 2000.0, 75.0, 1280
FOC = (VH / 2) / math.tan(math.radians(VFOV / 2))
PX2M = FOC / DIST            # px per mm at 2 m, about 0.417
DECK = 1000.0                # shelf deck height above floor (mm), cart-height row
LIP = 38.0                   # price-channel lip height in front of the deck (mm)
GAP = 30.0                   # gap between facings (mm)
SHELF_BG = (58, 46, 72); LIP_C = (232, 226, 210); DECK_C = (140, 120, 96)

def plan_pkg(job):
    t = Q[job]['title']
    for r in plan:
        pl = r['product_line']
        if pl == t or pl.endswith('· ' + t) or pl.split(' · ')[-1] == t.split(' · ')[-1]:
            return r['package_format'], r['package_mm_WxHxD'], r['fixture_id']
    return None, None, None

def pkg_box(job):
    sp = specs.get(job, {})
    src = 'face-specs.tsv'
    pm = sp.get('package_mm_WxHxD'); fmt = sp.get('package_format')
    if not pm or pm in ('None', '-', ''):
        fmt, pm, _ = plan_pkg(job); src = 'plan.tsv'
    try:
        w, h, d = [float(x) for x in pm.split('x')]
    except Exception:
        return None
    return w, h, src, fmt

SHELVES = {
 'pocket-games-rack': ('Pocket games and small finds rack (checkout-adjacent)', 'Pocket Arcade wall / Palace Charms island end, the small-toy rack shoppers pass on the way to pickup',
   ['toys/crush-protocol-heart-lock', 'toys/ghoul-patrol-searchlight', 'toys/hazard-berry-charm-set', 'toys/rotten-cherry-arcade-mystery-pack',
    'toys/parasite-picnic-pack-comparison', 'gear/blue-basin-tide-puzzle', 'retail/taffy-circuit-pixel-pod', 'toys/swamp-club-local-life', 'retail/sector-13-puzzle-vault']),
 'game-night-shelf': ('Game night and portals shelf', 'Bay 44 Game Night / Bay 45 Puzzle Palace shared run',
   ['studies/jireh-updraft', 'studies/junk-ops-cloud-stack', 'studies/junk-ops-rock-drop', 'studies/fort-collins-turn-gate', 'toys/renewal-portal',
    'toys/cryptid-department-evidence', 'studies/matts-latch-hideout', 'toys/wingman-pilot-duo']),
 'goo-shelf': ('Goo and slime shelf', 'Goo Crew rear shelf / Gloop Lab wall',
   ['toys/black-lagoon-ooze-tin', 'toys/gunkworks-mixing-kit', 'toys/slime-division-tubs', 'toys/sludge-bunny-local-creature', 'toys/mondomold-spiral-mold']),
 'vehicle-shelf': ('Racers and ride accessories shelf', 'Bay 25 Motor Pool / Bay 26 Cloud Racers, with the ride-dock blister add-ons',
   ['gear/asphalt-jelly-splat-course', 'toys/dirt-angel-trail-racer', 'toys/fuzion-phase-core', 'gear/radbug-remote-runner', 'retail/turbo-slug-pocket-racer',
    'gear/chargepoint-mini-packs', 'gear/gloss-garage-shell-kit', 'toys/lk-automotive-link-kit']),
 'plant-toy-shelf': ('Plant toys shelf', 'NEW-GRD-NURSERY run with Little Wild one-offs',
   ['toys/earth-love-rootlight', 'toys/juanitos-furrow', 'toys/noahs-ark-terrace', 'toys/relax-ripple', 'toys/spartan-pod-guard', 'retail/tulip-turbo-seed-race',
    'gear/vibrance-balance-tree', 'gear/plant-room-trail-display']),
 'garden-wall-shelf': ('Garden kits shelf', 'Moss & Moon wall',
   ['gear/abes-habitat-tiles', 'gear/elk-and-bear-garden-kit', 'gear/hanson-field-cart', 'gear/mudberry-garden-club-clay-letters', 'gear/neat-and-green-flock-roller',
    'gear/yard-solutions-turning-tree', 'gear/garden-eden']),
 'scents-shelf': ('Scents vanity shelf', 'Dress Circle perfume bows / vanity island',
   ['gear/chrome-fang-atomizer', 'retail/bad-apple-fragrance', 'retail/common-scent-gift-set', 'retail/sewer-mermaid-valve-mist', 'retail/velvet-chainsaw-scent-trio', 'retail/daytide-scent-pair']),
 'charms-peg-wall': ('Charms and accessories peg row', 'Palace Charms island racks',
   ['gear/blinkcase-orbit-charm', 'studies/static-bloom-ear-cuffs', 'retail/velvet-comet-orbit-pouch', 'gear/charmstorm-letter-studio', 'gear/clink-club-chime-bracelet',
    'toys/loopie-charm-stand', 'retail/ceremonia-orbit-loom', 'retail/virelight-grove']),
 'build-salvage-shelf': ('Build and salvage shelf', 'Bolt Crew crane wing / NEW-SALVAGE / Brickworks',
   ['toys/c-and-b-bolt-crew-claws', 'toys/noco-salvage-truck', 'toys/lift-load-stack-shift', 'toys/men-over-boys-cargo-sling', 'toys/recycling-ron-scrap-snap',
    'toys/romeos-cut-grade', 'gear/break-form-block-wall', 'toys/bedrock-structural-bridge', 'toys/clickle-lab-grabber', 'toys/mobile-mechanic-bench']),
 'music-makers-shelf': ('Music and makers shelf', 'Noise Parade cabinets / Bay 15 Crafts',
   ['gear/fix-flow-effects-dial', 'gear/lord-of-the-dings-chime-game', 'gear/patchbay-mini-synth', 'retail/wildflower-frequency-sound-vase', 'studies/jireh-rift-echo-drums',
    'retail/echo-pulse-makers', 'retail/think-drip-makers', 'retail/tideform-makers']),
 'water-bath-shelf': ('Water and bath shelf', 'Splashworks wall / Bath Brigade rear shelf',
   ['gear/blueberry-current-sail-racer', 'gear/three-aces-splash-targets', 'gear/three-aces-water-blaster', 'retail/sunclub-splash-stencils', 'retail/tumbletub-floating-rings']),
 'early-soft-shelf': ('Early years and soft toys shelf', 'Bay 30 Tumble Yard / Bay 40-42 soft bays',
   ['toys/baby-muscles-grip-rattle', 'toys/mutation-station-letter-kit', 'toys/nibbin-letter-board', 'toys/oddbean-learning-goods-slider-panel', 'toys/soft-apocalypse-blocks',
    'toys/fuzzy-theory-plush-and-clip', 'toys/peppermoon-crescent-light', 'toys/phantom-picnic-pouch', 'toys/plushtosh-pillow-wrap']),
}

READY = {r['job'] for r in rows}
BR = {r['prompt_path']: r for r in tsv(V.parent / 'catalog/brands.tsv') if r.get('board_slug') != 'materials'}
REALCO = ('junk removal', 'landscaping', 'hvac', 'removal', 'hauling', ' inc', 'llc', 'services', 'outdoors', 'automotive', 'plumbing')
def caption(job):
    t = Q[job]['title']
    if ' · ' in t: return t
    b = BR.get(Q[job].get('prompt', ''))
    lab = (b or {}).get('source_labels', '').strip()
    if not lab or lab.lower() in t.lower() or lab.split()[0].lower() == t.split()[0].lower() or any(w in lab.lower() for w in REALCO):
        return t
    return f'{lab} · {t}'

def lab_stats(rgba):
    a = rgba[..., 3] > 128
    rgb = rgba[..., :3][a].reshape(-1, 1, 3).astype(np.uint8)
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(float)
    L = lab[:, 0] * 100 / 255; A = lab[:, 1] - 128; B = lab[:, 2] - 128
    hue = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).reshape(-1, 3)
    sat = hue[:, 1] > 60
    hh = np.bincount((hue[sat, 0] // 15).astype(int), minlength=12)[:12].astype(float)
    hh = hh / max(hh.sum(), 1)
    dom = int(np.argmax(hh)) * 30 if sat.mean() > 0.15 else None
    return dict(L=float(L.mean()), a=float(A.mean()), b=float(B.mean()), hist=hh, dom_hue=dom, sat=float(sat.mean()))

HUE_NAMES = ['red', 'orange', 'yellow', 'lime', 'green', 'teal', 'cyan', 'azure', 'blue', 'violet', 'purple', 'magenta']
def hue_name(d): return 'neutral' if d is None else HUE_NAMES[(d // 30) % 12]

def face_info(job):
    p = V / 'faces' / job.replace('/', '__') / 'face.png'
    im = Image.open(p).convert('RGBA')
    box = pkg_box(job)
    if box is None:
        return None
    bw, bh, src, fmt = box
    s = min(bw / im.width, bh / im.height)
    wmm, hmm = im.width * s, im.height * s
    small = im.copy(); small.thumbnail((256, 256))
    arr = np.array(small)
    st = lab_stats(arr)
    # detail under the lip: edge density of the bottom band vs the whole face
    g = cv2.cvtColor(arr[..., :3], cv2.COLOR_RGB2GRAY).astype(float)
    e = np.hypot(cv2.Sobel(g, cv2.CV_64F, 1, 0), cv2.Sobel(g, cv2.CV_64F, 0, 1)) * (arr[..., 3] > 128)
    frac = min(LIP / hmm, 1.0)
    band = max(1, int(round(arr.shape[0] * frac)))
    ed_band = e[-band:].mean(); ed_all = e.mean() + 1e-6
    # where is the strongest detail? row centroid of the top 5% edge pixels
    thr = np.percentile(e[e > 0], 95) if (e > 0).any() else 1
    ys = np.nonzero(e >= thr)[0]
    centroid = float(ys.mean() / arr.shape[0]) if len(ys) else 0.5
    return dict(job=job, title=Q[job]['title'], caption=caption(job), board=Q[job]['board'], path=p, im=im, wmm=wmm, hmm=hmm, box=(bw, bh), pkg_src=src, fmt=fmt,
                lip_frac=frac, lip_ratio=float(ed_band / ed_all), detail_centroid=centroid, **st)

def pair(a, b):
    dE = math.sqrt((a['L'] - b['L']) ** 2 + (a['a'] - b['a']) ** 2 + (a['b'] - b['b']) ** 2)
    dL = abs(a['L'] - b['L'])
    hist = 0.5 * float(np.abs(a['hist'] - b['hist']).sum())   # 0 same hue mix .. 1 disjoint
    score = min(dE / 20.0, 1.0) * 0.5 + min(dL / 12.0, 1.0) * 0.3 + hist * 0.2
    conflict = []
    if dE < 15 and hist < 0.5: conflict.append('similar colour (dE %.0f, hue overlap %.0f%%)' % (dE, 100 * (1 - hist)))
    if dL < 6: conflict.append('same gray value (dL %.1f)' % dL)
    return dict(dE=dE, dL=dL, hist=hist, score=score, conflict=conflict)

def order_score(fs, order):
    ps = [pair(fs[order[i]], fs[order[i + 1]]) for i in range(len(order) - 1)]
    return min(p['score'] for p in ps), sum(p['score'] for p in ps), sum(len(p['conflict']) for p in ps)

def best_order(fs):
    n = len(fs); idx = list(range(n))
    key = lambda o: (-order_score(fs, o)[2], order_score(fs, o)[0], order_score(fs, o)[1])
    if n <= 8:
        best = max(itertools.permutations(idx), key=key)
        return list(best)
    # greedy from each start, then 2-opt
    cand = []
    for s in idx:
        o = [s]; rest = set(idx) - {s}
        while rest:
            nx = max(rest, key=lambda j: pair(fs[o[-1]], fs[j])['score']); o.append(nx); rest.remove(nx)
        cand.append(o)
    best = max(cand, key=key)
    improved = True
    while improved:
        improved = False
        for i in range(n - 1):
            for j in range(i + 1, n):
                o = best[:i] + best[i:j + 1][::-1] + best[j + 1:]
                if key(o) > key(best): best, improved = o, True
    return best

def render_row(fs, order, pxmm, label_font=14, gray=False, perspective=False):
    widths = [fs[i]['wmm'] for i in order]
    Wmm = sum(widths) + GAP * (len(order) + 1)
    tallest = max(fs[i]['hmm'] for i in order)
    head = tallest + 120   # clearance above the tallest pack
    Hmm = head + LIP + 60
    W = int(Wmm * pxmm); H = int(Hmm * pxmm)
    cv = Image.new('RGB', (W, H + 40), SHELF_BG)
    d = ImageDraw.Draw(cv)
    deck_y = int((head) * pxmm)
    # one placement list drives both the face and its caption, so they cannot drift apart
    slots = []; x = GAP
    for i in order:
        slots.append((fs[i], int(x * pxmm))); x += fs[i]['wmm'] + GAP
    for f, xp in slots:
        w, h = int(f['wmm'] * pxmm), int(f['hmm'] * pxmm)
        im = f['im'].resize((max(w, 1), max(h, 1)), Image.LANCZOS)
        cv.paste(im, (xp, deck_y - h), im)
    # deck and lip (lip sits in front of the pack bottoms, top edge LIP above the deck)
    d.rectangle([0, deck_y, W, deck_y + int(20 * pxmm)], fill=DECK_C)
    d.rectangle([0, deck_y - int(LIP * pxmm), W, deck_y + int(6 * pxmm)], fill=LIP_C)
    fs_ = max(9, int(label_font * 0.75)); fnt = font(fs_)
    for f, xp in slots:
        maxw = int(f['wmm'] * pxmm) - 4
        c = f['caption']; t = c
        while fnt.getlength(t) > maxw and len(t) > 2:
            c = c[:-1]; t = c.rstrip(' ·') + '…'
        d.text((xp + 3, deck_y - int(LIP * pxmm) + 2), t, fill=(40, 30, 50), font=fnt)
    if gray:
        cv = ImageOps.grayscale(cv).convert('RGB')
    return cv, deck_y

def stack(ims, captions, bg=(232, 230, 224)):
    W = max(i.width for i in ims) + 20
    H = sum(i.height + 34 for i in ims) + 10
    out = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(out); y = 8
    for im, c in zip(ims, captions):
        d.text((10, y), c, fill=(20, 20, 20), font=font(16)); y += 24
        out.paste(im, (10, y)); y += im.height + 10
    return out

def view2m(fs, order):
    """Viewport-scale rendering: shelf front at 2 m, eye 950 mm, 75 deg vFOV, 1280 px tall viewport.
    Returns the full-height viewport strip cropped to the shelf width, with the deck at its projected row."""
    row, deck_y = render_row(fs, order, PX2M, label_font=10)
    deck_vp = VH / 2 - FOC * (DECK - EYE) / DIST     # deck projects slightly above centre
    vp = Image.new('RGB', (row.width, VH), (150, 146, 140))
    top = int(deck_vp - deck_y)
    vp.paste(row, (0, top))
    d = ImageDraw.Draw(vp)
    d.line([(0, VH // 2), (vp.width, VH // 2)], fill=(255, 255, 0))
    d.text((6, VH // 2 + 4), 'eye line 950 mm', fill=(255, 255, 0), font=font(12))
    # crop to a 520 px band around the shelf for the sheet
    y0 = max(0, top - 30); y1 = min(VH, top + row.height + 30)
    return vp.crop((0, y0, vp.width, y1)), (y0, y1)

def main():
    report = {}; status = []
    for sid, (title, fixture, jobs) in SHELVES.items():
        jobs = [j for j in jobs if j in READY]
        fs = []; skipped = []
        for j in jobs:
            fi = face_info(j)
            (fs.append(fi) if fi else skipped.append(j))
        if len(fs) < 2:
            continue
        cur = list(range(len(fs)))
        rec = best_order(fs)
        # renders
        e_c, _ = render_row(fs, cur, PX_MM); e_g, _ = render_row(fs, cur, PX_MM, gray=True)
        r_c, _ = render_row(fs, rec, PX_MM); r_g, _ = render_row(fs, rec, PX_MM, gray=True)
        stack([e_c, e_g, r_c, r_g], [f'{title}  ·  elevation 0.6 px/mm  ·  grouping order, colour',
                                     'grouping order, gray', 'recommended order, colour', 'recommended order, gray']).save(OUTD / f'{sid}-elevation.png', optimize=True)
        v_c, band = view2m(fs, rec)
        v_g = ImageOps.grayscale(v_c).convert('RGB')
        vc_cur, _ = view2m(fs, cur)
        stack([vc_cur, v_c, v_g], [f'{title}  ·  2 m, eye 950 mm, 75° vFOV, 1280 px ({PX2M:.3f} px/mm)  ·  grouping order',
                                    'recommended order, colour', 'recommended order, gray']).save(OUTD / f'{sid}-2m.png', optimize=True)
        faces = []
        for i, f in enumerate(fs):
            flags = []
            if f['lip_ratio'] > 1.15 and f['lip_frac'] > 0.06: flags.append('detail under lip (bottom %.0f%% hidden, edge density x%.2f)' % (100 * f['lip_frac'], f['lip_ratio']))
            if f['detail_centroid'] > 0.8: flags.append('strongest detail sits low (centroid %.0f%% down)' % (100 * f['detail_centroid']))
            above = not flags
            faces.append(dict(job=f['job'], title=f['title'], caption=f['caption'], board=f['board'], drawn_mm=[round(f['wmm']), round(f['hmm'])], box_mm=[round(f['box'][0]), round(f['box'][1])],
                              pkg_source=f['pkg_src'], format=f['fmt'], h_px_2m=round(f['hmm'] * PX2M), L=round(f['L'], 1), lab=[round(f['L'], 1), round(f['a'], 1), round(f['b'], 1)],
                              dominant_hue=hue_name(f['dom_hue']), lip_hidden_pct=round(100 * f['lip_frac'], 1), lip_edge_ratio=round(f['lip_ratio'], 2),
                              name_above_lip=above, flags=flags))
        def pairs_of(order):
            out = []
            for k in range(len(order) - 1):
                a, b = fs[order[k]], fs[order[k + 1]]; p = pair(a, b)
                out.append(dict(left=a['title'], right=b['title'], dE=round(p['dE'], 1), dL=round(p['dL'], 1), hue_diff=round(p['hist'], 2), score=round(p['score'], 2), conflict=p['conflict']))
            return out
        sc_cur, sc_rec = order_score(fs, cur), order_score(fs, rec)
        report[sid] = dict(title=title, fixture=fixture, faces=faces, skipped_no_size=skipped,
                           grouping_order=[fs[i]['title'] for i in cur], recommended_order=[fs[i]['title'] for i in rec],
                           recommended_jobs=[fs[i]['job'] for i in rec],
                           pairs_grouping=pairs_of(cur), pairs_recommended=pairs_of(rec),
                           score_grouping=dict(min=round(sc_cur[0], 2), sum=round(sc_cur[1], 2), conflicts=sc_cur[2]),
                           score_recommended=dict(min=round(sc_rec[0], 2), sum=round(sc_rec[1], 2), conflicts=sc_rec[2]),
                           width_mm=round(sum(f['wmm'] for f in fs) + GAP * (len(fs) + 1)),
                           outputs=[f'{sid}-elevation.png', f'{sid}-2m.png'])
        status.append((sid, 'ready', f'{sid}-elevation.png {sid}-2m.png', len(fs), f'conflicts {sc_cur[2]} -> {sc_rec[2]}, min pair score {sc_cur[0]:.2f} -> {sc_rec[0]:.2f}'))
        print(sid, len(fs), 'conflicts', sc_cur[2], '->', sc_rec[2], 'min', round(sc_cur[0], 2), '->', round(sc_rec[0], 2), 'skipped', skipped)
    meta = dict(params=dict(px_per_mm_elevation=PX_MM, eye_mm=EYE, distance_mm=DIST, vfov_deg=VFOV, viewport_h_px=VH, px_per_mm_2m=round(PX2M, 4),
                            deck_mm=DECK, lip_mm=LIP, gap_mm=GAP),
                sources=dict(faces='derivatives/faces/*/face.png (status ready in _status/*.tsv)', sizes='derivatives/faces/face-specs.tsv package_mm_WxHxD, else derivatives/shelf/plan.tsv',
                             queue_boards='coordination/vendor/queue/queue.json @ 3fc7db0'),
                face_sha256={f['job']: hashlib.sha256(open(V / 'faces' / f['job'].replace('/', '__') / 'face.png', 'rb').read()).hexdigest() for s in report.values() for f in s['faces']},
                shelves=report)
    (OUTD / 'mixed-rows.json').write_text(json.dumps(meta, indent=1, ensure_ascii=False) + '\n')
    json.dump(status, open((_SCR + '/w16/status.json'), 'w'))

if __name__ == '__main__':
    main()

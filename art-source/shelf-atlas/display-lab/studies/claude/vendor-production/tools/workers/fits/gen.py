import os
VP_SCRATCH = os.environ.get('VP_SCRATCH', '.')   # working folder for configs, temporary rasters and renders
VP_MASTERS = os.environ.get('VP_MASTERS', '')    # read-only checkout of codex/vendor-production @ 3fc7db0 (masters, loop.glb)
"""Split Grins v2: six figures, Astra's display-edition openings, v3 blister name placement from projected occupancy."""
import importlib.util, io, json, math, os, re, subprocess, sys, hashlib
import numpy as np, cv2, cairosvg
from PIL import Image

VP = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
SRC = VP_MASTERS + ''
PY = VP_SCRATCH + '/vp/bin/python'
OUT = f'{VP}/derivatives/flats/fits/split-grins/v2'
LET = f'{VP}/derivatives/lettering/split-grins'
MARK = f'{SRC}/art-source/shelf-atlas/display-lab/studies/astra/finishing/grins/split-grins.svg'
LOOP = f'{SRC}/art-source/shelf-atlas/display-lab/scenery/loop.glb'
spec = importlib.util.spec_from_file_location('dieline', f'{VP}/tools/dieline.py'); DL = importlib.util.module_from_spec(spec); spec.loader.exec_module(DL)
V = json.load(open(VP_SCRATCH + '/fits/v2/verts.json'))
W = 658.67; BOARD = '#65195f'
EYES = {'front_cart_950': 0.95, 'front_eye_1620': 1.62}; DIST = 1400.0
# figure, model, row, shelf bottom (m), window spec, D
FIGS = [
 dict(slug='mab', name='Mab Milktooth', model='mab_milktooth', row='upper', H=735.0, shelf=0.959, win=[105.9, 90.0, 446.86, 550.0], D=190, note='kept from v1 (recessed glazing + 190 centred carton clear both casts)'),
 dict(slug='hushlurk', name='Hushlurk', model='seam_stalker', row='upper', H=735.0, shelf=0.959, win=[(W - 515) / 2, 735 - 645, 515, 522], D=335, note='Astra display edition: 515x522, clear y 123-645, centred depth 335; Neon right edge +242.5'),
 dict(slug='tallowgob', name='Tallowgob', model='apron_ghoul', row='upper', H=735.0, shelf=0.959, win=None, D=290, note='kept from v1'),
 dict(slug='mirebelly', name='Mirebelly', model='frill_gulper', row='lower', H=667.0, shelf=0.179, win=[(W - 446) / 2, 667 - 573, 446, 478], D=455, note='Astra display edition: 446x478, centred depth 455, foremost z -2.45'),
 dict(slug='madame-devoura', name='Madame Devoura', model='maw_maiden', row='lower', H=667.0, shelf=0.179, win=[(W - 430) / 2, 667 - 573, 430, 450], D=425, note='Astra display edition: 430x450, centred depth 425, foremost z +1.39'),
 dict(slug='gorehusk', name='Gorehusk', model='ribcage_brute', row='lower', H=667.0, shelf=0.179, win=[(W - 514) / 2, 667 - 573, 514, 478], D=485, note='Astra display edition: 514x478, centred depth 485, foremost z +20.87'),
]
v1 = {f['model']: f for f in json.load(open(f'{VP}/derivatives/flats/split-grins/clearance-summary.json'))['figures']}
for f in FIGS:
    if f['win'] is None: f['win'] = v1[f['model']]['carton']['window_rect_front_local']
DISPLAY_EDGE = {'seam_stalker': {'x_max': 242.5}}   # Astra's measured display-edition extreme

def svgbox(path):
    m = re.search(r'viewBox="([^"]+)"', open(path).read()); return [float(v) for v in m.group(1).split()]

def front_hull(vs):
    return DL.convex_hull([(x, y) for x, y, z in vs])

def project(vs, eye_m, shelf, zoff):
    """Project figure verts (z already in package frame, card/front plane z=0) onto the z=0 plane from an eye 1.4 m out."""
    out = []
    for x, y, z in vs:
        zz = z + zoff; k = DIST / (DIST - zz)
        Y = shelf * 1000 + y; E = eye_m * 1000
        out.append((x * k, E + (Y - E) * k - shelf * 1000))
    return out

def occupancy(f, verts, idx, zoff, extra_boxes):
    """Card-plane occupancy (1 px = 1 mm, origin top-left of card, y down) of the opaque figure (ortho + both eyes) and the plinth."""
    H = f['H']; grid = np.zeros((int(H) + 1, int(W) + 1), np.uint8)
    tri = np.array(idx).reshape(-1, 3)
    for eye in [None] + list(EYES.values()):
        P = [(x, y) for x, y, z in verts] if eye is None else project(verts, eye, f['shelf'], zoff)
        P = np.array([(x + W / 2, H - y) for x, y in P], np.float32)
        for t in tri:
            cv2.fillConvexPoly(grid, np.round(P[t]).astype(np.int32), 1)
    for b in extra_boxes:   # projected plinth top edge, etc. (x0, y0, x1, y1 in card px)
        cv2.rectangle(grid, (int(b[0]), int(b[1])), (int(b[2]), int(b[3])), 1, -1)
    return grid

HMIN = {'mab': 49, 'hushlurk': 58, 'tallowgob': 59}   # 48 px at the 1.62 m view: ceil(48 / px_per_mm) + 1, px/mm measured from the v2 renders
def name_box(f, grid, head, aspect, band_top, plinth_line, plastic=None, hmin=28):
    """Biggest name plate LEFT of the head: 10 mm clear of the opaque occupancy, wholly outside the bubble + flange + 4 mm (plastic),
    horizontal if it fits at >= hmin tall, else vertical (reading bottom to top) with its short side >= hmin."""
    H = f['H']; occ = cv2.dilate(grid, np.ones((21, 21), np.uint8))
    if plastic is not None: occ = np.maximum(occ, plastic)
    ii = cv2.integral(occ)
    def free(x, y, w, h):
        x0, y0, x1, y1 = int(x), int(y), int(x + w), int(y + h)
        return ii[y1, x1] - ii[y0, x1] - ii[y1, x0] + ii[y0, x0] == 0
    hx0 = head[4] + W / 2   # x of the head's top point, in card px
    for rot in (0, -90):
        for s_ in range(90, hmin - 1, -1):
            w, h = (s_ * aspect, s_) if rot == 0 else (s_, s_ * aspect)
            if w > W - 28 or h > plinth_line - band_top: continue
            best = None
            for y in range(int(band_top), int(plinth_line - h), 2):
                for x in range(10, int(min(hx0 - 10, W - 10) - w) + 1, 2):
                    if free(x, y, w, h):
                        score = abs((y + h / 2) - (H - head[3] + 40)) + 0.3 * abs((x + w) - hx0)
                        if best is None or score < best[0]: best = (score, [x, y, w, h])
            if best: return best[1], s_, rot
    return None, None, 0

results = {}
for f in FIGS:
    vs = V[f['model']]['v']; idx = V[f['model']]['idx']; H = f['H']
    xs, ys, zs = zip(*vs); x0, x1, y1, z0, z1 = min(xs), max(xs), max(ys), min(zs), max(zs)
    base = V[f['model']]['base']; fd = z1 - z0
    od = f'{OUT}/{f["slug"]}'; os.makedirs(od, exist_ok=True)
    # ---------------- carton
    win = {'shape': 'rrect', 'rect': f['win'], 'r': 12.0}
    dc = DL.carton(W, H, f['D'], window=win, bleed=3, safe=10, title=f'Split Grins · {f["name"]} window carton v2 · Cabinet 13 {f["row"]} row · game mm')
    dc.write(f'{od}/carton-dieline.svg', {'status': 'ready', 'kind': 'flat dieline (v2)', 'figure': f['model'], 'note': f['note']})
    # ---------------- blister (hull + seat corners, offset 10, rim flattened 20 mm down over the plinth)
    fh = front_hull(vs)
    pts = list(fh) + [(x0 - 2, base - 20), (x1 + 2, base - 20)]
    loc = [(W / 2 + x, H - y) for x, y in pts]
    bub = DL.round_offset(DL.convex_hull(loc), 10.0); bub = [(x, min(y, H - (base - 20))) for x, y in bub]
    bdepth = fd + 20
    db = DL.blister(W, H, bubble=bub, depth=bdepth, hang='hole', flange=10.0, bleed=3, safe=10, title=f'Split Grins · {f["name"]} blister card v2 · {f["row"]} row · game mm', hang_slot=(40, 11), hang_top=24)
    db.write(f'{od}/blister-dieline.svg', {'status': 'ready', 'kind': 'flat dieline (v2)', 'figure': f['model']})
    bj = json.load(open(f'{od}/blister-dieline.json')); bub_top = min(p[1] for p in bj['windows'][0]['points'])
    slot = bj['hang'][0]['bbox']
    # ---------------- v3 blister placement
    zoff = 10 - z0   # figure z in blister frame: back of figure 10 mm in front of the card
    vb = [(x, y, z + zoff) for x, y, z in vs]
    plinth_d = bdepth + 40   # lip strip stands 40 mm in front of the bubble
    # plinth top-front edge seen from each eye occludes the card below this line (card px from top)
    occl = []
    for e in EYES.values():
        E = e * 1000 - f['shelf'] * 1000; k = DIST / (DIST - plinth_d); yp = E + (base - E) * k
        occl.append(H - max(base, yp))
    plinth_line = min(occl) - 6
    grid = occupancy(f, vb, idx, 0, [])
    topv = [v for v in vs if v[1] > y1 - 0.2 * (y1 - base)]
    topv = [v for v in vs if v[1] > y1 - 0.12 * (y1 - base)]
    tip = max(vs, key=lambda v: v[1])
    head = (min(v[0] for v in topv), min(v[1] for v in topv), max(v[0] for v in topv), y1, tip[0])
    nsvg = f'{LET}/{f["slug"]}/{f["slug"]}-name-outlined.svg'; nb = svgbox(nsvg); aspect = nb[2] / nb[3]
    band_top = slot[1] + slot[3] + 6
    logo = [82.0, 33.5, 165.33, 46.5]
    hdr = [349.33, 36.5, 269.33, 40.5]    # v2 header name box
    def occ_frac(b, g=grid):
        x, y, w, h = [int(round(v)) for v in b]; return float(g[y:y + h, x:x + w].mean())
    header_hidden = occ_frac(hdr)
    logo_default = list(logo)
    if occ_frac(logo) > 0:   # slide the grins mark along the header band to a spot no projection reaches
        cands = [x for x in range(14, int(W - 14 - logo[2]), 4) if x + logo[2] < slot[0] - 10 or x > slot[0] + slot[2] + 10]
        free_x = [x for x in cands if occ_frac([x, logo[1], logo[2], logo[3]]) == 0]
        if free_x: logo = [float(min(free_x, key=lambda x: abs(x - 82))), logo[1], logo[2], logo[3]]
    blocked = grid.copy()
    cv2.rectangle(blocked, (int(logo[0]) - 6, 0), (int(logo[0] + logo[2]) + 6, int(logo[1] + logo[3]) + 6), 1, -1)
    if header_hidden == 0 and occ_frac(hdr) == 0 and not (logo[0] + logo[2] < hdr[0] or logo[0] > hdr[0] + hdr[2]): header_hidden = 1.0   # logo moved into the header name slot
    cv2.rectangle(blocked, (int(slot[0]) - 10, 0), (int(slot[0] + slot[2]) + 10, int(slot[1] + slot[3]) + 6), 1, -1)
    if header_hidden == 0:
        nbox, nh, nrot, where = hdr, hdr[3], 0, 'header band (clear of the figure in all three projections)'
    else:
        plastic = np.zeros_like(grid)
        fl = DL.round_offset(bj['windows'][0]['points'], 14.0)   # bubble + 10 mm flange + 4 mm margin
        cv2.fillPoly(plastic, [np.round(np.array(fl)).astype(np.int32)], 1)
        nbox, nh, nrot = name_box(f, blocked, head, aspect, band_top, plinth_line, plastic, HMIN.get(f['slug'], 28)); where = 'shoulder left of the head' + (', vertical (reads bottom to top)' if nrot else '')
    lip = {'w': min(420.0, 30 * aspect), 'h': 30.0}
    lip_rect_pkg = {'center': [0, base - 20 + lip['h'] / 2, plinth_d + 0.5], 'size': [lip['w'], lip['h']]}   # straddles the plinth's front top edge
    old = json.load(open(f'{LET}/{f["slug"]}/{f["slug"]}-placement.json'))['packaging']['blister-card']['items']
    items = [dict(i) for i in old if i['panel'] == 'back']
    items.insert(0, {'element': 'split-grins mark (Astra, referenced)', 'file': 'art-source/shelf-atlas/display-lab/studies/astra/finishing/grins/split-grins.svg', 'panel': 'front', 'box': logo})
    if nbox: items.insert(1, {'element': f'front name plate ({where})', 'file': f'{f["slug"]}/{f["slug"]}-name-outlined.svg', 'panel': 'front', 'box': [round(v, 2) for v in nbox], **({'rot': -90, 'note': 'box is the footprint; artwork rotated -90 deg, reads bottom to top'} if nrot else {}),
                              'rule': 'wholly on the card outside the bubble + 10 mm flange with >= 4 mm margin; short side >= 48 px at the 1.62 m view' if 'shoulder' in where else None})
    items.insert(2, {'element': 'second reading: shelf-lip strip (card foot folded forward, standing at the plinth front edge)', 'file': f'{f["slug"]}/{f["slug"]}-name-outlined.svg',
                     'panel': 'lip', 'size_mm': [round(lip['w'], 2), lip['h']], 'package_frame_center_mm': [round(v, 2) for v in lip_rect_pkg['center']],
                     'note': 'Needs the plinth top to run at least 40 mm in front of the bubble; the plinth itself is Astra\'s cabinet geometry and is not changed.'})
    v3 = {'status': 'ready', 'figure': f['name'], 'figure_id': f['model'], 'row': f['row'], 'card_mm': [W, H], 'units': 'game mm',
          'coords': 'front/back box = [x, y, w, h] from the card panel top-left, y down; lip = package frame (origin card bottom centre, z toward shoppers)',
          'rule': 'name sits on the free card shoulder LEFT of the head, 10 mm clear of the opaque figure as projected from the 0.95 m and 1.62 m eyes 1.4 m out and orthographically, above the plinth line and below the euro slot',
          'head_bbox_mm': [round(v, 2) for v in head], 'plinth_occlusion_line_from_card_top': round(plinth_line + 6, 2), 'bubble_top_from_card_top': round(bub_top, 2),
          'name_height_mm': nh, 'name_position': where if nbox else 'none found', 'v2_header_name_projected_overlap_fraction': round(header_hidden, 3), 'logo_projected_overlap_fraction': round(occ_frac(logo), 3), 'logo_moved_from': logo_default if logo != logo_default else None, 'items': items, 'supersedes': ['v2 (header band)', f'derivatives/lettering/split-grins/{f["slug"]}/{f["slug"]}-placement.json blister front items']}
    json.dump(v3, open(f'{VP}/derivatives/flats/split-grins/{f["slug"]}-blister-placement-v3.json', 'w'), indent=1)
    Image.fromarray((1 - grid) * 255).save(f'{od}/occupancy-card.png')
    # ---------------- dress + atlas
    def dress(kind, dlsvg, djson, items_abs):
        svg = open(dlsvg).read(); dj = json.load(open(djson))
        layer = re.search(r'id="layer-bleed"[^>]*>(.*?)</g>', svg, re.S).group(1)
        art = [f'<polygon points="{p}" fill="{BOARD}"/>' for p in re.findall(r'<polygon points="([^"]+)"', layer)]
        for path, (x, y, w, h), rot in items_abs:
            if rot:
                cx, cy = x + w / 2, y + h / 2
                art.append(f'<image href="{path}" x="{cx - h / 2:.2f}" y="{cy - w / 2:.2f}" width="{h:.2f}" height="{w:.2f}" preserveAspectRatio="xMidYMid meet" transform="rotate({rot} {cx:.2f} {cy:.2f})"/>')
            else:
                art.append(f'<image href="{path}" x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="xMidYMid meet"/>')
        svg2 = re.sub(r'(<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art"[^>]*>).*?(</g>\s*<g inkscape:groupmode="layer" inkscape:label="safe")',
                      lambda m: m.group(1) + ''.join(art) + m.group(2), svg, count=1, flags=re.S)
        open(f'{od}/{kind}-dressed.svg', 'w').write(svg2)
        art_only = re.sub(r'(<g inkscape:groupmode="layer" inkscape:label="(?!art")[a-z_]+")', r'\1 style="display:none"', svg2)
        art_only = re.sub(r'<rect x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+" fill="#ffffff"/>', '', art_only, count=1)
        vbx = dj['viewBox']; s = min(3.0, 6000 / max(vbx[2], vbx[3])); tmp = f'{VP_SCRATCH}/fits/v2/tmp-{f["slug"]}-{kind}'
        open(tmp + '.svg', 'w').write(art_only)
        Image.open(io.BytesIO(cairosvg.svg2png(url=tmp + '.svg', output_width=round(vbx[2] * s), output_height=round(vbx[3] * s), unsafe=True))).save(tmp + '.png')
        r = subprocess.run([PY, f'{VP}/tools/flat_to_texture.py', djson, '--art', tmp + '.png', '-o', f'{od}/{kind}-atlas.png', '--status', 'ready'], capture_output=True, text=True)
        assert r.returncode == 0, r.stderr
        aj = json.load(open(f'{od}/{kind}-atlas.json')); aj['sources'] = [x for x in aj['sources'] if 'scratchpad' not in json.dumps(x)]
        json.dump(aj, open(f'{od}/{kind}-atlas.json', 'w'), indent=1)
        return dj
    cj = json.load(open(f'{od}/carton-dieline.json')); P = {p['name']: p['rect'] for p in cj['panels']}
    wy1 = f['win'][1] + f['win'][3]
    nm_h = min(77.0, H - wy1 - 16)
    c_items = [(MARK, [P['front'][0] + W / 2 - 131.5, P['front'][1] + (f['win'][1] - 74) / 2, 263.11, 74], 0),
               (nsvg, [P['front'][0] + W / 2 - 230, P['front'][1] + wy1 + (H - wy1 - nm_h) / 2, 460, nm_h], 0)]
    side = f'{LET}/{f["slug"]}/{f["slug"]}-side-outlined.svg'; L = min(460.0, H * 0.62)
    for s_ in ('left', 'right'):
        c_items.append((side, [P[s_][0] + (f['D'] - 64) / 2, P[s_][1] + (H - L) / 2, 64, L], -90))
    c_items.append((f'{LET}/{f["slug"]}/{f["slug"]}-back-outlined.svg', [P['back'][0] + 40, P['back'][1] + 110, W - 80, 200], 0))
    dress('carton', f'{od}/carton-dieline.svg', f'{od}/carton-dieline.json', c_items)
    BP = {p['name']: p['rect'] for p in bj['panels']}
    b_items = []
    for it in items:
        if it['panel'] == 'lip': continue
        path = MARK if 'split-grins mark' in it['element'] else f'{LET}/{it["file"]}' if not it['file'].startswith('art-source') else MARK
        x, y, w, h = it['box']; ox, oy = BP[it['panel']][0], BP[it['panel']][1]
        b_items.append((path, [ox + x, oy + y, w, h], it.get('rot', 0)))
    dress('blister', f'{od}/blister-dieline.svg', f'{od}/blister-dieline.json', b_items)
    # lip strip texture
    Image.open(io.BytesIO(cairosvg.svg2png(url=nsvg, output_width=1024, unsafe=True))).save(f'{od}/lip-name.png')
    # ---------------- render configs
    prod = {'kind': 'figure', 'id': f['model'], 'url': LOOP, 'model': f['model'], 'size': next(r for r in json.load(open(VP_SCRATCH + '/fits/measure.json')) if r['id'] == f['model'])['size'] / 1000,
            'yaw': next(r for r in json.load(open(VP_SCRATCH + '/fits/measure.json')) if r['id'] == f['model'])['yaw'], 'base': base}
    eyes = EYES
    cfgC = {'shelfY': f['shelf'], 'viewDist': 1.4, 'eyes': eyes,
            'package': {'type': 'carton', 'W': W, 'H': H, 'D': f['D'], 'board': BOARD, 'inside': '#2a1530', 'atlas': f'{od}/carton-atlas.png', 'atlasJson': f'{od}/carton-atlas.json', 'window': f['win']},
            'products': [dict(prod, centerZ=-f['D'] / 2)],
            'probes': [{'id': 'logo', 'center': [c_items[0][1][0] - P['front'][0] + c_items[0][1][2] / 2 - W / 2, H - (c_items[0][1][1] - P['front'][1]) - 37, 0.6], 'size': [263.11, 74]},
                       {'id': 'name', 'center': [0, H - (wy1 + (H - wy1) / 2), 0.6], 'size': [460, nm_h]}]}
    json.dump(cfgC, open(f'{VP_SCRATCH}/fits/v2/cfg-{f["slug"]}-carton.json', 'w'), indent=1)
    probes = [{'id': 'logo', 'center': [logo[0] + logo[2] / 2 - W / 2, H - logo[1] - logo[3] / 2, 0.1], 'size': logo[2:]}]
    if nbox: probes.append({'id': 'name_shoulder', 'center': [nbox[0] + nbox[2] / 2 - W / 2, H - nbox[1] - nbox[3] / 2, 0.1], 'size': nbox[2:]})
    probes.append({'id': 'name_lip', 'center': lip_rect_pkg['center'], 'size': lip_rect_pkg['size']})
    cfgB = {'shelfY': f['shelf'], 'viewDist': 1.4, 'eyes': eyes,
            'package': {'type': 'blister', 'W': W, 'H': H, 'board': BOARD, 'thick': 1.5, 'atlas': f'{od}/blister-atlas.png', 'atlasJson': f'{od}/blister-atlas.json',
                        'bubble': {'points': bj['windows'][0]['points'], 'depth': bdepth, 'flange': DL.round_offset(bj['windows'][0]['points'], 10.0)}, 'plinth': [561, base, plinth_d]},
            'products': [dict(prod, centerZ=bdepth / 2)],
            'planes': [{'id': 'lip', 'texture': f'{od}/lip-name.png', 'center': lip_rect_pkg['center'], 'size': lip_rect_pkg['size'], 'bg': '#2a1530'}],
            'probes': probes}
    json.dump(cfgB, open(f'{VP_SCRATCH}/fits/v2/cfg-{f["slug"]}-blister.json', 'w'), indent=1)
    results[f['slug']] = {'name': f['name'], 'model': f['model'], 'row': f['row'], 'H': H, 'D': f['D'], 'window': f['win'], 'bubble_depth': bdepth, 'bubble_top': bub_top,
                          'name_box': nbox, 'name_h': nh, 'name_rot': nrot if nbox else None, 'name_where': where if nbox else None, 'header_overlap_proj': header_hidden, 'logo_overlap_proj': occ_frac(logo), 'head': head, 'plinth_line': plinth_line, 'lip': lip_rect_pkg, 'note': f['note'], 'base': base,
                          'display_edge': DISPLAY_EDGE.get(f['model'])}
    print(f['slug'], where if nbox else None, 'hdr', round(header_hidden, 3), 'logo', round(occ_frac(logo), 3), 'D', f['D'], 'win', [round(v, 1) for v in f['win']], 'bubble depth', round(bdepth, 1), 'name', [round(v) for v in nbox] if nbox else None, nh)
json.dump(results, open(VP_SCRATCH + '/fits/v2/gen.json', 'w'), indent=1)

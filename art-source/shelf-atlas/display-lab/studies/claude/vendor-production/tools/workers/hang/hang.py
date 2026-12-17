"""F4: printed carriers

Usage: python tools/workers/hang/hang.py [job-id ...]   (from anywhere inside the repo)
Writes derivatives/flats/hang/<job>/flat.svg, flat.png (3 px/mm), atlas.png/json (1024 sq), flat.json, dimensions.md.

 (hang tags, header cards, swing tags, wrap bands, base labels) for loose and hanging goods."""
import hashlib, io, json, math, os, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import cairosvg
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from helpers import svg_inner, type_bbox, dominant, lum

REPO = Path(subprocess.run(['git', '-C', str(Path(__file__).resolve().parent), 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip())
V = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
VP = REPO / V
FACES = VP / 'derivatives/faces'
OUT = VP / 'derivatives/flats/hang'
KIT = VP / 'derivatives/lettering/kit'
BR = 'claude/vendor-production'
MCOMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
B = 3.0      # bleed
CUT = 'fill:none;stroke:#e4002b;stroke-width:0.35'
CREASE = 'fill:none;stroke:#00a651;stroke-width:0.35;stroke-dasharray:3 1.5'
SAFE = 'fill:none;stroke:#2e3192;stroke-width:0.2;stroke-dasharray:1 1'


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def gitc(p):
    r = subprocess.run(['git', '-C', str(REPO), 'log', '-1', '--format=%H', '--', str(p)], capture_output=True, text=True)
    return r.stdout.strip() or 'uncommitted (working tree on ' + BR + ')'


def f(v):
    return f'{v:.2f}'


# ---------------------------------------------------------------- die shapes (panel-local, y down)
def tag_path(w, h, ch=7.0, side='top'):
    if side == 'top':
        pts = [(ch, 0), (w - ch, 0), (w, ch), (w, h), (0, h), (0, ch)]
    elif side == 'left':
        pts = [(ch, 0), (w, 0), (w, h), (ch, h), (0, h - ch), (0, ch)]
    else:
        pts = [(0, 0), (w, 0), (w, h), (0, h)]
    return pts


def rr_path(w, h, r):
    return f'M{r} 0 H{w - r} A{r} {r} 0 0 1 {w} {r} V{h - r} A{r} {r} 0 0 1 {w - r} {h} H{r} A{r} {r} 0 0 1 0 {h - r} V{r} A{r} {r} 0 0 1 {r} 0 Z'


def poly_d(pts):
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts) + ' Z'


def offset_pts(pts, d):
    """Crude outward offset for convex polygons (bleed)."""
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    out = []
    n = len(pts)
    for i in range(n):
        p0, p1, p2 = pts[i - 1], pts[i], pts[(i + 1) % n]
        def nrm(a, b):
            dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy)
            nx, ny = dy / L, -dx / L
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            if (mx + nx - cx) ** 2 + (my + ny - cy) ** 2 < (mx - cx) ** 2 + (my - cy) ** 2:
                nx, ny = -nx, -ny
            return nx, ny
        n1, n2 = nrm(p0, p1), nrm(p1, p2)
        bx, by = n1[0] + n2[0], n1[1] + n2[1]; L = math.hypot(bx, by)
        k = d / max(0.5, (n1[0] * bx + n1[1] * by) / L)
        out.append((p1[0] + bx / L * k, p1[1] + by / L * k))
    return out


def euro_slot_d(cx, cy, w=32.0, h=7.0, r_bump=4.0):
    r = h / 2
    return (f'M{f(cx - w / 2 + r)} {f(cy - r)} H{f(cx - r_bump)} A{r_bump} {r_bump} 0 0 1 {f(cx + r_bump)} {f(cy - r)} '
            f'H{f(cx + w / 2 - r)} A{r} {r} 0 0 1 {f(cx + w / 2 - r)} {f(cy + r)} H{f(cx - w / 2 + r)} '
            f'A{r} {r} 0 0 1 {f(cx - w / 2 + r)} {f(cy - r)} Z')


# ---------------------------------------------------------------- art helpers
class Art:
    def __init__(self, job):
        self.job = job; self.jd = job.replace('/', '__')
        self.fdir = FACES / self.jd
        self.out = OUT / self.jd
        self.out.mkdir(parents=True, exist_ok=True)
        self.rel = os.path.relpath(self.fdir, self.out)
        self.used = {}
        self.n = 0

    def img(self, name, box, mode='meet'):
        p = self.fdir / name
        im = Image.open(p); iw, ih = im.size
        self.used[name] = p
        bx, by, bw, bh = box
        s = max(bw / iw, bh / ih) if mode == 'slice' else min(bw / iw, bh / ih)
        w, h = iw * s, ih * s
        self.n += 1
        clip = ''
        el = (f'<image href="{self.rel}/{name}" xlink:href="{self.rel}/{name}" x="{f(bx + (bw - w) / 2)}" '
              f'y="{f(by + (bh - h) / 2)}" width="{f(w)}" height="{f(h)}" preserveAspectRatio="none"/>')
        if mode == 'slice':
            cid = f'clip-{self.n}'
            return (f'<clipPath id="{cid}"><rect x="{f(bx)}" y="{f(by)}" width="{f(bw)}" height="{f(bh)}"/></clipPath>'
                    f'<g clip-path="url(#{cid})">{el}</g>'), iw / w
        return el, iw / w

    def type(self, box, vb=None, band=None):
        live, outl = self.fdir / 'type.svg', self.fdir / 'type-outlined.svg'
        self.used['type.svg'] = live
        tbb, ink = type_bbox(outl)
        tbb = vb or tbb
        self.n += 1
        vbx = [tbb[0] - 3, tbb[1] - 3, tbb[2] + 6, tbb[3] + 6]
        _, inner = svg_inner(live, f't{self.n}')
        bx, by, bw, bh = box
        s = min(bw / vbx[2], bh / vbx[3]); w, h = vbx[2] * s, vbx[3] * s
        x, y = bx + (bw - w) / 2, by + (bh - h) / 2
        el = ''
        if band:
            el += f'<rect x="{f(x - 2)}" y="{f(y - 1)}" width="{f(w + 4)}" height="{f(h + 2)}" rx="2" fill="{band}"/>'
        return el + (f'<svg x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" '
                     f'viewBox="{f(vbx[0])} {f(vbx[1])} {f(vbx[2])} {f(vbx[3])}">{inner}</svg>'), ink

    def study(self, cx, y, w):
        self.n += 1
        smv, smi = svg_inner(KIT / 'study-mark-example-live.svg', f'sm{self.n}')
        h = w * smv[3] / smv[2]
        self.used['study-mark'] = KIT / 'study-mark-example-live.svg'
        return (f'<svg x="{f(cx - w / 2)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" '
                f'viewBox="{smv[0]} {smv[1]} {smv[2]} {smv[3]}">{smi}</svg>')


def text(lines, cx, y, size, fill, weight=500, italic=False, lh=1.32, tid=None, anchor='middle'):
    st = ' font-style="italic"' if italic else ''
    idattr = f' id="{tid}"' if tid else ''
    ts = ''.join(f'<tspan x="{f(cx)}" dy="{0 if i == 0 else f(size * lh)}">{l}</tspan>' for i, l in enumerate(lines))
    return (f'<text{idattr} x="{f(cx)}" y="{f(y)}" text-anchor="{anchor}" font-family="Inter, sans-serif" '
            f'font-size="{f(size)}" font-weight="{weight}"{st} fill="{fill}">{ts}</text>')


def wrap(s, n):
    words, lines, cur = s.split(), [], ''
    for w in words:
        if len(cur) + len(w) + 1 > n and cur:
            lines.append(cur); cur = w
        else:
            cur = (cur + ' ' + w).strip()
    lines.append(cur)
    return lines


def ink_for(bg):
    return '#1a1418' if lum(bg) > 0.5 else '#f6f0e4'


# ---------------------------------------------------------------- carriers
def build(c):
    A = Art(c['job'])
    kind = c['kind']; W, H = c['W'], c['H']
    flood = c.get('flood') or dominant(A.fdir / c.get('flood_from', 'face.png'))
    ink = c.get('ink') or ink_for(flood)
    panels = []       # dicts: name, x, y, w, h, rot, die(pts or path d, local), content(svg, upright local)
    holes, creases, notes = [], [], []
    copy = c['copy']
    prov = f"Provisional size {c.get('prov', f'{W:g} × {H:g} mm')}"
    G = 12.0          # gap between printed sides on the flat
    if kind in ('hang tag', 'swing tag'):
        side = c.get('hole_side', 'top')
        die = tag_path(W, H, 7.0, side)
        hz = c.get('hole_zone', 18.0)
        if side == 'top':
            hole = (W / 2, 7.0); slot = (W / 2, 13.0, 10.0, 1.6)
            art_box = (0, hz, W, H - hz - c.get('foot', 2.0))
        else:
            hole = (7.0, H / 2); slot = (13.0, H / 2, 1.6, 10.0)
            art_box = (hz, 0, W - hz, H)
        front = c['front'](A, W, H, art_box, flood, ink)
        back = c['back'](A, W, H, art_box, flood, ink, copy, prov) if 'back' in c else default_back(A, W, H, art_box, flood, ink, copy, prov, c)
        panels = [dict(name='front', x=B, y=B, w=W, h=H, rot=0, die=die, content=front),
                  dict(name='back', x=B + W + G + 2 * B, y=B, w=W, h=H, rot=0, die=[(W - x, y) for x, y in die], content=back)]
        for p in panels:
            hx = hole[0] if p['name'] == 'front' else W - hole[0]
            sx = slot[0] if p['name'] == 'front' else W - slot[0]
            holes.append(('hole', p, hx, hole[1], 2.5))
            holes.append(('slot', p, sx, slot[1], slot[2], slot[3]))
        notes.append(f'{kind}: Ø5 mm punched hole centred {hole[0]:g},{hole[1]:g} mm and a {slot[2]:g} × {slot[3]:g} mm string slot centred {slot[0]:g},{slot[1]:g} mm (front, panel-local); the back is the mirror. Keep {hz:g} mm clear of type on the hole side.')
        vbw, vbh = 2 * W + G + 4 * B, H + 2 * B
    elif kind == 'header card':
        # folded: BACK (upside down) above the fold, FRONT below; euro slot through both layers
        die_full = [(0, 0), (W, 0), (W, 2 * H), (0, 2 * H)]
        front = c['front'](A, W, H, (0, 16, W, H - 18), flood, ink)
        back = default_back(A, W, H, (0, 16, W, H - 18), flood, ink, copy, prov, c, top_clear=16)
        panels = [dict(name='back', x=B, y=B, w=W, h=H, rot=180, die=None, content=back),
                  dict(name='front', x=B, y=B + H, w=W, h=H, rot=0, die=None, content=front)]
        creases.append((B, B + H, B + W, B + H))
        holes.append(('euro', None, B + W / 2, B + H + 9.0))
        holes.append(('euro', None, B + W / 2, B + H - 9.0))
        notes.append(f'header card {W:g} × {2 * H:g} mm flat, folds to {W:g} × {H:g} over the bag top; 32 × 7 mm euro slots 9 mm each side of the fold so they register when folded; staple line 4 mm from the free edges')
        vbw, vbh = W + 2 * B, 2 * H + 2 * B
        die_outline = die_full
    elif kind == 'wrap band':
        Lf = c['front_w']; L = W
        cont = c['front'](A, L, H, Lf, flood, ink, copy, prov)
        panels = [dict(name='wrap', x=B, y=B, w=L, h=H, rot=0, die=[(0, 0), (L, 0), (L, H), (0, H)], content=cont)]
        notes.append(f"wrap band {L:g} × {H:g} mm: {c['circ']:g} mm circumference plus {L - c['circ']:g} mm glue overlap at the right end; FRONT zone {Lf:g} mm centred on the circumference; seam at the back")
        vbw, vbh = L + 2 * B, H + 2 * B
    elif kind == 'base label':
        die = 'rr'
        cont = c['front'](A, W, H, None, flood, ink, copy, prov)
        panels = [dict(name='front', x=B, y=B, w=W, h=H, rot=0, die='rr', content=cont)]
        notes.append(f'base label {W:g} × {H:g} mm, 4 mm corner radius, single-sided self-adhesive; copy and provisional size sit in the lower strip')
        vbw, vbh = W + 2 * B, H + 2 * B
    # -------- svg assembly
    art, cut, safe = [], [], []
    for p in panels:
        x, y, w, h, rot = p['x'], p['y'], p['w'], p['h'], p['rot']
        if p['die'] == 'rr':
            dpath = f'<path transform="translate({f(x)} {f(y)})" d="{rr_path(w, h, 4)}"/>'
            bpath = f'<rect x="{f(x - B)}" y="{f(y - B)}" width="{f(w + 2 * B)}" height="{f(h + 2 * B)}" rx="{4 + B}"/>'
        elif p['die']:
            dpath = f'<path transform="translate({f(x)} {f(y)})" d="{poly_d(p["die"])}"/>'
            bpath = f'<path transform="translate({f(x)} {f(y)})" d="{poly_d(offset_pts(p["die"], B))}"/>'
        else:
            dpath = None
            bpath = f'<rect x="{f(x - B)}" y="{f(y - (B if p["name"] == "back" else 0))}" width="{f(w + 2 * B)}" height="{f(h + B)}"/>'
        tr = f'translate({f(x + w / 2)} {f(y + h / 2)}) rotate({rot}) translate({f(-w / 2)} {f(-h / 2)})'
        cid = f'bleed-{p["name"]}'
        art.append(f'<clipPath id="{cid}">{bpath}</clipPath><g id="art-{p["name"]}" clip-path="url(#{cid})">'
                   f'<rect x="{f(x - B)}" y="{f(y - B)}" width="{f(w + 2 * B)}" height="{f(h + 2 * B)}" fill="{flood}"/>'
                   f'<g transform="{tr}">{p["content"]}</g></g>')
        if dpath:
            cut.append(dpath.replace('<path', f'<path id="cut-{p["name"]}" style="{CUT}"'))
        safe.append(f'<rect x="{f(x + 3)}" y="{f(y + 3)}" width="{f(w - 6)}" height="{f(h - 6)}" style="{SAFE}"/>')
    if kind == 'header card':
        cut.append(f'<path id="cut-card" style="{CUT}" d="{poly_d([(B + a, B + b) for a, b in die_outline])}"/>')
    hole_svg = []
    for hdef in holes:
        if hdef[0] == 'hole':
            _, p, hx, hy, r = hdef
            hole_svg.append(f'<circle cx="{f(p["x"] + hx)}" cy="{f(p["y"] + hy)}" r="{r}" fill="#ffffff" style="{CUT}"/>')
        elif hdef[0] == 'slot':
            _, p, sx, sy, sw, sh = hdef
            hole_svg.append(f'<rect x="{f(p["x"] + sx - sw / 2)}" y="{f(p["y"] + sy - sh / 2)}" width="{sw}" height="{sh}" rx="{min(sw, sh) / 2}" fill="#ffffff" style="{CUT}"/>')
        else:
            _, _, ex, ey = hdef
            rot = f' transform="rotate(180 {f(ex)} {f(ey)})"' if ey < B + H else ''
            hole_svg.append(f'<path d="{euro_slot_d(ex, ey)}"{rot} fill="#ffffff" style="{CUT}"/>')
    crease_svg = [f'<line x1="{f(a)}" y1="{f(b)}" x2="{f(c2)}" y2="{f(d)}" style="{CREASE}"/>' for a, b, c2, d in creases]
    title = f"{c['job']} · {kind} · {prov}"
    head = (f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="{f(vbw)}mm" height="{f(vbh + 10)}mm" '
            f'viewBox="0 0 {f(vbw)} {f(vbh + 10)}">\n<title>{title}</title>\n<rect width="100%" height="100%" fill="#ffffff"/>\n')
    L = lambda n, body, lock=False: (f'<g inkscape:groupmode="layer" inkscape:label="{n}" id="layer-{n}"'
                                     + (' sodipodi:insensitive="true"' if lock else '') + f'>\n{body}\n</g>\n')
    info = text([title], 2, vbh + 6, 2.6, '#555555', 400, anchor='start')
    body = (L('art', '\n'.join(art)) + L('safe', '\n'.join(safe)) + L('crease', '\n'.join(crease_svg))
            + L('cut', '\n'.join(cut + hole_svg)) + L('info', info))
    body = body.replace(' sodipodi:insensitive="true"', '')
    svg = head + body + '</svg>\n'
    (A.out / 'flat.svg').write_text(svg)
    cairosvg.svg2png(url=str(A.out / 'flat.svg'), write_to=str(A.out / 'flat.png'),
                     output_width=int(round(vbw * 3)), output_height=int(round((vbh + 10) * 3)), unsafe=True)
    # -------- atlas: each printed face upright, die alpha, same px/mm, packed into 1024²
    faces = []
    for p in panels:
        w, h = p['w'], p['h']
        dshape = p['die'] if p['die'] not in (None, 'rr') else None
        clip = (f'<path d="{poly_d(dshape)}"/>' if dshape else
                (f'<path d="{rr_path(w, h, 4)}"/>' if p['die'] == 'rr' else f'<rect width="{w}" height="{h}"/>'))
        hs = ''
        for hdef in holes:
            if hdef[0] == 'hole' and hdef[1] is p:
                hs += f'<circle cx="{f(hdef[2])}" cy="{f(hdef[3])}" r="{hdef[4]}" fill="#000"/>'
            if hdef[0] == 'slot' and hdef[1] is p:
                _, _, sx, sy, sw, sh = hdef
                hs += f'<rect x="{f(sx - sw / 2)}" y="{f(sy - sh / 2)}" width="{sw}" height="{sh}" fill="#000"/>'
            if hdef[0] == 'euro':
                ey = 9.0 if p['name'] == 'front' else 9.0
                hs += f'<path d="{euro_slot_d(w / 2, ey)}" fill="#000"/>'
        faces.append((p, clip, hs))
    pad = 8
    if kind == 'wrap band':
        k = (1024 - 2 * pad) / faces[0][0]['w']
    elif len(faces) == 2:
        k = min((1024 - 3 * pad) / (faces[0][0]['w'] + faces[1][0]['w']), (1024 - 2 * pad) / max(fc[0]['h'] for fc in faces))
    else:
        k = min((1024 - 2 * pad) / faces[0][0]['w'], (1024 - 2 * pad) / faces[0][0]['h'])
    atlas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    uv = {}
    xcur = pad
    for p, clip, hs in faces:
        w, h = p['w'], p['h']
        msk = f'<clipPath id="m">{clip}</clipPath>'
        sv = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {f(w)} {f(h)}" '
              f'width="{f(w)}" height="{f(h)}"><defs>{msk}</defs><g clip-path="url(#m)"><rect width="{f(w)}" height="{f(h)}" fill="{flood}"/>'
              f'{p["content"]}</g></svg>')
        tmp = A.out / '_face.svg'; tmp.write_text(sv)
        pw, ph = max(1, int(round(w * k))), max(1, int(round(h * k)))
        png = cairosvg.svg2png(url=str(tmp), output_width=pw, output_height=ph, unsafe=True); tmp.unlink()
        im = Image.open(io.BytesIO(png)).convert('RGBA')
        al = im.getchannel('A'); dr = ImageDraw.Draw(al); sx, sy = pw / w, ph / h
        for hdef in holes:
            if hdef[0] == 'hole' and hdef[1] is p:
                _, _, hx, hy, r = hdef
                dr.ellipse([(hx - r) * sx, (hy - r) * sy, (hx + r) * sx, (hy + r) * sy], fill=0)
            elif hdef[0] == 'slot' and hdef[1] is p:
                _, _, qx, qy, qw, qh = hdef
                dr.rounded_rectangle([(qx - qw / 2) * sx, (qy - qh / 2) * sy, (qx + qw / 2) * sx, (qy + qh / 2) * sy], radius=min(qw, qh) / 2 * sx, fill=0)
            elif hdef[0] == 'euro':
                dr.rounded_rectangle([(w / 2 - 16) * sx, (9 - 3.5) * sy, (w / 2 + 16) * sx, (9 + 3.5) * sy], radius=3.5 * sx, fill=0)
                dr.ellipse([(w / 2 - 4) * sx, (9 - 3.5 - 4) * sy, (w / 2 + 4) * sx, (9 - 3.5 + 4) * sy], fill=0)
        im.putalpha(al)
        y0 = pad
        atlas.alpha_composite(im, (xcur, y0))
        uv[p['name']] = {'rect_px': [xcur, y0, pw, ph], 'size_mm': [w, h],
                         'uv': [round(xcur / 1024, 5), round(y0 / 1024, 5), round((xcur + pw) / 1024, 5), round((y0 + ph) / 1024, 5)],
                         'uv_gl': [round(xcur / 1024, 5), round(1 - (y0 + ph) / 1024, 5), round((xcur + pw) / 1024, 5), round(1 - y0 / 1024, 5)]}
        xcur += pw + pad
    atlas.save(A.out / 'atlas.png', optimize=True)
    (A.out / 'atlas.json').write_text(json.dumps({'job_id': c['job'], 'size': [1024, 1024], 'px_per_mm': round(k, 4),
        'faces': uv, 'alpha': 'die outline, holes and slots are alpha 0', 'uv_note': 'uv: v down (glTF / three.js flipY=false); uv_gl: v up',
        'source': V + f'derivatives/flats/hang/{A.jd}/flat.svg'}, indent=1) + '\n')
    # -------- provenance
    fj = json.load(open(A.fdir / 'face.json'))
    rec = {'job_id': c['job'], 'status': 'ready', 'worker': 'F4', 'carrier': kind, 'carrier_reason': c['why'],
           'package_format_spec': c.get('spec'), 'carrier_mm': {'W': W, 'H': H, **({'circumference': c['circ']} if 'circ' in c else {})},
           'provisional_size': True, 'holes': notes, 'flood_colour': flood,
           'back_copy': {'text': copy, 'words': len(copy.split()), 'source': c['copy_src'], 'claims': 'none (no material, safety or care claims)'},
           'sources': {str((p).relative_to(REPO)): {'branch': BR, 'commit': gitc(p), 'sha256': sha(p)} for p in A.used.values()},
           'master': {'path': fj.get('master'), 'branch': 'codex/vendor-production', 'commit': MCOMMIT, 'sha256': fj.get('master_sha256')},
           'held_from_runtime': c.get('held', []),
           'outputs': ['flat.svg', 'flat.png (3 px/mm)', 'atlas.png (1024²)', 'atlas.json', 'flat.json', 'dimensions.md'],
           'tool': {'script': V + 'tools/workers/hang/hang.py', 'config': V + 'tools/workers/hang/cfg_hang.py', 'helpers': V + 'tools/workers/hang/helpers.py', 'branch': BR,
                    'run': 'python ' + V + 'tools/workers/hang/hang.py [job ...]  (Pillow, numpy, OpenCV, cairosvg, fontTools)',
                    'renderer': 'cairosvg'}, 'notes': c.get('notes', '')}
    s = json.dumps(rec, indent=1, ensure_ascii=False)
    assert '/tmp' not in s
    (A.out / 'flat.json').write_text(s + '\n')
    md = [f"# {c['job']} · {kind}", '', f"Provisional carrier for a {c.get('spec')} item. {c['why']}", '',
          '| Item | mm |', '|---|---|', f'| Printed face | {W:g} × {H:g} |']
    if 'circ' in c:
        md.append(f"| Band circumference / overlap | {c['circ']:g} / {W - c['circ']:g} |")
    md.append(f'| Bleed | {B:g} all round |')
    md += ['', *[f'- {n}' for n in notes], f'- Flat sheet: {vbw:g} × {vbh:g} mm (art drawn to bleed; cut red, crease dashed green, safe dashed blue).',
           f'- Back copy: “{copy}”', f'- Sizes are provisional; Astra owns the final numbers.']
    (A.out / 'dimensions.md').write_text('\n'.join(md) + '\n')
    return A.out


def default_back(A, W, H, box, flood, ink, copy, prov, c, top_clear=None):
    bx, by, bw, bh = box
    if top_clear is None:
        top_clear = by
    out = []
    side = c.get('hole_side', 'top')
    x0 = by if side == 'left' and c['kind'] != 'header card' else 0
    ww = W - x0
    y = top_clear + 1
    if c.get('back_mark'):
        mh = c.get('back_mark_h', 0.3 * H)
        el, _ = A.img(c['back_mark'], (x0 + 4, y, ww - 8, mh), 'meet'); out.append(el); y += mh + 2
    th = c.get('back_type_h', 0.16 * H)
    el, tink = A.type((x0 + 4, y, ww - 8, th), vb=c.get('type_vb'), band=c.get('band')); out.append(el); y += th + 3
    fs = c.get('copy_size', max(2.4, min(3.4, ww * 0.05)))
    lines = wrap(copy, int((ww - 8) / (fs * 0.55)))
    out.append(text(lines, x0 + ww / 2, y + fs, fs, ink, 500, True, tid='copy'))
    out.append(text([prov], x0 + ww / 2, H - 13.5, 2.1, ink, 600))
    out.append(A.study(x0 + ww / 2, H - 11.5, min(ww - 10, 44)))
    return ''.join(out)


if __name__ == '__main__':
    import cfg_hang
    sel = sys.argv[1:]
    for c in cfg_hang.CFG:
        if sel and c['job'] not in sel:
            continue
        print(build(c))

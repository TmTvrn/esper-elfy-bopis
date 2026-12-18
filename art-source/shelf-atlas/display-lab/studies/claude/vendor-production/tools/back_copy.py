#!/usr/bin/env python3
"""Apply the packaging-copy rules to finished flats, editing each flat.svg in place.

Usage
  back_copy.py JOB_DIR [JOB_DIR ...] --deck COPY.tsv [--render] [--report out.json]
  back_copy.py --all --deck derivatives/flats/jobs/_copy.tsv --render

  JOB_DIR   derivatives/flats/jobs/<job>/ holding flat.svg, flat.json and the dieline
            (dieline.json, flat-dieline.json, or the dict inlined as flat.json["dieline"]).
  --deck    TSV with columns job_id, blurb, source (the copy deck). Jobs missing from the
            deck keep a visible {{BLURB}} placeholder and are reported.
  --render  re-render flat.png (1 px/mm) and atlas.png/.json (tools/flat_to_texture.py) for
            each changed job. cairosvg reads a scratch copy with absolute image paths and
            unsafe=True; the committed SVG keeps its relative links.

Rules (Astra, issue #1):
  1. Back copy: the {{BLURB}} filler becomes short in-world copy from the deck. Back art may
     share the silhouette of the front blister, so on blister cards the area behind the
     bubble (dieline guide "bubble_through_back") is kept free of text.
  2. Text stays off seams, punched holes and clear plastic: dieline windows, bubbles and
     their heat-seal flange, hang slots and holes, glue flaps and pouch seals. Front text
     that touches one of these is moved clear (vertically, inside the panel).
  3. Carton side text moves onto one uninterrupted opaque spine: the RIGHT side panel
     (creased to FRONT and BACK on both edges; LEFT carries the glue seam). LEFT keeps its
     flood only. Wrap labels: the BACK halves carry the seam, so copy goes on RIGHT and the
     lettering on LEFT.
  4. Provisional size: a small "Provisional size W×H×D game mm" line on the BOTTOM panel
     (cartons, pouch gusset); on blister cards and labels, which have no bottom panel, it
     sits at the foot of the copy panel.

What it edits: inside the art layer, every non-front panel group (id art-<panel>[-n]) loses
its lettering (<text>, nested <svg>, <use>) but keeps floods and images. New copy is added
as editable groups id="copy-<panel>" (live <text> and the inline brand type.svg) at the end
of the art layer, so cut, crease and the other dieline layers stay on top.
Needs Python 3 (stdlib); --render also needs Pillow, numpy and cairosvg.
"""
import argparse, copy as _copy, csv, glob, hashlib, io, json, math, os, re, subprocess, sys, textwrap
import xml.etree.ElementTree as ET

SVG = 'http://www.w3.org/2000/svg'
XL = 'http://www.w3.org/1999/xlink'
NS = {'': SVG, 'xlink': XL, 'inkscape': 'http://www.inkscape.org/namespaces/inkscape',
      'sodipodi': 'http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd'}
for k, v in NS.items():
    ET.register_namespace(k, v)
T = lambda t: f'{{{SVG}}}{t}'
HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(VP, *['..'] * 5))
FACES = os.path.join(VP, 'derivatives', 'faces')
STUDY = os.path.join(VP, 'derivatives', 'lettering', 'kit', 'study-mark-example-live.svg')
LETTERING = {'text', 'svg', 'use'}


# ------------------------------------------------------------------ geometry
def mat_mul(a, b):
    return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3],
            a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]


def parse_transform(s):
    m = [1, 0, 0, 1, 0, 0]
    for op, args in re.findall(r'(\w+)\s*\(([^)]*)\)', s or ''):
        v = [float(x) for x in re.split(r'[\s,]+', args.strip()) if x]
        if op == 'translate':
            t = [1, 0, 0, 1, v[0], v[1] if len(v) > 1 else 0]
        elif op == 'scale':
            t = [v[0], 0, 0, v[1] if len(v) > 1 else v[0], 0, 0]
        elif op == 'rotate':
            a = math.radians(v[0]); c, s_ = math.cos(a), math.sin(a)
            t = [c, s_, -s_, c, 0, 0]
            if len(v) == 3:
                t = mat_mul(mat_mul([1, 0, 0, 1, v[1], v[2]], t), [1, 0, 0, 1, -v[1], -v[2]])
        elif op == 'matrix':
            t = v
        else:
            continue
        m = mat_mul(m, t)
    return m


def apply(m, x, y):
    return m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]


def bbox_pts(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return [min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)]


def inter(a, b, pad=0.0):
    return not (a[0] + a[2] + pad <= b[0] or b[0] + b[2] + pad <= a[0] or a[1] + a[3] + pad <= b[1] or b[1] + b[3] + pad <= a[1])


def fnum(e, k, d=0.0):
    v = e.get(k)
    try:
        return float(re.sub(r'[a-z%]+$', '', v)) if v is not None else d
    except ValueError:
        return d


def local_bbox(e):
    """Approximate bbox of a lettering/image element in its own user space."""
    tag = e.tag.split('}')[-1]
    if tag in ('svg', 'use', 'image', 'rect'):
        x, y, w, h = fnum(e, 'x'), fnum(e, 'y'), fnum(e, 'width'), fnum(e, 'height')
        if w and h:
            return [x, y, w, h]
        return None
    if tag == 'text':
        txt = ''.join(e.itertext()) or ' '
        fs = fnum(e, 'font-size', 0) or float((re.search(r'font-size:\s*([\d.]+)', e.get('style', '')) or [0, 10])[1])
        w = 0.56 * fs * max(len(l) for l in txt.split('\n'))
        x, y = fnum(e, 'x'), fnum(e, 'y')
        anc = e.get('text-anchor') or (re.search(r'text-anchor:\s*(\w+)', e.get('style', '')) or [0, 'start'])[1]
        x0 = x - w / 2 if anc == 'middle' else (x - w if anc == 'end' else x)
        return [x0, y - 0.8 * fs, w, fs]
    return None


# ------------------------------------------------------------------ job data
def load_job(jd, stem='flat'):
    fj = json.load(open(os.path.join(jd, f'{stem}.json')))
    for n in ((f'{stem}-dieline.json',) if stem != 'flat' else ('dieline.json', 'flat-dieline.json')):
        if os.path.exists(os.path.join(jd, n)):
            return fj, json.load(open(os.path.join(jd, n))), os.path.join(jd, n)
    if isinstance(fj.get('dieline'), dict):
        return fj, fj['dieline'], None
    raise SystemExit(f'{jd}: no dieline found')


def package_mm(fj, dl):
    for k in ('package_mm_WxHxD', 'package_mm'):
        v = fj.get(k)
        if isinstance(v, str) and 'x' in v:
            return [float(x) for x in v.replace('×', 'x').split('x')[:3]]
        if isinstance(v, list) and len(v) >= 3:
            return [float(x) for x in v[:3]]
    p = dl.get('params', {})
    return [p.get('W') or p.get('circumference'), p.get('H'), p.get('D') or p.get('dia') or 0]


def hexrgb(c):
    c = (c or '#808080').strip()
    if c.startswith('rgb'):
        return [int(float(v)) for v in re.findall(r'[\d.]+', c)[:3]]
    c = c.lstrip('#')
    if len(c) == 3:
        c = ''.join(ch * 2 for ch in c)
    try:
        return [int(c[i:i + 2], 16) for i in (0, 2, 4)]
    except ValueError:
        return [128, 128, 128]


def lum(rgb):
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]


def flood_of(group, fallback):
    for e in group.iter():
        if e.tag in (T('rect'), T('polygon'), T('path')) and e.get('fill', '').startswith('#'):
            return e.get('fill')
    return fallback


_n = [0]


def inline_svg(path, x, y, w, h, rot=0):
    """Editable nested <svg> (meet) with ids prefixed per instance; returns an Element."""
    _n[0] += 1
    p = f'bc{_n[0]}-'
    s = open(path).read()
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'<metadata>.*?</metadata>', '', s, flags=re.S)
    s = re.sub(r'\bid="([^"]+)"', lambda m: f'id="{p}{m.group(1)}"', s)
    s = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{p}{m.group(1)}"', s)
    s = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{p}{m.group(1)})', s)
    root = ET.fromstring(s)
    root.attrib.pop('width', None); root.attrib.pop('height', None)
    root.set('viewBox', ' '.join(f'{v:.2f}' for v in tight_viewbox(path)))
    root.set('x', f'{x:.2f}'); root.set('y', f'{y:.2f}'); root.set('width', f'{w:.2f}'); root.set('height', f'{h:.2f}')
    root.set('preserveAspectRatio', 'xMidYMid meet')
    root.set('data-source', os.path.relpath(path, VP))
    if rot:
        g = ET.Element(T('g'), {'transform': f'rotate({rot} {x + w / 2:.2f} {y + h / 2:.2f})'})
        g.append(root)
        return g
    return root


_TIGHT = {}


def tight_viewbox(path):
    """The viewBox trimmed to the inked area (renders once with cairosvg; falls back to the file's own)."""
    if path in _TIGHT:
        return _TIGHT[path]
    vb = [float(v) for v in re.split(r'[\s,]+', re.search(r'viewBox="([^"]+)"', open(path).read()).group(1).strip())]
    try:
        import cairosvg, numpy as np
        from PIL import Image
        k = 1200 / max(vb[2], vb[3])
        png = cairosvg.svg2png(url=path, output_width=round(vb[2] * k), output_height=round(vb[3] * k))
        a = np.asarray(Image.open(io.BytesIO(png)).convert('RGBA'))[..., 3]
        ys, xs = np.nonzero(a > 8)
        if len(xs):
            pad = 0.02 * max(xs.max() - xs.min(), ys.max() - ys.min())
            x0, x1 = (xs.min() - pad) / k + vb[0], (xs.max() + 1 + pad) / k + vb[0]
            y0, y1 = (ys.min() - pad) / k + vb[1], (ys.max() + 1 + pad) / k + vb[1]
            vb = [x0, y0, x1 - x0, y1 - y0]
    except Exception:
        pass
    _TIGHT[path] = vb
    return vb


def svg_aspect(path):
    vb = tight_viewbox(path)
    return vb[2] / vb[3]


def text_el(lines, x, y, fs, fill, weight=500, anchor='middle', cls='copy', lh=1.25, family='Inter, sans-serif'):
    t = ET.Element(T('text'), {'x': f'{x:.2f}', 'y': f'{y:.2f}', 'text-anchor': anchor, 'font-family': family,
                               'font-size': f'{fs:.2f}', 'font-weight': str(weight), 'fill': fill, 'class': cls})
    for i, l in enumerate(lines):
        ts = ET.SubElement(t, T('tspan'), {'x': f'{x:.2f}', 'dy': '0' if i == 0 else f'{fs * lh:.2f}'})
        ts.text = l
    return t


# ------------------------------------------------------------------ core
def process(jd, blurb, render=False, stem='flat'):
    fj, dl, dlpath = load_job(jd, stem)
    job = fj['job_id']
    path = os.path.join(jd, f'{stem}.svg')
    raw = open(path).read()
    tree = ET.ElementTree(ET.fromstring(raw))
    root = tree.getroot()
    art = next((g for g in root.iter(T('g')) if g.get('id') == 'layer-art'), None)
    if art is None:
        raise SystemExit(f'{jd}: no art layer')
    template = dl['template']
    panels = {p['name']: p for p in dl['panels']}
    W, H, D = package_mm(fj, dl)
    type_svg = os.path.join(FACES, job.replace('/', '__'), 'type.svg')
    type_svg = type_svg if os.path.exists(type_svg) else None
    report = {'job_id': job, 'template': template, 'removed': 0, 'moved_front': [], 'panels': {}}

    # obstacles in flat coordinates
    obst = []   # (kind, bbox)
    for w in dl.get('windows', []):
        if w.get('bbox'):
            obst.append(('window' if w.get('shape') != 'bubble' else 'bubble', w['bbox']))
    for h in dl.get('hang', []):
        if h.get('bbox'):
            obst.append(('hang', h['bbox']))
    for g in dl.get('glue', []):
        if g.get('bbox'):
            obst.append(('seam/glue', g['bbox']))
    for g in dl.get('guides', []):
        if g.get('name') in ('bubble_through_back', 'formed_bubble_plan') and g.get('bbox'):
            obst.append(('bubble', g['bbox']))

    # walk the art layer with CTMs
    parent = {}
    ctm = {}

    # idempotent: drop copy groups from an earlier run
    for e in list(art):
        if e.get('id', '').startswith('copy-'):
            art.remove(e)

    def walk(e, m, inside=False):
        if not inside:
            ctm[e] = m
        for c in list(e):
            parent[c] = e
            mm = mat_mul(m, parse_transform(c.get('transform')))
            # a nested <svg> is a viewport: its own x, y, width, height give the bbox
            walk(c, mm, inside or (e.tag == T('svg') and e is not root))
    walk(art, [1, 0, 0, 1, 0, 0])

    groups = {}
    for e in art.iter(T('g')):
        m = re.match(r'^art-([a-z_]+?)(?:-\d+)?$', e.get('id', ''))
        if m and m.group(1) in panels:
            groups.setdefault(m.group(1), []).append(e)
    global_flood = next((e.get('fill') for e in art.iter() if e.get('fill', '').startswith('#') and
                         e.tag in (T('polygon'), T('rect'))), fj.get('dominant_colour') or '#808080')

    # 1. strip lettering from every non-front panel; record kept images
    kept_images = {}
    for name, gs in groups.items():
        if panels[name].get('face') == 'front' or name == 'front':
            continue
        for g in gs:
            for e in list(g.iter()):
                if e is g:
                    continue
                if e.tag.split('}')[-1] in LETTERING and e in parent:
                    par = parent[e]
                    if e in list(par):
                        par.remove(e); report['removed'] += 1
            # prune empty groups
            changed = True
            while changed:
                changed = False
                for e in list(g.iter(T('g'))):
                    if e is not g and len(e) == 0 and e in parent and e in list(parent[e]):
                        parent[e].remove(e); changed = True
            for im in g.iter(T('image')):
                lb = local_bbox(im)
                if lb:
                    pts = [apply(ctm.get(im, ctm[g]), lb[0] + dx, lb[1] + dy) for dx in (0, lb[2]) for dy in (0, lb[3])]
                    kept_images.setdefault(name, []).append(bbox_pts(pts))

    in_panel = set()
    for gs in groups.values():
        for g in gs:
            in_panel.update(g.iter())
    for im in art.iter(T('image')):
        if im in in_panel:
            continue
        lb = local_bbox(im)
        if lb:
            m = ctm.get(im, [1, 0, 0, 1, 0, 0])
            bb = bbox_pts([apply(m, lb[0] + dx, lb[1] + dy) for dx in (0, lb[2]) for dy in (0, lb[3])])
            for name, p in panels.items():
                if p.get('face') != 'front' and inter(bb, p['rect']):
                    kept_images.setdefault(name, []).append(bb)

    # 2. front: move lettering clear of windows, bubbles, holes and seams
    front = panels.get('front')
    for g in groups.get('front', []):
        for e in list(g.iter()):
            if e.tag.split('}')[-1] not in LETTERING or e is g:
                continue
            if any(a is not g and a.tag == T('svg') for a in _ancestors(e, parent, g)):
                continue   # inside a nested lettering svg: handled with its viewport
            lb = local_bbox(e)
            if not lb:
                continue
            m = ctm.get(e, ctm[g])
            bb = bbox_pts([apply(m, lb[0] + dx, lb[1] + dy) for dx in (0, lb[2]) for dy in (0, lb[3])])
            hits = [o for o in obst if inter(bb, o[1], 1.0)]
            if not hits:
                continue
            fr = front['safe_rect']
            ob = bbox_pts([(o[1][0], o[1][1]) for o in hits] + [(o[1][0] + o[1][2], o[1][1] + o[1][3]) for o in hits])
            up = ob[1] - 2 - (bb[1] + bb[3])          # shift to sit above
            down = ob[1] + ob[3] + 2 - bb[1]          # shift to sit below
            can_up = bb[1] + up >= fr[1]
            can_down = bb[1] + bb[3] + down <= fr[1] + fr[3]
            dy = up if (can_up and (abs(up) <= abs(down) or not can_down)) else (down if can_down else up)
            # convert the flat-space shift to the element's parent space
            pm = ctm.get(parent[e], [1, 0, 0, 1, 0, 0])
            det = pm[0] * pm[3] - pm[1] * pm[2] or 1
            lx, ly = (pm[3] * 0 - pm[2] * dy) / det, (-pm[1] * 0 + pm[0] * dy) / det
            wrap = ET.Element(T('g'), {'transform': f'translate({lx:.2f} {ly:.2f})', 'data-moved': 'back_copy: clear of ' + ','.join(sorted({o[0] for o in hits}))})
            par = parent[e]; i = list(par).index(e); par.remove(e); wrap.append(e); par.insert(i, wrap)
            report['moved_front'].append({'element': e.tag.split('}')[-1], 'dy_mm': round(dy, 2), 'clear_of': sorted({o[0] for o in hits})})

    # 3. add copy per panel
    def ink_for(name):
        fl = flood_of(groups[name][0], global_flood) if name in groups else global_flood
        return ('#1b1b1b' if lum(hexrgb(fl)) > 140 else '#f6f1e4'), fl

    prov = f'Provisional size {W:g}×{H:g}×{D:g} game mm'
    names = set(panels)
    if template == 'carton':
        spine = 'right'
        plan = {spine: 'spine', 'top': 'top', 'bottom': 'bottom', 'back': 'back'}
    elif template == 'blister':
        plan = {'back': 'back+prov'}
    elif template == 'pouch':
        plan = {'back': 'back', 'bottom': 'gusset'}
    elif template == 'label':
        cands = [n for n in ('right', 'back_b', 'left', 'back_a') if n in names]
        widths = {n: _column(panels[n], obst, kept_images.get(n, []))[1] for n in cands}
        wmax = max(widths.values())
        copyp = next(n for n in cands if widths[n] >= 0.85 * wmax)   # widest clear column, RIGHT first
        rest = [n for n in ('left', 'right') if n in names and n != copyp]
        plan = {copyp: 'back+prov'}
        if rest:
            plan[max(rest, key=lambda n: widths[n])] = 'spine'
        if 'top' in names:
            plan['top'] = 'top'
    else:   # sleeve
        plan = {'right': 'spine', 'back': 'back+prov'}
    plan = {k: v for k, v in plan.items() if k in names}

    for name, role in plan.items():
        p = panels[name]
        r = p['rot'] % 360
        x, y, w, h = p['rect']
        sx, sy, sw, sh = p['safe_rect']
        cx, cy = x + w / 2, y + h / 2
        uw, uh, usw, ush = (w, h, sw, sh) if r % 180 == 0 else (h, w, sh, sw)
        ink, flood = ink_for(name)
        g = ET.Element(T('g'), {'id': f'copy-{name}', 'transform': f'translate({cx:.2f} {cy:.2f}) rotate({r})',
                                'data-role': f'back_copy {role}'})
        inv = lambda X, Y: _to_upright(X, Y, cx, cy, r)
        avoid = []
        for kind, ob in obst:
            if inter(ob, p['rect']):
                pts = [inv(ob[0] + dx, ob[1] + dy) for dx in (0, ob[2]) for dy in (0, ob[3])]
                avoid.append((kind, bbox_pts(pts)))
        for ib in kept_images.get(name, []):
            pts = [inv(ib[0] + dx, ib[1] + dy) for dx in (0, ib[2]) for dy in (0, ib[3])]
            avoid.append(('image', bbox_pts(pts)))
        has_image = any(k == 'image' for k, _ in avoid)
        top, bot = -ush / 2, ush / 2
        xl, xr = _xgap(-usw / 2, usw / 2, top, bot, [a[1] for a in avoid])
        if xr - xl < 0.35 * usw:   # a large kept image: use the strips above and below it instead
            xl, xr = _xgap(-usw / 2, usw / 2, top, bot, [a[1] for a in avoid if a[0] != 'image'])
        xc = (xl + xr) / 2
        if xr - xl < usw * 0.98:
            usw = xr - xl
        free = _free(top, bot, xl, xr, [a[1] for a in avoid])
        placed = []

        def take(hneed, where='top'):
            """Reserve hneed mm in a free interval (from the top or the bottom)."""
            order = free if where == 'top' else list(reversed(free))
            for i, (a, b) in enumerate(order):
                if b - a >= hneed:
                    if where == 'top':
                        y0 = a; order[i] = (a + hneed, b)
                    else:
                        y0 = b - hneed; order[i] = (a, b - hneed)
                    free[:] = order if where == 'top' else list(reversed(order))
                    return y0
            return None

        if role == 'spine' and type_svg:
            ta = svg_aspect(type_svg)
            a0, a1 = max(free, key=lambda ab: ab[1] - ab[0])   # largest clear stretch (whole panel if no art)
            fh = a1 - a0; yc = (a0 + a1) / 2
            if fh < 0.15 * ush:
                placed.append('no room beside the spine art')
            elif fh > 1.6 * usw and ta > 1.5:   # tall spine, wide lettering: read bottom to top
                tw = min(fh * 0.8, usw * 0.8 * ta); th = tw / ta
                g.append(inline_svg(type_svg, -tw / 2, yc - th / 2, tw, th, rot=-90)); placed.append('lettering (rotated)')
            else:
                tw = min(usw * 0.85, fh * 0.6 * ta); th = tw / ta
                g.append(inline_svg(type_svg, -tw / 2, yc - th / 2, tw, th)); placed.append('lettering')
        if role == 'top' and type_svg and not has_image:
            ta = svg_aspect(type_svg)
            tw = min(usw * 0.8, ush * 0.7 * ta); th = tw / ta
            g.append(inline_svg(type_svg, -tw / 2, -th / 2, tw, th)); placed.append('lettering')
        if role in ('bottom', 'gusset'):
            pfs = max(2.2, min(usw / 45, ush / 14, 6))
            if role == 'gusset':   # keep off the centre crease: lower half, upright
                g.append(text_el([prov], 0, ush / 4 + pfs / 3, pfs, ink, 500, cls='provisional-size'))
            else:
                if type_svg and ush > 25:
                    ta = svg_aspect(type_svg)
                    tw = min(usw * 0.7, ush * 0.55 * ta); th = tw / ta
                    g.append(inline_svg(type_svg, -tw / 2, -ush / 2 + (ush * 0.62 - th) / 2, tw, th)); placed.append('lettering')
                g.append(text_el([prov], 0, ush / 2 - pfs * 1.2, pfs, ink, 500, cls='provisional-size'))
            placed.append('provisional size')
        if role.startswith('back'):
            ma = svg_aspect(STUDY)
            mw = min(usw * 0.55, ush * 0.085 * ma); mh = mw / ma
            pfs = max(2.2, min(usw / 45, ush / 40, 8))
            need_prov = role == 'back+prov'
            ybot = take(mh + (pfs * 1.6 if need_prov else 0) + 1, 'bottom')
            if ybot is not None:
                g.append(inline_svg(STUDY, -mw / 2, ybot, mw, mh)); placed.append('study mark')
                if need_prov:
                    g.append(text_el([prov], 0, ybot + mh + pfs * 1.25, pfs, ink, 500, cls='provisional-size')); placed.append('provisional size')
            if type_svg:
                ta = svg_aspect(type_svg)
                tw = min(usw * 0.7, ush * (0.24 if ta > 2 else 0.3) * ta); th = tw / ta
                first = free[0] if free else (top, top)
                if first[1] - first[0] >= 0.45 * (th + 0.03 * ush) and first[1] - first[0] < th + 0.03 * ush:
                    k = (first[1] - first[0]) / (th + 0.03 * ush); tw, th = tw * k, th * k
                yt = take(th + 0.03 * ush, 'top')
                if yt is not None:
                    g.append(inline_svg(type_svg, -tw / 2, yt + 0.015 * ush, tw, th)); placed.append('lettering')
            fs = max(2.4, min(usw / 26, ush / 14, 30))
            text = blurb or '{{BLURB}}'
            for _ in range(6):
                cpl = max(10, int(usw * 0.86 / (0.52 * fs)))
                lines = textwrap.wrap(text, cpl)
                need = fs * (1.25 * (len(lines) - 1) + 1.1)
                if any(b - a >= need + 2 for a, b in free):
                    break
                fs *= 0.85
            best = max(free, key=lambda ab: ab[1] - ab[0])
            yb = best[0] + max(0.0, (best[1] - best[0] - need) / 2) + fs * 0.85
            g.append(text_el(lines, 0, yb, fs, ink, 500, cls='blurb')); placed.append('blurb')
        if abs(xc) > 0.01:
            inner = ET.SubElement(g, T('g'), {'transform': f'translate({xc:.2f} 0)'})
            for c in list(g):
                if c is not inner:
                    g.remove(c); inner.append(c)
        report['panels'][name] = {'role': role, 'placed': placed, 'avoided': sorted({k for k, _ in avoid}),
                                  'column_mm': round(usw, 1)}
        art.append(g)

    out = ET.tostring(root, encoding='unicode')
    if raw.lstrip().startswith('<?xml'):
        out = '<?xml version="1.0" encoding="UTF-8"?>\n' + out
    open(path, 'w').write(out)
    # provenance
    fj['copy'] = {'blurb': blurb, 'rules': 'Astra packaging copy ruling (issue #1): back copy, text off seams/holes/clear plastic, carton side text on the RIGHT spine, provisional size line',
                  'tool': 'tools/back_copy.py', 'provisional_size': prov, 'report': report}
    if render:
        fj.update(render_job(jd, fj, dl, dlpath, stem))
    json.dump(fj, open(os.path.join(jd, f'{stem}.json'), 'w'), indent=1, ensure_ascii=False)
    return report


def _ancestors(e, parent, stop):
    out = []
    while e in parent and e is not stop:
        e = parent[e]; out.append(e)
    return out


def _to_upright(X, Y, cx, cy, r):
    dx, dy = X - cx, Y - cy
    a = math.radians(-r)
    return dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)


def _xgap(left, right, top, bot, boxes, tall=0.6):
    """Widest horizontal span not blocked by boxes covering > tall of the panel height."""
    H = bot - top
    cuts = sorted((max(left, b[0] - 1.5), min(right, b[0] + b[2] + 1.5)) for b in boxes
                  if b[0] < right and b[0] + b[2] > left and min(bot, b[1] + b[3]) - max(top, b[1]) > tall * H)
    gaps, x = [], left
    for a, b in cuts:
        if a > x:
            gaps.append((x, a))
        x = max(x, b)
    if right > x:
        gaps.append((x, right))
    return max(gaps, key=lambda g: g[1] - g[0]) if gaps else (left, left)


def _column(p, obst, images):
    """(span, width) of the clear column of a panel, in flat x (unrotated panels)."""
    x, y, w, h = p['rect']
    boxes = [o[1] for o in obst if inter(o[1], p['rect'])] + list(images)
    a, b = _xgap(x, x + w, y, y + h, boxes)
    return (a, b), b - a


def _free(top, bot, left, right, boxes):
    """Vertical free intervals of the column [left, right] between top and bot."""
    cuts = sorted((max(top, b[1] - 1.5), min(bot, b[1] + b[3] + 1.5)) for b in boxes
                  if b[0] < right and b[0] + b[2] > left and b[1] < bot and b[1] + b[3] > top)
    free, y = [], top
    for a, b in cuts:
        if a > y:
            free.append((y, a))
        y = max(y, b)
    if bot > y:
        free.append((y, bot))
    return free or [(top, bot)]


# ------------------------------------------------------------------ rendering
def render_job(jd, fj, dl, dlpath, stem='flat'):
    aname = 'atlas' if stem == 'flat' else 'atlas-' + stem[5:]
    import cairosvg
    from PIL import Image
    scratch = os.environ.get('BACK_COPY_SCRATCH') or os.path.join(os.path.expanduser('~'), '.cache', 'back_copy')
    os.makedirs(scratch, exist_ok=True)
    tag = os.path.basename(os.path.normpath(jd)) + ('' if stem == 'flat' else '-' + stem)
    svg = open(os.path.join(jd, f'{stem}.svg')).read()
    absdir = os.path.abspath(jd)
    svg_abs = re.sub(r'((?:xlink:)?href)="(?!#|data:|/|https?:)([^"]+)"',
                     lambda m: f'{m.group(1)}="{os.path.normpath(os.path.join(absdir, m.group(2)))}"', svg)
    vb = [float(v) for v in dl['viewBox']]
    view = os.path.join(scratch, f'{tag}-view.svg'); open(view, 'w').write(svg_abs)
    png = cairosvg.svg2png(url=view, output_width=round(vb[2]), output_height=round(vb[3]), unsafe=True)
    Image.open(io.BytesIO(png)).convert('RGB').save(os.path.join(jd, f'{stem}.png'), optimize=True)
    # art only, for the atlas
    art_only = re.sub(r'(<g\b[^>]*id="layer-(?!art")[a-z_]+")', r'\1 style="display:none"', svg_abs)
    s = min(4.0, 7000 / max(vb[2], vb[3]))
    av = os.path.join(scratch, f'{tag}-art.svg'); open(av, 'w').write(art_only)
    png = cairosvg.svg2png(url=av, output_width=round(vb[2] * s), output_height=round(vb[3] * s), unsafe=True)
    ap = os.path.join(scratch, f'{tag}-art.png'); Image.open(io.BytesIO(png)).save(ap)
    if dlpath is None:
        dlpath_use = os.path.join(scratch, f'{tag}-dieline.json'); json.dump(dl, open(dlpath_use, 'w'))
    else:
        dlpath_use = dlpath
    py = sys.executable
    subprocess.run([py, os.path.join(HERE, 'flat_to_texture.py'), dlpath_use, '--art', ap, '-o',
                    os.path.join(jd, f'{aname}.png'), '--status', 'ready'], check=True, capture_output=True)
    aj = json.load(open(os.path.join(jd, f'{aname}.json')))
    aj['sources'] = [x for x in aj.get('sources', []) if scratch not in json.dumps(x)]
    aj['art_note'] = f'Art raster rendered from flat.svg (art layer only, linked face PNGs) at {s:.2f} px/mm by tools/back_copy.py; the temporary raster is not kept.'
    json.dump(aj, open(os.path.join(jd, f'{aname}.json'), 'w'), indent=1)
    return {'atlas_size': [aj['output']['width'], aj['output']['height']], 'atlas_px_per_mm': aj['px_per_mm']}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('jobs', nargs='*')
    ap.add_argument('--all', action='store_true', help='every folder under derivatives/flats/jobs/')
    ap.add_argument('--deck', required=True)
    ap.add_argument('--render', action='store_true')
    ap.add_argument('--report')
    a = ap.parse_args(argv)
    deck = {r['job_id']: r for r in csv.DictReader(open(a.deck), delimiter='\t')}
    jobs = a.jobs or sorted(os.path.dirname(p) for p in glob.glob(os.path.join(VP, 'derivatives', 'flats', 'jobs', '*', 'flat.json')))
    out = []
    for jd in jobs:
        fj = json.load(open(os.path.join(jd, 'flat.json')))
        row = deck.get(fj['job_id'])
        try:
            rep = process(jd, row['blurb'] if row else None, a.render)
            for var in sorted(glob.glob(os.path.join(jd, 'flat-*.svg'))):   # colour/variant flats
                stem = os.path.basename(var)[:-4]
                if stem.endswith('-dieline') or not os.path.exists(os.path.join(jd, stem + '.json')):
                    continue
                rep.setdefault('variants', []).append(process(jd, row['blurb'] if row else None, a.render, stem))
            rep['blurb'] = bool(row)
            print(fj['job_id'], 'ok', rep['removed'], 'removed', len(rep['moved_front']), 'moved', '' if row else 'NO BLURB')
        except Exception as e:   # keep going; report
            rep = {'job_id': fj['job_id'], 'error': repr(e)}
            print(fj['job_id'], 'ERROR', e)
        out.append(rep)
    if a.report:
        json.dump(out, open(a.report, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    sys.exit(main())

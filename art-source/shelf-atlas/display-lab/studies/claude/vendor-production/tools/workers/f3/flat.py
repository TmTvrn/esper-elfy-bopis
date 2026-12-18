"""F3 flat packaging: face PNGs -> layered dieline SVG + preview + atlas.  usage: flat.py [job ...]"""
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
import csv, hashlib, json, math, os, re, subprocess, sys, shutil
import numpy as np
from PIL import Image

SCR = _SCR
PY = SCR + '/vp/bin/python'
REPO = '/home/user/esper-elfy-bopis'
VPR = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
VP = f'{REPO}/{VPR}'
FACES = f'{VP}/derivatives/faces'
JOBS = f'{VP}/derivatives/flats/jobs'
TOOLS = f'{VP}/tools'
KIT = f'{VP}/derivatives/lettering/kit/study-mark-example-live.svg'
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
# fronts whose own art puts the name in the lower third: always add the lettering band
NAME_LOW = {'retail/lunar-vine-grove', 'gear/elk-and-bear-garden-kit', 'gear/hanson-field-cart', 'toys/earth-love-rootlight',
            'toys/relax-ripple', 'toys/spartan-pod-guard', 'gear/vibrance-balance-tree', 'gear/abes-habitat-tiles',
            'gear/neat-and-green-flock-roller', 'retail/tulip-turbo-seed-race', 'retail/glass-grove-grove',
            'retail/stem-soil-canopy'}
BOXED = {'carton', 'blister', 'pouch', 'jar', 'can', 'tub', 'tin', 'bottle'}
WRAP = {'jar', 'can', 'tub', 'tin', 'bottle'}

SPECS = list(csv.DictReader(open(f'{FACES}/face-specs.tsv'), delimiter='\t'))


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def my_jobs():
    w = json.load(open(f'{FACES}/worker-jobs.json'))
    g10 = [l.split('\t')[0] for l in open(f'{FACES}/_status/W10.tsv').read().splitlines()[1:]]
    return w['7'] + g10


def dominant(im, k=4):
    a = np.asarray(im.convert('RGBA')).reshape(-1, 4).astype(np.float32)
    a = a[a[:, 3] > 128][:, :3]
    if len(a) > 40000:
        a = a[np.random.default_rng(0).choice(len(a), 40000, replace=False)]
    import cv2
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 1.0)
    cv2.setRNGSeed(0)
    _, lab, cen = cv2.kmeans(a, k, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    c = cen[np.bincount(lab.ravel(), minlength=k).argmax()]
    return tuple(int(v) for v in c)


def edge_colour(im):
    a = np.asarray(im.convert('RGBA')).astype(np.float32)
    b = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    b = b[b[:, 3] > 128]
    if len(b) < 10:
        return None
    return tuple(int(v) for v in np.median(b[:, :3], 0))


def hexc(c):
    return '#%02x%02x%02x' % tuple(c)


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


_n = [0]


def inline_svg(path, x, y, w, h, rot=0):
    """Nested editable <svg> fitted (meet) into the box; ids prefixed per instance."""
    _n[0] += 1
    p = f'i{_n[0]}-'
    s = open(path).read()
    vb = re.search(r'viewBox="([^"]+)"', s).group(1)
    body = s[s.index('>', s.index('<svg')) + 1:s.rindex('</svg>')]
    body = re.sub(r'<!--.*?-->', '', body, flags=re.S)
    body = re.sub(r'<metadata>.*?</metadata>', '', body, flags=re.S)
    body = re.sub(r'id="([^"]+)"', lambda m: f'id="{p}{m.group(1)}"', body)
    body = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{p}{m.group(1)}"', body)
    body = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{p}{m.group(1)})', body)
    inner = (f'<svg x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" viewBox="{vb}" '
             f'preserveAspectRatio="xMidYMid meet" overflow="visible">{body}</svg>')
    if rot:
        cx, cy = x + w / 2, y + h / 2
        return f'<g transform="rotate({rot} {cx:.2f} {cy:.2f})">{inner}</g>'
    return inner


def svg_aspect(path):
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', open(path).read()).group(1).split()]
    return vb[2] / vb[3]


def build(jid):
    rows = [r for r in SPECS if r['job_id'] == jid]
    if not rows:
        return dict(job_id=jid, status='skip-no-spec', template='', package_mm='', flags='')
    fmt, pkg = rows[0]['package_format'], rows[0]['package_mm_WxHxD']
    if fmt not in BOXED:
        return dict(job_id=jid, status='skip-not-boxed', template='', package_mm=pkg, flags=fmt)
    W, H, D = [float(v) for v in pkg.split('x')]
    fdir = f'{FACES}/{jid.replace("/", "__")}'
    out = f'{JOBS}/{jid.replace("/", "__")}'
    os.makedirs(out, exist_ok=True)
    rel_faces = os.path.relpath(fdir, out)
    flags = []
    # ---- dieline
    if fmt == 'carton':
        tpl = ['carton', '--w', W, '--h', H, '--d', D]
    elif fmt == 'blister':
        tpl = ['blister', '--w', W, '--h', H, '--bubble', '56x40%@50,73', '--depth', D]
    elif fmt == 'pouch':
        tpl = ['pouch', '--w', W, '--h', H, '--d', D]
    else:
        lh = round(H * 0.5)
        tpl = ['label', '--dia', W, '--w', round(math.pi * W, 2), '--h', lh]
    tmpd = f'{SCR}/f3/tmp/{jid.replace("/", "__")}'
    shutil.rmtree(tmpd, ignore_errors=True); os.makedirs(tmpd)
    cmd = [PY, f'{TOOLS}/dieline.py'] + [str(v) for v in tpl] + ['--title', jid, '-o', f'{tmpd}/dl.svg']
    subprocess.run(cmd, check=True, capture_output=True)
    dl = json.load(open(f'{tmpd}/dl.json'))
    svg = open(f'{tmpd}/dl.svg').read()
    panels = {p['name']: p for p in dl['panels']}
    # ---- faces
    face_rows = {r['face_file']: r for r in rows}
    front_im = Image.open(f'{fdir}/face.png')
    dom = dominant(front_im)
    edge = edge_colour(front_im) or dom
    type_svg = f'{fdir}/type.svg' if os.path.exists(f'{fdir}/type.svg') else None
    if type_svg:
        ts = open(type_svg).read()
        if 'id="badge"' not in ts:   # bare lettering: make sure it reads on the flood
            g1 = re.search(r'<g id="type-line-1-layers">(.*?)</g>', ts, re.S)
            fills = re.findall(r'<use[^>]*fill="(#[0-9a-fA-F]{6})"', g1.group(1) if g1 else ts)
            if fills:
                tf = tuple(int(fills[-1][i:i + 2], 16) for i in (1, 3, 5))
                if abs(lum(tf) - lum(dom)) < 70:
                    t = 0.72
                    tgt = (250, 246, 236) if lum(tf) < 128 else (20, 20, 22)
                    dom = tuple(int(dom[i] * (1 - t) + tgt[i] * t) for i in range(3))
                    flags.append('flood-shifted-for-contrast')
    ink = '#1b1b1b' if lum(dom) > 140 else '#f6f1e4'
    defs, art = [], []
    band_note = []
    face_srcs = []

    def upright(p):
        r = p['rot'] % 360
        x, y, w, h = p['rect']
        bx, by, bw, bh = p['bleed_rect']
        sx, sy, sw, sh = p['safe_rect']
        cx, cy = x + w / 2, y + h / 2
        if r in (90, 270):
            w, h, bw, bh, sw, sh = h, w, bh, bw, sh, sw
        return r, cx, cy, w, h, bw, bh, sw, sh

    def panel_group(p, content_fn, flood):
        r, cx, cy, w, h, bw, bh, sw, sh = upright(p)
        cid = f'clip-{p["name"]}'
        defs.append(f'<clipPath id="{cid}"><rect x="{-bw / 2:.2f}" y="{-bh / 2:.2f}" width="{bw:.2f}" height="{bh:.2f}"/></clipPath>')
        inner = [f'<rect x="{-bw / 2:.2f}" y="{-bh / 2:.2f}" width="{bw:.2f}" height="{bh:.2f}" fill="{hexc(flood)}"/>']
        inner += content_fn(w, h, bw, bh, sw, sh)
        art.append(f'<g id="art-{p["name"]}" transform="translate({cx:.2f} {cy:.2f}) rotate({r})" clip-path="url(#{cid})">'
                   + ''.join(inner) + '</g>')

    def image(fname, x, y, w, h, mode):
        return (f'<image xlink:href="{rel_faces}/{fname}" x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" '
                f'preserveAspectRatio="xMidYMid {mode}"/>')

    def place_face(fname, region=None):
        """content fn: cover the bleed if aspect within 12 %, else letterbox in the panel (or region)."""
        im = Image.open(f'{fdir}/{fname}')
        fa = im.width / im.height
        face_srcs.append(fname)

        def fn(w, h, bw, bh, sw, sh):
            if region:
                rx, ry, rw, rh = region(w, h)
                return [image(fname, rx, ry, rw, rh, 'meet')]
            if cover(w, h):
                return [image(fname, -bw / 2, -bh / 2, bw, bh, 'slice')]
            m = 0.04 * min(w, h)
            if band(w, h):
                # brand lettering in a top band (>= 18 % of the panel), face centred below it
                ih = h - 2 * m
                bandh = max(0.18 * ih, min(ih - min(ih, (w - 2 * m) / fa), 0.30 * ih))
                ta = svg_aspect(type_svg)
                tw = min(sw * 0.85, bandh * 0.7 * ta); th = tw / ta
                band_note.append('front: lettering band above the face (name kept out of the lower third)')
                return [inline_svg(type_svg, -tw / 2, -h / 2 + m + (bandh - th) / 2, tw, th),
                        image(fname, -w / 2 + m, -h / 2 + m + bandh, w - 2 * m, ih - bandh, 'meet')]
            return [image(fname, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, 'meet')]

        def band(w, h):
            if fname != 'face.png' or not type_svg:
                return False
            gap = (h - 0.08 * min(w, h)) - min(h - 0.08 * min(w, h), (w - 0.08 * min(w, h)) / fa)
            return jid in NAME_LOW or gap > 0.14 * h

        def cover(w, h):
            if fname == 'face.png' and jid in NAME_LOW and type_svg:
                return False
            opaque = im.mode != 'RGBA' or np.asarray(im)[..., 3].min() > 250
            return opaque and abs(fa / (w / h) - 1) <= 0.04

        def pxmm(w, h, bw, bh):
            if cover(w, h):
                return 1 / max(bw / im.width, bh / im.height)
            m = 0.04 * min(w, h)
            ih = h - 2 * m
            if band(w, h):
                ih -= max(0.18 * ih, min(ih - min(ih, (w - 2 * m) / fa), 0.30 * ih))
            return 1 / min((w - 2 * m) / im.width, ih / im.height)
        fn.pxmm = pxmm
        return fn, im

    def lettering(frac_w=0.8, ytop=None, rot_tall=True):
        def fn(w, h, bw, bh, sw, sh):
            if not type_svg:
                return []
            ta = svg_aspect(type_svg)
            if rot_tall and h > 1.6 * w:   # tall narrow side: read bottom to top
                tw = min(sh * 0.8, sw * 0.8 * ta)
                th = tw / ta
                return [inline_svg(type_svg, -tw / 2, -th / 2, tw, th, rot=-90)]
            tw = min(sw * frac_w, sh * 0.45 * ta)
            th = tw / ta
            y0 = -th / 2 if ytop is None else -sh / 2 + ytop * sh
            return [inline_svg(type_svg, -tw / 2, y0, tw, th)]
        return fn

    def back_fn(extra_face=None):
        def fn(w, h, bw, bh, sw, sh):
            c = []
            y = -sh / 2
            if type_svg:
                ta = svg_aspect(type_svg)
                tw = min(sw * 0.7, sh * 0.18 * ta); th = tw / ta
                c.append(inline_svg(type_svg, -tw / 2, y, tw, th)); y += th + 0.04 * sh
            if extra_face:
                fh = sh * 0.38
                c.append(image(extra_face, -sw / 2, y, sw, fh, 'meet')); y += fh + 0.03 * sh
            fs = max(2.0, min(sw / 14, sh / 18))
            c.append(f'<text id="blurb-{_n[0]}" x="0" y="{y + fs:.2f}" text-anchor="middle" '
                     f'style="font-family:Inter,sans-serif;font-size:{fs:.2f}px;fill:{ink}">{{{{BLURB}}}}</text>')
            ma = svg_aspect(KIT)
            mw = min(sw * 0.62, sh * 0.12 * ma); mh = mw / ma
            c.append(inline_svg(KIT, -mw / 2, sh / 2 - mh, mw, mh))
            return c
        return fn

    # assign faces to panels
    extra = [f for f in ('face-2.png', 'face-3.png', 'face-4.png') if os.path.exists(f'{fdir}/{f}')]
    role = {f: face_rows.get(f, {}).get('face_role', 'detail') for f in extra}
    back_face = next((f for f in extra if role[f] in ('front', 'back', 'detail', 'wrap', 'explicit')), None)
    top_face = next((f for f in extra if role[f] == 'top'), None)
    side_face = next((f for f in extra if role[f] == 'side'), None)
    for f in (back_face, top_face, side_face):
        if f:
            face_srcs.append(f)
    placement = {}
    front_px_mm = None
    for name, p in panels.items():
        face = p['face']
        if face == 'front':
            if fmt == 'blister':
                bub = dl['windows'][0]['bbox'] if dl['windows'] else [0, H * 0.5, 0, 0]
                top_lim = bub[1] - 10     # header above bubble + flange
                fn, im = place_face('face.png', region=lambda w, h: (-w / 2 + 6, -h / 2 + 6, w - 12, top_lim - 12))
                front_px_mm = min(im.width / (p['rect'][2] - 12), im.height / (top_lim - 12))
                panel_group(p, fn, edge); placement['face.png'] = name + ' (header above bubble)'
            else:
                fn, im = place_face('face.png')
                _, _, _, w_, h_, bw_, bh_, _, _ = upright(p)
                front_px_mm = fn.pxmm(w_, h_, bw_, bh_)
                panel_group(p, fn, edge); placement['face.png'] = name
        elif face == 'top' and top_face:
            fn, _ = place_face(top_face); panel_group(p, fn, dom); placement[top_face] = name
        elif face == 'right' and side_face:
            fn, _ = place_face(side_face); panel_group(p, fn, dom); placement[side_face] = name
        elif face == 'back' and fmt not in WRAP:
            panel_group(p, back_fn(back_face), dom)
            if back_face:
                placement[back_face] = name
        elif fmt in WRAP and face == 'right':
            panel_group(p, back_fn(back_face), dom)
            if back_face:
                placement[back_face] = name + ' (label back-of-pack copy panel)'
        elif fmt in WRAP and face == 'back':
            panel_group(p, lambda *a: [], dom)
        elif face in ('left', 'right', 'top', 'bottom'):
            panel_group(p, lettering(), dom)
        else:   # tucks, gussets
            panel_group(p, lambda *a: [], dom)
    if front_px_mm is not None and front_px_mm < 0.4:
        flags.append(f'lowres {front_px_mm:.2f}px/mm')
    # ---- assemble svg: replace art layer content, keep cut/crease on top
    a0 = svg.index('id="layer-art">') + len('id="layer-art">')
    a1 = svg.index('</g>\n<g inkscape:groupmode="layer" inkscape:label="safe"')
    svg = svg[:a0] + '\n<defs>' + ''.join(defs) + '</defs>\n' + '\n'.join(art) + '\n' + svg[a1:]
    if 'xmlns:xlink' not in svg[:600]:
        svg = svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
    open(f'{out}/flat.svg', 'w').write(svg)
    # ---- renders
    import cairosvg
    vb = [float(v) for v in dl['viewBox']]
    cairosvg.svg2png(url=f'{out}/flat.svg', write_to=f'{out}/flat.png', output_width=int(round(vb[2])), output_height=int(round(vb[3])), unsafe=True)
    # art only, for the atlas (no cut/crease/info layers), at up to 4 px/mm
    s = min(4.0, 9000 / max(vb[2], vb[3]))
    art_only = re.sub(r'<g inkscape:groupmode="layer" inkscape:label="(bleed|safe|glue|crease|cut|window|hang|guide|info)".*?\n</g>', '', svg, flags=re.S)
    ap = f'{out}/.art-only.svg'
    open(ap, 'w').write(art_only)
    cairosvg.svg2png(url=ap, write_to=f'{tmpd}/art.png', output_width=int(round(vb[2] * s)), output_height=int(round(vb[3] * s)), unsafe=True)
    os.remove(ap)
    shutil.copy(f'{tmpd}/dl.json', f'{out}/dieline.json')
    r = subprocess.run([PY, f'{TOOLS}/flat_to_texture.py', f'{out}/dieline.json', '--art', f'{tmpd}/art.png',
                        '-o', f'{out}/atlas.png', '--status', 'ready'], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr)
    # ---- provenance
    jobq = json.load(open(f'{fdir}/face.json'))
    rec = {
        'job_id': jid, 'kind': 'flat packaging', 'status': 'ready', 'worker': 'F3',
        'package_format': fmt, 'package_mm_WxHxD': [W, H, D],
        'template': ' '.join(str(v) for v in tpl),
        'label_height_mm': tpl[-1] if fmt in WRAP else None,
        'master': jobq.get('master'), 'master_commit': COMMIT, 'master_sha256': jobq.get('master_sha256'),
        'faces': [{'file': os.path.relpath(f'{fdir}/{f}', REPO), 'sha256': sha(f'{fdir}/{f}'),
                   'px': list(Image.open(f'{fdir}/{f}').size), 'role': face_rows.get(f, {}).get('face_role'),
                   'panel': placement.get(f)} for f in dict.fromkeys(face_srcs)],
        'lettering': os.path.relpath(type_svg, REPO) if type_svg else None,
        'study_mark': os.path.relpath(KIT, REPO),
        'colours': {'flood_dominant': hexc(dom), 'front_letterbox_edge': hexc(edge), 'ink': ink},
        'front_px_per_mm': round(front_px_mm, 2) if front_px_mm else None,
        'outputs': {'flat.svg': 'layered, art links face PNGs by relative path', 'flat.png': '1 px per mm preview',
                    'atlas.png': 'flat_to_texture.py, art-only render at %.2f px/mm' % s, 'dieline.json': 'panel rects (mm)'},
        'flags': flags,
        'notes': band_note + (['label: back-of-pack copy on the RIGHT quadrant; the two BACK halves carry the seam flood'] if fmt in WRAP else []) + (['blister: face sits in the header above the formed bubble'] if fmt == 'blister' else []),
        'tool': 'scratch f3/flat.py using tools/dieline.py, tools/flat_to_texture.py, cairosvg',
    }
    json.dump(rec, open(f'{out}/flat.json', 'w'), indent=1, ensure_ascii=False)
    print(jid, fmt, pkg, flags, placement)
    return dict(job_id=jid, status='ready', template=tpl[0], package_mm=pkg, flags=';'.join(flags))


if __name__ == '__main__':
    jobs = sys.argv[1:] or my_jobs()
    res = []
    for j in jobs:
        res.append(build(j))
    json.dump(res, open(f'{SCR}/f3/last.json', 'w'), indent=1)

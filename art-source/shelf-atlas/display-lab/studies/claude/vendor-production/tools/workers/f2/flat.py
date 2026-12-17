#!/usr/bin/env python3
"""F2 flat packaging: faces -> layered dieline SVG + preview + atlas. usage: flat.py JOB [JOB...] | all"""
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
import sys, os, re, json, csv, hashlib, math, subprocess, io, copy
import numpy as np, cv2
from PIL import Image

VPR = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
REL = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
PY = _sys.executable
TMP = (_SCR + '/f2/tmp/')
os.makedirs(TMP, exist_ok=True)
sys.path.insert(0, VPR + 'tools')
import dieline as DL
import cairosvg

FACES = VPR + 'derivatives/faces/'
OUT = VPR + 'derivatives/flats/jobs/'
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
SPECS = list(csv.DictReader(open(FACES + 'face-specs.tsv'), delimiter='\t'))
WJ = json.load(open(FACES + 'worker-jobs.json'))
MYJOBS = WJ['4'] + WJ['5'] + WJ['6']
STUDY = VPR + 'derivatives/lettering/kit/study-mark-example-live.svg'

# per-job choices: window/bubble as face fractions [x0,y0,x1,y1]; front mode
CFG = {
    'toys/c-and-b-bolt-crew-claws': dict(window=[0.15, 0.30, 0.85, 0.80]),
    'toys/bedrock-structural-bridge': dict(window=[0.05, 0.10, 0.95, 0.80]),
    'toys/lift-load-stack-shift': dict(window=[0.10, 0.30, 0.90, 0.93]),
    'toys/mobile-mechanic-bench': dict(window=[0.42, 0.10, 0.91, 0.67]),
    'toys/noco-salvage-truck': dict(window=[0.05, 0.25, 0.95, 0.82]),
    'gear/gloss-garage-shell-kit': dict(window=[0.18, 0.22, 0.85, 0.78], flags=['window-approx-G']),
    'gear/foamline-foam-track': dict(window=[0.03, 0.19, 0.96, 0.62]),
    'gear/radbug-remote-runner': dict(window=[0.03, 0.40, 0.96, 0.90]),
    'toys/dirt-angel-trail-racer': dict(window=[0.07, 0.21, 0.94, 0.91], mode='front'),
    'gear/chargepoint-mini-packs': dict(window=[0.10, 0.23, 0.90, 0.78]),
    'retail/turbo-slug-pocket-racer': dict(window=[0.08, 0.53, 0.90, 0.93]),
    'toys/night-owl-veyr-scout': dict(mode='detail'),
    'toys/to-gt-loop-hauler': dict(mode='detail'),
    'toys/fuzion-phase-core': dict(mode='detail', detail_face='face-2.png'),
    'gear/arc-forge-hoverboard': dict(flags=['face-is-banner']),
    'gear/zoomkin-hover-scooter': dict(flags=['face-is-banner']),
}

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def colours(path):
    im = np.array(Image.open(path).convert('RGBA'))
    a = im[..., 3]; rgb = im[..., :3]
    px = rgb[a > 200].reshape(-1, 3).astype(np.float32)
    if len(px) > 40000: px = px[np.random.default_rng(0).choice(len(px), 40000, replace=False)]
    _, lab, cen = cv2.kmeans(px, 5, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0), 3, cv2.KMEANS_PP_CENTERS)
    cnt = np.bincount(lab.ravel(), minlength=5); dom = cen[np.argmax(cnt)]
    h, w = a.shape; b = max(2, int(0.03 * min(h, w)))
    band = np.zeros_like(a, bool); band[:b] = band[-b:] = True; band[:, :b] = band[:, -b:] = True
    sel = band & (a > 200)
    edge = np.median(rgb[sel], axis=0) if sel.sum() > 0.5 * band.sum() else dom
    hasalpha = (a < 200).mean() > 0.01
    hx = lambda c: '#%02x%02x%02x' % tuple(int(round(v)) for v in c)
    return hx(dom), hx(edge), hasalpha, (w, h), dom

def lum(hexc):
    c = [int(hexc[i:i + 2], 16) for i in (1, 3, 5)]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

_n = [0]
def nested(svgpath, x, y, w, h):
    """inline an SVG file as an editable nested <svg>, ids prefixed per instance."""
    _n[0] += 1; p = f'i{_n[0]}-'
    s = open(svgpath).read()
    s = re.sub(r'<\?xml[^>]*\?>', '', s).strip()
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'\bid="([^"]+)"', lambda m: f'id="{p}{m.group(1)}"', s)
    s = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{p}{m.group(1)}"', s)
    s = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{p}{m.group(1)})', s)
    m = re.match(r'<svg\b([^>]*)>', s)
    attrs = m.group(1)
    vb = re.search(r'viewBox="([^"]+)"', attrs).group(1)
    ns = ' '.join(re.findall(r'xmlns(?::\w+)?="[^"]+"', attrs))
    head = f'<svg {ns} viewBox="{vb}" x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="xMidYMid meet" data-source="{os.path.relpath(svgpath, VPR)}">'
    return head + s[m.end():]

def svg_aspect(path):
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', open(path).read()).group(1).split()]
    return vb[2] / vb[3]

def place_image(href, iw, ih, box, mode):
    """returns (svg, placed rect) for image fitted into box (x,y,w,h) in upright local coords."""
    x, y, w, h = box
    s = (max if mode == 'cover' else min)(w / iw, h / ih)
    pw, ph = iw * s, ih * s; px, py = x + (w - pw) / 2, y + (h - ph) / 2
    return (f'<image href="{href}" xlink:href="{href}" x="{px:.2f}" y="{py:.2f}" width="{pw:.2f}" height="{ph:.2f}" preserveAspectRatio="none"/>',
            (px, py, pw, ph), s)

def build(jid):
    jd = jid.replace('/', '__'); fdir = FACES + jd + '/'; odir = OUT + jd + '/'
    rows = [r for r in SPECS if r['job_id'] == jid]
    fmt = rows[0]['package_format']; W, H, D = [float(v) for v in rows[0]['package_mm_WxHxD'].split('x')]
    cfg = CFG.get(jid, {}); flags = list(cfg.get('flags', []))
    if fmt in ('sign', 'poster', 'loose', 'display'):
        return dict(job_id=jid, status='skip-not-boxed', template='', package_mm=rows[0]['package_mm_WxHxD'], flags=fmt)
    os.makedirs(odir, exist_ok=True)
    face = fdir + 'face.png'; dom, edge, hasalpha, (fw, fh), _ = colours(face)
    role = {r['face_file']: r['face_role'] for r in rows}
    mode = cfg.get('mode', 'front')
    front_face = None if role.get('face.png') == 'back' else 'face.png'
    if role.get('face.png') == 'back': flags.append('face-role-back')
    # fit mode and window in front mm
    pa, fa = W / H, fw / fh
    fit = 'contain' if (hasalpha or abs(math.log(fa / pa)) > math.log(1.12) or mode == 'detail') else 'cover'
    win = None
    if cfg.get('window') and mode == 'front':
        _, (px, py, pw, ph), _ = place_image('', fw, fh, (0, 0, W, H), fit)
        x0, y0, x1, y1 = cfg['window']
        wx, wy = max(4, px + x0 * pw), max(4, py + y0 * ph); wx1, wy1 = min(W - 4, px + x1 * pw), min(H - 4, py + y1 * ph)
        win = f'{wx:.1f},{wy:.1f},{wx1 - wx:.1f},{wy1 - wy:.1f}'
    # dieline
    title = f'{jid} · {rows[0]["title"]}'
    if fmt == 'blister':
        tpl = 'blister'; d = DL.blister(W, H, bubble=win, hang='hole', title=title)
    else:
        tpl = 'carton' + (' (window)' if win else ''); d = DL.carton(W, H, D, window=win, title=title)
        if fmt != 'carton': flags.append(f'format-{fmt}-as-carton')
    d.write(TMP + jd + '-dl.svg', {'tool': {'script': 'tools/dieline.py', 'call': f'{tpl.split()[0]}({W},{H},{D}, window={win!r})'}})
    dj = json.load(open(TMP + jd + '-dl.json')); base_svg = open(TMP + jd + '-dl.svg').read()
    # art
    rel = lambda p: os.path.relpath(p, odir)
    typ = fdir + 'type.svg'; tasp = svg_aspect(typ)
    dark = lum(dom) < 110; ink = '#f4f1ea' if dark else '#1b1b1b'
    sources = {'face.png': face}
    lowres = []
    art = []
    clips = []
    # bleed underlay
    for poly in re.findall(r'<g[^>]*id="layer-bleed"[^>]*>(.*?)</g>', base_svg, re.S)[0].split('/>'):
        m = re.search(r'points="([^"]+)"', poly)
        if m: art.append(f'<polygon points="{m.group(1)}" fill="{dom}" data-role="bleed-flood"/>')
    def typebox(box, frac=1.0):
        x, y, w, h = box; tw = w * frac; th = tw / tasp
        if th > h: th = h; tw = th * tasp
        return nested(typ, x + (w - tw) / 2, y + (h - th) / 2, tw, th)
    for pn in dj['panels']:
        x, y, w, h = pn['rect']; rot = pn['rot']; f = pn['face']
        uw, uh = (w, h) if rot in (0, 180) else (h, w)
        s = dj['safe']; safe = (s, s, uw - 2 * s, uh - 2 * s)
        cid = f'clip-{pn["name"]}'; clips.append(f'<clipPath id="{cid}"><rect x="0" y="0" width="{uw:.2f}" height="{uh:.2f}"/></clipPath>')
        body = []
        fill = edge if (f == 'front' and front_face and fit == 'contain' and not hasalpha) else dom
        body.append(f'<rect x="0" y="0" width="{uw:.2f}" height="{uh:.2f}" fill="{fill}" data-role="flood"/>')
        extra = [r for r in rows if r['face_file'] != 'face.png' and r['face_role'] in ({'front': ('front',), 'back': ('back', 'explicit'),
                 'left': ('side',), 'right': ('side',), 'top': ('top', 'detail')}.get(f, ()))
                 and not (mode == 'detail' and r['face_file'] == cfg.get('detail_face'))]
        if f == 'top' and tpl == 'blister': extra = []
        if f == 'front' and mode == 'detail':
            det = fdir + cfg.get('detail_face', 'face.png'); sources[os.path.basename(det)] = det
            di = Image.open(det); band = (s, s, uw - 2 * s, uh * 0.30)
            svg, pr, sc = place_image(rel(det), di.width, di.height, band, 'contain'); body.append(f'<g data-role="detail">{svg}</g>')
            if di.width / pr[2] < 0.4: lowres.append(os.path.basename(det))
            mk = fdir + 'mark.png'; sources['mark.png'] = mk; mi = Image.open(mk)
            svg, pr, sc = place_image(rel(mk), mi.width, mi.height, (s, uh * 0.36, uw - 2 * s, uh * 0.60), 'contain'); body.append(f'<g data-role="mark">{svg}</g>')
        elif f == 'front' and front_face:
            box = (0, 0, uw, uh)
            svg, pr, sc = place_image(rel(face), fw, fh, box, fit)
            body.append(f'<g data-role="face" data-fit="{fit}">{svg}</g>')
            if 1 / sc < 0.4: lowres.append('face.png')
        elif f == 'back' and role.get('face.png') == 'back':
            svg, pr, sc = place_image(rel(face), fw, fh, (0, 0, uw, uh), 'contain'); body.append(f'<g data-role="face">{svg}</g>')
            if 1 / sc < 0.4: lowres.append('face.png')
            body.append(nested(STUDY, uw * 0.2, uh - s - uh * 0.06, uw * 0.6, uh * 0.06))
        elif extra:
            r = extra[0]; fp = fdir + r['face_file']; sources[r['face_file']] = fp; im = Image.open(fp)
            if f == 'back':
                svg, pr, sc = place_image(rel(fp), im.width, im.height, (s, s, uw - 2 * s, uh * 0.35), 'contain')
                body.append(f'<g data-role="{r["face_file"]}">{svg}</g>')
                body.append(f'<text x="{uw / 2:.2f}" y="{uh * 0.6:.2f}" text-anchor="middle" style="font-family:Inter;font-size:{min(uw, uh) * 0.06:.2f}px;fill:{ink}">{{{{BLURB}}}}</text>')
                body.append(nested(STUDY, uw * 0.2, uh - s - uh * 0.07, uw * 0.6, uh * 0.07))
            else:
                svg, pr, sc = place_image(rel(fp), im.width, im.height, safe, 'contain'); body.append(f'<g data-role="{r["face_file"]}">{svg}</g>')
            if 1 / sc < 0.4: lowres.append(r['face_file'])
        elif f == 'back':
            body.append(typebox((s, s, uw - 2 * s, uh * 0.28), 0.8))
            body.append(f'<text x="{uw / 2:.2f}" y="{uh * 0.55:.2f}" text-anchor="middle" style="font-family:Inter;font-size:{min(uw, uh) * 0.06:.2f}px;fill:{ink}" data-role="blurb">{{{{BLURB}}}}</text>')
            body.append(nested(STUDY, uw * 0.2, uh - s - uh * 0.07, uw * 0.6, uh * 0.07))
        elif f in ('left', 'right'):
            body.append(typebox((s, s, uw - 2 * s, uh * 0.4), 0.9))
        elif f in ('top', 'bottom'):
            body.append(typebox(safe, 0.85))
        # tuck flaps and others: flood only
        cx, cy = x + w / 2, y + h / 2
        art.append(f'<g id="art-{pn["name"]}" data-face="{f}" data-rot="{rot}" transform="translate({cx:.3f} {cy:.3f}) rotate({rot}) translate({-uw / 2:.3f} {-uh / 2:.3f})">'
                   f'<g clip-path="url(#{cid})">' + ''.join(body) + '</g></g>')
    art_layer = (f'<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art">\n<defs>{"".join(clips)}</defs>\n' + '\n'.join(art) + '\n</g>')
    svg = re.sub(r'<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art">.*?\n</g>', lambda m: art_layer, base_svg, count=1, flags=re.S)
    svg = svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
    open(odir + 'flat.svg', 'w').write(svg)
    vx, vy, vw, vh = dj['viewBox']
    cairosvg.svg2png(url=odir + "flat.svg", write_to=odir + "flat.png", output_width=int(round(vw)), unsafe=True)
    # art-only render for the atlas (absolute hrefs, no dieline marks)
    art_only = re.sub(r'(<g inkscape:groupmode="layer" inkscape:label="(?!art")[^"]+"[^>]*>).*?\n</g>', r'\1</g>', svg, flags=re.S)
    art_only = re.sub(r'href="(?!#)([^"]+\.png)"', lambda m: 'href="file://' + os.path.normpath(odir + m.group(1)) + '"', art_only)
    art_only = re.sub(r'<rect x="[-\d.]+" y="[-\d.]+" width="[\d.]+" height="[\d.]+" fill="#ffffff"/>', '', art_only, count=1)
    ap = TMP + jd + '-art.svg'; open(ap, 'w').write(art_only)
    ppm = min(3.0, max(1.0, fw / W))
    cairosvg.svg2png(url=ap, write_to=TMP + jd + "-art.png", output_width=int(round(vw * ppm)), unsafe=True)
    # atlas: windows filled (no product model exists), so drop window holes in a copy of the dieline json
    dja = copy.deepcopy(dj)
    if win: dja['windows'] = []; flags.append('atlas-window-filled')
    ajp = TMP + jd + '-dl-atlas.json'; json.dump(dja, open(ajp, 'w'))
    subprocess.run([PY, VPR + 'tools/flat_to_texture.py', ajp, '--art', TMP + jd + '-art.png', '-o', odir + 'atlas.png', '--status', 'ready'], check=True, capture_output=True)
    aj = json.load(open(odir + 'atlas.json'))
    aj['dieline'] = REL + f'derivatives/flats/jobs/{jd}/flat.json'; aj['art_flat'] = 'rendered from flat.svg art layer at %.2f px/mm' % ppm
    json.dump(aj, open(odir + 'atlas.json', 'w'), indent=1)
    if lowres: flags.append('lowres:' + '+'.join(sorted(set(lowres))))
    rec = dict(job_id=jid, title=rows[0]['title'], board=rows[0]['board'], status='ready', worker='F2',
               template=tpl, package_format=fmt, package_mm=[W, H, D], dieline=dj, window_spec=win,
               front={'source': front_face or cfg.get('detail_face'), 'fit': fit, 'mode': mode, 'flood': edge if fit == 'contain' else None},
               dominant_colour=dom, edge_colour=edge,
               faces=[{'file': k, 'path': REL + os.path.relpath(v, VPR), 'sha256': sha(v), 'px': list(Image.open(v).size),
                       'role': role.get(k, 'mark' if k == 'mark.png' else None)} for k, v in sources.items()],
               type_svg={'path': REL + os.path.relpath(typ, VPR), 'sha256': sha(typ), 'embedded': 'inline editable SVG (live <text>), ids prefixed per instance'},
               study_mark={'path': REL + os.path.relpath(STUDY, VPR), 'sha256': sha(STUDY)},
               master=json.load(open(face.replace('.png', '.json'))).get('master'), master_commit=COMMIT,
               master_sha256=json.load(open(face.replace('.png', '.json'))).get('master_sha256'),
               outputs={'flat.svg': 'layered, face PNGs linked by relative path', 'flat.png': f'{int(round(vw))} px wide, 1 px/mm',
                        'atlas.png': list(Image.open(odir + 'atlas.png').size)},
               tools=['tools/dieline.py (imported)', 'tools/flat_to_texture.py', 'scratch f2/flat.py'], flags=flags)
    json.dump(rec, open(odir + 'flat.json', 'w'), indent=1)
    return dict(job_id=jid, status='ready', template=tpl, package_mm=rows[0]['package_mm_WxHxD'], flags=','.join(flags))

if __name__ == '__main__':
    js = MYJOBS if sys.argv[1:] == ['all'] else sys.argv[1:]
    res = []
    for j in js:
        try:
            r = build(j)
        except Exception as e:
            import traceback; traceback.print_exc(); r = dict(job_id=j, status='error', template='', package_mm='', flags=str(e)[:120])
        print('\t'.join(str(r[k]) for k in ('job_id', 'status', 'template', 'package_mm', 'flags')), flush=True)
        res.append(r)
    json.dump(res, open(TMP + 'results-%d.json' % os.getpid(), 'w'))

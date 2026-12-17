"""F4 flat-packaging builder: dieline + placed face art + atlas, per job."""
import hashlib, importlib.util, io, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
import cv2
from PIL import Image
import cairosvg

REPO = Path(subprocess.run(['git', '-C', str(Path(__file__).resolve().parent), 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip())
VP = REPO / 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES = VP / 'derivatives/faces'
JOBS = VP / 'derivatives/flats/n7'
KIT = VP / 'derivatives/lettering/kit'
PY = os.environ.get('VP_PY', sys.executable)
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
TMP = Path(os.environ.get('VP_WORK', 'n7-work')); TMP.mkdir(parents=True, exist_ok=True)

spec = importlib.util.spec_from_file_location('dieline', VP / 'tools/dieline.py')
DL = importlib.util.module_from_spec(spec); sys.path.insert(0, str(VP / 'tools')); spec.loader.exec_module(DL)

SPECS = {}
import csv
for r in csv.DictReader(open(FACES / 'face-specs.tsv'), delimiter='\t'):
    SPECS.setdefault(r['job_id'], []).append(r)


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def dominant(img_path, k=4):
    a = np.asarray(Image.open(img_path).convert('RGBA'))
    px = a.reshape(-1, 4); px = px[px[:, 3] > 200][:, :3].astype(np.float32)
    if len(px) > 60000:
        px = px[np.random.default_rng(1).choice(len(px), 60000, replace=False)]
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5)
    _, lab, cen = cv2.kmeans(px, k, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    c = cen[np.bincount(lab.ravel()).argmax()]
    return '#%02x%02x%02x' % tuple(int(v) for v in c)


def edge_colour(img_path):
    a = np.asarray(Image.open(img_path).convert('RGBA')).astype(float)
    ring = np.concatenate([a[:4].reshape(-1, 4), a[-4:].reshape(-1, 4), a[:, :4].reshape(-1, 4), a[:, -4:].reshape(-1, 4)])
    ring = ring[ring[:, 3] > 200]
    if len(ring) < 50:
        return None
    return '#%02x%02x%02x' % tuple(int(v) for v in np.median(ring[:, :3], 0))


def lum(hexc):
    r, g, b = (int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def svg_inner(path, prefix):
    """Return (viewBox list, inner markup) of an SVG with ids prefixed and artboard rects removed."""
    s = Path(path).read_text()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    body = s[s.index('>', s.index('<svg')) + 1: s.rindex('</svg>')]
    body = re.sub(r'<rect id="artboard"[^>]*/>', '', body)
    body = re.sub(r'<metadata>.*?</metadata>', '', body, flags=re.S)
    body = re.sub(r'<!--.*?-->', '', body, flags=re.S)
    body = re.sub(r'id="([^"]+)"', lambda m: f'id="{prefix}-{m.group(1)}"', body)
    body = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{prefix}-{m.group(1)}"', body)
    body = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{prefix}-{m.group(1)})', body)
    return vb, body


def type_bbox(outlined):
    """Lettering bbox in the type SVG's own units, from a render, plus its mean ink colour."""
    s = Path(outlined).read_text()
    s = re.sub(r'<rect id="artboard"[^>]*/>', '', s)
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    scale = 1200 / max(vb[2], vb[3])
    png = cairosvg.svg2png(bytestring=s.encode(), output_width=int(vb[2] * scale), output_height=int(vb[3] * scale))
    a = np.asarray(Image.open(io.BytesIO(png)).convert('RGBA'))
    ys, xs = np.where(a[:, :, 3] > 20)
    x0, x1, y0, y1 = xs.min() / scale, (xs.max() + 1) / scale, ys.min() / scale, (ys.max() + 1) / scale
    ink = a[a[:, :, 3] > 200][:, :3].mean(0)
    return [vb[0] + x0, vb[1] + y0, x1 - x0, y1 - y0], '#%02x%02x%02x' % tuple(int(v) for v in ink)


def place_svg(inner, vb, box, uw, uh, maxfrac=(0.86, 0.5), align='center'):
    """Nested <svg> fitting viewBox vb (x,y,w,h) into upright panel box region."""
    bx, by, bw, bh = box
    s = min(bw / vb[2], bh / vb[3])
    w, h = vb[2] * s, vb[3] * s
    x = bx + (bw - w) / 2
    y = by + (bh - h) / 2
    return (f'<svg x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" '
            f'viewBox="{vb[0]:.2f} {vb[1]:.2f} {vb[2]:.2f} {vb[3]:.2f}">{inner}</svg>')


def image_el(href, iw, ih, box, mode):
    """Upright image in box (x,y,w,h); mode slice (fill & trim) or meet (letterbox)."""
    bx, by, bw, bh = box
    s = max(bw / iw, bh / ih) if mode == 'slice' else min(bw / iw, bh / ih)
    w, h = iw * s, ih * s
    return (f'<image href="{href}" xlink:href="{href}" x="{bx + (bw - w) / 2:.2f}" y="{by + (bh - h) / 2:.2f}" '
            f'width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="none"/>'), (w, h, s)


def build(cfg):
    job = cfg['job']; jd = job.replace('/', '__')
    fdir = FACES / jd
    out = JOBS / jd; out.mkdir(parents=True, exist_ok=True)
    W, H, D = cfg['W'], cfg['H'], cfg['D']
    specs = SPECS.get(job) or [{'face_file': 'face.png', 'face_role': 'front', 'package_format': cfg.get('format', cfg['template']),
                                'package_mm_WxHxD': f'{W:g}x{H:g}x{D:g}', 'fixture_id': cfg.get('fixture')}] + \
            [{'face_file': k, 'face_role': v} for k, v in cfg.get('place', {}).items()]
    FRONT = cfg.get('front', 'face.png')
    face = fdir / FRONT
    fim = Image.open(face); fw, fh = fim.size
    flags = list(cfg.get('flags', []))
    # FRONT placement mode
    ar_face, ar_panel = fw / fh, W / H
    mism = abs(ar_face / ar_panel - 1)
    has_alpha = fim.mode == 'RGBA' and np.asarray(fim)[:, :, 3].min() < 250
    mode = cfg.get('fit') or ('slice' if mism <= 0.15 else 'meet')
    flood = cfg.get('flood') or dominant(face)
    lb = cfg.get('letterbox') or (flood if has_alpha else (edge_colour(face) or flood))
    # window specs from face fractions -> front-panel mm
    s = max(W / fw, H / fh) if mode == 'slice' else min(W / fw, H / fh)
    ox, oy = (W - fw * s) / 2, (H - fh * s) / 2
    wins = []
    for (fx0, fy0, fx1, fy1, *shape) in cfg.get('windows', []):
        x0, y0 = ox + fx0 * fw * s, oy + fy0 * fh * s
        x1, y1 = ox + fx1 * fw * s, oy + fy1 * fh * s
        x0, y0, x1, y1 = max(x0, 8), max(y0, 8), min(x1, W - 8), min(y1, H - 8)
        wins.append(f"{(shape[0] + ':') if shape else ''}{x0:.1f},{y0:.1f},{x1 - x0:.1f},{y1 - y0:.1f}")
    t = cfg['template']
    title = f"{job} · {cfg.get('name', '')}"
    if t == 'carton':
        d = DL.carton(W, H, D, window=wins[0] if wins else None, hang=cfg.get('hang'), title=title)
        for w in wins[1:]:
            d.window('front', w)
    elif t == 'blister':
        d = DL.blister(W, H, bubble=None, depth=D, hang=cfg.get('hang', 'hole'), title=title)
    elif t == 'pouch':
        d = DL.pouch(W, H, D / 2, window=wins[0] if wins else None, loop=cfg.get('loop', False), title=title)
    else:
        raise ValueError(t)
    dl_svg = out / 'dieline.svg'
    d.write(str(dl_svg), {'tool': {'script': 'tools/dieline.py', 'called_from': 'tools/workers/n7-B/flatbuild.py', 'template': t,
                                   'W': W, 'H': H, 'D': D, 'windows': wins, 'hang': cfg.get('hang')}})
    dj = json.load(open(out / 'dieline.json'))
    # secondary faces
    sec = {}
    for r in specs:
        if r['face_file'] == FRONT:
            continue
        sec[r['face_file']] = r['face_role'] if r['face_file'] != 'face.png' else 'front'
    sec.update(cfg.get('place', {}))
    faces_by_panel = {}
    for ff, role in sec.items():
        if not (fdir / ff).exists():
            continue
        target = {'front': 'back', 'back': 'back', 'side': 'right', 'top': 'top', 'detail': 'right', 'wrap': 'back'}.get(role, role)
        names = [p['face'] for p in dj['panels'] if p['face']]
        if target not in names:
            target = 'back'
        faces_by_panel.setdefault(target, []).append(ff)
    if FRONT == 'face.png' and not cfg.get('no_top_face') and specs[0]['face_role'] == 'top' and 'top' in [p['face'] for p in dj['panels']]:
        faces_by_panel.setdefault('top', []).insert(0, 'face.png')
    # lettering
    tlive, tout = fdir / 'type.svg', fdir / 'type-outlined.svg'
    tbb, tink = type_bbox(tout)
    if cfg.get('type_vb'):
        tbb = cfg['type_vb']
    tcontrast = abs(lum(tink) - lum(flood)) > 0.28
    band = None if tcontrast else ('#141414' if lum(tink) > 0.5 else '#f4efe4')
    band = cfg.get('band', band)
    sm_vb, _ = svg_inner(KIT / 'study-mark-example-live.svg', 'x')
    rel = os.path.relpath(fdir, out)

    def lettering(prefix, box, rotate=False):
        vb, inner = svg_inner(tlive, prefix)
        vb = [tbb[0] - 4, tbb[1] - 4, tbb[2] + 8, tbb[3] + 8]
        el = ''
        bx, by, bw, bh = box
        if rotate:   # run the lettering up the spine: build it in a rotated frame
            inner_el = place_svg(inner, vb, (0, 0, bh, bw), bh, bw)
            g = f'<g transform="translate({bx:.2f} {by + bh:.2f}) rotate(-90)">'
            if band:
                sc = min(bh / vb[2], bw / vb[3]); ww, hh = vb[2] * sc, vb[3] * sc
                g += f'<rect x="{(bh - ww) / 2 - 3:.2f}" y="{(bw - hh) / 2 - 3:.2f}" width="{ww + 6:.2f}" height="{hh + 6:.2f}" rx="3" fill="{band}"/>'
            return g + inner_el + '</g>'
        if band:
            sc = min(bw / vb[2], bh / vb[3]); ww, hh = vb[2] * sc, vb[3] * sc
            el += f'<rect x="{bx + (bw - ww) / 2 - 3:.2f}" y="{by + (bh - hh) / 2 - 3:.2f}" width="{ww + 6:.2f}" height="{hh + 6:.2f}" rx="3" fill="{band}"/>'
        return el + place_svg(inner, vb, box, bw, bh)

    groups = []
    face_src = {FRONT: face}
    lowres = []
    for p in dj['panels']:
        name, fc, rot = p['name'], p['face'], p['rot']
        x, y, w, h = p['rect']; b = dj['bleed']
        uw, uh = (h, w) if rot in (90, 270) else (w, h)
        ub = (-b, -b, uw + 2 * b, uh + 2 * b)      # upright bleed box
        safe = dj['safe']
        parts = [f'<rect x="{ub[0]}" y="{ub[1]}" width="{ub[2]}" height="{ub[3]}" fill="{flood}"/>']
        if fc == 'front':
            if mode == 'meet':
                parts = [f'<rect x="{ub[0]}" y="{ub[1]}" width="{ub[2]}" height="{ub[3]}" fill="{lb}"/>']
                el, (iw, ih, sc) = image_el(f'{rel}/{FRONT}', fw, fh, (0, 0, uw, uh), 'meet')
            else:
                el, (iw, ih, sc) = image_el(f'{rel}/{FRONT}', fw, fh, ub, 'slice')
            parts.append(el)
            ppm = 1 / sc
            if ppm < 0.4:
                lowres.append(f'{FRONT} {ppm:.2f}px/mm')
        elif fc in faces_by_panel:
            ffs = faces_by_panel[fc]
            n = len(ffs)
            for i, ff in enumerate(ffs):
                im = Image.open(fdir / ff); face_src[ff] = fdir / ff
                cell = (safe, safe + i * (uh - 2 * safe) / n, uw - 2 * safe, (uh - 2 * safe) / n)
                if fc == 'back':
                    cell = (safe, uh * 0.22 + i * (uh * 0.48) / n, uw - 2 * safe, uh * 0.48 / n)
                el, (iw, ih, sc) = image_el(f'{rel}/{ff}', im.width, im.height, cell, 'meet')
                parts.append(el)
                if 1 / sc < 0.4:
                    lowres.append(f'{ff} {1 / sc:.2f}px/mm')
            if fc == 'back':
                parts.append(lettering(f'{name}-type', (safe, safe, uw - 2 * safe, uh * 0.2 - safe)))
        if fc in ('left', 'right') and fc not in faces_by_panel:
            parts.append(lettering(f'{name}-type', (safe, uh * 0.12, uw - 2 * safe, uh * 0.76), rotate=uh > uw * 1.6))
        if fc == 'top' and fc not in faces_by_panel:
            parts.append(lettering(f'{name}-type', (uw * 0.1, uh * 0.15, uw * 0.8, uh * 0.7)))
        if fc == 'bottom':
            parts.append(lettering(f'{name}-type', (uw * 0.25, uh * 0.25, uw * 0.5, uh * 0.5)))
        if fc == 'back':
            if fc not in faces_by_panel:
                parts.append(lettering(f'{name}-type', (safe, safe + uh * 0.04, uw - 2 * safe, uh * 0.22)))
            ink = '#141414' if lum(flood) > 0.45 else '#f6f1e6'
            fs = max(3.0, min(uw, uh) * 0.045)
            copy = cfg.get('copy')
            if copy:
                words, lines, cur = copy.split(), [], ''
                for w_ in words:
                    if len(cur) + len(w_) + 1 > max(14, int((uw - 2 * safe) / (fs * 0.55))) and cur:
                        lines.append(cur); cur = w_
                    else:
                        cur = (cur + ' ' + w_).strip()
                lines.append(cur)
                ts = ''.join(f'<tspan x="{uw / 2:.2f}" dy="{0 if i == 0 else fs * 1.35:.2f}">{l}</tspan>' for i, l in enumerate(lines))
                parts.append(f'<text id="{name}-copy" x="{uw / 2:.2f}" y="{uh * 0.74:.2f}" text-anchor="middle" '
                             f'style="font-family:Inter,sans-serif;font-style:italic;font-size:{fs:.2f}px;fill:{ink}">{ts}</text>')
                parts.append(f'<text x="{uw / 2:.2f}" y="{uh - safe - min(uw * 0.55, 120) * 64 / 380 - 5:.2f}" text-anchor="middle" '
                             f'style="font-family:Inter,sans-serif;font-weight:600;font-size:{max(2.2, fs * 0.6):.2f}px;fill:{ink}">Provisional size {W:g} × {H:g} × {D:g} mm</text>')
            else:
                parts.append(f'<text id="{name}-blurb" x="{uw / 2:.2f}" y="{uh * 0.78:.2f}" text-anchor="middle" '
                             f'style="font-family:Inter,sans-serif;font-size:{fs:.2f}px;fill:{ink}">{{{{BLURB}}}}</text>')
            smv, smi = svg_inner(KIT / 'study-mark-example-live.svg', f'{name}-sm')
            mw = min(uw * 0.55, 120); mh = mw * smv[3] / smv[2]
            parts.append(f'<svg x="{(uw - mw) / 2:.2f}" y="{uh - safe - mh - 2:.2f}" width="{mw:.2f}" height="{mh:.2f}" '
                         f'viewBox="{smv[0]} {smv[1]} {smv[2]} {smv[3]}">{smi}</svg>')
        # transform upright frame -> flat
        cx, cy = x + w / 2, y + h / 2
        tr = f'translate({cx:.2f} {cy:.2f}) rotate({rot}) translate({-uw / 2:.2f} {-uh / 2:.2f})'
        bx, by, bw2, bh2 = p['bleed_rect']
        groups.append(f'<clipPath id="clip-{name}"><rect x="{bx}" y="{by}" width="{bw2}" height="{bh2}"/></clipPath>'
                      f'<g id="art-{name}" clip-path="url(#clip-{name})"><g transform="{tr}">{"".join(parts)}</g></g>')
    # splice into dieline svg
    s = dl_svg.read_text()
    s = s.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
    a0 = s.index('id="layer-art">') + len('id="layer-art">')
    a1 = s.index('<g inkscape:groupmode="layer" inkscape:label="safe"')
    art = '\n' + '\n'.join(groups) + '\n</g>\n'
    s = s[:a0] + art + s[a1:]
    s = s.replace('<title>', f'<title>{job} flat · ', 1)
    (out / 'flat.svg').write_text(s)
    vbw = dj['viewBox'][2]; vbh = dj['viewBox'][3]
    cairosvg.svg2png(url=str(out / 'flat.svg'), write_to=str(out / 'flat.png'), output_width=int(round(vbw * 3)), output_height=int(round(vbh * 3)), unsafe=True)
    # art-only render for the atlas
    s2 = re.sub(r'<g inkscape:groupmode="layer" inkscape:label="(safe|glue|crease|cut|window|hang|guide|info|bleed)".*?\n</g>\n', '', s, flags=re.S)
    (out / '_atlas-src.svg').write_text(s2)
    ppm = cfg.get('atlas_ppm', min(3.0, 7000 / max(vbw, vbh)))
    hi = TMP / f'{jd}-flat-hi.png'
    cairosvg.svg2png(url=str(out / '_atlas-src.svg'), write_to=str(hi), output_width=int(vbw * ppm), output_height=int(vbh * ppm), unsafe=True)
    (out / '_atlas-src.svg').unlink()
    r = subprocess.run([PY, str(VP / 'tools/flat_to_texture.py'), str(out / 'dieline.json'), '--art', str(hi),
                        '-o', str(out / 'atlas.png'), '--status', 'ready'], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-1500:])
    aj = json.load(open(out / 'atlas.json'))
    flat_rel = str((out / 'flat.svg').relative_to(REPO))
    def fix(o):
        if isinstance(o, dict):
            if isinstance(o.get('path'), str) and o['path'].endswith('-flat-hi.png'):
                return {'path': flat_rel, 'sha256': sha(out / 'flat.svg'), 'commit': None,
                        'note': 'art layer of flat.svg rendered at the atlas source px/mm (cut, crease and guide layers removed); regenerate with tools/workers/n7-B/flatbuild.py'}
            return {k: fix(v) for k, v in o.items()}
        if isinstance(o, list):
            return [fix(v) for v in o]
        if isinstance(o, str):
            if o.endswith('-flat-hi.png'):
                return flat_rel + ' (art layer render)'
            if o.startswith(str(REPO) + '/'):
                return o[len(str(REPO)) + 1:]
        return o
    aj = fix(aj)
    sj = json.dumps(aj, indent=1, ensure_ascii=False)
    assert not any(k in sj for k in ('/' + 'tmp/', 'scratch' + 'pad'))
    (out / 'atlas.json').write_text(sj + '\n')
    if lowres:
        flags.append('lowres')
    if wins:
        flags.append('window')
    master = specs[0]
    q = json.load(open(fdir / 'face.json'))
    rec = {'job_id': job, 'status': 'ready', 'worker': 'N7-B', 'template': t,
           'package_format_spec': master['package_format'], 'package_mm': [W, H, D],
           'package_mm_spec': master['package_mm_WxHxD'], 'fixture': master.get('fixture_id'),
           'front_fit': mode, 'front_letterbox_colour': lb if mode == 'meet' else None, 'flood_colour': flood,
           'lettering': {'source': str((fdir / 'type.svg').relative_to(REPO)), 'embedded': 'live SVG (nested <svg>, ids prefixed)',
                         'contrast_band': band},
           'study_mark': str((KIT / 'study-mark-example-live.svg').relative_to(REPO)),
           'faces': [{'file': str(p.relative_to(REPO)), 'sha256': sha(p), 'px': list(Image.open(p).size),
                      'panel': ('front' if f == FRONT else next((k for k, v in faces_by_panel.items() if f in v), None))}
                     for f, p in face_src.items()],
           'master': q.get('master'), 'master_commit': COMMIT, 'master_sha256': q.get('master_sha256'),
           'windows_front_mm': wins, 'flags': flags, 'back_copy': {'text': cfg.get('copy'), 'source': cfg.get('copy_src'), 'claims': 'none'}, 'provisional_size': True, 'lowres': lowres, 'notes': cfg.get('notes', ''),
           'outputs': ['flat.svg', 'flat.png', 'atlas.png', 'atlas.json', 'dieline.svg', 'dieline.json'],
           'flat_png_px_per_mm': 3.0, 'atlas_source_px_per_mm': round(ppm, 3),
           'tools': ['tools/dieline.py (imported)', 'tools/flat_to_texture.py', 'tools/workers/n7-B/flatbuild.py (from F4 build.py)']}
    (out / 'flat.json').write_text(json.dumps(rec, indent=1, ensure_ascii=False) + '\n')
    return out, flags, mode


if __name__ == '__main__':
    cfgs = json.load(open(Path(__file__).resolve().parent / 'cfg_flat.json'))
    sel = sys.argv[1:]
    for c in cfgs:
        if sel and c['job'] not in sel:
            continue
        o, fl, m = build(c)
        print(c['job'], m, fl)

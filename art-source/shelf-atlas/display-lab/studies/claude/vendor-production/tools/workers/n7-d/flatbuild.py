"""N7-D carrier flats: dieline + face art + type + short back copy -> flat.svg / flat.png / atlas."""
import sys, os, json, math, hashlib, subprocess, shutil, html, io, textwrap
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import REPO, VP, FACES, PY, COMMIT, SRC, task, sha
import cairosvg
from PIL import Image
import numpy as np

TOOLS = VP + '/tools'
FLATS = VP + '/derivatives/flats/n7'
TOOLREL = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/n7-d/flatbuild.py'
TMP = os.environ.get('VP_SCRATCH', os.path.join(VP, '_scratch')) + '/n7d'
os.makedirs(TMP, exist_ok=True)
def rel(p): return os.path.relpath(p, REPO)


def run(*a):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True, cwd=REPO)
    if r.returncode: raise SystemExit(r.stdout + r.stderr)
    return r.stdout


def median_edge(path):
    a = np.array(Image.open(path).convert('RGBA'))
    ring = np.concatenate([a[:4].reshape(-1, 4), a[-4:].reshape(-1, 4), a[:, :4].reshape(-1, 4), a[:, -4:].reshape(-1, 4)])
    ring = ring[ring[:, 3] > 200]
    return '#%02x%02x%02x' % tuple(int(v) for v in np.median(ring[:, :3], 0))


def build(job, template, args, face='face.png', span_deg=None, copy='', size_line='', ink='#1d1d1d', flood=None, paper=None, extras=None):
    """template 'label' (wrap) or 'pouch'. span_deg: angular span of the unwrapped face (labels).
    extras: optional linked overlays drawn on top of the face, each {'href': repo path, 'panel': name, 'rect': [x, y, w, h] mm
    relative to that panel, 'id': ...} (e.g. the Solweft trim strip)."""
    slug = job.replace('/', '__')
    out = os.path.join(FLATS, slug); os.makedirs(out, exist_ok=True)
    fdir = os.path.join(FACES, slug)
    face_p = os.path.join(fdir, face)
    if template == 'tag':
        write_tag(out, args, task(job)['title'])
    else:
        run(PY, TOOLS + '/dieline.py', template, *map(str, args), '--title', f'{task(job)["title"]} · provisional', '-o', os.path.join(out, 'dieline.svg'))
    dl = json.load(open(os.path.join(out, 'dieline.json')))
    vb = dl['viewBox']
    P = {}
    for p in dl['panels']:
        P.setdefault(p['name'], p)
    flood = flood or median_edge(face_p)
    paper = paper or flood
    href_face = os.path.relpath(face_p, out)
    href_type = os.path.relpath(os.path.join(fdir, 'type-outlined.svg'), out)
    fw, fh = Image.open(face_p).size
    parts = []
    # floods on every panel's bleed rect
    for p in dl['panels']:
        x, y, w, h = p['bleed_rect']
        parts.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" fill="{paper}"/>')
    notes = []
    if template == 'tag':
        fr = P['front']['rect']; B = P['back']['rect']
        s_ = min(fr[2] / fw, fr[3] / fh); w_, h_ = fw * s_, fh * s_
        parts.append(f'<image id="face" x="{fr[0] + (fr[2] - w_) / 2:.2f}" y="{fr[1] + (fr[3] - h_) / 2:.2f}" width="{w_:.2f}" height="{h_:.2f}" preserveAspectRatio="none" href="{href_face}"/>')
        copy_rect = [B[0] + 10, B[1] + B[3] * 0.42, B[2] - 16, B[3] * 0.52]
        type_rect = [B[0] + 10, B[1] + 3, B[2] - 16, B[3] * 0.36]
        notes.append('hang tag: front = face art (fitted), back = lettering + copy; hole at the left end')
    elif template == 'label':
        circ = args[1]; H = args[3]
        fr = P['front']['rect']; cx = fr[0] + fr[2] / 2
        span = circ * (span_deg / 360.0)
        art_h = span * fh / fw
        if art_h > H:   # face taller than the label: fit by height
            art_h = H; span = H * fw / fh
        ax, ay = cx - span / 2, (H - art_h) / 2
        parts.append(f'<image id="face" x="{ax:.2f}" y="{ay:.2f}" width="{span:.2f}" height="{art_h:.2f}" preserveAspectRatio="none" href="{href_face}"/>')
        notes.append(f'front art spans {span_deg} deg of the wrap ({span:.1f} mm) centred on FRONT')
        # lettering on LEFT, copy on RIGHT (wrap rule: BACK halves carry the seam)
        L = P['left']['rect']; R = P['right']['rect']
        lx0 = L[0] + 3; lw = max(10, (ax - 2) - lx0)
        rx0 = ax + span + 2; rw = max(10, R[0] + R[2] - 3 - rx0)
        copy_rect = [rx0, R[1] + 8, rw, H - 16]
        type_rect = [lx0, L[1] + H * 0.3, lw, H * 0.4]
    else:   # pouch: front gets the face, back gets type + copy (back panel is rotated 180 on the flat)
        fr = P['front']['rect']
        s = min(fr[2] / fw, fr[3] / fh); w, h = fw * s, fh * s
        parts.append(f'<image id="face" x="{fr[0] + (fr[2] - w) / 2:.2f}" y="{fr[1] + (fr[3] - h) / 2:.2f}" width="{w:.2f}" height="{h:.2f}" href="{href_face}"/>')
        B = P['back']['rect']
        copy_rect = [B[0] + 12, B[1] + B[3] * 0.48, B[2] - 24, B[3] * 0.4]
        type_rect = [B[0] + 12, B[1] + B[3] * 0.12, B[2] - 24, B[3] * 0.3]
        notes.append('back panel art is drawn upright here, then the group is turned 180 deg to match the flat')
    for ex in (extras or []):
        pr = P[ex.get('panel', 'front')]['rect']; ex_x, ex_y, ex_w, ex_h = ex['rect']
        href = os.path.relpath(os.path.join(REPO, ex['href']), out)
        parts.append(f'<image id="{ex.get("id", "extra")}" x="{pr[0] + ex_x:.2f}" y="{pr[1] + ex_y:.2f}" width="{ex_w:.2f}" height="{ex_h:.2f}" preserveAspectRatio="none" href="{href}"/>')
        notes.append(f'{ex.get("id", "extra")}: {ex.get("note", ex["href"])}')
    # type (outlined SVG, linked)
    tw, th = json.load(open(os.path.join(fdir, 'type-outlined.json')))['output_size'] if os.path.exists(os.path.join(fdir, 'type-outlined.json')) else (0, 0)
    tparts = []
    if tw:
        x, y, w, h = type_rect
        s = min(w / tw, h / th); W2, H2 = tw * s, th * s
        tparts.append(f'<image id="type" x="{x + (w - W2) / 2:.2f}" y="{y + (h - H2) / 2:.2f}" width="{W2:.2f}" height="{H2:.2f}" href="{href_type}"/>')
    # copy (live text) + provisional size line
    x, y, w, h = copy_rect
    fs = min(5.0, w / 9)
    while True:
        per = max(8, int(w / (fs * 0.55)))
        lines = textwrap.wrap(copy, per)
        if len(lines) * fs * 1.25 + fs * 1.4 <= h or fs <= 1.6:
            break
        fs *= 0.92
    tsp = ''.join(f'<tspan x="{x + w / 2:.2f}" dy="{fs * 1.25 if i else 0:.2f}">{html.escape(l)}</tspan>' for i, l in enumerate(lines))
    tparts.append(f'<text id="copy" x="{x + w / 2:.2f}" y="{y + fs:.2f}" font-family="Inter, sans-serif" font-size="{fs:.2f}" fill="{ink}" text-anchor="middle">{tsp}</text>')
    tparts.append(f'<text id="size" x="{x + w / 2:.2f}" y="{y + h - 1:.2f}" font-family="Inter, sans-serif" font-size="{fs * 0.6:.2f}" fill="{ink}" text-anchor="middle">{html.escape(size_line)}</text>')
    if template == 'pouch':
        B = P['back']['rect']; cxb, cyb = B[0] + B[2] / 2, B[1] + B[3] / 2
        tparts = [f'<g id="back-art" transform="rotate(180 {cxb:.2f} {cyb:.2f})">'] + tparts + ['</g>']
    art = '\n  '.join(parts + tparts)
    # dieline layers inline (same mm coordinates), minus its placeholder art layer
    import re as _re
    dsvg = open(os.path.join(out, 'dieline.svg')).read()
    defs = _re.search(r'<defs>.*?</defs>', dsvg, _re.S)
    body = dsvg[dsvg.index('>', dsvg.index('<svg')) + 1: dsvg.rindex('</svg>')]
    body = _re.sub(r'<defs>.*?</defs>', '', body, flags=_re.S)
    body = _re.sub(r'<title>.*?</title>', '', body, flags=_re.S)
    body = _re.sub(r'<rect[^>]*fill="#ffffff"[^>]*/>', '', body, count=1)
    body = _re.sub(r'<g [^>]*id="layer-art">.*?\n</g>\n', '', body, count=1, flags=_re.S)
    svg = (f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
           f'xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" width="{vb[2]}mm" height="{vb[3]}mm" viewBox="{" ".join(map(str, vb))}">\n'
           f'<title>{html.escape(task(job)["title"])} · flat · provisional size · game mm</title>\n'
           + (defs.group(0) + '\n' if defs else '') +
           f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="#ffffff"/>\n'
           f'<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art">\n  {art}\n</g>\n'
           f'<g id="dieline-layers">{body}</g>\n</svg>\n')
    open(os.path.join(out, 'flat.svg'), 'w').write(svg)
    # renders: flat.png (with dieline) at 3 px/mm; art-only render for the atlas
    def render(src_svg, dst, ppm, with_dl=True):
        txt = open(src_svg).read()
        if not with_dl:
            import re as _re
            txt = _re.sub(r'<g id="dieline-layers">.*</g>', '', txt, flags=_re.S)
        tmp = os.path.join(out, '.render.svg'); open(tmp, 'w').write(txt)
        try:
            cairosvg.svg2png(url=tmp, write_to=dst, output_width=int(vb[2] * ppm), output_height=int(vb[3] * ppm), unsafe=True)
        finally:
            os.remove(tmp)
    render(os.path.join(out, 'flat.svg'), os.path.join(out, 'flat.png'), 3)
    artpng = os.path.join(TMP, slug + '-art.png')
    render(os.path.join(out, 'flat.svg'), artpng, 6, with_dl=False)
    run(PY, TOOLS + '/flat_to_texture.py', os.path.join(out, 'dieline.json'), '--art', artpng, '-o', os.path.join(out, 'atlas.png'), '--max', '2048', '--status', 'ready')
    import fixatlas; fixatlas.fix(out)
    t = task(job); m = t['masters'][0]['image']
    dims = (f'wrap label, circumference {args[1]} x height {args[3]} game mm (container diameter {args[5]} mm)' if template == 'label' else
            f'pouch {args[1]} x {args[3]} game mm, gusset {args[5]} mm' if template == 'pouch' else
            f'hang tag {args[1]} x {args[3]} game mm, two faces')
    rec = {'job_id': job, 'kind': 'flat packaging (carrier)', 'status': 'ready', 'worker': 'N7-D', 'form': template,
           'template': f'{template} ' + ' '.join(map(str, args)), 'provisional_size': size_line,
           'master': m, 'master_commit': COMMIT, 'master_ref': 'codex/vendor-production@3fc7db0:' + m,
           'master_sha256': sha(os.path.join(SRC, m)),
           'faces': [{'path': rel(face_p), 'sha256': sha(face_p), 'px': [fw, fh], 'panel': 'front'}],
           'lettering': rel(os.path.join(fdir, 'type-outlined.svg')),
           'colours': {'paper': paper, 'ink': ink},
           'copy': {'blurb': copy, 'words': len(copy.split()), 'source': 'paraphrased from the master prompt; no claims'},
           'outputs': {'flat.svg': 'editable layered art, relative links to the face PNG, type SVG and dieline.svg',
                       'flat.png': '3 px/mm preview with the dieline', 'atlas.png': 'tools/flat_to_texture.py from the art layer at 6 px/mm, max 2048',
                       'dieline.svg/json': 'tools/dieline.py (its layers are also inlined in flat.svg, minus the placeholder art)'},
           'notes': notes, 'tool': {'script': TOOLREL, 'uses': ['tools/dieline.py', 'tools/flat_to_texture.py']}}
    json.dump(rec, open(os.path.join(out, 'flat.json'), 'w'), indent=2, ensure_ascii=False)
    open(os.path.join(out, 'dimensions.md'), 'w').write(
        f'# {t["title"]} · carrier flat\n\n**Provisional size.** {dims}. {size_line}. Game millimetres; set from the master\'s proportions, not measured from a model.\n\n'
        f'- Form: {template}\n- Front: `../../../faces/{slug}/{face}`\n- Lettering: `../../../faces/{slug}/type-outlined.svg`\n- Back copy ({len(copy.split())} words): {copy}\n')
    return out


def game(job, names=('face', 'mark')):
    slug = job.replace('/', '__'); fdir = os.path.join(FACES, slug)
    gout = os.path.join(VP, 'derivatives/game/faces', slug); os.makedirs(gout, exist_ok=True)
    t = task(job)
    for n in names:
        p = os.path.join(fdir, n + '.png')
        if not os.path.exists(p): continue
        kind = 'logo' if n.startswith('mark') else 'face'
        run(PY, TOOLS + '/game_derivative.py', p, '--kind', kind, '--out', gout, '--name', n, '--status', 'ready', '--title', t['title'])
        jp = os.path.join(gout, n + '.json'); j = json.load(open(jp)); j['wired'] = False; j['worker'] = 'N7-D'
        json.dump(j, open(jp, 'w'), indent=2, ensure_ascii=False)
    return gout


def write_tag(out, args, title):
    W, H = float(args[1]), float(args[3]); gap = 8.0; b = 3
    panels = []
    for n, x in (('front', 0.0), ('back', W + gap)):
        panels.append({'name': n, 'label': n.upper(), 'face': n, 'rot': 0, 'rect': [x, 0.0, W, H],
                       'bleed_rect': [x - b, -b, W + 2 * b, H + 2 * b], 'safe_rect': [x + 3, 3.0, W - 6, H - 6]})
    vb = [-15.0, -15.0, 2 * W + gap + 30, H + 30]
    hole_r = 2.0
    holes = [{'name': 'tag_hole', 'bbox': [p['rect'][0] + 4, H / 2 - hole_r, 2 * hole_r, 2 * hole_r]} for p in panels]
    d = {'template': 'tag', 'params': {'W': W, 'H': H, 'gap': gap}, 'units': 'mm', 'coords': 'SVG user units = mm, origin top-left, y down',
         'viewBox': vb, 'bleed': b, 'safe': 3, 'panels': panels, 'windows': [], 'glue': [], 'hang': holes, 'guides': [],
         'notes': ['Hand-built two-face hang tag (tools/dieline.py has no tag preset).'],
         'tool': 'tools/workers/n7-d/flatbuild.py (write_tag)'}
    json.dump(d, open(os.path.join(out, 'dieline.json'), 'w'), indent=1)
    cut = ''.join(f'<rect x="{p["rect"][0]}" y="0" width="{W}" height="{H}" rx="3" style="fill:none;stroke:#e4002b;stroke-width:0.5"/>' for p in panels)
    hole = ''.join(f'<circle cx="{h["bbox"][0] + hole_r}" cy="{H / 2}" r="{hole_r}" style="fill:#ffffff;stroke:#92278f;stroke-width:0.6"/>' for h in holes)
    svg = (f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" '
           f'width="{vb[2]}mm" height="{vb[3]}mm" viewBox="{" ".join(map(str, vb))}">\n<title>{html.escape(title)} · hang tag · provisional · game mm</title>\n'
           f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="#ffffff"/>\n'
           f'<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art">\n</g>\n'
           f'<g inkscape:groupmode="layer" inkscape:label="cut" id="layer-cut">{cut}</g>\n'
           f'<g inkscape:groupmode="layer" inkscape:label="hang" id="layer-hang">{hole}</g>\n</svg>\n')
    open(os.path.join(out, 'dieline.svg'), 'w').write(svg)

"""N7-B printed carriers: flow wrappers, cup sleeves, labels. Flat SVG (mm), 3 px/mm preview, 1024 atlas, provenance."""
import io, json, math, os, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
import cairosvg

HERE = Path(__file__).resolve().parent
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip())
V = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
sys.path.insert(0, str(REPO / V / 'tools/workers/hang'))
import hang as H  # noqa: E402  (Art, text, wrap, helpers)
H.OUT = REPO / V / 'derivatives/flats/n7'
from hang import Art, text, wrap, f, sha, gitc  # noqa: E402

BR = 'claude/vendor-production'
MASTER_COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
B = 3.0
CUT = 'fill:none;stroke:#e4002b;stroke-width:0.35'
CREASE = 'fill:none;stroke:#00a651;stroke-width:0.3;stroke-dasharray:3 1.5'
GUIDE = 'fill:none;stroke:#2e3192;stroke-width:0.25;stroke-dasharray:1 1'
TOOL = V + 'tools/workers/n7-B/n7carrier.py'


def zigzag(x0, x1, y, depth, step=4.0, up=True):
    pts, x, k = [], x0, 0
    while x < x1 - 1e-6:
        pts.append((x, y if k % 2 == 0 else (y - depth if up else y + depth)))
        x = min(x1, x + step / 2); k += 1
    pts.append((x1, y))
    return pts


def save_all(A, svg, vbw, vbh, faces, rec, md, flood, panels_for_atlas):
    (A.out / 'flat.svg').write_text(svg)
    cairosvg.svg2png(url=str(A.out / 'flat.svg'), write_to=str(A.out / 'flat.png'),
                     output_width=int(round(vbw * 3)), output_height=int(round(vbh * 3)), unsafe=True)
    # atlas: render each face upright from its own SVG group, pack side by side in 1024²
    pad = 8
    tw = sum(p['w'] for p in panels_for_atlas); th = max(p['h'] for p in panels_for_atlas)
    k = min((1024 - (len(panels_for_atlas) + 1) * pad) / tw, (1024 - 2 * pad) / th)
    atlas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); uv = {}; x = pad
    for p in panels_for_atlas:
        w, h = p['w'], p['h']
        clip = p.get('clip') or f'<rect width="{f(w)}" height="{f(h)}"/>'
        sv = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {f(w)} {f(h)}" '
              f'width="{f(w)}" height="{f(h)}"><defs><clipPath id="m">{clip}</clipPath></defs><g clip-path="url(#m)">'
              f'<rect width="{f(w)}" height="{f(h)}" fill="{flood}"/>{p["content"]}</g></svg>')
        tmp = A.out / '_face.svg'; tmp.write_text(sv)
        pw, ph = int(round(w * k)), int(round(h * k))
        png = cairosvg.svg2png(url=str(tmp), output_width=pw, output_height=ph, unsafe=True); tmp.unlink()
        im = Image.open(io.BytesIO(png)).convert('RGBA')
        atlas.alpha_composite(im, (x, pad))
        uv[p['name']] = {'rect_px': [x, pad, pw, ph], 'size_mm': [w, h],
                         'uv': [round(x / 1024, 5), round(pad / 1024, 5), round((x + pw) / 1024, 5), round((pad + ph) / 1024, 5)],
                         'uv_gl': [round(x / 1024, 5), round(1 - (pad + ph) / 1024, 5), round((x + pw) / 1024, 5), round(1 - pad / 1024, 5)]}
        x += pw + pad
    atlas.save(A.out / 'atlas.png', optimize=True)
    (A.out / 'atlas.json').write_text(json.dumps({'job_id': rec['job_id'], 'size': [1024, 1024], 'px_per_mm': round(k, 4), 'faces': uv,
        'uv_note': 'uv: v down (glTF / three.js flipY=false); uv_gl: v up; faces upright as seen on the shelf',
        'source': V + f'derivatives/flats/n7/{A.jd}/flat.svg'}, indent=1) + '\n')
    rec['sources'] = {str(p.relative_to(REPO)): {'branch': BR, 'commit': gitc(p), 'sha256': sha(p)} for p in A.used.values()}
    rec['tool'] = {'script': TOOL, 'helpers': V + 'tools/workers/hang/hang.py', 'branch': BR, 'renderer': 'cairosvg'}
    rec['outputs'] = ['flat.svg', 'flat.png (3 px/mm)', 'atlas.png (1024²)', 'atlas.json', 'flat.json', 'dimensions.md']
    s = json.dumps(rec, indent=1, ensure_ascii=False)
    assert not any(k in s for k in ('/' + 'tmp/', 'scratch' + 'pad'))
    (A.out / 'flat.json').write_text(s + '\n')
    (A.out / 'dimensions.md').write_text('\n'.join(md) + '\n')


def head(vbw, vbh, title):
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="{f(vbw)}mm" height="{f(vbh)}mm" viewBox="0 0 {f(vbw)} {f(vbh)}">\n'
            f'<title>{title}</title>\n<rect width="100%" height="100%" fill="#ffffff"/>\n')


def layer(n, body):
    return f'<g inkscape:groupmode="layer" inkscape:label="{n}" id="layer-{n}">\n{body}\n</g>\n'


def flow_wrap(job, W, T, L, crimp, fin, flood, front_fn, back_fn, master, copy, copy_src, why, notes=''):
    """Flow-wrap film for a W x T x L product (pop): web = fin | back½ | side | FRONT | side | back½ | fin, crimps top and bottom."""
    A = Art(job)
    strips = [('fin-l', fin), ('back-l', W / 2), ('side-l', T), ('front', W), ('side-r', T), ('back-r', W / 2), ('fin-r', fin)]
    Wt = sum(s for _, s in strips); Ht = L + 2 * crimp
    ox, oy = B + 2, B + 4
    vbw, vbh = Wt + 2 * ox, Ht + 2 * oy + 10
    xs = {}; x = ox
    for n, s in strips:
        xs[n] = (x, s); x += s
    art = [f'<rect x="{f(ox - B)}" y="{f(oy - B)}" width="{f(Wt + 2 * B)}" height="{f(Ht + 2 * B)}" fill="{flood}"/>']
    # satin sheen bands
    art.append(f'<defs><linearGradient id="sheen" x1="0" x2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/>'
               f'<stop offset="0.5" stop-color="#ffffff" stop-opacity="0.07"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>')
    for n in ('side-l', 'side-r'):
        x0, s = xs[n]; art.append(f'<rect x="{f(x0)}" y="{f(oy)}" width="{f(s)}" height="{f(Ht)}" fill="url(#sheen)"/>')
    fx, _ = xs['front']
    front = front_fn(A, W, L)
    art.append(f'<g id="art-front" transform="translate({f(fx)} {f(oy + crimp)})">{front}</g>')
    # back: the two halves meet at the fin seam, so the back copy is set across the seam-free half on the left
    back = back_fn(A, W, L)
    bx, _ = xs['back-l']
    art.append(f'<g id="art-back-left-half" transform="translate({f(bx - W / 2)} {f(oy + crimp)})"><clipPath id="cbl"><rect x="{f(W / 2)}" y="0" width="{f(W / 2)}" height="{f(L)}"/></clipPath><g clip-path="url(#cbl)">{back}</g></g>')
    bx2, _ = xs['back-r']
    art.append(f'<g id="art-back-right-half" transform="translate({f(bx2)} {f(oy + crimp)})"><clipPath id="cbr"><rect x="0" y="0" width="{f(W / 2)}" height="{f(L)}"/></clipPath><g clip-path="url(#cbr)">{back}</g></g>')
    # cut: outline with zigzag crimp edges
    top = zigzag(ox, ox + Wt, oy, 2.0, up=False)
    bot = zigzag(ox, ox + Wt, oy + Ht, 2.0, up=True)
    d = 'M' + ' L'.join(f'{f(a)} {f(b)}' for a, b in top) + ' L' + ' L'.join(f'{f(a)} {f(b)}' for a, b in reversed(bot)) + ' Z'
    cut = f'<path d="{d}" style="{CUT}"/>'
    creases = []
    for n in ('back-l', 'side-l', 'front', 'side-r', 'back-r', 'fin-r'):
        x0, _ = xs[n]; creases.append(f'<line x1="{f(x0)}" y1="{f(oy)}" x2="{f(x0)}" y2="{f(oy + Ht)}" style="{CREASE}"/>')
    creases += [f'<line x1="{f(ox)}" y1="{f(oy + crimp)}" x2="{f(ox + Wt)}" y2="{f(oy + crimp)}" style="{GUIDE}"/>',
                f'<line x1="{f(ox)}" y1="{f(oy + Ht - crimp)}" x2="{f(ox + Wt)}" y2="{f(oy + Ht - crimp)}" style="{GUIDE}"/>']
    title = f'{job} · flow wrapper · provisional size {W:g} × {T:g} × {L:g} mm product'
    info = text([title + f' · web {Wt:g} × {Ht:g} mm · crimp {crimp:g} · fin {fin:g}'], 2, vbh - 3, 2.6, '#555555', 400, anchor='start')
    svg = head(vbw, vbh, title) + layer('art', '\n'.join(art)) + layer('crease', '\n'.join(creases)) + layer('cut', cut) + layer('info', info) + '</svg>\n'
    rec = {'job_id': job, 'status': 'ready', 'worker': 'N7-B', 'carrier': 'flow wrapper (ice-pop film)', 'carrier_reason': why,
           'product_mm': [W, T, L], 'web_mm': [Wt, Ht], 'crimp_mm': crimp, 'fin_mm': fin, 'provisional_size': True,
           'flood_colour': flood, 'back_copy': {'text': copy, 'words': len(copy.split()), 'source': copy_src, 'claims': 'none'},
           'master': {'path': master['path'], 'ref': 'codex/vendor-production@3fc7db0:' + master['path'], 'commit': MASTER_COMMIT, 'sha256': master['sha256']},
           'notes': notes}
    md = [f'# {job} · flow wrapper', '', 'Provisional size, game mm. ' + why, '', '| Item | mm |', '|---|---|',
          f'| Product (pop, W × T × L) | {W:g} × {T:g} × {L:g} |', f'| Web (around × along) | {Wt:g} × {Ht:g} |',
          f'| Panels left to right | fin {fin:g} · back½ {W / 2:g} · side {T:g} · FRONT {W:g} · side {T:g} · back½ {W / 2:g} · fin {fin:g} |',
          f'| Crimp seals | {crimp:g} top and bottom, serrated |', f'| Bleed | {B:g} |', '',
          f'- Back copy: “{copy}”', '- The two back halves meet at the fin seal; the back art is split across them so it reads whole when sealed.',
          '- Sizes are provisional; Astra owns the final numbers.']
    pa = [dict(name='front', w=W, h=L, content=front), dict(name='back', w=W, h=L, content=back)]
    save_all(A, svg, vbw, vbh, None, rec, md, flood, pa)
    return A.out


def cup_sleeve(job, top_d, bot_d, h, overlap, flood, art_fn, master, copy, copy_src, why, notes=''):
    """Conical cup sleeve (arc band) for a cup with top/bottom diameters at the sleeve's top/bottom edges."""
    A = Art(job)
    r1, r2 = bot_d / 2, top_d / 2
    slant = math.hypot(h, r2 - r1)
    Rin = r1 * slant / (r2 - r1); Rout = Rin + slant
    theta = 2 * math.pi * r2 / Rout          # radians of the full wrap
    ov = overlap / Rout
    th = theta + ov
    # place the fan with its apex above, arc opening downward, centred
    cx = Rout * math.sin(th / 2) + B + 4; cy = B + 4 - (Rout - Rout * math.cos(th / 2)) * 0 + 0
    # bounding: arcs from angle -th/2..th/2 measured from straight down
    def P(R, a):
        return (cx + R * math.sin(a), cy0 + R * math.cos(a))
    cy0 = -Rin * math.cos(th / 2) + B + 6
    pts_out = [P(Rout, -th / 2 + i * th / 96) for i in range(97)]
    pts_in = [P(Rin, th / 2 - i * th / 96) for i in range(97)]
    ys = [p[1] for p in pts_out + pts_in]; xsx = [p[0] for p in pts_out + pts_in]
    vbw = max(xsx) + B + 6; vbh = max(ys) + B + 14
    poly = pts_out + pts_in
    d = 'M' + ' L'.join(f'{f(a)} {f(b)}' for a, b in poly) + ' Z'
    # unwrapped art: a W x h rectangle mapped onto the arc in thin slices (keeps the art editable as nested groups)
    Wa = Rout * th
    art_body = art_fn(A, Wa, slant, overlap)
    slices = []
    n = 96
    for i in range(n):
        a0 = -th / 2 + i * th / n; aw = th / n
        # slice i covers art x in [i*Wa/n, (i+1)*Wa/n]; rotate it about the apex
        jj = n - 1 - i                      # art runs right-to-left along the flat arc because the outer (top) edge is drawn at the bottom
        sx = jj * Wa / n
        am = a0 + aw / 2
        deg = -math.degrees(am)
        cl = f'cl{i}'
        slices.append(f'<g transform="translate({f(cx)} {f(cy0)}) rotate({f(deg)}) translate(0 {f(Rout)}) rotate(180) translate({f(-(sx + Wa / n / 2))} 0)">'
                      f'<clipPath id="{cl}"><rect x="{f(sx - 0.15)}" y="0" width="{f(Wa / n + 0.3)}" height="{f(slant)}"/></clipPath>'
                      f'<g clip-path="url(#{cl})"><use href="#sleeve-art" xlink:href="#sleeve-art"/></g></g>')
    art = (f'<defs><g id="sleeve-art">{art_body}</g><clipPath id="band"><path d="{d}"/></clipPath></defs>'
           f'<g clip-path="url(#band)"><path d="{d}" fill="{flood}"/>' + ''.join(slices) + '</g>')
    # art y=0 sits on the outer arc (the cup's top edge); the fan is drawn apex-up, so the flat shows the art upside down, as a real sleeve blank does.
    oa = th / 2 - ov
    g1, g2 = P(Rin, oa), P(Rout, oa)
    guide = f'<line x1="{f(g1[0])}" y1="{f(g1[1])}" x2="{f(g2[0])}" y2="{f(g2[1])}" style="{CREASE}"/>'
    title = f'{job} · cup sleeve · provisional size top Ø{top_d:g}, bottom Ø{bot_d:g}, {h:g} mm tall'
    info = text([title + f' · overlap {overlap:g} mm (dashed, glue)'], 2, vbh - 3, 2.6, '#555555', 400, anchor='start')
    svg = head(vbw, vbh, title) + layer('art', art) + layer('glue', guide) + layer('cut', f'<path d="{d}" style="{CUT}"/>') + layer('info', info) + '</svg>\n'
    rec = {'job_id': job, 'status': 'ready', 'worker': 'N7-B', 'carrier': 'cup sleeve (conical arc band)', 'carrier_reason': why,
           'cup_mm': {'top_d': top_d, 'bottom_d': bot_d, 'sleeve_h': h}, 'arc': {'R_inner': round(Rin, 2), 'R_outer': round(Rout, 2),
           'angle_deg': round(math.degrees(th), 2), 'overlap_mm': overlap, 'unwrapped_art_mm': [round(Wa, 2), round(slant, 2)]},
           'provisional_size': True, 'flood_colour': flood,
           'back_copy': {'text': copy, 'words': len(copy.split()), 'source': copy_src, 'claims': 'none'},
           'master': {'path': master['path'], 'ref': 'codex/vendor-production@3fc7db0:' + master['path'], 'commit': MASTER_COMMIT, 'sha256': master['sha256']},
           'notes': notes}
    md = [f'# {job} · cup sleeve', '', 'Provisional size, game mm. ' + why, '', '| Item | mm |', '|---|---|',
          f'| Cup at sleeve top / bottom | Ø{top_d:g} / Ø{bot_d:g} |', f'| Sleeve height (vertical) / slant | {h:g} / {slant:.1f} |',
          f'| Arc radii inner / outer | {Rin:.1f} / {Rout:.1f} |', f'| Arc angle incl. overlap | {math.degrees(th):.1f}° |',
          f'| Glue overlap | {overlap:g} at the right end |', '',
          f'- Back copy: “{copy}”', '- The art is laid out as an unwrapped rectangle and bent onto the arc in 96 slices of the same <g id="sleeve-art">, so it stays editable in one place.',
          '- Sizes are provisional; Astra owns the final numbers.']
    pa = [dict(name='wrap', w=Wa, h=slant, content=art_body)]
    save_all(A, svg, vbw, vbh, None, rec, md, flood, pa)
    return A.out

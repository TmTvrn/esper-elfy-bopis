#!/usr/bin/env python3
"""Voltwink / Power Duo: new wordmark and derivative pack face for job gear/chargepoint-mini-packs (id unchanged).

Astra, issue #1, 00:15: "Let's call the vendor Voltwink, product Power Duo, no change to IDs or provenance. Please
cut a fresh Voltwink wordmark and replace only the derivative pack face and shelf mark where ChargePoint appears.
Keep the cell inserts text-free." 00:17: "Voltwink needs the isolated horizontal at 693 x 140 px minimum,
transparent, white and electric lime."

Wordmark: VOLT in white, WINK in electric lime, set from Inter Display Black Italic outlines (SIL OFL 1.1) with
two original moves: the I of WINK is a lime lightning bolt and a four-point spark winks above it. No
real-company styling.

Outputs (derivatives/faces/gear__chargepoint-mini-packs/):
  mark.svg, mark.png (1386 x 280), mark-693x140.png, mark-459x93.png       transparent horizontal wordmark
  mark-powerduo.svg/.png (1386 x 420)                                       wordmark over POWER DUO
  type.svg (live text), type-outlined.svg (paths)
  face.png / face.json      the derivative pack face: the master art with its lettering band repainted (OpenCV
                            inpaint of the old wordmark area) and the Voltwink wordmark set in its place; the
                            printed POWER DUO line and the cells are the master's, untouched (cells stay text-free)
  proof.jpg / proof.json
Then game WebPs (derivatives/game/faces/gear__chargepoint-mini-packs/), the blister flat re-render
(tools/back_copy.py --render) and the pocket-volts surface with a text-free primary plate.

Regenerate:  VP_MASTERS=<checkout of codex/vendor-production> python tools/workers/voltwink/voltwink.py
"""
import io, json, os, subprocess, sys, hashlib
import numpy as np, cv2, cairosvg
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = subprocess.run(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
VPR = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
VP = os.path.join(REPO, VPR)
JOB = 'gear/chargepoint-mini-packs'
SLUG = 'gear__chargepoint-mini-packs'
D = os.path.join(VP, 'derivatives/faces', SLUG)
ARCH = os.path.join(VP, 'derivatives/faces/_archive', SLUG + '__chargepoint')
MASTER = 'art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/chargepoint-mini-packs.png'
MCOMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
MASTERS = os.environ.get('VP_MASTERS', REPO)
TOOLREL = VPR + '/tools/workers/voltwink/voltwink.py'
CMD = f'VP_MASTERS=<checkout of codex/vendor-production> python {TOOLREL}'
WHITE, LIME, INK = '#ffffff', '#b8ff1f', '#0a2b28'
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-BlackItalic.otf'
FONT_LINE = '/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf'
RENAME = ('Renamed from the reference name (archive: derivatives/faces/_archive/gear__chargepoint-mini-packs__chargepoint/) '
          'to Voltwink, product Power Duo (Astra, issue #1, 00:15 and 00:17). Job id and master provenance unchanged.')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rel = lambda p: os.path.relpath(p, REPO)


def glyph_paths(text, font, size, x0, base, tracking=0.0, skip=()):
    """Return [(char, d, x_start, advance)] for text set at `size` px (cap-height scale from the font's upem)."""
    f = TTFont(font); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upem = f['head'].unitsPerEm
    k = size / upem; x = x0; out = []
    for ch in text:
        gn = cmap[ord(ch)]; adv = f['hmtx'][gn][0] * k
        if ch not in skip:
            pen = SVGPathPen(gs)
            gs[gn].draw(TransformPen(pen, (k, 0, 0, -k, x, base)))
            out.append((ch, pen.getCommands(), x, adv))
        else:
            out.append((ch, None, x, adv))
        x += adv + tracking * size
    return out, x


def wordmark(size=200):
    """VOLT white + W, bolt, N, K lime. Returns (svg_body, width, height) in px at cap ~0.73*size."""
    base = size * 0.95
    a, xa = glyph_paths('VOLT', FONT, size, 0, base, tracking=-0.015)
    b, xb = glyph_paths('WINK', FONT, size, xa + size * 0.05, base, tracking=-0.015, skip=('I',))
    body = [f'<g id="volt" fill="{WHITE}">' + ''.join(f'<path d="{d}"/>' for _, d, _, _ in a) + '</g>',
            f'<g id="wink" fill="{LIME}">' + ''.join(f'<path d="{d}"/>' for _, d, _, _ in b if d) + '</g>']
    # the I of WINK: a slanted lightning bolt in the I's slot
    _, _, xi, adv = next(g for g in b if g[0] == 'I')
    cap = size * 0.727; top = base - cap; sl = 0.2   # italic slant
    def P(u, v):  # u across the slot (0..1), v down from cap top (0..1)
        y = top + v * cap
        return f'{xi + adv * 0.5 + (u - 0.5) * adv * 1.1 + (base - y) * sl:.1f},{y:.1f}'
    bolt = f'M{P(0.62, 0.0)} L{P(0.05, 0.58)} L{P(0.46, 0.58)} L{P(0.22, 1.0)} L{P(0.98, 0.36)} L{P(0.56, 0.36)} L{P(0.88, 0.0)} Z'
    body.append(f'<path id="bolt" d="{bolt}" fill="{LIME}"/>')
    # the wink: a four-point spark above the bolt
    cx = xi + adv * 0.5 + cap * 1.12 * sl + adv * 0.1; cy = top - size * 0.12; r = size * 0.14; q = r * 0.22
    spark = f'M{cx},{cy - r} Q{cx + q},{cy - q} {cx + r},{cy} Q{cx + q},{cy + q} {cx},{cy + r} Q{cx - q},{cy + q} {cx - r},{cy} Q{cx - q},{cy - q} {cx},{cy - r} Z'
    body.append(f'<path id="wink-spark" d="{spark}" fill="{WHITE}"/>')
    width = xb; height = base + size * 0.05
    return '\n'.join(body), width, height, top - r


def svg_wrap(body, bbox, w_px, h_px, pad=0.06):
    x0, y0, x1, y1 = bbox
    bw, bh = x1 - x0, y1 - y0
    s = min(w_px * (1 - 2 * pad) / bw, h_px * (1 - 2 * pad) / bh)
    tx = (w_px - bw * s) / 2 - x0 * s; ty = (h_px - bh * s) / 2 - y0 * s
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w_px}" height="{h_px}" viewBox="0 0 {w_px} {h_px}">\n'
            f'<title>Voltwink wordmark</title>\n<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">\n{body}\n</g>\n</svg>\n')


def bbox_of(svg_body, w, h, ymin):
    return (-6, ymin - 6, w + 6, h + 6)


def render(svg, path, w, h):
    cairosvg.svg2png(bytestring=svg.encode(), write_to=path, output_width=w, output_height=h)
    return Image.open(path)


def record(path, kind, extra):
    im = Image.open(path)
    rec = {'job_id': JOB, 'brand': 'Voltwink', 'product': 'Power Duo', 'output': rel(path), 'output_size': list(im.size),
           'alpha': im.mode == 'RGBA', 'kind': kind, 'status': 'ready', 'rename_note': RENAME,
           'master': MASTER, 'master_commit': MCOMMIT, 'master_ref': 'codex/vendor-production@3fc7db0:' + MASTER,
           'master_sha256': sha(os.path.join(MASTERS, MASTER)), 'tool': TOOLREL, 'regenerate': CMD}
    rec.update(extra)
    json.dump(rec, open(os.path.splitext(path)[0] + '.json', 'w'), indent=2, ensure_ascii=False)


def main():
    os.makedirs(D, exist_ok=True)
    body, w, h, ymin = wordmark()
    bb = bbox_of(body, w, h, ymin)
    colours = {'white': WHITE, 'electric_lime': LIME}
    for name, (W, H) in (('mark', (1386, 280)), ('mark-693x140', (693, 140)), ('mark-459x93', (459, 93))):
        svg = svg_wrap(body, bb, W, H, pad=0.04)
        if name == 'mark':
            open(os.path.join(D, 'mark.svg'), 'w').write(svg)
        p = os.path.join(D, name + '.png'); render(svg, p, W, H)
        record(p, 'mark', {'colours': colours, 'canvas': 'transparent', 'editable': rel(os.path.join(D, 'mark.svg')),
                           'size_rule': 'Astra 00:17: isolated horizontal, 693 x 140 px minimum; 1386 x 280 = 2x; 459 x 93 = the demo stamp',
                           'fonts': 'Inter Display Black Italic outlines (SIL OFL 1.1) + drawn bolt and spark'})
    # POWER DUO variant
    lw, lwid = glyph_paths('POWER DUO', FONT_LINE, 120, 0, 0, tracking=0.08)
    line = ''.join(f'<path d="{d}"/>' for _, d, _, _ in lw if d)
    k = (w * 0.62) / lwid
    pd_body = body + f'\n<g id="product-line" fill="{WHITE}" transform="translate({(w - lwid * k) / 2:.1f} {h + 120 * k * 1.05:.1f}) scale({k:.4f})">{line}</g>'
    svg = svg_wrap(pd_body, (-6, ymin - 6, w + 6, h + 120 * k * 1.15), 1386, 420, pad=0.04)
    open(os.path.join(D, 'mark-powerduo.svg'), 'w').write(svg)
    p = os.path.join(D, 'mark-powerduo.png'); render(svg, p, 1386, 420)
    record(p, 'mark (product-line variant)', {'colours': colours, 'canvas': 'transparent', 'editable': rel(os.path.join(D, 'mark-powerduo.svg'))})
    # type.svg (live) and type-outlined.svg
    live = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1386" height="420" viewBox="0 0 1386 420">\n<title>Voltwink Power Duo, live text</title>\n'
            f'<rect width="1386" height="420" fill="{INK}"/>\n'
            f'<text x="693" y="230" text-anchor="middle" font-family="Inter Display" font-weight="900" font-style="italic" font-size="230">'
            f'<tspan fill="{WHITE}">VOLT</tspan><tspan fill="{LIME}">WINK</tspan></text>\n'
            f'<text x="693" y="360" text-anchor="middle" font-family="Inter Display" font-weight="800" font-size="92" letter-spacing="7" fill="{WHITE}">POWER DUO</text>\n</svg>\n')
    open(os.path.join(D, 'type.svg'), 'w').write(live)
    outlined = svg.replace('<title>Voltwink wordmark</title>', '<title>Voltwink Power Duo, outlined</title>').replace(
        'viewBox="0 0 1386 420">', f'viewBox="0 0 1386 420">\n<rect width="1386" height="420" fill="{INK}"/>', 1)
    open(os.path.join(D, 'type-outlined.svg'), 'w').write(outlined)
    for n, note in (('type.svg', 'live text (Inter Display Black Italic / ExtraBold); the I-bolt and spark exist only in the outlined and mark files'),
                    ('type-outlined.svg', 'outlined: the drawn wordmark (with bolt and spark) over POWER DUO, on the card colour')):
        json.dump({'job_id': JOB, 'brand': 'Voltwink', 'product': 'Power Duo', 'output': rel(os.path.join(D, n)), 'note': note,
                   'rename_note': RENAME, 'tool': TOOLREL, 'regenerate': CMD, 'status': 'ready'},
                  open(os.path.join(D, n[:-4] + '.json'), 'w'), indent=2)
    build_face()
    proof()
    game()


def build_face():
    """Old face (archived) minus its lettering band, repainted by inpainting, plus the Voltwink wordmark."""
    old = os.path.join(ARCH, 'face.png')
    a = np.array(Image.open(old).convert('RGBA'))
    rgb = cv2.cvtColor(a[:, :, :3], cv2.COLOR_RGB2BGR)
    x0, y0, x1, y1 = 168, 128, 884, 292        # the printed icon + wordmark band on the card (face px)
    mask = np.zeros(rgb.shape[:2], np.uint8); mask[y0:y1, x0:x1] = 255
    # inpaint from a downscaled copy for a smooth card gradient, then add back fine card grain
    small = cv2.resize(rgb, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    msmall = cv2.resize(mask, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    fill = cv2.resize(cv2.inpaint(small, msmall, 6, cv2.INPAINT_TELEA), (rgb.shape[1], rgb.shape[0]), interpolation=cv2.INTER_CUBIC)
    fill = cv2.GaussianBlur(fill, (0, 0), 6)
    noise = np.random.default_rng(3).normal(0, 2.2, rgb.shape).astype(np.float32)
    feather = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 3)[..., None]
    out = rgb.astype(np.float32) * (1 - feather) + (fill.astype(np.float32) + noise) * feather
    a[:, :, :3] = cv2.cvtColor(out.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)
    face = Image.fromarray(a)
    mk = Image.open(os.path.join(D, 'mark.png')).convert('RGBA')
    bb = mk.getbbox(); mk = mk.crop(bb)
    tw = 660; mk = mk.resize((tw, round(mk.height * tw / mk.width)), Image.LANCZOS)
    face.alpha_composite(mk, ((x0 + x1) // 2 - tw // 2, (y0 + y1) // 2 - mk.height // 2))
    p = os.path.join(D, 'face.png'); face.save(p, optimize=True)
    oldrec = json.load(open(os.path.join(ARCH, 'face.json')))
    rec = {k: oldrec[k] for k in ('title', 'master_prompt', 'master_size', 'placement', 'crop_quad_tl_tr_br_bl', 'alpha', 'alpha_params') if k in oldrec}
    rec.update({'face': 'Voltwink POWER DUO die-cut peg card with blister (cells text-free, as printed)',
                'method': ('derived from the archived face (master cut-out, unchanged geometry); the reference icon and wordmark band '
                           f'[{x0}, {y0}, {x1}, {y1}] (face px) repainted with OpenCV inpaint (TELEA at 1/4 scale, blurred, card grain added, '
                           '3 px feather) and the Voltwink wordmark set in its place, 660 px wide; POWER DUO line and cells untouched'),
                'derived_from': {'path': rel(old), 'sha256': sha(old)}, 'replaced_band_px': [x0, y0, x1, y1],
                'wordmark': rel(os.path.join(D, 'mark.png'))})
    record(p, 'face', rec)


def proof():
    tp = os.path.join(os.environ.get('VP_SCRATCH', os.path.join(VP, '_scratch')), 'voltwink-type.png')
    os.makedirs(os.path.dirname(tp), exist_ok=True)
    cairosvg.svg2png(url=os.path.join(D, 'type-outlined.svg'), write_to=tp, output_height=400)
    import glob
    neigh = [q for q in sorted(glob.glob(os.path.join(VP, 'derivatives/faces/gear__*/face.png'))) if SLUG not in q][:3]
    subprocess.run([sys.executable, os.path.join(VP, 'tools/face_proof.py'), '--job', JOB, '--master', os.path.join(MASTERS, MASTER),
                    '--face', os.path.join(D, 'face.png'), '--mark', os.path.join(D, 'mark.png'), '--type', tp,
                    '--neighbors', *neigh, '--out', os.path.join(D, 'proof.jpg')], check=True, capture_output=True)
    json.dump({'job_id': JOB, 'brand': 'Voltwink', 'product': 'Power Duo', 'output': rel(os.path.join(D, 'proof.jpg')),
               'tool': VPR + '/tools/face_proof.py', 'driver': TOOLREL, 'neighbors': [rel(q) for q in neigh], 'status': 'ready', 'regenerate': CMD},
              open(os.path.join(D, 'proof.json'), 'w'), indent=2)


def game():
    g = os.path.join(VP, 'derivatives/game/faces', SLUG); os.makedirs(g, exist_ok=True)
    for n, kind in (('face', 'face'), ('mark', 'logo'), ('mark-powerduo', 'logo')):
        subprocess.run([sys.executable, os.path.join(VP, 'tools/game_derivative.py'), os.path.join(D, n + '.png'), '--kind', kind,
                        '--out', g, '--name', n, '--status', 'ready', '--title', 'Voltwink Power Duo'], check=True, capture_output=True)
        jp = os.path.join(g, n + '.json'); j = json.load(open(jp))
        j.update(brand='Voltwink', product='Power Duo', wired=False, rename_note=RENAME, driver=TOOLREL)
        json.dump(j, open(jp, 'w'), indent=2, ensure_ascii=False)


if __name__ == '__main__':
    main()

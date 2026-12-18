#!/usr/bin/env python3
"""Turn one of Neon's surface masters (nano/surfaces/briefs.tsv) into a print plate.

Usage
  surface_plate.py SLUG --master PATH [--master-file LOCAL] [--branch neon/vendor-art] [--commit SHA]
                   [--briefs briefs.tsv] [--out DIR] [--stand-in] [--size WxH]

  SLUG          row in briefs.tsv (e.g. moonmilk, petalwhip, prismmilk-flight).
  --master      repo path of the native master as committed on --branch, e.g.
                art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/01-night-market/moonmilk/moonmilk.png.
                The plate links this path (relative to the plate) and never edits or re-encodes the master.
  --master-file where to read the bytes now, when the master is not in this checkout (for example
                a separate checkout of neon/vendor-art). Defaults to REPO/--master.
  --branch / --commit  recorded with the master sha256 (commit defaults to `git rev-parse origin/<branch>`).
  --briefs      defaults to `git show origin/codex/vendor-production:coordination/vendor/nano/surfaces/briefs.tsv`.
  --out         defaults to derivatives/surfaces/<slug>/.
  --stand-in    dry run: status "stand-in" (use only with a scratch --out).
  --size        override the plate size in mm.

What it writes (all sizes are provisional game mm, labelled as such)
  plate.svg   Layers bottom to top: art (the master, linked, cropped only by clip paths), pairing
              (the parent job's small lockup or mark from derivatives/faces/<parent>/, linked),
              guide (fold line, keep-clear zones, rim), cut (outline, splits) and info.
  plate.png   3 px/mm preview of the whole plate with the guides.
  atlas.png + atlas.json  1024 px atlas of the printed faces (one per split field), uv v-down and uv_gl.
  plate.webp  the art with a transparent perimeter where the template is not rectangular (tools/game_derivative.py --kind sign).
  proof.jpg   tools/face_proof.py: master | plate face | pairing mark | plate, plus a 96 px mixed shelf row in colour and gray.
  plate.json  provenance: master path, branch, commit, sha256, pixel size; parent job; brief row; template; sizes.

Templates (picked from the brief's application text, first match wins)
  pair     "Paired ...", "... tags", "... swatches", "... cells": N equal fields (4 for "tags"), cut between them,
           the pairing mark repeated small in each field's lower corner.
  fold     "Folding sleeve", "Folded ... map": one rectangle, a fold line at the centre with an 8 mm
           keep-clear strip for anything we add (the art itself is untouched and crosses the fold).
  band     "band", "wrap", "liner", "rail": a wrap band; the master is repeated along the band at full band
           height (the briefs ask for edges that join), glue overlap at the end.
  round    "lid", "medallion", "seal", "coaster", "dial", "drum head", "cup", "compact", "door", "backplate",
           "under the tin lid", "patch": circular crop, rim ring 6 % of the radius, mark on the rim.
  drop     "handle": teardrop die-cut (the Icespore slush handle).
  panel    everything else (inserts, interiors, mats, floors, thresholds, reveals): rectangle with bleed.
Keepsake mode (--keepsake; automatic for waves 05 Nine Worlds and 06 Pocket Keepsakes, Astra 00:17)
  05 wide scenes: plate.png = plate-textfree.png = the centred 2:1 crop at native px, full width.
  06 squares: plate.png = the full square at native px; round.png = a 90 % diameter circle with alpha outside
  (anti-aliased). No lockup, type or packaging. plate.json records the scene/collectible pair id.
Postcard mode (--postcard; automatic for wave 07 Luna Line): plate.png = plate-textfree.png = the text-free 2:1
  crop at native px, preview.webp (512 px wide) and plate.json. No atlas, lockup or proof; the card back is Astra's.
Sizes come from the parent's N7 flat (derivatives/flats/n7/<parent>/ dieline json) when it has one:
round uses the jar or can diameter, band the label circumference and height, fold and panel the
label height or carton front. Otherwise a per-template default. Needs Pillow, numpy and cairosvg.
"""
import argparse, csv, glob, hashlib, io, json, math, os, re, shutil, subprocess, sys
from datetime import datetime, timezone
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(VP, *['..'] * 6))
VPR = os.path.relpath(VP, REPO)
BRIEFS_REF = 'origin/codex/vendor-production:coordination/vendor/nano/surfaces/briefs.tsv'
PXMM = 3.0
BLEED = 3.0
DEFAULTS = {'round': (90, 90), 'drop': (100, 120), 'fold': (240, 120), 'band': (360, 80), 'pair': (240, 120), 'panel': (240, 120)}
RULES = [('pair', r'\b(?:paired|tags|swatches|cells)\b'), ('fold', r'\b(?:folding sleeve|folded)\b'), ('drop', r'\bhandle\b'),
         ('band', r'\b(?:band|wrap|liner|rail)\b'),
         ('round', r'\b(?:lid|medallion|seal|coaster|dial|drum head|cup|compact|door|backplate|patch)\b'), ('panel', r'.')]


def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for c in iter(lambda: f.read(1 << 20), b''):
            h.update(c)
    return h.hexdigest()


def git(*a):
    return subprocess.run(['git', '-C', REPO] + list(a), capture_output=True, text=True).stdout.strip()


def briefs(path=None):
    text = open(path).read() if path else git('show', BRIEFS_REF)
    if not text:
        raise SystemExit('briefs.tsv not found: pass --briefs or fetch origin/codex/vendor-production')
    return {r['slug']: r for r in csv.DictReader(io.StringIO(text), delimiter='\t')}


def template_for(app):
    a = app.lower()
    for name, rx in RULES:
        if re.search(rx, a):
            return name
    return 'panel'


def parent_dims(parent):
    """Normalised sizes of the parent's N7 flat: {dia, circ, h, W, H, D} (any may be missing), plus the source.

    Reads derivatives/flats/n7/<parent with / -> __>/: the dieline json (dieline.json, flat-dieline.json) when present,
    then flat.json, whose fields differ between workers: template strings ("label --w C --h H --dia D"),
    package_mm_WxHxD / package_mm, dims_game_mm {circ|w, h, d}, label_mm / band_mm {circumference, height},
    bottle_mm / jar_mm {dia}, cup_mm {top_d, sleeve_h} (cup sleeves) and product_mm."""
    d = os.path.join(VP, 'derivatives', 'flats', 'n7', parent.replace('/', '__'))
    if not os.path.isdir(d):
        return {}, None
    out, used = {}, []

    def put(k, v, src):
        if v not in (None, '', 0) and k not in out:
            out[k] = float(v); used.append(f'{src}:{k}')
    for n in ('dieline.json', 'flat-dieline.json'):
        p = os.path.join(d, n)
        if os.path.exists(p):
            pp = json.load(open(p)).get('params', {})
            put('circ', pp.get('circumference'), n); put('h', pp.get('H') if pp.get('circumference') else None, n)
            put('dia', pp.get('dia'), n)
            if not pp.get('circumference'):
                put('W', pp.get('W'), n); put('H', pp.get('H'), n); put('D', pp.get('D'), n)
            break
    fp = os.path.join(d, 'flat.json')
    if os.path.exists(fp):
        f = json.load(open(fp))
        t = f.get('template') if isinstance(f.get('template'), str) else ''
        m = dict(re.findall(r'--(w|h|d|dia)\s+([\d.]+)', t))
        if t.startswith('label'):
            put('circ', m.get('w'), 'flat.json template'); put('h', m.get('h'), 'flat.json template'); put('dia', m.get('dia'), 'flat.json template')
        else:
            put('W', m.get('w'), 'flat.json template'); put('H', m.get('h'), 'flat.json template'); put('D', m.get('d'), 'flat.json template')
        pk = f.get('package_mm_WxHxD') or f.get('package_mm')
        if isinstance(pk, str) and 'x' in pk:
            pk = [float(v) for v in pk.split('x')]
        if isinstance(pk, list) and len(pk) >= 3:
            put('W', pk[0], 'flat.json package'); put('H', pk[1], 'flat.json package'); put('D', pk[2], 'flat.json package')
            if t.startswith('label') or f.get('template') == 'label':
                put('dia', pk[0], 'flat.json package')
        g = f.get('dims_game_mm') or {}
        put('circ', g.get('circ'), 'dims_game_mm'); put('h' if g.get('circ') else 'H', g.get('h'), 'dims_game_mm')
        put('W', g.get('w'), 'dims_game_mm'); put('D', g.get('d'), 'dims_game_mm')
        for k in ('label_mm', 'band_mm'):
            if isinstance(f.get(k), dict):
                put('circ', f[k].get('circumference'), k); put('h', f[k].get('height'), k)
        for k in ('bottle_mm', 'jar_mm'):
            if isinstance(f.get(k), dict):
                put('dia', f[k].get('dia'), k)
        cup = f.get('cup_mm')
        if isinstance(cup, dict):
            put('dia', cup.get('top_d'), 'cup_mm.top_d'); put('h', cup.get('sleeve_h'), 'cup_mm.sleeve_h')
            put('circ', math.pi * cup['top_d'] if cup.get('top_d') else None, 'cup_mm.top_d x pi')
    if 'dia' not in out and 'circ' in out:
        out['dia'] = round(out['circ'] / math.pi, 2); used.append('dia = circ / pi')
    return out, (f'{os.path.relpath(d, REPO)} ({", ".join(used)})' if out else None)


def plate_size(tpl, aspect, parent):
    pd, src = parent_dims(parent)
    W = H = None
    if tpl == 'round' and (pd.get('dia') or pd.get('W')):
        W = H = pd.get('dia') or pd['W']
    elif tpl == 'band' and pd.get('circ') and pd.get('h'):
        W, H = pd['circ'], pd['h']
    elif tpl in ('fold', 'panel', 'pair') and (pd.get('h') or pd.get('H')):
        H = pd.get('h') or pd['H']; W = H * aspect
    elif tpl == 'drop' and (pd.get('h') or pd.get('H')):
        H = pd.get('h') or pd['H']; W = H / 1.2
    if W is None:
        W, H = DEFAULTS[tpl]
        if tpl in ('fold', 'panel', 'pair'):
            W = H * aspect
        src = None
    return round(W, 2), round(H, 2), src


def pairing_asset(parent):
    d = os.path.join(VP, 'derivatives', 'faces', parent.replace('/', '__'))
    for n in ('mark-small.png', 'mark.png', 'type-outlined.svg'):
        p = os.path.join(d, n)
        if os.path.exists(p):
            if n == 'mark-small.png' and os.path.exists(os.path.join(d, 'mark.png')):
                w, h = Image.open(p).size
                if h > 1.2 * w:   # an upright (turned) lockup made for a slim pack: use the landscape mark on a plate
                    continue
            return p
    return None


def asset_size(p):
    if p.endswith('.svg'):
        vb = [float(v) for v in re.split(r'[\s,]+', re.search(r'viewBox="([^"]+)"', open(p).read()).group(1).strip())]
        return vb[2], vb[3]
    return Image.open(p).size


def drop_path(cx, cy, w, h):
    """Teardrop: round bottom, point at the top."""
    r = w / 2; by = cy + h / 2 - r
    ty = cy - h / 2
    return (f'M{cx:.2f},{ty:.2f} C{cx + r * 0.55:.2f},{ty + h * 0.28:.2f} {cx + r:.2f},{by - r * 0.55:.2f} {cx + r:.2f},{by:.2f} '
            f'A{r:.2f},{r:.2f} 0 1 1 {cx - r:.2f},{by:.2f} C{cx - r:.2f},{by - r * 0.55:.2f} {cx - r * 0.55:.2f},{ty + h * 0.28:.2f} {cx:.2f},{ty:.2f} Z')


def neon_meta(mfile, master):
    """metadata.json and prompt.txt beside the master (as Neon committed them), compared with our sha256."""
    d = os.path.dirname(mfile); md = os.path.join(d, 'metadata.json'); pt = os.path.join(d, 'prompt.txt')
    out = {}
    if os.path.exists(md):
        m = json.load(open(md))
        out = {'metadata_path': os.path.join(os.path.dirname(master), 'metadata.json'), 'metadata_sha256': sha(md),
               'model': m.get('model'), 'tool': m.get('tool'), 'pixel_size': [m.get('pixel_width'), m.get('pixel_height')],
               'submitted_aspect_ratio': m.get('submitted_aspect_ratio'), 'requested_aspect': m.get('requested_aspect'),
               'host_aspect_note': m.get('host_aspect_note'), 'input_path': m.get('input_path'), 'input_sha256': m.get('input_sha256'),
               'source_branch': m.get('source_branch'), 'source_revision': m.get('source_revision'),
               'neon_output_sha256': m.get('output_sha256'), 'our_sha256': sha(mfile)}
        out['sha256_match'] = out['neon_output_sha256'] == out['our_sha256']
    if os.path.exists(pt):
        out.update(prompt_path=os.path.join(os.path.dirname(master), 'prompt.txt'), prompt_sha256=sha(pt), prompt=open(pt).read().strip())
    return out or None


def mark_is_dark(pair):
    import numpy as np
    if not pair.endswith('.png'):
        return True
    a = np.asarray(Image.open(pair).convert('RGBA')).astype(float); m = a[..., 3] > 128
    rgb = a[..., :3][m]
    return float((0.2126 * rgb[:, 0] + 0.7152 * rgb[:, 1] + 0.0722 * rgb[:, 2]).mean()) < 128


def palette_extreme(mfile, light=True):
    """Lightest (or darkest) colour of the master's palette, as hex: a band that contrasts with the lockup."""
    import numpy as np
    rgb = np.asarray(Image.open(mfile).convert('RGB').resize((128, 128))).reshape(-1, 3).astype(float)
    l = 0.2126 * rgb[:, 0] + 0.7152 * rgb[:, 1] + 0.0722 * rgb[:, 2]
    sel = rgb[l >= np.percentile(l, 97)] if light else rgb[l <= np.percentile(l, 3)]
    c = sel.mean(0)
    return '#%02x%02x%02x' % tuple(int(v) for v in c)


def contrast_band(pair, mfile, force=False):
    """If the pairing lockup is light and the master is light, return a deep colour from the master's palette
    (force=True: always return it, e.g. for a printed rim)."""
    if not force and not pair.endswith('.png'):
        return None
    import numpy as np
    def lum_of(p, alpha_only):
        a = np.asarray(Image.open(p).convert('RGBA').resize((128, 128))).astype(float)
        m = a[..., 3] > 128 if alpha_only else np.ones(a.shape[:2], bool)
        rgb = a[..., :3][m]
        return rgb, (0.2126 * rgb[:, 0] + 0.7152 * rgb[:, 1] + 0.0722 * rgb[:, 2])
    rgb, lb = lum_of(mfile, False)
    if not force:
        _, lm = lum_of(pair, True)
        if lm.mean() < 170 or lb.mean() < 150:
            return None
    # darkest well-saturated colour of the master (the deepest plum/rose for Petalwhip)
    mx, mn = rgb.max(1), rgb.min(1); sat = (mx - mn) / np.maximum(mx, 1)
    cand = rgb[(sat > 0.25)]
    if len(cand) < 20:
        cand = rgb
    lc = 0.2126 * cand[:, 0] + 0.7152 * cand[:, 1] + 0.0722 * cand[:, 2]
    deep = cand[lc <= np.percentile(lc, 3)].mean(0)
    k = min(1.0, 70 / max(1.0, float(0.2126 * deep[0] + 0.7152 * deep[1] + 0.0722 * deep[2])))   # deepen to about L 70
    deep = deep * k
    return '#%02x%02x%02x' % tuple(int(v) for v in deep)


def build(slug, master, master_file=None, branch='neon/vendor-art', commit=None, briefs_path=None, out=None,
          stand_in=False, size=None, regen=None, clear_dia=None, demo_scale=None, role=None, reserve_front=None,
          fields_shape='rect'):
    B = briefs(briefs_path)
    if slug not in B:
        raise SystemExit(f'{slug}: not in briefs.tsv')
    row = B[slug]
    parent = row['parent']
    out = out or os.path.join(VP, 'derivatives', 'surfaces', slug)
    os.makedirs(out, exist_ok=True)
    mfile = master_file or os.path.join(REPO, master)
    if not os.path.exists(mfile):
        raise SystemExit(f'master not readable: {mfile}')
    iw, ih = Image.open(mfile).size
    a_w, a_h = [float(v) for v in row['aspect'].split(':')]
    aspect = a_w / a_h
    tpl = template_for(row['application'])
    if size:
        W, H = [float(v) for v in size.split('x')]; dsrc = '--size'
    else:
        W, H, dsrc = plate_size(tpl, aspect, parent)
    nfield = 4 if (tpl == 'pair' and re.search(r'tags', row['application'], re.I)) else 2
    # link paths relative to the plate
    master_link = os.path.relpath(os.path.join(REPO, master), out)
    pair = pairing_asset(parent)
    b = BLEED
    VBx, VBy, VBw, VBh = -b - 10, -b - 10, W + 2 * b + 20, H + 2 * b + 30
    art, pairing, guide, cut, defs, faces = [], [], [], [], [], []
    img_aspect = iw / ih

    def image(href, x, y, w, h, par='xMidYMid slice', extra=''):
        return (f'<image href="{href}" xlink:href="{href}" x="{x:.3f}" y="{y:.3f}" width="{w:.3f}" height="{h:.3f}" '
                f'preserveAspectRatio="{par}"{extra}/>')

    crop_note = ''; crop_rect = None
    band_16_9 = abs(aspect - 2.0) < 0.01 and abs(img_aspect - 16 / 9) < 0.02 and tpl in ('fold', 'panel', 'pair', 'band')
    if tpl == 'band' and band_16_9:
        img_aspect = 2.0   # the band template repeats the 2:1 band along the wrap
    src_k = iw / (W + 2 * b)   # master px per plate mm (source resolution)
    if tpl == 'round' and clear_dia:
        # lid with a printed rim: clear art inside the lip (clear_dia), a solid rim from the master's own palette outside it
        r = W / 2; cx, cy = W / 2, H / 2; rc = clear_dia / 2
        rim_col = contrast_band(None, mfile, force=True)
        defs.append(f'<clipPath id="clip-plate"><circle cx="{cx}" cy="{cy}" r="{rc}"/></clipPath>')
        art.append(f'<circle id="rim" cx="{cx}" cy="{cy}" r="{r + b}" fill="{rim_col}"/>'
                   f'<g clip-path="url(#clip-plate)">{image(master_link, cx - rc, cy - rc, 2 * rc, 2 * rc)}</g>')
        guide.append(f'<circle cx="{cx}" cy="{cy}" r="{rc}" fill="none" stroke="#2e3192" stroke-width="0.3" stroke-dasharray="1.5 1.5"><title>lip: clear art inside</title></circle>')
        cut.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#e4002b" stroke-width="0.5"/>')
        crop_note = f'circular crop of the full master into the {clear_dia:g} mm clear art area; {rim_col} rim (darkest master palette colour) out to {W:g} mm'
        src_k = iw / (2 * rc)
        faces.append(('top', [0, 0, W, H]))
        if pair:
            pw, ph = asset_size(pair); rimw = r - rc; mh = rimw * 0.5; mw = mh * pw / ph
            mw = min(mw, 2 * math.sqrt(max(1, (rc + rimw * 0.25) ** 2 - 1)) * 0.5); mh = mw * ph / pw
            pairing.append(image(os.path.relpath(pair, out), cx - mw / 2, cy + rc + (rimw - mh) / 2, mw, mh, 'xMidYMid meet'))
    elif tpl == 'round':
        r = W / 2; cx, cy = W / 2, H / 2
        defs.append(f'<clipPath id="clip-plate"><circle cx="{cx}" cy="{cy}" r="{r + b}"/></clipPath>')
        art.append(f'<g clip-path="url(#clip-plate)">{image(master_link, -b, -b, W + 2 * b, H + 2 * b)}</g>')
        rim = 0.06 * r
        guide.append(f'<circle cx="{cx}" cy="{cy}" r="{r - rim:.2f}" fill="none" stroke="#2e3192" stroke-width="0.3" stroke-dasharray="1.5 1.5"/>')
        cut.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#e4002b" stroke-width="0.5"/>')
        crop_note = 'circular crop of the full master (square master inscribed; corners fall outside the lid)'
        faces.append(('top', [0, 0, W, H]))
        if pair:
            pw, ph = asset_size(pair); mw = r * 0.55; mh = mw * ph / pw
            if mh > r * 0.22:
                mh = r * 0.22; mw = mh * pw / ph
            my = cy + r - rim / 2 - mh - 1.5
            band = contrast_band(pair, mfile)
            if band:   # light lockup on a light lid: a deep band from the master's own palette under it
                bx, bw = cx - mw / 2 - mh * 0.35, mw + mh * 0.7
                pairing.append(f'<rect id="pairing-band" x="{bx:.2f}" y="{my - mh * 0.12:.2f}" width="{bw:.2f}" height="{mh * 1.24:.2f}" '
                               f'rx="{mh * 0.62:.2f}" fill="{band}"><title>contrast band, colour from the master palette</title></rect>')
                crop_note += f'; pairing lockup set on a {band} band (darkest master palette colour) for contrast'
            pairing.append(image(os.path.relpath(pair, out), cx - mw / 2, my, mw, mh, 'xMidYMid meet'))
    elif tpl == 'drop':
        cx, cy = W / 2, H / 2
        d = drop_path(cx, cy, W, H)
        defs.append(f'<clipPath id="clip-plate"><path d="{d}"/></clipPath>')
        s = max(W, H) + 2 * b; src_k = iw / s
        art.append(f'<g clip-path="url(#clip-plate)">{image(master_link, cx - s / 2, cy + H / 2 - s + b, s, s)}</g>')
        cut.append(f'<path d="{d}" fill="none" stroke="#e4002b" stroke-width="0.5"/>')
        crop_note = 'teardrop die-cut over the master (art kept whole underneath the clip)'
        faces.append(('front', [0, 0, W, H]))
        if pair:
            pw, ph = asset_size(pair); mw = W * 0.4; mh = mw * ph / pw
            pairing.append(image(os.path.relpath(pair, out), cx - mw / 2, cy + H / 2 - W * 0.18 - mh, mw, mh, 'xMidYMid meet'))
    elif tpl == 'band':
        th = H + 2 * b; tw = th * img_aspect; src_k = (ih * (8 / 9 if band_16_9 else 1)) / th
        n = int(math.ceil((W + 2 * b) / tw)) + 1
        defs.append(f'<clipPath id="clip-plate"><rect x="{-b}" y="{-b}" width="{W + 2 * b}" height="{H + 2 * b}"/></clipPath>')
        if band_16_9:
            vb = f'0 {ih / 18:.2f} {iw} {ih * 8 / 9:.2f}'
            tile = lambda x0: (f'<svg x="{x0:.3f}" y="{-b}" width="{tw:.3f}" height="{th:.3f}" viewBox="{vb}" preserveAspectRatio="none">'
                               f'<image href="{master_link}" xlink:href="{master_link}" x="0" y="0" width="{iw}" height="{ih}"/></svg>')
            art.append('<g clip-path="url(#clip-plate)">' + ''.join(tile(-b + i * tw) for i in range(n)) + '</g>')
            crop_rect = {'band_2to1_px': [0, round(ih / 18, 2), iw, round(ih * 8 / 9, 2)], 'rule': 'Astra 23:54 centred 2:1 band, repeated along the band'}
        else:
            art.append('<g clip-path="url(#clip-plate)">' + ''.join(image(master_link, -b + i * tw, -b, tw, th, 'none')
                                                                  for i in range(n)) + '</g>')
        glue = 8.0
        cut.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="none" stroke="#e4002b" stroke-width="0.5"/>')
        guide.append(f'<rect x="{W - glue}" y="0" width="{glue}" height="{H}" fill="url(#hatch)" stroke="#8c8c8c" stroke-width="0.3"/>')
        crop_note = f'master repeated {n}x along the band at full band height (briefed edges join), glue overlap {glue} mm at the end'
        faces.append(('front', [0, 0, W, H]))
        if pair:
            pw, ph = asset_size(pair); mh = H * 0.22; mw = mh * pw / ph
            pairing.append(image(os.path.relpath(pair, out), W - glue - 4 - mw, H - 4 - mh, mw, mh, 'xMidYMid meet'))
    else:   # fold, pair, panel: rectangle(s)
        defs.append(f'<clipPath id="clip-plate"><rect x="{-b}" y="{-b}" width="{W + 2 * b}" height="{H + 2 * b}"/></clipPath>')
        if band_16_9:
            # Astra 23:54: 16:9 native master, critical art in the centred 2:1 band. Keep the full width (both edges
            # continue around the wrap), trim H/18 top and bottom. Width-locked placement, no stretch: the full master
            # width spans trim plus both side bleeds; the centred band lands on the trim height.
            # full master width = trim width (both wrap edges inside the cut); the 2:1 band = trim height. Top and bottom
            # bleed come from the master rows outside the band; side bleed repeats the edge column (no art lost).
            k = W / iw; ih_mm = ih * k; src_k = iw / W
            clip = 'clip-plate'
            if tpl == 'fold' and reserve_front:
                defs.append(f'<clipPath id="clip-back"><rect x="{W / 2}" y="{-b}" width="{W / 2 + b}" height="{H + 2 * b}"/></clipPath>'); clip = 'clip-back'
            elif tpl == 'pair' and fields_shape == 'round':
                fw0 = W / nfield; rr = min(fw0, H) / 2 - 2
                defs.append('<clipPath id="clip-seals">' + ''.join(f'<circle cx="{(i + 0.5) * fw0:.3f}" cy="{H / 2}" r="{rr + b:.3f}"/>' for i in range(nfield)) + '</clipPath>')
                clip = 'clip-seals'
            y_img = H / 2 - ih_mm / 2
            edge = lambda x0, col: (f'<svg x="{x0:.3f}" y="{y_img:.3f}" width="{b:.3f}" height="{ih_mm:.3f}" viewBox="{col} 0 1 {ih}" preserveAspectRatio="none">'
                                    f'<image href="{master_link}" xlink:href="{master_link}" x="0" y="0" width="{iw}" height="{ih}"/></svg>')
            art.append(f'<g clip-path="url({chr(35)}{clip})">{edge(-b, 0)}{edge(W, iw - 1)}{image(master_link, 0, y_img, W, ih_mm, "none")}</g>')
            band = [0, round(ih / 18, 2), iw, round(ih * 8 / 9, 2)]
            vis0 = max(0.0, (ih_mm / 2 - (H / 2 + b)) / k); vis1 = min(float(ih), (ih_mm / 2 + (H / 2 + b)) / k)
            crop_rect = {'band_2to1_px': band, 'visible_with_bleed_px': [0, round(vis0, 2), iw, round(vis1 - vis0, 2)],
                         'rule': 'Astra 23:54: centred 2:1 band of the 16:9 master, full width kept, H/18 trimmed top and bottom; master untouched (clip only)'}
            crop_note = (f'16:9 master: centred 2:1 band {band} (x, y, w, h px) = the trim at source resolution, full width kept for '
                         f'wrap continuity; side bleed repeats the edge column; master linked untouched')
        else:
            art.append(f'<g clip-path="url(#clip-plate)">{image(master_link, -b, -b, W + 2 * b, H + 2 * b)}</g>')
            if abs(img_aspect - (W + 2 * b) / (H + 2 * b)) > 0.03:
                crop_note = f'master {iw}x{ih} filled to the plate with an even trim (slice)'
            else:
                crop_note = 'master fills the plate plus bleed (no crop beyond the bleed)'
        if not (tpl == 'pair' and fields_shape == 'round'):
            cut.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="none" stroke="#e4002b" stroke-width="0.5"/>')
        if tpl == 'fold' and reserve_front:
            guide.append(f'<rect x="0" y="0" width="{W / 2}" height="{H}" fill="#ffffff" fill-opacity="0.6" stroke="#2e3192" stroke-width="0.4" stroke-dasharray="2 1.5"/>'
                         f'<text x="{W / 4}" y="{H / 2}" text-anchor="middle" font-family="Inter, sans-serif" font-size="{min(6, H / 10):.1f}" fill="#2e3192">front: {reserve_front}</text>')
            crop_note += f'; FRONT panel reserved ({reserve_front}); the Neon illustration prints on the reverse and around the cup'
        if tpl == 'fold':
            clear = 8.0
            guide.append(f'<line x1="{W / 2}" y1="0" x2="{W / 2}" y2="{H}" stroke="#00a651" stroke-width="0.5" stroke-dasharray="4 2"/>')
            guide.append(f'<rect x="{W / 2 - clear / 2}" y="0" width="{clear}" height="{H}" fill="#00a651" fill-opacity="0.08" stroke="none"><title>keep clear: fold</title></rect>')
            faces += [('front', [0, 0, W / 2, H]), ('back', [W / 2, 0, W / 2, H])]
            if pair:
                pw, ph = asset_size(pair); mh = H * 0.12; mw = mh * pw / ph
                pairing.append(image(os.path.relpath(pair, out), W - 5 - mw, H - 5 - mh, mw, mh, 'xMidYMid meet'))
        elif tpl == 'pair':
            fw = W / nfield
            if fields_shape == 'round':
                rr = min(fw, H) / 2 - 2
                for i in range(nfield):
                    cut.append(f'<circle cx="{(i + 0.5) * fw:.3f}" cy="{H / 2}" r="{rr:.3f}" fill="none" stroke="#e4002b" stroke-width="0.5"/>')
                    faces.append((f'seal-{i + 1}', [(i + 0.5) * fw - rr, H / 2 - rr, 2 * rr, 2 * rr]))
                    if pair:
                        pw, ph = asset_size(pair); mw = rr * 0.7; mh = mw * ph / pw
                        if mh > rr * 0.4:
                            mh = rr * 0.4; mw = mh * pw / ph
                        mx, my = (i + 0.5) * fw - mw / 2, H / 2 + rr * 0.92 - mh
                        bcol = palette_extreme(mfile, light=mark_is_dark(pair))
                        pairing.append(f'<rect x="{mx - mh * 0.2:.2f}" y="{my - mh * 0.08:.2f}" width="{mw + mh * 0.4:.2f}" height="{mh * 1.16:.2f}" rx="{mh * 0.3:.2f}" '
                                       f'fill="{bcol}"><title>contrast band from the master palette</title></rect>')
                        pairing.append(image(os.path.relpath(pair, out), mx, my, mw, mh, 'xMidYMid meet'))
                crop_note += f'; {nfield} separate round seals, each registered to its own half of the band and its own atlas face'
            else:
                for i in range(1, nfield):
                    cut.append(f'<line x1="{i * fw:.3f}" y1="0" x2="{i * fw:.3f}" y2="{H}" stroke="#e4002b" stroke-width="0.5"/>')
                for i in range(nfield):
                    faces.append((f'field-{i + 1}', [i * fw, 0, fw, H]))
                    if pair:
                        pw, ph = asset_size(pair); mh = H * 0.1; mw = min(mh * pw / ph, fw * 0.4); mh = mw * ph / pw
                        pairing.append(image(os.path.relpath(pair, out), (i + 1) * fw - 4 - mw, H - 4 - mh, mw, mh, 'xMidYMid meet'))
                crop_note += f'; cut into {nfield} equal fields, each its own atlas face'
        else:
            faces.append(('front', [0, 0, W, H]))
            if pair:
                pw, ph = asset_size(pair); mh = H * 0.1; mw = mh * pw / ph
                pairing.append(image(os.path.relpath(pair, out), W - 5 - mw, H - 5 - mh, mw, mh, 'xMidYMid meet'))
    status = 'stand-in' if stand_in else 'ready'
    info = (f'<text x="0" y="{H + b + 8:.2f}" font-family="Inter, sans-serif" font-size="3.2" fill="#333">'
            f'{slug} · {row["application"]} · {tpl} · provisional size {W:g}×{H:g} game mm · parent {parent} · {status}</text>')
    hatch = ('<pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
             '<rect width="3" height="3" fill="#d9d9d9" fill-opacity="0.5"/><line x1="0" y1="0" x2="0" y2="3" stroke="#8c8c8c" stroke-width="0.5"/></pattern>')
    L = lambda n, body, lock=False: (f'<g inkscape:groupmode="layer" inkscape:label="{n}" id="layer-{n}"'
                                     + (' sodipodi:insensitive="true"' if lock else '') + f'>{body}</g>\n')
    svg = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
           f'xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" '
           f'width="{VBw:.2f}mm" height="{VBh:.2f}mm" viewBox="{VBx:.2f} {VBy:.2f} {VBw:.2f} {VBh:.2f}">\n'
           f'<title>{slug} · {row["application"]}</title>\n<defs>{hatch}{"".join(defs)}</defs>\n'
           + L('art', ''.join(art)) + L('pairing', ''.join(pairing)) + L('guide', ''.join(guide), True)
           + L('cut', ''.join(cut)) + L('info', info, True) + '</svg>\n')
    open(os.path.join(out, 'plate.svg'), 'w').write(svg)
    # renders (scratch copies with absolute links; the committed SVG keeps relative ones)
    import cairosvg
    absd = os.path.abspath(out)
    tmpdir = os.environ.get('VP_SCRATCH') or os.path.join(VP, '_scratch')
    os.makedirs(tmpdir, exist_ok=True)
    render_master = os.path.abspath(mfile); render_note = None
    raw = open(mfile, 'rb').read()
    if not raw.startswith(b'\x89PNG') and b'<svg' in raw:
        # cairosvg treats any image whose bytes contain '<svg' as SVG; Neon's JPEGs carry an embedded metadata
        # block that does. Render from a lossless PNG copy of the decoded pixels; the plate still links the master.
        render_master = os.path.join(tmpdir, f'surface-{slug}-master-render.png')
        Image.open(mfile).convert('RGB').save(render_master)
        render_note = 'master bytes contain an embedded metadata block with "<svg"; previews and atlas rendered from a lossless PNG decode of the pixels (not kept); plate.svg links the untouched master'

    def absolute(s):
        def fix(m):
            p = os.path.normpath(os.path.join(absd, m.group(2)))
            if os.path.normpath(os.path.join(REPO, master)) == p:
                p = render_master
            return f'{m.group(1)}="{p}"'
        return re.sub(r'((?:xlink:)?href)="(?!#|data:|/|https?:)([^"]+)"', fix, s)
    def render_layers(layers, size_px):
        """Render only the given layers over the trim (0..W, 0..H) at size_px, transparent elsewhere."""
        keep = '|'.join(layers)
        sv = re.sub(r'(<g\b[^>]*id="layer-(?!(?:' + keep + r')")[a-z]+")', r'\1 style="display:none"', absolute(svg))
        sv = re.sub(r'width="[^"]+mm" height="[^"]+mm" viewBox="[^"]+"', f'width="{W:g}mm" height="{H:g}mm" viewBox="0 0 {W:g} {H:g}"', sv, count=1)
        t = os.path.join(tmpdir, f'surface-{slug}-{"-".join(layers)}.svg'); open(t, 'w').write(sv)
        return Image.open(io.BytesIO(cairosvg.svg2png(url=t, output_width=size_px[0], output_height=size_px[1], unsafe=True))).convert('RGBA')
    tv = os.path.join(tmpdir, f'surface-{slug}-view.svg'); open(tv, 'w').write(absolute(svg))
    png = cairosvg.svg2png(url=tv, output_width=round(VBw * PXMM), output_height=round(VBh * PXMM), unsafe=True)
    Image.open(io.BytesIO(png)).convert('RGBA').save(os.path.join(out, 'plate-preview.png'))
    # text-free plate: art layer only (no pairing lockup, no guide/info lettering), same framing as plate.png
    tf_svg = re.sub(r'(<g\b[^>]*id="layer-(?!art"|cut")[a-z]+")', r'\1 style="display:none"', absolute(svg))
    tf = os.path.join(tmpdir, f'surface-{slug}-textfree.svg'); open(tf, 'w').write(tf_svg)
    png = cairosvg.svg2png(url=tf, output_width=round(VBw * PXMM), output_height=round(VBh * PXMM), unsafe=True)
    pass   # the text-free plate is written at native px below (plate-textfree.png)
    # art-only render for faces/atlas
    art_svg = re.sub(r'(<g\b[^>]*id="layer-(?!art"|pairing")[a-z]+")', r'\1 style="display:none"', absolute(svg))
    ta = os.path.join(tmpdir, f'surface-{slug}-art.svg'); open(ta, 'w').write(art_svg)
    s_art = min(8.0, 4096 / max(VBw, VBh))
    png = cairosvg.svg2png(url=ta, output_width=round(VBw * s_art), output_height=round(VBh * s_art), unsafe=True)
    full = Image.open(io.BytesIO(png)).convert('RGBA')
    crops = []
    for name, (fx, fy, fw, fh) in faces:
        box = [round((fx - VBx) * s_art), round((fy - VBy) * s_art), round((fx + fw - VBx) * s_art), round((fy + fh - VBy) * s_art)]
        crops.append((name, full.crop(box), (fw, fh)))
    full.crop((round((-b - VBx) * s_art), round((-b - VBy) * s_art), round((W + b - VBx) * s_art), round((H + b - VBy) * s_art))).save(os.path.join(tmpdir, f'surface-{slug}-face.png'))
    face_png = os.path.join(tmpdir, f'surface-{slug}-face.png')
    # atlas: one row per face if it fits, every face at the same px/mm
    A = 1024; g = 8
    tot_w = sum(c[2][0] for c in crops); max_h = max(c[2][1] for c in crops)
    k_fit = min((A - g * (len(crops) + 1)) / tot_w, (A - 2 * g) / max_h)

    def write_atlas(name, k, game):
        atlas = Image.new('RGBA', (A, A), (0, 0, 0, 0)); x = g; uv = {}
        for fname, im, (fw, fh) in crops:
            w, h = max(1, round(fw * k)), max(1, round(fh * k))
            atlas.paste(im.resize((w, h), Image.LANCZOS), (x, g))
            uv[fname] = {'rect_px': [x, g, w, h], 'size_mm': [fw, fh], 'uv': [x / A, g / A, (x + w) / A, (g + h) / A],
                         'uv_gl': [x / A, 1 - (g + h) / A, (x + w) / A, 1 - g / A]}
            x += w + g
        atlas.save(os.path.join(out, f'{name}.png'))
        json.dump({'status': status, 'size': [A, A], 'px_per_mm': round(k, 4), 'gutter_px': g, 'faces': uv,
                   'game_atlas': game, 'source_px': [iw, ih], 'source_px_per_mm': round(src_k, 4),
                   'note': ('upscaled beyond the master for the 1024 game texture; the source-resolution atlas is atlas.png' if game
                            else 'at or below source resolution (Astra: keep the plate crop at source resolution)'),
                   'uv_convention': 'uv: origin top-left, v down (glTF, three.js flipY=false); uv_gl: v up',
                   'source': {'path': f'{os.path.relpath(out, REPO)}/plate.svg', 'note': f'art and pairing layers rendered at {s_art:.2f} px/mm'},
                   'tool': f'{VPR}/tools/surface_plate.py'}, open(os.path.join(out, f'{name}.json'), 'w'), indent=1)
        return uv
    k = k_fit
    uv = write_atlas('atlas', k, True)   # the square 1024 game texture; the source-resolution plate is plate.png
    for old in ('atlas-game.png', 'atlas-game.json'):
        if os.path.exists(os.path.join(out, old)):
            os.remove(os.path.join(out, old))
    # plate.png / plate-textfree.png: the trim at the master's own resolution, no padding or resampling of the art
    trim_px = (round(W * src_k), round(H * src_k))
    if band_16_9 and tpl in ('fold', 'panel', 'pair'):
        y0 = round(ih / 18); crop_px = [0, y0, iw, round(ih * 8 / 9)]
        textfree = Image.open(mfile).convert('RGB').crop((crop_px[0], y0, iw, y0 + crop_px[3])).convert('RGBA')
        # shape masks (round seals) and the reserved front are applied from the art layer render at native size
        if (tpl == 'pair' and fields_shape == 'round') or (tpl == 'fold' and reserve_front):
            mask = render_layers(('art',), (iw, crop_px[3]))
            textfree.putalpha(mask.getchannel('A'))
        src_note = f'pixel crop of the master band {crop_px}, no resampling'
    else:
        crop_px = [0, 0, trim_px[0], trim_px[1]]   # the trim, in plate px at the master's px/mm
        textfree = render_layers(('art',), trim_px)
        src_note = f'trim rendered at the master resolution on the plate ({src_k:.3f} px/mm, scale 1:1 to the master), no upscale'
    textfree.save(os.path.join(out, 'plate-textfree.png'))
    lettered = textfree.copy(); lettered.alpha_composite(render_layers(('pairing',), textfree.size))
    lettered.save(os.path.join(out, 'plate.png'))
    assert list(lettered.size) == [crop_px[2], crop_px[3]] or not band_16_9, (lettered.size, crop_px)
    assert lettered.size == textfree.size
    plate_px = list(lettered.size); px_per_mm = [round(plate_px[0] / W, 4), round(plate_px[1] / H, 4)]
    # byte-identical copy of Neon's uncut master (Astra: save the uncut master)
    ext = os.path.splitext(mfile)[1].lower() or '.jpg'
    uncut = os.path.join(out, f'master-uncut{ext}')
    shutil.copyfile(mfile, uncut)
    assert sha(uncut) == sha(mfile)
    # transparent-perimeter WebP plate (game_derivative sign)
    py = sys.executable
    # earlier runs wrote the game texture as plate.* (overwriting plate.png with a 1024 square): clear those
    for old in ('plate.webp', 'plate-512.webp', 'plate.pm.webp', 'plate.webp.json'):
        if os.path.exists(os.path.join(out, old)):
            os.remove(os.path.join(out, old))
    subprocess.run([py, os.path.join(HERE, 'game_derivative.py'), face_png, '--kind', 'sign', '--out', out, '--name', 'plate-game',
                    '--status', 'practice' if stand_in else 'ready', '--title', f'{slug} {row["application"]}'], check=True, capture_output=True)
    gp = os.path.join(out, 'plate-game.json')
    if os.path.exists(gp):
        gj = json.load(open(gp))
        gj.update(input='plate.svg art layer, rendered (temporary raster not kept)', game_atlas=True, source_px=[iw, ih],
                  note='power-of-two game texture (1024 and 512 WebP, 1024 PNG fallback); the source-resolution plate is plate.png')
        gj = json.loads(json.dumps(gj).replace(tmpdir, '(render scratch)'))
        json.dump(gj, open(gp, 'w'), indent=1)
    for t in glob.glob(os.path.join(out, 'plate*.txt')):
        os.remove(t)
    # proof at 96 px
    neigh = [p for p in sorted(glob.glob(os.path.join(VP, 'derivatives', 'faces', 'retail__*', 'face.png')))
             if parent.replace('/', '__') not in p][:3]
    mark = pair if (pair and pair.endswith('.png')) else face_png
    subprocess.run([py, os.path.join(HERE, 'face_proof.py'), '--job', f'{slug} ({row["application"]}, {status})', '--master', mfile,
                    '--face', face_png, '--mark', mark, '--type', os.path.join(out, 'plate.png'), '--shelf-h', '96',
                    '--out', os.path.join(out, 'proof.jpg'), '--neighbors'] + neigh, check=True, capture_output=True)
    # provenance
    commit = commit or git('rev-parse', f'origin/{branch}') or None
    rec = {'slug': slug, 'status': status, 'brief': row, 'parent_job': parent, 'template': tpl,
           'size_mm': [W, H], 'size_provisional': True, 'size_source': dsrc or 'template default',
           'master': {'path': master, 'branch': branch, 'commit': commit, 'sha256': sha(mfile), 'pixels': [iw, ih]},
           'master_uncut': {'path': f'{os.path.relpath(out, REPO)}/master-uncut{ext}', 'sha256': sha(uncut),
                            'note': 'byte-identical copy of the master as committed on ' + branch},
           'plate_px': plate_px, 'px_per_mm': px_per_mm, 'plate_crop_px': crop_px, 'plate_note': src_note,
           'role': role, 'clear_art_dia_mm': clear_dia, 'demo_scale': demo_scale,
           'demo_size_mm': ([round(W * demo_scale, 1), round(H * demo_scale, 1)] if demo_scale else None),
           'reserved_front': reserve_front, 'fields_shape': fields_shape if tpl == 'pair' else None,
           'master_link_in_svg': master_link, 'crop': crop_note, 'crop_rect': crop_rect, 'neon': neon_meta(mfile, master),
           'regenerate': regen, 'render_note': render_note,
           'pairing': ({'path': os.path.relpath(pair, REPO), 'sha256': sha(pair), 'commit': git('log', '-1', '--format=%H', '--', os.path.relpath(pair, REPO)) or None}
                       if pair else None),
           'outputs': {'plate.svg': 'layers art (linked master), pairing, guide, cut, info', 
                       'atlas.png': f'{A}x{A} square game texture (game_atlas true), {k:.3f} px/mm, faces {list(uv)}',
                       'proof.jpg': '96 px shelf row in colour and gray', 'plate-textfree.png': 'art and cut only, no lockup or lettering',
                       'plate.png / plate-textfree.png': f'{plate_px[0]}x{plate_px[1]} px at source resolution ({src_note}); textfree has no lockup or lettering',
                       'plate-preview.png': f'{PXMM:g} px/mm preview with guides, cuts and info',
                       'plate-game.webp / plate-game-512.webp / plate-game.png': '1024 and 512 px power-of-two game texture (game_atlas, see plate-game.json)'},
           'tool': f'{VPR}/tools/surface_plate.py', 'made': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}
    json.dump(rec, open(os.path.join(out, 'plate.json'), 'w'), indent=1, ensure_ascii=False)
    print(f'{slug}: {tpl} {W:g}x{H:g} mm, faces {list(uv)}, pairing {os.path.basename(pair) if pair else None} -> {out}')
    return rec
KEEPSAKE_WAVES = ('05-', '06-')   # Nine Worlds scenes and Pocket Keepsakes (Astra 00:17)

PREVIEW_PX = 512   # postcard game preview width
POSTCARD_WAVES = ('07-',)   # Luna Line postcards (Astra): text-free 2:1 art, small game preview, receipt; the card back is Astra's
PREVIEW_PX = 512   # Nine Worlds scenes and Pocket Keepsakes (Astra 00:17)
KEEPSAKE_MM = {'wide': (240, 120), 'square': (60, 60)}   # provisional game mm, no parent flat
ROUND_FRAC = 0.90    # round cutout diameter as a fraction of the square side
SAFE_FRAC = 0.78     # Neon's brief: subject inside the centred 78 % circle


def keepsake_pair(B, row):
    """The scene (05) and collectible (06) briefs that share a lane and a parent."""
    lane, parent = row.get('lane', ''), row['parent']
    mates = {r['wave']: r['slug'] for r in B.values()
             if r['wave'].startswith(KEEPSAKE_WAVES) and r.get('lane') == lane and r['parent'] == parent}
    scene = next((s for w, s in mates.items() if w.startswith('05-')), None)
    coll = next((s for w, s in mates.items() if w.startswith('06-')), None)
    return {'id': f'worlds-keepsakes-{int(lane):02d}' if lane.isdigit() else f'{scene}+{coll}',
            'scene': scene, 'collectible': coll, 'parent': parent, 'lane': lane}


def build_keepsake(slug, master, master_file=None, branch='neon/vendor-art', commit=None, briefs_path=None, out=None,
                   stand_in=False, size=None, regen=None, role=None, postcard=False):
    """Astra 00:17: text-free 2:1 art for 05 scenes; a full square plus a round cutout (90 % diameter, alpha
    outside) for 06 collectibles. No typography, lockup or overlaid packaging. Pixels come straight from the
    master (crop only; the round alpha is the only change), so nothing is resampled or upscaled."""
    import numpy as np
    B = briefs(briefs_path)
    if slug not in B:
        raise SystemExit(f'{slug}: not in briefs.tsv')
    row = B[slug]; parent = row['parent']
    out = out or os.path.join(VP, 'derivatives', 'surfaces', slug)
    os.makedirs(out, exist_ok=True)
    mfile = master_file or os.path.join(REPO, master)
    if not os.path.exists(mfile):
        raise SystemExit(f'master not readable: {mfile}')
    src = ImageOps.exif_transpose(Image.open(mfile)).convert('RGB')
    iw, ih = src.size
    a_w, a_h = [float(v) for v in row['aspect'].split(':')]
    kind = 'square' if abs(a_w / a_h - 1) < 0.01 else 'wide'
    if postcard and kind != 'wide':
        raise SystemExit(f'{slug}: postcard mode expects a 2:1 brief, got {row["aspect"]}')
    W, H = ([float(v) for v in size.split('x')] if size else KEEPSAKE_MM[kind]); dsrc = '--size' if size else 'keepsake default'
    if kind == 'wide':
        H = W * a_h / a_w if not size else H
        cw, ch = iw, round(iw * a_h / a_w)
        if ch > ih:   # master wider than 2:1: keep full height, centre the width
            cw, ch = round(ih * a_w / a_h), ih
        crop_px = [(iw - cw) // 2, (ih - ch) // 2, cw, ch]
        rule = ('Astra 23:54 / 00:17: centred 2:1 band, full master width kept' if cw == iw else 'centred 2:1 crop, full master height kept')
    else:
        s = min(iw, ih); crop_px = [(iw - s) // 2, (ih - s) // 2, s, s]
        rule = 'full square' if iw == ih else 'centred square crop of a non-square master'
    x0, y0, cw, ch = crop_px
    plate = src.crop((x0, y0, x0 + cw, y0 + ch))
    assert list(plate.size) == [cw, ch] and cw <= iw and ch <= ih
    plate.save(os.path.join(out, 'plate.png'))
    plate.save(os.path.join(out, 'plate-textfree.png'))   # same pixels: keepsakes carry no lettering at all
    for old in ('plate-preview.png', 'plate.webp', 'plate-512.webp', 'plate.pm.webp', 'plate.webp.json'):
        if os.path.exists(os.path.join(out, old)):
            os.remove(os.path.join(out, old))
    rnd = None
    if postcard:
        return _postcard_finish(slug, row, master, mfile, branch, commit, out, stand_in, regen, role, plate, crop_px, rule, W, H, iw, ih, dsrc)
    if kind == 'square':
        d = ROUND_FRAC * cw; ss = 4   # anti-aliased edge: 4x supersampled coverage
        n = int(math.ceil(d)); off = (cw - n) // 2
        yy, xx = np.mgrid[0:n * ss, 0:n * ss]
        c = n * ss / 2; rr = d * ss / 2
        cov = (((xx + 0.5 - c) ** 2 + (yy + 0.5 - c) ** 2) <= rr * rr).astype(np.float32)
        alpha = cov.reshape(n, ss, n, ss).mean(axis=(1, 3))
        cut = plate.crop((off, off, off + n, off + n)).convert('RGBA')
        cut.putalpha(Image.fromarray(np.round(alpha * 255).astype(np.uint8)))
        cut.save(os.path.join(out, 'round.png'))
        rnd = {'path': 'round.png', 'px': [n, n], 'diameter_px': round(d, 2), 'diameter_frac_of_side': ROUND_FRAC,
               'crop_in_plate_px': [off, off, n, n], 'diameter_mm': round(W * ROUND_FRAC, 2),
               'edge': 'anti-aliased, 4x4 supersampled coverage; alpha 0 outside the circle'}
    # byte-identical uncut master
    ext = os.path.splitext(mfile)[1].lower() or '.jpg'
    uncut = os.path.join(out, f'master-uncut{ext}')
    shutil.copyfile(mfile, uncut)
    assert sha(uncut) == sha(mfile)
    # plate.svg: master linked untouched, crop and circle as clip paths, guides on a locked layer, no lettering
    master_link = os.path.relpath(os.path.join(REPO, master), out)
    k = W / cw   # mm per crop px
    ix, iy, iwm, ihm = -x0 * k, -y0 * k, iw * k, ih * k
    img = (f'<image href="{master_link}" xlink:href="{master_link}" x="{ix:.3f}" y="{iy:.3f}" width="{iwm:.3f}" height="{ihm:.3f}" '
           f'preserveAspectRatio="none"/>')
    defs = f'<clipPath id="clip-plate"><rect x="0" y="0" width="{W:g}" height="{H:g}"/></clipPath>'
    art = f'<g clip-path="url(#clip-plate)">{img}</g>'
    guide = cutl = ''
    if kind == 'square':
        cx = cy = W / 2
        defs += f'<clipPath id="clip-round"><circle cx="{cx:g}" cy="{cy:g}" r="{W * ROUND_FRAC / 2:g}"/></clipPath>'
        art += f'<g id="round" clip-path="url(#clip-round)" style="display:none">{img}</g>'
        guide = (f'<circle cx="{cx:g}" cy="{cy:g}" r="{W * SAFE_FRAC / 2:g}" fill="none" stroke="#00a651" stroke-width="0.3" stroke-dasharray="1.5 1.5">'
                 f'<title>subject safe circle, {SAFE_FRAC:.0%}</title></circle>')
        cutl = (f'<rect x="0" y="0" width="{W:g}" height="{H:g}" fill="none" stroke="#e4002b" stroke-width="0.4"/>'
                f'<circle cx="{cx:g}" cy="{cy:g}" r="{W * ROUND_FRAC / 2:g}" fill="none" stroke="#e4002b" stroke-width="0.5"><title>round cutout, {ROUND_FRAC:.0%}</title></circle>')
    else:
        cutl = f'<rect x="0" y="0" width="{W:g}" height="{H:g}" fill="none" stroke="#e4002b" stroke-width="0.5"/>'
    L = lambda n, body, lock=False: (f'<g inkscape:groupmode="layer" inkscape:label="{n}" id="layer-{n}"'
                                     + (' sodipodi:insensitive="true"' if lock else '') + f'>{body}</g>\n')
    svg = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
           'xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" '
           f'width="{W:g}mm" height="{H:g}mm" viewBox="0 0 {W:g} {H:g}">\n<title>{slug} · {row["application"]}</title>\n<defs>{defs}</defs>\n'
           + L('art', art) + L('guide', guide, True) + L('cut', cutl, True) + '</svg>\n')
    open(os.path.join(out, 'plate.svg'), 'w').write(svg)
    # square 1024 game atlas: one face (the scene, or the round collectible with its alpha)
    face_im = Image.open(os.path.join(out, 'round.png')) if rnd else plate.convert('RGBA')
    fname = 'round' if rnd else 'scene'
    fmm = (W * ROUND_FRAC, W * ROUND_FRAC) if rnd else (W, H)
    A, g = 1024, 8
    kf = min((A - 2 * g) / fmm[0], (A - 2 * g) / fmm[1])
    w, h = round(fmm[0] * kf), round(fmm[1] * kf)
    atlas = Image.new('RGBA', (A, A), (0, 0, 0, 0)); atlas.paste(face_im.resize((w, h), Image.LANCZOS), (g, g))
    atlas.save(os.path.join(out, 'atlas.png'))
    uv = {fname: {'rect_px': [g, g, w, h], 'size_mm': [round(v, 2) for v in fmm], 'uv': [g / A, g / A, (g + w) / A, (g + h) / A],
                  'uv_gl': [g / A, 1 - (g + h) / A, (g + w) / A, 1 - g / A]}}
    status = 'stand-in' if stand_in else 'ready'
    up = w > face_im.size[0]
    json.dump({'status': status, 'size': [A, A], 'px_per_mm': round(kf, 4), 'gutter_px': g, 'faces': uv, 'game_atlas': True,
               'source_px': list(face_im.size), 'source_px_per_mm': round(face_im.size[0] / fmm[0], 4),
               'note': ('upscaled from ' if up else 'downscaled from ') + f'{face_im.size[0]}x{face_im.size[1]} source px for the 1024 game texture; '
                       'the source-resolution art is plate.png' + (' / round.png' if rnd else ''),
               'uv_convention': 'uv: origin top-left, v down (glTF, three.js flipY=false); uv_gl: v up',
               'source': {'path': f'{os.path.relpath(out, REPO)}/{"round.png" if rnd else "plate.png"}'},
               'tool': f'{VPR}/tools/surface_plate.py'}, open(os.path.join(out, 'atlas.json'), 'w'), indent=1)
    for old in ('atlas-game.png', 'atlas-game.json'):
        if os.path.exists(os.path.join(out, old)):
            os.remove(os.path.join(out, old))
    # 1024 / 512 WebPs
    py = sys.executable
    gsrc = os.path.join(out, 'round.png' if rnd else 'plate.png')
    subprocess.run([py, os.path.join(HERE, 'game_derivative.py'), gsrc, '--kind', 'sign' if rnd else 'face', '--out', out,
                    '--name', 'plate-game', '--status', 'practice' if stand_in else 'ready', '--title', f'{slug} {row["application"]}'],
                   check=True, capture_output=True)
    gp = os.path.join(out, 'plate-game.json')
    if os.path.exists(gp):
        gj = json.load(open(gp))
        gj.update(input=os.path.basename(gsrc), game_atlas=True, source_px=list(face_im.size),
                  note='power-of-two game texture (1024 and 512 WebP, 1024 PNG fallback); source resolution is ' + os.path.basename(gsrc))
        json.dump(json.loads(json.dumps(gj).replace(os.path.abspath(out) + '/', '')), open(gp, 'w'), indent=1)
    for t in glob.glob(os.path.join(out, 'plate*.txt')):
        os.remove(t)
    # 96 px colour/gray proof
    neigh = [p for p in sorted(glob.glob(os.path.join(VP, 'derivatives', 'faces', 'retail__*', 'face.png')))
             if parent.replace('/', '__') not in p][:3]
    subprocess.run([py, os.path.join(HERE, 'face_proof.py'), '--job', f'{slug} ({row["application"]}, {status})', '--master', mfile,
                    '--face', gsrc, '--mark', gsrc, '--type', os.path.join(out, 'plate.png'), '--shelf-h', '96',
                    '--out', os.path.join(out, 'proof.jpg'), '--neighbors'] + neigh, check=True, capture_output=True)
    commit = commit or git('rev-parse', f'origin/{branch}') or None
    rec = {'slug': slug, 'status': status, 'mode': 'keepsake', 'keepsake_kind': kind, 'pair': keepsake_pair(B, row),
           'brief': row, 'parent_job': parent, 'template': 'keepsake-' + kind,
           'size_mm': [W, H], 'size_provisional': True, 'size_source': dsrc,
           'master': {'path': master, 'branch': branch, 'commit': commit, 'sha256': sha(mfile), 'pixels': [iw, ih]},
           'master_uncut': {'path': f'{os.path.relpath(out, REPO)}/master-uncut{ext}', 'sha256': sha(uncut),
                            'note': 'byte-identical copy of the master as committed on ' + branch},
           'plate_px': [cw, ch], 'px_per_mm': [round(cw / W, 4), round(ch / H, 4)], 'plate_crop_px': crop_px,
           'plate_note': f'pixel crop of the master {crop_px} (x, y, w, h), no resampling; {rule}',
           'round': rnd, 'subject_safe_circle_frac': SAFE_FRAC if kind == 'square' else None, 'role': role,
           'typography': 'none (Astra 00:17: no typography or overlaid packaging)', 'pairing': None,
           'master_link_in_svg': master_link, 'neon': neon_meta(mfile, master), 'regenerate': regen,
           'outputs': {'plate.png / plate-textfree.png': f'{cw}x{ch} px at source resolution, identical, no lettering',
                       **({'round.png': f'{rnd["px"][0]} px circle, {ROUND_FRAC:.0%} of the side, alpha outside'} if rnd else {}),
                       'plate.svg': 'art (linked master, clip only), guide (78 % safe circle), cut',
                       'atlas.png': f'{A}x{A} square game texture (game_atlas true), face {fname}',
                       'plate-game.webp / plate-game-512.webp / plate-game.png': '1024 and 512 px game texture',
                       'proof.jpg': '96 px shelf row in colour and gray', f'master-uncut{ext}': 'byte-identical master'},
           'tool': f'{VPR}/tools/surface_plate.py', 'made': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}
    json.dump(rec, open(os.path.join(out, 'plate.json'), 'w'), indent=1, ensure_ascii=False)
    print(f'{slug}: keepsake {kind} {cw}x{ch} px{" + round " + str(rnd["px"][0]) if rnd else ""}, pair {rec["pair"]["id"]} -> {out}')
    return rec


def _postcard_finish(slug, row, master, mfile, branch, commit, out, stand_in, regen, role, plate, crop_px, rule, W, H, iw, ih, dsrc):
    """Postcards: the text-free 2:1 plate (already written), a small game preview WebP and the record. No atlas,
    lockup, round or proof; the captioned card back is Astra's."""
    cw, ch = plate.size
    for old in ('atlas.png', 'atlas.json', 'round.png', 'proof.jpg', 'plate-game.webp', 'plate-game-512.webp', 'plate-game.png',
                'plate-game.pm.webp', 'plate-game.json'):
        if os.path.exists(os.path.join(out, old)):
            os.remove(os.path.join(out, old))
    pw = min(PREVIEW_PX, cw); ph = round(pw * ch / cw)
    prev = plate.resize((pw, ph), Image.LANCZOS) if pw < cw else plate.copy()
    prev.save(os.path.join(out, 'preview.webp'), 'WEBP', quality=88, method=4)
    ext = os.path.splitext(mfile)[1].lower() or '.jpg'
    uncut = os.path.join(out, f'master-uncut{ext}')
    shutil.copyfile(mfile, uncut)
    assert sha(uncut) == sha(mfile)
    commit = commit or git('rev-parse', f'origin/{branch}') or None
    status = 'stand-in' if stand_in else 'ready'
    rec = {'slug': slug, 'status': status, 'mode': 'postcard', 'brief': row, 'parent_job': row['parent'], 'template': 'postcard-front',
           'size_mm': [W, H], 'size_provisional': True, 'size_source': dsrc,
           'master': {'path': master, 'branch': branch, 'commit': commit, 'sha256': sha(mfile), 'pixels': [iw, ih]},
           'master_uncut': {'path': f'{os.path.relpath(out, REPO)}/master-uncut{ext}', 'sha256': sha(uncut),
                            'note': 'byte-identical copy of the master as committed on ' + branch},
           'plate_px': [cw, ch], 'px_per_mm': [round(cw / W, 4), round(ch / H, 4)], 'plate_crop_px': crop_px,
           'plate_note': f'pixel crop of the master {crop_px} (x, y, w, h), no resampling; {rule}',
           'preview': {'path': 'preview.webp', 'px': [pw, ph], 'webp_quality': 88, 'game_atlas': False,
                       'note': 'small game preview, downscaled from plate.png'},
           'card_back': 'Astra (captioned back); not made here', 'typography': 'none', 'pairing': None, 'role': role,
           'neon': neon_meta(mfile, master), 'regenerate': regen,
           'outputs': {'plate.png / plate-textfree.png': f'{cw}x{ch} px at source resolution, identical, text-free',
                       'preview.webp': f'{pw}x{ph} game preview', f'master-uncut{ext}': 'byte-identical master'},
           'tool': f'{VPR}/tools/surface_plate.py', 'made': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}
    json.dump(rec, open(os.path.join(out, 'plate.json'), 'w'), indent=1, ensure_ascii=False)
    print(f'{slug}: postcard {cw}x{ch} px, preview {pw}x{ph} -> {out}')
    return rec


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('slug'); ap.add_argument('--master', required=True); ap.add_argument('--master-file')
    ap.add_argument('--branch', default='neon/vendor-art'); ap.add_argument('--commit')
    ap.add_argument('--briefs'); ap.add_argument('--out'); ap.add_argument('--stand-in', action='store_true')
    ap.add_argument('--size')
    ap.add_argument('--clear-dia', type=float, help='round lids: clear art diameter inside the lip (mm); a printed rim fills the rest')
    ap.add_argument('--demo-scale', type=float, help='record a demonstrator scale (e.g. 1.8)')
    ap.add_argument('--role', help='free text recorded in plate.json (e.g. inner decal)')
    ap.add_argument('--reserve-front', help='fold: keep the FRONT panel blank for other art, with this label')
    ap.add_argument('--fields', choices=['rect', 'round'], default='rect', help='pair: rectangular fields or separate round seals')
    ap.add_argument('--keepsake', action='store_true',
                    help='text-free 2:1 scene or square + 90 %% round cutout, no lockup (automatic for waves 05 and 06)')
    ap.add_argument('--postcard', action='store_true',
                    help='text-free 2:1 front at native px + small preview.webp, no atlas or lockup (automatic for wave 07)')
    a = ap.parse_args(argv)
    if a.stand_in and not a.out:
        ap.error('--stand-in needs a scratch --out (stand-ins never go in derivatives/)')
    wave = briefs(a.briefs).get(a.slug, {}).get('wave', '')
    postcard = a.postcard or wave.startswith(POSTCARD_WAVES)
    if postcard or a.keepsake or wave.startswith(KEEPSAKE_WAVES):
        flag = '--postcard' if postcard else '--keepsake'
        regen = ('VP_SCRATCH=<scratch> python ' + f'{VPR}/tools/surface_plate.py {a.slug} {flag} --master {a.master} --branch {a.branch}'
                 + (f' --commit {a.commit}' if a.commit else '') + (f' --size {a.size}' if a.size else '')
                 + (f' --role "{a.role}"' if a.role else '')
                 + (' --master-file <checkout of ' + a.branch + '>/' + a.master if a.master_file else ''))
        build_keepsake(a.slug, a.master, a.master_file, a.branch, a.commit, a.briefs, a.out, a.stand_in, a.size, regen, a.role, postcard)
        return
    regen = ('VP_SCRATCH=<scratch> python ' + f'{VPR}/tools/surface_plate.py {a.slug} --master {a.master} --branch {a.branch}'
             + (f' --commit {a.commit}' if a.commit else '') + (f' --size {a.size}' if a.size else '')
             + (f' --clear-dia {a.clear_dia:g}' if a.clear_dia else '') + (f' --demo-scale {a.demo_scale:g}' if a.demo_scale else '')
             + (f' --role "{a.role}"' if a.role else '') + (f' --reserve-front "{a.reserve_front}"' if a.reserve_front else '')
             + (f' --fields {a.fields}' if a.fields != 'rect' else '')
             + (' --master-file <checkout of ' + a.branch + '>/' + a.master if a.master_file else ''))
    build(a.slug, a.master, a.master_file, a.branch, a.commit, a.briefs, a.out, a.stand_in, a.size, regen,
          a.clear_dia, a.demo_scale, a.role, a.reserve_front, a.fields)


if __name__ == '__main__':
    sys.exit(main())

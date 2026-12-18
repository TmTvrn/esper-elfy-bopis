#!/usr/bin/env python3
"""Editable lettering for BOPIS vendor packaging and signs.

Builds two SVG flavours from one small JSON spec:

  <name>-live.svg      Real <text> (and <textPath> on arcs). Edit the words in
                       the <defs> block once; every layer <use>s that element.
  <name>-outlined.svg  The same lockup with glyphs converted to paths by
                       fontTools after HarfBuzz shaping, so it renders the same
                       anywhere, with no fonts installed.

Usage (Python 3 with fonttools, uharfbuzz; cairosvg and Pillow for the specimen):

  python tools/lettering.py build SPEC.json [--out DIR] [--set key=value ...]
  python tools/lettering.py template SPEC.json [--out DIR]   # keep {{placeholders}}
  python tools/lettering.py all          # every brand spec, the kit and the specimen
  python tools/lettering.py specimen     # derivatives/lettering/specimen.png only
  python tools/lettering.py fonts        # list the font families it can resolve

Spec fields (all sizes in SVG user units = px at 1:1). Top-level values are
defaults that each entry in "lines" may override.

  name        file stem, e.g. "sunspill"
  font        family, e.g. "Inter Display", "Caladea"
  fallback    extra CSS families for the live flavour (list)
  weight      100..900          italic   true/false
  size        font size         tracking letter-spacing in em (0.05 = 5 %)
  case        "upper" | "lower" | "title" | "as-is"
  fill        text colour
  outline     {"color", "width"}   stroke drawn behind the fill (round joins)
  round       px of same-colour round-join stroke on the fill: softens corners
              into a chunky rounded letter
  shadow      {"type": "drop" | "inner", "dx", "dy", "color"}  simple offset
  arc         radius; > 0 bends the baseline over a circle, < 0 under it
  fit         maximum line width; the size shrinks to fit (floor tickets: 92 %)
  gap         space above this line (default 0.38 x its size)
  x, y, anchor  manual placement ("start" | "middle" | "end"); needs "canvas"
  canvas      [width, height]; omit to size the artboard around the lockup
  padding     space between the lettering and the badge edge
  badge       {"shape": pill | roundel | banner | shield | rect | tag | none,
               "fill", "stroke", "stroke_width", "dash", "rx",
               "bleed": true to fill the whole canvas, as floor tickets do}
  background  artboard colour, or omit for transparent
  example     {placeholder: value} used by the kit's example renders
  source      provenance block copied into the sibling .json record
  mark_lines  how many leading lines form the compact 48 px mark (default 1)

Text may hold {{placeholders}}. `template` keeps them literally; `build --set`
or the spec's "example" fills them.
"""
import argparse, hashlib, html, json, math, os, re, subprocess, sys
from functools import lru_cache
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb

TOOL = Path(__file__).resolve()
STUDY = TOOL.parent.parent                       # vendor-production/
LET = STUDY / 'derivatives' / 'lettering'
REPO = Path(subprocess.run(['git', 'rev-parse', '--show-toplevel'], cwd=STUDY,
                           capture_output=True, text=True).stdout.strip() or STUDY)
REFS = REPO / 'art-source/shelf-atlas/display-lab/studies/astra/packaging/references'

LICENCES = [
    ('/inter/', 'SIL Open Font License 1.1 (Inter, Rasmus Andersson)'),
    ('/crosextra/', 'SIL Open Font License 1.1 (Caladea / Carlito, Huerta Tipografica)'),
    ('/liberation', 'SIL Open Font License 1.1 (Liberation 2)'),
    ('/dejavu/', 'Bitstream Vera Fonts licence (DejaVu, public domain changes)'),
    ('/freefont/', 'GNU GPL 3+ with the font embedding exception (GNU FreeFont)'),
    ('/jetbrains-mono/', 'Apache 2.0 per Debian packaging; upstream SIL OFL 1.1 (JetBrains Mono)'),
]
SYSTEM_FALLBACK = {'serif': ['Georgia', 'serif'], 'sans': ['system-ui', 'sans-serif']}


def licence(path):
    return next((l for k, l in LICENCES if k in path), 'unknown: check before release')


# ---------------------------------------------------------------- fonts
@lru_cache(None)
def font_index():
    out = subprocess.run(['fc-list', '--format', '%{file}\n'], capture_output=True, text=True).stdout
    idx = {}
    for f in sorted(set(out.split())):
        if not f.lower().endswith(('.ttf', '.otf')):
            continue
        try:
            t = TTFont(f, lazy=True, fontNumber=0)
            name = t['name']
            fam = (name.getDebugName(16) or name.getDebugName(1) or '').strip()
            os2 = t['OS/2']
            italic = bool(os2.fsSelection & 1) or 'italic' in (name.getDebugName(17) or name.getDebugName(2) or '').lower()
            idx.setdefault(fam, []).append((os2.usWeightClass, italic, f))
            t.close()
        except Exception:
            pass
    return idx


def resolve(family, weight=400, italic=False):
    faces = font_index().get(family)
    if not faces:
        raise SystemExit(f'font family not found: {family!r}. Try `lettering.py fonts`.')
    pool = [f for f in faces if f[1] == italic] or faces
    return min(pool, key=lambda f: (abs(f[0] - weight), f[0]))[2]


@lru_cache(None)
def load(path):
    tt = TTFont(path)
    blob = hb.Blob.from_file_path(path)
    face = hb.Face(blob)
    font = hb.Font(face)
    upem = tt['head'].unitsPerEm
    font.scale = (upem, upem)
    os2 = tt['OS/2']
    cap = getattr(os2, 'sCapHeight', 0) or int(upem * 0.7)
    return dict(tt=tt, hb=font, upem=upem, cap=cap, order=tt.getGlyphOrder(),
                glyphs=tt.getGlyphSet(), path=path,
                fullname=tt['name'].getDebugName(4))


def shape(text, fd):
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(fd['hb'], buf, {'kern': True, 'liga': True})
    return [(fd['order'][i.codepoint], p.x_advance, p.x_offset, p.y_offset)
            for i, p in zip(buf.glyph_infos, buf.glyph_positions)]


# ---------------------------------------------------------------- spec helpers
LINE_KEYS = ['font', 'fallback', 'weight', 'italic', 'size', 'tracking', 'case', 'fill',
             'outline', 'round', 'shadow', 'arc', 'fit', 'gap', 'anchor']


def apply_case(s, case):
    if case == 'upper':
        return s.upper()
    if case == 'lower':
        return s.lower()
    if case == 'title':
        return re.sub(r'(^|\s)(\w)', lambda m: m.group(1) + m.group(2).upper(), s)
    return s


def fill_placeholders(s, values):
    return re.sub(r'\{\{\s*(\w+)\s*\}\}', lambda m: str(values.get(m.group(1), m.group(0))), s)


def css_family(ln):
    fams = [ln['font']] + list(ln.get('fallback') or [])
    serif = any(k in ln['font'].lower() for k in ('serif', 'caladea', 'georgia'))
    fams += SYSTEM_FALLBACK['serif' if serif else 'sans']
    seen, out = set(), []
    for f in fams:
        if f not in seen:
            seen.add(f)
            out.append(f if f in ('serif', 'sans-serif', 'system-ui', 'monospace') else f"'{f}'")
    return ', '.join(out)


def prepare(spec, values=None):
    """Resolve defaults, case, placeholders and measure each line."""
    lines = []
    for i, raw in enumerate(spec['lines']):
        if isinstance(raw, str):
            raw = {'text': raw}
        ln = {k: spec[k] for k in LINE_KEYS if k in spec}
        ln.update(raw)
        ln.setdefault('font', 'Inter')
        ln.setdefault('weight', 400)
        ln.setdefault('italic', False)
        ln.setdefault('size', 48)
        ln.setdefault('tracking', 0)
        ln.setdefault('fill', '#000')
        text = raw['text'] if values is None else fill_placeholders(raw['text'], values)
        ln['text'] = apply_case(text, ln.get('case', 'as-is'))
        ln['file'] = resolve(ln['font'], ln['weight'], ln['italic'])
        fd = load(ln['file'])
        ln['fd'] = fd
        measure(ln)
        if ln.get('fit') and ln['width'] > ln['fit']:
            ln['size'] = ln['size'] * ln['fit'] / ln['width']
            measure(ln)
        ln['id'] = f"{spec['name']}-line-{i + 1}"
        lines.append(ln)
    return lines


def measure(ln):
    fd = ln['fd']
    k = ln['size'] / fd['upem']
    ln['glyphs'] = shape(ln['text'], fd)
    track = ln['tracking'] * ln['size']
    adv = sum(g[1] for g in ln['glyphs']) * k
    ln['width'] = adv + track * max(0, len(ln['glyphs']) - 1)
    ln['cap'] = fd['cap'] * k


def sagitta(r, w):
    r = abs(r)
    half = min(w / 2, r * 0.999)
    return r - math.sqrt(r * r - half * half)


def layout(spec, lines):
    """Place lines; return canvas size and badge box."""
    pad = spec.get('padding', max(l['size'] for l in lines) * 0.35)
    badge = spec.get('badge') or {'shape': 'none'}
    shape_ = badge.get('shape', 'none')
    sw = badge.get('stroke_width', 0) if badge.get('stroke') else 0
    shadow_room = max([abs(l.get('shadow', {}).get('dx', 0)) + abs(l.get('shadow', {}).get('dy', 0))
                       for l in lines if l.get('shadow', {}).get('type', 'drop') == 'drop'] + [0])
    outline_room = max([l.get('outline', {}).get('width', 0) for l in lines] + [0])
    margin = sw / 2 + max(4, shadow_room + outline_room)
    if 'canvas' in spec:                        # manual placement
        W, H = spec['canvas']
        for ln in lines:
            ln.setdefault('anchor', 'middle')
            ln.setdefault('x', W / 2)
        if badge.get('bleed'):
            return W, H, (0, 0, W, H)
        return W, H, (margin, margin, W - 2 * margin, H - 2 * margin)
    # stack lines
    y, cw = 0, 0
    for i, ln in enumerate(lines):
        if i:
            prev = lines[i - 1]
            gap = ln['size'] * 0.38
            if re.search(r'[gjpqy,]', prev['text']):          # clear the descenders
                gap += prev['size'] * 0.2
            psh = prev.get('shadow') or {}
            if psh.get('type', 'drop') == 'drop':                # clear a drop shadow below
                gap += max(0, psh.get('dy', 0))
            gap += prev.get('round', 0) / 2 + (prev.get('outline') or {}).get('width', 0) + ln.get('round', 0) / 2
            y += ln.get('gap', gap)
        y += ln['cap']
        ln['y'] = y
        arc = ln.get('arc')
        if arc and arc > 0:
            y += sagitta(arc, ln['width'])
        elif arc and arc < 0:
            ln['y'] = y + sagitta(arc, ln['width'])
            ln['_sag_top'] = sagitta(arc, ln['width'])
            y = ln['y']
        y += ln['outline']['width'] if ln.get('outline') else 0
        cw = max(cw, ln['width'] + 2 * (ln.get('outline', {}).get('width', 0) + ln.get('round', 0)))
    ch = y + max(l['size'] for l in lines) * 0.12
    bw, bh = cw + 2 * pad, ch + 2 * pad
    ox, oy = pad, pad
    if shape_ == 'roundel':
        # Smallest circle (about the content centre) that clears every line's corners.
        far = 0
        for ln in lines:
            sag = sagitta(ln['arc'], ln['width']) if ln.get('arc') and ln['arc'] > 0 else 0
            for yy in (ln['y'] - ln['cap'] + sag, ln['y'] + sag + ln['size'] * 0.2):
                far = max(far, math.hypot(ln['width'] / 2, yy - ch / 2))
        d = max(2 * far + pad * 1.2, bh)
        ox, oy = (d - cw) / 2, (d - ch) / 2
        bw = bh = d
    elif shape_ == 'banner':
        notch = bh * 0.32
        ox += notch * 1.2
        bw += notch * 2.4
    elif shape_ == 'shield':
        bh = bh * 1.42
        bw += pad * 0.6
        ox += pad * 0.3
    elif shape_ == 'tag':
        ox += bh * 0.55
        bw += bh * 0.55
    W, H = bw + 2 * margin, bh + 2 * margin
    for ln in lines:
        ln['y'] += oy + margin
        ln['x'] = margin + ox + cw / 2
        ln['anchor'] = 'middle'
    return W, H, (margin, margin, bw, bh)


# ---------------------------------------------------------------- shapes
def f(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')


def badge_svg(badge, box):
    shape_ = badge.get('shape', 'none')
    if shape_ == 'none':
        return ''
    x, y, w, h = box
    attrs = f'fill="{badge.get("fill", "none")}"'
    if badge.get('stroke'):
        attrs += f' stroke="{badge["stroke"]}" stroke-width="{f(badge.get("stroke_width", 2))}" stroke-linejoin="round"'
        if badge.get('dash'):
            attrs += f' stroke-dasharray="{badge["dash"]}" stroke-linecap="round"'
    if shape_ in ('rect', 'pill'):
        rx = h / 2 if shape_ == 'pill' else badge.get('rx', 0)
        return f'<rect id="badge" x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(rx)}" {attrs}/>'
    if shape_ == 'roundel':
        return f'<circle id="badge" cx="{f(x + w / 2)}" cy="{f(y + h / 2)}" r="{f(min(w, h) / 2)}" {attrs}/>'
    if shape_ == 'banner':
        n = h * 0.32
        d = (f'M{f(x)},{f(y)}H{f(x + w)}L{f(x + w - n)},{f(y + h / 2)}L{f(x + w)},{f(y + h)}'
             f'H{f(x)}L{f(x + n)},{f(y + h / 2)}Z')
    elif shape_ == 'shield':
        r = min(w, h) * 0.06
        d = (f'M{f(x + r)},{f(y)}H{f(x + w - r)}Q{f(x + w)},{f(y)} {f(x + w)},{f(y + r)}V{f(y + h * .5)}'
             f'C{f(x + w)},{f(y + h * .78)} {f(x + w * .68)},{f(y + h * .9)} {f(x + w / 2)},{f(y + h)}'
             f'C{f(x + w * .32)},{f(y + h * .9)} {f(x)},{f(y + h * .78)} {f(x)},{f(y + h * .5)}'
             f'V{f(y + r)}Q{f(x)},{f(y)} {f(x + r)},{f(y)}Z')
    elif shape_ == 'tag':
        p, r, hx = h * 0.42, h * 0.09, x + h * 0.3
        rr = badge.get('rx', h * 0.08)
        d = (f'M{f(x + p)},{f(y)}H{f(x + w - rr)}Q{f(x + w)},{f(y)} {f(x + w)},{f(y + rr)}'
             f'V{f(y + h - rr)}Q{f(x + w)},{f(y + h)} {f(x + w - rr)},{f(y + h)}H{f(x + p)}L{f(x)},{f(y + h / 2)}Z'
             f'M{f(hx + r)},{f(y + h / 2)}A{f(r)},{f(r)} 0 1 0 {f(hx - r)},{f(y + h / 2)}'
             f'A{f(r)},{f(r)} 0 1 0 {f(hx + r)},{f(y + h / 2)}Z')
        attrs += ' fill-rule="evenodd"'
    else:
        raise SystemExit(f'unknown badge shape {shape_!r}')
    return f'<path id="badge" d="{d}" {attrs}/>'


def arc_geometry(ln):
    r = ln['arc']
    R = abs(r)
    cx = ln['x']
    cy = ln['y'] + R if r > 0 else ln['y'] - R
    return R, cx, cy


def arc_path(ln):
    R, cx, cy = arc_geometry(ln)
    th = min(math.pi * 0.98, ln['width'] / R / 2 + 0.6)
    large = 1 if 2 * th > math.pi else 0
    sx, ex = cx - R * math.sin(th), cx + R * math.sin(th)
    if ln['arc'] > 0:
        yy = cy - R * math.cos(th)
        return f'M{f(sx)},{f(yy)}A{f(R)},{f(R)} 0 {large} 1 {f(ex)},{f(yy)}'
    yy = cy + R * math.cos(th)
    return f'M{f(sx)},{f(yy)}A{f(R)},{f(R)} 0 {large} 0 {f(ex)},{f(yy)}'


# ---------------------------------------------------------------- flavours
def outline_d(ln):
    fd = ln['fd']
    k = ln['size'] / fd['upem']
    track = ln['tracking'] * ln['size']
    gs = fd['glyphs']
    svg = SVGPathPen(gs, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
    W = ln['width']
    anchor = ln.get('anchor', 'middle')
    start = {'start': 0, 'middle': -W / 2, 'end': -W}[anchor]
    pen_x = 0.0
    for name, adv, xo, yo in ln['glyphs']:
        a = adv * k
        if ln.get('arc'):
            R, cx, cy = arc_geometry(ln)
            s = start + pen_x + a / 2
            th = s / R
            if ln['arc'] > 0:
                px, py, rot = cx + R * math.sin(th), cy - R * math.cos(th), th
            else:
                px, py, rot = cx + R * math.sin(th), cy + R * math.cos(th), -th
            c, si = math.cos(rot), math.sin(rot)
            # T(p) R(rot) S(k,-k) T(-adv/2 + xo, yo)
            tx, ty = -adv / 2 + xo, yo
            m = (c * k, si * k, si * k, -c * k,
                 px + c * k * tx + si * k * ty, py + si * k * tx - c * k * ty)
        else:
            ox = ln['x'] + start + pen_x
            m = (k, 0, 0, -k, ox + xo * k, ln['y'] - yo * k)
        gs[name].draw(TransformPen(svg, m))
        pen_x += a + track
    return svg.getCommands()


def layers(ln, href):
    """Shadow, outline, fill and inner-shadow layers referencing one element."""
    out = []
    fill = ln['fill']
    sh = ln.get('shadow')
    ol = ln.get('outline')
    rnd = ln.get('round', 0)
    olw = (ol['width'] * 2 + rnd) if ol else 0
    use = lambda extra: f'<use xlink:href="#{href}" {extra}/>'
    if sh and sh.get('type', 'drop') == 'drop':
        stroke_w = olw or rnd
        extra = f'fill="{sh["color"]}" transform="translate({f(sh["dx"])} {f(sh["dy"])})"'
        if stroke_w:
            extra += f' stroke="{sh["color"]}" stroke-width="{f(stroke_w)}" stroke-linejoin="round"'
        out.append(use(extra))
    if ol:
        out.append(use(f'fill="{ol["color"]}" stroke="{ol["color"]}" stroke-width="{f(olw)}" stroke-linejoin="round"'))
    if rnd:
        out.append(use(f'fill="{fill}" stroke="{fill}" stroke-width="{f(rnd)}" stroke-linejoin="round"'))
    else:
        out.append(use(f'fill="{fill}"'))
    if sh and sh.get('type') == 'inner':
        out.append(f'<g clip-path="url(#{href}-clip)"><rect x="-10000" y="-10000" width="20000" height="20000" '
                   f'fill="{sh["color"]}"/>'
                   + use(f'fill="{fill}" transform="translate({f(sh["dx"])} {f(sh["dy"])})"') + '</g>')
    return out


def svg_doc(spec, lines, flavour, values=None):
    W, H, box = layout(spec, lines)
    defs, body = [], []
    for ln in lines:
        if flavour == 'live':
            common = (f'font-family="{html.escape(css_family(ln))}" font-size="{f(ln["size"])}" '
                      f'font-weight="{ln["weight"]}"'
                      + (' font-style="italic"' if ln['italic'] else '')
                      + (f' letter-spacing="{f(ln["tracking"] * ln["size"])}"' if ln['tracking'] else ''))
            txt = html.escape(ln['text'], quote=False)
            if ln.get('arc'):
                defs.append(f'<path id="{ln["id"]}-arc" d="{arc_path(ln)}" fill="none"/>')
                defs.append(f'<text id="{ln["id"]}" {common} text-anchor="middle" xml:space="preserve">'
                            f'<textPath xlink:href="#{ln["id"]}-arc" startOffset="50%">{txt}</textPath></text>')
            else:
                defs.append(f'<text id="{ln["id"]}" {common} x="{f(ln["x"])}" y="{f(ln["y"])}" '
                            f'text-anchor="{ln.get("anchor", "middle")}" xml:space="preserve">{txt}</text>')
        else:
            defs.append(f'<path id="{ln["id"]}" d="{outline_d(ln)}"><title>{html.escape(ln["text"])}</title></path>')
        if ln.get('shadow', {}).get('type') == 'inner':
            defs.append(f'<clipPath id="{ln["id"]}-clip"><use xlink:href="#{ln["id"]}"/></clipPath>')
        body.append(f'<g id="{ln["id"]}-layers">' + ''.join(layers(ln, ln['id'])) + '</g>')
    fonts = sorted({(ln['font'], ln['weight'], ln['italic'], ln['file']) for ln in lines})
    meta = {'spec': spec['name'], 'flavour': flavour, 'tool': 'tools/lettering.py',
            'fonts': [{'family': a, 'weight': b, 'italic': c, 'file': os.path.basename(d),
                       'licence': licence(d)} for a, b, c, d in fonts]}
    note = ('Live text: edit the words inside <defs>; every layer <use>s them. '
            'Needs the listed fonts installed.' if flavour == 'live' else
            'Outlined: glyphs are paths. To change the words, edit the spec and run tools/lettering.py.')
    bg = f'<rect id="artboard" width="{f(W)}" height="{f(H)}" fill="{spec["background"]}"/>' if spec.get('background') else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">\n'
            f'<!-- {spec["name"]} · {note} -->\n'
            f'<metadata>{html.escape(json.dumps(meta), quote=False)}</metadata>\n'
            f'<defs>\n' + '\n'.join(defs) + '\n</defs>\n'
            + (bg + '\n' if bg else '')
            + badge_svg(spec.get('badge') or {}, box) + '\n'
            + '\n'.join(body) + '\n</svg>\n'), (W, H), meta


# ---------------------------------------------------------------- provenance
def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def git_commit(p):
    r = subprocess.run(['git', 'log', '-1', '--format=%H', '--', str(p)], cwd=REPO, capture_output=True, text=True)
    return r.stdout.strip() or None


def rel(p):
    try:
        return str(Path(p).resolve().relative_to(REPO))
    except ValueError:
        return str(p)


def source_record(spec, spec_path):
    src = dict(spec.get('source') or {})
    recs = []
    for key in ('reference', 'reference_2'):
        if key in src:
            p = REFS / src[key]
            r = {'path': rel(p), 'commit': git_commit(p)}
            if p.exists():
                r['sha256'] = sha256(p)
                try:
                    from PIL import Image
                    with Image.open(p) as im:
                        r['pixels'] = list(im.size)
                except Exception:
                    pass
            recs.append(r)
    for extra in src.get('files', []):
        p = REPO / extra
        recs.append({'path': extra, 'commit': git_commit(p), 'sha256': sha256(p) if p.exists() else None,
                     'pixels': None})
    return {'spec': rel(spec_path), 'spec_sha256': sha256(spec_path), 'sources': recs,
            'proposed_use': src.get('proposed_use'), 'board': src.get('board'),
            'prompt': src.get('prompt'), 'notes': src.get('notes')}


def write(spec, spec_path, out_dir, stem, values=None, status='practice', params=None):
    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    for flavour in ('live', 'outlined'):
        lines = prepare(spec, values)
        doc, (W, H), meta = svg_doc(spec, lines, flavour, values)
        path = out_dir / f'{stem}-{flavour}.svg'
        path.write_text(doc)
        rec = {'output': rel(path), 'output_size': [round(W, 2), round(H, 2)], 'output_units': 'SVG px',
               'status': status, 'tool': 'tools/lettering.py', 'params': params or {'command': 'build'},
               'fonts': meta['fonts'], 'text': [l['text'] for l in lines]}
        rec.update(source_record(spec, spec_path))
        path.with_suffix('.json').write_text(json.dumps(rec, indent=2, ensure_ascii=False) + '\n')
        written.append(path)
    return written


def build(spec_path, out=None, values=None, stem=None, template=False):
    spec_path = Path(spec_path)
    spec = json.loads(spec_path.read_text())
    out_dir = Path(out) if out else (LET / spec['name'])
    if template:
        lines = prepare(spec, None)
        doc, (W, H), meta = svg_doc(spec, lines, 'live')
        out_dir.mkdir(parents=True, exist_ok=True)
        path = out_dir / f'{stem or spec["name"]}-template.svg'
        path.write_text(doc)
        rec = {'output': rel(path), 'output_size': [round(W, 2), round(H, 2)], 'output_units': 'SVG px',
               'status': 'practice', 'tool': 'tools/lettering.py', 'params': {'command': 'template'},
               'fonts': meta['fonts'], 'placeholders': sorted(set(re.findall(r'\{\{\s*(\w+)\s*\}\}',
                                                                          json.dumps(spec['lines']))))}
        rec.update(source_record(spec, spec_path))
        path.with_suffix('.json').write_text(json.dumps(rec, indent=2, ensure_ascii=False) + '\n')
        return [path]
    return write(spec, spec_path, out_dir, stem or spec['name'], values,
                 params={'command': 'build', 'set': values or {}})


# ---------------------------------------------------------------- specimen
def render_png(svg_path, height):
    import cairosvg, io
    from PIL import Image
    data = cairosvg.svg2png(url=str(svg_path), output_height=int(height))
    return Image.open(io.BytesIO(data)).convert('RGBA')


def specimen():
    from PIL import Image, ImageDraw, ImageFont
    specs = [json.loads(p.read_text()) for p in sorted((LET / 'specs').glob('*.json'))]
    boards = ['The snack market', 'The tasting counter', 'Sweets and small finds']
    specs.sort(key=lambda s: (boards.index(s['source']['board']), s['source'].get('order', 0)))
    kit = sorted((LET / 'kit').glob('*-example-outlined.svg'))
    label_font = ImageFont.truetype(resolve('Inter', 600), 18)
    small_font = ImageFont.truetype(resolve('Inter', 400), 14)
    SIGN, TICKET, COLW, PAD = 200, 48, 620, 24
    tiles = []
    for s in specs:
        base = LET / s['name'] / f'{s["name"]}'
        sign = render_png(f'{base}-outlined.svg', SIGN)
        tick = render_png(f'{base}-outlined.svg', TICKET)
        mark = LET / s['name'] / f'{s["name"]}-mark-outlined.svg'
        tiles.append((s['source']['board'], s['source']['proposed_use'], sign, tick,
                      render_png(mark, TICKET) if mark.exists() else None))
    cols = 3
    rows_by_board = {}
    for t in tiles:
        rows_by_board.setdefault(t[0], []).append(t)
    tile_h = SIGN + TICKET + 70
    height = PAD
    for b in boards:
        n = len(rows_by_board.get(b, []))
        height += 40 + math.ceil(n / cols) * (tile_h + PAD)
    kit_imgs = [(p.name.replace('-example-outlined.svg', ''), render_png(p, TICKET if 'ticket' in p.name else 96))
                for p in kit]
    height += 40 + sum(im.height + 34 for _, im in kit_imgs) + PAD
    W = PAD + cols * (COLW + PAD)
    sheet = Image.new('RGBA', (W, height), '#eeeae2')
    d = ImageDraw.Draw(sheet)
    y = PAD
    for b in boards:
        d.text((PAD, y), b, fill='#211934', font=label_font)
        y += 40
        for i, (_, use, sign, tick, mark) in enumerate(rows_by_board.get(b, [])):
            cx, cy = PAD + (i % cols) * (COLW + PAD), y + (i // cols) * (tile_h + PAD)
            d.rectangle([cx, cy, cx + COLW, cy + tile_h], fill='#faf8f3')
            d.text((cx + 10, cy + 6), use, fill='#4a4458', font=small_font)
            sc = min(1, (COLW - 20) / sign.width)
            if sc < 1:
                sign = sign.resize((int(sign.width * sc), int(sign.height * sc)), Image.LANCZOS)
            sheet.alpha_composite(sign, (cx + (COLW - sign.width) // 2, cy + 28))
            ty = cy + 36 + SIGN
            d.text((cx + 10, ty + 4), '48 px', fill='#8a8496', font=small_font)
            d.text((cx + 10, ty + 24), 'lockup · mark', fill='#8a8496', font=small_font)
            sheet.alpha_composite(tick, (cx + 110, ty))
            if mark is not None:
                sheet.alpha_composite(mark, (cx + 130 + tick.width, ty))
        y += math.ceil(len(rows_by_board.get(b, [])) / cols) * (tile_h + PAD)
    d.text((PAD, y), 'Packaging type kit (example values; shelf tickets at 48 px)', fill='#211934', font=label_font)
    y += 40
    for name, im in kit_imgs:
        d.text((PAD, y), name, fill='#4a4458', font=small_font)
        sheet.alpha_composite(im, (PAD + 230, y))
        y += im.height + 34
    out = LET / 'specimen.png'
    sheet.convert('RGB').save(out, optimize=True)
    rec = {'output': rel(out), 'output_size': list(sheet.size), 'status': 'practice', 'tool': 'tools/lettering.py',
           'params': {'command': 'specimen', 'sign_height': SIGN, 'ticket_height': TICKET, 'renderer': 'cairosvg'},
           'sources': [rel(LET / s['name'] / f'{s["name"]}-outlined.svg') for s in specs] + [rel(p) for p in kit]}
    out.with_suffix('.json').write_text(json.dumps(rec, indent=2) + '\n')
    return out


def build_all():
    made = []
    for p in sorted((LET / 'specs').glob('*.json')):
        spec = json.loads(p.read_text())
        made += build(p)
        # The 48 px mark: the wordmark lines only ("mark_lines", default 1), no arc,
        # in a pill instead of a roundel or shield so it stays legible on a ticket.
        if spec.get('mark') is not False:
            n = spec.get('mark_lines', 1)
            mark = dict(spec)
            mark['lines'] = [dict(l if isinstance(l, dict) else {'text': l}, arc=None) for l in spec['lines'][:n]]
            for l in mark['lines'][1:]:
                l['gap'] = l.get('gap', l.get('size', 48) * 0.2)
            b = dict(spec.get('badge') or {})
            if b.get('shape') in ('roundel', 'shield'):
                b['shape'] = 'pill'
            mark['badge'] = b
            mark['padding'] = spec.get('mark_padding', 26)
            made += write(mark, p, LET / spec['name'], spec['name'] + '-mark',
                          params={'command': 'build', 'variant': f'mark: first {n} line(s), no arc, pill badge'})
    for p in sorted((LET / 'kit' / 'specs').glob('*.json')):
        spec = json.loads(p.read_text())
        made += build(p, out=LET / 'kit', template=True)
        made += build(p, out=LET / 'kit', values=spec.get('example', {}), stem=spec['name'] + '-example')
    made.append(specimen())
    return made


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    for name in ('build', 'template'):
        b = sub.add_parser(name)
        b.add_argument('spec', nargs='+')
        b.add_argument('--out')
        b.add_argument('--set', action='append', default=[], metavar='KEY=VALUE')
    sub.add_parser('all')
    sub.add_parser('specimen')
    sub.add_parser('fonts')
    a = ap.parse_args()
    if a.cmd == 'fonts':
        for fam, faces in sorted(font_index().items()):
            print(f'{fam}: ' + ', '.join(f'{w}{"i" if i else ""}' for w, i, _ in sorted(faces)))
        return
    if a.cmd == 'all':
        made = build_all()
    elif a.cmd == 'specimen':
        made = [specimen()]
    else:
        values = dict(kv.split('=', 1) for kv in a.set) or None
        made = []
        for s in a.spec:
            made += build(s, a.out, values, template=a.cmd == 'template')
    for m in made:
        print(rel(m))


if __name__ == '__main__':
    main()

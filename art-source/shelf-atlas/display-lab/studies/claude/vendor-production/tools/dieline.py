#!/usr/bin/env python3
"""Parametric packaging dielines as layered, editable SVG plus panel JSON.

Usage
  dieline.py carton  --w W --h H --d D [--window SPEC] [--hang tab|hole] -o out.svg
  dieline.py blister --w W --h H [--bubble SPEC] [--depth MM] [--hang tab|hole] -o out.svg
  dieline.py pouch   --w W --h H --d GUSSET [--window SPEC] [--loop] -o out.svg
  dieline.py label   --w CIRCUMFERENCE --h H [--dia D] [--window SPEC] [--shape rect|egg] -o out.svg
  dieline.py sleeve  --w W --h H --d D [--window SPEC] -o out.svg
  dieline.py split-grins --measure split-grins.json --out <dir>   (Cabinet 13 presets)
  dieline.py snacks --out <dir>                                    (snack market presets)
  dieline.py preview a.svg b.svg [--scale 0.75] -o sheet.png       (same px/mm; needs cairosvg)

Common options
  --bleed 3 (mm, outside every cut edge)   --safe 5 (mm, inset from every panel edge)
  --glue MM  --tuck MM  --title "..."  --status practice|ready

All values are millimetres (game millimetres for the Display Lab presets). W, H and
D are the finished outside sizes: W across the front, H tall, D front-to-back.

Window SPEC (always relative to the FRONT panel, top-left origin, y down)
  60%            centred, 60 % of panel width and height
  60x45%         centred, 60 % wide and 45 % tall
  60x45%@50,40   as above with its centre at 50 %, 40 % of the panel
  x,y,w,h        rectangle in mm
  Prefix a shape: ellipse:60%, crescent:70x30%@50,75, rrect:...  (rrect is default,
  corner radius --window-r, default 6 % of the short side).

Output
  out.svg   Inkscape layers, bottom to top: bleed, art (one placeholder per panel
            with an editable <text> label), safe, glue, crease (dashed), cut (solid),
            window, hang, guide, info. Units are mm (viewBox == mm).
  out.json  Panel rectangles in the same SVG coordinates (x, y, w, h, y down),
            each with its face name, art rotation, bleed and safe rects, plus the
            window, glue, hang and guide geometry and the total cut and crease
            lengths. Place art programmatically from these rects.

Art rotation ("rot", degrees clockwise) is the turn applied to upright art before
it is placed on the flat, so that it reads upright on the folded piece with the
front facing the viewer. flat_to_texture.py undoes it when building a box atlas.

Pure Python 3 (no third-party packages). The presets write a provenance JSON
next to each SVG; see derivatives/flats/README.md.
"""
import argparse
import hashlib
import json
import math
import os
import re
import subprocess
import sys
from datetime import datetime, timezone

TOOL = 'tools/dieline.py'
EPS = 1e-6

STYLE = {
    'cut': 'fill:none;stroke:#e4002b;stroke-width:0.5',
    'crease': 'fill:none;stroke:#00a651;stroke-width:0.5;stroke-dasharray:4 2',
    'bleed': 'fill:#00aeef;fill-opacity:0.10;stroke:#00aeef;stroke-width:0.25',
    'safe': 'fill:none;stroke:#2e3192;stroke-width:0.3;stroke-dasharray:1.5 1.5',
    'window': 'fill:#ffffff;fill-opacity:0.85;stroke:#f7941d;stroke-width:0.6',
    'window_bleed': 'fill:none;stroke:#f7941d;stroke-width:0.25;stroke-dasharray:1 1',
    'glue': 'fill:url(#hatch);stroke:#8c8c8c;stroke-width:0.3',
    'hang': 'fill:#ffffff;stroke:#92278f;stroke-width:0.6',
    'art': 'fill:#f3ead7;stroke:none',
    'guide': 'fill:#4b2c69;fill-opacity:0.18;stroke:#4b2c69;stroke-width:0.6',
    'guide_line': 'fill:none;stroke:#4b2c69;stroke-width:0.5;stroke-dasharray:6 3',
    'bubble': 'fill:#9fe3ff;fill-opacity:0.25;stroke:#0071bc;stroke-width:0.8',
}
LAYERS = ['bleed', 'art', 'safe', 'glue', 'crease', 'cut', 'window', 'hang', 'guide', 'info']


# ---------------------------------------------------------------- geometry
def rect(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]


def arc(cx, cy, r, a0, a1, n=8):
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n))
            for i in range(n + 1)]


def rrect(x, y, w, h, r, n=6):
    r = max(0.0, min(r, w / 2, h / 2))
    if r < EPS:
        return rect(x, y, w, h)
    p = math.pi
    return (arc(x + w - r, y + r, r, -p / 2, 0, n) + arc(x + w - r, y + h - r, r, 0, p / 2, n)
            + arc(x + r, y + h - r, r, p / 2, p, n) + arc(x + r, y + r, r, p, 1.5 * p, n))


def ellipse(cx, cy, rx, ry, n=48, egg=0.0):
    # egg > 0 widens the lower half (SVG y down), like a sticker on a drop's belly.
    return [(cx + rx * math.cos(t) * (1 + egg * math.sin(t)), cy + ry * math.sin(t))
            for t in (2 * math.pi * i / n for i in range(n))]


def crescent(cx, cy, rx, ry, n=32):
    outer = [(cx + rx * math.cos(t), cy + ry * math.sin(t)) for t in (math.pi * i / n for i in range(n + 1))]
    inner = [(cx + rx * math.cos(t), cy + 0.35 * ry * math.sin(t)) for t in (math.pi * (n - i) / n for i in range(n + 1))]
    return outer + inner[1:-1]


def area(poly):
    return sum(poly[i - 1][0] * poly[i][1] - poly[i][0] * poly[i - 1][1] for i in range(len(poly))) / 2


def convex_hull(pts):
    pts = sorted(set((round(x, 4), round(y, 4)) for x, y in pts))
    if len(pts) < 3:
        return pts

    def half(seq):
        out = []
        for p in seq:
            while len(out) >= 2 and ((out[-1][0] - out[-2][0]) * (p[1] - out[-2][1])
                                     - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0])) <= 0:
                out.pop()
            out.append(p)
        return out[:-1]
    return half(pts) + half(pts[::-1])


def round_offset(poly, r, n=72):
    """Minkowski sum of a convex polygon and a disc of radius r (convex result)."""
    return convex_hull([(x + r * math.cos(2 * math.pi * k / n), y + r * math.sin(2 * math.pi * k / n))
                        for x, y in poly for k in range(n)])


def miter_offset(poly, d, limit=4.0):
    """Offset a simple polygon outward by d (negative = inward), mitred joins."""
    if area(poly) < 0:
        poly = poly[::-1]
    # SVG is y-down: with positive (shoelace) area the outward normal of edge (dx, dy) is (dy, -dx).
    out, n = [], len(poly)
    for i in range(n):
        p0, p1, p2 = poly[i - 1], poly[i], poly[(i + 1) % n]
        e1 = (p1[0] - p0[0], p1[1] - p0[1]); e2 = (p2[0] - p1[0], p2[1] - p1[1])
        l1 = math.hypot(*e1) or 1; l2 = math.hypot(*e2) or 1
        n1 = (e1[1] / l1, -e1[0] / l1); n2 = (e2[1] / l2, -e2[0] / l2)
        bx, by = n1[0] + n2[0], n1[1] + n2[1]
        bl = math.hypot(bx, by)
        if bl < EPS:
            out.append((p1[0] + n1[0] * d, p1[1] + n1[1] * d)); continue
        bx, by = bx / bl, by / bl
        cos_half = bx * n1[0] + by * n1[1]
        m = min(1 / max(cos_half, EPS), limit)
        out.append((p1[0] + bx * d * m, p1[1] + by * d * m))
    return out


def seg_dist(p, a, b):
    vx, vy = b[0] - a[0], b[1] - a[1]
    L = vx * vx + vy * vy
    t = 0 if L < EPS else max(0, min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / L))
    return math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy)


def poly_dist(p, poly):
    return min(seg_dist(p, poly[i - 1], poly[i]) for i in range(len(poly)))


def inside(p, poly):
    x, y, c = p[0], p[1], False
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i - 1], poly[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


def bbox(poly):
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    return [min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)]


def r2(v):
    return round(v, 2)


# ---------------------------------------------------------------- window spec
def parse_window(spec, pw, ph, radius=None):
    """Return (shape, polygon in panel-local mm, y down) for a window SPEC."""
    if not spec:
        return None
    if isinstance(spec, dict):
        shape = spec.get('shape', 'rrect')
        x, y, w, h = spec['rect']
        r = spec.get('r', radius)
    else:
        shape, _, body = spec.partition(':') if ':' in spec else ('rrect', '', spec)
        m = re.fullmatch(r'([\d.]+)(?:x([\d.]+))?%(?:@([\d.]+),([\d.]+))?', body.strip())
        if m:
            fw = float(m.group(1)) / 100; fh = float(m.group(2) or m.group(1)) / 100
            cx = float(m.group(3) or 50) / 100; cy = float(m.group(4) or 50) / 100
            w, h = pw * fw, ph * fh
            x, y = pw * cx - w / 2, ph * cy - h / 2
        else:
            x, y, w, h = (float(v) for v in body.split(','))
        r = radius
    r = min(w, h) * 0.06 if r is None else r
    if shape == 'ellipse':
        return shape, ellipse(x + w / 2, y + h / 2, w / 2, h / 2)
    if shape == 'crescent':
        return shape, crescent(x + w / 2, y, w / 2, h)
    return 'rrect', rrect(x, y, w, h, r)


def euro_slot(cx, cy, w, h):
    """Euro hang slot: a rounded slot with a round lift in the middle, centred on (cx, cy)."""
    r, R = h / 2, h * 0.8
    pts = arc(cx + w / 2 - r, cy, r, -math.pi / 2, math.pi / 2, 8)
    pts += arc(cx - w / 2 + r, cy, r, math.pi / 2, 1.5 * math.pi, 8)
    a = math.asin(r / R)
    return pts + arc(cx, cy, R, math.pi + a, 2 * math.pi - a, 10)


# ---------------------------------------------------------------- the model
class Dieline:
    def __init__(self, template, params, bleed=3.0, safe=5.0, title=''):
        self.template, self.params = template, params
        self.bleed, self.safe, self.title = bleed, safe, title
        self.pieces = []      # cut outline pieces: dict(name, poly)
        self.folds = set()    # frozenset({a, b}) pairs whose shared edge is a crease
        self.extra_creases = []   # (p, q) segments inside one piece
        self.panels = []      # art panels
        self.windows, self.glue, self.hang, self.guides, self.notes = [], [], [], [], []
        self.extra_cuts = []  # open cut segments, e.g. lock slits

    def piece(self, name, poly):
        self.pieces.append({'name': name, 'poly': poly})

    def fold(self, a, b):
        self.folds.add(frozenset((a, b)))

    def panel(self, name, label, x, y, w, h, face=None, rot=0, art=True):
        self.panels.append({'name': name, 'label': label, 'face': face, 'x': x, 'y': y, 'w': w, 'h': h,
                            'rot': rot, 'art': art})

    def window(self, panel_name, spec, radius=None, clear_only=False):
        p = self.get(panel_name)
        win = parse_window(spec, p['w'], p['h'], radius)
        if not win:
            return None
        shape, poly = win
        poly = [(p['x'] + x, p['y'] + y) for x, y in poly]
        self.windows.append({'panel': panel_name, 'shape': shape, 'poly': poly,
                             'kind': 'clear (unprinted, not cut)' if clear_only else 'die-cut'})
        return poly

    def get(self, name):
        return next(p for p in self.panels if p['name'] == name)

    def to_flat(self, panel_name, x, y):
        """Map panel-local (x right, y UP from the panel bottom edge, origin at its centre-bottom) to flat mm."""
        p = self.get(panel_name)
        return (p['x'] + p['w'] / 2 + x, p['y'] + p['h'] - y)

    # -- cut / crease derivation from shared piece edges
    def edges(self):
        cuts, creases = [], []
        pcs = self.pieces
        for i, P in enumerate(pcs):
            poly = P['poly']
            for k in range(len(poly)):
                a, b = poly[k - 1], poly[k]
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                if L < EPS:
                    continue
                ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
                cover = []
                for j, Q in enumerate(pcs):
                    if j == i:
                        continue
                    q = Q['poly']
                    for m in range(len(q)):
                        c, d = q[m - 1], q[m]
                        if abs((c[0] - a[0]) * uy - (c[1] - a[1]) * ux) > 1e-3:
                            continue
                        if abs((d[0] - a[0]) * uy - (d[1] - a[1]) * ux) > 1e-3:
                            continue
                        t0 = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy
                        t1 = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy
                        lo, hi = max(0, min(t0, t1)), min(L, max(t0, t1))
                        if hi - lo > 1e-3:
                            cover.append((lo, hi, j))
                cuts_t = sorted({0, L} | {t for lo, hi, _ in cover for t in (lo, hi)})
                for s0, s1 in zip(cuts_t, cuts_t[1:]):
                    mid = (s0 + s1) / 2
                    who = [j for lo, hi, j in cover if lo - 1e-6 <= mid <= hi + 1e-6]
                    seg = ((a[0] + ux * s0, a[1] + uy * s0), (a[0] + ux * s1, a[1] + uy * s1))
                    if not who:
                        cuts.append(seg)
                    elif who[0] > i:   # emit shared edges once
                        (creases if frozenset((P['name'], pcs[who[0]]['name'])) in self.folds else cuts).append(seg)
        creases += self.extra_creases
        cuts += self.extra_cuts
        return chain(cuts), chain(creases)

    def outlines(self):
        """Outer cut boundaries (closed chains not inside another), used for bleed."""
        cuts, _ = self.edges()
        closed = [c[:-1] for c in cuts if len(c) > 3 and math.hypot(c[0][0] - c[-1][0], c[0][1] - c[-1][1]) < 1e-3]
        return [c for c in closed if not any(o is not c and abs(area(o)) > abs(area(c)) and inside(c[0], o) for o in closed)]

    # -- output
    def layout(self, margin=12.0):
        pts = [p for pc in self.pieces for p in pc['poly']] + [p for g in self.guides for p in g['poly']]
        x0 = min(p[0] for p in pts) - self.bleed - margin
        y0 = min(p[1] for p in pts) - self.bleed - margin
        x1 = max(p[0] for p in pts) + self.bleed + margin
        y1 = max(p[1] for p in pts) + self.bleed + margin
        w = max(x1 - x0, 160.0)   # room for the info block on small pieces
        return x0, y0, w, (y1 - y0) + 3 * 1.25 * min(9.0, w / 60) + 6

    def to_svg(self):
        vx, vy, vw, vh = self.layout()
        cuts, creases = self.edges()
        outs = self.outlines()
        L = {k: [] for k in LAYERS}
        k = max(1.0, max(vw, vh) / 500)   # keep strokes and dashes legible on large (game-mm) flats
        ST = {n: re.sub(r'(stroke-width:|stroke-dasharray:)([\d. ]+)', lambda m: m.group(1) + ' '.join(f'{float(v) * k:g}' for v in m.group(2).split()), st)
              for n, st in STYLE.items()}
        fmt = lambda pts: ' '.join(f'{x:.2f},{y:.2f}' for x, y in pts)
        P = lambda pts, st, extra='': f'<polygon points="{fmt(pts)}" style="{st}"{extra}/>'
        for pn in self.panels:
            if not pn['art']:
                continue
            x, y, w, h = pn['x'], pn['y'], pn['w'], pn['h']
            cx, cy = x + w / 2, y + h / 2
            fs = max(2.0, min(w, h) * 0.12, 0)
            fs = min(fs, w / max(4, len(pn['label'])) * 1.3)
            L['art'].append(f'<g id="art-{pn["name"]}"><rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" style="{ST["art"]}"/>'
                            f'<text x="{cx:.2f}" y="{cy:.2f}" transform="rotate({pn["rot"]} {cx:.2f} {cy:.2f})" text-anchor="middle" '
                            f'dominant-baseline="middle" style="font-family:sans-serif;font-weight:700;font-size:{fs:.2f}px;fill:#6b5a43">{pn["label"]}</text>'
                            f'<text x="{cx:.2f}" y="{cy + fs * 0.9:.2f}" transform="rotate({pn["rot"]} {cx:.2f} {cy:.2f})" text-anchor="middle" '
                            f'dominant-baseline="middle" style="font-family:sans-serif;font-size:{fs * 0.4:.2f}px;fill:#8c7a60">{w:.1f} × {h:.1f}</text></g>')
            s = self.safe
            if w > 2 * s and h > 2 * s:
                L['safe'].append(f'<rect x="{x + s:.2f}" y="{y + s:.2f}" width="{w - 2 * s:.2f}" height="{h - 2 * s:.2f}" style="{ST["safe"]}"/>')
        for o in outs:
            L['bleed'].append(P(miter_offset(o, self.bleed), ST['bleed']))
        for g in self.glue:
            L['glue'].append(P(g['poly'], ST['glue'], f' data-name="{g["name"]}"'))
        path = lambda segs, st: f'<path d="{" ".join("M" + " L".join(f"{x:.2f},{y:.2f}" for x, y in s) for s in segs)}" style="{st}"/>'
        if creases:
            L['crease'].append(path(creases, ST['crease']))
        L['cut'].append(path(cuts, ST['cut']))
        for wd in self.windows:
            L['window'].append(P(wd['poly'], ST['window'] + (';stroke-dasharray:3 1.5' if wd['kind'].startswith('clear') else ''),
                                 f' data-panel="{wd["panel"]}"'))
            if wd['kind'] == 'die-cut':
                L['window'].append(P(miter_offset(wd['poly'], -self.bleed) if wd['shape'] == 'rrect' else
                                     [(p[0], p[1]) for p in wd['poly']], ST['window_bleed']))
        for hg in self.hang:
            L['hang'].append(P(hg['poly'], ST['hang'], f' data-name="{hg["name"]}"'))
        for g in self.guides:
            st = ST.get(g.get('style', 'guide'), ST['guide'])
            if g.get('open'):
                L['guide'].append(f'<polyline points="{fmt(g["poly"])}" style="{st}"/>')
            else:
                L['guide'].append(P(g['poly'], st))
            if g.get('label'):
                gx, gy = g.get('at') or g['poly'][0]
                L['guide'].append(f'<text x="{gx:.2f}" y="{gy:.2f}" style="font-family:sans-serif;font-size:{g.get("size", 6)}px;fill:#4b2c69">{g["label"]}</text>')
        info = self.title or self.template
        lines = [info, ' '.join(f'{k}={r2(v) if isinstance(v, float) else v}' for k, v in self.params.items() if not isinstance(v, (list, dict))) + ' · mm',
                 f'cut solid red · crease dashed green · bleed {self.bleed} cyan · safe {self.safe} blue · glue hatched · window orange · hang purple · guide violet']
        fs = min(9.0, (vw - 8) / (0.56 * max(len(t) for t in lines)))
        for i, t in enumerate(lines):
            L['info'].append(f'<text x="{vx + 4:.2f}" y="{vy + vh - 4 - (len(lines) - 1 - i) * fs * 1.25:.2f}" '
                             f'style="font-family:sans-serif;font-size:{fs:.2f}px;fill:#333">{esc(t)}</text>')
        g = []
        for k in LAYERS:
            lock = ' sodipodi:insensitive="true"' if k in ('guide', 'info', 'bleed', 'safe') else ''
            g.append(f'<g inkscape:groupmode="layer" inkscape:label="{k}" id="layer-{k}"{lock}>\n  ' + '\n  '.join(L[k]) + '\n</g>')
        return (f'<?xml version="1.0" encoding="UTF-8"?>\n'
                f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" '
                f'xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" '
                f'width="{vw:.2f}mm" height="{vh:.2f}mm" viewBox="{vx:.2f} {vy:.2f} {vw:.2f} {vh:.2f}">\n'
                f'<title>{esc(info)}</title>\n'
                f'<defs><pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
                f'<rect width="3" height="3" fill="#d9d9d9" fill-opacity="0.5"/><line x1="0" y1="0" x2="0" y2="3" stroke="#8c8c8c" stroke-width="0.6"/></pattern></defs>\n'
                f'<rect x="{vx:.2f}" y="{vy:.2f}" width="{vw:.2f}" height="{vh:.2f}" fill="#ffffff"/>\n'
                + '\n'.join(g) + '\n</svg>\n')

    def to_json(self):
        cuts, creases = self.edges()
        seglen = lambda s: sum(math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]) for i in range(1, len(s)))
        winlen = sum(seglen(w['poly'] + w['poly'][:1]) for w in self.windows if w['kind'] == 'die-cut')
        hanglen = sum(seglen(h['poly'] + h['poly'][:1]) for h in self.hang)
        b, s = self.bleed, self.safe
        return {
            'template': self.template, 'params': self.params, 'units': 'mm',
            'coords': 'SVG user units = mm, origin top-left of the viewBox frame, y down',
            'viewBox': [r2(v) for v in self.layout()], 'bleed': b, 'safe': s,
            'panels': [{'name': p['name'], 'label': p['label'], 'face': p['face'], 'rot': p['rot'],
                        'rect': [r2(p['x']), r2(p['y']), r2(p['w']), r2(p['h'])],
                        'bleed_rect': [r2(p['x'] - b), r2(p['y'] - b), r2(p['w'] + 2 * b), r2(p['h'] + 2 * b)],
                        'safe_rect': [r2(p['x'] + s), r2(p['y'] + s), r2(p['w'] - 2 * s), r2(p['h'] - 2 * s)]}
                       for p in self.panels if p['art']],
            'windows': [{'panel': w['panel'], 'shape': w['shape'], 'kind': w['kind'], 'bbox': [r2(v) for v in bbox(w['poly'])],
                         'points': [[r2(x), r2(y)] for x, y in w['poly']]} for w in self.windows],
            'glue': [{'name': g['name'], 'bbox': [r2(v) for v in bbox(g['poly'])]} for g in self.glue],
            'hang': [{'name': h['name'], 'bbox': [r2(v) for v in bbox(h['poly'])]} for h in self.hang],
            'guides': [{'name': g['name'], 'bbox': [r2(v) for v in bbox(g['poly'])]} for g in self.guides],
            'cut_length_mm': r2(sum(seglen(c) for c in cuts) + winlen + hanglen),
            'crease_length_mm': r2(sum(seglen(c) for c in creases)),
            'notes': self.notes,
        }

    def write(self, path, extra=None):
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        with open(path, 'w') as f:
            f.write(self.to_svg())
        data = self.to_json()
        if extra:
            data.update(extra)
        with open(os.path.splitext(path)[0] + '.json', 'w') as f:
            json.dump(data, f, indent=1)
        return data


def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def chain(segs):
    """Join segments sharing endpoints into polylines."""
    key = lambda p: (round(p[0], 3), round(p[1], 3))
    segs = [list(s) for s in segs]
    out = []
    while segs:
        line = segs.pop()
        grown = True
        while grown:
            grown = False
            for i, s in enumerate(segs):
                if key(s[0]) == key(line[-1]):
                    line += s[1:]
                elif key(s[-1]) == key(line[-1]):
                    line += s[::-1][1:]
                elif key(s[-1]) == key(line[0]):
                    line = s[:-1] + line
                elif key(s[0]) == key(line[0]):
                    line = s[::-1][:-1] + line
                else:
                    continue
                segs.pop(i); grown = True
                break
        # drop collinear midpoints
        clean = [line[0]]
        for p in line[1:]:
            if len(clean) >= 2:
                a, b = clean[-2], clean[-1]
                if abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 1e-6:
                    clean[-1] = p; continue
            clean.append(p)
        out.append(clean)
    return out


# ---------------------------------------------------------------- templates
def dust_flap(x0, x1, y, h, up, taper_right=True, draft=1.0):
    s = -1 if up else 1
    k = min(h * 0.55, (x1 - x0) * 0.45)
    if taper_right:
        return [(x0, y), (x0 + draft, y + s * h), (x1 - k, y + s * h), (x1 - draft, y + s * h * 0.25), (x1, y)]
    return [(x0, y), (x0 + draft, y + s * h * 0.25), (x0 + k, y + s * h), (x1 - draft, y + s * h), (x1, y)]


def tuck_flap(x0, x1, y, h, up, inset=1.5):
    s = -1 if up else 1
    r = min(h * 0.8, (x1 - x0) / 4)
    xa, xb = x0 + inset, x1 - inset
    yt = y + s * h
    if up:
        top = arc(xa + r, yt + r, r, math.pi, 1.5 * math.pi) + arc(xb - r, yt + r, r, 1.5 * math.pi, 2 * math.pi)
        return [(x0, y), (xa, y - 0.01 * s)] + top + [(xb, y), (x1, y)]
    bot = arc(xb - r, yt - r, r, 0, 0.5 * math.pi) + arc(xa + r, yt - r, r, 0.5 * math.pi, math.pi)
    return [(x1, y), (xb, y)] + bot + [(xa, y), (x0, y)]


def carton(W, H, D, window=None, glue=None, tuck=None, dust=None, hang=None, bleed=3, safe=5,
           window_r=None, title='', hang_slot=(32, 9)):
    """(a) Reverse tuck-end folding carton, optional die-cut window in FRONT.
    Flat order left to right: GLUE | LEFT | FRONT | RIGHT | BACK.
    TOP (with its TUCK) hinges on BACK, BOTTOM (with its TUCK) on FRONT. With hang='tab'
    a header tab with a euro slot rises from BACK and TOP moves to FRONT."""
    G = glue if glue is not None else max(8.0, min(15.0, D * 0.45, W * 0.25))
    T = tuck if tuck is not None else max(10.0, min(D * 0.35, 40.0))
    Hd = dust if dust is not None else min(D * 0.7, W * 0.45)
    xL, xF = G, G + D
    xR, xB, xE = G + D + W, G + 2 * D + W, G + 2 * D + 2 * W
    y0, y1 = T + D, T + D + H
    d = Dieline('carton', {'W': W, 'H': H, 'D': D, 'glue': r2(G), 'tuck': r2(T), 'dust': r2(Hd),
                           'window': window if not isinstance(window, dict) else 'rect', 'hang': hang},
                bleed, safe, title)
    taper = min(G * 0.9, H * 0.1)
    d.piece('GLUE', [(0, y0 + taper), (G, y0), (G, y1), (0, y1 - taper)])
    for name, x0, x1 in (('LEFT', xL, xF), ('FRONT', xF, xR), ('RIGHT', xR, xB), ('BACK', xB, xE)):
        d.piece(name, rect(x0, y0, x1 - x0, H))
    d.fold('GLUE', 'LEFT'); d.fold('LEFT', 'FRONT'); d.fold('FRONT', 'RIGHT'); d.fold('RIGHT', 'BACK')
    top_on = 'FRONT' if hang == 'tab' else 'BACK'
    tx0 = xF if top_on == 'FRONT' else xB
    d.piece('TOP', rect(tx0, y0 - D, W, D)); d.fold('TOP', top_on)
    d.piece('TUCK_TOP', tuck_flap(tx0, tx0 + W, y0 - D, T, True)); d.fold('TUCK_TOP', 'TOP')
    d.piece('BOTTOM', rect(xF, y1, W, D)); d.fold('BOTTOM', 'FRONT')
    d.piece('TUCK_BOTTOM', tuck_flap(xF, xR, y1 + D, T, False)); d.fold('TUCK_BOTTOM', 'BOTTOM')
    d.piece('DUST_LT', dust_flap(xL, xF, y0, Hd, True, taper_right=(top_on == 'FRONT'))); d.fold('DUST_LT', 'LEFT')
    d.piece('DUST_RT', dust_flap(xR, xB, y0, Hd, True, taper_right=(top_on == 'BACK'))); d.fold('DUST_RT', 'RIGHT')
    d.piece('DUST_LB', dust_flap(xL, xF, y1, Hd, False, taper_right=True)); d.fold('DUST_LB', 'LEFT')
    d.piece('DUST_RB', dust_flap(xR, xB, y1, Hd, False, taper_right=False)); d.fold('DUST_RB', 'RIGHT')
    # Friction-lock slits where each tuck meets its closure panel.
    for xs, ys in ((tx0, y0 - D), (xF, y1 + D)):
        for xx in (xs, xs + W):
            sgn = 1 if xx == xs else -1
            d.extra_cuts.append(((xx, ys), (xx + sgn * 1.5, ys)))
    if hang == 'tab':
        th = max(25.0, hang_slot[1] * 4)
        d.piece('HANG', [(xB, y0), (xB, y0 - th + 4), (xB + 4, y0 - th), (xE - 4, y0 - th), (xE, y0 - th + 4), (xE, y0)])
        d.fold('HANG', 'BACK')
        d.hang.append({'name': 'euro_slot', 'poly': euro_slot(xB + W / 2, y0 - th / 2, *hang_slot)})
    d.panel('glue', 'GLUE', 0, y0, G, H, art=False)
    d.panel('left', 'LEFT', xL, y0, D, H, face='left')
    d.panel('front', 'FRONT', xF, y0, W, H, face='front')
    d.panel('right', 'RIGHT', xR, y0, D, H, face='right')
    d.panel('back', 'BACK', xB, y0, W, H, face='back')
    d.panel('top', 'TOP', tx0, y0 - D, W, D, face='top', rot=180 if top_on == 'BACK' else 0)
    d.panel('tuck_top', 'TUCK', tx0 + 1.5, y0 - D - T, W - 3, T, rot=180 if top_on == 'BACK' else 0)
    d.panel('bottom', 'BOTTOM', xF, y1, W, D, face='bottom')
    d.panel('tuck_bottom', 'TUCK', xF + 1.5, y1 + D, W - 3, T)
    d.glue.append({'name': 'glue_flap', 'poly': d.pieces[0]['poly']})
    if window:
        d.window('front', window, window_r)
    d.notes.append('Reverse tuck end. Board caliper allowances are not applied; add 1-2 calipers to W and D for real board.')
    return d


def blister(W, H, bubble=None, depth=None, hang='hole', bleed=3, safe=5, flange=8.0, corner=None,
            title='', hang_slot=(32, 9), hang_top=None, back=True):
    """(b) Blister card: FRONT face with formed-bubble footprint, heat-seal flange, card hole
    and hang tab (hang='tab' rises above the card, 'hole' keeps the slot inside the outline).
    bubble: window SPEC or a polygon (FRONT-panel local mm, y down)."""
    cr = corner if corner is not None else min(W, H) * 0.03
    d = Dieline('blister', {'W': W, 'H': H, 'bubble_depth': depth, 'flange': flange, 'hang': hang}, bleed, safe, title)
    th = 0.0
    if hang == 'tab':
        th = max(25.0, hang_slot[1] * 4)
    outline = rrect(0, -th, W, H + th, cr) if th == 0 else (
        [(0, cr)] + arc(cr, cr, cr, math.pi, 1.5 * math.pi)[1:] + [(W * 0.3, 0), (W * 0.33, -th + 6)]
        + arc(W * 0.33 + 6, -th + 6, 6, math.pi, 1.5 * math.pi) + arc(W * 0.67 - 6, -th + 6, 6, 1.5 * math.pi, 2 * math.pi)
        + [(W * 0.7, 0)] + arc(W - cr, cr, cr, 1.5 * math.pi, 2 * math.pi) + arc(W - cr, H - cr, cr, 0, 0.5 * math.pi)
        + arc(cr, H - cr, cr, 0.5 * math.pi, math.pi))
    d.piece('CARD', outline)
    d.panel('front', 'FRONT', 0, 0, W, H, face='front')
    gap = W * 0.12 + 20
    if back:
        d.piece('CARD_BACK', [(x + W + gap, y) for x, y in outline])
        d.panel('back', 'BACK', W + gap, 0, W, H, face='back')
        d.notes.append('BACK is the reverse print side of the same card, shown beside FRONT as seen from behind.')
    hy = (hang_top if hang_top is not None else max(hang_slot[1] * 1.5, 14.0))
    if hang:
        cy = -th / 2 if hang == 'tab' else hy
        d.hang.append({'name': 'euro_slot', 'poly': euro_slot(W / 2, cy, *hang_slot)})
        if back:
            d.hang.append({'name': 'euro_slot_back', 'poly': euro_slot(W / 2 + W + gap, cy, *hang_slot)})
    if bubble is not None:
        if isinstance(bubble, (str, dict)):
            poly = parse_window(bubble, W, H)[1]
        else:
            poly = bubble
        fl = round_offset(poly, flange) if not isinstance(bubble, (str, dict)) else miter_offset(poly, flange)
        d.windows.append({'panel': 'front', 'shape': 'bubble', 'poly': poly, 'kind': 'die-cut'})
        d.glue.append({'name': 'heat_seal_flange', 'poly': fl})
        d.guides.append({'name': 'formed_bubble_plan', 'poly': poly, 'style': 'bubble',
                         'label': f'formed bubble{"" if depth is None else f" · depth {depth:.0f}"}',
                         'at': (bbox(poly)[0], bbox(poly)[1] - 4), 'size': max(4, W / 60)})
        if back:
            d.guides.append({'name': 'bubble_through_back', 'poly': [(W + gap + W - x, y) for x, y in poly],
                             'style': 'guide_line'})
    d.notes.append('The card hole matches the bubble plan; the flange ring (glue layer) is the heat-seal area on the card front.')
    return d


def pouch(W, H, G, window=None, loop=False, bleed=3, safe=5, seal=8.0, top_seal=10.0, notch_depth=4.0,
          title='', corner=4.0, window_shape_clear=True):
    """(c) Stand-up (doyen) pouch: FRONT over a folded bottom gusset over BACK (upside down),
    side and top seals on the glue layer, tear notches on both sides below the top seal,
    optional clear window and carry loop (two eyelets with a loop guide)."""
    d = Dieline('pouch', {'W': W, 'H': H, 'gusset': G, 'seal': seal, 'top_seal': top_seal, 'loop': loop}, bleed, safe, title)
    yF, yG, yB = 0.0, H, H + 2 * G
    ny = top_seal + 6.0
    nd = notch_depth

    def side(x, y_top, y_bot, notch_y, inward):
        pts = [(x, y_top)]
        if notch_y is not None:
            pts += [(x, notch_y - nd * 0.6), (x + inward * nd, notch_y), (x, notch_y + nd * 0.6)]
        return pts + [(x, y_bot)]
    c = corner
    front = (arc(c, c, c, math.pi, 1.5 * math.pi) + arc(W - c, c, c, 1.5 * math.pi, 2 * math.pi)
             + side(W, c, H, ny, -1)[1:] + [(0, H)] + side(0, H, c, None, 1)[1:])
    # left edge of FRONT also notched (going upward)
    front = front[:-1] + [(0, ny + nd * 0.6), (nd, ny), (0, ny - nd * 0.6)]
    back = [(x, yB + H - (y - yF)) for x, y in front]
    back = back[::-1]
    d.piece('FRONT', front)
    d.piece('GUSSET', rect(0, yG, W, 2 * G))
    d.piece('BACK', back)
    d.fold('FRONT', 'GUSSET'); d.fold('GUSSET', 'BACK')
    d.extra_creases.append(((0, yG + G), (W, yG + G)))
    d.panel('front', 'FRONT', 0, yF, W, H, face='front')
    d.panel('bottom', 'BOTTOM', 0, yG, W, 2 * G, face='bottom')
    d.panel('back', 'BACK', 0, yB, W, H, face='back', rot=180)
    for y0, sgn in ((yF, 1), (yB + H, -1)):
        yt = y0 if sgn > 0 else y0 - top_seal
        d.glue.append({'name': 'top_seal', 'poly': rect(0, yt, W, top_seal)})
    d.glue.append({'name': 'side_seal_left', 'poly': rect(0, top_seal, seal, H - top_seal)})
    d.glue.append({'name': 'side_seal_right', 'poly': rect(W - seal, top_seal, seal, H - top_seal)})
    d.glue.append({'name': 'side_seal_left_back', 'poly': rect(0, yB, seal, H - top_seal)})
    d.glue.append({'name': 'side_seal_right_back', 'poly': rect(W - seal, yB, seal, H - top_seal)})
    for x, s in ((0, 1), (W, -1)):   # doyen corner seals
        d.glue.append({'name': 'gusset_seal', 'poly': [(x, yG - G * 0.6), (x + s * seal, yG - G * 0.6), (x + s * G * 0.9, yG + G), (x + s * seal, yG + 2 * G + G * 0.6), (x, yG + 2 * G + G * 0.6)]})
    d.guides.append({'name': 'tear_line', 'poly': [(nd, ny), (W - nd, ny)], 'open': True, 'style': 'guide_line',
                     'label': 'tear line', 'at': (W * 0.4, ny - 1.5), 'size': max(3, W / 40)})
    if loop:
        ey = top_seal + 14.0
        for ex in (W * 0.3, W * 0.7):
            d.hang.append({'name': 'eyelet', 'poly': ellipse(ex, ey, 4, 4, 24)})
            d.hang.append({'name': 'eyelet_back', 'poly': ellipse(ex, yB + H - ey, 4, 4, 24)})
        d.guides.append({'name': 'carry_loop', 'open': True, 'style': 'guide_line',
                         'poly': [(W * 0.3, ey)] + arc(W / 2, ey, W * 0.2, math.pi, 2 * math.pi, 16)[1:-1] + [(W * 0.7, ey)],
                         'label': 'braided carry loop (fitted after sealing)', 'at': (W * 0.22, ey - W * 0.22), 'size': max(3, W / 40)})
        d.notes.append('The loop rises above the pouch top; leave clear space above it on the shelf.')
    if window:
        d.window('front', window, clear_only=window_shape_clear)
    d.notes.append('Rollstock view: FRONT, gusset folded on its centre crease, BACK upside down. Tear notches on both sides.')
    return d


def label(C, H, dia=None, window=None, shape='rect', overlap=8.0, bleed=3, safe=3, title='', egg=0.12,
          label_size=None, guides=()):
    """(d) Wrap label for a jar, can or bottle: circumference C x height H plus a glued overlap.
    Seam at the back: BACK(half) | LEFT | FRONT | RIGHT | BACK(half) | GLUE.
    shape='egg' cuts a single egg sticker (label_size=(w, h)) centred on FRONT instead."""
    q = C / 4
    d = Dieline('label', {'circumference': r2(C), 'H': H, 'dia': dia, 'overlap': overlap, 'shape': shape}, bleed, safe, title)
    if shape == 'egg':
        lw, lh = label_size or (q * 0.9, H * 0.9)
        poly = ellipse(C / 2, H / 2, lw / 2, lh / 2, 64, egg)
        d.piece('LABEL', poly)
        d.panel('front', 'FRONT', C / 2 - lw / 2, H / 2 - lh / 2, lw, lh, face='front')
        d.guides.append({'name': 'wrap_area', 'poly': rect(0, 0, C, H), 'style': 'guide_line',
                         'label': f'body {C:.0f} around × {H:.0f}', 'at': (2, -2), 'size': max(3, C / 60)})
        d.guides.append({'name': 'front_centre', 'poly': [(C / 2, 0), (C / 2, H)], 'open': True, 'style': 'guide_line'})
        arcdeg = lw / C * 360
        d.notes.append(f'Egg sticker wraps {arcdeg:.0f} degrees of the body; keep lettering inside the safe inset.')
        return d
    d.piece('LABEL', rect(0, 0, C + overlap, H))
    d.panel('back_a', 'BACK', 0, 0, q / 2, H, face='back')
    d.panel('left', 'LEFT', q / 2, 0, q, H, face='left')
    d.panel('front', 'FRONT', 1.5 * q, 0, q, H, face='front')
    d.panel('right', 'RIGHT', 2.5 * q, 0, q, H, face='right')
    d.panel('back_b', 'BACK', 3.5 * q, 0, q / 2, H, face='back')
    d.glue.append({'name': 'overlap', 'poly': rect(C, 0, overlap, H)})
    for x in (q / 2, 1.5 * q, 2.5 * q, 3.5 * q):
        d.guides.append({'name': 'quadrant', 'poly': [(x, 0), (x, H)], 'open': True, 'style': 'guide_line'})
    d.notes.append('No creases: the quadrant lines are wrap guides. The overlap glues over the BACK start.')
    for g in guides:
        d.guides.append(g)
    if window:
        p = d.get('front')
        win = parse_window(window, C, H)   # window spec relative to the whole wrap for labels
        if win:
            d.windows.append({'panel': 'front', 'shape': win[0], 'poly': win[1], 'kind': 'die-cut'})
    return d


def sleeve(W, H, D, window=None, glue=None, bleed=3, safe=3, title=''):
    """(e) Sleeve or band: an open tube FRONT | RIGHT | BACK | LEFT | GLUE (no top or bottom)."""
    G = glue if glue is not None else max(6.0, min(12.0, W * 0.15))
    d = Dieline('sleeve', {'W': W, 'H': H, 'D': D, 'glue': r2(G)}, bleed, safe, title)
    xs = [0, W, W + D, 2 * W + D, 2 * W + 2 * D]
    names = ['FRONT', 'RIGHT', 'BACK', 'LEFT']
    for i, n in enumerate(names):
        d.piece(n, rect(xs[i], 0, xs[i + 1] - xs[i], H))
        d.panel(n.lower(), n, xs[i], 0, xs[i + 1] - xs[i], H, face=n.lower())
        if i:
            d.fold(names[i - 1], n)
    t = min(G * 0.5, H * 0.2)
    d.piece('GLUE', [(xs[4], 0), (xs[4] + G, t), (xs[4] + G, H - t), (xs[4], H)]); d.fold('LEFT', 'GLUE')
    d.glue.append({'name': 'glue_flap', 'poly': d.pieces[-1]['poly']})
    if window:
        d.window('front', window)
    return d


# ---------------------------------------------------------------- provenance
def repo_root(path):
    try:
        return subprocess.check_output(['git', '-C', os.path.dirname(os.path.abspath(path)) or '.', 'rev-parse', '--show-toplevel'],
                                       text=True, stderr=subprocess.DEVNULL).strip()
    except Exception:
        return None


def source_record(path, root):
    raw = open(path, 'rb').read()
    rel = os.path.relpath(os.path.abspath(path), root) if root else path
    commit = None
    try:
        commit = subprocess.check_output(['git', '-C', root, 'log', '-1', '--format=%H', '--', rel], text=True).strip() or None
    except Exception:
        pass
    return {'path': rel, 'commit': commit, 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw)}


def stamp(root, params):
    head = None
    try:
        head = subprocess.check_output(['git', '-C', root, 'rev-parse', 'HEAD'], text=True).strip()
    except Exception:
        pass
    return {'script': TOOL, 'parameters': params, 'repo_head': head,
            'made': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}


# ---------------------------------------------------------------- presets: Split Grins at Cabinet 13
CAB = {'width': 658.67, 'pitch': 677.67, 'upper_h': 735.0, 'lower_h': 667.0, 'cap_depth': 610.0, 'headroom': 20.0}
UPPER = [('mab_milktooth', 'mab', 'Mab Milktooth'), ('seam_stalker', 'hushlurk', 'Hushlurk'), ('apron_ghoul', 'tallowgob', 'Tallowgob')]


def rrect_clearance(hull, poly):
    """Smallest distance from any hull vertex to the window polygon, negative if outside it."""
    worst = math.inf
    for p in hull:
        dd = poly_dist(p, poly)
        worst = min(worst, dd if inside(p, poly) else -dd)
    return worst


def split_grins(measure_path, out_dir, clearance=12.0, depth_clear=15.0, bubble_clear=10.0, flange=10.0,
                seat=20.0, header=None):
    root = repo_root(out_dir) or repo_root(measure_path)
    rows = json.load(open(measure_path))
    if isinstance(rows, dict):   # wrapped copy with provenance (derivatives/flats/split-grins/split-grins-measure.json)
        rows = rows['rows']
    lab = os.path.join(root, 'art-source/shelf-atlas/display-lab')
    sources = [source_record(os.path.join(root, 'coordination/local-astra.md'), root),
               source_record(os.path.join(lab, 'studies/astra-kit/measure.mjs'), root),
               source_record(os.path.join(lab, 'floor/cabinet-wall.js'), root),
               source_record(os.path.join(lab, 'scenery/loop.glb'), root),
               source_record(measure_path, root)]
    W, H = CAB['width'], CAB['upper_h']
    summary = []
    for model, slug, name in UPPER:
        row = next(r for r in rows if r['id'] == model and r['edition'] == 'original')
        assert abs(row['width'] - W) < 0.01 and abs(row['height'] - H) < 0.01, 'carton size changed in cabinet-wall.js'
        base = row['base']
        (x0, y0_, z0), (x1, y1_, z1) = row['min'], row['max']
        fd = z1 - z0
        D = math.ceil((fd + 2 * depth_clear) / 5) * 5
        zf = z1 + (D - fd) / 2          # carton front face, figure centred front-to-back
        # Window: symmetric about the carton centre so one die can serve mirrored stock.
        half = max(-x0, x1) + clearance
        wy_top = y1_ + clearance
        wy_bot = max(95.0, base - 35.0)
        common = {'clearance': clearance, 'depth_clearance': depth_clear, 'bubble_clearance': bubble_clear,
                  'flange': flange, 'shell_seat': seat}
        checks = {}

        # ---- (a) window carton
        title = f'Split Grins · {name} window carton · Cabinet 13 upper row · game mm'
        win = {'shape': 'rrect', 'rect': [W / 2 - half, H - wy_top, 2 * half, wy_top - wy_bot], 'r': clearance}
        dc = carton(W, H, D, window=win, bleed=3, safe=10, title=title)
        fhull = [dc.to_flat('front', x, y) for x, y in row['front']]
        dc.guides.append({'name': 'figure_front_hull', 'poly': fhull, 'label': f'{name} front hull (measure.mjs, original)',
                          'at': (min(p[0] for p in fhull), max(p[1] for p in fhull) + 14), 'size': 9})
        rp = dc.get('right')
        shull = [(rp['x'] + (zf - z), rp['y'] + rp['h'] - y) for z, y in row['side']]
        dc.guides.append({'name': 'figure_side_hull', 'poly': shull, 'label': 'side hull', 'at': (rp['x'] + 4, min(p[1] for p in shull) - 6), 'size': 8})
        fp = dc.get('front')
        base_line = [(fp['x'], fp['y'] + H - base), (fp['x'] + W, fp['y'] + H - base)]
        dc.guides.append({'name': 'base_top', 'poly': base_line, 'open': True, 'style': 'guide_line',
                          'label': f'base top {base:.0f}', 'at': (fp['x'] + 6, fp['y'] + H - base - 4), 'size': 8})
        dc.guides.append({'name': 'base_top_side', 'poly': [(rp['x'], rp['y'] + H - base), (rp['x'] + D, rp['y'] + H - base)], 'open': True, 'style': 'guide_line'})
        wpoly = dc.windows[0]['poly']
        cw = rrect_clearance(fhull, wpoly)
        checks['carton'] = {
            'D': D, 'figure_depth': r2(fd),
            'window_rect_front_local': [r2(v) for v in win['rect']],
            'window_min_clearance_to_front_hull': r2(cw),
            'window_side_border': r2(W / 2 - half), 'window_header_band': r2(H - wy_top),
            'front_panel_clearance': r2(zf - z1), 'back_panel_clearance': r2(z0 - (zf - D)),
            'top_clearance_inside': r2(H - y1_), 'side_clearance_left': r2(W / 2 + x0), 'side_clearance_right': r2(W / 2 - x1),
            'shared_depth_note': 'one upper-row die needs the deepest of the three',
        }
        dc.notes.append(f'Figure centred front-to-back: {checks["carton"]["front_panel_clearance"]} mm to the front panel, '
                        f'{checks["carton"]["back_panel_clearance"]} mm to the back. Removable stage not drawn.')
        # ---- (b) blister card
        bubble_pts = list(row['front']) + [(x0 - 2, base - seat), (x1 + 2, base - seat)]
        hull_local = [(W / 2 + x, H - y) for x, y in bubble_pts]
        bub = round_offset(convex_hull(hull_local), bubble_clear)
        bub = [(x, min(y, H - (base - seat))) for x, y in bub]   # flatten the rim where the shell seats over the base
        bdepth = fd + 2 * bubble_clear
        title_b = f'Split Grins · {name} blister card · Cabinet 13 upper row · game mm'
        db = blister(W, H, bubble=bub, depth=bdepth, hang='hole', flange=flange, bleed=3, safe=10, title=title_b,
                     hang_slot=(40, 11), hang_top=24)
        bfh = [db.to_flat('front', x, y) for x, y in row['front']]
        db.guides.append({'name': 'figure_front_hull', 'poly': bfh, 'label': f'{name} front hull (measure.mjs, original)',
                          'at': (min(p[0] for p in bfh), max(p[1] for p in bfh) + 14), 'size': 9})
        db.guides.append({'name': 'base_front', 'poly': rect(W / 2 - W * 0.851 / 2, H - base, W * 0.851, base), 'style': 'guide_line',
                          'label': f'existing plinth {W * 0.851:.0f} × {base:.0f} (shell seats {seat:.0f} over it)', 'at': (W * 0.09, H - 12), 'size': 8})
        flange_poly = db.glue[0]['poly']
        hang_poly = db.hang[0]['poly']
        top_of_flange = min(p[1] for p in flange_poly)
        slot_bottom = max(p[1] for p in hang_poly)
        cb = min(poly_dist(p, bub) for p in bfh)
        checks['blister'] = {
            'bubble_depth': r2(bdepth), 'bubble_min_clearance_to_front_hull': r2(cb),
            'bubble_bbox_front_local': [r2(v) for v in bbox(bub)],
            'flange_to_card_edge_min': r2(min(min(p[0], W - p[0], p[1], H - p[1]) for p in flange_poly)),
            'hang_slot_to_flange': r2(top_of_flange - slot_bottom),
            'hang_slot_inside_outline_top': r2(min(p[1] for p in hang_poly)),
            'headroom_above_carton': CAB['headroom'],
        }
        low = {k: v for c in checks.values() for k, v in c.items() if isinstance(v, (int, float)) and not isinstance(v, bool)
               and k not in ('D', 'figure_depth', 'bubble_depth', 'headroom_above_carton') and v < 5}
        checks['below_5mm'] = low
        prov = lambda svg, d: {'status': 'practice', 'kind': 'flat dieline', 'sources': sources,
                               'figure': {'id': model, 'name': name, 'edition': 'original', 'base': base, 'size': row['size'],
                                          'yaw': row['yaw'], 'min': row['min'], 'max': row['max']},
                               'output': {'path': os.path.relpath(svg, root), 'width_mm': d.layout()[2], 'height_mm': d.layout()[3]},
                               'tool': stamp(root, {**common, 'template': d.template}), 'cabinet13': CAB, 'checks': checks}
        for d, fname in ((dc, f'{slug}-window-carton.svg'), (db, f'{slug}-blister-card.svg')):
            path = os.path.join(out_dir, fname)
            d.write(path, prov(path, d))
        summary.append({'figure': name, 'model': model, **checks})
        print(name, json.dumps(checks))
    shared_D = max(s['carton']['D'] for s in summary)
    shared_half = max(max(-r['min'][0], r['max'][0]) for r in rows if r['id'] in [u[0] for u in UPPER] and r['edition'] == 'original') + clearance
    shared = {'figures': [s['figure'] for s in summary], 'shared_upper_row_depth': shared_D,
              'shared_window_width': r2(2 * shared_half), 'note': 'Window height is the same for all three (each reaches 633); only the bottom edge follows the base height.'}
    with open(os.path.join(out_dir, 'clearance-summary.json'), 'w') as f:
        json.dump({'status': 'practice', 'tool': stamp(root, {'clearance': clearance, 'depth_clearance': depth_clear,
                   'bubble_clearance': bubble_clear, 'flange': flange, 'shell_seat': seat}),
                   'sources': sources, 'figures': summary, 'shared_die': shared}, f, indent=1)
    return summary


# ---------------------------------------------------------------- presets: snack market
SNACK_GAME_SCALE = 2.5   # suggested real-mm to game-mm factor for counter stock; see README


def snacks(out_dir):
    root = repo_root(out_dir)
    lab = os.path.join(root, 'art-source/shelf-atlas/display-lab/studies/astra/packaging')
    src = lambda p: source_record(os.path.join(lab, p), root)
    jobs = []
    # Sunspill: 300 ml squeeze drop, belly 62 mm across (circumference ~195), 118 tall.
    dia = 62.0
    d = label(math.pi * dia, 50.0, dia=dia, shape='egg', label_size=(40.0, 48.0), safe=3,
              title='Sunspill popcorn drizzle · egg sticker on the drop belly · real mm')
    jobs.append(('sunspill-drop-label.svg', d, ['references/solghee/solghee-drop.png', 'prompts/retail/solghee-sunspill.txt'],
                 {'pack': 'squeeze drop', 'assumed_real_mm': {'height': 118, 'belly_diameter': dia, 'label': [40, 48]}}))
    # Sunbraid: 150 x 230 pouch with a 40 mm half gusset (80 open), crescent window low on the front.
    d = pouch(150.0, 230.0, 40.0, window='crescent:62x22%@50,74', loop=True,
              title='Sunbraid toasted twists · stand-up pouch with carry loop · real mm')
    jobs.append(('sunbraid-pouch.svg', d, ['references/solthread/solthread-logo.png', 'prompts/retail/solthread-sunbraid.txt'],
                 {'pack': 'stand-up pouch', 'assumed_real_mm': {'width': 150, 'height': 230, 'gusset_open': 80, 'loop_rise': 30}}))
    # Curlcrop: low clear jar 90 dia x 75, band 48 high, hand-width (70 mm) clear window on the front.
    dia = 90.0
    C = math.pi * dia
    win = {'shape': 'rrect', 'rect': [C / 2 - 35, 8, 70, 32], 'r': 6}
    d = label(C, 48.0, dia=dia, window=win, overlap=10.0,
              title='Curlcrop spiral crisps · jar band with clear window · real mm')
    d.guides.append({'name': 'seal_strip', 'poly': rect(C / 2 - 9, -14, 18, 26), 'style': 'guide_line',
                     'label': 'seal strip (sleeve template, 18 × 60) crosses the lid seam here', 'at': (C / 2 + 12, -6), 'size': 3.5})
    jobs.append(('curlcrop-jar-label.svg', d, ['references/forest-gut/forest-gut-logo.png', 'prompts/retail/forest-curlcrop.txt'],
                 {'pack': 'low jar', 'assumed_real_mm': {'diameter': dia, 'height': 75, 'lid_height': 14, 'band_height': 48, 'window': [70, 32]}}))
    strip = sleeve(18.0, 60.0, 0.0, glue=0.0001, title='Curlcrop seal strip · crosses the lid seam · real mm')
    strip.pieces = [pc for pc in strip.pieces if pc['name'] in ('FRONT',)]
    strip.panels = [p for p in strip.panels if p['name'] == 'front']
    strip.glue = [{'name': 'adhesive', 'poly': rect(0, 0, 18, 60)}]
    strip.extra_creases.append(((0, 22), (18, 22)))
    strip.notes = ['Single tamper strip: 22 mm over the lid top, crease at the lid edge, 38 mm down across the seam onto the band. The gold spiral is printed across the crease.']
    jobs.append(('curlcrop-seal-strip.svg', strip, ['prompts/retail/forest-curlcrop.txt'],
                 {'pack': 'tamper strip', 'assumed_real_mm': {'width': 18, 'length': 60}}))
    # Tideglass: 500 ml bottle 65 dia, label 70 high; wave datum 40 mm from the label top on every bottle.
    dia = 65.0
    C = math.pi * dia
    wave = [(x, 40 + 7 * math.sin(2 * math.pi * x / (C / 2))) for x in [C * i / 64 for i in range(65)]]
    d = label(C, 70.0, dia=dia, overlap=8.0, title='Tideglass sparkling water · bottle wrap label · real mm',
              guides=[{'name': 'wave_datum', 'poly': [(0, 40), (C, 40)], 'open': True, 'style': 'guide_line',
                       'label': 'wave datum 40 from top (same on all three bottles)', 'at': (2, 8), 'size': 3},
                      {'name': 'wave_band', 'poly': wave, 'open': True, 'style': 'guide_line'}])
    d.notes.append('One wave across three bottles: the visible front is about 0.5 x circumference wide; offset each bottle\'s wave phase by its shelf position.')
    jobs.append(('tideglass-bottle-label.svg', d, ['references/flowstate/flowstate-logo.png', 'prompts/retail/flowstate-tideglass.txt'],
                 {'pack': 'bottle', 'assumed_real_mm': {'diameter': dia, 'height': 220, 'label_height': 70}}))
    out = []
    for fname, d, refs, info in jobs:
        path = os.path.join(out_dir, fname)
        game = {k: (r2(v * SNACK_GAME_SCALE) if isinstance(v, (int, float)) else [r2(x * SNACK_GAME_SCALE) for x in v])
                for k, v in info['assumed_real_mm'].items()}
        d.write(path, {'status': 'practice', 'kind': 'flat dieline', 'sources': [src(r) for r in refs],
                       'output': {'path': os.path.relpath(path, root), 'width_mm': d.layout()[2], 'height_mm': d.layout()[3]},
                       'tool': stamp(root, {'preset': 'snacks', 'file': fname}), **info,
                       'suggested_game_scale': SNACK_GAME_SCALE, 'assumed_game_mm': game})
        out.append(path)
        print(path)
    return out


# ---------------------------------------------------------------- preview
def preview(svgs, out, scale=0.75, label=True):
    """Stack SVG flats into one PNG at the SAME px-per-mm (needs cairosvg and Pillow)."""
    import io
    import cairosvg
    from PIL import Image, ImageDraw
    ims = []
    for path in svgs:
        vb = json.load(open(os.path.splitext(path)[0] + '.json'))['viewBox']
        png = cairosvg.svg2png(url=path, output_width=round(vb[2] * scale), output_height=round(vb[3] * scale))
        ims.append(Image.open(io.BytesIO(png)).convert('RGB'))
    W = max(i.width for i in ims); H = sum(i.height for i in ims)
    sheet = Image.new('RGB', (W, H), 'white'); y = 0
    for i in ims:
        sheet.paste(i, (0, y)); y += i.height
    if label:
        ImageDraw.Draw(sheet).text((6, 4), f'{scale:g} px per mm, identical scale', fill=(60, 60, 60))
    sheet.save(out)
    root = repo_root(out)
    rec = {'status': 'practice', 'kind': 'flat preview', 'sources': [source_record(p, root) for p in svgs],
           'output': {'path': os.path.relpath(out, root) if root else out, 'width': W, 'height': H, 'px_per_mm': scale},
           'tool': stamp(root, {'preview': [os.path.basename(p) for p in svgs], 'scale': scale})}
    with open(os.path.splitext(out)[0] + '.json', 'w') as f:
        json.dump(rec, f, indent=1)
    return out


# ---------------------------------------------------------------- CLI
def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('template', choices=['carton', 'blister', 'pouch', 'label', 'sleeve', 'split-grins', 'snacks', 'preview'])
    ap.add_argument('inputs', nargs='*', help='SVG flats for preview')
    ap.add_argument('--scale', type=float, default=0.75, help='preview px per mm')
    ap.add_argument('--w', type=float); ap.add_argument('--h', type=float); ap.add_argument('--d', type=float, default=0)
    ap.add_argument('--dia', type=float); ap.add_argument('--window'); ap.add_argument('--window-r', type=float)
    ap.add_argument('--bubble'); ap.add_argument('--depth', type=float)
    ap.add_argument('--hang', choices=['tab', 'hole']); ap.add_argument('--loop', action='store_true')
    ap.add_argument('--shape', default='rect', choices=['rect', 'egg'])
    ap.add_argument('--glue', type=float); ap.add_argument('--tuck', type=float)
    ap.add_argument('--bleed', type=float, default=3.0); ap.add_argument('--safe', type=float, default=5.0)
    ap.add_argument('--title', default=''); ap.add_argument('-o', '--output')
    ap.add_argument('--measure'); ap.add_argument('--out')
    a = ap.parse_args(argv)
    if a.template == 'split-grins':
        split_grins(a.measure, a.out); return
    if a.template == 'snacks':
        snacks(a.out); return
    if a.template == 'preview':
        print(preview(a.inputs, a.output, a.scale)); return
    if a.template == 'label' and a.w is None and a.dia:
        a.w = math.pi * a.dia
    if a.w is None or a.h is None or not a.output:
        ap.error('--w, --h and -o are required')
    if a.template == 'carton':
        d = carton(a.w, a.h, a.d, window=a.window, glue=a.glue, tuck=a.tuck, hang=a.hang, bleed=a.bleed, safe=a.safe,
                   window_r=a.window_r, title=a.title)
    elif a.template == 'blister':
        d = blister(a.w, a.h, bubble=a.bubble or '60x70%@50,55', depth=a.depth, hang=a.hang or 'tab', bleed=a.bleed, safe=a.safe, title=a.title)
    elif a.template == 'pouch':
        d = pouch(a.w, a.h, a.d, window=a.window, loop=a.loop, bleed=a.bleed, safe=a.safe, title=a.title)
    elif a.template == 'label':
        d = label(a.w, a.h, dia=a.dia, window=a.window, shape=a.shape, bleed=a.bleed, safe=a.safe, title=a.title)
    else:
        d = sleeve(a.w, a.h, a.d, window=a.window, glue=a.glue, bleed=a.bleed, safe=a.safe, title=a.title)
    d.write(a.output, {'tool': {'script': TOOL, 'argv': sys.argv[1:]}})
    print(a.output)


if __name__ == '__main__':
    main()

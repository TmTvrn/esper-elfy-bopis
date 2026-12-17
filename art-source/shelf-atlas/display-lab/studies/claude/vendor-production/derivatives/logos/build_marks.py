#!/usr/bin/env python3
"""Build the proposed BOPIS vendor marks, their previews and the review sheet.

Usage:
    build_marks.py [slug ...]        # default: every brand in BRANDS

For each brand writes <slug>/<slug>-mark.svg (colour), -mark-mono.svg (one
colour), -mark-reverse.svg (colours for dark grounds), -emblem.svg (emblem
only, for small sizes), -mark.png (1024 px preview) and -mark.json
(provenance). Then writes review-sheet.png.

Geometry is built with skia-pathops booleans, so every SVG holds flat,
non-overlapping colour layers and real knockouts (no masks, no strokes, no
live text). Wordmarks are glyph outlines from installed OFL fonts via
fontTools. Rendering uses resvg-py. Requires: fontTools, skia-pathops,
resvg-py, Pillow, numpy.
"""
import hashlib
import io
import json
import math
import os
import subprocess
import sys

import pathops as po
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
import resvg_py

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, *[".."] * 8))
REFS = "art-source/shelf-atlas/display-lab/studies/astra/packaging/references"
PROMPTS = "art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/retail"
FONT_DIR = "/usr/share/fonts"
FONTS = {
    "InterDisplay-Black": "opentype/inter/InterDisplay-Black.otf",
    "InterDisplay-ExtraBold": "opentype/inter/InterDisplay-ExtraBold.otf",
    "InterDisplay-Bold": "opentype/inter/InterDisplay-Bold.otf",
    "InterDisplay-SemiBold": "opentype/inter/InterDisplay-SemiBold.otf",
    "InterDisplay-Medium": "opentype/inter/InterDisplay-Medium.otf",
    "Caladea-Bold": "truetype/crosextra/Caladea-Bold.ttf",
}
FONT_LICENSE = {"Inter": "SIL OFL 1.1 (Debian fonts-inter)",
                "Caladea": "SIL OFL 1.1 (Debian fonts-crosextra-caladea)"}
SIZE = 1024
K = 0.5522847498

# ---------------------------------------------------------------- geometry

def path_d(s):
    p = po.Path()
    parse_path(s, p.getPen())
    return p


def ellipse(cx, cy, rx, ry, rot=0.0):
    pts = []
    c, s = math.cos(rot), math.sin(rot)
    def T(x, y):
        return (cx + x * c - y * s, cy + x * s + y * c)
    p = po.Path()
    p.moveTo(*T(rx, 0))
    for (a, b, e) in [((rx, K * ry), (K * rx, ry), (0, ry)), ((-K * rx, ry), (-rx, K * ry), (-rx, 0)),
                      ((-rx, -K * ry), (-K * rx, -ry), (0, -ry)), ((K * rx, -ry), (rx, -K * ry), (rx, 0))]:
        p.cubicTo(*T(*a), *T(*b), *T(*e))
    p.close()
    return p


def circle(cx, cy, r):
    return ellipse(cx, cy, r, r)


def poly(pts):
    p = po.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    p.close()
    return p


def polyline(pts):
    p = po.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    return p


def stroke(p, w, cap="round", join="round"):
    q = po.Path()
    q.addPath(p)
    caps = {"round": po.LineCap.ROUND_CAP, "butt": po.LineCap.BUTT_CAP, "square": po.LineCap.SQUARE_CAP}
    joins = {"round": po.LineJoin.ROUND_JOIN, "miter": po.LineJoin.MITER_JOIN}
    q.stroke(w, caps[cap], joins[join], 4)
    q.convertConicsToQuads()
    return simp(q)


def simp(p):
    return po.simplify(p, fix_winding=True)


def U(*ps):
    # pairwise ops: OpBuilder mishandles unions with holed paths here
    acc = po.Path()
    for p in ps:
        acc = po.op(acc, p, po.PathOp.UNION, fix_winding=True)
    return acc


def D(a, *bs):
    for b in bs:
        a = po.op(a, b, po.PathOp.DIFFERENCE, fix_winding=True)
    return a


def I(a, b):
    return po.op(a, b, po.PathOp.INTERSECTION, fix_winding=True)


def xform(p, a, b, c, d, e, f):
    q = po.Path()
    p.draw(TransformPen(q.getPen(), (a, b, c, d, e, f)))
    return q


def bounds(p):
    return p.bounds  # (xmin, ymin, xmax, ymax)


def to_d(p):
    pen = SVGPathPen(None, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
    p.draw(pen)
    return pen.getCommands()


def rays(cx, cy, n, r0, r1, a0, a1, w, alt=None):
    out = po.Path()
    ps = []
    for i in range(n):
        t = a0 + (a1 - a0) * i / (n - 1)
        rr = r1 if not alt or i % 2 == 0 else alt
        ps.append(stroke(polyline([(cx + r0 * math.cos(t), cy + r0 * math.sin(t)),
                                   (cx + rr * math.cos(t), cy + rr * math.sin(t))]), w))
    return U(*ps)


def spiral(cx, cy, r0, r1, turns, w, start=0.0, ccw=False):
    pts = []
    n = int(turns * 90)
    for i in range(n + 1):
        f = i / n
        t = start + f * turns * 2 * math.pi
        r = r0 + (r1 - r0) * f
        s = -1 if ccw else 1
        pts.append((cx + r * math.cos(s * t), cy + r * math.sin(s * t)))
    return stroke(polyline(pts), w)


def sparkle(cx, cy, r, waist=0.22):
    w = r * waist
    return path_d(f"M{cx},{cy - r} Q{cx + w},{cy - w} {cx + r},{cy} Q{cx + w},{cy + w} {cx},{cy + r} "
                  f"Q{cx - w},{cy + w} {cx - r},{cy} Q{cx - w},{cy - w} {cx},{cy - r}Z")

# -------------------------------------------------------------------- type

_font_cache = {}


def text(s, font, tracking=0.0):
    """Outline `s` at 1 unit = 1 em. Returns (path, advance_width_em, cap_height_em)."""
    if font not in _font_cache:
        f = TTFont(os.path.join(FONT_DIR, FONTS[font]))
        os2 = f["OS/2"]
        cap = getattr(os2, "sCapHeight", 0) or 0.7 * f["head"].unitsPerEm
        _font_cache[font] = (f, f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm, cap)
    f, gs, cmap, upm, cap = _font_cache[font]
    p = po.Path()
    pen = p.getPen()
    x = 0.0
    sc = 1.0 / upm
    for i, ch in enumerate(s):
        if ch == " ":
            x += 0.28
            continue
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, x, 0)))
        x += gs[g].width * sc + (tracking if i < len(s) - 1 else 0)
    return simp(p), x, cap / upm


# ------------------------------------------------------------------ brands
# Each brand returns a list of elements (name, path, colour_key, mono) drawn in
# painter order. colour_key None is a knockout; mono is "ink" or "paper"
# (default: ink unless knockout). The wordmark is appended by the layout.

def sunspill():
    drop = path_d("M482,92 Q500,58 518,92 C560,190 700,330 752,500 C800,660 770,830 650,900 "
                  "L350,900 C230,830 200,660 248,500 C300,330 440,190 482,92Z")
    egg = path_d("M500,470 C600,470 660,560 662,660 C664,760 594,820 500,820 "
                 "C406,820 336,760 338,660 C340,560 400,470 500,470Z")
    cx, cy = 500, 640
    sun = [circle(cx, cy, 52)]
    for i in range(12):
        t = i * math.pi / 6
        def P(r, dt):
            return (cx + r * math.cos(t + dt), cy + r * math.sin(t + dt))
        b0, b1, tip = P(66, -0.13), P(66, 0.13), P(124, 0.10)
        c0, c1 = P(96, -0.16), P(96, 0.18)
        sun.append(path_d(f"M{b0[0]},{b0[1]} Q{c0[0]},{c0[1]} {tip[0]},{tip[1]} Q{c1[0]},{c1[1]} {b1[0]},{b1[1]}Z"))
    glint = path_d("M330,520 C350,400 420,300 470,210 C440,330 400,420 375,560Z")
    return dict(
        elements=[("drop", drop, "yellow", "ink"), ("glint", glint, "gloss", "ink"),
                  ("sticker", egg, "ivory", "paper"), ("sun", U(*sun), "orange", "ink")],
        palette={"yellow": "#f5c518", "gloss": "#fbe17a", "ivory": "#fbf3e1", "orange": "#e8701a", "ink": "#4a2a1c"},
        dark={"ink": "#fbf3e1"},
        word=("SUNSPILL", "InterDisplay-Black", 0.04), ink="ink",
    )


def sunbraid():
    cx, cy = 500, 560
    half = I(circle(cx, cy, 175), poly([(0, 0), (1000, 0), (1000, cy), (0, cy)]))
    ray = rays(cx, cy, 15, 225, 375, math.pi * 1.03, math.pi * 1.97, 20, alt=320)
    lobes, gaps = [], []
    for i in range(13):
        x = 160 + i * 56
        e = ellipse(x, cy + 34, 54, 25, math.radians(-38))
        gaps.append(stroke(e, 14))
        lobes.append(e)
    els = [("sun", half, "orange", "ink"), ("rays", ray, "rust", "ink")]
    for i, (g, l) in enumerate(zip(gaps, lobes)):
        els += [(f"braid-gap-{i}", g, None, "paper"), (f"braid-{i}", l, "braid", "ink")]
    return dict(
        elements=els,
        palette={"orange": "#e07a3f", "rust": "#a9482b", "braid": "#7a3219", "ink": "#5e2716"},
        dark={"braid": "#eaa070", "rust": "#d86a43", "ink": "#f6e7d2"},
        word=("SUNBRAID", "InterDisplay-ExtraBold", 0.10), ink="ink",
    )


def curlcrop():
    cx, cy = 500, 500
    badge = circle(cx, cy, 330)
    sp = spiral(cx, cy, 18, 240, 2.6, 40, start=math.pi * 0.5)
    seam = poly([(150, cy - 9), (850, cy - 9), (850, cy + 9), (150, cy + 9)])
    top = I(sp, poly([(0, 0), (1000, 0), (1000, cy), (0, cy)]))
    bot = D(sp, poly([(0, 0), (1000, 0), (1000, cy), (0, cy)]))
    top = xform(top, 1, 0, 0, 1, 14, -6)  # the seal splits as the lid lifts
    rim = D(circle(cx, cy, 330), circle(cx, cy, 300))
    return dict(
        elements=[("badge", badge, "moss", "ink"), ("rim", rim, "gold", "paper"),
                  ("spiral-lid", top, "gold", "paper"), ("spiral-jar", bot, "gold", "paper"),
                  ("seam", I(seam, circle(cx, cy, 300)), "moss", "ink")],
        palette={"moss": "#2f4b2c", "gold": "#c9a24a", "ink": "#2f4b2c"},
        dark={"ink": "#d9b866", "moss": "#3d6338"},
        word=("CURLCROP", "InterDisplay-Bold", 0.06), ink="moss",
    )


def tideglass():
    cx, cy, r = 500, 500, 330
    disc = circle(cx, cy, r)
    wave = "M120,600 C300,360 470,700 640,470 C720,360 820,370 880,420"
    upper = path_d(wave + " L880,0 L120,0Z")
    top = I(disc, upper)
    low = D(disc, upper)
    channel = stroke(path_d(wave), 44)
    inner = I(stroke(path_d("M140,700 C320,500 500,820 700,600 C760,540 830,540 880,560"), 22), disc)
    return dict(
        elements=[("crest", top, "aqua", "ink"), ("deep", low, "teal", "ink"),
                  ("foam-line", inner, "aqua", "paper"), ("channel", channel, None, "paper")],
        palette={"aqua": "#7fd3d0", "teal": "#1a9ea3", "ink": "#14283c"},
        dark={"ink": "#e6f6f5"},
        word=("TIDEGLASS", "InterDisplay-Bold", 0.14), ink="ink",
    )


def prismelt():
    tile = path_d("M200,40 H800 Q960,40 960,200 V800 Q960,960 800,960 H200 Q40,960 40,800 V200 Q40,40 200,40Z")
    gem = poly([(500, 90), (630, 240), (630, 760), (500, 910), (370, 760), (370, 240)])
    split = path_d("M0,0 H1000 V430 L0,640Z")
    blush, ice = I(gem, split), D(gem, split)
    bite = U(circle(655, 330, 62), circle(640, 400, 50))
    edges = U(stroke(gem, 12, join="miter"),
              stroke(poly([(450, 240), (550, 240), (550, 760), (450, 760)]), 9, join="miter"),
              stroke(polyline([(370, 240), (450, 240), (500, 90), (550, 240), (630, 240)]), 9),
              stroke(polyline([(370, 760), (450, 760), (500, 910), (550, 760), (630, 760)]), 9))
    glints = U(sparkle(370, 240, 46), sparkle(630, 760, 40), sparkle(450, 240, 26))
    return dict(
        elements=[("tile", tile, "night", "ink"), ("blush", blush, "blush", "paper"),
                  ("ice", ice, "ice", "paper"), ("edges", edges, "glint", "paper"),
                  ("facets-mono", I(stroke(path_d("M0,640 L1000,430"), 18), gem), "_mono", "ink"),
                  ("bite", bite, "night", "ink"), ("glints", glints, "glint", "paper")],
        palette={"night": "#1d1d24", "blush": "#f2a2b8", "ice": "#8fd3ef", "glint": "#ffffff", "ink": "#1d1d24"},
        dark={"ink": "#ffffff", "night": "#2b2b36"},
        word=("PRISMELT", "InterDisplay-SemiBold", 0.10), ink="night",
    )


def moonmilk():
    cx, cy, r = 500, 520, 320
    disc = circle(cx, cy, r)
    pitcher = path_d("M600,170 C700,140 810,190 830,300 C850,410 770,470 690,450 "
                     "C640,440 610,400 585,360 C560,330 520,330 488,345 C500,300 540,280 570,270 "
                     "C560,230 570,190 600,170Z")
    gap = stroke(pitcher, 22)
    crescent_p = D(circle(700, 300, 62), circle(724, 282, 54))
    stream = stroke(path_d("M492,348 C470,420 452,520 470,640"), 26, cap="round")
    cup = D(circle(480, 690, 92), circle(520, 660, 84))
    stars = U(sparkle(330, 360, 34), sparkle(640, 640, 26), sparkle(360, 620, 20),
              circle(300, 480, 9), circle(410, 260, 8), circle(610, 760, 8), circle(700, 560, 7))
    return dict(
        elements=[("night", disc, "navy", "ink"), ("pitcher-gap", gap, None, "paper"),
                  ("pitcher", pitcher, "rose", "ink"), ("pitcher-moon", crescent_p, "cream", "paper"),
                  ("stream", stream, "cream", "paper"), ("crescent", cup, "cream", "paper"),
                  ("stars", stars, "cream", "paper")],
        palette={"navy": "#26294f", "rose": "#c27a73", "cream": "#f1e6d0", "ink": "#26294f"},
        dark={"ink": "#f1e6d0", "navy": "#363b72"},
        word=("MOONMILK", "Caladea-Bold", 0.08), ink="navy",
    )

# -- The tasting counter ----------------------------------------------------

def chromabyte():
    tile = circle(500, 500, 340)
    steps = []
    for deg in (-40, 0, 40):
        t = math.radians(deg)
        ex, ey = 500 + 340 * math.cos(t), 500 + 340 * math.sin(t)
        steps.append(poly([(ex - 46, ey - 40), (ex + 60, ey - 40), (ex + 60, ey + 40), (ex - 46, ey + 40)]))
    steps = U(*steps)
    def chip(cx, cy, r, seed):
        pts = []
        for i in range(14):
            t = i * 2 * math.pi / 14
            rr = r * (1 + 0.06 * math.sin(seed + i * 2.3) + 0.04 * math.cos(seed * 1.7 + i * 3.1))
            pts.append((cx + rr * math.cos(t), cy + rr * math.sin(t)))
        d = "M%.1f,%.1f " % pts[0]
        for i in range(14):
            a, b = pts[i], pts[(i + 1) % 14]
            d += "Q%.1f,%.1f %.1f,%.1f " % (a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        return path_d(d.replace("M%.1f,%.1f " % pts[0], "M%.1f,%.1f " % ((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2), 1) + "Z")
    g, m, o = chip(420, 560, 150, 1), chip(580, 470, 150, 4), chip(470, 380, 140, 7)
    els = [("pouch", D(tile, steps), "midnight", "ink")]
    for nm, c, k in (("gold-crisp", g, "gold"), ("green-crisp", m, "green"), ("ruby-crisp", o, "ruby")):
        els += [(nm + "-gap", stroke(c, 18), "midnight", "ink"), (nm, c, k, "paper")]
    bubbles = U(circle(440, 340, 12), circle(510, 395, 9), circle(620, 450, 11), circle(560, 510, 8),
                circle(380, 560, 11), circle(460, 610, 9))
    els.append(("bubbles", I(bubbles, U(g, m, o)), "midnight", "ink"))
    return dict(elements=els,
                palette={"midnight": "#2a1846", "ruby": "#c2185b", "green": "#3e9a46", "gold": "#e3a627", "ink": "#2a1846"},
                dark={"ink": "#f6edd9", "midnight": "#3a2460"},
                word=("CHROMABYTE", "InterDisplay-Black", 0.03), ink="midnight", pixel_bite="B")


def rootkind():
    ring = D(circle(500, 500, 330), circle(500, 500, 296))
    plain = circle(340, 500, 105)
    plain_ring = D(plain, circle(340, 500, 80))
    coated = circle(660, 500, 105)
    root = stroke(path_d("M500,190 C470,300 540,360 500,450 C470,520 520,580 500,640 "
                         "C488,690 440,700 430,660 C424,630 460,620 470,645"), 30)
    drip = path_d("M600,560 C600,600 612,640 624,640 C636,640 640,600 640,570Z")
    return dict(
        elements=[("ring", ring, "plum", "ink"), ("crisp-plain", plain_ring, "plum", "ink"),
                  ("crisp-dipped", coated, "plum", "ink"), ("drip", drip, "plum", "ink"),
                  ("root", root, "gold", "ink")],
        palette={"plum": "#6b1f45", "gold": "#c9a548", "ink": "#6b1f45"},
        dark={"ink": "#f4ecda", "plum": "#b65b88"},
        word=("ROOTKIND", "InterDisplay-Bold", 0.06), ink="plum",
    )


def fireroot():
    band = circle(500, 520, 330)
    flame = path_d("M500,130 C560,240 690,300 690,470 C690,610 600,700 500,700 C400,700 310,610 310,470 "
                   "C310,380 360,330 400,280 C400,360 430,400 470,410 C440,320 460,220 500,130Z")
    trunk = stroke(path_d("M500,860 C500,760 470,700 500,600 C530,500 470,440 500,330"), 34)
    br = U(stroke(path_d("M496,560 C440,530 420,480 430,430"), 22),
           stroke(path_d("M505,470 C560,440 590,390 580,340"), 22),
           stroke(path_d("M488,650 C420,640 380,600 370,560"), 20),
           stroke(path_d("M510,620 C570,610 610,570 620,520"), 20))
    curl = stroke(path_d("M430,430 C420,380 470,370 470,400"), 18)
    roots = U(stroke(path_d("M500,860 C460,880 420,880 390,860"), 18), stroke(path_d("M500,860 C540,880 580,880 610,860"), 18))
    buds = U(circle(430, 430, 30), circle(580, 340, 30), circle(620, 520, 30))
    return dict(
        elements=[("band", band, "orange", "ink"), ("flame", flame, "kraft", "paper"),
                  ("root", U(I(U(trunk, br, curl, roots), band)), "char", "ink"), ("buds", buds, "red", "ink")],
        palette={"orange": "#f26b1d", "kraft": "#e3c79a", "char": "#1d1a18", "red": "#c62828", "ink": "#1d1a18"},
        dark={"ink": "#f3e3c4"},
        word=("FIREROOT", "InterDisplay-ExtraBold", 0.05), ink="char",
    )


def sapstone():
    cx, cy = 500, 500
    wood = circle(cx, cy, 330)
    rings = []
    for i, r in enumerate((300, 245, 190, 140)):
        e = ellipse(cx + 6 * i, cy - 4 * i, r, r * 0.94, 0.2)
        rings.append(D(e, ellipse(cx + 6 * i, cy - 4 * i, r - 16, (r - 16) * 0.94, 0.2)))
    amber = ellipse(cx + 24, cy - 16, 92, 86, 0.2)
    check = stroke(path_d("M500,180 C520,250 505,300 530,350"), 10)
    return dict(
        elements=[("wood", wood, "wood", "ink"), ("rings", U(*rings), "grain", "paper"),
                  ("check", check, "grain", "paper"), ("amber", amber, "amber", "paper")],
        palette={"wood": "#d9b98a", "grain": "#8a5a2b", "amber": "#d9861e", "ink": "#4a3020"},
        dark={"ink": "#efdcbc"},
        word=("SAPSTONE", "Caladea-Bold", 0.08), ink="ink",
    )


def bluebellion():
    disc = circle(500, 500, 330)
    bowl = ellipse(420, 600, 120, 88, -0.55)
    handle = U(stroke(path_d("M490,540 C580,450 660,380 680,300 C700,220 640,170 590,200 C545,228 560,290 610,285"), 40))
    star = path_d("M640,560 L662,610 L716,616 L676,652 L688,705 L640,678 L592,705 L604,652 L564,616 L618,610Z")
    return dict(
        elements=[("disc", disc, "pale", "ink"), ("spoon", U(bowl, handle), "indigo", "paper"),
                  ("bowl-shine", ellipse(390, 580, 40, 22, -0.55), "pale", "ink"),
                  ("seal-star", star, "yellow", "paper")],
        palette={"pale": "#bfd9f2", "indigo": "#2b2f7a", "yellow": "#f5c842", "ink": "#2b2f7a"},
        dark={"ink": "#dbe9f8"},
        word=("BLUEBELLION", "InterDisplay-Bold", 0.03), ink="indigo",
    )


def citralore():
    cx, cy = 520, 520
    coral = circle(cx, cy, 330)
    wheel = circle(cx, cy, 230)
    pith = D(wheel, circle(cx, cy, 200))
    segs = []
    for i in range(10):
        t = i * 2 * math.pi / 10
        segs.append(stroke(polyline([(cx, cy), (cx + 200 * math.cos(t), cy + 200 * math.sin(t))]), 14))
    peel = stroke(path_d("M150,760 C110,600 160,330 330,240 C470,165 640,180 700,280 C750,365 680,430 610,400"), 44)
    return dict(
        elements=[("boundary", coral, "coral", "ink"), ("wheel", wheel, "turquoise", "paper"),
                  ("pith", pith, "cream", "ink"), ("segments", I(U(*segs), wheel), "cream", "ink"),
                  ("centre", circle(cx, cy, 20), "cream", "ink"),
                  ("peel-gap", stroke(peel, 18), None, "paper"), ("peel", peel, "amber", "ink")],
        palette={"coral": "#f07a62", "turquoise": "#1fa3a0", "cream": "#fbf1dc", "amber": "#e8901c", "ink": "#7a2e1d"},
        dark={"ink": "#fbf1dc"},
        word=("CITRALORE", "Caladea-Bold", 0.07), ink="ink",
    )


def bloom_tonic():
    cx, cy = 500, 470
    disc = circle(500, 500, 330)
    loops = []
    for i in range(3):
        t = -math.pi / 2 + i * 2 * math.pi / 3
        ex, ey = cx + 120 * math.cos(t), cy + 120 * math.sin(t)
        loops.append(stroke(ellipse(ex, ey, 125, 62, t), 30))
    stem = stroke(path_d("M500,470 C500,600 470,700 430,780"), 26)
    curls = U(stroke(path_d("M640,700 C700,680 720,740 680,760"), 18),
              stroke(path_d("M300,700 C260,660 300,620 330,650"), 18))
    return dict(
        elements=[("disc", disc, "teal", "ink"), ("flower", U(*loops), "pink", "paper"),
                  ("stem", I(stem, disc), "pink", "paper"), ("petal-curls", curls, "blush", "paper"),
                  ("heart", circle(cx, cy, 30), "silver", "paper")],
        palette={"teal": "#0f4c4e", "pink": "#e66a9a", "blush": "#f6b8cf", "silver": "#d8dde0", "ink": "#0f4c4e"},
        dark={"ink": "#f6d6e2", "teal": "#16676a"},
        word=("BLOOM TONIC", "InterDisplay-SemiBold", 0.06), ink="teal",
    )


BRANDS = {
    # slug: (builder, display name, board, case, reference ids, prompt, cue, proposed use)
    "sunspill": (sunspill, "Sunspill", "The snack market", "renamed (SolGhee -> Sunspill); emblem rebuilt from the named cue only",
                 ["solghee/solghee-drop.png"], "solghee-sunspill.txt",
                 "Left package silhouette: upright drop, rounded apex, plump belly, short flat foot; small ivory egg sticker fully surrounded by yellow; fine orange sun with undulating rays.",
                 "Sunspill · popcorn drizzle"),
    "sunbraid": (sunbraid, "Sunbraid", "The snack market", "renamed (Solthread -> Sunbraid); emblem rebuilt from the named cue only",
                 ["solthread/solthread-logo.png"], "solthread-sunbraid.txt",
                 "Half sun with radiating threads; the horizon is a thick braid with shadows between the strands.",
                 "Sunbraid · toasted twists"),
    "curlcrop": (curlcrop, "Curlcrop", "The snack market", "renamed (Forest Gu't -> Curlcrop); emblem rebuilt from the named cue only",
                 ["forest-gut/forest-gut-logo.png"], "forest-curlcrop.txt",
                 "Gold spiral seal on deep moss, split by the lid seam so it breaks on opening.",
                 "Curlcrop · spiral crisps"),
    "tideglass": (tideglass, "Tideglass", "The snack market", "renamed (Flowstate -> Tideglass); emblem rebuilt from the named cue only",
                  ["flowstate/flowstate-logo.png"], "flowstate-tideglass.txt",
                  "Disc of two turquoise tones divided by a white wave channel that can continue bottle to bottle.",
                  "Tideglass · sparkling water"),
    "prismelt": (prismelt, "Prismelt", "The snack market", "renamed (Lumnal -> Prismelt); emblem rebuilt from the named cue only",
                 ["lumnal/lumnal-logo.png"], "lumnal-prismelt.txt",
                 "Floating double-pointed prism, blush top and pale blue base, fine white edges and rim glints on an uncluttered dark field; a bite reveals both colours.",
                 "Prismelt · twin ice"),
    "moonmilk": (moonmilk, "Moonmilk", "The snack market", "name kept (Moonmilk Studio -> Moonmilk); reference is an early generated mockup, so the emblem is a simplified reconstruction, not a faithful trace",
                 ["moonmilk/moonmilk-pour.png", "moonmilk/moonmilk-collection.png"], "moonmilk-night-shakes.txt",
                 "Rose pitcher on a navy night disc pours a cream stream that lands on a crescent; fine stars.",
                 "Moonmilk · night shakes"),
    "chromabyte": (chromabyte, "Chromabyte", "The tasting counter", "name kept with Steven's spelling (Chromabite -> Chromabyte); emblem rebuilt per the prompt",
                   ["chromabyte/chromabyte-pack.png"], "chromabyte-kiosk.txt",
                   "Ruby, green and gold irregular bubbled discs in a midnight round window with stepped bites on its right edge; square pixel knocked out of the B.",
                   "Chromabyte · tricolor crisps"),
    "rootkind": (rootkind, "Rootkind", "The tasting counter", "name kept; reference is an early generated mockup, emblem rebuilt from the cue",
                 ["rootkind/rootkind-pack.png"], "rootkind-kiosk.txt",
                 "Plum on cream; a curled root divides a plain crisp from the same crisp dipped.",
                 "Rootkind dip"),
    "fireroot": (fireroot, "Fireroot", "The tasting counter", "name kept; reference is an early generated mockup, emblem rebuilt from the cue",
                 ["fireroot/fireroot-pack.png"], "fireroot-kiosk.txt",
                 "Black branching root curling into a flame on hot orange around kraft; three red buds count the heat.",
                 "Fireroot pickles"),
    "sapstone": (sapstone, "Sapstone", "The tasting counter", "renamed (Sap & Soil -> Sapstone); emblem rebuilt from the cue",
                 ["sap-soil/sap-soil-pack.png"], "sap-soil-kiosk.txt",
                 "Concentric pale-wood lid rings, repeated as a coaster, with an amber centre.",
                 "Sapstone broth"),
    "bluebellion": (bluebellion, "Bluebellion", "The tasting counter", "name kept; references are early generated mockups, emblem rebuilt from the cue",
                    ["bluebellion/bluebellion-flakes.png", "bluebellion/bluebellion-spread.png"], "bluebellion-kiosk.txt",
                    "Curling spoon mark shared by both jars; pale blue band, indigo, yellow seal star.",
                    "Bluebellion flakes and spread"),
    "citralore": (citralore, "Citralore", "The tasting counter", "name kept; reference is an early generated mockup, emblem rebuilt from the cue",
                  ["citralore/citralore-pack.png"], "citralore-kiosk.txt",
                  "Long amber curl of peel that meets a turquoise citrus wheel inside a coral boundary.",
                  "Citralore peel preserve"),
    "bloom-tonic": (bloom_tonic, "Bloom Tonic", "The tasting counter", "name kept; reference is an early generated mockup, emblem rebuilt from the cue",
                    ["bloom-tonic/bloom-tonic-pack.png"], "bloom-tonic-kiosk.txt",
                    "Three-loop pink flower on dark teal with floating petal curls; silver cap note.",
                    "Bloom Tonic blossom soda"),
}

# ------------------------------------------------------------------ layout

def compose(spec, emblem_only=False):
    """Fit emblem and wordmark into SIZE x SIZE. Returns list of (name, path, key, mono)."""
    els = spec["elements"]
    eb = U(*[p for _, p, k, _ in els if k not in (None, "_mono")])
    x0, y0, x1, y1 = bounds(eb)
    if emblem_only:
        box = (64, 64, SIZE - 64, SIZE - 64)
    else:
        box = (150, 56, SIZE - 150, 630)
    s = min((box[2] - box[0]) / (x1 - x0), (box[3] - box[1]) / (y1 - y0))
    ox = (box[0] + box[2]) / 2 - s * (x0 + x1) / 2
    oy = (box[1] + box[3]) / 2 - s * (y0 + y1) / 2
    out = [(n, xform(p, s, 0, 0, s, ox, oy), k, m) for n, p, k, m in els]
    if emblem_only:
        return out
    word, font, track = spec["word"]
    wp, adv, cap = text(word, font, track)
    sc = min(920 / adv, 196 / cap)  # wordmark width and cap height limits
    wb = bounds(wp)
    wx = SIZE / 2 - sc * (wb[0] + wb[2]) / 2
    base = 700 + (SIZE - 700) / 2 + sc * cap / 2 - 12
    wp = xform(wp, sc, 0, 0, sc, wx, base)
    if spec.get("pixel_bite"):
        # knock a square pixel out of the top-right of the first B
        i = word.index(spec["pixel_bite"])
        gx0 = (text(word[:i], font, track)[1] + (track if i else 0)) if i else 0.0
        bx0, by0, bx1, by1 = bounds(text(word[i], font, 0)[0])
        px = cap * 0.24
        x1, y0 = wx + sc * (gx0 + bx1), base + sc * by0
        wp = D(wp, poly([(x1 - sc * px, y0 - 2), (x1 + 2, y0 - 2), (x1 + 2, y0 + sc * px), (x1 - sc * px, y0 + sc * px)]))
    out.append(("wordmark", wp, "ink", "ink"))
    return out


def flatten(els, palette):
    """Painter's order -> non-overlapping per-colour layers. Returns [(key, [names], path)]."""
    layers = {}  # key -> [path, names]
    order = []
    for name, p, key, _ in els:
        if key == "_mono":
            continue
        for k in layers:
            if k != key:
                layers[k][0] = D(layers[k][0], p)
        if key is None or key == "_mono":
            continue
        if key not in layers:
            layers[key] = [po.Path(), []]
            order.append(key)
        layers[key][0] = U(layers[key][0], p)
        layers[key][1].append(name)
    return [(k, layers[k][1], layers[k][0]) for k in order]


def mono_path(els):
    acc = po.Path()
    for _, p, key, m in els:
        if m == "ink" and key is not None:
            acc = U(acc, p)
        else:
            acc = D(acc, p)
    return acc


def svg_doc(title, groups, comment):
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" width="{SIZE}" height="{SIZE}">',
             f"<title>{title}</title>", f"<!-- {comment} -->"]
    for gid, cls, fill, d in groups:
        lines.append(f'<g id="{gid}" class="{cls}" fill="{fill}"><path d="{d}"/></g>')
    lines.append("</svg>")
    return "\n".join(lines) + "\n"


def render(svg, px, bg=None):
    data = resvg_py.svg_to_bytes(svg_string=svg, width=px, height=px, background=bg)
    return Image.open(io.BytesIO(bytes(data))).convert("RGBA")


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def git(*args):
    return subprocess.run(["git", "-C", REPO, *args], capture_output=True, text=True).stdout.strip()


def build(slug):
    fn, name, board, case, refs, prompt, cue, use = BRANDS[slug]
    spec = fn()
    pal = spec["palette"]
    dark = {**pal, **spec.get("dark", {})}
    outdir = os.path.join(HERE, slug)
    os.makedirs(outdir, exist_ok=True)
    els = compose(spec)
    note = f"Proposed BOPIS vendor mark, status practice. Built by build_marks.py; wordmark {spec['word'][1]} outlined."
    files = {}

    def write(fname, svg):
        with open(os.path.join(outdir, fname), "w") as f:
            f.write(svg)
        files[fname] = os.path.getsize(os.path.join(outdir, fname))

    def colour_groups(e, p):
        gs = []
        for key, names, path in flatten(e, p):
            gid = "wordmark" if names == ["wordmark"] else "-".join(dict.fromkeys(n.split("-")[0] for n in names))
            gs.append((gid, f"c-{key}", p[key], to_d(path)))
        return gs

    write(f"{slug}-mark.svg", svg_doc(f"{name} mark (proposal)", colour_groups(els, pal), note))
    write(f"{slug}-mark-reverse.svg", svg_doc(f"{name} mark on dark (proposal)", colour_groups(els, dark), note))
    write(f"{slug}-mark-mono.svg", svg_doc(f"{name} mark, one colour (proposal)",
                                           [("mark", "mono", pal[spec["ink"]], to_d(mono_path(els)))], note))
    emb = compose(spec, emblem_only=True)
    write(f"{slug}-emblem.svg", svg_doc(f"{name} emblem (proposal)", colour_groups(emb, pal), note))
    png = os.path.join(outdir, f"{slug}-mark.png")
    render(open(os.path.join(outdir, f"{slug}-mark.svg")).read(), 1024).save(png, optimize=True)

    sources = {}
    tsv = os.path.join(REPO, REFS, "sources.tsv")
    for line in open(tsv):
        parts = line.rstrip("\n").split("\t")
        sources[parts[0]] = parts
    ref_records = []
    for r in refs:
        row = sources.get(r)
        ref_records.append({
            "id": r, "path": f"{REFS}/{r}",
            "commit": git("log", "-1", "--format=%H", "--", f"{REFS}/{r}"),
            "sha256": row[5] if row else sha256(os.path.join(REPO, REFS, r)),
            "pixels": row[3] if row else None,
            "used_for": "visual cue only" if "renamed" in case or "rebuilt" in case else "reconstruction",
        })
    fonts_used = sorted({spec["word"][1]})
    meta = {
        "brand": name, "slug": slug, "board": board, "proposed_use": use,
        "status": "practice",
        "case": case,
        "cue_preserved": cue,
        "references": ref_records,
        "prompt": f"{PROMPTS}/{prompt}",
        "fonts": [{"name": f, "file": os.path.join(FONT_DIR, FONTS[f]),
                   "license": FONT_LICENSE[f.split("-")[0].replace("Display", "")],
                   "use": f"wordmark \"{spec['word'][0]}\", outlined to paths, tracking {spec['word'][2]} em"}
                  for f in fonts_used],
        "palette": {k: v for k, v in pal.items()},
        "palette_reverse_overrides": spec.get("dark", {}),
        "mono_colour": pal[spec["ink"]],
        "files": {f: {"bytes": b, "viewBox": f"0 0 {SIZE} {SIZE}"} for f, b in files.items()},
        "preview": {"file": f"{slug}-mark.png", "pixels": [1024, 1024]},
        "tool": {"script": "derivatives/logos/build_marks.py", "geometry": "skia-pathops booleans",
                 "type": "fontTools outlines", "render": "resvg-py"},
        "base_commit": git("rev-parse", "HEAD"),
        "notes": "Original geometry drawn from the named cue; no source pixels traced. Proposal until Steven selects.",
    }
    with open(os.path.join(outdir, f"{slug}-mark.json"), "w") as f:
        json.dump(meta, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"{slug}: " + ", ".join(f"{k} {v}B" for k, v in files.items()))
    return slug


def review_sheet(slugs):
    cols = [("light", "#f7f4ee", "mark"), ("dark", "#17171b", "mark-reverse"), ("mono", "#ffffff", "mark-mono")]
    cell_big, cell_small, pad, label_w = 512, 64, 24, 210
    row_h = cell_big + 2 * pad
    col_w = cell_big + cell_small + 3 * pad
    W = label_w + len(cols) * col_w
    H = 70 + len(slugs) * row_h
    sheet = Image.new("RGB", (W, H), "#d9d6cf")
    dr = ImageDraw.Draw(sheet)
    try:
        f_head = ImageFont.truetype(os.path.join(FONT_DIR, FONTS["InterDisplay-Bold"]), 30)
        f_lab = ImageFont.truetype(os.path.join(FONT_DIR, FONTS["InterDisplay-Medium"]), 22)
    except OSError:
        f_head = f_lab = ImageFont.load_default()
    dr.text((pad, 20), "BOPIS vendor marks · proposals (status: practice) · 512 px and 64 px", fill="#222", font=f_head)
    for ri, slug in enumerate(slugs):
        y = 70 + ri * row_h
        name = BRANDS[slug][1]
        dr.text((pad, y + pad), name, fill="#222", font=f_head)
        dr.text((pad, y + pad + 40), BRANDS[slug][2], fill="#555", font=f_lab)
        for ci, (cname, bg, suffix) in enumerate(cols):
            x = label_w + ci * col_w
            dr.rectangle([x + pad // 2, y + pad // 2, x + col_w - pad // 2, y + row_h - pad // 2], fill=bg)
            svg = open(os.path.join(HERE, slug, f"{slug}-{suffix}.svg")).read()
            big = render(svg, cell_big)
            small = render(svg, cell_small)
            sheet.paste(big, (x + pad, y + pad), big)
            sheet.paste(small, (x + 2 * pad + cell_big, y + pad), small)
            dr.text((x + 2 * pad + cell_big, y + pad + cell_small + 8), cname, fill="#888", font=f_lab)
    out = os.path.join(HERE, "review-sheet.png")
    sheet.save(out, optimize=True)
    print(out, sheet.size)


if __name__ == "__main__":
    slugs = sys.argv[1:] or list(BRANDS)
    for s in slugs:
        build(s)
    review_sheet([s for s in BRANDS if os.path.exists(os.path.join(HERE, s, f"{s}-mark-mono.svg"))])

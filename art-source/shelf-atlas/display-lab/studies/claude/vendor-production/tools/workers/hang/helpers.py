"""Helpers shared by the hang builder: dominant colour, luminance, SVG embedding and lettering bbox."""
import io, re
from pathlib import Path
import numpy as np
import cv2
from PIL import Image
import cairosvg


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



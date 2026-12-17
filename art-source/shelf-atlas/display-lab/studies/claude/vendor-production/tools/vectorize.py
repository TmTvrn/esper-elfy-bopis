#!/usr/bin/env python3
"""Posterise a raster and trace it into a clean, layered SVG.

Usage:
    vectorize.py in.png out.svg [--colors N] [--simplify PX]
                 [--mode polygon|spline] [--crop X,Y,W,H] [--max-size PX]
                 [--min-size PX] [--transparent] [--preview out.png] [--json out.json]

Steps:
  1. Optional crop and downscale (--crop in source pixels, --max-size on the
     longest side, default 1024; --min-size upscales small crops, default 512).
  2. Posterise to N colours with k-means in CIELAB (OpenCV, fixed seed).
  3. Merge tiny regions: every connected region smaller than simplify^2
     pixels is absorbed by the neighbouring colour it touches most.
  4. Trace each colour with vtracer (binary clustering) as a *stacked* layer:
     layer k covers its own pixels plus every layer drawn above it, so the
     shapes overlap instead of leaving hairline gaps.
  5. Write an SVG with a viewBox and one <g id="layer-NN-rrggbb"
     class="c-rrggbb" fill="#rrggbb"> per colour, largest area first.

--transparent drops pixels with alpha < 128 (no background layer) and, for
opaque images, drops the colour of the image border instead.
--simplify (default 3) also sets vtracer's speckle filter and path detail.
Prints the path count, colour count and file size; --json writes the same
report with the palette and parameters for provenance records.

Requires Python 3 with Pillow, numpy, OpenCV and vtracer. --preview needs
cairosvg.
"""
import argparse
import json
import os
import re
import sys

import cv2
import numpy as np
import vtracer
from PIL import Image


def load(path, crop, max_size, min_size=0):
    im = Image.open(path).convert("RGBA")
    src_size = im.size
    if crop:
        x, y, w, h = crop
        im = im.crop((x, y, x + w, y + h))
    if max_size and max(im.size) > max_size:
        s = max_size / max(im.size)
        im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    elif min_size and max(im.size) < min_size:
        s = min_size / max(im.size)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    return np.asarray(im), src_size


def kmeans_labels(rgb, valid, n):
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    v = valid.reshape(-1)
    data = lab[v]
    n = max(1, min(n, len(np.unique(data, axis=0))))
    cv2.setRNGSeed(7)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.5)
    _, lbl, centers = cv2.kmeans(data, n, None, crit, 4, cv2.KMEANS_PP_CENTERS)
    labels = np.full(v.shape, -1, np.int32)
    labels[v] = lbl.reshape(-1)
    c_lab = centers.reshape(-1, 1, 3).clip(0, 255).astype(np.uint8)
    c_rgb = cv2.cvtColor(c_lab, cv2.COLOR_LAB2RGB).reshape(-1, 3)
    return labels.reshape(valid.shape), c_rgb


def merge_small(labels, min_area, passes=4):
    """Absorb connected regions below min_area into their dominant neighbour."""
    if min_area <= 1:
        return labels
    kernel = np.ones((3, 3), np.uint8)
    for _ in range(passes):
        changed = 0
        for c in np.unique(labels):
            if c < 0:
                continue
            mask = (labels == c).astype(np.uint8)
            n, comp, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=4)
            for i in range(1, n):
                if stats[i, cv2.CC_STAT_AREA] >= min_area:
                    continue
                x, y, w, h = stats[i, :4]
                x0, y0 = max(0, x - 1), max(0, y - 1)
                x1, y1 = min(labels.shape[1], x + w + 1), min(labels.shape[0], y + h + 1)
                sub = comp[y0:y1, x0:x1] == i
                ring = cv2.dilate(sub.astype(np.uint8), kernel).astype(bool) & ~sub
                neigh = labels[y0:y1, x0:x1][ring]
                neigh = neigh[(neigh >= 0) & (neigh != c)]
                if neigh.size == 0:
                    continue
                labels[y0:y1, x0:x1][sub] = np.bincount(neigh).argmax()
                changed += 1
        if not changed:
            break
    return labels


def trace_mask(mask, mode, simplify):
    """Trace a boolean mask with vtracer; return [(d, transform)]."""
    h, w = mask.shape
    px = np.full((h, w, 4), 255, np.uint8)
    px[mask, :3] = 0
    speckle = max(1, int(simplify))
    kw = dict(mode=mode, filter_speckle=speckle, corner_threshold=60,
              length_threshold=max(3.5, min(10.0, simplify * 1.5)),
              splice_threshold=45, path_precision=2)
    if hasattr(vtracer, "Config"):
        svg = vtracer.convert_pixels(px.tobytes(), w, h, vtracer.Config(clustering="binary", **kw))
    else:  # vtracer <= 0.6
        pixels = [tuple(p) for p in px.reshape(-1, 4)]
        svg = vtracer.convert_pixels_to_svg(pixels, size=(w, h), colormode="binary", **kw)
    out = []
    for m in re.finditer(r"<path\b([^>]*)/>", svg):
        attrs = m.group(1)
        d = re.search(r'\bd="([^"]+)"', attrs)
        t = re.search(r'\btransform="([^"]+)"', attrs)
        if d:
            out.append((d.group(1).strip(), t.group(1) if t else None))
    return out


def hexof(c):
    return "#%02x%02x%02x" % tuple(int(v) for v in c)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("inp")
    ap.add_argument("out")
    ap.add_argument("--colors", type=int, default=6)
    ap.add_argument("--simplify", type=float, default=3.0, help="smallest feature to keep, in output px")
    ap.add_argument("--mode", choices=["polygon", "spline"], default="spline")
    ap.add_argument("--crop", type=lambda s: [int(v) for v in s.split(",")], help="X,Y,W,H in source pixels")
    ap.add_argument("--max-size", type=int, default=1024)
    ap.add_argument("--min-size", type=int, default=512, help="upscale small crops to this longest side")
    ap.add_argument("--transparent", action="store_true")
    ap.add_argument("--preview")
    ap.add_argument("--json")
    a = ap.parse_args(argv)

    rgba, src_size = load(a.inp, a.crop, a.max_size, a.min_size)
    h, w = rgba.shape[:2]
    rgb = np.ascontiguousarray(rgba[..., :3])
    valid = rgba[..., 3] >= 128
    labels, centers = kmeans_labels(rgb, valid, a.colors)
    labels = merge_small(labels, int(round(a.simplify ** 2)))

    if a.transparent and (rgba[..., 3] >= 128).all():
        border = np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]])
        labels[labels == np.bincount(border[border >= 0]).argmax()] = -1

    present = [c for c in np.unique(labels) if c >= 0]
    order = sorted(present, key=lambda c: -(labels == c).sum())
    rank = np.full(labels.shape, -1, np.int32)
    for r, c in enumerate(order):
        rank[labels == c] = r

    layers, n_paths = [], 0
    for r, c in enumerate(order):
        hx = hexof(centers[c])
        mask = rank >= r
        if r == 0 and not a.transparent and mask.all():
            paths = [(f"M0,0H{w}V{h}H0Z", None)]
        else:
            paths = trace_mask(mask, a.mode, a.simplify)
        n_paths += len(paths)
        layers.append((r, hx, int((labels == c).sum()), paths))

    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
             f'<!-- vectorize.py: {os.path.basename(a.inp)} colors={a.colors} simplify={a.simplify:g} mode={a.mode} -->']
    for r, hx, area, paths in layers:
        tag = hx[1:]
        lines.append(f'<g id="layer-{r + 1:02d}-{tag}" class="c-{tag}" fill="{hx}">')
        for d, t in paths:
            lines.append(f'<path d="{d}"' + (f' transform="{t}"' if t else "") + "/>")
        lines.append("</g>")
    lines.append("</svg>")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, "w") as f:
        f.write("\n".join(lines) + "\n")

    size = os.path.getsize(a.out)
    report = {"input": a.inp, "output": a.out, "source_pixels": list(src_size),
              "crop": a.crop, "output_viewbox": [w, h], "colors": len(layers),
              "paths": n_paths, "bytes": size,
              "palette": [{"layer": r + 1, "hex": hx, "pixels": area} for r, hx, area, _ in layers],
              "params": {"colors": a.colors, "simplify": a.simplify, "mode": a.mode,
                         "max_size": a.max_size, "min_size": a.min_size, "transparent": a.transparent}}
    if a.preview:
        import cairosvg
        cairosvg.svg2png(url=a.out, write_to=a.preview, output_width=w, output_height=h)
    if a.json:
        with open(a.json, "w") as f:
            json.dump(report, f, indent=2)
            f.write("\n")
    print(f"{a.out}: {n_paths} paths, {len(layers)} colours, {size} bytes")
    return report


if __name__ == "__main__":
    sys.exit(0 if main() else 1)

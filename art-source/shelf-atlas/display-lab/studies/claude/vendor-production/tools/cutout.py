#!/usr/bin/env python3
"""Cut a product, sign or logo out of its backdrop into a clean RGBA PNG.

Usage:
    cutout.py in.png out.png [--mode auto|flat|chroma|grabcut] [--feather PX]
              [--pad PX] [--report out.json] [--rect X,Y,W,H]
              [--holes auto|punch|keep] [--tol N] [--min-speck PX]
              [--shadow auto|drop|keep] [--choke PX]
              [--poly X1,Y1,X2,Y2,...] [--fg-poly ...] [--bg-poly ...]

Built for Neon's Nano Banana masters (one subject on a plain, gray or softly
graded backdrop) and practised on Astra's archival references. Classical
methods only: no network models.

Steps:
  1. Backdrop model. Sample a ring around the image edge and fit a smooth
     quadratic colour surface B(x, y) to it, so vignettes and gray sweeps are
     modelled instead of treated as noise. The p90 residual of the ring
     against that surface is the backdrop "noise".
  2. Mode (auto picks one):
       flat    noise <= 14. Flood-fill the backdrop from the border, using the
               colour distance d = |I - B(x, y)| with a soft ramp t0..t1 as
               the matte. Enclosed backdrop-coloured regions (letter
               counters) are kept unless --holes punch is given, because a
               white letter face on a white backdrop looks the same as a
               counter.
       chroma  Global colour key against B(x, y): every backdrop-coloured
               pixel goes, connected or not. Use for logos with many
               counters or for a saturated key colour.
       grabcut noise > 14, or --rect given. OpenCV GrabCut seeded with the
               border ring as definite background (and --rect as the
               subject box), run at <= 1024 px, then upscaled.
       poly    --poly given. GrabCut seeded from a hand polygon (source px): inside
               is probable subject, outside is definite backdrop. --fg-poly
               (repeatable) marks definite subject, --bg-poly (repeatable)
               definite backdrop, e.g. a loop opening that shows the wall. No
               backdrop-model refill, so real openings stay open. Use it when
               --rect GrabCut grabs the wrong thing on a busy scene.
     --shadow: cast shadows (backdrop chroma, darker) are dropped in grabcut
     and kept in flat/chroma by default, where a gray frame or the shaded
     side of a white pack would be eaten along with the shadow.
  3. Edge matting. In a narrow band around the hard edge, alpha comes from
     projecting each pixel onto the line between its nearest backdrop colour
     and its nearest solid-subject colour (both found with a labelled
     distance transform).
  4. Clean-up. Specks smaller than --min-speck px^2 are removed and holes of
     that size are filled. --choke PX (default 0) erodes the alpha
     to shave a dark or light rim that is baked into the subject (fur
     falling off into black, refraction in gel). --feather (default 0.7 px)
     softens the alpha.
  5. Decontamination. Edge colour is unmixed, F = B + (I - B) / alpha, and
     blended toward the nearest solid colour at low alpha, so no backdrop
     spill remains. Fully transparent pixels take the nearest subject colour,
     so premultiplication, mipmaps and bilinear filtering never bleed the
     backdrop (premultiplied-safe straight alpha).
  6. Trim to the alpha bounding box plus --pad px (default 16).

--report writes JSON: input sha256 and size, output size, bbox in source
pixels, backdrop estimate, mode, alpha coverage %, fringe score (mean RGB
distance of the output colour from the backdrop for 0.1 < alpha < 0.9; low
means the edge still looks like the backdrop), halo ratio (0 = clean,
1 = edge pixels are pure backdrop) and a 0..1 confidence.

QA sheet:
    cutout.py sheet out.png a.png b.png ... [--width 2400] [--tile 240]
draws each cutout on a checker, on black and on white (three per row of
entries), labelled with confidence and fringe from a sibling .json, so halos
and dark rims are easy to spot.

Requires Python 3 with Pillow, numpy and OpenCV.
"""
import argparse
import hashlib
import json
import sys

import cv2
import numpy as np
from PIL import Image

FLAT_NOISE = 14.0
SEED_NOISE_CAP = 100.0      # above this the backdrop model can't seed GrabCut (see matte_grabcut)
SEED_NOISE_FALLBACK = 20.0  # noise value used for the re-seed in that case


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def ring_mask(h, w, r):
    m = np.zeros((h, w), bool)
    m[:r], m[-r:], m[:, :r], m[:, -r:] = True, True, True, True
    return m


def poly_terms(xs, ys):
    return np.stack([np.ones_like(xs), xs, ys, xs * ys, xs * xs, ys * ys], -1)


def fit_backdrop(img, r):
    """Fit a quadratic colour surface to the border ring. Returns B, noise."""
    h, w, _ = img.shape
    ring = ring_mask(h, w, r)
    yy, xx = np.nonzero(ring)
    step = max(1, len(yy) // 40000)
    yy, xx = yy[::step], xx[::step]
    xs, ys = xx / max(w - 1, 1) - 0.5, yy / max(h - 1, 1) - 0.5
    A = poly_terms(xs, ys)
    vals = img[yy, xx]
    # Two passes: the second drops outliers (subject touching the edge).
    keep = np.ones(len(vals), bool)
    for _ in range(2):
        coef, *_ = np.linalg.lstsq(A[keep], vals[keep], rcond=None)
        res = np.linalg.norm(vals - A @ coef, axis=1)
        keep = res <= max(np.percentile(res, 80) * 2.0, 3.0)
    noise = float(np.percentile(res[keep], 90))
    outlier_frac = float(1 - keep.mean())
    gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    B = poly_terms(gx / max(w - 1, 1) - 0.5, gy / max(h - 1, 1) - 0.5) @ coef.astype(np.float32)
    return np.clip(B, 0, 255).astype(np.float32), noise, outlier_frac


def nearest_colour(img, src_mask):
    """For every pixel, the colour of the nearest pixel inside src_mask."""
    if not src_mask.any():
        return img.copy()
    inv = (~src_mask).astype(np.uint8)
    _, labels = cv2.distanceTransformWithLabels(inv, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(inv == 0)
    lut = np.zeros((labels.max() + 1, 3), np.float32)
    lut[labels[ys, xs]] = img[ys, xs]
    return lut[labels]


def remove_specks(mask, min_area, strength=None):
    """Drop components under min_area px^2. With a strength map (0..1), a
    small component survives if it is crisp (peak >= 0.98, e.g. fine print)
    and not tiny (>= min_area / 8)."""
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8)
    keep = np.zeros(n, bool)
    area = stats[:, cv2.CC_STAT_AREA]
    keep[1:] = area[1:] >= min_area
    if strength is not None and n > 1:
        peak = np.zeros(n, np.float32)
        np.maximum.at(peak, lab.ravel(), strength.ravel())
        keep[1:] |= (peak[1:] >= 0.98) & (area[1:] >= max(4, min_area // 8))
    if n > 1 and not keep.any():
        keep[1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])] = True
    return keep[lab]


def fill_holes(mask, min_area):
    holes = ~mask
    n, lab, stats, _ = cv2.connectedComponentsWithStats(holes.astype(np.uint8), connectivity=4)
    h, w = mask.shape
    touch = np.zeros(n, bool)
    for edge in (lab[0], lab[-1], lab[:, 0], lab[:, -1]):
        touch[np.unique(edge)] = True
    small = (stats[:, cv2.CC_STAT_AREA] < min_area) & ~touch
    small[0] = small[0] and not touch[0]
    return mask | small[lab]


def fill_unlike_holes(mask, d, thr):
    """GrabCut sometimes drops a pale label inside a product. Fill enclosed
    holes whose mean distance from the backdrop model exceeds thr; holes that
    look like the backdrop (real gaps, letter counters) stay open."""
    n, lab, stats, _ = cv2.connectedComponentsWithStats((~mask).astype(np.uint8), connectivity=4)
    touch = np.zeros(n, bool)
    for edge in (lab[0], lab[-1], lab[:, 0], lab[:, -1]):
        touch[np.unique(edge)] = True
    sums = np.bincount(lab.ravel(), weights=d.ravel(), minlength=n)
    mean = sums / np.maximum(stats[:, cv2.CC_STAT_AREA], 1)
    fill = (mean > thr) & ~touch
    return mask | fill[lab]


def flood_from_border(bgish):
    """Pixels of bgish connected to the image border."""
    n, lab = cv2.connectedComponents(bgish.astype(np.uint8), connectivity=4)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    border = border[border > 0]
    sel = np.zeros(n, bool)
    sel[border] = True
    return sel[lab]


def shadow_like(img, B, lo=0.35):
    """Pixels that read as the backdrop darkened: same chroma, lower value."""
    bn = np.linalg.norm(B, axis=2) + 1e-3
    k = (img * B).sum(2) / (bn * bn)               # projection scale onto B
    perp = np.linalg.norm(img - k[..., None] * B, axis=2)
    return (k > lo) & (k < 0.97) & (perp < 6 + 0.06 * bn * k)


def matte_colour_distance(img, B, noise, tol, mode, holes, min_hole, shadow="keep"):
    d = np.linalg.norm(img - B, axis=2)
    if shadow == "drop":
        d = np.where(shadow_like(img, B), np.minimum(d, 0.0), d)
    t0 = max(tol, 2.5 * noise + 4)
    t1 = t0 + max(18.0, 3 * noise)
    soft = np.clip((d - t0) / (t1 - t0), 0, 1)
    bgish = d < t1
    if mode == "chroma":
        bg = bgish
    else:
        bg = flood_from_border(bgish)
        punch = holes == "punch"
        if punch:
            enclosed = bgish & ~bg & (d < (t0 + t1) / 2)
            n, lab, stats, _ = cv2.connectedComponentsWithStats(enclosed.astype(np.uint8), connectivity=4)
            big = np.zeros(n, bool)
            big[1:] = stats[1:, cv2.CC_STAT_AREA] >= min_hole
            bg = bg | (bgish & cv2.dilate(big[lab].astype(np.uint8), np.ones((3, 3))).astype(bool))
    alpha = np.where(bg, soft, 1.0).astype(np.float32)
    return alpha


def matte_grabcut(img, rect, noise, B, shadow="keep"):
    h, w, _ = img.shape
    s = min(1.0, 1024.0 / max(h, w))
    small = cv2.resize(img, (max(1, int(w * s)), max(1, int(h * s))), interpolation=cv2.INTER_AREA)
    sh, sw = small.shape[:2]
    Bs = cv2.resize(B, (sw, sh), interpolation=cv2.INTER_AREA)
    d = np.linalg.norm(small - Bs, axis=2)
    mask = np.full((sh, sw), cv2.GC_PR_FGD, np.uint8)
    bgish = d < max(10, 2 * noise)
    if shadow == "drop":
        bgish |= shadow_like(small, Bs)
    # Only backdrop-like pixels reachable from the border start as probable
    # backdrop; gray print inside a pack stays probable subject.
    flood = flood_from_border(bgish)
    r = max(3, min(sh, sw) // 64)
    inner = None
    if rect:
        x, y, rw, rh = [int(round(v * s)) for v in rect]
        inner = np.zeros((sh, sw), bool)
        mx, my = rw // 4, rh // 4
        inner[y + my:y + rh - my, x + mx:x + rw - mx] = True
    if rect and noise > SEED_NOISE_CAP:
        # Degenerate backdrop model. On a full-bleed or multicolour ring
        # (noise ~170 on Bloom TURBO) the thresholds 2*noise and 3*noise exceed
        # most or all RGB distances, so the flood marked the whole frame as
        # probable backdrop and no pixel in the box could be seeded as
        # subject. GrabCut then dropped saturated lettering (hot pink went
        # transparent and read as white on checker). Re-seed with the noise
        # capped; this only applies when noise exceeds SEED_NOISE_CAP, so
        # studio-sweep and practice results are unchanged.
        nc = SEED_NOISE_FALLBACK
        flood = flood_from_border(d < max(10, 2 * nc)) & ~inner
    mask[flood] = cv2.GC_PR_BGD
    if rect:
        outside = np.ones((sh, sw), bool)
        outside[max(0, y):y + rh, max(0, x):x + rw] = False
        mask[outside] = cv2.GC_BGD
        seed_t = 3 * max(10, SEED_NOISE_FALLBACK if noise > SEED_NOISE_CAP else noise)
        mask[inner & (d > seed_t)] = cv2.GC_PR_FGD
    mask[ring_mask(sh, sw, r)] = cv2.GC_BGD
    bgm, fgm = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(small.astype(np.uint8), mask, None, bgm, fgm, 6, cv2.GC_INIT_WITH_MASK)
    fg = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.float32)
    fg = cv2.resize(fg, (w, h), interpolation=cv2.INTER_LINEAR)
    return (fg > 0.5).astype(np.float32)


def matte_poly(img, poly, fg_polys=(), bg_polys=()):
    """GrabCut seeded from a hand polygon: inside = probable subject, outside =
    definite backdrop; fg/bg polygons are definite. Runs at <= 1024 px."""
    h, w, _ = img.shape
    s = min(1.0, 1024.0 / max(h, w))
    small = cv2.resize(img, (max(1, int(w * s)), max(1, int(h * s))), interpolation=cv2.INTER_AREA)
    sh, sw = small.shape[:2]
    sc = lambda pts: np.int32(np.round(np.asarray(pts, np.float64).reshape(-1, 2) * s))
    mask = np.full((sh, sw), cv2.GC_BGD, np.uint8)
    cv2.fillPoly(mask, [sc(poly)], cv2.GC_PR_FGD)
    for q in fg_polys:
        cv2.fillPoly(mask, [sc(q)], cv2.GC_FGD)
    for q in bg_polys:
        cv2.fillPoly(mask, [sc(q)], cv2.GC_BGD)
    bgm, fgm = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(small.astype(np.uint8), mask, None, bgm, fgm, 6, cv2.GC_INIT_WITH_MASK)
    fg = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.float32)
    fg = cv2.resize(fg, (w, h), interpolation=cv2.INTER_LINEAR)
    return (fg > 0.5).astype(np.float32)


def parse_poly(text):
    v = [float(t) for t in text.replace(";", ",").split(",") if t.strip()]
    if len(v) < 6 or len(v) % 2:
        raise SystemExit(f"cutout: polygon needs >= 3 x,y pairs: {text!r}")
    return [[v[i], v[i + 1]] for i in range(0, len(v), 2)]


def refine_edges(img, alpha, band_px):
    """Projection matting in a band around the hard edge."""
    hard = alpha > 0.5
    k = np.ones((3, 3), np.uint8)
    solid = cv2.erode(hard.astype(np.uint8), k, iterations=band_px).astype(bool) | (alpha >= 0.999)
    solid &= hard
    clear = ~cv2.dilate(hard.astype(np.uint8), k, iterations=band_px).astype(bool) | (alpha <= 0.001)
    clear &= ~hard
    band = ~solid & ~clear
    F = nearest_colour(img, solid)
    Bn = nearest_colour(img, clear)
    if band.any():
        fb = F[band] - Bn[band]
        den = (fb * fb).sum(1)
        proj = ((img[band] - Bn[band]) * fb).sum(1) / np.maximum(den, 1e-3)
        proj = np.clip(proj, 0, 1)
        ok = den > 30 ** 2
        a = alpha.copy()
        a[band] = np.where(ok, 0.5 * proj + 0.5 * alpha[band], alpha[band])
        alpha = a
    return alpha, F, Bn, solid


def decontaminate(img, alpha, F, Bn):
    a = alpha[..., None]
    un = Bn + (img - Bn) / np.maximum(a, 0.05)
    un = np.clip(un, 0, 255)
    # Trust the unmixed colour at high alpha, the nearest solid colour at low.
    wgt = np.clip((a - 0.15) / 0.6, 0, 1)
    out = wgt * un + (1 - wgt) * F
    return np.where(a >= 0.999, img, out)


def cutout(path, mode="auto", feather=0.7, pad=16, rect=None, holes="auto", tol=0.0, min_speck=None,
           shadow="auto", choke=0, poly=None, fg_polys=(), bg_polys=()):
    pil = Image.open(path)
    src_alpha = None
    if pil.mode in ("RGBA", "LA") or "transparency" in pil.info:
        rgba = np.asarray(pil.convert("RGBA")).astype(np.float32)
        if rgba[..., 3].min() < 250:
            src_alpha = rgba[..., 3] / 255.0
    img = np.asarray(pil.convert("RGB")).astype(np.float32)
    h, w, _ = img.shape
    r = max(4, min(h, w) // 64)
    B, noise, outliers = fit_backdrop(img, r)
    bg_colour = [int(v) for v in np.median(B[ring_mask(h, w, r)], axis=0)]

    used = mode
    if poly is not None and mode in ("auto", "grabcut", "poly"):
        used = "poly"
    elif mode == "poly":
        raise SystemExit("cutout: --mode poly needs --poly")
    elif mode == "auto":
        used = "grabcut" if rect else ("flat" if noise <= FLAT_NOISE else "grabcut")
    if shadow == "auto":
        shadow = "drop" if used == "grabcut" else "keep"
    area = h * w
    min_speck = int(min_speck if min_speck is not None else max(48, area * 6e-5))
    min_hole = max(64, int(area * 1.5e-4))

    if src_alpha is not None:
        used, alpha = "source-alpha", src_alpha.astype(np.float32)
    elif used in ("flat", "chroma"):
        alpha = matte_colour_distance(img, B, noise, tol, used, holes, min_hole, shadow)
        if rect:
            x, y, rw, rh = rect
            box = np.zeros((h, w), bool)
            box[max(0, y):y + rh, max(0, x):x + rw] = True
            alpha = np.where(box, alpha, 0.0).astype(np.float32)
    elif used == "poly":
        alpha = matte_poly(img, poly, fg_polys, bg_polys)
    else:
        alpha = matte_grabcut(img, rect, noise, B, shadow)

    band_px = max(2, int(round(min(h, w) / 512)) + 1)
    alpha, F, Bn, solid = refine_edges(img, alpha, band_px)
    if used in ("flat", "chroma"):
        Bn = np.where(solid[..., None], Bn, B)  # the fitted surface is the best backdrop estimate

    hard = alpha > 0.5
    hard = remove_specks(hard, min_speck, alpha if used in ("flat", "chroma", "source-alpha") else None)
    hard = fill_holes(hard, min_speck)
    if used == "grabcut":
        hard = fill_unlike_holes(hard, np.linalg.norm(img - B, axis=2), 3 * max(10.0, noise))
    keep = cv2.dilate(hard.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=band_px + 1).astype(bool)
    alpha = np.where(keep, alpha, 0.0)
    alpha = np.where(hard & ~(cv2.erode(hard.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)), np.maximum(alpha, 0.5), alpha)
    alpha = np.where(cv2.erode(hard.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=band_px).astype(bool), 1.0, alpha)
    if choke > 0:
        k = 2 * int(round(choke)) + 1
        alpha = cv2.erode(alpha, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    if feather > 0:
        alpha = cv2.GaussianBlur(alpha, (0, 0), feather)
        alpha = np.where(alpha > 0.995, 1.0, np.where(alpha < 0.01, 0.0, alpha)).astype(np.float32)

    solid2 = alpha >= 0.999
    F = nearest_colour(img, solid2 if solid2.any() else alpha > 0.5)
    rgb = decontaminate(img, alpha, F, Bn)
    rgb = np.where(alpha[..., None] <= 0.0, F, rgb)  # premultiplied-safe padding

    ys, xs = np.nonzero(alpha > 0.02)
    if len(ys) == 0:
        raise SystemExit("cutout: nothing left after keying; try --mode grabcut or --rect")
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    bbox = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
    crop_a = alpha[y0:y1, x0:x1]
    crop_rgb = rgb[y0:y1, x0:x1]
    ch, cw = crop_a.shape
    out = np.zeros((ch + 2 * pad, cw + 2 * pad, 4), np.float32)
    out[pad:pad + ch, pad:pad + cw, :3] = crop_rgb
    out[pad:pad + ch, pad:pad + cw, 3] = crop_a * 255
    if pad:
        a_pad = out[..., 3] > 0
        out[..., :3] = nearest_colour(out[..., :3], a_pad) * (~a_pad[..., None]) + out[..., :3] * a_pad[..., None]
    out_img = Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8), "RGBA")

    # Metrics.
    edge = (alpha > 0.1) & (alpha < 0.9)
    if edge.any():
        dist_out = np.linalg.norm(rgb[edge] - Bn[edge], axis=1)
        dist_ref = np.linalg.norm(F[edge] - Bn[edge], axis=1)
        fringe = float(dist_out.mean())
        halo = float(np.clip(1 - dist_out / np.maximum(dist_ref, 1), 0, 1).mean())
    else:
        fringe, halo = 0.0, 0.0
    coverage = float((alpha > 0.5).mean() * 100)
    hardb = alpha > 0.5
    perim = hardb & ~cv2.erode(hardb.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    edge_frac = float(edge.sum() / max(perim.sum(), 1))
    touches = bool(alpha[0].max() > 0.5 or alpha[-1].max() > 0.5 or alpha[:, 0].max() > 0.5 or alpha[:, -1].max() > 0.5)

    conf = 1.0
    if used in ("flat", "chroma"):
        conf -= min(0.35, noise / 40.0)
    elif used in ("grabcut", "poly"):
        conf -= 0.2 + min(0.2, noise / 400.0)
    if not 1.0 <= coverage <= 92.0:
        conf -= 0.3
    if touches:
        conf -= 0.15
    conf -= 0.35 * halo
    conf -= min(0.2, max(0.0, edge_frac - 3.0) / 20.0)  # very wide soft edges: glass, smoke, fur
    conf -= min(0.1, outliers)
    conf = float(np.clip(conf, 0, 1))

    report = {
        "input": {"path": str(path), "sha256": sha256(path), "width": w, "height": h},
        "output": {"width": out_img.width, "height": out_img.height},
        "bbox": bbox,
        "pad": pad,
        "background": {"rgb": bg_colour, "noise_p90": round(noise, 2), "ring_px": r,
                       "ring_outlier_fraction": round(outliers, 3)},
        "mode": used,
        "mode_requested": mode,
        "params": {"feather": feather, "pad": pad, "rect": rect, "holes": holes, "tol": tol,
                   "min_speck": min_speck, "shadow": shadow, "choke": choke,
                   "poly": poly, "fg_polys": list(fg_polys) or None, "bg_polys": list(bg_polys) or None},
        "alpha_coverage_pct": round(coverage, 2),
        "fringe_score": round(fringe, 2),
        "halo_ratio": round(halo, 3),
        "soft_edge_ratio": round(edge_frac, 2),
        "touches_border": touches,
        "confidence": round(conf, 3),
    }
    return out_img, report


def qa_sheet(out, paths, width=2400, tile=240):
    from PIL import ImageDraw
    import os
    gap, label = 12, 20
    entry_w = 3 * tile
    per_row = max(1, (width + gap) // (entry_w + gap))
    rows = (len(paths) + per_row - 1) // per_row
    W = per_row * entry_w + (per_row - 1) * gap
    H = rows * (tile + label + gap)
    sheet = Image.new("RGB", (W, H), (48, 48, 48))
    d = ImageDraw.Draw(sheet)
    cell = 12
    yy, xx = np.mgrid[0:tile, 0:tile]
    chk = np.where(((yy // cell + xx // cell) % 2)[..., None] == 1, 196, 255).astype(np.uint8).repeat(3, 2)
    backs = [Image.fromarray(chk), Image.new("RGB", (tile, tile), 0), Image.new("RGB", (tile, tile), (255, 255, 255))]
    for i, p in enumerate(paths):
        im = Image.open(p).convert("RGBA")
        im.thumbnail((tile - 8, tile - 8), Image.LANCZOS)
        x0 = (i % per_row) * (entry_w + gap)
        y0 = (i // per_row) * (tile + label + gap)
        meta = os.path.splitext(p)[0] + ".json"
        text = os.path.basename(p)
        if os.path.exists(meta):
            m = json.load(open(meta))
            m = m.get("report", m)
            text += f"  {m['mode']}  conf {m['confidence']:.2f}  fringe {m['fringe_score']:.0f}  halo {m['halo_ratio']:.2f}"
        d.text((x0 + 2, y0 + 4), text, fill=(235, 235, 235))
        for j, b in enumerate(backs):
            t = b.copy()
            t.paste(im, ((tile - im.width) // 2, (tile - im.height) // 2), im)
            sheet.paste(t, (x0 + j * tile, y0 + label))
    sheet.save(out, optimize=True)
    print(f"{out}: {len(paths)} cutouts, {W}x{H}")


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if argv and argv[0] == "sheet":
        q = argparse.ArgumentParser(prog="cutout.py sheet")
        q.add_argument("out")
        q.add_argument("inputs", nargs="+")
        q.add_argument("--width", type=int, default=2400)
        q.add_argument("--tile", type=int, default=240)
        b = q.parse_args(argv[1:])
        return qa_sheet(b.out, b.inputs, b.width, b.tile)
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("input")
    p.add_argument("output")
    p.add_argument("--mode", default="auto", choices=["auto", "flat", "chroma", "grabcut", "poly"])
    p.add_argument("--feather", type=float, default=0.7)
    p.add_argument("--pad", type=int, default=16)
    p.add_argument("--report")
    p.add_argument("--rect", help="subject box X,Y,W,H in source pixels (implies grabcut in auto; "
                   "with --mode flat/chroma it only clips)")
    p.add_argument("--holes", default="auto", choices=["auto", "punch", "keep"],
                   help="flat mode: punch enclosed backdrop-coloured regions (letter counters)")
    p.add_argument("--tol", type=float, default=0.0, help="minimum key distance t0 (RGB units)")
    p.add_argument("--min-speck", type=int, help="speck/hole area in px^2 (default 0.006%% of image)")
    p.add_argument("--shadow", default="auto", choices=["auto", "drop", "keep"],
                   help="treat cast shadows (backdrop colour, darker) as backdrop")
    p.add_argument("--choke", type=float, default=0.0, help="erode alpha by PX to shave a baked-in rim")
    p.add_argument("--poly", help="subject polygon X1,Y1,X2,Y2,... in source px: polygon-seeded GrabCut "
                   "(inside probable subject, outside definite backdrop)")
    p.add_argument("--fg-poly", action="append", default=[], help="definite-subject polygon (repeatable)")
    p.add_argument("--bg-poly", action="append", default=[], help="definite-backdrop polygon (repeatable)")
    a = p.parse_args(argv)
    rect = [int(v) for v in a.rect.split(",")] if a.rect else None
    poly = parse_poly(a.poly) if a.poly else None
    if (a.fg_poly or a.bg_poly) and poly is None:
        p.error("--fg-poly/--bg-poly need --poly")
    img, rep = cutout(a.input, a.mode, a.feather, a.pad, rect, a.holes, a.tol, a.min_speck, a.shadow, a.choke,
                      poly, [parse_poly(q) for q in a.fg_poly], [parse_poly(q) for q in a.bg_poly])
    img.save(a.output, optimize=True)
    rep["output"]["path"] = a.output
    if a.report:
        with open(a.report, "w") as f:
            json.dump(rep, f, indent=2)
            f.write("\n")
    print(f"{a.output}: {rep['mode']} {img.width}x{img.height} coverage {rep['alpha_coverage_pct']}% "
          f"fringe {rep['fringe_score']} halo {rep['halo_ratio']} confidence {rep['confidence']}")


if __name__ == "__main__":
    sys.exit(main())

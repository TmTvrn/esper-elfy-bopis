#!/usr/bin/env python3
"""Regression checks for tools/cutout.py.

Usage:
    test_cutout.py [--bloom PATH]

1. Bloom TURBO (grabcut colour bug). On the Bloom TURBO master
   (studies/astra/production/series/retail/tulip-turbo-seed-race.png, 1254 px,
   sha256 below, on codex/vendor-production @ 3fc7db0) the backdrop ring is
   plum and ivory, so the backdrop noise is ~171. Before the fix, rect GrabCut
   seeded nothing as subject and the hot-pink "Bloom" script went transparent,
   showing as white on the checker. The check cuts the lockup with --rect and
   requires >= 85 % of the hot-pink pixels in the box to stay opaque with their
   colour unchanged (mean RGB within 2 units).
2. --poly smoke test on a synthetic scene: a pink disc on stripes with a hole
   marked by --bg-poly must keep the disc and open the hole.

Without the master (it lives on codex/vendor-production, outside this branch),
check 1 is skipped. Pass --bloom to point at a checkout of it.
"""
import argparse, hashlib, os, sys, tempfile
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import cutout as C  # noqa: E402

REPO = os.path.abspath(os.path.join(HERE, *[".."] * 7))
BLOOM = "art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/tulip-turbo-seed-race.png"
BLOOM_RECT = (365, 690, 885, 540)


def check_bloom(path):
    import cv2
    cv2.setRNGSeed(0)
    out, rep = C.cutout(path, rect=BLOOM_RECT, pad=0)
    a = np.asarray(out).astype(int)
    src = np.asarray(Image.open(path).convert("RGB")).astype(int)
    x0, y0, w, h = rep["bbox"]
    sub = src[y0:y0 + h, x0:x0 + w]
    pink = (sub[..., 0] > 200) & (sub[..., 1] < 150) & (sub[..., 2] > 120)
    kept = a[..., 3][pink] > 250
    frac = float(kept.mean())
    drift = float(np.abs(a[..., :3][pink][kept].mean(0) - sub[pink][kept].mean(0)).max()) if kept.any() else 999
    ok = frac >= 0.85 and drift <= 2.0
    print(f"bloom-turbo: noise {rep['background']['noise_p90']}, hot-pink opaque {frac:.1%}, colour drift {drift:.2f} "
          f"-> {'PASS' if ok else 'FAIL'}  (sha256 {rep['input']['sha256'][:12]})")
    return ok


def check_poly():
    h, w = 240, 320
    yy, xx = np.mgrid[0:h, 0:w]
    img = np.where(((xx // 12) % 2)[..., None] == 1, [40, 90, 60], [70, 70, 80]).astype(np.uint8)
    disc = (xx - 160) ** 2 + (yy - 120) ** 2 < 80 ** 2
    hole = (xx - 160) ** 2 + (yy - 120) ** 2 < 25 ** 2
    img[disc & ~hole] = [250, 70, 165]
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "s.png")
        Image.fromarray(img).save(p)
        out, rep = C.cutout(p, pad=0, poly=[[70, 30], [250, 30], [250, 210], [70, 210]],
                            bg_polys=[[[150, 110], [170, 110], [170, 130], [150, 130]]])
    a = np.asarray(out)[..., 3].astype(int)
    x0, y0, bw, bh = rep["bbox"]
    ring_ok = a[120 - y0, 100 - x0] > 250 and a[120 - y0, 220 - x0] > 250
    hole_ok = a[120 - y0, 160 - x0] < 5
    ok = rep["mode"] == "poly" and ring_ok and hole_ok
    print(f"poly-smoke: mode {rep['mode']}, ring kept {ring_ok}, hole open {hole_ok} -> {'PASS' if ok else 'FAIL'}")
    return ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bloom", default=os.path.join(REPO, BLOOM))
    a = ap.parse_args()
    results = [check_poly()]
    if os.path.exists(a.bloom):
        results.append(check_bloom(a.bloom))
    else:
        print(f"bloom-turbo: SKIP (no master at {a.bloom})")
    return 0 if all(results) else 1


if __name__ == "__main__":
    sys.exit(main())

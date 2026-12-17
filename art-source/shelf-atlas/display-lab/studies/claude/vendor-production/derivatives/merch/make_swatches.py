#!/usr/bin/env python3
"""Sample brand palettes from Astra's reference images and draw palette cards.

Usage (from anywhere; paths resolve from this file):
    python make_swatches.py            # all top-10 brands
    python make_swatches.py sipzip     # one brand

Run with Python 3 plus Pillow, numpy and OpenCV. Reference paths in BRANDS are
relative to Astra's references folder. For each brand the script:
  1. gathers opaque pixels from the listed reference files (optional crop box
     x0,y0,x1,y1 keeps faces and web chrome out of the sample);
  2. clusters them in CIE Lab with OpenCV k-means (k=10, fixed seed);
  3. keeps up to six distinct clusters (share >= 1.5 %, Delta E >= 18 apart),
     ranked by share weighted by chroma;
  4. finds, for each cluster, one real pixel in a flat 7x7 neighbourhood that
     is close to the cluster centre and records its file and x,y;
  5. reports the hex of the 5x5 median at that coordinate (the swatch value).
Output: swatches/<brand>.png (1024x320 card) and swatches/<brand>.json.
Everything is `practice` status: sampled from archival references.
"""
import hashlib, json, subprocess, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[8]
REF = Path("art-source/shelf-atlas/display-lab/studies/astra/packaging/references")
OUT = Path(__file__).resolve().parent / "swatches"
SOURCE_COMMIT = "e24008f48592410534aa931adbf31e823b6afdbe"
FONT_DIR = Path("/usr/share/fonts/opentype/inter")

# brand slug -> (display name, [(reference file, crop box or None)])
BRANDS = {
    "bohemian-blends": ("Bohemian Blends", [("bohemian-blends/bohemian-blends-hangtag.jpg", None)]),
    "sipzip": ("SipZip", [("sipzip/sipzip-logo.png", None)]),
    # Crops keep the sample on the enamel flower, rose-gold rim and stone; the plum
    # backdrop still enters through the pin image's ground.
    "calyx-orbit": ("Calyx Orbit", [
        ("calyx-orbit/calyx-orbit-flower.png", (260, 220, 780, 660)),
        ("calyx-orbit/calyx-orbit-pin.png", None),
    ]),
    "bloblight": ("BlobLight", [("bloblight/bloblight-logo.png", None)]),
    "pogoform": ("Pogoform", [("pogoform/pogoform-logo.png", None)]),
    "zoomkin": ("Zoomkin", [("zoomkin/zoomkin-logo.png", None)]),
    "gunkworks": ("Gunkworks", [("gunkworks/gunkworks-logo.png", None)]),
    "precision-finish": ("Precision Finish", [("precision-finish/precision-finish-logo.png", None)]),
    # Scene crop keeps the model's face out: bottle, slogan panel and backdrop only.
    "dead-battery-society": ("Dead Battery Society", [
        ("dead-battery-society/dead-battery-society-logo.png", None),
        ("dead-battery-society/dead-battery-society-scene.png", (900, 120, 1536, 1024)),
        ("dead-battery-society/dead-battery-society-scene.png", (0, 130, 220, 1024)),
    ]),
    "ravine-club": ("Ravine Club", [("ravine-club/ravine-club-logo.png", None)]),
}


def sha256(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def colour_name(rgb):
    h, l, s = _hls(rgb)
    chroma = max(rgb) - min(rgb)
    if chroma < 28 or l < 0.08:
        if l < 0.12: return "near black"
        if l < 0.35: return "charcoal"
        if l < 0.7: return "stone grey"
        return "ivory" if rgb[0] >= rgb[2] else "pale mist"
    hues = [(15, "red"), (40, "orange"), (55, "amber"), (68, "yellow"), (90, "chartreuse"),
            (150, "green"), (180, "teal"), (200, "cyan"), (235, "blue"), (265, "indigo"),
            (290, "violet"), (320, "magenta"), (345, "pink"), (361, "red")]
    name = next(n for lim, n in hues if h * 360 < lim)
    if name in ("orange", "amber") and l < 0.4: name = "copper" if s > 0.4 else "brown"
    if name in ("red", "pink", "magenta") and l < 0.3: name = "plum" if name != "red" else "oxblood"
    if name == "yellow" and l < 0.45: name = "olive"
    if name in ("red", "orange", "pink") and chroma < 80 and l > 0.5: return "dusty rose"
    if name in ("red", "orange") and 0.25 <= l < 0.45 and chroma < 110: return "rust"
    pre = "deep " if l < 0.3 else "pale " if l > 0.78 else "soft " if s < 0.35 else "bright " if s > 0.8 and l > 0.45 else ""
    return (pre + name).strip()


def _hls(rgb):
    import colorsys
    r, g, b = (c / 255 for c in rgb)
    return colorsys.rgb_to_hls(r, g, b)


def gather(sources):
    imgs, samples = [], []
    for rel, box in sources:
        path = ROOT / REF / rel
        im = Image.open(path)
        w, h = im.size
        rgba = np.asarray(im.convert("RGBA"))
        mask = rgba[..., 3] >= 250
        if box:
            m2 = np.zeros_like(mask); x0, y0, x1, y1 = box; m2[y0:y1, x0:x1] = True; mask &= m2
        rgb = np.ascontiguousarray(rgba[..., :3])
        lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
        imgs.append(dict(rel=rel, box=box, size=(w, h), rgb=rgb, lab=lab, mask=mask, sha=sha256(path)))
        pts = lab[mask]
        step = max(1, len(pts) // 60000)
        samples.append(pts[::step])
    return imgs, np.concatenate(samples)


MIN_SHARE = {"calyx-orbit": 0.004}


def pick(imgs, pts, k=10, n=6, min_share=0.015):
    cv2.setRNGSeed(7)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 50, 0.5)
    _, labels, centres = cv2.kmeans(pts, k, None, crit, 4, cv2.KMEANS_PP_CENTERS)
    share = np.bincount(labels.ravel(), minlength=k) / len(labels)
    # OpenCV 8-bit Lab: L*255/100, a+128, b+128
    def real(c): return np.array([c[0] * 100 / 255, c[1] - 128, c[2] - 128])
    chroma = [np.hypot(*real(c)[1:]) for c in centres]
    order = sorted(range(k), key=lambda i: -share[i] * (1 + chroma[i] / 40))
    chosen = []
    for i in order:
        if share[i] < min_share: continue
        if all(np.linalg.norm(real(centres[i]) - real(centres[j])) >= 18 for j in chosen):
            chosen.append(i)
        if len(chosen) == n: break
    out = []
    for i in chosen:
        c = centres[i]
        best = None
        for im in imgs:
            lab = im["lab"]
            blur = cv2.blur(lab, (7, 7))
            flat = np.linalg.norm(lab - blur, axis=2)
            dist = np.linalg.norm(lab - c, axis=2)
            score = dist + 2 * flat
            score[~im["mask"]] = np.inf
            score[:4, :] = score[-4:, :] = np.inf; score[:, :4] = score[:, -4:] = np.inf
            y, x = np.unravel_index(np.argmin(score), score.shape)
            if best is None or score[y, x] < best[0]:
                best = (score[y, x], im, int(x), int(y))
        _, im, x, y = best
        patch = im["rgb"][y - 2:y + 3, x - 2:x + 3].reshape(-1, 3)
        rgb = tuple(int(v) for v in np.median(patch, axis=0))
        out.append(dict(hex="#%02X%02X%02X" % rgb, name=colour_name(rgb), share=round(float(share[i]), 3),
                        file=str(REF / im["rel"]), x=x, y=y, sample="5x5 median"))
    # light-to-dark is easier to read on a card
    out.sort(key=lambda s: -_hls(tuple(int(s["hex"][j:j + 2], 16) for j in (1, 3, 5)))[1])
    return out


def card(name, swatches, sources, dest):
    W, H = 1024, 320
    im = Image.new("RGB", (W, H), "#F4F1EA")
    d = ImageDraw.Draw(im)
    title = ImageFont.truetype(str(FONT_DIR / "InterDisplay-Bold.otf"), 34)
    lab = ImageFont.truetype(str(FONT_DIR / "Inter-SemiBold.otf"), 17)
    small = ImageFont.truetype(str(FONT_DIR / "Inter-Medium.otf"), 13)
    d.text((32, 22), name, font=title, fill="#1E1A17")
    d.text((W - 32, 34), "BOPIS merch palette · practice", font=small, fill="#6B635A", anchor="ra")
    n = len(swatches); gap = 12; cw = (W - 64 - gap * (n - 1)) // n
    for i, s in enumerate(swatches):
        x = 32 + i * (cw + gap)
        d.rounded_rectangle((x, 76, x + cw, 216), 10, fill=s["hex"], outline="#00000022")
        d.text((x, 226), s["hex"], font=lab, fill="#1E1A17")
        d.text((x, 248), s["name"], font=small, fill="#4A433C")
        files = list(dict.fromkeys(Path(r).name for r, _ in sources))
        tag = f"{files.index(Path(s['file']).name) + 1}: " if len(files) > 1 else ""
        d.text((x, 266), f"{tag}{s['x']},{s['y']}", font=small, fill="#8A8178")
    files = list(dict.fromkeys(Path(r).name for r, _ in sources))
    src = " + ".join((f"{i + 1}: " if len(files) > 1 else "") + f for i, f in enumerate(files))
    d.text((32, H - 26), f"Sampled from {src} (Astra references @ e24008f)", font=small, fill="#6B635A")
    im.save(dest, optimize=True)
    return im.size


def main(argv):
    OUT.mkdir(exist_ok=True)
    slugs = argv or list(BRANDS)
    for slug in slugs:
        name, sources = BRANDS[slug]
        imgs, pts = gather(sources)
        ms = MIN_SHARE.get(slug, 0.015)
        sw = pick(imgs, pts, min_share=ms)
        dest = OUT / f"{slug}.png"
        size = card(name, sw, sources, dest)
        meta = dict(
            brand=name, status="practice",
            sources=[dict(path=str(REF / im["rel"]), commit=SOURCE_COMMIT, sha256=im["sha"],
                          pixels=list(im["size"]), crop=im["box"]) for im in imgs],
            output=dict(path=f"derivatives/merch/swatches/{slug}.png", pixels=list(size)),
            tool=dict(script="derivatives/merch/make_swatches.py",
                      params=dict(space="CIE Lab (OpenCV 8-bit)", k=10, seed=7, max_swatches=6,
                                  min_share=ms, min_delta_e=18, flat_window=7, sample="5x5 median",
                                  alpha_threshold=250)),
            swatches=sw,
        )
        (OUT / f"{slug}.json").write_text(json.dumps(meta, indent=2) + "\n")
        print(slug, " ".join(s["hex"] for s in sw))


if __name__ == "__main__":
    main(sys.argv[1:])

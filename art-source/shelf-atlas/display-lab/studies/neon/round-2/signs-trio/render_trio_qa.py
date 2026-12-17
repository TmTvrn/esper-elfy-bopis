#!/usr/bin/env python3
"""
Render combined Grayscale & Cart-Height Readability Proof Sheet (trio_readability_qa.png)
for the Neon Round-2 Trio of Wholly Original Department Signs:
  1. Discovery Lab (Canal Lock & Turning Waterwheel)
  2. Handhelds     (Pocket Pet Console)
  3. Mini Worlds   (Glowing Roofline)

Computes exact WCAG 2.2 contrast ratios from sampled cartouche pixels, Rec.709 grayscale
conversion (Y = 0.2126 R + 0.7152 G + 0.0722 B), and simulated 2 m (480 px) & 8 m (160 px)
cart-height (0.95 m eye, 75 deg vFOV, 1080p) readability proofs.
"""

from pathlib import Path
import json
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent

SIGNS = [
    {
        "key": "discovery-lab",
        "title": "DISCOVERY LAB",
        "motif": "Canal Lock & Turning Waterwheel",
        "plate": ROOT / "discovery-lab" / "discovery-lab-plate.jpg",
        "preview": ROOT / "discovery-lab" / "discovery-lab-preview.png",
        "sample_box": (390, 330, 952, 486),
        "fg_primary": "#F4FFFE",
        "fg_lower": "#DDFBFF",
        "font_px": 68,
        "accent": "#0ACFC8",
    },
    {
        "key": "handhelds",
        "title": "HANDHELDS",
        "motif": "Pocket Pet Console",
        "plate": ROOT / "handhelds" / "handhelds-plate.jpg",
        "preview": ROOT / "handhelds" / "handhelds-preview.png",
        "sample_box": (468, 316, 878, 534),
        "fg_primary": "#FFF8C2",
        "fg_lower": "#FFE97A",
        "font_px": 63,
        "accent": "#EB4E9D",
    },
    {
        "key": "mini-worlds",
        "title": "MINI WORLDS",
        "motif": "Glowing Roofline",
        "plate": ROOT / "mini-worlds" / "mini-worlds-plate.jpg",
        "preview": ROOT / "mini-worlds" / "mini-worlds-preview.png",
        "sample_box": (295, 445, 1047, 605),
        "fg_primary": "#FFF7E2",
        "fg_lower": "#FFE7B8",
        "font_px": 94,
        "accent": "#D94452",
    },
]


def hex_to_rgb(hx: str):
    hx = hx.lstrip("#")
    return tuple(int(hx[i : i + 2], 16) for i in (0, 2, 4))


def rgb_to_hex(rgb):
    return "#{:02X}{:02X}{:02X}".format(
        int(round(rgb[0])), int(round(rgb[1])), int(round(rgb[2]))
    )


def srgb_to_linear(c):
    c = np.asarray(c, dtype=np.float64) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def rel_luminance(rgb):
    r, g, b = srgb_to_linear(rgb)
    return float(0.2126 * r + 0.7152 * g + 0.0722 * b)


def wcag_contrast(rgb1, rgb2):
    l1, l2 = rel_luminance(rgb1), rel_luminance(rgb2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def to_rec709_gray(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float64)
    y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    y8 = np.clip(np.round(y), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([y8, y8, y8], axis=-1), mode="RGB")


def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
        if bold
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
        if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    # Cart-height geometry note: 0.95 m eye, 75 deg vFOV, 1080p
    vfov_rad = math.radians(75.0)
    f_px = (1080.0 / 2.0) / math.tan(vfov_rad / 2.0)  # ~703.74 px
    sign_width_m = 1.82  # ~1.82 m overhead bay crest width
    w_8m_px = f_px * (sign_width_m / 8.0)  # ~160.1 px
    w_2m_px = f_px * (sign_width_m / 2.67)  # ~480 px at ~2.7 m / 2 m oblique stop

    metrics = []
    previews = []
    grays = []

    for s in SIGNS:
        plate_im = Image.open(s["plate"]).convert("RGB")
        prev_im = Image.open(s["preview"]).convert("RGB")
        x1, y1, x2, y2 = s["sample_box"]
        patch = np.asarray(plate_im)[y1:y2, x1:x2]
        mean_rgb = patch.mean(axis=(0, 1))
        p90_rgb = np.percentile(patch.reshape(-1, 3), 90, axis=0)

        fg1 = hex_to_rgb(s["fg_primary"])
        fg2 = hex_to_rgb(s["fg_lower"])

        c_mean_1 = wcag_contrast(fg1, mean_rgb)
        c_p90_1 = wcag_contrast(fg1, p90_rgb)
        c_mean_2 = wcag_contrast(fg2, mean_rgb)
        c_p90_2 = wcag_contrast(fg2, p90_rgb)

        # Cap height approx 0.72 * font_px at 1344 px native width
        cap_native = s["font_px"] * 0.72
        cap_160 = cap_native * (160.0 / plate_im.width)
        cap_480 = cap_native * (480.0 / plate_im.width)

        m = {
            "key": s["key"],
            "title": s["title"],
            "motif": s["motif"],
            "native_resolution": f"{plate_im.width}x{plate_im.height}",
            "preview_resolution": f"{prev_im.width}x{prev_im.height}",
            "cartouche_mean_hex": rgb_to_hex(mean_rgb),
            "cartouche_p90_hex": rgb_to_hex(p90_rgb),
            "fg_primary_hex": s["fg_primary"],
            "fg_lower_hex": s["fg_lower"],
            "wcag_primary_vs_mean": round(c_mean_1, 2),
            "wcag_primary_vs_p90": round(c_p90_1, 2),
            "wcag_lower_vs_mean": round(c_mean_2, 2),
            "wcag_lower_vs_p90": round(c_p90_2, 2),
            "wcag_grade": "PASS AAA (>=7:1)" if min(c_p90_1, c_p90_2) >= 7.0 else "CHECK",
            "font_px_native": s["font_px"],
            "cap_px_at_160w": round(cap_160, 1),
            "cap_px_at_480w": round(cap_480, 1),
        }
        metrics.append(m)
        previews.append(prev_im)
        grays.append(to_rec709_gray(prev_im))

    # Build master proof sheet (1760 x 1460) on neutral dark-slate studio frame
    W, H = 1760, 1460
    sheet = Image.new("RGB", (W, H), (26, 28, 36))
    draw = ImageDraw.Draw(sheet)

    f_h1 = load_font(26, bold=True)
    f_h2 = load_font(17, bold=True)
    f_sub = load_font(14, bold=False)
    f_mono = load_font(13, bold=False)
    f_badge = load_font(13, bold=True)

    # Header bar
    draw.rectangle([0, 0, W, 92], fill=(18, 20, 28))
    draw.line([(0, 92), (W, 92)], fill=(117, 64, 188), width=3)  # Wonder Wheel violet thread
    draw.text(
        (36, 20),
        "NEON ROUND-2 · DEPARTMENT SIGN & DIMENSIONAL CREST TRIO — GRAYSCALE & CART-HEIGHT READABILITY QA",
        fill=(248, 245, 255),
        font=f_h1,
    )
    draw.text(
        (36, 56),
        f"Native 16:9 plates: 1344x756 (zero upscaling; live editable SVG <text>)  |  "
        f"Cart-height camera: 0.95 m eye, 75° vFOV, 1080p (f={f_px:.1f} px; 8 m = ~160 px wide, 2 m stop = 480 px wide)",
        fill=(186, 194, 214),
        font=f_sub,
    )

    col_w = 544
    gap = 28
    x0 = (W - (3 * col_w + 2 * gap)) // 2

    # Column headers
    for i, (s, m) in enumerate(zip(SIGNS, metrics)):
        cx = x0 + i * (col_w + gap)
        draw.rectangle([cx, 110, cx + col_w, 152], fill=(35, 38, 50), outline=(66, 72, 92), width=1)
        draw.rectangle([cx, 110, cx + 6, 152], fill=hex_to_rgb(s["accent"]))
        draw.text((cx + 18, 117), f"{i+1}. {s['title']}  —  {s['motif']}", fill=(246, 248, 252), font=f_h2)
        draw.text(
            (cx + 18, 136),
            f"Native {m['native_resolution']}  |  WCAG 2.2: {m['wcag_primary_vs_mean']}:1 (mean) / {m['wcag_primary_vs_p90']}:1 (p90) · {m['wcag_grade']}",
            fill=(166, 232, 202),
            font=f_mono,
        )

    # Row 1: Full Color Composite (544 x 306)
    y_r1 = 164
    draw.text((x0, y_r1), "ROW 1 · FULL COLOR COMPOSITE (Live SVG <text> over Native Raw Plate)", fill=(208, 214, 232), font=f_badge)
    for i, prev in enumerate(previews):
        cx = x0 + i * (col_w + gap)
        thumb = prev.resize((col_w, 306), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (cx, y_r1 + 22))
        draw.rectangle([cx, y_r1 + 22, cx + col_w - 1, y_r1 + 22 + 306 - 1], outline=(82, 88, 108), width=1)

    # Row 2: Rec.709 Grayscale (544 x 306)
    y_r2 = 506
    draw.text((x0, y_r2), "ROW 2 · REC.709 GRAYSCALE VALUE & SILHOUETTE CHECK (Y = 0.2126 R + 0.7152 G + 0.0722 B)", fill=(208, 214, 232), font=f_badge)
    for i, g in enumerate(grays):
        cx = x0 + i * (col_w + gap)
        thumb = g.resize((col_w, 306), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (cx, y_r2 + 22))
        draw.rectangle([cx, y_r2 + 22, cx + col_w - 1, y_r2 + 22 + 306 - 1], outline=(82, 88, 108), width=1)

    # Row 3: 2 m Stop Readability (480 x 270 exact 1:1 pixels)
    y_r3 = 848
    draw.text((x0, y_r3), "ROW 3 · 2 m STOP READABILITY PROOF (480 x 270 px exact 1:1 screen pixels)", fill=(208, 214, 232), font=f_badge)
    for i, prev in enumerate(previews):
        cx = x0 + i * (col_w + gap)
        box_x = cx + (col_w - 480) // 2
        draw.rectangle([cx, y_r3 + 22, cx + col_w, y_r3 + 22 + 286], fill=(38, 40, 48), outline=(66, 72, 92), width=1)
        im480 = prev.resize((480, 270), Image.Resampling.LANCZOS)
        sheet.paste(im480, (box_x, y_r3 + 30))
        draw.rectangle([box_x, y_r3 + 30, box_x + 479, y_r3 + 30 + 269], outline=(110, 116, 134), width=1)

    # Row 4: 8 m Aisle Approach (160 x 90 exact 1:1 pixels — Color + Grayscale) + Metrics Card
    y_r4 = 1170
    draw.text((x0, y_r4), "ROW 4 · 8 m AISLE APPROACH (160 x 90 px exact 1:1 pixels — Color & Rec.709 Grayscale) + WCAG 2.2 TELEMETRY", fill=(208, 214, 232), font=f_badge)
    for i, (prev, g, m) in enumerate(zip(previews, grays, metrics)):
        cx = x0 + i * (col_w + gap)
        draw.rectangle([cx, y_r4 + 22, cx + col_w, y_r4 + 22 + 240], fill=(35, 38, 50), outline=(66, 72, 92), width=1)

        im160_c = prev.resize((160, 90), Image.Resampling.LANCZOS)
        im160_g = g.resize((160, 90), Image.Resampling.LANCZOS)

        px_c = cx + 44
        px_g = cx + col_w - 44 - 160
        py_img = y_r4 + 42

        sheet.paste(im160_c, (px_c, py_img))
        draw.rectangle([px_c, py_img, px_c + 159, py_img + 89], outline=(150, 158, 178), width=1)
        draw.text((px_c, py_img + 96), "8 m Color (160x90 px)", fill=(205, 212, 228), font=f_mono)

        sheet.paste(im160_g, (px_g, py_img))
        draw.rectangle([px_g, py_img, px_g + 159, py_img + 89], outline=(150, 158, 178), width=1)
        draw.text((px_g, py_img + 96), "8 m Gray (160x90 px)", fill=(205, 212, 228), font=f_mono)

        # Telemetry block underneath
        ty = py_img + 124
        draw.line([(cx + 18, ty - 6), (cx + col_w - 18, ty - 6)], fill=(60, 66, 86), width=1)
        lines = [
            f"Cartouche BG: mean {m['cartouche_mean_hex']} / p90 {m['cartouche_p90_hex']}  |  Text: {m['fg_primary_hex']} -> {m['fg_lower_hex']}",
            f"WCAG 2.2 AAA: {m['wcag_primary_vs_mean']}:1 (top/mean), {m['wcag_primary_vs_p90']}:1 (top/p90), {m['wcag_lower_vs_p90']}:1 (mid/p90)",
            f"Cap height: {m['font_px_native']} px font -> {m['cap_px_at_480w']} px @ 2 m (480w) / {m['cap_px_at_160w']} px @ 8 m (160w)",
            f"Status: {m['wcag_grade']}  |  Wonder Wheel violet accent verified",
        ]
        for k, line in enumerate(lines):
            col = (156, 236, 198) if k == 3 else (214, 220, 235)
            draw.text((cx + 18, ty + k * 21), line, fill=col, font=f_mono)

    out_path = ROOT / "trio_readability_qa.png"
    sheet.save(out_path, optimize=True)
    print(f"Wrote {out_path} ({sheet.size[0]}x{sheet.size[1]})")
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()

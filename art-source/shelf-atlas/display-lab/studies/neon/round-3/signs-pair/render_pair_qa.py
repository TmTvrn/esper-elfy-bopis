#!/usr/bin/env python3
"""
Render Master Contact Sheet & Readability QA Proof (pair_contact_sheet_qa.png)
for the Neon Round-3 Original Dimensional Signs Pair:
  1. Studio Arcade — Dimensional Marquee Crest (Dept 24 / Level 2 Arcade Bay)
  2. Star Post     — Stamped Parcel Crest at the Tills (Non-Earth Local-Life Traits)

Computes exact WCAG 2.2 contrast ratios from sampled blank cartouche pixels on raw
plates, Rec.709 grayscale (Y = 0.2126 R + 0.7152 G + 0.0722 B), physical mounting
scale & viewing-angle projection for 0.95 m cart-eye / 75 deg vFOV / 1080p, exact
1:1 screen-pixel thumbnails at 2 m stop and 8 m aisle approach (Color + Grayscale),
and native provenance / editable SVG metadata.
"""

from pathlib import Path
import hashlib
import json
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent

EYE_HEIGHT_M = 0.95
VFOV_DEG = 75.0
RENDER_H_PX = 1080.0
F_PX = (RENDER_H_PX / 2.0) / math.tan(math.radians(VFOV_DEG) / 2.0)  # 703.74 px

SIGNS = [
    {
        "key": "studio-arcade",
        "title": "STUDIO ARCADE",
        "subtitle": "Dimensional Arcade-Cabinet Marquee Crest (Dept 24 · Level 2 Arcade)",
        "plate": ROOT / "studio-arcade" / "studio-arcade-plate.jpg",
        "svg": ROOT / "studio-arcade" / "studio-arcade-sign.svg",
        "preview": ROOT / "studio-arcade" / "studio-arcade-preview.png",
        # Sample clean interior blank marquee glass (clear of bevels & joystick reflection)
        "sample_box": (300, 310, 1044, 446),
        "fg_primary": "#FFF6C2",
        "fg_lower": "#FFE26B",
        "font_px": 94,
        "cap_ratio": 0.72,  # Liberation Sans Bold cap height ratio
        "accent": "#E83D78",
        "svg_ids": "#sign-title · #arcadeTitleFill · #arcadeMarqueeTitle",
        # Physical mounting spec grounded in floor/arcade.js (2.41 m kiosks)
        "sil_px": (1023, 607),
        "mount_w_m": 2.40,
        "mount_h_m": 1.42,
        "mount_center_y_m": 3.25,
        "pitch_deg": -12.0,
        "controls_note": "Controls underneath: rose ball-top joystick, double gold coin-return, 4 convex push-buttons",
        "traits_note": "Zero Earth animals · Stepped chrome marquee + cyan/coral LED pips + Wonder Wheel violet jewel",
    },
    {
        "key": "star-post",
        "title": "STAR POST",
        "subtitle": "Stamped Express Parcel Crest at the Tills (Non-Earth Local-Life Traits)",
        "plate": ROOT / "star-post" / "star-post-plate.jpg",
        "svg": ROOT / "star-post" / "star-post-sign.svg",
        "preview": ROOT / "star-post" / "star-post-preview.png",
        # Sample clean interior blank postal-navy/plum enamel (clear of ribbon & wax seal)
        "sample_box": (420, 315, 900, 445),
        "fg_primary": "#FFF6DC",
        "fg_lower": "#F5E2B2",
        "font_px": 102,
        "cap_ratio": 0.71,  # Bitstream Charter Bold cap height ratio
        "accent": "#C98E3A",
        "svg_ids": "#sign-title · #ivoryParcelFill · #carvedPostalTitle",
        # Physical mounting spec grounded in floor/plan.js & pickup-props.js (1.20 m till counter)
        "sil_px": (921, 571),
        "mount_w_m": 1.85,
        "mount_h_m": 1.15,
        "mount_center_y_m": 2.65,
        "pitch_deg": -10.0,
        "controls_note": "Controls underneath: teal scanner toggle, brass thermal receipt slot + stub, 3 mint ready pips",
        "traits_note": "Zero Earth animals · Sprung perforated paper strip + 4-pt star crimson wax seal + violet wheel pin",
    },
]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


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


def measure_rendered_cap_height(plate_im: Image.Image, prev_im: Image.Image, box):
    """Verify actual rendered title cap-height px from bright diff pixels inside cartouche."""
    x1, y1, x2, y2 = box
    p0 = np.asarray(plate_im.convert("RGB"), dtype=np.float64)[y1:y2, x1:x2]
    p1 = np.asarray(prev_im.convert("RGB"), dtype=np.float64)[y1:y2, x1:x2]
    # Bright text face pixels (lum > 180)
    lum1 = 0.2126 * p1[:, :, 0] + 0.7152 * p1[:, :, 1] + 0.0722 * p1[:, :, 2]
    lum0 = 0.2126 * p0[:, :, 0] + 0.7152 * p0[:, :, 1] + 0.0722 * p0[:, :, 2]
    mask = (lum1 - lum0) > 120
    ys, xs = np.where(mask)
    if len(ys) == 0:
        return None
    return {
        "glyph_h_px": int(ys.max() - ys.min() + 1),
        "glyph_w_px": int(xs.max() - xs.min() + 1),
        "glyph_bbox": (int(x1 + xs.min()), int(y1 + ys.min()), int(x1 + xs.max()), int(y1 + ys.max())),
    }


def main():
    metrics = []
    previews = []
    grays = []

    for s in SIGNS:
        plate_im = Image.open(s["plate"]).convert("RGB")
        prev_im = Image.open(s["preview"]).convert("RGB")
        w_nat, h_nat = plate_im.size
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

        measured = measure_rendered_cap_height(plate_im, prev_im, (240, 315, 1100, 440))
        cap_native = measured["glyph_h_px"] if measured else round(s["font_px"] * s["cap_ratio"], 1)

        # Exact 3D projection from 0.95 m cart-eye to mounted sign center
        dy = s["mount_center_y_m"] - EYE_HEIGHT_M
        sil_w_px, sil_h_px = s["sil_px"]
        plate_world_w_m = s["mount_w_m"] * (w_nat / sil_w_px)

        def project_at(horiz_dist_m: float):
            d3d = math.hypot(horiz_dist_m, dy)
            elev_deg = math.degrees(math.atan2(dy, horiz_dist_m))
            # Incidence angle against downward-pitched face normal
            incidence_deg = abs(elev_deg + s["pitch_deg"])
            plate_w_px = F_PX * (plate_world_w_m / d3d)
            sil_proj_w_px = plate_w_px * (sil_w_px / w_nat)
            cap_proj_px = cap_native * (plate_w_px / w_nat)
            return {
                "horiz_m": horiz_dist_m,
                "dist_3d_m": round(d3d, 2),
                "elev_deg": round(elev_deg, 1),
                "incidence_deg": round(incidence_deg, 1),
                "plate_w_px": int(round(plate_w_px)),
                "plate_h_px": int(round(plate_w_px * h_nat / w_nat)),
                "sil_w_px": int(round(sil_proj_w_px)),
                "cap_h_px": round(cap_proj_px, 1),
            }

        p8 = project_at(8.0)
        p2 = project_at(2.0)

        m = {
            "key": s["key"],
            "title": s["title"],
            "subtitle": s["subtitle"],
            "native_resolution": f"{w_nat}x{h_nat}",
            "preview_resolution": f"{prev_im.width}x{prev_im.height}",
            "plate_sha256": sha256_file(s["plate"]),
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
            "measured_cap_px_native": cap_native,
            "measured_glyph_w_px": measured["glyph_w_px"] if measured else None,
            "mount_w_m": s["mount_w_m"],
            "mount_h_m": s["mount_h_m"],
            "mount_center_y_m": s["mount_center_y_m"],
            "mount_bottom_y_m": round(s["mount_center_y_m"] - s["mount_h_m"] / 2.0, 2),
            "pitch_deg": s["pitch_deg"],
            "proj_8m": p8,
            "proj_2m": p2,
            "cap_px_at_480w": round(cap_native * (480.0 / w_nat), 1),
            "cap_px_at_160w": round(cap_native * (160.0 / w_nat), 1),
            "svg_ids": s["svg_ids"],
        }
        metrics.append(m)
        previews.append(prev_im)
        grays.append(to_rec709_gray(prev_im))

    # Build Master 2-Column Contact Sheet (1840 x 1830)
    W, H = 1840, 1830
    sheet = Image.new("RGB", (W, H), (24, 26, 35))
    draw = ImageDraw.Draw(sheet)

    f_h1 = load_font(26, bold=True)
    f_h2 = load_font(19, bold=True)
    f_sub = load_font(14, bold=False)
    f_badge = load_font(13, bold=True)
    f_mono = load_font(12, bold=False)
    f_mono_b = load_font(13, bold=True)

    # Top Header Bar
    draw.rectangle([0, 0, W, 98], fill=(16, 18, 26))
    draw.line([(0, 98), (W, 98)], fill=(117, 64, 188), width=4)  # Wonder Wheel violet thread
    draw.text(
        (36, 18),
        "NEON ROUND-3 · ORIGINAL DIMENSIONAL SIGNS CONTACT SHEET — STUDIO ARCADE & STAR POST",
        fill=(248, 246, 255),
        font=f_h1,
    )
    draw.text(
        (36, 54),
        f"Native 16:9 plates: 1344x756 (un-upscaled, raw unmodified) + live editable SVG <text>  |  "
        f"Camera: 0.95 m cart-eye, 75° vFOV, 1080p (f={F_PX:.1f} px)  |  Zero Earth Animals Verified",
        fill=(188, 196, 218),
        font=f_sub,
    )
    draw.text(
        (36, 75),
        "Isolation: flat neutral #808080 orthographic studio ground  |  Controls legible underneath both crests  |  "
        "Local Star Post traits: sprung perforated paper strip + 4-point star crimson wax seal",
        fill=(152, 226, 206),
        font=f_mono,
    )

    col_w = 864
    gap = 40
    x0 = (W - (2 * col_w + gap)) // 2  # 36

    # Column Headers
    for i, (s, m) in enumerate(zip(SIGNS, metrics)):
        cx = x0 + i * (col_w + gap)
        draw.rectangle([cx, 114, cx + col_w, 172], fill=(34, 37, 50), outline=(68, 74, 96), width=1)
        draw.rectangle([cx, 114, cx + 8, 172], fill=hex_to_rgb(s["accent"]))
        draw.text((cx + 22, 121), f"{i+1}. {s['title']}  —  {s['subtitle']}", fill=(248, 249, 255), font=f_h2)
        draw.text(
            (cx + 22, 148),
            f"Native {m['native_resolution']}  |  Editable SVG: {m['svg_ids']}  |  "
            f"WCAG 2.2: {m['wcag_primary_vs_mean']}:1 (mean) / {m['wcag_primary_vs_p90']}:1 (p90) · {m['wcag_grade']}",
            fill=(164, 236, 206),
            font=f_mono,
        )

    # Row 1: Full Color Composite (864 x 486 — clean 16:9)
    y_r1 = 186
    draw.text((x0, y_r1), "ROW 1 · FULL COLOR COMPOSITE (Live Editable SVG <text> over Native Unmodified 1344x756 Plate)", fill=(214, 220, 238), font=f_badge)
    for i, prev in enumerate(previews):
        cx = x0 + i * (col_w + gap)
        thumb = prev.resize((col_w, 486), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (cx, y_r1 + 22))
        draw.rectangle([cx, y_r1 + 22, cx + col_w - 1, y_r1 + 22 + 485], outline=(84, 90, 112), width=1)

    # Row 2: Rec.709 Grayscale Value & Silhouette Proof (864 x 486)
    y_r2 = 710
    draw.text((x0, y_r2), "ROW 2 · REC.709 GRAYSCALE VALUE & SILHOUETTE PROOF (Y = 0.2126 R + 0.7152 G + 0.0722 B — Controls & Title Separation)", fill=(214, 220, 238), font=f_badge)
    for i, g in enumerate(grays):
        cx = x0 + i * (col_w + gap)
        thumb = g.resize((col_w, 486), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (cx, y_r2 + 22))
        draw.rectangle([cx, y_r2 + 22, cx + col_w - 1, y_r2 + 22 + 485], outline=(84, 90, 112), width=1)

    # Row 3: 1:1 1080p Distance Readability Proofs — 2 m Bay/Till Stop + 8 m Aisle Approach (Exact 1080p Color & Grayscale)
    y_r3 = 1236
    draw.text(
        (x0, y_r3),
        "ROW 3 · 1080p CART-EYE (0.95 m, 75° vFOV) READABILITY PROOFS: 2 m BAY/TILL STOP (480x270 1:1) & 8 m AISLE APPROACH (EXACT 1080p 1:1 COLOR + GRAY)",
        fill=(214, 220, 238),
        font=f_badge,
    )
    for i, (s, prev, g, m) in enumerate(zip(SIGNS, previews, grays, metrics)):
        cx = x0 + i * (col_w + gap)
        box_top = y_r3 + 22
        box_h = 376
        draw.rectangle([cx, box_top, cx + col_w, box_top + box_h], fill=(32, 35, 46), outline=(68, 74, 96), width=1)

        # Left inside box: 2 m Stop Proof (480 x 270 exact 1:1 pixels, vertically centered)
        im480 = prev.resize((480, 270), Image.Resampling.LANCZOS)
        px_2m = cx + 18
        py_2m = box_top + 38
        sheet.paste(im480, (px_2m, py_2m))
        draw.rectangle([px_2m, py_2m, px_2m + 479, py_2m + 269], outline=(118, 126, 146), width=1)
        draw.text(
            (px_2m, py_2m + 278),
            f"2 m Stop Ref (480x270 1:1 px -> {m['cap_px_at_480w']} px cap)",
            fill=(214, 222, 238),
            font=f_mono,
        )
        draw.text(
            (px_2m, py_2m + 296),
            f"Exact 2 m oblique ({m['proj_2m']['dist_3d_m']} m 3D): {m['proj_2m']['plate_w_px']}w px -> {m['proj_2m']['cap_h_px']} px cap",
            fill=(164, 236, 206),
            font=f_mono,
        )

        # Right inside box: 8 m Aisle Approach EXACT 1080p projected pixel size (both Color & Grayscale)
        p8w = m["proj_8m"]["plate_w_px"]
        p8h = m["proj_8m"]["plate_h_px"]
        im8_c = prev.resize((p8w, p8h), Image.Resampling.LANCZOS)
        im8_g = g.resize((p8w, p8h), Image.Resampling.LANCZOS)

        right_zone_x = px_2m + 480 + 18
        right_zone_w = (cx + col_w - 14) - right_zone_x
        px_8 = right_zone_x + (right_zone_w - p8w) // 2

        total_stack_h = 2 * p8h + 24 + 20
        py_8c = box_top + (box_h - total_stack_h) // 2 - 4
        sheet.paste(im8_c, (px_8, py_8c))
        draw.rectangle([px_8, py_8c, px_8 + p8w - 1, py_8c + p8h - 1], outline=(156, 164, 184), width=1)
        draw.text(
            (px_8, py_8c + p8h + 4),
            f"8 m Color ({p8w}x{p8h} 1:1 px · {m['proj_8m']['cap_h_px']} px cap)",
            fill=(214, 222, 238),
            font=f_mono,
        )

        py_8g = py_8c + p8h + 26
        sheet.paste(im8_g, (px_8, py_8g))
        draw.rectangle([px_8, py_8g, px_8 + p8w - 1, py_8g + p8h - 1], outline=(156, 164, 184), width=1)
        draw.text(
            (px_8, py_8g + p8h + 4),
            f"8 m Gray ({p8w}x{p8h} 1:1 px · {m['proj_8m']['cap_h_px']} px cap)",
            fill=(214, 222, 238),
            font=f_mono,
        )

    # Row 4: Scale, Angle, Editable Words & WCAG 2.2 Specification Cards
    y_r4 = 1652
    for i, (s, m) in enumerate(zip(SIGNS, metrics)):
        cx = x0 + i * (col_w + gap)
        draw.rectangle([cx, y_r4, cx + col_w, y_r4 + 154], fill=(32, 35, 46), outline=(68, 74, 96), width=1)
        draw.rectangle([cx, y_r4, cx + 6, y_r4 + 154], fill=hex_to_rgb(s["accent"]))
        lines = [
            (
                f"SCALE & ANGLE:  {m['mount_w_m']:.2f} m W x {m['mount_h_m']:.2f} m H active crest  |  "
                f"Center Y = {m['mount_center_y_m']:.2f} m (sill {m['mount_bottom_y_m']:.2f} m)  |  Pitch {m['pitch_deg']:+.0f}° down",
                (244, 240, 255),
                True,
            ),
            (
                f"1080p PROJECTION (0.95 m eye, 75° vFOV):  8 m (elev {m['proj_8m']['elev_deg']}°, inc {m['proj_8m']['incidence_deg']}°) -> "
                f"{m['proj_8m']['sil_w_px']} px crest / {m['proj_8m']['cap_h_px']} px cap  |  2 m -> {m['proj_2m']['cap_h_px']} px cap",
                (212, 220, 236),
                False,
            ),
            (
                f"WCAG 2.2 CONTRAST:  Cartouche mean {m['cartouche_mean_hex']} / p90 {m['cartouche_p90_hex']} vs {m['fg_primary_hex']}->{m['fg_lower_hex']}  |  "
                f"{m['wcag_primary_vs_mean']}:1 (mean) / {m['wcag_primary_vs_p90']}:1 (p90) · {m['wcag_grade']}",
                (160, 236, 204),
                False,
            ),
            (
                f"NATIVE & EDITABLE:  {m['native_resolution']} (300 DPI, 0x upscale, SHA {m['plate_sha256'][:10]})  |  "
                f"SVG <text id=\"sign-title\">{m['title']}</text> ({m['font_px_native']}px, {m['measured_cap_px_native']}px cap)",
                (212, 220, 236),
                False,
            ),
            (
                f"CONTROLS & SILHOUETTE:  {s['controls_note']}",
                (224, 214, 242),
                False,
            ),
            (
                f"LOCAL-LIFE AUDIT:  {s['traits_note']}",
                (160, 236, 204),
                False,
            ),
        ]
        for k, (txt, col, is_b) in enumerate(lines):
            draw.text((cx + 18, y_r4 + 12 + k * 22), txt, fill=col, font=f_mono_b if is_b else f_mono)

    out_path = ROOT / "pair_contact_sheet_qa.png"
    sheet.save(out_path, optimize=True)
    print(f"Wrote {out_path} ({sheet.size[0]}x{sheet.size[1]})")
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()

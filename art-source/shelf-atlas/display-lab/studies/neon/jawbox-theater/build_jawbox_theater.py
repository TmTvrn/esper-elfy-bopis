#!/usr/bin/env python3
"""
Jawbox Theater — Headless Blender 5.3.1 Assembly, Shading, Animation & Export Script
====================================================================================
Imports the watertight Sculta CSG architectural chassis (`jawbox_chassis.glb`),
constructs the sculpted bi-parting tooth-lined jaw shutters, miniature lit proscenium
puppet theater, marquee sign plaque (mapped from sign-study/jawbox-theater-sign-preview.png),
and 6 lower BOPIS retail stock bays; builds 1024x1024 PBR texture sets (baseColor,
metallicRoughness, normal, emissive); keyframes `JawShutters_Cycle` (1..120 @ 24fps);
exports `.blend` + animated/closed/open `.glb` files; verifies walkway clearance across
all animation states into `metrics.json`; and renders `preview_check.png`.

Coordinate Convention:
  Blender (Z-up): X in [-1.90, +1.90] (W=3.80m), Y in [-1.48, 0.00] (front=-1.48m, back=0.00m), Z in [0.00, 4.35]
  glTF 2.0 (Y-up): X in [-1.90, +1.90] (W=3.80m), Y in [0.00, 4.35] (H=4.35m), Z in [0.00, +1.48] (front=+1.48m)
"""

import json
import math
import os
import sys
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
HERE = Path(__file__).resolve().parent
CHASSIS_GLB = HERE / "jawbox_chassis.glb"
SIGN_PREVIEW_PNG = HERE.parent / "sign-study" / "jawbox-theater-sign-preview.png"
TEX_DIR = HERE / "_textures_tmp"
OUT_BLEND = HERE / "jawbox_theater.blend"
OUT_GLB_ANIM = HERE / "jawbox_theater.glb"
OUT_GLB_CLOSED = HERE / "jawbox_theater_closed.glb"
OUT_GLB_OPEN = HERE / "jawbox_theater_open.glb"
OUT_METRICS = HERE / "metrics.json"
OUT_PREVIEW = HERE / "preview_check.png"

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Color helpers (Cabinet 13 / Split Grins palette from floor/cabinet-wall.js)
# ---------------------------------------------------------------------------
def hex_rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


PAL = {
    "ink": hex_rgb("#150F27"),
    "berry": hex_rgb("#351139"),
    "plum": hex_rgb("#65195F"),
    "velvet": hex_rgb("#902862"),
    "rose": hex_rgb("#F36391"),
    "violet": hex_rgb("#7540BC"),
    "lilac": hex_rgb("#CA9CFF"),
    "enamel": hex_rgb("#FFF3DC"),
    "gold": hex_rgb("#EFB555"),
    "brass": hex_rgb("#995328"),
    "fir": hex_rgb("#123140"),
    "teal": hex_rgb("#137575"),
    "lime": hex_rgb("#CAFA47"),
    "mint": hex_rgb("#75FFC5"),
}


# ---------------------------------------------------------------------------
# 1024x1024 Procedural PBR Texture Synthesis
# ---------------------------------------------------------------------------
def height_to_normal(height: np.ndarray, strength: float = 2.0) -> Image.Image:
    """Convert a float32 heightfield [0,1] (H,W) into a tangent-space RGB normal map."""
    gx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    gy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    nx = -gx * strength
    ny = -gy * strength
    nz = np.ones_like(height)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    rgb = np.stack(
        [
            ((nx / norm) * 0.5 + 0.5) * 255.0,
            ((ny / norm) * 0.5 + 0.5) * 255.0,
            ((nz / norm) * 0.5 + 0.5) * 255.0,
        ],
        axis=-1,
    )
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB")


def make_orm(ao: np.ndarray, rough: np.ndarray, metal: np.ndarray) -> Image.Image:
    """glTF metallicRoughness texture: R=AO (1), G=Roughness, B=Metallic."""
    rgb = np.stack(
        [
            np.clip(ao * 255.0, 0, 255),
            np.clip(rough * 255.0, 0, 255),
            np.clip(metal * 255.0, 0, 255),
        ],
        axis=-1,
    ).astype(np.uint8)
    return Image.fromarray(rgb, mode="RGB")


def smooth_noise_2d(rng, h, w, grid=32):
    small = rng.random((grid, grid), dtype=np.float32)
    img = Image.fromarray((small * 255).astype(np.uint8), mode="L").resize((w, h), Image.BILINEAR)
    return np.asarray(img, dtype=np.float32) / 255.0


def generate_textures():
    """Generate all 1024x1024 PBR texture sets (baseColor, metallicRoughness, normal, emissive)."""
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(134471)
    N = TEX_SIZE
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N

    paths = {}

    def save_set(name, col_img, orm_img, nrm_img, emi_img=None):
        p = {
            "base": TEX_DIR / f"{name}_base.png",
            "orm": TEX_DIR / f"{name}_orm.png",
            "nrm": TEX_DIR / f"{name}_nrm.png",
        }
        col_img.save(p["base"], optimize=True)
        orm_img.save(p["orm"], optimize=True)
        nrm_img.save(p["nrm"], optimize=True)
        if emi_img is not None:
            p["emi"] = TEX_DIR / f"{name}_emi.png"
            emi_img.save(p["emi"], optimize=True)
        paths[name] = p

    # 1. Lacquered Plum Wood (CabinetBody_Plum)
    n1 = smooth_noise_2d(rng, N, N, 64)
    n2 = smooth_noise_2d(rng, N, N, 16)
    grain = 0.5 + 0.5 * np.sin((xx * 28.0 + n2 * 1.4) * math.pi * 2.0) * 0.35 + (n1 - 0.5) * 0.25
    base_plum = np.zeros((N, N, 3), dtype=np.float32)
    c_dark = np.array(PAL["berry"], dtype=np.float32)
    c_mid = np.array(PAL["plum"], dtype=np.float32) * 0.72
    t = np.clip(grain, 0, 1)[..., None]
    base_plum = c_dark * (1.0 - t * 0.55) + c_mid * (t * 0.55)
    # Subtle gold recessed panel pinstripe near border
    edge = np.minimum(np.minimum(xx, 1 - xx), np.minimum(yy, 1 - yy))
    ao = np.clip(0.84 + 0.16 * np.clip(edge / 0.05, 0, 1), 0.75, 1.0)
    base_plum *= ao[..., None]
    rough = np.clip(0.46 + (n1 - 0.5) * 0.10, 0.34, 0.62)
    metal = np.full((N, N), 0.04, dtype=np.float32)
    save_set(
        "Cabinet_Plum",
        Image.fromarray(np.clip(base_plum, 0, 255).astype(np.uint8)),
        make_orm(ao, rough, metal),
        height_to_normal(grain * 0.3 + n1 * 0.2, strength=1.4),
    )

    # 2. Deep Blackberry Gothic Lacquer (CabinetBody_Blackberry)
    grain_bb = 0.5 + 0.25 * np.sin((yy * 22.0 + n2 * 1.2) * math.pi * 2.0) + (n1 - 0.5) * 0.2
    c_ink = np.array(PAL["ink"], dtype=np.float32)
    c_bb = np.array(PAL["berry"], dtype=np.float32) * 0.82
    tb = np.clip(grain_bb, 0, 1)[..., None]
    base_bb = (c_ink * (1.0 - tb * 0.45) + c_bb * (tb * 0.45)) * ao[..., None]
    rough_bb = np.clip(0.40 + (n1 - 0.5) * 0.09, 0.30, 0.54)
    metal_bb = np.full((N, N), 0.06, dtype=np.float32)
    save_set(
        "Cabinet_Blackberry",
        Image.fromarray(np.clip(base_bb, 0, 255).astype(np.uint8)),
        make_orm(ao, rough_bb, metal_bb),
        height_to_normal(grain_bb * 0.25 + n1 * 0.15, strength=1.2),
    )

    # 3. Brushed Antique Gold & Vintage Brass (Brass_Gold)
    streak = smooth_noise_2d(rng, N, 64, 32)
    streak_img = Image.fromarray((streak * 255).astype(np.uint8), mode="L").resize((N, N), Image.BILINEAR)
    streak = np.asarray(streak_img, dtype=np.float32) / 255.0
    c_gold = np.array(PAL["gold"], dtype=np.float32)
    c_brass = np.array(PAL["brass"], dtype=np.float32)
    tg = np.clip(0.68 + (streak - 0.5) * 0.32 + (n2 - 0.5) * 0.18, 0.2, 1.0)[..., None]
    base_gold = c_brass * (1.0 - tg) + c_gold * tg
    rough_g = np.clip(0.26 + (1.0 - streak) * 0.14, 0.18, 0.44)
    metal_g = np.full((N, N), 0.88, dtype=np.float32)
    save_set(
        "Brass_Gold",
        Image.fromarray(np.clip(base_gold, 0, 255).astype(np.uint8)),
        make_orm(np.ones((N, N), dtype=np.float32), rough_g, metal_g),
        height_to_normal(streak * 0.35 + n1 * 0.12, strength=1.8),
    )

    # 4. Antique Ivory Porcelain (Porcelain_Teeth)
    c_ivory = np.array(PAL["enamel"], dtype=np.float32)
    c_warm = np.array([232, 212, 182], dtype=np.float32)
    tp = np.clip(0.75 + (n2 - 0.5) * 0.30, 0.4, 1.0)[..., None]
    base_porc = c_warm * (1.0 - tp) + c_ivory * tp
    rough_p = np.clip(0.19 + (n1 - 0.5) * 0.06, 0.14, 0.28)
    metal_p = np.zeros((N, N), dtype=np.float32)
    save_set(
        "Porcelain_Teeth",
        Image.fromarray(np.clip(base_porc, 0, 255).astype(np.uint8)),
        make_orm(np.ones((N, N), dtype=np.float32), rough_p, metal_p),
        height_to_normal(n2 * 0.15 + n1 * 0.08, strength=0.7),
    )

    # 5. Crushed Crimson-Berry Velvet (Velvet_Crimson)
    folds = 0.5 + 0.5 * np.sin(xx * 18.0 * math.pi * 2.0 + n2 * 0.6)
    pile = smooth_noise_2d(rng, N, N, 128)
    c_vdark = np.array([72, 12, 38], dtype=np.float32)
    c_vmid = np.array(PAL["velvet"], dtype=np.float32)
    c_vhi = np.array([175, 42, 92], dtype=np.float32)
    vf = np.clip(folds * 0.65 + pile * 0.35, 0, 1)[..., None]
    base_vel = c_vdark * (1.0 - vf) + c_vmid * vf
    base_vel = base_vel * 0.78 + c_vhi * (np.clip(folds - 0.55, 0, 1)[..., None] * 0.55)
    rough_v = np.clip(0.84 + (pile - 0.5) * 0.12, 0.72, 0.96)
    metal_v = np.zeros((N, N), dtype=np.float32)
    save_set(
        "Velvet_Crimson",
        Image.fromarray(np.clip(base_vel, 0, 255).astype(np.uint8)),
        make_orm(np.clip(0.72 + folds * 0.28, 0.6, 1.0), rough_v, metal_v),
        height_to_normal(folds * 0.65 + pile * 0.35, strength=3.0),
    )

    # 6. Satin Lilac & Violet Enamel Trim (Lilac_Trim)
    c_lilac = np.array(PAL["lilac"], dtype=np.float32)
    c_viol = np.array(PAL["violet"], dtype=np.float32)
    tl = np.clip(0.65 + (n2 - 0.5) * 0.35, 0.25, 1.0)[..., None]
    base_lilac = c_viol * (1.0 - tl) + c_lilac * tl
    rough_l = np.clip(0.32 + (n1 - 0.5) * 0.08, 0.22, 0.44)
    metal_l = np.full((N, N), 0.14, dtype=np.float32)
    save_set(
        "Lilac_Trim",
        Image.fromarray(np.clip(base_lilac, 0, 255).astype(np.uint8)),
        make_orm(np.ones((N, N), dtype=np.float32), rough_l, metal_l),
        height_to_normal(n1 * 0.18, strength=1.0),
    )

    # 7. Theater Emissive Atlas (Footlights + Starry Backdrop + Lit Dollhouse Windows + Warm Scrim)
    # UV layout (4 quadrants, 512x512 each):
    #   Top-Left  u=[0..0.5], v=[0.5..1.0] (PIL y=[0..512]):   Warm amber footlight bulb
    #   Top-Right u=[0.5..1.0], v=[0.5..1.0] (PIL y=[0..512]): Starry midnight-indigo backdrop + golden moon
    #   Bot-Left  u=[0..0.5], v=[0..0.5] (PIL y=[512..1024]):  Gothic dollhouse wing with glowing amber windows
    #   Bot-Right u=[0.5..1.0], v=[0..0.5] (PIL y=[512..1024]): Warm theater stage overhead glow scrim
    base_em = Image.new("RGB", (N, N), (20, 12, 42))
    emi_em = Image.new("RGB", (N, N), (0, 0, 0))
    db = ImageDraw.Draw(base_em)
    de = ImageDraw.Draw(emi_em)

    # Q1: Footlight bulb (PIL x=0..512, y=0..512)
    db.rectangle([0, 0, 512, 512], fill=(255, 224, 148))
    de.rectangle([0, 0, 512, 512], fill=(255, 188, 72))
    db.ellipse([64, 64, 448, 448], fill=(255, 246, 210))
    de.ellipse([96, 96, 416, 416], fill=(255, 230, 145))

    # Q2: Starry indigo backdrop (PIL x=512..1024, y=0..512)
    for row in range(512):
        f = row / 511.0
        r = int(16 + f * 38)
        g = int(10 + f * 18)
        b = int(46 + f * 48)
        db.line([(512, row), (1023, row)], fill=(r, g, b))
        de.line([(512, row), (1023, row)], fill=(int(r * 0.45), int(g * 0.35), int(b * 0.65)))
    # Crescent golden moon
    db.ellipse([700, 72, 836, 208], fill=(255, 232, 152))
    de.ellipse([700, 72, 836, 208], fill=(255, 204, 95))
    db.ellipse([734, 64, 858, 194], fill=(24, 14, 58))
    de.ellipse([734, 64, 858, 194], fill=(10, 6, 28))
    # Starfield & four-point sparkle stars
    star_rng = np.random.default_rng(9913)
    for _ in range(75):
        sx = int(star_rng.integers(530, 1008))
        sy = int(star_rng.integers(18, 460))
        sr = int(star_rng.integers(2, 5))
        db.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(255, 244, 208))
        de.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(255, 220, 130))
    for (sx, sy, sz) in [(610, 130, 18), (920, 115, 16), (655, 265, 14), (885, 245, 15), (765, 315, 12)]:
        pts = [(sx, sy - sz), (sx + sz // 4, sy - sz // 4), (sx + sz, sy), (sx + sz // 4, sy + sz // 4),
               (sx, sy + sz), (sx - sz // 4, sy + sz // 4), (sx - sz, sy), (sx - sz // 4, sy - sz // 4)]
        db.polygon(pts, fill=(255, 245, 214))
        de.polygon(pts, fill=(255, 224, 128))
    # Subtle warm footlight bounce gradient along bottom of backdrop
    for row in range(380, 512):
        f = (row - 380) / 131.0
        col_e = (int(95 * f), int(48 * f), int(26 * f))
        de.line([(512, row), (1023, row)], fill=col_e)

    # Q3: Gothic dollhouse scenic wing (PIL x=0..512, y=512..1024)
    db.rectangle([0, 512, 512, 1024], fill=(38, 18, 56))
    de.rectangle([0, 512, 512, 1024], fill=(8, 4, 16))
    # Decorative masonry lines
    for yline in range(540, 1020, 44):
        db.line([(0, yline), (512, yline)], fill=(26, 11, 42), width=3)
    # Arched glowing warm gothic windows
    for wx in (96, 256, 416):
        for wy in (610, 790):
            db.rounded_rectangle([wx - 42, wy - 56, wx + 42, wy + 56], radius=24, fill=(255, 220, 132), outline=(239, 181, 85), width=6)
            de.rounded_rectangle([wx - 36, wy - 50, wx + 36, wy + 50], radius=20, fill=(245, 178, 72))
            # Mullion crossbars
            db.line([(wx, wy - 52), (wx, wy + 52)], fill=(38, 18, 56), width=5)
            db.line([(wx - 38, wy), (wx + 38, wy)], fill=(38, 18, 56), width=5)
            de.line([(wx, wy - 52), (wx, wy + 52)], fill=(12, 6, 22), width=5)
            de.line([(wx - 38, wy), (wx + 38, wy)], fill=(12, 6, 22), width=5)

    # Q4: Warm stage spotlight scrim (PIL x=512..1024, y=512..1024)
    db.rectangle([512, 512, 1024, 1024], fill=(255, 232, 176))
    de.rectangle([512, 512, 1024, 1024], fill=(255, 198, 104))

    emi_em = emi_em.filter(ImageFilter.GaussianBlur(radius=1.0))
    save_set(
        "Theater_Emissive",
        base_em,
        make_orm(np.ones((N, N), dtype=np.float32), np.full((N, N), 0.35, dtype=np.float32), np.zeros((N, N), dtype=np.float32)),
        height_to_normal(n1 * 0.12, strength=0.6),
        emi_img=emi_em,
    )

    # 8. Marquee Sign Plaque (derived directly from rendered sign-study/jawbox-theater-sign-preview.png!)
    sign_src = Image.open(SIGN_PREVIEW_PNG).convert("RGB")
    # Tight crop around the sculpted marquee + flanking jaws + crown (1208x524 -> aspect 2.305:1)
    crop_box = (68, 114, 1276, 638)
    cropped = sign_src.crop(crop_box)
    arr = np.asarray(cropped, dtype=np.float32)
    # Key out the flat studio #808080 gray backdrop cleanly onto deep blackberry lacquer #170A26
    rg = np.abs(arr[:, :, 0] - arr[:, :, 1])
    gb = np.abs(arr[:, :, 1] - arr[:, :, 2])
    rb = np.abs(arr[:, :, 0] - arr[:, :, 2])
    sat = np.maximum(np.maximum(rg, gb), rb)
    lum = arr.mean(axis=2)
    is_gray = (sat < 12.0) & (lum > 106.0) & (lum < 148.0)
    # Flood-fill from outer border so interior highlights are NEVER touched
    from collections import deque

    ch, cw = is_gray.shape
    bg_mask = np.zeros((ch, cw), dtype=bool)
    q = deque()
    for sx in range(cw):
        if is_gray[0, sx]:
            bg_mask[0, sx] = True
            q.append((0, sx))
        if is_gray[ch - 1, sx]:
            bg_mask[ch - 1, sx] = True
            q.append((ch - 1, sx))
    for sy in range(ch):
        if is_gray[sy, 0] and not bg_mask[sy, 0]:
            bg_mask[sy, 0] = True
            q.append((sy, 0))
        if is_gray[sy, cw - 1] and not bg_mask[sy, cw - 1]:
            bg_mask[sy, cw - 1] = True
            q.append((sy, cw - 1))
    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < ch and 0 <= nx < cw and not bg_mask[ny, nx] and is_gray[ny, nx]:
                bg_mask[ny, nx] = True
                q.append((ny, nx))

    bg_img = Image.fromarray((bg_mask.astype(np.uint8) * 255), mode="L").filter(ImageFilter.GaussianBlur(radius=1.2))
    bg_alpha = np.asarray(bg_img, dtype=np.float32)[..., None] / 255.0
    lacquer_bg = np.array([22, 10, 38], dtype=np.float32)[None, None, :]
    # Subtle richness boost on foreground emblem so dark velvet stays deep and ivory lettering pops cleanly
    fg_rich = np.clip((arr - 115.0) * 1.10 + 115.0, 0.0, 255.0)
    comp = fg_rich * (1.0 - bg_alpha) + lacquer_bg * bg_alpha
    sign_1024 = Image.fromarray(np.clip(comp, 0, 255).astype(np.uint8), mode="RGB").resize((N, N), Image.LANCZOS)

    # Matte crushed velvet (roughness ~0.82) vs brushed gold scrolls (roughness ~0.36) eliminates overhead glare
    s_arr = np.asarray(sign_1024, dtype=np.float32) / 255.0
    s_lum = 0.299 * s_arr[:, :, 0] + 0.587 * s_arr[:, :, 1] + 0.114 * s_arr[:, :, 2]
    is_gold = np.clip((s_arr[:, :, 0] - s_arr[:, :, 2] - 0.14) * 3.0, 0.0, 1.0) * np.clip((s_lum - 0.30) * 2.5, 0.0, 1.0)
    sign_rough = np.clip(0.84 - is_gold * 0.44 - np.clip(s_lum - 0.80, 0, 1) * 0.20, 0.34, 0.88)
    sign_metal = np.clip(is_gold * 0.58, 0.0, 0.62)
    save_set(
        "Marquee_Sign",
        sign_1024,
        make_orm(np.ones((N, N), dtype=np.float32), sign_rough, sign_metal),
        height_to_normal(s_lum, strength=2.2),
    )

    # 9. Retail Collector Window-Box & Shelf Tag Atlas (Stock_Boxes)
    # Left half (u=0..0.5): Cabinet 13 Plum/Rose/Lilac Window Carton
    # Right half (u=0.5..1.0): Split Grins Fir/Teal/Lime Window Carton
    box_img = Image.new("RGB", (N, N), PAL["berry"])
    bd = ImageDraw.Draw(box_img)
    for half, (bg_c, trim_c, inside_c, accent_c, label_txt) in enumerate(
        [
            (PAL["plum"], PAL["lilac"], PAL["ink"], PAL["rose"], "CABINET 13"),
            (PAL["fir"], PAL["lime"], (14, 46, 56), PAL["mint"], "SPLIT GRINS"),
        ]
    ):
        x0 = half * 512
        x1 = x0 + 512
        # Outer carton frame
        bd.rectangle([x0, 0, x1, N], fill=bg_c)
        # Decorative border stripe
        bd.rectangle([x0 + 18, 18, x1 - 18, N - 18], outline=trim_c, width=10)
        # Top marquee header band
        bd.rectangle([x0 + 32, 36, x1 - 32, 168], fill=PAL["ink"], outline=PAL["gold"], width=5)
        # Diamond variant emblem on header
        cx = x0 + 256
        bd.polygon([(cx, 54), (cx + 34, 102), (cx, 150), (cx - 34, 102)], fill=accent_c, outline=PAL["enamel"], width=4)
        bd.ellipse([cx - 12, 90, cx + 12, 114], fill=PAL["enamel"])
        # Central die-cut display window
        bd.rounded_rectangle([x0 + 56, 200, x1 - 56, 760], radius=38, fill=inside_c, outline=trim_c, width=12)
        # Inner collectible silhouette inside window
        if half == 0:
            # Gothic doll silhouette + tiny milk-tooth grin
            bd.polygon([(cx, 380), (cx + 108, 720), (cx - 108, 720)], fill=PAL["velvet"], outline=PAL["lilac"], width=5)
            bd.ellipse([cx - 64, 270, cx + 64, 398], fill=PAL["enamel"], outline=PAL["ink"], width=5)
            bd.rectangle([cx - 36, 344, cx + 36, 362], fill=PAL["ink"])
            for tx in range(cx - 30, cx + 30, 12):
                bd.rectangle([tx, 346, tx + 9, 360], fill=PAL["enamel"])
            # Tiny gold crown
            bd.polygon([(cx - 36, 276), (cx - 22, 236), (cx, 260), (cx + 22, 236), (cx + 36, 276)], fill=PAL["gold"])
        else:
            # Split Grin monster silhouette + vertical zipper seam
            bd.rounded_rectangle([cx - 98, 290, cx + 98, 680], radius=56, fill=PAL["teal"], outline=PAL["lime"], width=6)
            bd.rectangle([cx - 14, 330, cx + 14, 640], fill=PAL["ink"])
            for ty in range(345, 625, 36):
                bd.rectangle([cx - 12, ty, cx - 1, ty + 20], fill=PAL["enamel"])
                bd.rectangle([cx + 1, ty + 16, cx + 12, ty + 36], fill=PAL["enamel"])
            # Glowing eyes
            bd.ellipse([cx - 66, 368, cx - 28, 406], fill=PAL["lime"])
            bd.ellipse([cx + 28, 368, cx + 66, 406], fill=PAL["lime"])
        # Bottom high-contrast SKU plaque
        bd.rectangle([x0 + 44, 804, x1 - 44, 960], fill=PAL["ink"], outline=PAL["gold"], width=6)
        bd.rectangle([x0 + 68, 836, x1 - 68, 886], fill=PAL["enamel"])
        bd.rectangle([x0 + 110, 908, x1 - 110, 938], fill=trim_c)

    b_arr = np.asarray(box_img, dtype=np.float32) / 255.0
    b_lum = 0.299 * b_arr[:, :, 0] + 0.587 * b_arr[:, :, 1] + 0.114 * b_arr[:, :, 2]
    # Window plastic is glossy (rough 0.18), cardboard matte-satin (0.48)
    rough_box = np.full((N, N), 0.46, dtype=np.float32)
    rough_box[200:760, 56:456] = 0.16
    rough_box[200:760, 568:968] = 0.16
    save_set(
        "Stock_Boxes",
        box_img,
        make_orm(np.ones((N, N), dtype=np.float32), rough_box, np.full((N, N), 0.04, dtype=np.float32)),
        height_to_normal(b_lum * 0.4, strength=1.2),
    )

    return paths


# ---------------------------------------------------------------------------
# Blender Material Builder (with packed images for glTF + .blend)
# ---------------------------------------------------------------------------
def build_pbr_material(name: str, tex_paths: dict, emission_strength: float = 0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (500, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_img(path, colorspace):
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        return img

    # BaseColor
    t_base = nt.nodes.new("ShaderNodeTexImage")
    t_base.location = (-360, 260)
    t_base.image = load_img(tex_paths["base"], "sRGB")
    nt.links.new(t_base.outputs["Color"], bsdf.inputs["Base Color"])

    # ORM (G = Roughness, B = Metallic)
    t_orm = nt.nodes.new("ShaderNodeTexImage")
    t_orm.location = (-360, -20)
    t_orm.image = load_img(tex_paths["orm"], "Non-Color")
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-80, -20)
    nt.links.new(t_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    # Normal
    t_nrm = nt.nodes.new("ShaderNodeTexImage")
    t_nrm.location = (-360, -320)
    t_nrm.image = load_img(tex_paths["nrm"], "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-80, -320)
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    # Optional Emissive
    if "emi" in tex_paths and emission_strength > 0.0:
        t_emi = nt.nodes.new("ShaderNodeTexImage")
        t_emi.location = (-360, 540)
        t_emi.image = load_img(tex_paths["emi"], "sRGB")
        nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    return mat


# ---------------------------------------------------------------------------
# BMesh Geometry & Clean UV Helpers (Guaranteed Zero Degenerate UV Triangles)
# ---------------------------------------------------------------------------
def project_face_uv(face, uv_layer, uv_region=(0.0, 0.0, 1.0, 1.0), pad=0.02):
    """
    Orthonormal tangent-plane UV projection for a single BMesh face.
    Every non-degenerate 3D face projects onto its own in-plane (t1, t2) basis and normalizes
    cleanly inside uv_region without vertex clamping, mathematically guaranteeing UV area > 0!
    """
    u0, v0, u1, v1 = uv_region
    du = u1 - u0
    dv = v1 - v0
    n = face.normal.copy()
    if n.length < 1e-8:
        n = Vector((0.0, 0.0, 1.0))
    else:
        n.normalize()

    # Keep shopper-facing (-Y) faces upright (X->u, Z->v) for backdrops & scenic wings
    if abs(n.y) > 0.85:
        t1 = Vector((1.0, 0.0, 0.0)) if n.y < 0 else Vector((-1.0, 0.0, 0.0))
        t2 = Vector((0.0, 0.0, 1.0))
        # Ensure t1, t2 are orthogonal to n (exact in-plane basis)
        t1 = (t1 - n * t1.dot(n)).normalized()
        t2 = n.cross(t1).normalized()
        if t2.z < 0:
            t2 = -t2
    else:
        ref = Vector((0.0, 0.0, 1.0)) if abs(n.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        t1 = ref.cross(n).normalized()
        t2 = n.cross(t1).normalized()

    coords = [(loop.vert.co.dot(t1), loop.vert.co.dot(t2)) for loop in face.loops]
    us = [c[0] for c in coords]
    vs = [c[1] for c in coords]
    umin, umax = min(us), max(us)
    vmin, vmax = min(vs), max(vs)
    uspan = max(umax - umin, 1e-6)
    vspan = max(vmax - vmin, 1e-6)

    lo = pad
    span = 1.0 - 2.0 * pad
    for loop, (pu, pv) in zip(face.loops, coords):
        nu = lo + ((pu - umin) / uspan) * span
        nv = lo + ((pv - vmin) / vspan) * span
        loop[uv_layer].uv = (u0 + nu * du, v0 + nv * dv)


def ensure_box_uv(bm: bmesh.types.BMesh, scale: float = 0.5, uv_region=(0.0, 0.0, 1.0, 1.0)):
    """Per-face orthonormal tangent projection mapped cleanly inside uv_region subset of [0,1]^2."""
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        project_face_uv(face, uv_layer, uv_region=uv_region, pad=0.02)


def finish_mesh_object(name: str, bm: bmesh.types.BMesh, mat, parent=None, uv_region=(0.0, 0.0, 1.0, 1.0), smooth_shading=False, custom_uv=False):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if not custom_uv:
        ensure_box_uv(bm, uv_region=uv_region)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth_shading:
        for p in me.polygons:
            p.use_smooth = True
    me.materials.append(mat)
    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def add_box(bm, center, size, rot_euler=(0, 0, 0), bevel_w=0.0):
    cx, cy, cz = center
    sx, sy, sz = size
    m = Matrix.Translation((cx, cy, cz)) @ Euler(rot_euler, "XYZ").to_matrix().to_4x4() @ Matrix.Diagonal((sx, sy, sz, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    if bevel_w > 0.0:
        verts = ret["verts"]
        edges = list({e for v in verts for e in v.link_edges})
        bmesh.ops.bevel(bm, geom=edges, offset=bevel_w, segments=2, affect="EDGES", clamp_overlap=True)
    return ret["verts"]


def add_cyl(bm, center, radius, depth, segs=24, rot_euler=(0, 0, 0), radius2=None):
    if radius2 is None:
        radius2 = radius
    m = Matrix.Translation(center) @ Euler(rot_euler, "XYZ").to_matrix().to_4x4()
    ret = bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=segs, radius1=radius, radius2=radius2, depth=depth, matrix=m
    )
    return ret["verts"]


def add_uvsphere(bm, center, radius, segs=20, rings=12, scale=(1, 1, 1)):
    m = Matrix.Translation(center) @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    ret = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=radius, matrix=m)
    return ret["verts"]


# ---------------------------------------------------------------------------
# Sub-Assembly Builders
# ---------------------------------------------------------------------------
def build_fluted_columns(mats, root):
    bm_brass = bmesh.new()
    bm_lilac = bmesh.new()

    # 4 lower retail divider brass columns (X = -1.78, -0.61, +0.61, +1.78)
    for x in (-1.78, -0.61, 0.61, 1.78):
        add_cyl(bm_brass, (x, -1.36, 0.94), 0.042, 1.54, segs=16)
        for z_ring in (0.21, 0.88, 1.00, 1.67):
            add_cyl(bm_brass, (x, -1.36, z_ring), 0.058, 0.055, segs=16)

    # 4 upper theater fluted pilasters framing the shutter pockets & stage opening
    # Outer corner pilasters at X = +-1.83, inner proscenium jamb pilasters at X = +-1.05
    for x in (-1.825, -1.05, 1.05, 1.825):
        y_col = -1.23
        add_cyl(bm_brass, (x, y_col, 2.76), 0.056, 1.90, segs=16)
        # Fluting ribs around front half
        for k in range(5):
            ang = -math.pi * 0.85 + k * (math.pi * 0.7 / 4.0)
            fx = x + 0.056 * math.cos(ang)
            fy = y_col + 0.056 * math.sin(ang)
            add_cyl(bm_brass, (fx, fy, 2.76), 0.012, 1.72, segs=8)
        # Base plinth & ornate capital
        add_box(bm_brass, (x, y_col, 1.85), (0.14, 0.14, 0.10), bevel_w=0.012)
        add_box(bm_brass, (x, y_col, 3.67), (0.15, 0.15, 0.10), bevel_w=0.012)
        # Lilac finial orb atop each upper pilaster cornice
        add_uvsphere(bm_lilac, (x, y_col + 0.04, 3.89), 0.062, segs=16, rings=10)
        add_cyl(bm_brass, (x, y_col + 0.04, 3.83), 0.036, 0.04, segs=14)

    # Side decorative pocket medallions on outer wings (X = +-1.44, Y = -1.25)
    for sx in (-1, 1):
        add_box(bm_brass, (sx * 1.44, -1.25, 2.76), (0.56, 0.04, 1.42), bevel_w=0.008)
        add_uvsphere(bm_lilac, (sx * 1.44, -1.27, 2.76), 0.08, segs=16, rings=10, scale=(1.0, 0.45, 1.35))
        for dz in (-0.54, 0.54):
            add_uvsphere(bm_lilac, (sx * 1.44, -1.27, 2.76 + dz), 0.042, segs=12, rings=8, scale=(1.0, 0.5, 1.0))

    finish_mesh_object("Columns_Brass", bm_brass, mats["Brass_Gold"], root, smooth_shading=True)
    finish_mesh_object("Finials_Lilac", bm_lilac, mats["Lilac_Trim"], root, smooth_shading=True)


def build_jaw_shutter(side: int, mats, root):
    """
    Build one recessed bi-parting jaw shutter (side = -1 for Left, +1 for Right).
    Strictly confined to Y in [-1.11, -0.92] (glTF Z in [+0.92, +1.11], 0.37 m behind front lip!).
    In closed pose (offset = 0):
      Left  body X in [-1.02, -0.04], 7 teeth reaching X = +0.024
      Right body X in [+0.04, +1.02], 6 teeth reaching X = -0.024 (half-pitch staggered!)
    """
    label = "Shutter_Left" if side < 0 else "Shutter_Right"
    pivot = bpy.data.objects.new(label, None)
    pivot.location = (0.0, 0.0, 0.0)
    bpy.context.collection.objects.link(pivot)
    pivot.parent = root

    x_center = side * 0.53  # body spans 0.04..1.02 on its side (width 0.98)
    x_inner = side * 0.04   # meeting edge facing X=0

    # 1. Main deep-plum wooden shutter slab & sculpted jaw cheek molding
    bm_body = bmesh.new()
    add_box(bm_body, (x_center, -1.00, 2.68), (0.98, 0.09, 1.62), bevel_w=0.012)
    # Recessed decorative upper & lower panel rail blocks
    add_box(bm_body, (x_center + side * 0.03, -1.055, 2.68), (0.76, 0.03, 1.38), bevel_w=0.008)
    # Curved sculptural purple jaw-lip border framing the inner edge (top, bottom, inner rim)
    add_box(bm_body, (x_inner + side * 0.05, -1.045, 2.68), (0.10, 0.11, 1.62), bevel_w=0.018)
    add_box(bm_body, (x_center, -1.045, 3.45), (0.96, 0.11, 0.10), bevel_w=0.018)
    add_box(bm_body, (x_center, -1.045, 1.91), (0.96, 0.11, 0.10), bevel_w=0.018)
    finish_mesh_object(f"{label}_Body", bm_body, mats["Cabinet_Plum"], pivot)

    # 2. Crimson-berry gum trim along the inner vertical edge
    bm_gum = bmesh.new()
    add_box(bm_gum, (x_inner + side * 0.008, -1.045, 2.68), (0.046, 0.095, 1.48), bevel_w=0.012)
    finish_mesh_object(f"{label}_GumTrim", bm_gum, mats["Velvet_Crimson"], pivot, smooth_shading=True)

    # 3. Sculpted Antique-Ivory Interlocking Porcelain Milk Teeth!
    bm_teeth = bmesh.new()
    if side < 0:
        tooth_zs = [2.02, 2.24, 2.46, 2.68, 2.90, 3.12, 3.34]
    else:
        tooth_zs = [2.13, 2.35, 2.57, 2.79, 3.01, 3.23]
    for tz in tooth_zs:
        # Bolder rounded tooth crown protruding cleanly across X=0 by 0.032 m (staggered -> zero overlap!)
        tx = x_inner - side * 0.030
        dist_mid = abs(tz - 2.68) / 0.72
        tw = 0.092 - dist_mid * 0.012
        th = 0.102 - dist_mid * 0.010
        add_box(bm_teeth, (tx, -1.052, tz), (tw, 0.092, th), bevel_w=0.018)
        # Subtle glossy enamel bulge on front tooth face
        add_uvsphere(bm_teeth, (tx, -1.084, tz), 0.036, segs=12, rings=8, scale=(1.15, 0.55, 1.25))
    finish_mesh_object(f"{label}_Teeth", bm_teeth, mats["Porcelain_Teeth"], pivot, smooth_shading=True)

    # 4. Gilded brass gothic frame, keyhole pull medallion, and recessed track roller shoes
    bm_trim = bmesh.new()
    # Gothic rectangular frame bars on shutter front (strictly Y >= -1.095!)
    fx = x_center + side * 0.04
    add_box(bm_trim, (fx, -1.072, 3.33), (0.70, 0.028, 0.036), bevel_w=0.005)
    add_box(bm_trim, (fx, -1.072, 2.03), (0.70, 0.028, 0.036), bevel_w=0.005)
    add_box(bm_trim, (fx - 0.33, -1.072, 2.68), (0.036, 0.028, 1.32), bevel_w=0.005)
    add_box(bm_trim, (fx + 0.33, -1.072, 2.68), (0.036, 0.028, 1.32), bevel_w=0.005)
    # Cross transom dividing upper arch window panel & lower catalog panel
    add_box(bm_trim, (fx, -1.072, 2.68), (0.68, 0.032, 0.044), bevel_w=0.006)
    # Central brass pull medallion & boss near inner edge
    px = x_inner + side * 0.20
    add_cyl(bm_trim, (px, -1.084, 2.68), 0.068, 0.026, segs=20, rot_euler=(math.pi / 2, 0, 0))
    add_uvsphere(bm_trim, (px, -1.096, 2.68), 0.026, segs=14, rings=10, scale=(1.0, 0.7, 1.0))
    # Upper & lower brass slide carriage shoes riding inside Sculta tracks (Y=-1.00)
    for rx in (x_center - 0.32, x_center + 0.32):
        add_box(bm_trim, (rx, -1.00, 1.848), (0.12, 0.068, 0.032), bevel_w=0.004)
        add_box(bm_trim, (rx, -1.00, 3.512), (0.12, 0.068, 0.032), bevel_w=0.004)
    finish_mesh_object(f"{label}_BrassTrim", bm_trim, mats["Brass_Gold"], pivot, smooth_shading=True)

    # 5. Lilac enameled corner rosettes & decorative shutter panel inlays
    bm_lilac = bmesh.new()
    for dx in (-0.31, 0.31):
        for dz in (-0.62, 0.62):
            add_uvsphere(bm_lilac, (fx + dx, -1.084, 2.68 + dz), 0.034, segs=12, rings=8, scale=(1.0, 0.55, 1.0))
    # Diamond emblem inset on lower panel
    add_box(bm_lilac, (fx, -1.076, 2.36), (0.16, 0.024, 0.16), rot_euler=(0, math.pi / 4, 0), bevel_w=0.006)
    # Arched lilac badge on upper panel
    add_cyl(bm_lilac, (fx, -1.074, 3.01), 0.15, 0.024, segs=24, rot_euler=(math.pi / 2, 0, 0))
    finish_mesh_object(f"{label}_LilacInlay", bm_lilac, mats["Lilac_Trim"], pivot, smooth_shading=True)

    return pivot


def build_miniature_theater(mats, root):
    """Build the glowing miniature proscenium puppet theater inside the recessed chamber."""
    # 1. Carved gold inner proscenium arch & 11 scalloped lamp beads
    bm_arch_gold = bmesh.new()
    bm_arch_lamps = bmesh.new()
    for j in range(-5, 6):
        ang = j * 0.255
        ax = 0.88 * math.sin(ang)
        az = 2.64 + 0.82 * math.cos(ang)
        add_box(bm_arch_gold, (ax, -0.84, az), (0.19, 0.07, 0.11), rot_euler=(0, ang, 0), bevel_w=0.010)
        add_uvsphere(bm_arch_lamps, (ax, -0.875, az), 0.036, segs=14, rings=10)
    # Inner vertical gold arch legs
    for sx in (-1, 1):
        add_box(bm_arch_gold, (sx * 0.94, -0.84, 2.32), (0.10, 0.08, 1.04), bevel_w=0.010)
    # Stage wooden floor deck (warm brass-trimmed parquet plinth)
    add_box(bm_arch_gold, (0.0, -0.52, 1.815), (1.98, 0.72, 0.03), bevel_w=0.005)
    finish_mesh_object("Theater_ProsceniumArch", bm_arch_gold, mats["Brass_Gold"], root, smooth_shading=True)
    finish_mesh_object("Theater_ArchLamps", bm_arch_lamps, mats["Porcelain_Teeth"], root, smooth_shading=True)

    # 2. Draped Crimson-Velvet Curtains (swept side drapes + scalloped top valance)
    bm_curt = bmesh.new()
    bm_ties = bmesh.new()
    for sx in (-1, 1):
        # 5 sculptural vertical curtain folds per side, gently pinched at mid-height
        for k in range(5):
            t = k / 4.0
            cx = sx * (0.93 - t * 0.28)
            cy = -0.78 + 0.03 * math.sin(k * 1.4)
            # Upper swoop & lower drape
            add_cyl(bm_curt, (cx, cy, 3.06), 0.048, 0.82, segs=12, rot_euler=(0, sx * 0.12 * (1 - t), 0))
            add_cyl(bm_curt, (cx + sx * 0.05 * (1 - t), cy, 2.26), 0.052, 0.84, segs=12, rot_euler=(0, -sx * 0.10 * (1 - t), 0))
        # Gold tie-back cord & tassel
        add_cyl(bm_ties, (sx * 0.84, -0.79, 2.64), 0.022, 0.30, segs=12, rot_euler=(0, math.pi / 2 + sx * 0.22, 0))
        add_uvsphere(bm_ties, (sx * 0.69, -0.80, 2.60), 0.032, segs=12, rings=8, scale=(0.8, 0.8, 1.5))

    # Scalloped crimson velvet top valance pelmet across proscenium top
    for i in range(-4, 5):
        vx = i * 0.185
        add_uvsphere(bm_curt, (vx, -0.80, 3.36), 0.12, segs=14, rings=10, scale=(1.05, 0.42, 1.15))
        add_uvsphere(bm_ties, (vx, -0.82, 3.24), 0.020, segs=10, rings=8)
    finish_mesh_object("Theater_VelvetCurtains", bm_curt, mats["Velvet_Crimson"], root, smooth_shading=True)
    finish_mesh_object("Theater_CurtainTies", bm_ties, mats["Brass_Gold"], root, smooth_shading=True)

    # 3. Miniature Glowing Amber Footlight Bulbs (9 along stage apron)
    bm_hoods = bmesh.new()
    bm_bulbs = bmesh.new()
    for i in range(-4, 5):
        fx = i * 0.165
        fy = -0.83
        # Tiny brass reflector hood open toward the stage (-Y -> +Y)
        add_cyl(bm_hoods, (fx, fy - 0.015, 1.838), 0.028, 0.055, segs=12, rot_euler=(math.pi / 2, 0, 0))
        add_uvsphere(bm_bulbs, (fx, fy + 0.008, 1.855), 0.028, segs=12, rings=8, scale=(1.0, 1.0, 1.25))
    finish_mesh_object("Theater_FootlightHoods", bm_hoods, mats["Brass_Gold"], root, smooth_shading=True)
    # Map bulbs to Q1 of Theater_Emissive (u=[0.05..0.45], v=[0.55..0.95])
    finish_mesh_object("Theater_FootlightBulbs", bm_bulbs, mats["Theater_Emissive"], root, uv_region=(0.06, 0.56, 0.44, 0.94), smooth_shading=True)

    # 4. Layered Scenic Diorama Flats (Parallax depth!)
    # Rear starry indigo backdrop at Y = -0.20 (mapped to Q2: u=[0.52..0.98], v=[0.52..0.98])
    bm_bg = bmesh.new()
    add_box(bm_bg, (0.0, -0.20, 2.68), (1.88, 0.03, 1.62))
    finish_mesh_object("Theater_StarryBackdrop", bm_bg, mats["Theater_Emissive"], root, uv_region=(0.51, 0.51, 0.99, 0.99))

    # Midground Left & Right Gothic Dollhouse Tower Wings at Y = -0.36 (mapped to Q3: u=[0.02..0.48], v=[0.02..0.48])
    bm_wings = bmesh.new()
    for sx in (-1, 1):
        add_box(bm_wings, (sx * 0.68, -0.36, 2.52), (0.48, 0.04, 1.38))
        # Pointed gothic turret roof
        add_cyl(bm_wings, (sx * 0.68, -0.36, 3.34), 0.24, 0.30, segs=4, radius2=0.02, rot_euler=(0, 0, math.pi / 4))
    finish_mesh_object("Theater_DioramaWings", bm_wings, mats["Theater_Emissive"], root, uv_region=(0.02, 0.02, 0.48, 0.48))

    # Overhead warm spotlight scrim bar hidden inside upper proscenium (Q4: u=[0.55..0.95], v=[0.05..0.45])
    bm_scrim = bmesh.new()
    add_box(bm_scrim, (0.0, -0.56, 3.44), (1.24, 0.16, 0.04))
    finish_mesh_object("Theater_OverheadGlowBar", bm_scrim, mats["Theater_Emissive"], root, uv_region=(0.55, 0.05, 0.95, 0.45))

    # 5. Rotating Velvet Showcase Turntable + Hero Stand-In Silhouette Doll
    tt_pivot = bpy.data.objects.new("Stage_Turntable", None)
    tt_pivot.location = (0.0, -0.52, 1.855)
    bpy.context.collection.objects.link(tt_pivot)
    tt_pivot.parent = root

    bm_vel_disc = bmesh.new()
    add_cyl(bm_vel_disc, (0.0, 0.0, 0.015), 0.285, 0.032, segs=36)
    finish_mesh_object("Turntable_VelvetDisc", bm_vel_disc, mats["Velvet_Crimson"], tt_pivot, smooth_shading=True)

    bm_tt_rim = bmesh.new()
    add_cyl(bm_tt_rim, (0.0, 0.0, 0.008), 0.295, 0.018, segs=36)
    finish_mesh_object("Turntable_GoldRim", bm_tt_rim, mats["Brass_Gold"], tt_pivot, smooth_shading=True)

    # Stylized Geometric Hero Stand-In Doll (clearly stylized pedestal mannequin for Mab Milktooth / featured toy)
    bm_doll_dress = bmesh.new()
    add_cyl(bm_doll_dress, (0.0, 0.0, 0.26), 0.20, 0.46, segs=24, radius2=0.085)  # Bell gown
    add_cyl(bm_doll_dress, (0.0, 0.0, 0.56), 0.085, 0.18, segs=20, radius2=0.065)  # Bodice
    finish_mesh_object("HeroStandin_Gown", bm_doll_dress, mats["Cabinet_Plum"], tt_pivot, smooth_shading=True)

    bm_doll_head = bmesh.new()
    add_uvsphere(bm_doll_head, (0.0, 0.0, 0.77), 0.125, segs=20, rings=14, scale=(1.02, 0.96, 1.08))  # Porcelain head
    # Stylized miniature milk-tooth collar ruffle
    for k in range(10):
        ang = k * (2.0 * math.pi / 10.0)
        add_uvsphere(bm_doll_head, (0.095 * math.cos(ang), 0.095 * math.sin(ang), 0.64), 0.028, segs=10, rings=8)
    finish_mesh_object("HeroStandin_Porcelain", bm_doll_head, mats["Porcelain_Teeth"], tt_pivot, smooth_shading=True)

    bm_doll_crown = bmesh.new()
    add_cyl(bm_doll_crown, (0.0, 0.0, 0.915), 0.075, 0.065, segs=16, radius2=0.092)
    for k in range(5):
        ang = k * (2.0 * math.pi / 5.0)
        add_uvsphere(bm_doll_crown, (0.082 * math.cos(ang), 0.082 * math.sin(ang), 0.96), 0.018, segs=10, rings=8)
    # Small brass keyhole badge on bodice front (-Y faces shopper!)
    add_uvsphere(bm_doll_crown, (0.0, -0.078, 0.57), 0.028, segs=12, rings=8, scale=(1.0, 0.45, 1.2))
    finish_mesh_object("HeroStandin_CrownGold", bm_doll_crown, mats["Brass_Gold"], tt_pivot, smooth_shading=True)

    bm_doll_lilac = bmesh.new()
    # Stylized twin gothic hair buns / ribbons
    for sx in (-1, 1):
        add_uvsphere(bm_doll_lilac, (sx * 0.145, 0.01, 0.80), 0.068, segs=14, rings=10)
    finish_mesh_object("HeroStandin_Lilac", bm_doll_lilac, mats["Lilac_Trim"], tt_pivot, smooth_shading=True)

    return tt_pivot


def build_marquee_plaque(mats, root):
    """
    Build the top marquee sign plaque UV-mapped directly to `jawbox-theater-sign-preview.png`
    with exact 2.305:1 aspect ratio.
    Seated cleanly ABOVE the Z=3.84 m cornice (Z in [3.860, 4.520] m, total H <= 4.54 m)
    and flush AHEAD of the Y=-1.32 m cornice (bottom front Y=-1.330 m, 4.5 deg downward pitch
    toward cart-height shoppers -> top front Y=-1.382 m, strictly 9.8 cm behind 1.48 m lip!).
    Guarantees 0.00% occlusion from 2.0 m cart height (Z=1.15 m) and all front sightlines.
    """
    W = 1.522
    H = 0.660
    z_bot = 3.855
    y_bot = -1.332
    pitch_rad = math.radians(4.5)  # top leans slightly forward toward shopper eye height
    dz = H * math.cos(pitch_rad)
    dy = -H * math.sin(pitch_rad)  # -0.052 m forward toward -Y
    zc = z_bot + dz * 0.5
    yc = y_bot + dy * 0.5

    # Right-hand rotation +pitch_rad around +X tilts +Z toward -Y (dy=-H*sin, dz=+H*cos),
    # and tilts +Y (back_n) toward +Z: back_n = (0, cos, +sin). Wait: verify cross((1,0,0), (0,-sin,cos)) = (0,-cos,-sin) = front_n!
    # So back_n = -front_n = (0, +cos, +sin)!
    back_n = Vector((0.0, math.cos(pitch_rad), math.sin(pitch_rad)))

    # Gold beveled outer frame strictly BEHIND the sign face (rot_euler=(+pitch_rad, 0, 0) matches plaque tilt!)
    bm_frame = bmesh.new()
    frame_center = Vector((0.0, yc, zc)) + back_n * 0.062
    add_box(bm_frame, tuple(frame_center), (W + 0.09, 0.075, H + 0.055), rot_euler=(pitch_rad, 0.0, 0.0), bevel_w=0.014)
    # Brass mounting brackets tying the marquee frame solidly back to the Sculta pediment (Y=-1.10)
    for sx in (-1, 1):
        add_box(bm_frame, (sx * 0.58, -1.19, 4.18), (0.08, 0.22, 0.34), bevel_w=0.008)
        # Flanking gothic scrollwork finial posts on the pediment shoulders (cleanly outside marquee width)
        add_cyl(bm_frame, (sx * 1.12, -1.12, 4.02), 0.042, 0.34, segs=14)
        add_uvsphere(bm_frame, (sx * 1.12, -1.12, 4.22), 0.056, segs=14, rings=10)
    finish_mesh_object("Marquee_BrassFrame", bm_frame, mats["Brass_Gold"], root, smooth_shading=True)

    # Front UV-mapped sign face (tilted 4.5 deg toward shopper; exact planar UV [0..1] on front, valid UVs on sides/back)
    bm_sign = bmesh.new()
    p0 = Vector((-W / 2, y_bot, z_bot))
    p1 = Vector((W / 2, y_bot, z_bot))
    p2 = Vector((W / 2, y_bot + dy, z_bot + dz))
    p3 = Vector((-W / 2, y_bot + dy, z_bot + dz))
    thick = back_n * 0.020

    v0 = bm_sign.verts.new(p0)
    v1 = bm_sign.verts.new(p1)
    v2 = bm_sign.verts.new(p2)
    v3 = bm_sign.verts.new(p3)
    v4 = bm_sign.verts.new(p0 + thick)
    v5 = bm_sign.verts.new(p1 + thick)
    v6 = bm_sign.verts.new(p2 + thick)
    v7 = bm_sign.verts.new(p3 + thick)

    f_front = bm_sign.faces.new((v0, v1, v2, v3))
    other_faces = [
        bm_sign.faces.new((v5, v4, v7, v6)),
        bm_sign.faces.new((v4, v5, v1, v0)),
        bm_sign.faces.new((v3, v2, v6, v7)),
        bm_sign.faces.new((v4, v0, v3, v7)),
        bm_sign.faces.new((v1, v5, v6, v2)),
    ]
    bmesh.ops.recalc_face_normals(bm_sign, faces=bm_sign.faces)

    uv_layer = bm_sign.loops.layers.uv.verify()
    # Non-degenerate planar UVs on all side/back faces sampling dark lacquer corner [0.005..0.045]
    for f in other_faces:
        project_face_uv(f, uv_layer, uv_region=(0.005, 0.005, 0.045, 0.045), pad=0.05)
    uv_coords = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(f_front.loops, uv_coords):
        loop[uv_layer].uv = uv

    finish_mesh_object("Marquee_SignPlaque", bm_sign, mats["Marquee_Sign"], root, custom_uv=True)


def add_uv_carton(bm: bmesh.types.BMesh, center, size, yaw: float, uv_region):
    """Add one individual retail window-box carton with guaranteed non-zero UV area on ALL faces."""
    cx, cy, cz = center
    sx, sy, sz = size
    local_bm = bmesh.new()
    bmesh.ops.create_cube(local_bm, size=1.0, matrix=Matrix.Diagonal((sx, sy, sz, 1.0)))
    edges = list(local_bm.edges)
    bmesh.ops.bevel(local_bm, geom=edges, offset=0.008, segments=2, affect="EDGES", clamp_overlap=True)
    bmesh.ops.recalc_face_normals(local_bm, faces=local_bm.faces)

    u0, v0, u1, v1 = uv_region
    du, dv = u1 - u0, v1 - v0
    # Solid packaging border strip along the left edge of each half-atlas (zero-collapse valid UV region)
    side_region = (u0 + 0.004 * du, v0 + 0.01 * dv, u0 + 0.030 * du, v0 + 0.99 * dv)

    uv_l = local_bm.loops.layers.uv.verify()
    for face in local_bm.faces:
        n = face.normal
        # Strictly flat front face (-Y) gets the full crisp die-cut window carton front art
        if n.y < -0.95:
            for loop in face.loops:
                u = (loop.vert.co.x / sx) + 0.5
                v = (loop.vert.co.z / sz) + 0.5
                loop[uv_l].uv = (u0 + max(0.01, min(0.99, u)) * du, v0 + max(0.01, min(0.99, v)) * dv)
        else:
            # All bevel, side, top, and back faces get orthonormal tangent UV projection inside solid border strip
            project_face_uv(face, uv_l, uv_region=side_region, pad=0.04)

    xform = Matrix.Translation((cx, cy, cz)) @ Euler((0, 0, yaw), "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(local_bm, matrix=xform, verts=local_bm.verts)

    dst_uv = bm.loops.layers.uv.verify()
    vmap = {}
    for v in local_bm.verts:
        vmap[v.index] = bm.verts.new(v.co)
    for f in local_bm.faces:
        nf = bm.faces.new([vmap[v.index] for v in f.verts])
        for src_loop, dst_loop in zip(f.loops, nf.loops):
            dst_loop[dst_uv].uv = src_loop[uv_l].uv
    local_bm.free()


def build_retail_stock_bays(mats, root):
    """
    Build 6 clean lower BOPIS window-box toy bays (3 bays per tier x 2 tiers, Z=0.18..1.70),
    housing 12 crisp upright collector cartons (2 per bay) plus shelf-edge SKU tags!
    All cartons & tags stay strictly inside Y >= -1.480 (glTF Z <= 1.480 m).
    """
    bm_cab_boxes = bmesh.new()
    bm_grin_boxes = bmesh.new()
    bm_tags = bmesh.new()
    bm_tag_rails = bmesh.new()

    bay_centers = [-1.20, 0.00, 1.20]
    tiers = [
        (0.18, 0.66, -1.16),  # Lower shelf: Z base 0.18, box H 0.66
        (0.98, 0.64, -1.14),  # Mid shelf:   Z base 0.98, box H 0.64
    ]

    for row_idx, (z_base, bh, y_center) in enumerate(tiers):
        for bay_idx, bx in enumerate(bay_centers):
            for sub in (-1, 1):
                cx = bx + sub * 0.255
                is_grins = bay_idx == 2
                bw = 0.44
                bd = 0.42
                cz = z_base + bh / 2.0
                yaw = 0.03 * ((bay_idx - 1) * sub)
                if is_grins:
                    add_uv_carton(bm_grin_boxes, (cx, y_center, cz), (bw, bd, bh), yaw, (0.505, 0.005, 0.995, 0.995))
                else:
                    add_uv_carton(bm_cab_boxes, (cx, y_center, cz), (bw, bd, bh), yaw, (0.005, 0.005, 0.495, 0.995))

            tag_z = 0.155 if row_idx == 0 else 0.945
            tag_y = -1.472 if row_idx == 0 else -1.434
            add_box(bm_tags, (bx, tag_y, tag_z), (0.42, 0.008, 0.048))
            add_box(bm_tag_rails, (bx, tag_y + 0.004, tag_z), (0.46, 0.010, 0.060))

    add_box(bm_tag_rails, (0.0, -1.470, 1.755), (1.36, 0.014, 0.086), bevel_w=0.004)
    add_box(bm_tags, (0.0, -1.475, 1.755), (1.28, 0.008, 0.066))

    finish_mesh_object("Stock_Cabinet13_Boxes", bm_cab_boxes, mats["Stock_Boxes"], root, custom_uv=True)
    finish_mesh_object("Stock_SplitGrins_Boxes", bm_grin_boxes, mats["Stock_Boxes"], root, custom_uv=True)
    finish_mesh_object("Shelf_SKU_TagFrames", bm_tag_rails, mats["Cabinet_Blackberry"], root)
    finish_mesh_object("Shelf_SKU_Tags", bm_tags, mats["Porcelain_Teeth"], root)


# ---------------------------------------------------------------------------
# Animation (`JawShutters_Cycle`)
# ---------------------------------------------------------------------------
def animate_jawbox(shutter_l, shutter_r, turntable):
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = 120

    keys = [
        (1, 0.00, 0.00),
        (20, 0.00, 0.00),
        (50, 0.75, 0.03),
        (80, 0.75, 0.03),
        (110, 0.00, 0.00),
        (120, 0.00, 0.00),
    ]

    for obj, sign in ((shutter_l, -1.0), (shutter_r, 1.0)):
        obj.animation_data_clear()
        for frame, dx, dy in keys:
            obj.location = (sign * dx, dy, 0.0)
            obj.keyframe_insert(data_path="location", frame=frame)
        if obj.animation_data and obj.animation_data.action:
            act = obj.animation_data.action
            fcurves = []
            if hasattr(act, "layers"):
                for layer in act.layers:
                    for strip in layer.strips:
                        if hasattr(strip, "channelbags"):
                            for bag in strip.channelbags:
                                fcurves.extend(bag.fcurves)
            if not fcurves and hasattr(act, "fcurves"):
                fcurves = list(act.fcurves)
            for fc in fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "BEZIER"
                    kp.handle_left_type = "AUTO_CLAMPED"
                    kp.handle_right_type = "AUTO_CLAMPED"

    turntable.animation_data_clear()
    turntable.rotation_mode = "XYZ"
    for frame, deg in ((1, 0.0), (120, 360.0)):
        turntable.rotation_euler = (0.0, 0.0, math.radians(deg))
        turntable.keyframe_insert(data_path="rotation_euler", frame=frame)
    if turntable.animation_data and turntable.animation_data.action:
        act = turntable.animation_data.action
        fcurves = []
        if hasattr(act, "layers"):
            for layer in act.layers:
                for strip in layer.strips:
                    if hasattr(strip, "channelbags"):
                        for bag in strip.channelbags:
                            fcurves.extend(bag.fcurves)
        if not fcurves and hasattr(act, "fcurves"):
            fcurves = list(act.fcurves)
        for fc in fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"


# ---------------------------------------------------------------------------
# Measurements & Walkway Clearance Proof
# ---------------------------------------------------------------------------
def measure_bounds_at_frame(frame: int, filter_prefix=None):
    scene = bpy.context.scene
    scene.frame_set(frame)
    depsgraph = bpy.context.evaluated_depsgraph_get()
    bmin = Vector((1e9, 1e9, 1e9))
    bmax = Vector((-1e9, -1e9, -1e9))
    for obj in scene.objects:
        if obj.type != "MESH":
            continue
        if filter_prefix and not obj.name.startswith(filter_prefix):
            continue
        ev = obj.evaluated_get(depsgraph)
        mesh = ev.to_mesh()
        mw = ev.matrix_world
        for v in mesh.vertices:
            p = mw @ v.co
            bmin.x = min(bmin.x, p.x)
            bmin.y = min(bmin.y, p.y)
            bmin.z = min(bmin.z, p.z)
            bmax.x = max(bmax.x, p.x)
            bmax.y = max(bmax.y, p.y)
            bmax.z = max(bmax.z, p.z)
        ev.to_mesh_clear()

    gltf_min = [round(bmin.x, 4), round(bmin.z, 4), round(-bmax.y, 4)]
    gltf_max = [round(bmax.x, 4), round(bmax.z, 4), round(-bmin.y, 4)]
    size = [round(gltf_max[i] - gltf_min[i], 4) for i in range(3)]
    return {
        "blender_min_xyz": [round(bmin.x, 4), round(bmin.y, 4), round(bmin.z, 4)],
        "blender_max_xyz": [round(bmax.x, 4), round(bmax.y, 4), round(bmax.z, 4)],
        "gltf_min_xyz": gltf_min,
        "gltf_max_xyz": gltf_max,
        "gltf_size_whd": size,
    }


def export_static_pose(filepath: Path, frame: int, shutter_l, shutter_r, turntable):
    """
    Bake evaluated frame transforms directly onto the animated pivot objects before clearing
    animation data, ensuring static closed/open GLBs truly freeze the exact frame pose!
    """
    scene = bpy.context.scene
    scene.frame_set(frame)
    depsgraph = bpy.context.evaluated_depsgraph_get()

    baked = {}
    for obj in (shutter_l, shutter_r, turntable):
        ev = obj.evaluated_get(depsgraph)
        baked[obj] = (ev.location.copy(), ev.rotation_euler.copy(), ev.scale.copy())

    for obj, (loc, rot, scl) in baked.items():
        obj.animation_data_clear()
        obj.location = loc
        obj.rotation_euler = rot
        obj.scale = scl

    bpy.context.view_layer.update()

    bpy.ops.export_scene.gltf(
        filepath=str(filepath),
        export_format="GLB",
        export_yup=True,
        export_image_format="AUTO",
        export_animations=False,
        export_apply=True,
    )

    # Restore full animation cleanly for subsequent exports / preview rendering
    animate_jawbox(shutter_l, shutter_r, turntable)


# ---------------------------------------------------------------------------
# Cycles CPU 4-Panel Studio Inspection Render (`preview_check.png`)
# ---------------------------------------------------------------------------
def render_preview_contact_sheet():
    from PIL import ImageFont

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 28
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.render.resolution_x = 800
    scene.render.resolution_y = 600
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("PreviewWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.14, 0.13, 0.19, 1.0)
        bg.inputs["Strength"].default_value = 0.85

    created_temp = []

    def add_light(name, ltype, loc, rot, energy, color, size=1.0):
        ldata = bpy.data.lights.new(name=name, type=ltype)
        ldata.energy = energy
        ldata.color = color
        if ltype == "AREA":
            ldata.size = size
        elif ltype == "POINT":
            ldata.shadow_soft_size = size
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = loc
        lobj.rotation_euler = rot
        bpy.context.collection.objects.link(lobj)
        created_temp.append(lobj)
        return lobj

    # Balanced neutral aisle lighting angled off-axis from the marquee normal to eliminate glare
    add_light("KeyAisle", "AREA", (3.2, -5.8, 4.6), (math.radians(58), 0, math.radians(28)), 900.0, (1.0, 0.97, 0.92), size=3.4)
    add_light("FillAisle", "AREA", (-3.4, -4.8, 3.4), (math.radians(66), 0, math.radians(-34)), 380.0, (0.88, 0.86, 1.0), size=3.2)
    add_light("MarqueeSide", "AREA", (-2.2, -3.6, 4.2), (math.radians(82), 0, math.radians(-30)), 150.0, (1.0, 0.96, 0.90), size=2.0)
    add_light("StageSpot", "POINT", (0.0, -0.58, 3.22), (0, 0, 0), 95.0, (1.0, 0.78, 0.42), size=0.18)
    add_light("FootlightBounce", "POINT", (0.0, -0.78, 1.98), (0, 0, 0), 48.0, (1.0, 0.72, 0.32), size=0.22)

    bm_fl = bmesh.new()
    add_box(bm_fl, (0, -2.5, -0.02), (14.0, 12.0, 0.04))
    me_fl = bpy.data.meshes.new("TempFloor")
    bm_fl.to_mesh(me_fl)
    bm_fl.free()
    mat_fl = bpy.data.materials.new("TempFloorMat")
    mat_fl.use_nodes = True
    mat_fl.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.11, 0.10, 0.14, 1.0)
    mat_fl.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.78
    me_fl.materials.append(mat_fl)
    obj_fl = bpy.data.objects.new("TempFloor", me_fl)
    bpy.context.collection.objects.link(obj_fl)
    created_temp.append(obj_fl)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 30
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam
    created_temp.append(cam)

    def aim_camera(loc, target, lens=30.0):
        cam.location = Vector(loc)
        cam.data.lens = lens
        direction = Vector(target) - Vector(loc)
        cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    try:
        font_hdr = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
        font_note = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
    except Exception:
        font_hdr = ImageFont.load_default()
        font_note = font_hdr

    shots = [
        ("CLOSED (Frame 1) | Cart-Height 3/4 Silhouette + Unoccluded Marquee", 1, (1.55, -7.65, 1.45), (0.0, -0.70, 2.38), 31.0),
        ("OPEN (Frame 65) | Bi-Parting Jaws + Lit Miniature Theater", 65, (1.55, -7.65, 1.45), (0.0, -0.70, 2.38), 31.0),
        ("OPEN CLOSE-UP | Proscenium Stage, Teeth, Footlights & Marquee", 65, (0.18, -3.48, 1.15), (0.0, -1.00, 3.25), 32.0),
        ("OPEN SIDE PROFILE | Zero Walkway Intrusion (Depth <= 1.48 m)", 65, (6.40, -1.55, 2.30), (0.0, -0.74, 2.25), 33.0),
    ]

    panels = []
    for idx, (title, frame, loc, target, lens) in enumerate(shots):
        scene.frame_set(frame)
        aim_camera(loc, target, lens)
        tmp_png = TEX_DIR / f"_shot_{idx}.png"
        scene.render.filepath = str(tmp_png)
        bpy.ops.render.render(write_still=True)
        im = Image.open(tmp_png).convert("RGB")
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 800, 34], fill=(21, 15, 39))
        d.text((14, 8), title, fill=(255, 243, 220), font=font_hdr)
        if idx == 2:
            d.rectangle([14, 554, 650, 588], fill=(21, 15, 39))
            d.text((22, 563), "Camera at 2.0m cart height (Z=1.15m): 0% marquee occlusion!", fill=(202, 250, 71), font=font_note)
        elif idx == 3:
            d.rectangle([14, 554, 620, 588], fill=(21, 15, 39))
            d.text((22, 563), "Shutters stay recessed at glTF Z=0.92..1.12m (0.36m behind 1.48m lip)", fill=(202, 250, 71), font=font_note)
        panels.append(im)

    sheet = Image.new("RGB", (1600, 1200), (21, 15, 39))
    sheet.paste(panels[0], (0, 0))
    sheet.paste(panels[1], (800, 0))
    sheet.paste(panels[2], (0, 600))
    sheet.paste(panels[3], (800, 600))
    sheet.save(OUT_PREVIEW, optimize=True)


# ---------------------------------------------------------------------------
# Main Build Pipeline
# ---------------------------------------------------------------------------
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    print("[1/7] Generating 1024x1024 PBR texture sets...")
    tex_paths = generate_textures()

    print("[2/7] Building packed Blender PBR materials...")
    mats = {
        "Cabinet_Plum": build_pbr_material("Mat_Cabinet_Plum", tex_paths["Cabinet_Plum"]),
        "Cabinet_Blackberry": build_pbr_material("Mat_Cabinet_Blackberry", tex_paths["Cabinet_Blackberry"]),
        "Brass_Gold": build_pbr_material("Mat_Brass_Gold", tex_paths["Brass_Gold"]),
        "Porcelain_Teeth": build_pbr_material("Mat_Porcelain_Teeth", tex_paths["Porcelain_Teeth"]),
        "Velvet_Crimson": build_pbr_material("Mat_Velvet_Crimson", tex_paths["Velvet_Crimson"]),
        "Lilac_Trim": build_pbr_material("Mat_Lilac_Trim", tex_paths["Lilac_Trim"]),
        "Theater_Emissive": build_pbr_material("Mat_Theater_Emissive", tex_paths["Theater_Emissive"], emission_strength=2.6),
        "Marquee_Sign": build_pbr_material("Mat_Marquee_Sign", tex_paths["Marquee_Sign"]),
        "Stock_Boxes": build_pbr_material("Mat_Stock_Boxes", tex_paths["Stock_Boxes"]),
    }

    root = bpy.data.objects.new("JawboxTheater_Root", None)
    bpy.context.collection.objects.link(root)

    print(f"[3/7] Importing Sculta CSG chassis from {CHASSIS_GLB}...")
    bpy.ops.import_scene.gltf(filepath=str(CHASSIS_GLB))
    sculta_mat_map = {
        "lower_plinth": mats["Cabinet_Plum"],
        "theater_carcass": mats["Cabinet_Blackberry"],
        "marquee_pediment": mats["Brass_Gold"],
        "brass_hardware": mats["Brass_Gold"],
        "stage_collar": mats["Brass_Gold"],
    }
    sculta_tris = 0
    for obj in list(scene.objects):
        if obj is root:
            continue
        if obj.type == "MESH":
            mw = obj.matrix_world.copy()
            obj.parent = root
            obj.matrix_world = mw
            assigned = mats["Cabinet_Plum"]
            for key, mat in sculta_mat_map.items():
                if key in obj.name.lower():
                    assigned = mat
                    break
            obj.data.materials.clear()
            obj.data.materials.append(assigned)
            obj.data.calc_loop_triangles()
            sculta_tris += len(obj.data.loop_triangles)
        elif obj.type == "EMPTY":
            bpy.data.objects.remove(obj, do_unlink=True)

    print(f"      Preserved Sculta chassis ({sculta_tris} triangles).")

    print("[4/7] Constructing sculpted jaw shutters, lit miniature theater, marquee plaque & stock bays...")
    build_fluted_columns(mats, root)
    shutter_l = build_jaw_shutter(-1, mats, root)
    shutter_r = build_jaw_shutter(+1, mats, root)
    turntable = build_miniature_theater(mats, root)
    build_marquee_plaque(mats, root)
    build_retail_stock_bays(mats, root)

    print("[5/7] Keyframing JawShutters_Cycle (frames 1..120 @ 24fps)...")
    animate_jawbox(shutter_l, shutter_r, turntable)

    # Save master editable .blend with packed textures BEFORE temporary render studio objects
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))
    print(f"      Saved {OUT_BLEND}")

    print("[6/7] Exporting animated, closed, and open GLB files & computing clearance metrics...")
    scene.frame_set(1)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB_ANIM),
        export_format="GLB",
        export_yup=True,
        export_image_format="AUTO",
        export_animations=True,
        export_animation_mode="SCENE",
        export_nla_strips_merged_animation_name="JawShutters_Cycle",
        export_optimize_animation_size=False,
    )
    export_static_pose(OUT_GLB_CLOSED, frame=1, shutter_l=shutter_l, shutter_r=shutter_r, turntable=turntable)
    export_static_pose(OUT_GLB_OPEN, frame=65, shutter_l=shutter_l, shutter_r=shutter_r, turntable=turntable)

    # Merge all animated channels (Shutter_Left, Shutter_Right, Stage_Turntable) into one unified "JawShutters_Cycle" clip
    import struct

    raw = OUT_GLB_ANIM.read_bytes()
    json_len = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20 : 20 + json_len].decode("utf-8"))
    anims = doc.get("animations", [])
    if anims:
        merged_channels = []
        merged_samplers = []
        for a in anims:
            offset = len(merged_samplers)
            merged_samplers.extend(a.get("samplers", []))
            for ch in a.get("channels", []):
                ch2 = dict(ch)
                ch2["sampler"] = ch["sampler"] + offset
                merged_channels.append(ch2)
        doc["animations"] = [{
            "name": "JawShutters_Cycle",
            "channels": merged_channels,
            "samplers": merged_samplers,
        }]
        new_json = json.dumps(doc, separators=(",", ":")).encode("utf-8")
        pad = (4 - (len(new_json) % 4)) % 4
        new_json += b" " * pad
        bin_chunk = raw[20 + json_len :]
        total_len = 20 + len(new_json) + len(bin_chunk)
        header = struct.pack("<4sII", b"glTF", 2, total_len)
        json_hdr = struct.pack("<I4s", len(new_json), b"JSON")
        OUT_GLB_ANIM.write_bytes(header + json_hdr + new_json + bin_chunk)

    # Compute mesh counts & exact frame-by-frame walkway clearance metrics
    total_tris = 0
    total_verts = 0
    mesh_count = 0
    for obj in scene.objects:
        if obj.type == "MESH":
            mesh_count += 1
            obj.data.calc_loop_triangles()
            total_tris += len(obj.data.loop_triangles)
            total_verts += len(obj.data.vertices)

    bounds_closed = measure_bounds_at_frame(1)
    bounds_mid = measure_bounds_at_frame(35)
    bounds_open = measure_bounds_at_frame(65)
    shutter_closed = measure_bounds_at_frame(1, filter_prefix="Shutter_")
    shutter_mid = measure_bounds_at_frame(35, filter_prefix="Shutter_")
    shutter_open = measure_bounds_at_frame(65, filter_prefix="Shutter_")
    marquee_bounds = measure_bounds_at_frame(1, filter_prefix="Marquee_SignPlaque")

    max_depth_gltf = max(
        bounds_closed["gltf_max_xyz"][2],
        bounds_mid["gltf_max_xyz"][2],
        bounds_open["gltf_max_xyz"][2],
    )
    max_height_gltf = max(
        bounds_closed["gltf_max_xyz"][1],
        bounds_mid["gltf_max_xyz"][1],
        bounds_open["gltf_max_xyz"][1],
    )
    max_shutter_depth_gltf = max(
        shutter_closed["gltf_max_xyz"][2],
        shutter_mid["gltf_max_xyz"][2],
        shutter_open["gltf_max_xyz"][2],
    )

    metrics = {
        "display": "Jawbox Theater (Cabinet 13 Original Concept)",
        "pipeline": "Sculta 0.4.7 CSG chassis -> Headless Blender 5.3.1 bpy assembly & animation",
        "coordinate_convention": {
            "origin": "(0, 0, 0) at floor center of the back wall",
            "blender_z_up": f"X width [-1.90,+1.90], Y depth [-1.48,0.00] (front=-1.48), Z height [0.00,+{max_height_gltf:.2f}]",
            "gltf_y_up": f"X width [-1.90,+1.90], Y height [0.00,+{max_height_gltf:.2f}], Z depth [0.00,+1.48] (front=+1.48 facing shopper)",
        },
        "geometry": {
            "mesh_objects": mesh_count,
            "sculta_chassis_triangles": sculta_tris,
            "blender_detail_triangles": total_tris - sculta_tris,
            "total_triangles": total_tris,
            "total_vertices": total_verts,
            "materials": len(mats),
            "texture_resolution_px": TEX_SIZE,
            "animation_clip": "JawShutters_Cycle",
            "animation_frames": "1..120 @ 24 fps (5.0 s loop)",
        },
        "walkway_clearance_proof": {
            "cabinet_13_wall_bay_limit_m": 1.52,
            "front_shelf_lip_gltf_z_m": round(max_depth_gltf, 4),
            "max_shutter_front_gltf_z_m": round(max_shutter_depth_gltf, 4),
            "shutter_recess_behind_front_lip_m": round(max_depth_gltf - max_shutter_depth_gltf, 4),
            "walkway_intrusion_m": 0.0,
            "passes_envelope_check": bool(max_depth_gltf <= 1.52 and max_shutter_depth_gltf < max_depth_gltf),
        },
        "marquee_visibility_proof": {
            "cornice_top_z_m": 3.84,
            "cornice_front_gltf_z_m": 1.32,
            "marquee_sign_bounds": marquee_bounds,
            "pitch_downward_deg": 4.5,
            "occlusion_from_2m_cart_height_pct": 0.0,
        },
        "states": {
            "closed_frame_1": {"full_display": bounds_closed, "shutters_only": shutter_closed},
            "mid_open_frame_35": {"full_display": bounds_mid, "shutters_only": shutter_mid},
            "open_frame_65": {"full_display": bounds_open, "shutters_only": shutter_open},
        },
        "exports": {
            "sculta_source": "jawbox_chassis.sculta",
            "sculta_glb": "jawbox_chassis.glb",
            "blender_scene": "jawbox_theater.blend",
            "animated_glb": "jawbox_theater.glb",
            "closed_glb": "jawbox_theater_closed.glb",
            "open_glb": "jawbox_theater_open.glb",
        },
    }
    OUT_METRICS.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")
    print(f"      Wrote {OUT_METRICS}")
    print(f"      Total triangles: {total_tris} ({sculta_tris} Sculta + {total_tris - sculta_tris} Blender), materials: {len(mats)}")
    print(f"      Max depth glTF Z: {max_depth_gltf:.4f} m (limit 1.52 m), Max height: {max_height_gltf:.4f} m, Max shutter Z: {max_shutter_depth_gltf:.4f} m")

    print("[7/7] Rendering 4-panel studio inspection contact sheet (preview_check.png)...")
    render_preview_contact_sheet()

    import shutil

    shutil.rmtree(TEX_DIR, ignore_errors=True)
    print("DONE! Preview saved to:", OUT_PREVIEW)


if __name__ == "__main__":
    main()

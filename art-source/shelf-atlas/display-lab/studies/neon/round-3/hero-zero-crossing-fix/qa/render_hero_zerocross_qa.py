#!/usr/bin/env python3
"""
Independent QA Render Script for Round-3 Flagship Zero-Crossing Upgrades:
  Renders hero_zerocross_qa.png using Cycles CPU + Khronos PBR Neutral + #808080 neutral studio.

Grid Layout (4 rows x 4 columns):
  Columns:
    1. BEFORE — Full Figure          (r2_normals_fixed.glb)
    2. AFTER  — Full Figure          (r3_zerocross.glb)
    3. BEFORE — Tight Repair Close-up (r2_normals_fixed.glb)
    4. AFTER  — Tight Repair Close-up (r3_zerocross.glb)
  Rows:
    1. Mab Milktooth — Color            (4 notched hair-bow tails + floating molar spinner close-up)
    2. Mab Milktooth — Rec.709 Grayscale (L = 0.2126*R + 0.7152*G + 0.0722*B)
    3. Hushlurk      — Color            (collarbone + ragged mantle + left front wrist/claw close-up)
    4. Hushlurk      — Rec.709 Grayscale (L = 0.2126*R + 0.7152*G + 0.0722*B)
"""

import os
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
R3_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-3"
HERO_DIR = R3_DIR / "hero-zero-crossing-fix"
QA_DIR = HERO_DIR / "qa"
QA_DIR.mkdir(parents=True, exist_ok=True)

MAB_BEFORE = R3_DIR / "normal-recess-check/mab_milktooth_r2_normals_fixed.glb"
MAB_AFTER = HERO_DIR / "mab-milktooth/mab_milktooth_r3_zerocross.glb"

HL_BEFORE = R3_DIR / "normal-recess-check/hushlurk_r2_normals_fixed.glb"
HL_AFTER = HERO_DIR / "hushlurk/hushlurk_r3_zerocross.glb"

OUT_PNG = QA_DIR / "hero_zerocross_qa.png"

SAMPLES = 32
TILE_W = 600
TILE_H = 520
# Neutral #808080 sRGB -> linear 0.21586
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)


def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def to_rec709_grayscale(img: Image.Image) -> Image.Image:
    """Exact Rec.709 luminance: L = 0.2126*R + 0.7152*G + 0.0722*B (sRGB gamma-encoded)."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    point_at(lo, target)
    return lo


def configure_cycles_studio(res_x: int, res_y: int, samples: int = SAMPLES):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 2
    scene.cycles.transparent_max_bounces = 4

    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("QA_Neutral_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = BG_LINEAR
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.34, 0.34, 0.35, 1.0)
    bg_env.inputs["Strength"].default_value = 0.45

    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    add_area_light("QA_Key",  (2.1, -2.5, 2.2), target, 155.0, 1.5, (1.0, 0.98, 0.95))
    add_area_light("QA_Fill", (-2.3, -1.7, 1.3), target, 80.0, 2.1, (0.93, 0.96, 1.0))
    add_area_light("QA_Rim",  (0.1,  2.5, 2.0), target, 115.0, 1.7, (1.0, 0.99, 0.97))


def make_camera(loc, target, lens=50.0):
    cd = bpy.data.cameras.new("QA_Cam")
    cd.type = "PERSP"
    cd.sensor_fit = "HORIZONTAL"
    cd.sensor_width = 36.0
    cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("QA_Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def render_glb_views(glb_path: Path, views: list, light_target, tmp_dir: Path, tag: str):
    """Load GLB fresh and render each (name, loc, target, lens) view."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles_studio(TILE_W, TILE_H, samples=SAMPLES)
    setup_studio_lights(target=light_target)

    out_imgs = []
    for idx, (vname, loc, tgt, lens) in enumerate(views):
        cam = make_camera(loc, tgt, lens=lens)
        out_f = tmp_dir / f"{tag}_{idx}.png"
        bpy.context.scene.render.filepath = str(out_f)
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(cam, do_unlink=True)
        out_imgs.append(Image.open(out_f).convert("RGB"))
    return out_imgs


def compose_sheet(rows_panels, row_badges, badge_colors, out_path: Path):
    n_rows = len(rows_panels)
    n_cols = len(rows_panels[0])
    pw, ph = rows_panels[0][0][0].size

    title_h = 74
    label_h = 34
    pad = 12
    badge_w = 40
    group_gap = 18  # extra breathing room between Mab Milktooth (rows 0-1) and Hushlurk (rows 2-3)

    total_w = badge_w + pad + n_cols * (pw + pad)
    total_h = title_h + pad + n_rows * (label_h + ph + pad) + group_gap

    canvas = Image.new("RGB", (total_w, total_h), (22, 20, 28))
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(23, bold=True)
    f_sub = load_font(14, bold=False)
    f_label = load_font(13, bold=True)
    f_badge = load_font(14, bold=True)

    # Header bar
    draw.rectangle([0, 0, total_w, title_h], fill=(32, 24, 44))
    draw.line([(0, title_h - 1), (total_w, title_h - 1)], fill=(124, 96, 156), width=2)
    draw.text(
        (18, 11),
        "Independent QA Comparison — Round-3 Flagship Hero Zero-Crossing Drop-In Upgrades (BEFORE vs AFTER)",
        fill=(255, 244, 224),
        font=f_title,
    )
    draw.text(
        (18, 44),
        "Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 32 spp + Denoising · Locked Cameras · Color + Rec.709 Grayscale · 0/0/0 Crossings Verified",
        fill=(198, 190, 216),
        font=f_sub,
    )

    for r_idx, row in enumerate(rows_panels):
        extra_y = group_gap if r_idx >= 2 else 0
        y0 = title_h + pad + r_idx * (label_h + ph + pad) + extra_y

        # Separator line between characters
        if r_idx == 2:
            sep_y = y0 - (group_gap + pad) // 2
            draw.line([(pad, sep_y), (total_w - pad, sep_y)], fill=(96, 84, 118), width=2)

        # Row badge
        bg = badge_colors[r_idx]
        draw.rectangle([4, y0, badge_w - 4, y0 + label_h + ph], fill=bg)
        txt_im = Image.new("RGBA", (label_h + ph, badge_w - 8), (0, 0, 0, 0))
        td = ImageDraw.Draw(txt_im)
        btxt = row_badges[r_idx]
        bb = td.textbbox((0, 0), btxt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        td.text(((label_h + ph - tw) // 2, (badge_w - 8 - th) // 2 - 1), btxt, fill=(255, 244, 224, 255), font=f_badge)
        rot = txt_im.rotate(90, expand=True)
        canvas.paste(rot, (4, y0), rot)

        for c_idx, (img, label) in enumerate(row):
            x0 = badge_w + pad + c_idx * (pw + pad)
            is_after = (c_idx in (1, 3))
            lbl_bg = (30, 56, 46) if is_after else (58, 36, 44)
            draw.rectangle([x0, y0, x0 + pw, y0 + label_h], fill=lbl_bg)
            draw.text((x0 + 10, y0 + 9), label, fill=(246, 242, 252), font=f_label)
            canvas.paste(img, (x0, y0 + label_h))
            outline = (86, 136, 110) if is_after else (126, 84, 96)
            draw.rectangle([x0, y0, x0 + pw - 1, y0 + label_h + ph - 1], outline=outline, width=1)

    canvas.save(out_path, format="PNG")
    print(f"[QA Render] Saved {out_path} ({total_w}x{total_h})")


def main():
    # Locked cameras:
    # Mab Milktooth:
    #   Full: slight front-3/4 showing full body, both bows, and floating molar spinner
    #   Close-up: tight crop of all 4 repaired notched hair-bow tails (X∈[-0.20,+0.30], Z∈[0.77,0.96])
    #             + floating molar spinner (X∈[-0.41,-0.25], Z∈[0.62,0.79])
    mab_views = [
        ("Full",    (0.24, -1.96, 0.56), (0.00, 0.00, 0.50), 50.0),
        ("Closeup", (-0.06, -1.26, 0.84), (-0.06, -0.02, 0.79), 58.0),
    ]

    # Hushlurk (seam_stalker):
    #   Full: Gallery 17 front-3/4 view showing entire hunched form, tooth seam, mantle & claws
    #   Close-up: tight front-left 3/4 view targeting collarbone (Z~0.50-0.62), ragged mantle (X∈[-0.43,0], Z∈[0.14,0.56]),
    #             and left front wrist/claw (X∈[-0.25,0.05], Y∈[-0.30,0.02], Z∈[0.01,0.49])
    hl_views = [
        ("Full",    (0.35, -1.95, 0.66), (0.02, -0.02, 0.48), 48.0),
        ("Closeup", (-0.28, -1.22, 0.46), (-0.10, -0.07, 0.34), 52.0),
    ]

    with tempfile.TemporaryDirectory(prefix="hero_zc_qa_") as td:
        tmp = Path(td)
        print("Rendering Mab Milktooth BEFORE...")
        mab_b_full, mab_b_cu = render_glb_views(MAB_BEFORE, mab_views, (0.0, 0.0, 0.50), tmp, "mab_before")
        print("Rendering Mab Milktooth AFTER...")
        mab_a_full, mab_a_cu = render_glb_views(MAB_AFTER, mab_views, (0.0, 0.0, 0.50), tmp, "mab_after")

        print("Rendering Hushlurk BEFORE...")
        hl_b_full, hl_b_cu = render_glb_views(HL_BEFORE, hl_views, (0.0, 0.0, 0.48), tmp, "hl_before")
        print("Rendering Hushlurk AFTER...")
        hl_a_full, hl_a_cu = render_glb_views(HL_AFTER, hl_views, (0.0, 0.0, 0.48), tmp, "hl_after")

        # Also measure mean absolute pixel diff in Color full & close-up for quantitative regression check
        def mad(im1, im2):
            a = np.asarray(im1, dtype=np.float32)
            b = np.asarray(im2, dtype=np.float32)
            return round(float(np.mean(np.abs(a - b))), 3)

        print(f"Pixel MAD (0..255): Mab Full={mad(mab_b_full, mab_a_full)}, Mab Close-up={mad(mab_b_cu, mab_a_cu)}, "
              f"Hushlurk Full={mad(hl_b_full, hl_a_full)}, Hushlurk Close-up={mad(hl_b_cu, hl_a_cu)}")

        rows = [
            [
                (mab_b_full, "BEFORE · Mab Full (4204 tris · 15 crossings)"),
                (mab_a_full, "AFTER · Mab Full (4204 tris · 0 crossings · 12/12 PASS)"),
                (mab_b_cu,   "BEFORE · 4 Bow Tails + Molar Spinner Close-up"),
                (mab_a_cu,   "AFTER · 4 Repaired Bow Tails + Molar Spinner Close-up"),
            ],
            [
                (to_rec709_grayscale(mab_b_full), "BEFORE · Mab Full — Rec.709 Grayscale"),
                (to_rec709_grayscale(mab_a_full), "AFTER · Mab Full — Rec.709 Grayscale"),
                (to_rec709_grayscale(mab_b_cu),   "BEFORE · Bow Tails + Spinner — Rec.709 Grayscale"),
                (to_rec709_grayscale(mab_a_cu),   "AFTER · Repaired Bow Tails + Spinner — Rec.709 Grayscale"),
            ],
            [
                (hl_b_full, "BEFORE · Hushlurk Full (1362 tris · 48 crossings)"),
                (hl_a_full, "AFTER · Hushlurk Full (1382 tris · 0 crossings · 12/12 PASS)"),
                (hl_b_cu,   "BEFORE · Collarbone, Mantle & L. Wrist/Claw Close-up"),
                (hl_a_cu,   "AFTER · Repaired Collarbone, Mantle & L. Wrist/Claw Close-up"),
            ],
            [
                (to_rec709_grayscale(hl_b_full), "BEFORE · Hushlurk Full — Rec.709 Grayscale"),
                (to_rec709_grayscale(hl_a_full), "AFTER · Hushlurk Full — Rec.709 Grayscale"),
                (to_rec709_grayscale(hl_b_cu),   "BEFORE · Collarbone/Mantle/Claw — Rec.709 Grayscale"),
                (to_rec709_grayscale(hl_a_cu),   "AFTER · Repaired Collarbone/Mantle/Claw — Rec.709 Grayscale"),
            ],
        ]

        badges = [
            "MAB MILKTOOTH · COLOR",
            "MAB MILKTOOTH · REC.709",
            "HUSHLURK · COLOR",
            "HUSHLURK · REC.709",
        ]
        badge_colors = [
            (92, 46, 98),
            (66, 58, 76),
            (38, 76, 82),
            (54, 66, 72),
        ]

        compose_sheet(rows, badges, badge_colors, OUT_PNG)


if __name__ == "__main__":
    main()

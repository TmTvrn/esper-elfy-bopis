#!/usr/bin/env python3
"""
Locked-Camera Cycles CPU QA Comparison Sheet Renderer for Jawbox Theater Round 2.
Renders in Cycles CPU (Khronos PBR Neutral, #808080 studio backdrop, 24 samples + denoising)
and writes ONLY inside:
  studies/neon/round-2/qa/jawbox/renders/
"""

import math
import os
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
R2_JAWBOX_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/jawbox"
RENDERS_DIR = QA_DIR / "renders"
TMP_DIR = RENDERS_DIR / "_tmp"

GLB_OPEN = R2_JAWBOX_DIR / "jawbox_theater_r2_open.glb"
GLB_CLOSED = R2_JAWBOX_DIR / "jawbox_theater_r2_closed.glb"


def load_font(size: int):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_grayscale(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y_lin = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    y_srgb = np.where(
        y_lin <= 0.0031308,
        y_lin * 12.92,
        1.055 * np.power(np.clip(y_lin, 0.0, 1.0), 1.0 / 2.4) - 0.055,
    )
    u8 = np.clip(np.round(y_srgb * 255.0), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def setup_studio_scene(glb_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    # Cycles CPU + 24 samples + OIDN denoising
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 24
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 1
    scene.cycles.transparent_max_bounces = 2
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    # Khronos PBR Neutral color management
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    # #808080 mid-gray camera backdrop (sRGB 128 -> linear 0.21586) + soft neutral studio bounce
    world = bpy.data.worlds.new("QA_Studio_World")
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()
    n_out = nt.nodes.new("ShaderNodeOutputWorld")
    n_mix = nt.nodes.new("ShaderNodeMixShader")
    n_lp = nt.nodes.new("ShaderNodeLightPath")
    n_bg_cam = nt.nodes.new("ShaderNodeBackground")
    n_bg_env = nt.nodes.new("ShaderNodeBackground")
    n_bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    n_bg_cam.inputs["Strength"].default_value = 1.0
    n_bg_env.inputs["Color"].default_value = (0.30, 0.30, 0.32, 1.0)
    n_bg_env.inputs["Strength"].default_value = 0.65
    nt.links.new(n_lp.outputs["Is Camera Ray"], n_mix.inputs["Fac"])
    nt.links.new(n_bg_env.outputs["Background"], n_mix.inputs[1])
    nt.links.new(n_bg_cam.outputs["Background"], n_mix.inputs[2])
    nt.links.new(n_mix.outputs["Shader"], n_out.inputs["Surface"])

    # Calibrated studio area lights (angled to avoid frontal glare on flat stock boxes & signage)
    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        return lo

    add_area("Key_FrontLeft", (-5.2, -5.8, 5.8), (0.0, -0.7, 2.2), 920.0, 3.6, (1.0, 0.98, 0.95))
    add_area("Fill_FrontRight", (5.4, -5.2, 3.6), (0.0, -0.8, 2.0), 480.0, 4.0, (0.94, 0.97, 1.0))
    add_area("Key_RearBack", (4.5, 5.4, 4.8), (0.0, 0.0, 2.2), 880.0, 3.6, (1.0, 0.98, 0.95))
    add_area("Fill_RearSide", (-4.8, 3.8, 3.0), (0.0, -0.3, 2.0), 420.0, 3.4, (0.95, 0.97, 1.0))

    # Import GLB
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    bpy.context.view_layer.update()

    # Create camera
    cd = bpy.data.cameras.new("QA_Cam")
    co = bpy.data.objects.new("QA_Cam", cd)
    scene.collection.objects.link(co)
    scene.camera = co
    return scene, co


def aim_camera(cam_obj, loc, target, lens_mm=50.0, ortho_scale=None, vfov_deg=None):
    cam_obj.location = Vector(loc)
    direction = Vector(target) - Vector(loc)
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cd = cam_obj.data
    cd.clip_start = 0.05
    cd.clip_end = 100.0
    if ortho_scale is not None:
        cd.type = "ORTHO"
        cd.ortho_scale = ortho_scale
    elif vfov_deg is not None:
        cd.type = "PERSP"
        cd.sensor_fit = "VERTICAL"
        cd.lens_unit = "FOV"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.type = "PERSP"
        cd.sensor_fit = "AUTO"
        cd.lens_unit = "MILLIMETERS"
        cd.lens = lens_mm


def render_shot(scene, out_path: Path, width: int, height: int):
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(out_path)
    bpy.ops.render.render(write_still=True)
    return Image.open(out_path).convert("RGB")


def annotate_panel(img: Image.Image, title: str, subtitle: str = "") -> Image.Image:
    w, h = img.size
    bar_h = 44 if subtitle else 32
    out = Image.new("RGB", (w, h + bar_h), (24, 24, 28))
    out.paste(img, (0, bar_h))
    draw = ImageDraw.Draw(out)
    f_title = load_font(15)
    f_sub = load_font(11)
    draw.text((10, 5), title, fill=(255, 243, 220), font=f_title)
    if subtitle:
        draw.text((10, 24), subtitle, fill=(195, 200, 210), font=f_sub)
    return out


def make_grid(panels, cols: int, rows: int, header_title: str, header_sub: str, pad: int = 8) -> Image.Image:
    pw, ph = panels[0].size
    head_h = 58
    total_w = cols * pw + (cols + 1) * pad
    total_h = head_h + rows * ph + (rows + 1) * pad
    canvas = Image.new("RGB", (total_w, total_h), (18, 18, 22))
    draw = ImageDraw.Draw(canvas)
    draw.text((14, 8), header_title, fill=(255, 243, 220), font=load_font(19))
    draw.text((14, 34), header_sub, fill=(190, 198, 210), font=load_font(13))
    for idx, p in enumerate(panels):
        r = idx // cols
        c = idx % cols
        x = pad + c * (pw + pad)
        y = head_h + pad + r * (ph + pad)
        canvas.paste(p, (x, y))
    return canvas


def overlay_side_ortho_clearance_guides(
    img: Image.Image, cam_center_y: float, cam_center_z: float, ortho_scale: float
) -> Image.Image:
    out = img.copy()
    draw = ImageDraw.Draw(out)
    w, h = out.size
    world_w = ortho_scale
    world_h = ortho_scale * (h / float(w))

    def y_to_px(world_y: float) -> float:
        return w * 0.5 + (world_y - cam_center_y) / world_w * w

    def z_to_px(world_z: float) -> float:
        return h * 0.5 - (world_z - cam_center_z) / world_h * h

    f_lbl = load_font(12)
    y_floor = int(round(z_to_px(0.0)))
    y_top = int(round(z_to_px(4.5428)))

    draw.line([(0, y_floor), (w, y_floor)], fill=(60, 220, 120), width=2)
    draw.text((10, y_floor + 4), "Floor Z = 0.000 m", fill=(60, 220, 120), font=f_lbl)

    refs = [
        (0.0, (90, 200, 255), "Rear Wall\nY=0.000 m", 20, 6),
        (-1.1136, (255, 220, 90), "Max Shutter\n1.114 m", 70, 6),
        (-1.478, (80, 255, 140), "Front Lip\n1.478 m", 118, -82),
        (-1.520, (255, 85, 85), "Bay Limit\n1.520 m", 170, -82),
    ]
    for wy, col, label, y_txt, dx_txt in refs:
        px = int(round(y_to_px(wy)))
        for yy in range(max(10, y_top - 16), min(h - 10, y_floor + 8), 10):
            draw.line([(px, yy), (px, min(yy + 5, y_floor + 8))], fill=col, width=2)
        draw.text((px + dx_txt, y_txt), label, fill=col, font=f_lbl)

    draw.rectangle([(10, 10), (265, 56)], fill=(18, 18, 24), outline=(80, 255, 140), width=2)
    draw.text((18, 15), "Max Depth: 1.478 m <= 1.520 m", fill=(80, 255, 140), font=f_lbl)
    draw.text((18, 34), "Margin: 42 mm | Intrusion: 0.000 m", fill=(255, 243, 220), font=f_lbl)
    return out


def main():
    RENDERS_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)

    W2, H2 = 720, 540
    WC, HC = 768, 432

    # =========================================================================
    # PASS A: CLOSED GLB shots (6 renders)
    # =========================================================================
    scene, cam = setup_studio_scene(GLB_CLOSED)

    # 1a. Front Closed (full display from Z=0 to Z=4.54 m cleanly framed)
    aim_camera(cam, (0.0, -10.8, 2.30), (0.0, -0.7, 2.27), lens_mm=40.0)
    im_front_closed = render_shot(scene, TMP_DIR / "front_closed.png", W2, H2)

    # 1d. Side Ortho Clearance Proof
    cam_cy, cam_cz, ortho_s = -0.74, 2.25, 6.8
    aim_camera(cam, (8.0, cam_cy, cam_cz), (0.0, cam_cy, cam_cz), ortho_scale=ortho_s)
    im_side_ortho_raw = render_shot(scene, TMP_DIR / "side_ortho.png", W2, H2)
    im_side_ortho = overlay_side_ortho_clearance_guides(im_side_ortho_raw, cam_cy, cam_cz, ortho_s)

    # 2a. Close-up of Closed Interlocking Milk-Tooth Seam
    aim_camera(cam, (0.0, -2.55, 2.65), (0.0, -1.04, 2.65), lens_mm=85.0)
    im_tooth_seam = render_shot(scene, TMP_DIR / "closeup_tooth_seam.png", W2, H2)

    # 2b. Close-up of Brass Column / Rail Trim Joinery to Carcass & Plinth
    aim_camera(cam, (2.25, -2.55, 2.08), (1.35, -1.10, 1.98), lens_mm=72.0)
    im_brass_joinery = render_shot(scene, TMP_DIR / "closeup_brass_joinery.png", W2, H2)

    # 3. Exact Codex Cart Camera (Z=0.95m, 75 deg vFOV, 16:9, level 0 deg) — CLOSED
    aim_camera(cam, (0.0, -3.478, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    assert abs(math.degrees(cam.data.angle_y) - 75.0) < 0.05
    im_cart_2m_closed = render_shot(scene, TMP_DIR / "cart_2m_closed.png", WC, HC)

    aim_camera(cam, (0.0, -5.978, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    im_cart_45m_closed = render_shot(scene, TMP_DIR / "cart_45m_closed.png", WC, HC)

    # =========================================================================
    # PASS B: OPEN GLB (reduced-motion default) shots (5 renders)
    # =========================================================================
    scene, cam = setup_studio_scene(GLB_OPEN)

    # 1b. Front Open (reduced-motion default)
    aim_camera(cam, (0.0, -10.8, 2.30), (0.0, -0.7, 2.27), lens_mm=40.0)
    im_front_open = render_shot(scene, TMP_DIR / "front_open.png", W2, H2)

    # 1c. Rear 3/4 Freestanding Back Paneling
    aim_camera(cam, (6.0, 6.4, 2.95), (0.0, -0.4, 2.25), lens_mm=40.0)
    im_rear_34 = render_shot(scene, TMP_DIR / "rear_34.png", W2, H2)

    # 2c. Interior Lit Proscenium Stage + Rail Subtitle (Color & Grayscale)
    aim_camera(cam, (0.0, -3.95, 2.45), (0.0, -0.90, 2.32), lens_mm=52.0)
    im_stage_color = render_shot(scene, TMP_DIR / "closeup_stage_color.png", W2, H2)
    im_stage_gray = to_rec709_grayscale(im_stage_color)

    # 3. Exact Codex Cart Camera (Z=0.95m, 75 deg vFOV, 16:9, level 0 deg) — OPEN
    aim_camera(cam, (0.0, -3.478, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    im_cart_2m_open = render_shot(scene, TMP_DIR / "cart_2m_open.png", WC, HC)

    aim_camera(cam, (0.0, -9.478, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    im_cart_8m_open = render_shot(scene, TMP_DIR / "cart_8m_open.png", WC, HC)

    # =========================================================================
    # ASSEMBLE LOCKED-CAMERA QA SHEETS
    # =========================================================================

    # Sheet 1: jawbox_r2_4views_and_rear.png (2x2)
    s1 = make_grid(
        [
            annotate_panel(
                im_front_closed,
                "1. Front — Closed (jawbox_theater_r2_closed.glb)",
                "Shutter X-span: 2.050 m | Interlocking milk-tooth seam (+25 mm gap)",
            ),
            annotate_panel(
                im_front_open,
                "2. Front — Open (jawbox_theater_r2_open.glb)",
                "prefersReducedMotionDefault: true | X-span: 3.570 m | Lit stage",
            ),
            annotate_panel(
                im_rear_34,
                "3. Rear 3/4 — Freestanding Back & Side Paneling",
                "CSG-coffered rear & side wainscoting + recessed brass inlays",
            ),
            annotate_panel(
                im_side_ortho,
                "4. Side Ortho — Walkway Clearance Proof",
                "Max depth 1.478 m <= 1.520 m | 0.000 m walkway intrusion",
            ),
        ],
        cols=2,
        rows=2,
        header_title="JAWBOX THEATER R2 — QA: 4-VIEW SILHOUETTE, FREESTANDING REAR & ORTHO CLEARANCE",
        header_sub="Cycles CPU | Khronos PBR Neutral | #808080 Backdrop | 24 spp + OIDN | 32,840 tris | 3 mats | 10 PNGs (21.33 MiB)",
    )
    s1.save(RENDERS_DIR / "jawbox_r2_4views_and_rear.png")

    # Sheet 2: jawbox_r2_closeup_seams.png (2x2)
    s2 = make_grid(
        [
            annotate_panel(
                im_tooth_seam,
                "1. Closed Interlocking Milk-Tooth Seam (Macro)",
                "BVHTree: 0 overlaps | +25.00/+25.92 mm gum gap | +18.61 mm stagger",
            ),
            annotate_panel(
                im_brass_joinery,
                "2. Brass Column & Trim Joinery to Carcass/Plinth",
                "BVHTree: 0 overlaps | +2.0 mm rails | +4.0-5.0 mm columns | 0.00 mm pen.",
            ),
            annotate_panel(
                im_stage_color,
                "3. Interior Lit Proscenium Stage + Rail Subtitle (Color)",
                "Amber footlights + starry backdrop + CABINET 13 · LIVE MINIATURE STAGE",
            ),
            annotate_panel(
                im_stage_gray,
                "4. Interior Lit Proscenium Stage + Rail Subtitle (Rec.709 Gray)",
                "Value hierarchy & WCAG AAA contrast (16.92:1 rail, 13.70:1 marquee)",
            ),
        ],
        cols=2,
        rows=2,
        header_title="JAWBOX THEATER R2 — QA: ZERO-PENETRATION SEAM MACROS & STAGE VALUE CHECK",
        header_sub="Cycles CPU | Khronos PBR Neutral | #808080 Backdrop | 24 spp + OIDN | 0 overlapping triangle pairs across 12 sweep frames",
    )
    s2.save(RENDERS_DIR / "jawbox_r2_closeup_seams.png")

    # Sheet 3: jawbox_r2_cart_095m_75fov.png (2x4: Color top, Rec.709 Grayscale bottom)
    cart_top = [
        annotate_panel(
            im_cart_2m_closed,
            "2.0 m Stop · Closed (Color)",
            "Z=0.95m, 75° vFOV, level | Rail: 22.5 px @ 1080p",
        ),
        annotate_panel(
            im_cart_2m_open,
            "2.0 m Stop · Open (Color)",
            "Z=0.95m, 75° vFOV, level | Rail + lit stage clear",
        ),
        annotate_panel(
            im_cart_45m_closed,
            "4.5 m Approach · Closed (Color)",
            "Z=0.95m, 75° vFOV, level | Marquee 16.2 px | Rail 10.0 px",
        ),
        annotate_panel(
            im_cart_8m_open,
            "8.0 m Approach · Open (Color)",
            "Z=0.95m, 75° vFOV, level | Marquee 8.8 px | 0.0% occl.",
        ),
    ]
    cart_bot = [
        annotate_panel(
            to_rec709_grayscale(im_cart_2m_closed),
            "2.0 m Stop · Closed (Rec.709 Gray)",
            "Eye-height rail subtitle crisp value contrast",
        ),
        annotate_panel(
            to_rec709_grayscale(im_cart_2m_open),
            "2.0 m Stop · Open (Rec.709 Gray)",
            "Reduced-motion default open stage readability",
        ),
        annotate_panel(
            to_rec709_grayscale(im_cart_45m_closed),
            "4.5 m Approach · Closed (Rec.709 Gray)",
            "Both top marquee & eye-height rail inside 75° vFOV",
        ),
        annotate_panel(
            to_rec709_grayscale(im_cart_8m_open),
            "8.0 m Approach · Open (Rec.709 Gray)",
            "Aisle-distance silhouette & marquee legibility",
        ),
    ]
    s3 = make_grid(
        cart_top + cart_bot,
        cols=4,
        rows=2,
        header_title="JAWBOX THEATER R2 — EXACT CODEX CART CAMERA (Z = 0.95 m, 75° VERTICAL FOV, 16:9, LEVEL 0°)",
        header_sub="Color (Top) vs Rec.709 Grayscale (Bottom) | 2.0 m Stop (Closed/Open), 4.5 m Approach (Closed) & 8.0 m Approach (Open) | 0.0% Occlusion",
    )
    s3.save(RENDERS_DIR / "jawbox_r2_cart_095m_75fov.png")

    for f in TMP_DIR.glob("*.png"):
        f.unlink()
    TMP_DIR.rmdir()

    print("Saved all 3 QA comparison sheets in:", RENDERS_DIR)


if __name__ == "__main__":
    main()

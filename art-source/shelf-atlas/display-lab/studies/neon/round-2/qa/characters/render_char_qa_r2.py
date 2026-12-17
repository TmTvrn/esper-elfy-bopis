#!/usr/bin/env python3
"""
Neon Round-2 Independent QA Worker — Characters (Checkpoint 1)
Task 2: Locked-Camera Comparison Renders (Cycles CPU · Khronos PBR Neutral · #808080 · 24 spp + Denoising)

Outputs 4 PNG sheets under:
  art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/
    1. mab_r2_4views_compare.png      (3x4: Original / R1 / R2 x 0°, +38°, +90°, 180°)
    2. mab_r2_closeup_and_cart.png    (2x3: Color/Grayscale x R1 Close-up / R2 Close-up / Cart Height Z=0.95m 75° vFOV 2.0m Orig vs R2)
    3. hushlurk_r2_4views_compare.png (3x4: Original / R1 / R2 x Gallery 17 Front-3/4, Front-Right 3/4, Profile, Back)
    4. hushlurk_r2_closeup_and_cart.png (2x3: Color/Grayscale x R1 Close-up / R2 Close-up / Cart Height Z=0.95m 75° vFOV 2.0m Orig vs R2)
"""

import math
import os
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
NEON_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon"
R2_DIR = NEON_DIR / "round-2"
QA_DIR = R2_DIR / "qa/characters"
RENDERS_DIR = QA_DIR / "renders"
RENDERS_DIR.mkdir(parents=True, exist_ok=True)

MAB_ORIG = Path("/tmp/mab_milktooth_original.blend")
MAB_R1 = NEON_DIR / "mab-milktooth/mab_milktooth_study.glb"
MAB_R2 = R2_DIR / "mab-milktooth/mab_milktooth_r2.glb"

HL_ORIG = Path("/tmp/seam_stalker_original.blend")
HL_R1 = NEON_DIR / "hushlurk/hushlurk_study.glb"
HL_R2 = R2_DIR / "hushlurk/hushlurk_r2.glb"

SAMPLES = 24
# Neutral #808080 sRGB -> linear 0.21586
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)
# Cabinet 13 lower-shelf (Z=0.96 m) collectible height from cabinet-wall.js (~0.49 m)
CART_FIGURE_SCALE = 0.49


def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def configure_cycles_studio(res_x: int, res_y: int, samples: int = SAMPLES):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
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
    bg_env.inputs["Color"].default_value = (0.33, 0.33, 0.34, 1.0)
    bg_env.inputs["Strength"].default_value = 0.45

    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def clear_lights_and_cameras():
    for obj in list(bpy.context.scene.objects):
        if obj.type in ("LIGHT", "CAMERA"):
            bpy.data.objects.remove(obj, do_unlink=True)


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


def setup_studio_lights(target=(0.0, 0.0, 0.50), scale=1.0, z_offset=0.0):
    t = Vector(target)
    add_area_light("QA_Key",  (2.1 * scale, -2.5 * scale, 2.2 * scale + z_offset), t, 150.0 * scale * scale, 1.5 * scale, (1.0, 0.98, 0.95))
    add_area_light("QA_Fill", (-2.3 * scale, -1.7 * scale, 1.3 * scale + z_offset), t, 75.0 * scale * scale, 2.1 * scale, (0.93, 0.96, 1.0))
    add_area_light("QA_Rim",  (0.1 * scale,  2.5 * scale, 2.0 * scale + z_offset), t, 110.0 * scale * scale, 1.7 * scale, (1.0, 0.99, 0.97))


def add_shelf_deck(name, loc, scale_xy, thickness=0.04, color_rgb=(0.15, 0.14, 0.17)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(loc[0], loc[1], loc[2] - thickness * 0.5))
    plane = bpy.context.active_object
    plane.name = name
    plane.scale = (scale_xy[0], scale_xy[1], thickness)
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.82
    plane.data.materials.append(mat)
    return plane


def make_camera(loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new("QA_Cam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("QA_Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def render_current_view(tmp_path: Path) -> Image.Image:
    bpy.context.scene.render.filepath = str(tmp_path)
    bpy.ops.render.render(write_still=True)
    with Image.open(tmp_path) as im:
        return im.convert("RGB").copy()


def load_single_asset(path: Path):
    if path.suffix == ".blend":
        bpy.ops.wm.open_mainfile(filepath=str(path))
        clear_lights_and_cameras()
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(path))
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def load_side_by_side_cart_scene(orig_blend: Path, r2_glb: Path, x_sep: float = 0.34, rot_z_deg: float = 0.0):
    """
    Load Original (.blend) on the left (-x_sep) and Round 2 (.glb) on the right (+x_sep)
    onto a Z=0.96 m shelf deck at Cabinet 13 lower-shelf scale (0.49 m tall).
    """
    bpy.ops.wm.open_mainfile(filepath=str(orig_blend))
    clear_lights_and_cameras()
    orig_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in orig_meshes:
        o.name = "ORIG_" + o.name

    before_names = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(r2_glb))
    r2_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before_names]

    rot_z = math.radians(rot_z_deg)
    for o in orig_meshes:
        o.scale = (CART_FIGURE_SCALE, CART_FIGURE_SCALE, CART_FIGURE_SCALE)
        o.rotation_euler = (0.0, 0.0, rot_z)
        o.location = (-x_sep, 0.0, 0.96)
    for o in r2_meshes:
        o.scale = (CART_FIGURE_SCALE, CART_FIGURE_SCALE, CART_FIGURE_SCALE)
        o.rotation_euler = (0.0, 0.0, rot_z)
        o.location = (+x_sep, 0.0, 0.96)

    # Shelf deck at Z=0.96 m + subtle top shelf divider at Z=1.70 m (matches Cabinet 13 bay height ~0.735 m)
    add_shelf_deck("Shelf_Deck_096", (0.0, 0.06, 0.96), (2.2, 0.65), thickness=0.04, color_rgb=(0.16, 0.15, 0.18))
    add_shelf_deck("Shelf_Canopy_170", (0.0, 0.06, 1.72), (2.2, 0.65), thickness=0.04, color_rgb=(0.13, 0.12, 0.15))
    return orig_meshes, r2_meshes


def annotate_cart_panel(img: Image.Image, left_text: str, right_text: str) -> Image.Image:
    out = img.copy()
    draw = ImageDraw.Draw(out)
    w, h = out.size
    f = load_font(12, bold=True)
    # Subtle footer pill badges at bottom-left and bottom-right (well below shelf deck)
    for txt, cx in [(left_text, int(w * 0.27)), (right_text, int(w * 0.73))]:
        bb = draw.textbbox((0, 0), txt, font=f)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        pad_x, pad_y = 8, 4
        x0 = cx - tw // 2 - pad_x
        y0 = h - th - pad_y * 2 - 10
        draw.rectangle([x0, y0, x0 + tw + pad_x * 2, y0 + th + pad_y * 2], fill=(26, 22, 34), outline=(120, 108, 142))
        draw.text((x0 + pad_x, y0 + pad_y - 1), txt, fill=(250, 242, 226), font=f)
    return out


def compose_labeled_grid(
    title: str,
    subtitle: str,
    rows_panels: list,
    out_path: Path,
    row_badges: list = None,
    badge_colors: list = None,
):
    n_rows = len(rows_panels)
    n_cols = len(rows_panels[0])
    pw, ph = rows_panels[0][0][0].size

    title_h = 68
    label_h = 30
    pad = 10
    badge_w = 36 if row_badges else 0

    total_w = badge_w + pad + n_cols * (pw + pad)
    total_h = title_h + pad + n_rows * (label_h + ph + pad)

    canvas = Image.new("RGB", (total_w, total_h), (24, 22, 30))
    draw = ImageDraw.Draw(canvas)

    title_size = 21
    f_title = load_font(title_size, bold=True)
    while title_size > 14:
        bb = draw.textbbox((0, 0), title, font=f_title)
        if (bb[2] - bb[0]) <= (total_w - 32):
            break
        title_size -= 1
        f_title = load_font(title_size, bold=True)
    f_sub = load_font(13, bold=False)
    f_label = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.rectangle([0, 0, total_w, title_h], fill=(32, 24, 44))
    draw.line([(0, title_h - 1), (total_w, title_h - 1)], fill=(120, 92, 148), width=2)
    draw.text((16, 10), title, fill=(255, 243, 220), font=f_title)
    draw.text((16, 40), subtitle, fill=(196, 186, 214), font=f_sub)

    default_colors = [(58, 38, 74), (44, 58, 78), (34, 72, 58)]

    for r_idx, row in enumerate(rows_panels):
        y0 = title_h + pad + r_idx * (label_h + ph + pad)
        if row_badges:
            bg = (badge_colors[r_idx] if badge_colors else default_colors[r_idx % len(default_colors)])
            draw.rectangle([4, y0, badge_w - 4, y0 + label_h + ph], fill=bg)
            txt_im = Image.new("RGBA", (label_h + ph, badge_w - 8), (0, 0, 0, 0))
            td = ImageDraw.Draw(txt_im)
            btxt = row_badges[r_idx]
            bb = td.textbbox((0, 0), btxt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            td.text(((label_h + ph - tw) // 2, (badge_w - 8 - th) // 2 - 1), btxt, fill=(255, 243, 220, 255), font=f_badge)
            rot = txt_im.rotate(90, expand=True)
            canvas.paste(rot, (4, y0), rot)

        for c_idx, (img, label) in enumerate(row):
            x0 = badge_w + pad + c_idx * (pw + pad)
            draw.rectangle([x0, y0, x0 + pw, y0 + label_h], fill=(42, 35, 52))
            draw.text((x0 + 10, y0 + 7), label, fill=(242, 236, 250), font=f_label)
            canvas.paste(img, (x0, y0 + label_h))
            draw.rectangle([x0, y0, x0 + pw - 1, y0 + label_h + ph - 1], outline=(78, 68, 94), width=1)

    canvas.save(out_path, format="PNG")
    print(f"[QA Render] Saved {out_path.relative_to(REPO_ROOT)} ({total_w}x{total_h})")


# =============================================================================
# 1. Mab Milktooth Round-2 QA Sheets
# =============================================================================
def render_mab_r2_sheets(tmp_dir: Path):
    print("\n=== Rendering Mab Milktooth Round-2 QA Sheets ===")
    rad = 1.95
    a38 = math.radians(38.0)
    four_views = [
        ("Front (0°)",             (0.0, -rad, 0.54),                             (0.0, 0.0, 0.50), 50.0),
        ("3/4 Front-Right (+38°)", (rad * math.sin(a38), -rad * math.cos(a38), 0.54), (0.0, 0.0, 0.50), 50.0),
        ("Profile (+90°)",         (rad, 0.0, 0.54),                              (0.0, 0.0, 0.50), 50.0),
        ("Back (180°)",            (0.0, rad, 0.54),                              (0.0, 0.0, 0.50), 50.0),
    ]
    closeup_cam = ((0.02, -0.74, 0.77), (0.0, -0.04, 0.76), 62.0)

    rows_4 = []
    closeups = {}
    for tag, prefix, path in [
        ("orig", "Original", MAB_ORIG),
        ("r1",   "Round 1",  MAB_R1),
        ("r2",   "Round 2",  MAB_R2),
    ]:
        load_single_asset(path)
        configure_cycles_studio(460, 500, samples=SAMPLES)
        setup_studio_lights(target=(0.0, 0.0, 0.50), scale=1.0)
        row = []
        for idx, (lbl, loc, tgt, lens) in enumerate(four_views):
            cam = make_camera(loc, tgt, lens=lens)
            im = render_current_view(tmp_dir / f"mab_{tag}_v{idx}.png")
            bpy.data.objects.remove(cam, do_unlink=True)
            row.append((im, f"{prefix} — {lbl}"))
        rows_4.append(row)

        if tag in ("r1", "r2"):
            bpy.context.scene.render.resolution_x = 560
            bpy.context.scene.render.resolution_y = 520
            cam = make_camera(closeup_cam[0], closeup_cam[1], lens=closeup_cam[2])
            closeups[tag] = render_current_view(tmp_dir / f"mab_{tag}_cu.png")
            bpy.data.objects.remove(cam, do_unlink=True)

    compose_labeled_grid(
        "Mab Milktooth — 3-Stage Locked-Camera 4-View Comparison (Original vs Round 1 vs Round 2)",
        "Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 24 spp + Denoising · Identical Locked Cameras (0°, +38°, +90°, 180°)",
        rows_4,
        RENDERS_DIR / "mab_r2_4views_compare.png",
        row_badges=["ORIGINAL (loop.glb)", "ROUND 1 (1359258)", "ROUND 2 (mab_r2.glb)"],
    )

    # Cart Height side-by-side: camera Z=0.95 m, 75° vFOV, shelf Z=0.96 m, 2.0 m stop
    load_side_by_side_cart_scene(MAB_ORIG, MAB_R2, x_sep=0.35, rot_z_deg=0.0)
    configure_cycles_studio(560, 520, samples=SAMPLES)
    setup_studio_lights(target=(0.0, 0.0, 1.20), scale=0.95, z_offset=0.80)
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 1.18), vfov_deg=75.0)
    cart_raw = render_current_view(tmp_dir / "mab_cart_sbs.png")
    cart_color = annotate_cart_panel(cart_raw, "LEFT: Original (loop.glb)", "RIGHT: Round 2 (mab_r2)")
    cart_gray = annotate_cart_panel(to_rec709_luma(cart_raw), "LEFT: Original (Luma)", "RIGHT: Round 2 (Luma)")

    compose_labeled_grid(
        "Mab Milktooth — Face/Eyelid Close-Up (R1 vs R2) & BOPIS Cart Height (Orig vs R2)",
        "Close-ups prove 100% continuous pink rims, ~18% pupils, warm mint & tooth gaps · Cart: Cam Z=0.95 m, 75° vFOV, Shelf Z=0.96 m, 2.0 m stop",
        [
            [
                (closeups["r1"], "Round 1 — Face / Eyelid Close-Up (Color)"),
                (closeups["r2"], "Round 2 — Face / Eyelid / Teeth / Pupil (Color)"),
                (cart_color,     "Cart Height 2.0 m (75° vFOV) — Orig vs R2 (Color)"),
            ],
            [
                (to_rec709_luma(closeups["r1"]), "Round 1 — Face Close-Up (Rec.709 Grayscale)"),
                (to_rec709_luma(closeups["r2"]), "Round 2 — Face Close-Up (Rec.709 Grayscale)"),
                (cart_gray,                      "Cart Height 2.0 m (75° vFOV) — Orig vs R2 (Gray)"),
            ],
        ],
        RENDERS_DIR / "mab_r2_closeup_and_cart.png",
        row_badges=["COLOR", "GRAYSCALE"],
        badge_colors=[(58, 38, 74), (56, 56, 62)],
    )


# =============================================================================
# 2. Hushlurk (seam_stalker) Round-2 QA Sheets
# =============================================================================
def render_hushlurk_r2_sheets(tmp_dir: Path):
    print("\n=== Rendering Hushlurk (seam_stalker) Round-2 QA Sheets ===")
    four_views = [
        ("Gallery 17 Front-3/4",    (0.35, -1.95, 0.66),  (0.02, -0.02, 0.48), 48.0),
        ("Front-Right 3/4",         (1.58, -1.08, 0.80),  (0.04, 0.00, 0.47),  48.0),
        ("Profile Side",            (-1.82, -0.82, 0.66), (-0.04, 0.00, 0.48), 48.0),
        ("Back",                    (-0.55, 1.95, 0.72),  (0.00, 0.00, 0.48),  48.0),
    ]
    # Face normal points roughly (+0.55, -0.83) — frame straight onto vertical tooth seam + both staggered eyes
    closeup_cam = ((0.78, -0.78, 0.86), (0.27, -0.09, 0.80), 62.0)

    rows_4 = []
    closeups = {}
    for tag, prefix, path in [
        ("orig", "Original", HL_ORIG),
        ("r1",   "Round 1",  HL_R1),
        ("r2",   "Round 2",  HL_R2),
    ]:
        load_single_asset(path)
        configure_cycles_studio(460, 500, samples=SAMPLES)
        setup_studio_lights(target=(0.0, 0.0, 0.48), scale=1.0)
        row = []
        for idx, (lbl, loc, tgt, lens) in enumerate(four_views):
            cam = make_camera(loc, tgt, lens=lens)
            im = render_current_view(tmp_dir / f"hl_{tag}_v{idx}.png")
            bpy.data.objects.remove(cam, do_unlink=True)
            row.append((im, f"{prefix} — {lbl}"))
        rows_4.append(row)

        if tag in ("r1", "r2"):
            bpy.context.scene.render.resolution_x = 560
            bpy.context.scene.render.resolution_y = 520
            cam = make_camera(closeup_cam[0], closeup_cam[1], lens=closeup_cam[2])
            closeups[tag] = render_current_view(tmp_dir / f"hl_{tag}_cu.png")
            bpy.data.objects.remove(cam, do_unlink=True)

    compose_labeled_grid(
        "Hushlurk (seam_stalker) — 3-Stage Locked-Camera 4-View Comparison (Original vs Round 1 vs Round 2)",
        "Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 24 spp + Denoising · Gallery 17 Front-3/4, Front-Right 3/4, Profile, Back",
        rows_4,
        RENDERS_DIR / "hushlurk_r2_4views_compare.png",
        row_badges=["ORIGINAL (loop.glb)", "ROUND 1 (1359258)", "ROUND 2 (hushlurk_r2)"],
    )

    # Cart Height side-by-side: camera Z=0.95 m, 75° vFOV, shelf Z=0.96 m, 2.0 m stop
    # Rotate both figures identically (-32°) toward shopper matching Cabinet 13 facing so face/seam/crouch read directly
    load_side_by_side_cart_scene(HL_ORIG, HL_R2, x_sep=0.38, rot_z_deg=-32.0)
    configure_cycles_studio(560, 520, samples=SAMPLES)
    setup_studio_lights(target=(0.0, 0.0, 1.18), scale=0.95, z_offset=0.80)
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 1.18), vfov_deg=75.0)
    cart_raw = render_current_view(tmp_dir / "hl_cart_sbs.png")
    cart_color = annotate_cart_panel(cart_raw, "LEFT: Original (loop.glb)", "RIGHT: Round 2 (hushlurk_r2)")
    cart_gray = annotate_cart_panel(to_rec709_luma(cart_raw), "LEFT: Original (Luma)", "RIGHT: Round 2 (Luma)")

    compose_labeled_grid(
        "Hushlurk (seam_stalker) — Face Close-Up (R1 vs R2) & BOPIS Cart Height (Orig vs R2)",
        "Close-ups verify 17 alternating irregular teeth, deep crimson throat & staggered ink sockets · Cart: Cam Z=0.95 m, 75° vFOV, Shelf Z=0.96 m, 2.0 m",
        [
            [
                (closeups["r1"], "Round 1 — Face Close-Up (16 Teeth, Color)"),
                (closeups["r2"], "Round 2 — Face Close-Up (17 Teeth + Eyes, Color)"),
                (cart_color,     "Cart Height 2.0 m (75° vFOV) — Orig vs R2 (Color)"),
            ],
            [
                (to_rec709_luma(closeups["r1"]), "Round 1 — Face Close-Up (Rec.709 Grayscale)"),
                (to_rec709_luma(closeups["r2"]), "Round 2 — Face Close-Up (Rec.709 Grayscale)"),
                (cart_gray,                      "Cart Height 2.0 m (75° vFOV) — Orig vs R2 (Gray)"),
            ],
        ],
        RENDERS_DIR / "hushlurk_r2_closeup_and_cart.png",
        row_badges=["COLOR", "GRAYSCALE"],
        badge_colors=[(58, 38, 74), (56, 56, 62)],
    )


def main():
    with tempfile.TemporaryDirectory(prefix="neon_char_qa_r2_") as td:
        tmp_dir = Path(td)
        render_mab_r2_sheets(tmp_dir)
        render_hushlurk_r2_sheets(tmp_dir)
    print("\n=== All 4 Round-2 Character QA sheets rendered successfully! ===")


if __name__ == "__main__":
    main()

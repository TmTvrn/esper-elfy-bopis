#!/usr/bin/env python3
"""
Neon Batch-3 Independent QA Worker #1 — Lodecone (cone_tusker)
Task 2: Locked-Camera Matched Comparison Sheets
  (Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 24 spp + Denoising)

Writes ONLY inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker/
    1. cone_tusker_4views_compare.png    (2x4: Original vs Batch-3 across 0°, +38°, +90°, 180°)
    2. cone_tusker_ref_closeup_cart.png  (2x3: Color & Rec.709 Grayscale x Gallery Ref / Batch-3 Close-Up / Cart Height Z=0.95m 75° vFOV 2.0m 0.80m scale Orig vs B3)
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
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker"

ORIG_BLEND = Path("/tmp/cone_tusker_original.blend")
B3_GLB = STUDY_DIR / "cone_tusker_b3.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/cone_tusker.jpg"

SAMPLES = 24
# Neutral #808080 sRGB -> linear ~0.21586
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)
# Exact BOPIS stage scale for cone_tusker (0.80 m)
CART_STAGE_SCALE = 0.80
CART_DECK_Z = 0.85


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


def setup_studio_lights(target=(0.0, 0.0, 0.20), scale=1.0, z_offset=0.0):
    t = Vector(target)
    add_area_light("QA_Key",  (2.1 * scale, -2.4 * scale, 2.1 * scale + z_offset), t, 145.0 * scale * scale, 1.5 * scale, (1.0, 0.98, 0.95))
    add_area_light("QA_Fill", (-2.2 * scale, -1.7 * scale, 1.4 * scale + z_offset), t, 80.0 * scale * scale, 2.0 * scale, (0.94, 0.96, 1.0))
    add_area_light("QA_Rim",  (0.1 * scale,  2.4 * scale, 1.9 * scale + z_offset), t, 110.0 * scale * scale, 1.7 * scale, (1.0, 0.99, 0.97))


def add_shelf_deck(name, loc, scale_xy, thickness=0.04, color_rgb=(0.18, 0.17, 0.20)):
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


def load_side_by_side_cart_scene(orig_blend: Path, b3_glb: Path, x_sep: float = 0.50, rot_z_deg: float = -34.0):
    bpy.ops.wm.open_mainfile(filepath=str(orig_blend))
    clear_lights_and_cameras()
    orig_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in orig_meshes:
        o.name = "ORIG_" + o.name

    before_names = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(b3_glb))
    b3_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before_names]

    rot_z = math.radians(rot_z_deg)
    for o in orig_meshes:
        o.scale = (CART_STAGE_SCALE, CART_STAGE_SCALE, CART_STAGE_SCALE)
        o.rotation_euler = (0.0, 0.0, rot_z)
        o.location = (-x_sep, 0.0, CART_DECK_Z)
    for o in b3_meshes:
        o.scale = (CART_STAGE_SCALE, CART_STAGE_SCALE, CART_STAGE_SCALE)
        o.rotation_euler = (0.0, 0.0, rot_z)
        o.location = (+x_sep, 0.0, CART_DECK_Z)

    # Display stage deck at Z=0.85 m + subtle upper canopy divider at Z=1.72 m
    add_shelf_deck("Stage_Deck", (0.0, 0.05, CART_DECK_Z), (2.6, 0.90), thickness=0.04, color_rgb=(0.24, 0.22, 0.27))
    add_shelf_deck("Stage_Canopy", (0.0, 0.05, 1.72), (2.6, 0.90), thickness=0.04, color_rgb=(0.13, 0.12, 0.15))
    return orig_meshes, b3_meshes


def annotate_cart_panel(img: Image.Image, left_text: str, right_text: str) -> Image.Image:
    out = img.copy()
    draw = ImageDraw.Draw(out)
    w, h = out.size
    f = load_font(12, bold=True)
    for txt, cx in [(left_text, int(w * 0.26)), (right_text, int(w * 0.74))]:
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

    default_colors = [(58, 38, 74), (34, 72, 58)]

    for r_idx, row in enumerate(rows_panels):
        y0 = title_h + pad + r_idx * (label_h + ph + pad)
        if row_badges:
            bg = badge_colors[r_idx] if badge_colors else default_colors[r_idx % len(default_colors)]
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


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="cone_tusker_qa_") as td:
        tmp_dir = Path(td)

        # ---------------------------------------------------------------------
        # Sheet 1: 2x4 Locked-Camera 4-View Comparison (Original vs Batch-3)
        # Model dims: X=0.425m, Y=1.000m (front=-Y, tail=+Y), Z=0.398m
        # ---------------------------------------------------------------------
        a38 = math.radians(38.0)
        rad_fb = 1.48
        rad_34 = 1.66
        rad_side = 1.76
        four_views = [
            ("Front (0°)",             (0.0, -rad_fb, 0.36),                                  (0.0, -0.05, 0.19), 50.0),
            ("3/4 Front-Right (+38°)", (rad_34 * math.sin(a38), -rad_34 * math.cos(a38), 0.48), (0.0, -0.02, 0.19), 50.0),
            ("Profile Side (+90°)",    (rad_side, 0.0, 0.25),                                 (0.0, 0.0, 0.19),   50.0),
            ("Back (180°)",            (0.0, rad_fb, 0.42),                                   (0.0, 0.05, 0.20),  50.0),
        ]

        rows_4 = []
        b3_closeup_im = None
        for tag, prefix, path in [
            ("orig", "Original", ORIG_BLEND),
            ("b3",   "Batch-3",  B3_GLB),
        ]:
            load_single_asset(path)
            configure_cycles_studio(500, 420, samples=SAMPLES)
            setup_studio_lights(target=(0.0, 0.0, 0.20), scale=1.0)
            row = []
            for idx, (lbl, loc, tgt, lens) in enumerate(four_views):
                cam = make_camera(loc, tgt, lens=lens)
                im = render_current_view(tmp_dir / f"ct_{tag}_v{idx}.png")
                bpy.data.objects.remove(cam, do_unlink=True)
                row.append((im, f"{prefix} — {lbl}"))
            rows_4.append(row)

            # Render Batch-3 Close-Up matching gallery ref side (-X, -Y, +Z):
            # Ruff crown, fierce brow, glowing eyes, blue-tipped tusks & shingled scales
            if tag == "b3":
                bpy.context.scene.render.resolution_x = 540
                bpy.context.scene.render.resolution_y = 540
                cam = make_camera((-0.58, -0.82, 0.44), (-0.01, -0.14, 0.19), lens=46.0)
                b3_closeup_im = render_current_view(tmp_dir / "ct_b3_closeup.png")
                bpy.data.objects.remove(cam, do_unlink=True)

        compose_labeled_grid(
            "Lodecone (cone_tusker) — Locked-Camera 4-View Comparison (Original vs Batch-3 Cleaned)",
            "Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 24 spp + Denoising · Identical Locked Cameras (0°, +38°, +90°, 180°)",
            rows_4,
            QA_DIR / "cone_tusker_4views_compare.png",
            row_badges=["ORIGINAL (station.glb)", "BATCH-3 (cone_tusker_b3)"],
            badge_colors=[(72, 42, 68), (34, 72, 66)],
        )

        # ---------------------------------------------------------------------
        # Sheet 2: 2x3 Ref / Batch-3 Close-Up / Exact BOPIS Cart Height (Color + Rec.709 Gray)
        # ---------------------------------------------------------------------
        with Image.open(REF_JPG) as rim:
            ref_im = rim.convert("RGB").resize((540, 540), Image.Resampling.LANCZOS)

        # Exact BOPIS Cart Height: camera Z=0.95 m, 75° vFOV, 2.0 m stop, 0.80 m stage scale
        load_side_by_side_cart_scene(ORIG_BLEND, B3_GLB, x_sep=0.50, rot_z_deg=-34.0)
        configure_cycles_studio(540, 540, samples=SAMPLES)
        setup_studio_lights(target=(0.0, 0.0, CART_DECK_Z + 0.18), scale=1.0, z_offset=0.72)
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, CART_DECK_Z + 0.16), vfov_deg=75.0)
        cart_raw = render_current_view(tmp_dir / "ct_cart_sbs.png")
        cart_color = annotate_cart_panel(cart_raw, "LEFT: Original (station.glb)", "RIGHT: Batch-3 (Cleaned)")
        cart_gray = annotate_cart_panel(to_rec709_luma(cart_raw), "LEFT: Original (Luma)", "RIGHT: Batch-3 (Luma)")

        compose_labeled_grid(
            "Lodecone (cone_tusker) — Gallery Ref, Batch-3 Close-Up & Exact BOPIS Cart Height (Orig vs B3)",
            "Cycles CPU · Khronos PBR Neutral · #808080 · Top: Color / Bottom: Rec.709 Grayscale · Cart: Cam Z=0.95 m, 75° vFOV, 2.0 m stop, 0.80 m scale",
            [
                [
                    (ref_im,        "Gallery JPEG Reference (Color)"),
                    (b3_closeup_im, "Batch-3 Close-Up: Ruff, Brow, Eyes & Tusks"),
                    (cart_color,    "BOPIS Cart Height 2.0 m (75° vFOV, 0.80 m)"),
                ],
                [
                    (to_rec709_luma(ref_im),        "Gallery JPEG Reference (Rec.709 Grayscale)"),
                    (to_rec709_luma(b3_closeup_im), "Batch-3 Close-Up (Rec.709 Grayscale)"),
                    (cart_gray,                     "BOPIS Cart Height 2.0 m (Rec.709 Grayscale)"),
                ],
            ],
            QA_DIR / "cone_tusker_ref_closeup_cart.png",
            row_badges=["COLOR", "GRAYSCALE (Rec.709)"],
            badge_colors=[(58, 38, 74), (56, 56, 62)],
        )

    print("=== Lodecone (cone_tusker) QA Comparison Sheets Complete ===")


if __name__ == "__main__":
    main()

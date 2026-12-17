#!/usr/bin/env python3
"""
Independent QA Visual Render Sheets for Repaired Skewshade (stripe_grinner) Batch-3 Pilot.
Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 24 spp + Denoising.

Outputs into:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner/
    1. stripe_grinner_4views_compare.png
       2x5 Locked-Camera Comparison: Original (loop.glb) vs Repaired Batch-3
       across Front (Mask Hero), Right (-Y Spine & Shoulder), Left (+Y), Back (-X), Top/3-4
    2. stripe_grinner_ref_closeup_cart.png
       2x4 Color + Rec.709 Grayscale:
       Gallery JPEG Ref | B3 Close-Up (Mask & Forehead) | B3 Close-Up (Shoulders & Arch) | Exact BOPIS Cart Height (Z=0.95m, 75° vFOV, 2.0m stop, 0.45m scale)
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
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner"

ORIG_BLEND = Path("/tmp/stripe_grinner_original.blend")
B3_GLB = STUDY_DIR / "stripe_grinner_b3.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/stripe_grinner.jpg"

SAMPLES = 24
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
CART_STAGE_SCALE = 0.45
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
    bg_env.inputs["Color"].default_value = (0.36, 0.36, 0.37, 1.0)
    bg_env.inputs["Strength"].default_value = 0.52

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
    add_area_light("QA_Key",  (2.1 * scale, -2.3 * scale, 2.2 * scale + z_offset), t, 145.0 * scale * scale, 1.6 * scale, (1.0, 0.98, 0.95))
    add_area_light("QA_Fill", (1.8 * scale,  2.2 * scale, 1.5 * scale + z_offset), t, 90.0 * scale * scale,  2.0 * scale, (0.94, 0.96, 1.0))
    add_area_light("QA_Rim",  (-2.4 * scale, -0.4 * scale, 2.0 * scale + z_offset), t, 115.0 * scale * scale, 1.8 * scale, (1.0, 0.99, 0.97))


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


def load_side_by_side_cart_scene(orig_blend: Path, b3_glb: Path, x_sep: float = 0.34, rot_z_deg: float = -18.0):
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

    add_shelf_deck("Stage_Deck", (0.0, 0.05, CART_DECK_Z), (2.4, 0.85), thickness=0.04, color_rgb=(0.24, 0.22, 0.27))
    add_shelf_deck("Stage_Canopy", (0.0, 0.05, 1.55), (2.4, 0.85), thickness=0.04, color_rgb=(0.13, 0.12, 0.15))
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
    with tempfile.TemporaryDirectory(prefix="stripe_grinner_qa_") as td:
        tmp_dir = Path(td)

        # ---------------------------------------------------------------------
        # Sheet 1: 2x5 Locked-Camera Comparison (Original vs Repaired Batch-3)
        # Across Front, Back, Left, Right, Top/3-4
        # ---------------------------------------------------------------------
        rad = 1.92
        tgt_mid = (0.0, 0.0, 0.50)
        five_views = [
            ("Front (+X / Mask)",       (rad, 0.0, 0.60),              tgt_mid, 50.0),
            ("Back (-X / Rear Spine)",  (-rad, 0.0, 0.60),             tgt_mid, 50.0),
            ("Left (+Y Profile)",       (0.0, rad, 0.56),              tgt_mid, 50.0),
            ("Right (-Y Spine & Shld)", (0.0, -rad, 0.56),             tgt_mid, 50.0),
            ("Top / High 3/4 (+X,-Y)",  (1.22, -1.28, 1.48),           (0.0, 0.0, 0.54), 50.0),
        ]

        rows_5 = []
        b3_mask_closeup = None
        b3_shoulder_closeup = None

        for tag, prefix, path in [
            ("orig", "Original", ORIG_BLEND),
            ("b3",   "Repaired B3", B3_GLB),
        ]:
            load_single_asset(path)
            configure_cycles_studio(420, 480, samples=SAMPLES)
            setup_studio_lights(target=(0.0, 0.0, 0.52), scale=1.0)
            row = []
            for idx, (lbl, loc, tgt, lens) in enumerate(five_views):
                cam = make_camera(loc, tgt, lens=lens)
                im = render_current_view(tmp_dir / f"sg_{tag}_v{idx}.png")
                bpy.data.objects.remove(cam, do_unlink=True)
                row.append((im, f"{prefix} — {lbl}"))
            rows_5.append(row)

            if tag == "b3":
                bpy.context.scene.render.resolution_x = 512
                bpy.context.scene.render.resolution_y = 512

                # Close-up 1: Dagger-shield mask, forehead crest & hollow eyes (verify 0 forehead graze)
                head_tgt = (0.145, 0.025, 0.695)
                cam = make_camera((0.145 + 0.30, 0.025 - 0.52, 0.77), head_tgt, lens=54.0)
                b3_mask_closeup = render_current_view(tmp_dir / "sg_b3_mask_closeup.png")
                bpy.data.objects.remove(cam, do_unlink=True)

                # Close-up 2: Upper 90-deg origami spine arch & -Y shoulder joint (verify 0.0 mm gap)
                shld_tgt = (-0.02, -0.06, 0.84)
                cam = make_camera((-0.02 + 0.20, -0.06 - 0.62, 0.88), shld_tgt, lens=50.0)
                b3_shoulder_closeup = render_current_view(tmp_dir / "sg_b3_shoulder_closeup.png")
                bpy.data.objects.remove(cam, do_unlink=True)

        compose_labeled_grid(
            "Skewshade (stripe_grinner) — Independent 5-View Audit (Original vs Repaired Batch-3)",
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 24 spp + Denoising · Locked Front, Back, Left, Right (-Y Spine/Shoulder), Top/3-4",
            rows_5,
            QA_DIR / "stripe_grinner_4views_compare.png",
            row_badges=["ORIGINAL (loop.glb)", "REPAIRED B3 (stripe_grinner_b3)"],
            badge_colors=[(72, 42, 68), (34, 72, 66)],
        )

        # ---------------------------------------------------------------------
        # Sheet 2: 2x4 Ref / Mask Close-Up / Shoulder Close-Up / BOPIS Cart Height
        # ---------------------------------------------------------------------
        with Image.open(REF_JPG) as rim:
            ref_im = rim.convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)

        # Exact BOPIS Cart Height: Z=0.95m, 75° vFOV, 2.0m stop, 0.45m floor scale
        load_side_by_side_cart_scene(ORIG_BLEND, B3_GLB, x_sep=0.34, rot_z_deg=-18.0)
        configure_cycles_studio(512, 512, samples=SAMPLES)
        t_cart = Vector((0.0, 0.0, CART_DECK_Z + 0.24))
        add_area_light("Cart_Key",  (1.8, -2.2, CART_DECK_Z + 1.4), t_cart, 145.0, 1.5, (1.0, 0.98, 0.95))
        add_area_light("Cart_Fill", (-2.0, -1.8, CART_DECK_Z + 0.9), t_cart, 85.0,  2.0, (0.94, 0.96, 1.0))
        add_area_light("Cart_Rim",  (0.0,  2.1, CART_DECK_Z + 1.4), t_cart, 110.0, 1.6, (1.0, 0.99, 0.97))

        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, CART_DECK_Z + 0.22), vfov_deg=75.0)
        cart_raw = render_current_view(tmp_dir / "sg_cart_sbs.png")
        cart_color = annotate_cart_panel(cart_raw, "LEFT: Original (loop.glb)", "RIGHT: Repaired B3")
        cart_gray = annotate_cart_panel(to_rec709_luma(cart_raw), "LEFT: Original (Luma)", "RIGHT: Repaired B3 (Luma)")

        compose_labeled_grid(
            "Skewshade (stripe_grinner) — Ref, Mask/Forehead & Shoulder Close-Ups, & BOPIS Cart Height",
            "Cycles CPU · Khronos PBR Neutral · #808080 · Top: Color / Bottom: Rec.709 Grayscale · Cart: Z=0.95m, 75° vFOV, 2.0m stop, 0.45m scale",
            [
                [
                    (ref_im,              "Gallery Reference (stripe_grinner.jpg)"),
                    (b3_mask_closeup,     "Repaired B3 Close-Up: Mask & Forehead"),
                    (b3_shoulder_closeup, "Repaired B3 Close-Up: -Y Shoulder & Arch"),
                    (cart_color,          "BOPIS Cart Height 2.0m (75° vFOV, 0.45m)"),
                ],
                [
                    (to_rec709_luma(ref_im),              "Gallery Reference (Rec.709 Grayscale)"),
                    (to_rec709_luma(b3_mask_closeup),     "Mask & Forehead Close-Up (Rec.709 Gray)"),
                    (to_rec709_luma(b3_shoulder_closeup), "-Y Shoulder & Arch Close-Up (Rec.709 Gray)"),
                    (cart_gray,                           "BOPIS Cart Height 2.0m (Rec.709 Grayscale)"),
                ],
            ],
            QA_DIR / "stripe_grinner_ref_closeup_cart.png",
            row_badges=["COLOR", "GRAYSCALE (Rec.709)"],
            badge_colors=[(58, 38, 74), (56, 56, 62)],
        )

    print("=== Independent Skewshade (stripe_grinner) QA Visual Sheets Complete ===")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Independent QA Render Suite — Lodecone (cone_tusker) Batch-3 v2
Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 32 spp + Denoising

Writes strictly inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2/
    1. cone_tusker_v2_side_3q_match.png
         2x5 (Color & Rec.709 Grayscale):
           Gallery Ref | v2 Portrait 3/4 Match | v2 Pure Side Profile (-90°) | v2 Front (0°) | v2 Back (180°)
    2. cone_tusker_v2_cart_pickup.png
         2x3 (Color & Rec.709 Grayscale):
           Exact BOPIS Cart Height (Cam Z=0.95m, 75° vFOV, 2.0m stop, 0.80m Paper Works scale)
             Col 1: Paper Works Floor/Lower-Deck 3/4 Pickup (Orig station.glb vs v2 Cleaned)
             Col 2: Eye-Level Bay Pure Side Profile (Orig station.glb vs v2 Cleaned)
             Col 3: v2 Face / Bark Grain / Cone-Scale Ruff / Tusks Close-Up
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
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2"

STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
V2_GLB = STUDY_DIR / "cone_tusker_b3_v2.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/cone_tusker.jpg"

SAMPLES = 32
# Neutral #808080 sRGB -> linear ~0.21586
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)
# Exact Paper Works floor/display scale for cone_tusker (0.80 m)
PAPER_WORKS_SCALE = 0.80
PAPER_WORKS_DECK_Z = 0.314  # paper-shelf.js: figure('cone_tusker', nut+.026, .314, .356, .798, -.98)
EYE_DECK_Z = 0.72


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
    bg_env.inputs["Strength"].default_value = 0.48

    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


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


def setup_studio_lights(target=(0.0, 0.0, 0.38), scale=1.0, z_offset=0.0):
    t = Vector(target)
    add_area_light("QA_Key",  (-2.1 * scale, -2.2 * scale, 2.4 * scale + z_offset), t, 155.0 * scale * scale, 1.6 * scale, (1.0, 0.98, 0.95))
    add_area_light("QA_Fill", ( 2.3 * scale, -1.6 * scale, 1.6 * scale + z_offset), t,  85.0 * scale * scale, 2.0 * scale, (0.94, 0.96, 1.0))
    add_area_light("QA_Rim",  ( 0.2 * scale,  2.5 * scale, 2.2 * scale + z_offset), t, 115.0 * scale * scale, 1.8 * scale, (1.0, 0.99, 0.97))


def add_shelf_deck(name, loc, scale_xy, thickness=0.04, color_rgb=(0.24, 0.22, 0.27)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(loc[0], loc[1], loc[2] - thickness * 0.5))
    plane = bpy.context.active_object
    plane.name = name
    plane.scale = (scale_xy[0], scale_xy[1], thickness)
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.84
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


def load_v2_only():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(V2_GLB))
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def load_orig_and_v2_cart_scene(deck_z: float, x_sep: float, rot_z_deg: float, include_canopy: bool = False):
    """Import original cone_tusker directly from scenery/station.glb + cleaned v2 GLB side-by-side."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = None
    for o in list(bpy.context.scene.objects):
        if o.type == "MESH" and o.name == "cone_tusker":
            orig_obj = o
            orig_obj.name = "ORIG_cone_tusker"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "cone_tusker not found in station.glb"

    before_names = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(V2_GLB))
    v2_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before_names]
    assert len(v2_meshes) == 1
    v2_obj = v2_meshes[0]

    rot_z = math.radians(rot_z_deg)
    orig_obj.rotation_mode = "XYZ"
    orig_obj.scale = (PAPER_WORKS_SCALE, PAPER_WORKS_SCALE, PAPER_WORKS_SCALE)
    orig_obj.rotation_euler = (0.0, 0.0, rot_z)
    orig_obj.location = (-x_sep, 0.0, deck_z)

    v2_obj.rotation_mode = "XYZ"
    v2_obj.scale = (PAPER_WORKS_SCALE, PAPER_WORKS_SCALE, PAPER_WORKS_SCALE)
    v2_obj.rotation_euler = (0.0, 0.0, rot_z)
    v2_obj.location = (+x_sep, 0.0, deck_z)

    add_shelf_deck("Stage_Deck", (0.0, 0.05, deck_z), (2.8, 1.05), thickness=0.04, color_rgb=(0.24, 0.22, 0.27))
    if include_canopy:
        add_shelf_deck("Stage_Canopy", (0.0, 0.05, deck_z + 0.90), (2.8, 1.05), thickness=0.04, color_rgb=(0.14, 0.13, 0.16))
    return orig_obj, v2_obj


def annotate_sbs_panel(img: Image.Image, left_text: str, right_text: str) -> Image.Image:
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
    f_label = load_font(12, bold=True)
    f_badge = load_font(13, bold=True)

    draw.rectangle([0, 0, total_w, title_h], fill=(32, 24, 44))
    draw.line([(0, title_h - 1), (total_w, title_h - 1)], fill=(120, 92, 148), width=2)
    draw.text((16, 10), title, fill=(255, 243, 220), font=f_title)
    draw.text((16, 40), subtitle, fill=(196, 186, 214), font=f_sub)

    default_colors = [(58, 38, 74), (54, 54, 60)]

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
    with tempfile.TemporaryDirectory(prefix="cone_tusker_v2_qa_") as td:
        tmp_dir = Path(td)

        # ---------------------------------------------------------------------
        # Sheet 1: cone_tusker_v2_side_3q_match.png
        # v2 dims: X=0.591m, Y=1.000m (front=-Y, rear apex=+Y), Z=0.779m (center Z=0.39m)
        # ---------------------------------------------------------------------
        load_v2_only()
        configure_cycles_studio(500, 500, samples=SAMPLES)
        setup_studio_lights(target=(0.0, 0.0, 0.36), scale=1.0)

        # Matched Portrait 3/4 view: camera in (-X, -Y, +Z) so cone tip rises upper-left and tusks point lower-right
        yaw_3q = math.radians(46.0)
        pitch_3q = math.radians(27.0)
        dist_3q = 1.44
        tgt_3q = (0.0, -0.02, 0.35)
        cam_3q_loc = (
            tgt_3q[0] - dist_3q * math.cos(pitch_3q) * math.sin(yaw_3q),
            tgt_3q[1] - dist_3q * math.cos(pitch_3q) * math.cos(yaw_3q),
            tgt_3q[2] + dist_3q * math.sin(pitch_3q),
        )

        views_s1 = [
            ("v2 Portrait 3/4 Match (-46°, +27°)", cam_3q_loc, tgt_3q, 45.0),
            ("v2 Pure Side Profile (-90°, 85mm)",  (-2.55, 0.0, 0.39), (0.0, 0.0, 0.39), 85.0),
            ("v2 Front (0°, 50mm)",                (0.0, -1.68, 0.41), (0.0, 0.0, 0.37), 50.0),
            ("v2 Back (180°, 50mm)",               (0.0,  1.68, 0.44), (0.0, 0.0, 0.38), 50.0),
        ]

        rendered_s1 = []
        for idx, (lbl, loc, tgt, lens) in enumerate(views_s1):
            cam = make_camera(loc, tgt, lens=lens)
            im = render_current_view(tmp_dir / f"s1_{idx}.png")
            bpy.data.objects.remove(cam, do_unlink=True)
            rendered_s1.append((im, lbl))

        # Also render tight macro close-up of face, wood/bark grain, ruff scales & blue-tipped tusks for Sheet 2
        bpy.context.scene.render.resolution_x = 560
        bpy.context.scene.render.resolution_y = 560
        cam_macro = make_camera((-0.62, -1.04, 0.56), (0.0, -0.14, 0.25), lens=50.0)
        v2_closeup_im = render_current_view(tmp_dir / "v2_closeup.png")
        bpy.data.objects.remove(cam_macro, do_unlink=True)

        with Image.open(REF_JPG) as rim:
            ref_im = rim.convert("RGB").resize((500, 500), Image.Resampling.LANCZOS)

        row_color_s1 = [(ref_im, "Gallery Ref (cone_tusker.jpg)")] + rendered_s1
        row_gray_s1 = [(to_rec709_luma(im), f"{lbl} [Luma]") for im, lbl in row_color_s1]

        compose_labeled_grid(
            "Lodecone (cone_tusker) v2 — Portrait 3/4, Pure Side Profile & Front/Back Match vs Gallery Ref",
            "Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 32 spp + Denoising · Top: Color / Bottom: Rec.709 Grayscale",
            [row_color_s1, row_gray_s1],
            QA_DIR / "cone_tusker_v2_side_3q_match.png",
            row_badges=["COLOR", "GRAYSCALE (Rec.709)"],
            badge_colors=[(58, 38, 74), (54, 54, 60)],
        )

        # ---------------------------------------------------------------------
        # Sheet 2: cone_tusker_v2_cart_pickup.png
        # Exact BOPIS cart-height: Cam Z=0.95m, 75° vFOV, 2.0m stop, 0.80m Paper Works scale
        # Col 1: Paper Works Lower-Deck 3/4 Pickup (Z=0.314m, rot=+44°, Orig vs v2)
        # Col 2: Eye-Level Pure Side Profile at Cart Height (Z=0.72m, rot=+90°, Orig vs v2)
        # Col 3: v2 Face, Bark Grain, Cone-Scale Ruff & Blue-Tipped Tusks Close-Up
        # ---------------------------------------------------------------------
        load_orig_and_v2_cart_scene(deck_z=PAPER_WORKS_DECK_Z, x_sep=0.52, rot_z_deg=44.0, include_canopy=False)
        configure_cycles_studio(560, 560, samples=SAMPLES)
        setup_studio_lights(target=(0.0, 0.0, PAPER_WORKS_DECK_Z + 0.30), scale=1.1, z_offset=0.45)
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, PAPER_WORKS_DECK_Z + 0.28), vfov_deg=75.0)
        cart_pw_raw = render_current_view(tmp_dir / "cart_pw_3q.png")
        cart_pw_color = annotate_sbs_panel(cart_pw_raw, "LEFT: Orig (station.glb)", "RIGHT: v2 Cleaned (0.80m)")
        cart_pw_gray = annotate_sbs_panel(to_rec709_luma(cart_pw_raw), "LEFT: Orig (Luma)", "RIGHT: v2 Cleaned (Luma)")

        load_orig_and_v2_cart_scene(deck_z=EYE_DECK_Z, x_sep=0.54, rot_z_deg=90.0, include_canopy=True)
        configure_cycles_studio(560, 560, samples=SAMPLES)
        setup_studio_lights(target=(0.0, 0.0, EYE_DECK_Z + 0.30), scale=1.1, z_offset=0.75)
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, EYE_DECK_Z + 0.30), vfov_deg=75.0)
        cart_side_raw = render_current_view(tmp_dir / "cart_side_sbs.png")
        cart_side_color = annotate_sbs_panel(cart_side_raw, "LEFT: Orig (Low Hump 0.38m)", "RIGHT: v2 (Tall Wedge 0.78m)")
        cart_side_gray = annotate_sbs_panel(to_rec709_luma(cart_side_raw), "LEFT: Orig (Luma)", "RIGHT: v2 (Luma)")

        compose_labeled_grid(
            "Lodecone (cone_tusker) v2 — Exact BOPIS Cart-Height Pickup (Orig station.glb vs v2) & Macro Audit",
            "Cycles CPU · Khronos PBR Neutral · Cam Z=0.95m, 75° vFOV, 2.0m stop, 0.80m Paper Works scale · Color & Rec.709 Grayscale",
            [
                [
                    (cart_pw_color,   "BOPIS Cart 2.0m (75° vFOV, 0.80m, Paper Works Z=0.31m)"),
                    (cart_side_color, "BOPIS Cart 2.0m Side Silhouette (Orig vs v2, 0.80m)"),
                    (v2_closeup_im,   "v2 Close-Up: Bark Face, Joined Cone Scales & Tusks"),
                ],
                [
                    (cart_pw_gray,                   "BOPIS Cart 2.0m Paper Works (Rec.709 Luma)"),
                    (cart_side_gray,                 "BOPIS Cart 2.0m Side Silhouette (Rec.709 Luma)"),
                    (to_rec709_luma(v2_closeup_im),  "v2 Close-Up (Rec.709 Luma)"),
                ],
            ],
            QA_DIR / "cone_tusker_v2_cart_pickup.png",
            row_badges=["COLOR", "GRAYSCALE (Rec.709)"],
            badge_colors=[(34, 72, 66), (54, 54, 60)],
        )

    print("=== Lodecone (cone_tusker) v2 Independent QA Render Suite Complete ===")


if __name__ == "__main__":
    main()

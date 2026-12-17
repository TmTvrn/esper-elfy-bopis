#!/usr/bin/env python3
"""
Independent QA Visual Render Sheets for Thornwail (thornwail, Gallery 246, Otherself Manor) Batch-4.
Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 24 spp + Denoising.

Outputs strictly into:
  art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail/
    1. thornwail_side_3q_ref.png
       2x5 Color + Rec.709 Grayscale (MANDATORY per Astra 08:52Z):
       Gallery Ref (casting/refs/thornwail.jpg) | B4 Matched Portrait 3/4 |
       B4 Pure Side Profile (+90 deg, +X) | B4 Front (-Y) | B4 Back (+Y)
    2. thornwail_cart_manor_pickup.png
       2x4 Color + Rec.709 Grayscale:
       Orig attic.glb Matched Portrait 3/4 |
       Exact BOPIS Cart-Height Hero Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop, 1.107m Otherself Manor scale, Orig vs B4) |
       B4 Face & High Red Thorns Macro |
       B4 Stitched Ribcage, Bramble & Spiked Fists Macro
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
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail"

ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
B4_GLB = STUDY_DIR / "thornwail_b4.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/thornwail.jpg"

SAMPLES = 24
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
HERO_SCALE = 1.107  # Otherself Manor hero scale
CART_DECK_Z = 0.45  # Hero shelf plinth so 1.026m tall Thornwail spans Z=0.45..1.476m centered near Z=0.95m cart eye-line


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


def configure_cycles_studio(res_x: int, res_y: int, samples: int = SAMPLES, bg_linear=BG_LINEAR, env_strength: float = 0.52):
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
    bg_cam.inputs["Color"].default_value = bg_linear
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.36, 0.36, 0.37, 1.0)
    bg_env.inputs["Strength"].default_value = env_strength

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


def setup_360_studio_lights(target=(0.0, 0.0, 0.46)):
    t = Vector(target)
    add_area_light("QA_FrontKey",  (-1.65, -2.30, 1.95), t, 140.0, 1.6, (1.0, 0.98, 0.96))
    add_area_light("QA_FrontFill", ( 1.90, -1.85, 1.35), t, 85.0,  2.0, (0.94, 0.96, 1.0))
    add_area_light("QA_BackKey",   ( 1.40,  2.35, 1.85), t, 120.0, 1.8, (1.0, 0.99, 0.97))
    add_area_light("QA_SideFill",  (-2.15,  1.15, 1.15), t, 75.0,  1.6, (0.96, 0.97, 1.0))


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


def load_orig_thornwail():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    keep = None
    for obj in list(bpy.context.scene.objects):
        if obj.type == "MESH" and obj.name == "thornwail":
            keep = obj
        else:
            bpy.data.objects.remove(obj, do_unlink=True)
    assert keep is not None, "thornwail not found in attic.glb"
    return keep


def load_b4_thornwail():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(B4_GLB))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    assert len(meshes) == 1, f"Expected 1 mesh in thornwail_b4.glb, got {len(meshes)}"
    return meshes[0]


def add_box(name, loc, dims, color_rgb=(0.15, 0.13, 0.16), roughness=0.84):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(mat)
    return obj


def load_side_by_side_cart_scene(x_sep: float = 0.62):
    orig = load_orig_thornwail()
    orig.name = "ORIG_thornwail"

    before_names = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(B4_GLB))
    b4_list = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before_names]
    assert len(b4_list) == 1
    b4 = b4_list[0]
    b4.name = "B4_thornwail"

    orig.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig.rotation_euler = (0.0, 0.0, 0.0)
    orig.location = (-x_sep, 0.0, CART_DECK_Z)

    b4.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    b4.rotation_euler = (0.0, 0.0, 0.0)
    b4.location = (+x_sep, 0.0, CART_DECK_Z)

    # Otherself Manor Hero Shelf Bay framing (dark attic wood/slate tone)
    add_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.2, 0.90, 0.06), color_rgb=(0.17, 0.15, 0.19), roughness=0.80)
    add_box("Shelf_Canopy", (0.0, 0.05, 1.84),               (3.2, 0.90, 0.06), color_rgb=(0.12, 0.10, 0.14), roughness=0.82)
    add_box("Shelf_Back",   (0.0, 0.55, 1.14),               (3.2, 0.05, 1.54), color_rgb=(0.13, 0.12, 0.16), roughness=0.88)
    return orig, b4


def annotate_cart_panel(img: Image.Image, left_text: str, right_text: str) -> Image.Image:
    out = img.copy()
    draw = ImageDraw.Draw(out)
    w, h = out.size
    f = load_font(12, bold=True)
    for txt, cx in [(left_text, int(w * 0.27)), (right_text, int(w * 0.73))]:
        bb = draw.textbbox((0, 0), txt, font=f)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        pad_x, pad_y = 8, 4
        x0 = cx - tw // 2 - pad_x
        y0 = h - th - pad_y * 2 - 10
        draw.rectangle([x0, y0, x0 + tw + pad_x * 2, y0 + th + pad_y * 2], fill=(24, 18, 28), outline=(145, 76, 98))
        draw.text((x0 + pad_x, y0 + pad_y - 1), txt, fill=(252, 244, 232), font=f)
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

    canvas = Image.new("RGB", (total_w, total_h), (24, 20, 26))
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

    draw.rectangle([0, 0, total_w, title_h], fill=(38, 22, 32))
    draw.line([(0, title_h - 1), (total_w, title_h - 1)], fill=(156, 56, 72), width=2)
    draw.text((16, 10), title, fill=(255, 242, 230), font=f_title)
    draw.text((16, 40), subtitle, fill=(208, 190, 204), font=f_sub)

    default_colors = [(86, 34, 46), (56, 56, 62)]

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
            td.text(((label_h + ph - tw) // 2, (badge_w - 8 - th) // 2 - 1), btxt, fill=(255, 243, 230, 255), font=f_badge)
            rot = txt_im.rotate(90, expand=True)
            canvas.paste(rot, (4, y0), rot)

        for c_idx, (img, label) in enumerate(row):
            x0 = badge_w + pad + c_idx * (pw + pad)
            draw.rectangle([x0, y0, x0 + pw, y0 + label_h], fill=(44, 32, 42))
            draw.text((x0 + 10, y0 + 7), label, fill=(244, 236, 244), font=f_label)
            canvas.paste(img, (x0, y0 + label_h))
            draw.rectangle([x0, y0, x0 + pw - 1, y0 + label_h + ph - 1], outline=(88, 66, 82), width=1)

    canvas.save(out_path, format="PNG")
    print(f"[QA Render] Saved {out_path.relative_to(REPO_ROOT)} ({total_w}x{total_h})")


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="thornwail_qa_") as td:
        tmp_dir = Path(td)

        with Image.open(REF_JPG) as rim:
            ref_im = rim.convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)

        # ---------------------------------------------------------------------
        # Render B4 views (512x512 square)
        # ---------------------------------------------------------------------
        load_b4_thornwail()
        configure_cycles_studio(512, 512, samples=SAMPLES)
        tgt_mid = (0.0, 0.0, 0.46)
        setup_360_studio_lights(target=tgt_mid)

        # Matched Portrait 3/4: camera at (-X, -Y, +Z) so red back thorns fan left, mask turns slightly right (matching thornwail.jpg)
        portrait_cam_loc = (-0.98, -1.68, 0.68)
        portrait_cam_tgt = (0.0, 0.0, 0.46)

        b4_views = [
            ("portrait_3q", portrait_cam_loc, portrait_cam_tgt, 48.0),
            ("side_plus90", (1.98, 0.0, 0.47), tgt_mid, 48.0),
            ("front_neg_y", (0.0, -1.98, 0.47), tgt_mid, 48.0),
            ("back_pos_y",  (0.0,  1.98, 0.47), tgt_mid, 48.0),
            # Face & High Red Thorns Macro (tight 3/4 on screaming pale mask + stitched brow + red back thorns)
            ("face_macro",  (-0.34, -0.78, 0.72), (0.0, 0.01, 0.68), 54.0),
            # Stitched Ribcage, Deeply Shaded Bramble & Spiked Fists Macro
            ("torso_macro", (-0.28, -0.96, 0.44), (0.0, -0.02, 0.42), 50.0),
        ]
        b4_imgs = {}
        for key, loc, tgt, lens in b4_views:
            cam = make_camera(loc, tgt, lens=lens)
            b4_imgs[key] = render_current_view(tmp_dir / f"tw_b4_{key}.png")
            bpy.data.objects.remove(cam, do_unlink=True)

        # ---------------------------------------------------------------------
        # Sheet 1: thornwail_side_3q_ref.png (2x5 Color + Rec.709 Grayscale)
        # Gallery Ref | B4 Matched Portrait 3/4 | B4 Pure Side +90° | B4 Front (-Y) | B4 Back (+Y)
        # ---------------------------------------------------------------------
        compose_labeled_grid(
            "Thornwail (thornwail, Gallery 246) — Mandatory Ref, Portrait 3/4, Pure Side (+90°), Front & Back Audit",
            "Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 24 spp + Denoising · 4,340 tris · OPAQUE · Top: Color / Bottom: Rec.709 Grayscale",
            [
                [
                    (ref_im,                "Gallery Reference (thornwail.jpg)"),
                    (b4_imgs["portrait_3q"],"B4 Matched Portrait 3/4"),
                    (b4_imgs["side_plus90"],"B4 Pure Side Profile (+90° / +X)"),
                    (b4_imgs["front_neg_y"],"B4 Front (-Y Hero)"),
                    (b4_imgs["back_pos_y"], "B4 Back (+Y Thorn Fan)"),
                ],
                [
                    (to_rec709_luma(ref_im),                 "Gallery Reference (Rec.709 Gray)"),
                    (to_rec709_luma(b4_imgs["portrait_3q"]), "B4 Matched Portrait 3/4 (Rec.709 Gray)"),
                    (to_rec709_luma(b4_imgs["side_plus90"]), "B4 Pure Side +90° (Rec.709 Gray)"),
                    (to_rec709_luma(b4_imgs["front_neg_y"]), "B4 Front -Y (Rec.709 Gray)"),
                    (to_rec709_luma(b4_imgs["back_pos_y"]),  "B4 Back +Y (Rec.709 Gray)"),
                ],
            ],
            QA_DIR / "thornwail_side_3q_ref.png",
            row_badges=["COLOR", "GRAYSCALE (Rec.709)"],
            badge_colors=[(92, 30, 44), (56, 56, 62)],
        )

        # ---------------------------------------------------------------------
        # Render Orig attic.glb Matched Portrait 3/4 (same locked camera)
        # ---------------------------------------------------------------------
        load_orig_thornwail()
        configure_cycles_studio(512, 512, samples=SAMPLES)
        setup_360_studio_lights(target=tgt_mid)
        cam = make_camera(portrait_cam_loc, portrait_cam_tgt, lens=48.0)
        orig_portrait = render_current_view(tmp_dir / "tw_orig_portrait_3q.png")
        bpy.data.objects.remove(cam, do_unlink=True)

        # ---------------------------------------------------------------------
        # Render Exact BOPIS Cart-Height Hero Shelf Pickup
        # Z=0.95m, 75 deg vFOV, 2.0m stop, 1.107m Otherself Manor hero scale (Orig vs B4)
        # ---------------------------------------------------------------------
        load_side_by_side_cart_scene(x_sep=0.62)
        configure_cycles_studio(512, 512, samples=SAMPLES)
        t_cart = Vector((0.0, 0.0, CART_DECK_Z + 0.50))
        add_area_light("Cart_Key",  (-1.8, -2.2, 2.25), t_cart, 165.0, 1.5, (1.0, 0.98, 0.95))
        add_area_light("Cart_Fill", ( 2.0, -1.8, 1.75), t_cart, 100.0, 2.0, (0.94, 0.96, 1.0))
        add_area_light("Cart_Rim",  ( 0.0,  1.8, 2.10), t_cart, 105.0, 1.6, (1.0, 0.99, 0.97))

        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
        cart_raw = render_current_view(tmp_dir / "tw_cart_sbs.png")
        cart_color = annotate_cart_panel(cart_raw, "LEFT: Orig attic.glb (5,174t)", "RIGHT: Repaired B4 (4,340t)")
        cart_gray = annotate_cart_panel(to_rec709_luma(cart_raw), "LEFT: Orig (Luma)", "RIGHT: Repaired B4 (Luma)")

        # ---------------------------------------------------------------------
        # Sheet 2: thornwail_cart_manor_pickup.png (2x4 Color + Rec.709 Grayscale)
        # ---------------------------------------------------------------------
        compose_labeled_grid(
            "Thornwail (thornwail, Gallery 246, Otherself Manor) — BOPIS Cart Pickup (1.107m) & Face/Bramble Macros",
            "Cycles CPU · Khronos PBR Neutral · Exact BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop, 1.107m scale · Orig attic.glb vs B4 · Color & Rec.709 Grayscale",
            [
                [
                    (orig_portrait,          "Orig attic.glb — Portrait 3/4 (5,174t)"),
                    (cart_color,             "BOPIS Cart 2.0m (75° vFOV, 1.107m scale)"),
                    (b4_imgs["face_macro"],  "B4 Face Macro — Mask & High Red Thorns"),
                    (b4_imgs["torso_macro"], "B4 Torso Macro — Ribcage, Bramble & Fists"),
                ],
                [
                    (to_rec709_luma(orig_portrait),          "Orig attic.glb Portrait 3/4 (Rec.709 Gray)"),
                    (cart_gray,                              "BOPIS Cart 2.0m (Rec.709 Grayscale)"),
                    (to_rec709_luma(b4_imgs["face_macro"]),  "B4 Face & Thorns Macro (Rec.709 Gray)"),
                    (to_rec709_luma(b4_imgs["torso_macro"]), "B4 Torso & Bramble Macro (Rec.709 Gray)"),
                ],
            ],
            QA_DIR / "thornwail_cart_manor_pickup.png",
            row_badges=["COLOR", "GRAYSCALE (Rec.709)"],
            badge_colors=[(92, 30, 44), (56, 56, 62)],
        )

    print("=== Independent Thornwail QA Visual Sheets Complete ===")


if __name__ == "__main__":
    main()

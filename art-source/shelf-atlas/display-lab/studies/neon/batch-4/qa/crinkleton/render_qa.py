#!/usr/bin/env python3
"""
Independent Cycles CPU Visual QA Comparison Sheets for Crinkleton (crinkleton, Gallery 107, Catch Me) Batch-4.
Engine: Cycles CPU · View Transform: Khronos PBR Neutral · Neutral #808080 Studio · 32 spp + Denoising.

Outputs strictly to:
  art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton/
    1. crinkleton_side_3q_ref.png
       2x5 (Top: Color | Bottom: Rec.709 Grayscale):
         Gallery Ref (casting/refs/crinkleton.jpg)
         | B4 Matched Portrait 3/4
         | B4 Pure Side Profile (+90 deg, +X)
         | B4 Front (-Y)
         | B4 Back (+Y)
    2. crinkleton_cart_case_pickup.png
       2x4 (Top: Color | Bottom: Rec.709 Grayscale):
         Exact BOPIS Cart-Height Catch Me Case Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop, 1.244m hero scale: Orig vs B4)
         | Hero Case Close-Up Compare (Orig vs B4 at 1.244m)
         | B4 Face & Brow Macro (metallic smile, green foil eyes, arched brows)
         | B4 Antenna Tips & Foil Macro (bright red tips, wrapper patches, C-claws)
"""

from __future__ import annotations

import math
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton"
B4_GLB = STUDY_DIR / "crinkleton_b4.glb"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/crinkleton.jpg"

SAMPLES = 32
HERO_SCALE = 1.244  # Exact Catch Me hero scale from floor/islands.js:489
CART_DECK_Z = 0.45  # Display shelf deck height so 1.244m figure spans Z=0.45..1.694m at Z=0.95m cart eye


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)


def configure_cycles_studio(res_x: int, res_y: int, samples: int = SAMPLES, bg_linear: float = 0.21586) -> None:
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 8
    sc.cycles.diffuse_bounces = 4
    sc.cycles.glossy_bounces = 6
    sc.cycles.transmission_bounces = 4
    sc.cycles.transparent_max_bounces = 4
    sc.render.resolution_x = res_x
    sc.render.resolution_y = res_y
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"

    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0
    sc.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("QA_Neutral_Studio")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    # sRGB #808080 -> linear 0.21586
    bg.inputs["Color"].default_value = (bg_linear, bg_linear, bg_linear, 1.0)
    bg.inputs["Strength"].default_value = 1.0
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def add_area_light(
    name: str,
    loc: tuple[float, float, float],
    target: tuple[float, float, float] | Vector,
    energy: float,
    size: float,
    color: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> bpy.types.Object:
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    obj = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = Vector(loc)
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return obj


def setup_foil_studio_lights(target: tuple[float, float, float] = (0.0, 0.0, 0.50)) -> None:
    """Balanced 360-degree softbox rig so metallic foil facets & colors read clearly on all sides."""
    t = Vector(target)
    add_area_light("QA_Key_FrontRight", (1.6, -2.1, 1.85), t, 140.0, 1.8, (1.0, 0.99, 0.97))
    add_area_light("QA_Fill_FrontLeft", (-1.9, -1.7, 1.35), t, 105.0, 2.2, (0.96, 0.98, 1.0))
    add_area_light("QA_Top_Softbox",    (0.0, -0.3, 2.65), t, 90.0,  2.4, (1.0, 1.0, 1.0))
    add_area_light("QA_Rim_BackLeft",   (-1.5, 2.1, 1.75), t, 120.0, 1.8, (0.98, 0.99, 1.0))
    add_area_light("QA_Rim_BackRight",  (1.5,  2.0, 1.20), t, 100.0, 1.8, (1.0, 0.98, 0.96))
    add_area_light("QA_Low_Bounce",     (0.0, -1.6, -0.45), t, 45.0, 2.2, (0.97, 0.97, 0.99))


def make_camera(
    loc: tuple[float, float, float],
    target: tuple[float, float, float],
    lens: float | None = 50.0,
    vfov_deg: float | None = None,
) -> bpy.types.Object:
    cam_data = bpy.data.cameras.new("QA_Cam")
    cam_data.clip_start = 0.01
    cam_data.clip_end = 100.0
    if vfov_deg is not None:
        cam_data.sensor_fit = "VERTICAL"
        cam_data.sensor_height = 24.0
        cam_data.angle = math.radians(vfov_deg)
    else:
        cam_data.sensor_fit = "AUTO"
        cam_data.sensor_width = 36.0
        cam_data.lens = lens or 50.0
    cam_obj = bpy.data.objects.new("QA_Cam", cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector(loc)
    direction = Vector(target) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam_obj
    return cam_obj


def render_current_view(out_path: Path) -> Image.Image:
    bpy.context.scene.render.filepath = str(out_path)
    bpy.ops.render.render(write_still=True)
    with Image.open(out_path) as im:
        return im.convert("RGB").copy()


def import_b4_crinkleton(location=(0.0, 0.0, 0.0), scale=1.0, rot_z=0.0) -> list[bpy.types.Object]:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(B4_GLB))
    new_objs = [o for o in bpy.data.objects if o not in before]
    roots = [o for o in new_objs if o.parent is None]
    for r in roots:
        r.location = Vector(location)
        r.scale = Vector((scale, scale, scale))
        r.rotation_euler = (0.0, 0.0, rot_z)
    return new_objs


def import_orig_crinkleton(location=(0.0, 0.0, 0.0), scale=1.0, rot_z=0.0) -> list[bpy.types.Object]:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    new_objs = [o for o in bpy.data.objects if o not in before]
    keep = set()
    for o in new_objs:
        if o.name == "crinkleton" or o.name.startswith("crinkleton."):
            keep.add(o)
            # Keep descendants if any
            stack = list(o.children)
            while stack:
                c = stack.pop()
                keep.add(c)
                stack.extend(c.children)
    for o in new_objs:
        if o not in keep:
            bpy.data.objects.remove(o, do_unlink=True)
    kept = list(keep)
    roots = [o for o in kept if o.parent is None]
    for r in roots:
        r.location = Vector(location)
        r.scale = Vector((scale, scale, scale))
        r.rotation_euler = (0.0, 0.0, rot_z)
    return kept


def make_pbr_mat(name: str, rgba: tuple[float, float, float, float], roughness: float = 0.5, metallic: float = 0.0) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def add_box(name: str, center: tuple[float, float, float], dims: tuple[float, float, float], mat: bpy.types.Material) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=center)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    obj.data.materials.append(mat)
    return obj


def build_catch_me_display_case(deck_z: float) -> None:
    """Build Catch Me prize return shelf & dark cabinet surround (neutral display case)."""
    mat_gold_shelf = make_pbr_mat("Case_GoldShelf", (0.55, 0.40, 0.10, 1.0), roughness=0.38, metallic=0.25)
    mat_ink_back = make_pbr_mat("Case_InkBack", (0.055, 0.062, 0.085, 1.0), roughness=0.65, metallic=0.0)
    mat_blue_post = make_pbr_mat("Case_BluePost", (0.09, 0.22, 0.48, 1.0), roughness=0.35, metallic=0.1)
    mat_floor = make_pbr_mat("Store_Floor", (0.18, 0.18, 0.19, 1.0), roughness=0.75, metallic=0.0)

    # Shelf deck (top surface exactly at deck_z)
    shelf_h = 0.12
    add_box("Shelf_Deck", (0.0, 0.10, deck_z - shelf_h / 2.0), (2.70, 1.30, shelf_h), mat_gold_shelf)
    # Cabinet base below shelf
    add_box("Case_Base", (0.0, 0.12, (deck_z - shelf_h) / 2.0 - 0.15), (2.64, 1.24, deck_z - shelf_h + 0.30), mat_ink_back)
    # Dark interior back panel behind prizes (clean contrast for silver foil silhouette!)
    add_box("Case_Back", (0.0, 0.72, deck_z + 1.05), (2.70, 0.06, 2.25), mat_ink_back)
    # Catch Me blue side pillars
    for sx in (-1.32, 1.32):
        add_box(f"Case_Pillar_{sx}", (sx, 0.08, deck_z + 1.05), (0.09, 1.32, 2.25), mat_blue_post)
    # Top canopy header
    add_box("Case_Header", (0.0, 0.08, deck_z + 2.15), (2.74, 1.32, 0.16), mat_blue_post)
    # Store floor
    add_box("Store_Floor", (0.0, -0.5, -0.35), (8.0, 8.0, 0.10), mat_floor)


def to_rec709_luma(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    # sRGB -> linear
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    # Rec.709 luminance
    y_lin = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    # linear -> sRGB
    y_srgb = np.where(y_lin <= 0.0031308, y_lin * 12.92, 1.055 * (np.clip(y_lin, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(np.round(y_srgb * 255.0), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def get_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidates:
        if Path(c).exists():
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def annotate_sbs_panel(im: Image.Image, left_lbl: str, right_lbl: str) -> Image.Image:
    out = im.copy()
    draw = ImageDraw.Draw(out)
    font = get_font(15, bold=True)
    w, h = out.size
    # Subtle divider line
    draw.line([(w // 2, 0), (w // 2, h)], fill=(220, 220, 220), width=1)
    for txt, x0 in [(left_lbl, 8), (right_lbl, w // 2 + 8)]:
        bbox = draw.textbbox((0, 0), txt, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        draw.rectangle([x0 - 4, h - th - 14, x0 + tw + 6, h - 6], fill=(18, 20, 26))
        draw.text((x0 + 1, h - th - 11), txt, fill=(242, 245, 250), font=font)
    return out


def compose_labeled_grid(
    title: str,
    subtitle: str,
    rows: list[list[tuple[Image.Image, str]]],
    out_path: Path,
    row_badges: list[str],
    badge_colors: list[tuple[int, int, int]],
) -> None:
    nrows = len(rows)
    ncols = len(rows[0])
    pw, ph = rows[0][0][0].size

    pad = 14
    header_h = 74
    cap_h = 30
    badge_w = 42

    total_w = badge_w + pad + ncols * (pw + pad)
    total_h = header_h + pad + nrows * (ph + cap_h + pad)

    canvas = Image.new("RGB", (total_w, total_h), (24, 26, 32))
    draw = ImageDraw.Draw(canvas)

    f_title = get_font(22, bold=True)
    f_sub = get_font(13, bold=False)
    f_cap = get_font(14, bold=True)
    f_badge = get_font(13, bold=True)

    draw.rectangle([0, 0, total_w, header_h], fill=(16, 18, 24))
    draw.text((18, 12), title, fill=(245, 247, 252), font=f_title)
    draw.text((18, 44), subtitle, fill=(175, 185, 202), font=f_sub)

    for r_idx, row in enumerate(rows):
        y0 = header_h + pad + r_idx * (ph + cap_h + pad)
        # Row badge strip
        bc = badge_colors[r_idx]
        draw.rectangle([8, y0, badge_w, y0 + ph + cap_h], fill=bc)
        # Rotated badge label
        btxt = row_badges[r_idx]
        tb = draw.textbbox((0, 0), btxt, font=f_badge)
        tw, th = tb[2] - tb[0], tb[3] - tb[1]
        tmp_txt = Image.new("RGBA", (tw + 8, th + 8), (0, 0, 0, 0))
        ImageDraw.Draw(tmp_txt).text((4, 2), btxt, fill=(245, 247, 252, 255), font=f_badge)
        rot = tmp_txt.rotate(90, expand=True)
        bx = 8 + (badge_w - 8 - rot.width) // 2
        by = y0 + (ph + cap_h - rot.height) // 2
        canvas.paste(rot, (bx, by), rot)

        for c_idx, (im, caption) in enumerate(row):
            x0 = badge_w + pad + c_idx * (pw + pad)
            canvas.paste(im, (x0, y0))
            draw.rectangle([x0, y0 + ph, x0 + pw, y0 + ph + cap_h], fill=(34, 38, 46))
            draw.text((x0 + 10, y0 + ph + 7), caption, fill=(235, 240, 248), font=f_cap)

    canvas.save(out_path, format="PNG")
    print(f"Saved {out_path} ({total_w}x{total_h})")


def main() -> None:
    QA_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)

        # =====================================================================
        # SHEET 1: crinkleton_side_3q_ref.png
        # Gallery Ref | B4 Matched Portrait 3/4 | B4 Pure Side (+90 deg) | B4 Front (-Y) | B4 Back (+Y)
        # Top: Color | Bottom: Rec.709 Grayscale
        # =====================================================================
        print("[Sheet 1] Rendering Crinkleton B4 studio views (512x512, Cycles CPU)...")
        clear_scene()
        import_b4_crinkleton(location=(0.0, 0.0, 0.0), scale=1.0, rot_z=0.0)
        configure_cycles_studio(512, 512, samples=SAMPLES, bg_linear=0.21586)
        setup_foil_studio_lights(target=(0.0, 0.0, 0.50))

        tgt = (0.0, 0.0, 0.50)
        views_s1 = [
            # Matched Portrait 3/4 matching casting/refs/crinkleton.jpg (slightly from viewer-left/right?
            # Looking at crinkleton.jpg: pink head patch on viewer-left, right eye slightly smaller in perspective -> camera slightly to viewer's left / -X, -Y, elevated!)
            # Wait: let's check both azimuths or compute from geometry — in crinkleton.jpg, the creature faces slightly toward viewer's right, meaning camera is slightly to viewer's left (-X, -Y) slightly elevated!
            ("b4_portrait_3q", "B4 Matched Portrait 3/4",    (-0.56, -1.78, 0.64), (0.0, 0.0, 0.50), 50.0),
            ("b4_side_p90",    "B4 Pure Side Profile (+90°)", (1.88,  0.00, 0.50), (0.0, 0.0, 0.50), 50.0),
            ("b4_front",       "B4 Front (-Y Blender)",       (0.00, -1.88, 0.50), (0.0, 0.0, 0.50), 50.0),
            ("b4_back",        "B4 Back (+Y Blender)",        (0.00,  1.88, 0.50), (0.0, 0.0, 0.50), 50.0),
        ]

        rendered_s1: dict[str, tuple[Image.Image, str]] = {}
        for key, label, loc, t_pt, lens in views_s1:
            cam = make_camera(loc, t_pt, lens=lens)
            im = render_current_view(tmp / f"{key}.png")
            bpy.data.objects.remove(cam, do_unlink=True)
            rendered_s1[key] = (im, label)

        # Also render Face Macro & Antenna/Foil Detail Macro while B4 is loaded cleanly!
        print("[Sheet 2 Macros] Rendering B4 Face & Brow Macro + Antenna Tips & Foil Macro...")
        # Face & Brow Macro: focus tightly on eyes (Z~0.60), arched brows (Z~0.67), open metallic smile (Z~0.48)
        cam = make_camera((-0.14, -0.82, 0.59), (0.0, -0.05, 0.55), lens=58.0)
        b4_face_macro = render_current_view(tmp / "b4_face_macro.png")
        bpy.data.objects.remove(cam, do_unlink=True)

        # Antenna Tips, Brows & Claw/Patch Detail Macro (slight 3/4 elevated view capturing red tips + eyes + upper patch + claws)
        cam = make_camera((-0.34, -1.16, 0.86), (0.0, -0.02, 0.72), lens=52.0)
        b4_tips_macro = render_current_view(tmp / "b4_tips_macro.png")
        bpy.data.objects.remove(cam, do_unlink=True)

        with Image.open(REF_JPG) as rim:
            ref_im = rim.convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)

        s1_color_row = [
            (ref_im, "Gallery Ref (crinkleton.jpg)"),
            rendered_s1["b4_portrait_3q"],
            rendered_s1["b4_side_p90"],
            rendered_s1["b4_front"],
            rendered_s1["b4_back"],
        ]
        s1_gray_row = [
            (to_rec709_luma(im), f"{lbl} [Rec.709 Gray]")
            for im, lbl in s1_color_row
        ]

        compose_labeled_grid(
            "Crinkleton (crinkleton, Gallery 107, Catch Me) — Ref, Matched 3/4, Pure Side (+90°), Front (-Y) & Back (+Y)",
            "Independent QA Audit · Cycles CPU · Khronos PBR Neutral · #808080 Studio · 32 spp + Denoising · Top: Color / Bottom: Rec.709 Grayscale",
            [s1_color_row, s1_gray_row],
            QA_DIR / "crinkleton_side_3q_ref.png",
            row_badges=["COLOR", "GRAYSCALE (Rec.709)"],
            badge_colors=[(38, 66, 94), (56, 58, 64)],
        )

        # =====================================================================
        # SHEET 2: crinkleton_cart_case_pickup.png
        # Exact BOPIS Cart-Height (Z=0.95m, 75 deg vFOV, 2.0m stop, 1.244m Catch Me hero scale)
        # Orig collectibles.glb vs B4 + Hero Case Close-Up Compare + Face Macro + Antenna Tips Macro
        # Top: Color | Bottom: Rec.709 Grayscale
        # =====================================================================
        print("[Sheet 2 Cart] Rendering BOPIS Cart-Height Catch Me Case Pickup (Orig vs B4, 1.244m scale)...")
        clear_scene()
        configure_cycles_studio(512, 512, samples=SAMPLES, bg_linear=0.16)
        build_catch_me_display_case(CART_DECK_Z)

        # Place Original collectibles.glb on LEFT (-0.60), Repaired B4 on RIGHT (+0.60) at exact 1.244m Catch Me hero scale
        import_orig_crinkleton(location=(-0.60, 0.0, CART_DECK_Z), scale=HERO_SCALE, rot_z=0.0)
        import_b4_crinkleton(location=(0.60, 0.0, CART_DECK_Z), scale=HERO_SCALE, rot_z=0.0)

        t_case = Vector((0.0, 0.0, CART_DECK_Z + 0.62))
        add_area_light("Store_Aisle_Overhead", (0.0, -1.6, 3.10), t_case, 260.0, 2.4, (1.0, 0.99, 0.97))
        add_area_light("Case_Key_FrontRight",  (1.9, -2.3, 2.15), t_case, 185.0, 1.8, (1.0, 0.98, 0.95))
        add_area_light("Case_Fill_FrontLeft",  (-2.0, -2.1, 1.85), t_case, 145.0, 2.0, (0.95, 0.97, 1.0))
        add_area_light("Case_Inner_Canopy",    (0.0,  0.05, CART_DECK_Z + 2.02), (0.0, 0.0, CART_DECK_Z + 0.55), 85.0, 1.6, (1.0, 0.99, 0.96))

        # Exact BOPIS Cart-Height camera: Z=0.95m, 75 deg vFOV, 2.0m stop!
        cam_cart = make_camera((0.0, -2.00, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
        cart_raw = render_current_view(tmp / "cart_pickup_sbs.png")
        bpy.data.objects.remove(cam_cart, do_unlink=True)

        # Case Close-Up Compare (Orig vs B4 at 1.244m hero scale inside the Catch Me case)
        cam_close = make_camera((0.0, -2.20, CART_DECK_Z + 0.66), (0.0, 0.0, CART_DECK_Z + 0.64), lens=42.0)
        case_close_raw = render_current_view(tmp / "case_closeup_sbs.png")
        bpy.data.objects.remove(cam_close, do_unlink=True)

        cart_color = annotate_sbs_panel(cart_raw, "LEFT: Orig (3560t)", "RIGHT: B4 (3116t)")
        cart_gray = annotate_sbs_panel(to_rec709_luma(cart_raw), "LEFT: Orig (Luma)", "RIGHT: B4 (Luma)")
        close_color = annotate_sbs_panel(case_close_raw, "LEFT: Orig (1.244m)", "RIGHT: B4 (1.244m)")
        close_gray = annotate_sbs_panel(to_rec709_luma(case_close_raw), "LEFT: Orig (Luma)", "RIGHT: B4 (Luma)")

        s2_color_row = [
            (cart_color,    "BOPIS Cart Z=0.95m · 75° vFOV · 2.0m"),
            (close_color,   "Catch Me Case Compare (1.244m Hero)"),
            (b4_face_macro, "B4 Face Macro: Smile, Eyes & Brows"),
            (b4_tips_macro, "B4 Red Tips, Patch & Claws Macro"),
        ]
        s2_gray_row = [
            (cart_gray,                    "BOPIS Cart 2.0m [Rec.709 Gray]"),
            (close_gray,                   "Catch Me Case Compare [Rec.709 Gray]"),
            (to_rec709_luma(b4_face_macro), "B4 Face Macro [Rec.709 Gray]"),
            (to_rec709_luma(b4_tips_macro), "B4 Red Tips Macro [Rec.709 Gray]"),
        ]

        compose_labeled_grid(
            "Crinkleton (crinkleton, Gallery 107, Catch Me) — BOPIS Cart Case Pickup (1.244m) & Face/Tips Macros",
            "Independent QA Audit · Cycles CPU · Khronos PBR Neutral · Exact Cart: Z=0.95m, 75° vFOV, 2.0m stop, 1.244m Hero Scale · Top: Color / Bottom: Rec.709 Grayscale",
            [s2_color_row, s2_gray_row],
            QA_DIR / "crinkleton_cart_case_pickup.png",
            row_badges=["COLOR", "GRAYSCALE (Rec.709)"],
            badge_colors=[(86, 40, 48), (56, 58, 64)],
        )

    print("=== Independent Crinkleton QA Visual Sheets Complete ===")


if __name__ == "__main__":
    main()

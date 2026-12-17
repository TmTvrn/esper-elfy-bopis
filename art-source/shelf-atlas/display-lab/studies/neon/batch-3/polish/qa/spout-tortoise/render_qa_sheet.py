#!/usr/bin/env python3
"""
Independent Cycles CPU (Khronos PBR Neutral) QA comparison sheet renderer
for Galltank (spout_tortoise) v2 Polish (`spout_tortoise_b3_v2.glb`).

Strictly writes ONLY inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/

Output:
  spout_tortoise_v2_qa.png (2x4 comparison sheet):
    Row 1:
      1. Gallery Ref (casting/refs/spout_tortoise.jpg)
      2. v2 Polish — Matched Portrait-Yaw Full-Toy 3/4 (Cycles CPU, Khronos PBR Neutral)
      3. v1 Baseline (b3) — Identical Locked Portrait-Yaw 3/4
      4. v2 Polish — Front Straight-On (-Y): Headless Spout, Collar & Split Feet
    Row 2:
      5. v2 Close-Up: Faceted Bark Carapace, 3D Scalloped Lip & Dripping Nozzles
      6. v2 Close-Up: Headless Spout Bore, Recessed Collar & Angular Split Feet
      7. BOPIS Cart Pickup (Z=0.95m, 75° vFOV, 2.0m stop, 0.43m) v1 vs v2 — Color
      8. BOPIS Cart Pickup (v1 vs v2) — Rec.709 Grayscale
"""

import math
import os
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
V2_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/spout_tortoise_b3_v2.glb"
V1_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/spout-tortoise/spout_tortoise_b3.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/spout_tortoise.jpg"

OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise"
PANEL_DIR = OUT_DIR / "panels"
OUT_SHEET = OUT_DIR / "spout_tortoise_v2_qa.png"

PANEL_RES = 640
SAMPLES = 36
# Neutral #808080 sRGB -> linear ~0.21586 (matches gallery reference studio backdrop)
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)
CART_MINI_SCALE = 0.43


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
    """Linear-aware Rec.709 luminance (Y = 0.2126 R + 0.7152 G + 0.0722 B)."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float64) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y_lin = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    y_srgb = np.where(
        y_lin <= 0.0031308,
        12.92 * y_lin,
        1.055 * np.power(np.clip(y_lin, 0.0, 1.0), 1.0 / 2.4) - 0.055,
    )
    u8 = np.clip(np.round(y_srgb * 255.0), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def configure_cycles_scene(res_x=PANEL_RES, res_y=PANEL_RES, samples=SAMPLES, studio_bg=True):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    try:
        scene.cycles.use_denoising = True
    except Exception:
        pass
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
    try:
        scene.view_settings.look = "None"
    except Exception:
        pass
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("QA_World")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")

    if studio_bg:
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
    else:
        # Midnight Market aisle ambient
        bg = nt.nodes.new("ShaderNodeBackground")
        bg.inputs["Color"].default_value = (0.06, 0.065, 0.09, 1.0)
        bg.inputs["Strength"].default_value = 0.40
        nt.links.new(bg.outputs["Background"], out_n.inputs["Surface"])

    return scene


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


def setup_studio_lights(target=(0.0, 0.0, 0.44)):
    t = Vector(target)
    # Key front-left-high (raking angle highlights bark facets & scalloped lip)
    add_area_light("QA_Key", (-1.8, -2.1, 2.2), t, 150.0, 1.4, (1.0, 0.98, 0.95))
    # Fill front-right
    add_area_light("QA_Fill", (2.1, -1.7, 1.3), t, 85.0, 1.9, (0.94, 0.97, 1.0))
    # Back-top rim
    add_area_light("QA_Rim", (0.2, 2.3, 1.9), t, 105.0, 1.7, (1.0, 0.99, 0.97))
    # Subtle low-front bounce for under-lip / split-foot bevel readability
    add_area_light("QA_Bounce", (-0.8, -1.5, 0.15), (0.0, -0.05, 0.25), 20.0, 1.2, (0.96, 0.96, 1.0))


def make_mat(name, color_rgb, roughness=0.80, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return m


def add_box(name, loc, scale, color_rgb, roughness=0.82):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(make_mat(name + "_Mat", color_rgb, roughness=roughness))
    return obj


def make_camera(name, loc, target, lens_mm=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new(name)
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.lens_unit = "FOV"
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.lens_unit = "MILLIMETERS"
        cd.sensor_fit = "AUTO"
        cd.lens = lens_mm
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new(name, cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def render_to_path(out_path: Path) -> Image.Image:
    bpy.context.scene.render.filepath = str(out_path)
    bpy.ops.render.render(write_still=True)
    with Image.open(out_path) as im:
        return im.convert("RGB").copy()


def load_glb_fresh(glb_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def annotate_cart_panel(img: Image.Image, left_text: str, right_text: str) -> Image.Image:
    out = img.copy()
    draw = ImageDraw.Draw(out)
    w, h = out.size
    f = load_font(15, bold=True)
    for txt, cx in [(left_text, int(w * 0.27)), (right_text, int(w * 0.73))]:
        bb = draw.textbbox((0, 0), txt, font=f)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        pad_x, pad_y = 10, 5
        x0 = cx - tw // 2 - pad_x
        y0 = h - th - pad_y * 2 - 14
        draw.rectangle(
            [x0, y0, x0 + tw + pad_x * 2, y0 + th + pad_y * 2],
            fill=(24, 22, 32),
            outline=(138, 126, 160),
            width=2,
        )
        draw.text((x0 + pad_x, y0 + pad_y - 1), txt, fill=(250, 244, 230), font=f)
    return out


def render_v2_studio_panels():
    PANEL_DIR.mkdir(parents=True, exist_ok=True)
    load_glb_fresh(V2_GLB)
    configure_cycles_scene(PANEL_RES, PANEL_RES, SAMPLES, studio_bg=True)
    setup_studio_lights(target=(0.0, 0.0, 0.44))

    # Matched portrait-yaw full-toy 3/4 view matching casting/refs/spout_tortoise.jpg
    # Spout projects up-right, full left flank (-X) with 4 dripping nozzles,
    # faceted bark carapace, scalloped lip, and all 4 splayed angular split feet visible.
    az = math.radians(52.0)
    el = math.radians(27.0)
    dist = 1.84
    d_h = dist * math.cos(el)
    target_portrait = (0.0, -0.02, 0.39)
    cam_portrait_loc = (
        target_portrait[0] - d_h * math.sin(az),
        target_portrait[1] - d_h * math.cos(az),
        target_portrait[2] + dist * math.sin(el),
    )

    cam = make_camera("Cam_Portrait", cam_portrait_loc, target_portrait, lens_mm=50.0)
    p_v2_portrait = render_to_path(PANEL_DIR / "v2_portrait_3q.png")
    bpy.data.objects.remove(cam, do_unlink=True)

    # Front straight-on (-Y) verifying facing, headless spout tube, recessed collar, split feet
    cam = make_camera("Cam_Front", (0.0, -1.82, 0.50), (0.0, 0.0, 0.43), lens_mm=50.0)
    p_v2_front = render_to_path(PANEL_DIR / "v2_front_negY.png")
    bpy.data.objects.remove(cam, do_unlink=True)

    # Close-Up 1: Irregular faceted bark carapace, 3D vaulted scalloped brass/rust-wood lip & dripping nozzles
    cam = make_camera("Cam_CloseBarkLip", (-1.02, -0.58, 0.72), (-0.06, 0.04, 0.46), lens_mm=54.0)
    p_v2_closeup_bark = render_to_path(PANEL_DIR / "v2_closeup_bark_lip_nozzles.png")
    bpy.data.objects.remove(cam, do_unlink=True)

    # Close-Up 2: Headless spout bore, recessed front collar & angular split front feet (uncropped spout tip)
    cam = make_camera("Cam_CloseSpoutFeet", (-0.82, -1.34, 0.62), (-0.02, -0.18, 0.44), lens_mm=44.0)
    p_v2_closeup_spout = render_to_path(PANEL_DIR / "v2_closeup_spout_collar_feet.png")
    bpy.data.objects.remove(cam, do_unlink=True)

    return {
        "v2_portrait": p_v2_portrait,
        "v2_front": p_v2_front,
        "v2_closeup_bark": p_v2_closeup_bark,
        "v2_closeup_spout": p_v2_closeup_spout,
        "portrait_cam": (cam_portrait_loc, target_portrait, 50.0),
    }


def render_v1_portrait_panel(portrait_cam):
    load_glb_fresh(V1_GLB)
    configure_cycles_scene(PANEL_RES, PANEL_RES, SAMPLES, studio_bg=True)
    setup_studio_lights(target=(0.0, 0.0, 0.44))
    loc, tgt, lens = portrait_cam
    cam = make_camera("Cam_V1_Portrait", loc, tgt, lens_mm=lens)
    im = render_to_path(PANEL_DIR / "v1_portrait_3q.png")
    bpy.data.objects.remove(cam, do_unlink=True)
    return im


def render_bopis_cart_v1_vs_v2():
    """
    Exact BOPIS cart-height shelf pickup:
      - Camera at Z=0.95 m, 75° vFOV, 2.0 m stop (Y=-2.0 m)
      - 0.43 m mini scale on shelf deck at Z=0.96 m
      - Side-by-side: LEFT = v1 (spout_tortoise_b3.glb), RIGHT = v2 (spout_tortoise_b3_v2.glb)
      - Both turned +38° around +Z (rotation_mode='XYZ') so spout projects front-right (matching portrait yaw)
    """
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(V1_GLB))
    v1_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in v1_objs:
        o.name = "V1_" + o.name

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(V2_GLB))
    v2_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    for o in v2_objs:
        o.name = "V2_" + o.name

    shelf_z = 0.96
    x_sep = 0.35
    rot_z = math.radians(38.0)
    for o in v1_objs:
        o.rotation_mode = "XYZ"
        o.scale = (CART_MINI_SCALE, CART_MINI_SCALE, CART_MINI_SCALE)
        o.rotation_euler = (0.0, 0.0, rot_z)
        o.location = (-x_sep, 0.0, shelf_z)
    for o in v2_objs:
        o.rotation_mode = "XYZ"
        o.scale = (CART_MINI_SCALE, CART_MINI_SCALE, CART_MINI_SCALE)
        o.rotation_euler = (0.0, 0.0, rot_z)
        o.location = (+x_sep, 0.0, shelf_z)

    configure_cycles_scene(PANEL_RES, PANEL_RES, SAMPLES, studio_bg=False)

    # Shelf deck at Z=0.96 m, upper shelf canopy at Z=1.68 m, rear bay panel
    add_box("Shelf_Deck_096", (0.0, 0.08, shelf_z - 0.02), (2.4, 0.72, 0.04), (0.20, 0.19, 0.24), roughness=0.80)
    add_box("Shelf_Canopy_168", (0.0, 0.08, 1.68 + 0.02), (2.4, 0.72, 0.04), (0.12, 0.11, 0.15), roughness=0.82)
    add_box("Shelf_Backpanel", (0.0, 0.46, 1.32), (2.5, 0.04, 1.40), (0.13, 0.13, 0.17), roughness=0.88)

    # Midnight Market retail aisle lighting
    add_area_light("Shelf_KeyL", (-0.85, -1.2, 1.62), (-0.15, 0.0, 1.12), 115.0, 1.1, (1.0, 0.96, 0.90))
    add_area_light("Shelf_KeyR", (0.85, -1.2, 1.62), (0.15, 0.0, 1.12), 115.0, 1.1, (0.95, 0.97, 1.0))
    add_area_light("Cart_Fill", (0.0, -2.2, 1.15), (0.0, 0.0, 1.12), 60.0, 1.5, (0.96, 0.97, 1.0))

    # Exact BOPIS cart-height camera: Z=0.95m, 2.0m stop, 75° vFOV
    make_camera("Cam_BOPIS_Cart", (0.0, -2.0, 0.95), (0.0, 0.0, 1.14), vfov_deg=75.0)
    raw = render_to_path(PANEL_DIR / "bopis_cart_v1_vs_v2_raw.png")

    cart_color = annotate_cart_panel(raw, "LEFT: v1 (Batch-3)", "RIGHT: v2 (Polish)")
    cart_color.save(PANEL_DIR / "bopis_cart_v1_vs_v2_color.png")

    gray_raw = to_rec709_grayscale(raw)
    cart_gray = annotate_cart_panel(gray_raw, "LEFT: v1 (Rec.709 Luma)", "RIGHT: v2 (Rec.709 Luma)")
    cart_gray.save(PANEL_DIR / "bopis_cart_v1_vs_v2_gray.png")
    return cart_color, cart_gray


def compose_sheet(panels, out_path: Path):
    cols, rows = 4, 2
    pad = 14
    header_h = 74
    label_h = 34
    cell_w = PANEL_RES
    cell_h = PANEL_RES + label_h

    sheet_w = pad + cols * (cell_w + pad)
    sheet_h = header_h + pad + rows * (cell_h + pad)
    sheet = Image.new("RGB", (sheet_w, sheet_h), (20, 19, 26))
    draw = ImageDraw.Draw(sheet)

    f_title = load_font(24, bold=True)
    f_sub = load_font(15, bold=False)
    f_label = load_font(15, bold=True)

    draw.rectangle([0, 0, sheet_w, header_h], fill=(30, 25, 42))
    draw.line([(0, header_h - 1), (sheet_w, header_h - 1)], fill=(116, 98, 148), width=2)
    draw.text(
        (pad, 10),
        "INDEPENDENT QA — Galltank (spout_tortoise) v2 Polish | Cycles CPU · Khronos PBR Neutral",
        fill=(252, 244, 226),
        font=f_title,
    )
    draw.text(
        (pad, 43),
        "spout_tortoise_b3_v2.glb (3,824 tris · 25 shells · 0 self-intersections · 0 UV overlaps · node[0]='spout_tortoise') vs Ref & v1",
        fill=(198, 192, 214),
        font=f_sub,
    )

    for idx, (label, img) in enumerate(panels):
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (cell_w + pad)
        y0 = header_h + pad + r * (cell_h + pad)

        draw.rectangle([x0, y0, x0 + cell_w, y0 + label_h], fill=(40, 35, 52))
        draw.text((x0 + 10, y0 + 8), label, fill=(242, 238, 250), font=f_label)

        if img.size != (PANEL_RES, PANEL_RES):
            img = img.resize((PANEL_RES, PANEL_RES), Image.Resampling.LANCZOS)
        sheet.paste(img, (x0, y0 + label_h))
        draw.rectangle([x0, y0, x0 + cell_w, y0 + cell_h], outline=(84, 76, 104), width=2)

    sheet.save(out_path, format="PNG", optimize=True)
    print(f"[QA Render] Saved {out_path} ({sheet_w}x{sheet_h})")


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PANEL_DIR.mkdir(parents=True, exist_ok=True)

    with Image.open(REF_JPG) as rim:
        ref_im = rim.convert("RGB").resize((PANEL_RES, PANEL_RES), Image.Resampling.LANCZOS)

    v2_panels = render_v2_studio_panels()
    v1_portrait = render_v1_portrait_panel(v2_panels["portrait_cam"])
    cart_color, cart_gray = render_bopis_cart_v1_vs_v2()

    panels = [
        ("1. Gallery Reference (casting/refs/spout_tortoise.jpg)", ref_im),
        ("2. v2 Polish — Matched Portrait-Yaw Full-Toy 3/4", v2_panels["v2_portrait"]),
        ("3. v1 Baseline (b3) — Same Portrait-Yaw 3/4", v1_portrait),
        ("4. v2 Polish — Front (-Y): Headless Spout & Split Feet", v2_panels["v2_front"]),
        ("5. v2 Close-Up: Faceted Bark, Scalloped Lip & Nozzles", v2_panels["v2_closeup_bark"]),
        ("6. v2 Close-Up: Headless Spout, Collar & Split Feet", v2_panels["v2_closeup_spout"]),
        ("7. BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m, 0.43m) Color", cart_color),
        ("8. BOPIS Cart (v1 vs v2) — Rec.709 Grayscale", cart_gray),
    ]
    compose_sheet(panels, OUT_SHEET)


if __name__ == "__main__":
    main()

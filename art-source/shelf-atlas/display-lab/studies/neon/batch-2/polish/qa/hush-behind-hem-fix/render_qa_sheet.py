#!/usr/bin/env python3
"""
Independent Cycles CPU (Khronos PBR Neutral) QA comparison sheet renderer
for Hush-Behind (hush_behind_b2_hemfix.glb).

Renders a 2x4 comparison sheet (`hush_behind_hemfix_qa.png`):
  Row 1:
    1. Gallery Reference (casting/refs/hush_behind.jpg)
    2. Front Straight-On (-Y) — full silhouette, 11 eyes, jagged hem
    3. Front 3/4 — cloak depth, knuckle drapes, ribcage & coil
    4. Back (180 deg, +Y) — solid outer cloak, zero eye bleed-through
  Row 2:
    5. Close-Up: Left Outer Cloak Hem & Knuckle Drape (Codex Zones 1, 2, 3)
    6. Close-Up: Right Outer Cloak Hem & Knuckle Drape (Codex Zone 4)
    7. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop, 1.67m hero) — Color
    8. Exact BOPIS Cart-Height Shelf Pickup — Rec.709 Grayscale
"""

import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = "/home/antigravity/TmTvrn/esper-elfy-bopis"
GLB_PATH = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb",
)
REF_IMG_PATH = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/casting/refs/hush_behind.jpg",
)
OUT_DIR = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix",
)
PANEL_DIR = os.path.join(OUT_DIR, "panels")
OUT_SHEET = os.path.join(OUT_DIR, "hush_behind_hemfix_qa.png")

PANEL_RES = 720
SAMPLES = 48


def setup_base_scene(res_x=PANEL_RES, res_y=PANEL_RES, samples=SAMPLES):
    bpy.ops.wm.read_factory_settings(use_empty=True)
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

    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    # Khronos PBR Neutral view transform
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    try:
        scene.view_settings.look = "None"
    except Exception:
        pass
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    # Neutral mid-slate world so dark violet cloak silhouette separates cleanly
    world = bpy.data.worlds.new("QA_World")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.14, 0.145, 0.165, 1.0)
    bg.inputs["Strength"].default_value = 0.55
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    return scene


def import_hero(glb_path: str):
    bpy.ops.import_scene.gltf(filepath=glb_path)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError(f"Expected 1 mesh object, got {len(meshes)}")
    return meshes[0]


def make_mat(name, base_color, roughness=0.75, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return m


def add_studio_floor(z=-0.0005, size=8.0, color=(0.17, 0.175, 0.195)):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0.0, 0.0, z))
    fl = bpy.context.active_object
    fl.name = "QA_StudioFloor"
    fl.data.materials.append(make_mat("M_StudioFloor", color, roughness=0.82))
    return fl


def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    direction = Vector(target) - Vector(loc)
    lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return lo


def setup_studio_lights():
    # Key front-left-high
    add_area_light("KeyLight", (-1.4, -2.0, 1.9), (0.0, 0.0, 0.44), 130.0, 1.4, (1.0, 0.97, 0.94))
    # Fill front-right
    add_area_light("FillLight", (1.8, -1.7, 1.1), (0.0, 0.0, 0.44), 55.0, 1.8, (0.90, 0.94, 1.0))
    # Back-top rim to separate dark outer cloak edges cleanly
    add_area_light("RimLight", (0.2, 1.9, 1.6), (0.0, 0.0, 0.45), 95.0, 1.6, (0.94, 0.96, 1.0))
    # Gentle low-front bounce for hem detail readability
    add_area_light("BounceLight", (0.0, -1.6, 0.15), (0.0, 0.0, 0.25), 18.0, 1.2, (0.95, 0.95, 1.0))


def setup_camera(name, loc, target, lens_mm=None, vfov_deg=None):
    cd = bpy.data.cameras.new(name)
    if vfov_deg is not None:
        cd.lens_unit = "FOV"
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    elif lens_mm is not None:
        cd.lens_unit = "MILLIMETERS"
        cd.lens = lens_mm
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new(name, cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    direction = Vector(target) - Vector(loc)
    co.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = co
    return co


def render_view(out_path: str):
    bpy.context.scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)


def render_studio_panels():
    os.makedirs(PANEL_DIR, exist_ok=True)
    setup_base_scene(PANEL_RES, PANEL_RES, SAMPLES)
    import_hero(GLB_PATH)
    add_studio_floor()
    setup_studio_lights()

    # 1. Front Straight-On (-Y)
    cam = setup_camera("Cam_Front", (0.0, -1.75, 0.45), (0.0, 0.0, 0.44), lens_mm=50.0)
    p_front = os.path.join(PANEL_DIR, "front.png")
    render_view(p_front)

    # 2. Front 3/4
    bpy.data.objects.remove(cam, do_unlink=True)
    cam = setup_camera("Cam_Front34", (-0.98, -1.52, 0.56), (0.0, 0.0, 0.43), lens_mm=50.0)
    p_front34 = os.path.join(PANEL_DIR, "front34.png")
    render_view(p_front34)

    # 3. Back (180 deg, +Y) — add a subtle back-key so back surface sculpt reads cleanly
    back_fill = add_area_light("BackKey", (0.8, 1.9, 1.2), (0.0, 0.0, 0.44), 95.0, 1.5, (1.0, 0.98, 0.96))
    bpy.data.objects.remove(cam, do_unlink=True)
    cam = setup_camera("Cam_Back", (0.0, 1.75, 0.45), (0.0, 0.0, 0.44), lens_mm=50.0)
    p_back = os.path.join(PANEL_DIR, "back.png")
    render_view(p_back)
    bpy.data.objects.remove(back_fill, do_unlink=True)

    # 4. Close-Up: Left Outer Cloak Hem & Knuckle Drape
    # Covers Codex Zones 1 (-0.452, +0.034, 0.185), 2 (-0.473, +0.015, 0.242), 3 (-0.466, -0.005, 0.542)
    bpy.data.objects.remove(cam, do_unlink=True)
    cam = setup_camera("Cam_LeftHem", (-0.78, -0.82, 0.40), (-0.36, 0.0, 0.36), lens_mm=62.0)
    p_left_hem = os.path.join(PANEL_DIR, "left_hem_closeup.png")
    render_view(p_left_hem)

    # 5. Close-Up: Right Outer Cloak Hem & Knuckle Drape
    # Covers Codex Zone 4 (+0.451, -0.004, 0.534) + right lower hem & knuckle drape
    bpy.data.objects.remove(cam, do_unlink=True)
    cam = setup_camera("Cam_RightHem", (0.78, -0.82, 0.40), (0.36, 0.0, 0.36), lens_mm=62.0)
    p_right_hem = os.path.join(PANEL_DIR, "right_hem_closeup.png")
    render_view(p_right_hem)

    return {
        "front": p_front,
        "front34": p_front34,
        "back": p_back,
        "left_hem": p_left_hem,
        "right_hem": p_right_hem,
    }


def render_bopis_cart_panel():
    """
    Exact BOPIS cart-height shelf pickup:
      - Hero scaled to 1.67 m Midnight Market 1x hero scale, grounded at Z=0.0
      - Camera at Z=0.95 m, 2.0 m stop (Y=-2.0 m), 75 deg vertical FOV, horizontal eye-line
      - Cycles CPU + Khronos PBR Neutral
    """
    scene = setup_base_scene(PANEL_RES, PANEL_RES, SAMPLES)
    # Midnight Market aisle ambiance (dim cool-indigo ambient + overhead warm retail fixtures)
    bg = scene.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.045, 0.05, 0.075, 1.0)
    bg.inputs["Strength"].default_value = 0.35

    hero = import_hero(GLB_PATH)
    hero.scale = (1.67, 1.67, 1.67)
    hero.location = (0.0, 0.0, 0.0)

    # Shelf / display bay deck at Z=0.0, rear retail pegboard/backpanel at Y=0.55
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.05, -0.04))
    deck = bpy.context.active_object
    deck.scale = (3.4, 1.05, 0.08)
    deck.data.materials.append(make_mat("M_ShelfDeck", (0.12, 0.115, 0.13), roughness=0.78))

    # Floor below shelf deck
    bpy.ops.mesh.primitive_plane_add(size=12.0, location=(0.0, 0.0, -0.45))
    fl = bpy.context.active_object
    fl.data.materials.append(make_mat("M_AisleFloor", (0.07, 0.075, 0.09), roughness=0.85))

    # Retail bay backing
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.62, 1.25))
    backwall = bpy.context.active_object
    backwall.scale = (3.6, 0.06, 3.0)
    backwall.data.materials.append(make_mat("M_BayBack", (0.095, 0.10, 0.125), roughness=0.88))

    # Top canopy valance
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.05, 2.25))
    canopy = bpy.context.active_object
    canopy.scale = (3.4, 1.05, 0.08)
    canopy.data.materials.append(make_mat("M_BayCanopy", (0.10, 0.105, 0.13), roughness=0.80))

    # Overhead retail aisle lighting + soft shelf-front fill
    add_area_light("AisleOverhead1", (-0.9, -0.8, 2.18), (0.0, 0.0, 0.75), 140.0, 1.2, (1.0, 0.94, 0.86))
    add_area_light("AisleOverhead2", (0.9, -0.8, 2.18), (0.0, 0.0, 0.75), 120.0, 1.2, (0.94, 0.96, 1.0))
    add_area_light("CartHeadlightFill", (0.0, -2.4, 1.15), (0.0, 0.0, 0.75), 65.0, 1.6, (0.96, 0.97, 1.0))

    # Exact BOPIS cart-height camera: Z=0.95m, 2.0m stop, 75 deg vFOV
    setup_camera("Cam_BOPIS_Cart", (0.0, -2.0, 0.95), (0.0, 0.0, 0.85), vfov_deg=75.0)
    p_cart_color = os.path.join(PANEL_DIR, "bopis_cart_color.png")
    render_view(p_cart_color)

    # Compute exact linear-aware Rec.709 Grayscale (Y = 0.2126 R + 0.7152 G + 0.0722 B)
    img_rgb = Image.open(p_cart_color).convert("RGB")
    arr = np.asarray(img_rgb, dtype=np.float64) / 255.0
    # sRGB -> linear
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y_lin = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    # linear -> sRGB
    y_srgb = np.where(y_lin <= 0.0031308, 12.92 * y_lin, 1.055 * np.power(np.clip(y_lin, 0.0, 1.0), 1.0 / 2.4) - 0.055)
    y_u8 = np.clip(np.round(y_srgb * 255.0), 0, 255).astype(np.uint8)
    gray_rgb = np.stack([y_u8, y_u8, y_u8], axis=-1)
    p_cart_gray = os.path.join(PANEL_DIR, "bopis_cart_rec709_gray.png")
    Image.fromarray(gray_rgb, mode="RGB").save(p_cart_gray)

    return p_cart_color, p_cart_gray


def fit_square_contain(img: Image.Image, size: int, bg_color=(24, 25, 30)) -> Image.Image:
    canvas = Image.new("RGB", (size, size), bg_color)
    w, h = img.size
    scale = min(size / w, size / h)
    nw, nh = int(round(w * scale)), int(round(h * scale))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    ox = (size - nw) // 2
    oy = (size - nh) // 2
    canvas.paste(resized, (ox, oy))
    return canvas


def load_font(size: int):
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def compose_sheet(panels: list, out_path: str):
    """Compose 2 rows x 4 cols comparison sheet with header and crisp labels."""
    cols, rows = 4, 2
    pad = 16
    header_h = 64
    label_h = 34
    cell_w = PANEL_RES
    cell_h = PANEL_RES + label_h

    sheet_w = pad + cols * (cell_w + pad)
    sheet_h = header_h + pad + rows * (cell_h + pad)
    sheet = Image.new("RGB", (sheet_w, sheet_h), (18, 19, 24))
    draw = ImageDraw.Draw(sheet)

    title_font = load_font(24)
    label_font = load_font(17)

    draw.text(
        (pad, 18),
        "INDEPENDENT QA — Hush-Behind (hush_behind_b2_hemfix.glb) | Cycles CPU · Khronos PBR Neutral",
        fill=(238, 240, 246),
        font=title_font,
    )

    for idx, (label, img_path) in enumerate(panels):
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (cell_w + pad)
        y0 = header_h + pad + r * (cell_h + pad)

        # Label bar
        draw.rectangle([x0, y0, x0 + cell_w, y0 + label_h], fill=(32, 34, 44))
        draw.text((x0 + 10, y0 + 7), label, fill=(235, 238, 245), font=label_font)

        img = Image.open(img_path).convert("RGB")
        if img.size != (PANEL_RES, PANEL_RES):
            img = fit_square_contain(img, PANEL_RES)
        sheet.paste(img, (x0, y0 + label_h))
        draw.rectangle([x0, y0, x0 + cell_w, y0 + cell_h], outline=(70, 74, 92), width=2)

    sheet.save(out_path, optimize=True)
    print(f"[QA Render] Saved comparison sheet: {out_path} ({sheet_w}x{sheet_h})")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    studio = render_studio_panels()
    cart_color, cart_gray = render_bopis_cart_panel()

    panels = [
        ("1. Gallery Ref (casting/refs/hush_behind.jpg)", REF_IMG_PATH),
        ("2. Front (-Y) — 11 Eyes, Jagged Hem & Knuckle Ties", studio["front"]),
        ("3. Front 3/4 — Cloak Volume, Ribcage & Drape", studio["front34"]),
        ("4. Back (+Y, 180 deg) — Outer Cloak & Zero Bleed", studio["back"]),
        ("5. Close-Up: Left Outer Hem & Knuckle (Zones 1-3)", studio["left_hem"]),
        ("6. Close-Up: Right Outer Hem & Knuckle (Zone 4)", studio["right_hem"]),
        ("7. BOPIS Cart Pickup (Z=0.95m, 75° vFOV, 2.0m) Color", cart_color),
        ("8. BOPIS Cart Pickup — Rec.709 Grayscale", cart_gray),
    ]
    compose_sheet(panels, OUT_SHEET)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Independent QA Render Suite — Moplurk (ranger_gecko) Batch-3 Surgical Head-Polish v3
Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 32 spp + Denoising

Writes strictly inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3/
    1. ranger_gecko_v3_qa.png
         2x5 (Row 1: Color / Row 2: Rec.709 Grayscale):
           Col 1: Gallery Ref (casting/refs/ranger_gecko.jpg)
           Col 2: v2 Baseline Head Close-Up (locked camera)
           Col 3: v3 Polished Head Close-Up (identical locked camera — half-lidded squinting eyes under cap brim,
                  small black eye slits, shorter flatter wedge muzzle, zero crocodilian eye bulge)
           Col 4: v3 Full-Toy Matched Portrait 3/4
           Col 5: Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75° vFOV, 2.0m stop, 0.72m scale): v2 vs v3
    2. ranger_gecko_v3_diagnostic_views.png
         2x4 Locked-Camera v2 Baseline vs v3 Polished Diagnostic Comparison:
           Tight Eyes/Brim 3/4 | Head & Muzzle Side Profile (+90°) | Splayed Clawed Hands & Feet (Overhead-3/4) | Full Back (180°)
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
V2_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko/ranger_gecko_b3_v2.glb"
V3_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/ranger_gecko_b3_v3.glb"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/ranger_gecko.jpg"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3"

SAMPLES = 32
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
CART_STAGE_SCALE = 0.72
SHELF_DECK_Z = 0.96
SHELF_CANOPY_Z = 1.82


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


def setup_studio_lights(target=(0.0, 0.0, 0.48), scale=1.0, z_offset=0.0):
    t = Vector(target)
    add_area_light("QA_Key",  ( 2.0 * scale, -2.5 * scale, 2.2 * scale + z_offset), t, 155.0 * scale * scale, 1.5 * scale, (1.0, 0.98, 0.95))
    add_area_light("QA_Fill", (-2.2 * scale, -1.8 * scale, 1.3 * scale + z_offset), t,  82.0 * scale * scale, 2.1 * scale, (0.94, 0.96, 1.0))
    add_area_light("QA_Rim",  ( 0.1 * scale,  2.5 * scale, 2.0 * scale + z_offset), t, 110.0 * scale * scale, 1.7 * scale, (1.0, 0.99, 0.97))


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


def load_single_glb(glb_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def load_v2_v3_cart_scene(x_sep: float = 0.46):
    """Load v2 baseline (left) and v3 polished (right) on BOPIS shelf deck at Z=0.96m, scale 0.72m."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(V2_GLB))
    v2_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in v2_meshes:
        o.name = "V2_" + o.name

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(V3_GLB))
    v3_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    for o in v3_meshes:
        o.name = "V3_" + o.name

    for o in v2_meshes:
        o.rotation_mode = "XYZ"
        o.scale = (CART_STAGE_SCALE, CART_STAGE_SCALE, CART_STAGE_SCALE)
        o.rotation_euler = (0.0, 0.0, 0.0)
        o.location = (-x_sep, 0.0, SHELF_DECK_Z)

    for o in v3_meshes:
        o.rotation_mode = "XYZ"
        o.scale = (CART_STAGE_SCALE, CART_STAGE_SCALE, CART_STAGE_SCALE)
        o.rotation_euler = (0.0, 0.0, 0.0)
        o.location = (+x_sep, 0.0, SHELF_DECK_Z)

    add_shelf_deck("Shelf_Deck_096", (0.0, 0.06, SHELF_DECK_Z), (2.6, 0.72), thickness=0.04, color_rgb=(0.24, 0.22, 0.27))
    add_shelf_deck("Shelf_Canopy_182", (0.0, 0.06, SHELF_CANOPY_Z), (2.6, 0.72), thickness=0.04, color_rgb=(0.13, 0.12, 0.15))
    return v2_meshes, v3_meshes


def annotate_sbs_panel(img: Image.Image, left_text: str, right_text: str) -> Image.Image:
    out = img.copy()
    draw = ImageDraw.Draw(out)
    w, h = out.size
    f = load_font(13, bold=True)
    for txt, cx in [(left_text, int(w * 0.26)), (right_text, int(w * 0.74))]:
        bb = draw.textbbox((0, 0), txt, font=f)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        pad_x, pad_y = 8, 4
        x0 = cx - tw // 2 - pad_x
        y0 = h - th - pad_y * 2 - 12
        draw.rectangle([x0, y0, x0 + tw + pad_x * 2, y0 + th + pad_y * 2], fill=(26, 22, 34), outline=(124, 112, 148))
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

    title_h = 72
    label_h = 32
    pad = 10
    badge_w = 38 if row_badges else 0

    total_w = badge_w + pad + n_cols * (pw + pad)
    total_h = title_h + pad + n_rows * (label_h + ph + pad)

    canvas = Image.new("RGB", (total_w, total_h), (24, 22, 30))
    draw = ImageDraw.Draw(canvas)

    title_size = 22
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
    draw.text((16, 42), subtitle, fill=(196, 186, 214), font=f_sub)

    default_colors = [(58, 38, 74), (56, 56, 62)]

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
            draw.text((x0 + 10, y0 + 8), label, fill=(242, 236, 250), font=f_label)
            canvas.paste(img, (x0, y0 + label_h))
            draw.rectangle([x0, y0, x0 + pw - 1, y0 + label_h + ph - 1], outline=(78, 68, 94), width=1)

    canvas.save(out_path, format="PNG")
    print(f"[QA Render] Saved {out_path.relative_to(REPO_ROOT)} ({total_w}x{total_h})")


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    panel_sz = 560
    diag_sz = 480

    # Identical locked cameras for v2 vs v3 head comparison
    HEAD_CU_CAM = ((0.36, -0.78, 0.56), (0.20, -0.13, 0.48), 58.0)

    DIAG_CAMS = [
        ("Tight Eyes, Brim & Wedge Muzzle (3/4)", (0.30, -0.64, 0.54), (0.20, -0.13, 0.48), 64.0),
        ("Head & Muzzle Side Profile (+90°)",     (0.84, -0.12, 0.52), (0.18, -0.12, 0.48), 62.0),
        ("Splayed Clawed Hands & Feet (Top-3/4)", (0.28, -0.96, 0.68), (0.14, -0.16, 0.08), 46.0),
        ("Full-Toy Back (180°)",                  (0.00,  1.88, 0.56), (0.00,  0.00, 0.47), 50.0),
    ]

    with tempfile.TemporaryDirectory(prefix="ranger_gecko_v3_qa_") as td:
        tmp_dir = Path(td)

        # Load Gallery Ref
        with Image.open(REF_JPG) as rim:
            ref_im = rim.convert("RGB").resize((panel_sz, panel_sz), Image.Resampling.LANCZOS)

        # ---------------------------------------------------------------------
        # 1. Render v3 Polished panels + diagnostics
        # ---------------------------------------------------------------------
        load_single_glb(V3_GLB)
        configure_cycles_studio(panel_sz, panel_sz, samples=SAMPLES)
        setup_studio_lights(target=(0.04, -0.02, 0.48), scale=1.0)

        # v3 Full-Toy Matched Portrait 3/4
        cam = make_camera((0.18, -1.78, 0.72), (0.01, -0.01, 0.47), lens=50.0)
        v3_portrait_3q = render_current_view(tmp_dir / "v3_portrait_3q.png")
        bpy.data.objects.remove(cam, do_unlink=True)

        # v3 Head Close-Up (locked camera matching v2)
        cam = make_camera(HEAD_CU_CAM[0], HEAD_CU_CAM[1], lens=HEAD_CU_CAM[2])
        v3_head_cu = render_current_view(tmp_dir / "v3_head_cu.png")
        bpy.data.objects.remove(cam, do_unlink=True)

        # v3 Diagnostics
        bpy.context.scene.render.resolution_x = diag_sz
        bpy.context.scene.render.resolution_y = diag_sz
        v3_diag_row = []
        for idx, (lbl, loc, tgt, lens) in enumerate(DIAG_CAMS):
            cam = make_camera(loc, tgt, lens=lens)
            im = render_current_view(tmp_dir / f"v3_diag_{idx}.png")
            bpy.data.objects.remove(cam, do_unlink=True)
            v3_diag_row.append((im, f"v3 — {lbl}"))

        # ---------------------------------------------------------------------
        # 2. Render v2 Baseline head close-up + identical diagnostics
        # ---------------------------------------------------------------------
        load_single_glb(V2_GLB)
        configure_cycles_studio(panel_sz, panel_sz, samples=SAMPLES)
        setup_studio_lights(target=(0.04, -0.02, 0.48), scale=1.0)

        cam = make_camera(HEAD_CU_CAM[0], HEAD_CU_CAM[1], lens=HEAD_CU_CAM[2])
        v2_head_cu = render_current_view(tmp_dir / "v2_head_cu.png")
        bpy.data.objects.remove(cam, do_unlink=True)

        bpy.context.scene.render.resolution_x = diag_sz
        bpy.context.scene.render.resolution_y = diag_sz
        v2_diag_row = []
        for idx, (lbl, loc, tgt, lens) in enumerate(DIAG_CAMS):
            cam = make_camera(loc, tgt, lens=lens)
            im = render_current_view(tmp_dir / f"v2_diag_{idx}.png")
            bpy.data.objects.remove(cam, do_unlink=True)
            v2_diag_row.append((im, f"v2 — {lbl}"))

        compose_labeled_grid(
            "Moplurk (ranger_gecko) — Independent Locked-Camera Diagnostic Comparison (v2 Baseline vs v3 Surgical Polish)",
            "Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · 32 spp + Denoising · Identical Locked Cameras",
            [v2_diag_row, v3_diag_row],
            QA_DIR / "ranger_gecko_v3_diagnostic_views.png",
            row_badges=["BASELINE v2", "POLISH v3"],
            badge_colors=[(72, 42, 68), (34, 72, 66)],
        )

        # ---------------------------------------------------------------------
        # 3. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75° vFOV, 2.0m stop, 0.72m scale): v2 vs v3
        # ---------------------------------------------------------------------
        load_v2_v3_cart_scene(x_sep=0.46)
        configure_cycles_studio(panel_sz, panel_sz, samples=SAMPLES)
        setup_studio_lights(target=(0.0, 0.0, 1.30), scale=1.0, z_offset=0.82)
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 1.28), vfov_deg=75.0)
        cart_raw = render_current_view(tmp_dir / "cart_v2_v3.png")
        cart_color = annotate_sbs_panel(cart_raw, "LEFT: Baseline v2", "RIGHT: Polish v3")
        cart_gray = annotate_sbs_panel(to_rec709_luma(cart_raw), "LEFT: v2 (Luma)", "RIGHT: v3 (Luma)")

        # ---------------------------------------------------------------------
        # 4. Primary QA Sheet: ranger_gecko_v3_qa.png (2x5 Color + Rec.709 Grayscale)
        # ---------------------------------------------------------------------
        compose_labeled_grid(
            "Moplurk (ranger_gecko) v3 — Independent QA Visual Audit (Ref Match, v2 vs v3 Head Polish & BOPIS Cart)",
            "Cycles CPU · Khronos PBR Neutral · #808080 · 32 spp + Denoising · Top: Color / Bottom: Rec.709 Grayscale · Cart: Z=0.95m, 75° vFOV, 2.0m, 0.72m scale",
            [
                [
                    (ref_im,         "1. Gallery Reference (casting/refs)"),
                    (v2_head_cu,     "2. v2 Baseline Head Close-Up (Locked)"),
                    (v3_head_cu,     "3. v3 Polished Head Close-Up (Locked)"),
                    (v3_portrait_3q, "4. v3 Full-Toy Matched Portrait 3/4"),
                    (cart_color,     "5. BOPIS Cart 2.0m (75° vFOV) — v2 vs v3"),
                ],
                [
                    (to_rec709_luma(ref_im),         "1. Gallery Ref (Rec.709 Grayscale)"),
                    (to_rec709_luma(v2_head_cu),     "2. v2 Baseline Head (Rec.709 Grayscale)"),
                    (to_rec709_luma(v3_head_cu),     "3. v3 Polished Head (Rec.709 Grayscale)"),
                    (to_rec709_luma(v3_portrait_3q), "4. v3 Full-Toy 3/4 (Rec.709 Grayscale)"),
                    (cart_gray,                      "5. BOPIS Cart v2 vs v3 (Rec.709 Grayscale)"),
                ],
            ],
            QA_DIR / "ranger_gecko_v3_qa.png",
            row_badges=["COLOR (Khronos Neutral)", "GRAYSCALE (Rec.709)"],
            badge_colors=[(34, 72, 66), (56, 56, 62)],
        )

    print("=== Independent QA Renders Complete ===")


if __name__ == "__main__":
    main()

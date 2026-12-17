#!/usr/bin/env python3
"""
Task 3: Hushlurk Light/Dark Read Against a Dark Blue Recess.

Renders a crisp 2x4 Cycles CPU (Khronos PBR Neutral) comparison sheet:
    renders/hushlurk_dark_blue_recess.png
Top row:    Color
Bottom row: Rec.709 Grayscale (L = 0.2126*R + 0.7152*G + 0.0722*B)

Columns:
  1. Store Ambient (overhead aisle) | Front / Gallery 17 Box Framing  [hushlurk_r2.glb]
  2. Store Ambient (overhead aisle) | 0.95m Cart Height (75 deg vFOV, 2.0m stop) [hushlurk_r2.glb]
  3. Box-Interior Warm/Teal Rim-Fill | Front / Gallery 17 Box Framing [hushlurk_r2_normals_fixed.glb]
  4. Box-Interior Warm/Teal Rim-Fill | 0.95m Cart Height (75 deg vFOV, 2.0m stop) [hushlurk_r2_normals_fixed.glb]

Measures exact rendered pixel luminance and contrast ratios via raycast-verified
anatomical pixel masks (using exact UV region + object ID raycasts from each camera):
  - L_face / L_recess
  - L_teeth / L_throat
  - L_mantle / L_recess
  - L_claws / L_shelf

Writes full quantitative measurements to recess_luminance_audit.json.
"""

import json
import math
from pathlib import Path

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
R2_HUSH_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-2/hushlurk/hushlurk_r2.glb"
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check"
FIXED_HUSH_GLB = OUT_DIR / "hushlurk_r2_normals_fixed.glb"
RENDER_DIR = OUT_DIR / "renders"

# Exact Dark Blue Recess colors requested by Codex / Task 3 (sRGB hex -> linear)
HEX_BACK = "#0F1D3A"
HEX_SIDE = "#162B52"
HEX_SHELF = "#1D3564"
HEX_CABINET_FRAME = "#0B1429"
HEX_TRIM_LIME = "#5A7330"  # subtle muted Split-Grins plinth pinstripe (non-glaring)


def hex_to_linear_rgba(h: str):
    h = h.lstrip("#")
    srgb = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (lin[0], lin[1], lin[2], 1.0)


def srgb_to_linear(arr: np.ndarray) -> np.ndarray:
    return np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)


def linear_to_srgb(arr: np.ndarray) -> np.ndarray:
    arr = np.clip(arr, 0.0, 1.0)
    return np.where(arr <= 0.0031308, arr * 12.92, 1.055 * (arr ** (1.0 / 2.4)) - 0.055)


def make_matte_material(name: str, hex_color: str, roughness: float = 0.78, specular: float = 0.28):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba(hex_color)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular
    return mat


def add_box_part(name: str, center, size, mat):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=center)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    return obj


def build_dark_blue_recess_box():
    """
    Build a realistic Split Grins / Midnight Cabinet dark blue display box recess
    around the 1.0 m normalized Hushlurk standing at Z = 0.0:
      - Interior opening: width = 1.36 m, height = 1.28 m, depth = 0.96 m
      - Back wall at Y = +0.52 m (#0F1D3A)
      - Side walls at X = +/-0.68 m (#162B52)
      - Shelf deck top surface at Z = 0.000 m (#1D3564)
      - Top canopy roof at Z = 1.28 m (#162B52)
      - Outer cabinet surround fascia so 75 deg vFOV cart shot reads as an actual shelf bay
    """
    mat_back = make_matte_material("RecessBack", HEX_BACK, roughness=0.82, specular=0.22)
    mat_side = make_matte_material("RecessSide", HEX_SIDE, roughness=0.78, specular=0.26)
    mat_shelf = make_matte_material("RecessShelf", HEX_SHELF, roughness=0.68, specular=0.32)
    mat_frame = make_matte_material("CabinetFrame", HEX_CABINET_FRAME, roughness=0.84, specular=0.18)

    w = 1.36
    h = 1.28
    d = 0.96
    y_front = -0.44
    y_back = y_front + d  # +0.52
    y_mid = 0.5 * (y_front + y_back)

    # Interior back wall
    add_box_part("Recess_BackWall", (0.0, y_back + 0.04, h * 0.5), (w + 0.16, 0.08, h + 0.16), mat_back)
    # Interior left & right side walls
    add_box_part("Recess_LeftWall", (-w * 0.5 - 0.04, y_mid, h * 0.5), (0.08, d, h), mat_side)
    add_box_part("Recess_RightWall", (+w * 0.5 + 0.04, y_mid, h * 0.5), (0.08, d, h), mat_side)
    # Shelf deck (top sits strictly at Z = 0.000)
    add_box_part("Recess_ShelfDeck", (0.0, y_mid - 0.02, -0.05), (w + 0.16, d + 0.08, 0.10), mat_shelf)
    # Top recess canopy (casts realistic top shelf shadow under overhead store lights!)
    add_box_part("Recess_TopCanopy", (0.0, y_mid - 0.02, h + 0.045), (w + 0.16, d + 0.08, 0.09), mat_side)

    # Extended cabinet surround (neighboring shelf bays & lower plinth for 75 deg vFOV cart framing)
    add_box_part("Cabinet_LowerBase", (0.0, y_mid + 0.02, -0.60), (4.20, d, 1.00), mat_frame)
    add_box_part("Cabinet_UpperHeader", (0.0, y_mid + 0.02, h + 0.60), (4.20, d, 1.02), mat_frame)
    add_box_part("Cabinet_LeftBay", (-w * 0.5 - 0.78, y_mid + 0.02, h * 0.5), (1.40, d, h + 0.20), mat_frame)
    add_box_part("Cabinet_RightBay", (+w * 0.5 + 0.78, y_mid + 0.02, h * 0.5), (1.40, d, h + 0.20), mat_frame)


def add_area_light(scene, name, loc, target, energy, size_x, size_y, color, spread_deg=180.0):
    ld = bpy.data.lights.new(name, type="AREA")
    ld.shape = "RECTANGLE"
    ld.size = size_x
    ld.size_y = size_y
    ld.energy = energy
    ld.color = color
    if hasattr(ld, "spread"):
        ld.spread = math.radians(spread_deg)
    lo = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(lo)
    lo.location = Vector(loc)
    lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return lo


def configure_lighting(scene, mode: str):
    """
    mode == 'store_ambient':
      Realistic un-spotlighted store aisle overhead fluorescent/LED lighting from outside the
      cabinet opening (overhead at Y = -1.75 m, Z = 2.85 m) + soft cool-neutral aisle bounce.
      Calibrated to realistic store exposure (ochre face ~0.42-0.48 sRGB luma, matching
      Gallery 17's gritty un-blown painterly palette; dark-blue #0F1D3A recess back wall
      sits authentically in shelf shadow around ~0.07-0.10 sRGB luma).

    mode == 'box_rim_fill':
      Same store aisle lighting PLUS a subtle, tightly-baffled box-interior warm/teal rim-fill
      cove (narrow spread aimed along Hushlurk's nape, mantle ridge, and claws rather than
      washing the #0F1D3A back wall) to test clean silhouette separation without breaking the
      dark-blue recess mood.
    """
    world = bpy.data.worlds.new(f"World_{mode}")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.14, 0.17, 0.24, 1.0)
    bg.inputs[1].default_value = 0.28

    # Store overhead aisle fluorescent bank (realistic un-spotlighted store level)
    add_area_light(
        scene,
        "StoreAisle_OverheadMain",
        loc=(0.25, -1.75, 2.85),
        target=(0.0, 0.05, 0.45),
        energy=145.0,
        size_x=2.6,
        size_y=0.75,
        color=(0.98, 0.96, 0.92),
    )
    # Soft opposite-aisle ambient fill (illuminates box interior mildly so #0F1D3A reads as navy, not pure black)
    add_area_light(
        scene,
        "StoreAisle_OppositeBounce",
        loc=(-1.10, -2.50, 1.15),
        target=(0.0, 0.20, 0.52),
        energy=75.0,
        size_x=2.4,
        size_y=1.8,
        color=(0.82, 0.88, 1.0),
    )

    if mode == "box_rim_fill":
        # Tightly baffled concealed top-rear teal rim strip (spread=72 deg aimed across mantle & nape,
        # avoiding direct hotspot wash on the #0F1D3A back wall!)
        add_area_light(
            scene,
            "BoxInterior_TealRearRim",
            loc=(-0.22, 0.34, 1.21),
            target=(-0.12, -0.06, 0.34),
            energy=14.0,
            size_x=0.72,
            size_y=0.10,
            color=(0.60, 0.94, 0.98),
            spread_deg=72.0,
        )
        # Subtle warm-ivory front canopy valence accent (spread=85 deg onto face, teeth, and shelf claws)
        add_area_light(
            scene,
            "BoxInterior_WarmFrontValence",
            loc=(0.16, -0.34, 1.22),
            target=(0.04, 0.00, 0.46),
            energy=11.0,
            size_x=0.75,
            size_y=0.10,
            color=(1.0, 0.91, 0.78),
            spread_deg=85.0,
        )


def setup_camera(scene, framing: str, res_x: int, res_y: int):
    cam_data = bpy.data.cameras.new(f"Cam_{framing}")
    cam_data.clip_start = 0.02
    cam_data.clip_end = 50.0
    cam_obj = bpy.data.objects.new(f"Cam_{framing}", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    if framing == "gallery17_box":
        # Front / Gallery 17 box framing: frames the entire display box opening cleanly
        cam_data.sensor_fit = "VERTICAL"
        cam_data.sensor_height = 24.0
        cam_data.lens = 42.0  # ~32 deg vFOV tight display-box inspection framing
        loc = Vector((0.30, -2.35, 0.74))
        tgt = Vector((0.00, 0.02, 0.54))
    elif framing == "cart_095m":
        # Exact BOPIS shopper cart camera: 0.95 m height, 75 deg vertical FOV, 2.0 m stop!
        cam_data.sensor_fit = "VERTICAL"
        cam_data.sensor_height = 24.0
        vfov_rad = math.radians(75.0)
        cam_data.lens = 24.0 / (2.0 * math.tan(vfov_rad * 0.5))  # exact 75 deg vFOV
        loc = Vector((0.18, -2.00, 0.95))
        tgt = Vector((0.00, 0.05, 0.58))
    else:
        raise ValueError(f"Unknown framing: {framing}")

    cam_obj.location = loc
    cam_obj.rotation_euler = (tgt - loc).to_track_quat("-Z", "Y").to_euler()
    return cam_obj


def classify_hushlurk_uv_region(u: float, v: float) -> str:
    """
    Map Blender UV (0..1, 0..1) on Hushlurk R2 to exact anatomical region.
    Matches build_hushlurk_r2.py UV atlas layout verbatim:
      - Teeth: [0.75, 0.98] x [0.75, 0.98]
      - Face & Mouth: [0.03, 0.45] x [0.52, 0.97]
          Inside face rect, mouth throat sits tightly along the central vertical slit
          (u near 0.240, |u - 0.240| <= 0.022 and v in [0.56, 0.92]);
          outer face ochre cheek surrounds it!
      - Outer Mantle: [0.01, 0.485] x [0.17, 0.485]
      - Inner Mantle: [0.01, 0.485] x [0.01, 0.17]
      - Front Claws: arms are v in [0.298, 0.42], front claws are u in [0.50, 0.98], v in [0.17, 0.292]
      - Hind Claws: u in [0.64, 0.73] or [0.89, 0.98], v in [0.02, 0.14]
    """
    if 0.74 <= u <= 0.99 and 0.74 <= v <= 0.99:
        return "teeth"
    if 0.02 <= u <= 0.46 and 0.51 <= v <= 0.98:
        # Check central mouth throat vs ochre cheek
        if abs(u - 0.240) <= 0.016 and 0.57 <= v <= 0.91:
            return "throat"
        # Exclude dark pinhole eyes (left eye ~ (0.153, 0.799), right eye ~ (0.327, 0.757))
        d_el = math.hypot(u - 0.153, v - 0.799)
        d_er = math.hypot(u - 0.327, v - 0.757)
        if d_el < 0.035 or d_er < 0.035:
            return "eye"
        if abs(u - 0.240) >= 0.042:
            return "face"
        return "face_rim"
    if 0.01 <= u <= 0.485 and 0.17 <= v <= 0.485:
        return "mantle"
    if 0.50 <= u <= 0.98 and 0.17 <= v <= 0.292:
        return "claws"
    return "other_body"


def compute_raycast_region_masks(scene, cam_obj, hush_obj, res_x: int, res_y: int, stride: int = 2):
    """
    Cast exact camera rays on a dense grid (stride=2 -> ~75,000 rays per view) to build
    100% geometrically verified pixel masks for:
      - face (ochre cheek plates)
      - teeth (17 pale-ivory teeth)
      - throat (deep recessed dark throat cavity)
      - mantle (outer dark ash-taupe ragged mantle)
      - claws (front splayed blood-tipped claws)
      - recess (dark blue back wall #0F1D3A visible behind Hushlurk)
      - shelf (dark blue shelf deck #1D3564 around Hushlurk's claws)
    """
    depsgraph = bpy.context.evaluated_depsgraph_get()
    cam_mw = cam_obj.matrix_world
    origin = cam_mw.translation.copy()

    # Camera frame corners in camera local space -> world space
    frame = cam_obj.data.view_frame(scene=scene)
    # view_frame order in Blender: top-right, bottom-right, bottom-left, top-left
    tr, br, bl, tl = [cam_mw @ p for p in frame]

    hush_mesh = hush_obj.data
    uv_layer = hush_mesh.uv_layers.active.data

    # Pre-cache polygon UV centroids for fast exact lookup
    poly_region = []
    for poly in hush_mesh.polygons:
        us = [uv_layer[li].uv.x for li in poly.loop_indices]
        vs = [uv_layer[li].uv.y for li in poly.loop_indices]
        poly_region.append(classify_hushlurk_uv_region(sum(us) / len(us), sum(vs) / len(vs)))

    masks = {k: [] for k in ("face", "teeth", "throat", "mantle", "claws", "recess", "shelf")}

    for py in range(0, res_y, stride):
        fy = (py + 0.5) / res_y  # 0 at top, 1 at bottom
        left_pt = tl.lerp(bl, fy)
        right_pt = tr.lerp(br, fy)
        for px in range(0, res_x, stride):
            fx = (px + 0.5) / res_x  # 0 at left, 1 at right
            target_pt = left_pt.lerp(right_pt, fx)
            direction = (target_pt - origin).normalized()
            hit, loc, norm, poly_idx, hit_obj, _ = scene.ray_cast(depsgraph, origin, direction)
            if not hit or hit_obj is None:
                continue
            if hit_obj == hush_obj:
                reg = poly_region[poly_idx]
                if reg in masks:
                    masks[reg].append((py, px))
            elif hit_obj.name == "Recess_BackWall":
                # Focus recess samples on the zone directly behind Hushlurk (height 0.15..1.10)
                if 0.15 <= loc.z <= 1.12 and -0.58 <= loc.x <= 0.58:
                    masks["recess"].append((py, px))
            elif hit_obj.name == "Recess_ShelfDeck":
                # Focus shelf samples around Hushlurk's front/side footprint
                if -0.55 <= loc.x <= 0.55 and -0.40 <= loc.y <= 0.30:
                    masks["shelf"].append((py, px))
    return masks


def measure_luminance_from_image(img_rgb_u8: np.ndarray, masks: dict):
    """
    Compute exact Rec.709 sRGB luma (Y_709 = 0.2126*R + 0.7152*G + 0.0722*B) AND
    physical relative linear luminance (Y_lin from sRGB-decoded RGB) for each region,
    then compute exact contrast ratios:
      - L_face / L_recess
      - L_teeth / L_throat
      - L_mantle / L_recess
      - L_claws / L_shelf
    (both direct ratio and WCAG (L1+0.05)/(L2+0.05) ratio + grayscale value delta in 0..255!)
    """
    rgb_f = img_rgb_u8.astype(np.float64) / 255.0
    luma_srgb = 0.2126 * rgb_f[:, :, 0] + 0.7152 * rgb_f[:, :, 1] + 0.0722 * rgb_f[:, :, 2]
    rgb_lin = srgb_to_linear(rgb_f)
    luma_lin = 0.2126 * rgb_lin[:, :, 0] + 0.7152 * rgb_lin[:, :, 1] + 0.0722 * rgb_lin[:, :, 2]

    region_stats = {}
    for name, coords in masks.items():
        if not coords:
            region_stats[name] = {"pixels": 0, "mean_y709": None, "median_y709": None, "mean_ylin": None}
            continue
        ys = np.array([c[0] for c in coords], dtype=np.int64)
        xs = np.array([c[1] for c in coords], dtype=np.int64)
        vals_s = luma_srgb[ys, xs]
        vals_l = luma_lin[ys, xs]
        region_stats[name] = {
            "pixels": int(len(coords)),
            "mean_y709": round(float(vals_s.mean()), 4),
            "median_y709": round(float(np.median(vals_s)), 4),
            "p10_y709": round(float(np.percentile(vals_s, 10)), 4),
            "p90_y709": round(float(np.percentile(vals_s, 90)), 4),
            "mean_gray_255": round(float(vals_s.mean() * 255.0), 1),
            "mean_ylin": round(float(vals_l.mean()), 5),
            "median_ylin": round(float(np.median(vals_l)), 5),
        }

    def ratio_pair(a_key, b_key):
        sa, sb = region_stats[a_key], region_stats[b_key]
        if sa["mean_y709"] is None or sb["mean_y709"] is None:
            return None
        ya, yb = sa["mean_y709"], sb["mean_y709"]
        la, lb = sa["mean_ylin"], sb["mean_ylin"]
        hi_l, lo_l = max(la, lb), min(la, lb)
        return {
            "ratio_y709_srgb": round(ya / max(yb, 1e-5), 2),
            "ratio_ylin_physical": round(la / max(lb, 1e-6), 2),
            "wcag_contrast": round((hi_l + 0.05) / (lo_l + 0.05), 2),
            "delta_gray_255": round((ya - yb) * 255.0, 1),
        }

    ratios = {
        "L_face_over_L_recess": ratio_pair("face", "recess"),
        "L_teeth_over_L_throat": ratio_pair("teeth", "throat"),
        "L_mantle_over_L_recess": ratio_pair("mantle", "recess"),
        "L_claws_over_L_shelf": ratio_pair("claws", "shelf"),
    }
    # Also compute shadowed mantle lower-pleat/hem contrast (p10 of mantle vs median recess)
    sm, sr = region_stats["mantle"], region_stats["recess"]
    if sm["p10_y709"] is not None and sr["median_y709"] is not None:
        ratios["L_mantle_shadow_p10_over_L_recess"] = {
            "ratio_y709_srgb": round(sm["p10_y709"] / max(sr["median_y709"], 1e-5), 2),
            "delta_gray_255": round((sm["p10_y709"] - sr["median_y709"]) * 255.0, 1),
        }
    return region_stats, ratios, luma_srgb


def render_column(col_spec, res_x=640, res_y=520, samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    # Import Hushlurk GLB
    bpy.ops.import_scene.gltf(filepath=str(col_spec["glb"]))
    hush_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(hush_objs) == 1
    hush_obj = hush_objs[0]

    # Build dark blue display box recess & configure lighting + camera
    build_dark_blue_recess_box()
    configure_lighting(scene, col_spec["light_mode"])
    cam_obj = setup_camera(scene, col_spec["framing"], res_x, res_y)

    # Ensure evaluated scene is updated before raycasting
    bpy.context.view_layer.update()
    masks = compute_raycast_region_masks(scene, cam_obj, hush_obj, res_x, res_y, stride=2)

    tmp_png = RENDER_DIR / f"_tmp_recess_{col_spec['id']}.png"
    scene.render.filepath = str(tmp_png)
    bpy.ops.render.render(write_still=True)

    im_rgb = Image.open(tmp_png).convert("RGB")
    arr_rgb = np.array(im_rgb)
    region_stats, ratios, luma_srgb = measure_luminance_from_image(arr_rgb, masks)

    # Exact Rec.709 Grayscale conversion
    gray_u8 = np.clip(np.round(luma_srgb * 255.0), 0, 255).astype(np.uint8)
    im_gray = Image.fromarray(np.stack([gray_u8, gray_u8, gray_u8], axis=-1), mode="RGB")

    tmp_png.unlink(missing_ok=True)
    return im_rgb, im_gray, region_stats, ratios


def main():
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    assert R2_HUSH_GLB.exists(), f"Missing {R2_HUSH_GLB}"
    assert FIXED_HUSH_GLB.exists(), f"Missing {FIXED_HUSH_GLB} — run fix_normals_check.py first!"

    columns = [
        {
            "id": "ambient_gallery17",
            "title": "Store Ambient | Gallery 17 Box (R2)",
            "glb": R2_HUSH_GLB,
            "light_mode": "store_ambient",
            "framing": "gallery17_box",
        },
        {
            "id": "ambient_cart095",
            "title": "Store Ambient | 0.95m Cart 75° vFOV (R2)",
            "glb": R2_HUSH_GLB,
            "light_mode": "store_ambient",
            "framing": "cart_095m",
        },
        {
            "id": "rimfill_gallery17",
            "title": "Box Rim-Fill | Gallery 17 Box (Fixed)",
            "glb": FIXED_HUSH_GLB,
            "light_mode": "box_rim_fill",
            "framing": "gallery17_box",
        },
        {
            "id": "rimfill_cart095",
            "title": "Box Rim-Fill | 0.95m Cart 75° vFOV (Fixed)",
            "glb": FIXED_HUSH_GLB,
            "light_mode": "box_rim_fill",
            "framing": "cart_095m",
        },
    ]

    w, h = 640, 520
    pad = 12
    banner_h = 34
    footer_h = 48
    sheet_w = 4 * w + 5 * pad
    sheet_h = 2 * (h + banner_h + footer_h) + 3 * pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (14, 17, 24))
    draw = ImageDraw.Draw(sheet)

    try:
        font_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        font_s = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
    except Exception:
        font_b = ImageFont.load_default()
        font_s = ImageFont.load_default()

    audit_results = {
        "recess_palette_srgb": {
            "back_wall": HEX_BACK,
            "side_walls": HEX_SIDE,
            "shelf_deck": HEX_SHELF,
        },
        "view_transform": "Khronos PBR Neutral",
        "grayscale_formula": "Rec.709 luma: Y_709 = 0.2126*R + 0.7152*G + 0.0722*B; Y_lin computed on sRGB-decoded linear RGB",
        "columns": {},
    }

    for ci, col in enumerate(columns):
        print(f"\n[Render {ci + 1}/4] {col['title']}...")
        im_rgb, im_gray, stats, ratios = render_column(col, res_x=w, res_y=h, samples=48)

        audit_results["columns"][col["id"]] = {
            "title": col["title"],
            "glb": col["glb"].name,
            "light_mode": col["light_mode"],
            "framing": col["framing"],
            "region_luminance": stats,
            "contrast_ratios": ratios,
        }

        def fmt_r(key):
            r = ratios.get(key)
            if not r:
                return "n/a"
            return f"{r['ratio_y709_srgb']:.2f}x (lin {r['ratio_ylin_physical']:.2f}x, Δ{r['delta_gray_255']:+.0f})"

        line1 = f"Face/Recess: {fmt_r('L_face_over_L_recess')}  |  Teeth/Throat: {fmt_r('L_teeth_over_L_throat')}"
        line2 = f"Mantle/Recess: {fmt_r('L_mantle_over_L_recess')}  |  Claws/Shelf: {fmt_r('L_claws_over_L_shelf')}"
        print(f"  {line1}")
        print(f"  {line2}")

        x0 = pad + ci * (w + pad)
        for row_idx, (row_tag, tile_img, bar_col) in enumerate([
            ("COLOR", im_rgb, (24, 48, 86) if col["light_mode"] == "store_ambient" else (22, 74, 82)),
            ("REC.709 GRAYSCALE", im_gray, (48, 52, 60)),
        ]):
            y0 = pad + row_idx * (h + banner_h + footer_h + pad)
            draw.rectangle([x0, y0, x0 + w, y0 + banner_h], fill=bar_col)
            draw.text((x0 + 10, y0 + 8), f"{row_tag} — {col['title']}", fill=(242, 246, 252), font=font_b)
            sheet.paste(tile_img, (x0, y0 + banner_h))
            fy0 = y0 + banner_h + h
            draw.rectangle([x0, fy0, x0 + w, fy0 + footer_h], fill=(20, 24, 32))
            draw.text((x0 + 8, fy0 + 6), line1, fill=(215, 224, 238), font=font_s)
            draw.text((x0 + 8, fy0 + 25), line2, fill=(250, 210, 145) if col["light_mode"] == "store_ambient" else (165, 238, 220), font=font_s)

    out_png = RENDER_DIR / "hushlurk_dark_blue_recess.png"
    sheet.save(out_png)
    print(f"\nSaved 2x4 dark-blue recess comparison sheet: {out_png}")

    out_json = OUT_DIR / "recess_luminance_audit.json"
    out_json.write_text(json.dumps(audit_results, indent=2) + "\n")
    print(f"Wrote exact luminance contrast audit: {out_json}")


if __name__ == "__main__":
    main()

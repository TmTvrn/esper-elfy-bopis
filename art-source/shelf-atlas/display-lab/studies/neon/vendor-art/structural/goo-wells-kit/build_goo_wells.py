#!/usr/bin/env python3
"""
Blender 5.3 headless structural mockup builder for:
Sludge Wink — Goo Kit with Separated Wet & Dry Wells.

Builds real-world millimeter geometry (1 mm = 0.001 m, glTF standard):
  - Outer Display Collar / Angled-Window Sleeve (142 x 80 x 54 mm)
    + Double-Ply Contoured Ooze-Drip Header Crown (z = 54..104 mm)
  - Inner Twin-Well Moisture-Barrier Insert Tray (140 x 78 x 54 mm)
    with 10 mm Rigid Double-Wall Divider (2 x 1.5 mm walls + 7 mm air gap)
  - Left Wet Well: Ø64 mm translucent PP cup (Ø58 x 42 mm inner = 110.9 mL),
    electric-lime ooze fill, Ø52/Ø64 snap-lock lid (z=49..54 mm),
    and 3D-wrapped 32x96 mm Lime Sludge Wink tear seal (16.8 mm perf @ z=49 mm)
  - Right Dry Well: 52 x 64 x 54 mm moisture-barrier chamber (48 x 60 x 42 mm inner = 121 mL),
    mix-in crunch beads peek window, hinged berry-pink fold-back pour-spout lid (z=49..54 mm),
    and 3D-wrapped 32x96 mm Pink Sludge Wink tear seal (16.8 mm perf @ z=49 mm)

Outputs (inside script directory):
  - goo-wells-kit.glb           (assembled kit, packed textures, meters scale)
  - goo-wells-3d-preview.png    (1600 x 1200 multi-angle studio + exploded render)
"""

import math
import os
import random
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector, Euler
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(__file__).resolve().parent
SCRATCH_DIR = Path("/home/antigravity/.gemini/jetski/brain/2d61894f24ac76d5a7b4727c49cb7888/scratch")

MM = 0.001  # 1 mm in meters


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(hex_str, alpha=1.0):
    hex_str = hex_str.lstrip("#")
    r = srgb_to_linear(int(hex_str[0:2], 16) / 255.0)
    g = srgb_to_linear(int(hex_str[2:4], 16) / 255.0)
    b = srgb_to_linear(int(hex_str[4:6], 16) / 255.0)
    return (r, g, b, alpha)


def make_pbr_mat(name, color_hex, roughness=0.45, metallic=0.0, transmission=0.0, ior=1.45, alpha=1.0, coat=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_rgba(color_hex, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = ior
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
    if coat > 0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.12
    return mat


def make_image_mat(name, img_path: Path, roughness=0.35, use_alpha=False, coat=0.15):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    if coat > 0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.15

    tex_node = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(str(img_path), check_existing=True)
    img.colorspace_settings.name = "sRGB"
    img.pack()
    tex_node.image = img
    tex_node.extension = "CLIP"

    nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    if use_alpha:
        nt.links.new(tex_node.outputs["Alpha"], bsdf.inputs["Alpha"])
        mat.blend_method = "CLIP" if hasattr(mat, "blend_method") else "HASHED"
    return mat


def create_box(name, cx, cy, cz, sx, sy, sz, mat, parent=None):
    """Create a box in millimeter coordinates (center cx,cy,cz; size sx,sy,sz)."""
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx * MM
        v.co.y *= sy * MM
        v.co.z *= sz * MM
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = (cx * MM, cy * MM, cz * MM)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def create_extruded_poly(name, pts_2d, plane, depth_min, depth_max, mat, uv_bounds=None, parent=None):
    """
    Create an extruded polygon mesh in mm.
    plane: 'XZ' (pts are (x,z), extruded along Y from depth_min to depth_max)
           'YZ' (pts are (y,z), extruded along X from depth_min to depth_max)
    uv_bounds: optional (u_min, u_max, v_min, v_max) in mm for front-facing UV projection!
    """
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    n = len(pts_2d)

    def to_vec(a, b, d):
        if plane == "XZ":
            return Vector((a * MM, d * MM, b * MM))
        elif plane == "YZ":
            return Vector((d * MM, a * MM, b * MM))
        else:
            return Vector((a * MM, b * MM, d * MM))

    v_front = [bm.verts.new(to_vec(p[0], p[1], depth_min)) for p in pts_2d]
    v_back = [bm.verts.new(to_vec(p[0], p[1], depth_max)) for p in pts_2d]

    # Front face (facing -Y when plane=='XZ')
    f_front = bm.faces.new(v_front)
    # Back face (reversed winding)
    f_back = bm.faces.new(list(reversed(v_back)))
    # Side quads
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([v_front[j], v_front[i], v_back[i], v_back[j]])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    if uv_bounds is not None:
        uv_layer = bm.loops.layers.uv.new("UVMap")
        u0, u1, v0, v1 = uv_bounds
        for f in bm.faces:
            for loop in f.loops:
                co = loop.vert.co
                if plane == "XZ":
                    u = (co.x / MM - u0) / (u1 - u0)
                    v = (co.z / MM - v0) / (v1 - v0)
                elif plane == "YZ":
                    u = (co.y / MM - u0) / (u1 - u0)
                    v = (co.z / MM - v0) / (v1 - v0)
                else:
                    u = (co.x / MM - u0) / (u1 - u0)
                    v = (co.y / MM - v0) / (v1 - v0)
                loop[uv_layer].uv = (u, v)

    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def sample_cubic_bezier(p0, p1, p2, p3, steps=10):
    pts = []
    for i in range(1, steps + 1):
        t = i / steps
        mt = 1.0 - t
        x = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def crown_outline_xz_mm():
    """
    Exact symmetric fold-matched ooze-drip Header Crown polygon in (X, Z) mm.
    X spans -71 .. +71 mm (142 mm wide), Z spans 54 .. 104 mm (50 mm tall).
    Matches CROWN_PATH_LOCAL in goo-wells-dieline.svg & goo-wells-elevations.svg 1:1!
    """
    def conv(lx, ly):
        return (lx - 71.0, 104.0 - ly)

    pts = [conv(0, 50), conv(0, 18)]
    pts += sample_cubic_bezier(conv(0, 18), conv(3, 10), conv(12, 7), conv(21, 10), 10)
    pts += sample_cubic_bezier(conv(21, 10), conv(29, 13), conv(33, 1), conv(42, 0), 10)
    pts.append(conv(100, 0))
    pts += sample_cubic_bezier(conv(100, 0), conv(109, 1), conv(113, 13), conv(121, 10), 10)
    pts += sample_cubic_bezier(conv(121, 10), conv(130, 7), conv(139, 10), conv(142, 18), 10)
    pts.append(conv(142, 50))
    return pts


def create_cylinder(name, cx, cy, z0, z1, radius, mat, segs=64, hollow_inner_r=None, parent=None):
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    h = (z1 - z0) * MM
    zc = 0.5 * (z0 + z1) * MM

    if hollow_inner_r is None:
        bmesh.ops.create_cone(
            bm, cap_ends=True, cap_tris=False, segments=segs,
            radius1=radius * MM, radius2=radius * MM, depth=h
        )
    else:
        # Hollow cup (outer cylinder + inner cavity wall + closed bottom thickness 3mm)
        r_out = radius * MM
        r_in = hollow_inner_r * MM
        z_bot = -h / 2.0
        z_top = h / 2.0
        z_floor = z_bot + 3.0 * MM

        out_bot = [bm.verts.new((r_out * math.cos(2 * math.pi * i / segs), r_out * math.sin(2 * math.pi * i / segs), z_bot)) for i in range(segs)]
        out_top = [bm.verts.new((r_out * math.cos(2 * math.pi * i / segs), r_out * math.sin(2 * math.pi * i / segs), z_top)) for i in range(segs)]
        in_top = [bm.verts.new((r_in * math.cos(2 * math.pi * i / segs), r_in * math.sin(2 * math.pi * i / segs), z_top)) for i in range(segs)]
        in_floor = [bm.verts.new((r_in * math.cos(2 * math.pi * i / segs), r_in * math.sin(2 * math.pi * i / segs), z_floor)) for i in range(segs)]

        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new([out_bot[i], out_bot[j], out_top[j], out_top[i]])
            bm.faces.new([out_top[i], out_top[j], in_top[j], in_top[i]])
            bm.faces.new([in_top[i], in_top[j], in_floor[j], in_floor[i]])
        bm.faces.new(list(reversed(out_bot)))
        bm.faces.new(in_floor)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    bm.to_mesh(mesh)
    bm.free()
    # Smooth shading on cylinder sides
    for p in mesh.polygons:
        p.use_smooth = True

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (cx * MM, cy * MM, zc)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def create_wrapped_seal_ribbon(name, cx_mm, lid_cy_mm, lid_z_mm, body_front_y_mm, seal_mat, is_cylindrical=False, cyl_r_mm=32.0, parent=None):
    """
    Build a 3D wrapped 32 x 96 mm Sludge Wink tear seal strip!
    Exact arc-length parameterization (s in [0, 96 mm], matching Astra wink-seals.svg y=40..1000):
      - s = 0..16 mm: top half of round Ø32 cap (behind lid center)
      - s = 16 mm: exact center of round cap (placed at lid_cy_mm!)
      - s = 16..42 mm (26.0 mm): forward across top lid deck to front lid edge
      - s = 42..47 mm (5.0 mm): smooth 90-deg curve & drop down lid skirt from z=54 to z=49 mm
      - s = 47.0 mm: EXACT 16.8 mm PERFORATION LINE AT z = 49.0 mm LID-TO-BODY PARTING SEAM!
      - s = 47..96 mm (49.0 mm): straight/curved tail down front face from z=49 to z=0 mm!
    """
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    half_w = 16.0  # 32 mm total seal width
    nx = 16        # subdivisions across width (smooth cylindrical wrap!)

    # Build arc-length stations s (mm) and corresponding (y_center, z) profile
    stations = []
    # Top lid flat run: s = 0 .. 41.0 (from y = lid_cy + 16 down to lid_cy - 25)
    for s in [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 41.0]:
        y = lid_cy_mm + (16.0 - s)
        z = lid_z_mm + 0.35
        stations.append((s, y, z, "top"))

    # Smooth 90° bevel bend over front lid lip (radius ~1.0 mm, s = 41.0 .. 42.6)
    y_edge = lid_cy_mm - 26.0  # front lid rim (-26mm for Wet, -32mm for Dry)
    # Wait: for Wet Well (Ø64 cup, Ø52 lid top deck): lid_cy=0, lid edge is at y=-26, cup wall is at y=-32!
    # Let's wrap smoothly down the lid bevel from y=-26 (z=54) to cup rim y=-32.4 (z=49) -> Wait:
    # Distance from (y=-26, z=54) to (y=-32, z=49) is sqrt(6^2 + 5^2) = 7.8mm; on a vertical lid skirt of Ø52 stepping
    # or Ø64 flat lid with 5mm skirt:
    # If Wet Well cup is Ø64 (R=32) and seal sits slightly proud along the Ø64 cup front wall (y = -32.45 mm),
    # let's check both wells cleanly!
    # For Dry Well: lid_cy = -6.0 mm (center of 52x52 deck y=-32..+20), so lid_cy - 26.0 = -32.0 mm = exact front wall!
    # For Wet Well: Ø64 cup has front tangent at y = -32.0 mm; lid top deck spans y = -26..+26, and lid bevel slopes out to y=-32.4 at z=49.
    # To keep the 3D seal hugging the outer cup wall cleanly without floating or clipping:
    y_front = body_front_y_mm - 0.45

    # Interpolate cleanly along the actual 3D profile from top deck (y = y_front + 1.5, z = lid_z + 0.35)
    # around the corner down to (y = y_front, z = 49.0) at s = 47.0, then down to z = 1.0 at s = 96.0!
    stations = []
    # Top deck: s = 0 .. 42.0 -> maps y from (lid_cy + 16) to (y_front + 1.2)
    top_y_start = lid_cy_mm + 16.0
    top_y_end = y_front + 1.4
    n_top = 14
    for i in range(n_top + 1):
        t = i / n_top
        s = t * 42.0
        y = top_y_start + t * (top_y_end - top_y_start)
        z = lid_z_mm + 0.35
        stations.append((s, y, z, "top"))

    # Lid skirt bend & drop: s = 42.0 .. 47.0 -> curves down to (y_front, z = 49.0 mm EXACT!)
    n_bend = 6
    for i in range(1, n_bend + 1):
        t = i / n_bend
        s = 42.0 + t * 5.0
        ang = t * (math.pi / 2.0)
        y = top_y_end - 1.4 * math.sin(ang)
        z = (lid_z_mm + 0.35) - (lid_z_mm + 0.35 - 49.0) * (1.0 - math.cos(ang))
        stations.append((s, y, z, "skirt"))

    # Front vertical tail below parting line: s = 47.0 .. 96.0 -> z = 49.0 down to 0.8 mm
    n_tail = 14
    for i in range(1, n_tail + 1):
        t = i / n_tail
        s = 47.0 + t * 49.0
        y = y_front
        z = 49.0 - t * 48.2
        stations.append((s, y, z, "tail"))

    grid = []
    for (s, y_c, z_c, zone) in stations:
        row = []
        v_coord = 1.0 - (s / 96.0)  # SVG top (s=0) = V=1, bottom (s=96) = V=0
        for ix in range(nx + 1):
            u_coord = ix / nx
            dx = (u_coord - 0.5) * 2.0 * half_w  # -16 .. +16 mm
            if is_cylindrical and zone in ("skirt", "tail"):
                # Wrap smoothly around the cylindrical Ø64 cup front wall!
                r_wrap = cyl_r_mm + 0.55
                theta = dx / r_wrap  # radians around front (-Y) axis
                px = cx_mm + r_wrap * math.sin(theta)
                py = 0.0 - r_wrap * math.cos(theta)
                if zone == "skirt":
                    # Smooth blend from flat top to cylindrical wall
                    blend = (s - 42.0) / 5.0
                    py = (1.0 - blend) * y_c + blend * py
                    px = (1.0 - blend) * (cx_mm + dx) + blend * px
            else:
                px = cx_mm + dx
                py = y_c
            vert = bm.verts.new((px * MM, py * MM, z_c * MM))
            row.append((vert, u_coord, v_coord))
        grid.append(row)

    for r in range(len(grid) - 1):
        for c in range(nx):
            v00, u00, w00 = grid[r][c]
            v01, u01, w01 = grid[r][c + 1]
            v11, u11, w11 = grid[r + 1][c + 1]
            v10, u10, w10 = grid[r + 1][c]
            f = bm.faces.new([v00, v10, v11, v01])
            f.smooth = True
            uvs = [(u00, w00), (u10, w10), (u11, w11), (u01, w01)]
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(seal_mat)
    if parent:
        obj.parent = parent
    return obj


def build_kit_assembly():
    """Construct the complete Goo Kit assembly in real millimeters (meters in Blender)."""
    # Materials
    m_plum = make_pbr_mat("Mat_Plum_SBS", "#2b113f", roughness=0.38, coat=0.18)
    m_plum_dark = make_pbr_mat("Mat_Plum_Dark", "#1d0b29", roughness=0.42)
    m_tray_pe = make_pbr_mat("Mat_Tray_PE", "#3b1b59", roughness=0.40)
    m_barrier_air = make_pbr_mat("Mat_Barrier_Channel", "#00aeef", roughness=0.30, coat=0.2)
    m_lime_lid = make_pbr_mat("Mat_Lime_Lid", "#c7f81a", roughness=0.26, coat=0.4)
    m_ooze_core = make_pbr_mat("Mat_Wet_Ooze", "#b6fb06", roughness=0.14, coat=0.85)
    m_cup_pp = make_pbr_mat("Mat_Clear_PP_Cup", "#f0ffe0", roughness=0.12, transmission=0.72, ior=1.49, alpha=0.38)
    m_dry_body = make_pbr_mat("Mat_Dry_Body_Ivory", "#f5e6d8", roughness=0.52)
    m_dry_inner = make_pbr_mat("Mat_Dry_Inner_Plum", "#2e1042", roughness=0.50)
    m_pink_lid = make_pbr_mat("Mat_Pink_Lid", "#f53b9f", roughness=0.34, coat=0.25)
    m_spout_tab = make_pbr_mat("Mat_Spout_Flap", "#ff87cb", roughness=0.34, coat=0.20)
    m_lavender = make_pbr_mat("Mat_Lavender", "#b87cff", roughness=0.38)
    m_foil = make_pbr_mat("Mat_Foil_Liner", "#d8d0e2", roughness=0.24, metallic=0.82)

    # Textured UV materials from Chrome-rendered SVGs
    m_crown_front = make_image_mat("Mat_Crown_Front", SCRATCH_DIR / "tex_crown_front.png", roughness=0.42, coat=0.10)
    m_collar_front = make_image_mat("Mat_Collar_Front", SCRATCH_DIR / "tex_collar_front.png", roughness=0.44, coat=0.08)
    m_seal_lime = make_image_mat("Mat_Seal_Lime", SCRATCH_DIR / "tex_seal_lime.png", roughness=0.36, use_alpha=True, coat=0.15)
    m_seal_pink = make_image_mat("Mat_Seal_Pink", SCRATCH_DIR / "tex_seal_pink.png", roughness=0.36, use_alpha=True, coat=0.15)

    # Bead materials for dry well
    bead_mats = [
        make_pbr_mat("Mat_Bead_Pink", "#ff62ba", roughness=0.22, coat=0.5),
        make_pbr_mat("Mat_Bead_Lime", "#c7f81a", roughness=0.22, coat=0.5),
        make_pbr_mat("Mat_Bead_Lav", "#ce9dff", roughness=0.22, coat=0.5),
        make_pbr_mat("Mat_Bead_Ivory", "#fff3cc", roughness=0.25, coat=0.4),
    ]

    # Root empties for clean hierarchy + easy exploded view animation
    root = bpy.data.objects.new("SludgeWink_GooWells_Kit", None)
    bpy.context.collection.objects.link(root)

    grp_collar = bpy.data.objects.new("Outer_Display_Collar", None)
    grp_collar.parent = root
    bpy.context.collection.objects.link(grp_collar)

    grp_tray = bpy.data.objects.new("Inner_Barrier_Tray_Divider", None)
    grp_tray.parent = root
    bpy.context.collection.objects.link(grp_tray)

    grp_wet = bpy.data.objects.new("Wet_Well_Assembly", None)
    grp_wet.parent = root
    bpy.context.collection.objects.link(grp_wet)

    grp_dry = bpy.data.objects.new("Dry_Well_Assembly", None)
    grp_dry.parent = root
    bpy.context.collection.objects.link(grp_dry)

    # =========================================================================
    # 1. OUTER DISPLAY COLLAR (142 x 80 x 54 mm) + OOZE HEADER CROWN (z=54..104)
    # =========================================================================
    # Floor (142 x 80 x 1.2 mm)
    create_box("Collar_Floor", 0, 0, 0.6, 142, 80, 1.2, m_plum_dark, parent=grp_collar)
    # Back lower wall (142 x 1.4 x 54 mm at y=+39.3)
    create_box("Collar_Back_Wall", 0, 39.3, 27, 142, 1.4, 54, m_plum, parent=grp_collar)

    # Left & Right Side Walls with exact 45° angled front-top window reveal & rear header brace!
    # In YZ plane (y = -40 front .. +40 back, z = 0 .. 90):
    side_pts_yz = [
        (-40, 0), (40, 0),
        (40, 90),   # rear header support brace peak
        (10, 54),   # brace slope down to top of collar
        (0, 54),    # flat collar top shoulder
        (-30, 24),  # 45-deg angled showcase window reveal!
        (-40, 24),  # 24 mm front apron height
    ]
    create_extruded_poly("Collar_Left_Side", side_pts_yz, "YZ", -71.0, -69.8, m_plum, parent=grp_collar)
    create_extruded_poly("Collar_Right_Side", side_pts_yz, "YZ", 69.8, 71.0, m_plum, parent=grp_collar)

    # Accent lime/pink trim strips along left/right angled side bevels
    bevel_trim_yz = [(-40, 22), (-30, 22), (0, 52), (0, 54), (-30, 24), (-40, 24)]
    create_extruded_poly("Collar_Left_LimeTrim", bevel_trim_yz, "YZ", -71.2, -70.9, m_lime_lid, parent=grp_collar)
    create_extruded_poly("Collar_Right_PinkTrim", bevel_trim_yz, "YZ", 70.9, 71.2, m_pink_lid, parent=grp_collar)

    # Front Collar Apron (24 mm high) + 10 mm Center Rigid Divider Pillar (X=+1..+11 mm, Z=0..54 mm)
    front_collar_xz = [
        (-71, 0), (71, 0), (71, 54), (63, 54), (63, 24),
        (11, 24), (11, 54), (1, 54), (1, 24),
        (-63, 24), (-63, 54), (-71, 54)
    ]
    # Note: make side corners follow the 24mm apron seamlessly (matching Part A dieline!):
    front_collar_xz = [
        (-71, 0), (71, 0), (71, 24),
        (11, 24), (11, 54), (1, 54), (1, 24),
        (-71, 24)
    ]
    create_extruded_poly(
        "Collar_Front_Panel", front_collar_xz, "XZ", -40.0, -38.8, m_collar_front,
        uv_bounds=(-71.0, 71.0, 0.0, 54.0), parent=grp_collar
    )
    # Center Divider Top Lock Tab (folds 12 mm back onto inner tray's 10 mm divider wall!)
    create_box("Collar_Divider_LockTab", 6.0, -33.0, 54.4, 10.0, 12.0, 1.0, m_plum, parent=grp_collar)

    # Contoured Double-Ply Ooze Header Crown (X=-71..+71, Z=54..104, Y=+38.5..+40.0)
    crown_pts = crown_outline_xz_mm()
    # Backing body (solid lime-edged plum thickness)
    create_extruded_poly(
        "Header_Crown_Ooze", crown_pts, "XZ", 38.4, 40.0, m_crown_front,
        uv_bounds=(-71.0, 71.0, 54.0, 104.0), parent=grp_collar
    )

    # =========================================================================
    # 2. INNER TWIN-WELL MOISTURE-BARRIER INSERT TRAY (140 x 78 x 54 mm)
    # =========================================================================
    # Base moisture floor pad (139 x 77 x 3.2 mm at Z=1.2..4.4)
    create_box("Tray_Base_Floor", 0, 0, 2.8, 139, 77, 3.2, m_tray_pe, parent=grp_tray)
    # Rear & Side tray retention walls
    create_box("Tray_Back_Wall", 0, 36.5, 26.5, 139, 4.0, 48.0, m_tray_pe, parent=grp_tray)
    create_box("Tray_Left_Rim", -66.5, 0, 26.5, 6.0, 76, 48.0, m_tray_pe, parent=grp_tray)
    create_box("Tray_Right_Rim", 66.5, 0, 26.5, 6.0, 76, 48.0, m_tray_pe, parent=grp_tray)

    # PROMINENT 10 mm RIGID DOUBLE-WALL MOISTURE DIVIDER (X = +1..+11 mm, Y = -35..+35, Z = 4..53.5)
    # Left 1.5 mm PE-coated barrier wall (X = +1.0..+2.5)
    create_box("Divider_Left_PE_Wall", 1.75, 0, 28.5, 1.5, 72, 49.0, m_tray_pe, parent=grp_tray)
    # Center 7.0 mm Sealed Air-Gap Moisture Isolation Channel (rendered in crisp cyan-blue indicator core!)
    create_box("Divider_AirGap_Channel", 6.0, 0, 27.5, 6.8, 70, 46.5, m_barrier_air, parent=grp_tray)
    # Right 1.5 mm PE-coated barrier wall (X = +9.5..+11.0)
    create_box("Divider_Right_PE_Wall", 10.25, 0, 28.5, 1.5, 72, 49.0, m_tray_pe, parent=grp_tray)
    # Top moisture bridge deck capping the 10 mm divider (Z = 52.5..54.0)
    create_box("Divider_Top_Bridge", 6.0, 0, 53.2, 10.0, 74, 1.6, m_plum_dark, parent=grp_tray)

    # =========================================================================
    # 3. LEFT WET WELL ASSEMBLY (X = -31 mm, Y = 0, Ø64 mm outer x 54 mm tall)
    # =========================================================================
    wet_cx = -31.0
    # Translucent PP leak-resistant cup (Ø64 outer, Ø58 inner, Z=4.4..49.0)
    create_cylinder("Wet_Well_Cup_PP", wet_cx, 0, 4.4, 49.0, 32.0, m_cup_pp, segs=64, hollow_inner_r=29.0, parent=grp_wet)
    # Electric-lime glowing ooze inside (Ø57.4, Z=7.6..44.0)
    create_cylinder("Wet_Well_Ooze_Fill", wet_cx, 0, 7.6, 44.5, 28.6, m_ooze_core, segs=48, parent=grp_wet)
    # Snap-lock Lid Flange Skirt (Ø64.4, Z=49.0..53.2) + Recessed Ø52 Top Seal Deck (Z=53.0..54.0)
    create_cylinder("Wet_Well_Lid_Skirt", wet_cx, 0, 49.0, 53.2, 32.2, m_lime_lid, segs=64, parent=grp_wet)
    create_cylinder("Wet_Well_Lid_Deck", wet_cx, 0, 53.0, 54.0, 26.0, m_lime_lid, segs=64, parent=grp_wet)
    # Subtle dark gasket seam ring at z=49mm parting line
    create_cylinder("Wet_Well_Parting_Seam", wet_cx, 0, 48.7, 49.3, 32.3, m_plum_dark, segs=64, parent=grp_wet)

    # 3D WRAPPED 32 x 96 mm LIME SLUDGE WINK TEAR SEAL (16.8 mm perf @ z=49.0 mm!)
    create_wrapped_seal_ribbon(
        "Wet_Well_Tear_Seal_Lime",
        cx_mm=wet_cx, lid_cy_mm=0.0, lid_z_mm=54.0, body_front_y_mm=-32.0,
        seal_mat=m_seal_lime, is_cylindrical=True, cyl_r_mm=32.0, parent=grp_wet
    )

    # =========================================================================
    # 4. RIGHT DRY WELL ASSEMBLY (X = +37 mm, Y = 0, 52 x 64 x 54 mm)
    # =========================================================================
    dry_cx = 37.0
    # Outer ivory moisture-barrier compartment body (52 x 64 x 44.6 mm, Z=4.4..49.0)
    # Built as frame + recessed front bead-peek showcase bay so mix-in beads visibly pop!
    create_box("Dry_Well_Body_Main", dry_cx, 3.0, 26.7, 51.6, 58.0, 44.6, m_dry_body, parent=grp_dry)
    # Left/right/bottom ivory front frame around bead showcase recess
    create_box("Dry_Well_Front_Left", dry_cx - 23.0, -29.0, 26.7, 5.6, 6.0, 44.6, m_dry_body, parent=grp_dry)
    create_box("Dry_Well_Front_Right", dry_cx + 23.0, -29.0, 26.7, 5.6, 6.0, 44.6, m_dry_body, parent=grp_dry)
    create_box("Dry_Well_Front_Bot", dry_cx, -29.0, 10.0, 46.0, 6.0, 11.2, m_dry_body, parent=grp_dry)
    create_box("Dry_Well_Front_Top", dry_cx, -29.0, 47.0, 46.0, 6.0, 4.0, m_dry_body, parent=grp_dry)
    # Metallic PE/Foil moisture-barrier inner chamber backplate visible behind beads
    create_box("Dry_Well_Foil_Liner", dry_cx, -26.2, 29.0, 44.0, 1.0, 32.0, m_foil, parent=grp_dry)
    create_box("Dry_Well_Dark_Bay", dry_cx, -26.8, 29.0, 43.0, 0.8, 30.0, m_dry_inner, parent=grp_dry)

    # Colorful 3D Mix-In Crunch Beads inside the Dry Well showcase window!
    rng = random.Random(42)
    bead_positions = [
        (-16, 39), (-11, 35), (-17, 30), (-12, 26), (-16, 22), (-7, 40),
        (16, 39), (12, 34), (17, 29), (13, 25), (17, 21), (8, 38),
        (-14, 42), (14, 42), (-9, 24), (10, 23), (-18, 35), (18, 34),
    ]
    for idx, (bx_off, bz) in enumerate(bead_positions):
        r_bead = rng.uniform(1.8, 2.5)
        mesh = bpy.data.meshes.new(f"Dry_Bead_{idx}_mesh")
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=r_bead * MM)
        bm.to_mesh(mesh)
        bm.free()
        for p in mesh.polygons:
            p.use_smooth = True
        b_obj = bpy.data.objects.new(f"Dry_Bead_{idx}", mesh)
        b_obj.location = ((dry_cx + bx_off) * MM, (-28.8 + rng.uniform(-0.8, 0.8)) * MM, bz * MM)
        b_obj.data.materials.append(bead_mats[idx % len(bead_mats)])
        b_obj.parent = grp_dry
        bpy.context.collection.objects.link(b_obj)

    # Hinged Berry-Pink Pour-Spout Lid (52 x 64 x 5 mm, Z=49.0..54.0)
    # Rear 12 mm hinge shoulder (Y = +20..+32 mm)
    create_box("Dry_Well_Lid_Hinge", dry_cx, 26.0, 51.5, 52.0, 12.0, 5.0, m_lavender, parent=grp_dry)
    # Main 52 x 52 mm Lid Seal Deck (Y = -32..+20 mm, center Y = -6.0 mm!)
    create_box("Dry_Well_Lid_Main", dry_cx, -6.0, 51.5, 52.0, 52.0, 5.0, m_pink_lid, parent=grp_dry)
    # Embossed Triangular Fold-Back Pouring Spout Flap on Right-Front corner (28 x 28 mm!)
    spout_pts_xy = [(dry_cx - 2.0, -32.0), (dry_cx + 26.0, -32.0), (dry_cx + 26.0, -4.0)]
    create_extruded_poly("Dry_Well_Pour_Spout_Flap", spout_pts_xy, "XY", 53.7, 54.6, m_spout_tab, parent=grp_dry)
    # Dark parting seam band at z=49mm
    create_box("Dry_Well_Parting_Seam", dry_cx, 0, 49.0, 52.2, 64.2, 0.6, m_plum_dark, parent=grp_dry)

    # 3D WRAPPED 32 x 96 mm PINK SLUDGE WINK TEAR SEAL (centered on 52x52 deck at Y=-6 mm, 16.8 mm perf @ z=49.0 mm!)
    create_wrapped_seal_ribbon(
        "Dry_Well_Tear_Seal_Pink",
        cx_mm=dry_cx, lid_cy_mm=-6.0, lid_z_mm=54.0, body_front_y_mm=-32.0,
        seal_mat=m_seal_pink, is_cylindrical=False, parent=grp_dry
    )

    return root, grp_collar, grp_tray, grp_wet, grp_dry


def export_glb(glb_path: Path):
    """Export the clean product hierarchy to binary glTF (.glb) with embedded textures."""
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_yup=True,
        export_apply=True,
    )


def setup_studio_and_render(grp_collar, grp_tray, grp_wet, grp_dry, preview_out: Path):
    """Set up Cycles studio lighting and render a 4-panel multi-angle + shelf-lip + exploded preview PNG."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 800
    scene.render.resolution_y = 600
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Punchy"
    scene.view_settings.exposure = -0.25

    # Clean soft studio world
    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = hex_rgba("#ebe6f2", 1.0)
    bg.inputs["Strength"].default_value = 0.42

    # Seamless studio floor plane (soft lavender-grey for crisp contrast with ivory dry well)
    bpy.ops.mesh.primitive_plane_add(size=1.8, location=(0, 0, -0.0004))
    floor = bpy.context.active_object
    floor.name = "Studio_Floor"
    floor.data.materials.append(make_pbr_mat("Mat_Studio_Floor", "#ded8e8", roughness=0.78))

    # Balanced three-point studio area lights (zero blown highlights)
    def add_area_light(name, loc, rot_deg, energy, size, color_hex="#ffffff"):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = hex_rgba(color_hex)[:3]
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = loc
        lobj.rotation_euler = Euler([math.radians(a) for a in rot_deg], "XYZ")
        bpy.context.collection.objects.link(lobj)
        return lobj

    add_area_light("Key_Light", (-0.32, -0.44, 0.45), (52, 0, -38), 9.5, 0.35, "#fffdf9")
    add_area_light("Fill_Light", (0.38, -0.32, 0.30), (60, 0, 48), 4.2, 0.45, "#f3f0ff")
    add_area_light("Rim_Light", (0.05, 0.40, 0.36), (-50, 0, 180), 5.5, 0.40, "#ffffff")

    # Camera helper
    cam_data = bpy.data.cameras.new("StudioCam")
    cam_data.lens = 55.0
    cam_obj = bpy.data.objects.new("StudioCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def point_camera(loc_mm, target_mm, lens=55.0):
        cam_data.lens = lens
        cam_obj.location = Vector(loc_mm) * MM
        direction = (Vector(target_mm) * MM) - cam_obj.location
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # Translucent 28 mm Shelf-Lip Guide Rail (visible ONLY in Panel 3!)
    m_shelf_lip = make_pbr_mat("Mat_Shelf_Lip_Guide", "#e53935", roughness=0.25, alpha=0.45)
    shelf_lip = create_box("Shelf_Lip_28mm_Guide", 0, -47.0, 14.0, 240.0, 3.0, 28.0, m_shelf_lip)
    shelf_lip.hide_render = True

    renders = []

    # PANEL 1: Hero 3/4 View
    p1 = SCRATCH_DIR / "render_p1_hero.png"
    point_camera((-135, -245, 165), (0, 2, 46), lens=54.0)
    scene.render.filepath = str(p1)
    bpy.ops.render.render(write_still=True)
    renders.append((p1, "1. HERO 3/4 VIEW · WET & DRY WELLS"))

    # PANEL 2: Top-Down Overhead Plan (showing 32x96mm seals, 10mm divider & pour spout)
    p2 = SCRATCH_DIR / "render_p2_top.png"
    point_camera((24, -155, 255), (2, -2, 34), lens=50.0)
    scene.render.filepath = str(p2)
    bpy.ops.render.render(write_still=True)
    renders.append((p2, "2. OVERHEAD VIEW · 32×96 mm SEALS & 10 mm WALL"))

    # PANEL 3: Eye-Level Shared Shelf View WITH 28 mm Shelf-Lip Clearance Guide
    p3 = SCRATCH_DIR / "render_p3_shelf.png"
    shelf_lip.hide_render = False
    point_camera((0, -285, 68), (0, 0, 52), lens=58.0)
    scene.render.filepath = str(p3)
    bpy.ops.render.render(write_still=True)
    shelf_lip.hide_render = True
    renders.append((p3, "3. SHARED-SHELF VIEW · 28 mm LIP CLEARANCE"))

    # PANEL 4: Exploded Structural View (Collar, 10 mm Double-Wall Divider Tray, Wet Cup, Dry Chamber)
    p4 = SCRATCH_DIR / "render_p4_exploded.png"
    grp_collar.location = (0, 0, 0)
    grp_tray.location = (0, -0.020, 0.048)
    grp_wet.location = (-0.024, -0.036, 0.104)
    grp_dry.location = (0.024, -0.036, 0.104)
    point_camera((-180, -370, 245), (0, -14, 74), lens=46.0)
    scene.render.filepath = str(p4)
    bpy.ops.render.render(write_still=True)
    renders.append((p4, "4. EXPLODED VIEW · MOISTURE BARRIER & WELLS"))

    # Composite 2x2 studio sheet (1600 x 1200 px) with clean labels
    sheet = Image.new("RGB", (1600, 1200), (244, 241, 248))
    draw = ImageDraw.Draw(sheet)
    try:
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 20)
        font_badge = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 17)
    except Exception:
        font_title = ImageFont.load_default()
        font_badge = ImageFont.load_default()

    coords = [(0, 0), (800, 0), (0, 600), (800, 600)]
    for (img_path, label), (ox, oy) in zip(renders, coords):
        im = Image.open(img_path).convert("RGB")
        sheet.paste(im, (ox, oy))
        # Subtle label pill top-left of each quadrant
        pill_w = len(label) * 10 + 28
        draw.rounded_rectangle([ox + 16, oy + 16, ox + 16 + pill_w, oy + 46], radius=6, fill=(35, 15, 46))
        draw.text((ox + 28, oy + 22), label, fill=(236, 255, 50), font=font_badge)

    # Crisp 2px grid divider lines
    draw.line([(800, 0), (800, 1200)], fill=(49, 17, 63), width=3)
    draw.line([(0, 600), (1600, 600)], fill=(49, 17, 63), width=3)

    # Bottom footer strip
    draw.rectangle([0, 1166, 1600, 1200], fill=(35, 15, 46))
    draw.text(
        (22, 1173),
        "SLUDGE WINK · GOO KIT (WET & DRY WELLS) · 3D STRUCTURAL MOCKUP · 142×80×104 mm · WET Ø64×42 mm + 10 mm BARRIER + DRY 52×64×42 mm",
        fill=(255, 184, 225), font=font_title
    )

    sheet.save(preview_out, format="PNG", optimize=True)


def main():
    clear_scene()
    root, grp_collar, grp_tray, grp_wet, grp_dry = build_kit_assembly()

    glb_path = OUT_DIR / "goo-wells-kit.glb"
    print(f"Exporting GLB: {glb_path}")
    export_glb(glb_path)

    preview_path = OUT_DIR / "goo-wells-3d-preview.png"
    print(f"Rendering 4-angle studio preview: {preview_path}")
    setup_studio_and_render(grp_collar, grp_tray, grp_wet, grp_dry, preview_path)

    print("3D build complete!")
    print(f"  GLB:     {glb_path.name} ({glb_path.stat().st_size:,} bytes)")
    print(f"  Preview: {preview_path.name} ({preview_path.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()

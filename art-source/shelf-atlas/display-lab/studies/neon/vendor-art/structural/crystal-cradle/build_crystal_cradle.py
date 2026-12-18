#!/usr/bin/env python3
"""
Build the folded 3D structural mockup for the Calyx Orbit Crystal Cradle packaging
in headless Blender 5.3, export `crystal-cradle.glb`, and render a 4-angle studio
inspection sheet (`crystal-cradle-3d-preview.png`) proving light pass-through,
internal V-cradle suspension, and 35 mm retail shelf-lip clearance.

Run with:
  /home/antigravity/.neon-tools/.venv/bin/python build_crystal_cradle.py
"""

import math
import os
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(__file__).resolve().parent
GLB_PATH = OUT_DIR / "crystal-cradle.glb"
PREVIEW_PATH = OUT_DIR / "crystal-cradle-3d-preview.png"
FRONT_TEX_PATH = OUT_DIR / "crystal-cradle-front.webp"

# Real-world dimensions in meters (1 mm = 0.001 m)
MM = 0.001
W = 116.0 * MM
D = 116.0 * MM
H = 156.0 * MM
T = 0.45 * MM          # 300 gsm ivory folding board caliper (0.45 mm)
T_VIS = 0.70 * MM      # Slightly reinforced visual edge thickness for crisp 3D rendering

WIN_W = 80.0 * MM
WIN_H = 94.0 * MM
WIN_X0 = 18.0 * MM
WIN_BOT = 38.0 * MM    # +3 mm above 35 mm shelf lip
WIN_TOP = 24.0 * MM
WIN_C = 10.0 * MM

SKY_S = 76.0 * MM
SKY_M = 20.0 * MM
SKY_C = 10.0 * MM

CRADLE_W = 76.0 * MM
CRADLE_FLOOR = 14.0 * MM
CRADLE_RISER = 58.0 * MM
CRADLE_SEAT_Z = 40.0 * MM
CRADLE_NOTCH_W = 44.0 * MM
CRADLE_NOTCH_D = 22.0 * MM

TAG_HOLE_R = 1.8 * MM  # 3.6 mm diameter
TAG_HOLE_DROP = 6.5 * MM
SLOT_W = 16.0 * MM
SLOT_H = 3.0 * MM
SLOT_DROP = 14.5 * MM


def srgb_to_linear(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))

    def c(v: float) -> float:
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return (c(r), c(g), c(b), 1.0)


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(
    name: str,
    hex_color: str,
    roughness: float = 0.68,
    metallic: float = 0.0,
    transmission: float = 0.0,
    ior: float = 1.45,
    coat: float = 0.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_to_linear(hex_color)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = ior
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission_hex and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = srgb_to_linear(emission_hex)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def make_front_artwork_material(name: str, img_path: Path):
    """Textured Principled BSDF mapping crystal-cradle-front.webp cleanly onto the Front face."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = 0.72
    bsdf.inputs["Metallic"].default_value = 0.0

    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(str(img_path))
    img.pack()
    tex.image = img
    tex.extension = "EXTEND"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def create_holed_panel_mesh(
    name: str,
    outer_pts_2d: list[tuple[float, float]],
    hole_pts_2d: list[tuple[float, float]] | None,
    thickness: float,
    plane: str,
    offset: float,
    mat_outer,
    mat_inner=None,
    uv_bounds: tuple[float, float, float, float] | None = None,
    bevel_edge: bool = False,
):
    """
    Build a clean, watertight 3D panel with an optional chamfered polygonal hole.
    Plane conventions:
      - 'XZ_FRONT': 2D (u, v) -> 3D (u, offset, v), extrudes +Y (inward)
      - 'XZ_REAR':  2D (u, v) -> 3D (u, offset, v), extrudes -Y (inward)
      - 'XY_TOP':   2D (u, v) -> 3D (u, v, offset), extrudes -Z (inward)
      - 'XY_BOT':   2D (u, v) -> 3D (u, v, offset), extrudes +Z (inward)
      - 'YZ_LEFT':  2D (u, v) -> 3D (offset, u, v), extrudes +X (inward)
      - 'YZ_RIGHT': 2D (u, v) -> 3D (offset, u, v), extrudes -X (inward)
    """
    def to_3d(u: float, v: float, d: float) -> Vector:
        if plane == "XZ_FRONT":
            return Vector((u, offset + d, v))
        if plane == "XZ_REAR":
            return Vector((u, offset - d, v))
        if plane == "XY_TOP":
            return Vector((u, v, offset - d))
        if plane == "XY_BOT":
            return Vector((u, v, offset + d))
        if plane == "YZ_LEFT":
            return Vector((offset + d, u, v))
        if plane == "YZ_RIGHT":
            return Vector((offset - d, u, v))
        raise ValueError(plane)

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    if hole_pts_2d is None:
        # Simple solid rectangle / polygon
        f_verts = [bm.verts.new(to_3d(u, v, 0.0)) for (u, v) in outer_pts_2d]
        b_verts = [bm.verts.new(to_3d(u, v, thickness)) for (u, v) in outer_pts_2d]
        bm.verts.ensure_lookup_table()
        bm.faces.new(f_verts)
        bm.faces.new(list(reversed(b_verts)))
        n = len(outer_pts_2d)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new([f_verts[i], f_verts[j], b_verts[j], b_verts[i]])
    else:
        # Build clean quad strip ring between outer 4-corner (subdivided to 8-pt matching) and 8-pt chamfered hole
        # outer_pts_2d MUST have same length (8) as hole_pts_2d in matching angular order!
        assert len(outer_pts_2d) == len(hole_pts_2d)
        n = len(outer_pts_2d)
        fo = [bm.verts.new(to_3d(u, v, 0.0)) for (u, v) in outer_pts_2d]
        fi = [bm.verts.new(to_3d(u, v, 0.0)) for (u, v) in hole_pts_2d]
        bo = [bm.verts.new(to_3d(u, v, thickness)) for (u, v) in outer_pts_2d]
        bi = [bm.verts.new(to_3d(u, v, thickness)) for (u, v) in hole_pts_2d]
        bm.verts.ensure_lookup_table()

        for i in range(n):
            j = (i + 1) % n
            # Outer surface quad
            f1 = bm.faces.new([fo[i], fo[j], fi[j], fi[i]])
            f1.material_index = 0
            # Inner surface quad
            f2 = bm.faces.new([bi[i], bi[j], bo[j], bo[i]])
            f2.material_index = 1 if mat_inner else 0
            # Outer perimeter edge
            f3 = bm.faces.new([fo[i], bo[i], bo[j], fo[j]])
            f3.material_index = 1 if mat_inner else 0
            # Inner aperture edge (light-through bevel wall!)
            f4 = bm.faces.new([fi[i], fi[j], bi[j], bi[i]])
            f4.material_index = 1 if mat_inner else 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Assign planar UVs if requested (used for Front artwork texture)
    if uv_bounds is not None:
        u0, u1, v0, v1 = uv_bounds
        for face in bm.faces:
            for loop in face.loops:
                co = loop.vert.co
                if plane in ("XZ_FRONT", "XZ_REAR"):
                    pu = (co.x - u0) / (u1 - u0)
                    pv = (co.z - v0) / (v1 - v0)
                elif plane in ("XY_TOP", "XY_BOT"):
                    pu = (co.x - u0) / (u1 - u0)
                    pv = (co.y - v0) / (v1 - v0)
                else:
                    pu = (co.y - u0) / (u1 - u0)
                    pv = (co.z - v0) / (v1 - v0)
                loop[uv_layer].uv = (pu, pv)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_outer)
    if mat_inner:
        obj.data.materials.append(mat_inner)
    return obj


def chamfer_ring_2d(
    u_min: float, u_max: float, v_min: float, v_max: float,
    h_u0: float, h_u1: float, h_v0: float, h_v1: float, c: float
):
    """Return matching 8-point outer and 8-point chamfered-hole 2D loops for distortion-free topology."""
    hole = [
        (h_u0 + c, h_v0),
        (h_u1 - c, h_v0),
        (h_u1, h_v0 + c),
        (h_u1, h_v1 - c),
        (h_u1 - c, h_v1),
        (h_u0 + c, h_v1),
        (h_u0, h_v1 - c),
        (h_u0, h_v0 + c),
    ]
    outer = [
        (u_min, v_min),
        (u_max, v_min),
        (u_max, h_v0 + c),
        (u_max, h_v1 - c),
        (u_max, v_max),
        (u_min, v_max),
        (u_min, h_v1 - c),
        (u_min, h_v0 + c),
    ]
    return outer, hole


def build_copper_frame_strip(name: str, pts_2d: list[tuple[float, float]], width: float, depth: float, plane: str, offset: float, mat):
    """Build a crisp raised copper hairline bezel around a chamfered aperture."""
    # Compute inward normal offset for closed 2D loop
    n = len(pts_2d)
    cx = sum(p[0] for p in pts_2d) / n
    cy = sum(p[1] for p in pts_2d) / n

    def scale_pt(p, delta):
        vx, vy = p[0] - cx, p[1] - cy
        ln = math.hypot(vx, vy) or 1.0
        return (p[0] + vx / ln * delta, p[1] + vy / ln * delta)

    outer = [scale_pt(p, width) for p in pts_2d]
    inner = list(pts_2d)
    return create_holed_panel_mesh(name, outer, inner, depth, plane, offset, mat)


def build_v_cradle_wing(name: str, side: int, mat_ivory, mat_copper):
    """
    Build one folded internal V-cradle suspension wing (side = -1 for Left, +1 for Right).
    Exact 3-segment fold geometry matching crystal-cradle-dieline.svg:
      1. Floor anchor:   x = side*58 -> side*44 at z = 0.8 mm
      2. Vertical riser: x = side*44, z = 0.8 mm -> 58.0 mm (hidden 4 mm behind 18 mm pillars)
      3. Angled V-ramp:  from (side*44, z=58) down to (x=0, z=40) with 44x22 mm half-aperture cutout!
    """
    y0 = -CRADLE_W / 2.0
    y1 = +CRADLE_W / 2.0
    x_wall = side * (W / 2.0 - T_VIS)
    x_riser = side * (W / 2.0 - CRADLE_FLOOR)  # ±44 mm
    z_floor = T_VIS + 0.0002
    z_top = CRADLE_RISER                       # 58 mm
    z_mid = CRADLE_SEAT_Z                      # 40 mm

    bm = bmesh.new()

    def add_thick_quad(p0, p1, p2, p3, thick=T_VIS):
        nrm = (p1 - p0).cross(p3 - p0).normalized()
        if nrm.length < 1e-6:
            return
        off = nrm * (thick * 0.5)
        a = [bm.verts.new(p + off) for p in (p0, p1, p2, p3)]
        b = [bm.verts.new(p - off) for p in (p0, p1, p2, p3)]
        bm.faces.new(a)
        bm.faces.new(list(reversed(b)))
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new([a[i], a[j], b[j], b[i]])

    # Segment 1: Floor anchor
    add_thick_quad(
        Vector((x_wall, y0, z_floor)),
        Vector((x_riser, y0, z_floor)),
        Vector((x_riser, y1, z_floor)),
        Vector((x_wall, y1, z_floor)),
    )
    # Segment 2: Vertical hidden riser wall
    add_thick_quad(
        Vector((x_riser, y0, z_floor)),
        Vector((x_riser, y0, z_top)),
        Vector((x_riser, y1, z_top)),
        Vector((x_riser, y1, z_floor)),
    )

    # Segment 3: Angled V-cradle ramp with contoured central crystal-seat half-aperture!
    # Ramp parameter s in [0, 1]: s=0 at riser (x_riser, z_top), s=1 at center lock (0, z_mid)
    def ramp_pt(s: float, y: float) -> Vector:
        rx = x_riser * (1.0 - s)
        rz = z_top + (z_mid - z_top) * s
        return Vector((rx, y, rz))

    # Central notch runs from s = 0.52 (22 mm back from center along 47.5 mm ramp) to s = 1.0,
    # width y in [-22 mm, +22 mm] with 6 mm corner chamfers
    yn = CRADLE_NOTCH_W / 2.0   # 22 mm
    s_cut = 1.0 - (CRADLE_NOTCH_D / 47.5)  # ~0.537
    s_ch = s_cut + 0.14
    yn_in = yn - 6.0 * MM       # 16 mm

    # Upper unbroken band of ramp (s: 0 -> s_cut, full y0 -> y1)
    add_thick_quad(ramp_pt(0.0, y0), ramp_pt(s_cut, y0), ramp_pt(s_cut, y1), ramp_pt(0.0, y1))
    # Front bridge (y0 -> -yn, s: s_cut -> 1.0)
    add_thick_quad(ramp_pt(s_cut, y0), ramp_pt(1.0, y0), ramp_pt(1.0, -yn), ramp_pt(s_cut, -yn))
    # Rear bridge (+yn -> y1, s: s_cut -> 1.0)
    add_thick_quad(ramp_pt(s_cut, yn), ramp_pt(1.0, yn), ramp_pt(1.0, y1), ramp_pt(s_cut, y1))
    # Two chamfered shoulder wedges framing the octagonal seat opening
    add_thick_quad(ramp_pt(s_cut, -yn), ramp_pt(s_ch, -yn), ramp_pt(s_cut, -yn_in), ramp_pt(s_cut, -yn_in * 0.999))
    add_thick_quad(ramp_pt(s_cut, yn_in), ramp_pt(s_ch, yn), ramp_pt(s_cut, yn), ramp_pt(s_cut, yn_in * 1.001))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_ivory)

    # Copper accent edge bar right along the crystal seat rim!
    bm_c = bmesh.new()
    p_a = ramp_pt(s_cut - 0.04, -yn_in) + Vector((0, 0, 0.0005))
    p_b = ramp_pt(s_cut - 0.04, +yn_in) + Vector((0, 0, 0.0005))
    p_c = ramp_pt(s_cut + 0.02, +yn_in) + Vector((0, 0, 0.0005))
    p_d = ramp_pt(s_cut + 0.02, -yn_in) + Vector((0, 0, 0.0005))
    va = [bm_c.verts.new(p) for p in (p_a, p_b, p_c, p_d)]
    vb = [bm_c.verts.new(p + Vector((0, 0, 0.0006))) for p in (p_a, p_b, p_c, p_d)]
    bm_c.faces.new(va)
    bm_c.faces.new(list(reversed(vb)))
    for i in range(4):
        j = (i + 1) % 4
        bm_c.faces.new([va[i], va[j], vb[j], vb[i]])
    bmesh.ops.recalc_face_normals(bm_c, faces=bm_c.faces)
    m_c = bpy.data.meshes.new(f"{name}_CopperTrim")
    bm_c.to_mesh(m_c)
    bm_c.free()
    o_c = bpy.data.objects.new(f"{name}_CopperTrim", m_c)
    bpy.context.collection.objects.link(o_c)
    o_c.data.materials.append(mat_copper)
    return obj, o_c


def build_faceted_crystal(mat_crystal, mat_copper):
    """
    Build a clean architectural faceted crystal display object (54 mm dia x 82 mm tall)
    suspended in the V-cradle from z = 42 mm to z = 124 mm (center z = 83 mm),
    accented with a slender tilted copper orbital rail evoking Calyx Orbit.
    """
    z_bot = 42.0 * MM
    z_top = 124.0 * MM
    z_mid = 83.0 * MM
    z_lo_ring = 58.0 * MM
    z_eq = 79.0 * MM
    z_hi_ring = 104.0 * MM

    r_lo = 17.0 * MM
    r_eq = 26.5 * MM
    r_hi = 22.0 * MM

    bm = bmesh.new()
    v_bot = bm.verts.new(Vector((0.0, 0.0, z_bot)))
    v_top = bm.verts.new(Vector((0.0, 0.0, z_top)))

    n = 8
    ring_lo = []
    ring_eq = []
    ring_hi = []
    for i in range(n):
        a0 = math.radians(i * (360.0 / n) + 22.5)
        a1 = math.radians(i * (360.0 / n))
        ring_lo.append(bm.verts.new(Vector((r_lo * math.cos(a0), r_lo * math.sin(a0), z_lo_ring))))
        ring_eq.append(bm.verts.new(Vector((r_eq * math.cos(a1), r_eq * math.sin(a1), z_eq))))
        ring_hi.append(bm.verts.new(Vector((r_hi * math.cos(a0), r_hi * math.sin(a0), z_hi_ring))))

    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([v_bot, ring_lo[j], ring_lo[i]])
        bm.faces.new([ring_lo[i], ring_lo[j], ring_eq[j]])
        bm.faces.new([ring_lo[i], ring_eq[j], ring_eq[i]])
        bm.faces.new([ring_eq[i], ring_eq[j], ring_hi[i]])
        bm.faces.new([ring_eq[j], ring_hi[j], ring_hi[i]])
        bm.faces.new([ring_hi[i], ring_hi[j], v_top])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("FacetedCrystal")
    bm.to_mesh(mesh)
    bm.free()

    # Keep sharp crisp crystal facets (flat shaded)
    for poly in mesh.polygons:
        poly.use_smooth = False

    crys = bpy.data.objects.new("FacetedCrystal", mesh)
    bpy.context.collection.objects.link(crys)
    crys.data.materials.append(mat_crystal)

    # Delicate tilted copper elliptical orbital ring & captive satellite bead (Calyx Orbit signature!)
    bpy.ops.mesh.primitive_torus_add(
        major_segments=64,
        minor_segments=16,
        major_radius=31.0 * MM,
        minor_radius=0.85 * MM,
        location=(0.0, 0.0, z_mid),
    )
    ring = bpy.context.active_object
    ring.name = "CalyxOrbitRail"
    ring.scale = (1.0, 0.88, 1.0)
    ring.rotation_euler = (math.radians(22.0), math.radians(-18.0), math.radians(15.0))
    ring.data.materials.append(mat_copper)

    # Captive luminous bead on the orbital rail
    bead_local = Vector((31.0 * MM * math.cos(math.radians(38)), 27.3 * MM * math.sin(math.radians(38)), 0.0))
    rot_m = ring.rotation_euler.to_matrix()
    bead_world = Vector((0.0, 0.0, z_mid)) + (rot_m @ bead_local)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=2.6 * MM, location=bead_world)
    bead = bpy.context.active_object
    bead.name = "OrbitSatelliteBead"
    bead.data.materials.append(mat_copper)

    return crys, ring, bead


def build_side_orbit_emblem(name: str, side_x: float, outward_sgn: int, mat_copper):
    """Exact flat-in-YZ-plane copper orbital ring, tilted ellipse, and 6 resonator pips flush on side wall."""
    objs = []
    zc = 94.0 * MM
    x0 = side_x
    x1 = side_x + outward_sgn * 0.22 * MM

    def add_flat_ellipse(obj_name: str, rx: float, ry: float, tilt_deg: float, stroke_w: float, segs: int = 64):
        bm = bmesh.new()
        tilt = math.radians(tilt_deg)
        ct, st = math.cos(tilt), math.sin(tilt)
        hw = stroke_w * 0.5
        inner_f, outer_f, inner_b, outer_b = [], [], [], []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            ca, sa = math.cos(a), math.sin(a)
            # Point on ellipse + outward normal
            ey, ez = rx * ca, ry * sa
            ny, nz = ca / rx, sa / ry
            nlen = math.hypot(ny, nz) or 1.0
            ny, nz = ny / nlen, nz / nlen
            for arr_f, arr_b, d in ((inner_f, inner_b, -hw), (outer_f, outer_b, +hw)):
                py = (ey + ny * d) * ct - (ez + nz * d) * st
                pz = zc + (ey + ny * d) * st + (ez + nz * d) * ct
                arr_f.append(bm.verts.new(Vector((x1, py, pz))))
                arr_b.append(bm.verts.new(Vector((x0, py, pz))))
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new([inner_f[i], outer_f[i], outer_f[j], inner_f[j]])
            bm.faces.new([outer_b[i], inner_b[i], inner_b[j], outer_b[j]])
            bm.faces.new([outer_f[i], outer_b[i], outer_b[j], outer_f[j]])
            bm.faces.new([inner_b[i], inner_f[i], inner_f[j], inner_b[j]])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh = bpy.data.meshes.new(obj_name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(obj_name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(mat_copper)
        objs.append(obj)

    # Concentric compass circle + tilted Calyx Orbit elliptical rail
    add_flat_ellipse(f"{name}_Ring", 29.0 * MM, 29.0 * MM, 0.0, 0.9 * MM)
    add_flat_ellipse(f"{name}_Orbit", 37.0 * MM, 14.5 * MM, 22.0, 1.0 * MM)
    add_flat_ellipse(f"{name}_CoreOct", 9.0 * MM, 9.0 * MM, 22.5, 0.85 * MM, segs=8)

    # 6 perimeter resonator dots lying flat on side wall
    for i in range(6):
        ang = math.radians(i * 60.0)
        py = 29.0 * MM * math.cos(ang)
        pz = zc + 29.0 * MM * math.sin(ang)
        r = 1.8 * MM if i % 2 == 0 else 1.15 * MM
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=18,
            radius=r,
            depth=0.28 * MM,
            location=(side_x + outward_sgn * 0.14 * MM, py, pz),
            rotation=(0.0, math.radians(90.0), 0.0),
        )
        dot = bpy.context.active_object
        dot.name = f"{name}_Pip_{i}"
        dot.data.materials.append(mat_copper)
        objs.append(dot)
    return objs


def build_crystal_cradle_assembly():
    """Construct the complete 1:1 folded Crystal Cradle carton + V-cradle + suspended crystal."""
    mat_ivory = make_material("Board_WarmIvory", "#FFF0D6", roughness=0.72)
    mat_ivory_inner = make_material("Board_WarmIvoryInner", "#F5E2C3", roughness=0.78)
    mat_mulberry = make_material("Ink_DeepMulberry", "#3B1828", roughness=0.66)
    mat_copper = make_material("Ink_SolidCopper", "#994525", roughness=0.32, metallic=0.72)
    mat_crystal = make_material(
        "Crystal_TranslucentOpal",
        "#DDF3FF",
        roughness=0.05,
        metallic=0.0,
        transmission=0.92,
        ior=1.54,
        coat=0.4,
    )
    mat_front = make_front_artwork_material("Panel_FrontArt", FRONT_TEX_PATH) if FRONT_TEX_PATH.exists() else mat_ivory

    root = bpy.data.objects.new("CrystalCradleRoot", None)
    bpy.context.collection.objects.link(root)

    # 1. FRONT PANEL (y = -D/2, 80 x 94 mm chamfered portal at z = 38..132 mm)
    fo, fh = chamfer_ring_2d(
        -W / 2, W / 2, 0.0, H,
        -WIN_W / 2, WIN_W / 2, WIN_BOT, H - WIN_TOP, WIN_C,
    )
    front_obj = create_holed_panel_mesh(
        "Panel_Front",
        fo, fh, T_VIS, "XZ_FRONT", -D / 2,
        mat_front, mat_ivory_inner,
        uv_bounds=(-W / 2, W / 2, 0.0, H),
    )
    front_obj.parent = root

    # 2. REAR PANEL (y = +D/2, exact matching 80 x 94 mm chamfered light-through portal)
    ro, rh = chamfer_ring_2d(
        -W / 2, W / 2, 0.0, H,
        -WIN_W / 2, WIN_W / 2, WIN_BOT, H - WIN_TOP, WIN_C,
    )
    rear_obj = create_holed_panel_mesh(
        "Panel_Rear",
        ro, rh, T_VIS, "XZ_REAR", +D / 2,
        mat_ivory, mat_ivory_inner,
    )
    rear_obj.parent = root

    # Rear mulberry plinth strip (z = 0..22 mm)
    rear_plinth = create_holed_panel_mesh(
        "Panel_Rear_Plinth",
        [(-W / 2, 0.0), (W / 2, 0.0), (W / 2, 22.0 * MM), (-W / 2, 22.0 * MM)],
        None, 0.15 * MM, "XZ_REAR", +D / 2 + 0.15 * MM, mat_mulberry,
    )
    rear_plinth.parent = root

    # Rear copper bezel & Duet tag registration eyelet (Ø3.6 mm @ 6.5 mm down) + cord slot surround
    rear_bezel = build_copper_frame_strip(
        "Rear_CopperBezel", rh, 3.2 * MM, 0.25 * MM, "XZ_REAR", +D / 2 + 0.22 * MM, mat_copper
    )
    rear_bezel.parent = root

    # Duet tag 3.6 mm registration ring at z = H - 6.5 mm = 149.5 mm
    bpy.ops.mesh.primitive_torus_add(
        major_segments=28,
        minor_segments=10,
        major_radius=2.3 * MM,
        minor_radius=0.55 * MM,
        location=(0.0, +D / 2 + 0.15 * MM, H - TAG_HOLE_DROP),
        rotation=(math.radians(90.0), 0.0, 0.0),
    )
    tag_eyelet = bpy.context.active_object
    tag_eyelet.name = "Rear_DuetTagEyelet"
    tag_eyelet.data.materials.append(mat_copper)
    tag_eyelet.parent = root

    # Dark punched interior indicator for the 3.6 mm hole & 16x3 mm cord slot (visible on Rear 3/4 view)
    mat_hole_dark = make_material("Hole_DarkRecess", "#1A1216", roughness=0.95)
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24,
        radius=TAG_HOLE_R,
        depth=1.1 * MM,
        location=(0.0, +D / 2 - 0.1 * MM, H - TAG_HOLE_DROP),
        rotation=(math.radians(90.0), 0.0, 0.0),
    )
    tag_hole = bpy.context.active_object
    tag_hole.name = "Rear_DuetTagPunch"
    tag_hole.data.materials.append(mat_hole_dark)
    tag_hole.parent = root

    bpy.ops.mesh.primitive_cube_add(
        size=1.0,
        location=(0.0, +D / 2 - 0.1 * MM, H - SLOT_DROP),
    )
    cord_slot = bpy.context.active_object
    cord_slot.name = "Rear_CordSlot"
    cord_slot.scale = (SLOT_W, 1.1 * MM, SLOT_H)
    cord_slot.data.materials.append(mat_hole_dark)
    cord_slot.parent = root

    # 3. LEFT & RIGHT SIDE PANELS (tucked cleanly between Front/Rear/Top/Base -> ZERO corner Z-fighting!)
    eps = 0.00008
    side_quad = [(-D / 2 + T_VIS + eps, T_VIS), (D / 2 - T_VIS - eps, T_VIS), (D / 2 - T_VIS - eps, H - T_VIS), (-D / 2 + T_VIS + eps, H - T_VIS)]
    plinth_quad = [(-D / 2 + T_VIS + eps, T_VIS), (D / 2 - T_VIS - eps, T_VIS), (D / 2 - T_VIS - eps, 22.0 * MM), (-D / 2 + T_VIS + eps, 22.0 * MM)]
    for side_name, plane, ox, sgn in [
        ("Panel_Left", "YZ_LEFT", -W / 2, -1),
        ("Panel_Right", "YZ_RIGHT", +W / 2, +1),
    ]:
        p_obj = create_holed_panel_mesh(side_name, side_quad, None, T_VIS, plane, ox, mat_ivory, mat_ivory_inner)
        p_obj.parent = root
        pl_obj = create_holed_panel_mesh(
            f"{side_name}_Plinth", plinth_quad, None, 0.12 * MM, plane, ox + sgn * 0.14 * MM, mat_mulberry
        )
        pl_obj.parent = root
        # Thin copper rule above mulberry plinth
        rule_q = [(-D / 2 + T_VIS + eps, 21.8 * MM), (D / 2 - T_VIS - eps, 21.8 * MM), (D / 2 - T_VIS - eps, 22.8 * MM), (-D / 2 + T_VIS + eps, 22.8 * MM)]
        r_obj = create_holed_panel_mesh(
            f"{side_name}_CopperRule", rule_q, None, 0.14 * MM, plane, ox + sgn * 0.16 * MM, mat_copper
        )
        r_obj.parent = root
        for emb in build_side_orbit_emblem(f"{side_name}_Emblem", ox + sgn * 0.05 * MM, sgn, mat_copper):
            emb.parent = root

    # 4. TOP SKYLIGHT LID (sits cleanly at z = H + 0.05 mm above wall tops -> ZERO Z-fighting!)
    to, th = chamfer_ring_2d(
        -W / 2, W / 2, -D / 2, D / 2,
        -SKY_S / 2, SKY_S / 2, -SKY_S / 2, SKY_S / 2, SKY_C,
    )
    top_obj = create_holed_panel_mesh("Panel_TopSkylight", to, th, T_VIS, "XY_TOP", H + 0.05 * MM, mat_ivory, mat_ivory_inner)
    top_obj.parent = root

    top_bezel = build_copper_frame_strip(
        "Top_CopperBezel", th, 3.2 * MM, 0.22 * MM, "XY_TOP", H + 0.28 * MM, mat_copper
    )
    top_bezel.parent = root

    # Tucked 18 mm Top Dust Flaps (2 mm clear outside the 76x76 skylight!)
    for dname, x0, x1 in [
        ("TopDustFlap_Left", -W / 2 + T_VIS + 0.1 * MM, -W / 2 + 18.0 * MM),
        ("TopDustFlap_Right", W / 2 - 18.0 * MM, W / 2 - T_VIS - 0.1 * MM),
    ]:
        dq = [(x0, -D / 2 + 8 * MM), (x1, -D / 2 + 8 * MM), (x1, D / 2 - 8 * MM), (x0, D / 2 - 8 * MM)]
        df = create_holed_panel_mesh(dname, dq, None, T_VIS, "XY_TOP", H - T_VIS - 0.3 * MM, mat_ivory_inner)
        df.parent = root

    # 5. BOTTOM BASE PANEL (z = 0, inset slightly by T_VIS on Front/Rear)
    base_quad = [(-W / 2 + T_VIS, -D / 2 + T_VIS), (W / 2 - T_VIS, -D / 2 + T_VIS), (W / 2 - T_VIS, D / 2 - T_VIS), (-W / 2 + T_VIS, D / 2 - T_VIS)]
    base_obj = create_holed_panel_mesh("Panel_Base", base_quad, None, T_VIS, "XY_BOT", 0.0, mat_mulberry, mat_ivory_inner)
    base_obj.parent = root

    # 6. FOLDED INTERNAL V-CRADLE WINGS (Left & Right interlocking at x = 0, z = 40 mm!)
    for cname, sgn in [("VCradle_Left", -1), ("VCradle_Right", +1)]:
        wing, trim = build_v_cradle_wing(cname, sgn, mat_ivory_inner, mat_copper)
        wing.parent = root
        trim.parent = root

    # 7. SUSPENDED FACETED TRANSLUCENT CRYSTAL + CALYX ORBIT RAIL
    crys, rail, bead = build_faceted_crystal(mat_crystal, mat_copper)
    crys.parent = root
    rail.parent = root
    bead.parent = root

    return root


def export_clean_glb(glb_path: Path) -> None:
    """Export only the packaging + crystal assembly (no studio lights/cameras/props)."""
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=False,
        export_materials="EXPORT",
        export_texcoords=True,
        export_normals=True,
        export_yup=True,
    )
    print(f"Exported clean GLB: {glb_path} ({glb_path.stat().st_size:,} bytes)", flush=True)


def setup_studio_and_render_angles() -> None:
    """Add backlit + overhead skylight retail studio lighting and render 4 inspection angles."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.035
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False

    qw, qh = 760, 540
    scene.render.resolution_x = qw
    scene.render.resolution_y = qh
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Punchy"
    scene.view_settings.exposure = -0.35

    # Warm gallery slate backdrop so warm ivory board and backlit crystal pop cleanly!
    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = srgb_to_linear("#9E958E")
    bg.inputs["Strength"].default_value = 0.42

    # Studio shelf surface (warm architectural stone/sand)
    bpy.ops.mesh.primitive_plane_add(size=2.4, location=(0.0, 0.0, -0.0003))
    floor = bpy.context.active_object
    floor.name = "StudioShelfFloor"
    floor.data.materials.append(make_material("StudioFloor", "#C5BBB0", roughness=0.58))

    # Retail 35 mm front shelf-lip reference rail (toggled ONLY in Front Shelf View!)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -D / 2 - 0.022, 0.0175))
    lip = bpy.context.active_object
    lip.name = "RetailShelfLip35mm"
    lip.scale = (0.48, 0.008, 0.035)  # exact 35 mm tall retail shelf lip!
    mat_lip = make_material("RetailShelfLipMat", "#44373F", roughness=0.42, metallic=0.18)
    lip.data.materials.append(mat_lip)
    lip.hide_render = True

    def add_area_light(name, loc, rot_deg, energy, size, color_hex):
        ldata = bpy.data.lights.new(name=name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = srgb_to_linear(color_hex)[:3]
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = loc
        lobj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        return lobj

    # 1. Overhead Skylight Key (pours directly down through the 76x76 mm skylight into crystal!)
    add_area_light("OverheadSkylightKey", (0.02, -0.03, 0.56), (6, 3, 0), 18.0, 0.20, "#FFF4DF")
    # 2. Warm Backlight Rim (shines straight through the 80x94 mm Rear Portal -> Crystal -> Front!)
    add_area_light("BacklightThroughPortal", (0.0, 0.44, 0.13), (-78, 0, 180), 26.0, 0.22, "#FFEBD0")
    # 3. Soft Front-Left Studio Fill (preserves crisp warm ivory, copper, and mulberry saturation)
    add_area_light("FrontLeftFill", (-0.42, -0.44, 0.24), (62, 0, -45), 6.5, 0.36, "#FFFDF9")
    # 4. Cool Right Rim Fill (gives crystal facets cool/warm contrast)
    add_area_light("CoolRightRim", (0.42, -0.22, 0.22), (65, 0, 60), 5.0, 0.28, "#CFE8FF")

    # Camera with track-to target (45 mm lens generously frames entire 156 mm tall carton!)
    target = bpy.data.objects.new("CamTarget", None)
    bpy.context.collection.objects.link(target)
    target.location = (0.0, 0.0, 0.078)

    cam_data = bpy.data.cameras.new("StudioCam")
    cam_data.lens = 45.0
    cam = bpy.data.objects.new("StudioCam", cam_data)
    bpy.context.collection.objects.link(cam)
    track = cam.constraints.new(type="TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"
    scene.camera = cam

    views = [
        (
            "01_front_3q",
            "1. FRONT 3/4 HERO · 3-SIDED LIGHT PASS-THROUGH",
            (0.28, -0.40, 0.20),
            (0.0, 0.0, 0.078),
            False,
        ),
        (
            "02_shelf_lip",
            "2. RETAIL SHELF VIEW · CLEARS 35 MM SHELF LIP (+3 MM)",
            (0.0, -0.46, 0.105),
            (0.0, 0.0, 0.076),
            True,
        ),
        (
            "03_skylight_top",
            "3. HIGH SKYLIGHT VIEW · 76 × 76 MM APERTURE & V-CRADLE",
            (-0.22, -0.28, 0.38),
            (0.0, 0.0, 0.076),
            False,
        ),
        (
            "04_rear_3q",
            "4. REAR 3/4 VIEW · ALIGNED REAR PORTAL & DUET TAG PUNCH",
            (-0.29, 0.40, 0.20),
            (0.0, 0.0, 0.078),
            False,
        ),
    ]

    tmp_dir = Path("/home/antigravity/.gemini/jetski/brain/8de06c921086d65b649a665607c11f6a/scratch")
    tmp_dir.mkdir(parents=True, exist_ok=True)
    rendered_panels = []

    for slug, caption, cam_loc, tgt_loc, show_lip in views:
        lip.hide_render = not show_lip
        cam.location = cam_loc
        target.location = tgt_loc
        out_png = tmp_dir / f"cradle_3d_{slug}.png"
        scene.render.filepath = str(out_png)
        bpy.ops.render.render(write_still=True)
        print(f"Rendered {slug} -> {out_png}", flush=True)
        rendered_panels.append((out_png, caption))

    # Composite crisp 2x2 studio contact sheet with clean architectural labels
    hdr_h = 68
    sheet = Image.new("RGB", (qw * 2, qh * 2 + hdr_h), (247, 243, 237))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, qw * 2, hdr_h], fill=(59, 24, 40))  # Deep mulberry header
    try:
        font_hdr = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
        font_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
        font_cap = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    except Exception:
        font_hdr = font_sub = font_cap = ImageFont.load_default()

    draw.text(
        (26, 22),
        "CALYX ORBIT · CRYSTAL CRADLE · 3D MOCKUP (116 × 116 × 156 MM)",
        fill=(255, 240, 214),
        font=font_hdr,
    )
    draw.text(
        (qw * 2 - 26, 25),
        "300 GSM IVORY · 3-SIDED LIGHT APERTURE · V-CRADLE",
        fill=(242, 216, 179),
        font=font_sub,
        anchor="ra",
    )

    positions = [(0, hdr_h), (qw, hdr_h), (0, hdr_h + qh), (qw, hdr_h + qh)]
    for (img_path, caption), (px, py) in zip(rendered_panels, positions):
        panel = Image.open(img_path).convert("RGB")
        sheet.paste(panel, (px, py))
        draw.rectangle([px + 14, py + qh - 44, px + qw - 14, py + qh - 10], fill=(35, 27, 32))
        draw.text((px + 26, py + qh - 36), caption, fill=(255, 240, 214), font=font_cap)

    draw.line([(qw, hdr_h), (qw, hdr_h + qh * 2)], fill=(153, 69, 37), width=3)
    draw.line([(0, hdr_h + qh), (qw * 2, hdr_h + qh)], fill=(153, 69, 37), width=3)

    sheet.save(PREVIEW_PATH, format="PNG", optimize=True)
    print(f"Wrote 4-angle 3D preview: {PREVIEW_PATH} ({sheet.size[0]}x{sheet.size[1]})", flush=True)


def main() -> None:
    reset_scene()
    build_crystal_cradle_assembly()
    export_clean_glb(GLB_PATH)
    setup_studio_and_render_angles()


if __name__ == "__main__":
    main()

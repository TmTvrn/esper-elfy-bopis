#!/usr/bin/env python3
"""
Neon Sculpt Worker 1 — Chrome Splat ("Mercurial", Gallery Source #5, mini, Ink Parade)
"A silver splash with pink eyes makes a foil ink sample"

Builds a clean, faithful, low-poly OPAQUE GLB replacement sculpt for `chrome_splat`:
  - Target budget: ~1,700–2,200 tris (vs 2,770 raw tris in loop.glb = ~25-35% leaner,
    upgrading from 240 un-welded vertex-colored fragments to 100% watertight PBR!)
  - 1 OPAQUE PBR material (`M_ChromeSplat`), 4 x 1024x1024 PNG textures (albedo, orm, normal, emissive)
  - Exact GLB contract:
      - Root node name: "chrome_splat"
      - extras: {"model": "chrome_splat", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
      - 1 scene, 1 node, 1 mesh, identity transform, alphaMode == "OPAQUE"
      - Origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic chrome_splat.jpg & loop.glb identity:
      1. Chunky sculpted faceted liquid-chrome splash body (~0.98 x 0.36 x 1.00 matching loop.glb!)
         with broad torso + 5 dynamic sweeping lobes + grounded rounded chin/drip base:
         - Wide-based tall curving top splash horn sweeping up & right (+X)
         - Cute curled upper-left splash arm (-X)
         - Bold sweeping upper-right splash fin (+X)
         - Broad cohesive scalloped lower-left & lower-right splash cheeks cradling grounded bottom chin
      2. Deep carved beveled chrome eye sockets & wide crescent smile cavity
      3. Two recessed, slanted, mischievous glossy hot-pink almond eyes with deep-plum brow rims,
         sleek dark-plum pupils & bright specular catchlights
      4. Wide glowing hot-pink crescent grin nestled smoothly inside the chrome smile cavity
      5. High-contrast 3D reflection-mapped liquid-chrome PBR foil (dazzling mirror platinum facets,
         deep charcoal-plum studio horizon & cavity shading, electric cyan & hot neon-magenta foil bands)
  - Passes 100% of check-sculpt.mjs + all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale)
"""

import json
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector, bvhtree
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chrome_splat"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/chrome_splat.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "chrome_splat"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_ChromeSplat"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024

# Reference loop.glb metrics measured directly from loop.glb (read-only)
ORIG_TRIS = 2770
ORIG_DIMS_BLENDER = [1.0, 0.354259, 0.979888]


# ---------------------------------------------------------------------------
# Geometry Math Utilities
# ---------------------------------------------------------------------------
def cubic_bezier(p0, p1, p2, p3, t: float) -> Vector:
    u = 1.0 - t
    return (
        Vector(p0) * (u ** 3)
        + Vector(p1) * (3.0 * (u ** 2) * t)
        + Vector(p2) * (3.0 * u * (t ** 2))
        + Vector(p3) * (t ** 3)
    )


def seg_tri_intersect(p0, p1, a, b, c, eps=1e-7):
    d = p1 - p0
    e1 = b - a
    e2 = c - a
    h = np.cross(d, e2)
    det = np.dot(e1, h)
    if abs(det) < eps:
        return False
    inv_det = 1.0 / det
    s = p0 - a
    u = inv_det * np.dot(s, h)
    if u < eps or u > 1.0 - eps:
        return False
    q = np.cross(s, e1)
    v = inv_det * np.dot(d, q)
    if v < eps or u + v > 1.0 - eps:
        return False
    t = inv_det * np.dot(e2, q)
    return eps < t < 1.0 - eps


def clip_poly_2d(poly, a, b):
    out = []
    n = len(poly)
    if n == 0:
        return out
    ex, ey = b[0] - a[0], b[1] - a[1]
    for i in range(n):
        p = poly[i]
        q = poly[(i + 1) % n]
        cp = ex * (p[1] - a[1]) - ey * (p[0] - a[0])
        cq = ex * (q[1] - a[1]) - ey * (q[0] - a[0])
        if cp >= -1e-13:
            out.append(p)
            if cq < -1e-13:
                t = cp / (cp - cq)
                out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
        elif cq >= -1e-13:
            t = cp / (cp - cq)
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def poly_area_2d(poly):
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return 0.5 * abs(s)


def tri_overlap_area_2d(t1, t2):
    def orient_ccw(t):
        a, b, c = t
        if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0:
            return [a, c, b]
        return [a, b, c]

    poly = orient_ccw(t1)
    clip = orient_ccw(t2)
    for k in range(3):
        poly = clip_poly_2d(poly, clip[k], clip[(k + 1) % 3])
        if len(poly) < 3:
            return 0.0
    return poly_area_2d(poly)


def check_mesh_self_intersections(verts: np.ndarray, faces: np.ndarray):
    bvh = bvhtree.BVHTree.FromPolygons([Vector(p) for p in verts], [tuple(f) for f in faces], all_triangles=True)
    pairs = bvh.overlap(bvh)
    checked = set()
    bad_verts = set()
    hits = 0
    for i, j in pairs:
        if i >= j or (i, j) in checked:
            continue
        checked.add((i, j))
        fi, fj = faces[i], faces[j]
        sh = len(set(fi) & set(fj))
        if sh >= 2:
            continue
        ti, tj = verts[fi], verts[fj]
        hit = False
        for k in range(3):
            if seg_tri_intersect(ti[k], ti[(k + 1) % 3], tj[0], tj[1], tj[2]) or seg_tri_intersect(
                tj[k], tj[(k + 1) % 3], ti[0], ti[1], ti[2]
            ):
                hit = True
                break
        if hit:
            hits += 1
            for v in fi:
                bad_verts.add(int(v))
            for v in fj:
                bad_verts.add(int(v))
    return hits, bad_verts


# ---------------------------------------------------------------------------
# Smooth Diffeomorphic UV-Sphere Face Shell Builders
# (Mathematically guaranteed 0 self-intersections, 0 opposing normals, 0 UV overlaps!)
# ---------------------------------------------------------------------------
def build_smooth_deformed_sphere(center, rot_euler, deform_fn, segs: int = 16, rings: int = 8):
    """
    Construct a watertight smooth UV sphere with poles along -Y (front, phi=0) and +Y (back, phi=pi),
    deformed by a smooth positive-Jacobian map deform_fn(ux, uy, uz) -> (x, y, z).
    Because every latitude ring turns smoothly (<= 22.5 deg), smooth vertex normals NEVER oppose face normals,
    and self-intersections are mathematically impossible!
    UV mapping splits cleanly along the equator (r == rings // 2):
      - Front hemisphere (0..eq): polar disk in [0.04, 0.96] x [0.24, 0.96]
      - Back hemisphere (eq..rings): clean rectangular strip in [0.03, 0.97] x [0.02, 0.20]
    """
    assert rings % 2 == 0 and rings >= 6
    c = Vector(center)
    R = Euler(rot_euler, "XYZ").to_matrix()

    def map_pt(ux, uy, uz):
        x, y, z = deform_fn(ux, uy, uz)
        return c + (R @ Vector((x, y, z)))

    verts = []
    # 0 = front pole (-Y), 1 = back pole (+Y)
    verts.append(map_pt(0.0, -1.0, 0.0))
    verts.append(map_pt(0.0, +1.0, 0.0))

    ring_ids = []
    for r in range(1, rings):
        phi = math.pi * r / rings  # 0 at -Y front, pi/2 at equator, pi at +Y back
        sp = math.sin(phi)
        uy = -math.cos(phi)
        row = []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            ux = sp * math.cos(th)
            uz = sp * math.sin(th)
            row.append(len(verts))
            verts.append(map_pt(ux, uy, uz))
        ring_ids.append(row)

    eq = rings // 2  # ring index in 1..rings-1 corresponding to equator is eq-1
    tris = []
    uvs = []

    def front_uv(th, t_norm):
        # t_norm in [0, 1] from front pole to equator
        return (0.50 + 0.45 * t_norm * math.cos(th), 0.60 + 0.35 * t_norm * math.sin(th))

    # Front pole fan (r=0 -> ring_ids[0])
    t1 = 1.0 / eq
    for s in range(segs):
        sn = (s + 1) % segs
        th0 = 2.0 * math.pi * s / segs
        th1 = 2.0 * math.pi * (s + 1) / segs
        tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
        uvs.append(((0.50, 0.60), front_uv(th1, t1), front_uv(th0, t1)))

    # Front hemisphere quads (ring 0 .. eq-1)
    for r in range(eq - 1):
        ta = (r + 1) / eq
        tb = (r + 2) / eq
        ra, rb = ring_ids[r], ring_ids[r + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            th0 = 2.0 * math.pi * s / segs
            th1 = 2.0 * math.pi * (s + 1) / segs
            a0, a1 = ra[s], ra[sn]
            b0, b1 = rb[s], rb[sn]
            ua0, ua1 = front_uv(th0, ta), front_uv(th1, ta)
            ub0, ub1 = front_uv(th0, tb), front_uv(th1, tb)
            tris.append((a0, a1, b1))
            uvs.append((ua0, ua1, ub1))
            tris.append((a0, b1, b0))
            uvs.append((ua0, ub1, ub0))

    # Back hemisphere quads (ring eq-1 .. rings-2) -> v in [0.06, 0.20]
    back_bands = rings - eq  # total steps from equator to back pole
    for br in range(back_bands - 1):
        r = (eq - 1) + br
        va = 0.20 - 0.14 * (br / (back_bands - 1)) if back_bands > 1 else 0.20
        vb = 0.20 - 0.14 * ((br + 1) / back_bands)
        va = 0.20 - 0.18 * (br / back_bands)
        vb = 0.20 - 0.18 * ((br + 1) / back_bands)
        ra, rb = ring_ids[r], ring_ids[r + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.03 + 0.94 * (s / segs)
            u1 = 0.03 + 0.94 * ((s + 1) / segs)
            a0, a1 = ra[s], ra[sn]
            b0, b1 = rb[s], rb[sn]
            tris.append((a0, a1, b1))
            uvs.append(((u0, va), (u1, va), (u1, vb)))
            tris.append((a0, b1, b0))
            uvs.append(((u0, va), (u1, vb), (u0, vb)))

    # Back pole fan -> v from v_last down to 0.02
    v_last = 0.20 - 0.18 * ((back_bands - 1) / back_bands)
    last_row = ring_ids[-1]
    for s in range(segs):
        sn = (s + 1) % segs
        u0 = 0.03 + 0.94 * (s / segs)
        u1 = 0.03 + 0.94 * ((s + 1) / segs)
        um = 0.5 * (u0 + u1)
        tris.append((last_row[s], last_row[sn], 1))
        uvs.append(((u0, v_last), (u1, v_last), (um, 0.02)))

    # Enforce strictly positive outward signed volume
    vol = 0.0
    for a, b, cc in tris:
        vol += verts[a].dot(verts[b].cross(verts[cc])) / 6.0
    if vol < 0.0:
        tris = [(a, cc, b) for (a, b, cc) in tris]
        uvs = [(ua, uc, ub) for (ua, ub, uc) in uvs]

    return verts, tris, uvs


def build_almond_eye_shell(center, half_w: float, half_h: float, depth_front: float, depth_back: float,
                           rot_euler=(0.0, 0.0, 0.0), arch_bend: float = 0.010,
                           segs: int = 16, rings: int = 8):
    d_mid = 0.5 * (depth_front + depth_back)
    d_diff = 0.5 * (depth_back - depth_front)

    def deform(ux, uy, uz):
        # Smooth pointed almond (tapers smoothly toward corners ux = +/-1, never pinches to 0!)
        taper = 0.56 + 0.44 * (1.0 - 0.85 * ux * ux)
        x = ux * half_w
        z = uz * half_h * taper + arch_bend * (1.0 - ux * ux)
        # Smooth monotone Y thickness (d_mid + d_diff * uy is always positive when |d_diff| < d_mid)
        y = uy * (d_mid + 0.55 * d_diff * uy)
        return x, y, z

    return build_smooth_deformed_sphere(center, rot_euler, deform, segs=segs, rings=rings)


def build_crescent_grin_shell(center, half_w: float, half_h: float, smile_arch: float,
                              depth_front: float, depth_back: float, y_curve: float = 0.032,
                              rot_euler=(0.0, 0.0, 0.0), segs: int = 20, rings: int = 8):
    d_mid = 0.5 * (depth_front + depth_back)
    d_diff = 0.5 * (depth_back - depth_front)

    def deform(ux, uy, uz):
        # Wide cheerful crescent smile: corners sweep UP (+Z) and slightly back (+Y),
        # bottom lip drops deeply (-Z) in the center, upper lip curves gently concave!
        x = ux * half_w
        # Smooth corner upturn + deeper belly dip on lower half (uz < 0)
        arch = smile_arch * (ux * ux - 0.48)
        taper = 0.36 + 0.64 * (1.0 - 0.82 * ux * ux)
        lower_boost = 1.0 + 0.32 * max(0.0, -uz) * (1.0 - ux * ux)
        z = arch + uz * half_h * taper * lower_boost
        y = uy * (d_mid + 0.50 * d_diff * uy) + y_curve * (ux * ux)
        return x, y, z

    return build_smooth_deformed_sphere(center, rot_euler, deform, segs=segs, rings=rings)


def create_temp_mesh_obj(name: str, verts, tris):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], tris)
    me.update()
    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    return obj


# ---------------------------------------------------------------------------
# Build Main Liquid-Chrome Splash Body (Chunky Sculpted Silhouette Matching chrome_splat.jpg & loop.glb!)
# ---------------------------------------------------------------------------
def build_chrome_body_and_face():
    mball = bpy.data.metaballs.new("SplashMeta")
    mball.resolution = 0.013
    mball.render_resolution = 0.013
    mball.threshold = 0.56

    def add_mb(pos, radius, scale_xyz=(1.0, 1.0, 1.0), stiffness=1.9, negative=False):
        el = mball.elements.new(type="ELLIPSOID")
        el.co = Vector(pos)
        el.radius = radius
        el.size_x = scale_xyz[0]
        el.size_y = scale_xyz[1]
        el.size_z = scale_xyz[2]
        el.stiffness = stiffness
        el.use_negative = negative
        return el

    def add_mb_curve(p0, p1, p2, p3, r_start, r_end, steps, y_squash=0.88, stiffness=2.05):
        for i in range(steps):
            t = i / max(1, steps - 1)
            pt = cubic_bezier(p0, p1, p2, p3, t)
            r = r_start * ((1.0 - t) ** 0.82) + r_end * (t ** 0.82)
            if i == steps - 1:
                r *= 1.06  # plump glossy droplet tip
            add_mb(pt, r, scale_xyz=(1.0, y_squash, 1.0), stiffness=stiffness)

    # 1. CHUNKY, FULL, BROAD CENTRAL SPLASH BODY (matches chrome_splat.jpg & loop.glb depth ~0.35!)
    # Notice: face sits around X = -0.06, Z = 0.36, with full plump cheeks, broad lower wave, and thick Y depth!
    add_mb((-0.070,  0.000, 0.355), 0.315, scale_xyz=(1.18, 0.88, 0.96), stiffness=1.75)
    add_mb((-0.055, -0.030, 0.415), 0.240, scale_xyz=(1.12, 0.88, 0.90), stiffness=1.85)
    add_mb((-0.080, -0.025, 0.255), 0.245, scale_xyz=(1.22, 0.88, 0.82), stiffness=1.80)
    # Plump wide cheek/jaw fullness bridging smoothly into lower-left, lower-right, and chin!
    add_mb((-0.245, -0.015, 0.335), 0.205, scale_xyz=(1.08, 0.86, 0.95), stiffness=1.85)
    add_mb((+0.135, -0.012, 0.345), 0.220, scale_xyz=(1.12, 0.86, 0.95), stiffness=1.85)
    # Sculpted back volume (slightly proud liquid-chrome pillow spine so side/back 3/4 looks rich!)
    add_mb((-0.035,  0.055, 0.390), 0.225, scale_xyz=(1.10, 0.86, 0.98), stiffness=1.85)

    # 2. WIDE-BASED TALL CURVING TOP SPLASH HORN (sweeps gracefully up & right +X!)
    add_mb_curve(
        (-0.065,  0.005, 0.480),
        (-0.045,  0.015, 0.675),
        ( 0.025,  0.022, 0.845),
        ( 0.165,  0.015, 0.960),
        r_start=0.225, r_end=0.052, steps=12, y_squash=0.82, stiffness=2.05,
    )

    # 3. CUTE CURLED UPPER-LEFT SPLASH ARM (-X, compact & chunky like chrome_splat.jpg!)
    add_mb_curve(
        (-0.235, -0.002, 0.435),
        (-0.345, -0.005, 0.440),
        (-0.425, -0.008, 0.505),
        (-0.405, -0.008, 0.605),
        r_start=0.165, r_end=0.058, steps=9, y_squash=0.84, stiffness=2.05,
    )

    # 4. BOLD SWEEPING UPPER-RIGHT SPLASH FIN (+X, broad liquid web sweeping up-right!)
    add_mb_curve(
        ( 0.145,  0.000, 0.395),
        ( 0.285,  0.000, 0.415),
        ( 0.395, -0.005, 0.525),
        ( 0.465, -0.008, 0.670),
        r_start=0.195, r_end=0.054, steps=11, y_squash=0.82, stiffness=2.05,
    )

    # 5. COHESIVE LOWER-LEFT SPLASH WAVE (-X, smoothly integrated into lower torso — NO skinny finger!)
    add_mb_curve(
        (-0.235, -0.004, 0.265),
        (-0.315, -0.004, 0.225),
        (-0.370, -0.004, 0.205),
        (-0.395, -0.004, 0.210),
        r_start=0.170, r_end=0.078, steps=6, y_squash=0.86, stiffness=1.95,
    )

    # 6. COHESIVE LOWER-RIGHT SPLASH WAVE (+X, wide sweeping wave seamlessly merged with jaw!)
    add_mb_curve(
        ( 0.135, -0.004, 0.260),
        ( 0.255, -0.004, 0.235),
        ( 0.345, -0.004, 0.235),
        ( 0.405, -0.004, 0.255),
        r_start=0.180, r_end=0.082, steps=7, y_squash=0.86, stiffness=1.95,
    )

    # 7. SHORT, WIDE, ROUNDED GROUNDED HEART-CHIN / DRIP BASE (matches chrome_splat.jpg bottom!)
    # Smoothly merges lower-left & lower-right waves into a plump rounded bottom resting cleanly at Z=0!
    add_mb((-0.185, -0.008, 0.180), 0.135, scale_xyz=(1.15, 0.86, 0.85), stiffness=1.90)
    add_mb((+0.085, -0.008, 0.180), 0.145, scale_xyz=(1.15, 0.86, 0.85), stiffness=1.90)
    add_mb((-0.055, -0.012, 0.135), 0.155, scale_xyz=(1.15, 0.88, 0.88), stiffness=1.88)
    add_mb((-0.055, -0.010, 0.105), 0.115, scale_xyz=(1.05, 0.88, 0.80), stiffness=1.95)

    mb_obj = bpy.data.objects.new("SplashMetaObj", mball)
    bpy.context.collection.objects.link(mb_obj)
    bpy.context.view_layer.update()

    depsgraph = bpy.context.evaluated_depsgraph_get()
    eval_obj = mb_obj.evaluated_get(depsgraph)
    body_me = bpy.data.meshes.new_from_object(eval_obj)
    body_obj = bpy.data.objects.new("ChromeBody", body_me)
    bpy.context.collection.objects.link(body_obj)
    bpy.data.objects.remove(mb_obj, do_unlink=True)
    bpy.data.metaballs.remove(mball)

    # Probe exact front face Y coordinates so carved sockets & recessed pink inserts fit flush!
    bm_probe = bmesh.new()
    bm_probe.from_mesh(body_obj.data)
    bm_probe.verts.ensure_lookup_table()
    bvh_probe = bvhtree.BVHTree.FromBMesh(bm_probe)

    def probe_front_y(x: float, z: float) -> float:
        loc, _, _, _ = bvh_probe.ray_cast(Vector((x, -1.5, z)), Vector((0.0, 1.0, 0.0)))
        return float(loc.y) if loc is not None else -0.18

    y_eye_l = probe_front_y(-0.200, 0.405)
    y_eye_r = probe_front_y(+0.045, 0.410)
    y_mouth = probe_front_y(-0.080, 0.265)
    bm_probe.free()
    print(f"      Probed front face Y: eye_l={y_eye_l:.4f}, eye_r={y_eye_r:.4f}, mouth={y_mouth:.4f}")

    # Iconic chrome_splat.jpg facial proportions:
    # Sleek slanted almond eyes + big wide upturned crescent grin, RECESSED inside beveled chrome rims!
    eye_l_spec = dict(
        center=Vector((-0.200, y_eye_l, 0.405)),
        half_w=0.095,
        half_h=0.052,
        rot_euler=(math.radians(4.0), math.radians(+36.0), math.radians(-16.0)),
        arch_bend=0.010,
    )
    eye_r_spec = dict(
        center=Vector((+0.042, y_eye_r, 0.412)),
        half_w=0.102,
        half_h=0.055,
        rot_euler=(math.radians(4.0), math.radians(-34.0), math.radians(+12.0)),
        arch_bend=0.010,
    )
    mouth_spec = dict(
        center=Vector((-0.080, y_mouth, 0.258)),
        half_w=0.178,
        half_h=0.062,
        smile_arch=0.088,
        y_curve=0.038,
        rot_euler=(math.radians(6.0), math.radians(-2.0), math.radians(-2.0)),
    )

    # Build deep smooth socket cutters (extend far out in -Y so boolean cleanly punches open sockets!)
    cutters = []
    for cname, sp in [("CutEyeL", eye_l_spec), ("CutEyeR", eye_r_spec)]:
        cv, ct, _ = build_almond_eye_shell(
            sp["center"] + Vector((0.0, +0.010, 0.0)),
            half_w=sp["half_w"] * 1.08,
            half_h=sp["half_h"] * 1.12,
            depth_front=0.14,
            depth_back=0.072,
            rot_euler=sp["rot_euler"],
            arch_bend=sp["arch_bend"],
            segs=20, rings=10,
        )
        cutters.append(create_temp_mesh_obj(cname, cv, ct))

    mv, mt, _ = build_crescent_grin_shell(
        mouth_spec["center"] + Vector((0.0, +0.012, 0.0)),
        half_w=mouth_spec["half_w"] * 1.07,
        half_h=mouth_spec["half_h"] * 1.10,
        smile_arch=mouth_spec["smile_arch"],
        depth_front=0.14,
        depth_back=0.075,
        y_curve=mouth_spec["y_curve"],
        rot_euler=mouth_spec["rot_euler"],
        segs=24, rings=10,
    )
    cutters.append(create_temp_mesh_obj("CutMouth", mv, mt))

    def apply_mod(obj, mod):
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)

    m_rem0 = body_obj.modifiers.new("Remesh0", "REMESH")
    m_rem0.mode = "VOXEL"
    m_rem0.voxel_size = 0.0085
    m_rem0.adaptivity = 0.0
    apply_mod(body_obj, m_rem0)

    for c_obj in cutters:
        m_bool = body_obj.modifiers.new("Bool_" + c_obj.name, "BOOLEAN")
        m_bool.operation = "DIFFERENCE"
        m_bool.solver = "EXACT"
        m_bool.object = c_obj
        apply_mod(body_obj, m_bool)
        bpy.data.objects.remove(c_obj, do_unlink=True)

    # Re-voxel-remesh + smooth so carved chrome eyelids & smile lips are lush beveled liquid chrome!
    m_rem1 = body_obj.modifiers.new("Remesh1", "REMESH")
    m_rem1.mode = "VOXEL"
    m_rem1.voxel_size = 0.0085
    m_rem1.adaptivity = 0.0
    apply_mod(body_obj, m_rem1)

    m_sm = body_obj.modifiers.new("SmoothBevel", "SMOOTH")
    m_sm.factor = 0.55
    m_sm.iterations = 5
    apply_mod(body_obj, m_sm)

    # Soft shelf-grounding flatten at the very bottom 1.5% so it sits cleanly at Z_min = 0
    z_min_raw = min(v.co.z for v in body_obj.data.vertices)
    z_pad = z_min_raw + 0.010
    for v in body_obj.data.vertices:
        if v.co.z < z_pad:
            v.co.z = z_min_raw + (v.co.z - z_min_raw) * 0.25
    body_obj.data.update()

    # Triangulate & Decimate to crisp bold sculptural crystal-chrome facets (~1,280 body tris!)
    bm = bmesh.new()
    bm.from_mesh(body_obj.data)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(body_obj.data)
    bm.free()
    body_obj.data.update()

    pre_tris = len(body_obj.data.polygons)
    target_body_tris = 1280
    ratio = min(0.95, max(0.01, target_body_tris / max(1, pre_tris)))
    m_dec = body_obj.modifiers.new("DecimateFaceted", "DECIMATE")
    m_dec.decimate_type = "COLLAPSE"
    m_dec.ratio = ratio
    m_dec.use_collapse_triangulate = True
    apply_mod(body_obj, m_dec)

    # Clean single watertight largest component
    bm = bmesh.new()
    bm.from_mesh(body_obj.data)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    visited = set()
    comps = []
    for f in bm.faces:
        if f.index in visited:
            continue
        stack = [f]
        comp = []
        visited.add(f.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.edges:
                for lf in e.link_faces:
                    if lf.index not in visited:
                        visited.add(lf.index)
                        stack.append(lf)
        comps.append(comp)
    comps.sort(key=lambda c: -len(c))
    if len(comps) > 1:
        del_faces = [f for comp in comps[1:] for f in comp]
        bmesh.ops.delete(bm, geom=del_faces, context="FACES")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(body_obj.data)
    bm.free()
    body_obj.data.update()

    # Verify & relax any pinched self-intersections in body_obj
    for attempt in range(10):
        b_verts = np.array([[v.co.x, v.co.y, v.co.z] for v in body_obj.data.vertices], dtype=np.float64)
        b_faces = np.array([list(p.vertices) for p in body_obj.data.polygons], dtype=np.int64)
        hits, bad_vs = check_mesh_self_intersections(b_verts, b_faces)
        if hits == 0:
            break
        print(f"      Relaxing {hits} body self-intersections (attempt {attempt + 1})...")
        bm = bmesh.new()
        bm.from_mesh(body_obj.data)
        bm.verts.ensure_lookup_table()
        expand = set(bad_vs)
        for vi in list(bad_vs):
            for e in bm.verts[vi].link_edges:
                expand.add(e.other_vert(bm.verts[vi]).index)
        bmesh.ops.smooth_vert(bm, verts=[bm.verts[i] for i in expand], factor=0.45,
                              use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bm.to_mesh(body_obj.data)
        bm.free()
        body_obj.data.update()

    # Smart UV Project body cleanly with guaranteed 0 overlaps
    bpy.context.view_layer.objects.active = body_obj
    body_obj.select_set(True)
    if not body_obj.data.uv_layers:
        body_obj.data.uv_layers.new(name="UVMap")

    best_uvs = None
    for angle_deg in (48.0, 40.0, 32.0, 24.0):
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(
            angle_limit=math.radians(angle_deg),
            island_margin=0.018,
            area_weight=0.0,
            correct_aspect=True,
            scale_to_bounds=True,
        )
        bpy.ops.object.mode_set(mode="OBJECT")

        uv_layer = body_obj.data.uv_layers.active.data
        tri_uvs = []
        min_area = 1e9
        for poly in body_obj.data.polygons:
            t = [tuple(uv_layer[li].uv) for li in poly.loop_indices]
            tri_uvs.append(t)
            a = 0.5 * abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]))
            if a < min_area:
                min_area = a

        uv_pts, uv_fs = [], []
        for idx_t, t in enumerate(tri_uvs):
            base = idx_t * 3
            for p in t:
                uv_pts.append(Vector((p[0], p[1], 0.0)))
            uv_fs.append((base, base + 1, base + 2))
        uv_bvh = bvhtree.BVHTree.FromPolygons(uv_pts, uv_fs, all_triangles=True)
        overlaps = 0
        seen_p = set()
        for i, j in uv_bvh.overlap(uv_bvh):
            if i >= j or (i, j) in seen_p:
                continue
            seen_p.add((i, j))
            if tri_overlap_area_2d(tri_uvs[i], tri_uvs[j]) > 1e-10:
                overlaps += 1
        print(f"      Body Smart UV (angle={angle_deg:.0f} deg): overlaps={overlaps}, min_uv_area={min_area:.2e}")
        if overlaps == 0 and min_area > 1e-9:
            best_uvs = tri_uvs
            break

    assert best_uvs is not None, "Failed to find zero-overlap UV layout for body!"

    body_verts = [v.co.copy() for v in body_obj.data.vertices]
    body_tris = [tuple(p.vertices) for p in body_obj.data.polygons]
    body_uvs_mapped = [
        tuple((0.02 + u * 0.96, 0.27 + v * 0.71) for (u, v) in t)
        for t in best_uvs
    ]
    body_smooth = [False] * len(body_tris)
    bpy.data.objects.remove(body_obj, do_unlink=True)

    # Build the 3 RECESSED glossy hot-pink inserts (sitting cleanly INSIDE the carved chrome sockets!)
    # Front apex sits ~0.015–0.020 BEHIND the chrome face rim so beveled chrome lids frame the eyes & grin!
    eye_l_v, eye_l_f, eye_l_uv = build_almond_eye_shell(
        eye_l_spec["center"] + Vector((0.0, +0.064, 0.0)),
        half_w=eye_l_spec["half_w"] * 1.07,
        half_h=eye_l_spec["half_h"] * 1.10,
        depth_front=0.040,
        depth_back=0.056,
        rot_euler=eye_l_spec["rot_euler"],
        arch_bend=eye_l_spec["arch_bend"],
        segs=14, rings=8,
    )
    eye_r_v, eye_r_f, eye_r_uv = build_almond_eye_shell(
        eye_r_spec["center"] + Vector((0.0, +0.064, 0.0)),
        half_w=eye_r_spec["half_w"] * 1.07,
        half_h=eye_r_spec["half_h"] * 1.10,
        depth_front=0.040,
        depth_back=0.056,
        rot_euler=eye_r_spec["rot_euler"],
        arch_bend=eye_r_spec["arch_bend"],
        segs=14, rings=8,
    )
    mouth_v, mouth_f, mouth_uv = build_crescent_grin_shell(
        mouth_spec["center"] + Vector((0.0, +0.066, 0.0)),
        half_w=mouth_spec["half_w"] * 1.06,
        half_h=mouth_spec["half_h"] * 1.08,
        smile_arch=mouth_spec["smile_arch"],
        depth_front=0.042,
        depth_back=0.058,
        y_curve=mouth_spec["y_curve"],
        rot_euler=mouth_spec["rot_euler"],
        segs=18, rings=8,
    )

    # Verify zero self-intersections on each face insert right here!
    for nm, vs, fs in [("eye_left", eye_l_v, eye_l_f), ("eye_right", eye_r_v, eye_r_f), ("mouth_grin", mouth_v, mouth_f)]:
        h_chk, _ = check_mesh_self_intersections(np.array([[v.x, v.y, v.z] for v in vs]), np.array(fs))
        assert h_chk == 0, f"Shell {nm} has {h_chk} self-intersections!"

    rect_eye_l = (0.02, 0.02, 0.30, 0.24)
    rect_eye_r = (0.33, 0.02, 0.61, 0.24)
    rect_mouth = (0.64, 0.02, 0.98, 0.24)

    def remap_uvs(uvs_list, rect):
        u0, v0, u1, v1 = rect
        return [
            tuple((u0 + u * (u1 - u0), v0 + v * (v1 - v0)) for (u, v) in t)
            for t in uvs_list
        ]

    all_verts, all_tris, all_uvs, all_smooth, all_roles = [], [], [], [], []
    shells_info = []

    def append_part(name, role_id, verts, tris, uvs, smooth_list, rect):
        base = len(all_verts)
        all_verts.extend(verts)
        for (a, b, cc), uv_t, sm in zip(tris, uvs, smooth_list):
            all_tris.append((base + a, base + b, base + cc))
            all_uvs.append(uv_t)
            all_smooth.append(sm)
            all_roles.append(role_id)
        shells_info.append({
            "name": name,
            "role_id": role_id,
            "verts": len(verts),
            "tris": len(tris),
            "rect": list(rect),
        })

    append_part("chrome_splash_body", 0, body_verts, body_tris, body_uvs_mapped, body_smooth, (0.02, 0.27, 0.98, 0.98))
    append_part("eye_left", 1, eye_l_v, eye_l_f, remap_uvs(eye_l_uv, rect_eye_l), [True] * len(eye_l_f), rect_eye_l)
    append_part("eye_right", 2, eye_r_v, eye_r_f, remap_uvs(eye_r_uv, rect_eye_r), [True] * len(eye_r_f), rect_eye_r)
    append_part("mouth_grin", 3, mouth_v, mouth_f, remap_uvs(mouth_uv, rect_mouth), [True] * len(mouth_f), rect_mouth)

    # Normalize strictly: X_center = 0, Y_center = 0, Z_min = 0.0, max_extent = 1.0
    arr = np.array([[v.x, v.y, v.z] for v in all_verts], dtype=np.float64)
    bmin = arr.min(axis=0)
    bmax = arr.max(axis=0)
    dims = bmax - bmin
    max_ext = float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = float(bmin[2])

    norm_verts = [
        Vector(((v.x - cx) / max_ext, (v.y - cy) / max_ext, (v.z - zmin) / max_ext))
        for v in all_verts
    ]

    me = bpy.data.meshes.new(MODEL_ID)
    me.from_pydata(norm_verts, [], all_tris)
    uv_layer = me.uv_layers.new(name="UVMap")
    for poly_idx, poly in enumerate(me.polygons):
        poly.use_smooth = all_smooth[poly_idx]
        uvs_tri = all_uvs[poly_idx]
        for k, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = uvs_tri[k]
    me.update()

    obj = bpy.data.objects.new(MODEL_ID, me)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    def norm_pt(p: Vector) -> np.ndarray:
        return np.array([(p.x - cx) / max_ext, (p.y - cy) / max_ext, (p.z - zmin) / max_ext], dtype=np.float32)

    face_meta = {
        "eye_l_ctr": norm_pt(eye_l_spec["center"]),
        "eye_r_ctr": norm_pt(eye_r_spec["center"]),
        "mouth_ctr": norm_pt(mouth_spec["center"]),
        "rect_eye_l": rect_eye_l,
        "rect_eye_r": rect_eye_r,
        "rect_mouth": rect_mouth,
    }
    return obj, norm_verts, all_tris, all_uvs, all_roles, shells_info, face_meta


# ---------------------------------------------------------------------------
# High-Contrast 3D Reflection-Mapped Liquid-Chrome + Neon Pink Face PBR Painter
# ---------------------------------------------------------------------------
def _height_to_normal(height: np.ndarray, strength: float = 1.0) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def _dilate_uv_maps(mask: np.ndarray, arrays: list[np.ndarray], iters: int = 8):
    cur_mask = mask.copy()
    for _ in range(iters):
        padded_m = np.pad(cur_mask, 1, mode="constant", constant_values=False)
        nbr_up = padded_m[:-2, 1:-1]
        nbr_dn = padded_m[2:, 1:-1]
        nbr_lt = padded_m[1:-1, :-2]
        nbr_rt = padded_m[1:-1, 2:]
        grow = (~cur_mask) & (nbr_up | nbr_dn | nbr_lt | nbr_rt)
        if not np.any(grow):
            break
        cnt = (
            nbr_up.astype(np.float32)
            + nbr_dn.astype(np.float32)
            + nbr_lt.astype(np.float32)
            + nbr_rt.astype(np.float32)
        )
        safe_cnt = np.maximum(cnt, 1.0)
        for arr in arrays:
            if arr.ndim == 3:
                p = np.pad(arr, ((1, 1), (1, 1), (0, 0)), mode="edge")
                acc = (
                    p[:-2, 1:-1] * nbr_up[:, :, None]
                    + p[2:, 1:-1] * nbr_dn[:, :, None]
                    + p[1:-1, :-2] * nbr_lt[:, :, None]
                    + p[1:-1, 2:] * nbr_rt[:, :, None]
                )
                arr[grow] = acc[grow] / safe_cnt[grow, None]
            else:
                p = np.pad(arr, 1, mode="edge")
                acc = (
                    p[:-2, 1:-1] * nbr_up
                    + p[2:, 1:-1] * nbr_dn
                    + p[1:-1, :-2] * nbr_lt
                    + p[1:-1, 2:] * nbr_rt
                )
                arr[grow] = acc[grow] / safe_cnt[grow]
        cur_mask |= grow


def paint_pbr_textures(norm_verts, all_tris, all_uvs, all_roles, face_meta):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    V = np.array([[v.x, v.y, v.z] for v in norm_verts], dtype=np.float32)
    F = np.array(all_tris, dtype=np.int64)

    e1 = V[F[:, 1]] - V[F[:, 0]]
    e2 = V[F[:, 2]] - V[F[:, 0]]
    fn = np.cross(e1, e2)
    fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-8)

    v_nrm = np.zeros_like(V)
    v_nbr_sum = np.zeros_like(V)
    v_nbr_cnt = np.zeros((len(V), 1), dtype=np.float32)
    for fi, (a, b, c) in enumerate(F):
        if all_roles[fi] != 0:
            continue
        v_nrm[a] += fn[fi]
        v_nrm[b] += fn[fi]
        v_nrm[c] += fn[fi]
        for u, w in ((a, b), (b, c), (c, a)):
            v_nbr_sum[u] += V[w]
            v_nbr_cnt[u] += 1.0
            v_nbr_sum[w] += V[u]
            v_nbr_cnt[w] += 1.0
    v_nrm /= np.maximum(np.linalg.norm(v_nrm, axis=1, keepdims=True), 1e-8)
    v_avg = v_nbr_sum / np.maximum(v_nbr_cnt, 1.0)
    v_concavity = np.clip(np.sum((v_avg - V) * v_nrm, axis=1) * 28.0, -0.4, 1.0)

    pos_buf = np.zeros((H, W, 3), dtype=np.float32)
    fn_buf = np.zeros((H, W, 3), dtype=np.float32)
    vn_buf = np.zeros((H, W, 3), dtype=np.float32)
    cav_buf = np.zeros((H, W), dtype=np.float32)
    fid_buf = np.zeros((H, W), dtype=np.float32)
    bary_edge_buf = np.ones((H, W), dtype=np.float32)
    body_mask = np.zeros((H, W), dtype=bool)

    for fi, (a, b, c) in enumerate(F):
        if all_roles[fi] != 0:
            continue
        (u0, v0), (u1, v1), (u2, v2) = all_uvs[fi]
        x0, y0 = u0 * W, (1.0 - v0) * H
        x1, y1 = u1 * W, (1.0 - v1) * H
        x2, y2 = u2 * W, (1.0 - v2) * H

        ix0 = max(0, int(math.floor(min(x0, x1, x2))))
        ix1 = min(W - 1, int(math.ceil(max(x0, x1, x2))))
        iy0 = max(0, int(math.floor(min(y0, y1, y2))))
        iy1 = min(H - 1, int(math.ceil(max(y0, y1, y2))))
        if ix1 < ix0 or iy1 < iy0:
            continue

        xs = np.arange(ix0, ix1 + 1, dtype=np.float32) + 0.5
        ys = np.arange(iy0, iy1 + 1, dtype=np.float32) + 0.5
        XX, YY = np.meshgrid(xs, ys)

        denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(denom) < 1e-9:
            continue
        w0 = ((y1 - y2) * (XX - x2) + (x2 - x1) * (YY - y2)) / denom
        w1 = ((y2 - y0) * (XX - x2) + (x0 - x2) * (YY - y2)) / denom
        w2 = 1.0 - w0 - w1

        inside = (w0 >= -1e-3) & (w1 >= -1e-3) & (w2 >= -1e-3)
        if not np.any(inside):
            continue

        sub_pos = w0[inside, None] * V[a] + w1[inside, None] * V[b] + w2[inside, None] * V[c]
        sub_vn = w0[inside, None] * v_nrm[a] + w1[inside, None] * v_nrm[b] + w2[inside, None] * v_nrm[c]
        sub_vn /= np.maximum(np.linalg.norm(sub_vn, axis=1, keepdims=True), 1e-8)
        sub_cav = w0[inside] * v_concavity[a] + w1[inside] * v_concavity[b] + w2[inside] * v_concavity[c]
        min_b = np.minimum(np.minimum(np.clip(w0[inside], 0.0, 1.0), np.clip(w1[inside], 0.0, 1.0)), np.clip(w2[inside], 0.0, 1.0))
        f_hash = (math.sin(fi * 12.9898 + 78.233) * 43758.5453) % 1.0

        ys_idx, xs_idx = np.nonzero(inside)
        gy = iy0 + ys_idx
        gx = ix0 + xs_idx
        pos_buf[gy, gx] = sub_pos
        fn_buf[gy, gx] = fn[fi]
        vn_buf[gy, gx] = sub_vn
        cav_buf[gy, gx] = sub_cav
        fid_buf[gy, gx] = f_hash
        bary_edge_buf[gy, gx] = min_b
        body_mask[gy, gx] = True

    alb = np.full((H, W, 3), 0.55, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.15
    orm[:, :, 2] = 0.92
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    # -----------------------------------------------------------------------
    # 1. HIGH-CONTRAST STUDIO-CHROME REFLECTION MAP ON FACETED LIQUID MERCURY!
    #    Directly reproduces chrome_splat.jpg's signature dramatic value contrast:
    #    pure-white studio softboxes vs deep gunmetal-plum studio horizon +
    #    vivid electric-cyan & hot-magenta neon studio light-strips on grazing bevels!
    # -----------------------------------------------------------------------
    px, py, pz = pos_buf[:, :, 0], pos_buf[:, :, 1], pos_buf[:, :, 2]
    nx, ny, nz = fn_buf[:, :, 0], fn_buf[:, :, 1], fn_buf[:, :, 2]
    snx, sny, snz = vn_buf[:, :, 0], vn_buf[:, :, 1], vn_buf[:, :, 2]

    # Dual-sided view vector so both front (-Y) and back (+Y) get crisp studio reflections!
    vy_sign = np.where(sny <= 0.0, -1.0, 1.0).astype(np.float32)
    # Reflection of incoming view vector I = (0, -vy_sign, 0) about flat facet normal N:
    # R = I - 2 * dot(I, N) * N
    dot_in = (-vy_sign) * ny
    rx = -2.0 * dot_in * nx
    ry = (-vy_sign) - 2.0 * dot_in * ny
    rz = -2.0 * dot_in * nz
    r_len = np.sqrt(rx * rx + ry * ry + rz * rz) + 1e-8
    rx, ry, rz = rx / r_len, ry / r_len, rz / r_len

    fresnel = np.clip(1.0 - np.abs(sny), 0.0, 1.0)
    rim = fresnel ** 1.18

    # High-contrast chrome studio bands (S-curve silver chrome!)
    # 1) Overhead & upper-right pure-white key softboxes -> dazzling platinum facets!
    softbox_top = np.clip((rz - 0.18) / 0.52, 0.0, 1.0) ** 1.45
    softbox_front = np.exp(-(((rx - 0.22) / 0.42) ** 2 + ((rz - 0.34) / 0.32) ** 2))
    softbox_left = np.exp(-(((rx + 0.42) / 0.34) ** 2 + ((rz - 0.48) / 0.28) ** 2))
    white_hit = np.clip(softbox_top * 0.72 + softbox_front * 0.85 + softbox_left * 0.65, 0.0, 1.0)

    # 2) Dramatic dark studio horizon / lower floor reflection -> deep dark steel-plum facets!
    dark_horizon = np.exp(-(((rz + 0.14) / 0.28) ** 2))
    dark_floor = np.clip((-rz - 0.25) / 0.55, 0.0, 1.0)
    cav_pos = np.clip(cav_buf, 0.0, 1.0)

    # Base liquid chrome silver ramp with crisp polished mercury contrast (never muddy/black!)
    c_dark_chrome = np.array([0.36, 0.35, 0.46], dtype=np.float32)   # cool studio plum-steel shadow
    c_mid_chrome  = np.array([0.72, 0.74, 0.82], dtype=np.float32)   # luminous liquid mercury midtone
    c_bright_plat = np.array([0.98, 0.99, 1.00], dtype=np.float32)   # pure platinum mirror highlight

    body_col = c_mid_chrome[None, None, :] * (1.0 - white_hit[:, :, None]) + c_bright_plat[None, None, :] * white_hit[:, :, None]
    dark_fac = np.clip(dark_horizon * 0.44 + dark_floor * 0.24 + cav_pos * 0.46, 0.0, 0.72)
    body_col = body_col * (1.0 - dark_fac[:, :, None]) + c_dark_chrome[None, None, :] * dark_fac[:, :, None]

    # Crisp per-facet crystalline jump (makes neighboring triangles read like polished mercury facets!)
    facet_jump = (fid_buf - 0.5) * 0.20
    body_col = np.clip(body_col + facet_jump[:, :, None], 0.22, 1.0)

    # 3) Signature chrome_splat.jpg vibrant NEON MAGENTA-PINK & ELECTRIC CYAN-BLUE studio reflections!
    d_eye_l = np.sqrt((px - face_meta["eye_l_ctr"][0]) ** 2 + (pz - face_meta["eye_l_ctr"][2]) ** 2)
    d_eye_r = np.sqrt((px - face_meta["eye_r_ctr"][0]) ** 2 + (pz - face_meta["eye_r_ctr"][2]) ** 2)
    d_mouth = np.sqrt(((px - face_meta["mouth_ctr"][0]) * 0.72) ** 2 + (pz - face_meta["mouth_ctr"][2]) ** 2)
    socket_bounce = np.clip(
        np.exp(-((d_eye_l - 0.088) / 0.042) ** 2) * 0.65
        + np.exp(-((d_eye_r - 0.088) / 0.042) ** 2) * 0.65
        + np.exp(-((d_mouth - 0.135) / 0.055) ** 2) * 0.55,
        0.0, 1.0,
    ) * np.clip(-sny * 1.4, 0.0, 1.0)

    mag_band1 = np.clip((-nx * 0.78 + nz * 0.40), 0.0, 1.0) ** 1.65 * (0.38 + 0.62 * rim)
    mag_band2 = np.clip((-nz * 0.85 + nx * 0.15), 0.0, 1.0) ** 1.50 * (0.48 + 0.52 * rim)
    pink_foil = np.clip(mag_band1 * 0.88 + mag_band2 * 0.92 + socket_bounce * 0.48, 0.0, 1.0)

    cyan_band1 = np.clip((nx * 0.84 + nz * 0.36), 0.0, 1.0) ** 1.60 * (0.42 + 0.58 * rim)
    cyan_band2 = np.clip((-nx * 0.62 - nz * 0.45 + 0.28), 0.0, 1.0) ** 1.85 * (0.48 + 0.52 * rim)
    cyan_foil = np.clip(cyan_band1 * 0.94 + cyan_band2 * 0.68, 0.0, 1.0)

    c_magenta = np.array([1.00, 0.10, 0.70], dtype=np.float32)
    c_cyan    = np.array([0.08, 0.78, 1.00], dtype=np.float32)

    body_col = body_col * (1.0 - pink_foil[:, :, None] * 0.74) + c_magenta[None, None, :] * (pink_foil[:, :, None] * 0.74)
    body_col = body_col * (1.0 - cyan_foil[:, :, None] * 0.72) + c_cyan[None, None, :] * (cyan_foil[:, :, None] * 0.72)

    # Subtle bright specular bevel kiss along facet edges
    edge_glint = np.exp(-((bary_edge_buf / 0.038) ** 2)) * 0.12
    body_col = np.clip(body_col + edge_glint[:, :, None], 0.0, 1.0)

    # ORM: True mirror chrome metallic (~0.92), glossy roughness (0.12-0.21), crisp cavity AO (0.55-1.0)
    body_ao = np.clip(1.0 - cav_pos * 0.44, 0.55, 1.0)
    body_rough = np.clip(0.140 + 0.065 * cav_pos - 0.028 * white_hit + (fid_buf - 0.5) * 0.025, 0.11, 0.21)
    body_metal = np.clip(0.920 - 0.035 * cav_pos, 0.88, 0.94)

    # Crisp neon foil rim sheen in emissive (keeps silver/magenta/cyan chrome bright & lively everywhere!)
    body_emi = np.clip(
        c_magenta[None, None, :] * (pink_foil[:, :, None] * 0.28)
        + c_cyan[None, None, :] * (cyan_foil[:, :, None] * 0.26)
        + c_bright_plat[None, None, :] * (white_hit[:, :, None] * 0.09),
        0.0, 0.38,
    )

    h_ripple = 0.5 + 0.05 * np.sin(px * 20.0 + pz * 16.0) * np.cos(py * 18.0 - pz * 14.0)
    body_nrm = _height_to_normal(h_ripple, strength=0.28)

    alb[body_mask] = body_col[body_mask]
    orm[body_mask, 0] = body_ao[body_mask]
    orm[body_mask, 1] = body_rough[body_mask]
    orm[body_mask, 2] = body_metal[body_mask]
    nrm[body_mask] = body_nrm[body_mask]
    emi[body_mask] = body_emi[body_mask]

    _dilate_uv_maps(body_mask, [alb, orm, nrm, emi], iters=8)

    # -----------------------------------------------------------------------
    # 2. PAINT RECESSED VIVID HOT-PINK EYES & WIDE CRESCENT GRIN
    #    Deep crimson-plum upper brow shadow + rich saturated electric hot-pink core +
    #    sleek subtle dark-plum pupil & pinpoint specular catchlights!
    # -----------------------------------------------------------------------
    def rect_grid(rect, pad_px=4):
        u0, v0, u1, v1 = rect
        x0 = max(0, int(math.floor(u0 * W)) - pad_px)
        x1 = min(W, int(math.ceil(u1 * W)) + pad_px)
        y0 = max(0, int(math.floor((1.0 - v1) * H)) - pad_px)
        y1 = min(H, int(math.ceil((1.0 - v0) * H)) + pad_px)
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
        U, Vg = np.meshgrid(xs, ys)
        lu = np.clip((U - u0) / max(1e-6, u1 - u0), 0.0, 1.0)
        lv = np.clip((Vg - v0) / max(1e-6, v1 - v0), 0.0, 1.0)
        return x0, y0, x1, y1, lu, lv

    for side, rect in [("L", face_meta["rect_eye_l"]), ("R", face_meta["rect_eye_r"])]:
        x0, y0, x1, y1, lu, lv = rect_grid(rect, pad_px=4)
        ex = (lu - 0.50) / 0.45
        ez = (lv - 0.60) / 0.35
        rad = np.sqrt(ex * ex + ez * ez)

        c_deep_brow = np.array([0.20, 0.002, 0.11], dtype=np.float32)
        c_hot_pink  = np.array([0.98, 0.01, 0.48], dtype=np.float32)
        c_neon_glow = np.array([1.00, 0.12, 0.68], dtype=np.float32)
        c_pupil     = np.array([0.10, 0.002, 0.08], dtype=np.float32)

        # Deep ruby-plum socket shadow under upper chrome brow & outer corners (exact chrome_splat.jpg!)
        upper_sh = np.clip((ez + 0.15) / 0.90, 0.0, 1.0) ** 1.30 * 0.84
        rim_sh = np.clip((rad - 0.58) / 0.42, 0.0, 1.0) ** 1.25 * 0.78
        sh = np.clip(upper_sh + rim_sh * 0.72, 0.0, 0.94)

        # Rich saturated electric hot-pink lower-center iris glow!
        glow_c = np.exp(-(((ex) / 0.54) ** 2 + ((ez + 0.36) / 0.36) ** 2))
        col = c_hot_pink[None, None, :] * (1.0 - 0.68 * glow_c[:, :, None]) + c_neon_glow[None, None, :] * (0.68 * glow_c[:, :, None])
        col = col * (1.0 - sh[:, :, None]) + c_deep_brow[None, None, :] * sh[:, :, None]

        # Subtle sleek dark-plum inner pupil tucked softly under upper lid
        px_off = +0.08 if side == "L" else -0.08
        p_dist = np.sqrt(((ex - px_off) / 0.15) ** 2 + ((ez - 0.22) / 0.24) ** 2)
        pupil_m = np.clip((1.0 - p_dist) / 0.44, 0.0, 1.0) ** 1.85
        col = col * (1.0 - pupil_m[:, :, None] * 0.58) + c_pupil[None, None, :] * (pupil_m[:, :, None] * 0.58)

        # Crisp jewel specular catchlights!
        glint1 = np.exp(-(((ex + 0.22) / 0.10) ** 2 + ((ez - 0.14) / 0.09) ** 2))
        glint2 = np.exp(-(((ex - 0.20) / 0.07) ** 2 + ((ez + 0.32) / 0.07) ** 2))
        glint = np.clip((glint1 * 1.15 + glint2 * 0.72 - 0.32) / 0.40, 0.0, 1.0)
        col = col * (1.0 - glint[:, :, None] * 0.90) + np.array([1.00, 0.90, 0.98], dtype=np.float32) * (glint[:, :, None] * 0.90)

        alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(1.0 - sh * 0.45, 0.55, 1.0)
        orm[y0:y1, x0:x1, 1] = 0.07
        orm[y0:y1, x0:x1, 2] = 0.05
        nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)

        emi_mask = np.clip((1.0 - sh * 0.88) * (1.0 - pupil_m * 0.75), 0.0, 1.0)
        emi[y0:y1, x0:x1] = np.clip(col * (0.42 + 0.55 * glow_c[:, :, None]) * emi_mask[:, :, None] + glint[:, :, None] * 0.55, 0.0, 0.92)

    # Mouth Grin: deep ruby-plum upper lip shadow -> radiant saturated neon-pink smile curve!
    x0, y0, x1, y1, lu, lv = rect_grid(face_meta["rect_mouth"], pad_px=4)
    mx = (lu - 0.50) / 0.45
    mz = (lv - 0.60) / 0.35
    mrad = np.sqrt(mx * mx + mz * mz)

    m_dark   = np.array([0.22, 0.002, 0.12], dtype=np.float32)
    m_pink   = np.array([0.96, 0.01, 0.46], dtype=np.float32)
    m_bright = np.array([1.00, 0.14, 0.66], dtype=np.float32)

    top_sh = np.clip((mz + 0.28) / 1.02, 0.0, 1.0) ** 1.30 * 0.82
    corner_sh = np.clip((mrad - 0.64) / 0.36, 0.0, 1.0) ** 1.25 * 0.68
    m_sh = np.clip(top_sh + corner_sh * 0.60, 0.0, 0.92)
    bot_glow = np.exp(-(((mx) / 0.65) ** 2 + ((mz + 0.48) / 0.38) ** 2))

    mcol = m_pink[None, None, :] * (1.0 - 0.64 * bot_glow[:, :, None]) + m_bright[None, None, :] * (0.64 * bot_glow[:, :, None])
    mcol = mcol * (1.0 - m_sh[:, :, None]) + m_dark[None, None, :] * m_sh[:, :, None]

    lip_spec = np.exp(-(((mx) / 0.48) ** 2 + ((mz + 0.68) / 0.10) ** 2)) * 0.30
    mcol = np.clip(mcol + lip_spec[:, :, None] * np.array([1.00, 0.72, 0.92], dtype=np.float32), 0.0, 1.0)

    alb[y0:y1, x0:x1] = mcol
    orm[y0:y1, x0:x1, 0] = np.clip(1.0 - m_sh * 0.45, 0.55, 1.0)
    orm[y0:y1, x0:x1, 1] = 0.09
    orm[y0:y1, x0:x1, 2] = 0.04
    nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
    emi[y0:y1, x0:x1] = np.clip(mcol * (0.34 + 0.50 * bot_glow[:, :, None]) * (1.0 - m_sh[:, :, None] * 0.82), 0.0, 0.85)

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_ChromeSplat)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (520, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-420, 20)
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-120, 20)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (200, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3. Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.55
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — vivid neon pink eyes + subtle iridescent foil sheen)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.90

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(res_x: int, res_y: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("ChromeSplat_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
    bg_cam.inputs["Strength"].default_value = 1.0
    # Balanced studio ambient so metallic chrome softbox reflections pop without crushing lower facets!
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.36, 0.38, 0.44, 1.0)
    bg_env.inputs["Strength"].default_value = 0.68
    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    # Crisp high-contrast studio chrome softboxes + lower bounce card (matches chrome_splat.jpg brilliance!)
    add_area_light("Key_FL",    (-1.65, -2.00, 2.05), t, 220.0, 1.20, (1.00, 0.99, 1.00))
    add_area_light("Fill_FR",   ( 2.05, -1.65, 1.45), t, 145.0, 1.30, (0.76, 0.94, 1.00))
    add_area_light("Fill_Low",  ( 0.00, -1.95, -0.35), t,  95.0, 1.80, (1.00, 0.84, 0.95))
    add_area_light("Rim_BL",    (-1.55,  2.10, 1.85), t, 185.0, 1.35, (1.00, 0.78, 0.94))
    add_area_light("Rim_BR",    ( 1.95,  1.65, 1.35), t, 130.0, 1.30, (0.78, 0.95, 1.00))
    add_area_light("Top_Spec",  ( 0.20, -0.65, 2.35), t, 130.0, 0.95, (1.00, 1.00, 1.00))


def make_camera(loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new("Proof_Cam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("Proof_Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.17, 0.21), roughness=0.82):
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


def render_proof_sheet(glb_path: Path, out_path: Path, tri_count: int):
    PANEL = 512
    tmp_dir = Path(tempfile.mkdtemp(prefix="chrome_splat_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

    def render_view(name, loc, tgt, lens=48.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    im_3q = render_view("matched_3q", (-0.50, -1.78, 0.54), (0.0, 0.0, 0.48), lens=48.0)
    im_front = render_view("front", (0.0, -1.85, 0.48), (0.0, 0.0, 0.48), lens=48.0)
    im_back_3q = render_view("side_back", (1.32, 1.34, 0.58), (0.0, 0.0, 0.48), lens=48.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "chrome_splat":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    ov = np.array([orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices])
    obmin, obmax = ov.min(axis=0), ov.max(axis=0)
    odims = obmax - obmin
    oscl = float(odims.max())
    ocx, ocy, ozmin = 0.5 * (obmin[0] + obmax[0]), 0.5 * (obmin[1] + obmax[1]), float(obmin[2])
    for v in orig_obj.data.vertices:
        p = orig_obj.matrix_world @ v.co
        v.co = Vector(((p.x - ocx) / oscl, (p.y - ocy) / oscl, (p.z - ozmin) / oscl))
    orig_obj.matrix_world = Matrix.Identity(4)
    orig_obj.data.update()
    orig_obj.name = "chrome_splat_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.58
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    def annotate_cart(img, left_lbl, right_lbl):
        out = img.copy()
        draw = ImageDraw.Draw(out)
        w, h = out.size
        f = load_font(12, bold=True)
        for txt, cx in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(136, 124, 165))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: loop.glb ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: loop.glb (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (chrome_splat.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 19, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 26, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 108, 156), width=2)
    f_title = load_font(21, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Mercurial (chrome_splat, Gallery #5, Ink Parade) — Neon Vendor Sculpt Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(192, 186, 212), font=f_sub,
    )

    row_meta = [
        ("COLOR", (64, 46, 102), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(240, 236, 252, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 34, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 234, 248), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(88, 80, 114), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Sculpting low-poly Mercurial (chrome_splat) mesh...")
    obj, norm_verts, all_tris, all_uvs, all_roles, shells_info, face_meta = build_chrome_body_and_face()
    total_tris = len(all_tris)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris:")
    for s in shells_info:
        print(f"        - {s['name']}: {s['tris']} tris, {s['verts']} verts")

    print("[2/6] Baking seamless 3D reflection-mapped 4 x 1024x1024 PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(
        norm_verts, all_tris, all_uvs, all_roles, face_meta
    )
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean OPAQUE glTF 2.0 chrome_splat.glb...")
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
        export_extras=True,
    )

    print("[4/6] Running check-sculpt.mjs + neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print("      check-sculpt.mjs exit:", cs_proc.returncode)
    for ln in cs_proc.stdout.splitlines():
        print("       ", ln)

    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    print("[5/6] Writing metrics.json...")
    dims_new = preflight_json["dims_blender"]
    footprint_deltas = [round(abs(a - b), 4) for a, b in zip(dims_new, ORIG_DIMS_BLENDER)]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Mercurial",
        "gallery_source": 5,
        "scale_tier": "mini",
        "collection": "Ink Parade",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight_json["triangles"],
        "raw_gltf_vertices": preflight_json["raw_vertices"],
        "welded_1e5_vertices": preflight_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_json["welded_topology"]["welded_shells"],
        "materials": preflight_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": preflight_json["extras"],
        "bbox_min_blender_xyz": preflight_json["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_json["bbox_max_blender"],
        "dimensions_blender_xyz": dims_new,
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_json["welded_topology"],
        "normals": preflight_json["normals"],
        "self_intersections": preflight_json["self_intersections"],
        "assemblies": preflight_json["assemblies"],
        "uvs": preflight_json["uvs"],
        "preflight_all_passed": preflight_json["all_passed"],
        "preflight_checks": preflight_json["checks"],
        "file_size_bytes": preflight_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_loop_glb": {
            "original_loop_triangles": ORIG_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": dims_new,
            "footprint_abs_delta_xyz": footprint_deltas,
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()

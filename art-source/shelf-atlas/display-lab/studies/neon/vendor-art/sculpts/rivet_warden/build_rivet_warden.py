#!/usr/bin/env python3
"""
Build script for Neon Low-Poly Save Sparky Sculpt:
  Asset:   rivet_warden (Rivet Warden)
  Source:  Gallery #49 (robotShop, scenery/station.glb, 1,375 raw tris, 0 glass nodes, 2 pickable placements)
  Output:  rivet_warden.glb, metrics.json, preflight.json, proof_sheet.png, textures/*

Contract:
  - 1 scene, 1 node ("rivet_warden"), 1 mesh, 1 OPAQUE PBR material ("M_RivetWarden")
  - extras: {"model": "rivet_warden", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - 4x 1024x1024 PNG textures packed in GLB + saved under textures/ (6px UV gutter dilation)
  - Explicit outward cap/plate winding verification on all flat soles, rivets, pods, barrels & hull plates
  - Zero-defect 12/12 neon_preflight.py PASS, check-sculpt.mjs exit 0, & check-vendor-mesh.mjs PASS
"""

import os
import sys
import json
import math
import shutil
import tempfile
import subprocess
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path("/home/antigravity/TmTvrn/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rivet_warden")
TEX_DIR = OUT_DIR / "textures"
GLB_PATH = OUT_DIR / "rivet_warden.glb"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_PATH = OUT_DIR / "proof_sheet.png"

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
REF_IMG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/rivet_warden.jpg"
PACKED_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs")
VENV_PY = "/home/antigravity/.neon-tools/.venv/bin/python"

TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Watertight Hard-Surface Mesh Helpers (with Explicit Outward Cap Checks)
# ---------------------------------------------------------------------------

def make_uv_grid_quads(verts, rings, segs, cap_bottom=True, cap_top=True):
    """Watertight triangulated loft faces + strictly non-overlapping per-face UVs in [0,1]^2."""
    faces = []
    face_uvs = []
    ring_start = 1 if cap_bottom else 0
    total_v_steps = (rings - 1) + (1 if cap_bottom else 0) + (1 if cap_top else 0)
    v_offset = 1 if cap_bottom else 0

    if cap_bottom:
        v0 = 0.0
        v1 = 1.0 / total_v_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = s / segs, (s + 1) / segs
            um = 0.5 * (u0 + u1)
            faces.append([0, ring_start + sn, ring_start + s])
            face_uvs.append([(um, v0), (u1, v1), (u0, v1)])

    for r in range(rings - 1):
        va = (r + v_offset) / total_v_steps
        vb = (r + 1 + v_offset) / total_v_steps
        r0 = ring_start + r * segs
        r1 = ring_start + (r + 1) * segs
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = s / segs, (s + 1) / segs
            a, b, c, d = r0 + s, r0 + sn, r1 + sn, r1 + s
            faces.append([a, b, c])
            face_uvs.append([(u0, va), (u1, va), (u1, vb)])
            faces.append([a, c, d])
            face_uvs.append([(u0, va), (u1, vb), (u0, vb)])

    if cap_top:
        np_idx = len(verts) - 1
        r_last = ring_start + (rings - 1) * segs
        va = (rings - 1 + v_offset) / total_v_steps
        vb = 1.0
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1 = s / segs, (s + 1) / segs
            um = 0.5 * (u0 + u1)
            faces.append([r_last + s, r_last + sn, np_idx])
            face_uvs.append([(u0, va), (u1, va), (um, vb)])

    return faces, face_uvs


def _fix_and_verify_winding(verts, faces, face_uvs, south_cap_count=0, north_cap_count=0, axis_vec=None):
    """
    Guarantee positive signed volume AND explicitly assert outward normals on bottom/top caps
    (critical for flat soles, rivets, pods, barrels, and beveled hull caps!).
    """
    vol = 0.0
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        vol += v0.dot(v1.cross(v2)) / 6.0
    if vol < 0.0:
        faces = [list(reversed(f)) for f in faces]
        face_uvs = [list(reversed(uv)) for uv in face_uvs]
        vol = -vol

    if axis_vec is not None and south_cap_count > 0:
        ax = axis_vec.normalized()
        for f in faces[:south_cap_count]:
            fn = (verts[f[1]] - verts[f[0]]).cross(verts[f[2]] - verts[f[0]])
            if fn.length > 1e-10:
                assert fn.dot(ax) < 0.0, f"South cap normal inverted! dot={fn.dot(ax)}"
    if axis_vec is not None and north_cap_count > 0:
        ax = axis_vec.normalized()
        for f in faces[-north_cap_count:]:
            fn = (verts[f[1]] - verts[f[0]]).cross(verts[f[2]] - verts[f[0]])
            if fn.length > 1e-10:
                assert fn.dot(ax) > 0.0, f"North cap normal inverted! dot={fn.dot(ax)}"
    return verts, faces, face_uvs, vol


def make_lathe(profile_rz, segs=8, center=(0, 0, 0), rot_euler=(0, 0, 0),
               scale_xy=(1.0, 1.0), phase_rad=0.0, ring_fn=None):
    """Watertight closed lathe with verified outward caps (supports recessed bore profiles!)."""
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy = scale_xy

    z_bot, z_top = profile_rz[0][1], profile_rz[-1][1]
    verts = [rot_m @ Vector((0.0, 0.0, z_bot)) + Vector((cx, cy, cz))]
    for ri, (rad, z) in enumerate(profile_rz):
        r_eff = max(rad, 1e-4)
        for s in range(segs):
            th = (2.0 * math.pi * s / segs) + math.pi + phase_rad
            v_loc = Vector((r_eff * math.sin(th) * sx, -r_eff * math.cos(th) * sy, z))
            if ring_fn is not None:
                v_loc = ring_fn(v_loc, ri, s, th)
            verts.append(rot_m @ v_loc + Vector((cx, cy, cz)))
    verts.append(rot_m @ Vector((0.0, 0.0, z_top)) + Vector((cx, cy, cz)))
    faces, face_uvs = make_uv_grid_quads(verts, len(profile_rz), segs, cap_bottom=True, cap_top=True)
    local_z = rot_m @ Vector((0.0, 0.0, 1.0))
    return _fix_and_verify_winding(verts, faces, face_uvs, south_cap_count=segs, north_cap_count=segs, axis_vec=local_z)


def make_sphere(center, radius, segs=12, rings=6, scale=(1, 1, 1), rot_euler=(0, 0, 0), deform_fn=None):
    cx, cy, cz = center
    rot_m = Euler(rot_euler, 'XYZ').to_matrix()
    sx, sy, sz = scale

    verts = [rot_m @ Vector((0.0, 0.0, -radius * sz)) + Vector((cx, cy, cz))]
    for r in range(1, rings):
        phi = -0.5 * math.pi + math.pi * r / rings
        rr = radius * math.cos(phi)
        zz = radius * math.sin(phi) * sz
        for s in range(segs):
            th = (2.0 * math.pi * s / segs) + math.pi
            v_loc = Vector((rr * math.sin(th) * sx, -rr * math.cos(th) * sy, zz))
            if deform_fn is not None:
                v_loc = deform_fn(v_loc, phi, th)
            verts.append(rot_m @ v_loc + Vector((cx, cy, cz)))
    verts.append(rot_m @ Vector((0.0, 0.0, radius * sz)) + Vector((cx, cy, cz)))
    faces, face_uvs = make_uv_grid_quads(verts, rings - 1, segs, cap_bottom=True, cap_top=True)
    return _fix_and_verify_winding(verts, faces, face_uvs)


def make_bevel_box(size_xyz, center=(0, 0, 0), rot_euler=(0, 0, 0),
                   top_scale=(1.0, 1.0), bot_scale=(1.0, 1.0), bevel_z=0.0):
    """Watertight hard-surface rectangular/trapezoidal armor block with verified outward caps."""
    wx, wy, wz = size_xyz
    hz = 0.5 * wz
    # segs=4 rotated by pi/4 puts flat sides parallel to ±X and ±Y (radius = half_dim * sqrt(2))
    s2 = math.sqrt(2.0) * 0.5
    if bevel_z > 1e-5 and bevel_z * 2.5 < wz:
        # 4-ring beveled top/bottom chamfer block
        prof = [
            (s2 * 0.88, -hz),
            (s2 * 1.00, -hz + bevel_z),
            (s2 * 1.00,  hz - bevel_z),
            (s2 * 0.88,  hz),
        ]
        n_rings = 4
    else:
        prof = [(s2, -hz), (s2, hz)]
        n_rings = 2

    def taper_fn(v, ri, si, th):
        t = ri / max(n_rings - 1, 1)
        sx = bot_scale[0] * (1.0 - t) + top_scale[0] * t
        sy = bot_scale[1] * (1.0 - t) + top_scale[1] * t
        v.x *= sx
        v.y *= sy
        return v

    return make_lathe(
        prof, segs=4, center=center, rot_euler=rot_euler,
        scale_xy=(wx, wy), phase_rad=math.pi * 0.25, ring_fn=taper_fn
    )


def make_extruded_poly_x(poly_yz, half_x, bevel_x=0.045, bevel_in=0.84, center=(0, 0, 0)):
    """
    Watertight chamfered hard-surface hull extruded along X from a 2D (Y, Z) polygon!
    Guaranteed positive signed volume, verified outward ±X side caps, and crisp UV mapping
    where side caps live cleanly in v in [0..0.25] & [0.75..1.0] and front/top/back/bottom
    armor faces wrap cleanly around u in [0..1], v in [0.25..0.75]!
    """
    cx, cy, cz = center
    n = len(poly_yz)
    assert n >= 3
    # Compute 2D polygon centroid for inset bevel scaling
    my = sum(p[0] for p in poly_yz) / n
    mz = sum(p[1] for p in poly_yz) / n

    rings_spec = [
        (-half_x,            bevel_in),
        (-half_x + bevel_x,  1.0),
        ( half_x - bevel_x,  1.0),
        ( half_x,            bevel_in),
    ]
    verts = [Vector((cx - half_x, cy + my, cz + mz))]
    for x_off, sc in rings_spec:
        for (py, pz) in poly_yz:
            vy = cy + my + (py - my) * sc
            vz = cz + mz + (pz - mz) * sc
            verts.append(Vector((cx + x_off, vy, vz)))
    verts.append(Vector((cx + half_x, cy + my, cz + mz)))

    faces, face_uvs = make_uv_grid_quads(verts, len(rings_spec), n, cap_bottom=True, cap_top=True)
    return _fix_and_verify_winding(verts, faces, face_uvs, south_cap_count=n, north_cap_count=n, axis_vec=Vector((1, 0, 0)))


def make_strut(p0, p1, w_x=0.055, w_y=0.055, segs=4):
    """Watertight angular steel leg/handle strut connecting p0 -> p1 with verified caps."""
    v0, v1 = Vector(p0), Vector(p1)
    d = v1 - v0
    L = d.length
    mid = 0.5 * (v0 + v1)
    q = d.normalized().to_track_quat('Z', 'X')
    s2 = math.sqrt(2.0) * 0.5 if segs == 4 else 0.5
    ph = math.pi * 0.25 if segs == 4 else 0.0
    return make_lathe(
        [(s2, -0.5 * L), (s2, 0.5 * L)],
        segs=segs, center=mid, rot_euler=q.to_euler('XYZ'),
        scale_xy=(w_x, w_y), phase_rad=ph
    )


# ---------------------------------------------------------------------------
# Assemble Complete Rivet Warden (rivet_warden) Geometry
# ---------------------------------------------------------------------------

def build_all_shells():
    """
    Construct all watertight hard-surface shells for Rivet Warden (`rivet_warden`).
    Matches `rivet_warden.jpg` & packed `station.glb` footprint (~0.78 x 0.72 x 1.00,
    grounded flat on Z=0.0, facing -Y Blender / +Z glTF):
      - Chamfered octagonal olive-drab armored mech chassis with safety-orange/black hazard chin
        & 3 cream diagonal side stripe markings
      - Top orange-beveled hatch plate + rear-top U-shaped gunmetal steel lifting handle (Z_max = 1.0)
      - Recessed dark gunmetal cyclops optic bezel + glowing glossy crimson-red domed lens
        + fierce slanted olive-drab riveted eyebrow visor hood
      - Trapezoidal gunmetal mouth frame with 5 real 3D recessed vertical vent bars
      - Twin side-mounted beveled safety-orange hexagonal weapon pods with recessed hollow-bore
        dark gunmetal hexagonal blaster barrels
      - Twin reverse-jointed industrial mech walker legs (angled hip, olive/orange thigh,
        cylindrical knee drum, reverse shin, flat-bottomed armored stomper foot with chipped
        safety-orange front toe-cap + rear stabilizer heel grounded squarely at Z=0.000)
      - 10 real 3D metallic hex-nut rivets across front armor, brow hood, top hatch & weapon pods
    """
    shells = []

    def add_shell(name, role, result):
        verts, faces, face_uvs, vol = result[:4]
        shells.append({
            "name": name,
            "role": role,
            "verts": verts,
            "faces": faces,
            "face_uvs": face_uvs,
            "vol": vol,
        })

    # =========================================================================
    # 1. CHAMFERED OCTAGONAL OLIVE-DRAB ARMORED MECH CHASSIS (Z = 0.40 .. 0.90)
    # =========================================================================
    # Side profile polygon in (Y, Z) — notice exact angled front/chin/top/back silhouette!
    # Ordered counter-clockwise looking from +X toward -X:
    # Front-top -> Front-mid -> Front-chin -> Bottom-front -> Bottom-rear -> Rear-lower -> Rear-upper -> Top-rear -> Top-front
    hull_poly_yz = [
        (-0.215, 0.755),  # 0: front upper shoulder corner
        (-0.238, 0.560),  # 1: front mid cheek corner
        (-0.180, 0.422),  # 2: lower front hazard chin corner
        (-0.070, 0.395),  # 3: underside front
        ( 0.140, 0.415),  # 4: underside rear
        ( 0.258, 0.575),  # 5: rear mid bustle corner
        ( 0.235, 0.785),  # 6: rear upper corner
        ( 0.085, 0.892),  # 7: top rear deck
        (-0.105, 0.892),  # 8: top front deck
    ]
    add_shell("chassis_hull", "olive_hull", make_extruded_poly_x(
        hull_poly_yz, half_x=0.258, bevel_x=0.052, bevel_in=0.84, center=(0.0, 0.0, 0.0)
    ))

    # =========================================================================
    # 2. TOP SAFETY-ORANGE HATCH CAP & REAR STEEL LIFTING GRAB-HANDLE (Z -> 1.00)
    # =========================================================================
    add_shell("top_hatch", "orange_hatch", make_bevel_box(
        size_xyz=(0.155, 0.165, 0.052), center=(0.0, -0.025, 0.905),
        top_scale=(0.76, 0.78), bot_scale=(1.04, 1.04), bevel_z=0.012
    ))

    # Rear-top gunmetal U-shaped lifting handle peaking cleanly at Z = 1.000!
    hx = 0.058  # slightly offset right like rivet_warden.jpg for iconic 3/4 read!
    add_shell("handle_base_f", "gunmetal_dark", make_bevel_box(
        size_xyz=(0.068, 0.068, 0.036), center=(hx, 0.082, 0.888),
        top_scale=(0.82, 0.82), bot_scale=(1.05, 1.05)
    ))
    add_shell("handle_post_f", "gunmetal_steel", make_strut(
        (hx, 0.082, 0.892), (hx, 0.092, 0.996), w_x=0.026, w_y=0.028
    ))
    add_shell("handle_post_b", "gunmetal_steel", make_strut(
        (hx, 0.202, 0.820), (hx, 0.205, 0.972), w_x=0.026, w_y=0.028
    ))
    add_shell("handle_bar_top", "gunmetal_steel", make_strut(
        (hx, 0.078, 0.992), (hx, 0.218, 0.966), w_x=0.026, w_y=0.028
    ))

    # =========================================================================
    # 3. HERO CYCLOPS RED OPTIC EYE + BEZEL + SLANTED SCOWLING BROW VISOR HOOD!
    # =========================================================================
    eye_c = Vector((0.0, -0.228, 0.692))
    # Thick circular beveled dark gunmetal optic housing collar facing -Y!
    bezel_prof = [
        (0.118, -0.055),  # embedded deeply into chassis_hull
        (0.118,  0.024),
        (0.104,  0.044),  # chamfered front outer rim
        (0.088,  0.044),
        (0.084,  0.012),  # recessed optic socket wall
    ]
    add_shell("eye_bezel", "gunmetal_bezel", make_lathe(
        bezel_prof, segs=14, center=eye_c, rot_euler=(math.radians(90), 0.0, 0.0)
    ))

    # Glossy domed glowing CRIMSON-RED cyclops optic lens nestled snugly inside bezel!
    add_shell("eye_lens", "red_optic", make_sphere(
        center=(0.0, -0.242, 0.692), radius=0.088, segs=14, rings=6, scale=(1.0, 0.56, 1.0)
    ))

    # Signature fierce slanted olive-drab armored eyebrow hood bolted across upper eye!
    # Lowered snugly over top ~35% of crimson optic with crisp slanted scowl matching rivet_warden.jpg!
    add_shell("eye_hood", "olive_hood", make_bevel_box(
        size_xyz=(0.242, 0.082, 0.104), center=(-0.004, -0.246, 0.746),
        rot_euler=(math.radians(-14), math.radians(-14), 0.0),
        top_scale=(0.72, 0.78), bot_scale=(1.04, 1.04), bevel_z=0.015
    ))

    # =========================================================================
    # 4. TRAPEZOIDAL GUNMETAL MOUTH GRILLE + 5 REAL 3D VERTICAL VENT BARS!
    # =========================================================================
    grille_c = Vector((0.0, -0.232, 0.540))
    add_shell("grille_frame", "gunmetal_grille", make_bevel_box(
        size_xyz=(0.252, 0.058, 0.108), center=grille_c,
        rot_euler=(math.radians(10), 0.0, 0.0),
        top_scale=(0.80, 0.92), bot_scale=(1.06, 1.02), bevel_z=0.014
    ))
    add_shell("grille_back", "grille_void", make_bevel_box(
        size_xyz=(0.200, 0.022, 0.074), center=(0.0, -0.256, 0.540),
        rot_euler=(math.radians(10), 0.0, 0.0),
        top_scale=(0.80, 1.0), bot_scale=(1.02, 1.0)
    ))
    for bi, bx in enumerate([-0.074, -0.037, 0.0, 0.037, 0.074]):
        add_shell(f"grille_bar_{bi}", "gunmetal_bar", make_bevel_box(
            size_xyz=(0.020, 0.028, 0.078), center=(bx, -0.265, 0.540),
            rot_euler=(math.radians(10), 0.0, 0.0)
        ))

    # =========================================================================
    # 5. TWIN SAFETY-ORANGE HEXAGONAL WEAPON PODS + RECESSED HOLLOW BLASTER BARRELS
    # =========================================================================
    for sgn, tag in [(-1, "l"), (+1, "r")]:
        pod_c = Vector((sgn * 0.276, -0.105, 0.578))
        pod_prof = [
            (0.095, -0.095),
            (0.114, -0.068),
            (0.114,  0.068),
            (0.095,  0.095),
        ]
        add_shell(f"pod_{tag}", "orange_pod", make_lathe(
            pod_prof, segs=6, center=pod_c,
            rot_euler=(math.radians(90), 0.0, 0.0),
            scale_xy=(0.86, 1.02), phase_rad=math.radians(30)
        ))

        bar_c = Vector((sgn * 0.282, -0.175, 0.578))
        bar_prof = [
            (0.064, -0.035),
            (0.064,  0.175),
            (0.060,  0.184),
            (0.044,  0.184),
            (0.040,  0.125),
        ]
        add_shell(f"barrel_{tag}", "gunmetal_barrel", make_lathe(
            bar_prof, segs=6, center=bar_c,
            rot_euler=(math.radians(90), 0.0, 0.0),
            scale_xy=(1.0, 1.0), phase_rad=math.radians(30)
        ))

    # =========================================================================
    # 6. TWIN REVERSE-JOINTED INDUSTRIAL MECH LEGS & FLAT ORANGE-TOED STOMPER FEET
    #    Grounded squarely on Z = 0.000 (verified outward bottom caps!)
    # =========================================================================
    leg_configs = [
        ("l", -1,  0.018),
        ("r", +1, -0.018),
    ]
    for tag, sgn, y_off in leg_configs:
        hip_a = Vector((sgn * 0.135,  0.025 + y_off, 0.435))
        hip_b = Vector((sgn * 0.212, -0.012 + y_off, 0.352))
        knee  = Vector((sgn * 0.236, -0.095 + y_off, 0.278))
        ankle = Vector((sgn * 0.205,  0.012 + y_off, 0.092))
        fx, fy = sgn * 0.205, -0.020 + y_off

        add_shell(f"hip_{tag}", "gunmetal_dark", make_strut(
            hip_a, hip_b, w_x=0.068, w_y=0.068
        ))

        add_shell(f"thigh_{tag}", "olive_orange_leg", make_strut(
            hip_b + Vector((0, 0.012, 0.015)), knee + Vector((0, -0.012, -0.010)),
            w_x=0.078, w_y=0.088
        ))

        add_shell(f"knee_{tag}", "gunmetal_drum", make_lathe(
            [(0.054, -0.054), (0.060, -0.042), (0.060, 0.042), (0.054, 0.054)],
            segs=10, center=knee + Vector((sgn * 0.016, 0.0, 0.0)),
            rot_euler=(0.0, math.radians(90), 0.0)
        ))

        add_shell(f"shin_{tag}", "olive_shin", make_strut(
            knee + Vector((-sgn * 0.006, 0.008, -0.012)), ankle + Vector((0.0, 0.0, -0.018)),
            w_x=0.072, w_y=0.080
        ))

        foot_prof = [
            (0.086, 0.000),  # flat sole bottom strictly at Z = 0.000!
            (0.092, 0.024),
            (0.078, 0.092),
            (0.058, 0.118),
        ]
        def foot_shape(v, ri, si, th):
            if v.y < 0:
                v.y *= (1.44 - 0.18 * ri)
            else:
                v.y *= 0.85
            return v

        add_shell(f"foot_{tag}", "orange_foot", make_lathe(
            foot_prof, segs=4, center=(fx, fy - 0.025, 0.0),
            rot_euler=(0.0, 0.0, math.radians(-sgn * 6.0)),
            scale_xy=(1.10, 1.12), phase_rad=math.pi * 0.25, ring_fn=foot_shape
        ))

        heel_prof = [
            (0.064, 0.000),  # flat heel sole strictly at Z = 0.000!
            (0.066, 0.028),
            (0.054, 0.076),
        ]
        add_shell(f"heel_{tag}", "orange_heel", make_lathe(
            heel_prof, segs=4, center=(fx, fy + 0.082, 0.0),
            rot_euler=(0.0, 0.0, math.radians(-sgn * 6.0)),
            scale_xy=(1.04, 1.05), phase_rad=math.pi * 0.25
        ))

    # =========================================================================
    # 7. CRISP 3D CREAM-TAN DIAGONAL SIDE STRIPES (///) ON BOTH UPPER HULL FLANKS
    # =========================================================================
    for sgn, tag in [(-1, "l"), (+1, "r")]:
        for si, sy in enumerate([-0.032, 0.024, 0.080]):
            add_shell(f"stripe_{tag}_{si}", "cream_stripe", make_bevel_box(
                size_xyz=(0.012, 0.028, 0.095),
                center=(sgn * 0.254, sy, 0.728),
                rot_euler=(math.radians(16), 0.0, 0.0)
            ))

    # =========================================================================
    # 8. 14 REAL 3D METALLIC HEX RIVETS (Front Armor, Eye Hood, Top Hatch, Pods)
    # =========================================================================
    rivet_specs = [
        ("rivet_0",  (-0.175, -0.214, 0.785), (78, 0, 0), 0.017),   # Front top-left
        ("rivet_1",  ( 0.175, -0.214, 0.785), (78, 0, 0), 0.017),   # Front top-right
        ("rivet_2",  (-0.188, -0.236, 0.562), (90, 0, 0), 0.016),   # Front mid-left
        ("rivet_3",  ( 0.188, -0.236, 0.562), (90, 0, 0), 0.016),   # Front mid-right
        ("rivet_4",  (-0.132, -0.194, 0.448), (118, 0, 0), 0.016),  # Front lower-left
        ("rivet_5",  (-0.088, -0.268, 0.728), (76, -14, 0), 0.015), # Eye brow hood left
        ("rivet_6",  ( 0.076, -0.264, 0.766), (76, -14, 0), 0.015), # Eye brow hood right
        ("rivet_7",  (-0.045, -0.078, 0.922), (0, 0, 0), 0.015),    # Top orange hatch
        ("rivet_8",  (-0.362, -0.145, 0.585), (0, -90, 0), 0.013),  # Left pod rivet front
        ("rivet_9",  (-0.362, -0.105, 0.585), (0, -90, 0), 0.013),  # Left pod rivet mid
        ("rivet_10", (-0.362, -0.065, 0.585), (0, -90, 0), 0.013),  # Left pod rivet rear
        ("rivet_11", ( 0.362, -0.145, 0.585), (0,  90, 0), 0.013),  # Right pod rivet front
        ("rivet_12", ( 0.362, -0.105, 0.585), (0,  90, 0), 0.013),  # Right pod rivet mid
        ("rivet_13", ( 0.362, -0.065, 0.585), (0,  90, 0), 0.013),  # Right pod rivet rear
    ]
    for rname, rpos, (rx, ry, rz), rrad in rivet_specs:
        add_shell(rname, "steel_rivet", make_lathe(
            [(rrad * 1.05, -0.012), (rrad * 1.00, 0.008), (rrad * 0.72, 0.016)],
            segs=6, center=rpos, rot_euler=(math.radians(rx), math.radians(ry), math.radians(rz))
        ))

    return shells


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Layout (>= 12px Spacing for 6px Dilation)
# ---------------------------------------------------------------------------

def assign_uv_rects(shells):
    """Assign guaranteed non-overlapping [u0, v0, u1, v1] rectangles in [0.008, 0.992]^2."""
    rects = {}

    # Row 1 (V: 0.675 .. 0.990): Hero Chamfered Olive Mech Hull + Twin Orange Weapon Pods (3 shells)
    rects["chassis_hull"] = (0.008, 0.675, 0.570, 0.990)
    rects["pod_l"]        = (0.584, 0.675, 0.781, 0.990)
    rects["pod_r"]        = (0.795, 0.675, 0.992, 0.990)

    # Row 2 (V: 0.455 .. 0.661): Eye Lens, Eye Bezel, Eye Hood, Top Hatch, Twin Barrels (6 shells)
    row2 = ["eye_lens", "eye_bezel", "eye_hood", "top_hatch", "barrel_l", "barrel_r"]
    w2 = (0.992 - 0.008 - (len(row2) - 1) * 0.013) / len(row2)
    xc = 0.008
    for nm in row2:
        rects[nm] = (xc, 0.455, xc + w2, 0.661)
        xc += w2 + 0.013

    # Row 3 (V: 0.275 .. 0.441): Legs & Stomper Feet (10 shells)
    row3 = [
        "thigh_l", "thigh_r", "shin_l", "shin_r",
        "foot_l", "foot_r", "heel_l", "heel_r",
        "knee_l", "knee_r"
    ]
    w3 = (0.992 - 0.008 - (len(row3) - 1) * 0.013) / len(row3)
    xc = 0.008
    for nm in row3:
        rects[nm] = (xc, 0.275, xc + w3, 0.441)
        xc += w3 + 0.013

    # Row 4 (V: 0.165 .. 0.262): Hips, Grille, Handle Parts, 6 Cream Side Stripes (14 shells)
    row4 = [
        "hip_l", "hip_r", "grille_frame", "grille_back",
        "handle_base_f", "handle_post_f", "handle_post_b", "handle_bar_top",
        "stripe_l_0", "stripe_l_1", "stripe_l_2",
        "stripe_r_0", "stripe_r_1", "stripe_r_2"
    ]
    w4 = (0.992 - 0.008 - (len(row4) - 1) * 0.012) / len(row4)
    xc = 0.008
    for nm in row4:
        rects[nm] = (xc, 0.165, xc + w4, 0.262)
        xc += w4 + 0.012

    # Row 5 (V: 0.008 .. 0.151): 5 Grille Bars + 14 Steel Rivets (19 shells -> split cleanly across 2 sub-rows!)
    row5a = [f"grille_bar_{i}" for i in range(5)] + [f"rivet_{i}" for i in range(5)]
    w5a = (0.992 - 0.008 - (len(row5a) - 1) * 0.012) / len(row5a)
    xc = 0.008
    for nm in row5a:
        rects[nm] = (xc, 0.084, xc + w5a, 0.151)
        xc += w5a + 0.012

    row5b = [f"rivet_{i}" for i in range(5, 14)]
    w5b = (0.992 - 0.008 - (len(row5b) - 1) * 0.012) / len(row5b)
    xc = 0.008
    for nm in row5b:
        rects[nm] = (xc, 0.008, xc + w5b, 0.071)
        xc += w5b + 0.012

    for s in shells:
        assert s["name"] in rects, f"Missing UV rect for {s['name']}"
        s["rect"] = [round(x, 4) for x in rects[s["name"]]]
    return rects


# ---------------------------------------------------------------------------
# Procedural 4x 1024x1024 PBR Texture Painting (6px UV Gutter Dilation)
# ---------------------------------------------------------------------------

def _hash_noise(u, v, scale=32.0, seed=1.0):
    x = u * scale + seed * 17.3
    y = v * scale + seed * 31.7
    ix, iy = np.floor(x), np.floor(y)
    fx, fy = x - ix, y - iy
    fx = fx * fx * (3.0 - 2.0 * fx)
    fy = fy * fy * (3.0 - 2.0 * fy)

    def h(a, b):
        val = np.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453
        return val - np.floor(val)

    n00, n10 = h(ix, iy), h(ix + 1, iy)
    n01, n11 = h(ix, iy + 1), h(ix + 1, iy + 1)
    return (n00 * (1 - fx) + n10 * fx) * (1 - fy) + (n01 * (1 - fx) + n11 * fx) * fy


def paint_pbr_textures(shells):
    """
    Paint 4x 1024x1024 PNG PBR textures with 6px UV gutter dilation (zero cross-material seam bleed):
      - Military olive-drab chipped painted steel (#5F6C30) with brushed metallic edge wear,
        safety-orange & dark charcoal diagonal hazard stripes on the lower front chin
      - Crisp warm cream-tan 3D diagonal stripe markings (///) on both upper hull flanks
      - Vibrant safety-orange chipped armor (#EC6F14) on top hatch, weapon pods, thighs & sloped toes
      - Heavy brushed dark gunmetal steel (#4B4B48) & warm pewter-tan mouth grille (#8E856B)
      - Glossy glowing crimson-red cyclops optic eye (#FF1E0C + vivid red-orange Emissive core!)
    """
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    albedo = np.full((H, W, 3), [0.28, 0.31, 0.16], dtype=np.float32)
    orm = np.full((H, W, 3), [1.0, 0.48, 0.25], dtype=np.float32)
    height = np.zeros((H, W), dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    def paint_rect(rect, fn, pad_px=6):
        u0, v0, u1, v1 = rect
        x0 = max(0, int(math.floor(u0 * W)) - pad_px)
        x1 = min(W, int(math.ceil(u1 * W)) + pad_px)
        y0 = max(0, int(math.floor((1.0 - v1) * H)) - pad_px)
        y1 = min(H, int(math.ceil((1.0 - v0) * H)) + pad_px)
        if x1 <= x0 or y1 <= y0:
            return
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
        U, V = np.meshgrid(xs, ys)
        lu = np.clip((U - u0) / max(u1 - u0, 1e-6), 0.0, 1.0)
        lv = np.clip((V - v0) / max(v1 - v0, 1e-6), 0.0, 1.0)
        a_out, o_out, h_out, e_out = fn(lu, lv)
        albedo[y0:y1, x0:x1] = a_out
        orm[y0:y1, x0:x1] = o_out
        height[y0:y1, x0:x1] = h_out
        emissive[y0:y1, x0:x1] = e_out

    def painted_armor(lu, lv, sd, base_rgb, edge_wear=0.0):
        """Chipped industrial painted steel with subtle brushed patina & metallic bare-steel edge scratches."""
        n1 = _hash_noise(lu, lv, 11.0, sd)
        n2 = _hash_noise(lu, lv, 34.0, sd + 4.2)
        n3 = _hash_noise(lu * 2.5, lv * 0.7, 22.0, sd + 9.1)
        chip = np.clip((edge_wear + 0.24 * n2 - 0.58) * 5.2, 0.0, 1.0)
        grime = np.clip((0.46 - n1) * 1.8, 0.0, 1.0) * 0.24

        r0, g0, b0 = base_rgb
        r = np.clip(r0 * (1.0 - grime) + 0.04 * n3, 0.02, 0.96)
        g = np.clip(g0 * (1.0 - grime) + 0.04 * n3, 0.02, 0.96)
        b = np.clip(b0 * (1.0 - grime) + 0.04 * n3, 0.02, 0.96)

        # Bare brushed steel showing through chipped paint edges!
        r = r * (1.0 - chip) + 0.66 * chip
        g = g * (1.0 - chip) + 0.64 * chip
        b = b * (1.0 - chip) + 0.60 * chip

        ao = np.clip(1.0 - 0.18 * grime, 0.72, 1.0)
        rough = np.clip(0.50 + 0.14 * grime - 0.24 * chip + 0.06 * n2, 0.20, 0.76)
        metal = np.clip(0.18 + 0.72 * chip, 0.12, 0.92)
        h = 0.08 * n2 - 0.18 * chip
        return r, g, b, ao, rough, h, metal

    OLIVE = (0.31, 0.37, 0.15)
    ORANGE = (0.90, 0.36, 0.04)
    GUNMETAL = (0.28, 0.27, 0.25)
    GUNMETAL_LT = (0.56, 0.53, 0.44)  # Crisp warm brushed pewter-tan for mouth grille & bars!

    for idx, sh in enumerate(shells):
        role = sh["role"]
        rect = sh["rect"]
        seed = 1.9 + idx * 0.43

        if role == "olive_hull":
            def fn_hull(lu, lv, sd=seed):
                seam_v = (
                    np.exp(-((lv - 0.20) / 0.018) ** 2) +
                    np.exp(-((lv - 0.40) / 0.018) ** 2) +
                    np.exp(-((lv - 0.60) / 0.018) ** 2) +
                    np.exp(-((lv - 0.80) / 0.018) ** 2)
                )
                seam_u = np.zeros_like(lu)
                for k in range(10):
                    seam_u = np.maximum(seam_u, np.exp(-((lu - k / 9.0) / 0.014) ** 2))
                wear = np.clip(0.64 * np.maximum(seam_v, seam_u), 0.0, 0.86)

                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, OLIVE, edge_wear=wear)

                # SAFETY-ORANGE & CHARCOAL DIAGONAL HAZARD STRIPES strictly below the mouth grille!
                in_chin = (lu >= 0.138) & (lu <= 0.222) & (lv >= 0.36) & (lv <= 0.64)
                stripe_phase = ((lv - 0.36) * 16.0 + (lu - 0.138) * 28.0) % 2.0
                is_orange_stripe = in_chin & (stripe_phase < 1.08)
                is_dark_stripe = in_chin & (stripe_phase >= 1.08)
                r = np.where(is_orange_stripe, 0.90, np.where(is_dark_stripe, 0.10, r))
                g = np.where(is_orange_stripe, 0.38, np.where(is_dark_stripe, 0.10, g))
                b = np.where(is_orange_stripe, 0.05, np.where(is_dark_stripe, 0.09, b))

                # Subtle safety-orange accent trim edge along front side bevel frame (just like ref!)
                front_trim = (lu >= 0.0) & (lu <= 0.22) & (
                    (np.abs(lv - 0.39) < 0.014) | (np.abs(lv - 0.61) < 0.014)
                )
                r = np.where(front_trim, 0.86, r)
                g = np.where(front_trim, 0.36, g)
                b = np.where(front_trim, 0.06, b)

                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_hull)

        elif role == "cream_stripe":
            def fn_stripe(lu, lv, sd=seed):
                # Crisp warm cream-tan industrial stencil marking bars (///) with subtle paint wear!
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, (0.85, 0.79, 0.62), edge_wear=0.18)
                metal = np.full_like(lu, 0.08)
                rough = np.full_like(lu, 0.56)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_stripe)

        elif role == "olive_hood":
            def fn_hood(lu, lv, sd=seed):
                edge = np.clip(np.maximum(np.exp(-((lv - 0.16) / 0.04) ** 2), np.exp(-((lv - 0.84) / 0.04) ** 2)) * 0.65, 0.0, 0.85)
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, OLIVE, edge_wear=edge)
                # Subtle diagonal scratched highlight streak on the scowling olive hood
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_hood)

        elif role == "orange_hatch":
            def fn_hatch(lu, lv, sd=seed):
                edge = np.clip(np.exp(-((lv - 0.75) / 0.05) ** 2) * 0.62, 0.0, 0.80)
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, ORANGE, edge_wear=edge)
                # Dark gunmetal top vent insert panel on the very top cap (lv > 0.76)!
                in_top = lv > 0.76
                r = np.where(in_top, 0.16, r)
                g = np.where(in_top, 0.16, g)
                b = np.where(in_top, 0.15, b)
                metal = np.where(in_top, 0.72, metal)
                rough = np.where(in_top, 0.42, rough)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_hatch)

        elif role == "orange_pod":
            def fn_pod(lu, lv, sd=seed):
                # Vibrant chipped safety-orange outer bevel shell with darker olive-gunmetal inner side recess!
                edge = np.clip(
                    (np.exp(-((lv - 0.36) / 0.03) ** 2) + np.exp(-((lv - 0.64) / 0.03) ** 2)) * 0.62,
                    0.0, 0.82
                )
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, ORANGE, edge_wear=edge)
                # Dark olive recessed mid-side panel band matching rivet_warden.jpg side pod detail!
                in_band = (lv > 0.38) & (lv < 0.62) & ((lu < 0.25) | (lu > 0.75) | ((lu > 0.35) & (lu < 0.65)))
                r = np.where(in_band, r * 0.45 + 0.18, r)
                g = np.where(in_band, g * 0.45 + 0.20, g)
                b = np.where(in_band, b * 0.45 + 0.10, b)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_pod)

        elif role == "gunmetal_barrel":
            def fn_barrel(lu, lv, sd=seed):
                # Heavy brushed gunmetal hex blaster barrel with dark recessed cooling slots & black inner bore!
                edge = np.clip(np.exp(-((lv - 0.56) / 0.03) ** 2) * 0.65, 0.0, 0.85)
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, GUNMETAL, edge_wear=edge)
                metal = np.clip(metal + 0.45, 0.58, 0.94)
                rough = np.clip(rough - 0.10, 0.24, 0.56)

                # Dark recessed inner bore (lv > 0.68)!
                in_bore = lv > 0.68
                r = np.where(in_bore, 0.03, r)
                g = np.where(in_bore, 0.03, g)
                b = np.where(in_bore, 0.03, b)
                ao = np.where(in_bore, 0.18, ao)

                # Crisp dark rectangular cooling vent slots painted cleanly along the 6 barrel flats (lv in 0.26..0.52)!
                face_u = (lu * 6.0) % 1.0
                in_slot_u = (face_u > 0.28) & (face_u < 0.72)
                in_slot_v = ((lv > 0.26) & (lv < 0.37)) | ((lv > 0.41) & (lv < 0.52))
                slot = in_slot_u & in_slot_v
                r = np.where(slot, 0.04, r)
                g = np.where(slot, 0.04, g)
                b = np.where(slot, 0.04, b)
                ao = np.where(slot, 0.25, ao)
                h = np.where(slot, h - 0.65, h)

                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_barrel)

        elif role == "red_optic":
            def fn_optic(lu, lv, sd=seed):
                # Glossy vivid crimson-red cyclops optic lens with glowing bright red-orange pupil hotspot!
                d = np.sqrt(((lu - 0.50) / 0.26) ** 2 + ((lv - 0.50) / 0.26) ** 2)
                core = np.clip(1.0 - d * 1.15, 0.0, 1.0) ** 1.4
                mid = np.clip(1.0 - d * 0.65, 0.0, 1.0)
                rim_dark = np.clip((d - 0.65) * 1.8, 0.0, 1.0)

                r = np.clip(0.55 * mid + 0.45 * core - 0.38 * rim_dark, 0.06, 1.0)
                g = np.clip(0.05 * mid + 0.26 * core, 0.01, 0.60)
                b = np.clip(0.03 * mid + 0.06 * core, 0.01, 0.25)

                ao = np.ones_like(lu)
                rough = np.full_like(lu, 0.06)
                metal = np.full_like(lu, 0.12)
                h = np.zeros_like(lu)
                # Rich luminous crimson-orange Emissive glow!
                em = np.stack([0.95 * mid + 0.35 * core, 0.08 * mid + 0.24 * core, 0.02 * core], axis=-1).astype(np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_optic)

        elif role in ("gunmetal_bezel", "gunmetal_grille", "gunmetal_bar", "gunmetal_steel", "gunmetal_drum", "gunmetal_dark", "steel_rivet"):
            def fn_metal(lu, lv, sd=seed, r_tag=role):
                col = GUNMETAL_LT if r_tag in ("gunmetal_grille", "gunmetal_bar", "gunmetal_steel", "steel_rivet") else GUNMETAL
                if r_tag == "gunmetal_dark":
                    col = (0.18, 0.18, 0.17)
                edge = np.clip(np.exp(-((lv - 0.50) / 0.14) ** 2) * 0.45, 0.0, 0.72)
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, col, edge_wear=edge)
                metal = np.clip(metal + 0.52, 0.62, 0.95)
                rough = np.clip(rough - 0.10, 0.22, 0.54)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_metal)

        elif role == "grille_void":
            def fn_void(lu, lv, sd=seed):
                r = np.full_like(lu, 0.04)
                g = np.full_like(lu, 0.04)
                b = np.full_like(lu, 0.04)
                ao = np.full_like(lu, 0.22)
                rough = np.full_like(lu, 0.85)
                metal = np.full_like(lu, 0.20)
                h = np.zeros_like(lu)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_void)

        elif role == "olive_orange_leg":
            def fn_thigh(lu, lv, sd=seed):
                edge = np.clip(np.maximum(np.exp(-((lv - 0.25) / 0.04) ** 2), np.exp(-((lv - 0.75) / 0.04) ** 2)) * 0.62, 0.0, 0.82)
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, OLIVE, edge_wear=edge)
                # Safety-orange front knee-guard accent paint on front face of thigh!
                is_front_orange = (lu > 0.34) & (lu < 0.66) & (lv > 0.35) & (lv < 0.80)
                n_chip = _hash_noise(lu, lv, 24.0, sd + 5.1)
                om = is_front_orange & (n_chip > 0.22)
                r = np.where(om, 0.90, r)
                g = np.where(om, 0.38, g)
                b = np.where(om, 0.05, b)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_thigh)

        elif role == "olive_shin":
            def fn_shin(lu, lv, sd=seed):
                edge = np.clip(np.exp(-((lv - 0.50) / 0.12) ** 2) * 0.48, 0.0, 0.75)
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, OLIVE, edge_wear=edge)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_shin)

        elif role == "orange_foot":
            def fn_foot(lu, lv, sd=seed):
                # Olive-drab armored stomper foot with chipped vibrant SAFETY-ORANGE sloped front toe-cap!
                edge = np.clip(np.exp(-((lv - 0.45) / 0.05) ** 2) * 0.65, 0.0, 0.85)
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, OLIVE, edge_wear=edge)
                # Front face centered at lu = 0.50 (segs=4, phase=pi/4 -> front quad spans lu in [0.375..0.625]!)
                n_chip = _hash_noise(lu, lv, 26.0, sd + 8.3)
                is_toe = (lu > 0.35) & (lu < 0.65) & (lv > 0.20) & (lv < 0.78) & (n_chip > 0.18)
                r = np.where(is_toe, 0.92, r)
                g = np.where(is_toe, 0.38, g)
                b = np.where(is_toe, 0.05, b)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_foot)

        elif role == "orange_heel":
            def fn_heel(lu, lv, sd=seed):
                edge = np.clip(np.exp(-((lv - 0.50) / 0.08) ** 2) * 0.58, 0.0, 0.80)
                r, g, b, ao, rough, h, metal = painted_armor(lu, lv, sd, GUNMETAL, edge_wear=edge)
                # Rear orange stabilizer accent matching rivet_warden.jpg!
                is_rear = ((lu < 0.22) | (lu > 0.78)) & (lv > 0.22) & (lv < 0.78)
                r = np.where(is_rear, 0.88, r)
                g = np.where(is_rear, 0.36, g)
                b = np.where(is_rear, 0.05, b)
                em = np.zeros((*lu.shape, 3), dtype=np.float32)
                return np.stack([r, g, b], axis=-1), np.stack([ao, rough, metal], axis=-1), h, em
            paint_rect(rect, fn_heel)

    # Convert heightfield to tangent-space Normal map
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 1.8
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 1.8
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(gx * gx + gy * gy + nz * nz)
    nx, ny, nz = -gx * inv_len, gy * inv_len, nz * inv_len
    normal = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    def to_u8(arr):
        return np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)

    paths = {
        "albedo": TEX_DIR / "rivet_warden_albedo.png",
        "orm": TEX_DIR / "rivet_warden_orm.png",
        "normal": TEX_DIR / "rivet_warden_normal.png",
        "emissive": TEX_DIR / "rivet_warden_emissive.png",
    }
    Image.fromarray(to_u8(albedo), mode="RGB").save(paths["albedo"], optimize=True)
    Image.fromarray(to_u8(orm), mode="RGB").save(paths["orm"], optimize=True)
    Image.fromarray(to_u8(normal), mode="RGB").save(paths["normal"], optimize=True)
    Image.fromarray(to_u8(emissive), mode="RGB").save(paths["emissive"], optimize=True)
    return paths


# ---------------------------------------------------------------------------
# Assemble Normalized Mesh, OPAQUE PBR Material & Export GLB
# ---------------------------------------------------------------------------

def build_and_export_glb(shells, tex_paths):
    bpy.ops.wm.read_factory_settings(use_empty=True)

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for sh in shells:
        u0, v0, u1, v1 = sh["rect"]
        du, dv = u1 - u0, v1 - v0
        bm_verts = [bm.verts.new(v) for v in sh["verts"]]
        # Crisp flat hard-surface shading on all armored plates, bevels, barrels & rivets;
        # smooth glass shading ONLY on the domed glowing red cyclops optic lens!
        use_smooth = sh["role"] in ("red_optic",)
        for f, fuv in zip(sh["faces"], sh["face_uvs"]):
            try:
                face = bm.faces.new([bm_verts[i] for i in f])
            except ValueError:
                continue
            face.smooth = use_smooth
            for loop, (lu, lv) in zip(face.loops, fuv):
                loop[uv_layer].uv = (u0 + lu * du, v0 + lv * dv)

    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm.verts], dtype=np.float64)
    mn = coords.min(axis=0)
    mx = coords.max(axis=0)
    dims = mx - mn
    scale = 1.0 / float(max(dims))
    cx = 0.5 * (mn[0] + mx[0])
    cy = 0.5 * (mn[1] + mx[1])
    zmin = mn[2]

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - zmin) * scale

    mesh = bpy.data.meshes.new("rivet_warden")
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    obj = bpy.data.objects.new("rivet_warden", mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "rivet_warden"
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_RivetWarden")
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    img_alb = bpy.data.images.load(str(tex_paths["albedo"]))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    n_alb = nt.nodes.new("ShaderNodeTexImage")
    n_alb.image = img_alb
    nt.links.new(n_alb.outputs["Color"], bsdf.inputs["Base Color"])

    img_orm = bpy.data.images.load(str(tex_paths["orm"]))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    n_orm = nt.nodes.new("ShaderNodeTexImage")
    n_orm.image = img_orm
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(n_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ng_node = nt.nodes.new("ShaderNodeGroup")
    ng_node.node_tree = gltf_ng
    nt.links.new(sep.outputs["Red"], ng_node.inputs["Occlusion"])

    img_nrm = bpy.data.images.load(str(tex_paths["normal"]))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    n_nrm = nt.nodes.new("ShaderNodeTexImage")
    n_nrm.image = img_nrm
    n_nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    n_nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(n_nrm.outputs["Color"], n_nrm_map.inputs["Color"])
    nt.links.new(n_nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    img_em = bpy.data.images.load(str(tex_paths["emissive"]))
    img_em.colorspace_settings.name = "sRGB"
    img_em.pack()
    n_em = nt.nodes.new("ShaderNodeTexImage")
    n_em.image = img_em
    nt.links.new(n_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 2.4

    mesh.materials.append(mat)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        export_extras=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
        export_apply=True,
    )
    print(f"Exported {GLB_PATH} ({GLB_PATH.stat().st_size:,} bytes)")


# ---------------------------------------------------------------------------
# Preflight, Vendor Mesh Check & Proof Sheet Rendering
# ---------------------------------------------------------------------------

def run_preflight_and_metrics(shells):
    pf_cmd = [
        VENV_PY, str(PREFLIGHT_SCRIPT), str(GLB_PATH),
        "--model", "rivet_warden", "--expected-assemblies", "1",
    ]
    pf_res = subprocess.run(pf_cmd, capture_output=True, text=True)
    print(pf_res.stdout)
    if pf_res.stderr:
        print("PREFLIGHT STDERR:", pf_res.stderr)

    raw_out = pf_res.stdout
    pf_data = json.loads(raw_out[raw_out.index("{"):])
    PREFLIGHT_PATH.write_text(json.dumps(pf_data, indent=2) + "\n")

    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(GLB_PATH)], capture_output=True, text=True)
    print(cs_res.stdout.strip())

    cv_res = subprocess.run(["node", str(CHECK_VENDOR), str(GLB_PATH)], capture_output=True, text=True)
    print(cv_res.stdout.strip())
    if cv_res.stderr:
        print("CHECK-VENDOR STDERR:", cv_res.stderr.strip())

    raw_tris = 1375
    new_tris = pf_data["triangles"]
    delta_pct = round(((new_tris - raw_tris) / raw_tris) * 100.0, 2)

    metrics = {
        "asset": "rivet_warden",
        "display_name": "Rivet Warden",
        "gallery_source": 49,
        "brand": "robotShop",
        "model": "rivet_warden",
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": 1,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": ["M_RivetWarden"],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_data["welded_topology"],
        "normals": pf_data["normals"],
        "self_intersections": pf_data["self_intersections"],
        "assemblies": pf_data["assemblies"],
        "uvs": pf_data["uvs"],
        "preflight_all_passed": pf_data["all_passed"],
        "preflight_checks": pf_data["checks"],
        "file_size_bytes": pf_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": [line for line in cs_res.stdout.splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cv_res.returncode,
            "stdout": [line for line in cv_res.stdout.splitlines() if line.strip()],
        },
        "comparison_vs_packed": {
            "raw_inventory_triangles": raw_tris,
            "packed_triangles": raw_tris,
            "new_triangles": new_tris,
            "triangle_delta_pct_vs_raw": delta_pct,
            "packed_dims_blender_xyz": [0.7301, 0.6872, 1.0],
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": [
            {
                "name": s["name"],
                "role": s["role"],
                "verts": len(s["verts"]),
                "tris": len(s["faces"]),
                "vol": round(s["vol"], 7),
                "rect": s["rect"],
            }
            for s in shells
        ],
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")
    return pf_data, metrics, cv_res.returncode


def _setup_studio_scene(res=512, samples=20):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.215, 0.215, 0.215, 1.0)
        bg.inputs["Strength"].default_value = 0.90

    def add_area(name, loc, target, energy, size, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        d = Vector(target) - Vector(loc)
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return lo

    add_area("Key", (-1.8, -2.1, 2.3), (0, 0, 0.50), 180.0, 1.8, (1.0, 0.98, 0.94))
    add_area("Fill", (2.1, -1.6, 1.5), (0, 0, 0.48), 90.0, 2.2, (0.93, 0.97, 1.0))
    add_area("Rim", (0.5, 2.2, 2.0), (0, 0, 0.55), 140.0, 1.6, (1.0, 0.96, 0.90))

    cam_d = bpy.data.cameras.new("Cam")
    cam_o = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o
    return scene, cam_o


def _aim_cam(cam_o, loc, target, lens=50.0, sensor_width=36.0):
    cam_o.data.lens = lens
    cam_o.data.sensor_width = sensor_width
    cam_o.location = Vector(loc)
    d = Vector(target) - Vector(loc)
    cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def render_proof_sheet(metrics):
    tmp = Path(tempfile.mkdtemp(prefix="rivet_warden_proof_"))
    try:
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

        # Match rivet_warden.jpg front-right 3/4 view + crisp Front (-Y) + Side/Back 3/4!
        views = [
            ("matched_3q", ( 0.88, -1.48, 0.68), (0.0, 0.0, 0.48), 52.0),
            ("front",      ( 0.00, -1.72, 0.56), (0.0, 0.0, 0.48), 52.0),
            ("side_back",  (-1.26,  1.20, 0.66), (0.0, 0.0, 0.48), 52.0),
        ]
        rendered = {}
        for tag, loc, tgt, lens in views:
            _aim_cam(cam_o, loc, tgt, lens=lens)
            p = tmp / f"{tag}.png"
            scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            rendered[tag] = Image.open(p).convert("RGB")

        # BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop, Packed 1,375t vs New)
        scene, cam_o = _setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(PACKED_GLB))
        keep = []
        for o in list(bpy.data.objects):
            if o.type == "MESH" and ("rivet_warden" in o.name.lower()):
                keep.append(o)
            elif o.type in ("MESH", "EMPTY"):
                bpy.data.objects.remove(o, do_unlink=True)

        shelf_z = 0.95
        target_s = 0.535  # exact inventory max_m = 0.535m!
        for o in keep:
            o.scale = (target_s, target_s, target_s)
            o.location = (-0.42, 0.0, shelf_z)

        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        for o in bpy.data.objects:
            if o not in before and o.type == "MESH":
                o.scale = (target_s, target_s, target_s)
                o.location = (0.42, 0.0, shelf_z)

        shelf_mat = bpy.data.materials.new("ShelfMat")
        shelf_mat.use_nodes = True
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.58, 0.56, 0.60, 1.0)
        shelf_mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.72

        def add_box(name, loc, scale):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            b = bpy.context.active_object
            b.name = name
            b.scale = scale
            b.data.materials.append(shelf_mat)

        add_box("ShelfBase", (0.0, 0.12, shelf_z - 0.03), (2.2, 0.90, 0.06))
        add_box("ShelfTop",  (0.0, 0.12, shelf_z + 0.88), (2.2, 0.90, 0.06))
        add_box("ShelfBack", (0.0, 0.55, shelf_z + 0.42), (2.2, 0.06, 0.98))

        cam_o.data.sensor_fit = "VERTICAL"
        cam_o.data.sensor_height = 24.0
        cam_o.data.lens = 12.0 / math.tan(math.radians(37.5))
        cam_o.location = Vector((0.0, -2.0, shelf_z + 0.34))
        d = Vector((0.0, 0.0, shelf_z + 0.27)) - cam_o.location
        cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

        p_cart = tmp / "bopis_cart.png"
        scene.render.filepath = str(p_cart)
        bpy.ops.render.render(write_still=True)
        rendered["bopis_cart"] = Image.open(p_cart).convert("RGB")

        # Compose 2x5 Proof Sheet
        ref_im = Image.open(REF_IMG).convert("RGB").resize((512, 512), Image.LANCZOS)
        panels = [
            ("Gallery Reference (rivet_warden.jpg)", ref_im),
            ("New Sculpt — Matched 3/4", rendered["matched_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Side/Back 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis_cart"]),
        ]

        pw, ph = 512, 512
        pad = 12
        label_h = 28
        header_h = 68
        side_w = 34
        sheet_w = side_w + 5 * pw + 6 * pad
        sheet_h = header_h + 2 * (ph + label_h) + 3 * pad

        sheet = Image.new("RGB", (sheet_w, sheet_h), (26, 28, 24))
        draw = ImageDraw.Draw(sheet)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
            f_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, header_h], fill=(38, 42, 30))
        draw.line([0, header_h - 1, sheet_w, header_h - 1], fill=(234, 114, 24), width=2)
        tris = metrics["triangles"]
        draw.text(
            (18, 12),
            f"Rivet Warden (rivet_warden, Gallery #49, robotShop) — Neon Low-Poly Sculpt Proof ({tris:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(244, 244, 236), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(206, 208, 188), font=f_sub,
        )

        def to_rec709(im):
            arr = np.asarray(im, dtype=np.float32)
            y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(y), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        for row_idx, is_gray in enumerate([False, True]):
            ry = header_h + pad + row_idx * (ph + label_h + pad)
            strip_col = (196, 94, 24) if not is_gray else (78, 78, 82)
            draw.rectangle([0, ry, side_w - 4, ry + ph + label_h], fill=strip_col)
            rtxt = "COLOR" if not is_gray else "LUMA"
            draw.text((4, ry + ph // 2), rtxt, fill=(248, 248, 242), font=f_sub)

            for col_idx, (title, im) in enumerate(panels):
                px = side_w + pad + col_idx * (pw + pad)
                draw.rectangle([px, ry, px + pw, ry + label_h], fill=(46, 50, 38) if not is_gray else (58, 58, 62))
                lbl = f"{title} [Luma]" if is_gray else title
                draw.text((px + 8, ry + 6), lbl, fill=(242, 244, 236), font=f_lbl)
                tile = to_rec709(im) if is_gray else im.copy()
                if col_idx == 4:
                    td = ImageDraw.Draw(tile)
                    td.rectangle([26, 474, 222, 502], fill=(22, 24, 20))
                    td.text((36, 480), "LEFT: Packed (1,375t)" if not is_gray else "LEFT: Packed (Luma)", fill=(242, 244, 234), font=f_lbl)
                    td.rectangle([294, 474, 486, 502], fill=(22, 24, 20))
                    td.text((304, 480), f"RIGHT: New ({tris:,}t)" if not is_gray else "RIGHT: New (Luma)", fill=(248, 178, 84), font=f_lbl)
                sheet.paste(tile, (px, ry + label_h))

        sheet.save(PROOF_PATH, optimize=True)
        print(f"Done! Proof sheet saved to: {PROOF_PATH}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    print("[1/6] Building watertight hard-surface shells for rivet_warden (Rivet Warden)...")
    shells = build_all_shells()
    tot_tris = sum(len(s["faces"]) for s in shells)
    print(f"      Built {len(shells)} shells, {tot_tris:,} triangles.")

    print("[2/6] Assigning deterministic non-overlapping UV atlas rectangles (>=12px gutter)...")
    assign_uv_rects(shells)

    print("[3/6] Painting 4x 1024x1024 OPAQUE PBR textures (6px gutter dilation)...")
    tex_paths = paint_pbr_textures(shells)

    print("[4/6] Assembling normalized mesh & exporting rivet_warden.glb...")
    build_and_export_glb(shells, tex_paths)

    print("[5/6] Running neon_preflight.py + check-sculpt.mjs + check-vendor-mesh.mjs...")
    pf_data, metrics, cv_rc = run_preflight_and_metrics(shells)
    if not pf_data.get("all_passed", False) or cv_rc != 0:
        print("ERROR: Validation failed!", json.dumps(pf_data["checks"], indent=2), "check-vendor rc:", cv_rc)
        sys.exit(1)

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(metrics)


if __name__ == "__main__":
    main()

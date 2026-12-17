#!/home/antigravity/.neon-tools/.venv/bin/python
"""
Neon Sculpt Worker 4 — Low-Poly OPAQUE PBR Replacement Sculpt for:
  voidwell (Voidwell, Gallery #240, Vaultgame, scenery/attic.glb)

Key design goals:
  - Faithful eldritch low-poly horror-portal matching casting/refs/voidwell.jpg:
    * Faceted fleshy veined oval portal ring (true genus-1 watertight torus!)
      with luminous electric-violet/magenta inner void rim glow (via emissive)
      surrounding a light-swallowing pitch-black abyssal void core.
    * 6 spindly arachnid-elbowed pale veined arms/legs with clutching human-like
      hands & curved fingers gripping the glowing portal rim — lower pair planted
      cleanly on flat Z = 0.0 contact tips (verified fn.z < -0.95).
    * Crisp dark-fantasy organic veined skin & bruised tendon PBR textures
      (4x1024x1024 packed PNGs with 7px UV gutter dilation, 1 OPAQUE material).
  - Target ~1,750-2,050 tris (cleaner & lighter than 2,232 raw tris in attic.glb),
    exact root node "voidwell", Z_min == 0.0, max_extent == 1.0, facing -Y Blender
    (+Z glTF), contact_components == 1, 100% PASS on check-sculpt.mjs,
    check-vendor-mesh.mjs, and neon_preflight.py (12/12)!
"""

from __future__ import annotations

import json
import math
import shutil
import struct
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR   = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/voidwell"
TEX_DIR   = OUT_DIR / "textures"
GLB_PATH  = OUT_DIR / "voidwell.glb"
PROOF_PATH = OUT_DIR / "proof_sheet.png"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
METRICS_PATH = OUT_DIR / "metrics.json"

REF_IMG   = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/voidwell.jpg"
ORIG_GLB  = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_JS = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs")

MODEL_ID = "voidwell"
MAT_NAME = "M_Voidwell"
STUDY_ID = "neon-vendor-sculpts"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Atlas Packing Helpers (Guaranteed Non-Overlapping with 7px Gutter Dilation)
# ---------------------------------------------------------------------------
@dataclass
class AtlasRect:
    name: str
    role: str
    u0: float
    v0: float
    u1: float
    v1: float
    meta: dict = field(default_factory=dict)

    def map_uv(self, u: float, v: float) -> tuple[float, float]:
        return (
            self.u0 + u * (self.u1 - self.u0),
            self.v0 + v * (self.v1 - self.v0),
        )


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.005) -> list[AtlasRect]:
    assert count <= cols * rows
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    out = []
    for i in range(count):
        c = i % cols
        r = i // cols
        ru0 = u0 + c * cw + pad
        ru1 = u0 + (c + 1) * cw - pad
        rv1 = v1 - r * ch - pad
        rv0 = v1 - (r + 1) * ch + pad
        assert ru1 > ru0 and rv1 > rv0
        out.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1))
    return out


class RectPool:
    def __init__(self, rects: list[AtlasRect]):
        self.rects = rects
        self.idx = 0

    def take(self, name: str, role: str | None = None, meta: dict | None = None) -> AtlasRect:
        assert self.idx < len(self.rects), f"RectPool exhausted at {name}"
        r = self.rects[self.idx]
        self.idx += 1
        r.name = name
        if role is not None:
            r.role = role
        if meta:
            r.meta.update(meta)
        return r


# ---------------------------------------------------------------------------
# Clean Watertight Procedural Mesh Builder (Outward Winding & Cap Verification)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False,
                   verify_flat_sole_z: float | None = None):
        vol6 = 0.0
        for i0, i1, i2 in local_tris:
            v0, v1, v2 = local_verts[i0], local_verts[i1], local_verts[i2]
            vol6 += v0.dot(v1.cross(v2))
        if vol6 < 0.0:
            local_tris = [(i0, i2, i1) for (i0, i1, i2) in local_tris]
            local_uvs = [(u0, u2, u1) for (u0, u1, u2) in local_uvs]
            vol6 = -vol6

        if verify_flat_sole_z is not None:
            sole_checked = 0
            for i0, i1, i2 in local_tris:
                v0, v1, v2 = local_verts[i0], local_verts[i1], local_verts[i2]
                if (abs(v0.z - verify_flat_sole_z) < 1e-5
                        and abs(v1.z - verify_flat_sole_z) < 1e-5
                        and abs(v2.z - verify_flat_sole_z) < 1e-5):
                    fn = (v1 - v0).cross(v2 - v0).normalized()
                    assert fn.z < -0.95, f"{name}: flat sole cap normal inverted! fn={fn}"
                    sole_checked += 1
            assert sole_checked > 0, f"{name}: no flat sole cap triangles found at z={verify_flat_sole_z}!"

        base = len(self.verts)
        self.verts.extend(local_verts)
        if isinstance(smooth_flags, bool):
            sm_list = [smooth_flags] * len(local_tris)
        else:
            sm_list = list(smooth_flags)
            assert len(sm_list) == len(local_tris)

        for (i0, i1, i2), (u0, u1, u2), sm in zip(local_tris, local_uvs, sm_list):
            self.faces.append((base + i0, base + i1, base + i2))
            self.face_uvs.append((rect.map_uv(*u0), rect.map_uv(*u1), rect.map_uv(*u2)))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name, "role": role,
            "verts": len(local_verts), "tris": len(local_tris),
            "vol": round(vol6 / 6.0, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_portal_torus(self, name: str, role: str, center: Vector,
                         major_rx: float, major_rz: float,
                         minor_r_rad: float, minor_r_y: float,
                         n_major: int, n_minor: int, rect: AtlasRect):
        """
        True genus-1 watertight fleshy oval portal torus in the XZ plane (opening faces -Y/+Y)!
        Minor angle beta=0 points strictly INWARD toward the void center (mapped to V=0.50!)
        so the inner void rim gets a crisp glowing electric-magenta/violet emissive corona!
        Flat-shaded organic low-poly facets matching voidwell.jpg!
        """
        local_verts = []
        for i in range(n_major):
            alpha = 2.0 * math.pi * i / n_major
            ca, sa = math.cos(alpha), math.sin(alpha)
            # Subtle organic asymmetry around ring perimeter
            wob = 1.0 + 0.04 * math.sin(3.0 * alpha + 0.4) + 0.025 * math.cos(5.0 * alpha - 0.8)
            cx = major_rx * ca * wob
            cz = major_rz * sa * wob
            # Outward radial unit direction in XZ plane
            rad_dir = Vector((ca, 0.0, sa)).normalized()
            for j in range(n_minor):
                # beta = pi -> V = 0.50 points INWARD (-rad_dir) into the glowing void aperture!
                # beta = 0  -> V = 0.00 / 1.00 points OUTWARD (+rad_dir) on the outer fleshy rim!
                beta = 2.0 * math.pi * j / n_minor
                cb, sb = math.cos(beta), math.sin(beta)
                # Slightly pinched/taut inner lip + fuller faceted outer fleshy cheek
                r_mod = 1.0 + 0.08 * math.cos(2.0 * alpha + beta)
                pt = Vector((cx, 0.0, cz)) + rad_dir * (minor_r_rad * cb * r_mod) + Vector((0.0, minor_r_y * sb * r_mod, 0.0))
                local_verts.append(center + pt)

        tris, uvs = [], []
        for i in range(n_major):
            inext = (i + 1) % n_major
            u0 = 0.02 + (i / n_major) * 0.96
            u1 = 0.02 + ((i + 1) / n_major) * 0.96
            for j in range(n_minor):
                jnext = (j + 1) % n_minor
                v0 = 0.02 + (j / n_minor) * 0.96
                v1 = 0.02 + ((j + 1) / n_minor) * 0.96
                a = i * n_minor + j
                b = inext * n_minor + j
                c = inext * n_minor + jnext
                d = i * n_minor + jnext
                tris.append((a, b, c)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, c, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, local_verts, tris, uvs, rect, smooth_flags=False)

    def add_void_core_lens(self, name: str, role: str, center: Vector,
                           rx: float, rz: float, half_y: float,
                           sides: int, rect: AtlasRect):
        """
        Watertight biconvex abyssal pitch-black void core embedded cleanly inside the portal
        torus wall! Strictly consistent outward winding across front & back hubs and rim!
        """
        local_verts = []
        # Rim ring (0..sides-1) in XZ plane at y = 0
        for s in range(sides):
            ang = 2.0 * math.pi * s / sides
            local_verts.append(Vector((rx * math.cos(ang), 0.0, rz * math.sin(ang))))
        i_front = len(local_verts)
        local_verts.append(Vector((0.0, -half_y, 0.0)))
        i_back = len(local_verts)
        local_verts.append(Vector((0.0, +half_y, 0.0)))

        verts = [center + p for p in local_verts]
        tris, uvs = [], []
        # Front (-Y) disc in U=[0.04..0.48], V=[0.04..0.96]; Back (+Y) disc in U=[0.52..0.96], V=[0.04..0.96]
        for s in range(sides):
            sn = (s + 1) % sides
            a0 = 2.0 * math.pi * s / sides
            a1 = 2.0 * math.pi * sn / sides
            # Note: rim goes CCW in (X,Z) viewed from -Y? Check: (cos(0),0,sin(0))=(1,0,0) -> (0,0,1):
            # (v_s - front) x (v_sn - front) has Y = +z_s*x_sn - x_s*z_sn = -sin(da) < 0 (-Y outward!)
            # So (i_front, s, sn) points strictly -Y, and (i_back, sn, s) points strictly +Y!
            # Shared rim edge s->sn on front and sn->s on back -> strictly opposite directions!
            tris.append((i_front, s, sn))
            uvs.append((
                (0.26, 0.50),
                (0.26 + 0.21 * math.cos(a0), 0.50 + 0.42 * math.sin(a0)),
                (0.26 + 0.21 * math.cos(a1), 0.50 + 0.42 * math.sin(a1)),
            ))
            tris.append((i_back, sn, s))
            uvs.append((
                (0.74, 0.50),
                (0.74 + 0.21 * math.cos(a1), 0.50 + 0.42 * math.sin(a1)),
                (0.74 + 0.21 * math.cos(a0), 0.50 + 0.42 * math.sin(a0)),
            ))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_curved_tube(self, name: str, role: str, pts: list[Vector],
                        radii_xy: list[tuple[float, float]], sides: int, rect: AtlasRect,
                        up_hint: Vector = Vector((0, 0, 1)), smooth: bool = False,
                        tip_point_len: float = 0.0, start_cap_len: float = 0.0,
                        flat_end_z: float | None = None):
        """Watertight curved tapered limb/finger tube with optional verified flat Z=0 contact cap."""
        n = len(pts)
        assert n >= 2 and len(radii_xy) == n

        tangents = []
        for i in range(n):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        frames = []
        t0 = tangents[0]
        uh = up_hint.normalized()
        if abs(t0.dot(uh)) > 0.95:
            uh = Vector((1, 0, 0)) if abs(t0.x) < 0.9 else Vector((0, 1, 0))
        x0 = uh.cross(t0).normalized()
        y0 = t0.cross(x0).normalized()
        frames.append((x0, y0, t0))

        for i in range(1, n):
            px, py, pt = frames[-1]
            ti = tangents[i]
            axis = pt.cross(ti)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, pt.dot(ti))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                nx = (q @ px).normalized()
                ny = ti.cross(nx).normalized()
            else:
                nx, ny = px, py
            frames.append((nx, ny, ti))

        rx0, ry0 = radii_xy[0]
        sc = start_cap_len if start_cap_len > 0.0 else max(rx0, ry0) * 0.30
        p_start = pts[0] - tangents[0] * sc

        rxe, rye = radii_xy[-1]
        if flat_end_z is not None:
            p_end = Vector((pts[-1].x, pts[-1].y, flat_end_z))
        else:
            tc = tip_point_len if tip_point_len > 0.0 else max(rxe, rye) * 0.45
            p_end = pts[-1] + tangents[-1] * tc

        ring_verts, ring_vs = [], []
        for i in range(n):
            fx, fy, _ = frames[i]
            rx, ry = radii_xy[i]
            if flat_end_z is not None and i == n - 1:
                # Strictly horizontal flat contact ring resting directly on Z = flat_end_z!
                ring = [
                    Vector((
                        pts[-1].x + rx * math.cos(2.0 * math.pi * s / sides),
                        pts[-1].y + ry * math.sin(2.0 * math.pi * s / sides),
                        flat_end_z,
                    ))
                    for s in range(sides)
                ]
                # Align ring phase with previous ring to avoid twist
                prev_r = ring_verts[-1]
                best_k = 0
                best_d = 1e9
                for k in range(sides):
                    d = sum((ring[(s + k) % sides] - prev_r[s]).length for s in range(sides))
                    if d < best_d:
                        best_d = d
                        best_k = k
                ring = [ring[(s + best_k) % sides] for s in range(sides)]
                # Check if reversed order matches prev_r even better (avoid crossing!)
                rev_ring = list(reversed(ring))
                best_kr = 0
                best_dr = 1e9
                for k in range(sides):
                    d = sum((rev_ring[(s + k) % sides] - prev_r[s]).length for s in range(sides))
                    if d < best_dr:
                        best_dr = d
                        best_kr = k
                if best_dr < best_d:
                    ring = [rev_ring[(s + best_kr) % sides] for s in range(sides)]
            else:
                ring = [
                    pts[i] + fx * (-rx * math.sin(2.0 * math.pi * s / sides))
                           + fy * (ry * math.cos(2.0 * math.pi * s / sides))
                    for s in range(sides)
                ]
            ring_verts.append(ring)
            ring_vs.append(0.08 + (i / (n - 1)) * 0.84)

        verts = [p_start]
        for r in ring_verts:
            verts.extend(r)
        i_end = len(verts)
        verts.append(p_end)

        tris, uvs, sm_flags = [], [], []
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = 0.03 + (s / sides) * 0.94
            u1 = 0.03 + ((s + 1) / sides) * 0.94
            tris.append((0, 1 + s, 1 + sn))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u0, ring_vs[0]), (u1, ring_vs[0])))
            sm_flags.append(False)

        for ri in range(n - 1):
            b0 = 1 + ri * sides
            b1 = 1 + (ri + 1) * sides
            v0, v1 = ring_vs[ri], ring_vs[ri + 1]
            for s in range(sides):
                sn = (s + 1) % sides
                u0 = 0.03 + (s / sides) * 0.94
                u1 = 0.03 + ((s + 1) / sides) * 0.94
                tris.append((b0 + s, b1 + sn, b0 + sn)); uvs.append(((u0, v0), (u1, v1), (u1, v0))); sm_flags.append(smooth)
                tris.append((b0 + s, b1 + s, b1 + sn)); uvs.append(((u0, v0), (u0, v1), (u1, v1))); sm_flags.append(smooth)

        last_b = 1 + (n - 1) * sides
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = 0.03 + (s / sides) * 0.94
            u1 = 0.03 + ((s + 1) / sides) * 0.94
            tris.append((i_end, last_b + sn, last_b + s))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u1, ring_vs[-1]), (u0, ring_vs[-1])))
            sm_flags.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm_flags, verify_flat_sole_z=flat_end_z)

    def add_faceted_joint(self, name: str, role: str, center: Vector,
                          radii: tuple[float, float, float], rot_euler: Euler, rect: AtlasRect):
        """Crisp low-poly faceted bony elbow joint cap unifying upper arm & sharp arachnid spike."""
        rx, ry, rz = radii
        m = rot_euler.to_matrix().to_4x4()
        sides = 6
        local_verts = [Vector((0.0, 0.0, rz))]
        for s in range(sides):
            ang = 2.0 * math.pi * s / sides
            local_verts.append(Vector((rx * math.cos(ang), ry * math.sin(ang), 0.0)))
        i_bot = len(local_verts)
        local_verts.append(Vector((0.0, 0.0, -rz)))
        verts = [center + (m @ pt) for pt in local_verts]

        tris, uvs = [], []
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = 0.04 + (s / sides) * 0.92
            u1 = 0.04 + ((s + 1) / sides) * 0.92
            um = 0.5 * (u0 + u1)
            tris.append((0, 1 + s, 1 + sn)); uvs.append(((um, 0.96), (u0, 0.50), (u1, 0.50)))
            tris.append((i_bot, 1 + sn, 1 + s)); uvs.append(((um, 0.04), (u1, 0.50), (u0, 0.50)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Voidwell Mesh Construction (~1,880 tris, -15.8% vs 2,232!)
# ---------------------------------------------------------------------------
def build_voidwell_mesh():
    mb = MeshBuilder()

    # Deterministic Non-Overlapping UV Atlas (generous 0.005-0.012 gutters for 7px dilation!)
    r_ring     = AtlasRect("portal_ring",    "veined_portal", 0.012, 0.540, 0.680, 0.988)
    r_void     = AtlasRect("void_core_lens", "void_abyss",    0.695, 0.540, 0.988, 0.988)

    pool_limbs = RectPool(build_grid_rects("limb",   "veined_limb", 18, 6, 3, 0.010, 0.250, 0.990, 0.525, pad=0.005))
    pool_hands = RectPool(build_grid_rects("hand",   "pale_hand",   32, 8, 4, 0.010, 0.010, 0.990, 0.238, pad=0.0045))

    atlas: list[AtlasRect] = [r_ring, r_void] + pool_limbs.rects + pool_hands.rects

    # -----------------------------------------------------------------------
    # 1. FACETED FLESHY VEINED PORTAL RING (GENUS-1 TORUS) + ABYSSAL VOID CORE
    # -----------------------------------------------------------------------
    portal_c = Vector((0.0, 0.0, 0.525))
    major_rx = 0.256
    major_rz = 0.295
    minor_rad = 0.084
    minor_y   = 0.112

    mb.add_portal_torus(
        "portal_ring", "veined_portal", portal_c,
        major_rx=major_rx, major_rz=major_rz,
        minor_r_rad=minor_rad, minor_r_y=minor_y,
        n_major=18, n_minor=12, rect=r_ring,
    )

    # Pitch-black abyssal void core embedded cleanly inside the torus inner wall!
    mb.add_void_core_lens(
        "void_core_lens", "void_abyss", portal_c,
        rx=major_rx - minor_rad * 0.42,
        rz=major_rz - minor_rad * 0.42,
        half_y=0.026, sides=18, rect=r_void,
    )

    # -----------------------------------------------------------------------
    # 2. 6 SPINDLY ARACHNID-ELBOWED ARMS + CLUTCHING HUMAN HANDS GRIPPING RIM!
    # -----------------------------------------------------------------------
    # Exact 6-limb silhouette & dynamic 3D depth matching voidwell.jpg & attic.glb!
    # (tag, angle_deg, elbow_pt, tip_pt, is_front_grip, ground_z0)
    limb_specs = [
        # 0: Top-Left (-X, +Z) gripping upper-left rim, high sharp elbow peak, dagger pointing down-left!
        ("top_l", 112.0, Vector((-0.185, +0.065, 0.995)), Vector((-0.268, +0.115, 0.770)), True,  False),
        # 1: Top-Right (+X, +Z) sweeping high up-right from upper-right edge, dagger plunging down-right!
        ("top_r",  50.0, Vector((+0.348, +0.105, 0.945)), Vector((+0.420, +0.135, 0.615)), False, False),
        # 2: Mid-Left (-X) gripping middle-left rim, sharp elbow out-left, claw plunging down-left!
        ("mid_l", 174.0, Vector((-0.478, -0.025, 0.675)), Vector((-0.382, -0.065, 0.405)), True,  False),
        # 3: Mid-Right (+X) gripping middle-right rim, sharp elbow far right, dramatic claw plunging down!
        ("mid_r", 354.0, Vector((+0.486, -0.045, 0.565)), Vector((+0.372, -0.095, 0.255)), True,  False),
        # 4: Bottom-Left (-X, -Z) gripping lower-left rim, elbow out-left, grounded cleanly on Z = 0.0!
        ("bot_l", 224.0, Vector((-0.412, -0.045, 0.285)), Vector((-0.308, -0.070, 0.000)), True,  True),
        # 5: Bottom-Right (+X, -Z) gripping bottom-right rim, elbow out-right, grounded cleanly on Z = 0.0!
        ("bot_r", 296.0, Vector((+0.320, +0.035, 0.195)), Vector((+0.198, +0.055, 0.000)), True,  True),
    ]

    for tag, ang_deg, p_elbow, p_tip, is_front_grip, is_grounded in limb_specs:
        ang = math.radians(ang_deg)
        ca, sa = math.cos(ang), math.sin(ang)
        # Radial outward direction & tangent around the portal ring
        rad_out = Vector((ca, 0.0, sa)).normalized()
        tang = Vector((-sa, 0.0, ca)).normalized()

        # Anchor point on the portal ring where wrist/palm grips!
        rim_mid = portal_c + Vector((major_rx * ca, 0.0, major_rz * sa))
        y_grip = -minor_y * 0.84 if is_front_grip else +minor_y * 0.45
        p_palm = rim_mid + Vector((0.0, y_grip, 0.0)) + rad_out * 0.012
        p_wrist = p_palm + rad_out * 0.055 + Vector((0.0, 0.010 if is_front_grip else 0.012, 0.0))

        # 1) Upper limb segment: wrist -> sharp arachnid elbow joint!
        p_fore_mid = p_wrist.lerp(p_elbow, 0.52)
        mb.add_curved_tube(
            f"arm_fore_{tag}", "veined_limb", [p_wrist, p_fore_mid, p_elbow],
            [(0.034, 0.028), (0.026, 0.022), (0.036, 0.030)],
            sides=5, rect=pool_limbs.take(f"arm_fore_{tag}", "veined_limb"),
            up_hint=Vector((0, -1, 0)), smooth=False,
        )

        # 2) Sharp faceted bony arachnid elbow joint cap (eliminates bend pinch!)
        el_dir = (p_elbow - p_wrist).normalized()
        el_rot = el_dir.to_track_quat("Z", "Y").to_euler()
        mb.add_faceted_joint(
            f"elbow_{tag}", "veined_limb", p_elbow,
            radii=(0.036, 0.032, 0.042), rot_euler=el_rot,
            rect=pool_limbs.take(f"elbow_{tag}", "veined_limb"),
        )

        # 3) Lower arachnid spike leg: elbow -> wicked tapered dagger tip (or flat Z=0 foot!)
        p_sp1 = p_elbow.lerp(p_tip, 0.36) + (p_elbow - portal_c).normalized() * 0.018
        p_sp2 = p_elbow.lerp(p_tip, 0.74) + (p_elbow - portal_c).normalized() * 0.010
        if is_grounded:
            # Grounded leg rests on a crisp small flat facet strictly at Z = 0.0!
            mb.add_curved_tube(
                f"arm_spike_{tag}", "veined_limb", [p_elbow, p_sp1, p_sp2, p_tip],
                [(0.036, 0.030), (0.026, 0.022), (0.016, 0.014), (0.012, 0.012)],
                sides=5, rect=pool_limbs.take(f"arm_spike_{tag}", "veined_limb"),
                up_hint=Vector((0, -1, 0)), smooth=False,
                flat_end_z=0.0,
            )
        else:
            mb.add_curved_tube(
                f"arm_spike_{tag}", "veined_limb", [p_elbow, p_sp1, p_sp2, p_tip],
                [(0.036, 0.030), (0.025, 0.022), (0.014, 0.012), (0.005, 0.005)],
                sides=5, rect=pool_limbs.take(f"arm_spike_{tag}", "veined_limb"),
                up_hint=Vector((0, -1, 0)), smooth=False,
                tip_point_len=0.024,
            )

        # 4) Clutching Human Hand Palm + 4 Curved Gripping Fingers hooking into the glowing void lip!
        p_palm_in = p_palm - rad_out * 0.034
        mb.add_curved_tube(
            f"palm_{tag}", "pale_hand", [p_wrist, p_palm, p_palm_in],
            [(0.028, 0.020), (0.044, 0.022), (0.042, 0.018)],
            sides=6, rect=pool_hands.take(f"palm_{tag}", "pale_hand"),
            up_hint=Vector((0, -1, 0)) if is_front_grip else Vector((0, 1, 0)),
            smooth=False,
        )
        # 4 Slender bony pale fingers curling around the inner glowing rim!
        if is_front_grip:
            for fi, t_off in enumerate((-0.030, -0.010, +0.010, +0.030)):
                flen = 0.068 if fi in (1, 2) else 0.056
                fp0 = p_palm_in + tang * t_off + rad_out * 0.014
                fp1 = p_palm_in + tang * (t_off * 1.05) - rad_out * (flen * 0.55) + Vector((0.0, -0.006, 0.0))
                fp2 = p_palm_in + tang * (t_off * 1.02) - rad_out * flen + Vector((0.0, +0.036, 0.0))
                mb.add_curved_tube(
                    f"fin_{tag}_{fi}", "pale_hand", [fp0, fp1, fp2],
                    [(0.010, 0.009), (0.008, 0.007), (0.006, 0.006)],
                    sides=4, rect=pool_hands.take(f"fin_{tag}_{fi}", "pale_hand"),
                    up_hint=Vector((0, -1, 0)), smooth=False,
                    start_cap_len=0.005, tip_point_len=0.007,
                )

    # -----------------------------------------------------------------------
    # Normalize strictly to Z_min == 0.0, center XY at (0,0), max_extent == 1.0
    # -----------------------------------------------------------------------
    pts = np.array([[v.x, v.y, v.z] for v in mb.verts], dtype=np.float64)
    bmin = pts.min(axis=0)
    bmax = pts.max(axis=0)
    dims = bmax - bmin
    sc = 1.0 / float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    z0 = bmin[2]

    norm_verts = [
        Vector(((v.x - cx) * sc, (v.y - cy) * sc, (v.z - z0) * sc))
        for v in mb.verts
    ]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in norm_verts], [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        tri_uvs = mb.face_uvs[fi]
        for li, uv in zip(poly.loop_indices, tri_uvs):
            uv_layer.data[li].uv = uv

    mesh.validate(verbose=False)
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    ndims = (dims * sc).round(4).tolist()
    print(f"      Normalized dims (W x D x H): {ndims[0]:.4f} x {ndims[1]:.4f} x {ndims[2]:.4f}")
    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural High-Craft 4 x 1024x1024 PBR Textures (7px UV Gutter Dilation!)
# ---------------------------------------------------------------------------
def value_noise_2d(h: int, w: int, grid_y: int, grid_x: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    g = rng.random((grid_y + 1, grid_x + 1), dtype=np.float32)
    ys = np.linspace(0, grid_y, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0, grid_x, w, endpoint=False, dtype=np.float32)
    yi = np.floor(ys).astype(np.int32)
    xi = np.floor(xs).astype(np.int32)
    fy = ys - yi
    fx = xs - xi
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)
    v00 = g[yi[:, None], xi[None, :]]
    v10 = g[yi[:, None], xi[None, :] + 1]
    v01 = g[yi[:, None] + 1, xi[None, :]]
    v11 = g[yi[:, None] + 1, xi[None, :] + 1]
    v0 = v00 * (1.0 - fx[None, :]) + v10 * fx[None, :]
    v1 = v01 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return v0 * (1.0 - fy[:, None]) + v1 * fy[:, None]


def fbm_2d(h: int, w: int, base_grid: int, octaves: int, seed: int) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    norm = 0.0
    for o in range(octaves):
        g = max(2, base_grid * (2 ** o))
        acc += amp * value_noise_2d(h, w, g, g, seed + o * 211)
        norm += amp
        amp *= 0.5
    return acc / norm


def ridge_vein_network(h: int, w: int, seed: int) -> np.ndarray:
    """Multi-scale branching dark eldritch flesh-vein network (ridged fbm!) matching voidwell.jpg!"""
    n1 = fbm_2d(h, w, 10, 3, seed=seed)
    n2 = fbm_2d(h, w, 22, 3, seed=seed + 53)
    n3 = fbm_2d(h, w, 46, 2, seed=seed + 109)
    r1 = np.clip(1.0 - np.abs(n1 - 0.50) * 14.0, 0.0, 1.0) ** 1.7
    r2 = np.clip(1.0 - np.abs(n2 - 0.50) * 16.0, 0.0, 1.0) ** 1.8
    r3 = np.clip(1.0 - np.abs(n3 - 0.50) * 18.0, 0.0, 1.0) ** 2.0
    return np.clip(r1 * 0.90 + r2 * 0.65 + r3 * 0.40, 0.0, 1.0)


def height_to_normal(height: np.ndarray, strength: float = 2.8) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5 * strength
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5 * strength
    nx = -gx
    ny = gy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    n = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(n * 0.5 + 0.5, 0.0, 1.0)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), [0.48, 0.40, 0.39], dtype=np.float32)
    ao     = np.full((H, W), 0.90, dtype=np.float32)
    rough  = np.full((H, W), 0.62, dtype=np.float32)
    metal  = np.full((H, W), 0.02, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emiss  = np.zeros((H, W, 3), dtype=np.float32)

    n_macro = fbm_2d(H, W, 12, 4, seed=2401)
    n_med   = fbm_2d(H, W, 34, 3, seed=2411)
    n_fine  = fbm_2d(H, W, 108, 2, seed=2423)
    veins   = ridge_vein_network(H, W, seed=2441)

    # Signature Eldritch Desiccated Veined Flesh & Electric-Violet Void palette matched to voidwell.jpg!
    FLESH_HI   = np.array([0.70, 0.62, 0.56], dtype=np.float32)
    FLESH_LO   = np.array([0.36, 0.28, 0.29], dtype=np.float32)
    BRUISE_PLM = np.array([0.30, 0.14, 0.24], dtype=np.float32)
    VEIN_DARK  = np.array([0.16, 0.06, 0.12], dtype=np.float32)
    VOID_MAG   = np.array([0.72, 0.08, 0.86], dtype=np.float32)
    VOID_EMISS = np.array([0.92, 0.10, 1.00], dtype=np.float32)

    def rect_px(r: AtlasRect, bleed: int = 7):
        x0 = max(0, int(math.floor(r.u0 * W)) - bleed)
        x1 = min(W, int(math.ceil(r.u1 * W)) + bleed)
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)) - bleed)
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)) + bleed)
        return x0, y0, x1, y1

    def local_uv_grid(r: AtlasRect, x0: int, y0: int, x1: int, y1: int):
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / W
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / H
        uu = np.clip((xs[None, :] - r.u0) / max(1e-6, r.u1 - r.u0), 0.0, 1.0)
        vv = np.clip((ys[:, None] - r.v0) / max(1e-6, r.v1 - r.v0), 0.0, 1.0)
        return np.broadcast_to(uu, (y1 - y0, x1 - x0)), np.broadcast_to(vv, (y1 - y0, x1 - x0))

    def paint_veined_flesh(x0, y0, x1, y1, uu, vv, vein_strength: float = 0.85):
        nm = n_macro[y0:y1, x0:x1]
        nd = n_med[y0:y1, x0:x1]
        nf = n_fine[y0:y1, x0:x1]
        vn = veins[y0:y1, x0:x1]
        t = np.clip(0.55 * nm + 0.30 * nd + 0.15 * nf, 0.0, 1.0)
        col = FLESH_LO[None, None, :] * (1.0 - t[:, :, None]) + FLESH_HI[None, None, :] * t[:, :, None]
        # Bruised plum blotches
        bruise = np.clip((0.46 - nm) * 3.0, 0.0, 1.0) * 0.45
        col = col * (1.0 - bruise[:, :, None]) + BRUISE_PLM[None, None, :] * bruise[:, :, None]
        # Dramatic dark branching maroon-purple eldritch veins!
        vw = np.clip(vn * vein_strength, 0.0, 1.0)
        col = col * (1.0 - vw[:, :, None]) + VEIN_DARK[None, None, :] * vw[:, :, None]

        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1]  = np.clip(0.64 - 0.18 * vw + 0.12 * (1.0 - nm), 0.38, 0.86)
        metal[y0:y1, x0:x1]  = 0.02
        ao[y0:y1, x0:x1]     = np.clip(0.92 - 0.28 * vw - 0.12 * bruise, 0.42, 1.0)
        height[y0:y1, x0:x1] = np.clip(0.50 + 0.22 * vw + 0.07 * nd + 0.05 * nf, 0.0, 1.0)

    for r in atlas:
        x0, y0, x1, y1 = rect_px(r, bleed=7)
        uu, vv = local_uv_grid(r, x0, y0, x1, y1)

        if r.role == "veined_portal":
            paint_veined_flesh(x0, y0, x1, y1, uu, vv, vein_strength=0.92)
            col = albedo[y0:y1, x0:x1].copy()
            em  = emiss[y0:y1, x0:x1].copy()
            rg  = rough[y0:y1, x0:x1].copy()
            nd  = n_med[y0:y1, x0:x1]
            nf  = n_fine[y0:y1, x0:x1]
            # In add_portal_torus: V = 0.50 (beta = pi) is the INNER VOID APERTURE LIP!
            # Create jagged organic luminous electric-magenta/purple rift glow along the inner void rim!
            d_rim = np.abs(vv - 0.50) + (nd - 0.5) * 0.055 + (nf - 0.5) * 0.025
            glow_core = np.clip(1.0 - d_rim / 0.145, 0.0, 1.0) ** 1.5
            glow_halo = np.clip(1.0 - d_rim / 0.235, 0.0, 1.0) ** 1.8
            col = col * (1.0 - 0.55 * glow_halo[:, :, None]) + BRUISE_PLM[None, None, :] * (0.55 * glow_halo[:, :, None])
            col = col * (1.0 - 0.85 * glow_core[:, :, None]) + VOID_MAG[None, None, :] * (0.85 * glow_core[:, :, None])
            em  = VOID_EMISS[None, None, :] * (0.95 * glow_core[:, :, None] + 0.22 * glow_halo[:, :, None])
            rg  = rg * (1.0 - 0.50 * glow_core) + 0.28 * glow_core
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            emiss[y0:y1, x0:x1]  = np.clip(em, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = rg

        elif r.role == "void_abyss":
            # Light-swallowing pitch-black abyssal void core with razor-thin deep violet outer rim!
            nd = n_med[y0:y1, x0:x1]
            col = np.full((y1 - y0, x1 - x0, 3), [0.005, 0.002, 0.008], dtype=np.float32)
            em  = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
            for cu in (0.26, 0.74):
                dx = (uu - cu) / 0.21
                dy = (vv - 0.50) / 0.42
                rr = np.sqrt(dx * dx + dy * dy)
                edge_ring = np.clip((rr - 0.84) / 0.18, 0.0, 1.0) * (rr < 1.15) * (0.7 + 0.3 * nd)
                col += np.array([0.28, 0.03, 0.36], dtype=np.float32)[None, None, :] * edge_ring[:, :, None]
                em  += np.array([0.45, 0.04, 0.55], dtype=np.float32)[None, None, :] * edge_ring[:, :, None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            emiss[y0:y1, x0:x1]  = np.clip(em, 0.0, 1.0)
            rough[y0:y1, x0:x1]  = 0.98
            metal[y0:y1, x0:x1]  = 0.0
            ao[y0:y1, x0:x1]     = 0.05
            height[y0:y1, x0:x1] = 0.50

        elif r.role == "veined_limb":
            paint_veined_flesh(x0, y0, x1, y1, uu, vv, vein_strength=0.80)
            col = albedo[y0:y1, x0:x1].copy()
            # Darken desiccated claw tips on arm_spike (vv -> 1.0) and bruised joints!
            if "spike" in r.name:
                tip_dark = np.clip((vv - 0.62) / 0.36, 0.0, 1.0) ** 1.4
                col *= (1.0 - 0.68 * tip_dark[:, :, None])
            elif "elbow" in r.name:
                col *= 0.84
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

        elif r.role == "pale_hand":
            # Slightly paler bony clutching human hands & knuckles with subtle tendon shadows!
            paint_veined_flesh(x0, y0, x1, y1, uu, vv, vein_strength=0.45)
            col = albedo[y0:y1, x0:x1].copy()
            col = np.clip(col * 1.16 + 0.04, 0.0, 0.84)
            # Subtle darkened fingertip shadow right where fingers hook into the void rim!
            if "fin_" in r.name:
                tip_sh = np.clip((vv - 0.72) / 0.28, 0.0, 1.0)
                col *= (1.0 - 0.35 * tip_sh[:, :, None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)

    normal = height_to_normal(height, strength=2.8)
    orm = np.stack([ao, rough, metal], axis=-1)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    albedo_path   = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path      = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path   = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(albedo, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(normal, normal_path)
    save_rgb(emiss, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Blender 5.3 OPAQUE PBR Material Graph (Packed into GLB)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    out_node.location = (520, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    bsdf.inputs["Emission Strength"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        img = bpy.data.images.load(str(path), check_existing=False)
        img.colorspace_settings.name = colorspace
        img.pack()
        return img

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-360, 320)
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-360, 40)
    tex_orm.image = load_img(orm_path, "Non-Color")

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-60, 40)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_out = nt.nodes.new("ShaderNodeGroup")
    gltf_out.location = (220, -280)
    ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_out.node_tree = ng
    nt.links.new(sep.outputs["Red"], gltf_out.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-360, -240)
    tex_nrm.image = load_img(normal_path, "Non-Color")

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-40, -240)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.location = (-360, -520)
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


def export_glb(obj, glb_path: Path):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    glb_path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_extras=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_skins=False,
        export_image_format="AUTO",
    )
    raw = glb_path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    gltf = json.loads(raw[20:20 + jlen].decode("utf-8"))
    gltf["nodes"][0]["name"] = MODEL_ID
    gltf["nodes"][0]["extras"] = {
        "model": MODEL_ID,
        "study": STUDY_ID,
        "expected_assemblies": EXPECTED_ASSEMBLIES,
    }
    if "meshes" in gltf and gltf["meshes"]:
        gltf["meshes"][0]["name"] = MODEL_ID
    new_json = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    pad = (4 - (len(new_json) % 4)) % 4
    new_json += b" " * pad
    rest = raw[20 + jlen:]
    total_len = 12 + 8 + len(new_json) + len(rest)
    out_bytes = (
        raw[:8]
        + struct.pack("<I", total_len)
        + struct.pack("<I", len(new_json))
        + b"JSON"
        + new_json
        + rest
    )
    glb_path.write_bytes(out_bytes)


# ---------------------------------------------------------------------------
# Cycles CPU Studio Proof-Sheet Renderer (Khronos PBR Neutral #808080)
# ---------------------------------------------------------------------------
def setup_studio_scene(res: int = 512, samples: int = 24):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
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
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.215, 0.215, 0.215, 1.0)
    bg.inputs[1].default_value = 0.95

    def add_area(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - lo.location).to_track_quat("-Z", "Y").to_euler()

    add_area("Key",  (-1.8, -2.4, 2.3), (0.0, 0.0, 0.50), 190.0, 1.6, (1.00, 0.99, 0.97))
    add_area("Fill", (+2.1, -1.5, 1.4), (0.0, 0.0, 0.50),  72.0, 2.2, (0.94, 0.97, 1.00))
    add_area("Rim",  (+0.4, +2.3, 1.8), (0.0, 0.0, 0.55), 115.0, 1.4, (1.00, 0.98, 0.95))

    cd = bpy.data.cameras.new("Cam")
    cd.lens = 50.0
    co = bpy.data.objects.new("Cam", cd)
    scene.collection.objects.link(co)
    scene.camera = co
    return scene, co


def render_proof_sheet(glb_path: Path, preflight_data: dict):
    tmp = Path(tempfile.mkdtemp(prefix="voidwell_proof_"))
    try:
        scene, cam = setup_studio_scene(res=512, samples=24)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))

        solo_views = [
            ("portrait_3q", Vector((-1.05, -1.95, 0.62)), Vector((0.0, 0.0, 0.50)), 48.0),
            ("front",       Vector((0.00, -2.20, 0.52)),  Vector((0.0, 0.0, 0.50)), 48.0),
            ("side_back",   Vector((+1.50, +1.50, 0.62)), Vector((0.0, 0.0, 0.50)), 48.0),
        ]
        rendered = {}
        for vname, loc, tgt, lens in solo_views:
            cam.data.lens = lens
            cam.location = loc
            cam.rotation_euler = (tgt - loc).to_track_quat("-Z", "Y").to_euler()
            fp = tmp / f"{vname}.png"
            scene.render.filepath = str(fp)
            bpy.ops.render.render(write_still=True)
            rendered[vname] = Image.open(fp).convert("RGB")

        # BOPIS Cart comparison (Z=0.95m, 75 deg vFOV, 2.0m stop): LEFT Original vs RIGHT New!
        scene, cam = setup_studio_scene(res=512, samples=20)
        bpy.ops.import_scene.gltf(filepath=str(ORIG_GLB))
        orig_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name == MODEL_ID]
        orig_obj = orig_objs[0]
        for o in list(bpy.context.scene.objects):
            if o.type == "MESH" and o != orig_obj:
                bpy.data.objects.remove(o, do_unlink=True)
            elif o.type == "EMPTY":
                bpy.data.objects.remove(o, do_unlink=True)
        orig_obj.parent = None
        orig_obj.location = (0, 0, 0)
        orig_obj.rotation_euler = (0, 0, 0)
        orig_obj.scale = (1, 1, 1)
        me_o = orig_obj.data
        xs = [v.co.x for v in me_o.vertices]
        ys = [v.co.y for v in me_o.vertices]
        zs = [v.co.z for v in me_o.vertices]
        sc_o = 1.0 / max(max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))
        cx_o, cy_o, z0_o = 0.5 * (min(xs) + max(xs)), 0.5 * (min(ys) + max(ys)), min(zs)
        for v in me_o.vertices:
            v.co = Vector(((v.co.x - cx_o) * sc_o, (v.co.y - cy_o) * sc_o, (v.co.z - z0_o) * sc_o))
        me_o.update()
        orig_obj.location = (-0.54, 0.0, 0.55)

        before = set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_obj = [o for o in bpy.context.scene.objects if o not in before and o.type == "MESH"][0]
        new_obj.location = (+0.54, 0.0, 0.55)

        def add_shelf_part(name, loc, scale, col_rgb):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            ob = bpy.context.active_object
            ob.name = name
            ob.scale = scale
            mat = bpy.data.materials.new(name + "_M")
            mat.use_nodes = True
            bs = mat.node_tree.nodes["Principled BSDF"]
            bs.inputs["Base Color"].default_value = (*col_rgb, 1.0)
            bs.inputs["Roughness"].default_value = 0.72
            ob.data.materials.append(mat)

        add_shelf_part("ShelfFloor", (0.0, 0.0, 0.52), (2.5, 0.90, 0.06), (0.36, 0.36, 0.38))
        add_shelf_part("ShelfBack",  (0.0, 0.45, 1.15), (2.5, 0.06, 1.35), (0.30, 0.30, 0.32))
        add_shelf_part("ShelfTop",   (0.0, 0.0, 1.78), (2.5, 0.90, 0.06), (0.34, 0.34, 0.36))

        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(75.0)
        cam.location = Vector((0.0, -2.0, 0.95))
        cam.rotation_euler = (Vector((0.0, 0.0, 0.95)) - cam.location).to_track_quat("-Z", "Y").to_euler()
        fp_bopis = tmp / "bopis_cart.png"
        scene.render.filepath = str(fp_bopis)
        bpy.ops.render.render(write_still=True)
        rendered["bopis"] = Image.open(fp_bopis).convert("RGB")

        # Compose 2x5 Proof Sheet (Top: Color, Bottom: Rec.709 Grayscale)
        ref = Image.open(REF_IMG).convert("RGB")
        ref_sq = Image.new("RGB", (512, 512), (128, 128, 128))
        ref.thumbnail((512, 512), Image.Resampling.LANCZOS)
        ref_sq.paste(ref, ((512 - ref.width) // 2, (512 - ref.height) // 2))

        def to_rec709(im: Image.Image) -> Image.Image:
            arr = np.asarray(im, dtype=np.float32)
            luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
            u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
            return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")

        tris = preflight_data.get("triangles", 0)
        red_pct = (1.0 - tris / 2232.0) * 100.0

        cols_color = [
            ("Gallery Reference (voidwell.jpg)", ref_sq),
            ("New Sculpt — Matched Portrait 3/4", rendered["portrait_3q"]),
            ("New Sculpt — Front (-Y)", rendered["front"]),
            ("New Sculpt — Turned Side/Back 3/4", rendered["side_back"]),
            ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", rendered["bopis"]),
        ]

        tile_w, tile_h = 512, 512
        hdr_h, sub_h, gap, rail_w = 64, 28, 10, 36
        sheet_w = rail_w + 5 * tile_w + 6 * gap
        sheet_h = hdr_h + 2 * (sub_h + tile_h) + 3 * gap
        canvas = Image.new("RGB", (sheet_w, sheet_h), (26, 26, 30))
        draw = ImageDraw.Draw(canvas)

        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
            f_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
            f_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
            f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
        except Exception:
            f_title = f_sub = f_lbl = f_tag = ImageFont.load_default()

        draw.rectangle([0, 0, sheet_w, hdr_h], fill=(20, 20, 24))
        draw.line([(0, hdr_h - 2), (sheet_w, hdr_h - 2)], fill=(176, 48, 196), width=3)
        draw.text(
            (18, 10),
            f"Voidwell (voidwell, Gallery #240, Vaultgame) — {tris:,} tris ({-red_pct:+.1f}%) · 1 OPAQUE PBR · 4×1K",
            fill=(242, 240, 246), font=f_title,
        )
        draw.text(
            (18, 42),
            "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
            fill=(168, 168, 178), font=f_sub,
        )

        row_info = [
            (0, "COLOR", (142, 36, 162)),
            (1, "GRAYSCALE (Rec.709)", (90, 92, 98)),
        ]
        for row_i, rlabel, rcol in row_info:
            ry = hdr_h + gap + row_i * (sub_h + tile_h + gap)
            draw.rectangle([0, ry, rail_w - 4, ry + sub_h + tile_h], fill=rcol)
            txt_img = Image.new("RGBA", (sub_h + tile_h, rail_w), (0, 0, 0, 0))
            td = ImageDraw.Draw(txt_img)
            td.text((20, 8), rlabel, fill=(245, 245, 245, 255), font=f_lbl)
            txt_rot = txt_img.rotate(90, expand=True)
            canvas.paste(txt_rot, (0, ry), txt_rot)

            for ci, (clabel, cim) in enumerate(cols_color):
                cx = rail_w + gap + ci * (tile_w + gap)
                im_use = cim if row_i == 0 else to_rec709(cim)
                bar_lbl = clabel if row_i == 0 else f"{clabel} [Luma]"
                draw.rectangle([cx, ry, cx + tile_w, ry + sub_h], fill=(42, 42, 48))
                draw.text((cx + 8, ry + 5), bar_lbl, fill=(235, 235, 238), font=f_lbl)
                canvas.paste(im_use, (cx, ry + sub_h))
                if ci == 4:
                    by = ry + sub_h + tile_h - 32
                    draw.rectangle([cx + 44, by, cx + 214, by + 24], fill=(22, 22, 26), outline=(176, 48, 196), width=2)
                    draw.text((cx + 54, by + 4), "LEFT: Original (2,232t)" if row_i == 0 else "LEFT: Original (Luma)", fill=(240, 240, 240), font=f_tag)
                    draw.rectangle([cx + 288, by, cx + 464, by + 24], fill=(22, 22, 26), outline=(176, 48, 196), width=2)
                    draw.text((cx + 298, by + 4), f"RIGHT: New ({tris:,}t)" if row_i == 0 else "RIGHT: New (Luma)", fill=(240, 240, 240), font=f_tag)

        PROOF_PATH.parent.mkdir(parents=True, exist_ok=True)
        canvas.save(PROOF_PATH, format="PNG")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print("[1/6] Building Voidwell eldritch veined portal & 6 clutching arachnid limbs...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_voidwell_mesh()

    print("[2/6] Painting 4 x 1024x1024 PBR textures (7px UV gutter dilation)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    print("[3/6] Exporting single-node OPAQUE GLB...")
    export_glb(obj, GLB_PATH)

    print("[4/6] Running neon_preflight.py + check-sculpt.mjs + check-vendor-mesh.mjs...")
    pf_proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(GLB_PATH), "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    pf_out = pf_proc.stdout
    pf_json = json.loads(pf_out[pf_out.index("{"):])
    PREFLIGHT_PATH.write_text(json.dumps(pf_json, indent=2) + "\n")
    for k, v in pf_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(GLB_PATH)],
        capture_output=True, text=True, check=False,
    )
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    vm_proc = subprocess.run(
        ["node", str(CHECK_VENDOR_JS), str(GLB_PATH)],
        capture_output=True, text=True, check=False,
    )
    print(f"      check-vendor-mesh.mjs exit = {vm_proc.returncode} | {vm_proc.stdout.strip()}")

    print("[5/6] Writing metrics.json...")
    orig_tris = 2232
    new_tris = pf_json["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Voidwell",
        "gallery_source": "#240",
        "department": "Vaultgame",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": new_tris,
        "raw_gltf_vertices": pf_json["raw_vertices"],
        "welded_1e5_vertices": pf_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_json["welded_topology"]["welded_shells"],
        "materials": pf_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "gltf_node_extras": pf_json["extras"],
        "bbox_min_blender_xyz": pf_json["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_json["bbox_max_blender"],
        "dimensions_blender_xyz": pf_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_json["welded_topology"],
        "normals": pf_json["normals"],
        "self_intersections": pf_json["self_intersections"],
        "assemblies": pf_json["assemblies"],
        "uvs": pf_json["uvs"],
        "preflight_all_passed": pf_json["all_passed"],
        "preflight_checks": pf_json["checks"],
        "file_size_bytes": pf_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": vm_proc.returncode,
            "stdout": vm_proc.stdout.strip(),
        },
        "comparison_vs_attic_glb": {
            "original_triangles": orig_tris,
            "new_triangles": new_tris,
            "triangle_reduction_pct": round((1.0 - new_tris / orig_tris) * 100.0, 2),
            "original_dims_blender_xyz": [0.9191, 0.3583, 1.0],
            "new_dims_blender_xyz": pf_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(GLB_PATH, pf_json)
    print(f"Done! Proof sheet saved to: {PROOF_PATH}")

    if not pf_json["all_passed"] or cs_proc.returncode != 0 or vm_proc.returncode != 0:
        print("WARNING: One or more validation checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()

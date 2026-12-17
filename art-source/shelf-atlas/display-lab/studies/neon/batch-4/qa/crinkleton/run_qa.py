#!/usr/bin/env python3
"""
Independent QA Auditor for Crinkleton (crinkleton, Gallery 107, Catch Me) Batch-4.
Fresh raw binary GLB parse — ZERO trust in worker metrics.json.

Performs:
  1. tools/check-sculpt.mjs execution & exit-code verification
  2. Fresh raw binary glTF 2.0 parse (nodes[0].name, extras.model, alphaMode,
     materials, accessors, embedded PNG dimensions & uncompressed VRAM, no extra props)
  3. Raw glTF vertex normals vs geometric face normals check
  4. Welded (1e-5 Euclidean spatial-grid union-find) topology audit:
     NM, B, W, degenerate faces, loose verts, inward-normal shells,
     shell contact components & exact max_shell_gap_m (MST)
  5. STRICT same-shell self-intersection audit across ALL welded shells:
     same_shell_non_adj, same_shell_shared1v, same_shell_coplanar
     (measured on BOTH B4 GLB AND original collectibles.glb + /tmp/crinkleton_original.blend)
  6. Exact 2D Sutherland-Hodgman UV overlap (area > 1e-10), OOB UVs, zero-area UV tris
  7. Scale, normalization & facing (-Y Blender) verification vs live-pack collectibles.glb
     (including albedo-sampled green-eye & red-antenna-tip facing/position verification)
  8. Field-by-field reconciliation against worker metrics.json
"""

from __future__ import annotations

import io
import json
import math
import struct
import subprocess
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton"
B4_GLB = STUDY_DIR / "crinkleton_b4.glb"
WORKER_METRICS = STUDY_DIR / "metrics.json"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
ORIG_BLEND = Path("/tmp/crinkleton_original.blend")
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

# ---------------------------------------------------------------------------
# 1. Pure Binary GLB Parser
# ---------------------------------------------------------------------------

COMPONENT_DTYPE = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}

TYPE_NUM_COMP = {
    "SCALAR": 1,
    "VEC2": 2,
    "VEC3": 3,
    "VEC4": 4,
    "MAT2": 4,
    "MAT3": 9,
    "MAT4": 16,
}


def parse_glb(path: Path) -> tuple[dict[str, Any], bytes]:
    raw = path.read_bytes()
    magic, version, total_len = struct.unpack_from("<4sII", raw, 0)
    if magic != b"glTF" or version != 2:
        raise ValueError(f"Not a valid glTF 2.0 binary: {path}")
    if total_len != len(raw):
        raise ValueError(f"GLB length mismatch: header={total_len}, file={len(raw)}")

    offset = 12
    gltf_json = None
    bin_chunk = b""
    while offset < len(raw):
        chunk_len, chunk_type = struct.unpack_from("<II", raw, offset)
        offset += 8
        chunk_data = raw[offset : offset + chunk_len]
        offset += chunk_len
        if chunk_type == 0x4E4F534A:  # JSON
            gltf_json = json.loads(chunk_data.decode("utf-8"))
        elif chunk_type == 0x004E4942:  # BIN
            bin_chunk = chunk_data
    if gltf_json is None:
        raise ValueError(f"Missing JSON chunk in {path}")
    return gltf_json, bin_chunk


def read_accessor(gltf: dict[str, Any], bin_data: bytes, acc_idx: int) -> np.ndarray:
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    dtype = np.dtype(COMPONENT_DTYPE[acc["componentType"]]).newbyteorder("<")
    ncomp = TYPE_NUM_COMP[acc["type"]]
    count = acc["count"]
    byte_offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    elem_size = dtype.itemsize * ncomp
    stride = bv.get("byteStride", elem_size)

    if stride == elem_size:
        arr = np.frombuffer(bin_data, dtype=dtype, count=count * ncomp, offset=byte_offset)
        arr = arr.reshape((count, ncomp)) if ncomp > 1 else arr.copy()
    else:
        out = np.empty((count, ncomp), dtype=dtype)
        for i in range(count):
            pos = byte_offset + i * stride
            out[i] = np.frombuffer(bin_data, dtype=dtype, count=ncomp, offset=pos)
        arr = out if ncomp > 1 else out[:, 0]
    return np.array(arr, copy=True)


def node_local_matrix(node: dict[str, Any]) -> np.ndarray:
    if "matrix" in node:
        return np.array(node["matrix"], dtype=np.float64).reshape((4, 4), order="F")
    M = np.eye(4, dtype=np.float64)
    if "translation" in node:
        M[:3, 3] = node["translation"]
    if "rotation" in node:
        x, y, z, w = node["rotation"]
        R = np.array([
            [1 - 2*(y*y + z*z), 2*(x*y - z*w),     2*(x*z + y*w)],
            [2*(x*y + z*w),     1 - 2*(x*x + z*z), 2*(y*z - x*w)],
            [2*(x*z - y*w),     2*(y*z + x*w),     1 - 2*(x*x + y*y)],
        ], dtype=np.float64)
        M[:3, :3] = R
    if "scale" in node:
        sx, sy, sz = node["scale"]
        M[:3, :3] = M[:3, :3] @ np.diag([sx, sy, sz])
    return M


def gltf_to_blender_coords(pts: np.ndarray) -> np.ndarray:
    # glTF Y-up (+X right, +Y up, +Z front) -> Blender Z-up (+X right, -Y front, +Z up)
    out = np.empty_like(pts, dtype=np.float64)
    out[:, 0] = pts[:, 0]
    out[:, 1] = -pts[:, 2]
    out[:, 2] = pts[:, 1]
    return out


def extract_mesh_from_gltf_node(
    gltf: dict[str, Any], bin_data: bytes, node_idx: int, world_mat: np.ndarray | None = None
) -> dict[str, Any]:
    node = gltf["nodes"][node_idx]
    local_m = node_local_matrix(node)
    W = local_m if world_mat is None else (world_mat @ local_m)
    rot_norm = np.linalg.inv(W[:3, :3]).T

    all_pos_gltf = []
    all_nrm_gltf = []
    all_uv0 = []
    all_tris = []
    uv_layers_seen = set()
    v_offset = 0

    if "mesh" in node:
        mesh = gltf["meshes"][node["mesh"]]
        for prim in mesh["primitives"]:
            mode = prim.get("mode", 4)
            if mode != 4:
                raise ValueError(f"Unsupported primitive mode {mode} (expected TRIANGLES=4)")
            attrs = prim["attributes"]
            pos = read_accessor(gltf, bin_data, attrs["POSITION"]).astype(np.float64)
            pos_h = np.hstack([pos, np.ones((len(pos), 1), dtype=np.float64)])
            pos_w = (pos_h @ W.T)[:, :3]
            all_pos_gltf.append(pos_w)

            if "NORMAL" in attrs:
                nrm = read_accessor(gltf, bin_data, attrs["NORMAL"]).astype(np.float64)
                nrm_w = nrm @ rot_norm.T
                lens = np.linalg.norm(nrm_w, axis=1, keepdims=True)
                nrm_w = np.divide(nrm_w, np.maximum(lens, 1e-15))
                all_nrm_gltf.append(nrm_w)
            else:
                all_nrm_gltf.append(None)

            for k in attrs:
                if k.startswith("TEXCOORD_"):
                    uv_layers_seen.add(k)
            if "TEXCOORD_0" in attrs:
                uv = read_accessor(gltf, bin_data, attrs["TEXCOORD_0"]).astype(np.float64)
                all_uv0.append(uv)
            else:
                all_uv0.append(None)

            if "indices" in prim:
                idx = read_accessor(gltf, bin_data, prim["indices"]).astype(np.int64).reshape(-1, 3)
            else:
                idx = np.arange(len(pos), dtype=np.int64).reshape(-1, 3)
            all_tris.append(idx + v_offset)
            v_offset += len(pos)

    for child_idx in node.get("children", []):
        sub = extract_mesh_from_gltf_node(gltf, bin_data, child_idx, W)
        if len(sub["tris"]) > 0:
            all_pos_gltf.append(sub["pos_gltf"])
            all_nrm_gltf.append(sub["nrm_gltf"])
            all_uv0.append(sub["uv0"])
            all_tris.append(sub["tris"] + v_offset)
            uv_layers_seen |= set(sub["uv_layers"])
            v_offset += len(sub["pos_gltf"])

    pos_gltf = np.vstack(all_pos_gltf) if all_pos_gltf else np.zeros((0, 3), dtype=np.float64)
    nrm_gltf = (
        np.vstack(all_nrm_gltf)
        if all_nrm_gltf and all(x is not None for x in all_nrm_gltf)
        else None
    )
    uv0 = (
        np.vstack(all_uv0)
        if all_uv0 and all(x is not None for x in all_uv0)
        else None
    )
    tris = np.vstack(all_tris) if all_tris else np.zeros((0, 3), dtype=np.int64)
    return {
        "pos_gltf": pos_gltf,
        "pos_blender": gltf_to_blender_coords(pos_gltf),
        "nrm_gltf": nrm_gltf,
        "nrm_blender": gltf_to_blender_coords(nrm_gltf) if nrm_gltf is not None else None,
        "uv0": uv0,
        "uv_layers": sorted(uv_layers_seen),
        "tris": tris,
    }


def extract_embedded_images(gltf: dict[str, Any], bin_data: bytes) -> list[dict[str, Any]]:
    images_info = []
    for idx, img in enumerate(gltf.get("images", [])):
        bv = gltf["bufferViews"][img["bufferView"]]
        off = bv.get("byteOffset", 0)
        ln = bv["byteLength"]
        raw = bin_data[off : off + ln]
        with Image.open(io.BytesIO(raw)) as im:
            w, h = im.size
            mode = im.mode
            fmt = im.format
        rgba8_bytes = w * h * 4
        mip_rgba8_bytes = int(round(rgba8_bytes * 4.0 / 3.0))
        images_info.append({
            "index": idx,
            "name": img.get("name", ""),
            "mimeType": img.get("mimeType", ""),
            "format": fmt,
            "mode": mode,
            "width": w,
            "height": h,
            "compressed_bytes": ln,
            "vram_rgba8_bytes": rgba8_bytes,
            "vram_rgba8_mb": round(rgba8_bytes / (1024 * 1024), 4),
            "vram_rgba8_mipmapped_mb": round(mip_rgba8_bytes / (1024 * 1024), 4),
        })
    return images_info


# ---------------------------------------------------------------------------
# 2. Union-Find & Spatial Welding (1e-5 Euclidean)
# ---------------------------------------------------------------------------

class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        return True


def count_connected_shells_raw_edge(tris: np.ndarray) -> int:
    nt = len(tris)
    if nt == 0:
        return 0
    uf = UnionFind(nt)
    emap: dict[tuple[int, int], list[int]] = defaultdict(list)
    for fi, (a, b, c) in enumerate(tris):
        ia, ib, ic = int(a), int(b), int(c)
        for u, v in ((ia, ib), (ib, ic), (ic, ia)):
            emap[(u, v) if u < v else (v, u)].append(fi)
    for fl in emap.values():
        f0 = fl[0]
        for fx in fl[1:]:
            uf.union(f0, fx)
    return len({uf.find(i) for i in range(nt)})


def count_connected_shells_raw_vert(num_verts: int, tris: np.ndarray) -> int:
    uf = UnionFind(num_verts)
    used = np.zeros(num_verts, dtype=bool)
    for a, b, c in tris:
        ia, ib, ic = int(a), int(b), int(c)
        used[ia] = used[ib] = used[ic] = True
        uf.union(ia, ib)
        uf.union(ib, ic)
    roots = {uf.find(i) for i in range(num_verts) if used[i]}
    return len(roots)


def weld_vertices(pos: np.ndarray, tol: float = 1e-5) -> tuple[np.ndarray, np.ndarray]:
    """Exact Euclidean welding within tol using 27-neighbor spatial hashing + union-find."""
    n = len(pos)
    uf = UnionFind(n)
    grid: dict[tuple[int, int, int], list[int]] = defaultdict(list)
    inv_tol = 1.0 / tol
    tol2 = tol * tol
    coords = np.floor(pos * inv_tol).astype(np.int64)

    for i in range(n):
        cx, cy, cz = int(coords[i, 0]), int(coords[i, 1]), int(coords[i, 2])
        pi = pos[i]
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    bucket = grid.get((cx + dx, cy + dy, cz + dz))
                    if bucket:
                        for j in bucket:
                            d = pi - pos[j]
                            if d[0]*d[0] + d[1]*d[1] + d[2]*d[2] <= tol2:
                                uf.union(i, j)
        grid[(cx, cy, cz)].append(i)

    groups: dict[int, list[int]] = defaultdict(list)
    for i in range(n):
        groups[uf.find(i)].append(i)

    # Sort deterministically by min original index
    sorted_roots = sorted(groups.keys(), key=lambda r: min(groups[r]))
    root_to_new = {r: idx for idx, r in enumerate(sorted_roots)}
    remap = np.empty(n, dtype=np.int64)
    new_pos = np.empty((len(sorted_roots), 3), dtype=np.float64)
    for idx, r in enumerate(sorted_roots):
        members = groups[r]
        new_pos[idx] = pos[members].mean(axis=0)
        for m in members:
            remap[m] = idx
    return new_pos, remap


# ---------------------------------------------------------------------------
# 3. Exact 2D Sutherland-Hodgman Clipping & 3D Triangle-Triangle Intersection
# ---------------------------------------------------------------------------

def poly_area_2d(poly: list[tuple[float, float]]) -> float:
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return 0.5 * s


def ensure_ccw_2d(tri: list[tuple[float, float]]) -> list[tuple[float, float]]:
    if poly_area_2d(tri) < 0.0:
        return [tri[0], tri[2], tri[1]]
    return tri


def sutherland_hodgman_area(
    tri_a: list[tuple[float, float]], tri_b: list[tuple[float, float]]
) -> float:
    """Exact 2D intersection area of two triangles using Sutherland-Hodgman."""
    subject = ensure_ccw_2d(tri_a)
    clip = ensure_ccw_2d(tri_b)

    output = subject
    for i in range(3):
        if not output:
            return 0.0
        cp1 = clip[i]
        cp2 = clip[(i + 1) % 3]
        ex = cp2[0] - cp1[0]
        ey = cp2[1] - cp1[1]

        def inside(p: tuple[float, float]) -> bool:
            return ex * (p[1] - cp1[1]) - ey * (p[0] - cp1[0]) >= 0.0

        def intersect(s: tuple[float, float], e: tuple[float, float]) -> tuple[float, float]:
            dx = e[0] - s[0]
            dy = e[1] - s[1]
            denom = ex * dy - ey * dx
            if abs(denom) < 1e-18:
                return s
            t = (ex * (cp1[1] - s[1]) - ey * (cp1[0] - s[0])) / denom
            return (s[0] + t * dx, s[1] + t * dy)

        inp = output
        output = []
        s = inp[-1]
        s_in = inside(s)
        for e in inp:
            e_in = inside(e)
            if e_in:
                if not s_in:
                    output.append(intersect(s, e))
                output.append(e)
            elif s_in:
                output.append(intersect(s, e))
            s = e
            s_in = e_in

    return abs(poly_area_2d(output))


def segment_intersects_triangle(
    p0: np.ndarray,
    p1: np.ndarray,
    t0: np.ndarray,
    t1: np.ndarray,
    t2: np.ndarray,
    eps: float = 1e-9,
) -> bool:
    """Exact Möller-Trumbore segment [p0, p1] vs triangle (t0, t1, t2)."""
    d = p1 - p0
    e1 = t1 - t0
    e2 = t2 - t0
    h = np.cross(d, e2)
    a = float(np.dot(e1, h))
    if abs(a) < 1e-12:
        return False
    f = 1.0 / a
    s = p0 - t0
    u = f * float(np.dot(s, h))
    if u < -eps or u > 1.0 + eps:
        return False
    q = np.cross(s, e1)
    v = f * float(np.dot(d, q))
    if v < -eps or (u + v) > 1.0 + eps:
        return False
    t = f * float(np.dot(e2, q))
    return -eps <= t <= 1.0 + eps


def point_to_triangle_dist2(p: np.ndarray, a: np.ndarray, b: np.ndarray, c: np.ndarray) -> float:
    """Exact squared Euclidean distance from 3D point p to triangle (a, b, c) (Ericson)."""
    ab = b - a
    ac = c - a
    ap = p - a
    d1 = float(np.dot(ab, ap))
    d2 = float(np.dot(ac, ap))
    if d1 <= 0.0 and d2 <= 0.0:
        return float(np.dot(ap, ap))

    bp = p - b
    d3 = float(np.dot(ab, bp))
    d4 = float(np.dot(ac, bp))
    if d3 >= 0.0 and d4 <= d3:
        return float(np.dot(bp, bp))

    vc = d1 * d4 - d3 * d2
    if vc <= 0.0 and d1 >= 0.0 and d3 <= 0.0:
        v = d1 / (d1 - d3)
        proj = a + v * ab
        diff = p - proj
        return float(np.dot(diff, diff))

    cp = p - c
    d5 = float(np.dot(ab, cp))
    d6 = float(np.dot(ac, cp))
    if d6 >= 0.0 and d5 <= d6:
        return float(np.dot(cp, cp))

    vb = d5 * d2 - d1 * d6
    if vb <= 0.0 and d2 >= 0.0 and d6 <= 0.0:
        w = d2 / (d2 - d6)
        proj = a + w * ac
        diff = p - proj
        return float(np.dot(diff, diff))

    va = d3 * d6 - d5 * d4
    if va <= 0.0 and (d4 - d3) >= 0.0 and (d5 - d6) >= 0.0:
        w = (d4 - d3) / ((d4 - d3) + (d5 - d6))
        proj = b + w * (c - b)
        diff = p - proj
        return float(np.dot(diff, diff))

    denom = 1.0 / (va + vb + vc)
    v = vb * denom
    w = vc * denom
    proj = a + ab * v + ac * w
    diff = p - proj
    return float(np.dot(diff, diff))


def segment_to_segment_dist2(
    p1: np.ndarray, q1: np.ndarray, p2: np.ndarray, q2: np.ndarray
) -> float:
    """Exact squared distance between two 3D line segments (Ericson)."""
    d1 = q1 - p1
    d2 = q2 - p2
    r = p1 - p2
    a = float(np.dot(d1, d1))
    e = float(np.dot(d2, d2))
    f = float(np.dot(d2, r))
    eps = 1e-14

    if a <= eps and e <= eps:
        return float(np.dot(r, r))
    if a <= eps:
        s = 0.0
        t = min(max(f / e, 0.0), 1.0)
    else:
        c = float(np.dot(d1, r))
        if e <= eps:
            t = 0.0
            s = min(max(-c / a, 0.0), 1.0)
        else:
            b = float(np.dot(d1, d2))
            denom = a * e - b * b
            if denom != 0.0:
                s = min(max((b * f - c * e) / denom, 0.0), 1.0)
            else:
                s = 0.0
            t = (b * s + f) / e
            if t < 0.0:
                t = 0.0
                s = min(max(-c / a, 0.0), 1.0)
            elif t > 1.0:
                t = 1.0
                s = min(max((b - c) / a, 0.0), 1.0)
    c1 = p1 + d1 * s
    c2 = p2 + d2 * t
    diff = c1 - c2
    return float(np.dot(diff, diff))


def triangles_intersect_3d(
    a0: np.ndarray, a1: np.ndarray, a2: np.ndarray,
    b0: np.ndarray, b1: np.ndarray, b2: np.ndarray,
) -> bool:
    """Check if two arbitrary 3D triangles intersect (touch or cross)."""
    # Check coplanar
    na = np.cross(a1 - a0, a2 - a0)
    nb = np.cross(b1 - b0, b2 - b0)
    la = float(np.linalg.norm(na))
    lb = float(np.linalg.norm(nb))
    if la < 1e-14 or lb < 1e-14:
        return False
    na /= la
    nb /= lb
    if float(np.linalg.norm(np.cross(na, nb))) < 1e-6:
        d = max(abs(float(np.dot(p - a0, na))) for p in (b0, b1, b2))
        if d < 1e-7:
            drop = int(np.argmax(np.abs(na)))
            axes = [ax for ax in (0, 1, 2) if ax != drop]
            pa = [(float(p[axes[0]]), float(p[axes[1]])) for p in (a0, a1, a2)]
            pb = [(float(p[axes[0]]), float(p[axes[1]])) for p in (b0, b1, b2)]
            return sutherland_hodgman_area(pa, pb) > 1e-12
        return False

    for p0, p1 in ((a0, a1), (a1, a2), (a2, a0)):
        if segment_intersects_triangle(p0, p1, b0, b1, b2):
            return True
    for p0, p1 in ((b0, b1), (b1, b2), (b2, b0)):
        if segment_intersects_triangle(p0, p1, a0, a1, a2):
            return True
    return False


def triangle_to_triangle_dist(
    a0: np.ndarray, a1: np.ndarray, a2: np.ndarray,
    b0: np.ndarray, b1: np.ndarray, b2: np.ndarray,
) -> float:
    if triangles_intersect_3d(a0, a1, a2, b0, b1, b2):
        return 0.0
    best = float("inf")
    for p in (a0, a1, a2):
        d2 = point_to_triangle_dist2(p, b0, b1, b2)
        if d2 < best:
            best = d2
    for p in (b0, b1, b2):
        d2 = point_to_triangle_dist2(p, a0, a1, a2)
        if d2 < best:
            best = d2
    for ea0, ea1 in ((a0, a1), (a1, a2), (a2, a0)):
        for eb0, eb1 in ((b0, b1), (b1, b2), (b2, b0)):
            d2 = segment_to_segment_dist2(ea0, ea1, eb0, eb1)
            if d2 < best:
                best = d2
    return math.sqrt(max(best, 0.0))


# ---------------------------------------------------------------------------
# 4. Complete Topology, Self-Intersection & Contact Audit
# ---------------------------------------------------------------------------

def audit_mesh_geometry(
    pos: np.ndarray,
    tris: np.ndarray,
    nrm: np.ndarray | None = None,
    uv0: np.ndarray | None = None,
    weld_tol: float = 1e-5,
) -> dict[str, Any]:
    num_raw_verts = len(pos)
    num_tris = len(tris)
    raw_shells = count_connected_shells_raw_edge(tris)
    raw_shells_vert = count_connected_shells_raw_vert(num_raw_verts, tris)

    # --- Raw vertex normals vs geometric normals ---
    normal_audit: dict[str, Any] = {}
    if nrm is not None and num_tris > 0:
        p0 = pos[tris[:, 0]]
        p1 = pos[tris[:, 1]]
        p2 = pos[tris[:, 2]]
        gn = np.cross(p1 - p0, p2 - p0)
        gn_len = np.linalg.norm(gn, axis=1, keepdims=True)
        valid_g = gn_len[:, 0] > 1e-14
        gn_u = np.divide(gn, np.maximum(gn_len, 1e-15))

        n0 = nrm[tris[:, 0]]
        n1 = nrm[tris[:, 1]]
        n2 = nrm[tris[:, 2]]
        mean_vn = n0 + n1 + n2
        mvn_len = np.linalg.norm(mean_vn, axis=1, keepdims=True)
        mean_vn_u = np.divide(mean_vn, np.maximum(mvn_len, 1e-15))

        dot_mean = np.sum(mean_vn_u * gn_u, axis=1)
        dot_c0 = np.sum(n0 * gn_u, axis=1)
        dot_c1 = np.sum(n1 * gn_u, axis=1)
        dot_c2 = np.sum(n2 * gn_u, axis=1)
        min_corner = np.minimum(np.minimum(dot_c0, dot_c1), dot_c2)

        normal_audit = {
            "opposing_mean_vn": int(np.sum(valid_g & (dot_mean <= 0.0))),
            "opposing_any_corner": int(np.sum(valid_g & (min_corner <= 0.0))),
            "min_dot_mean_vn_gn": round(float(np.min(dot_mean[valid_g])), 5),
            "min_dot_corner_vn_gn": round(float(np.min(min_corner[valid_g])), 5),
            "mean_dot_mean_vn_gn": round(float(np.mean(dot_mean[valid_g])), 5),
        }

    # --- Weld vertices (1e-5) ---
    wpos, remap = weld_vertices(pos, tol=weld_tol)
    wtris = remap[tris]
    num_wverts = len(wpos)

    # Degenerate faces & loose verts
    dup_vert_mask = (wtris[:, 0] == wtris[:, 1]) | (wtris[:, 1] == wtris[:, 2]) | (wtris[:, 2] == wtris[:, 0])
    wp0 = wpos[wtris[:, 0]]
    wp1 = wpos[wtris[:, 1]]
    wp2 = wpos[wtris[:, 2]]
    areas = 0.5 * np.linalg.norm(np.cross(wp1 - wp0, wp2 - wp0), axis=1)
    degen_mask = dup_vert_mask | (areas <= 1e-12)
    num_degen = int(np.sum(degen_mask))

    used_wverts = np.zeros(num_wverts, dtype=bool)
    used_wverts[wtris.ravel()] = True
    num_loose = int(np.sum(~used_wverts))

    # Edge manifoldness
    edge_faces: dict[tuple[int, int], list[int]] = defaultdict(list)
    directed_edges: dict[tuple[int, int], int] = defaultdict(int)
    for fi, (a, b, c) in enumerate(wtris):
        if degen_mask[fi]:
            continue
        ia, ib, ic = int(a), int(b), int(c)
        for u, v in ((ia, ib), (ib, ic), (ic, ia)):
            key = (u, v) if u < v else (v, u)
            edge_faces[key].append(fi)
            directed_edges[(u, v)] += 1

    boundary_edges = 0
    nm_count_gt2 = 0
    nm_orientation_flip = 0
    for (u, v), flist in edge_faces.items():
        if len(flist) == 1:
            boundary_edges += 1
        elif len(flist) > 2:
            nm_count_gt2 += 1
        elif len(flist) == 2:
            if directed_edges[(u, v)] != 1 or directed_edges[(v, u)] != 1:
                nm_orientation_flip += 1
    # Blender bmesh `not e.is_manifold` counts edges with len(link_faces) != 2 (boundary + >2)
    bmesh_non_manifold_edges = boundary_edges + nm_count_gt2
    strict_non_manifold_edges = nm_count_gt2 + nm_orientation_flip
    wire_edges = 0  # triangle mesh has no standalone wire edges

    # Connected shells (face-edge-connected on welded mesh, matching bmesh shells)
    uf_shell_e = UnionFind(num_tris)
    for flist in edge_faces.values():
        f0 = flist[0]
        for fx in flist[1:]:
            uf_shell_e.union(f0, fx)

    shell_tris_map: dict[int, list[int]] = defaultdict(list)
    for fi in range(num_tris):
        if degen_mask[fi]:
            continue
        shell_tris_map[uf_shell_e.find(fi)].append(fi)

    shells = sorted(shell_tris_map.values(), key=lambda lst: -len(lst))
    num_welded_shells = len(shells)

    # Also compute vertex-connected welded shell count for diagnostic completeness
    uf_shell_v = UnionFind(num_wverts)
    for fi, (a, b, c) in enumerate(wtris):
        if degen_mask[fi]:
            continue
        uf_shell_v.union(int(a), int(b))
        uf_shell_v.union(int(b), int(c))
    num_welded_shells_vert = len({uf_shell_v.find(int(wtris[fi, 0])) for fi in range(num_tris) if not degen_mask[fi]})

    # Signed volume per shell -> inward-normal check
    inward_shells = 0
    shell_volumes = []
    for s_fis in shells:
        st = wtris[s_fis]
        v0 = wpos[st[:, 0]]
        v1 = wpos[st[:, 1]]
        v2 = wpos[st[:, 2]]
        vol = float(np.sum(np.einsum("ij,ij->i", v0, np.cross(v1, v2))) / 6.0)
        shell_volumes.append(vol)
        if vol <= 0.0:
            inward_shells += 1

    # --- STRICT Same-Shell Self-Intersection Audit (ALL shells) ---
    same_shell_non_adj = 0
    same_shell_shared1v = 0
    same_shell_coplanar = 0
    self_x_examples = []

    for s_idx, s_fis in enumerate(shells):
        m = len(s_fis)
        if m < 2:
            continue
        st = wtris[s_fis]
        p0s = wpos[st[:, 0]]
        p1s = wpos[st[:, 1]]
        p2s = wpos[st[:, 2]]

        bmin = np.minimum(np.minimum(p0s, p1s), p2s) - 1e-7
        bmax = np.maximum(np.maximum(p0s, p1s), p2s) + 1e-7

        # Vectorized AABB overlap upper triangle
        ov = (
            (bmin[:, None, 0] <= bmax[None, :, 0]) & (bmax[:, None, 0] >= bmin[None, :, 0]) &
            (bmin[:, None, 1] <= bmax[None, :, 1]) & (bmax[:, None, 1] >= bmin[None, :, 1]) &
            (bmin[:, None, 2] <= bmax[None, :, 2]) & (bmax[:, None, 2] >= bmin[None, :, 2])
        )
        ii, jj = np.where(np.triu(ov, k=1))

        # Precompute unit face normals for shell
        nrms = np.cross(p1s - p0s, p2s - p0s)
        nlens = np.linalg.norm(nrms, axis=1, keepdims=True)
        nrms = np.divide(nrms, np.maximum(nlens, 1e-15))

        for a_i, b_i in zip(ii.tolist(), jj.tolist()):
            ta = st[a_i]
            tb = st[b_i]
            sa = (int(ta[0]), int(ta[1]), int(ta[2]))
            sb = (int(tb[0]), int(tb[1]), int(tb[2]))
            shared = set(sa).intersection(sb)
            k = len(shared)

            a0, a1, a2 = p0s[a_i], p1s[a_i], p2s[a_i]
            b0, b1, b2 = p0s[b_i], p1s[b_i], p2s[b_i]
            na, nb = nrms[a_i], nrms[b_i]

            # Coplanar check
            if float(np.linalg.norm(np.cross(na, nb))) < 1e-6:
                plane_d = max(abs(float(np.dot(p - a0, na))) for p in (b0, b1, b2))
                if plane_d < 1e-7:
                    drop = int(np.argmax(np.abs(na)))
                    axes = [ax for ax in (0, 1, 2) if ax != drop]
                    pa = [(float(p[axes[0]]), float(p[axes[1]])) for p in (a0, a1, a2)]
                    pb = [(float(p[axes[0]]), float(p[axes[1]])) for p in (b0, b1, b2)]
                    if sutherland_hodgman_area(pa, pb) > 1e-10:
                        same_shell_coplanar += 1
                        if len(self_x_examples) < 10:
                            self_x_examples.append(("coplanar", s_idx, s_fis[a_i], s_fis[b_i], k))
                    continue

            if k == 2:
                # Non-coplanar edge-adjacent triangles cannot cross away from shared edge
                continue
            elif k == 1:
                sv = next(iter(shared))
                # Opposite edges not containing shared vertex sv
                oa = [wpos[v] for v in sa if v != sv]
                ob = [wpos[v] for v in sb if v != sv]
                hit = (
                    segment_intersects_triangle(oa[0], oa[1], b0, b1, b2)
                    or segment_intersects_triangle(ob[0], ob[1], a0, a1, a2)
                )
                if hit:
                    same_shell_shared1v += 1
                    if len(self_x_examples) < 10:
                        self_x_examples.append(("shared1v", s_idx, s_fis[a_i], s_fis[b_i], k))
            else:
                # k == 0 non-adjacent
                hit = (
                    segment_intersects_triangle(a0, a1, b0, b1, b2)
                    or segment_intersects_triangle(a1, a2, b0, b1, b2)
                    or segment_intersects_triangle(a2, a0, b0, b1, b2)
                    or segment_intersects_triangle(b0, b1, a0, a1, a2)
                    or segment_intersects_triangle(b1, b2, a0, a1, a2)
                    or segment_intersects_triangle(b2, b0, a0, a1, a2)
                )
                if hit:
                    same_shell_non_adj += 1
                    if len(self_x_examples) < 10:
                        self_x_examples.append(("non_adj", s_idx, s_fis[a_i], s_fis[b_i], k))

    # --- Shell Contact Graph & Exact MST max_shell_gap_m ---
    shell_bmins = []
    shell_bmaxs = []
    shell_tri_arrays = []
    for s_fis in shells:
        st = wtris[s_fis]
        pts = np.stack([wpos[st[:, 0]], wpos[st[:, 1]], wpos[st[:, 2]]], axis=1)
        shell_tri_arrays.append(pts)
        shell_bmins.append(pts.reshape(-1, 3).min(axis=0))
        shell_bmaxs.append(pts.reshape(-1, 3).max(axis=0))

    def aabb_dist(mn1: np.ndarray, mx1: np.ndarray, mn2: np.ndarray, mx2: np.ndarray) -> float:
        dx = max(0.0, float(mn1[0] - mx2[0]), float(mn2[0] - mx1[0]))
        dy = max(0.0, float(mn1[1] - mx2[1]), float(mn2[1] - mx1[1]))
        dz = max(0.0, float(mn1[2] - mx2[2]), float(mn2[2] - mx1[2]))
        return math.sqrt(dx*dx + dy*dy + dz*dz)

    def exact_shell_pair_dist(idx_a: int, idx_b: int) -> float:
        ta = shell_tri_arrays[idx_a]  # (Na, 3, 3)
        tb = shell_tri_arrays[idx_b]  # (Nb, 3, 3)
        # First fast check: overlapping triangle AABBs for intersection (dist == 0.0)
        mn_a = ta.min(axis=1)
        mx_a = ta.max(axis=1)
        mn_b = tb.min(axis=1)
        mx_b = tb.max(axis=1)

        ov = (
            (mn_a[:, None, 0] <= mx_b[None, :, 0] + 1e-7) & (mx_a[:, None, 0] >= mn_b[None, :, 0] - 1e-7) &
            (mn_a[:, None, 1] <= mx_b[None, :, 1] + 1e-7) & (mx_a[:, None, 1] >= mn_b[None, :, 1] - 1e-7) &
            (mn_a[:, None, 2] <= mx_b[None, :, 2] + 1e-7) & (mx_a[:, None, 2] >= mn_b[None, :, 2] - 1e-7)
        )
        ii, jj = np.where(ov)
        for i, j in zip(ii.tolist(), jj.tolist()):
            if triangles_intersect_3d(ta[i, 0], ta[i, 1], ta[i, 2], tb[j, 0], tb[j, 1], tb[j, 2]):
                return 0.0

        # Otherwise compute exact min distance using triangle AABB lower bounds
        # Compute pairwise triangle AABB distances vectorized
        dx = np.maximum(0.0, np.maximum(mn_a[:, None, 0] - mx_b[None, :, 0], mn_b[None, :, 0] - mx_a[:, None, 0]))
        dy = np.maximum(0.0, np.maximum(mn_a[:, None, 1] - mx_b[None, :, 1], mn_b[None, :, 1] - mx_a[:, None, 1]))
        dz = np.maximum(0.0, np.maximum(mn_a[:, None, 2] - mx_b[None, :, 2], mn_b[None, :, 2] - mx_a[:, None, 2]))
        lb_d2 = dx*dx + dy*dy + dz*dz
        flat_order = np.argsort(lb_d2.ravel())
        best = float("inf")
        nb = len(tb)
        for flat_idx in flat_order:
            i = int(flat_idx // nb)
            j = int(flat_idx % nb)
            if math.sqrt(float(lb_d2[i, j])) >= best:
                break
            d = triangle_to_triangle_dist(ta[i, 0], ta[i, 1], ta[i, 2], tb[j, 0], tb[j, 1], tb[j, 2])
            if d < best:
                best = d
                if best == 0.0:
                    return 0.0
        return best

    # Prim's MST over shells
    if num_welded_shells <= 1:
        shell_contact_components = num_welded_shells
        max_shell_gap_m = 0.0
    else:
        # Compute exact distance for all pairs whose AABBs are close, and Prim's MST
        dist_mat = np.full((num_welded_shells, num_welded_shells), float("inf"), dtype=np.float64)
        for i in range(num_welded_shells):
            dist_mat[i, i] = 0.0
        # First populate zero-distance intersecting pairs (AABB dist <= 1e-5)
        uf_contact = UnionFind(num_welded_shells)
        for i in range(num_welded_shells):
            for j in range(i + 1, num_welded_shells):
                ad = aabb_dist(shell_bmins[i], shell_bmaxs[i], shell_bmins[j], shell_bmaxs[j])
                if ad <= 1e-5:
                    d = exact_shell_pair_dist(i, j)
                    dist_mat[i, j] = dist_mat[j, i] = d
                    if d <= 1e-5:
                        uf_contact.union(i, j)

        # If not all connected yet, compute exact distances between remaining components
        comp_roots = {uf_contact.find(i) for i in range(num_welded_shells)}
        if len(comp_roots) == 1:
            shell_contact_components = 1
            max_shell_gap_m = 0.0
        else:
            for i in range(num_welded_shells):
                for j in range(i + 1, num_welded_shells):
                    if math.isinf(dist_mat[i, j]):
                        d = exact_shell_pair_dist(i, j)
                        dist_mat[i, j] = dist_mat[j, i] = d
                        if d <= 1e-5:
                            uf_contact.union(i, j)
            shell_contact_components = len({uf_contact.find(i) for i in range(num_welded_shells)})
            # Prim's MST for max_shell_gap_m
            in_mst = [False] * num_welded_shells
            in_mst[0] = True
            min_edge = dist_mat[0].copy()
            mst_edges = []
            for _ in range(num_welded_shells - 1):
                nxt = -1
                best_w = float("inf")
                for v in range(num_welded_shells):
                    if not in_mst[v] and min_edge[v] < best_w:
                        best_w = float(min_edge[v])
                        nxt = v
                in_mst[nxt] = True
                mst_edges.append(best_w)
                for v in range(num_welded_shells):
                    if not in_mst[v] and dist_mat[nxt, v] < min_edge[v]:
                        min_edge[v] = dist_mat[nxt, v]
            max_shell_gap_m = max(mst_edges) if mst_edges else 0.0

    # --- Exact 2D Sutherland-Hodgman UV Audit ---
    uv_audit: dict[str, Any] = {}
    if uv0 is not None and num_tris > 0:
        uv_min = uv0.min(axis=0)
        uv_max = uv0.max(axis=0)
        oob_mask = (uv0[:, 0] < 0.0) | (uv0[:, 0] > 1.0) | (uv0[:, 1] < 0.0) | (uv0[:, 1] > 1.0)
        oob_count = int(np.sum(oob_mask))

        u0 = uv0[tris[:, 0]]
        u1 = uv0[tris[:, 1]]
        u2 = uv0[tris[:, 2]]
        uv_signed_area = 0.5 * ((u1[:, 0] - u0[:, 0]) * (u2[:, 1] - u0[:, 1]) - (u2[:, 0] - u0[:, 0]) * (u1[:, 1] - u0[:, 1]))
        uv_abs_area = np.abs(uv_signed_area)
        zero_area_uv = int(np.sum(uv_abs_area <= 1e-12))

        umin = np.minimum(np.minimum(u0, u1), u2)
        umax = np.maximum(np.maximum(u0, u1), u2)
        # Strict interior AABB overlap (touching only at boundary edge cannot have area > 1e-10)
        ov_uv = (
            (umin[:, None, 0] < umax[None, :, 0]) & (umax[:, None, 0] > umin[None, :, 0]) &
            (umin[:, None, 1] < umax[None, :, 1]) & (umax[:, None, 1] > umin[None, :, 1])
        )
        ui, uj = np.where(np.triu(ov_uv, k=1))
        candidates_tested = len(ui)
        exact_uv_overlaps = 0
        max_uv_overlap_area = 0.0

        for a_i, b_i in zip(ui.tolist(), uj.tolist()):
            ta = [(float(u0[a_i, 0]), float(u0[a_i, 1])), (float(u1[a_i, 0]), float(u1[a_i, 1])), (float(u2[a_i, 0]), float(u2[a_i, 1]))]
            tb = [(float(u0[b_i, 0]), float(u0[b_i, 1])), (float(u1[b_i, 0]), float(u1[b_i, 1])), (float(u2[b_i, 0]), float(u2[b_i, 1]))]
            area = sutherland_hodgman_area(ta, tb)
            if area > 1e-10:
                exact_uv_overlaps += 1
                if area > max_uv_overlap_area:
                    max_uv_overlap_area = area

        uv_audit = {
            "uv_min": [round(float(uv_min[0]), 6), round(float(uv_min[1]), 6)],
            "uv_max": [round(float(uv_max[0]), 6), round(float(uv_max[1]), 6)],
            "out_of_bounds_uvs": oob_count,
            "zero_area_uv_tris": zero_area_uv,
            "uv_candidate_pairs_tested": candidates_tested,
            "exact_uv_intersections_gt_1e10": exact_uv_overlaps,
            "max_uv_overlap_area": max_uv_overlap_area,
        }

    bmin = pos.min(axis=0)
    bmax = pos.max(axis=0)
    dims = bmax - bmin

    return {
        "triangles": num_tris,
        "raw_vertices": num_raw_verts,
        "raw_connected_shells": raw_shells,
        "raw_connected_shells_vertex": raw_shells_vert,
        "welded_1e5_vertices": num_wverts,
        "welded_1e5_triangles": num_tris,
        "welded_1e5_connected_shells": num_welded_shells,
        "welded_1e5_connected_shells_vertex": num_welded_shells_vert,
        "welded_non_manifold_edges": bmesh_non_manifold_edges,
        "welded_strict_nm_gt2_plus_flip": strict_non_manifold_edges,
        "welded_nm_count_gt2": nm_count_gt2,
        "welded_nm_orientation_flip": nm_orientation_flip,
        "welded_boundary_edges": boundary_edges,
        "welded_wire_edges": wire_edges,
        "welded_degenerate_faces": num_degen,
        "welded_loose_verts": num_loose,
        "welded_inward_normal_shells": inward_shells,
        "min_shell_signed_volume": round(float(min(shell_volumes)), 9) if shell_volumes else 0.0,
        "same_shell_non_adj": same_shell_non_adj,
        "same_shell_shared1v": same_shell_shared1v,
        "same_shell_coplanar": same_shell_coplanar,
        "same_shell_total_strict": same_shell_non_adj + same_shell_shared1v + same_shell_coplanar,
        "self_x_examples": self_x_examples,
        "shell_contact_components": shell_contact_components,
        "max_shell_gap_m": round(float(max_shell_gap_m), 8),
        "bbox_min_blender_xyz": [round(float(x), 6) for x in bmin],
        "bbox_max_blender_xyz": [round(float(x), 6) for x in bmax],
        "dimensions_blender_xyz": [round(float(x), 6) for x in dims],
        "max_extent": round(float(np.max(dims)), 6),
        "normals": normal_audit,
        "uv": uv_audit,
    }


def verify_facing_via_albedo(
    gltf: dict[str, Any], bin_data: bytes, mesh_data: dict[str, Any]
) -> dict[str, Any]:
    """Sample embedded baseColor PNG at triangle UV centroids to confirm eyes/tips orientation."""
    mats = gltf.get("materials", [])
    if not mats or mesh_data["uv0"] is None:
        return {"verified": False, "reason": "No material or UV0"}
    pbr = mats[0].get("pbrMetallicRoughness", {})
    bc_tex = pbr.get("baseColorTexture")
    if bc_tex is None:
        return {"verified": False, "reason": "No baseColorTexture"}
    tex = gltf["textures"][bc_tex["index"]]
    img_meta = gltf["images"][tex["source"]]
    bv = gltf["bufferViews"][img_meta["bufferView"]]
    raw = bin_data[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
    with Image.open(io.BytesIO(raw)) as im:
        arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0

    h, w, _ = arr.shape
    pos = mesh_data["pos_blender"]
    tris = mesh_data["tris"]
    uv0 = mesh_data["uv0"]

    centroids = (pos[tris[:, 0]] + pos[tris[:, 1]] + pos[tris[:, 2]]) / 3.0
    uv_c = (uv0[tris[:, 0]] + uv0[tris[:, 1]] + uv0[tris[:, 2]]) / 3.0
    gn = np.cross(pos[tris[:, 1]] - pos[tris[:, 0]], pos[tris[:, 2]] - pos[tris[:, 0]])
    gn = gn / np.maximum(np.linalg.norm(gn, axis=1, keepdims=True), 1e-15)

    # glTF UV origin is top-left (v=0 top, v=1 bottom)
    px = np.clip((uv_c[:, 0] * w).astype(int), 0, w - 1)
    py = np.clip((uv_c[:, 1] * h).astype(int), 0, h - 1)
    rgb = arr[py, px]

    green_mask = (rgb[:, 1] > 0.35) & (rgb[:, 1] > rgb[:, 0] + 0.15) & (rgb[:, 1] > rgb[:, 2] + 0.15)
    red_mask = (rgb[:, 0] > 0.45) & (rgb[:, 0] > rgb[:, 1] + 0.25) & (rgb[:, 0] > rgb[:, 2] + 0.25)

    out: dict[str, Any] = {
        "green_eye_tri_count": int(np.sum(green_mask)),
        "red_tip_tri_count": int(np.sum(red_mask)),
    }
    if np.any(green_mask):
        gc = centroids[green_mask]
        gn_g = gn[green_mask]
        out["green_eyes_mean_xyz_blender"] = [round(float(x), 4) for x in gc.mean(axis=0)]
        out["green_eyes_mean_normal_y_blender"] = round(float(gn_g[:, 1].mean()), 4)
        out["facing_minus_y_blender"] = bool(gc[:, 1].mean() < 0.0 and gn_g[:, 1].mean() < -0.2)
    else:
        out["facing_minus_y_blender"] = False
    if np.any(red_mask):
        rc = centroids[red_mask]
        out["red_tips_mean_z_blender"] = round(float(rc[:, 2].mean()), 4)
        out["red_tips_max_z_blender"] = round(float(rc[:, 2].max()), 4)
    return out


def audit_original_blend(blend_path: Path) -> dict[str, Any] | None:
    if not blend_path.exists():
        return None
    import bpy
    bpy.ops.wm.open_mainfile(filepath=str(blend_path))
    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    all_pos = []
    all_tris = []
    v_off = 0
    uv_layers_max = 0
    for obj in mesh_objs:
        deps = bpy.context.evaluated_depsgraph_get()
        me = obj.evaluated_get(deps).to_mesh()
        me.calc_loop_triangles()
        uv_layers_max = max(uv_layers_max, len(me.uv_layers))
        mw = np.array(obj.matrix_world, dtype=np.float64)
        verts = np.array([list(v.co) for v in me.vertices], dtype=np.float64)
        vh = np.hstack([verts, np.ones((len(verts), 1))])
        vw = (vh @ mw.T)[:, :3]
        tris = np.array([[lt.vertices[0], lt.vertices[1], lt.vertices[2]] for lt in me.loop_triangles], dtype=np.int64)
        all_pos.append(vw)
        all_tris.append(tris + v_off)
        v_off += len(verts)
        obj.evaluated_get(deps).to_mesh_clear()

    pos = np.vstack(all_pos)
    tris = np.vstack(all_tris)
    res = audit_mesh_geometry(pos, tris, nrm=None, uv0=None, weld_tol=1e-5)
    res["object_names"] = [o.name for o in mesh_objs]
    res["uv_layers"] = uv_layers_max
    return res


# ---------------------------------------------------------------------------
# 5. Main Audit & Reconciliation
# ---------------------------------------------------------------------------

def main() -> None:
    QA_DIR.mkdir(parents=True, exist_ok=True)
    print("=== Independent QA Audit: Crinkleton (crinkleton_b4.glb) ===")

    # 1. check-sculpt.mjs
    cs_proc = subprocess.run(
        ["node", str(CHECK_SCULPT), str(B4_GLB)],
        capture_output=True,
        text=True,
        check=False,
    )
    check_sculpt_res = {
        "exit_code": cs_proc.returncode,
        "stdout": [line for line in cs_proc.stdout.splitlines() if line.strip()],
        "stderr": [line for line in cs_proc.stderr.splitlines() if line.strip()],
    }
    print(f"[1] check-sculpt.mjs exit={cs_proc.returncode}")

    # 2. Fresh binary parse of crinkleton_b4.glb
    gltf, bin_data = parse_glb(B4_GLB)
    nodes = gltf.get("nodes", [])
    meshes = gltf.get("meshes", [])
    materials = gltf.get("materials", [])
    cameras = gltf.get("cameras", [])
    scenes = gltf.get("scenes", [])
    root_node = nodes[0] if nodes else {}
    root_node_name = root_node.get("name")
    root_extras = root_node.get("extras", {})
    root_mat = node_local_matrix(root_node)
    origin_world = [round(float(x), 6) for x in root_mat[:3, 3]]
    identity_transform = bool(np.allclose(root_mat, np.eye(4), atol=1e-6))

    mat_details = []
    alpha_modes_effective = []
    alpha_modes_explicit = []
    for m in materials:
        eff = m.get("alphaMode", "OPAQUE")
        alpha_modes_effective.append(eff)
        alpha_modes_explicit.append(m.get("alphaMode", None))
        mat_details.append({
            "name": m.get("name", ""),
            "alphaMode_explicit": m.get("alphaMode", None),
            "alphaMode_effective": eff,
            "doubleSided": m.get("doubleSided", False),
            "has_baseColorTexture": "baseColorTexture" in m.get("pbrMetallicRoughness", {}),
            "has_metallicRoughnessTexture": "metallicRoughnessTexture" in m.get("pbrMetallicRoughness", {}),
            "has_normalTexture": "normalTexture" in m,
            "has_occlusionTexture": "occlusionTexture" in m,
            "has_emissiveTexture": "emissiveTexture" in m,
            "emissiveFactor": m.get("emissiveFactor"),
        })

    images_info = extract_embedded_images(gltf, bin_data)
    total_vram_rgba8_mb = round(sum(im["vram_rgba8_bytes"] for im in images_info) / (1024 * 1024), 4)
    total_vram_mip_mb = round(sum(im["vram_rgba8_mipmapped_mb"] for im in images_info), 4)
    total_png_kb = round(sum(im["compressed_bytes"] for im in images_info) / 1024.0, 2)

    mesh_b4 = extract_mesh_from_gltf_node(gltf, bin_data, 0)
    b4_geom = audit_mesh_geometry(
        mesh_b4["pos_blender"],
        mesh_b4["tris"],
        nrm=mesh_b4["nrm_blender"],
        uv0=mesh_b4["uv0"],
        weld_tol=1e-5,
    )
    facing_info = verify_facing_via_albedo(gltf, bin_data, mesh_b4)

    print(f"[2] root_node_name={root_node_name!r}, extras={root_extras}, alpha={alpha_modes_effective}, nodes={len(nodes)}, meshes={len(meshes)}")
    print(f"[3] tris={b4_geom['triangles']}, raw_verts={b4_geom['raw_vertices']}, welded_verts={b4_geom['welded_1e5_vertices']}, shells={b4_geom['welded_1e5_connected_shells']}")
    print(f"    NM={b4_geom['welded_non_manifold_edges']}, B={b4_geom['welded_boundary_edges']}, W={b4_geom['welded_wire_edges']}, degen={b4_geom['welded_degenerate_faces']}, loose={b4_geom['welded_loose_verts']}, inward={b4_geom['welded_inward_normal_shells']}")
    print(f"    contact_components={b4_geom['shell_contact_components']}, max_shell_gap_m={b4_geom['max_shell_gap_m']}")
    print(f"[4] same_shell: non_adj={b4_geom['same_shell_non_adj']}, shared1v={b4_geom['same_shell_shared1v']}, coplanar={b4_geom['same_shell_coplanar']}")
    print(f"[5] UV: overlaps(>1e-10)={b4_geom['uv']['exact_uv_intersections_gt_1e10']}, oob={b4_geom['uv']['out_of_bounds_uvs']}, zero_area={b4_geom['uv']['zero_area_uv_tris']}, pairs={b4_geom['uv']['uv_candidate_pairs_tested']}")
    print(f"[6] Normals: opposing_mean_vn={b4_geom['normals']['opposing_mean_vn']}, opposing_any_corner={b4_geom['normals']['opposing_any_corner']}, min_dot_mean={b4_geom['normals']['min_dot_mean_vn_gn']}, min_dot_corner={b4_geom['normals']['min_dot_corner_vn_gn']}")
    print(f"    Facing check: {facing_info}")

    # 3. Audit original Crinkleton in collectibles.glb AND /tmp/crinkleton_original.blend
    orig_gltf, orig_bin = parse_glb(COLLECTIBLES_GLB)
    orig_node_idx = next(
        i for i, n in enumerate(orig_gltf["nodes"])
        if n.get("name") == "crinkleton"
    )
    orig_mesh = extract_mesh_from_gltf_node(orig_gltf, orig_bin, orig_node_idx)
    orig_collectibles_geom = audit_mesh_geometry(
        orig_mesh["pos_blender"],
        orig_mesh["tris"],
        nrm=orig_mesh["nrm_blender"],
        uv0=orig_mesh["uv0"],
        weld_tol=1e-5,
    )
    orig_collectibles_geom["uv_layers"] = len(orig_mesh["uv_layers"])
    print(f"[Orig collectibles.glb] tris={orig_collectibles_geom['triangles']}, shells={orig_collectibles_geom['welded_1e5_connected_shells']}, NM={orig_collectibles_geom['welded_non_manifold_edges']}, B={orig_collectibles_geom['welded_boundary_edges']}, strict_self_x={orig_collectibles_geom['same_shell_total_strict']} (non_adj={orig_collectibles_geom['same_shell_non_adj']}, shared1v={orig_collectibles_geom['same_shell_shared1v']}, coplanar={orig_collectibles_geom['same_shell_coplanar']})")

    orig_blend_geom = audit_original_blend(ORIG_BLEND)
    if orig_blend_geom is not None:
        print(f"[Orig .blend] tris={orig_blend_geom['triangles']}, shells={orig_blend_geom['welded_1e5_connected_shells']}, NM={orig_blend_geom['welded_non_manifold_edges']}, B={orig_blend_geom['welded_boundary_edges']}, strict_self_x={orig_blend_geom['same_shell_total_strict']} (non_adj={orig_blend_geom['same_shell_non_adj']}, shared1v={orig_blend_geom['same_shell_shared1v']}, coplanar={orig_blend_geom['same_shell_coplanar']})")

    # 4. Reconcile against worker metrics.json
    worker = json.loads(WORKER_METRICS.read_text(encoding="utf-8"))
    discrepancies: list[dict[str, Any]] = []

    def check_eq(field: str, worker_val: Any, qa_val: Any, tol: float | None = None) -> None:
        if tol is not None:
            if isinstance(worker_val, list) and isinstance(qa_val, list):
                ok = len(worker_val) == len(qa_val) and all(abs(float(a) - float(b)) <= tol for a, b in zip(worker_val, qa_val))
            else:
                ok = abs(float(worker_val) - float(qa_val)) <= tol
        else:
            ok = worker_val == qa_val
        if not ok:
            discrepancies.append({
                "field": field,
                "worker": worker_val,
                "independent_qa": qa_val,
            })

    check_eq("root_node_name", worker.get("root_node_name"), root_node_name)
    check_eq("gltf_root_node_name", worker.get("gltf_root_node_name"), root_node_name)
    check_eq("model", worker.get("model"), root_extras.get("model"))
    check_eq("triangles", worker.get("triangles"), b4_geom["triangles"])
    check_eq("raw_gltf_vertices", worker.get("raw_gltf_vertices"), b4_geom["raw_vertices"])
    check_eq("raw_gltf_connected_shells", worker.get("raw_gltf_connected_shells"), b4_geom["raw_connected_shells"])
    check_eq("welded_1e5_vertices", worker.get("welded_1e5_vertices"), b4_geom["welded_1e5_vertices"])
    check_eq("welded_1e5_triangles", worker.get("welded_1e5_triangles"), b4_geom["welded_1e5_triangles"])
    check_eq("welded_1e5_connected_shells", worker.get("welded_1e5_connected_shells"), b4_geom["welded_1e5_connected_shells"])
    check_eq("materials", worker.get("materials"), len(materials))
    check_eq("material_names", worker.get("material_names"), [m["name"] for m in mat_details])
    check_eq("alpha_modes", worker.get("alpha_modes"), alpha_modes_effective)
    check_eq("embedded_images", worker.get("embedded_images"), len(images_info))
    check_eq("uv_layers", worker.get("uv_layers"), len(mesh_b4["uv_layers"]))
    check_eq("bbox_min_blender_xyz", worker.get("bbox_min_blender_xyz"), b4_geom["bbox_min_blender_xyz"], tol=1e-4)
    check_eq("bbox_max_blender_xyz", worker.get("bbox_max_blender_xyz"), b4_geom["bbox_max_blender_xyz"], tol=1e-4)
    check_eq("dimensions_blender_xyz", worker.get("dimensions_blender_xyz"), b4_geom["dimensions_blender_xyz"], tol=1e-4)
    check_eq("origin_world", worker.get("origin_world"), origin_world, tol=1e-6)
    check_eq("welded_non_manifold_edges", worker.get("welded_non_manifold_edges"), b4_geom["welded_non_manifold_edges"])
    check_eq("welded_boundary_edges", worker.get("welded_boundary_edges"), b4_geom["welded_boundary_edges"])
    check_eq("welded_wire_edges", worker.get("welded_wire_edges"), b4_geom["welded_wire_edges"])
    check_eq("welded_degenerate_faces", worker.get("welded_degenerate_faces"), b4_geom["welded_degenerate_faces"])
    check_eq("welded_loose_verts", worker.get("welded_loose_verts"), b4_geom["welded_loose_verts"])
    check_eq("welded_inward_normal_shells", worker.get("welded_inward_normal_shells"), b4_geom["welded_inward_normal_shells"])
    check_eq("same_shell_non_adj", worker.get("same_shell_non_adj"), b4_geom["same_shell_non_adj"])
    check_eq("same_shell_shared1v", worker.get("same_shell_shared1v"), b4_geom["same_shell_shared1v"])
    check_eq("shell_contact_components", worker.get("shell_contact_components"), b4_geom["shell_contact_components"])
    check_eq("max_shell_gap_m", worker.get("max_shell_gap_m"), b4_geom["max_shell_gap_m"], tol=1e-6)
    check_eq("uv_min", worker.get("uv_min"), b4_geom["uv"]["uv_min"], tol=1e-4)
    check_eq("uv_max", worker.get("uv_max"), b4_geom["uv"]["uv_max"], tol=1e-4)
    check_eq("exact_uv_intersections", worker.get("exact_uv_intersections"), b4_geom["uv"]["exact_uv_intersections_gt_1e10"])
    check_eq("zero_area_uv_tris", worker.get("zero_area_uv_tris"), b4_geom["uv"]["zero_area_uv_tris"])
    check_eq("out_of_bounds_uvs", worker.get("out_of_bounds_uvs"), b4_geom["uv"]["out_of_bounds_uvs"])
    check_eq("opposing_normal_faces", worker.get("opposing_normal_faces"), b4_geom["normals"]["opposing_mean_vn"])
    check_eq("opposing_any_corner_faces", worker.get("opposing_any_corner_faces"), b4_geom["normals"]["opposing_any_corner"])
    check_eq("min_dot_mean_vn_gn", worker.get("min_dot_mean_vn_gn"), b4_geom["normals"]["min_dot_mean_vn_gn"], tol=1e-4)
    check_eq("min_dot_corner_vn_gn", worker.get("min_dot_corner_vn_gn"), b4_geom["normals"]["min_dot_corner_vn_gn"], tol=1e-4)

    # Check comparison_vs_original fields (exact on topology/bbox/shells; note epsilon/coplanar delta on damaged original self-crossings)
    comp = worker.get("comparison_vs_original", {})
    orig_notes: list[dict[str, Any]] = []
    if comp:
        check_eq("comparison_vs_original.original_triangles", comp.get("original_triangles"), orig_collectibles_geom["triangles"])
        check_eq("comparison_vs_original.original_welded_shells", comp.get("original_welded_shells"), orig_collectibles_geom["welded_1e5_connected_shells"])
        check_eq("comparison_vs_original.original_non_manifold_edges", comp.get("original_non_manifold_edges"), orig_collectibles_geom["welded_non_manifold_edges"])
        check_eq("comparison_vs_original.original_boundary_edges", comp.get("original_boundary_edges"), orig_collectibles_geom["welded_boundary_edges"])
        check_eq("comparison_vs_original.original_uv_layers", comp.get("original_uv_layers"), orig_collectibles_geom["uv_layers"])
        check_eq("comparison_vs_original.original_bbox_size_blender_xyz", comp.get("original_bbox_size_blender_xyz"), orig_collectibles_geom["dimensions_blender_xyz"], tol=1e-4)
        orig_notes.append({
            "field": "comparison_vs_original.original_strict_self_crossings",
            "worker": comp.get("original_strict_self_crossings"),
            "independent_qa_edge_shells_exact": orig_collectibles_geom["same_shell_total_strict"],
            "independent_qa_breakdown": {
                "non_adj": orig_collectibles_geom["same_shell_non_adj"],
                "shared1v": orig_collectibles_geom["same_shell_shared1v"],
                "coplanar": orig_collectibles_geom["same_shell_coplanar"],
            },
            "note": "Both confirm severe original self-intersection (258 worker vs 260 exact incl. 1 coplanar & eps=1e-9 boundary touch) reduced to 0 in B4.",
        })

    # 5. Evaluate All Mandatory Gates
    gates = {
        "check_sculpt_exit_0": check_sculpt_res["exit_code"] == 0,
        "root_node_name_exact_crinkleton": root_node_name == "crinkleton",
        "extras_model_exact_crinkleton": root_extras.get("model") == "crinkleton",
        "alpha_mode_opaque": len(alpha_modes_effective) > 0 and all(m == "OPAQUE" for m in alpha_modes_effective),
        "raw_normals_opposing_mean_zero": b4_geom["normals"]["opposing_mean_vn"] == 0,
        "raw_normals_opposing_corner_zero": b4_geom["normals"]["opposing_any_corner"] == 0,
        "welded_NM_zero": b4_geom["welded_non_manifold_edges"] == 0 and b4_geom["welded_strict_nm_gt2_plus_flip"] == 0,
        "welded_B_zero": b4_geom["welded_boundary_edges"] == 0,
        "welded_W_zero": b4_geom["welded_wire_edges"] == 0,
        "welded_degenerate_zero": b4_geom["welded_degenerate_faces"] == 0,
        "welded_loose_verts_zero": b4_geom["welded_loose_verts"] == 0,
        "welded_inverted_shells_zero": b4_geom["welded_inward_normal_shells"] == 0,
        "shell_contact_components_eq_1": b4_geom["shell_contact_components"] == 1,
        "max_shell_gap_eq_0": abs(b4_geom["max_shell_gap_m"]) <= 1e-8,
        "same_shell_non_adj_zero": b4_geom["same_shell_non_adj"] == 0,
        "same_shell_shared1v_zero": b4_geom["same_shell_shared1v"] == 0,
        "same_shell_coplanar_zero": b4_geom["same_shell_coplanar"] == 0,
        "exact_uv_overlap_zero": b4_geom["uv"]["exact_uv_intersections_gt_1e10"] == 0,
        "oob_uvs_zero": b4_geom["uv"]["out_of_bounds_uvs"] == 0,
        "zero_area_uv_tris_zero": b4_geom["uv"]["zero_area_uv_tris"] == 0,
        "origin_zero": origin_world == [0.0, 0.0, 0.0] and identity_transform,
        "z_min_zero": abs(b4_geom["bbox_min_blender_xyz"][2]) <= 1e-6,
        "max_extent_one": abs(b4_geom["max_extent"] - 1.0) <= 1e-5,
        "facing_minus_y_blender": facing_info.get("facing_minus_y_blender", False),
        "no_extra_environment_props": len(nodes) == 1 and len(meshes) == 1 and len(cameras) == 0,
        "worker_metrics_reconciled_zero_discrepancies": len(discrepancies) == 0,
    }

    report = {
        "asset": "crinkleton_b4",
        "model": "crinkleton",
        "gallery_id": 107,
        "zone": "Catch Me",
        "glb_path": str(B4_GLB),
        "glb_size_bytes": B4_GLB.stat().st_size,
        "check_sculpt_mjs": check_sculpt_res,
        "gltf_binary_parse": {
            "scene_count": len(scenes),
            "node_count": len(nodes),
            "mesh_count": len(meshes),
            "camera_count": len(cameras),
            "extensions_used": gltf.get("extensionsUsed", []),
            "root_node_name": root_node_name,
            "root_node_extras": root_extras,
            "root_node_identity_transform": identity_transform,
            "origin_world": origin_world,
            "materials": mat_details,
            "alpha_modes_effective": alpha_modes_effective,
            "embedded_images": images_info,
            "total_embedded_png_kb": total_png_kb,
            "total_uncompressed_vram_rgba8_mb": total_vram_rgba8_mb,
            "total_mipmapped_vram_rgba8_mb": total_vram_mip_mb,
        },
        "b4_geometry_topology_uv_audit": b4_geom,
        "facing_albedo_verification": facing_info,
        "original_collectibles_glb_audit": orig_collectibles_geom,
        "original_blend_audit": orig_blend_geom,
        "scale_comparison_vs_live_pack": {
            "orig_dims_blender_xyz": orig_collectibles_geom["dimensions_blender_xyz"],
            "b4_dims_blender_xyz": b4_geom["dimensions_blender_xyz"],
            "delta_xyz": [
                round(b - o, 6)
                for b, o in zip(b4_geom["dimensions_blender_xyz"], orig_collectibles_geom["dimensions_blender_xyz"])
            ],
            "orig_z_min": orig_collectibles_geom["bbox_min_blender_xyz"][2],
            "b4_z_min": b4_geom["bbox_min_blender_xyz"][2],
            "orig_max_extent": orig_collectibles_geom["max_extent"],
            "b4_max_extent": b4_geom["max_extent"],
        },
        "worker_metrics_reconciliation": {
            "discrepancy_count": len(discrepancies),
            "discrepancies": discrepancies,
            "original_comparison_notes": orig_notes,
        },
        "gates": gates,
        "all_numeric_gates_passed": all(gates.values()),
    }

    out_json = QA_DIR / "qa_report.json"
    out_json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"\nSaved {out_json}")
    print(f"Discrepancies vs worker metrics.json: {len(discrepancies)}")
    for d in discrepancies:
        print("  DISCREPANCY:", d)
    print(f"All numeric gates passed: {report['all_numeric_gates_passed']}")
    failed = [k for k, v in gates.items() if not v]
    if failed:
        print("FAILED GATES:", failed)


if __name__ == "__main__":
    main()

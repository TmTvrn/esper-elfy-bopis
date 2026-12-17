#!/usr/bin/env python3
"""
Independent QA Technical Audit for Moplurk (ranger_gecko) Batch-3 Art-Polish v2.

Zero trust in worker metrics. Performs 100% independent measurements directly from:
  - Raw binary GLB: art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko/ranger_gecko_b3_v2.glb
  - Live pack GLB:  art-source/shelf-atlas/display-lab/scenery/attic.glb (node/mesh ranger_gecko)
  - Worker metrics: art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko/metrics.json

Writes strictly inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko/qa_report.json
"""

import io
import json
import math
import struct
import subprocess
from collections import defaultdict, deque
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
POLISH_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko"
V2_GLB = POLISH_DIR / "ranger_gecko_b3_v2.glb"
METRICS_JSON = POLISH_DIR / "metrics.json"
LIVE_PACK_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"

COMP_DTYPE = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TYPE_COUNT = {
    "SCALAR": 1,
    "VEC2": 2,
    "VEC3": 3,
    "VEC4": 4,
    "MAT2": 4,
    "MAT3": 9,
    "MAT4": 16,
}


# =============================================================================
# 1. Fresh Raw Binary GLB Parsing
# =============================================================================

def load_glb_chunks(path: Path):
    data = path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2 or length != len(data):
        raise ValueError(f"Invalid GLB v2 header/length: {path}")
    offset = 12
    gltf_json = None
    bin_chunk = b""
    while offset < len(data):
        chunk_len, chunk_type = struct.unpack_from("<I4s", data, offset)
        offset += 8
        chunk_data = data[offset : offset + chunk_len]
        offset += chunk_len
        if chunk_type == b"JSON":
            gltf_json = json.loads(chunk_data.decode("utf-8"))
        elif chunk_type == b"BIN\x00":
            bin_chunk = chunk_data
    return gltf_json, bin_chunk, len(data)


def read_accessor(gltf: dict, bin_chunk: bytes, acc_idx: int) -> np.ndarray:
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    comp_dt = np.dtype(COMP_DTYPE[acc["componentType"]]).newbyteorder("<")
    ncomp = TYPE_COUNT[acc["type"]]
    count = acc["count"]
    byte_offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    stride = bv.get("byteStride", comp_dt.itemsize * ncomp)
    elem_bytes = comp_dt.itemsize * ncomp
    if stride == elem_bytes:
        arr = np.frombuffer(bin_chunk, dtype=comp_dt, count=count * ncomp, offset=byte_offset)
        arr = arr.reshape((count, ncomp)) if ncomp > 1 else arr.reshape((count,))
    else:
        out = np.empty((count, ncomp), dtype=comp_dt)
        for i in range(count):
            pos = byte_offset + i * stride
            out[i] = np.frombuffer(bin_chunk, dtype=comp_dt, count=ncomp, offset=pos)
        arr = out if ncomp > 1 else out[:, 0]
    arr = arr.copy()
    if acc.get("normalized", False):
        ct = acc["componentType"]
        arr_f = arr.astype(np.float64)
        if ct == 5120:
            arr = np.maximum(arr_f / 127.0, -1.0)
        elif ct == 5121:
            arr = arr_f / 255.0
        elif ct == 5122:
            arr = np.maximum(arr_f / 32767.0, -1.0)
        elif ct == 5123:
            arr = arr_f / 65535.0
    return arr


def extract_mesh_primitives(gltf: dict, bin_chunk: bytes, mesh_idx: int):
    mesh = gltf["meshes"][mesh_idx]
    all_pos, all_nrm, all_uv0, all_tris = [], [], [], []
    uv_layer_counts = []
    v_offset = 0
    for prim in mesh["primitives"]:
        attrs = prim["attributes"]
        pos = read_accessor(gltf, bin_chunk, attrs["POSITION"]).astype(np.float64)
        nrm = (
            read_accessor(gltf, bin_chunk, attrs["NORMAL"]).astype(np.float64)
            if "NORMAL" in attrs
            else None
        )
        uv_keys = sorted([k for k in attrs.keys() if k.startswith("TEXCOORD_")])
        uv_layer_counts.append(len(uv_keys))
        uv0 = (
            read_accessor(gltf, bin_chunk, attrs["TEXCOORD_0"]).astype(np.float64)
            if "TEXCOORD_0" in attrs
            else None
        )
        if "indices" in prim:
            idx = read_accessor(gltf, bin_chunk, prim["indices"]).astype(np.int64)
        else:
            idx = np.arange(len(pos), dtype=np.int64)
        tris = idx.reshape((-1, 3)) + v_offset
        all_pos.append(pos)
        if nrm is not None:
            all_nrm.append(nrm)
        if uv0 is not None:
            all_uv0.append(uv0)
        all_tris.append(tris)
        v_offset += len(pos)

    pos_cat = np.vstack(all_pos) if all_pos else np.zeros((0, 3), dtype=np.float64)
    nrm_cat = np.vstack(all_nrm) if all_nrm else None
    uv0_cat = np.vstack(all_uv0) if all_uv0 else None
    tris_cat = np.vstack(all_tris) if all_tris else np.zeros((0, 3), dtype=np.int64)
    return pos_cat, nrm_cat, uv0_cat, tris_cat, uv_layer_counts


def count_raw_components(n_verts: int, tris: np.ndarray) -> int:
    adj = [[] for _ in range(n_verts)]
    used = np.zeros(n_verts, dtype=bool)
    for a, b, c in tris:
        a, b, c = int(a), int(b), int(c)
        used[a] = used[b] = used[c] = True
        adj[a].extend((b, c))
        adj[b].extend((a, c))
        adj[c].extend((a, b))
    visited = np.zeros(n_verts, dtype=bool)
    comps = 0
    for v in range(n_verts):
        if used[v] and not visited[v]:
            comps += 1
            q = deque([v])
            visited[v] = True
            while q:
                cur = q.popleft()
                for nb in adj[cur]:
                    if not visited[nb]:
                        visited[nb] = True
                        q.append(nb)
    return comps


def audit_raw_normals(pos: np.ndarray, nrm: np.ndarray, tris: np.ndarray) -> dict:
    p0 = pos[tris[:, 0]]
    p1 = pos[tris[:, 1]]
    p2 = pos[tris[:, 2]]
    cross = np.cross(p1 - p0, p2 - p0)
    cross_len = np.linalg.norm(cross, axis=1)
    zero_geo_area_tris = int(np.sum(cross_len <= 1e-12))
    safe_len = np.where(cross_len > 1e-12, cross_len, 1.0)
    gn = cross / safe_len[:, None]

    n0 = nrm[tris[:, 0]]
    n1 = nrm[tris[:, 1]]
    n2 = nrm[tris[:, 2]]

    nan_normals = int(np.sum(~np.all(np.isfinite(nrm), axis=1)))
    nrm_len = np.linalg.norm(nrm, axis=1)
    non_unit_normals = int(np.sum(np.abs(nrm_len - 1.0) > 1e-3))

    mvn = n0 + n1 + n2
    mvn_len = np.linalg.norm(mvn, axis=1)
    mvn_unit = np.where(mvn_len[:, None] > 1e-12, mvn / np.where(mvn_len > 1e-12, mvn_len, 1.0)[:, None], 0.0)
    dot_mean = np.sum(mvn_unit * gn, axis=1)

    d0 = np.sum(n0 * gn, axis=1)
    d1 = np.sum(n1 * gn, axis=1)
    d2 = np.sum(n2 * gn, axis=1)
    min_corner_per_tri = np.minimum(np.minimum(d0, d1), d2)

    opposing_mean_vn = int(np.sum(dot_mean <= 0.0))
    opposing_any_corner = int(np.sum(min_corner_per_tri <= 0.0))

    return {
        "opposing_mean_vn": opposing_mean_vn,
        "opposing_any_corner": opposing_any_corner,
        "zero_geo_area_tris": zero_geo_area_tris,
        "min_unit_mean_vn_dot_gn": round(float(np.min(dot_mean)), 6),
        "mean_unit_mean_vn_dot_gn": round(float(np.mean(dot_mean)), 6),
        "min_corner_vn_dot_gn": round(float(np.min(min_corner_per_tri)), 6),
        "non_unit_normals": non_unit_normals,
        "nan_normals": nan_normals,
    }


def audit_embedded_images(gltf: dict, bin_chunk: bytes) -> dict:
    images_info = []
    total_png_bytes = 0
    total_rgba8_bytes = 0
    total_rgba8_mip_bytes = 0
    for idx, img_def in enumerate(gltf.get("images", [])):
        bv_idx = img_def.get("bufferView")
        mime = img_def.get("mimeType")
        name = img_def.get("name", f"image_{idx}")
        bv = gltf["bufferViews"][bv_idx]
        offset = bv.get("byteOffset", 0)
        length = bv["byteLength"]
        raw_bytes = bin_chunk[offset : offset + length]
        with Image.open(io.BytesIO(raw_bytes)) as im:
            w, h = im.size
            mode = im.mode
        rgba8 = w * h * 4
        rgba8_mip = int(round(rgba8 * 4.0 / 3.0))
        total_png_bytes += length
        total_rgba8_bytes += rgba8
        total_rgba8_mip_bytes += rgba8_mip
        images_info.append({
            "index": idx,
            "name": name,
            "mimeType": mime,
            "width": w,
            "height": h,
            "mode": mode,
            "byteLength": length,
            "vram_rgba8_bytes": rgba8,
            "vram_rgba8_mib": round(rgba8 / (1024 * 1024), 4),
            "vram_rgba8_mipmaps_bytes": rgba8_mip,
            "vram_rgba8_mipmaps_mib": round(rgba8_mip / (1024 * 1024), 4),
        })
    return {
        "count": len(images_info),
        "images": images_info,
        "total_compressed_bytes": total_png_bytes,
        "total_compressed_mib": round(total_png_bytes / (1024 * 1024), 4),
        "total_vram_rgba8_bytes": total_rgba8_bytes,
        "total_vram_rgba8_mib": round(total_rgba8_bytes / (1024 * 1024), 4),
        "total_vram_rgba8_mipmaps_bytes": total_rgba8_mip_bytes,
        "total_vram_rgba8_mipmaps_mib": round(total_rgba8_mip_bytes / (1024 * 1024), 4),
    }


# =============================================================================
# 2. Exact 2D Sutherland-Hodgman UV Overlap Audit
# =============================================================================

def _poly_area_2d(poly: list) -> float:
    n = len(poly)
    if n < 3:
        return 0.0
    area2 = 0.0
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        area2 += x1 * y2 - x2 * y1
    return 0.5 * abs(area2)


def _orient_ccw_2d(tri: list) -> list:
    (x0, y0), (x1, y1), (x2, y2) = tri
    signed2 = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0)
    if signed2 < 0.0:
        return [tri[0], tri[2], tri[1]]
    return tri


def sutherland_hodgman_clip_2d(subject: list, clipper: list) -> list:
    """Clip 2D polygon `subject` against convex CCW `clipper` polygon."""
    output = list(subject)
    n_clip = len(clipper)
    for i in range(n_clip):
        if not output:
            return []
        ax, ay = clipper[i]
        bx, by = clipper[(i + 1) % n_clip]
        ex, ey = bx - ax, by - ay
        inp = output
        output = []
        s = inp[-1]
        s_in = ex * (s[1] - ay) - ey * (s[0] - ax) >= -1e-14
        for e in inp:
            e_in = ex * (e[1] - ay) - ey * (e[0] - ax) >= -1e-14
            if e_in:
                if not s_in:
                    output.append(_line_intersect_2d(s, e, (ax, ay), (bx, by)))
                output.append(e)
            elif s_in:
                output.append(_line_intersect_2d(s, e, (ax, ay), (bx, by)))
            s = e
            s_in = e_in
    return output


def _line_intersect_2d(p1, p2, p3, p4):
    x1, y1 = p1
    x2, y2 = p2
    x3, y3 = p3
    x4, y4 = p4
    denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    if abs(denom) < 1e-18:
        return ((x1 + x2) * 0.5, (y1 + y2) * 0.5)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def audit_uv_exact(uv0: np.ndarray, tris: np.ndarray) -> dict:
    # Note: glTF stores V top-down (v_gltf = 1 - v_blender). Bounds check on both [0,1].
    # For metrics.json compatibility, also compute Blender UV bounds (u, 1 - v_gltf).
    nan_uvs = int(np.sum(~np.all(np.isfinite(uv0), axis=1)))
    oob_uvs = int(np.sum((uv0[:, 0] < -1e-9) | (uv0[:, 0] > 1.0 + 1e-9) | (uv0[:, 1] < -1e-9) | (uv0[:, 1] > 1.0 + 1e-9)))

    gltf_uv_min = [round(float(np.min(uv0[:, 0])), 6), round(float(np.min(uv0[:, 1])), 6)]
    gltf_uv_max = [round(float(np.max(uv0[:, 0])), 6), round(float(np.max(uv0[:, 1])), 6)]

    # Blender UV convention: V_blender = 1.0 - V_gltf
    uv_bl = np.column_stack([uv0[:, 0], 1.0 - uv0[:, 1]])
    bl_uv_min = [round(float(np.min(uv_bl[:, 0])), 6), round(float(np.min(uv_bl[:, 1])), 6)]
    bl_uv_max = [round(float(np.max(uv_bl[:, 0])), 6), round(float(np.max(uv_bl[:, 1])), 6)]

    n_tris = len(tris)
    tri_polys = []
    aabbs = np.empty((n_tris, 4), dtype=np.float64)
    areas = np.empty(n_tris, dtype=np.float64)
    zero_area_uv_tris = 0

    for i in range(n_tris):
        a, b, c = tris[i]
        p = [(float(uv0[a, 0]), float(uv0[a, 1])),
             (float(uv0[b, 0]), float(uv0[b, 1])),
             (float(uv0[c, 0]), float(uv0[c, 1]))]
        ar = _poly_area_2d(p)
        areas[i] = ar
        if ar <= 1e-12:
            zero_area_uv_tris += 1
        tri_polys.append(_orient_ccw_2d(p))
        xs = (p[0][0], p[1][0], p[2][0])
        ys = (p[0][1], p[1][1], p[2][1])
        aabbs[i] = (min(xs), min(ys), max(xs), max(ys))

    # Uniform spatial grid broad-phase (64x64)
    G = 64
    grid = defaultdict(list)
    for i in range(n_tris):
        if areas[i] <= 1e-12:
            continue
        x0, y0, x1, y1 = aabbs[i]
        gx0 = max(0, min(G - 1, int(math.floor(x0 * G))))
        gx1 = max(0, min(G - 1, int(math.floor(x1 * G))))
        gy0 = max(0, min(G - 1, int(math.floor(y0 * G))))
        gy1 = max(0, min(G - 1, int(math.floor(y1 * G))))
        for gx in range(gx0, gx1 + 1):
            for gy in range(gy0, gy1 + 1):
                grid[(gx, gy)].append(i)

    checked = set()
    overlaps = 0
    max_overlap_area = 0.0
    overlap_examples = []
    for cell_tris in grid.values():
        m = len(cell_tris)
        if m < 2:
            continue
        for p in range(m):
            i = cell_tris[p]
            xi0, yi0, xi1, yi1 = aabbs[i]
            for q in range(p + 1, m):
                j = cell_tris[q]
                pair = (i, j) if i < j else (j, i)
                if pair in checked:
                    continue
                checked.add(pair)
                xj0, yj0, xj1, yj1 = aabbs[j]
                if xi1 <= xj0 + 1e-12 or xj1 <= xi0 + 1e-12 or yi1 <= yj0 + 1e-12 or yj1 <= yi0 + 1e-12:
                    continue
                clipped = sutherland_hodgman_clip_2d(tri_polys[i], tri_polys[j])
                if len(clipped) >= 3:
                    area = _poly_area_2d(clipped)
                    if area > max_overlap_area:
                        max_overlap_area = area
                    if area > 1e-10:
                        overlaps += 1
                        if len(overlap_examples) < 10:
                            overlap_examples.append({"tri_i": pair[0], "tri_j": pair[1], "area": area})

    return {
        "total_uv_triangles": n_tris,
        "nan_uvs": nan_uvs,
        "oob_uvs": oob_uvs,
        "zero_area_uv_tris": zero_area_uv_tris,
        "exact_uv_intersections": overlaps,
        "max_overlap_area": float(max_overlap_area),
        "total_uv_area": round(float(np.sum(areas)), 6),
        "gltf_uv_bounds_min": gltf_uv_min,
        "gltf_uv_bounds_max": gltf_uv_max,
        "blender_uv_bounds_min": bl_uv_min,
        "blender_uv_bounds_max": bl_uv_max,
        "overlap_examples": overlap_examples,
    }


# =============================================================================
# 3. Exact 3D Triangle-Triangle Same-Shell Self-Intersection Audit
# =============================================================================

def _seg_tri_intersect_3d(p0: np.ndarray, p1: np.ndarray,
                          v0: np.ndarray, v1: np.ndarray, v2: np.ndarray,
                          t_min: float = 0.0, t_max: float = 1.0,
                          eps: float = 1e-10) -> bool:
    """Möller-Trumbore ray/segment-triangle intersection in float64."""
    d = p1 - p0
    e1 = v1 - v0
    e2 = v2 - v0
    h = np.cross(d, e2)
    a = float(np.dot(e1, h))
    if abs(a) < 1e-13:
        return False
    f = 1.0 / a
    s = p0 - v0
    u = f * float(np.dot(s, h))
    if u < -eps or u > 1.0 + eps:
        return False
    q = np.cross(s, e1)
    v = f * float(np.dot(d, q))
    if v < -eps or (u + v) > 1.0 + eps:
        return False
    t = f * float(np.dot(e2, q))
    return (t >= t_min - eps) and (t <= t_max + eps)


def _project_coplanar_2d(pts_a: np.ndarray, pts_b: np.ndarray, normal: np.ndarray):
    """Drop the dominant axis of `normal` to project coplanar triangles to 2D."""
    drop = int(np.argmax(np.abs(normal)))
    keep = [ax for ax in range(3) if ax != drop]
    pa = [(float(p[keep[0]]), float(p[keep[1]])) for p in pts_a]
    pb = [(float(p[keep[0]]), float(p[keep[1]])) for p in pts_b]
    return pa, pb


def _segments_intersect_2d(a0, a1, b0, b1, eps=1e-11) -> bool:
    def orient(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    def on_seg(p, q, r):
        return (min(p[0], r[0]) - eps <= q[0] <= max(p[0], r[0]) + eps and
                min(p[1], r[1]) - eps <= q[1] <= max(p[1], r[1]) + eps)
    o1 = orient(a0, a1, b0)
    o2 = orient(a0, a1, b1)
    o3 = orient(b0, b1, a0)
    o4 = orient(b0, b1, a1)
    if (o1 > eps and o2 < -eps or o1 < -eps and o2 > eps) and (o3 > eps and o4 < -eps or o3 < -eps and o4 > eps):
        return True
    if abs(o1) <= eps and on_seg(a0, b0, a1): return True
    if abs(o2) <= eps and on_seg(a0, b1, a1): return True
    if abs(o3) <= eps and on_seg(b0, a0, b1): return True
    if abs(o4) <= eps and on_seg(b0, a1, b1): return True
    return False


def _point_in_tri_2d(pt, tri, eps=1e-11) -> bool:
    (x, y) = pt
    (x0, y0), (x1, y1), (x2, y2) = tri
    d1 = (x - x1) * (y0 - y1) - (x0 - x1) * (y - y1)
    d2 = (x - x2) * (y1 - y2) - (x1 - x2) * (y - y2)
    d3 = (x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)
    has_neg = (d1 < -eps) or (d2 < -eps) or (d3 < -eps)
    has_pos = (d1 > eps) or (d2 > eps) or (d3 > eps)
    return not (has_neg and has_pos)


def check_same_shell_self_intersections(coords: np.ndarray, tris: np.ndarray, shell_tri_lists: list) -> dict:
    """
    Exact brute-force AABB + double-precision tri-tri intersection audit across ALL welded shells.
    Checks:
      - same_shell_non_adj  (0 shared welded verts)
      - same_shell_shared1v (1 shared welded vert)
      - same_shell_coplanar (coplanar overlap with 0, 1, or 2 shared verts)
      - same_shell_shared2v_folded (2 shared verts with folded-back 0-deg dihedral)
    """
    same_shell_non_adj = 0
    same_shell_shared1v = 0
    same_shell_coplanar = 0
    same_shell_shared2v_folded = 0
    examples = []

    tri_coords = coords[tris]  # (T, 3, 3)
    tri_min = np.min(tri_coords, axis=1)
    tri_max = np.max(tri_coords, axis=1)
    e1_all = tri_coords[:, 1] - tri_coords[:, 0]
    e2_all = tri_coords[:, 2] - tri_coords[:, 0]
    n_raw = np.cross(e1_all, e2_all)
    n_len = np.linalg.norm(n_raw, axis=1)
    n_unit = n_raw / np.where(n_len > 1e-15, n_len, 1.0)[:, None]

    total_pairs_tested = 0
    aabb_hit_pairs = 0

    for sh_idx, t_list in enumerate(shell_tri_lists):
        m = len(t_list)
        if m < 2:
            continue
        t_arr = np.asarray(t_list, dtype=np.int64)
        for ii in range(m):
            ti = int(t_arr[ii])
            min_i = tri_min[ti]
            max_i = tri_max[ti]
            vi = tris[ti]
            set_i = (int(vi[0]), int(vi[1]), int(vi[2]))
            pi = tri_coords[ti]
            ni = n_unit[ti]
            di_plane = float(np.dot(ni, pi[0]))

            for jj in range(ii + 1, m):
                tj = int(t_arr[jj])
                total_pairs_tested += 1
                min_j = tri_min[tj]
                max_j = tri_max[tj]
                if (max_i[0] < min_j[0] - 1e-8 or max_j[0] < min_i[0] - 1e-8 or
                    max_i[1] < min_j[1] - 1e-8 or max_j[1] < min_i[1] - 1e-8 or
                    max_i[2] < min_j[2] - 1e-8 or max_j[2] < min_i[2] - 1e-8):
                    continue
                aabb_hit_pairs += 1

                vj = tris[tj]
                set_j = (int(vj[0]), int(vj[1]), int(vj[2]))
                shared = [v for v in set_i if v in set_j]
                k = len(shared)
                pj = tri_coords[tj]
                nj = n_unit[tj]

                # Plane signed distances of pj relative to plane i, and pi relative to plane j
                dist_j_to_i = np.dot(pj, ni) - di_plane
                dj_plane = float(np.dot(nj, pj[0]))
                dist_i_to_j = np.dot(pi, nj) - dj_plane

                # Check coplanarity
                is_coplanar = (np.max(np.abs(dist_j_to_i)) < 1e-7 and
                               np.max(np.abs(dist_i_to_j)) < 1e-7 and
                               abs(float(np.dot(ni, nj))) > 1.0 - 1e-5)

                if k == 2:
                    if is_coplanar and float(np.dot(ni, nj)) < -0.99999:
                        # Check if non-shared vertices lie on the same side of the shared edge
                        pa, pb = _project_coplanar_2d(pi, pj, ni)
                        clipped = sutherland_hodgman_clip_2d(_orient_ccw_2d(pa), _orient_ccw_2d(pb))
                        if len(clipped) >= 3 and _poly_area_2d(clipped) > 1e-11:
                            same_shell_shared2v_folded += 1
                            same_shell_coplanar += 1
                            if len(examples) < 10:
                                examples.append({"shell": sh_idx, "type": "shared2v_folded", "ti": ti, "tj": tj})
                    continue

                if k == 1:
                    sv = shared[0]
                    if is_coplanar:
                        pa, pb = _project_coplanar_2d(pi, pj, ni)
                        clipped = sutherland_hodgman_clip_2d(_orient_ccw_2d(pa), _orient_ccw_2d(pb))
                        if len(clipped) >= 3 and _poly_area_2d(clipped) > 1e-11:
                            same_shell_coplanar += 1
                            same_shell_shared1v += 1
                            if len(examples) < 10:
                                examples.append({"shell": sh_idx, "type": "shared1v_coplanar", "ti": ti, "tj": tj})
                        continue

                    # Non-coplanar shared-1v: check opposite edges against the other triangle
                    oi = [coords[v] for v in set_i if v != sv]
                    oj = [coords[v] for v in set_j if v != sv]
                    hit = False
                    # Opposite edge of ti against tj (exclude exact touch at sv, impossible since oi doesn't contain sv)
                    if _seg_tri_intersect_3d(oi[0], oi[1], pj[0], pj[1], pj[2], 0.0, 1.0, 1e-9):
                        hit = True
                    elif _seg_tri_intersect_3d(oj[0], oj[1], pi[0], pi[1], pi[2], 0.0, 1.0, 1e-9):
                        hit = True
                    # Also check if a ray from sv along non-shared edge penetrates interior of other tri away from sv
                    if not hit:
                        p_sv = coords[sv]
                        for ep in oi:
                            if _seg_tri_intersect_3d(p_sv, ep, pj[0], pj[1], pj[2], 1e-5, 1.0, 1e-9):
                                hit = True
                                break
                    if not hit:
                        p_sv = coords[sv]
                        for ep in oj:
                            if _seg_tri_intersect_3d(p_sv, ep, pi[0], pi[1], pi[2], 1e-5, 1.0, 1e-9):
                                hit = True
                                break
                    if hit:
                        same_shell_shared1v += 1
                        if len(examples) < 10:
                            examples.append({"shell": sh_idx, "type": "shared1v", "ti": ti, "tj": tj})
                    continue

                if k == 0:
                    if is_coplanar:
                        pa, pb = _project_coplanar_2d(pi, pj, ni)
                        hit_cop = False
                        clipped = sutherland_hodgman_clip_2d(_orient_ccw_2d(pa), _orient_ccw_2d(pb))
                        if len(clipped) >= 3 and _poly_area_2d(clipped) > 1e-12:
                            hit_cop = True
                        else:
                            # Also check edge-edge or point-in-tri contact for coplanar non-adjacent
                            for ea in range(3):
                                for eb in range(3):
                                    if _segments_intersect_2d(pa[ea], pa[(ea + 1) % 3], pb[eb], pb[(eb + 1) % 3]):
                                        hit_cop = True
                                        break
                                if hit_cop:
                                    break
                            if not hit_cop:
                                if _point_in_tri_2d(pa[0], pb) or _point_in_tri_2d(pb[0], pa):
                                    hit_cop = True
                        if hit_cop:
                            same_shell_coplanar += 1
                            same_shell_non_adj += 1
                            if len(examples) < 10:
                                examples.append({"shell": sh_idx, "type": "non_adj_coplanar", "ti": ti, "tj": tj})
                        continue

                    # Fast plane-separation reject
                    if (np.all(dist_j_to_i > 1e-9) or np.all(dist_j_to_i < -1e-9) or
                        np.all(dist_i_to_j > 1e-9) or np.all(dist_i_to_j < -1e-9)):
                        continue

                    # Exact edge-triangle checks for all 3 edges of ti vs tj and all 3 edges of tj vs ti
                    hit = False
                    for e in range(3):
                        if _seg_tri_intersect_3d(pi[e], pi[(e + 1) % 3], pj[0], pj[1], pj[2], 0.0, 1.0, 1e-9):
                            hit = True
                            break
                    if not hit:
                        for e in range(3):
                            if _seg_tri_intersect_3d(pj[e], pj[(e + 1) % 3], pi[0], pi[1], pi[2], 0.0, 1.0, 1e-9):
                                hit = True
                                break
                    if hit:
                        same_shell_non_adj += 1
                        if len(examples) < 10:
                            examples.append({"shell": sh_idx, "type": "non_adj", "ti": ti, "tj": tj})

    return {
        "shells_checked": len(shell_tri_lists),
        "total_same_shell_pairs_tested": total_pairs_tested,
        "aabb_candidate_pairs": aabb_hit_pairs,
        "same_shell_non_adj": same_shell_non_adj,
        "same_shell_shared1v": same_shell_shared1v,
        "same_shell_coplanar": same_shell_coplanar,
        "same_shell_shared2v_folded": same_shell_shared2v_folded,
        "examples": examples,
    }


# =============================================================================
# 4. Welded Topology + Shell Contact Components + Original Attic Comparison
# =============================================================================

def point_inside_bvh(bvh: BVHTree, pt: Vector) -> bool:
    """Ray-cast parity test along a tilted non-axis direction."""
    direction = Vector((0.37139068, 0.55708601, 0.74278135)).normalized()
    origin = pt.copy()
    hits = 0
    for _ in range(64):
        loc, norm, idx, dist = bvh.ray_cast(origin, direction)
        if loc is None:
            break
        hits += 1
        origin = loc + direction * 1e-5
    return (hits % 2) == 1


def audit_welded_topology_and_contact(glb_path: Path) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    assert len(meshes) == 1, f"Expected 1 mesh object, got {len(meshes)}"
    obj = meshes[0]

    # Check Blender imported object transform & metadata
    bl_obj_name = obj.name
    bl_loc = [round(float(v), 6) for v in obj.location]
    bl_rot = [round(float(v), 6) for v in obj.rotation_euler]
    bl_scale = [round(float(v), 6) for v in obj.scale]
    bl_mat_names = [m.name for m in obj.data.materials if m is not None]
    bl_uv_layers = len(obj.data.uv_layers)
    bl_extras_model = obj.get("model", None)

    # Apply world transform into bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.transform(obj.matrix_world)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    bm.normal_update()

    welded_verts = len(bm.verts)
    welded_faces = len(bm.faces)

    nm_edges = sum(1 for e in bm.edges if len(e.link_faces) > 2)
    b_edges = sum(1 for e in bm.edges if len(e.link_faces) == 1)
    w_edges = sum(1 for e in bm.edges if len(e.link_faces) == 0)
    non_manifold_flag = sum(1 for e in bm.edges if not e.is_manifold)
    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0 or len(v.link_faces) == 0)
    deg_faces = sum(1 for f in bm.faces if f.calc_area() <= 1e-12 or len({v.index for v in f.verts}) < 3)

    seen_f = set()
    dup_faces = 0
    for f in bm.faces:
        key = tuple(sorted(v.index for v in f.verts))
        if key in seen_f:
            dup_faces += 1
        else:
            seen_f.add(key)

    # Connected shells via face-vertex adjacency
    bm.verts.index_update()
    bm.faces.index_update()
    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm.verts], dtype=np.float64)
    tris = np.array([[v.index for v in f.verts] for f in bm.faces], dtype=np.int64)

    vert_faces = [[] for _ in range(welded_verts)]
    for fi, (a, b, c) in enumerate(tris):
        vert_faces[a].append(fi)
        vert_faces[b].append(fi)
        vert_faces[c].append(fi)

    visited_f = np.zeros(welded_faces, dtype=bool)
    shell_tri_lists = []
    for fi in range(welded_faces):
        if not visited_f[fi]:
            comp = []
            q = deque([fi])
            visited_f[fi] = True
            while q:
                cur = q.popleft()
                comp.append(cur)
                for vi in tris[cur]:
                    for nf in vert_faces[vi]:
                        if not visited_f[nf]:
                            visited_f[nf] = True
                            q.append(nf)
            shell_tri_lists.append(comp)

    # Shell signed volumes & BVHs
    inverted_shells = 0
    shell_bvhs = []
    shell_vert_sets = []
    shell_aabbs = []
    shell_vols = []
    for t_list in shell_tri_lists:
        vol = 0.0
        v_set = set()
        for fi in t_list:
            a, b, c = tris[fi]
            v_set.update((int(a), int(b), int(c)))
            p0, p1, p2 = coords[a], coords[b], coords[c]
            vol += float(np.dot(p0, np.cross(p1, p2))) / 6.0
        shell_vols.append(vol)
        if vol <= 0.0:
            inverted_shells += 1
        v_sorted = sorted(v_set)
        v_remap = {old: idx for idx, old in enumerate(v_sorted)}
        s_verts = [Vector(coords[old]) for old in v_sorted]
        s_polys = [(v_remap[int(tris[fi, 0])], v_remap[int(tris[fi, 1])], v_remap[int(tris[fi, 2])]) for fi in t_list]
        shell_bvhs.append(BVHTree.FromPolygons(s_verts, s_polys, epsilon=1e-7))
        shell_vert_sets.append(s_verts)
        pts_np = coords[v_sorted]
        shell_aabbs.append((pts_np.min(axis=0), pts_np.max(axis=0)))

    # Exact pairwise shell contact distance & MST / contact components
    n_sh = len(shell_tri_lists)
    adj_contact = [[] for _ in range(n_sh)]
    min_dist_matrix = np.full((n_sh, n_sh), np.inf, dtype=np.float64)
    np.fill_diagonal(min_dist_matrix, 0.0)

    for i in range(n_sh):
        bi = shell_bvhs[i]
        min_i, max_i = shell_aabbs[i]
        for j in range(i + 1, n_sh):
            bj = shell_bvhs[j]
            min_j, max_j = shell_aabbs[j]
            # Fast AABB distance lower bound
            dx = max(0.0, float(min_i[0] - max_j[0]), float(min_j[0] - max_i[0]))
            dy = max(0.0, float(min_i[1] - max_j[1]), float(min_j[1] - max_i[1]))
            dz = max(0.0, float(min_i[2] - max_j[2]), float(min_j[2] - max_i[2]))
            aabb_dist = math.sqrt(dx * dx + dy * dy + dz * dz)

            d = aabb_dist
            if aabb_dist <= 1e-4:
                if bi.overlap(bj):
                    d = 0.0
                elif point_inside_bvh(bj, shell_vert_sets[i][0]) or point_inside_bvh(bi, shell_vert_sets[j][0]):
                    d = 0.0
                else:
                    best = float("inf")
                    for v in shell_vert_sets[i]:
                        _, _, _, dist = bj.find_nearest(v)
                        if dist is not None and dist < best:
                            best = dist
                    for v in shell_vert_sets[j]:
                        _, _, _, dist = bi.find_nearest(v)
                        if dist is not None and dist < best:
                            best = dist
                    d = best
            min_dist_matrix[i, j] = min_dist_matrix[j, i] = d
            if d <= 1e-4:
                adj_contact[i].append(j)
                adj_contact[j].append(i)

    # Contact connected components
    vis_s = [False] * n_sh
    contact_comps = []
    for i in range(n_sh):
        if not vis_s[i]:
            comp = []
            q = deque([i])
            vis_s[i] = True
            while q:
                cur = q.popleft()
                comp.append(cur)
                for nb in adj_contact[cur]:
                    if not vis_s[nb]:
                        vis_s[nb] = True
                        q.append(nb)
            contact_comps.append(comp)

    # If multiple contact components exist, compute exact surface gap between them for max_shell_gap_m
    if len(contact_comps) == 1:
        # Also verify every individual shell's nearest neighbor distance
        nearest_per_shell = []
        for i in range(n_sh):
            row = min_dist_matrix[i].copy()
            row[i] = np.inf
            nearest_per_shell.append(float(np.min(row)))
        max_shell_gap_m = max(nearest_per_shell) if nearest_per_shell else 0.0
    else:
        # Compute exact distance between each shell and its nearest shell in another component
        gaps = []
        for c_idx, comp in enumerate(contact_comps):
            best = float("inf")
            for i in comp:
                for other_idx, other_comp in enumerate(contact_comps):
                    if other_idx == c_idx:
                        continue
                    for j in other_comp:
                        for v in shell_vert_sets[i]:
                            _, _, _, dist = shell_bvhs[j].find_nearest(v)
                            if dist is not None and dist < best:
                                best = dist
            gaps.append(best)
        max_shell_gap_m = max(gaps)

    # Strict same-shell self-intersection audit across ALL shells
    si_report = check_same_shell_self_intersections(coords, tris, shell_tri_lists)

    # Blender world bbox
    bb_min = [round(float(v), 6) for v in coords.min(axis=0)]
    bb_max = [round(float(v), 6) for v in coords.max(axis=0)]
    dims = [round(float(bb_max[k] - bb_min[k]), 6) for k in range(3)]

    bm.free()

    return {
        "blender_import": {
            "object_name": bl_obj_name,
            "location": bl_loc,
            "rotation_euler": bl_rot,
            "scale": bl_scale,
            "materials": bl_mat_names,
            "uv_layers": bl_uv_layers,
            "extras_model": bl_extras_model,
            "bbox_min_blender_xyz": bb_min,
            "bbox_max_blender_xyz": bb_max,
            "dimensions_blender_xyz": dims,
        },
        "welded_topology": {
            "weld_tolerance": 1e-5,
            "position_welded_vertices": welded_verts,
            "welded_triangles": welded_faces,
            "position_welded_shells": n_sh,
            "non_manifold_edges": nm_edges,
            "boundary_edges": b_edges,
            "wire_edges": w_edges,
            "non_manifold_flag_edges": non_manifold_flag,
            "degenerate_faces": deg_faces,
            "duplicate_faces": dup_faces,
            "loose_verts": loose_verts,
            "inverted_shells": inverted_shells,
            "min_shell_signed_volume": round(float(min(shell_vols)), 9),
            "shell_contact_components": len(contact_comps),
            "max_shell_gap_m": round(float(max_shell_gap_m), 6),
        },
        "same_shell_self_intersection": si_report,
    }


def audit_original_attic_pack() -> dict:
    """Independently measure original ranger_gecko in scenery/attic.glb."""
    gltf, bin_chunk, _ = load_glb_chunks(LIVE_PACK_GLB)
    target_node = None
    for n in gltf.get("nodes", []):
        if n.get("name") == "ranger_gecko":
            target_node = n
            break
    if target_node is None:
        return {"found": False}

    mesh_idx = target_node["mesh"]
    pos, _, _, tris, _ = extract_mesh_primitives(gltf, bin_chunk, mesh_idx)
    raw_tris = int(len(tris))

    # Unique triangles by rounded vertex positions (1e-5)
    q = np.round(pos * 1e5).astype(np.int64)
    tri_keys = set()
    for a, b, c in tris:
        tri_keys.add(tuple(sorted((tuple(q[a]), tuple(q[b]), tuple(q[c])))))
    uniq_tris = len(tri_keys)
    dup_pct = round(100.0 * (raw_tris - uniq_tris) / raw_tris, 2) if raw_tris else 0.0

    # Blender dimensions (X, -Z, Y)
    bl_pos = np.column_stack([pos[:, 0], -pos[:, 2], pos[:, 1]])
    dims = bl_pos.max(axis=0) - bl_pos.min(axis=0)

    # Welded shells count via position hashing
    vmap = {}
    w_tris = []
    for a, b, c in tris:
        wa = vmap.setdefault(tuple(q[a]), len(vmap))
        wb = vmap.setdefault(tuple(q[b]), len(vmap))
        wc = vmap.setdefault(tuple(q[c]), len(vmap))
        w_tris.append((wa, wb, wc))
    n_wv = len(vmap)
    adj = [[] for _ in range(n_wv)]
    for a, b, c in w_tris:
        adj[a].extend((b, c))
        adj[b].extend((a, c))
        adj[c].extend((a, b))
    vis = [False] * n_wv
    shells = 0
    for v in range(n_wv):
        if not vis[v]:
            shells += 1
            dq = deque([v])
            vis[v] = True
            while dq:
                cur = dq.popleft()
                for nb in adj[cur]:
                    if not vis[nb]:
                        vis[nb] = True
                        dq.append(nb)

    return {
        "found": True,
        "original_raw_glb_triangles": raw_tris,
        "original_unique_triangles": uniq_tris,
        "original_duplicate_pct": dup_pct,
        "original_shells": shells,
        "original_dimensions_xyz": [round(float(d), 5) for d in dims],
    }


def check_facing_minus_y(pos_gltf: np.ndarray, nrm_gltf: np.ndarray, uv0: np.ndarray, tris: np.ndarray) -> dict:
    """
    Verify orientation facing -Y Blender (+Z glTF).
    Convert raw glTF (X, Y, Z) -> Blender (X, -Z, Y) and verify:
      1. Eye pupils sit strictly in front (-Y) of eye iris centers (gaze vector dot -Y > 0.7).
      2. Head/eyes/jaw/mouth centroids lie strictly in front (-Y) of body/hide centroid (+Y).
    """
    pos_bl = np.column_stack([pos_gltf[:, 0], -pos_gltf[:, 2], pos_gltf[:, 1]])
    uv_bl = np.column_stack([uv0[:, 0], 1.0 - uv0[:, 1]])

    tri_c = pos_bl[tris].mean(axis=1)
    tri_uv = uv_bl[tris].mean(axis=1)

    def region_centroid(u0, u1, v0, v1):
        m = (tri_uv[:, 0] >= u0) & (tri_uv[:, 0] <= u1) & (tri_uv[:, 1] >= v0) & (tri_uv[:, 1] <= v1)
        return tri_c[m].mean(axis=0) if np.any(m) else None

    hide_c = region_centroid(0.020, 0.555, 0.505, 0.980)
    iris_c = region_centroid(0.745, 0.875, 0.265, 0.395)
    pupil_c = region_centroid(0.895, 0.980, 0.265, 0.395)
    jaw_c = region_centroid(0.475, 0.725, 0.230, 0.320)
    mouth_c = region_centroid(0.745, 0.980, 0.415, 0.485)

    gaze_unit = None
    gaze_dot_minus_y = None
    if iris_c is not None and pupil_c is not None:
        gaze = pupil_c - iris_c
        gl = float(np.linalg.norm(gaze))
        if gl > 1e-8:
            gaze_unit = (gaze / gl).tolist()
            gaze_dot_minus_y = float(-gaze_unit[1])

    facing_minus_y = (
        hide_c is not None and iris_c is not None and pupil_c is not None and
        jaw_c is not None and mouth_c is not None and
        iris_c[1] < hide_c[1] and
        pupil_c[1] < iris_c[1] and
        jaw_c[1] < hide_c[1] and
        mouth_c[1] < hide_c[1] and
        gaze_dot_minus_y is not None and gaze_dot_minus_y > 0.7
    )
    return {
        "facing_minus_y_blender": bool(facing_minus_y),
        "y_min_blender": round(float(pos_bl[:, 1].min()), 6),
        "y_max_blender": round(float(pos_bl[:, 1].max()), 6),
        "hide_centroid_blender": [round(float(v), 4) for v in hide_c] if hide_c is not None else None,
        "eye_iris_centroid_blender": [round(float(v), 4) for v in iris_c] if iris_c is not None else None,
        "eye_pupil_centroid_blender": [round(float(v), 4) for v in pupil_c] if pupil_c is not None else None,
        "jaw_centroid_blender": [round(float(v), 4) for v in jaw_c] if jaw_c is not None else None,
        "mouth_centroid_blender": [round(float(v), 4) for v in mouth_c] if mouth_c is not None else None,
        "gaze_unit_blender": [round(float(v), 4) for v in gaze_unit] if gaze_unit is not None else None,
        "gaze_dot_minus_y": round(gaze_dot_minus_y, 4) if gaze_dot_minus_y is not None else None,
    }


def reconcile_metrics(worker: dict, qa_vals: dict) -> dict:
    """Compare every field of worker metrics.json against fresh independent measurements."""
    checks = []
    discrepancies = []

    def cmp_exact(key, expected, actual):
        ok = (expected == actual)
        rec = {"field": key, "worker": expected, "qa": actual, "match": ok}
        checks.append(rec)
        if not ok:
            discrepancies.append(rec)

    def cmp_float(key, expected, actual, tol=1e-4):
        diff = abs(float(expected) - float(actual))
        ok = diff <= tol
        rec = {"field": key, "worker": expected, "qa": actual, "diff": round(diff, 7), "tol": tol, "match": ok}
        checks.append(rec)
        if not ok:
            discrepancies.append(rec)

    def cmp_vec(key, expected, actual, tol=1e-4):
        diffs = [abs(float(e) - float(a)) for e, a in zip(expected, actual)]
        ok = len(expected) == len(actual) and max(diffs) <= tol
        rec = {"field": key, "worker": expected, "qa": actual, "max_diff": round(max(diffs), 7), "tol": tol, "match": ok}
        checks.append(rec)
        if not ok:
            discrepancies.append(rec)

    cmp_exact("model", worker["model"], qa_vals["model"])
    cmp_exact("gltf_root_node_name", worker["gltf_root_node_name"], qa_vals["gltf_root_node_name"])
    cmp_exact("study", worker["study"], qa_vals["study"])
    cmp_exact("material", worker["material"], qa_vals["material"])
    cmp_exact("materials", worker["materials"], qa_vals["materials"])
    cmp_exact("uv_layers", worker["uv_layers"], qa_vals["uv_layers"])
    cmp_exact("embedded_images", worker["embedded_images"], qa_vals["embedded_images"])
    cmp_exact("texture_resolution", worker["texture_resolution"], qa_vals["texture_resolution"])
    cmp_exact("triangles", worker["triangles"], qa_vals["triangles"])
    cmp_exact("raw_gltf_vertices", worker["raw_gltf_vertices"], qa_vals["raw_gltf_vertices"])
    cmp_exact("position_welded_vertices", worker["position_welded_vertices"], qa_vals["position_welded_vertices"])
    cmp_exact("raw_components", worker["raw_components"], qa_vals["raw_components"])
    cmp_exact("position_welded_shells", worker["position_welded_shells"], qa_vals["position_welded_shells"])
    cmp_exact("non_manifold_edges", worker["non_manifold_edges"], qa_vals["non_manifold_edges"])
    cmp_exact("boundary_edges", worker["boundary_edges"], qa_vals["boundary_edges"])
    cmp_exact("wire_edges", worker["wire_edges"], qa_vals["wire_edges"])
    cmp_exact("degenerate_faces", worker["degenerate_faces"], qa_vals["degenerate_faces"])
    cmp_exact("loose_verts", worker["loose_verts"], qa_vals["loose_verts"])
    cmp_exact("inverted_shells", worker["inverted_shells"], qa_vals["inverted_shells"])
    cmp_exact("shell_contact_components", worker["shell_contact_components"], qa_vals["shell_contact_components"])
    cmp_float("max_shell_gap_m", worker["max_shell_gap_m"], qa_vals["max_shell_gap_m"], tol=1e-6)
    cmp_exact("same_shell_non_adj", worker["same_shell_non_adj"], qa_vals["same_shell_non_adj"])
    cmp_exact("same_shell_shared1v", worker["same_shell_shared1v"], qa_vals["same_shell_shared1v"])
    cmp_exact("exact_uv_intersections", worker["exact_uv_intersections"], qa_vals["exact_uv_intersections"])
    cmp_exact("zero_area_uv_tris", worker["zero_area_uv_tris"], qa_vals["zero_area_uv_tris"])
    cmp_exact("oob_uvs", worker["oob_uvs"], qa_vals["oob_uvs"])
    cmp_vec("uv_bounds_min", worker["uv_bounds_min"], qa_vals["uv_bounds_min"], tol=1e-3)
    cmp_vec("uv_bounds_max", worker["uv_bounds_max"], qa_vals["uv_bounds_max"], tol=1e-3)
    cmp_exact("opposing_mean_vn", worker["opposing_mean_vn"], qa_vals["opposing_mean_vn"])
    cmp_exact("opposing_any_corner", worker["opposing_any_corner"], qa_vals["opposing_any_corner"])
    cmp_float("min_unit_mean_vn_dot_gn", worker["min_unit_mean_vn_dot_gn"], qa_vals["min_unit_mean_vn_dot_gn"], tol=1e-4)
    cmp_float("min_corner_vn_dot_gn", worker["min_corner_vn_dot_gn"], qa_vals["min_corner_vn_dot_gn"], tol=1e-4)
    cmp_vec("bbox_min_blender_xyz", worker["bbox_min_blender_xyz"], qa_vals["bbox_min_blender_xyz"], tol=1e-4)
    cmp_vec("bbox_max_blender_xyz", worker["bbox_max_blender_xyz"], qa_vals["bbox_max_blender_xyz"], tol=1e-4)
    cmp_vec("dimensions_blender_xyz", worker["dimensions_blender_xyz"], qa_vals["dimensions_blender_xyz"], tol=1e-4)
    cmp_vec("origin_world", worker["origin_world"], qa_vals["origin_world"], tol=1e-6)
    cmp_exact("check_sculpt_exit_code", worker["check_sculpt_exit_code"], qa_vals["check_sculpt_exit_code"])

    # Original comparison block
    if "comparison_vs_original" in worker and qa_vals.get("original_audit", {}).get("found"):
        w_orig = worker["comparison_vs_original"]
        q_orig = qa_vals["original_audit"]
        cmp_exact("comparison_vs_original.original_raw_glb_triangles", w_orig["original_raw_glb_triangles"], q_orig["original_raw_glb_triangles"])
        cmp_exact("comparison_vs_original.original_unique_triangles", w_orig["original_unique_triangles"], q_orig["original_unique_triangles"])
        cmp_float("comparison_vs_original.original_duplicate_pct", w_orig["original_duplicate_pct"], q_orig["original_duplicate_pct"], tol=0.05)
        cmp_exact("comparison_vs_original.original_shells", w_orig["original_shells"], q_orig["original_shells"])
        cmp_vec("comparison_vs_original.original_dimensions_xyz", w_orig["original_dimensions_xyz"], q_orig["original_dimensions_xyz"], tol=1e-4)
        q_red_raw = round(100.0 * (1.0 - qa_vals["triangles"] / q_orig["original_raw_glb_triangles"]), 2)
        q_red_uniq = round(100.0 * (1.0 - qa_vals["triangles"] / q_orig["original_unique_triangles"]), 2)
        cmp_float("comparison_vs_original.triangle_reduction_vs_raw_pct", w_orig["triangle_reduction_vs_raw_pct"], q_red_raw, tol=0.05)
        cmp_float("comparison_vs_original.triangle_reduction_vs_unique_pct", w_orig["triangle_reduction_vs_unique_pct"], q_red_uniq, tol=0.05)

    return {
        "fields_checked": len(checks),
        "discrepancy_count": len(discrepancies),
        "reconciled": len(discrepancies) == 0,
        "discrepancies": discrepancies,
        "checks": checks,
    }


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)

    # 1. check-sculpt.mjs
    proc = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(V2_GLB)],
        capture_output=True,
        text=True,
        check=False,
    )
    check_sculpt_res = {
        "exit_code": proc.returncode,
        "stdout": [line for line in proc.stdout.splitlines() if line.strip()],
        "stderr": [line for line in proc.stderr.splitlines() if line.strip()],
    }

    # 2. Fresh raw binary GLB parse
    gltf, bin_chunk, file_size = load_glb_chunks(V2_GLB)
    nodes_raw = gltf.get("nodes", [])
    root_node = nodes_raw[0] if nodes_raw else {}
    root_node_name = root_node.get("name")
    root_extras = root_node.get("extras", {})
    extras_model = root_extras.get("model")
    extras_study = root_extras.get("study")

    materials = gltf.get("materials", [])
    material_names = [m.get("name") for m in materials]

    pos_gltf, nrm_gltf, uv0_gltf, tris_raw, uv_layer_counts = extract_mesh_primitives(gltf, bin_chunk, root_node["mesh"])
    raw_comps = count_raw_components(len(pos_gltf), tris_raw)
    raw_normals_res = audit_raw_normals(pos_gltf, nrm_gltf, tris_raw)
    images_res = audit_embedded_images(gltf, bin_chunk)

    gltf_min = [round(float(v), 6) for v in pos_gltf.min(axis=0)]
    gltf_max = [round(float(v), 6) for v in pos_gltf.max(axis=0)]
    pos_bl_raw = np.column_stack([pos_gltf[:, 0], -pos_gltf[:, 2], pos_gltf[:, 1]])
    bl_min_raw = [round(float(v), 6) for v in pos_bl_raw.min(axis=0)]
    bl_max_raw = [round(float(v), 6) for v in pos_bl_raw.max(axis=0)]
    bl_dims_raw = [round(float(bl_max_raw[k] - bl_min_raw[k]), 6) for k in range(3)]
    max_extent = max(bl_dims_raw)

    facing_res = check_facing_minus_y(pos_gltf, nrm_gltf, uv0_gltf, tris_raw)

    # 3. Exact 2D Sutherland-Hodgman UV overlap audit
    uv_res = audit_uv_exact(uv0_gltf, tris_raw)

    # 4. Welded topology, shell contact, and strict same-shell self-intersection audit
    topo_contact_si = audit_welded_topology_and_contact(V2_GLB)

    # 5. Original attic.glb comparison
    orig_audit = audit_original_attic_pack()

    # 6. Reconcile against worker metrics.json
    worker_metrics = json.loads(METRICS_JSON.read_text(encoding="utf-8"))
    tex_res = [images_res["images"][0]["width"], images_res["images"][0]["height"]] if images_res["images"] else [0, 0]
    qa_vals_for_recon = {
        "model": extras_model,
        "gltf_root_node_name": root_node_name,
        "study": extras_study,
        "material": material_names[0] if material_names else None,
        "materials": len(materials),
        "uv_layers": max(uv_layer_counts) if uv_layer_counts else 0,
        "embedded_images": images_res["count"],
        "texture_resolution": tex_res,
        "triangles": int(len(tris_raw)),
        "raw_gltf_vertices": int(len(pos_gltf)),
        "position_welded_vertices": topo_contact_si["welded_topology"]["position_welded_vertices"],
        "raw_components": raw_comps,
        "position_welded_shells": topo_contact_si["welded_topology"]["position_welded_shells"],
        "non_manifold_edges": topo_contact_si["welded_topology"]["non_manifold_edges"],
        "boundary_edges": topo_contact_si["welded_topology"]["boundary_edges"],
        "wire_edges": topo_contact_si["welded_topology"]["wire_edges"],
        "degenerate_faces": topo_contact_si["welded_topology"]["degenerate_faces"],
        "loose_verts": topo_contact_si["welded_topology"]["loose_verts"],
        "inverted_shells": topo_contact_si["welded_topology"]["inverted_shells"],
        "shell_contact_components": topo_contact_si["welded_topology"]["shell_contact_components"],
        "max_shell_gap_m": topo_contact_si["welded_topology"]["max_shell_gap_m"],
        "same_shell_non_adj": topo_contact_si["same_shell_self_intersection"]["same_shell_non_adj"],
        "same_shell_shared1v": topo_contact_si["same_shell_self_intersection"]["same_shell_shared1v"],
        "exact_uv_intersections": uv_res["exact_uv_intersections"],
        "zero_area_uv_tris": uv_res["zero_area_uv_tris"],
        "oob_uvs": uv_res["oob_uvs"],
        "uv_bounds_min": uv_res["blender_uv_bounds_min"],
        "uv_bounds_max": uv_res["blender_uv_bounds_max"],
        "opposing_mean_vn": raw_normals_res["opposing_mean_vn"],
        "opposing_any_corner": raw_normals_res["opposing_any_corner"],
        "min_unit_mean_vn_dot_gn": raw_normals_res["min_unit_mean_vn_dot_gn"],
        "min_corner_vn_dot_gn": raw_normals_res["min_corner_vn_dot_gn"],
        "bbox_min_blender_xyz": bl_min_raw,
        "bbox_max_blender_xyz": bl_max_raw,
        "dimensions_blender_xyz": bl_dims_raw,
        "origin_world": topo_contact_si["blender_import"]["location"],
        "check_sculpt_exit_code": check_sculpt_res["exit_code"],
        "original_audit": orig_audit,
    }
    recon_res = reconcile_metrics(worker_metrics, qa_vals_for_recon)

    wt = topo_contact_si["welded_topology"]
    si = topo_contact_si["same_shell_self_intersection"]
    bi = topo_contact_si["blender_import"]

    gates = {
        "check_sculpt_exit_0": check_sculpt_res["exit_code"] == 0,
        "gltf_nodes_0_name_eq_ranger_gecko": root_node_name == "ranger_gecko",
        "extras_model_eq_ranger_gecko": extras_model == "ranger_gecko",
        "single_material": len(materials) == 1,
        "single_uv_layer": (max(uv_layer_counts) if uv_layer_counts else 0) == 1,
        "embedded_images_3x1024": (
            images_res["count"] == 3 and
            all(im["width"] == 1024 and im["height"] == 1024 for im in images_res["images"])
        ),
        "raw_normals_clean": (
            raw_normals_res["opposing_mean_vn"] == 0 and
            raw_normals_res["opposing_any_corner"] == 0 and
            raw_normals_res["nan_normals"] == 0 and
            raw_normals_res["non_unit_normals"] == 0
        ),
        "welded_topology_clean": (
            wt["non_manifold_edges"] == 0 and
            wt["boundary_edges"] == 0 and
            wt["wire_edges"] == 0 and
            wt["degenerate_faces"] == 0 and
            wt["duplicate_faces"] == 0 and
            wt["loose_verts"] == 0 and
            wt["inverted_shells"] == 0
        ),
        "shell_contact_single_component_zero_gap": (
            wt["shell_contact_components"] == 1 and wt["max_shell_gap_m"] == 0.0
        ),
        "strict_same_shell_self_intersection_zero": (
            si["same_shell_non_adj"] == 0 and
            si["same_shell_shared1v"] == 0 and
            si["same_shell_coplanar"] == 0 and
            si["same_shell_shared2v_folded"] == 0
        ),
        "exact_uv_clean": (
            uv_res["exact_uv_intersections"] == 0 and
            uv_res["oob_uvs"] == 0 and
            uv_res["zero_area_uv_tris"] == 0 and
            uv_res["nan_uvs"] == 0
        ),
        "scale_and_normalization_clean": (
            bi["location"] == [0.0, 0.0, 0.0] and
            bi["rotation_euler"] == [0.0, 0.0, 0.0] and
            bi["scale"] == [1.0, 1.0, 1.0] and
            root_node.get("translation") is None and
            root_node.get("rotation") is None and
            root_node.get("scale") is None and
            abs(bl_min_raw[2] - 0.0) <= 1e-6 and
            abs(max_extent - 1.0) <= 1e-5 and
            facing_res["facing_minus_y_blender"]
        ),
        "metrics_json_reconciled_zero_discrepancies": recon_res["reconciled"],
    }

    technical_verdict = "PASS" if all(gates.values()) else "FAIL"

    report = {
        "auditor": "Independent QA Auditor — Moplurk (ranger_gecko) Batch-3 Art-Polish v2",
        "asset": "ranger_gecko_b3_v2 (Moplurk v2)",
        "glb_path": str(V2_GLB.relative_to(REPO_ROOT)),
        "technical_verdict": technical_verdict,
        "gates": gates,
        "check_sculpt": check_sculpt_res,
        "raw_glb_audit": {
            "file_size_bytes": file_size,
            "file_size_mib": round(file_size / (1024 * 1024), 4),
            "nodes_count": len(nodes_raw),
            "root_node": {
                "name": root_node_name,
                "mesh": root_node.get("mesh"),
                "extras": root_extras,
                "translation": root_node.get("translation"),
                "rotation": root_node.get("rotation"),
                "scale": root_node.get("scale"),
                "matrix": root_node.get("matrix"),
            },
            "materials_count": len(materials),
            "material_names": material_names,
            "uv_layers": max(uv_layer_counts) if uv_layer_counts else 0,
            "triangles": int(len(tris_raw)),
            "raw_gltf_vertices": int(len(pos_gltf)),
            "raw_components": raw_comps,
            "gltf_bbox_min": gltf_min,
            "gltf_bbox_max": gltf_max,
            "blender_bbox_min_from_raw": bl_min_raw,
            "blender_bbox_max_from_raw": bl_max_raw,
            "dimensions_blender_xyz": bl_dims_raw,
            "max_extent": max_extent,
            "raw_normal_audit": raw_normals_res,
            "embedded_images": images_res,
            "facing_audit": facing_res,
        },
        "blender_import_audit": bi,
        "welded_topology_audit": wt,
        "strict_same_shell_self_intersection_audit": si,
        "uv_exact_audit": uv_res,
        "original_attic_audit": orig_audit,
        "metrics_reconciliation": recon_res,
    }

    out_path = QA_DIR / "qa_report.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print("=" * 72)
    print(f"INDEPENDENT QA TECHNICAL VERDICT: {technical_verdict}")
    print("=" * 72)
    for k, v in gates.items():
        print(f"  [{'PASS' if v else 'FAIL'}] {k}")
    print("-" * 72)
    print(f"  Root node name: {root_node_name!r} | extras.model: {extras_model!r}")
    print(f"  Tris: {len(tris_raw)} | Raw verts: {len(pos_gltf)} | Welded verts: {wt['position_welded_vertices']} | Shells: {wt['position_welded_shells']}")
    print(f"  Topology: NM={wt['non_manifold_edges']} B={wt['boundary_edges']} W={wt['wire_edges']} deg={wt['degenerate_faces']} dup={wt['duplicate_faces']} loose={wt['loose_verts']} inv={wt['inverted_shells']}")
    print(f"  Contact: components={wt['shell_contact_components']} max_gap={wt['max_shell_gap_m']}m")
    print(f"  Strict Same-Shell SI: non_adj={si['same_shell_non_adj']} shared1v={si['same_shell_shared1v']} coplanar={si['same_shell_coplanar']} shared2v_folded={si['same_shell_shared2v_folded']}")
    print(f"  UV Exact: overlaps={uv_res['exact_uv_intersections']} oob={uv_res['oob_uvs']} zero_area={uv_res['zero_area_uv_tris']} max_overlap={uv_res['max_overlap_area']:.3e}")
    print(f"  Raw Normals: opp_mean={raw_normals_res['opposing_mean_vn']} opp_corner={raw_normals_res['opposing_any_corner']} min_mean_dot={raw_normals_res['min_unit_mean_vn_dot_gn']} min_corner_dot={raw_normals_res['min_corner_vn_dot_gn']}")
    print(f"  Embedded Images: {images_res['count']}x 1024x1024 | Compressed: {images_res['total_compressed_mib']} MiB | RGBA8 VRAM: {images_res['total_vram_rgba8_mib']} MiB (w/ mipmaps: {images_res['total_vram_rgba8_mipmaps_mib']} MiB)")
    print(f"  Metrics Reconciliation: {recon_res['fields_checked']} fields checked, {recon_res['discrepancy_count']} discrepancies")
    if recon_res["discrepancies"]:
        for d in recon_res["discrepancies"]:
            print("    DISCREPANCY:", d)
    print(f"  Saved report -> {out_path}")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Independent QA Technical Audit for Vitreel (vitreel, Gallery 47, Prism Play) Batch-4.

Performs 100% independent measurements directly from:
  - Raw binary GLB: art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel/vitreel_b4.glb
  - Live pack GLB:  art-source/shelf-atlas/display-lab/scenery/station.glb (node 'vitreel')
  - Worker metrics: art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel/metrics.json

Outputs:
  art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/vitreel/qa_report.json
"""

import io
import json
import math
import struct
import subprocess
from collections import deque
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/vitreel"
B4_GLB = STUDY_DIR / "vitreel_b4.glb"
METRICS_JSON = STUDY_DIR / "metrics.json"
LIVE_PACK_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
ORIG_BLEND = Path("/tmp/vitreel_original.blend")
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"

# =============================================================================
# 1. Raw Binary GLB Parsing
# =============================================================================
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


def load_glb_chunks(path: Path):
    data = path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2:
        raise ValueError(f"Invalid GLB v2 header: {path}")
    if length != len(data):
        raise ValueError(f"GLB length mismatch: header={length}, actual={len(data)}")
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


def count_raw_connected_components_vert_adj(n_verts: int, tris: np.ndarray) -> int:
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
        if not used[v] or visited[v]:
            continue
        comps += 1
        q = deque([v])
        visited[v] = True
        while q:
            u = q.popleft()
            for nb in adj[u]:
                if not visited[nb]:
                    visited[nb] = True
                    q.append(nb)
    return comps


def count_raw_connected_components_edge_adj(tris: np.ndarray) -> int:
    edge_to_faces = {}
    for fi, (a, b, c) in enumerate(tris):
        a, b, c = int(a), int(b), int(c)
        for u, v in ((a, b), (b, c), (c, a)):
            k = (u, v) if u < v else (v, u)
            edge_to_faces.setdefault(k, []).append(fi)
    visited = [False] * len(tris)
    comps = 0
    for fi in range(len(tris)):
        if visited[fi]:
            continue
        comps += 1
        q = deque([fi])
        visited[fi] = True
        while q:
            cur = q.popleft()
            a, b, c = int(tris[cur, 0]), int(tris[cur, 1]), int(tris[cur, 2])
            for u, v in ((a, b), (b, c), (c, a)):
                k = (u, v) if u < v else (v, u)
                for nb in edge_to_faces[k]:
                    if not visited[nb]:
                        visited[nb] = True
                        q.append(nb)
    return comps


def gltf_to_blender_coords(pts: np.ndarray) -> np.ndarray:
    """glTF (+X right, +Y up, +Z forward) -> Blender (+X right, +Y=-Z, +Z=Y)."""
    out = np.empty_like(pts)
    out[:, 0] = pts[:, 0]
    out[:, 1] = -pts[:, 2]
    out[:, 2] = pts[:, 1]
    return out


def audit_raw_normals(pos: np.ndarray, nrm: np.ndarray, tris: np.ndarray) -> dict:
    v0 = pos[tris[:, 0]]
    v1 = pos[tris[:, 1]]
    v2 = pos[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    fn_len = np.linalg.norm(fn, axis=1, keepdims=True)
    degen_gn = int((fn_len[:, 0] <= 1e-14).sum())
    gn = fn / np.maximum(fn_len, 1e-15)

    n0 = nrm[tris[:, 0]]
    n1 = nrm[tris[:, 1]]
    n2 = nrm[tris[:, 2]]
    vn_lens = np.linalg.norm(nrm, axis=1)
    n_nan = int(np.isnan(nrm).any(axis=1).sum())
    n_zero = int((vn_lens < 1e-6).sum())

    mean_vn = n0 + n1 + n2
    mean_vn_len = np.linalg.norm(mean_vn, axis=1, keepdims=True)
    mean_vn_u = mean_vn / np.maximum(mean_vn_len, 1e-15)
    dot_mean = np.einsum("ij,ij->i", mean_vn_u, gn)

    dot0 = np.einsum("ij,ij->i", n0 / np.maximum(np.linalg.norm(n0, axis=1, keepdims=True), 1e-15), gn)
    dot1 = np.einsum("ij,ij->i", n1 / np.maximum(np.linalg.norm(n1, axis=1, keepdims=True), 1e-15), gn)
    dot2 = np.einsum("ij,ij->i", n2 / np.maximum(np.linalg.norm(n2, axis=1, keepdims=True), 1e-15), gn)
    min_corner_dot = np.minimum(np.minimum(dot0, dot1), dot2)

    return {
        "opposing_mean_vn": int((dot_mean < 0.0).sum()),
        "opposing_any_corner": int((min_corner_dot < 0.0).sum()),
        "min_dot_mean_vn_gn": round(float(dot_mean.min()), 6),
        "mean_dot_mean_vn_gn": round(float(dot_mean.mean()), 6),
        "min_dot_corner_vn_gn": round(float(min_corner_dot.min()), 6),
        "nan_normals": n_nan,
        "zero_length_normals": n_zero,
        "degenerate_geo_normals": degen_gn,
    }


def audit_embedded_images(gltf: dict, bin_chunk: bytes) -> dict:
    images_info = []
    total_compressed = 0
    total_rgba_vram = 0
    for idx, img_def in enumerate(gltf.get("images", [])):
        bv = gltf["bufferViews"][img_def["bufferView"]]
        off = bv.get("byteOffset", 0)
        blen = bv["byteLength"]
        raw = bin_chunk[off : off + blen]
        with Image.open(io.BytesIO(raw)) as im:
            w, h = im.size
            mode = im.mode
            fmt = im.format
        rgba_bytes = w * h * 4
        total_compressed += blen
        total_rgba_vram += rgba_bytes
        images_info.append({
            "index": idx,
            "name": img_def.get("name", f"image_{idx}"),
            "mimeType": img_def.get("mimeType"),
            "format": fmt,
            "mode": mode,
            "width": w,
            "height": h,
            "compressed_bytes": blen,
            "uncompressed_rgba_bytes": rgba_bytes,
            "uncompressed_rgba_mb": round(rgba_bytes / (1024 * 1024), 3),
        })
    return {
        "image_count": len(images_info),
        "total_compressed_bytes": total_compressed,
        "total_compressed_mb": round(total_compressed / (1024 * 1024), 3),
        "total_uncompressed_rgba_bytes": total_rgba_vram,
        "total_uncompressed_rgba_mb": round(total_rgba_vram / (1024 * 1024), 3),
        "total_vram_with_mipmaps_mb": round((total_rgba_vram * 4.0 / 3.0) / (1024 * 1024), 3),
        "images": images_info,
    }


# =============================================================================
# 2. Exact 2D Sutherland-Hodgman UV Overlap Audit
# =============================================================================
def poly_signed_area_2d(pts: list) -> float:
    n = len(pts)
    if n < 3:
        return 0.0
    area = 0.0
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        area += x1 * y2 - x2 * y1
    return 0.5 * area


def clip_polygon_edge(poly: list, ax: float, ay: float, bx: float, by: float) -> list:
    if not poly:
        return []
    out = []
    ex, ey = bx - ax, by - ay
    n = len(poly)
    for i in range(n):
        p1 = poly[i]
        p2 = poly[(i + 1) % n]
        c1 = ex * (p1[1] - ay) - ey * (p1[0] - ax)
        c2 = ex * (p2[1] - ay) - ey * (p2[0] - ax)
        in1 = c1 >= -1e-13
        in2 = c2 >= -1e-13
        if in1 and in2:
            out.append(p2)
        elif in1 and not in2:
            denom = c1 - c2
            if abs(denom) > 1e-20:
                t = c1 / denom
                out.append((p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])))
        elif not in1 and in2:
            denom = c1 - c2
            if abs(denom) > 1e-20:
                t = c1 / denom
                out.append((p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])))
            out.append(p2)
    return out


def tri_overlap_area_2d(t1: list, t2: list) -> float:
    if poly_signed_area_2d(t1) < 0.0:
        t1 = [t1[0], t1[2], t1[1]]
    if poly_signed_area_2d(t2) < 0.0:
        t2 = [t2[0], t2[2], t2[1]]
    poly = list(t1)
    for k in range(3):
        ax, ay = t2[k]
        bx, by = t2[(k + 1) % 3]
        poly = clip_polygon_edge(poly, ax, ay, bx, by)
        if len(poly) < 3:
            return 0.0
    return abs(poly_signed_area_2d(poly))


def audit_uv_exact(uv: np.ndarray, tris: np.ndarray) -> dict:
    nan_uvs = int(np.isnan(uv).any(axis=1).sum())
    oob_mask = (uv[:, 0] < -1e-6) | (uv[:, 0] > 1.0 + 1e-6) | (uv[:, 1] < -1e-6) | (uv[:, 1] > 1.0 + 1e-6)
    oob_uvs = int(oob_mask.sum())

    tri_uvs = uv[tris]
    e1 = tri_uvs[:, 1] - tri_uvs[:, 0]
    e2 = tri_uvs[:, 2] - tri_uvs[:, 0]
    areas = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    zero_area_uv_tris = int((areas <= 1e-12).sum())

    mins = tri_uvs.min(axis=1)
    maxs = tri_uvs.max(axis=1)
    n = len(tris)
    eps_box = 1e-9
    order = np.argsort(mins[:, 0])
    cand_pairs = 0
    overlaps = []
    max_ov_area = 0.0

    for idx_a in range(n):
        i = int(order[idx_a])
        max_u_i = maxs[i, 0] + eps_box
        min_v_i = mins[i, 1] - eps_box
        max_v_i = maxs[i, 1] + eps_box
        t1 = [(float(tri_uvs[i, k, 0]), float(tri_uvs[i, k, 1])) for k in range(3)]
        for idx_b in range(idx_a + 1, n):
            j = int(order[idx_b])
            if mins[j, 0] > max_u_i:
                break
            if maxs[j, 1] < min_v_i or mins[j, 1] > max_v_i:
                continue
            cand_pairs += 1
            t2 = [(float(tri_uvs[j, k, 0]), float(tri_uvs[j, k, 1])) for k in range(3)]
            ov = tri_overlap_area_2d(t1, t2)
            if ov > max_ov_area:
                max_ov_area = ov
            if ov > 1e-10:
                overlaps.append({"tri_a": min(i, j), "tri_b": max(i, j), "area": float(ov)})

    # Note: glTF UV V is top-down (1 - Blender V), report both raw glTF and Blender UV bounds
    uv_gltf_min = [round(float(uv[:, 0].min()), 6), round(float(uv[:, 1].min()), 6)]
    uv_gltf_max = [round(float(uv[:, 0].max()), 6), round(float(uv[:, 1].max()), 6)]
    uv_blender_v = 1.0 - uv[:, 1]
    uv_blender_min = [round(float(uv[:, 0].min()), 6), round(float(uv_blender_v.min()), 6)]
    uv_blender_max = [round(float(uv[:, 0].max()), 6), round(float(uv_blender_v.max()), 6)]

    return {
        "method": "Sutherland-Hodgman exact 2D polygon clipping (area > 1e-10)",
        "triangles_checked": int(n),
        "candidate_aabb_pairs_tested": int(cand_pairs),
        "exact_uv_intersections": len(overlaps),
        "max_overlap_area": float(max_ov_area),
        "zero_area_uv_tris": zero_area_uv_tris,
        "min_uv_tri_area": float(areas.min()) if len(areas) else 0.0,
        "total_uv_area_coverage": round(float(areas.sum()), 6),
        "out_of_bounds_uvs": oob_uvs,
        "nan_uvs": nan_uvs,
        "uv_min_gltf": uv_gltf_min,
        "uv_max_gltf": uv_gltf_max,
        "uv_min_blender": uv_blender_min,
        "uv_max_blender": uv_blender_max,
        "sample_overlaps": overlaps[:10],
    }


# =============================================================================
# 3. Exact Moller-Trumbore + Coplanar Triangle-Triangle Intersection
# =============================================================================
def seg_tri_intersect_mt(p0: np.ndarray, p1: np.ndarray, v0: np.ndarray, v1: np.ndarray, v2: np.ndarray, eps: float = 1e-9):
    d = p1 - p0
    e1 = v1 - v0
    e2 = v2 - v0
    h = np.cross(d, e2)
    det = float(np.dot(e1, h))
    if abs(det) < 1e-12:
        n = np.cross(e1, e2)
        n_len = float(np.linalg.norm(n))
        if n_len < 1e-14:
            return False, 0.0, 0.0, 0.0, False
        dist0 = abs(float(np.dot(p0 - v0, n))) / n_len
        dist1 = abs(float(np.dot(p1 - v0, n))) / n_len
        if dist0 < 1e-7 and dist1 < 1e-7:
            return False, 0.0, 0.0, 0.0, True
        return False, 0.0, 0.0, 0.0, False

    inv_det = 1.0 / det
    s = p0 - v0
    u = float(np.dot(s, h)) * inv_det
    if u < -eps or u > 1.0 + eps:
        return False, 0.0, u, 0.0, False
    q = np.cross(s, e1)
    v = float(np.dot(d, q)) * inv_det
    if v < -eps or (u + v) > 1.0 + eps:
        return False, 0.0, u, v, False
    t = float(np.dot(e2, q)) * inv_det
    if t < -eps or t > 1.0 + eps:
        return False, t, u, v, False
    return True, t, u, v, False


def coplanar_tris_overlap_3d(a0, a1, a2, b0, b1, b2, area_eps: float = 1e-10) -> bool:
    n = np.cross(a1 - a0, a2 - a0)
    n_len = float(np.linalg.norm(n))
    if n_len < 1e-14:
        return False
    n_u = n / n_len
    for pt in (b0, b1, b2):
        if abs(float(np.dot(pt - a0, n_u))) > 1e-6:
            return False
    drop = int(np.argmax(np.abs(n_u)))
    keep = [k for k in (0, 1, 2) if k != drop]
    t1 = [(float(a0[keep[0]]), float(a0[keep[1]])), (float(a1[keep[0]]), float(a1[keep[1]])), (float(a2[keep[0]]), float(a2[keep[1]]))]
    t2 = [(float(b0[keep[0]]), float(b0[keep[1]])), (float(b1[keep[0]]), float(b1[keep[1]])), (float(b2[keep[0]]), float(b2[keep[1]]))]
    return tri_overlap_area_2d(t1, t2) > area_eps


def tri_tri_intersect_non_adj(a0, a1, a2, b0, b1, b2, eps: float = 1e-9):
    """Returns (intersect: bool, is_coplanar_overlap: bool)."""
    coplanar = False
    for p0, p1 in ((a0, a1), (a1, a2), (a2, a0)):
        hit, _, _, _, cop = seg_tri_intersect_mt(p0, p1, b0, b1, b2, eps=eps)
        if hit:
            return True, False
        coplanar = coplanar or cop
    for p0, p1 in ((b0, b1), (b1, b2), (b2, b0)):
        hit, _, _, _, cop = seg_tri_intersect_mt(p0, p1, a0, a1, a2, eps=eps)
        if hit:
            return True, False
        coplanar = coplanar or cop
    if coplanar:
        if coplanar_tris_overlap_3d(a0, a1, a2, b0, b1, b2):
            return True, True
    return False, False


def tri_tri_intersect_shared1v(verts: np.ndarray, t_i: tuple, t_j: tuple, shared_v: int, eps: float = 1e-9):
    """Returns (intersect: bool, is_coplanar_overlap: bool)."""
    opp_i = [v for v in t_i if v != shared_v]
    opp_j = [v for v in t_j if v != shared_v]
    ai0, ai1, ai2 = verts[t_i[0]], verts[t_i[1]], verts[t_i[2]]
    bj0, bj1, bj2 = verts[t_j[0]], verts[t_j[1]], verts[t_j[2]]

    hit1, _, _, _, cop1 = seg_tri_intersect_mt(verts[opp_i[0]], verts[opp_i[1]], bj0, bj1, bj2, eps=eps)
    if hit1:
        return True, False
    hit2, _, _, _, cop2 = seg_tri_intersect_mt(verts[opp_j[0]], verts[opp_j[1]], ai0, ai1, ai2, eps=eps)
    if hit2:
        return True, False
    if cop1 or cop2:
        if coplanar_tris_overlap_3d(ai0, ai1, ai2, bj0, bj1, bj2):
            return True, True
    return False, False


def audit_same_shell_self_intersections(verts: np.ndarray, shell_face_lists: list) -> dict:
    total_non_adj = 0
    total_shared1v = 0
    total_coplanar = 0
    total_edge_foldback = 0
    total_duplicate_faces = 0
    bvh_candidates_total = 0
    per_shell = []
    sample_hits = []

    v_list = [Vector(verts[k]) for k in range(len(verts))]

    for s_id, faces in enumerate(shell_face_lists):
        n_f = len(faces)
        if n_f < 2:
            per_shell.append({
                "shell_id": s_id,
                "faces": n_f,
                "candidate_pairs_tested": 0,
                "non_adj_hits": 0,
                "shared1v_hits": 0,
                "coplanar_hits": 0,
                "edge_foldback_hits": 0,
                "duplicate_face_hits": 0,
            })
            continue

        bvh = BVHTree.FromPolygons(v_list, faces, epsilon=1e-6)
        bvh_pairs = set()
        for fi, fj in bvh.overlap(bvh):
            if fi < fj:
                bvh_pairs.add((fi, fj))

        f_arr = np.array(faces, dtype=np.int64)
        tri_pts = verts[f_arr]
        fmin = tri_pts.min(axis=1) - 1e-6
        fmax = tri_pts.max(axis=1) + 1e-6
        aabb_pairs = set()
        for fi in range(n_f):
            mask = (
                (fmin[fi + 1 :, 0] <= fmax[fi, 0]) & (fmax[fi + 1 :, 0] >= fmin[fi, 0])
                & (fmin[fi + 1 :, 1] <= fmax[fi, 1]) & (fmax[fi + 1 :, 1] >= fmin[fi, 1])
                & (fmin[fi + 1 :, 2] <= fmax[fi, 2]) & (fmax[fi + 1 :, 2] >= fmin[fi, 2])
            )
            js = np.nonzero(mask)[0] + (fi + 1)
            for fj in js:
                aabb_pairs.add((fi, int(fj)))

        all_pairs = bvh_pairs | aabb_pairs
        bvh_candidates_total += len(all_pairs)

        s_non_adj = 0
        s_shared1v = 0
        s_coplanar = 0
        s_fold = 0
        s_dup = 0

        for fi, fj in all_pairs:
            ti = faces[fi]
            tj = faces[fj]
            shared = set(ti) & set(tj)
            ns = len(shared)
            if ns == 3:
                s_dup += 1
                s_coplanar += 1
                if len(sample_hits) < 10:
                    sample_hits.append({"shell_id": s_id, "type": "duplicate", "fi": fi, "fj": fj})
            elif ns == 2:
                if coplanar_tris_overlap_3d(
                    verts[ti[0]], verts[ti[1]], verts[ti[2]],
                    verts[tj[0]], verts[tj[1]], verts[tj[2]],
                    area_eps=1e-9,
                ):
                    s_fold += 1
                    s_coplanar += 1
                    if len(sample_hits) < 10:
                        sample_hits.append({"shell_id": s_id, "type": "edge_foldback", "fi": fi, "fj": fj})
            elif ns == 1:
                sv = next(iter(shared))
                hit, cop = tri_tri_intersect_shared1v(verts, ti, tj, sv, eps=1e-9)
                if hit:
                    s_shared1v += 1
                    if cop:
                        s_coplanar += 1
                    if len(sample_hits) < 10:
                        sample_hits.append({"shell_id": s_id, "type": "shared1v_coplanar" if cop else "shared1v", "fi": fi, "fj": fj, "shared_v": sv})
            else:
                hit, cop = tri_tri_intersect_non_adj(
                    verts[ti[0]], verts[ti[1]], verts[ti[2]],
                    verts[tj[0]], verts[tj[1]], verts[tj[2]],
                    eps=1e-9,
                )
                if hit:
                    s_non_adj += 1
                    if cop:
                        s_coplanar += 1
                    if len(sample_hits) < 10:
                        sample_hits.append({"shell_id": s_id, "type": "non_adj_coplanar" if cop else "non_adj", "fi": fi, "fj": fj})

        total_non_adj += s_non_adj
        total_shared1v += s_shared1v
        total_coplanar += s_coplanar
        total_edge_foldback += s_fold
        total_duplicate_faces += s_dup
        per_shell.append({
            "shell_id": s_id,
            "faces": n_f,
            "candidate_pairs_tested": len(all_pairs),
            "non_adj_hits": s_non_adj,
            "shared1v_hits": s_shared1v,
            "coplanar_hits": s_coplanar,
            "edge_foldback_hits": s_fold,
            "duplicate_face_hits": s_dup,
        })

    return {
        "method": "BVH + vectorized AABB cross-check + exact Moller-Trumbore + coplanar overlap",
        "shells_checked": len(shell_face_lists),
        "total_candidate_pairs_tested": bvh_candidates_total,
        "same_shell_non_adj": total_non_adj,
        "same_shell_shared1v": total_shared1v,
        "same_shell_coplanar": total_coplanar,
        "same_shell_edge_foldback": total_edge_foldback,
        "same_shell_duplicate_faces": total_duplicate_faces,
        "per_shell": per_shell,
        "sample_hits": sample_hits,
    }


# =============================================================================
# 4. Exact Inter-Shell 3D Distance & Assembly Contact Component Audit
# =============================================================================
def seg_seg_distance(p1: np.ndarray, q1: np.ndarray, p2: np.ndarray, q2: np.ndarray) -> float:
    d1 = q1 - p1
    d2 = q2 - p2
    r = p1 - p2
    a = float(np.dot(d1, d1))
    e = float(np.dot(d2, d2))
    f = float(np.dot(d2, r))
    if a <= 1e-18 and e <= 1e-18:
        return float(np.linalg.norm(r))
    if a <= 1e-18:
        s = 0.0
        t = max(0.0, min(1.0, f / e))
    else:
        c = float(np.dot(d1, r))
        if e <= 1e-18:
            t = 0.0
            s = max(0.0, min(1.0, -c / a))
        else:
            b = float(np.dot(d1, d2))
            denom = a * e - b * b
            if denom > 1e-18:
                s = max(0.0, min(1.0, (b * f - c * e) / denom))
            else:
                s = 0.0
            t = (b * s + f) / e
            if t < 0.0:
                t = 0.0
                s = max(0.0, min(1.0, -c / a))
            elif t > 1.0:
                t = 1.0
                s = max(0.0, min(1.0, (b - c) / a))
    c1 = p1 + d1 * s
    c2 = p2 + d2 * t
    return float(np.linalg.norm(c1 - c2))


def point_in_closed_mesh(pt: Vector, bvh: BVHTree) -> bool:
    direction = Vector((0.5773502691896258, 0.6180339887498949, 0.5334865107152845)).normalized()
    hits = 0
    origin = pt.copy()
    for _ in range(64):
        loc, _, _, _ = bvh.ray_cast(origin, direction)
        if loc is None:
            break
        hits += 1
        origin = loc + direction * 1e-5
    return (hits % 2) == 1


def exact_shell_pair_distance(
    verts: np.ndarray,
    faces_a: list,
    verts_a_idx: list,
    bvh_a: BVHTree,
    faces_b: list,
    verts_b_idx: list,
    bvh_b: BVHTree,
) -> float:
    # 1. Exact tri-tri intersection
    overlaps = bvh_a.overlap(bvh_b)
    for fi, fj in overlaps:
        ti = faces_a[fi]
        tj = faces_b[fj]
        hit, _ = tri_tri_intersect_non_adj(
            verts[ti[0]], verts[ti[1]], verts[ti[2]],
            verts[tj[0]], verts[tj[1]], verts[tj[2]],
            eps=1e-7,
        )
        if hit:
            return 0.0

    # 2. Containment check
    if point_in_closed_mesh(Vector(verts[verts_a_idx[0]]), bvh_b):
        return 0.0
    if point_in_closed_mesh(Vector(verts[verts_b_idx[0]]), bvh_a):
        return 0.0

    # 3. Vertex-to-surface upper bound
    min_d = float("inf")
    for vi in verts_a_idx:
        _, _, _, d = bvh_b.find_nearest(Vector(verts[vi]))
        if d is not None and d < min_d:
            min_d = float(d)
    for vj in verts_b_idx:
        _, _, _, d = bvh_a.find_nearest(Vector(verts[vj]))
        if d is not None and d < min_d:
            min_d = float(d)

    # 4. Exact edge-to-edge lower-bound pruned check
    edges_a = set()
    for a, b, c in faces_a:
        edges_a.add((min(a, b), max(a, b)))
        edges_a.add((min(b, c), max(b, c)))
        edges_a.add((min(c, a), max(c, a)))
    edges_b = set()
    for a, b, c in faces_b:
        edges_b.add((min(a, b), max(a, b)))
        edges_b.add((min(b, c), max(b, c)))
        edges_b.add((min(c, a), max(c, a)))

    ea_arr = np.array(list(edges_a), dtype=np.int64)
    eb_arr = np.array(list(edges_b), dtype=np.int64)
    ea_p0, ea_p1 = verts[ea_arr[:, 0]], verts[ea_arr[:, 1]]
    eb_p0, eb_p1 = verts[eb_arr[:, 0]], verts[eb_arr[:, 1]]
    ea_min = np.minimum(ea_p0, ea_p1)
    ea_max = np.maximum(ea_p0, ea_p1)
    eb_min = np.minimum(eb_p0, eb_p1)
    eb_max = np.maximum(eb_p0, eb_p1)

    for i in range(len(ea_arr)):
        dx = np.maximum(0.0, np.maximum(eb_min[:, 0] - ea_max[i, 0], ea_min[i, 0] - eb_max[:, 0]))
        dy = np.maximum(0.0, np.maximum(eb_min[:, 1] - ea_max[i, 1], ea_min[i, 1] - eb_max[:, 1]))
        dz = np.maximum(0.0, np.maximum(eb_min[:, 2] - ea_max[i, 2], ea_min[i, 2] - eb_max[:, 2]))
        lb2 = dx * dx + dy * dy + dz * dz
        cands = np.nonzero(lb2 < (min_d * min_d + 1e-12))[0]
        for j in cands:
            d = seg_seg_distance(ea_p0[i], ea_p1[i], eb_p0[j], eb_p1[j])
            if d < min_d:
                min_d = d
    return 0.0 if min_d < 1e-7 else float(min_d)


def compute_mst_max_gap(shell_ids: list, dist_mat: np.ndarray) -> float:
    if len(shell_ids) <= 1:
        return 0.0
    m = len(shell_ids)
    in_tree = [False] * m
    in_tree[0] = True
    max_e = 0.0
    for _ in range(m - 1):
        best_d = float("inf")
        best_v = -1
        for u in range(m):
            if not in_tree[u]:
                continue
            su = shell_ids[u]
            for v in range(m):
                if in_tree[v]:
                    continue
                sv = shell_ids[v]
                d = float(dist_mat[su, sv])
                if d < best_d:
                    best_d = d
                    best_v = v
        in_tree[best_v] = True
        if best_d > max_e:
            max_e = best_d
    return float(max_e)


def audit_welded_topology_and_assemblies(glb_path: Path) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    obj_info = []
    for o in meshes:
        obj_info.append({
            "name": o.name,
            "type": o.type,
            "loc": [round(float(x), 6) for x in o.location],
            "rot": [round(float(x), 6) for x in o.rotation_euler],
            "scale": [round(float(x), 6) for x in o.scale],
        })
    assert len(meshes) == 1, f"Expected 1 mesh object, got {len(meshes)}"
    obj = meshes[0]
    me = obj.data
    mat_w = obj.matrix_world

    custom_props = {}
    for k in obj.keys():
        if k == "_RNA_UI":
            continue
        v = obj[k]
        custom_props[k] = v.to_dict() if hasattr(v, "to_dict") else v

    world_coords = np.array([list(mat_w @ v.co) for v in me.vertices], dtype=np.float64)
    bmin = world_coords.min(axis=0)
    bmax = world_coords.max(axis=0)
    dims = bmax - bmin

    bm = bmesh.new()
    bm.from_mesh(me)
    bm.transform(mat_w)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    raw_b_verts = len(bm.verts)
    raw_b_faces = len(bm.faces)

    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    nm_edges = sum(1 for e in bm.edges if (not e.is_manifold) or len(e.link_faces) != 2)
    b_edges = sum(1 for e in bm.edges if len(e.link_faces) == 1)
    w_edges = sum(1 for e in bm.edges if len(e.link_faces) == 0)
    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0)
    degen_faces = sum(1 for f in bm.faces if f.calc_area() <= 1e-12 or len(set(f.verts)) < 3)

    v_index = {v: i for i, v in enumerate(bm.verts)}
    w_verts = np.array([[float(v.co.x), float(v.co.y), float(v.co.z)] for v in bm.verts], dtype=np.float64)
    w_faces = [tuple(v_index[v] for v in f.verts) for f in bm.faces]

    # Connected welded shells via vertex-face adjacency
    v_to_faces = [[] for _ in range(len(w_verts))]
    for fi, (a, b, c) in enumerate(w_faces):
        v_to_faces[a].append(fi)
        v_to_faces[b].append(fi)
        v_to_faces[c].append(fi)

    visited_f = [False] * len(w_faces)
    shell_face_lists = []
    shell_vert_lists = []
    for fi in range(len(w_faces)):
        if visited_f[fi]:
            continue
        q = deque([fi])
        visited_f[fi] = True
        s_faces = []
        s_verts = set()
        while q:
            cur = q.popleft()
            tri = w_faces[cur]
            s_faces.append(tri)
            for vi in tri:
                s_verts.add(vi)
                for nbf in v_to_faces[vi]:
                    if not visited_f[nbf]:
                        visited_f[nbf] = True
                        q.append(nbf)
        shell_face_lists.append(s_faces)
        shell_vert_lists.append(sorted(s_verts))

    bm.free()

    # Signed volume & BVH per shell
    v_vecs = [Vector(w_verts[i]) for i in range(len(w_verts))]
    shell_bvhs = []
    shells_meta = []
    inverted_shells = 0
    for s_id, (s_faces, s_verts) in enumerate(zip(shell_face_lists, shell_vert_lists)):
        vol = 0.0
        for a, b, c in s_faces:
            va, vb, vc = w_verts[a], w_verts[b], w_verts[c]
            vol += float(np.dot(va, np.cross(vb, vc))) / 6.0
        inv = vol <= 0.0
        if inv:
            inverted_shells += 1
        pts = w_verts[s_verts]
        s_min = pts.min(axis=0)
        s_max = pts.max(axis=0)
        bvh = BVHTree.FromPolygons(v_vecs, s_faces, epsilon=1e-6)
        shell_bvhs.append(bvh)
        shells_meta.append({
            "shell_id": s_id,
            "verts": len(s_verts),
            "faces": len(s_faces),
            "signed_volume": round(vol, 8),
            "inverted": inv,
            "bbox_min": [round(float(x), 5) for x in s_min],
            "bbox_max": [round(float(x), 5) for x in s_max],
        })

    # Exact pairwise 3D distance matrix across all welded shells
    n_s = len(shell_face_lists)
    dist_mat = np.zeros((n_s, n_s), dtype=np.float64)
    for i in range(n_s):
        for j in range(i + 1, n_s):
            d = exact_shell_pair_distance(
                w_verts,
                shell_face_lists[i], shell_vert_lists[i], shell_bvhs[i],
                shell_face_lists[j], shell_vert_lists[j], shell_bvhs[j],
            )
            dist_mat[i, j] = dist_mat[j, i] = d

    # Contact components (contact threshold <= 1e-5 m)
    vis_s = [False] * n_s
    contact_comps = []
    for i in range(n_s):
        if vis_s[i]:
            continue
        q = deque([i])
        vis_s[i] = True
        comp = []
        while q:
            u = q.popleft()
            comp.append(u)
            for v in range(n_s):
                if not vis_s[v] and dist_mat[u, v] <= 1e-5:
                    vis_s[v] = True
                    q.append(v)
        contact_comps.append(sorted(comp))

    # Sort assemblies: largest triangle count first (main assembly = index 0), then by (-Z_centroid, X_centroid)
    def comp_sort_key(comp):
        tris_c = sum(len(shell_face_lists[s]) for s in comp)
        all_v = sorted({vi for s in comp for vi in shell_vert_lists[s]})
        c_xyz = w_verts[all_v].mean(axis=0)
        return (-tris_c, -round(float(c_xyz[2]), 4), round(float(c_xyz[0]), 4))

    contact_comps.sort(key=comp_sort_key)

    # Compute exact inter-assembly distance matrix
    n_asm = len(contact_comps)
    asm_dist = np.zeros((n_asm, n_asm), dtype=np.float64)
    for a in range(n_asm):
        for b in range(a + 1, n_asm):
            best = float("inf")
            for sa in contact_comps[a]:
                for sb in contact_comps[b]:
                    if dist_mat[sa, sb] < best:
                        best = float(dist_mat[sa, sb])
            asm_dist[a, b] = asm_dist[b, a] = best

    assemblies = []
    for a_idx, comp in enumerate(contact_comps):
        all_v = sorted({vi for s in comp for vi in shell_vert_lists[s]})
        pts = w_verts[all_v]
        a_min = pts.min(axis=0)
        a_max = pts.max(axis=0)
        a_cent = pts.mean(axis=0)
        a_tris = sum(len(shell_face_lists[s]) for s in comp)
        a_vol = sum(shells_meta[s]["signed_volume"] for s in comp)
        max_int_gap = compute_mst_max_gap(comp, dist_mat)

        nearest_idx = -1
        nearest_d = float("inf")
        for b_idx in range(n_asm):
            if b_idx == a_idx:
                continue
            if asm_dist[a_idx, b_idx] < nearest_d:
                nearest_d = float(asm_dist[a_idx, b_idx])
                nearest_idx = b_idx

        assemblies.append({
            "assembly_index": a_idx,
            "role": "main_window_and_wings" if a_idx == 0 else f"floating_shard_{a_idx}",
            "welded_shell_ids": comp,
            "shell_count": len(comp),
            "triangles": a_tris,
            "verts": len(all_v),
            "signed_volume": round(a_vol, 8),
            "centroid_xyz": [round(float(x), 5) for x in a_cent],
            "bbox_min_xyz": [round(float(x), 5) for x in a_min],
            "bbox_max_xyz": [round(float(x), 5) for x in a_max],
            "max_internal_gap_m": round(max_int_gap, 6),
            "float_gap_to_main_m": round(float(asm_dist[a_idx, 0]), 6),
            "float_gap_to_nearest_assembly_m": round(nearest_d, 6) if nearest_idx >= 0 else 0.0,
            "nearest_assembly_index": nearest_idx,
        })

    min_inter_asm_gap = float("inf")
    for a in range(n_asm):
        for b in range(a + 1, n_asm):
            if asm_dist[a, b] < min_inter_asm_gap:
                min_inter_asm_gap = float(asm_dist[a, b])
    if n_asm < 2:
        min_inter_asm_gap = 0.0

    # Strict same-shell self-intersection audit across all welded shells
    self_int = audit_same_shell_self_intersections(w_verts, shell_face_lists)

    # Independent Color Lab prism beam alignment audit (iris & vertical slit pupil at 68.3% height: Z=0.6830±0.0005, X=0.0000)
    z_span = float(bmax[2] - bmin[2])
    front_centered = []
    for s_id, s_verts in enumerate(shell_vert_lists):
        pts = w_verts[s_verts]
        s_min = pts.min(axis=0)
        s_max = pts.max(axis=0)
        s_mid = 0.5 * (s_min + s_max)
        s_dim = s_max - s_min
        if abs(float(s_mid[0])) < 0.015 and float(s_min[1]) < -0.09 and 0.50 < float(s_mid[2]) < 0.85:
            front_centered.append({
                "shell_id": s_id,
                "faces": len(shell_face_lists[s_id]),
                "min": s_min,
                "max": s_max,
                "mid": s_mid,
                "mean": pts.mean(axis=0),
                "dim": s_dim,
            })

    # Pupil: front-most vertically elongated slit (dz > dx, dx < 0.05)
    pupil_cands = [c for c in front_centered if c["dim"][2] > c["dim"][0] and c["dim"][0] < 0.05]
    pupil_cands.sort(key=lambda c: float(c["min"][1]))
    pupil_sh = pupil_cands[0] if pupil_cands else None

    # Iris: horizontally elongated almond glass immediately behind pupil (dx > dz, 0.10 < dx < 0.165)
    iris_cands = [c for c in front_centered if c["dim"][0] > c["dim"][2] and 0.10 < c["dim"][0] < 0.165]
    iris_cands.sort(key=lambda c: float(c["min"][1]))
    iris_sh = iris_cands[0] if iris_cands else None

    # Outer almond eye frame & outer circular rose leading ring
    eye_frame_cands = [c for c in front_centered if c["dim"][0] > c["dim"][2] and 0.165 <= c["dim"][0] <= 0.21]
    eye_frame_sh = eye_frame_cands[0] if eye_frame_cands else None
    rose_ring_cands = [c for c in front_centered if abs(float(c["dim"][0] - c["dim"][2])) < 0.01 and c["dim"][0] > 0.25]
    rose_ring_cands.sort(key=lambda c: -float(c["dim"][0]))
    rose_ring_sh = rose_ring_cands[0] if rose_ring_cands else None

    def pack_beam_shell(sh):
        if sh is None:
            return None
        cx = float(sh["mid"][0])
        cy_apex = float(sh["min"][1])
        cz = float(sh["mid"][2])
        h_pct = 100.0 * (cz - float(bmin[2])) / z_span if z_span > 0 else 0.0
        return {
            "shell_id": sh["shell_id"],
            "faces": sh["faces"],
            "center_xyz_front_apex": [round(cx, 6), round(cy_apex, 6), round(cz, 6)],
            "bbox_midpoint_xyz": [round(float(x), 6) for x in sh["mid"]],
            "vertex_mean_xyz": [round(float(x), 6) for x in sh["mean"]],
            "bbox_dims_xyz": [round(float(x), 6) for x in sh["dim"]],
            "height_pct": round(h_pct, 4),
            "z_error_vs_0683_m": round(abs(cz - 0.6830), 6),
            "x_error_vs_0_m": round(abs(cx), 6),
        }

    prism_beam_alignment = {
        "target_height_pct": 68.3,
        "target_z_m": 0.6830,
        "z_tolerance_m": 0.0005,
        "target_x_m": 0.0,
        "x_tolerance_m": 0.0001,
        "iris": pack_beam_shell(iris_sh),
        "pupil": pack_beam_shell(pupil_sh),
        "almond_eye_frame": pack_beam_shell(eye_frame_sh),
        "outer_rose_ring": pack_beam_shell(rose_ring_sh),
    }

    return {
        "imported_mesh_objects": obj_info,
        "object_custom_props": custom_props,
        "material_names": [m.name for m in me.materials if m is not None],
        "uv_layers": len(me.uv_layers),
        "origin_world": [round(float(x), 6) for x in obj.location],
        "bbox_min_blender_xyz": [round(float(x), 5) for x in bmin],
        "bbox_max_blender_xyz": [round(float(x), 5) for x in bmax],
        "dimensions_blender_xyz": [round(float(x), 5) for x in dims],
        "max_extent_m": round(float(dims.max()), 6),
        "z_min_m": round(float(bmin[2]), 6),
        "raw_blender_vertices": raw_b_verts,
        "raw_blender_triangles": raw_b_faces,
        "welded_1e5_vertices": len(w_verts),
        "welded_1e5_triangles": len(w_faces),
        "welded_1e5_connected_shells": n_s,
        "welded_non_manifold_edges": nm_edges,
        "welded_boundary_edges": b_edges,
        "welded_wire_edges": w_edges,
        "welded_degenerate_faces": degen_faces,
        "welded_loose_verts": loose_verts,
        "welded_inward_normal_shells": inverted_shells,
        "shell_contact_components": n_asm,
        "main_assembly_max_internal_gap_m": assemblies[0]["max_internal_gap_m"] if assemblies else 0.0,
        "min_inter_assembly_float_gap_m": round(min_inter_asm_gap, 6),
        "assemblies": assemblies,
        "inter_assembly_distance_matrix_m": [[round(float(asm_dist[i, j]), 6) for j in range(n_asm)] for i in range(n_asm)],
        "prism_beam_alignment": prism_beam_alignment,
        "same_shell_self_intersection": self_int,
        "shells_summary": shells_meta,
    }


# =============================================================================
# 5. Live-Pack Original Vitreel Reference Audit (station.glb)
# =============================================================================
def audit_live_pack_vitreel() -> dict:
    gltf, bin_chunk, _ = load_glb_chunks(LIVE_PACK_GLB)
    target_node_idx = None
    for i, n in enumerate(gltf.get("nodes", [])):
        if n.get("name") == "vitreel" or n.get("extras", {}).get("model") == "vitreel":
            target_node_idx = i
            break
    assert target_node_idx is not None, "vitreel node not found in station.glb"
    node = gltf["nodes"][target_node_idx]
    mesh_idx = node["mesh"]
    pos, nrm, uv0, tris, uv_counts = extract_mesh_primitives(gltf, bin_chunk, mesh_idx)
    b_pos = gltf_to_blender_coords(pos)
    bmin = b_pos.min(axis=0)
    bmax = b_pos.max(axis=0)
    dims = bmax - bmin

    # Weld original via bmesh to get exact original welded shell count
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LIVE_PACK_GLB))
    orig_obj = next(o for o in bpy.context.scene.objects if o.type == "MESH" and o.name == "vitreel")
    bm = bmesh.new()
    bm.from_mesh(orig_obj.data)
    bm.transform(orig_obj.matrix_world)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    v_idx = {v: i for i, v in enumerate(bm.verts)}
    w_faces = [tuple(v_idx[v] for v in f.verts) for f in bm.faces]
    v2f = [[] for _ in range(len(bm.verts))]
    for fi, (a, b, c) in enumerate(w_faces):
        v2f[a].append(fi); v2f[b].append(fi); v2f[c].append(fi)
    vis = [False] * len(w_faces)
    orig_shells = 0
    for fi in range(len(w_faces)):
        if vis[fi]:
            continue
        orig_shells += 1
        q = deque([fi])
        vis[fi] = True
        while q:
            cur = q.popleft()
            for vi in w_faces[cur]:
                for nb in v2f[vi]:
                    if not vis[nb]:
                        vis[nb] = True
                        q.append(nb)
    orig_uv_layers = len(orig_obj.data.uv_layers)
    bm.free()

    # Orientation check on original: mean Y of vertices and front-facing vs back-facing normals in upper eye zone (Z in [0.55, 0.90])
    eye_tris = []
    b_nrm = gltf_to_blender_coords(nrm) if nrm is not None else None
    front_y_area = 0.0
    back_y_area = 0.0
    for t in tris:
        v0, v1, v2 = b_pos[t[0]], b_pos[t[1]], b_pos[t[2]]
        c = (v0 + v1 + v2) / 3.0
        fn = np.cross(v1 - v0, v2 - v0)
        area = 0.5 * float(np.linalg.norm(fn))
        if fn[1] < 0:
            front_y_area += area
        else:
            back_y_area += area

    return {
        "source_glb": str(LIVE_PACK_GLB.relative_to(REPO_ROOT)),
        "orig_blend_exists": ORIG_BLEND.exists(),
        "node_index": target_node_idx,
        "node_name": node.get("name"),
        "node_extras": node.get("extras"),
        "triangles": int(len(tris)),
        "raw_vertices": int(len(pos)),
        "welded_1e5_shells": orig_shells,
        "uv_layers": orig_uv_layers,
        "bbox_min_blender_xyz": [round(float(x), 5) for x in bmin],
        "bbox_max_blender_xyz": [round(float(x), 5) for x in bmax],
        "dimensions_blender_xyz": [round(float(x), 5) for x in dims],
        "max_extent_m": round(float(dims.max()), 6),
        "z_min_m": round(float(bmin[2]), 6),
        "neg_y_facing_area": round(front_y_area, 5),
        "pos_y_facing_area": round(back_y_area, 5),
    }


def check_facing_neg_y(b_pos: np.ndarray, b_nrm: np.ndarray, tris: np.ndarray) -> dict:
    """
    Verify Vitreel faces -Y in Blender:
    - Wings fold back/sweep and floating shards / rose eye sit forward (-Y side).
    - Check centroid Y of the eye/shards and surface area normal distribution.
    """
    tri_pts = b_pos[tris]
    centroids = tri_pts.mean(axis=1)
    fn = np.cross(tri_pts[:, 1] - tri_pts[:, 0], tri_pts[:, 2] - tri_pts[:, 0])
    areas = 0.5 * np.linalg.norm(fn, axis=1)
    fn_u = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-15)

    # Upper head / rose eye zone (Z in [0.55, 0.90], |X| < 0.14): compare -Y protrusion vs +Y protrusion
    eye_mask = (centroids[:, 2] >= 0.55) & (centroids[:, 2] <= 0.90) & (np.abs(centroids[:, 0]) <= 0.14)
    eye_pts = tri_pts[eye_mask].reshape(-1, 3)
    eye_min_y = float(eye_pts[:, 1].min()) if len(eye_pts) else 0.0
    eye_max_y = float(eye_pts[:, 1].max()) if len(eye_pts) else 0.0

    # Shards zone (Z < 0.30, |X| < 0.16)
    shard_mask = (centroids[:, 2] <= 0.30) & (np.abs(centroids[:, 0]) <= 0.16)
    shard_mean_y = float(centroids[shard_mask, 1].mean()) if shard_mask.any() else 0.0

    # Wing tips (|X| > 0.18) swept behind main front plane (+Y vs -Y)
    wing_mask = np.abs(centroids[:, 0]) >= 0.18
    wing_mean_y = float(centroids[wing_mask, 1].mean()) if wing_mask.any() else 0.0

    # Front (-Y) vs Back (+Y) projected detail (tri count with centroid Y < 0 vs Y > 0)
    tris_front_half = int((centroids[:, 1] < 0.0).sum())
    tris_back_half = int((centroids[:, 1] > 0.0).sum())

    # Eye zone tris facing -Y vs +Y
    eye_neg_y_tris = int(((fn_u[:, 1] < -0.5) & eye_mask).sum())
    eye_pos_y_tris = int(((fn_u[:, 1] > 0.5) & eye_mask).sum())

    return {
        "eye_zone_min_y": round(eye_min_y, 5),
        "eye_zone_max_y": round(eye_max_y, 5),
        "eye_zone_neg_y_facing_tris": eye_neg_y_tris,
        "eye_zone_pos_y_facing_tris": eye_pos_y_tris,
        "shard_zone_mean_y": round(shard_mean_y, 5),
        "wing_zone_mean_y": round(wing_mean_y, 5),
        "tris_in_neg_y_half": tris_front_half,
        "tris_in_pos_y_half": tris_back_half,
        "facing_neg_y_verified": bool(tris_front_half > tris_back_half and shard_mean_y < 0.0 and eye_neg_y_tris > eye_pos_y_tris),
    }


# =============================================================================
# 6. Reconciliation Against Worker metrics.json
# =============================================================================
def reconcile_metrics(worker: dict, raw_info: dict, topo: dict, uv_info: dict, orig: dict) -> dict:
    discrepancies = []

    def cmp_exact(field, w_val, qa_val):
        if w_val != qa_val:
            discrepancies.append({"field": field, "worker": w_val, "qa": qa_val})

    def cmp_float(field, w_val, qa_val, tol=1e-4):
        if abs(float(w_val) - float(qa_val)) > tol:
            discrepancies.append({"field": field, "worker": w_val, "qa": qa_val, "diff": abs(float(w_val) - float(qa_val))})

    def cmp_vec(field, w_vec, qa_vec, tol=1e-4):
        if len(w_vec) != len(qa_vec):
            discrepancies.append({"field": field, "worker": w_vec, "qa": qa_vec})
            return
        for k, (a, b) in enumerate(zip(w_vec, qa_vec)):
            if abs(float(a) - float(b)) > tol:
                discrepancies.append({"field": f"{field}[{k}]", "worker": a, "qa": b, "diff": abs(float(a) - float(b))})

    cmp_exact("gltf_root_node_name", worker.get("gltf_root_node_name"), raw_info["root_node_name"])
    cmp_exact("model", worker.get("model"), raw_info["root_node_extras"].get("model"))
    cmp_exact("expected_assemblies", worker.get("expected_assemblies"), raw_info["root_node_extras"].get("expected_assemblies"))
    cmp_exact("triangles", worker.get("triangles"), raw_info["raw_triangles"])
    cmp_exact("raw_gltf_vertices", worker.get("raw_gltf_vertices"), raw_info["raw_vertices"])
    cmp_exact("raw_gltf_connected_shells", worker.get("raw_gltf_connected_shells"), raw_info["raw_connected_components"])
    cmp_exact("welded_1e5_vertices", worker.get("welded_1e5_vertices"), topo["welded_1e5_vertices"])
    cmp_exact("welded_1e5_triangles", worker.get("welded_1e5_triangles"), topo["welded_1e5_triangles"])
    cmp_exact("welded_1e5_connected_shells", worker.get("welded_1e5_connected_shells"), topo["welded_1e5_connected_shells"])
    cmp_exact("materials", worker.get("materials"), raw_info["material_count"])
    cmp_exact("material_names", worker.get("material_names"), raw_info["material_names"])
    cmp_exact("embedded_images", worker.get("embedded_images"), raw_info["images"]["image_count"])
    cmp_exact("uv_layers", worker.get("uv_layers"), topo["uv_layers"])
    cmp_vec("bbox_min_blender_xyz", worker.get("bbox_min_blender_xyz", []), topo["bbox_min_blender_xyz"], tol=1e-4)
    cmp_vec("bbox_max_blender_xyz", worker.get("bbox_max_blender_xyz", []), topo["bbox_max_blender_xyz"], tol=1e-4)
    cmp_vec("dimensions_blender_xyz", worker.get("dimensions_blender_xyz", []), topo["dimensions_blender_xyz"], tol=1e-4)
    cmp_vec("origin_world", worker.get("origin_world", []), topo["origin_world"], tol=1e-5)

    cmp_exact("welded_non_manifold_edges", worker.get("welded_non_manifold_edges"), topo["welded_non_manifold_edges"])
    cmp_exact("welded_boundary_edges", worker.get("welded_boundary_edges"), topo["welded_boundary_edges"])
    cmp_exact("welded_wire_edges", worker.get("welded_wire_edges"), topo["welded_wire_edges"])
    cmp_exact("welded_degenerate_faces", worker.get("welded_degenerate_faces"), topo["welded_degenerate_faces"])
    cmp_exact("welded_loose_verts", worker.get("welded_loose_verts"), topo["welded_loose_verts"])
    cmp_exact("welded_inward_normal_shells", worker.get("welded_inward_normal_shells"), topo["welded_inward_normal_shells"])
    cmp_exact("same_shell_non_adj", worker.get("same_shell_non_adj"), topo["same_shell_self_intersection"]["same_shell_non_adj"])
    cmp_exact("same_shell_shared1v", worker.get("same_shell_shared1v"), topo["same_shell_self_intersection"]["same_shell_shared1v"])
    cmp_exact("shell_contact_components", worker.get("shell_contact_components"), topo["shell_contact_components"])
    cmp_float("main_assembly_max_internal_gap_m", worker.get("main_assembly_max_internal_gap_m", -1), topo["main_assembly_max_internal_gap_m"], tol=1e-6)
    cmp_float("min_inter_assembly_float_gap_m", worker.get("min_inter_assembly_float_gap_m", -1), topo["min_inter_assembly_float_gap_m"], tol=2e-5)

    cmp_exact("exact_uv_intersections", worker.get("exact_uv_intersections"), uv_info["exact_uv_intersections"])
    cmp_exact("zero_area_uv_tris", worker.get("zero_area_uv_tris"), uv_info["zero_area_uv_tris"])
    cmp_exact("out_of_bounds_uvs", worker.get("out_of_bounds_uvs"), uv_info["out_of_bounds_uvs"])
    cmp_vec("uv_min", worker.get("uv_min", []), uv_info["uv_min_blender"], tol=2e-4)
    cmp_vec("uv_max", worker.get("uv_max", []), uv_info["uv_max_blender"], tol=2e-4)

    cmp_exact("opposing_normal_faces", worker.get("opposing_normal_faces"), raw_info["normals"]["opposing_mean_vn"])
    cmp_exact("opposing_any_corner_faces", worker.get("opposing_any_corner_faces"), raw_info["normals"]["opposing_any_corner"])
    cmp_float("min_dot_mean_vn_gn", worker.get("min_dot_mean_vn_gn", -9), raw_info["normals"]["min_dot_mean_vn_gn"], tol=1e-4)
    cmp_float("min_dot_corner_vn_gn", worker.get("min_dot_corner_vn_gn", -9), raw_info["normals"]["min_dot_corner_vn_gn"], tol=1e-4)

    # Reconcile assembly_breakdown by nearest centroid match
    w_asms = worker.get("assembly_breakdown", [])
    q_asms = topo["assemblies"]
    cmp_exact("assembly_breakdown_len", len(w_asms), len(q_asms))
    if len(w_asms) == len(q_asms):
        used_q = set()
        for wa in w_asms:
            wc = np.array(wa["centroid_xyz"], dtype=np.float64)
            best_q = None
            best_d = float("inf")
            for qi, qa in enumerate(q_asms):
                if qi in used_q:
                    continue
                d = float(np.linalg.norm(wc - np.array(qa["centroid_xyz"], dtype=np.float64)))
                if d < best_d:
                    best_d = d
                    best_q = qi
            used_q.add(best_q)
            qa = q_asms[best_q]
            tag = f"assembly[{wa['role']}]"
            cmp_exact(f"{tag}.shell_count", wa["shell_count"], qa["shell_count"])
            cmp_exact(f"{tag}.triangles", wa["triangles"], qa["triangles"])
            cmp_vec(f"{tag}.bbox_min_xyz", wa["bbox_min_xyz"], qa["bbox_min_xyz"], tol=1e-4)
            cmp_vec(f"{tag}.bbox_max_xyz", wa["bbox_max_xyz"], qa["bbox_max_xyz"], tol=1e-4)
            cmp_float(f"{tag}.float_gap_to_main_m", wa["float_gap_to_main_m"], qa["float_gap_to_main_m"], tol=5e-5)
            cmp_float(f"{tag}.float_gap_to_nearest_assembly_m", wa["float_gap_to_nearest_assembly_m"], qa["float_gap_to_nearest_assembly_m"], tol=5e-5)

    # Reconcile Color Lab 68.3% prism beam alignment (iris & pupil)
    pba = topo["prism_beam_alignment"]
    if pba["iris"] is not None:
        cmp_vec("iris_center_xyz", worker.get("iris_center_xyz", []), pba["iris"]["center_xyz_front_apex"], tol=1e-4)
        cmp_float("iris_center_height_pct", worker.get("iris_center_height_pct", -1.0), pba["iris"]["height_pct"], tol=0.05)
    if pba["pupil"] is not None:
        cmp_vec("pupil_center_xyz", worker.get("pupil_center_xyz", []), pba["pupil"]["center_xyz_front_apex"], tol=1e-4)
        cmp_float("pupil_center_height_pct", worker.get("pupil_center_height_pct", -1.0), pba["pupil"]["height_pct"], tol=0.05)

    # Reconcile comparison_vs_original
    w_cmp = worker.get("comparison_vs_original", {})
    cmp_exact("orig.triangles", w_cmp.get("original_triangles"), orig["triangles"])
    cmp_exact("orig.welded_shells", w_cmp.get("original_welded_shells"), orig["welded_1e5_shells"])
    cmp_exact("orig.uv_layers", w_cmp.get("original_uv_layers"), orig["uv_layers"])
    cmp_vec("orig.bbox_size_blender_xyz", w_cmp.get("original_bbox_size_blender_xyz", []), orig["dimensions_blender_xyz"], tol=1e-4)

    return {
        "discrepancy_count": len(discrepancies),
        "discrepancies": discrepancies,
        "reconciled_clean": len(discrepancies) == 0,
    }


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)

    # 1. check-sculpt.mjs
    proc = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(B4_GLB)],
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
    gltf, bin_chunk, file_bytes = load_glb_chunks(B4_GLB)
    nodes = gltf.get("nodes", [])
    root_node = nodes[0] if nodes else {}
    root_name = root_node.get("name")
    root_extras = root_node.get("extras", {})
    mesh_idx = root_node.get("mesh", 0)

    pos, nrm, uv0, tris, uv_counts = extract_mesh_primitives(gltf, bin_chunk, mesh_idx)
    raw_comps_edge = count_raw_connected_components_edge_adj(tris)
    raw_comps_vert = count_raw_connected_components_vert_adj(len(pos), tris)
    normals_audit = audit_raw_normals(pos, nrm, tris)
    images_audit = audit_embedded_images(gltf, bin_chunk)

    b_pos = gltf_to_blender_coords(pos)
    b_nrm = gltf_to_blender_coords(nrm)
    facing_audit = check_facing_neg_y(b_pos, b_nrm, tris)

    raw_info = {
        "glb_path": str(B4_GLB.relative_to(REPO_ROOT)),
        "glb_file_bytes": file_bytes,
        "glb_file_mb": round(file_bytes / (1024 * 1024), 3),
        "node_count": len(nodes),
        "root_node_name": root_name,
        "root_node_name_exact_match": root_name == "vitreel",
        "root_node_extras": root_extras,
        "extras_model_exact_match": root_extras.get("model") == "vitreel",
        "extras_expected_assemblies_exact_match": root_extras.get("expected_assemblies") == 8,
        "raw_triangles": int(len(tris)),
        "raw_vertices": int(len(pos)),
        "raw_connected_components": raw_comps_edge,
        "raw_connected_components_vert_adj": raw_comps_vert,
        "uv_layer_counts_per_prim": uv_counts,
        "material_count": len(gltf.get("materials", [])),
        "material_names": [m.get("name") for m in gltf.get("materials", [])],
        "materials_detail": gltf.get("materials", []),
        "normals": normals_audit,
        "images": images_audit,
        "bbox_min_blender_raw": [round(float(x), 6) for x in b_pos.min(axis=0)],
        "bbox_max_blender_raw": [round(float(x), 6) for x in b_pos.max(axis=0)],
        "facing_neg_y_audit": facing_audit,
    }

    # 3, 4, 5. Welded topology, assemblies, prism beam alignment, strict same-shell self-intersections
    topo_info = audit_welded_topology_and_assemblies(B4_GLB)

    # 6. Exact 2D Sutherland-Hodgman UV overlap audit
    uv_info = audit_uv_exact(uv0, tris)

    # 7. Live-pack original vitreel comparison
    orig_info = audit_live_pack_vitreel()

    # 8. Reconcile against worker metrics.json
    worker_metrics = json.loads(METRICS_JSON.read_text(encoding="utf-8"))
    recon_info = reconcile_metrics(worker_metrics, raw_info, topo_info, uv_info, orig_info)

    # Evaluate all hard technical gates
    s_int = topo_info["same_shell_self_intersection"]
    pba = topo_info["prism_beam_alignment"]
    iris_ok = (
        pba["iris"] is not None
        and pba["iris"]["z_error_vs_0683_m"] <= 0.0005
        and pba["iris"]["x_error_vs_0_m"] <= 0.0001
    )
    pupil_ok = (
        pba["pupil"] is not None
        and pba["pupil"]["z_error_vs_0683_m"] <= 0.0005
        and pba["pupil"]["x_error_vs_0_m"] <= 0.0001
    )
    coaxial_ok = (
        pba["almond_eye_frame"] is not None
        and pba["outer_rose_ring"] is not None
        and pba["almond_eye_frame"]["z_error_vs_0683_m"] <= 0.0005
        and pba["outer_rose_ring"]["z_error_vs_0683_m"] <= 0.0005
        and pba["almond_eye_frame"]["x_error_vs_0_m"] <= 0.0001
        and pba["outer_rose_ring"]["x_error_vs_0_m"] <= 0.0001
    )

    gates = {
        "check_sculpt_exit_0": check_sculpt_res["exit_code"] == 0,
        "root_node_name_vitreel": raw_info["root_node_name_exact_match"],
        "extras_model_vitreel": raw_info["extras_model_exact_match"],
        "extras_expected_assemblies_8": raw_info["extras_expected_assemblies_exact_match"],
        "iris_center_height_68_3_pct": iris_ok,
        "pupil_center_height_68_3_pct": pupil_ok,
        "coaxial_rose_eye_68_3_pct": coaxial_ok,
        "opposing_mean_vn_0": raw_info["normals"]["opposing_mean_vn"] == 0,
        "opposing_any_corner_0": raw_info["normals"]["opposing_any_corner"] == 0,
        "welded_nm_0": topo_info["welded_non_manifold_edges"] == 0,
        "welded_b_0": topo_info["welded_boundary_edges"] == 0,
        "welded_w_0": topo_info["welded_wire_edges"] == 0,
        "welded_degen_0": topo_info["welded_degenerate_faces"] == 0,
        "welded_loose_0": topo_info["welded_loose_verts"] == 0,
        "welded_inverted_0": topo_info["welded_inward_normal_shells"] == 0,
        "shell_contact_components_8": topo_info["shell_contact_components"] == 8,
        "main_assembly_internal_gap_0": topo_info["main_assembly_max_internal_gap_m"] == 0.0,
        "all_7_shards_single_shell_and_separated": (
            len(topo_info["assemblies"]) == 8
            and all(a["shell_count"] == 1 and a["float_gap_to_nearest_assembly_m"] > 0.005 for a in topo_info["assemblies"][1:])
        ),
        "same_shell_non_adj_0": s_int["same_shell_non_adj"] == 0,
        "same_shell_shared1v_0": s_int["same_shell_shared1v"] == 0,
        "same_shell_coplanar_0": s_int["same_shell_coplanar"] == 0,
        "uv_exact_overlap_0": uv_info["exact_uv_intersections"] == 0,
        "uv_oob_0": uv_info["out_of_bounds_uvs"] == 0,
        "uv_zero_area_0": uv_info["zero_area_uv_tris"] == 0,
        "origin_0_0_0": topo_info["origin_world"] == [0.0, 0.0, 0.0],
        "z_min_0": abs(topo_info["z_min_m"]) <= 1e-5,
        "max_extent_1": abs(topo_info["max_extent_m"] - 1.0) <= 1e-5,
        "facing_neg_y": facing_audit["facing_neg_y_verified"],
        "metrics_reconciled_0_discrepancies": recon_info["reconciled_clean"],
    }
    all_tech_pass = all(gates.values())

    report = {
        "asset": "vitreel_b4",
        "model": "vitreel",
        "gallery_id": 47,
        "department": "Prism Play",
        "study": "neon-batch-4",
        "technical_verdict": "PASS" if all_tech_pass else "FAIL",
        "gates": gates,
        "check_sculpt_mjs": check_sculpt_res,
        "raw_glb_audit": raw_info,
        "welded_topology_and_assemblies": topo_info,
        "uv_exact_audit": uv_info,
        "live_pack_original_comparison": orig_info,
        "worker_metrics_reconciliation": recon_info,
    }

    out_path = QA_DIR / "qa_report.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(f"=== Independent Vitreel Technical Audit: {'PASS' if all_tech_pass else 'FAIL'} ===")
    for k, v in gates.items():
        status = "PASS" if v else "FAIL"
        print(f"  [{status}] {k}")
    print(f"Prism Beam Alignment (target 68.3% / Z=0.6830±0.0005, X=0.0000):")
    print(f"  Iris:       {pba['iris']}")
    print(f"  Pupil:      {pba['pupil']}")
    print(f"  Eye Frame:  {pba['almond_eye_frame']}")
    print(f"  Rose Ring:  {pba['outer_rose_ring']}")
    print(f"Triangles: {raw_info['raw_triangles']} | Raw verts: {raw_info['raw_vertices']} | Welded verts: {topo_info['welded_1e5_vertices']} | Welded shells: {topo_info['welded_1e5_connected_shells']}")
    print(f"Assemblies: {topo_info['shell_contact_components']} | Main internal max gap: {topo_info['main_assembly_max_internal_gap_m']} m | Min inter-assembly float gap: {topo_info['min_inter_assembly_float_gap_m']} m")
    for a in topo_info["assemblies"]:
        print(f"  Asm {a['assembly_index']} ({a['role']}): shells={a['shell_count']}, tris={a['triangles']}, cent={a['centroid_xyz']}, gap_main={a['float_gap_to_main_m']}m, gap_nearest={a['float_gap_to_nearest_assembly_m']}m (asm {a['nearest_assembly_index']})")
    print(f"Same-shell self-int: non_adj={s_int['same_shell_non_adj']}, shared1v={s_int['same_shell_shared1v']}, coplanar={s_int['same_shell_coplanar']}")
    print(f"UV exact: overlaps={uv_info['exact_uv_intersections']} (tested {uv_info['candidate_aabb_pairs_tested']} pairs), oob={uv_info['out_of_bounds_uvs']}, zero_area={uv_info['zero_area_uv_tris']}")
    print(f"Reconciliation discrepancies: {recon_info['discrepancy_count']}")
    if recon_info["discrepancies"]:
        for d in recon_info["discrepancies"]:
            print("   DISCREPANCY:", d)
    print(f"Saved: {out_path}")


if __name__ == "__main__":
    main()

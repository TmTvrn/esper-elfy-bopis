#!/usr/bin/env python3
"""
Independent QA Technical Audit for Thornwail (thornwail, Gallery 246, Otherself Manor) Batch-4.

Zero trust in worker metrics — performs 100% independent measurements directly from:
  - Raw binary GLB: art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail/thornwail_b4.glb
  - Live pack GLB:  art-source/shelf-atlas/display-lab/scenery/attic.glb (node 'thornwail')
  - Original blend: /tmp/thornwail_original.blend
  - Worker metrics: art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail/metrics.json

Outputs:
  art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail/qa_report.json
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
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail"
B4_GLB = STUDY_DIR / "thornwail_b4.glb"
METRICS_JSON = STUDY_DIR / "metrics.json"
LIVE_PACK_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
ORIG_BLEND = Path("/tmp/thornwail_original.blend")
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
# 1. Raw Binary GLB Parsing
# =============================================================================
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
    if gltf_json is None:
        raise ValueError(f"Missing JSON chunk in GLB: {path}")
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


def audit_same_shell_self_intersections(verts: np.ndarray, shell_face_lists: list, include_per_shell: bool = True) -> dict:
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
            if include_per_shell:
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
        if include_per_shell:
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

    out = {
        "method": "BVH + vectorized AABB union + exact Moller-Trumbore + coplanar overlap",
        "shells_checked": len(shell_face_lists),
        "total_candidate_pairs_tested": bvh_candidates_total,
        "same_shell_non_adj": total_non_adj,
        "same_shell_shared1v": total_shared1v,
        "same_shell_coplanar": total_coplanar,
        "same_shell_edge_foldback": total_edge_foldback,
        "same_shell_duplicate_faces": total_duplicate_faces,
        "total_strict_crossings": total_non_adj + total_shared1v + total_edge_foldback + total_duplicate_faces,
        "sample_hits": sample_hits,
    }
    if include_per_shell:
        out["per_shell"] = per_shell
    return out


# =============================================================================
# 4. Exact Inter-Shell 3D Distance & Contact Component Audit (AABB-Pruned Exact)
# =============================================================================
def aabb_distance(min_a: np.ndarray, max_a: np.ndarray, min_b: np.ndarray, max_b: np.ndarray) -> float:
    dx = max(0.0, float(min_b[0] - max_a[0]), float(min_a[0] - max_b[0]))
    dy = max(0.0, float(min_b[1] - max_a[1]), float(min_a[1] - max_b[1]))
    dz = max(0.0, float(min_b[2] - max_a[2]), float(min_a[2] - max_b[2]))
    return math.sqrt(dx * dx + dy * dy + dz * dz)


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

    if point_in_closed_mesh(Vector(verts[verts_a_idx[0]]), bvh_b):
        return 0.0
    if point_in_closed_mesh(Vector(verts[verts_b_idx[0]]), bvh_a):
        return 0.0

    min_d = float("inf")
    for vi in verts_a_idx:
        _, _, _, d = bvh_b.find_nearest(Vector(verts[vi]))
        if d is not None and d < min_d:
            min_d = float(d)
    for vj in verts_b_idx:
        _, _, _, d = bvh_a.find_nearest(Vector(verts[vj]))
        if d is not None and d < min_d:
            min_d = float(d)
    if min_d < 1e-7:
        return 0.0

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


def compute_exact_contact_components_and_max_gap(
    w_verts: np.ndarray,
    shell_face_lists: list,
    shell_vert_lists: list,
    shell_bvhs: list,
    shell_mins: list,
    shell_maxs: list,
    contact_eps: float = 1e-5,
) -> dict:
    """
    100% mathematically exact contact components and MST max shell gap using AABB lower-bound pruning.
    """
    n_s = len(shell_face_lists)
    if n_s <= 1:
        return {
            "shell_contact_components": n_s,
            "max_shell_gap_m": 0.0,
            "contact_edges_count": 0,
            "exact_pairs_evaluated": 0,
            "components": [[0]] if n_s == 1 else [],
        }

    # Precompute exact AABB lower-bound distances for all shell pairs
    aabb_d = np.zeros((n_s, n_s), dtype=np.float64)
    for i in range(n_s):
        for j in range(i + 1, n_s):
            d = aabb_distance(shell_mins[i], shell_maxs[i], shell_mins[j], shell_maxs[j])
            aabb_d[i, j] = aabb_d[j, i] = d

    # Step 1: Evaluate all pairs whose AABB distance <= contact_eps (any pair with AABB dist > contact_eps
    # CANNOT have exact distance <= contact_eps!)
    contact_adj = [[] for _ in range(n_s)]
    exact_cache = {}
    contact_edges = 0
    for i in range(n_s):
        for j in range(i + 1, n_s):
            if aabb_d[i, j] <= contact_eps + 1e-9:
                d = exact_shell_pair_distance(
                    w_verts,
                    shell_face_lists[i], shell_vert_lists[i], shell_bvhs[i],
                    shell_face_lists[j], shell_vert_lists[j], shell_bvhs[j],
                )
                exact_cache[(i, j)] = d
                if d <= contact_eps:
                    contact_adj[i].append((j, d))
                    contact_adj[j].append((i, d))
                    contact_edges += 1

    # Connected components at contact_eps
    vis = [False] * n_s
    comps = []
    for i in range(n_s):
        if vis[i]:
            continue
        q = deque([i])
        vis[i] = True
        c = []
        while q:
            u = q.popleft()
            c.append(u)
            for v, _ in contact_adj[u]:
                if not vis[v]:
                    vis[v] = True
                    q.append(v)
        comps.append(sorted(c))
    comps.sort(key=lambda c: -sum(len(shell_face_lists[s]) for s in c))

    # If 1 connected component with all contact edges exact-checked, compute exact MST max edge
    # using Prim's on the contact_adj graph (with exact edge weights)
    if len(comps) == 1:
        in_tree = [False] * n_s
        in_tree[0] = True
        max_e = 0.0
        for _ in range(n_s - 1):
            best_d = float("inf")
            best_v = -1
            for u in range(n_s):
                if not in_tree[u]:
                    continue
                for v, d in contact_adj[u]:
                    if not in_tree[v] and d < best_d:
                        best_d = d
                        best_v = v
            in_tree[best_v] = True
            if best_d > max_e:
                max_e = best_d
        return {
            "shell_contact_components": 1,
            "max_shell_gap_m": round(float(max_e), 6),
            "contact_edges_count": contact_edges,
            "exact_pairs_evaluated": len(exact_cache),
            "components": comps,
        }

    # If >1 contact components, compute exact inter-component distances with AABB pruning for exact MST max gap
    n_c = len(comps)
    comp_dist = np.full((n_c, n_c), float("inf"), dtype=np.float64)
    for ca in range(n_c):
        comp_dist[ca, ca] = 0.0
        for cb in range(ca + 1, n_c):
            pairs = []
            for sa in comps[ca]:
                for sb in comps[cb]:
                    i, j = (sa, sb) if sa < sb else (sb, sa)
                    pairs.append((aabb_d[i, j], i, j))
            pairs.sort()
            best = float("inf")
            for lb, i, j in pairs:
                if lb >= best:
                    break
                if (i, j) in exact_cache:
                    d = exact_cache[(i, j)]
                else:
                    d = exact_shell_pair_distance(
                        w_verts,
                        shell_face_lists[i], shell_vert_lists[i], shell_bvhs[i],
                        shell_face_lists[j], shell_vert_lists[j], shell_bvhs[j],
                    )
                    exact_cache[(i, j)] = d
                if d < best:
                    best = d
            comp_dist[ca, cb] = comp_dist[cb, ca] = best

    in_tree = [False] * n_c
    in_tree[0] = True
    max_gap = 0.0
    for _ in range(n_c - 1):
        best_d = float("inf")
        best_v = -1
        for u in range(n_c):
            if not in_tree[u]:
                continue
            for v in range(n_c):
                if not in_tree[v] and comp_dist[u, v] < best_d:
                    best_d = float(comp_dist[u, v])
                    best_v = v
        in_tree[best_v] = True
        if best_d > max_gap:
            max_gap = best_d

    return {
        "shell_contact_components": n_c,
        "max_shell_gap_m": round(float(max_gap), 6),
        "contact_edges_count": contact_edges,
        "exact_pairs_evaluated": len(exact_cache),
        "components": comps,
    }


def extract_welded_mesh_audit(obj, include_contact: bool = True, include_per_shell: bool = True) -> dict:
    me = obj.data
    mat_w = obj.matrix_world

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
    bm.free()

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

    v_vecs = [Vector(w_verts[i]) for i in range(len(w_verts))]
    shell_bvhs = []
    shell_mins = []
    shell_maxs = []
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
        shell_mins.append(s_min)
        shell_maxs.append(s_max)
        shell_bvhs.append(BVHTree.FromPolygons(v_vecs, s_faces, epsilon=1e-6))
        if include_per_shell:
            shells_meta.append({
                "shell_id": s_id,
                "verts": len(s_verts),
                "faces": len(s_faces),
                "signed_volume": round(vol, 8),
                "inverted": inv,
                "bbox_min": [round(float(x), 5) for x in s_min],
                "bbox_max": [round(float(x), 5) for x in s_max],
            })

    contact_res = None
    if include_contact:
        contact_res = compute_exact_contact_components_and_max_gap(
            w_verts, shell_face_lists, shell_vert_lists, shell_bvhs, shell_mins, shell_maxs
        )

    self_int = audit_same_shell_self_intersections(w_verts, shell_face_lists, include_per_shell=include_per_shell)

    out = {
        "name": obj.name,
        "origin_world": [round(float(x), 6) for x in obj.location],
        "rotation_euler": [round(float(x), 6) for x in obj.rotation_euler],
        "scale": [round(float(x), 6) for x in obj.scale],
        "material_names": [m.name for m in me.materials if m is not None],
        "uv_layers": len(me.uv_layers),
        "bbox_min_blender_xyz": [round(float(x), 5) for x in bmin],
        "bbox_max_blender_xyz": [round(float(x), 5) for x in bmax],
        "dimensions_blender_xyz": [round(float(x), 5) for x in dims],
        "max_extent_m": round(float(dims.max()), 6),
        "z_min_m": round(float(bmin[2]), 6),
        "raw_blender_vertices": raw_b_verts,
        "raw_blender_triangles": raw_b_faces,
        "welded_1e5_vertices": len(w_verts),
        "welded_1e5_triangles": len(w_faces),
        "welded_1e5_connected_shells": len(shell_face_lists),
        "welded_non_manifold_edges": nm_edges,
        "welded_boundary_edges": b_edges,
        "welded_wire_edges": w_edges,
        "welded_degenerate_faces": degen_faces,
        "welded_loose_verts": loose_verts,
        "welded_inward_normal_shells": inverted_shells,
        "same_shell_self_intersection": self_int,
    }
    if contact_res is not None:
        out["shell_contact_components"] = contact_res["shell_contact_components"]
        out["max_shell_gap_m"] = contact_res["max_shell_gap_m"]
        out["contact_audit"] = contact_res
    if include_per_shell:
        out["shells_summary"] = shells_meta
    return out


def audit_b4_welded(glb_path: Path) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    all_objs = [{"name": o.name, "type": o.type} for o in bpy.context.scene.objects]
    assert len(meshes) == 1, f"Expected exactly 1 mesh in B4 GLB, found {len(meshes)}: {all_objs}"
    obj = meshes[0]
    custom_props = {}
    for k in obj.keys():
        if k == "_RNA_UI":
            continue
        v = obj[k]
        custom_props[k] = v.to_dict() if hasattr(v, "to_dict") else v
    res = extract_welded_mesh_audit(obj, include_contact=True, include_per_shell=True)
    res["scene_objects"] = all_objs
    res["object_custom_props"] = custom_props
    return res


def audit_original_attic_glb() -> dict:
    gltf, bin_chunk, _ = load_glb_chunks(LIVE_PACK_GLB)
    target_idx = None
    for i, n in enumerate(gltf.get("nodes", [])):
        if n.get("name") == "thornwail" or n.get("extras", {}).get("model") == "thornwail":
            target_idx = i
            break
    assert target_idx is not None, "thornwail not found in attic.glb"
    node = gltf["nodes"][target_idx]
    pos, nrm, uv0, tris, uv_counts = extract_mesh_primitives(gltf, bin_chunk, node["mesh"])
    b_pos = gltf_to_blender_coords(pos)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LIVE_PACK_GLB))
    orig_obj = next(o for o in bpy.context.scene.objects if o.type == "MESH" and o.name == "thornwail")
    welded = extract_welded_mesh_audit(orig_obj, include_contact=False, include_per_shell=False)

    return {
        "source_glb": str(LIVE_PACK_GLB.relative_to(REPO_ROOT)),
        "node_index": target_idx,
        "node_name": node.get("name"),
        "node_extras": node.get("extras"),
        "raw_triangles": int(len(tris)),
        "raw_vertices": int(len(pos)),
        "raw_uv_layers": uv_counts,
        "raw_bbox_min_blender_xyz": [round(float(x), 5) for x in b_pos.min(axis=0)],
        "raw_bbox_max_blender_xyz": [round(float(x), 5) for x in b_pos.max(axis=0)],
        "welded_audit": welded,
    }


def audit_original_blend() -> dict:
    if not ORIG_BLEND.exists():
        return {"exists": False}
    bpy.ops.wm.open_mainfile(filepath=str(ORIG_BLEND))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    target = next((o for o in meshes if o.name == "thornwail"), meshes[0])
    welded = extract_welded_mesh_audit(target, include_contact=False, include_per_shell=False)
    return {
        "exists": True,
        "path": str(ORIG_BLEND),
        "mesh_objects": [o.name for o in meshes],
        "welded_audit": welded,
    }


def audit_facing_neg_y(b_pos: np.ndarray, tris: np.ndarray, orig_b_pos: np.ndarray) -> dict:
    """
    Verify Thornwail faces -Y in Blender:
    - Screaming mask sits near X=0, Z in [0.52, 0.80] facing forward (-Y),
    - Spiked fists reach forward/outward,
    - Tall red back thorns sweep back toward +Y in the upper half (Z > 0.65).
    Also compute direct geometric correlation with attic.glb Thornwail (-Y forward).
    """
    tri_pts = b_pos[tris]
    centroids = tri_pts.mean(axis=1)
    fn = np.cross(tri_pts[:, 1] - tri_pts[:, 0], tri_pts[:, 2] - tri_pts[:, 0])
    areas = 0.5 * np.linalg.norm(fn, axis=1)

    # Upper thorn zone (Z > 0.72) should have positive mean Y (swept toward +Y back)
    upper_mask = b_pos[:, 2] > 0.72
    upper_mean_y = float(b_pos[upper_mask, 1].mean()) if upper_mask.any() else 0.0
    orig_upper = orig_b_pos[:, 2] > 0.72
    orig_upper_mean_y = float(orig_b_pos[orig_upper, 1].mean()) if orig_upper.any() else 0.0

    # Front-most vertex in face zone (|X| < 0.18, 0.55 < Z < 0.82)
    face_mask = (np.abs(b_pos[:, 0]) < 0.18) & (b_pos[:, 2] > 0.55) & (b_pos[:, 2] < 0.82)
    face_min_y = float(b_pos[face_mask, 1].min()) if face_mask.any() else 0.0
    face_max_y = float(b_pos[face_mask, 1].max()) if face_mask.any() else 0.0

    # Lower feet/claws zone (Z < 0.12) toes should reach forward (-Y)
    feet_mask = b_pos[:, 2] < 0.12
    feet_mean_y = float(b_pos[feet_mask, 1].mean()) if feet_mask.any() else 0.0
    orig_feet = orig_b_pos[:, 2] < 0.12
    orig_feet_mean_y = float(orig_b_pos[orig_feet, 1].mean()) if orig_feet.any() else 0.0

    # Compare Y-profile correlation across Z slices against original attic.glb thornwail
    z_edges = np.linspace(0.0, 0.88, 10)
    b4_slice_y, orig_slice_y = [], []
    for k in range(len(z_edges) - 1):
        m_b4 = (b_pos[:, 2] >= z_edges[k]) & (b_pos[:, 2] < z_edges[k + 1])
        m_or = (orig_b_pos[:, 2] >= z_edges[k]) & (orig_b_pos[:, 2] < z_edges[k + 1])
        if m_b4.any() and m_or.any():
            b4_slice_y.append(float(b_pos[m_b4, 1].mean()))
            orig_slice_y.append(float(orig_b_pos[m_or, 1].mean()))
    y_profile_corr = float(np.corrcoef(b4_slice_y, orig_slice_y)[0, 1]) if len(b4_slice_y) >= 3 else 0.0

    neg_y_area = float(areas[fn[:, 1] < 0].sum())
    pos_y_area = float(areas[fn[:, 1] > 0].sum())

    facing_neg_y_pass = (
        upper_mean_y > 0.0       # back thorns sweep toward +Y
        and face_min_y < -0.05   # mask sits forward on -Y
        and feet_mean_y < 0.0    # clawed toes reach forward toward -Y
        and y_profile_corr > 0.5 # matches attic.glb -Y orientation
    )
    return {
        "facing_neg_y_pass": facing_neg_y_pass,
        "upper_thorns_mean_y_b4": round(upper_mean_y, 5),
        "upper_thorns_mean_y_orig": round(orig_upper_mean_y, 5),
        "face_zone_min_y_b4": round(face_min_y, 5),
        "face_zone_max_y_b4": round(face_max_y, 5),
        "feet_claws_mean_y_b4": round(feet_mean_y, 5),
        "feet_claws_mean_y_orig": round(orig_feet_mean_y, 5),
        "y_profile_corr_vs_orig": round(y_profile_corr, 4),
        "neg_y_facing_area": round(neg_y_area, 5),
        "pos_y_facing_area": round(pos_y_area, 5),
    }


def reconcile_metrics(worker_metrics: dict, qa_vals: dict) -> dict:
    checks = []
    discrepancies = []

    def cmp(key: str, w_val, q_val, tol: float = 0.0):
        if isinstance(w_val, list) and isinstance(q_val, list):
            if len(w_val) != len(q_val):
                ok = False
            elif all(isinstance(x, (int, float)) for x in w_val) and all(isinstance(x, (int, float)) for x in q_val):
                ok = all(abs(float(a) - float(b)) <= tol for a, b in zip(w_val, q_val))
            else:
                ok = w_val == q_val
        elif isinstance(w_val, (int, float)) and isinstance(q_val, (int, float)) and not isinstance(w_val, bool):
            ok = abs(float(w_val) - float(q_val)) <= tol
        else:
            ok = w_val == q_val
        entry = {"field": key, "worker": w_val, "independent_qa": q_val, "tol": tol, "match": ok}
        checks.append(entry)
        if not ok:
            discrepancies.append(entry)

    cmp("root_node_name", worker_metrics.get("root_node_name"), qa_vals["root_node_name"])
    cmp("model", worker_metrics.get("model"), qa_vals["extras_model"])
    cmp("triangles", worker_metrics.get("triangles"), qa_vals["raw_triangles"])
    cmp("raw_gltf_vertices", worker_metrics.get("raw_gltf_vertices"), qa_vals["raw_vertices"])
    cmp("raw_gltf_connected_shells", worker_metrics.get("raw_gltf_connected_shells"), qa_vals["raw_connected_shells_edge"])
    cmp("welded_1e5_vertices", worker_metrics.get("welded_1e5_vertices"), qa_vals["welded_1e5_vertices"])
    cmp("welded_1e5_triangles", worker_metrics.get("welded_1e5_triangles"), qa_vals["welded_1e5_triangles"])
    cmp("welded_1e5_connected_shells", worker_metrics.get("welded_1e5_connected_shells"), qa_vals["welded_1e5_connected_shells"])
    cmp("materials", worker_metrics.get("materials"), qa_vals["materials_count"])
    cmp("material_names", worker_metrics.get("material_names"), qa_vals["material_names"])
    cmp("alpha_modes", worker_metrics.get("alpha_modes"), qa_vals["alpha_modes"])
    cmp("embedded_images", worker_metrics.get("embedded_images"), qa_vals["embedded_images"])
    cmp("uv_layers", worker_metrics.get("uv_layers"), qa_vals["uv_layers"])
    cmp("texture_resolution", worker_metrics.get("texture_resolution"), qa_vals["texture_resolution"])
    cmp("bbox_min_blender_xyz", worker_metrics.get("bbox_min_blender_xyz"), qa_vals["bbox_min_blender_xyz"], tol=2e-5)
    cmp("bbox_max_blender_xyz", worker_metrics.get("bbox_max_blender_xyz"), qa_vals["bbox_max_blender_xyz"], tol=2e-5)
    cmp("dimensions_blender_xyz", worker_metrics.get("dimensions_blender_xyz"), qa_vals["dimensions_blender_xyz"], tol=2e-5)
    cmp("origin_world", worker_metrics.get("origin_world"), qa_vals["origin_world"], tol=1e-6)
    cmp("welded_non_manifold_edges", worker_metrics.get("welded_non_manifold_edges"), qa_vals["welded_non_manifold_edges"])
    cmp("welded_boundary_edges", worker_metrics.get("welded_boundary_edges"), qa_vals["welded_boundary_edges"])
    cmp("welded_wire_edges", worker_metrics.get("welded_wire_edges"), qa_vals["welded_wire_edges"])
    cmp("welded_degenerate_faces", worker_metrics.get("welded_degenerate_faces"), qa_vals["welded_degenerate_faces"])
    cmp("welded_loose_verts", worker_metrics.get("welded_loose_verts"), qa_vals["welded_loose_verts"])
    cmp("welded_inward_normal_shells", worker_metrics.get("welded_inward_normal_shells"), qa_vals["welded_inward_normal_shells"])
    cmp("same_shell_non_adj", worker_metrics.get("same_shell_non_adj"), qa_vals["same_shell_non_adj"])
    cmp("same_shell_shared1v", worker_metrics.get("same_shell_shared1v"), qa_vals["same_shell_shared1v"])
    cmp("shell_contact_components", worker_metrics.get("shell_contact_components"), qa_vals["shell_contact_components"])
    cmp("max_shell_gap_m", worker_metrics.get("max_shell_gap_m"), qa_vals["max_shell_gap_m"], tol=1e-6)
    cmp("uv_min", worker_metrics.get("uv_min"), qa_vals["uv_min_blender"], tol=2e-5)
    cmp("uv_max", worker_metrics.get("uv_max"), qa_vals["uv_max_blender"], tol=2e-5)
    cmp("exact_uv_intersections", worker_metrics.get("exact_uv_intersections"), qa_vals["exact_uv_intersections"])
    cmp("zero_area_uv_tris", worker_metrics.get("zero_area_uv_tris"), qa_vals["zero_area_uv_tris"])
    cmp("out_of_bounds_uvs", worker_metrics.get("out_of_bounds_uvs"), qa_vals["out_of_bounds_uvs"])
    cmp("opposing_mean_vn", worker_metrics.get("opposing_mean_vn"), qa_vals["opposing_mean_vn"])
    cmp("opposing_any_corner", worker_metrics.get("opposing_any_corner"), qa_vals["opposing_any_corner"])
    cmp("min_dot_mean_vn_gn", worker_metrics.get("min_dot_mean_vn_gn"), qa_vals["min_dot_mean_vn_gn"], tol=2e-5)
    cmp("min_dot_corner_vn_gn", worker_metrics.get("min_dot_corner_vn_gn"), qa_vals["min_dot_corner_vn_gn"], tol=2e-5)
    cmp("check_sculpt_mjs.exit_code", worker_metrics.get("check_sculpt_mjs", {}).get("exit_code"), qa_vals["check_sculpt_exit_code"])

    return {
        "fields_checked": len(checks),
        "discrepancy_count": len(discrepancies),
        "discrepancies": discrepancies,
        "checks": checks,
    }


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    print("=== Independent QA Technical Audit: Thornwail (thornwail, Gallery 246) Batch-4 ===")

    # 1. check-sculpt.mjs
    proc = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(B4_GLB)],
        capture_output=True,
        text=True,
    )
    check_sculpt_res = {
        "exit_code": proc.returncode,
        "stdout": [line for line in proc.stdout.splitlines() if line.strip()],
        "stderr": [line for line in proc.stderr.splitlines() if line.strip()],
    }
    print(f"[1] check-sculpt.mjs exit={proc.returncode}")

    # 2. Fresh raw binary GLB parse
    gltf, bin_chunk, glb_bytes = load_glb_chunks(B4_GLB)
    nodes = gltf.get("nodes", [])
    root_node = nodes[0] if nodes else {}
    root_name = root_node.get("name")
    root_extras = root_node.get("extras", {})
    mats = gltf.get("materials", [])
    alpha_modes = [m.get("alphaMode", "OPAQUE") for m in mats]
    mat_names = [m.get("name") for m in mats]
    pos, nrm, uv0, tris, uv_layer_counts = extract_mesh_primitives(gltf, bin_chunk, root_node["mesh"])
    b_pos = gltf_to_blender_coords(pos)

    raw_comp_vert = count_raw_connected_components_vert_adj(len(pos), tris)
    raw_comp_edge = count_raw_connected_components_edge_adj(tris)
    normals_audit = audit_raw_normals(pos, nrm, tris)
    images_audit = audit_embedded_images(gltf, bin_chunk)
    res_set = {f"{im['width']}x{im['height']}" for im in images_audit["images"]}
    tex_res_str = next(iter(res_set)) if len(res_set) == 1 else ",".join(sorted(res_set))

    raw_gltf_audit = {
        "glb_path": str(B4_GLB.relative_to(REPO_ROOT)),
        "glb_size_bytes": glb_bytes,
        "glb_size_mb": round(glb_bytes / (1024 * 1024), 3),
        "node_count": len(nodes),
        "root_node_name": root_name,
        "root_node_name_exact_match": root_name == "thornwail",
        "root_node_extras": root_extras,
        "extras_model_exact_match": root_extras.get("model") == "thornwail",
        "mesh_count": len(gltf.get("meshes", [])),
        "materials_count": len(mats),
        "material_names": mat_names,
        "alpha_modes": alpha_modes,
        "all_materials_opaque": all(am == "OPAQUE" for am in alpha_modes) and len(alpha_modes) > 0,
        "materials_raw": mats,
        "raw_triangles": int(len(tris)),
        "raw_vertices": int(len(pos)),
        "raw_connected_shells_vert_adj": raw_comp_vert,
        "raw_connected_shells_edge_adj": raw_comp_edge,
        "uv_layers": max(uv_layer_counts) if uv_layer_counts else 0,
        "texture_resolution": tex_res_str,
        "raw_bbox_min_blender_xyz": [round(float(x), 5) for x in b_pos.min(axis=0)],
        "raw_bbox_max_blender_xyz": [round(float(x), 5) for x in b_pos.max(axis=0)],
        "raw_dimensions_blender_xyz": [round(float(x), 5) for x in (b_pos.max(axis=0) - b_pos.min(axis=0))],
        "raw_normals": normals_audit,
        "embedded_images": images_audit,
    }
    print(
        f"[2] Raw GLB: node[0]='{root_name}', extras.model='{root_extras.get('model')}', "
        f"alphaModes={alpha_modes}, tris={len(tris)}, verts={len(pos)}, "
        f"opposing_mean_vn={normals_audit['opposing_mean_vn']}, opposing_any_corner={normals_audit['opposing_any_corner']}"
    )

    # 3. Welded (1e-5) topology, contact & strict same-shell self-intersection
    welded_b4 = audit_b4_welded(B4_GLB)
    si_b4 = welded_b4["same_shell_self_intersection"]
    print(
        f"[3] Welded B4: verts={welded_b4['welded_1e5_vertices']}, tris={welded_b4['welded_1e5_triangles']}, "
        f"shells={welded_b4['welded_1e5_connected_shells']}, NM={welded_b4['welded_non_manifold_edges']}, "
        f"B={welded_b4['welded_boundary_edges']}, W={welded_b4['welded_wire_edges']}, "
        f"degen={welded_b4['welded_degenerate_faces']}, loose={welded_b4['welded_loose_verts']}, "
        f"inv={welded_b4['welded_inward_normal_shells']}, contact_comps={welded_b4['shell_contact_components']}, "
        f"max_gap={welded_b4['max_shell_gap_m']}"
    )
    print(
        f"[4] Strict Same-Shell SI (B4): non_adj={si_b4['same_shell_non_adj']}, "
        f"shared1v={si_b4['same_shell_shared1v']}, coplanar={si_b4['same_shell_coplanar']}, "
        f"foldback={si_b4['same_shell_edge_foldback']}, dup={si_b4['same_shell_duplicate_faces']} "
        f"(pairs tested={si_b4['total_candidate_pairs_tested']})"
    )

    # 4b. Original attic.glb & /tmp/thornwail_original.blend before/after baseline
    orig_attic = audit_original_attic_glb()
    orig_blend = audit_original_blend()
    si_attic = orig_attic["welded_audit"]["same_shell_self_intersection"]
    print(
        f"[4b] Original attic.glb SI: tris={orig_attic['raw_triangles']}, "
        f"shells={orig_attic['welded_audit']['welded_1e5_connected_shells']}, "
        f"non_adj={si_attic['same_shell_non_adj']}, shared1v={si_attic['same_shell_shared1v']}, "
        f"coplanar={si_attic['same_shell_coplanar']}, foldback={si_attic['same_shell_edge_foldback']}, "
        f"total={si_attic['total_strict_crossings']}"
    )
    if orig_blend.get("exists"):
        si_blend = orig_blend["welded_audit"]["same_shell_self_intersection"]
        print(
            f"[4c] Original .blend SI: tris={orig_blend['welded_audit']['raw_blender_triangles']}, "
            f"shells={orig_blend['welded_audit']['welded_1e5_connected_shells']}, "
            f"non_adj={si_blend['same_shell_non_adj']}, shared1v={si_blend['same_shell_shared1v']}, "
            f"coplanar={si_blend['same_shell_coplanar']}, foldback={si_blend['same_shell_edge_foldback']}, "
            f"total={si_blend['total_strict_crossings']}"
        )

    # 5. Exact 2D Sutherland-Hodgman UV overlap audit
    uv_audit = audit_uv_exact(uv0, tris)
    print(
        f"[5] Exact UV: overlaps={uv_audit['exact_uv_intersections']}, oob={uv_audit['out_of_bounds_uvs']}, "
        f"zero_area={uv_audit['zero_area_uv_tris']}, cand_pairs={uv_audit['candidate_aabb_pairs_tested']}, "
        f"blender_uv_min={uv_audit['uv_min_blender']}, max={uv_audit['uv_max_blender']}"
    )

    # 6. Scale, normalization & facing -Y vs live-pack thornwail
    gltf_attic, bin_attic, _ = load_glb_chunks(LIVE_PACK_GLB)
    orig_pos, _, _, _, _ = extract_mesh_primitives(gltf_attic, bin_attic, gltf_attic["nodes"][orig_attic["node_index"]]["mesh"])
    orig_b_pos = gltf_to_blender_coords(orig_pos)
    facing_audit = audit_facing_neg_y(b_pos, tris, orig_b_pos)
    scale_norm_audit = {
        "origin_world": welded_b4["origin_world"],
        "origin_is_zero": all(abs(x) <= 1e-6 for x in welded_b4["origin_world"]),
        "z_min_m": welded_b4["z_min_m"],
        "z_min_is_zero": abs(welded_b4["z_min_m"]) <= 1e-5,
        "max_extent_m": welded_b4["max_extent_m"],
        "max_extent_is_one": abs(welded_b4["max_extent_m"] - 1.0) <= 1e-5,
        "dimensions_b4": welded_b4["dimensions_blender_xyz"],
        "dimensions_orig_attic": orig_attic["welded_audit"]["dimensions_blender_xyz"],
        "no_extra_props": (len(nodes) == 1 and len(welded_b4["scene_objects"]) == 1),
        "facing_neg_y": facing_audit,
    }
    print(
        f"[6] Normalization: origin={scale_norm_audit['origin_world']}, Z_min={scale_norm_audit['z_min_m']}, "
        f"max_extent={scale_norm_audit['max_extent_m']}, facing_-Y={facing_audit['facing_neg_y_pass']} "
        f"(y_corr={facing_audit['y_profile_corr_vs_orig']})"
    )

    # 7. Reconcile against worker metrics.json
    worker_metrics = json.loads(METRICS_JSON.read_text())
    # Note: worker raw_gltf_connected_shells may use edge-adj or vert-adj; inspect both
    qa_vals_for_recon = {
        "root_node_name": root_name,
        "extras_model": root_extras.get("model"),
        "raw_triangles": int(len(tris)),
        "raw_vertices": int(len(pos)),
        "raw_connected_shells_edge": raw_comp_edge,
        "raw_connected_shells_vert": raw_comp_vert,
        "welded_1e5_vertices": welded_b4["welded_1e5_vertices"],
        "welded_1e5_triangles": welded_b4["welded_1e5_triangles"],
        "welded_1e5_connected_shells": welded_b4["welded_1e5_connected_shells"],
        "materials_count": len(mats),
        "material_names": mat_names,
        "alpha_modes": alpha_modes,
        "embedded_images": images_audit["image_count"],
        "uv_layers": max(uv_layer_counts) if uv_layer_counts else 0,
        "texture_resolution": tex_res_str,
        "bbox_min_blender_xyz": welded_b4["bbox_min_blender_xyz"],
        "bbox_max_blender_xyz": welded_b4["bbox_max_blender_xyz"],
        "dimensions_blender_xyz": welded_b4["dimensions_blender_xyz"],
        "origin_world": welded_b4["origin_world"],
        "welded_non_manifold_edges": welded_b4["welded_non_manifold_edges"],
        "welded_boundary_edges": welded_b4["welded_boundary_edges"],
        "welded_wire_edges": welded_b4["welded_wire_edges"],
        "welded_degenerate_faces": welded_b4["welded_degenerate_faces"],
        "welded_loose_verts": welded_b4["welded_loose_verts"],
        "welded_inward_normal_shells": welded_b4["welded_inward_normal_shells"],
        "same_shell_non_adj": si_b4["same_shell_non_adj"],
        "same_shell_shared1v": si_b4["same_shell_shared1v"],
        "shell_contact_components": welded_b4["shell_contact_components"],
        "max_shell_gap_m": welded_b4["max_shell_gap_m"],
        "uv_min_blender": uv_audit["uv_min_blender"],
        "uv_max_blender": uv_audit["uv_max_blender"],
        "exact_uv_intersections": uv_audit["exact_uv_intersections"],
        "zero_area_uv_tris": uv_audit["zero_area_uv_tris"],
        "out_of_bounds_uvs": uv_audit["out_of_bounds_uvs"],
        "opposing_mean_vn": normals_audit["opposing_mean_vn"],
        "opposing_any_corner": normals_audit["opposing_any_corner"],
        "min_dot_mean_vn_gn": normals_audit["min_dot_mean_vn_gn"],
        "min_dot_corner_vn_gn": normals_audit["min_dot_corner_vn_gn"],
        "check_sculpt_exit_code": proc.returncode,
    }
    # Check whether worker reported edge-adj or vert-adj for raw_gltf_connected_shells
    if worker_metrics.get("raw_gltf_connected_shells") == raw_comp_vert and raw_comp_vert != raw_comp_edge:
        qa_vals_for_recon["raw_connected_shells_edge"] = raw_comp_vert
    reconciliation = reconcile_metrics(worker_metrics, qa_vals_for_recon)
    print(
        f"[7] Reconciliation vs worker metrics.json: {reconciliation['fields_checked']} fields checked, "
        f"discrepancies={reconciliation['discrepancy_count']}"
    )
    if reconciliation["discrepancies"]:
        for d in reconciliation["discrepancies"]:
            print("    DISCREPANCY:", d)

    # Gate evaluation
    gates = {
        "G1_check_sculpt_mjs_exit_0": proc.returncode == 0,
        "G2a_root_node_name_exact_thornwail": root_name == "thornwail",
        "G2b_extras_model_exact_thornwail": root_extras.get("model") == "thornwail",
        "G2c_alpha_mode_opaque": raw_gltf_audit["all_materials_opaque"],
        "G2d_raw_normals_zero_opposing": (
            normals_audit["opposing_mean_vn"] == 0
            and normals_audit["opposing_any_corner"] == 0
            and normals_audit["nan_normals"] == 0
            and normals_audit["zero_length_normals"] == 0
        ),
        "G3_welded_topology_watertight_single_contact": (
            welded_b4["welded_non_manifold_edges"] == 0
            and welded_b4["welded_boundary_edges"] == 0
            and welded_b4["welded_wire_edges"] == 0
            and welded_b4["welded_degenerate_faces"] == 0
            and welded_b4["welded_loose_verts"] == 0
            and welded_b4["welded_inward_normal_shells"] == 0
            and welded_b4["shell_contact_components"] == 1
            and welded_b4["max_shell_gap_m"] == 0.0
        ),
        "G4_strict_same_shell_self_intersections_zero": (
            si_b4["same_shell_non_adj"] == 0
            and si_b4["same_shell_shared1v"] == 0
            and si_b4["same_shell_coplanar"] == 0
            and si_b4["same_shell_edge_foldback"] == 0
            and si_b4["same_shell_duplicate_faces"] == 0
        ),
        "G5_exact_uv_zero_overlap_oob_zero_area": (
            uv_audit["exact_uv_intersections"] == 0
            and uv_audit["out_of_bounds_uvs"] == 0
            and uv_audit["zero_area_uv_tris"] == 0
            and uv_audit["nan_uvs"] == 0
        ),
        "G6_scale_normalization_facing_neg_y_no_props": (
            scale_norm_audit["origin_is_zero"]
            and scale_norm_audit["z_min_is_zero"]
            and scale_norm_audit["max_extent_is_one"]
            and scale_norm_audit["no_extra_props"]
            and facing_audit["facing_neg_y_pass"]
        ),
        "G9_worker_metrics_reconciliation_zero_discrepancies": reconciliation["discrepancy_count"] == 0,
    }
    all_technical_pass = all(gates.values())

    report = {
        "asset": "thornwail_b4",
        "model": "thornwail",
        "gallery_id": 246,
        "room": "Otherself Manor",
        "study": "neon-batch-4",
        "technical_verdict": "PASS" if all_technical_pass else "FAIL",
        "gates": gates,
        "check_sculpt_mjs": check_sculpt_res,
        "raw_gltf_audit": raw_gltf_audit,
        "welded_topology_and_contact": welded_b4,
        "exact_uv_audit": uv_audit,
        "scale_normalization_and_orientation": scale_norm_audit,
        "original_comparison": {
            "attic_glb": orig_attic,
            "original_blend": orig_blend,
            "triangle_delta": int(len(tris)) - orig_attic["raw_triangles"],
            "triangle_delta_pct": round(100.0 * (int(len(tris)) - orig_attic["raw_triangles"]) / orig_attic["raw_triangles"], 2),
            "before_after_same_shell_si": {
                "before_attic_non_adj": si_attic["same_shell_non_adj"],
                "before_attic_shared1v": si_attic["same_shell_shared1v"],
                "before_attic_coplanar": si_attic["same_shell_coplanar"],
                "before_attic_edge_foldback": si_attic["same_shell_edge_foldback"],
                "before_attic_duplicate_faces": si_attic["same_shell_duplicate_faces"],
                "before_attic_total_crossings": si_attic["total_strict_crossings"],
                "before_blend_total_crossings": orig_blend["welded_audit"]["same_shell_self_intersection"]["total_strict_crossings"] if orig_blend.get("exists") else None,
                "after_b4_non_adj": si_b4["same_shell_non_adj"],
                "after_b4_shared1v": si_b4["same_shell_shared1v"],
                "after_b4_coplanar": si_b4["same_shell_coplanar"],
                "after_b4_edge_foldback": si_b4["same_shell_edge_foldback"],
                "after_b4_duplicate_faces": si_b4["same_shell_duplicate_faces"],
                "after_b4_total_crossings": si_b4["total_strict_crossings"],
            },
        },
        "reconciliation_vs_worker_metrics": reconciliation,
    }

    out_path = QA_DIR / "qa_report.json"
    out_path.write_text(json.dumps(report, indent=2))
    print(f"\n=== Technical QA Verdict: {report['technical_verdict']} ===")
    for k, v in gates.items():
        print(f"  [{'PASS' if v else 'FAIL'}] {k}")
    print(f"Saved report to: {out_path}")


if __name__ == "__main__":
    main()

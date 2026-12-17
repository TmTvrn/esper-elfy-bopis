#!/usr/bin/env python3
"""
Independent QA Technical Audit for Lodecone (cone_tusker) Batch-3 v2.

Zero trust in worker metrics. Performs 100% independent measurements directly from:
  - Raw binary GLB: art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2/cone_tusker_b3_v2.glb
  - Live pack GLB:  art-source/shelf-atlas/display-lab/scenery/station.glb (node/mesh cone_tusker)
  - Worker metrics: art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2/metrics.json

Writes strictly inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2/qa_report.json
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
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2"
V2_GLB = STUDY_DIR / "cone_tusker_b3_v2.glb"
METRICS_JSON = STUDY_DIR / "metrics.json"
LIVE_PACK_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"


# =============================================================================
# 1. Fresh Raw Binary GLB Parsing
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
        raise ValueError(f"Not a valid GLB v2 file: {path}")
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
    all_pos = []
    all_nrm = []
    all_uv0 = []
    all_tris = []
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


def count_raw_connected_components(n_verts: int, tris: np.ndarray) -> int:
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


def gltf_to_blender_coords(pts: np.ndarray) -> np.ndarray:
    """glTF (X right, Y up, Z forward) -> Blender (X right, Y=-Z, Z=Y)."""
    out = np.empty_like(pts)
    out[:, 0] = pts[:, 0]
    out[:, 1] = -pts[:, 2]
    out[:, 2] = pts[:, 1]
    return out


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

    return {
        "method": "Sutherland-Hodgman exact 2D polygon clipping (area > 1e-10)",
        "triangles_checked": int(n),
        "candidate_aabb_pairs_tested": int(cand_pairs),
        "exact_uv_intersections": len(overlaps),
        "max_overlap_area": float(max_ov_area),
        "zero_area_uv_tris": zero_area_uv_tris,
        "min_uv_tri_area": float(areas.min()) if len(areas) else 0.0,
        "total_uv_area_coverage": float(areas.sum()),
        "out_of_bounds_uvs": oob_uvs,
        "nan_uvs": nan_uvs,
        "sample_overlaps": overlaps[:10],
    }


# =============================================================================
# 3. Exact Moller-Trumbore + Direct Coplanar Triangle-Triangle Intersection
# =============================================================================
def seg_tri_intersect_mt(p0: np.ndarray, p1: np.ndarray, v0: np.ndarray, v1: np.ndarray, v2: np.ndarray, eps: float = 1e-9):
    """
    Scale-invariant exact Moller-Trumbore segment-triangle intersection.
    Returns (hit: bool, t: float, u: float, v: float, coplanar: bool).
    """
    d = p1 - p0
    e1 = v1 - v0
    e2 = v2 - v0
    n = np.cross(e1, e2)
    n_len = float(np.linalg.norm(n))
    d_len = float(np.linalg.norm(d))
    if n_len < 1e-14 or d_len < 1e-14:
        return False, 0.0, 0.0, 0.0, False

    h = np.cross(d, e2)
    det = float(np.dot(e1, h))
    # Scale-invariant parallelism threshold
    if abs(det) < 1e-11 * n_len * d_len:
        dist0 = abs(float(np.dot(p0 - v0, n))) / n_len
        dist1 = abs(float(np.dot(p1 - v0, n))) / n_len
        if dist0 < 1e-6 and dist1 < 1e-6:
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


def coplanar_tris_overlap_3d(a0, a1, a2, b0, b1, b2, plane_eps: float = 1e-6, area_eps: float = 1e-10) -> bool:
    """Check if two 3D triangles are coplanar within plane_eps and overlap with 2D area > area_eps."""
    na = np.cross(a1 - a0, a2 - a0)
    na_len = float(np.linalg.norm(na))
    nb = np.cross(b1 - b0, b2 - b0)
    nb_len = float(np.linalg.norm(nb))
    if na_len < 1e-14 or nb_len < 1e-14:
        return False
    na_u = na / na_len
    nb_u = nb / nb_len
    for pt in (b0, b1, b2):
        if abs(float(np.dot(pt - a0, na_u))) > plane_eps:
            return False
    for pt in (a0, a1, a2):
        if abs(float(np.dot(pt - b0, nb_u))) > plane_eps:
            return False
    drop = int(np.argmax(np.abs(na_u)))
    keep = [k for k in (0, 1, 2) if k != drop]
    t1 = [(float(a0[keep[0]]), float(a0[keep[1]])), (float(a1[keep[0]]), float(a1[keep[1]])), (float(a2[keep[0]]), float(a2[keep[1]]))]
    t2 = [(float(b0[keep[0]]), float(b0[keep[1]])), (float(b1[keep[0]]), float(b1[keep[1]])), (float(b2[keep[0]]), float(b2[keep[1]]))]
    return tri_overlap_area_2d(t1, t2) > area_eps


def tri_tri_intersect_non_adj(a0, a1, a2, b0, b1, b2, eps: float = 1e-9) -> bool:
    for p0, p1 in ((a0, a1), (a1, a2), (a2, a0)):
        hit, _, _, _, _ = seg_tri_intersect_mt(p0, p1, b0, b1, b2, eps=eps)
        if hit:
            return True
    for p0, p1 in ((b0, b1), (b1, b2), (b2, b0)):
        hit, _, _, _, _ = seg_tri_intersect_mt(p0, p1, a0, a1, a2, eps=eps)
        if hit:
            return True
    # Always run direct coplanar overlap check as fallback
    if coplanar_tris_overlap_3d(a0, a1, a2, b0, b1, b2):
        return True
    return False


def tri_tri_intersect_shared1v(verts: np.ndarray, t_i: tuple, t_j: tuple, shared_v: int, eps: float = 1e-9) -> bool:
    """
    Exact intersection test for two triangles sharing exactly 1 vertex:
      - Opposite edge of t_i through t_j
      - Opposite edge of t_j through t_i
      - Direct coplanar overlap check
    """
    opp_i = [v for v in t_i if v != shared_v]
    opp_j = [v for v in t_j if v != shared_v]
    ai0, ai1, ai2 = verts[t_i[0]], verts[t_i[1]], verts[t_i[2]]
    bj0, bj1, bj2 = verts[t_j[0]], verts[t_j[1]], verts[t_j[2]]

    hit1, _, _, _, _ = seg_tri_intersect_mt(verts[opp_i[0]], verts[opp_i[1]], bj0, bj1, bj2, eps=eps)
    if hit1:
        return True
    hit2, _, _, _, _ = seg_tri_intersect_mt(verts[opp_j[0]], verts[opp_j[1]], ai0, ai1, ai2, eps=eps)
    if hit2:
        return True
    if coplanar_tris_overlap_3d(ai0, ai1, ai2, bj0, bj1, bj2):
        return True
    return False


def audit_same_shell_self_intersections(verts: np.ndarray, shell_face_lists: list) -> dict:
    """
    STRICT Same-Shell Self-Intersection Gate across ALL shells:
      - BVH overlap (epsilon=1e-6) UNION vectorized AABB overlap cross-check
      - Non-adjacent (0 shared verts): exact Moller-Trumbore + coplanar
      - Single-shared-vertex (1 shared vert): opposite-edge-through-face + coplanar
      - Edge-adjacent (2 shared verts): coplanar foldback check
      - Duplicate (3 shared verts): duplicate face check
    """
    total_non_adj = 0
    total_shared1v = 0
    total_edge_foldback = 0
    total_duplicate_faces = 0
    candidates_total = 0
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
                (fmin[fi + 1 :, 0] <= fmax[fi, 0]) & (fmax[fi + 1 :, 0] >= fmin[fi, 0]) &
                (fmin[fi + 1 :, 1] <= fmax[fi, 1]) & (fmax[fi + 1 :, 1] >= fmin[fi, 1]) &
                (fmin[fi + 1 :, 2] <= fmax[fi, 2]) & (fmax[fi + 1 :, 2] >= fmin[fi, 2])
            )
            js = np.nonzero(mask)[0] + (fi + 1)
            for fj in js:
                aabb_pairs.add((fi, int(fj)))

        all_pairs = bvh_pairs | aabb_pairs
        candidates_total += len(all_pairs)

        s_non_adj = 0
        s_shared1v = 0
        s_fold = 0
        s_dup = 0

        for fi, fj in all_pairs:
            ti = faces[fi]
            tj = faces[fj]
            shared = set(ti) & set(tj)
            ns = len(shared)
            if ns == 3:
                s_dup += 1
                if len(sample_hits) < 10:
                    sample_hits.append({"shell_id": s_id, "type": "duplicate", "fi": fi, "fj": fj})
            elif ns == 2:
                if coplanar_tris_overlap_3d(
                    verts[ti[0]], verts[ti[1]], verts[ti[2]],
                    verts[tj[0]], verts[tj[1]], verts[tj[2]],
                    plane_eps=1e-6,
                    area_eps=1e-9,
                ):
                    s_fold += 1
                    if len(sample_hits) < 10:
                        sample_hits.append({"shell_id": s_id, "type": "edge_foldback", "fi": fi, "fj": fj})
            elif ns == 1:
                sv = next(iter(shared))
                if tri_tri_intersect_shared1v(verts, ti, tj, sv, eps=1e-9):
                    s_shared1v += 1
                    if len(sample_hits) < 10:
                        sample_hits.append({"shell_id": s_id, "type": "shared1v", "fi": fi, "fj": fj, "shared_v": sv})
            else:
                if tri_tri_intersect_non_adj(
                    verts[ti[0]], verts[ti[1]], verts[ti[2]],
                    verts[tj[0]], verts[tj[1]], verts[tj[2]],
                    eps=1e-9,
                ):
                    s_non_adj += 1
                    if len(sample_hits) < 10:
                        sample_hits.append({"shell_id": s_id, "type": "non_adj", "fi": fi, "fj": fj})

        total_non_adj += s_non_adj
        total_shared1v += s_shared1v
        total_edge_foldback += s_fold
        total_duplicate_faces += s_dup
        per_shell.append({
            "shell_id": s_id,
            "faces": n_f,
            "candidate_pairs_tested": len(all_pairs),
            "non_adj_hits": s_non_adj,
            "shared1v_hits": s_shared1v,
            "edge_foldback_hits": s_fold,
            "duplicate_face_hits": s_dup,
        })

    return {
        "method": "BVH + vectorized AABB cross-check + scale-invariant Moller-Trumbore + direct coplanar overlap",
        "shells_checked": len(shell_face_lists),
        "total_candidate_pairs_tested": candidates_total,
        "same_shell_non_adj": total_non_adj,
        "same_shell_shared1v": total_shared1v,
        "same_shell_edge_foldback": total_edge_foldback,
        "same_shell_duplicate_faces": total_duplicate_faces,
        "per_shell": per_shell,
        "sample_hits": sample_hits,
    }


# =============================================================================
# 4. Exact Inter-Shell Distance & Contact Component Audit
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
    overlaps = bvh_a.overlap(bvh_b)
    for fi, fj in overlaps:
        ti = faces_a[fi]
        tj = faces_b[fj]
        if tri_tri_intersect_non_adj(
            verts[ti[0]], verts[ti[1]], verts[ti[2]],
            verts[tj[0]], verts[tj[1]], verts[tj[2]],
            eps=1e-7,
        ):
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


def audit_welded_topology_and_shells(glb_path: Path) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    obj_info = [
        {
            "name": o.name,
            "type": o.type,
            "loc": [round(float(x), 6) for x in o.location],
            "rot": [round(float(x), 6) for x in o.rotation_euler],
            "scale": [round(float(x), 6) for x in o.scale],
        }
        for o in meshes
    ]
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

    for i in range(n_s):
        best_j = -1
        best_d = float("inf")
        for j in range(n_s):
            if i == j:
                continue
            if dist_mat[i, j] < best_d:
                best_d = float(dist_mat[i, j])
                best_j = j
        shells_meta[i]["nearest_other_shell_id"] = best_j
        shells_meta[i]["nearest_other_shell_gap_m"] = round(best_d, 6)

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

    in_tree = [False] * n_s
    in_tree[0] = True
    mst_edges = []
    for _ in range(n_s - 1):
        best = (float("inf"), -1, -1)
        for u in range(n_s):
            if not in_tree[u]:
                continue
            for v in range(n_s):
                if in_tree[v]:
                    continue
                if dist_mat[u, v] < best[0]:
                    best = (float(dist_mat[u, v]), u, v)
        d, u, v = best
        in_tree[v] = True
        mst_edges.append({"from_shell": u, "to_shell": v, "gap_m": round(d, 6)})

    max_mst_gap = max((e["gap_m"] for e in mst_edges), default=0.0)
    max_nearest_gap = max((s["nearest_other_shell_gap_m"] for s in shells_meta), default=0.0)

    self_int = audit_same_shell_self_intersections(w_verts, shell_face_lists)

    return {
        "objects": obj_info,
        "mesh_name": me.name,
        "origin_world": [round(float(x), 6) for x in obj.location],
        "materials_on_mesh": [m.name for m in me.materials if m is not None],
        "uv_layers_count": len(me.uv_layers),
        "uv_layer_names": [u.name for u in me.uv_layers],
        "custom_props_on_object": custom_props,
        "bbox_min_blender_xyz": [round(float(x), 6) for x in bmin],
        "bbox_max_blender_xyz": [round(float(x), 6) for x in bmax],
        "dimensions_blender_xyz": [round(float(x), 6) for x in dims],
        "max_extent": round(float(dims.max()), 6),
        "raw_blender_verts": raw_b_verts,
        "raw_blender_faces": raw_b_faces,
        "welded_1e5_vertices": len(w_verts),
        "welded_1e5_triangles": len(w_faces),
        "welded_1e5_shells": n_s,
        "topology": {
            "non_manifold_edges": nm_edges,
            "boundary_edges": b_edges,
            "wire_edges": w_edges,
            "degenerate_faces": degen_faces,
            "loose_verts": loose_verts,
            "inverted_shells": inverted_shells,
        },
        "bvh_inter_shell_gap_audit": {
            "shell_contact_components": len(contact_comps),
            "contact_component_groups": contact_comps,
            "max_nearest_shell_gap_m": round(max_nearest_gap, 6),
            "max_mst_gap_m": round(max_mst_gap, 6),
            "max_shell_gap_m": round(max_mst_gap, 6),
            "mst_edges_count": len(mst_edges),
            "mst_nonzero_edges": [e for e in mst_edges if e["gap_m"] > 0.0],
        },
        "same_shell_self_intersection_audit": self_int,
        "shells": shells_meta,
    }


# =============================================================================
# 5. Anatomical Facing (-Y Blender) & Live-Pack Comparison Audit
# =============================================================================
def analyze_cone_tusker_facing(pos_bl: np.ndarray) -> dict:
    """
    For Lodecone (cone_tusker) facing -Y in Blender:
      - Front (-Y near -0.5) has twin lowered tusks (low Z, split left/right around X=0).
      - Rear (+Y near +0.5) rises steeply to the pointed cone apex (high Z near Z_max).
      - Bilateral X symmetry: mean X near 0.
    """
    y_min = float(pos_bl[:, 1].min())
    y_max = float(pos_bl[:, 1].max())
    z_max = float(pos_bl[:, 2].max())

    front_slice = pos_bl[pos_bl[:, 1] <= y_min + 0.12]
    rear_slice = pos_bl[pos_bl[:, 1] >= y_max - 0.12]
    apex_pts = pos_bl[pos_bl[:, 2] >= z_max - 0.06]

    # Check twin tusks in front slice: vertices on both -X and +X sides
    front_neg_x = int((front_slice[:, 0] < -0.05).sum())
    front_pos_x = int((front_slice[:, 0] > 0.05).sum())
    front_mean_z = float(front_slice[:, 2].mean()) if len(front_slice) else 0.0
    rear_mean_z = float(rear_slice[:, 2].mean()) if len(rear_slice) else 0.0
    apex_mean_y = float(apex_pts[:, 1].mean()) if len(apex_pts) else 0.0
    x_symmetry_abs_mean = abs(float(pos_bl[:, 0].mean()))

    facing_neg_y = (
        apex_mean_y > 0.25
        and front_mean_z < rear_mean_z - 0.20
        and front_neg_x > 0
        and front_pos_x > 0
    )

    return {
        "front_slice_y_range": [round(y_min, 5), round(y_min + 0.12, 5)],
        "front_slice_mean_z": round(front_mean_z, 5),
        "front_slice_neg_x_verts": front_neg_x,
        "front_slice_pos_x_verts": front_pos_x,
        "rear_slice_y_range": [round(y_max - 0.12, 5), round(y_max, 5)],
        "rear_slice_mean_z": round(rear_mean_z, 5),
        "apex_mean_xyz": [round(float(x), 5) for x in apex_pts.mean(axis=0)] if len(apex_pts) else None,
        "apex_mean_y": round(apex_mean_y, 5),
        "x_symmetry_abs_mean": round(x_symmetry_abs_mean, 5),
        "height_to_length_ratio": round(float(z_max / max(y_max - y_min, 1e-9)), 5),
        "facing_neg_y_verified": facing_neg_y,
    }


def audit_live_pack_station() -> dict:
    # Raw JSON metadata from station.glb
    gltf, _, _ = load_glb_chunks(LIVE_PACK_GLB)
    matching_nodes = []
    for idx, n in enumerate(gltf.get("nodes", [])):
        name = n.get("name", "")
        extras = n.get("extras", {})
        if name == "cone_tusker" or (isinstance(extras, dict) and extras.get("model") == "cone_tusker"):
            matching_nodes.append({
                "index": idx,
                "name": name,
                "mesh": n.get("mesh"),
                "extras": extras,
            })

    # Import via Blender to inspect quantized geometry
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LIVE_PACK_GLB))
    obj = bpy.data.objects.get("cone_tusker")
    assert obj is not None, "cone_tusker object not found in station.glb"
    me = obj.data
    w_coords = np.array([list(obj.matrix_world @ v.co) for v in me.vertices], dtype=np.float64)
    bmin = w_coords.min(axis=0)
    bmax = w_coords.max(axis=0)
    dims = bmax - bmin

    # Raw triangle count in station.glb JSON indices accessor
    mesh_def = gltf["meshes"][matching_nodes[0]["mesh"]]
    prim0 = mesh_def["primitives"][0]
    raw_idx_count = gltf["accessors"][prim0["indices"]]["count"]
    raw_tris = raw_idx_count // 3

    # Git status check
    gs = subprocess.run(["git", "status", "--short"], cwd=str(REPO_ROOT), capture_output=True, text=True)
    gs_lines = [ln for ln in gs.stdout.splitlines() if ln.strip()]
    non_study_mods = [ln for ln in gs_lines if "studies/neon/" not in ln]

    return {
        "live_pack_path": str(LIVE_PACK_GLB),
        "live_pack_matching_nodes": matching_nodes,
        "live_pack_glass_flag": bool(matching_nodes[0]["extras"].get("glass", False)),
        "live_pack_raw_glb_triangles": int(raw_tris),
        "live_pack_blender_unique_triangles": int(len(me.polygons)),
        "live_pack_blender_verts": int(len(me.vertices)),
        "live_pack_bbox_min_blender_xyz": [round(float(x), 6) for x in bmin],
        "live_pack_bbox_max_blender_xyz": [round(float(x), 6) for x in bmax],
        "live_pack_dimensions_blender_xyz": [round(float(x), 6) for x in dims],
        "live_pack_height_to_length_ratio": round(float(dims[2] / max(dims[1], 1e-9)), 5),
        "git_status_lines": gs_lines,
        "non_study_modifications": non_study_mods,
        "live_packs_untouched": len(non_study_mods) == 0,
    }


# =============================================================================
# 6. Main Independent Audit Execution
# =============================================================================
def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)

    # 1. check-sculpt.mjs
    cs = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(V2_GLB)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    check_sculpt_res = {
        "exit_code": cs.returncode,
        "stdout": [ln for ln in cs.stdout.splitlines() if ln.strip()],
        "stderr": [ln for ln in cs.stderr.splitlines() if ln.strip()],
    }

    # 2. Fresh raw binary glTF parse
    gltf, bin_chunk, file_bytes = load_glb_chunks(V2_GLB)
    assert len(gltf.get("meshes", [])) == 1
    pos_gltf, nrm_gltf, uv0_gltf, tris, uv_layer_counts = extract_mesh_primitives(gltf, bin_chunk, 0)
    raw_comps = count_raw_connected_components(len(pos_gltf), tris)

    # Embedded images & VRAM calculation
    images_audit = []
    total_vram_uncompressed_bytes = 0
    for idx, img_def in enumerate(gltf.get("images", [])):
        bv = gltf["bufferViews"][img_def["bufferView"]]
        off = bv.get("byteOffset", 0)
        blen = bv["byteLength"]
        raw_img_bytes = bin_chunk[off : off + blen]
        with Image.open(io.BytesIO(raw_img_bytes)) as im:
            w, h = im.size
            mode = im.mode
        vram_rgba = w * h * 4
        total_vram_uncompressed_bytes += vram_rgba
        images_audit.append({
            "index": idx,
            "name": img_def.get("name"),
            "mimeType": img_def.get("mimeType"),
            "width": w,
            "height": h,
            "mode": mode,
            "byteLength": blen,
            "vram_rgba_bytes": vram_rgba,
            "vram_rgba_mb": round(vram_rgba / (1024 * 1024), 2),
        })

    # Materials audit
    textures = gltf.get("textures", [])
    mats_audit = []
    for idx, m in enumerate(gltf.get("materials", [])):
        pbr = m.get("pbrMetallicRoughness", {})
        def tex_img(tex_ref):
            if tex_ref is None:
                return None
            return textures[tex_ref["index"]].get("source")
        mats_audit.append({
            "index": idx,
            "name": m.get("name"),
            "doubleSided": m.get("doubleSided", False),
            "alphaMode": m.get("alphaMode", "OPAQUE"),
            "baseColor_image": tex_img(pbr.get("baseColorTexture")),
            "metallicRoughness_image": tex_img(pbr.get("metallicRoughnessTexture")),
            "normal_image": tex_img(m.get("normalTexture")),
            "occlusion_image": tex_img(m.get("occlusionTexture")),
            "emissive_image": tex_img(m.get("emissiveTexture")),
            "emissiveFactor": m.get("emissiveFactor"),
        })

    # Nodes & extras
    nodes_audit = [
        {
            "index": idx,
            "name": n.get("name"),
            "mesh": n.get("mesh"),
            "extras": n.get("extras"),
            "translation": n.get("translation"),
            "rotation": n.get("rotation"),
            "scale": n.get("scale"),
        }
        for idx, n in enumerate(gltf.get("nodes", []))
    ]

    # Raw glTF normal audit
    v0 = pos_gltf[tris[:, 0]]
    v1 = pos_gltf[tris[:, 1]]
    v2 = pos_gltf[tris[:, 2]]
    gn = np.cross(v1 - v0, v2 - v0)
    gn_len = np.linalg.norm(gn, axis=1)
    zero_geo_area_tris = int((gn_len <= 1e-12).sum())
    gn_unit = gn / np.maximum(gn_len[:, None], 1e-30)

    vn0 = nrm_gltf[tris[:, 0]]
    vn1 = nrm_gltf[tris[:, 1]]
    vn2 = nrm_gltf[tris[:, 2]]
    mean_vn = (vn0 + vn1 + vn2) / 3.0
    mean_vn_len = np.linalg.norm(mean_vn, axis=1)
    mean_vn_unit = mean_vn / np.maximum(mean_vn_len[:, None], 1e-30)

    dot_mean_raw = np.einsum("ij,ij->i", mean_vn, gn)
    dot_mean_unit = np.einsum("ij,ij->i", mean_vn_unit, gn_unit)
    dot_c0 = np.einsum("ij,ij->i", vn0, gn_unit)
    dot_c1 = np.einsum("ij,ij->i", vn1, gn_unit)
    dot_c2 = np.einsum("ij,ij->i", vn2, gn_unit)
    min_corner_dot = np.minimum(np.minimum(dot_c0, dot_c1), dot_c2)

    opposing_mean_vn = int((dot_mean_raw <= 0.0).sum())
    opposing_any_corner = int((min_corner_dot <= 0.0).sum())
    nrm_norms = np.linalg.norm(nrm_gltf, axis=1)
    non_unit_normals = int((np.abs(nrm_norms - 1.0) > 1e-3).sum())
    nan_normals = int(np.isnan(nrm_gltf).any(axis=1).sum())

    pos_bl = gltf_to_blender_coords(pos_gltf)
    bmin_gltf = pos_gltf.min(axis=0)
    bmax_gltf = pos_gltf.max(axis=0)
    bmin_bl = pos_bl.min(axis=0)
    bmax_bl = pos_bl.max(axis=0)
    dims_bl = bmax_bl - bmin_bl

    uv_min_gltf = uv0_gltf.min(axis=0)
    uv_max_gltf = uv0_gltf.max(axis=0)
    uv_bl = np.column_stack([uv0_gltf[:, 0], 1.0 - uv0_gltf[:, 1]])
    uv_min_bl = uv_bl.min(axis=0)
    uv_max_bl = uv_bl.max(axis=0)

    raw_glb_audit = {
        "file_bytes": file_bytes,
        "triangles": int(len(tris)),
        "raw_gltf_vertices": int(len(pos_gltf)),
        "raw_components": int(raw_comps),
        "meshes_count": len(gltf.get("meshes", [])),
        "materials_count": len(mats_audit),
        "materials": mats_audit,
        "embedded_images_count": len(images_audit),
        "embedded_images": images_audit,
        "total_vram_uncompressed_rgba_mb": round(total_vram_uncompressed_bytes / (1024 * 1024), 2),
        "total_vram_with_mipmaps_est_mb": round((total_vram_uncompressed_bytes * 4.0 / 3.0) / (1024 * 1024), 2),
        "uv_layer_counts_per_prim": uv_layer_counts,
        "nodes": nodes_audit,
        "bbox_min_gltf_xyz": [round(float(x), 6) for x in bmin_gltf],
        "bbox_max_gltf_xyz": [round(float(x), 6) for x in bmax_gltf],
        "bbox_min_blender_xyz": [round(float(x), 6) for x in bmin_bl],
        "bbox_max_blender_xyz": [round(float(x), 6) for x in bmax_bl],
        "dimensions_blender_xyz": [round(float(x), 6) for x in dims_bl],
        "uv_min_gltf": [round(float(x), 6) for x in uv_min_gltf],
        "uv_max_gltf": [round(float(x), 6) for x in uv_max_gltf],
        "uv_min_blender": [round(float(x), 6) for x in uv_min_bl],
        "uv_max_blender": [round(float(x), 6) for x in uv_max_bl],
        "raw_gltf_normal_audit": {
            "zero_geo_area_tris": zero_geo_area_tris,
            "opposing_mean_vn": opposing_mean_vn,
            "opposing_any_corner": opposing_any_corner,
            "min_unit_mean_vn_dot_gn": round(float(dot_mean_unit.min()), 6),
            "mean_unit_mean_vn_dot_gn": round(float(dot_mean_unit.mean()), 6),
            "min_corner_vn_dot_gn": round(float(min_corner_dot.min()), 6),
            "non_unit_normals": non_unit_normals,
            "nan_normals": nan_normals,
        },
    }

    # 3. Exact 2D Sutherland-Hodgman UV overlap audit
    uv_audit = audit_uv_exact(uv0_gltf, tris)

    # 4. Welded topology, exact inter-shell gaps, and STRICT same-shell self-intersection audit
    blender_audit = audit_welded_topology_and_shells(V2_GLB)

    # 5. Facing & Live-pack comparison
    facing_audit = analyze_cone_tusker_facing(pos_bl)
    live_pack_audit = audit_live_pack_station()

    # 6. Reconcile against worker metrics.json
    worker_metrics = json.loads(METRICS_JSON.read_text())
    discrepancies = []

    def check_eq(label, worker_val, qa_val, tol=None):
        if tol is not None:
            if abs(float(worker_val) - float(qa_val)) > tol:
                discrepancies.append({"field": label, "worker": worker_val, "qa": qa_val, "tol": tol})
        else:
            if worker_val != qa_val:
                discrepancies.append({"field": label, "worker": worker_val, "qa": qa_val})

    check_eq("model", worker_metrics["model"], nodes_audit[0]["extras"]["model"])
    check_eq("materials", worker_metrics["materials"], raw_glb_audit["materials_count"])
    check_eq("uv_layers", worker_metrics["uv_layers"], blender_audit["uv_layers_count"])
    check_eq("embedded_images", worker_metrics["embedded_images"], raw_glb_audit["embedded_images_count"])
    check_eq("triangles", worker_metrics["triangles"], raw_glb_audit["triangles"])
    check_eq("raw_gltf_vertices", worker_metrics["raw_gltf_vertices"], raw_glb_audit["raw_gltf_vertices"])
    check_eq("position_welded_vertices", worker_metrics["position_welded_vertices"], blender_audit["welded_1e5_vertices"])
    check_eq("raw_components", worker_metrics["raw_components"], raw_glb_audit["raw_components"])
    check_eq("position_welded_shells", worker_metrics["position_welded_shells"], blender_audit["welded_1e5_shells"])
    check_eq("non_manifold_edges", worker_metrics["non_manifold_edges"], blender_audit["topology"]["non_manifold_edges"])
    check_eq("boundary_edges", worker_metrics["boundary_edges"], blender_audit["topology"]["boundary_edges"])
    check_eq("wire_edges", worker_metrics["wire_edges"], blender_audit["topology"]["wire_edges"])
    check_eq("degenerate_faces", worker_metrics["degenerate_faces"], blender_audit["topology"]["degenerate_faces"])
    check_eq("loose_verts", worker_metrics["loose_verts"], blender_audit["topology"]["loose_verts"])
    check_eq("inverted_shells", worker_metrics["inverted_shells"], blender_audit["topology"]["inverted_shells"])
    check_eq("max_shell_gap_m", worker_metrics["max_shell_gap_m"], blender_audit["bvh_inter_shell_gap_audit"]["max_shell_gap_m"], tol=1e-6)
    check_eq("same_shell_non_adj", worker_metrics["same_shell_non_adj"], blender_audit["same_shell_self_intersection_audit"]["same_shell_non_adj"])
    check_eq("same_shell_shared1v", worker_metrics["same_shell_shared1v"], blender_audit["same_shell_self_intersection_audit"]["same_shell_shared1v"])
    check_eq("exact_uv_intersections", worker_metrics["exact_uv_intersections"], uv_audit["exact_uv_intersections"])
    check_eq("zero_area_uv_tris", worker_metrics["zero_area_uv_tris"], uv_audit["zero_area_uv_tris"])
    check_eq("oob_uvs", worker_metrics["oob_uvs"], uv_audit["out_of_bounds_uvs"])
    check_eq("uv_bounds_min_u", worker_metrics["uv_bounds_min"][0], raw_glb_audit["uv_min_blender"][0], tol=2e-5)
    check_eq("uv_bounds_min_v", worker_metrics["uv_bounds_min"][1], raw_glb_audit["uv_min_blender"][1], tol=2e-5)
    check_eq("uv_bounds_max_u", worker_metrics["uv_bounds_max"][0], raw_glb_audit["uv_max_blender"][0], tol=2e-5)
    check_eq("uv_bounds_max_v", worker_metrics["uv_bounds_max"][1], raw_glb_audit["uv_max_blender"][1], tol=2e-5)
    check_eq("opposing_mean_vn", worker_metrics["opposing_mean_vn"], raw_glb_audit["raw_gltf_normal_audit"]["opposing_mean_vn"])
    check_eq("opposing_any_corner", worker_metrics["opposing_any_corner"], raw_glb_audit["raw_gltf_normal_audit"]["opposing_any_corner"])
    check_eq("min_unit_mean_vn_dot_gn", worker_metrics["min_unit_mean_vn_dot_gn"], raw_glb_audit["raw_gltf_normal_audit"]["min_unit_mean_vn_dot_gn"], tol=1e-4)
    check_eq("min_corner_vn_dot_gn", worker_metrics["min_corner_vn_dot_gn"], raw_glb_audit["raw_gltf_normal_audit"]["min_corner_vn_dot_gn"], tol=1e-4)
    for k, axis in enumerate(("x", "y", "z")):
        check_eq(f"bbox_min_{axis}", worker_metrics["bbox_min_blender_xyz"][k], blender_audit["bbox_min_blender_xyz"][k], tol=2e-5)
        check_eq(f"bbox_max_{axis}", worker_metrics["bbox_max_blender_xyz"][k], blender_audit["bbox_max_blender_xyz"][k], tol=2e-5)
        check_eq(f"dims_{axis}", worker_metrics["dimensions_blender_xyz"][k], blender_audit["dimensions_blender_xyz"][k], tol=2e-5)
        check_eq(f"origin_{axis}", worker_metrics["origin_world"][k], blender_audit["origin_world"][k], tol=1e-6)
    check_eq("check_sculpt_exit_code", worker_metrics["check_sculpt_exit_code"], check_sculpt_res["exit_code"])

    # Also cross-check comparison_vs_original against live station.glb
    orig_raw_tris = live_pack_audit["live_pack_raw_glb_triangles"]
    orig_uniq_tris = live_pack_audit["live_pack_blender_unique_triangles"]
    qa_red_raw_pct = round(100.0 * (1.0 - raw_glb_audit["triangles"] / orig_raw_tris), 2)
    qa_red_uniq_pct = round(100.0 * (1.0 - raw_glb_audit["triangles"] / orig_uniq_tris), 2)
    check_eq("orig_raw_glb_triangles", worker_metrics["comparison_vs_original"]["original_raw_glb_triangles"], orig_raw_tris)
    check_eq("orig_unique_triangles", worker_metrics["comparison_vs_original"]["original_unique_triangles"], orig_uniq_tris)
    check_eq("triangle_reduction_vs_raw_pct", worker_metrics["comparison_vs_original"]["triangle_reduction_vs_raw_pct"], qa_red_raw_pct, tol=0.1)
    check_eq("triangle_reduction_vs_unique_pct", worker_metrics["comparison_vs_original"]["triangle_reduction_vs_unique_pct"], qa_red_uniq_pct, tol=0.1)

    # Evaluate gates
    extras_ok = (
        len(nodes_audit) == 1
        and isinstance(nodes_audit[0].get("extras"), dict)
        and nodes_audit[0]["extras"].get("model") == "cone_tusker"
    )
    imgs_ok = (
        len(images_audit) == 4
        and all(im["width"] == 1024 and im["height"] == 1024 for im in images_audit)
    )
    origin_ok = all(abs(x) <= 1e-6 for x in blender_audit["origin_world"])
    zmin_ok = abs(blender_audit["bbox_min_blender_xyz"][2]) <= 1e-6
    maxext_ok = abs(blender_audit["max_extent"] - 1.0) <= 1e-5
    topo_ok = (
        blender_audit["topology"]["non_manifold_edges"] == 0
        and blender_audit["topology"]["boundary_edges"] == 0
        and blender_audit["topology"]["wire_edges"] == 0
        and blender_audit["topology"]["degenerate_faces"] == 0
        and blender_audit["topology"]["loose_verts"] == 0
        and blender_audit["topology"]["inverted_shells"] == 0
    )
    contact_ok = (
        blender_audit["bvh_inter_shell_gap_audit"]["shell_contact_components"] == 1
        and blender_audit["bvh_inter_shell_gap_audit"]["max_shell_gap_m"] == 0.0
    )
    same_shell_ok = (
        blender_audit["same_shell_self_intersection_audit"]["same_shell_non_adj"] == 0
        and blender_audit["same_shell_self_intersection_audit"]["same_shell_shared1v"] == 0
        and blender_audit["same_shell_self_intersection_audit"]["same_shell_edge_foldback"] == 0
        and blender_audit["same_shell_self_intersection_audit"]["same_shell_duplicate_faces"] == 0
    )
    uv_ok = (
        uv_audit["exact_uv_intersections"] == 0
        and uv_audit["out_of_bounds_uvs"] == 0
        and uv_audit["zero_area_uv_tris"] == 0
        and uv_audit["nan_uvs"] == 0
    )
    normals_ok = (
        raw_glb_audit["raw_gltf_normal_audit"]["opposing_mean_vn"] == 0
        and raw_glb_audit["raw_gltf_normal_audit"]["opposing_any_corner"] == 0
        and raw_glb_audit["raw_gltf_normal_audit"]["zero_geo_area_tris"] == 0
        and raw_glb_audit["raw_gltf_normal_audit"]["non_unit_normals"] == 0
        and raw_glb_audit["raw_gltf_normal_audit"]["nan_normals"] == 0
    )

    gates = {
        "check_sculpt_exit_0": check_sculpt_res["exit_code"] == 0,
        "single_material": raw_glb_audit["materials_count"] == 1,
        "embedded_images_4x1024": imgs_ok,
        "extras_model_cone_tusker": extras_ok,
        "raw_gltf_normals_zero_opposing": normals_ok,
        "topology_watertight_manifold": topo_ok,
        "shell_contact_components_eq_1_and_gap_0": contact_ok,
        "strict_same_shell_self_intersection_zero": same_shell_ok,
        "exact_uv_zero_overlap_oob_zero_area": uv_ok,
        "scale_zmin_origin_normalized": (origin_ok and zmin_ok and maxext_ok),
        "facing_neg_y_blender": facing_audit["facing_neg_y_verified"],
        "metrics_reconciliation_zero_discrepancies": len(discrepancies) == 0,
        "live_packs_untouched": live_pack_audit["live_packs_untouched"],
    }

    tech_pass = all(gates.values())

    report = {
        "qa_auditor": "Independent QA Auditor — Lodecone (cone_tusker) Batch-3 v2",
        "asset": "Lodecone (cone_tusker) v2",
        "glb_path": str(V2_GLB),
        "technical_verdict": "PASS" if tech_pass else "FAIL",
        "gates": gates,
        "check_sculpt_mjs": check_sculpt_res,
        "raw_glb_audit": raw_glb_audit,
        "uv_exact_audit": uv_audit,
        "blender_reimport_audit": blender_audit,
        "facing_audit": facing_audit,
        "live_pack_station_audit": live_pack_audit,
        "metrics_reconciliation": {
            "discrepancy_count": len(discrepancies),
            "discrepancies": discrepancies,
            "qa_triangle_reduction_vs_raw_pct": qa_red_raw_pct,
            "qa_triangle_reduction_vs_unique_pct": qa_red_uniq_pct,
        },
    }

    out_path = QA_DIR / "qa_report.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n")
    print(f"[QA Audit] Wrote {out_path}")
    print(f"[QA Audit] Technical Verdict: {report['technical_verdict']}")
    for k, v in gates.items():
        print(f"  gate {k}: {'PASS' if v else 'FAIL'}")
    print(f"[QA Audit] Tris={raw_glb_audit['triangles']}, RawVerts={raw_glb_audit['raw_gltf_vertices']}, WeldedVerts={blender_audit['welded_1e5_vertices']}, Shells={blender_audit['welded_1e5_shells']}")
    print(f"[QA Audit] ContactComps={blender_audit['bvh_inter_shell_gap_audit']['shell_contact_components']}, MaxGap={blender_audit['bvh_inter_shell_gap_audit']['max_shell_gap_m']}m")
    print(f"[QA Audit] SameShell: non_adj={blender_audit['same_shell_self_intersection_audit']['same_shell_non_adj']}, shared1v={blender_audit['same_shell_self_intersection_audit']['same_shell_shared1v']}, foldback={blender_audit['same_shell_self_intersection_audit']['same_shell_edge_foldback']}, dup={blender_audit['same_shell_self_intersection_audit']['same_shell_duplicate_faces']}")
    print(f"[QA Audit] UV: overlaps={uv_audit['exact_uv_intersections']}, zero_area={uv_audit['zero_area_uv_tris']}, oob={uv_audit['out_of_bounds_uvs']}, coverage={uv_audit['total_uv_area_coverage']:.4f}")
    print(f"[QA Audit] Normals: opposing_mean={raw_glb_audit['raw_gltf_normal_audit']['opposing_mean_vn']}, opposing_corner={raw_glb_audit['raw_gltf_normal_audit']['opposing_any_corner']}, min_mean_dot={raw_glb_audit['raw_gltf_normal_audit']['min_unit_mean_vn_dot_gn']}, min_corner_dot={raw_glb_audit['raw_gltf_normal_audit']['min_corner_vn_dot_gn']}")
    print(f"[QA Audit] Discrepancies vs worker metrics.json: {len(discrepancies)}")
    if discrepancies:
        for d in discrepancies:
            print("  DISCREPANCY:", d)


if __name__ == "__main__":
    main()

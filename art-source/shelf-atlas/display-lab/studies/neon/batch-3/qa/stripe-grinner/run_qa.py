#!/usr/bin/env python3
"""
Independent QA Technical Audit for Repaired Skewshade (stripe_grinner) Batch-3 Pilot.

Performs 100% independent measurements directly from:
  - Raw binary GLB: art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner/stripe_grinner_b3.glb
  - Live pack GLB:  art-source/shelf-atlas/display-lab/scenery/loop.glb (node/mesh stripe_grinner)
  - Original blend: /tmp/stripe_grinner_original.blend
  - Worker metrics: art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner/metrics.json

Audits:
  1. node tools/check-sculpt.mjs <glb> exit 0
  2. Fresh raw binary glTF parse (tris, verts, normals, images/VRAM, extras.model)
  3. Welded (1e-5) topology (NM=0, B=0, W=0, 0 degen, 0 loose, 0 inverted, contact components == 1, max_shell_gap_m == 0.0)
  4. STRICT Same-Shell Self-Intersection Gate (BVH + exact Moller-Trumbore + coplanar check:
     same_shell_non_adj == 0 AND same_shell_shared1v == 0 across ALL shells)
  5. Exact 2D Sutherland-Hodgman UV triangle-triangle overlap (area > 1e-10) == 0, 0 OOB, 0 zero-area
  6. Scale, normalization & facing orientation check vs live-pack stripe_grinner
  7. Full reconciliation vs worker metrics.json (0 discrepancies)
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
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner"
B3_GLB = STUDY_DIR / "stripe_grinner_b3.glb"
METRICS_JSON = STUDY_DIR / "metrics.json"
LIVE_PACK_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
ORIG_BLEND = Path("/tmp/stripe_grinner_original.blend")
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"


# =============================================================================
# 1. Raw Binary GLB Parsing Helpers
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
    """Clip polygon against left half-plane of directed edge A -> B."""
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
    """Exact overlap area of two 2D triangles via Sutherland-Hodgman clipping."""
    # Ensure both CCW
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

    tri_uvs = uv[tris]  # (N, 3, 2)
    # Triangle areas
    e1 = tri_uvs[:, 1] - tri_uvs[:, 0]
    e2 = tri_uvs[:, 2] - tri_uvs[:, 0]
    areas = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    zero_area_uv_tris = int((areas <= 1e-12).sum())

    # AABBs for fast exact candidate finding
    mins = tri_uvs.min(axis=1)  # (N, 2)
    maxs = tri_uvs.max(axis=1)  # (N, 2)

    n = len(tris)
    eps_box = 1e-9
    order = np.argsort(mins[:, 0])
    cand_pairs = 0
    overlaps = []
    max_ov_area = 0.0

    # Sweep-and-prune along U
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
# 3. Exact Moller-Trumbore + Coplanar Triangle-Triangle Intersection
# =============================================================================
def seg_tri_intersect_mt(p0: np.ndarray, p1: np.ndarray, v0: np.ndarray, v1: np.ndarray, v2: np.ndarray, eps: float = 1e-9):
    """
    Exact Moller-Trumbore segment-triangle intersection.
    Returns (hit: bool, t: float, u: float, v: float, coplanar: bool).
    """
    d = p1 - p0
    e1 = v1 - v0
    e2 = v2 - v0
    h = np.cross(d, e2)
    det = float(np.dot(e1, h))
    if abs(det) < 1e-12:
        # Parallel or coplanar — check plane distance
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
    """Project two nearly coplanar 3D triangles onto dominant plane and check exact 2D overlap area."""
    n = np.cross(a1 - a0, a2 - a0)
    n_len = float(np.linalg.norm(n))
    if n_len < 1e-14:
        return False
    n_u = n / n_len
    # Check all vertices of B are near plane of A
    for pt in (b0, b1, b2):
        if abs(float(np.dot(pt - a0, n_u))) > 1e-6:
            return False
    # Drop dominant axis
    drop = int(np.argmax(np.abs(n_u)))
    keep = [k for k in (0, 1, 2) if k != drop]
    t1 = [(float(a0[keep[0]]), float(a0[keep[1]])), (float(a1[keep[0]]), float(a1[keep[1]])), (float(a2[keep[0]]), float(a2[keep[1]]))]
    t2 = [(float(b0[keep[0]]), float(b0[keep[1]])), (float(b1[keep[0]]), float(b1[keep[1]])), (float(b2[keep[0]]), float(b2[keep[1]]))]
    return tri_overlap_area_2d(t1, t2) > area_eps


def tri_tri_intersect_non_adj(a0, a1, a2, b0, b1, b2, eps: float = 1e-9) -> bool:
    """Exact intersection test for two triangles sharing 0 vertices."""
    coplanar = False
    for p0, p1 in ((a0, a1), (a1, a2), (a2, a0)):
        hit, _, _, _, cop = seg_tri_intersect_mt(p0, p1, b0, b1, b2, eps=eps)
        if hit:
            return True
        coplanar = coplanar or cop
    for p0, p1 in ((b0, b1), (b1, b2), (b2, b0)):
        hit, _, _, _, cop = seg_tri_intersect_mt(p0, p1, a0, a1, a2, eps=eps)
        if hit:
            return True
        coplanar = coplanar or cop
    if coplanar:
        return coplanar_tris_overlap_3d(a0, a1, a2, b0, b1, b2)
    return False


def tri_tri_intersect_shared1v(verts: np.ndarray, t_i: tuple, t_j: tuple, shared_v: int, eps: float = 1e-9) -> bool:
    """
    Exact intersection test for two triangles sharing exactly 1 vertex.
    Checks opposite edge of t_i against t_j, opposite edge of t_j against t_i,
    and coplanar overlap.
    """
    opp_i = [v for v in t_i if v != shared_v]
    opp_j = [v for v in t_j if v != shared_v]
    ai0, ai1, ai2 = verts[t_i[0]], verts[t_i[1]], verts[t_i[2]]
    bj0, bj1, bj2 = verts[t_j[0]], verts[t_j[1]], verts[t_j[2]]

    # Opposite edge of t_i vs t_j
    hit1, _, _, _, cop1 = seg_tri_intersect_mt(verts[opp_i[0]], verts[opp_i[1]], bj0, bj1, bj2, eps=eps)
    if hit1:
        return True
    # Opposite edge of t_j vs t_i
    hit2, _, _, _, cop2 = seg_tri_intersect_mt(verts[opp_j[0]], verts[opp_j[1]], ai0, ai1, ai2, eps=eps)
    if hit2:
        return True
    if cop1 or cop2:
        return coplanar_tris_overlap_3d(ai0, ai1, ai2, bj0, bj1, bj2)
    return False


def audit_same_shell_self_intersections(verts: np.ndarray, shell_face_lists: list) -> dict:
    """
    STRICT Same-Shell Self-Intersection Gate:
      - Uses BVH overlap (epsilon=1e-6) AND cross-checks via vectorized AABB check
      - Tests ALL non-adjacent pairs (0 shared verts) AND single-shared-vertex pairs (1 shared vert)
      - Also checks edge-adjacent (2 shared verts) for coplanar foldback and duplicate (3 shared verts)
    """
    total_non_adj = 0
    total_shared1v = 0
    total_edge_foldback = 0
    total_duplicate_faces = 0
    bvh_candidates_total = 0
    per_shell = []
    sample_hits = []

    for s_id, faces in enumerate(shell_face_lists):
        n_f = len(faces)
        if n_f < 2:
            per_shell.append({
                "shell_id": s_id,
                "faces": n_f,
                "non_adj_hits": 0,
                "shared1v_hits": 0,
                "edge_foldback_hits": 0,
                "duplicate_face_hits": 0,
            })
            continue

        # Build BVHTree on local indexed vertices for this shell
        v_list = [Vector(verts[k]) for k in range(len(verts))]
        bvh = BVHTree.FromPolygons(v_list, faces, epsilon=1e-6)
        bvh_pairs = set()
        for fi, fj in bvh.overlap(bvh):
            if fi < fj:
                bvh_pairs.add((fi, fj))

        # Vectorized AABB cross-check so BVH can never miss a pair
        f_arr = np.array(faces, dtype=np.int64)
        tri_pts = verts[f_arr]  # (n_f, 3, 3)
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
        bvh_candidates_total += len(all_pairs)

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
                # Check exact coplanar foldback (overlap with positive area)
                if coplanar_tris_overlap_3d(
                    verts[ti[0]], verts[ti[1]], verts[ti[2]],
                    verts[tj[0]], verts[tj[1]], verts[tj[2]],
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
        "method": "BVH + vectorized AABB cross-check + exact Moller-Trumbore + coplanar overlap",
        "shells_checked": len(shell_face_lists),
        "total_candidate_pairs_tested": bvh_candidates_total,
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
    """Exact minimum Euclidean distance between two 3D line segments [p1,q1] and [p2,q2]."""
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
    """Ray-cast odd-even parity test for containment inside a closed shell."""
    # Use an irrational-slope direction to avoid hitting edges/vertices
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
    """Exact minimum surface distance between two closed triangle shells A and B."""
    # 1. Check BVH overlap + exact tri-tri intersection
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

    # 2. Check containment (one shell completely inside another)
    if point_in_closed_mesh(Vector(verts[verts_a_idx[0]]), bvh_b):
        return 0.0
    if point_in_closed_mesh(Vector(verts[verts_b_idx[0]]), bvh_a):
        return 0.0

    # 3. Vertex-to-surface upper bound (both directions)
    min_d = float("inf")
    for vi in verts_a_idx:
        _, _, _, d = bvh_b.find_nearest(Vector(verts[vi]))
        if d is not None and d < min_d:
            min_d = float(d)
    for vj in verts_b_idx:
        _, _, _, d = bvh_a.find_nearest(Vector(verts[vj]))
        if d is not None and d < min_d:
            min_d = float(d)

    # 4. Edge-to-edge check for any edges whose AABBs are within min_d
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
        # AABB lower bound distance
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


def audit_welded_topology_and_shells(b3_glb: Path) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(b3_glb))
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

    # Custom properties on object
    custom_props = {}
    for k in obj.keys():
        if k == "_RNA_UI":
            continue
        v = obj[k]
        custom_props[k] = v.to_dict() if hasattr(v, "to_dict") else v

    # World bbox
    world_coords = np.array([list(mat_w @ v.co) for v in me.vertices], dtype=np.float64)
    bmin = world_coords.min(axis=0)
    bmax = world_coords.max(axis=0)
    dims = bmax - bmin

    # Build welded (1e-5) bmesh in world space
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

    # Extract welded numpy verts & face tuples
    v_index = {v: i for i, v in enumerate(bm.verts)}
    w_verts = np.array([[float(v.co.x), float(v.co.y), float(v.co.z)] for v in bm.verts], dtype=np.float64)
    w_faces = [tuple(v_index[v] for v in f.verts) for f in bm.faces]

    # Connected shells via face adjacency through vertices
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

    # Exact pairwise distances between all shells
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

    # Nearest other shell per shell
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

    # Shell contact components (contact threshold <= 1e-5 m)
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

    # Prim's MST over shells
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

    # Identify -Y arm/shoulder shell vs torso shell explicitly
    # Torso/spine shell has max Z near 1.0 and spans X from ~-0.32 to +0.17
    torso_ids = [s["shell_id"] for s in shells_meta if s["bbox_max"][2] > 0.95]
    neg_y_arm_ids = [
        s["shell_id"] for s in shells_meta
        if s["bbox_max"][1] < 0.0 and s["bbox_max"][2] > 0.80 and s["verts"] >= 40
    ]
    neg_y_shoulder_check = []
    for tid in torso_ids:
        for aid in neg_y_arm_ids:
            neg_y_shoulder_check.append({
                "torso_shell_id": tid,
                "neg_y_arm_shell_id": aid,
                "exact_gap_m": round(float(dist_mat[tid, aid]), 6),
                "exact_gap_mm": round(float(dist_mat[tid, aid] * 1000.0), 4),
            })

    # STRICT Same-Shell Self-Intersection Gate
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
        "raw_blender_tris": raw_b_faces,
        "welded_1e5_vertices": len(w_verts),
        "welded_1e5_faces": len(w_faces),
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
            "neg_y_shoulder_gap_check": neg_y_shoulder_check,
            "mst_edges": mst_edges,
        },
        "same_shell_self_intersection_audit": self_int,
        "shells": shells_meta,
    }


# =============================================================================
# 5. Orientation & Live-Pack Comparison Audit
# =============================================================================
def analyze_anatomical_facing(pos_blender: np.ndarray, shells_meta: list = None) -> dict:
    """
    Analyze anatomical orientation in Blender Z-up coordinates:
      - Upper body / arch spine vs front mask vs outstretched claws vs rear legs.
    """
    # Legs are near Z < 0.15
    leg_pts = pos_blender[pos_blender[:, 2] < 0.15]
    # Claws / arms are mid-low Z in [0.15, 0.35] away from legs
    # Head/mask region: check where front-most upper vertices (Z in [0.50, 0.85]) sit
    mid_upper = pos_blender[(pos_blender[:, 2] >= 0.50) & (pos_blender[:, 2] <= 0.85)]
    top_arch = pos_blender[pos_blender[:, 2] >= 0.90]
    info = {
        "legs_mean_xyz": [round(float(x), 4) for x in leg_pts.mean(axis=0)] if len(leg_pts) else None,
        "top_arch_mean_xyz": [round(float(x), 4) for x in top_arch.mean(axis=0)] if len(top_arch) else None,
        "mid_upper_mean_xyz": [round(float(x), 4) for x in mid_upper.mean(axis=0)] if len(mid_upper) else None,
    }
    if shells_meta:
        # Eyes are typically the two small high-poly shells around Z~0.68-0.76
        eye_shells = [s for s in shells_meta if 0.65 <= s["bbox_min"][2] <= 0.72 and s["faces"] >= 200]
        if eye_shells:
            eye_centers = [
                [(s["bbox_min"][k] + s["bbox_max"][k]) * 0.5 for k in range(3)]
                for s in eye_shells
            ]
            # Vector between two eyes gives inter-ocular axis; cross with +Z gives gaze vector
            if len(eye_centers) == 2:
                e0 = np.array(eye_centers[0])
                e1 = np.array(eye_centers[1])
                inter_eye = e1 - e0
                # Pick sign pointing away from spine/legs
                gaze1 = np.cross(inter_eye, np.array([0.0, 0.0, 1.0]))
                gaze1_xy = gaze1[:2] / (np.linalg.norm(gaze1[:2]) + 1e-12)
                eye_mid = 0.5 * (e0 + e1)
                leg_mid = leg_pts.mean(axis=0) if len(leg_pts) else np.zeros(3)
                # Ensure gaze points from legs toward front/mask
                if np.dot(gaze1_xy, (eye_mid - leg_mid)[:2]) < 0:
                    gaze1_xy = -gaze1_xy
                info["eye_shell_ids"] = [s["shell_id"] for s in eye_shells]
                info["eye_midpoint_xyz"] = [round(float(x), 4) for x in eye_mid]
                info["inferred_mask_gaze_xy"] = [round(float(gaze1_xy[0]), 4), round(float(gaze1_xy[1]), 4)]
                info["gaze_azimuth_deg_from_pos_x"] = round(math.degrees(math.atan2(gaze1_xy[1], gaze1_xy[0])), 2)
                info["gaze_dot_neg_y"] = round(float(-gaze1_xy[1]), 4)
                info["gaze_dot_pos_x"] = round(float(gaze1_xy[0]), 4)
    return info


def audit_live_pack_and_original(b3_pos_bl: np.ndarray, b3_shells: list) -> dict:
    gltf, bin_chunk, _ = load_glb_chunks(LIVE_PACK_GLB)
    matching_nodes = []
    mesh_idx = None
    for idx, n in enumerate(gltf.get("nodes", [])):
        name = n.get("name", "")
        extras = n.get("extras", {})
        if name == "stripe_grinner" or extras.get("model") == "stripe_grinner":
            matching_nodes.append({
                "index": idx,
                "name": name,
                "mesh": n.get("mesh"),
                "extras": extras,
                "translation": n.get("translation"),
                "rotation": n.get("rotation"),
                "scale": n.get("scale"),
            })
            mesh_idx = n.get("mesh")

    assert mesh_idx is not None, "stripe_grinner not found in scenery/loop.glb"
    lp_pos, lp_nrm, lp_uv0, lp_tris, lp_uv_counts = extract_mesh_primitives(gltf, bin_chunk, mesh_idx)
    lp_pos_bl = gltf_to_blender_coords(lp_pos)
    lp_min = lp_pos_bl.min(axis=0)
    lp_max = lp_pos_bl.max(axis=0)
    lp_dims = lp_max - lp_min

    # Inspect /tmp/stripe_grinner_original.blend
    orig_info = {}
    if ORIG_BLEND.exists():
        bpy.ops.wm.open_mainfile(filepath=str(ORIG_BLEND))
        meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
        if meshes:
            om = meshes[0]
            ow = np.array([list(om.matrix_world @ v.co) for v in om.data.vertices], dtype=np.float64)
            omin, omax = ow.min(axis=0), ow.max(axis=0)
            orig_info = {
                "original_blend_path": str(ORIG_BLEND),
                "original_mesh_name": om.data.name,
                "original_bbox_min_blender_xyz": [round(float(x), 6) for x in omin],
                "original_bbox_max_blender_xyz": [round(float(x), 6) for x in omax],
                "original_dimensions_blender_xyz": [round(float(x), 6) for x in (omax - omin)],
                "original_polys": len(om.data.polygons),
                "original_verts": len(om.data.vertices),
                "original_facing": analyze_anatomical_facing(ow),
            }

    # Compare axis alignment between live-pack and B3 directly via centroid/quadrant correlation
    lp_facing = analyze_anatomical_facing(lp_pos_bl)
    b3_facing = analyze_anatomical_facing(b3_pos_bl, b3_shells)

    # Check if live-pack and B3 have matching anatomical alignment
    lp_leg = np.array(lp_facing["legs_mean_xyz"][:2])
    b3_leg = np.array(b3_facing["legs_mean_xyz"][:2])
    lp_mid = np.array(lp_facing["mid_upper_mean_xyz"][:2])
    b3_mid = np.array(b3_facing["mid_upper_mean_xyz"][:2])
    lp_dir = lp_mid - lp_leg
    b3_dir = b3_mid - b3_leg
    alignment_cos = float(np.dot(lp_dir, b3_dir) / (np.linalg.norm(lp_dir) * np.linalg.norm(b3_dir) + 1e-12))

    # Git status check
    gs = subprocess.run(["git", "status", "--short"], cwd=str(REPO_ROOT), capture_output=True, text=True)
    gs_lines = [ln for ln in gs.stdout.splitlines() if ln.strip()]
    non_study_mods = [
        ln for ln in gs_lines
        if "studies/neon/" not in ln
    ]

    return {
        "live_pack_path": str(LIVE_PACK_GLB),
        "live_pack_matching_nodes": matching_nodes,
        "live_pack_glass_flag": bool(matching_nodes[0]["extras"].get("glass", False)),
        "live_pack_raw_tris": int(len(lp_tris)),
        "live_pack_raw_verts": int(len(lp_pos)),
        "live_pack_uv_layers": lp_uv_counts,
        "live_pack_bbox_min_blender_xyz": [round(float(x), 6) for x in lp_min],
        "live_pack_bbox_max_blender_xyz": [round(float(x), 6) for x in lp_max],
        "live_pack_dimensions_blender_xyz": [round(float(x), 6) for x in lp_dims],
        "live_pack_facing": lp_facing,
        "b3_facing": b3_facing,
        "orientation_cos_vs_live_pack": round(alignment_cos, 5),
        "matches_live_pack_orientation": alignment_cos > 0.98,
        "original_blend_info": orig_info,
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
        ["node", str(CHECK_SCULPT_JS), str(B3_GLB)],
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
    gltf, bin_chunk, file_bytes = load_glb_chunks(B3_GLB)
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
        })

    # Nodes & extras
    nodes_audit = []
    for idx, n in enumerate(gltf.get("nodes", [])):
        nodes_audit.append({
            "index": idx,
            "name": n.get("name"),
            "mesh": n.get("mesh"),
            "extras": n.get("extras"),
            "translation": n.get("translation"),
            "rotation": n.get("rotation"),
            "scale": n.get("scale"),
        })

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
    # Blender V = 1 - glTF V
    uv_bl = np.column_stack([uv0_gltf[:, 0], 1.0 - uv0_gltf[:, 1]])
    uv_min_bl = uv_bl.min(axis=0)
    uv_max_bl = uv_bl.max(axis=0)

    raw_glb_audit = {
        "file_bytes": file_bytes,
        "triangles": int(len(tris)),
        "raw_gltf_vertices": int(len(pos_gltf)),
        "raw_gltf_connected_shells": int(raw_comps),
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
            "min_dot_mean_vn_gn_unit": round(float(dot_mean_unit.min()), 6),
            "mean_dot_mean_vn_gn_unit": round(float(dot_mean_unit.mean()), 6),
            "min_dot_corner_vn_gn_unit": round(float(min_corner_dot.min()), 6),
            "non_unit_normals": non_unit_normals,
            "nan_normals": nan_normals,
        },
    }

    # 3. Exact 2D Sutherland-Hodgman UV overlap audit
    uv_audit = audit_uv_exact(uv0_gltf, tris)

    # 4. Welded topology, exact inter-shell gaps, and STRICT same-shell self-intersection audit
    blender_audit = audit_welded_topology_and_shells(B3_GLB)

    # 5. Live pack & original orientation/scale comparison
    live_pack_audit = audit_live_pack_and_original(pos_bl, blender_audit["shells"])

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

    check_eq("triangles", worker_metrics["triangles"], raw_glb_audit["triangles"])
    check_eq("raw_gltf_vertices", worker_metrics["raw_gltf_vertices"], raw_glb_audit["raw_gltf_vertices"])
    check_eq("raw_gltf_connected_shells", worker_metrics["raw_gltf_connected_shells"], raw_glb_audit["raw_gltf_connected_shells"])
    check_eq("welded_1e5_vertices", worker_metrics["welded_1e5_vertices"], blender_audit["welded_1e5_vertices"])
    check_eq("welded_1e5_triangles", worker_metrics["welded_1e5_triangles"], blender_audit["welded_1e5_triangles"])
    check_eq("welded_1e5_connected_shells", worker_metrics["welded_1e5_connected_shells"], blender_audit["welded_1e5_shells"])
    check_eq("materials", worker_metrics["materials"], raw_glb_audit["materials_count"])
    check_eq("embedded_images", worker_metrics["embedded_images"], raw_glb_audit["embedded_images_count"])
    check_eq("uv_layers", worker_metrics["uv_layers"], blender_audit["uv_layers_count"])
    check_eq("welded_non_manifold_edges", worker_metrics["welded_non_manifold_edges"], blender_audit["topology"]["non_manifold_edges"])
    check_eq("welded_boundary_edges", worker_metrics["welded_boundary_edges"], blender_audit["topology"]["boundary_edges"])
    check_eq("welded_wire_edges", worker_metrics["welded_wire_edges"], blender_audit["topology"]["wire_edges"])
    check_eq("welded_degenerate_faces", worker_metrics["welded_degenerate_faces"], blender_audit["topology"]["degenerate_faces"])
    check_eq("welded_loose_verts", worker_metrics["welded_loose_verts"], blender_audit["topology"]["loose_verts"])
    check_eq("welded_inward_normal_shells", worker_metrics["welded_inward_normal_shells"], blender_audit["topology"]["inverted_shells"])
    check_eq("same_shell_non_adj", worker_metrics["same_shell_non_adj"], blender_audit["same_shell_self_intersection_audit"]["same_shell_non_adj"])
    check_eq("same_shell_shared1v", worker_metrics["same_shell_shared1v"], blender_audit["same_shell_self_intersection_audit"]["same_shell_shared1v"])
    check_eq("shell_contact_components", worker_metrics["shell_contact_components"], blender_audit["bvh_inter_shell_gap_audit"]["shell_contact_components"])
    check_eq("max_shell_gap_m", worker_metrics["max_shell_gap_m"], blender_audit["bvh_inter_shell_gap_audit"]["max_shell_gap_m"], tol=1e-6)
    check_eq("exact_uv_intersections", worker_metrics["exact_uv_intersections"], uv_audit["exact_uv_intersections"])
    check_eq("zero_area_uv_tris", worker_metrics["zero_area_uv_tris"], uv_audit["zero_area_uv_tris"])
    check_eq("out_of_bounds_uvs", worker_metrics["out_of_bounds_uvs"], uv_audit["out_of_bounds_uvs"])
    check_eq("opposing_normal_faces", worker_metrics["opposing_normal_faces"], raw_glb_audit["raw_gltf_normal_audit"]["opposing_mean_vn"])
    check_eq("opposing_any_corner_faces", worker_metrics["opposing_any_corner_faces"], raw_glb_audit["raw_gltf_normal_audit"]["opposing_any_corner"])
    check_eq("min_dot_mean_vn_gn", worker_metrics["min_dot_mean_vn_gn"], raw_glb_audit["raw_gltf_normal_audit"]["min_dot_mean_vn_gn_unit"], tol=1e-4)
    check_eq("min_dot_corner_vn_gn", worker_metrics["min_dot_corner_vn_gn"], raw_glb_audit["raw_gltf_normal_audit"]["min_dot_corner_vn_gn_unit"], tol=1e-4)
    for k, axis in enumerate(("x", "y", "z")):
        check_eq(f"bbox_min_{axis}", worker_metrics["bbox_min_blender_xyz"][k], blender_audit["bbox_min_blender_xyz"][k], tol=2e-5)
        check_eq(f"bbox_max_{axis}", worker_metrics["bbox_max_blender_xyz"][k], blender_audit["bbox_max_blender_xyz"][k], tol=2e-5)
        check_eq(f"dims_{axis}", worker_metrics["dimensions_blender_xyz"][k], blender_audit["dimensions_blender_xyz"][k], tol=2e-5)

    # Evaluate gates
    extras_ok = (
        len(nodes_audit) == 1
        and isinstance(nodes_audit[0].get("extras"), dict)
        and nodes_audit[0]["extras"].get("model") == "stripe_grinner"
    )
    imgs_ok = (
        len(images_audit) == 3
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

    # Check facing convention note (compare live pack vs B3)
    b3_gaze_neg_y = live_pack_audit["b3_facing"].get("gaze_dot_neg_y", 0.0)
    facing_neg_y_component = b3_gaze_neg_y > 0.5  # mask looks predominantly toward -Y (and +X 3/4)

    gates = {
        "check_sculpt_exit_0": check_sculpt_res["exit_code"] == 0,
        "single_material": raw_glb_audit["materials_count"] == 1,
        "embedded_images_3x1024": imgs_ok,
        "extras_model_stripe_grinner": extras_ok,
        "raw_gltf_normals_zero_opposing": normals_ok,
        "topology_watertight_manifold": topo_ok,
        "shell_contact_components_eq_1_and_gap_0": contact_ok,
        "strict_same_shell_self_intersection_zero": same_shell_ok,
        "exact_uv_zero_overlap_oob_zero_area": uv_ok,
        "scale_zmin_origin_normalized": (origin_ok and zmin_ok and maxext_ok),
        "orientation_matches_live_pack_and_faces_neg_y_quadrant": (
            live_pack_audit["matches_live_pack_orientation"] and facing_neg_y_component
        ),
        "metrics_reconciliation_zero_discrepancies": len(discrepancies) == 0,
        "live_packs_untouched": live_pack_audit["live_packs_untouched"],
    }

    tech_pass = all(gates.values())

    report = {
        "qa_auditor": "Independent QA Auditor — Skewshade (stripe_grinner) Batch-3 Pilot (Post-Repair Re-Audit)",
        "asset": "Skewshade (stripe_grinner)",
        "glb_path": str(B3_GLB),
        "technical_verdict": "PASS" if tech_pass else "FAIL",
        "gates": gates,
        "check_sculpt_mjs": check_sculpt_res,
        "raw_glb_audit": raw_glb_audit,
        "uv_exact_audit": uv_audit,
        "blender_reimport_audit": blender_audit,
        "original_and_live_pack_audit": live_pack_audit,
        "metrics_reconciliation": {
            "discrepancy_count": len(discrepancies),
            "discrepancies": discrepancies,
            "dimensions_vs_live_pack": {
                "live_pack_dims_xyz": live_pack_audit["live_pack_dimensions_blender_xyz"],
                "new_dims_xyz": blender_audit["dimensions_blender_xyz"],
                "delta_m": [
                    round(blender_audit["dimensions_blender_xyz"][k] - live_pack_audit["live_pack_dimensions_blender_xyz"][k], 6)
                    for k in range(3)
                ],
                "delta_pct": [
                    round(
                        100.0 * (blender_audit["dimensions_blender_xyz"][k] - live_pack_audit["live_pack_dimensions_blender_xyz"][k])
                        / max(live_pack_audit["live_pack_dimensions_blender_xyz"][k], 1e-9),
                        3,
                    )
                    for k in range(3)
                ],
            },
        },
        "visual_audit": {
            "status": "PENDING_VISUAL_INSPECTION",
        },
    }

    out_path = QA_DIR / "qa_report.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps({
        "technical_verdict": report["technical_verdict"],
        "gates": gates,
        "tris": raw_glb_audit["triangles"],
        "raw_verts": raw_glb_audit["raw_gltf_vertices"],
        "welded_verts": blender_audit["welded_1e5_vertices"],
        "welded_shells": blender_audit["welded_1e5_shells"],
        "vram_rgba_mb": raw_glb_audit["total_vram_uncompressed_rgba_mb"],
        "vram_mips_mb": raw_glb_audit["total_vram_with_mipmaps_est_mb"],
        "topology": blender_audit["topology"],
        "shell_contact_components": blender_audit["bvh_inter_shell_gap_audit"]["shell_contact_components"],
        "max_shell_gap_m": blender_audit["bvh_inter_shell_gap_audit"]["max_shell_gap_m"],
        "neg_y_shoulder_gap_check": blender_audit["bvh_inter_shell_gap_audit"]["neg_y_shoulder_gap_check"],
        "same_shell_non_adj": blender_audit["same_shell_self_intersection_audit"]["same_shell_non_adj"],
        "same_shell_shared1v": blender_audit["same_shell_self_intersection_audit"]["same_shell_shared1v"],
        "same_shell_edge_foldback": blender_audit["same_shell_self_intersection_audit"]["same_shell_edge_foldback"],
        "same_shell_duplicate_faces": blender_audit["same_shell_self_intersection_audit"]["same_shell_duplicate_faces"],
        "uv_overlaps": uv_audit["exact_uv_intersections"],
        "uv_oob": uv_audit["out_of_bounds_uvs"],
        "uv_zero_area": uv_audit["zero_area_uv_tris"],
        "normals": raw_glb_audit["raw_gltf_normal_audit"],
        "live_pack_facing": live_pack_audit["live_pack_facing"],
        "b3_facing": live_pack_audit["b3_facing"],
        "orientation_cos_vs_live_pack": live_pack_audit["orientation_cos_vs_live_pack"],
        "discrepancies": discrepancies,
    }, indent=2))


if __name__ == "__main__":
    main()

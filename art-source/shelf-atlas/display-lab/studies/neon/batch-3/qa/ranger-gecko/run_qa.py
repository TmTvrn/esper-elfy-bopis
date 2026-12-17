#!/usr/bin/env python3
"""
Neon Batch-3 Independent QA Worker #2 — Moplurk (ranger_gecko)
Task 1: Independent Technical Audit (fresh GLB re-import + raw binary GLB parsing)

Writes ONLY inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/ranger-gecko/qa_report.json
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
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/ranger-gecko"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/ranger-gecko"
GLB_PATH = STUDY_DIR / "ranger_gecko_b3.glb"
METRICS_PATH = STUDY_DIR / "metrics.json"
ORIG_BLEND_PATH = Path("/tmp/ranger_gecko_original.blend")
LIVE_PACK_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
REPORT_PATH = QA_DIR / "qa_report.json"

FLOAT_DTYPE_MAP = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TYPE_COMP_COUNT = {
    "SCALAR": 1,
    "VEC2": 2,
    "VEC3": 3,
    "VEC4": 4,
    "MAT2": 4,
    "MAT3": 9,
    "MAT4": 16,
}


# =============================================================================
# 1. Raw Binary GLB Parsing (Zero Blender Dependency)
# =============================================================================
def parse_glb_raw(path: Path):
    data = path.read_bytes()
    if len(data) < 20:
        raise ValueError("GLB too small")
    magic, version, total_len = struct.unpack_from("<III", data, 0)
    if magic != 0x46546C67:
        raise ValueError(f"Invalid GLB magic: {hex(magic)}")
    if version != 2:
        raise ValueError(f"Unsupported GLB version: {version}")

    offset = 12
    gltf_json = None
    bin_chunk = b""
    while offset < total_len:
        chunk_len, chunk_type = struct.unpack_from("<II", data, offset)
        offset += 8
        chunk_data = data[offset : offset + chunk_len]
        offset += chunk_len
        if chunk_type == 0x4E4F534A:  # JSON
            gltf_json = json.loads(chunk_data.decode("utf-8"))
        elif chunk_type == 0x004E4942:  # BIN
            bin_chunk = chunk_data
    if gltf_json is None:
        raise ValueError("Missing JSON chunk in GLB")
    return gltf_json, bin_chunk


def read_accessor(gltf: dict, bin_chunk: bytes, acc_idx: int) -> np.ndarray:
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    comp_type = acc["componentType"]
    dtype = np.dtype(FLOAT_DTYPE_MAP[comp_type])
    n_comp = TYPE_COMP_COUNT[acc["type"]]
    count = acc["count"]
    byte_offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    elem_bytes = dtype.itemsize * n_comp
    stride = bv.get("byteStride", elem_bytes)

    if stride == elem_bytes:
        arr = np.frombuffer(bin_chunk, dtype=dtype, count=count * n_comp, offset=byte_offset)
        arr = arr.reshape((count, n_comp)) if n_comp > 1 else arr.reshape((count,))
    else:
        out = np.empty((count, n_comp), dtype=dtype)
        for i in range(count):
            off = byte_offset + i * stride
            out[i] = np.frombuffer(bin_chunk, dtype=dtype, count=n_comp, offset=off)
        arr = out if n_comp > 1 else out.reshape((count,))

    if acc.get("normalized", False):
        if comp_type == 5121:
            arr = arr.astype(np.float64) / 255.0
        elif comp_type == 5123:
            arr = arr.astype(np.float64) / 65535.0
        elif comp_type == 5122:
            arr = np.maximum(arr.astype(np.float64) / 32767.0, -1.0)
        elif comp_type == 5120:
            arr = np.maximum(arr.astype(np.float64) / 127.0, -1.0)
    return arr.copy()


def inspect_raw_glb(glb_path: Path) -> dict:
    gltf, bin_chunk = parse_glb_raw(glb_path)

    nodes = gltf.get("nodes", [])
    meshes = gltf.get("meshes", [])
    materials = gltf.get("materials", [])
    images = gltf.get("images", [])

    # Embedded image inspection via PIL
    image_details = []
    for idx, img in enumerate(images):
        bv_idx = img.get("bufferView")
        mime = img.get("mimeType", "")
        name = img.get("name", f"image_{idx}")
        if bv_idx is not None:
            bv = gltf["bufferViews"][bv_idx]
            off = bv.get("byteOffset", 0)
            blen = bv["byteLength"]
            raw_bytes = bin_chunk[off : off + blen]
            with Image.open(io.BytesIO(raw_bytes)) as pil_im:
                w, h = pil_im.size
                mode = pil_im.mode
            image_details.append({
                "index": idx,
                "name": name,
                "mimeType": mime,
                "width": w,
                "height": h,
                "mode": mode,
                "byteLength": blen,
            })
        else:
            image_details.append({
                "index": idx,
                "name": name,
                "uri": img.get("uri"),
            })

    # Node extras.model check
    node_info = []
    for idx, n in enumerate(nodes):
        node_info.append({
            "index": idx,
            "name": n.get("name"),
            "mesh": n.get("mesh"),
            "extras": n.get("extras"),
            "translation": n.get("translation"),
            "rotation": n.get("rotation"),
            "scale": n.get("scale"),
        })

    # Aggregate raw primitives
    all_pos = []
    all_nrm = []
    all_uv0 = []
    all_tris = []
    vert_offset = 0
    uv_layer_counts = []

    for m in meshes:
        for prim in m.get("primitives", []):
            attrs = prim["attributes"]
            uv_keys = sorted([k for k in attrs.keys() if k.startswith("TEXCOORD_")])
            uv_layer_counts.append(len(uv_keys))
            pos = read_accessor(gltf, bin_chunk, attrs["POSITION"]).astype(np.float64)
            nrm = read_accessor(gltf, bin_chunk, attrs["NORMAL"]).astype(np.float64)
            uv0 = read_accessor(gltf, bin_chunk, attrs["TEXCOORD_0"]).astype(np.float64)
            if "indices" in prim:
                idx_arr = read_accessor(gltf, bin_chunk, prim["indices"]).astype(np.int64)
            else:
                idx_arr = np.arange(len(pos), dtype=np.int64)
            if len(idx_arr) % 3 != 0:
                raise ValueError("Indices not divisible by 3")
            tris = idx_arr.reshape((-1, 3)) + vert_offset
            all_pos.append(pos)
            all_nrm.append(nrm)
            all_uv0.append(uv0)
            all_tris.append(tris)
            vert_offset += len(pos)

    pos = np.vstack(all_pos)
    nrm = np.vstack(all_nrm)
    uv0 = np.vstack(all_uv0)
    tris = np.vstack(all_tris)

    # -------------------------------------------------------------------------
    # Codex's EXACT Raw glTF Binary Normal Check:
    #   gn_raw = cross(b - a, c - a)
    #   mean_vn = (vn_a + vn_b + vn_c) / 3
    #   opposing_mean_vn: dot(mean_vn, cross(b - a, c - a)) <= 0
    #   opposing_any_corner: min(dot(vn_i, cross(b - a, c - a))) <= 0
    # -------------------------------------------------------------------------
    a = pos[tris[:, 0]]
    b = pos[tris[:, 1]]
    c = pos[tris[:, 2]]
    gn_raw = np.cross(b - a, c - a)
    gn_len = np.linalg.norm(gn_raw, axis=1)
    zero_geo_area_tris = int(np.sum(gn_len <= 1e-12))
    gn_unit = gn_raw / np.maximum(gn_len[:, None], 1e-30)

    vn_a = nrm[tris[:, 0]]
    vn_b = nrm[tris[:, 1]]
    vn_c = nrm[tris[:, 2]]
    mean_vn = (vn_a + vn_b + vn_c) / 3.0
    mean_vn_len = np.linalg.norm(mean_vn, axis=1)
    mean_vn_unit = mean_vn / np.maximum(mean_vn_len[:, None], 1e-30)

    dot_mean_raw = np.einsum("ij,ij->i", mean_vn, gn_raw)
    dot_a_raw = np.einsum("ij,ij->i", vn_a, gn_raw)
    dot_b_raw = np.einsum("ij,ij->i", vn_b, gn_raw)
    dot_c_raw = np.einsum("ij,ij->i", vn_c, gn_raw)

    opposing_mean_vn = int(np.sum(dot_mean_raw <= 0.0))
    opposing_any_corner = int(np.sum((dot_a_raw <= 0.0) | (dot_b_raw <= 0.0) | (dot_c_raw <= 0.0)))

    vn_a_u = vn_a / np.maximum(np.linalg.norm(vn_a, axis=1, keepdims=True), 1e-30)
    vn_b_u = vn_b / np.maximum(np.linalg.norm(vn_b, axis=1, keepdims=True), 1e-30)
    vn_c_u = vn_c / np.maximum(np.linalg.norm(vn_c, axis=1, keepdims=True), 1e-30)
    dot_unit_mean = np.einsum("ij,ij->i", mean_vn_unit, gn_unit)
    dot_corners_u = np.stack([
        np.einsum("ij,ij->i", vn_a_u, gn_unit),
        np.einsum("ij,ij->i", vn_b_u, gn_unit),
        np.einsum("ij,ij->i", vn_c_u, gn_unit),
    ], axis=1)

    nrm_norms = np.linalg.norm(nrm, axis=1)
    non_unit_normals = int(np.sum(np.abs(nrm_norms - 1.0) > 1e-3))
    nan_normals = int(np.sum(~np.isfinite(nrm)))

    # glTF Y-up -> Blender Z-up bbox: (x, y, z)_gltf -> (x, -z, y)_blender
    gltf_min = pos.min(axis=0)
    gltf_max = pos.max(axis=0)
    bl_pos = np.stack([pos[:, 0], -pos[:, 2], pos[:, 1]], axis=1)
    bl_min = bl_pos.min(axis=0)
    bl_max = bl_pos.max(axis=0)

    return {
        "file_size_bytes": glb_path.stat().st_size,
        "triangles": int(len(tris)),
        "raw_gltf_vertices": int(len(pos)),
        "materials_count": len(materials),
        "material_names": [m.get("name") for m in materials],
        "uv_layers": max(uv_layer_counts) if uv_layer_counts else 0,
        "embedded_images_count": len(images),
        "embedded_images": image_details,
        "nodes": node_info,
        "gltf_bbox_min": [round(float(x), 6) for x in gltf_min],
        "gltf_bbox_max": [round(float(x), 6) for x in gltf_max],
        "blender_bbox_min_from_raw": [round(float(x), 6) for x in bl_min],
        "blender_bbox_max_from_raw": [round(float(x), 6) for x in bl_max],
        "raw_normal_audit": {
            "opposing_mean_vn": opposing_mean_vn,
            "opposing_any_corner": opposing_any_corner,
            "zero_geo_area_tris": zero_geo_area_tris,
            "min_unit_mean_vn_dot_gn": round(float(np.min(dot_unit_mean)), 6),
            "mean_unit_mean_vn_dot_gn": round(float(np.mean(dot_unit_mean)), 6),
            "min_corner_vn_dot_gn": round(float(np.min(dot_corners_u)), 6),
            "non_unit_normals": non_unit_normals,
            "nan_normals": nan_normals,
        },
        "_uv0": uv0,
        "_tris": tris,
    }


# =============================================================================
# 2. Independent Exact 2D UV Overlap Check (Sutherland-Hodgman Polygon Clipping)
# =============================================================================
def poly_area_2d(pts: list) -> float:
    n = len(pts)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % n]
        s += x0 * y1 - x1 * y0
    return 0.5 * abs(s)


def sutherland_hodgman_clip_tri(subj: list, clip_tri: list) -> float:
    """
    Exact Sutherland-Hodgman polygon clipping of 2D triangle `subj`
    against 2D triangle `clip_tri`. Returns exact clipped overlap area.
    """
    (cx0, cy0), (cx1, cy1), (cx2, cy2) = clip_tri
    signed2 = (cx1 - cx0) * (cy2 - cy0) - (cy1 - cy0) * (cx2 - cx0)
    if abs(signed2) <= 1e-18:
        return 0.0
    if signed2 < 0.0:
        clip_pts = [clip_tri[0], clip_tri[2], clip_tri[1]]
    else:
        clip_pts = list(clip_tri)

    output = list(subj)
    for i in range(3):
        if not output:
            return 0.0
        ax, ay = clip_pts[i]
        bx, by = clip_pts[(i + 1) % 3]
        ex, ey = bx - ax, by - ay

        inp = output
        output = []
        s_x, s_y = inp[-1]
        s_in = (ex * (s_y - ay) - ey * (s_x - ax)) >= -1e-15

        for p_x, p_y in inp:
            p_in = (ex * (p_y - ay) - ey * (p_x - ax)) >= -1e-15
            if p_in:
                if not s_in:
                    dx, dy = p_x - s_x, p_y - s_y
                    denom = ex * dy - ey * dx
                    if abs(denom) > 1e-20:
                        t = ((ax - s_x) * ey - (ay - s_y) * ex) / (-denom)
                        t = max(0.0, min(1.0, t))
                        output.append((s_x + t * dx, s_y + t * dy))
                output.append((p_x, p_y))
            elif s_in:
                dx, dy = p_x - s_x, p_y - s_y
                denom = ex * dy - ey * dx
                if abs(denom) > 1e-20:
                    t = ((ax - s_x) * ey - (ay - s_y) * ex) / (-denom)
                    t = max(0.0, min(1.0, t))
                    output.append((s_x + t * dx, s_y + t * dy))
            s_x, s_y, s_in = p_x, p_y, p_in

    return poly_area_2d(output)


def self_test_sutherland_hodgman():
    # Overlapping unit square halves -> exact area 0.25
    t1 = [(0.0, 0.0), (1.0, 0.0), (0.0, 1.0)]
    t2 = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0)]
    assert abs(sutherland_hodgman_clip_tri(t1, t2) - 0.25) < 1e-12
    # Shared-edge non-overlapping triangles -> exact area 0.0
    t3 = [(1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    assert sutherland_hodgman_clip_tri(t1, t3) < 1e-12


def audit_uv_exact(uv0: np.ndarray, tris: np.ndarray, area_thresh: float = 1e-10) -> dict:
    self_test_sutherland_hodgman()

    uv_tris = uv0[tris]  # (N, 3, 2)
    n_tris = len(uv_tris)

    u_vals = uv0[:, 0]
    v_vals_gltf = uv0[:, 1]
    v_vals_bl = 1.0 - uv0[:, 1]

    oob_mask = (u_vals < -1e-7) | (u_vals > 1.0 + 1e-7) | (v_vals_gltf < -1e-7) | (v_vals_gltf > 1.0 + 1e-7)
    oob_uvs = int(np.sum(oob_mask))

    e1 = uv_tris[:, 1] - uv_tris[:, 0]
    e2 = uv_tris[:, 2] - uv_tris[:, 0]
    tri_areas = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    zero_area_uv_tris = int(np.sum(tri_areas <= area_thresh))
    total_uv_area = float(np.sum(tri_areas))
    min_uv_area = float(np.min(tri_areas))

    min_u = uv_tris[:, :, 0].min(axis=1)
    max_u = uv_tris[:, :, 0].max(axis=1)
    min_v = uv_tris[:, :, 1].min(axis=1)
    max_v = uv_tris[:, :, 1].max(axis=1)

    eps = 1e-12
    candidate_pairs = 0
    overlap_pairs = []
    max_overlap_area = 0.0

    tri_tuples = [
        [(float(t[0, 0]), float(t[0, 1])), (float(t[1, 0]), float(t[1, 1])), (float(t[2, 0]), float(t[2, 1]))]
        for t in uv_tris
    ]

    for i in range(n_tris - 1):
        j_mask = (
            (max_u[i] > min_u[i + 1 :] + eps)
            & (min_u[i] < max_u[i + 1 :] - eps)
            & (max_v[i] > min_v[i + 1 :] + eps)
            & (min_v[i] < max_v[i + 1 :] - eps)
        )
        js = np.nonzero(j_mask)[0] + (i + 1)
        if len(js) == 0:
            continue
        candidate_pairs += int(len(js))
        ti = tri_tuples[i]
        for j in js:
            area = sutherland_hodgman_clip_tri(ti, tri_tuples[int(j)])
            if area > max_overlap_area:
                max_overlap_area = area
            if area > area_thresh:
                overlap_pairs.append((i, int(j), area))

    return {
        "total_uv_triangles": n_tris,
        "candidate_aabb_pairs_tested": candidate_pairs,
        "exact_uv_intersections": len(overlap_pairs),
        "max_overlap_area": max_overlap_area,
        "zero_area_uv_tris": zero_area_uv_tris,
        "min_uv_tri_area": min_uv_area,
        "total_uv_area_coverage": round(total_uv_area, 6),
        "oob_uvs": oob_uvs,
        "uv_bounds_min_blender": [round(float(u_vals.min()), 6), round(float(v_vals_bl.min()), 6)],
        "uv_bounds_max_blender": [round(float(u_vals.max()), 6), round(float(v_vals_bl.max()), 6)],
        "uv_bounds_min_gltf": [round(float(u_vals.min()), 6), round(float(v_vals_gltf.min()), 6)],
        "uv_bounds_max_gltf": [round(float(u_vals.max()), 6), round(float(v_vals_gltf.max()), 6)],
        "sample_overlaps": overlap_pairs[:10],
    }


# =============================================================================
# 3. Fresh Blender GLB Re-Import Topology, Shells & BVH Inter-Shell Gap Audit
# =============================================================================
def connected_components_from_bmesh(bm: bmesh.types.BMesh):
    bm.faces.ensure_lookup_table()
    bm.verts.ensure_lookup_table()
    visited = set()
    components = []
    for f in bm.faces:
        if f.index in visited:
            continue
        comp_faces = []
        q = deque([f])
        visited.add(f.index)
        while q:
            cur = q.popleft()
            comp_faces.append(cur)
            for v in cur.verts:
                for lf in v.link_faces:
                    if lf.index not in visited:
                        visited.add(lf.index)
                        q.append(lf)
        components.append(comp_faces)
    return components


def build_bvh_for_faces(faces):
    vert_map = {}
    coords = []
    polys = []
    for f in faces:
        f_idx = []
        for v in f.verts:
            if v.index not in vert_map:
                vert_map[v.index] = len(coords)
                coords.append(v.co.copy())
            f_idx.append(vert_map[v.index])
        if len(f_idx) == 3:
            polys.append(tuple(f_idx))
        else:
            for k in range(1, len(f_idx) - 1):
                polys.append((f_idx[0], f_idx[k], f_idx[k + 1]))
    bvh = BVHTree.FromPolygons(coords, polys, all_triangles=True)
    return bvh, coords, polys


def aabb_distance(min_a, max_a, min_b, max_b) -> float:
    sq = 0.0
    for k in range(3):
        if max_a[k] < min_b[k]:
            d = min_b[k] - max_a[k]
            sq += d * d
        elif max_b[k] < min_a[k]:
            d = min_a[k] - max_b[k]
            sq += d * d
    return math.sqrt(sq)


def min_distance_between_shells(bvh_a, coords_a, polys_a, bvh_b, coords_b, polys_b) -> float:
    if bvh_a.overlap(bvh_b):
        return 0.0

    best = float("inf")
    for co in coords_a:
        _, _, _, d = bvh_b.find_nearest(co)
        if d is not None and d < best:
            best = d
    for i0, i1, i2 in polys_a:
        p0, p1, p2 = coords_a[i0], coords_a[i1], coords_a[i2]
        for pt in ((p0 + p1) * 0.5, (p1 + p2) * 0.5, (p2 + p0) * 0.5, (p0 + p1 + p2) / 3.0):
            _, _, _, d = bvh_b.find_nearest(pt)
            if d is not None and d < best:
                best = d
    for co in coords_b:
        _, _, _, d = bvh_a.find_nearest(co)
        if d is not None and d < best:
            best = d
    for i0, i1, i2 in polys_b:
        p0, p1, p2 = coords_b[i0], coords_b[i1], coords_b[i2]
        for pt in ((p0 + p1) * 0.5, (p1 + p2) * 0.5, (p2 + p0) * 0.5, (p0 + p1 + p2) / 3.0):
            _, _, _, d = bvh_a.find_nearest(pt)
            if d is not None and d < best:
                best = d
    return float(best)


def audit_blender_reimport(glb_path: Path) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if len(mesh_objs) != 1:
        raise RuntimeError(f"Expected 1 mesh object on re-import, found {len(mesh_objs)}: {[o.name for o in mesh_objs]}")
    obj = mesh_objs[0]
    me = obj.data
    mw = obj.matrix_world

    world_verts = [mw @ v.co for v in me.vertices]
    xs = [v.x for v in world_verts]
    ys = [v.y for v in world_verts]
    zs = [v.z for v in world_verts]
    bbox_min = [min(xs), min(ys), min(zs)]
    bbox_max = [max(xs), max(ys), max(zs)]
    dims = [bbox_max[i] - bbox_min[i] for i in range(3)]
    max_extent = max(dims)

    obj_extras = {k: obj[k] for k in obj.keys() if k != "_RNA_UI"}

    # Raw (unwelded) bmesh in world space
    bm_raw = bmesh.new()
    bm_raw.from_mesh(me)
    bm_raw.transform(mw)
    bm_raw.verts.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()
    raw_verts_count = len(bm_raw.verts)
    raw_faces_count = len(bm_raw.faces)
    raw_tris_count = sum(len(f.verts) - 2 for f in bm_raw.faces)
    raw_components = connected_components_from_bmesh(bm_raw)
    raw_components_count = len(raw_components)
    bm_raw.free()

    # Position-welded bmesh (dist=1e-5) in world space
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.transform(mw)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    seen_face_keys = set()
    duplicate_faces = 0
    degenerate_faces = 0
    for f in bm.faces:
        v_ids = tuple(sorted(v.index for v in f.verts))
        if len(set(v_ids)) < 3 or f.calc_area() <= 1e-10:
            degenerate_faces += 1
        if v_ids in seen_face_keys:
            duplicate_faces += 1
        else:
            seen_face_keys.add(v_ids)

    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0)
    wire_edges = sum(1 for e in bm.edges if len(e.link_faces) == 0)
    boundary_edges = sum(1 for e in bm.edges if len(e.link_faces) == 1)
    edges_gt2 = sum(1 for e in bm.edges if len(e.link_faces) > 2)
    edges_2_nonmanifold = sum(1 for e in bm.edges if len(e.link_faces) == 2 and not e.is_manifold)
    non_manifold_edges = edges_gt2 + edges_2_nonmanifold

    shells = connected_components_from_bmesh(bm)
    shell_records = []
    shell_bvhs = []
    shell_aabbs = []
    inverted_shells = 0

    for s_idx, comp_faces in enumerate(shells):
        s_verts = {v for f in comp_faces for v in f.verts}
        s_edges = {e for f in comp_faces for e in f.edges}
        s_b = sum(1 for e in s_edges if len(e.link_faces) == 1)
        s_nm = sum(1 for e in s_edges if len(e.link_faces) > 2 or (len(e.link_faces) == 2 and not e.is_manifold))
        s_w = sum(1 for e in s_edges if len(e.link_faces) == 0)
        is_closed = (s_b == 0 and s_nm == 0 and s_w == 0)

        signed_vol = 0.0
        for f in comp_faces:
            vs = [v.co for v in f.verts]
            for k in range(1, len(vs) - 1):
                signed_vol += vs[0].dot(vs[k].cross(vs[k + 1])) / 6.0

        if is_closed and signed_vol <= 0.0:
            inverted_shells += 1

        s_xs = [v.co.x for v in s_verts]
        s_ys = [v.co.y for v in s_verts]
        s_zs = [v.co.z for v in s_verts]
        smin = (min(s_xs), min(s_ys), min(s_zs))
        smax = (max(s_xs), max(s_ys), max(s_zs))
        shell_aabbs.append((smin, smax))
        shell_records.append({
            "shell_index": s_idx,
            "triangles": len(comp_faces),
            "vertices": len(s_verts),
            "is_closed": is_closed,
            "signed_volume": round(float(signed_vol), 8),
            "inverted": bool(is_closed and signed_vol <= 0.0),
            "bbox_min": [round(smin[0], 5), round(smin[1], 5), round(smin[2], 5)],
            "bbox_max": [round(smax[0], 5), round(smax[1], 5), round(smax[2], 5)],
        })
        shell_bvhs.append(build_bvh_for_faces(comp_faces))

    # Exact BVH inter-shell gap audit with AABB lower-bound pruning
    n_shells = len(shells)
    dist_cache = {}

    def get_pair_dist(i: int, j: int) -> float:
        key = (i, j) if i < j else (j, i)
        if key not in dist_cache:
            dist_cache[key] = min_distance_between_shells(*shell_bvhs[key[0]], *shell_bvhs[key[1]])
        return dist_cache[key]

    # 1. Exact <= 1.5 cm proximity graph (every pair with aabb_dist <= 0.015 is evaluated exactly)
    adj = defaultdict(list)
    for i in range(n_shells):
        min_i, max_i = shell_aabbs[i]
        for j in range(i + 1, n_shells):
            if aabb_distance(min_i, max_i, *shell_aabbs[j]) <= 0.015:
                d = get_pair_dist(i, j)
                if d <= 0.015:
                    adj[i].append(j)
                    adj[j].append(i)

    main_idx = max(range(n_shells), key=lambda i: shell_records[i]["triangles"])
    reached = set([main_idx])
    q = deque([main_idx])
    while q:
        cur = q.popleft()
        for nxt in adj[cur]:
            if nxt not in reached:
                reached.add(nxt)
                q.append(nxt)

    # 2. Exact nearest-other-shell distance for every shell (sorted by AABB lower bound)
    floating_shells_count = 0
    max_shell_gap_m = 0.0
    max_gap_shell_idx = -1
    for i in range(n_shells):
        min_i, max_i = shell_aabbs[i]
        candidates = []
        for j in range(n_shells):
            if j == i:
                continue
            candidates.append((aabb_distance(min_i, max_i, *shell_aabbs[j]), j))
        candidates.sort(key=lambda x: x[0])

        best = float("inf")
        nearest_j = -1
        for lb, j in candidates:
            if lb >= best:
                break
            d = get_pair_dist(i, j)
            if d < best:
                best = d
                nearest_j = j
                if best == 0.0:
                    break

        nearest_other = 0.0 if best == float("inf") else best
        if nearest_other > max_shell_gap_m:
            max_shell_gap_m = nearest_other
            max_gap_shell_idx = i

        is_floating = (i not in reached) or (nearest_other > 0.015)
        if is_floating:
            floating_shells_count += 1
        shell_records[i]["nearest_other_shell_idx"] = nearest_j
        shell_records[i]["nearest_other_shell_m"] = round(nearest_other, 6)
        shell_records[i]["connected_to_main_within_1_5cm"] = (i in reached)
        shell_records[i]["floating_gt_1_5cm"] = is_floating

    # Also compute exact inter-component MST gap if any disconnected components existed
    # (if len(reached) == n_shells, every shell is connected to main body within <= 1.5 cm)
    uv_layer_names = [u.name for u in me.uv_layers]
    pos_welded_verts_count = len(bm.verts)
    bm.free()

    return {
        "object_name": obj.name,
        "origin_world": [round(float(x), 6) for x in obj.location],
        "rotation_euler": [round(float(x), 6) for x in obj.rotation_euler],
        "scale": [round(float(x), 6) for x in obj.scale],
        "object_extras": obj_extras,
        "materials_count": len(me.materials),
        "material_names": [m.name if m else None for m in me.materials],
        "uv_layers_count": len(uv_layer_names),
        "uv_layer_names": uv_layer_names,
        "raw_vertices": raw_verts_count,
        "raw_faces": raw_faces_count,
        "raw_triangles": raw_tris_count,
        "raw_components": raw_components_count,
        "position_welded_vertices": pos_welded_verts_count,
        "position_welded_shells": n_shells,
        "duplicate_faces": duplicate_faces,
        "non_manifold_edges": non_manifold_edges,
        "edges_gt2_faces": edges_gt2,
        "edges_2faces_winding_mismatch": edges_2_nonmanifold,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "inverted_shells": inverted_shells,
        "main_shell_index": main_idx,
        "shells_connected_to_main_within_1_5cm": len(reached),
        "floating_shells_gt_1_5cm": floating_shells_count,
        "max_shell_gap_m": round(max_shell_gap_m, 6),
        "max_gap_shell_index": max_gap_shell_idx,
        "bbox_min_blender_xyz": [round(x, 6) for x in bbox_min],
        "bbox_max_blender_xyz": [round(x, 6) for x in bbox_max],
        "dimensions_blender_xyz": [round(x, 6) for x in dims],
        "max_extent": round(max_extent, 6),
        "z_min_is_zero": abs(bbox_min[2]) <= 1e-5,
        "max_extent_is_one": abs(max_extent - 1.0) <= 1e-5,
        "origin_is_zero": all(abs(x) <= 1e-5 for x in obj.location),
        "shells_summary_top_gaps": sorted(shell_records, key=lambda r: -r["nearest_other_shell_m"])[:10],
        "shells_count": len(shell_records),
    }


# =============================================================================
# 4. Original Pack Mesh & Live Pack Verification
# =============================================================================
def audit_live_pack_and_original() -> dict:
    pack_gltf, pack_bin = parse_glb_raw(LIVE_PACK_PATH)
    matching_nodes = [
        {
            "name": n.get("name"),
            "mesh": n.get("mesh"),
            "extras": n.get("extras"),
        }
        for n in pack_gltf.get("nodes", [])
        if (n.get("name", "").startswith("ranger_gecko")
            or (n.get("extras") or {}).get("model") == "ranger_gecko")
    ]
    has_shell_node = any(
        (n.get("name") or "").endswith("_shell") or (n.get("extras") or {}).get("glass") is True
        for n in matching_nodes
    )
    glass_is_false = (
        len(matching_nodes) == 1
        and (matching_nodes[0].get("extras") or {}).get("glass") is False
        and not has_shell_node
    )

    live_raw_tris = 0
    live_unique_tris = 0
    if matching_nodes:
        m_idx = matching_nodes[0]["mesh"]
        prim = pack_gltf["meshes"][m_idx]["primitives"][0]
        p_pos = read_accessor(pack_gltf, pack_bin, prim["attributes"]["POSITION"]).astype(np.float64)
        p_idx = read_accessor(pack_gltf, pack_bin, prim["indices"]).astype(np.int64).reshape((-1, 3))
        live_raw_tris = int(len(p_idx))
        q_pos = np.round(p_pos * 1e5).astype(np.int64)
        seen_live = set()
        for tri in p_idx:
            pts = sorted((tuple(q_pos[tri[0]]), tuple(q_pos[tri[1]]), tuple(q_pos[tri[2]])))
            if len(set(pts)) == 3:
                seen_live.add(tuple(pts))
        live_unique_tris = len(seen_live)

    # Original .blend inspection
    bpy.ops.wm.open_mainfile(filepath=str(ORIG_BLEND_PATH))
    orig_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    all_pts = []
    orig_blend_tris = 0
    orig_shells = 0
    for o in orig_meshes:
        me = o.data
        mw = o.matrix_world
        for v in me.vertices:
            all_pts.append(mw @ v.co)
        bm = bmesh.new()
        bm.from_mesh(me)
        bm.transform(mw)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        orig_blend_tris += len(bm.faces)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        orig_shells += len(connected_components_from_bmesh(bm))
        bm.free()

    oxs = [p.x for p in all_pts]
    oys = [p.y for p in all_pts]
    ozs = [p.z for p in all_pts]
    o_min = [min(oxs), min(oys), min(ozs)]
    o_max = [max(oxs), max(oys), max(ozs)]
    o_dims = [o_max[i] - o_min[i] for i in range(3)]

    return {
        "live_pack_path": str(LIVE_PACK_PATH.relative_to(REPO_ROOT)),
        "live_pack_matching_nodes": matching_nodes,
        "glass_is_false": glass_is_false,
        "no_shell_mesh_needed": not has_shell_node,
        "live_pack_raw_triangles": live_raw_tris,
        "live_pack_unique_triangles": live_unique_tris,
        "live_pack_dup_percent": round(100.0 * (1.0 - live_unique_tris / max(live_raw_tris, 1)), 2),
        "original_blend_mesh_count": len(orig_meshes),
        "original_blend_imported_triangles": orig_blend_tris,
        "original_blend_position_welded_shells": orig_shells,
        "original_bbox_min": [round(x, 5) for x in o_min],
        "original_bbox_max": [round(x, 5) for x in o_max],
        "original_dimensions_xyz": [round(x, 5) for x in o_dims],
    }


def check_git_cleanliness() -> dict:
    status = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "status", "--porcelain"],
        capture_output=True, text=True, check=True,
    )
    lines = [ln for ln in status.stdout.splitlines() if ln.strip()]
    modified_tracked = [ln for ln in lines if not ln.startswith("??")]
    # Prior committed studies and live packs are tracked; check specifically for any tracked modifications
    # Also check git status on scenery/ and prior study folders
    live_packs_status = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "status", "--porcelain", "--", "art-source/shelf-atlas/display-lab/scenery"],
        capture_output=True, text=True, check=True,
    )
    live_packs_dirty = [ln for ln in live_packs_status.stdout.splitlines() if ln.strip()]
    return {
        "git_status_lines": lines,
        "modified_tracked_files": modified_tracked,
        "live_packs_dirty": live_packs_dirty,
        "prior_studies_and_live_packs_untouched": (len(modified_tracked) == 0 and len(live_packs_dirty) == 0),
    }


# =============================================================================
# 5. Reconcile Against Worker metrics.json
# =============================================================================
def reconcile_metrics(worker_metrics: dict, raw_audit: dict, uv_audit: dict, bl_audit: dict, pack_audit: dict, check_sculpt_rc: int) -> dict:
    checks = []

    def cmp_exact(field, worker_val, qa_val):
        match = (worker_val == qa_val)
        checks.append({"field": field, "worker": worker_val, "qa": qa_val, "match": match})

    def cmp_float(field, worker_val, qa_val, tol=1e-4):
        match = (worker_val is not None) and (abs(float(worker_val) - float(qa_val)) <= tol)
        checks.append({
            "field": field,
            "worker": worker_val,
            "qa": qa_val,
            "diff": None if worker_val is None else round(abs(float(worker_val) - float(qa_val)), 8),
            "tol": tol,
            "match": match,
        })

    def cmp_vec(field, worker_vec, qa_vec, tol=1e-4):
        if worker_vec is None:
            checks.append({"field": field, "worker": None, "qa": qa_vec, "match": False})
            return
        diffs = [round(abs(float(a) - float(b)), 8) for a, b in zip(worker_vec, qa_vec)]
        match = all(d <= tol for d in diffs)
        checks.append({
            "field": field,
            "worker": worker_vec,
            "qa": qa_vec,
            "diffs": diffs,
            "tol": tol,
            "match": match,
        })

    cmp_exact("model", worker_metrics.get("model"), (raw_audit["nodes"][0].get("extras") or {}).get("model"))
    cmp_exact("triangles", worker_metrics.get("triangles"), raw_audit["triangles"])
    cmp_exact("triangles_blender_reimport", worker_metrics.get("triangles"), bl_audit["raw_triangles"])
    cmp_exact("raw_gltf_vertices", worker_metrics.get("raw_gltf_vertices"), raw_audit["raw_gltf_vertices"])
    cmp_exact("position_welded_vertices", worker_metrics.get("position_welded_vertices"), bl_audit["position_welded_vertices"])
    cmp_exact("raw_components", worker_metrics.get("raw_components"), bl_audit["raw_components"])
    cmp_exact("position_welded_shells", worker_metrics.get("position_welded_shells"), bl_audit["position_welded_shells"])
    cmp_exact("materials", worker_metrics.get("materials"), raw_audit["materials_count"])
    cmp_exact("uv_layers", worker_metrics.get("uv_layers"), raw_audit["uv_layers"])
    cmp_exact("embedded_images", worker_metrics.get("embedded_images"), raw_audit["embedded_images_count"])
    cmp_exact("non_manifold_edges", worker_metrics.get("non_manifold_edges"), bl_audit["non_manifold_edges"])
    cmp_exact("boundary_edges", worker_metrics.get("boundary_edges"), bl_audit["boundary_edges"])
    cmp_exact("wire_edges", worker_metrics.get("wire_edges"), bl_audit["wire_edges"])
    cmp_exact("degenerate_faces", worker_metrics.get("degenerate_faces"), bl_audit["degenerate_faces"])
    cmp_exact("loose_verts", worker_metrics.get("loose_verts"), bl_audit["loose_verts"])
    cmp_exact("inverted_shells", worker_metrics.get("inverted_shells"), bl_audit["inverted_shells"])
    cmp_exact("exact_uv_intersections", worker_metrics.get("exact_uv_intersections"), uv_audit["exact_uv_intersections"])
    cmp_exact("zero_area_uv_tris", worker_metrics.get("zero_area_uv_tris"), uv_audit["zero_area_uv_tris"])
    cmp_exact("oob_uvs", worker_metrics.get("oob_uvs"), uv_audit["oob_uvs"])
    cmp_exact("opposing_normal_faces", worker_metrics.get("opposing_normal_faces"), raw_audit["raw_normal_audit"]["opposing_mean_vn"])
    cmp_exact("opposing_any_corner_faces", worker_metrics.get("opposing_any_corner_faces"), raw_audit["raw_normal_audit"]["opposing_any_corner"])
    cmp_float("min_unit_mean_vn_dot_gn", worker_metrics.get("min_unit_mean_vn_dot_gn"), raw_audit["raw_normal_audit"]["min_unit_mean_vn_dot_gn"], tol=1e-4)
    cmp_float("min_corner_vn_dot_gn", worker_metrics.get("min_corner_vn_dot_gn"), raw_audit["raw_normal_audit"]["min_corner_vn_dot_gn"], tol=1e-4)
    cmp_vec("bbox_min_blender_xyz", worker_metrics.get("bbox_min_blender_xyz"), bl_audit["bbox_min_blender_xyz"], tol=1e-4)
    cmp_vec("bbox_max_blender_xyz", worker_metrics.get("bbox_max_blender_xyz"), bl_audit["bbox_max_blender_xyz"], tol=1e-4)
    cmp_vec("dimensions_blender_xyz", worker_metrics.get("dimensions_blender_xyz"), bl_audit["dimensions_blender_xyz"], tol=1e-4)
    cmp_vec("origin_world", worker_metrics.get("origin_world"), bl_audit["origin_world"], tol=1e-5)
    cmp_vec("uv_bounds_min", worker_metrics.get("uv_bounds_min"), uv_audit["uv_bounds_min_blender"], tol=5e-3)
    cmp_vec("uv_bounds_max", worker_metrics.get("uv_bounds_max"), uv_audit["uv_bounds_max_blender"], tol=5e-3)
    cmp_exact("check_sculpt_exit_code", worker_metrics.get("check_sculpt_exit_code"), check_sculpt_rc)

    # Also reconcile comparison_vs_original claims
    cvo = worker_metrics.get("comparison_vs_original") or {}
    if "original_raw_glb_triangles" in cvo:
        cmp_exact("comparison_vs_original.original_raw_glb_triangles", cvo["original_raw_glb_triangles"], pack_audit["live_pack_raw_triangles"])
    if "original_unique_triangles" in cvo:
        cmp_exact("comparison_vs_original.original_unique_triangles", cvo["original_unique_triangles"], pack_audit["live_pack_unique_triangles"])
    if "original_shells" in cvo:
        cmp_exact("comparison_vs_original.original_shells", cvo["original_shells"], pack_audit["original_blend_position_welded_shells"])
    if "original_dimensions_xyz" in cvo:
        cmp_vec("comparison_vs_original.original_dimensions_xyz", cvo["original_dimensions_xyz"], pack_audit["original_dimensions_xyz"], tol=1e-4)

    discrepancies = [c for c in checks if not c["match"]]
    return {
        "total_fields_checked": len(checks),
        "discrepancy_count": len(discrepancies),
        "discrepancies": discrepancies,
        "all_checks": checks,
    }


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    worker_metrics = json.loads(METRICS_PATH.read_text())

    # 1. check-sculpt.mjs
    cs = subprocess.run(
        ["node", str(CHECK_SCULPT), str(GLB_PATH)],
        capture_output=True, text=True,
    )
    check_sculpt_res = {
        "exit_code": cs.returncode,
        "stdout": [ln for ln in cs.stdout.splitlines() if ln.strip()],
        "stderr": [ln for ln in cs.stderr.splitlines() if ln.strip()],
    }

    # 2. Raw GLB binary audit + raw normal check
    raw_audit = inspect_raw_glb(GLB_PATH)
    uv0 = raw_audit.pop("_uv0")
    tris = raw_audit.pop("_tris")

    # 3. Exact 2D UV overlap check (Sutherland-Hodgman)
    uv_audit = audit_uv_exact(uv0, tris, area_thresh=1e-10)

    # 4. Fresh Blender re-import topology & BVH shell gap audit
    bl_audit = audit_blender_reimport(GLB_PATH)

    # 5. Live pack & original mesh audit
    pack_audit = audit_live_pack_and_original()

    # 6. Git cleanliness
    git_audit = check_git_cleanliness()

    # 7. Reconciliation against worker metrics.json
    reconciliation = reconcile_metrics(worker_metrics, raw_audit, uv_audit, bl_audit, pack_audit, cs.returncode)

    # 8. Dimension comparison vs original pack
    orig_dims = pack_audit["original_dimensions_xyz"]
    new_dims = bl_audit["dimensions_blender_xyz"]
    dim_deltas = [round(new_dims[i] - orig_dims[i], 5) for i in range(3)]
    dim_pct = [round(100.0 * (new_dims[i] - orig_dims[i]) / orig_dims[i], 2) for i in range(3)]

    # Overall Technical Gate
    all_images_3x1024 = (
        raw_audit["embedded_images_count"] == 3
        and all(im.get("width") == 1024 and im.get("height") == 1024 for im in raw_audit["embedded_images"])
    )
    node_extras_ok = (
        len(raw_audit["nodes"]) >= 1
        and (raw_audit["nodes"][0].get("extras") or {}).get("model") == "ranger_gecko"
    )
    gates = {
        "check_sculpt_exit_0": cs.returncode == 0,
        "materials_eq_1": raw_audit["materials_count"] == 1 and bl_audit["materials_count"] == 1,
        "embedded_images_3x1024": all_images_3x1024,
        "node_extras_model_ranger_gecko": node_extras_ok,
        "max_extent_eq_1": bl_audit["max_extent_is_one"],
        "z_min_eq_0": bl_audit["z_min_is_zero"],
        "origin_eq_0_0_0": bl_audit["origin_is_zero"],
        "topology_clean_NM0_B0_W0_deg0_loose0_inv0_dup0": (
            bl_audit["non_manifold_edges"] == 0
            and bl_audit["boundary_edges"] == 0
            and bl_audit["wire_edges"] == 0
            and bl_audit["degenerate_faces"] == 0
            and bl_audit["loose_verts"] == 0
            and bl_audit["inverted_shells"] == 0
            and bl_audit["duplicate_faces"] == 0
        ),
        "floating_shells_gt_1_5cm_eq_0": bl_audit["floating_shells_gt_1_5cm"] == 0,
        "exact_uv_overlaps_eq_0": uv_audit["exact_uv_intersections"] == 0,
        "zero_area_uv_tris_eq_0": uv_audit["zero_area_uv_tris"] == 0,
        "oob_uvs_eq_0": uv_audit["oob_uvs"] == 0,
        "raw_normal_opposing_mean_vn_eq_0": raw_audit["raw_normal_audit"]["opposing_mean_vn"] == 0,
        "raw_normal_opposing_any_corner_eq_0": raw_audit["raw_normal_audit"]["opposing_any_corner"] == 0,
        "live_pack_glass_false_no_shell": pack_audit["glass_is_false"] and pack_audit["no_shell_mesh_needed"],
        "prior_studies_and_live_packs_untouched": git_audit["prior_studies_and_live_packs_untouched"],
        "metrics_json_reconciled": reconciliation["discrepancy_count"] == 0,
    }
    technical_verdict = "PASS" if all(gates.values()) else "FAIL"

    report = {
        "qa_worker": "Neon Batch-3 Independent QA Worker #2",
        "asset": "ranger_gecko (Moplurk)",
        "glb_path": str(GLB_PATH.relative_to(REPO_ROOT)),
        "technical_verdict": technical_verdict,
        "gates": gates,
        "check_sculpt": check_sculpt_res,
        "raw_glb_audit": raw_audit,
        "uv_exact_audit": uv_audit,
        "blender_reimport_audit": bl_audit,
        "dimensions_vs_original": {
            "original_xyz": orig_dims,
            "batch3_xyz": new_dims,
            "delta_xyz": dim_deltas,
            "delta_pct_xyz": dim_pct,
        },
        "live_pack_and_original_audit": pack_audit,
        "git_cleanliness": git_audit,
        "metrics_reconciliation": reconciliation,
    }

    REPORT_PATH.write_text(json.dumps(report, indent=2) + "\n")
    print(f"Wrote {REPORT_PATH}")
    print(f"Technical Verdict: {technical_verdict}")
    for k, v in gates.items():
        print(f"  [{'PASS' if v else 'FAIL'}] {k}")
    print(
        f"UV exact: candidate_pairs={uv_audit['candidate_aabb_pairs_tested']}, "
        f"overlaps={uv_audit['exact_uv_intersections']}, "
        f"zero_area={uv_audit['zero_area_uv_tris']}, oob={uv_audit['oob_uvs']}"
    )
    rn = raw_audit["raw_normal_audit"]
    print(
        f"Raw normals: opposing_mean_vn={rn['opposing_mean_vn']}, "
        f"opposing_any_corner={rn['opposing_any_corner']}, "
        f"min_unit_mean={rn['min_unit_mean_vn_dot_gn']}, min_corner={rn['min_corner_vn_dot_gn']}"
    )
    print(
        f"Topology: tris={bl_audit['raw_triangles']}, raw_v={bl_audit['raw_vertices']}, "
        f"welded_v={bl_audit['position_welded_vertices']}, shells={bl_audit['position_welded_shells']}, "
        f"connected_to_main={bl_audit['shells_connected_to_main_within_1_5cm']}/{bl_audit['position_welded_shells']}, "
        f"floating={bl_audit['floating_shells_gt_1_5cm']}, max_shell_gap_m={bl_audit['max_shell_gap_m']}m"
    )
    if reconciliation["discrepancies"]:
        print("DISCREPANCIES vs metrics.json:")
        for d in reconciliation["discrepancies"]:
            print(" ", d)


if __name__ == "__main__":
    main()

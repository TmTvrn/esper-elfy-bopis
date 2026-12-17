#!/usr/bin/env python3
"""
Independent QA Technical Audit — Moplurk (ranger_gecko) Batch-3 Surgical Head-Polish v3.

Zero trust in worker metrics. Performs 100% fresh independent measurements directly from:
  - Raw binary GLB: art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/ranger_gecko_b3_v3.glb
  - Baseline v2 GLB: art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko/ranger_gecko_b3_v2.glb
  - Original pack GLB: art-source/shelf-atlas/display-lab/scenery/attic.glb (ranger_gecko)
  - Worker metrics: art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/metrics.json

Writes strictly inside:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3/qa_report.json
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
V3_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3"
V2_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3"

V3_GLB = V3_DIR / "ranger_gecko_b3_v3.glb"
V2_GLB = V2_DIR / "ranger_gecko_b3_v2.glb"
METRICS_JSON = V3_DIR / "metrics.json"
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

# Known disjoint UV atlas regions (Blender V-up coordinates) for independent anatomical facing check
UV_REGIONS_BLENDER = {
    "hide_camo":    (0.020, 0.555, 0.505, 0.980),
    "head_snout":   (0.575, 0.980, 0.725, 0.980),
    "pale_jaw":     (0.475, 0.725, 0.230, 0.320),
    "brow_olive":   (0.475, 0.725, 0.425, 0.485),
    "eye_iris":     (0.745, 0.875, 0.265, 0.395),
    "eye_pupil":    (0.895, 0.980, 0.265, 0.395),
    "mouth_dark":   (0.745, 0.980, 0.415, 0.485),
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
    if gltf_json is None:
        raise ValueError(f"Missing JSON chunk in {path}")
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
        nrm = read_accessor(gltf, bin_chunk, attrs["NORMAL"]).astype(np.float64) if "NORMAL" in attrs else None
        uv0 = read_accessor(gltf, bin_chunk, attrs["TEXCOORD_0"]).astype(np.float64) if "TEXCOORD_0" in attrs else None
        uv_keys = sorted(k for k in attrs.keys() if k.startswith("TEXCOORD_"))
        uv_layer_counts.append(len(uv_keys))
        if "indices" in prim:
            idx = read_accessor(gltf, bin_chunk, prim["indices"]).astype(np.int64)
        else:
            idx = np.arange(len(pos), dtype=np.int64)
        mode = prim.get("mode", 4)
        if mode != 4:
            raise ValueError(f"Unsupported primitive mode {mode}")
        tris = idx.reshape((-1, 3)) + v_offset
        all_pos.append(pos)
        if nrm is not None:
            all_nrm.append(nrm)
        if uv0 is not None:
            all_uv0.append(uv0)
        all_tris.append(tris)
        v_offset += len(pos)
    pos_arr = np.vstack(all_pos)
    nrm_arr = np.vstack(all_nrm) if all_nrm else None
    uv0_arr = np.vstack(all_uv0) if all_uv0 else None
    tris_arr = np.vstack(all_tris)
    return pos_arr, nrm_arr, uv0_arr, tris_arr, max(uv_layer_counts) if uv_layer_counts else 0


def gltf_to_blender_coords(pos_gltf: np.ndarray) -> np.ndarray:
    """Standard glTF (+Y up, +Z front) -> Blender (+Z up, -Y front): (x, -z, y)."""
    out = np.empty_like(pos_gltf)
    out[:, 0] = pos_gltf[:, 0]
    out[:, 1] = -pos_gltf[:, 2]
    out[:, 2] = pos_gltf[:, 1]
    return out


def count_raw_components(n_verts: int, tris: np.ndarray) -> int:
    adj = defaultdict(set)
    used = set()
    for a, b, c in tris:
        ia, ib, ic = int(a), int(b), int(c)
        used.add(ia); used.add(ib); used.add(ic)
        adj[ia].add(ib); adj[ia].add(ic)
        adj[ib].add(ia); adj[ib].add(ic)
        adj[ic].add(ia); adj[ic].add(ib)
    visited = set()
    comps = 0
    for v in range(n_verts):
        if v not in used:
            continue
        if v in visited:
            continue
        comps += 1
        q = deque([v])
        visited.add(v)
        while q:
            cur = q.popleft()
            for nb in adj[cur]:
                if nb not in visited:
                    visited.add(nb)
                    q.append(nb)
    return comps


def audit_raw_normals(pos: np.ndarray, nrm: np.ndarray, tris: np.ndarray) -> dict:
    nan_normals = int(np.sum(~np.isfinite(nrm)))
    norms = np.linalg.norm(nrm, axis=1)
    non_unit = int(np.sum(np.abs(norms - 1.0) > 1e-3))

    v0 = pos[tris[:, 0]]
    v1 = pos[tris[:, 1]]
    v2 = pos[tris[:, 2]]
    cross = np.cross(v1 - v0, v2 - v0)
    gn_len = np.linalg.norm(cross, axis=1)
    zero_geo_area_tris = int(np.sum(gn_len <= 1e-12))

    valid = gn_len > 1e-12
    gn = np.zeros_like(cross)
    gn[valid] = cross[valid] / gn_len[valid, None]

    vn0 = nrm[tris[:, 0]]
    vn1 = nrm[tris[:, 1]]
    vn2 = nrm[tris[:, 2]]
    mean_vn = (vn0 + vn1 + vn2) / 3.0
    mean_vn_len = np.linalg.norm(mean_vn, axis=1)
    unit_mean_vn = np.zeros_like(mean_vn)
    m_valid = mean_vn_len > 1e-12
    unit_mean_vn[m_valid] = mean_vn[m_valid] / mean_vn_len[m_valid, None]

    dot_mean = np.sum(unit_mean_vn * gn, axis=1)
    dot0 = np.sum(vn0 * gn, axis=1)
    dot1 = np.sum(vn1 * gn, axis=1)
    dot2 = np.sum(vn2 * gn, axis=1)
    min_corner_per_tri = np.minimum(np.minimum(dot0, dot1), dot2)

    opposing_mean_vn = int(np.sum(dot_mean[valid] <= 0.0))
    opposing_any_corner = int(np.sum(min_corner_per_tri[valid] <= 0.0))

    return {
        "opposing_mean_vn": opposing_mean_vn,
        "opposing_any_corner": opposing_any_corner,
        "zero_geo_area_tris": zero_geo_area_tris,
        "min_unit_mean_vn_dot_gn": round(float(np.min(dot_mean[valid])), 6),
        "mean_unit_mean_vn_dot_gn": round(float(np.mean(dot_mean[valid])), 6),
        "min_corner_vn_dot_gn": round(float(np.min(min_corner_per_tri[valid])), 6),
        "non_unit_normals": non_unit,
        "nan_normals": nan_normals,
    }


def audit_embedded_images(gltf: dict, bin_chunk: bytes) -> dict:
    images_info = []
    total_compressed = 0
    total_vram_rgba8 = 0
    total_vram_mips = 0
    for idx, img_def in enumerate(gltf.get("images", [])):
        bv_idx = img_def["bufferView"]
        bv = gltf["bufferViews"][bv_idx]
        off = bv.get("byteOffset", 0)
        blen = bv["byteLength"]
        raw_bytes = bin_chunk[off : off + blen]
        with Image.open(io.BytesIO(raw_bytes)) as im:
            w, h = im.size
            mode = im.mode
        vram_base = w * h * 4
        # Exact full mipmap pyramid sum for RGBA8
        vram_mips = 0
        mw, mh = w, h
        while True:
            vram_mips += mw * mh * 4
            if mw == 1 and mh == 1:
                break
            mw = max(1, mw // 2)
            mh = max(1, mh // 2)
        total_compressed += blen
        total_vram_rgba8 += vram_base
        total_vram_mips += vram_mips
        images_info.append({
            "index": idx,
            "name": img_def.get("name", f"image_{idx}"),
            "mimeType": img_def.get("mimeType"),
            "width": int(w),
            "height": int(h),
            "mode": mode,
            "byteLength": int(blen),
            "vram_rgba8_bytes": int(vram_base),
            "vram_rgba8_mib": round(vram_base / (1024 * 1024), 4),
            "vram_rgba8_mipmaps_bytes": int(vram_mips),
            "vram_rgba8_mipmaps_mib": round(vram_mips / (1024 * 1024), 4),
        })
    return {
        "count": len(images_info),
        "images": images_info,
        "total_compressed_bytes": int(total_compressed),
        "total_compressed_mib": round(total_compressed / (1024 * 1024), 4),
        "total_vram_rgba8_bytes": int(total_vram_rgba8),
        "total_vram_rgba8_mib": round(total_vram_rgba8 / (1024 * 1024), 4),
        "total_vram_rgba8_mipmaps_bytes": int(total_vram_mips),
        "total_vram_rgba8_mipmaps_mib": round(total_vram_mips / (1024 * 1024), 4),
    }


def audit_facing(pos_bl: np.ndarray, uv_gltf: np.ndarray, tris: np.ndarray) -> dict:
    """Verify character faces -Y in Blender coordinates via UV-tagged facial features."""
    uv_bl = np.column_stack([uv_gltf[:, 0], 1.0 - uv_gltf[:, 1]])
    tri_uv_c = (uv_bl[tris[:, 0]] + uv_bl[tris[:, 1]] + uv_bl[tris[:, 2]]) / 3.0
    tri_pos_c = (pos_bl[tris[:, 0]] + pos_bl[tris[:, 1]] + pos_bl[tris[:, 2]]) / 3.0

    centroids = {}
    bboxes = {}
    for name, (u0, u1, v0, v1) in UV_REGIONS_BLENDER.items():
        mask = (
            (tri_uv_c[:, 0] >= u0) & (tri_uv_c[:, 0] <= u1) &
            (tri_uv_c[:, 1] >= v0) & (tri_uv_c[:, 1] <= v1)
        )
        if np.any(mask):
            pts = pos_bl[np.unique(tris[mask])]
            centroids[name] = np.mean(tri_pos_c[mask], axis=0)
            bboxes[name] = (np.min(pts, axis=0), np.max(pts, axis=0))

    iris_c = centroids.get("eye_iris")
    pupil_c = centroids.get("eye_pupil")
    hide_c = centroids.get("hide_camo")
    jaw_c = centroids.get("pale_jaw")
    mouth_c = centroids.get("mouth_dark")

    gaze_dot_minus_y = None
    gaze_unit = None
    if iris_c is not None and pupil_c is not None:
        g = pupil_c - iris_c
        gl = float(np.linalg.norm(g))
        if gl > 1e-9:
            gu = g / gl
            gaze_unit = [round(float(x), 4) for x in gu]
            gaze_dot_minus_y = round(float(np.dot(gu, np.array([0.0, -1.0, 0.0]))), 4)

    # Confirm facial landmarks are well in front (-Y) of body hide centroid
    face_front_of_body = (
        iris_c is not None and hide_c is not None and
        float(iris_c[1]) < float(hide_c[1]) and
        (mouth_c is None or float(mouth_c[1]) < float(hide_c[1])) and
        (jaw_c is None or float(jaw_c[1]) < float(hide_c[1]))
    )
    facing_minus_y = bool(face_front_of_body and (gaze_dot_minus_y is None or gaze_dot_minus_y > 0.5))

    def _fmt(v):
        return [round(float(x), 4) for x in v] if v is not None else None

    out = {
        "facing_minus_y_blender": facing_minus_y,
        "y_min_blender": round(float(np.min(pos_bl[:, 1])), 6),
        "y_max_blender": round(float(np.max(pos_bl[:, 1])), 6),
        "hide_centroid_blender": _fmt(hide_c),
        "eye_iris_centroid_blender": _fmt(iris_c),
        "eye_pupil_centroid_blender": _fmt(pupil_c),
        "jaw_centroid_blender": _fmt(jaw_c),
        "mouth_centroid_blender": _fmt(mouth_c),
        "brow_centroid_blender": _fmt(centroids.get("brow_olive")),
        "head_snout_centroid_blender": _fmt(centroids.get("head_snout")),
        "gaze_unit_blender": gaze_unit,
        "gaze_dot_minus_y": gaze_dot_minus_y,
    }
    if "eye_iris" in bboxes:
        bmin, bmax = bboxes["eye_iris"]
        out["eye_iris_bbox_size_xyz"] = [round(float(x), 5) for x in (bmax - bmin)]
    if "head_snout" in bboxes:
        bmin, bmax = bboxes["head_snout"]
        out["head_snout_bbox_min_xyz"] = [round(float(x), 5) for x in bmin]
        out["head_snout_bbox_max_xyz"] = [round(float(x), 5) for x in bmax]
    return out


# =============================================================================
# 2. Welded (1e-5) Topology & Shell Contact Audit
# =============================================================================

def weld_positions(pos_bl: np.ndarray, tris: np.ndarray, tol: float = 1e-5):
    """Exact spatial welding at tolerance `tol` via Blender bmesh.ops.remove_doubles (verified independently)."""
    bm = bmesh.new()
    verts = [bm.verts.new(Vector((float(p[0]), float(p[1]), float(p[2])))) for p in pos_bl]
    bm.verts.ensure_lookup_table()
    dup_faces = 0
    for a, b, c in tris:
        try:
            bm.faces.new((verts[int(a)], verts[int(b)], verts[int(c)]))
        except ValueError:
            dup_faces += 1
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=tol)
    bm.verts.index_update()
    bm.edges.index_update()
    bm.faces.index_update()
    bm.normal_update()

    w_verts = np.array([[v.co.x, v.co.y, v.co.z] for v in bm.verts], dtype=np.float64)
    w_tris = np.array([[v.index for v in f.verts] for f in bm.faces if len(f.verts) == 3], dtype=np.int64)
    return bm, w_verts, w_tris, dup_faces


def audit_welded_topology_and_shells(pos_bl: np.ndarray, tris: np.ndarray, tol: float = 1e-5):
    bm, w_verts, w_tris, dup_faces = weld_positions(pos_bl, tris, tol=tol)

    nm_edges = sum(1 for e in bm.edges if len(e.link_faces) > 2)
    boundary_edges = sum(1 for e in bm.edges if len(e.link_faces) == 1)
    wire_edges = sum(1 for e in bm.edges if len(e.link_faces) == 0)
    non_manifold_flag = sum(1 for e in bm.edges if not e.is_manifold)
    loose_verts = sum(1 for v in bm.verts if len(v.link_faces) == 0)
    degenerate_faces = sum(1 for f in bm.faces if f.calc_area() <= 1e-12 or len(f.verts) < 3)

    # Extract connected shells via face adjacency through edges
    face_visited = [False] * len(bm.faces)
    shells = []
    for f in bm.faces:
        if face_visited[f.index]:
            continue
        comp_faces = []
        q = deque([f])
        face_visited[f.index] = True
        while q:
            cf = q.popleft()
            comp_faces.append(cf)
            for e in cf.edges:
                for nf in e.link_faces:
                    if not face_visited[nf.index]:
                        face_visited[nf.index] = True
                        q.append(nf)
        shells.append(comp_faces)

    # Compute signed volume of every shell
    inverted_shells = 0
    min_signed_vol = float("inf")
    shell_tri_indices = []
    shell_bvhs = []
    shell_vcoords = []

    for comp_faces in shells:
        vol = 0.0
        f_tri_list = []
        local_vmap = {}
        local_verts = []
        local_polys = []
        for f in comp_faces:
            vs = [v.co for v in f.verts]
            v0, v1, v2 = vs[0], vs[1], vs[2]
            vol += v0.dot(v1.cross(v2)) / 6.0
            f_tri_list.append([f.verts[0].index, f.verts[1].index, f.verts[2].index])
            poly_idx = []
            for v in f.verts:
                if v.index not in local_vmap:
                    local_vmap[v.index] = len(local_verts)
                    local_verts.append(v.co.copy())
                poly_idx.append(local_vmap[v.index])
            local_polys.append(tuple(poly_idx))
        if vol <= 0.0:
            inverted_shells += 1
        if vol < min_signed_vol:
            min_signed_vol = vol
        shell_tri_indices.append(np.array(f_tri_list, dtype=np.int64))
        shell_bvhs.append(BVHTree.FromPolygons(local_verts, local_polys))
        shell_vcoords.append(local_verts)

    # Shell contact graph: two shells are in contact if their BVHs overlap OR minimum surface distance <= 1e-4
    n_shells = len(shells)
    shell_aabbs = []
    for lv in shell_vcoords:
        arr = np.array([[p.x, p.y, p.z] for p in lv], dtype=np.float64)
        shell_aabbs.append((np.min(arr, axis=0), np.max(arr, axis=0)))

    contact_adj = defaultdict(set)
    for i in range(n_shells):
        min_i, max_i = shell_aabbs[i]
        for j in range(i + 1, n_shells):
            min_j, max_j = shell_aabbs[j]
            if np.any(max_i + 1e-4 < min_j) or np.any(max_j + 1e-4 < min_i):
                continue
            ov = shell_bvhs[i].overlap(shell_bvhs[j])
            if ov:
                contact_adj[i].add(j)
                contact_adj[j].add(i)
                continue
            # Also check exact nearest distance (touching without intersection)
            dmin = float("inf")
            for p in shell_vcoords[i]:
                loc, nrm, idx, dist = shell_bvhs[j].find_nearest(p)
                if dist is not None and dist < dmin:
                    dmin = dist
                    if dmin <= 1e-4:
                        break
            if dmin <= 1e-4:
                contact_adj[i].add(j)
                contact_adj[j].add(i)

    # Connected components in contact graph
    s_visited = [False] * n_shells
    contact_comps = []
    for i in range(n_shells):
        if s_visited[i]:
            continue
        comp = []
        q = deque([i])
        s_visited[i] = True
        while q:
            c = q.popleft()
            comp.append(c)
            for nb in contact_adj[c]:
                if not s_visited[nb]:
                    s_visited[nb] = True
                    q.append(nb)
        contact_comps.append(comp)

    # Compute max_shell_gap_m across all shells (0.0 if every shell touches/overlaps another in 1 component)
    if len(contact_comps) == 1:
        max_shell_gap_m = 0.0
    else:
        # Compute MST max edge gap between contact components
        comp_id_of = {}
        for cid, comp in enumerate(contact_comps):
            for sid in comp:
                comp_id_of[sid] = cid
        max_shell_gap_m = 0.0
        for cid, comp in enumerate(contact_comps):
            best_d = float("inf")
            for sid in comp:
                for other_sid in range(n_shells):
                    if comp_id_of[other_sid] == cid:
                        continue
                    for p in shell_vcoords[sid]:
                        loc, nrm, idx, dist = shell_bvhs[other_sid].find_nearest(p)
                        if dist is not None and dist < best_d:
                            best_d = dist
            if best_d < float("inf") and best_d > max_shell_gap_m:
                max_shell_gap_m = best_d

    topo = {
        "weld_tolerance": tol,
        "position_welded_vertices": len(bm.verts),
        "welded_triangles": len(bm.faces),
        "position_welded_shells": n_shells,
        "non_manifold_edges": nm_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "non_manifold_flag_edges": non_manifold_flag,
        "degenerate_faces": degenerate_faces,
        "duplicate_faces": dup_faces,
        "loose_verts": loose_verts,
        "inverted_shells": inverted_shells,
        "min_shell_signed_volume": round(float(min_signed_vol), 9) if n_shells > 0 else 0.0,
        "shell_contact_components": len(contact_comps),
        "max_shell_gap_m": round(float(max_shell_gap_m), 6),
    }

    bm.free()
    return topo, w_verts, shell_tri_indices


# =============================================================================
# 3. STRICT Same-Shell Self-Intersection Gate (ALL shells)
# =============================================================================

def _orient2d(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def _point_in_tri_2d_strict(p, a, b, c, eps=1e-9):
    o1 = _orient2d(a, b, p)
    o2 = _orient2d(b, c, p)
    o3 = _orient2d(c, a, p)
    return (o1 > eps and o2 > eps and o3 > eps) or (o1 < -eps and o2 < -eps and o3 < -eps)


def _point_in_tri_2d_incl(p, a, b, c, eps=1e-9):
    o1 = _orient2d(a, b, p)
    o2 = _orient2d(b, c, p)
    o3 = _orient2d(c, a, p)
    has_neg = (o1 < -eps) or (o2 < -eps) or (o3 < -eps)
    has_pos = (o1 > eps) or (o2 > eps) or (o3 > eps)
    return not (has_neg and has_pos)


def _sutherland_hodgman_2d_area(poly_a, poly_b):
    """Exact 2D Sutherland-Hodgman intersection area of two triangles/convex polygons."""
    def ensure_ccw(pts):
        area2 = 0.0
        n = len(pts)
        for i in range(n):
            x1, y1 = pts[i]
            x2, y2 = pts[(i + 1) % n]
            area2 += x1 * y2 - x2 * y1
        return pts if area2 >= 0.0 else list(reversed(pts))

    subject = ensure_ccw(list(poly_a))
    clip = ensure_ccw(list(poly_b))

    for i in range(len(clip)):
        cp1 = clip[i]
        cp2 = clip[(i + 1) % len(clip)]
        if not subject:
            return 0.0
        inp = subject
        subject = []
        s = inp[-1]
        for e in inp:
            e_in = _orient2d(cp1, cp2, e) >= -1e-13
            s_in = _orient2d(cp1, cp2, s) >= -1e-13
            if e_in:
                if not s_in:
                    subject.append(_line_intersect_2d(s, e, cp1, cp2))
                subject.append(e)
            elif s_in:
                subject.append(_line_intersect_2d(s, e, cp1, cp2))
            s = e

    if len(subject) < 3:
        return 0.0
    area2 = 0.0
    for i in range(len(subject)):
        x1, y1 = subject[i]
        x2, y2 = subject[(i + 1) % len(subject)]
        area2 += x1 * y2 - x2 * y1
    return abs(area2) * 0.5


def _line_intersect_2d(p1, p2, p3, p4):
    x1, y1 = p1; x2, y2 = p2
    x3, y3 = p3; x4, y4 = p4
    denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    if abs(denom) < 1e-18:
        return p2
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def _project_to_2d(pts3, normal):
    ax = int(np.argmax(np.abs(normal)))
    axes = [0, 1, 2]
    axes.remove(ax)
    return [(float(p[axes[0]]), float(p[axes[1]])) for p in pts3]


def _seg_tri_intersect_3d(p0, p1, a, b, c, eps=1e-9, exclude_endpoints=False):
    """Möller-Trumbore segment [p0, p1] vs triangle (a, b, c) in 3D."""
    d = p1 - p0
    e1 = b - a
    e2 = c - a
    h = np.cross(d, e2)
    det = float(np.dot(e1, h))
    if abs(det) < 1e-12:
        return False
    inv_det = 1.0 / det
    s = p0 - a
    u = inv_det * float(np.dot(s, h))
    if u < -eps or u > 1.0 + eps:
        return False
    q = np.cross(s, e1)
    v = inv_det * float(np.dot(d, q))
    if v < -eps or u + v > 1.0 + eps:
        return False
    t = inv_det * float(np.dot(e2, q))
    if exclude_endpoints:
        return eps < t < 1.0 - eps
    return -eps <= t <= 1.0 + eps


def _tri_tri_intersect_non_adj(t1, t2, eps=1e-9):
    """Exact 3D non-adjacent triangle-triangle intersection test. Returns (hit, is_coplanar)."""
    a0, a1, a2 = t1[0], t1[1], t1[2]
    b0, b1, b2 = t2[0], t2[1], t2[2]

    n1 = np.cross(a1 - a0, a2 - a0)
    l1 = float(np.linalg.norm(n1))
    if l1 < 1e-14:
        return False, False
    n1 /= l1
    d1 = -float(np.dot(n1, a0))
    sb = np.array([np.dot(n1, b0) + d1, np.dot(n1, b1) + d1, np.dot(n1, b2) + d1])
    if np.all(sb > eps) or np.all(sb < -eps):
        return False, False

    n2 = np.cross(b1 - b0, b2 - b0)
    l2 = float(np.linalg.norm(n2))
    if l2 < 1e-14:
        return False, False
    n2 /= l2
    d2 = -float(np.dot(n2, b0))
    sa = np.array([np.dot(n2, a0) + d2, np.dot(n2, a1) + d2, np.dot(n2, a2) + d2])
    if np.all(sa > eps) or np.all(sa < -eps):
        return False, False

    # Coplanar check
    if np.all(np.abs(sb) <= eps) and np.all(np.abs(sa) <= eps):
        p1_2d = _project_to_2d(t1, n1)
        p2_2d = _project_to_2d(t2, n1)
        area = _sutherland_hodgman_2d_area(p1_2d, p2_2d)
        if area > 1e-10:
            return True, True
        return False, False

    # Non-coplanar: check if any edge of t1 intersects t2 or any edge of t2 intersects t1
    for (p, q) in ((a0, a1), (a1, a2), (a2, a0)):
        if _seg_tri_intersect_3d(p, q, b0, b1, b2, eps=eps, exclude_endpoints=False):
            return True, False
    for (p, q) in ((b0, b1), (b1, b2), (b2, b0)):
        if _seg_tri_intersect_3d(p, q, a0, a1, a2, eps=eps, exclude_endpoints=False):
            return True, False
    return False, False


def _tri_tri_intersect_shared1v(v_shared, a_o1, a_o2, b_o1, b_o2, eps=1e-9):
    """Exact 3D triangle-triangle intersection for two triangles sharing exactly 1 vertex."""
    t1 = (v_shared, a_o1, a_o2)
    t2 = (v_shared, b_o1, b_o2)
    n1 = np.cross(a_o1 - v_shared, a_o2 - v_shared)
    l1 = float(np.linalg.norm(n1))
    n2 = np.cross(b_o1 - v_shared, b_o2 - v_shared)
    l2 = float(np.linalg.norm(n2))
    if l1 < 1e-14 or l2 < 1e-14:
        return False, False
    n1 /= l1
    n2 /= l2

    # Check coplanar
    sb1 = float(np.dot(n1, b_o1 - v_shared))
    sb2 = float(np.dot(n1, b_o2 - v_shared))
    sa1 = float(np.dot(n2, a_o1 - v_shared))
    sa2 = float(np.dot(n2, a_o2 - v_shared))
    if abs(sb1) <= eps and abs(sb2) <= eps and abs(sa1) <= eps and abs(sa2) <= eps:
        p1_2d = _project_to_2d(t1, n1)
        p2_2d = _project_to_2d(t2, n1)
        if _sutherland_hodgman_2d_area(p1_2d, p2_2d) > 1e-10:
            return True, True
        return False, False

    # Non-coplanar: check if opposite edge (a_o1, a_o2) intersects t2 or (b_o1, b_o2) intersects t1,
    # OR if an edge from v_shared pierces the interior of the other triangle
    if _seg_tri_intersect_3d(a_o1, a_o2, v_shared, b_o1, b_o2, eps=eps, exclude_endpoints=False):
        return True, False
    if _seg_tri_intersect_3d(b_o1, b_o2, v_shared, a_o1, a_o2, eps=eps, exclude_endpoints=False):
        return True, False
    for p in (a_o1, a_o2):
        if _seg_tri_intersect_3d(v_shared, p, v_shared, b_o1, b_o2, eps=eps, exclude_endpoints=True):
            return True, False
    for p in (b_o1, b_o2):
        if _seg_tri_intersect_3d(v_shared, p, v_shared, a_o1, a_o2, eps=eps, exclude_endpoints=True):
            return True, False
    return False, False


def _tri_tri_coplanar_shared2v(e0, e1, a_o, b_o, eps=1e-9):
    """Check if two edge-adjacent triangles fold directly back on top of each other (coplanar overlap)."""
    n1 = np.cross(e1 - e0, a_o - e0)
    l1 = float(np.linalg.norm(n1))
    n2 = np.cross(e1 - e0, b_o - e0)
    l2 = float(np.linalg.norm(n2))
    if l1 < 1e-14 or l2 < 1e-14:
        return False
    n1 /= l1
    n2 /= l2
    # Check coplanar (dist of b_o from plane of t1)
    if abs(float(np.dot(n1, b_o - e0))) > eps:
        return False
    p1_2d = _project_to_2d((e0, e1, a_o), n1)
    p2_2d = _project_to_2d((e0, e1, b_o), n1)
    return _sutherland_hodgman_2d_area(p1_2d, p2_2d) > 1e-10


def audit_strict_same_shell_self_intersections(w_verts: np.ndarray, shell_tri_indices: list) -> dict:
    total_pairs_tested = 0
    aabb_candidates = 0
    non_adj_hits = 0
    shared1v_hits = 0
    coplanar_hits = 0
    shared2v_folded = 0
    examples = []

    for s_idx, s_tris in enumerate(shell_tri_indices):
        nt = len(s_tris)
        if nt < 2:
            continue
        tri_pts = w_verts[s_tris]  # (nt, 3, 3)
        mins = np.min(tri_pts, axis=1) - 1e-7
        maxs = np.max(tri_pts, axis=1) + 1e-7
        total_pairs_tested += nt * (nt - 1) // 2

        for i in range(nt):
            mi, ma = mins[i], maxs[i]
            # Vectorized AABB broadphase against j > i
            ov = np.all(ma >= mins[i + 1 :], axis=1) & np.all(maxs[i + 1 :] >= mi, axis=1)
            js = np.nonzero(ov)[0] + (i + 1)
            aabb_candidates += len(js)
            ti_idx = s_tris[i]
            set_i = {int(ti_idx[0]), int(ti_idx[1]), int(ti_idx[2])}
            for j in js:
                tj_idx = s_tris[j]
                set_j = {int(tj_idx[0]), int(tj_idx[1]), int(tj_idx[2])}
                shared = set_i & set_j
                n_shared = len(shared)
                if n_shared == 0:
                    hit, cop = _tri_tri_intersect_non_adj(tri_pts[i], tri_pts[j])
                    if hit:
                        if cop:
                            coplanar_hits += 1
                        else:
                            non_adj_hits += 1
                        if len(examples) < 10:
                            examples.append({"shell": s_idx, "type": "coplanar_0v" if cop else "non_adj", "i": int(i), "j": int(j)})
                elif n_shared == 1:
                    sv = next(iter(shared))
                    ao = [v for v in ti_idx if int(v) != sv]
                    bo = [v for v in tj_idx if int(v) != sv]
                    hit, cop = _tri_tri_intersect_shared1v(
                        w_verts[sv], w_verts[ao[0]], w_verts[ao[1]], w_verts[bo[0]], w_verts[bo[1]]
                    )
                    if hit:
                        if cop:
                            coplanar_hits += 1
                        else:
                            shared1v_hits += 1
                        if len(examples) < 10:
                            examples.append({"shell": s_idx, "type": "coplanar_1v" if cop else "shared1v", "i": int(i), "j": int(j)})
                elif n_shared == 2:
                    s_list = list(shared)
                    ao = [v for v in ti_idx if int(v) not in shared][0]
                    bo = [v for v in tj_idx if int(v) not in shared][0]
                    if _tri_tri_coplanar_shared2v(w_verts[s_list[0]], w_verts[s_list[1]], w_verts[ao], w_verts[bo]):
                        coplanar_hits += 1
                        shared2v_folded += 1
                        if len(examples) < 10:
                            examples.append({"shell": s_idx, "type": "coplanar_2v_folded", "i": int(i), "j": int(j)})

    return {
        "shells_checked": len(shell_tri_indices),
        "total_same_shell_pairs_tested": int(total_pairs_tested),
        "aabb_candidate_pairs": int(aabb_candidates),
        "same_shell_non_adj": int(non_adj_hits),
        "same_shell_shared1v": int(shared1v_hits),
        "same_shell_coplanar": int(coplanar_hits),
        "same_shell_shared2v_folded": int(shared2v_folded),
        "examples": examples,
    }


# =============================================================================
# 4. Exact 2D Sutherland-Hodgman UV Overlap Audit
# =============================================================================

def audit_exact_uvs(uv_gltf: np.ndarray, tris: np.ndarray, area_thresh: float = 1e-10) -> dict:
    nan_uvs = int(np.sum(~np.isfinite(uv_gltf)))
    oob_uvs = int(np.sum((uv_gltf[:, 0] < 0.0) | (uv_gltf[:, 0] > 1.0) | (uv_gltf[:, 1] < 0.0) | (uv_gltf[:, 1] > 1.0)))

    uv_bl = np.column_stack([uv_gltf[:, 0], 1.0 - uv_gltf[:, 1]])
    tri_uvs = uv_gltf[tris]  # (nt, 3, 2)
    nt = len(tris)

    # Signed area per UV tri
    e1 = tri_uvs[:, 1] - tri_uvs[:, 0]
    e2 = tri_uvs[:, 2] - tri_uvs[:, 0]
    areas = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    zero_area_uv_tris = int(np.sum(areas <= 1e-12))
    total_uv_area = float(np.sum(areas))

    # Broadphase AABB
    mins = np.min(tri_uvs, axis=1)
    maxs = np.max(tri_uvs, axis=1)

    overlaps = 0
    max_overlap_area = 0.0
    examples = []
    for i in range(nt):
        mi, ma = mins[i], maxs[i]
        ov = (
            (ma[0] > mins[i + 1 :, 0] + 1e-12) &
            (maxs[i + 1 :, 0] > mi[0] + 1e-12) &
            (ma[1] > mins[i + 1 :, 1] + 1e-12) &
            (maxs[i + 1 :, 1] > mi[1] + 1e-12)
        )
        js = np.nonzero(ov)[0] + (i + 1)
        if len(js) == 0:
            continue
        pa = [(float(tri_uvs[i, k, 0]), float(tri_uvs[i, k, 1])) for k in range(3)]
        for j in js:
            pb = [(float(tri_uvs[j, k, 0]), float(tri_uvs[j, k, 1])) for k in range(3)]
            a = _sutherland_hodgman_2d_area(pa, pb)
            if a > area_thresh:
                overlaps += 1
                if a > max_overlap_area:
                    max_overlap_area = a
                if len(examples) < 10:
                    examples.append({"tri_a": int(i), "tri_b": int(j), "area": float(a)})

    return {
        "total_uv_triangles": int(nt),
        "nan_uvs": nan_uvs,
        "oob_uvs": oob_uvs,
        "zero_area_uv_tris": zero_area_uv_tris,
        "exact_uv_intersections": int(overlaps),
        "area_threshold": area_thresh,
        "max_overlap_area": round(float(max_overlap_area), 12),
        "total_uv_area": round(total_uv_area, 6),
        "gltf_uv_bounds_min": [round(float(np.min(uv_gltf[:, 0])), 5), round(float(np.min(uv_gltf[:, 1])), 5)],
        "gltf_uv_bounds_max": [round(float(np.max(uv_gltf[:, 0])), 5), round(float(np.max(uv_gltf[:, 1])), 5)],
        "blender_uv_bounds_min": [round(float(np.min(uv_bl[:, 0])), 5), round(float(np.min(uv_bl[:, 1])), 5)],
        "blender_uv_bounds_max": [round(float(np.max(uv_bl[:, 0])), 5), round(float(np.max(uv_bl[:, 1])), 5)],
        "overlap_examples": examples,
    }


# =============================================================================
# 5. Blender Re-import & Original Attic Comparison Audits
# =============================================================================

def audit_blender_reimport(glb_path: Path) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if len(meshes) != 1:
        raise ValueError(f"Expected 1 mesh object on reimport, found {len(meshes)}: {[o.name for o in meshes]}")
    obj = meshes[0]
    mw = obj.matrix_world
    world_pts = np.array([[*(mw @ v.co)] for v in obj.data.vertices], dtype=np.float64)
    bmin = np.min(world_pts, axis=0)
    bmax = np.max(world_pts, axis=0)
    dims = bmax - bmin
    return {
        "object_name": obj.name,
        "location": [round(float(x), 6) for x in obj.location],
        "rotation_euler": [round(float(x), 6) for x in obj.rotation_euler],
        "scale": [round(float(x), 6) for x in obj.scale],
        "materials": [m.name for m in obj.data.materials if m is not None],
        "uv_layers": len(obj.data.uv_layers),
        "extras_model": obj.get("model"),
        "extras_study": obj.get("study"),
        "bbox_min_blender_xyz": [round(float(x), 6) for x in bmin],
        "bbox_max_blender_xyz": [round(float(x), 6) for x in bmax],
        "dimensions_blender_xyz": [round(float(x), 6) for x in dims],
        "max_extent": round(float(np.max(dims)), 6),
    }


def audit_original_attic(live_pack_glb: Path) -> dict:
    if not live_pack_glb.exists():
        return {"found": False}
    gltf, bin_chunk, _ = load_glb_chunks(live_pack_glb)
    target_node = None
    for n in gltf.get("nodes", []):
        if n.get("name") == "ranger_gecko" or n.get("extras", {}).get("model") == "ranger_gecko":
            target_node = n
            break
    if target_node is None or "mesh" not in target_node:
        return {"found": False}

    pos_gltf, _, _, tris, _ = extract_mesh_primitives(gltf, bin_chunk, target_node["mesh"])
    pos_bl = gltf_to_blender_coords(pos_gltf)
    raw_tris = int(len(tris))

    bm, wv, wt, dup_faces = weld_positions(pos_bl, tris, tol=1e-5)
    bm.free()
    unique_tris = int(len(wt))
    dup_pct = round(100.0 * (raw_tris - unique_tris) / raw_tris, 2) if raw_tris > 0 else 0.0

    # Vertex-connected shells on 1e-5 welded mesh
    adj = defaultdict(set)
    for a, b_, c in wt:
        ia, ib, ic = int(a), int(b_), int(c)
        adj[ia].add(ib); adj[ia].add(ic)
        adj[ib].add(ia); adj[ib].add(ic)
        adj[ic].add(ia); adj[ic].add(ib)
    vis = set()
    shells = 0
    for v in adj:
        if v in vis:
            continue
        shells += 1
        q = deque([v])
        vis.add(v)
        while q:
            cur = q.popleft()
            for nb in adj[cur]:
                if nb not in vis:
                    vis.add(nb)
                    q.append(nb)

    bmin = np.min(pos_bl, axis=0)
    bmax = np.max(pos_bl, axis=0)
    dims = bmax - bmin
    max_d = float(np.max(dims))
    norm_dims = dims / max_d if max_d > 0 else dims

    return {
        "found": True,
        "original_raw_glb_triangles": raw_tris,
        "original_unique_triangles": unique_tris,
        "original_duplicate_pct": dup_pct,
        "original_shells": int(shells),
        "original_dimensions_xyz": [round(float(x), 5) for x in norm_dims],
    }


def compute_v2_vs_v3_head_delta(v2_glb: Path, v3_pos_bl: np.ndarray, v3_uv_gltf: np.ndarray, v3_tris: np.ndarray) -> dict:
    """Quantify independent geometric changes between v2 baseline and v3 surgical head polish."""
    if not v2_glb.exists():
        return {"v2_found": False}
    g2, b2, _ = load_glb_chunks(v2_glb)
    p2_gltf, _, uv2_gltf, t2, _ = extract_mesh_primitives(g2, b2, 0)
    p2_bl = gltf_to_blender_coords(p2_gltf)

    def region_stats(pos_bl, uv_gltf, tris):
        uv_bl = np.column_stack([uv_gltf[:, 0], 1.0 - uv_gltf[:, 1]])
        tri_uv_c = (uv_bl[tris[:, 0]] + uv_bl[tris[:, 1]] + uv_bl[tris[:, 2]]) / 3.0
        out = {}
        for name in ("head_snout", "eye_iris", "eye_pupil", "brow_olive", "pale_jaw", "mouth_dark"):
            u0, u1, v0, v1 = UV_REGIONS_BLENDER[name]
            mask = (
                (tri_uv_c[:, 0] >= u0) & (tri_uv_c[:, 0] <= u1) &
                (tri_uv_c[:, 1] >= v0) & (tri_uv_c[:, 1] <= v1)
            )
            if np.any(mask):
                pts = pos_bl[np.unique(tris[mask])]
                bmin = np.min(pts, axis=0)
                bmax = np.max(pts, axis=0)
                out[name] = {
                    "tri_count": int(np.sum(mask)),
                    "min_xyz": [round(float(x), 5) for x in bmin],
                    "max_xyz": [round(float(x), 5) for x in bmax],
                    "size_xyz": [round(float(x), 5) for x in (bmax - bmin)],
                    "centroid_xyz": [round(float(x), 5) for x in np.mean(pts, axis=0)],
                }
        return out

    s2 = region_stats(p2_bl, uv2_gltf, t2)
    s3 = region_stats(v3_pos_bl, v3_uv_gltf, v3_tris)
    deltas = {}
    for k in s3:
        if k in s2:
            deltas[k] = {
                "v2_size_xyz": s2[k]["size_xyz"],
                "v3_size_xyz": s3[k]["size_xyz"],
                "v2_min_xyz": s2[k]["min_xyz"],
                "v3_min_xyz": s3[k]["min_xyz"],
                "v2_max_xyz": s2[k]["max_xyz"],
                "v3_max_xyz": s3[k]["max_xyz"],
                "v2_centroid_xyz": s2[k]["centroid_xyz"],
                "v3_centroid_xyz": s3[k]["centroid_xyz"],
            }
    return {"v2_found": True, "region_comparison": deltas}


# =============================================================================
# 6. Reconciliation Against Worker metrics.json
# =============================================================================

def reconcile_metrics(worker: dict, qa_vals: dict) -> dict:
    checks = []
    discrepancies = []

    def check_exact(field, w_val, q_val):
        m = (w_val == q_val)
        entry = {"field": field, "worker": w_val, "qa": q_val, "match": m}
        checks.append(entry)
        if not m:
            discrepancies.append(entry)

    def check_float(field, w_val, q_val, tol=1e-4):
        diff = abs(float(w_val) - float(q_val))
        m = diff <= tol
        entry = {"field": field, "worker": w_val, "qa": q_val, "diff": round(diff, 8), "tol": tol, "match": m}
        checks.append(entry)
        if not m:
            discrepancies.append(entry)

    def check_vec(field, w_val, q_val, tol=1e-4):
        if len(w_val) != len(q_val):
            m = False
            md = float("inf")
        else:
            md = max(abs(float(a) - float(b)) for a, b in zip(w_val, q_val))
            m = md <= tol
        entry = {"field": field, "worker": w_val, "qa": q_val, "max_diff": round(md, 8), "tol": tol, "match": m}
        checks.append(entry)
        if not m:
            discrepancies.append(entry)

    exact_fields = [
        "model", "gltf_root_node_name", "study", "material",
        "materials", "uv_layers", "embedded_images", "texture_resolution",
        "triangles", "raw_gltf_vertices", "position_welded_vertices",
        "raw_components", "position_welded_shells",
        "non_manifold_edges", "boundary_edges", "wire_edges",
        "degenerate_faces", "loose_verts", "inverted_shells",
        "shell_contact_components",
        "same_shell_non_adj", "same_shell_shared1v", "same_shell_coplanar",
        "exact_uv_intersections", "zero_area_uv_tris", "oob_uvs",
        "opposing_mean_vn", "opposing_any_corner",
        "check_sculpt_exit_code",
    ]
    for f in exact_fields:
        if f in worker:
            check_exact(f, worker[f], qa_vals[f])

    float_fields = [
        ("max_shell_gap_m", 1e-6),
        ("min_unit_mean_vn_dot_gn", 1e-4),
        ("min_corner_vn_dot_gn", 1e-4),
    ]
    for f, tol in float_fields:
        if f in worker:
            check_float(f, worker[f], qa_vals[f], tol=tol)

    vec_fields = [
        ("uv_bounds_min", 1e-3),
        ("uv_bounds_max", 1e-3),
        ("bbox_min_blender_xyz", 1e-4),
        ("bbox_max_blender_xyz", 1e-4),
        ("dimensions_blender_xyz", 1e-4),
        ("origin_world", 1e-6),
    ]
    for f, tol in vec_fields:
        if f in worker:
            check_vec(f, worker[f], qa_vals[f], tol=tol)

    # Check comparison_vs_original nested fields
    if "comparison_vs_original" in worker and qa_vals.get("original_audit", {}).get("found"):
        w_orig = worker["comparison_vs_original"]
        q_orig = qa_vals["original_audit"]
        tris = qa_vals["triangles"]
        raw_orig = q_orig["original_raw_glb_triangles"]
        uniq_orig = q_orig["original_unique_triangles"]
        red_raw = round(100.0 * (1.0 - tris / raw_orig), 2)
        red_uniq = round(100.0 * (1.0 - tris / uniq_orig), 2)

        check_exact("comparison_vs_original.original_raw_glb_triangles", w_orig["original_raw_glb_triangles"], raw_orig)
        check_exact("comparison_vs_original.original_unique_triangles", w_orig["original_unique_triangles"], uniq_orig)
        check_float("comparison_vs_original.original_duplicate_pct", w_orig["original_duplicate_pct"], q_orig["original_duplicate_pct"], tol=0.05)
        check_exact("comparison_vs_original.original_shells", w_orig["original_shells"], q_orig["original_shells"])
        check_vec("comparison_vs_original.original_dimensions_xyz", w_orig["original_dimensions_xyz"], q_orig["original_dimensions_xyz"], tol=1e-4)
        check_float("comparison_vs_original.triangle_reduction_vs_raw_pct", w_orig["triangle_reduction_vs_raw_pct"], red_raw, tol=0.05)
        check_float("comparison_vs_original.triangle_reduction_vs_unique_pct", w_orig["triangle_reduction_vs_unique_pct"], red_uniq, tol=0.05)

    return {
        "fields_checked": len(checks),
        "discrepancy_count": len(discrepancies),
        "reconciled": len(discrepancies) == 0,
        "discrepancies": discrepancies,
        "checks": checks,
    }


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    print(f"[QA] Starting independent binary + topology + UV audit on {V3_GLB.relative_to(REPO_ROOT)}")

    # 1. check-sculpt.mjs
    cs_proc = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(V3_GLB)],
        capture_output=True,
        text=True,
        check=False,
    )
    cs_stdout = [ln for ln in cs_proc.stdout.splitlines() if ln.strip()]
    cs_stderr = [ln for ln in cs_proc.stderr.splitlines() if ln.strip()]

    # 2. Fresh raw binary GLB parse
    gltf, bin_chunk, file_size = load_glb_chunks(V3_GLB)
    nodes = gltf.get("nodes", [])
    root_node = nodes[0] if nodes else {}
    root_name = root_node.get("name")
    root_extras = root_node.get("extras", {})
    materials = gltf.get("materials", [])
    mat_details = []
    for m in materials:
        mat_details.append({
            "name": m.get("name"),
            "alphaMode_raw": m.get("alphaMode"),
            "alphaMode": m.get("alphaMode", "OPAQUE"),
            "doubleSided": m.get("doubleSided", False),
            "has_baseColorTexture": "baseColorTexture" in m.get("pbrMetallicRoughness", {}),
            "has_metallicRoughnessTexture": "metallicRoughnessTexture" in m.get("pbrMetallicRoughness", {}),
            "has_normalTexture": "normalTexture" in m,
            "has_occlusionTexture": "occlusionTexture" in m,
        })

    pos_gltf, nrm_gltf, uv0_gltf, tris, uv_layers = extract_mesh_primitives(gltf, bin_chunk, root_node["mesh"])
    pos_bl = gltf_to_blender_coords(pos_gltf)
    raw_comps = count_raw_components(len(pos_gltf), tris)
    raw_nrm_audit = audit_raw_normals(pos_gltf, nrm_gltf, tris)
    img_audit = audit_embedded_images(gltf, bin_chunk)
    facing_audit = audit_facing(pos_bl, uv0_gltf, tris)

    gltf_bmin = np.min(pos_gltf, axis=0)
    gltf_bmax = np.max(pos_gltf, axis=0)
    bl_bmin = np.min(pos_bl, axis=0)
    bl_bmax = np.max(pos_bl, axis=0)
    bl_dims = bl_bmax - bl_bmin
    max_extent = float(np.max(bl_dims))

    # 3. Blender import audit
    bl_import = audit_blender_reimport(V3_GLB)

    # 4. Welded topology + shell contact
    topo_audit, w_verts, shell_tri_indices = audit_welded_topology_and_shells(pos_bl, tris, tol=1e-5)

    # 5. Strict same-shell self-intersection audit (ALL shells)
    si_audit = audit_strict_same_shell_self_intersections(w_verts, shell_tri_indices)

    # 6. Exact 2D Sutherland-Hodgman UV audit
    uv_audit = audit_exact_uvs(uv0_gltf, tris, area_thresh=1e-10)

    # 7. Original attic & v2-vs-v3 geometric delta
    orig_audit = audit_original_attic(LIVE_PACK_GLB)
    v2_delta = compute_v2_vs_v3_head_delta(V2_GLB, pos_bl, uv0_gltf, tris)

    # 8. Reconcile against worker metrics.json
    worker_metrics = json.loads(METRICS_JSON.read_text(encoding="utf-8"))
    img_res = [img_audit["images"][0]["width"], img_audit["images"][0]["height"]] if img_audit["images"] else [0, 0]

    # Note: worker metrics uv_bounds_min/max are measured in Blender UV space (V-up) or glTF? Check both!
    # In v2/v3, Blender UV space is V-up. Let's inspect which matches and verify!
    uv_min_bl = uv_audit["blender_uv_bounds_min"]
    uv_max_bl = uv_audit["blender_uv_bounds_max"]

    qa_vals_for_reconcile = {
        "model": root_extras.get("model"),
        "gltf_root_node_name": root_name,
        "study": root_extras.get("study"),
        "material": mat_details[0]["name"] if mat_details else None,
        "materials": len(materials),
        "uv_layers": uv_layers,
        "embedded_images": img_audit["count"],
        "texture_resolution": img_res,
        "triangles": int(len(tris)),
        "raw_gltf_vertices": int(len(pos_gltf)),
        "position_welded_vertices": topo_audit["position_welded_vertices"],
        "raw_components": int(raw_comps),
        "position_welded_shells": topo_audit["position_welded_shells"],
        "non_manifold_edges": topo_audit["non_manifold_edges"],
        "boundary_edges": topo_audit["boundary_edges"],
        "wire_edges": topo_audit["wire_edges"],
        "degenerate_faces": topo_audit["degenerate_faces"],
        "loose_verts": topo_audit["loose_verts"],
        "inverted_shells": topo_audit["inverted_shells"],
        "shell_contact_components": topo_audit["shell_contact_components"],
        "max_shell_gap_m": topo_audit["max_shell_gap_m"],
        "same_shell_non_adj": si_audit["same_shell_non_adj"],
        "same_shell_shared1v": si_audit["same_shell_shared1v"],
        "same_shell_coplanar": si_audit["same_shell_coplanar"],
        "exact_uv_intersections": uv_audit["exact_uv_intersections"],
        "zero_area_uv_tris": uv_audit["zero_area_uv_tris"],
        "oob_uvs": uv_audit["oob_uvs"],
        "uv_bounds_min": uv_min_bl,
        "uv_bounds_max": uv_max_bl,
        "opposing_mean_vn": raw_nrm_audit["opposing_mean_vn"],
        "opposing_any_corner": raw_nrm_audit["opposing_any_corner"],
        "min_unit_mean_vn_dot_gn": raw_nrm_audit["min_unit_mean_vn_dot_gn"],
        "min_corner_vn_dot_gn": raw_nrm_audit["min_corner_vn_dot_gn"],
        "bbox_min_blender_xyz": [round(float(x), 6) for x in bl_bmin],
        "bbox_max_blender_xyz": [round(float(x), 6) for x in bl_bmax],
        "dimensions_blender_xyz": [round(float(x), 6) for x in bl_dims],
        "origin_world": bl_import["location"],
        "check_sculpt_exit_code": int(cs_proc.returncode),
        "original_audit": orig_audit,
    }
    recon = reconcile_metrics(worker_metrics, qa_vals_for_reconcile)

    # Evaluate all mandatory technical gates
    gates = {
        "check_sculpt_exit_0": cs_proc.returncode == 0,
        "gltf_nodes_0_name_eq_ranger_gecko": root_name == "ranger_gecko",
        "extras_model_eq_ranger_gecko": root_extras.get("model") == "ranger_gecko",
        "alphaMode_eq_OPAQUE": len(mat_details) == 1 and mat_details[0]["alphaMode"] == "OPAQUE",
        "single_material": len(materials) == 1,
        "single_uv_layer": uv_layers == 1 and bl_import["uv_layers"] == 1,
        "embedded_images_3x1024": (
            img_audit["count"] == 3 and
            all(im["width"] == 1024 and im["height"] == 1024 for im in img_audit["images"])
        ),
        "raw_normals_clean": (
            raw_nrm_audit["opposing_mean_vn"] == 0 and
            raw_nrm_audit["opposing_any_corner"] == 0 and
            raw_nrm_audit["nan_normals"] == 0 and
            raw_nrm_audit["non_unit_normals"] == 0
        ),
        "welded_topology_clean": (
            topo_audit["non_manifold_edges"] == 0 and
            topo_audit["boundary_edges"] == 0 and
            topo_audit["wire_edges"] == 0 and
            topo_audit["degenerate_faces"] == 0 and
            topo_audit["loose_verts"] == 0 and
            topo_audit["inverted_shells"] == 0
        ),
        "shell_contact_single_component_zero_gap": (
            topo_audit["shell_contact_components"] == 1 and
            topo_audit["max_shell_gap_m"] == 0.0
        ),
        "strict_same_shell_self_intersection_zero": (
            si_audit["same_shell_non_adj"] == 0 and
            si_audit["same_shell_shared1v"] == 0 and
            si_audit["same_shell_coplanar"] == 0
        ),
        "exact_uv_clean": (
            uv_audit["exact_uv_intersections"] == 0 and
            uv_audit["oob_uvs"] == 0 and
            uv_audit["zero_area_uv_tris"] == 0 and
            uv_audit["nan_uvs"] == 0
        ),
        "scale_and_normalization_clean": (
            all(abs(x) <= 1e-6 for x in bl_import["location"]) and
            all(abs(x) <= 1e-6 for x in bl_import["rotation_euler"]) and
            all(abs(x - 1.0) <= 1e-6 for x in bl_import["scale"]) and
            abs(float(bl_bmin[2])) <= 1e-6 and
            abs(max_extent - 1.0) <= 1e-5 and
            facing_audit["facing_minus_y_blender"] is True
        ),
        "metrics_json_reconciled_zero_discrepancies": recon["reconciled"],
    }

    tech_verdict = "PASS" if all(gates.values()) else "FAIL"

    report = {
        "auditor": "Independent QA Auditor — Moplurk (ranger_gecko) Batch-3 Surgical Head-Polish v3",
        "asset": "ranger_gecko_b3_v3 (Moplurk v3)",
        "glb_path": str(V3_GLB.relative_to(REPO_ROOT)),
        "technical_verdict": tech_verdict,
        "gates": gates,
        "check_sculpt": {
            "exit_code": int(cs_proc.returncode),
            "stdout": cs_stdout,
            "stderr": cs_stderr,
        },
        "raw_glb_audit": {
            "file_size_bytes": int(file_size),
            "file_size_mib": round(file_size / (1024 * 1024), 4),
            "nodes_count": len(nodes),
            "root_node": {
                "name": root_name,
                "mesh": root_node.get("mesh"),
                "extras": root_extras,
                "translation": root_node.get("translation"),
                "rotation": root_node.get("rotation"),
                "scale": root_node.get("scale"),
                "matrix": root_node.get("matrix"),
            },
            "materials_count": len(materials),
            "materials": mat_details,
            "uv_layers": uv_layers,
            "triangles": int(len(tris)),
            "raw_gltf_vertices": int(len(pos_gltf)),
            "raw_components": int(raw_comps),
            "gltf_bbox_min": [round(float(x), 6) for x in gltf_bmin],
            "gltf_bbox_max": [round(float(x), 6) for x in gltf_bmax],
            "blender_bbox_min_from_raw": [round(float(x), 6) for x in bl_bmin],
            "blender_bbox_max_from_raw": [round(float(x), 6) for x in bl_bmax],
            "dimensions_blender_xyz": [round(float(x), 6) for x in bl_dims],
            "max_extent": round(max_extent, 6),
            "raw_normal_audit": raw_nrm_audit,
            "embedded_images": img_audit,
            "facing_audit": facing_audit,
        },
        "blender_import_audit": bl_import,
        "welded_topology_audit": topo_audit,
        "strict_same_shell_self_intersection_audit": si_audit,
        "uv_exact_audit": uv_audit,
        "v2_vs_v3_head_geometric_delta": v2_delta,
        "original_attic_audit": orig_audit,
        "metrics_reconciliation": recon,
    }

    out_json = QA_DIR / "qa_report.json"
    out_json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(f"[QA] Technical Verdict: {tech_verdict}")
    for k, v in gates.items():
        print(f"  [{'PASS' if v else 'FAIL'}] {k}")
    print(f"[QA] Metrics reconciled: {recon['fields_checked']} fields checked, {recon['discrepancy_count']} discrepancies")
    if recon["discrepancies"]:
        for d in recon["discrepancies"]:
            print("  DISCREPANCY:", d)
    print(f"[QA] Saved {out_json.relative_to(REPO_ROOT)}")


if __name__ == "__main__":
    main()

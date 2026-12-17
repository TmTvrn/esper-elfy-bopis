#!/usr/bin/env python3
"""
Neon Batch-3 Independent QA Worker #3 — Galltank (`spout_tortoise`)
Task 1: Independent Technical Audit -> qa_report.json

STRICT FILE OWNERSHIP:
  Writes ONLY inside:
    art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/spout-tortoise/

Performs 100% independent verification from:
  1. `node tools/check-sculpt.mjs` exit code & output.
  2. Raw glTF 2.0 binary parsing (JSON + BIN chunks, images decoded via PIL,
     node extras, materials, raw POSITION / NORMAL / TEXCOORD_0 / indices).
  3. Fresh Blender 5.3.1 GLB re-import + position-welded (1e-5) topology audit
     (NM, B, W, degenerate faces, loose verts, duplicate faces, signed shell
     volumes, BVH exact inter-shell max gap & MST connectivity audit).
  4. Independent Exact 2D UV Overlap Check via Sutherland-Hodgman polygon
     clipping (clipped area > 1e-10), zero-area UV tris, OOB UVs.
  5. Independent Raw glTF Binary Normal Check (Codex's exact formula:
     opposing_mean_vn == 0 AND opposing_any_corner == 0).
  6. Reconciliation against worker `metrics.json` (flagging any discrepancy).
  7. Live pack (`scenery/station.glb`) `glass: false` & no paired `_shell` check,
     plus git verification that live packs & prior studies are untouched.
"""

import io
import json
import math
import struct
import subprocess
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
STUDY_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/spout-tortoise"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/spout-tortoise"

B3_GLB = STUDY_DIR / "spout_tortoise_b3.glb"
WORKER_METRICS = STUDY_DIR / "metrics.json"
ORIG_BLEND = Path("/tmp/spout_tortoise_original.blend")
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

COMPONENT_DTYPES = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TYPE_COUNTS = {
    "SCALAR": 1,
    "VEC2": 2,
    "VEC3": 3,
    "VEC4": 4,
}


# ---------------------------------------------------------------------------
# 1. Raw glTF 2.0 binary parser
# ---------------------------------------------------------------------------
def unpack_glb(glb_path: Path):
    raw = glb_path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", raw, 0)
    assert magic == b"glTF" and version == 2 and length == len(raw), f"Invalid GLB header: {glb_path}"

    json_len, json_type = struct.unpack_from("<I4s", raw, 12)
    assert json_type == b"JSON"
    doc = json.loads(raw[20 : 20 + json_len].decode("utf-8"))

    bin_off = 20 + json_len
    bin_len, bin_type = struct.unpack_from("<I4s", raw, bin_off)
    assert bin_type == b"BIN\x00"
    bin_data = raw[bin_off + 8 : bin_off + 8 + bin_len]
    return raw, doc, bin_data


def read_accessor(doc: dict, bin_data: bytes, acc_idx: int) -> np.ndarray:
    acc = doc["accessors"][acc_idx]
    bv = doc["bufferViews"][acc["bufferView"]]
    dtype = COMPONENT_DTYPES[acc["componentType"]]
    ncomp = TYPE_COUNTS[acc["type"]]
    count = acc["count"]
    offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    itemsize = np.dtype(dtype).itemsize * ncomp
    stride = bv.get("byteStride", itemsize)
    if stride == itemsize:
        arr = np.frombuffer(bin_data, dtype=dtype, count=count * ncomp, offset=offset)
        return arr.reshape((count, ncomp)).copy() if ncomp > 1 else arr.copy()
    out = np.empty((count, ncomp), dtype=dtype)
    for i in range(count):
        out[i] = np.frombuffer(bin_data, dtype=dtype, count=ncomp, offset=offset + i * stride)
    return out if ncomp > 1 else out.reshape(-1)


def parse_raw_glb_audit(glb_path: Path):
    raw, doc, bin_data = unpack_glb(glb_path)

    # Decode embedded images via PIL
    embedded_images = []
    for idx, img_def in enumerate(doc.get("images", [])):
        bv = doc["bufferViews"][img_def["bufferView"]]
        off = bv.get("byteOffset", 0)
        img_bytes = bin_data[off : off + bv["byteLength"]]
        with Image.open(io.BytesIO(img_bytes)) as im:
            im.load()
            w, h = im.size
            mode = im.mode
            fmt = im.format
        embedded_images.append({
            "index": idx,
            "name": img_def.get("name", f"image_{idx}"),
            "mimeType": img_def.get("mimeType"),
            "width": int(w),
            "height": int(h),
            "mode": mode,
            "format": fmt,
            "bytes": len(img_bytes),
        })

    materials = []
    textures = doc.get("textures", [])
    def tex_img(tex_ref):
        if not tex_ref:
            return None
        t = textures[tex_ref["index"]]
        return t.get("source")

    for mat in doc.get("materials", []):
        pbr = mat.get("pbrMetallicRoughness", {})
        materials.append({
            "name": mat.get("name"),
            "baseColorImage": tex_img(pbr.get("baseColorTexture")),
            "metallicRoughnessImage": tex_img(pbr.get("metallicRoughnessTexture")),
            "normalImage": tex_img(mat.get("normalTexture")),
            "occlusionImage": tex_img(mat.get("occlusionTexture")),
            "emissiveImage": tex_img(mat.get("emissiveTexture")),
            "emissiveFactor": mat.get("emissiveFactor"),
            "doubleSided": bool(mat.get("doubleSided", False)),
            "alphaMode": mat.get("alphaMode", "OPAQUE"),
            "extensions": list(mat.get("extensions", {}).keys()),
        })

    node_extras = []
    extras_model = None
    for node in doc.get("nodes", []):
        entry = {
            "name": node.get("name"),
            "mesh": node.get("mesh"),
            "translation": node.get("translation"),
            "rotation": node.get("rotation"),
            "scale": node.get("scale"),
            "extras": node.get("extras"),
        }
        node_extras.append(entry)
        if isinstance(node.get("extras"), dict) and "model" in node["extras"]:
            extras_model = node["extras"]["model"]

    primitives = []
    total_tris = 0
    total_verts = 0
    for m_idx, mesh in enumerate(doc.get("meshes", [])):
        for p_idx, prim in enumerate(mesh.get("primitives", [])):
            attrs = prim["attributes"]
            pos = read_accessor(doc, bin_data, attrs["POSITION"]).astype(np.float64)
            nrm = read_accessor(doc, bin_data, attrs["NORMAL"]).astype(np.float64)
            uv = read_accessor(doc, bin_data, attrs["TEXCOORD_0"]).astype(np.float64) if "TEXCOORD_0" in attrs else None
            if "indices" in prim:
                idx = read_accessor(doc, bin_data, prim["indices"]).astype(np.int64).reshape(-1, 3)
            else:
                idx = np.arange(len(pos), dtype=np.int64).reshape(-1, 3)
            total_tris += len(idx)
            total_verts += len(pos)
            primitives.append({
                "mesh_idx": m_idx,
                "prim_idx": p_idx,
                "mesh_name": mesh.get("name", f"mesh_{m_idx}"),
                "pos": pos,
                "nrm": nrm,
                "uv": uv,
                "tris": idx,
            })

    summary = {
        "glb_bytes": len(raw),
        "meshes_count": len(doc.get("meshes", [])),
        "primitives_count": len(primitives),
        "triangles": int(total_tris),
        "raw_gltf_vertices": int(total_verts),
        "materials_count": len(materials),
        "materials": materials,
        "embedded_images_count": len(embedded_images),
        "embedded_images": embedded_images,
        "all_images_1024x1024_png": (
            len(embedded_images) == 4
            and all(im["width"] == 1024 and im["height"] == 1024 and im["format"] == "PNG" for im in embedded_images)
        ),
        "node_extras": node_extras,
        "extras_model": extras_model,
        "extras_model_matches": extras_model == "spout_tortoise",
    }
    return doc, primitives, summary


# ---------------------------------------------------------------------------
# 2. Raw glTF binary normal check (Codex's exact formula)
# ---------------------------------------------------------------------------
def audit_raw_gltf_normals(prims: list):
    total_tris = 0
    zero_geo_area_tris = 0
    opposing_mean_vn = 0
    opposing_unit_mean_vn = 0
    opposing_any_corner = 0
    min_dot_unit_mean_vn_gn = float("inf")
    min_dot_unnorm_mean_vn_gn = float("inf")
    min_dot_corner_vn_gn = float("inf")
    sum_dot_unit_mean_vn_gn = 0.0
    non_unit_normals = 0
    bad_samples = []

    for pr in prims:
        pos = pr["pos"]
        nrm = pr["nrm"]
        tris = pr["tris"]
        total_tris += len(tris)

        nrm_len = np.linalg.norm(nrm, axis=1)
        non_unit_normals += int(np.sum(np.abs(nrm_len - 1.0) > 1e-3))

        a = pos[tris[:, 0]]
        b = pos[tris[:, 1]]
        c = pos[tris[:, 2]]
        cross = np.cross(b - a, c - a)
        cross_len = np.linalg.norm(cross, axis=1)
        zero_mask = cross_len <= 1e-18
        zero_geo_area_tris += int(np.sum(zero_mask))

        gn = np.divide(cross, cross_len[:, None], out=np.zeros_like(cross), where=cross_len[:, None] > 1e-18)

        vn0 = nrm[tris[:, 0]]
        vn1 = nrm[tris[:, 1]]
        vn2 = nrm[tris[:, 2]]
        mean_vn = (vn0 + vn1 + vn2) / 3.0
        mean_vn_len = np.linalg.norm(mean_vn, axis=1)
        unit_mean_vn = np.divide(mean_vn, mean_vn_len[:, None], out=np.zeros_like(mean_vn), where=mean_vn_len[:, None] > 1e-18)

        # Codex exact formula: dot(mean_vn, cross(b-a, c-a)) <= 0
        dot_raw_cross = np.einsum("ij,ij->i", mean_vn, cross)
        dot_unnorm = np.einsum("ij,ij->i", mean_vn, gn)
        dot_unit = np.einsum("ij,ij->i", unit_mean_vn, gn)

        d0 = np.einsum("ij,ij->i", vn0, gn)
        d1 = np.einsum("ij,ij->i", vn1, gn)
        d2 = np.einsum("ij,ij->i", vn2, gn)
        min_corner = np.minimum(np.minimum(d0, d1), d2)

        opp_mean_mask = dot_raw_cross <= 0.0
        opp_unit_mask = dot_unit <= 0.0
        opp_corner_mask = min_corner <= 0.0

        opposing_mean_vn += int(np.sum(opp_mean_mask))
        opposing_unit_mean_vn += int(np.sum(opp_unit_mask))
        opposing_any_corner += int(np.sum(opp_corner_mask))

        if len(tris) > 0:
            min_dot_unit_mean_vn_gn = min(min_dot_unit_mean_vn_gn, float(np.min(dot_unit)))
            min_dot_unnorm_mean_vn_gn = min(min_dot_unnorm_mean_vn_gn, float(np.min(dot_unnorm)))
            min_dot_corner_vn_gn = min(min_dot_corner_vn_gn, float(np.min(min_corner)))
            sum_dot_unit_mean_vn_gn += float(np.sum(dot_unit))

        for fi in np.where(opp_mean_mask | opp_corner_mask)[0][:10]:
            bad_samples.append({
                "tri": int(fi),
                "dot_unit_mean_vn_gn": round(float(dot_unit[fi]), 6),
                "min_corner_dot": round(float(min_corner[fi]), 6),
            })

    return {
        "triangles_checked": int(total_tris),
        "zero_geo_area_tris": int(zero_geo_area_tris),
        "non_unit_vertex_normals": int(non_unit_normals),
        "opposing_mean_vn": int(opposing_mean_vn),
        "opposing_unit_mean_vn": int(opposing_unit_mean_vn),
        "opposing_any_corner": int(opposing_any_corner),
        "min_dot_unit_mean_vn_gn": round(min_dot_unit_mean_vn_gn, 6),
        "min_dot_unnorm_mean_vn_gn": round(min_dot_unnorm_mean_vn_gn, 6),
        "min_corner_vn_dot_gn": round(min_dot_corner_vn_gn, 6),
        "mean_dot_unit_mean_vn_gn": round(sum_dot_unit_mean_vn_gn / max(total_tris, 1), 6),
        "bad_samples": bad_samples,
    }


# ---------------------------------------------------------------------------
# 3. Independent Exact 2D UV Overlap Check (Sutherland-Hodgman clipping)
# ---------------------------------------------------------------------------
def _cross2d(ax, ay, bx, by):
    return ax * by - ay * bx


def _poly_area_2d(poly):
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return 0.5 * abs(s)


def _ensure_ccw(tri):
    (x0, y0), (x1, y1), (x2, y2) = tri
    signed = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0)
    if signed < 0.0:
        return [(x0, y0), (x2, y2), (x1, y1)]
    return [(x0, y0), (x1, y1), (x2, y2)]


def sutherland_hodgman_clip(subject_poly, clip_poly_ccw):
    """Exact 2D Sutherland-Hodgman clipping of convex polygon against CCW convex clip polygon."""
    output = list(subject_poly)
    n_clip = len(clip_poly_ccw)
    for ci in range(n_clip):
        if not output:
            return []
        ax, ay = clip_poly_ccw[ci]
        bx, by = clip_poly_ccw[(ci + 1) % n_clip]
        ex, ey = bx - ax, by - ay

        inp = output
        output = []
        sx, sy = inp[-1]
        s_val = ex * (sy - ay) - ey * (sx - ax)
        s_in = s_val >= -1e-13

        for px, py in inp:
            p_val = ex * (py - ay) - ey * (px - ax)
            p_in = p_val >= -1e-13

            if p_in:
                if not s_in:
                    denom = s_val - p_val
                    if abs(denom) > 1e-18:
                        t = s_val / denom
                        output.append((sx + t * (px - sx), sy + t * (py - sy)))
                output.append((px, py))
            elif s_in:
                denom = s_val - p_val
                if abs(denom) > 1e-18:
                    t = s_val / denom
                    output.append((sx + t * (px - sx), sy + t * (py - sy)))
            sx, sy, s_val, s_in = px, py, p_val, p_in
    return output


def audit_exact_uv_overlaps(prims: list, area_eps: float = 1e-10):
    all_tris_uv = []
    oob_uvs = 0
    u_min = float("inf")
    v_min = float("inf")
    u_max = float("-inf")
    v_max = float("-inf")

    for pr in prims:
        uv = pr["uv"]
        tris = pr["tris"]
        assert uv is not None, "Missing TEXCOORD_0 in raw GLB"
        u_min = min(u_min, float(np.min(uv[:, 0])))
        v_min = min(v_min, float(np.min(uv[:, 1])))
        u_max = max(u_max, float(np.max(uv[:, 0])))
        v_max = max(v_max, float(np.max(uv[:, 1])))
        oob_uvs += int(np.sum((uv[:, 0] < -1e-7) | (uv[:, 0] > 1.0 + 1e-7) | (uv[:, 1] < -1e-7) | (uv[:, 1] > 1.0 + 1e-7)))
        for t in tris:
            all_tris_uv.append((
                (float(uv[t[0], 0]), float(uv[t[0], 1])),
                (float(uv[t[1], 0]), float(uv[t[1], 1])),
                (float(uv[t[2], 0]), float(uv[t[2], 1])),
            ))

    n = len(all_tris_uv)
    zero_area_uv_tris = 0
    flipped_uv_tris = 0
    min_tri_uv_area = float("inf")
    ccw_tris = []
    boxes = np.empty((n, 4), dtype=np.float64)

    for i, tri in enumerate(all_tris_uv):
        (x0, y0), (x1, y1), (x2, y2) = tri
        signed2 = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0)
        area = 0.5 * abs(signed2)
        if area < min_tri_uv_area:
            min_tri_uv_area = area
        if area <= area_eps:
            zero_area_uv_tris += 1
        if signed2 < -area_eps:
            flipped_uv_tris += 1
        ccw_tris.append(_ensure_ccw(tri))
        boxes[i, 0] = min(x0, x1, x2)
        boxes[i, 1] = min(y0, y1, y2)
        boxes[i, 2] = max(x0, x1, x2)
        boxes[i, 3] = max(y0, y1, y2)

    # Sweep-and-prune on X (exact AABB broadphase)
    order = np.argsort(boxes[:, 0])
    candidate_pairs = 0
    exact_intersections = 0
    max_overlap_area = 0.0
    sample_overlaps = []

    for a_pos in range(n):
        i = int(order[a_pos])
        i_xmax = boxes[i, 2]
        i_ymin = boxes[i, 1]
        i_ymax = boxes[i, 3]
        ti = ccw_tris[i]
        for b_pos in range(a_pos + 1, n):
            j = int(order[b_pos])
            if boxes[j, 0] >= i_xmax - 1e-12:
                break
            if boxes[j, 3] <= i_ymin + 1e-12 or boxes[j, 1] >= i_ymax - 1e-12:
                continue
            candidate_pairs += 1
            clipped = sutherland_hodgman_clip(ti, ccw_tris[j])
            if len(clipped) >= 3:
                ov_area = _poly_area_2d(clipped)
                if ov_area > area_eps:
                    exact_intersections += 1
                    if ov_area > max_overlap_area:
                        max_overlap_area = ov_area
                    if len(sample_overlaps) < 10:
                        sample_overlaps.append({
                            "tri_a": i,
                            "tri_b": j,
                            "overlap_area": float(ov_area),
                        })

    return {
        "uv_tris_checked": n,
        "aabb_candidate_pairs_tested": candidate_pairs,
        "exact_uv_intersections": exact_intersections,
        "area_threshold": area_eps,
        "max_overlap_area": float(max_overlap_area),
        "sample_overlaps": sample_overlaps,
        "zero_area_uv_tris": zero_area_uv_tris,
        "min_tri_uv_area": float(min_tri_uv_area),
        "flipped_uv_tris_gltf_v_down": flipped_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(u_min, 5), round(v_min, 5)],
        "uv_bounds_max": [round(u_max, 5), round(v_max, 5)],
    }


# ---------------------------------------------------------------------------
# 4. Fresh Blender GLB re-import topology + BVH inter-shell gap audit
# ---------------------------------------------------------------------------
def _count_bmesh_components(bm: bmesh.types.BMesh):
    visited = set()
    comps = []
    for f in bm.faces:
        if f.index in visited:
            continue
        stack = [f]
        visited.add(f.index)
        faces = []
        while stack:
            cur = stack.pop()
            faces.append(cur)
            for v in cur.verts:
                for lf in v.link_faces:
                    if lf.index not in visited:
                        visited.add(lf.index)
                        stack.append(lf)
        comps.append(faces)
    return comps


def _point_inside_bvh(bvh: BVHTree, pt: Vector) -> bool:
    """Parity raycast along 3 non-axis-aligned directions (majority vote)."""
    dirs = [
        Vector((0.731, 0.517, 0.445)).normalized(),
        Vector((-0.413, 0.809, 0.418)).normalized(),
        Vector((0.291, -0.583, 0.758)).normalized(),
    ]
    inside_votes = 0
    for d in dirs:
        hits = 0
        origin = pt.copy()
        for _ in range(64):
            loc, nrm, idx, dist = bvh.ray_cast(origin, d)
            if loc is None:
                break
            hits += 1
            origin = loc + d * 1e-5
        if hits % 2 == 1:
            inside_votes += 1
    return inside_votes >= 2


def audit_bvh_shell_gaps(shells_tris_world: list):
    """
    Exact BVH inter-shell gap audit across all welded shells.
    shells_tris_world: list of (verts_list, tris_index_list) per shell.
    Computes:
      - Exact pairwise distance matrix via BVHTree.overlap() (0.0 if intersecting),
        containment raycast (0.0 if strictly nested inside another closed shell),
        and dense sample-to-surface nearest queries (verts + edge midpoints + face centers)
        in both directions.
      - max_nearest_other_shell_gap_m: worst shell's distance to its nearest other shell.
      - max_mst_gap_to_main_m: max edge weight in Prim's MST across all shells (catches
        detached clusters of 2+ shells that touch each other but float away from main body).
      - floating_shells_gt_1_5cm: count of shells separated by > 0.015 m (either metric).
    """
    n = len(shells_tris_world)
    if n <= 1:
        return {
            "shell_count": n,
            "max_nearest_other_shell_gap_m": 0.0,
            "max_mst_gap_to_main_m": 0.0,
            "max_shell_gap_m": 0.0,
            "floating_shells_gt_1_5cm": 0,
            "non_overlapping_shells": 0,
            "per_shell_summary": [],
        }

    bvhs = []
    samples = []
    bboxes = []
    tri_counts = []
    for verts, tris in shells_tris_world:
        bvhs.append(BVHTree.FromPolygons(verts, tris, all_triangles=True))
        tri_counts.append(len(tris))
        pts = list(verts)
        # Add face centers and edge midpoints for high precision if non-overlapping
        for a, b, c in tris:
            va, vb, vc = verts[a], verts[b], verts[c]
            pts.append((va + vb + vc) / 3.0)
            pts.append((va + vb) * 0.5)
            pts.append((vb + vc) * 0.5)
            pts.append((vc + va) * 0.5)
        samples.append(pts)
        xs = [v.x for v in verts]
        ys = [v.y for v in verts]
        zs = [v.z for v in verts]
        bboxes.append((Vector((min(xs), min(ys), min(zs))), Vector((max(xs), max(ys), max(zs)))))

    dist_mat = np.full((n, n), np.inf, dtype=np.float64)
    np.fill_diagonal(dist_mat, 0.0)
    overlap_counts = [0] * n

    for i in range(n):
        for j in range(i + 1, n):
            ov = bvhs[i].overlap(bvhs[j])
            if ov:
                dist_mat[i, j] = dist_mat[j, i] = 0.0
                overlap_counts[i] += 1
                overlap_counts[j] += 1
                continue
            # Check strict nesting (one closed shell inside another)
            if _point_inside_bvh(bvhs[j], samples[i][0]) or _point_inside_bvh(bvhs[i], samples[j][0]):
                dist_mat[i, j] = dist_mat[j, i] = 0.0
                overlap_counts[i] += 1
                overlap_counts[j] += 1
                continue
            # Exact nearest distance between sample points and opposing BVH surface
            best = float("inf")
            for p in samples[i]:
                _, _, _, d = bvhs[j].find_nearest(p)
                if d is not None and d < best:
                    best = d
            for p in samples[j]:
                _, _, _, d = bvhs[i].find_nearest(p)
                if d is not None and d < best:
                    best = d
            dist_mat[i, j] = dist_mat[j, i] = best

    nearest_gaps = []
    for i in range(n):
        others = [dist_mat[i, j] for j in range(n) if j != i]
        nearest_gaps.append(float(min(others)))

    # Prim's MST starting from largest shell (main body)
    main_idx = int(np.argmax(tri_counts))
    in_tree = {main_idx}
    mst_edges = []
    shell_mst_gap = {main_idx: 0.0}
    while len(in_tree) < n:
        best_w = float("inf")
        best_u = -1
        best_v = -1
        for u in in_tree:
            for v in range(n):
                if v in in_tree:
                    continue
                if dist_mat[u, v] < best_w:
                    best_w = float(dist_mat[u, v])
                    best_u, best_v = u, v
        in_tree.add(best_v)
        mst_edges.append((best_u, best_v, best_w))
        shell_mst_gap[best_v] = best_w

    max_nearest_gap = float(max(nearest_gaps))
    max_mst_gap = float(max((w for _, _, w in mst_edges), default=0.0))
    max_shell_gap = max(max_nearest_gap, max_mst_gap)
    floating_gt_1_5cm = sum(1 for i in range(n) if max(nearest_gaps[i], shell_mst_gap[i]) > 0.015)

    per_shell = []
    for i in range(n):
        bmin, bmax = bboxes[i]
        per_shell.append({
            "shell_id": i,
            "tris": int(tri_counts[i]),
            "overlapping_neighbor_shells": int(overlap_counts[i]),
            "nearest_other_shell_gap_m": round(nearest_gaps[i], 6),
            "mst_gap_to_main_m": round(shell_mst_gap[i], 6),
            "bbox_min": [round(float(bmin.x), 4), round(float(bmin.y), 4), round(float(bmin.z), 4)],
            "bbox_max": [round(float(bmax.x), 4), round(float(bmax.y), 4), round(float(bmax.z), 4)],
        })

    return {
        "shell_count": n,
        "main_shell_id": main_idx,
        "main_shell_tris": int(tri_counts[main_idx]),
        "max_nearest_other_shell_gap_m": round(max_nearest_gap, 6),
        "max_mst_gap_to_main_m": round(max_mst_gap, 6),
        "max_shell_gap_m": round(max_shell_gap, 6),
        "floating_shells_gt_1_5cm": int(floating_gt_1_5cm),
        "non_overlapping_shells": int(sum(1 for g in nearest_gaps if g > 0.0)),
        "per_shell_summary": per_shell,
    }


def audit_reimported_blender_topology(glb_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object, found {len(mesh_objs)}"
    obj = mesh_objs[0]
    mesh = obj.data
    mw = obj.matrix_world.copy()

    # Raw re-imported bmesh (before welding)
    bm_raw = bmesh.new()
    bm_raw.from_mesh(mesh)
    bm_raw.verts.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()
    bm_raw.verts.index_update()
    bm_raw.faces.index_update()
    raw_verts = len(bm_raw.verts)
    raw_tris = len(bm_raw.faces)
    raw_components = len(_count_bmesh_components(bm_raw))
    bm_raw.free()

    # World-space bounding box
    world_coords = np.array([list(mw @ v.co) for v in mesh.vertices], dtype=np.float64)
    bbox_min = world_coords.min(axis=0)
    bbox_max = world_coords.max(axis=0)
    dims = bbox_max - bbox_min
    max_extent = float(np.max(dims))

    # Position-welded (1e-5) bmesh in world space
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.transform(bm, matrix=mw, verts=bm.verts)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    bm.verts.index_update()
    bm.edges.index_update()
    bm.faces.index_update()

    welded_verts = len(bm.verts)
    welded_tris = len(bm.faces)

    # Check duplicate faces (both unordered vertex set and directed)
    seen_unordered = set()
    dup_faces = 0
    for f in bm.faces:
        key = tuple(sorted(v.index for v in f.verts))
        if key in seen_unordered:
            dup_faces += 1
        else:
            seen_unordered.add(key)

    nm_edges = sum(1 for e in bm.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm.faces if f.calc_area() <= 1e-10 or len({v.index for v in f.verts}) < 3)
    loose_verts = sum(1 for v in bm.verts if len(v.link_faces) == 0)

    shells = _count_bmesh_components(bm)
    inverted_shells = 0
    shell_signed_vols = []
    shells_tris_world = []

    for comp_faces in shells:
        vol = 0.0
        v_map = {}
        s_verts = []
        s_tris = []
        for f in comp_faces:
            vs = [v.co for v in f.verts]
            assert len(vs) == 3, f"Non-tri face found ({len(vs)} verts)"
            vol += vs[0].dot(vs[1].cross(vs[2])) / 6.0
            tri_idx = []
            for v in f.verts:
                if v.index not in v_map:
                    v_map[v.index] = len(s_verts)
                    s_verts.append(v.co.copy())
                tri_idx.append(v_map[v.index])
            s_tris.append(tuple(tri_idx))
        shell_signed_vols.append(float(vol))
        if vol <= 0.0:
            inverted_shells += 1
        shells_tris_world.append((s_verts, s_tris))

    bvh_gap_audit = audit_bvh_shell_gaps(shells_tris_world)
    bm.free()

    return {
        "object_name": obj.name,
        "materials": len(mesh.materials),
        "material_names": [m.name if m else None for m in mesh.materials],
        "uv_layers": len(mesh.uv_layers),
        "raw_gltf_vertices_reimport": int(raw_verts),
        "triangles_reimport": int(raw_tris),
        "raw_components": int(raw_components),
        "position_welded_vertices": int(welded_verts),
        "position_welded_triangles": int(welded_tris),
        "position_welded_shells": int(len(shells)),
        "duplicate_faces": int(dup_faces),
        "non_manifold_edges": int(nm_edges),
        "boundary_edges": int(boundary_edges),
        "wire_edges": int(wire_edges),
        "degenerate_faces": int(degenerate_faces),
        "loose_verts": int(loose_verts),
        "inverted_shells": int(inverted_shells),
        "min_shell_signed_vol": round(min(shell_signed_vols), 8) if shell_signed_vols else 0.0,
        "total_signed_vol": round(sum(shell_signed_vols), 6),
        "bvh_shell_gap_audit": bvh_gap_audit,
        "bbox_min_blender_xyz": [round(float(x), 5) for x in bbox_min],
        "bbox_max_blender_xyz": [round(float(x), 5) for x in bbox_max],
        "dimensions_blender_xyz": [round(float(x), 5) for x in dims],
        "max_extent": round(max_extent, 6),
        "origin_world": [round(float(x), 6) for x in obj.location],
        "rotation_euler": [round(float(x), 6) for x in obj.rotation_euler],
        "scale_world": [round(float(x), 6) for x in obj.scale],
    }


# ---------------------------------------------------------------------------
# 5. Original pack mesh & live station.glb verification
# ---------------------------------------------------------------------------
def audit_original_blend(blend_path: Path):
    bpy.ops.wm.open_mainfile(filepath=str(blend_path))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    all_world_pts = []
    raw_tris = 0
    unique_tris = 0
    total_shells = 0
    for obj in mesh_objs:
        mw = obj.matrix_world.copy()
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bmesh.ops.transform(bm, matrix=mw, verts=bm.verts)
        raw_tris += len(bm.faces)
        all_world_pts.extend([list(v.co) for v in bm.verts])

        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.verts.index_update()
        bm.faces.index_update()
        seen = set()
        for f in bm.faces:
            seen.add(tuple(sorted(v.index for v in f.verts)))
        unique_tris += len(seen)
        total_shells += len(_count_bmesh_components(bm))
        bm.free()

    pts = np.array(all_world_pts, dtype=np.float64)
    bmin = pts.min(axis=0)
    bmax = pts.max(axis=0)
    dims = bmax - bmin
    return {
        "mesh_objects": len(mesh_objs),
        "object_names": [o.name for o in mesh_objs],
        "raw_triangles": int(raw_tris),
        "unique_triangles": int(unique_tris),
        "welded_shells": int(total_shells),
        "bbox_min_blender_xyz": [round(float(x), 5) for x in bmin],
        "bbox_max_blender_xyz": [round(float(x), 5) for x in bmax],
        "dimensions_blender_xyz": [round(float(x), 5) for x in dims],
    }


def audit_live_pack(station_glb: Path):
    _, doc, bin_data = unpack_glb(station_glb)
    target_node = None
    paired_shell_nodes = []
    for node in doc.get("nodes", []):
        name = node.get("name", "")
        extras = node.get("extras") or {}
        if extras.get("model") == "spout_tortoise" or name == "spout_tortoise":
            target_node = node
        if "spout_tortoise" in name and ("shell" in name or extras.get("glass") is True):
            paired_shell_nodes.append({"name": name, "extras": extras})

    live_tris = 0
    if target_node is not None and "mesh" in target_node:
        mesh = doc["meshes"][target_node["mesh"]]
        for prim in mesh.get("primitives", []):
            if "indices" in prim:
                live_tris += doc["accessors"][prim["indices"]]["count"] // 3
            else:
                live_tris += doc["accessors"][prim["attributes"]["POSITION"]]["count"] // 3

    extras = (target_node or {}).get("extras") or {}
    return {
        "pack": str(station_glb.relative_to(REPO_ROOT)),
        "node_found": target_node is not None,
        "node_name": (target_node or {}).get("name"),
        "live_pack_raw_triangles": int(live_tris),
        "node_extras": extras,
        "glass": extras.get("glass"),
        "paired_shell_node_exists": len(paired_shell_nodes) > 0,
        "paired_shell_nodes": paired_shell_nodes,
    }


def audit_git_untouched():
    diff_res = subprocess.run(
        ["git", "diff", "--name-only"],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    staged_res = subprocess.run(
        ["git", "diff", "--cached", "--name-only"],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    status_res = subprocess.run(
        ["git", "status", "--porcelain"],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    modified_tracked = [l.strip() for l in (diff_res.stdout + "\n" + staged_res.stdout).splitlines() if l.strip()]
    status_lines = [l for l in status_res.stdout.splitlines() if l.strip()]
    # Check if any live pack or committed prior study was modified
    touched_live_or_committed = [
        p for p in modified_tracked
        if p.startswith("art-source/shelf-atlas/display-lab/scenery/")
        or p.startswith("art-source/shelf-atlas/display-lab/studies/neon/round-")
        or p.startswith("art-source/shelf-atlas/display-lab/studies/neon/batch-1")
        or p.startswith("art-source/shelf-atlas/display-lab/studies/neon/batch-2")
        or not p.startswith("art-source/shelf-atlas/display-lab/studies/neon/batch-3/")
    ]
    return {
        "modified_tracked_files": modified_tracked,
        "git_status_lines": status_lines,
        "touched_live_packs_or_prior_studies": touched_live_or_committed,
        "prior_studies_and_live_packs_untouched": len(touched_live_or_committed) == 0,
    }


# ---------------------------------------------------------------------------
# 6. Reconciliation against worker metrics.json
# ---------------------------------------------------------------------------
def reconcile_metrics(worker_m: dict, raw_glb: dict, topo: dict, uv: dict, nrm: dict, check_rc: int):
    discrepancies = []

    def cmp_exact(key, expected, actual):
        if expected != actual:
            discrepancies.append({
                "field": key,
                "worker_metrics": expected,
                "independent_qa": actual,
                "severity": "mismatch",
            })

    def cmp_float(key, expected, actual, tol=1e-4):
        if expected is None or abs(float(expected) - float(actual)) > tol:
            discrepancies.append({
                "field": key,
                "worker_metrics": expected,
                "independent_qa": actual,
                "delta": None if expected is None else round(float(actual) - float(expected), 6),
                "severity": "mismatch",
            })

    def cmp_vec(key, expected, actual, tol=1e-4):
        if not expected or len(expected) != len(actual):
            discrepancies.append({"field": key, "worker_metrics": expected, "independent_qa": actual, "severity": "mismatch"})
            return
        max_d = max(abs(float(a) - float(b)) for a, b in zip(expected, actual))
        if max_d > tol:
            discrepancies.append({
                "field": key,
                "worker_metrics": expected,
                "independent_qa": actual,
                "max_delta": round(max_d, 6),
                "severity": "mismatch",
            })

    cmp_exact("model", worker_m.get("model"), raw_glb["extras_model"])
    cmp_exact("materials", worker_m.get("materials"), raw_glb["materials_count"])
    cmp_exact("embedded_images", worker_m.get("embedded_images"), raw_glb["embedded_images_count"])
    cmp_exact("triangles", worker_m.get("triangles"), raw_glb["triangles"])
    cmp_exact("raw_gltf_vertices", worker_m.get("raw_gltf_vertices"), raw_glb["raw_gltf_vertices"])
    cmp_exact("position_welded_vertices", worker_m.get("position_welded_vertices"), topo["position_welded_vertices"])
    cmp_exact("raw_components", worker_m.get("raw_components"), topo["raw_components"])
    cmp_exact("position_welded_shells", worker_m.get("position_welded_shells"), topo["position_welded_shells"])
    cmp_exact("floating_shells", worker_m.get("floating_shells"), topo["bvh_shell_gap_audit"]["floating_shells_gt_1_5cm"])
    cmp_exact("duplicate_faces", worker_m.get("duplicate_faces"), topo["duplicate_faces"])
    cmp_exact("non_manifold_edges", worker_m.get("non_manifold_edges"), topo["non_manifold_edges"])
    cmp_exact("boundary_edges", worker_m.get("boundary_edges"), topo["boundary_edges"])
    cmp_exact("wire_edges", worker_m.get("wire_edges"), topo["wire_edges"])
    cmp_exact("degenerate_faces", worker_m.get("degenerate_faces"), topo["degenerate_faces"])
    cmp_exact("loose_verts", worker_m.get("loose_verts"), topo["loose_verts"])
    cmp_exact("inverted_shells", worker_m.get("inverted_shells"), topo["inverted_shells"])
    cmp_exact("exact_uv_intersections", worker_m.get("exact_uv_intersections"), uv["exact_uv_intersections"])
    cmp_exact("zero_area_uv_tris", worker_m.get("zero_area_uv_tris"), uv["zero_area_uv_tris"])
    cmp_exact("oob_uvs", worker_m.get("oob_uvs"), uv["oob_uvs"])
    cmp_exact("opposing_normal_faces", worker_m.get("opposing_normal_faces"), nrm["opposing_mean_vn"])
    cmp_exact("opposing_any_corner_faces", worker_m.get("opposing_any_corner_faces"), nrm["opposing_any_corner"])
    cmp_exact("check_sculpt_exit_code", worker_m.get("check_sculpt_exit_code"), check_rc)

    cmp_float("min_dot_unit_mean_vn_gn", worker_m.get("min_dot_unit_mean_vn_gn"), nrm["min_dot_unit_mean_vn_gn"], tol=1e-4)
    cmp_float("min_corner_vn_dot_gn", worker_m.get("min_corner_vn_dot_gn"), nrm["min_corner_vn_dot_gn"], tol=1e-4)
    cmp_float("mean_dot_unit_mean_vn_gn", worker_m.get("mean_dot_unit_mean_vn_gn"), nrm["mean_dot_unit_mean_vn_gn"], tol=1e-4)
    cmp_vec("bbox_min_blender_xyz", worker_m.get("bbox_min_blender_xyz"), topo["bbox_min_blender_xyz"], tol=1e-4)
    cmp_vec("bbox_max_blender_xyz", worker_m.get("bbox_max_blender_xyz"), topo["bbox_max_blender_xyz"], tol=1e-4)
    cmp_vec("dimensions_blender_xyz", worker_m.get("dimensions_blender_xyz"), topo["dimensions_blender_xyz"], tol=1e-4)
    cmp_vec("origin_world", worker_m.get("origin_world"), topo["origin_world"], tol=1e-5)

    # Note: glTF UV V=1-V_blender when exported, so check bounds cleanly (tolerance 0.005 for rounding in worker)
    # In worker metrics.json uv_bounds_min=[0.02, 0.02], uv_bounds_max=[0.984, 0.98]
    # Note glTF V = 1 - Blender_V, so compare both direct and 1-V flipped for clarity!
    w_umin, w_vmin = worker_m.get("uv_bounds_min", [None, None])
    w_umax, w_vmax = worker_m.get("uv_bounds_max", [None, None])
    q_umin, q_vmin = uv["uv_bounds_min"]
    q_umax, q_vmax = uv["uv_bounds_max"]
    # Compare u directly, and v against either direct or flipped (1-v)
    if w_umin is not None:
        v_direct_ok = abs(w_vmin - q_vmin) <= 0.002 and abs(w_vmax - q_vmax) <= 0.002
        v_flip_ok = abs(w_vmin - (1.0 - q_vmax)) <= 0.002 and abs(w_vmax - (1.0 - q_vmin)) <= 0.002
        u_ok = abs(w_umin - q_umin) <= 0.002 and abs(w_umax - q_umax) <= 0.002
        if not (u_ok and (v_direct_ok or v_flip_ok)):
            discrepancies.append({
                "field": "uv_bounds",
                "worker_metrics": {"min": [w_umin, w_vmin], "max": [w_umax, w_vmax]},
                "independent_qa_gltf": {"min": [q_umin, q_vmin], "max": [q_umax, q_vmax]},
                "severity": "mismatch",
            })

    return discrepancies


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)

    # 1. check-sculpt.mjs
    cs = subprocess.run(
        ["node", str(CHECK_SCULPT), str(B3_GLB)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    check_sculpt_info = {
        "exit_code": int(cs.returncode),
        "stdout": [l for l in cs.stdout.splitlines() if l.strip()],
        "stderr": [l for l in cs.stderr.splitlines() if l.strip()],
    }

    # 2. Raw GLB audit
    _, prims, raw_glb_summary = parse_raw_glb_audit(B3_GLB)

    # 3. Raw glTF binary normal audit (Codex exact formula)
    normal_audit = audit_raw_gltf_normals(prims)

    # 4. Independent exact 2D UV overlap audit (Sutherland-Hodgman)
    uv_audit = audit_exact_uv_overlaps(prims, area_eps=1e-10)

    # 5. Fresh Blender re-import topology & BVH shell gap audit
    topo_audit = audit_reimported_blender_topology(B3_GLB)

    # 6. Original pack mesh & live station.glb check
    orig_audit = audit_original_blend(ORIG_BLEND)
    live_pack_audit = audit_live_pack(STATION_GLB)
    git_audit = audit_git_untouched()

    # 7. Reconcile against worker metrics.json
    worker_m = json.loads(WORKER_METRICS.read_text(encoding="utf-8"))
    discrepancies = reconcile_metrics(
        worker_m, raw_glb_summary, topo_audit, uv_audit, normal_audit, cs.returncode
    )

    dim_delta = [
        round(topo_audit["dimensions_blender_xyz"][i] - orig_audit["dimensions_blender_xyz"][i], 5)
        for i in range(3)
    ]

    gates = {
        "check_sculpt_exit_0": cs.returncode == 0,
        "single_material": raw_glb_summary["materials_count"] == 1 and topo_audit["materials"] == 1,
        "four_1024_images": raw_glb_summary["all_images_1024x1024_png"],
        "extras_model_exact": raw_glb_summary["extras_model_matches"],
        "max_extent_1_0": abs(topo_audit["max_extent"] - 1.0) <= 1e-4,
        "z_min_0_0": abs(topo_audit["bbox_min_blender_xyz"][2]) <= 1e-4,
        "origin_0_0_0": all(abs(x) <= 1e-5 for x in topo_audit["origin_world"]),
        "nm_0": topo_audit["non_manifold_edges"] == 0,
        "b_0": topo_audit["boundary_edges"] == 0,
        "w_0": topo_audit["wire_edges"] == 0,
        "degenerate_faces_0": topo_audit["degenerate_faces"] == 0,
        "loose_verts_0": topo_audit["loose_verts"] == 0,
        "duplicate_faces_0": topo_audit["duplicate_faces"] == 0,
        "inverted_shells_0": topo_audit["inverted_shells"] == 0,
        "no_floating_shells_gt_1_5cm": topo_audit["bvh_shell_gap_audit"]["floating_shells_gt_1_5cm"] == 0,
        "exact_uv_intersections_0": uv_audit["exact_uv_intersections"] == 0,
        "zero_area_uv_tris_0": uv_audit["zero_area_uv_tris"] == 0,
        "oob_uvs_0": uv_audit["oob_uvs"] == 0,
        "opposing_mean_vn_0": normal_audit["opposing_mean_vn"] == 0,
        "opposing_any_corner_0": normal_audit["opposing_any_corner"] == 0,
        "live_pack_glass_false": live_pack_audit["node_found"] and live_pack_audit["glass"] is False and not live_pack_audit["paired_shell_node_exists"],
        "prior_studies_live_packs_untouched": git_audit["prior_studies_and_live_packs_untouched"],
        "metrics_json_reconciled": len(discrepancies) == 0,
    }

    tech_verdict = "PASS" if all(gates.values()) else "FAIL"

    report = {
        "qa_worker": "Neon Batch-3 Independent QA Worker #3",
        "model_id": "spout_tortoise",
        "display_name": "Galltank",
        "glb_path": str(B3_GLB.relative_to(REPO_ROOT)),
        "technical_verdict": tech_verdict,
        "gates": gates,
        "metrics_reconciliation_discrepancies": discrepancies,
        "check_sculpt": check_sculpt_info,
        "raw_glb": raw_glb_summary,
        "reimported_blender_topology": topo_audit,
        "exact_uv_audit": uv_audit,
        "raw_gltf_normal_audit": normal_audit,
        "original_pack_mesh": orig_audit,
        "dimension_delta_vs_original_xyz": dim_delta,
        "triangle_reduction_pct_vs_live_pack_raw": round(
            100.0 * (1.0 - raw_glb_summary["triangles"] / max(live_pack_audit["live_pack_raw_triangles"], 1)), 2
        ),
        "triangle_reduction_pct_vs_orig_unique": round(
            100.0 * (1.0 - raw_glb_summary["triangles"] / max(orig_audit["unique_triangles"], 1)), 2
        ),
        "live_pack_check": live_pack_audit,
        "git_untouched_check": git_audit,
    }

    out_path = QA_DIR / "qa_report.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"[QA Audit] Wrote {out_path.relative_to(REPO_ROOT)}")
    print(f"[QA Audit] technical_verdict = {tech_verdict}")
    print(f"[QA Audit] failed_gates = {[k for k, v in gates.items() if not v]}")
    print(f"[QA Audit] discrepancies = {len(discrepancies)}")
    print(f"[QA Audit] tris={raw_glb_summary['triangles']}, raw_verts={raw_glb_summary['raw_gltf_vertices']}, "
          f"welded_verts={topo_audit['position_welded_vertices']}, shells={topo_audit['position_welded_shells']}")
    print(f"[QA Audit] NM={topo_audit['non_manifold_edges']} B={topo_audit['boundary_edges']} W={topo_audit['wire_edges']} "
          f"degen={topo_audit['degenerate_faces']} loose={topo_audit['loose_verts']} inv={topo_audit['inverted_shells']} "
          f"max_shell_gap_m={topo_audit['bvh_shell_gap_audit']['max_shell_gap_m']}")
    print(f"[QA Audit] UV intersections={uv_audit['exact_uv_intersections']} (pairs={uv_audit['aabb_candidate_pairs_tested']}), "
          f"zero_area={uv_audit['zero_area_uv_tris']}, oob={uv_audit['oob_uvs']}")
    print(f"[QA Audit] Normals: opposing_mean_vn={normal_audit['opposing_mean_vn']}, "
          f"opposing_any_corner={normal_audit['opposing_any_corner']}, "
          f"min_unit_mean={normal_audit['min_dot_unit_mean_vn_gn']}, min_corner={normal_audit['min_corner_vn_dot_gn']}")


if __name__ == "__main__":
    main()

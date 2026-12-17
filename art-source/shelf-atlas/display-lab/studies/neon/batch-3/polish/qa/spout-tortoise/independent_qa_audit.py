#!/usr/bin/env python3
"""
Independent QA Audit for Galltank (spout_tortoise) v2 Polish.
Fresh binary GLB parse — zero trust in worker metrics.json!

Strictly writes ONLY to:
  art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/
"""

import io
import json
import math
import os
import struct
import subprocess
import sys
from collections import defaultdict, deque

import numpy as np
from PIL import Image

REPO_ROOT = "/home/antigravity/TmTvrn/esper-elfy-bopis"
GLB_PATH = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/spout_tortoise_b3_v2.glb",
)
V1_GLB_PATH = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/studies/neon/batch-3/spout-tortoise/spout_tortoise_b3.glb",
)
WORKER_METRICS_PATH = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/metrics.json",
)
CHECK_SCULPT_PATH = os.path.join(REPO_ROOT, "tools/check-sculpt.mjs")
OUT_DIR = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise",
)
QA_REPORT_PATH = os.path.join(OUT_DIR, "qa_report.json")


# ---------------------------------------------------------------------------
# 1. check-sculpt.mjs
# ---------------------------------------------------------------------------
def run_check_sculpt(glb_path: str) -> dict:
    proc = subprocess.run(
        ["node", CHECK_SCULPT_PATH, glb_path],
        capture_output=True,
        text=True,
        check=False,
    )
    return {
        "command": f"node {CHECK_SCULPT_PATH} {glb_path}",
        "exit_code": proc.returncode,
        "stdout": [line for line in proc.stdout.splitlines() if line.strip()],
        "stderr": [line for line in proc.stderr.splitlines() if line.strip()],
    }


# ---------------------------------------------------------------------------
# 2. Pure Binary GLB 2.0 Parser
# ---------------------------------------------------------------------------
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
    "MAT4": 16,
}


def parse_glb_raw(glb_path: str) -> dict:
    with open(glb_path, "rb") as f:
        raw = f.read()

    if len(raw) < 20:
        raise ValueError("GLB file shorter than 20 bytes")
    magic, version, total_len = struct.unpack_from("<4sII", raw, 0)
    if magic != b"glTF" or version != 2 or total_len != len(raw):
        raise ValueError(
            f"Invalid GLB header: magic={magic!r}, version={version}, len={total_len} vs {len(raw)}"
        )

    pos = 12
    json_chunk = None
    bin_chunk = None
    while pos < len(raw):
        chunk_len, chunk_type = struct.unpack_from("<I4s", raw, pos)
        pos += 8
        chunk_data = raw[pos : pos + chunk_len]
        pos += chunk_len
        if chunk_type == b"JSON":
            json_chunk = json.loads(chunk_data.decode("utf-8"))
        elif chunk_type == b"BIN\x00":
            bin_chunk = chunk_data

    if json_chunk is None or bin_chunk is None:
        raise ValueError("Missing JSON or BIN chunk in GLB")

    def read_accessor(acc_idx: int) -> np.ndarray:
        acc = json_chunk["accessors"][acc_idx]
        bv = json_chunk["bufferViews"][acc["bufferView"]]
        dtype = COMPONENT_DTYPES[acc["componentType"]]
        ncomp = TYPE_COUNTS[acc["type"]]
        count = acc["count"]
        elem_size = np.dtype(dtype).itemsize * ncomp
        byte_offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        stride = bv.get("byteStride", elem_size)
        if stride == elem_size:
            arr = np.frombuffer(
                bin_chunk,
                dtype=dtype,
                count=count * ncomp,
                offset=byte_offset,
            )
            arr = arr.reshape((count, ncomp)) if ncomp > 1 else arr.copy()
            return arr.copy()
        out = np.empty((count, ncomp) if ncomp > 1 else (count,), dtype=dtype)
        for i in range(count):
            off = byte_offset + i * stride
            vals = np.frombuffer(bin_chunk, dtype=dtype, count=ncomp, offset=off)
            out[i] = vals if ncomp > 1 else vals[0]
        return out

    meshes = json_chunk.get("meshes", [])
    nodes = json_chunk.get("nodes", [])
    materials = json_chunk.get("materials", [])
    textures = json_chunk.get("textures", [])
    images = json_chunk.get("images", [])

    if len(meshes) != 1 or len(meshes[0].get("primitives", [])) != 1:
        raise ValueError(
            f"Expected 1 mesh with 1 primitive, got {len(meshes)} meshes / "
            f"{[len(m.get('primitives', [])) for m in meshes]} primitives"
        )
    prim = meshes[0]["primitives"][0]
    attrs = prim["attributes"]

    positions_gltf = read_accessor(attrs["POSITION"]).astype(np.float64)
    normals_gltf = read_accessor(attrs["NORMAL"]).astype(np.float64)
    uv0_gltf = read_accessor(attrs["TEXCOORD_0"]).astype(np.float64)
    uv_layers = sorted([k for k in attrs.keys() if k.startswith("TEXCOORD_")])

    if "indices" in prim:
        indices = read_accessor(prim["indices"]).astype(np.int64)
    else:
        indices = np.arange(len(positions_gltf), dtype=np.int64)
    if len(indices) % 3 != 0:
        raise ValueError(f"Index count {len(indices)} not divisible by 3")
    faces = indices.reshape((-1, 3))

    decoded_images = []
    image_objs = {}
    total_vram_rgba_bytes = 0
    for idx, img in enumerate(images):
        bv = json_chunk["bufferViews"][img["bufferView"]]
        off = bv.get("byteOffset", 0)
        length = bv["byteLength"]
        img_bytes = bin_chunk[off : off + length]
        pil_img = Image.open(io.BytesIO(img_bytes))
        pil_img.load()
        w, h = pil_img.size
        vram_base = w * h * 4
        total_vram_rgba_bytes += vram_base
        arr = np.asarray(pil_img.convert("RGB"), dtype=np.float32) / 255.0
        decoded_images.append(
            {
                "index": idx,
                "name": img.get("name", ""),
                "mimeType": img.get("mimeType", ""),
                "width": w,
                "height": h,
                "mode": pil_img.mode,
                "format": pil_img.format,
                "compressed_bytes": length,
                "uncompressed_rgba8_bytes": vram_base,
                "uncompressed_rgba8_mb": round(vram_base / (1024 * 1024), 4),
                "mean_rgb": [round(float(arr[:, :, c].mean()), 4) for c in range(3)],
                "max_rgb": [round(float(arr[:, :, c].max()), 4) for c in range(3)],
            }
        )
        image_objs[idx] = pil_img

    mat_summaries = []
    for m in materials:
        pbr = m.get("pbrMetallicRoughness", {})

        def tex_to_img(slot):
            if not slot:
                return None
            t_idx = slot.get("index")
            if t_idx is None:
                return None
            return textures[t_idx].get("source")

        mat_summaries.append(
            {
                "name": m.get("name", ""),
                "baseColorImage": tex_to_img(pbr.get("baseColorTexture")),
                "metallicRoughnessImage": tex_to_img(pbr.get("metallicRoughnessTexture")),
                "normalImage": tex_to_img(m.get("normalTexture")),
                "occlusionImage": tex_to_img(m.get("occlusionTexture")),
                "emissiveImage": tex_to_img(m.get("emissiveTexture")),
                "emissiveFactor": m.get("emissiveFactor"),
                "doubleSided": m.get("doubleSided", False),
                "alphaMode": m.get("alphaMode", "OPAQUE"),
                "extensions": sorted(list(m.get("extensions", {}).keys())),
            }
        )

    node_summaries = []
    extras_model_found = None
    for n in nodes:
        ex = n.get("extras")
        if isinstance(ex, dict) and "model" in ex and extras_model_found is None:
            extras_model_found = ex["model"]
        node_summaries.append(
            {
                "name": n.get("name", ""),
                "mesh": n.get("mesh"),
                "translation": n.get("translation"),
                "rotation": n.get("rotation"),
                "scale": n.get("scale"),
                "matrix": n.get("matrix"),
                "extras": ex,
            }
        )

    node0_name = nodes[0].get("name") if nodes else None
    node0_extras = nodes[0].get("extras") if nodes else None
    node0_extras_model = (
        node0_extras.get("model") if isinstance(node0_extras, dict) else None
    )

    return {
        "glb_bytes": len(raw),
        "doc": json_chunk,
        "positions_gltf": positions_gltf,
        "normals_gltf": normals_gltf,
        "uv0_gltf": uv0_gltf,
        "uv_layers": uv_layers,
        "faces": faces,
        "materials": mat_summaries,
        "images": decoded_images,
        "image_objs": image_objs,
        "total_vram_rgba8_bytes": total_vram_rgba_bytes,
        "total_vram_rgba8_mb": round(total_vram_rgba_bytes / (1024 * 1024), 4),
        "total_vram_rgba8_mipmapped_mb": round(
            total_vram_rgba_bytes * (4.0 / 3.0) / (1024 * 1024), 4
        ),
        "nodes": node_summaries,
        "node0_name": node0_name,
        "node0_extras_model": node0_extras_model,
        "extras_model": extras_model_found,
        "mesh_name": meshes[0].get("name", ""),
        "mesh_extras": meshes[0].get("extras"),
    }


def gltf_to_blender(pts: np.ndarray) -> np.ndarray:
    """glTF right-handed (X right, Y up, Z front-back) -> Blender (X right, -Y front, Z up)."""
    out = np.empty_like(pts)
    out[..., 0] = pts[..., 0]
    out[..., 1] = -pts[..., 2]
    out[..., 2] = pts[..., 1]
    return out


# ---------------------------------------------------------------------------
# 3. Raw Normals Audit
# ---------------------------------------------------------------------------
def audit_raw_normals(positions: np.ndarray, normals: np.ndarray, faces: np.ndarray) -> dict:
    v0 = positions[faces[:, 0]]
    v1 = positions[faces[:, 1]]
    v2 = positions[faces[:, 2]]
    cross = np.cross(v1 - v0, v2 - v0)
    norms = np.linalg.norm(cross, axis=1)
    zero_geo_area_tris = int(np.sum(norms <= 1e-12))
    gn = np.divide(
        cross, norms[:, None], out=np.zeros_like(cross), where=norms[:, None] > 1e-12
    )

    vn0 = normals[faces[:, 0]]
    vn1 = normals[faces[:, 1]]
    vn2 = normals[faces[:, 2]]

    v_lens = np.linalg.norm(normals, axis=1)
    non_unit_normals = int(np.sum(np.abs(v_lens - 1.0) > 1e-3))
    non_finite_normals = int(np.sum(~np.isfinite(normals)))

    mean_vn_unnorm = (vn0 + vn1 + vn2) / 3.0
    mean_vn_lens = np.linalg.norm(mean_vn_unnorm, axis=1)
    mean_vn_unit = np.divide(
        mean_vn_unnorm,
        mean_vn_lens[:, None],
        out=np.zeros_like(mean_vn_unnorm),
        where=mean_vn_lens[:, None] > 1e-12,
    )

    dot_unit_mean = np.sum(mean_vn_unit * gn, axis=1)
    dot_unnorm_mean = np.sum(mean_vn_unnorm * gn, axis=1)

    d0 = np.sum(vn0 * gn, axis=1)
    d1 = np.sum(vn1 * gn, axis=1)
    d2 = np.sum(vn2 * gn, axis=1)
    min_corner_dot = np.minimum(np.minimum(d0, d1), d2)

    opposing_mean_vn = int(np.sum(dot_unit_mean <= 0.0))
    opposing_unnorm_mean_vn = int(np.sum(dot_unnorm_mean <= 0.0))
    opposing_any_corner = int(np.sum(min_corner_dot <= 0.0))

    return {
        "triangles_checked": int(len(faces)),
        "zero_geo_area_tris": zero_geo_area_tris,
        "non_finite_normals": non_finite_normals,
        "non_unit_normals_gt_1e3": non_unit_normals,
        "opposing_mean_vn": opposing_mean_vn,
        "opposing_unnorm_mean_vn": opposing_unnorm_mean_vn,
        "opposing_any_corner": opposing_any_corner,
        "min_dot_unit_mean_vn_gn": round(float(np.min(dot_unit_mean)), 6),
        "mean_dot_unit_mean_vn_gn": round(float(np.mean(dot_unit_mean)), 6),
        "min_dot_unnorm_mean_vn_gn": round(float(np.min(dot_unnorm_mean)), 6),
        "min_corner_vn_dot_gn": round(float(np.min(min_corner_dot)), 6),
    }


# ---------------------------------------------------------------------------
# 4. Exact 1e-5 Position Welding & Topology Audit
# ---------------------------------------------------------------------------
def weld_vertices_exact(positions: np.ndarray, tol: float = 1e-5):
    n = len(positions)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            if ra < rb:
                parent[rb] = ra
            else:
                parent[ra] = rb

    grid = defaultdict(list)
    keys = np.floor(positions / tol).astype(np.int64)
    for i in range(n):
        grid[(int(keys[i, 0]), int(keys[i, 1]), int(keys[i, 2]))].append(i)

    tol2 = tol * tol
    offsets = [
        (dx, dy, dz)
        for dx in (-1, 0, 1)
        for dy in (-1, 0, 1)
        for dz in (-1, 0, 1)
    ]
    for cell, idxs in grid.items():
        cx, cy, cz = cell
        m = len(idxs)
        for a_i in range(m):
            ia = idxs[a_i]
            pa = positions[ia]
            for b_i in range(a_i + 1, m):
                ib = idxs[b_i]
                d = pa - positions[ib]
                if float(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) <= tol2:
                    union(ia, ib)
        for dx, dy, dz in offsets:
            if (dx, dy, dz) <= (0, 0, 0):
                continue
            ncell = (cx + dx, cy + dy, cz + dz)
            nidxs = grid.get(ncell)
            if not nidxs:
                continue
            for ia in idxs:
                pa = positions[ia]
                for ib in nidxs:
                    d = pa - positions[ib]
                    if float(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) <= tol2:
                        union(ia, ib)

    clusters = defaultdict(list)
    for i in range(n):
        clusters[find(i)].append(i)

    new_positions = []
    remap = np.empty(n, dtype=np.int64)
    for new_idx, (_, members) in enumerate(sorted(clusters.items())):
        new_positions.append(np.mean(positions[members], axis=0))
        for m_idx in members:
            remap[m_idx] = new_idx

    return np.array(new_positions, dtype=np.float64), remap


def connected_components_from_faces(faces: np.ndarray):
    adj = defaultdict(list)
    for fi, (a, b, c) in enumerate(faces):
        adj[int(a)].append(fi)
        adj[int(b)].append(fi)
        adj[int(c)].append(fi)

    visited_f = np.zeros(len(faces), dtype=bool)
    shells = []
    for start_f in range(len(faces)):
        if visited_f[start_f]:
            continue
        q = deque([start_f])
        visited_f[start_f] = True
        comp_faces = []
        while q:
            fi = q.popleft()
            comp_faces.append(fi)
            for v in faces[fi]:
                for nf in adj[int(v)]:
                    if not visited_f[nf]:
                        visited_f[nf] = True
                        q.append(nf)
        shells.append(sorted(comp_faces))
    shells.sort(key=lambda s: -len(s))
    return shells


def audit_welded_topology(positions_blender: np.ndarray, faces_raw: np.ndarray):
    raw_shells = connected_components_from_faces(faces_raw)
    w_pos, remap = weld_vertices_exact(positions_blender, tol=1e-5)
    w_faces = remap[faces_raw]

    # Duplicate faces (identical unordered vertex triples)
    face_triples = defaultdict(int)
    for a, b, c in w_faces:
        face_triples[tuple(sorted((int(a), int(b), int(c))))] += 1
    duplicate_faces = sum(cnt - 1 for cnt in face_triples.values() if cnt > 1)

    # Degenerate faces
    dup_v = (
        (w_faces[:, 0] == w_faces[:, 1])
        | (w_faces[:, 1] == w_faces[:, 2])
        | (w_faces[:, 2] == w_faces[:, 0])
    )
    v0 = w_pos[w_faces[:, 0]]
    v1 = w_pos[w_faces[:, 1]]
    v2 = w_pos[w_faces[:, 2]]
    areas = 0.5 * np.linalg.norm(np.cross(v1 - v0, v2 - v0), axis=1)
    degen_faces = int(np.sum(dup_v | (areas <= 1e-12)))

    # Loose verts
    used_verts = np.zeros(len(w_pos), dtype=bool)
    used_verts[w_faces.ravel()] = True
    loose_verts = int(np.sum(~used_verts))

    # Edge manifoldness & consistent winding
    undir_counts = defaultdict(int)
    dir_counts = defaultdict(int)
    for a, b, c in w_faces:
        a, b, c = int(a), int(b), int(c)
        for u, v in ((a, b), (b, c), (c, a)):
            key = (u, v) if u < v else (v, u)
            undir_counts[key] += 1
            dir_counts[(u, v)] += 1

    boundary_edges = sum(1 for c in undir_counts.values() if c == 1)
    non_manifold_gt2 = sum(1 for c in undir_counts.values() if c > 2)
    inconsistent_winding = sum(
        1
        for (u, v), c in undir_counts.items()
        if c == 2 and (dir_counts.get((u, v), 0) != 1 or dir_counts.get((v, u), 0) != 1)
    )
    non_manifold_edges = non_manifold_gt2 + inconsistent_winding
    wire_edges = 0

    w_shells = connected_components_from_faces(w_faces)
    shell_infos = []
    inverted_shells = 0
    min_signed_vol = float("inf")
    total_signed_vol = 0.0
    for s_idx, f_idxs in enumerate(w_shells):
        sf = w_faces[f_idxs]
        sv0 = w_pos[sf[:, 0]]
        sv1 = w_pos[sf[:, 1]]
        sv2 = w_pos[sf[:, 2]]
        signed_vol = float(np.sum(np.einsum("ij,ij->i", sv0, np.cross(sv1, sv2))) / 6.0)
        total_signed_vol += signed_vol
        if signed_vol <= 0.0:
            inverted_shells += 1
        if signed_vol < min_signed_vol:
            min_signed_vol = signed_vol
        sverts = np.unique(sf.ravel())
        pts = w_pos[sverts]
        bmin = pts.min(axis=0)
        bmax = pts.max(axis=0)
        shell_infos.append(
            {
                "shell_index": s_idx,
                "triangles": len(f_idxs),
                "vertices": int(len(sverts)),
                "signed_volume": round(signed_vol, 8),
                "bbox_min_blender": [round(float(x), 5) for x in bmin],
                "bbox_max_blender": [round(float(x), 5) for x in bmax],
                "center_blender": [round(float(x), 5) for x in 0.5 * (bmin + bmax)],
            }
        )

    return {
        "w_pos": w_pos,
        "w_faces": w_faces,
        "w_shells": w_shells,
        "summary": {
            "raw_components": len(raw_shells),
            "position_welded_vertices": int(len(w_pos)),
            "position_welded_triangles": int(len(w_faces)),
            "position_welded_shells": len(w_shells),
            "duplicate_faces": int(duplicate_faces),
            "non_manifold_edges": int(non_manifold_edges),
            "non_manifold_gt2_edges": int(non_manifold_gt2),
            "inconsistent_winding_edges": int(inconsistent_winding),
            "boundary_edges": int(boundary_edges),
            "wire_edges": int(wire_edges),
            "degenerate_faces": int(degen_faces),
            "loose_verts": int(loose_verts),
            "inverted_shells": int(inverted_shells),
            "min_shell_signed_vol": round(float(min_signed_vol), 8),
            "total_signed_vol": round(float(total_signed_vol), 6),
            "min_tri_3d_area": float(np.min(areas)),
            "shells": shell_infos,
        },
    }


# ---------------------------------------------------------------------------
# 5. Exact 2D Sutherland-Hodgman & Exact 3D Self-Intersection Primitives
# ---------------------------------------------------------------------------
def sutherland_hodgman_area_2d(poly_a, poly_b):
    def ensure_ccw(p):
        area2 = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (
            p[2][0] - p[0][0]
        )
        if area2 < 0.0:
            return [p[0], p[2], p[1]]
        return list(p)

    subj = ensure_ccw(poly_a)
    clip = ensure_ccw(poly_b)

    for i in range(len(clip)):
        cp1 = clip[i]
        cp2 = clip[(i + 1) % len(clip)]
        ex = cp2[0] - cp1[0]
        ey = cp2[1] - cp1[1]
        inp = subj
        subj = []
        if not inp:
            return 0.0
        s = inp[-1]
        s_in = ex * (s[1] - cp1[1]) - ey * (s[0] - cp1[0]) >= -1e-15
        for e in inp:
            e_in = ex * (e[1] - cp1[1]) - ey * (e[0] - cp1[0]) >= -1e-15
            if e_in:
                if not s_in:
                    dx = e[0] - s[0]
                    dy = e[1] - s[1]
                    denom = dx * ey - dy * ex
                    if abs(denom) > 1e-20:
                        t = ((cp1[0] - s[0]) * ey - (cp1[1] - s[1]) * ex) / denom
                        subj.append((s[0] + t * dx, s[1] + t * dy))
                subj.append(e)
            elif s_in:
                dx = e[0] - s[0]
                dy = e[1] - s[1]
                denom = dx * ey - dy * ex
                if abs(denom) > 1e-20:
                    t = ((cp1[0] - s[0]) * ey - (cp1[1] - s[1]) * ex) / denom
                    subj.append((s[0] + t * dx, s[1] + t * dy))
            s = e
            s_in = e_in

    if len(subj) < 3:
        return 0.0
    area2 = 0.0
    n = len(subj)
    for i in range(n):
        x1, y1 = subj[i]
        x2, y2 = subj[(i + 1) % n]
        area2 += x1 * y2 - x2 * y1
    return abs(area2) * 0.5


def seg_tri_intersect_3d(p0, p1, a, b, c, strict_endpoints=False, eps=1e-10):
    d = p1 - p0
    e1 = b - a
    e2 = c - a
    h = np.cross(d, e2)
    det = float(np.dot(e1, h))
    if abs(det) < 1e-14:
        return False, 0.0, 0.0, 0.0
    inv_det = 1.0 / det
    s = p0 - a
    u = inv_det * float(np.dot(s, h))
    if u < -eps or u > 1.0 + eps:
        return False, 0.0, 0.0, 0.0
    q = np.cross(s, e1)
    v = inv_det * float(np.dot(d, q))
    if v < -eps or u + v > 1.0 + eps:
        return False, 0.0, 0.0, 0.0
    t = inv_det * float(np.dot(e2, q))
    if strict_endpoints:
        if t <= eps or t >= 1.0 - eps:
            return False, t, u, v
    else:
        if t < -eps or t > 1.0 + eps:
            return False, t, u, v
    return True, t, u, v


def coplanar_tri_overlap_3d(a0, a1, a2, b0, b1, b2, normal):
    ax = int(np.argmax(np.abs(normal)))
    axes = [0, 1, 2]
    axes.remove(ax)
    i0, i1 = axes
    pa = [
        (float(a0[i0]), float(a0[i1])),
        (float(a1[i0]), float(a1[i1])),
        (float(a2[i0]), float(a2[i1])),
    ]
    pb = [
        (float(b0[i0]), float(b0[i1])),
        (float(b1[i0]), float(b1[i1])),
        (float(b2[i0]), float(b2[i1])),
    ]
    return sutherland_hodgman_area_2d(pa, pb)


def tri_tri_intersect_non_adjacent(a0, a1, a2, b0, b1, b2, eps=1e-9):
    na = np.cross(a1 - a0, a2 - a0)
    na_len = float(np.linalg.norm(na))
    nb = np.cross(b1 - b0, b2 - b0)
    nb_len = float(np.linalg.norm(nb))
    if na_len < 1e-14 or nb_len < 1e-14:
        return "none", 0.0
    na /= na_len
    nb /= nb_len

    da0 = float(np.dot(b0 - a0, na))
    da1 = float(np.dot(b1 - a0, na))
    da2 = float(np.dot(b2 - a0, na))
    if (da0 > eps and da1 > eps and da2 > eps) or (
        da0 < -eps and da1 < -eps and da2 < -eps
    ):
        return "none", 0.0

    db0 = float(np.dot(a0 - b0, nb))
    db1 = float(np.dot(a1 - b0, nb))
    db2 = float(np.dot(a2 - b0, nb))
    if (db0 > eps and db1 > eps and db2 > eps) or (
        db0 < -eps and db1 < -eps and db2 < -eps
    ):
        return "none", 0.0

    if (
        abs(da0) <= eps
        and abs(da1) <= eps
        and abs(da2) <= eps
        and float(np.linalg.norm(np.cross(na, nb))) <= 1e-6
    ):
        area = coplanar_tri_overlap_3d(a0, a1, a2, b0, b1, b2, na)
        if area > 1e-12:
            return "coplanar", area
        return "none", 0.0

    for p0, p1 in ((a0, a1), (a1, a2), (a2, a0)):
        hit, t, _, _ = seg_tri_intersect_3d(
            p0, p1, b0, b1, b2, strict_endpoints=False, eps=1e-9
        )
        if hit:
            return "crossing", t
    for p0, p1 in ((b0, b1), (b1, b2), (b2, b0)):
        hit, t, _, _ = seg_tri_intersect_3d(
            p0, p1, a0, a1, a2, strict_endpoints=False, eps=1e-9
        )
        if hit:
            return "crossing", t
    return "none", 0.0


def tri_tri_intersect_shared_1_vertex(v_shared, u1, u2, w1, w2, eps=1e-9):
    na = np.cross(u1 - v_shared, u2 - v_shared)
    nb = np.cross(w1 - v_shared, w2 - v_shared)
    na_len = float(np.linalg.norm(na))
    nb_len = float(np.linalg.norm(nb))
    if na_len < 1e-14 or nb_len < 1e-14:
        return "none", 0.0
    na /= na_len
    nb /= nb_len

    if float(np.linalg.norm(np.cross(na, nb))) <= 1e-6:
        area = coplanar_tri_overlap_3d(v_shared, u1, u2, v_shared, w1, w2, na)
        if area > 1e-12:
            return "coplanar", area
        return "none", 0.0

    hit_ab, t_ab, _, _ = seg_tri_intersect_3d(
        u1, u2, v_shared, w1, w2, strict_endpoints=False, eps=eps
    )
    if hit_ab:
        return "shared_1_vertex", t_ab

    hit_ba, t_ba, _, _ = seg_tri_intersect_3d(
        w1, w2, v_shared, u1, u2, strict_endpoints=False, eps=eps
    )
    if hit_ba:
        return "shared_1_vertex", t_ba

    return "none", 0.0


def tri_tri_intersect_shared_2_vertices(e0, e1, u_opp, w_opp):
    na = np.cross(e1 - e0, u_opp - e0)
    nb = np.cross(e1 - e0, w_opp - e0)
    na_len = float(np.linalg.norm(na))
    nb_len = float(np.linalg.norm(nb))
    if na_len < 1e-14 or nb_len < 1e-14:
        return "none", 0.0
    na /= na_len
    nb /= nb_len

    if float(np.dot(na, nb)) > 1.0 - 1e-6:
        area = coplanar_tri_overlap_3d(e0, e1, u_opp, e0, e1, w_opp, na)
        if area > 1e-12:
            return "coplanar", area
    return "none", 0.0


def audit_same_shell_self_intersections(
    w_pos: np.ndarray, w_faces: np.ndarray, w_shells: list
):
    non_adj_hits = []
    shared1_hits = []
    coplanar_hits = []
    per_shell_stats = []

    tri_mins = w_pos[w_faces].min(axis=1)
    tri_maxs = w_pos[w_faces].max(axis=1)
    pad = 1e-7

    for s_idx, f_idxs in enumerate(w_shells):
        m = len(f_idxs)
        f_arr = np.array(f_idxs, dtype=np.int64)
        s_mins = tri_mins[f_arr] - pad
        s_maxs = tri_maxs[f_arr] + pad

        order = np.argsort(s_mins[:, 0])
        f_sorted = f_arr[order]
        mins_s = s_mins[order]
        maxs_s = s_maxs[order]

        pairs_tested = 0
        s_non_adj = 0
        s_shared1 = 0
        s_coplanar = 0

        for i in range(m):
            fi = int(f_sorted[i])
            max_x_i = maxs_s[i, 0]
            min_y_i, max_y_i = mins_s[i, 1], maxs_s[i, 1]
            min_z_i, max_z_i = mins_s[i, 2], maxs_s[i, 2]
            vi = w_faces[fi]
            vi0, vi1, vi2 = int(vi[0]), int(vi[1]), int(vi[2])
            ai0, ai1, ai2 = w_pos[vi0], w_pos[vi1], w_pos[vi2]
            set_i = (vi0, vi1, vi2)

            j = i + 1
            while j < m and mins_s[j, 0] <= max_x_i:
                if (
                    mins_s[j, 1] <= max_y_i
                    and maxs_s[j, 1] >= min_y_i
                    and mins_s[j, 2] <= max_z_i
                    and maxs_s[j, 2] >= min_z_i
                ):
                    fj = int(f_sorted[j])
                    vj = w_faces[fj]
                    vj0, vj1, vj2 = int(vj[0]), int(vj[1]), int(vj[2])
                    shared = [v for v in (vj0, vj1, vj2) if v in set_i]
                    n_shared = len(shared)
                    pairs_tested += 1

                    if n_shared == 0:
                        kind, val = tri_tri_intersect_non_adjacent(
                            ai0, ai1, ai2, w_pos[vj0], w_pos[vj1], w_pos[vj2]
                        )
                        if kind == "crossing":
                            s_non_adj += 1
                            non_adj_hits.append(
                                {
                                    "shell": s_idx,
                                    "f1": fi,
                                    "f2": fj,
                                    "t": float(val),
                                    "center": [
                                        round(float(x), 4)
                                        for x in (ai0 + ai1 + ai2) / 3.0
                                    ],
                                }
                            )
                        elif kind == "coplanar":
                            s_coplanar += 1
                            coplanar_hits.append(
                                {
                                    "shell": s_idx,
                                    "f1": fi,
                                    "f2": fj,
                                    "kind": "0-shared",
                                    "area": float(val),
                                }
                            )
                    elif n_shared == 1:
                        vs = shared[0]
                        rem_i = [v for v in set_i if v != vs]
                        rem_j = [v for v in (vj0, vj1, vj2) if v != vs]
                        kind, val = tri_tri_intersect_shared_1_vertex(
                            w_pos[vs],
                            w_pos[rem_i[0]],
                            w_pos[rem_i[1]],
                            w_pos[rem_j[0]],
                            w_pos[rem_j[1]],
                        )
                        if kind == "shared_1_vertex":
                            s_shared1 += 1
                            shared1_hits.append(
                                {
                                    "shell": s_idx,
                                    "f1": fi,
                                    "f2": fj,
                                    "t": float(val),
                                    "shared_pos": [
                                        round(float(x), 4) for x in w_pos[vs]
                                    ],
                                }
                            )
                        elif kind == "coplanar":
                            s_coplanar += 1
                            coplanar_hits.append(
                                {
                                    "shell": s_idx,
                                    "f1": fi,
                                    "f2": fj,
                                    "kind": "1-shared",
                                    "area": float(val),
                                }
                            )
                    elif n_shared == 2:
                        e0, e1 = shared[0], shared[1]
                        u_opp = [v for v in set_i if v not in shared][0]
                        w_opp = [v for v in (vj0, vj1, vj2) if v not in shared][0]
                        kind, val = tri_tri_intersect_shared_2_vertices(
                            w_pos[e0], w_pos[e1], w_pos[u_opp], w_pos[w_opp]
                        )
                        if kind == "coplanar":
                            s_coplanar += 1
                            coplanar_hits.append(
                                {
                                    "shell": s_idx,
                                    "f1": fi,
                                    "f2": fj,
                                    "kind": "2-shared",
                                    "area": float(val),
                                }
                            )
                j += 1

        per_shell_stats.append(
            {
                "shell_index": s_idx,
                "triangles": m,
                "aabb_pairs_tested": pairs_tested,
                "same_shell_non_adj": s_non_adj,
                "same_shell_shared1v": s_shared1,
                "same_shell_coplanar": s_coplanar,
            }
        )

    return {
        "shells_checked": len(w_shells),
        "same_shell_non_adj": len(non_adj_hits),
        "same_shell_shared1v": len(shared1_hits),
        "same_shell_coplanar": len(coplanar_hits),
        "same_shell_total": len(non_adj_hits) + len(shared1_hits) + len(coplanar_hits),
        "sample_non_adj": non_adj_hits[:10],
        "sample_shared1v": shared1_hits[:10],
        "sample_coplanar": coplanar_hits[:10],
        "per_shell": per_shell_stats,
    }


# ---------------------------------------------------------------------------
# 6. Shell-to-Shell Exact Contact Audit
# ---------------------------------------------------------------------------
def point_tri_dist_sq(p, a, b, c):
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
        diff = p - (a + v * ab)
        return float(np.dot(diff, diff))
    cp = p - c
    d5 = float(np.dot(ab, cp))
    d6 = float(np.dot(ac, cp))
    if d6 >= 0.0 and d5 <= d6:
        return float(np.dot(cp, cp))
    vb = d5 * d2 - d1 * d6
    if vb <= 0.0 and d2 >= 0.0 and d6 <= 0.0:
        w = d2 / (d2 - d6)
        diff = p - (a + w * ac)
        return float(np.dot(diff, diff))
    va = d3 * d6 - d5 * d4
    if va <= 0.0 and (d4 - d3) >= 0.0 and (d5 - d6) >= 0.0:
        w = (d4 - d3) / ((d4 - d3) + (d5 - d6))
        diff = p - (b + w * (c - b))
        return float(np.dot(diff, diff))
    denom = 1.0 / (va + vb + vc)
    v = vb * denom
    w = vc * denom
    diff = p - (a + ab * v + ac * w)
    return float(np.dot(diff, diff))


def seg_seg_dist_sq(p1, q1, p2, q2):
    d1 = q1 - p1
    d2 = q2 - p2
    r = p1 - p2
    a = float(np.dot(d1, d1))
    e = float(np.dot(d2, d2))
    f = float(np.dot(d2, r))
    if a <= 1e-18 and e <= 1e-18:
        return float(np.dot(r, r))
    if a <= 1e-18:
        s = 0.0
        t = min(1.0, max(0.0, f / e))
    else:
        c = float(np.dot(d1, r))
        if e <= 1e-18:
            t = 0.0
            s = min(1.0, max(0.0, -c / a))
        else:
            b = float(np.dot(d1, d2))
            denom = a * e - b * b
            if denom != 0.0:
                s = min(1.0, max(0.0, (b * f - c * e) / denom))
            else:
                s = 0.0
            t = (b * s + f) / e
            if t < 0.0:
                t = 0.0
                s = min(1.0, max(0.0, -c / a))
            elif t > 1.0:
                t = 1.0
                s = min(1.0, max(0.0, (b - c) / a))
    c1 = p1 + d1 * s
    c2 = p2 + d2 * t
    diff = c1 - c2
    return float(np.dot(diff, diff))


def tri_tri_dist_3d(a0, a1, a2, b0, b1, b2):
    kind, _ = tri_tri_intersect_non_adjacent(a0, a1, a2, b0, b1, b2)
    if kind != "none":
        return 0.0
    best = float("inf")
    for p in (a0, a1, a2):
        d2 = point_tri_dist_sq(p, b0, b1, b2)
        if d2 < best:
            best = d2
    for p in (b0, b1, b2):
        d2 = point_tri_dist_sq(p, a0, a1, a2)
        if d2 < best:
            best = d2
    for e1a, e1b in ((a0, a1), (a1, a2), (a2, a0)):
        for e2a, e2b in ((b0, b1), (b1, b2), (b2, b0)):
            d2 = seg_seg_dist_sq(e1a, e1b, e2a, e2b)
            if d2 < best:
                best = d2
    return math.sqrt(max(0.0, best))


def aabb_dist(min_a, max_a, min_b, max_b):
    d = np.maximum(0.0, np.maximum(min_a - max_b, min_b - max_a))
    return float(np.linalg.norm(d))


def audit_shell_contacts(w_pos: np.ndarray, w_faces: np.ndarray, w_shells: list):
    n_shells = len(w_shells)
    tri_mins = w_pos[w_faces].min(axis=1)
    tri_maxs = w_pos[w_faces].max(axis=1)

    shell_mins = []
    shell_maxs = []
    shell_tris = []
    for f_idxs in w_shells:
        fa = np.array(f_idxs, dtype=np.int64)
        shell_tris.append(fa)
        shell_mins.append(tri_mins[fa].min(axis=0))
        shell_maxs.append(tri_maxs[fa].max(axis=0))

    dist_mat = np.full((n_shells, n_shells), float("inf"), dtype=np.float64)
    np.fill_diagonal(dist_mat, 0.0)
    contact_edges = []

    for i in range(n_shells):
        for j in range(i + 1, n_shells):
            box_d = aabb_dist(shell_mins[i], shell_maxs[i], shell_mins[j], shell_maxs[j])
            if box_d > 0.05:
                dist_mat[i, j] = dist_mat[j, i] = box_d
                continue
            fi_arr = shell_tris[i]
            fj_arr = shell_tris[j]
            tmins_i, tmaxs_i = tri_mins[fi_arr], tri_maxs[fi_arr]
            tmins_j, tmaxs_j = tri_mins[fj_arr], tri_maxs[fj_arr]
            pad = 1e-6
            overlap_x = (tmins_i[:, None, 0] - pad <= tmaxs_j[None, :, 0]) & (
                tmaxs_i[:, None, 0] + pad >= tmins_j[None, :, 0]
            )
            overlap_y = (tmins_i[:, None, 1] - pad <= tmaxs_j[None, :, 1]) & (
                tmaxs_i[:, None, 1] + pad >= tmins_j[None, :, 1]
            )
            overlap_z = (tmins_i[:, None, 2] - pad <= tmaxs_j[None, :, 2]) & (
                tmaxs_i[:, None, 2] + pad >= tmins_j[None, :, 2]
            )
            ov_ii, ov_jj = np.where(overlap_x & overlap_y & overlap_z)

            best = float("inf")
            for k in range(len(ov_ii)):
                fa = w_faces[fi_arr[ov_ii[k]]]
                fb = w_faces[fj_arr[ov_jj[k]]]
                d = tri_tri_dist_3d(
                    w_pos[fa[0]],
                    w_pos[fa[1]],
                    w_pos[fa[2]],
                    w_pos[fb[0]],
                    w_pos[fb[1]],
                    w_pos[fb[2]],
                )
                if d < best:
                    best = d
                    if best == 0.0:
                        break

            if best > 0.0 and box_d < best:
                dx = np.maximum(
                    0.0,
                    np.maximum(
                        tmins_i[:, None, 0] - tmaxs_j[None, :, 0],
                        tmins_j[None, :, 0] - tmaxs_i[:, None, 0],
                    ),
                )
                dy = np.maximum(
                    0.0,
                    np.maximum(
                        tmins_i[:, None, 1] - tmaxs_j[None, :, 1],
                        tmins_j[None, :, 1] - tmaxs_i[:, None, 1],
                    ),
                )
                dz = np.maximum(
                    0.0,
                    np.maximum(
                        tmins_i[:, None, 2] - tmaxs_j[None, :, 2],
                        tmins_j[None, :, 2] - tmaxs_i[:, None, 2],
                    ),
                )
                lb = np.sqrt(dx * dx + dy * dy + dz * dz)
                cand_ii, cand_jj = np.where(lb < min(best, 0.05))
                order = np.argsort(lb[cand_ii, cand_jj])
                for idx in order:
                    if lb[cand_ii[idx], cand_jj[idx]] >= best:
                        break
                    fa = w_faces[fi_arr[cand_ii[idx]]]
                    fb = w_faces[fj_arr[cand_jj[idx]]]
                    d = tri_tri_dist_3d(
                        w_pos[fa[0]],
                        w_pos[fa[1]],
                        w_pos[fa[2]],
                        w_pos[fb[0]],
                        w_pos[fb[1]],
                        w_pos[fb[2]],
                    )
                    if d < best:
                        best = d
                        if best == 0.0:
                            break

            dist_mat[i, j] = dist_mat[j, i] = best
            if best <= 1e-6:
                contact_edges.append((i, j, float(best)))

    visited = [False] * n_shells
    comps = 0
    adj = defaultdict(list)
    for i, j, _ in contact_edges:
        adj[i].append(j)
        adj[j].append(i)
    for s in range(n_shells):
        if not visited[s]:
            comps += 1
            q = deque([s])
            visited[s] = True
            while q:
                u = q.popleft()
                for v in adj[u]:
                    if not visited[v]:
                        visited[v] = True
                        q.append(v)

    per_shell_min_gap = []
    for s in range(n_shells):
        others = [dist_mat[s, o] for o in range(n_shells) if o != s]
        per_shell_min_gap.append(float(min(others)) if others else 0.0)

    in_mst = [False] * n_shells
    in_mst[0] = True
    mst_max_gap = 0.0
    for _ in range(n_shells - 1):
        best_e = float("inf")
        best_v = -1
        for u in range(n_shells):
            if not in_mst[u]:
                continue
            for v in range(n_shells):
                if not in_mst[v] and dist_mat[u, v] < best_e:
                    best_e = dist_mat[u, v]
                    best_v = v
        in_mst[best_v] = True
        if best_e > mst_max_gap:
            mst_max_gap = float(best_e)

    return {
        "shell_count": n_shells,
        "shell_contact_components": comps,
        "contact_edge_count": len(contact_edges),
        "max_nearest_other_shell_gap_m": round(float(max(per_shell_min_gap)), 6),
        "max_mst_gap_m": round(float(mst_max_gap), 6),
        "max_shell_gap_m": round(float(max(max(per_shell_min_gap), mst_max_gap)), 6),
        "per_shell_nearest_gap_m": [round(g, 6) for g in per_shell_min_gap],
    }


# ---------------------------------------------------------------------------
# 7. Exact 2D Sutherland-Hodgman UV Audit
# ---------------------------------------------------------------------------
def audit_uv_exact(uv0: np.ndarray, faces: np.ndarray) -> dict:
    # Note: glTF UV V is top-down (1 - blender_v), area/overlap/bounds [0,1] are invariant.
    # Also compute Blender-convention UV bounds (u, 1 - v) for reconciliation with Blender metrics.json.
    uv_blender = uv0.copy()
    uv_blender[:, 1] = 1.0 - uv_blender[:, 1]

    oob_mask = (
        (uv0[:, 0] < -1e-6)
        | (uv0[:, 0] > 1.0 + 1e-6)
        | (uv0[:, 1] < -1e-6)
        | (uv0[:, 1] > 1.0 + 1e-6)
    )
    oob_uvs = int(np.sum(oob_mask))

    t_uv = uv0[faces]  # (F, 3, 2)
    e1 = t_uv[:, 1] - t_uv[:, 0]
    e2 = t_uv[:, 2] - t_uv[:, 0]
    uv_areas = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    zero_area_uv_tris = int(np.sum(uv_areas <= 1e-12))

    # Sweep-and-prune by U min for exact Sutherland-Hodgman overlap (area > 1e-10)
    f_count = len(faces)
    u_mins = t_uv[:, :, 0].min(axis=1)
    u_maxs = t_uv[:, :, 0].max(axis=1)
    v_mins = t_uv[:, :, 1].min(axis=1)
    v_maxs = t_uv[:, :, 1].max(axis=1)

    order = np.argsort(u_mins)
    overlaps = []
    max_overlap_area = 0.0
    pairs_tested = 0

    for idx_i in range(f_count):
        fi = int(order[idx_i])
        umax_i = u_maxs[fi]
        vmin_i, vmax_i = v_mins[fi], v_maxs[fi]
        pa = [
            (float(t_uv[fi, 0, 0]), float(t_uv[fi, 0, 1])),
            (float(t_uv[fi, 1, 0]), float(t_uv[fi, 1, 1])),
            (float(t_uv[fi, 2, 0]), float(t_uv[fi, 2, 1])),
        ]
        idx_j = idx_i + 1
        while idx_j < f_count:
            fj = int(order[idx_j])
            if u_mins[fj] > umax_i + 1e-12:
                break
            if v_mins[fj] <= vmax_i + 1e-12 and v_maxs[fj] >= vmin_i - 1e-12:
                pairs_tested += 1
                pb = [
                    (float(t_uv[fj, 0, 0]), float(t_uv[fj, 0, 1])),
                    (float(t_uv[fj, 1, 0]), float(t_uv[fj, 1, 1])),
                    (float(t_uv[fj, 2, 0]), float(t_uv[fj, 2, 1])),
                ]
                area = sutherland_hodgman_area_2d(pa, pb)
                if area > 1e-10:
                    overlaps.append({"f1": fi, "f2": fj, "area": float(area)})
                    if area > max_overlap_area:
                        max_overlap_area = float(area)
            idx_j += 1

    return {
        "triangles_checked": int(f_count),
        "aabb_pairs_tested": int(pairs_tested),
        "exact_uv_intersections": len(overlaps),
        "max_overlap_area": max_overlap_area,
        "sample_overlaps": overlaps[:10],
        "oob_uvs": oob_uvs,
        "zero_area_uv_tris": zero_area_uv_tris,
        "min_uv_tri_area": float(np.min(uv_areas)),
        "total_uv_area": round(float(np.sum(uv_areas)), 6),
        "uv_bounds_min_gltf": [
            round(float(uv0[:, 0].min()), 6),
            round(float(uv0[:, 1].min()), 6),
        ],
        "uv_bounds_max_gltf": [
            round(float(uv0[:, 0].max()), 6),
            round(float(uv0[:, 1].max()), 6),
        ],
        "uv_bounds_min_blender": [
            round(float(uv_blender[:, 0].min()), 6),
            round(float(uv_blender[:, 1].min()), 6),
        ],
        "uv_bounds_max_blender": [
            round(float(uv_blender[:, 0].max()), 6),
            round(float(uv_blender[:, 1].max()), 6),
        ],
    }


# ---------------------------------------------------------------------------
# 8. Scale, Normalization & Orientation (-Y facing) Check + BPY Cross-Check
# ---------------------------------------------------------------------------
def audit_scale_and_facing(pos_blender: np.ndarray, parsed: dict) -> dict:
    bmin = pos_blender.min(axis=0)
    bmax = pos_blender.max(axis=0)
    dims = bmax - bmin
    max_ext = float(np.max(dims))

    # Orientation verification:
    # In Blender (-Y forward):
    # - In the upper zone (Z > 0.50, excluding splayed front feet at Z < 0.35),
    #   the headless spout projects forward to Y_min ~ -0.50 and rises to Z_max ~ 0.907
    #   with narrow X extent (|X| < 0.14, span ~ 0.20) at Y < -0.34.
    # - The bulky carapace sits aft (Y > +0.25, Z > 0.50) with much wider X extent (~0.55).
    front_spout_pts = pos_blender[(pos_blender[:, 1] < -0.34) & (pos_blender[:, 2] > 0.50)]
    rear_body_pts = pos_blender[(pos_blender[:, 1] > 0.25) & (pos_blender[:, 2] > 0.50)]
    front_max_z = float(front_spout_pts[:, 2].max()) if len(front_spout_pts) else 0.0
    front_x_span = (
        float(front_spout_pts[:, 0].max() - front_spout_pts[:, 0].min())
        if len(front_spout_pts)
        else 0.0
    )
    rear_x_span = (
        float(rear_body_pts[:, 0].max() - rear_body_pts[:, 0].min())
        if len(rear_body_pts)
        else 0.0
    )
    x_symmetry_err = abs(float(bmin[0]) + float(bmax[0]))

    # Node transform check (identity)
    n0 = parsed["nodes"][0] if parsed["nodes"] else {}
    t = n0.get("translation")
    r = n0.get("rotation")
    s = n0.get("scale")
    mat = n0.get("matrix")
    identity_node = (
        (t is None or np.allclose(t, [0.0, 0.0, 0.0], atol=1e-6))
        and (r is None or np.allclose(r, [0.0, 0.0, 0.0, 1.0], atol=1e-6))
        and (s is None or np.allclose(s, [1.0, 1.0, 1.0], atol=1e-6))
        and (mat is None)
    )

    return {
        "bbox_min_blender_xyz": [round(float(x), 5) for x in bmin],
        "bbox_max_blender_xyz": [round(float(x), 5) for x in bmax],
        "dimensions_blender_xyz": [round(float(x), 5) for x in dims],
        "max_extent": round(max_ext, 6),
        "z_min": round(float(bmin[2]), 6),
        "x_symmetry_error": round(x_symmetry_err, 6),
        "node0_identity_transform": bool(identity_node),
        "facing_minus_y_evidence": {
            "front_zone_y_lt_neg034_verts": int(len(front_spout_pts)),
            "front_zone_max_z": round(front_max_z, 5),
            "front_zone_x_span": round(front_x_span, 5),
            "rear_zone_y_gt_pos025_verts": int(len(rear_body_pts)),
            "rear_zone_x_span": round(rear_x_span, 5),
            "spout_projects_minus_y": bool(
                len(front_spout_pts) > 0
                and front_max_z > 0.70
                and front_x_span < 0.30
                and rear_x_span > front_x_span * 1.5
            ),
        },
    }


def bpy_reimport_crosscheck(glb_path: str) -> dict:
    import bpy
    import bmesh

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if len(meshes) != 1:
        return {"error": f"Expected 1 mesh object, got {len(meshes)}"}
    obj = meshes[0]
    me = obj.data

    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    bm.verts.ensure_lookup_table()

    nm = sum(1 for e in bm.edges if not e.is_manifold and not e.is_boundary)
    bd = sum(1 for e in bm.edges if e.is_boundary)
    wi = sum(1 for e in bm.edges if e.is_wire)
    lv = sum(1 for v in bm.verts if len(v.link_faces) == 0)
    dg = sum(1 for f in bm.faces if f.calc_area() <= 1e-12)
    w_verts = len(bm.verts)
    w_faces = len(bm.faces)
    bm.free()

    return {
        "object_name": obj.name,
        "origin_world": [round(float(x), 6) for x in obj.location],
        "rotation_euler": [round(float(x), 6) for x in obj.rotation_euler],
        "scale": [round(float(x), 6) for x in obj.scale],
        "materials": len(me.materials),
        "material_names": [m.name for m in me.materials if m],
        "uv_layers": len(me.uv_layers),
        "raw_vertices": len(me.vertices),
        "raw_polygons": len(me.polygons),
        "bmesh_welded_vertices": w_verts,
        "bmesh_welded_faces": w_faces,
        "bmesh_non_manifold_edges": nm,
        "bmesh_boundary_edges": bd,
        "bmesh_wire_edges": wi,
        "bmesh_loose_verts": lv,
        "bmesh_degenerate_faces": dg,
        "extras_model": obj.get("model"),
    }


# ---------------------------------------------------------------------------
# 9. Reconcile against worker metrics.json
# ---------------------------------------------------------------------------
def reconcile_metrics(
    worker_metrics: dict,
    cs_res: dict,
    parsed: dict,
    normals_res: dict,
    topo_sum: dict,
    contact_res: dict,
    si_res: dict,
    uv_res: dict,
    scale_res: dict,
    bpy_res: dict,
) -> list:
    discrepancies = []

    def cmp_exact(key, expected, actual):
        if expected != actual:
            discrepancies.append(
                {"field": key, "worker_metrics": expected, "independent_qa": actual}
            )

    def cmp_float(key, expected, actual, tol=1e-4):
        if abs(float(expected) - float(actual)) > tol:
            discrepancies.append(
                {
                    "field": key,
                    "worker_metrics": expected,
                    "independent_qa": actual,
                    "diff": abs(float(expected) - float(actual)),
                }
            )

    def cmp_vec(key, expected, actual, tol=1e-4):
        if len(expected) != len(actual) or any(
            abs(float(a) - float(b)) > tol for a, b in zip(expected, actual)
        ):
            discrepancies.append(
                {"field": key, "worker_metrics": expected, "independent_qa": actual}
            )

    cmp_exact("model", worker_metrics.get("model"), parsed["node0_extras_model"])
    cmp_exact("root_node_name", worker_metrics.get("root_node_name"), parsed["node0_name"])
    cmp_exact("material", worker_metrics.get("material"), parsed["materials"][0]["name"])
    cmp_exact("materials", worker_metrics.get("materials"), len(parsed["materials"]))
    cmp_exact("uv_layers", worker_metrics.get("uv_layers"), len(parsed["uv_layers"]))
    cmp_exact(
        "texture_resolution",
        worker_metrics.get("texture_resolution"),
        [parsed["images"][0]["width"], parsed["images"][0]["height"]],
    )
    cmp_exact("embedded_images", worker_metrics.get("embedded_images"), len(parsed["images"]))
    cmp_exact("triangles", worker_metrics.get("triangles"), int(len(parsed["faces"])))
    cmp_exact(
        "raw_gltf_vertices",
        worker_metrics.get("raw_gltf_vertices"),
        int(len(parsed["positions_gltf"])),
    )
    cmp_exact(
        "position_welded_vertices",
        worker_metrics.get("position_welded_vertices"),
        topo_sum["position_welded_vertices"],
    )
    cmp_exact(
        "raw_components",
        worker_metrics.get("raw_components"),
        topo_sum["raw_components"],
    )
    cmp_exact(
        "position_welded_shells",
        worker_metrics.get("position_welded_shells"),
        topo_sum["position_welded_shells"],
    )
    cmp_exact(
        "shell_contact_components",
        worker_metrics.get("shell_contact_components"),
        contact_res["shell_contact_components"],
    )
    cmp_float(
        "max_shell_gap_m",
        worker_metrics.get("max_shell_gap_m"),
        contact_res["max_shell_gap_m"],
        tol=1e-6,
    )
    cmp_exact(
        "same_shell_non_adj",
        worker_metrics.get("same_shell_non_adj"),
        si_res["same_shell_non_adj"],
    )
    cmp_exact(
        "same_shell_shared1v",
        worker_metrics.get("same_shell_shared1v"),
        si_res["same_shell_shared1v"],
    )
    cmp_exact(
        "duplicate_faces",
        worker_metrics.get("duplicate_faces"),
        topo_sum["duplicate_faces"],
    )
    cmp_exact(
        "non_manifold_edges",
        worker_metrics.get("non_manifold_edges"),
        topo_sum["non_manifold_edges"],
    )
    cmp_exact(
        "boundary_edges",
        worker_metrics.get("boundary_edges"),
        topo_sum["boundary_edges"],
    )
    cmp_exact(
        "wire_edges",
        worker_metrics.get("wire_edges"),
        bpy_res["bmesh_wire_edges"],
    )
    cmp_exact(
        "degenerate_faces",
        worker_metrics.get("degenerate_faces"),
        topo_sum["degenerate_faces"],
    )
    cmp_exact(
        "loose_verts",
        worker_metrics.get("loose_verts"),
        topo_sum["loose_verts"],
    )
    cmp_exact(
        "inverted_shells",
        worker_metrics.get("inverted_shells"),
        topo_sum["inverted_shells"],
    )
    cmp_exact(
        "exact_uv_intersections",
        worker_metrics.get("exact_uv_intersections"),
        uv_res["exact_uv_intersections"],
    )
    cmp_exact(
        "zero_area_uv_tris",
        worker_metrics.get("zero_area_uv_tris"),
        uv_res["zero_area_uv_tris"],
    )
    cmp_exact(
        "oob_uvs",
        worker_metrics.get("oob_uvs"),
        uv_res["oob_uvs"],
    )
    cmp_vec(
        "uv_bounds_min",
        worker_metrics.get("uv_bounds_min"),
        uv_res["uv_bounds_min_blender"],
        tol=1e-3,
    )
    cmp_vec(
        "uv_bounds_max",
        worker_metrics.get("uv_bounds_max"),
        uv_res["uv_bounds_max_blender"],
        tol=1e-3,
    )
    cmp_exact(
        "opposing_mean_vn",
        worker_metrics.get("opposing_mean_vn"),
        normals_res["opposing_mean_vn"],
    )
    cmp_exact(
        "opposing_any_corner",
        worker_metrics.get("opposing_any_corner"),
        normals_res["opposing_any_corner"],
    )
    cmp_float(
        "min_dot_unit_mean_vn_gn",
        worker_metrics.get("min_dot_unit_mean_vn_gn"),
        normals_res["min_dot_unit_mean_vn_gn"],
        tol=1e-4,
    )
    cmp_float(
        "min_corner_vn_dot_gn",
        worker_metrics.get("min_corner_vn_dot_gn"),
        normals_res["min_corner_vn_dot_gn"],
        tol=1e-4,
    )
    cmp_float(
        "mean_dot_unit_mean_vn_gn",
        worker_metrics.get("mean_dot_unit_mean_vn_gn"),
        normals_res["mean_dot_unit_mean_vn_gn"],
        tol=1e-4,
    )
    cmp_vec(
        "bbox_min_blender_xyz",
        worker_metrics.get("bbox_min_blender_xyz"),
        scale_res["bbox_min_blender_xyz"],
        tol=1e-4,
    )
    cmp_vec(
        "bbox_max_blender_xyz",
        worker_metrics.get("bbox_max_blender_xyz"),
        scale_res["bbox_max_blender_xyz"],
        tol=1e-4,
    )
    cmp_vec(
        "dimensions_blender_xyz",
        worker_metrics.get("dimensions_blender_xyz"),
        scale_res["dimensions_blender_xyz"],
        tol=1e-4,
    )
    cmp_vec(
        "origin_world",
        worker_metrics.get("origin_world"),
        bpy_res["origin_world"],
        tol=1e-6,
    )
    cmp_exact(
        "check_sculpt_exit_code",
        worker_metrics.get("check_sculpt_exit_code"),
        cs_res["exit_code"],
    )

    return discrepancies


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print(f"[QA] Starting independent zero-trust audit on:\n  {GLB_PATH}")

    # 1. check-sculpt.mjs
    cs_res = run_check_sculpt(GLB_PATH)
    print(f"[QA] 1. check-sculpt.mjs exit_code={cs_res['exit_code']}")
    for ln in cs_res["stdout"]:
        print(f"        {ln}")

    # 2. Raw binary GLB parse
    parsed = parse_glb_raw(GLB_PATH)
    pos_blender = gltf_to_blender(parsed["positions_gltf"])
    nrm_blender = gltf_to_blender(parsed["normals_gltf"])
    print(
        f"[QA] 2. Raw GLB: node[0].name={parsed['node0_name']!r}, "
        f"extras.model={parsed['node0_extras_model']!r}, "
        f"tris={len(parsed['faces'])}, verts={len(parsed['positions_gltf'])}, "
        f"imgs={len(parsed['images'])}, VRAM={parsed['total_vram_rgba8_mb']} MB "
        f"(mipmapped {parsed['total_vram_rgba8_mipmapped_mb']} MB)"
    )

    # 2b. Raw normals
    normals_res = audit_raw_normals(pos_blender, nrm_blender, parsed["faces"])
    print(
        f"[QA]    Raw normals: opposing_mean_vn={normals_res['opposing_mean_vn']}, "
        f"opposing_any_corner={normals_res['opposing_any_corner']}, "
        f"min_mean_dot={normals_res['min_dot_unit_mean_vn_gn']}, "
        f"min_corner_dot={normals_res['min_corner_vn_dot_gn']}"
    )

    # 3. Welded (1e-5) topology
    topo = audit_welded_topology(pos_blender, parsed["faces"])
    ts = topo["summary"]
    print(
        f"[QA] 3. Welded topology (1e-5): verts={ts['position_welded_vertices']}, "
        f"shells={ts['position_welded_shells']}, NM={ts['non_manifold_edges']}, "
        f"B={ts['boundary_edges']}, W={ts['wire_edges']}, degen={ts['degenerate_faces']}, "
        f"loose={ts['loose_verts']}, dup={ts['duplicate_faces']}, inv={ts['inverted_shells']}"
    )

    # 3b. Shell contacts
    contact_res = audit_shell_contacts(topo["w_pos"], topo["w_faces"], topo["w_shells"])
    print(
        f"[QA]    Shell contact: components={contact_res['shell_contact_components']}, "
        f"max_shell_gap_m={contact_res['max_shell_gap_m']}"
    )

    # 4. STRICT Same-Shell Self-Intersection Gate (ALL shells)
    si_res = audit_same_shell_self_intersections(
        topo["w_pos"], topo["w_faces"], topo["w_shells"]
    )
    print(
        f"[QA] 4. Same-shell self-intersections (ALL {si_res['shells_checked']} shells): "
        f"non_adj={si_res['same_shell_non_adj']}, "
        f"shared1v={si_res['same_shell_shared1v']}, "
        f"coplanar={si_res['same_shell_coplanar']}"
    )

    # 5. Exact 2D Sutherland-Hodgman UV overlap
    uv_res = audit_uv_exact(parsed["uv0_gltf"], parsed["faces"])
    print(
        f"[QA] 5. Exact UV audit: overlaps(>1e-10)={uv_res['exact_uv_intersections']}, "
        f"oob={uv_res['oob_uvs']}, zero_area={uv_res['zero_area_uv_tris']}, "
        f"bounds_blender={uv_res['uv_bounds_min_blender']}..{uv_res['uv_bounds_max_blender']}"
    )

    # 6. Scale, normalization & facing -Y + bpy cross-check
    scale_res = audit_scale_and_facing(pos_blender, parsed)
    bpy_res = bpy_reimport_crosscheck(GLB_PATH)
    print(
        f"[QA] 6. Scale/facing: origin={bpy_res['origin_world']}, "
        f"Z_min={scale_res['z_min']}, max_extent={scale_res['max_extent']}, "
        f"dims={scale_res['dimensions_blender_xyz']}, "
        f"facing_-Y={scale_res['facing_minus_y_evidence']['spout_projects_minus_y']}"
    )

    # 9. Reconcile against worker metrics.json
    with open(WORKER_METRICS_PATH, "r") as f:
        worker_metrics = json.load(f)
    discrepancies = reconcile_metrics(
        worker_metrics,
        cs_res,
        parsed,
        normals_res,
        ts,
        contact_res,
        si_res,
        uv_res,
        scale_res,
        bpy_res,
    )
    print(f"[QA] 9. Worker metrics.json discrepancies: {len(discrepancies)}")
    for d in discrepancies:
        print(f"        DISCREPANCY: {d}")

    gates = {
        "check_sculpt_exit_0": cs_res["exit_code"] == 0,
        "node0_name_exact_spout_tortoise": parsed["node0_name"] == "spout_tortoise",
        "extras_model_exact_spout_tortoise": parsed["node0_extras_model"] == "spout_tortoise",
        "single_material_single_uv": len(parsed["materials"]) == 1 and len(parsed["uv_layers"]) == 1,
        "four_1024_png_images": len(parsed["images"]) == 4
        and all(im["width"] == 1024 and im["height"] == 1024 and im["format"] == "PNG" for im in parsed["images"]),
        "raw_normals_clean": normals_res["opposing_mean_vn"] == 0
        and normals_res["opposing_any_corner"] == 0
        and normals_res["non_finite_normals"] == 0,
        "welded_topology_watertight": ts["non_manifold_edges"] == 0
        and ts["boundary_edges"] == 0
        and ts["wire_edges"] == 0
        and bpy_res["bmesh_non_manifold_edges"] == 0
        and bpy_res["bmesh_boundary_edges"] == 0
        and bpy_res["bmesh_wire_edges"] == 0
        and ts["degenerate_faces"] == 0
        and ts["loose_verts"] == 0
        and ts["duplicate_faces"] == 0
        and ts["inverted_shells"] == 0,
        "shell_contact_connected_zero_gap": contact_res["shell_contact_components"] == 1
        and contact_res["max_shell_gap_m"] == 0.0,
        "strict_same_shell_self_intersection_zero": si_res["same_shell_non_adj"] == 0
        and si_res["same_shell_shared1v"] == 0
        and si_res["same_shell_coplanar"] == 0,
        "exact_uv_clean": uv_res["exact_uv_intersections"] == 0
        and uv_res["oob_uvs"] == 0
        and uv_res["zero_area_uv_tris"] == 0,
        "scale_origin_facing_normalized": bpy_res["origin_world"] == [0.0, 0.0, 0.0]
        and abs(scale_res["z_min"]) <= 1e-5
        and abs(scale_res["max_extent"] - 1.0) <= 1e-5
        and scale_res["node0_identity_transform"]
        and scale_res["facing_minus_y_evidence"]["spout_projects_minus_y"],
        "metrics_json_reconciled_zero_discrepancies": len(discrepancies) == 0,
    }

    technical_pass = all(gates.values())
    report = {
        "qa_auditor": "Independent QA Auditor — Galltank (spout_tortoise) v2 Polish",
        "asset": "spout_tortoise_b3_v2.glb",
        "glb_path": GLB_PATH,
        "technical_verdict": "PASS" if technical_pass else "FAIL",
        "gates": gates,
        "check_sculpt": cs_res,
        "raw_glb": {
            "glb_bytes": parsed["glb_bytes"],
            "node0_name": parsed["node0_name"],
            "node0_extras_model": parsed["node0_extras_model"],
            "mesh_name": parsed["mesh_name"],
            "triangles": int(len(parsed["faces"])),
            "raw_gltf_vertices": int(len(parsed["positions_gltf"])),
            "uv_layers": parsed["uv_layers"],
            "materials": parsed["materials"],
            "embedded_images_count": len(parsed["images"]),
            "embedded_images": parsed["images"],
            "total_vram_rgba8_bytes": parsed["total_vram_rgba8_bytes"],
            "total_vram_rgba8_mb": parsed["total_vram_rgba8_mb"],
            "total_vram_rgba8_mipmapped_mb": parsed["total_vram_rgba8_mipmapped_mb"],
            "nodes": parsed["nodes"],
        },
        "raw_normals": normals_res,
        "welded_topology": ts,
        "shell_contacts": contact_res,
        "same_shell_self_intersections": si_res,
        "uv_audit": uv_res,
        "scale_and_facing": scale_res,
        "bpy_reimport_crosscheck": bpy_res,
        "metrics_reconciliation_discrepancies": discrepancies,
    }

    with open(QA_REPORT_PATH, "w") as f:
        json.dump(report, f, indent=2)
    print(f"[QA] Saved report to {QA_REPORT_PATH}")
    print(f"[QA] TECHNICAL VERDICT: {report['technical_verdict']}")
    if not technical_pass:
        failed = [k for k, v in gates.items() if not v]
        print(f"[QA] FAILED GATES: {failed}")
        sys.exit(1)


if __name__ == "__main__":
    main()

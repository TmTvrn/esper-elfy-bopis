#!/usr/bin/env python3
"""
Independent QA Audit for Hush-Behind (hush_behind) outer cloak hem repair.
Performs a fresh, zero-trust audit directly from the binary GLB file,
independent welded topology & shell-contact analysis, exhaustive same-shell
self-intersection testing (non-adjacent, 1-shared-vertex segment-through-face,
and coplanar/folded-back overlaps), exact 2D Sutherland-Hodgman UV overlap
checking, Codex Astra 4-zone inspection, bpy reimport cross-check, and
reconciliation against worker metrics.json.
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
    "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb",
)
WORKER_METRICS_PATH = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/metrics.json",
)
CHECK_SCULPT_PATH = os.path.join(REPO_ROOT, "tools/check-sculpt.mjs")
OUT_DIR = os.path.join(
    REPO_ROOT,
    "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix",
)
QA_REPORT_PATH = os.path.join(OUT_DIR, "qa_report.json")

# Codex Astra flagged zones (in glTF Y-up coordinates, mapped also to Blender Z-up)
CODEX_ZONES_GLTF = [
    ("zone_1_left_lower_hem", (-0.452, 0.185, -0.034)),
    ("zone_2_left_lowmid_hem", (-0.473, 0.242, -0.015)),
    ("zone_3_left_upper_hem", (-0.466, 0.542, 0.005)),
    ("zone_4_right_upper_hem", (0.451, 0.534, 0.004)),
]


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

    # Parse meshes/primitives (assume single mesh/primitive, verify)
    meshes = json_chunk.get("meshes", [])
    nodes = json_chunk.get("nodes", [])
    materials = json_chunk.get("materials", [])
    textures = json_chunk.get("textures", [])
    images = json_chunk.get("images", [])

    if len(meshes) != 1 or len(meshes[0].get("primitives", [])) != 1:
        raise ValueError(
            f"Expected 1 mesh with 1 primitive, got {len(meshes)} meshes"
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

    # Decode embedded images directly from BIN chunk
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
        vram_base = w * h * 4  # uncompressed RGBA8 GPU texture
        total_vram_rgba_bytes += vram_base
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
            }
        )
        image_objs[idx] = pil_img

    # Map materials & texture bindings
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
            }
        )

    # Check node transforms and extras
    node_summaries = []
    extras_model_found = None
    for n in nodes:
        ex = n.get("extras")
        if isinstance(ex, dict) and "model" in ex:
            extras_model_found = ex["model"]
        node_summaries.append(
            {
                "name": n.get("name", ""),
                "mesh": n.get("mesh"),
                "translation": n.get("translation", [0.0, 0.0, 0.0]),
                "rotation": n.get("rotation", [0.0, 0.0, 0.0, 1.0]),
                "scale": n.get("scale", [1.0, 1.0, 1.0]),
                "matrix": n.get("matrix"),
                "extras": ex,
            }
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
        "extras_model": extras_model_found,
        "mesh_extras": meshes[0].get("extras"),
    }


def gltf_to_blender(pts: np.ndarray) -> np.ndarray:
    """Right-handed glTF (X right, Y up, Z front) -> Blender (X right, -Y front, Z up)."""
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
    gn = np.divide(cross, norms[:, None], out=np.zeros_like(cross), where=norms[:, None] > 1e-12)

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
        "min_dot_unit_mean_vn_gn": round(float(np.min(dot_unit_mean)), 5),
        "min_dot_unnorm_mean_vn_gn": round(float(np.min(dot_unnorm_mean)), 5),
        "min_dot_corner_vn_gn": round(float(np.min(min_corner_dot)), 5),
    }


# ---------------------------------------------------------------------------
# 4. Position Welding (Exact 1e-5 Union-Find via 27-cell Spatial Hash) & Topology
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

    cell_size = tol
    grid = defaultdict(list)
    keys = np.floor(positions / cell_size).astype(np.int64)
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
        # Within cell
        m = len(idxs)
        for a_i in range(m):
            ia = idxs[a_i]
            pa = positions[ia]
            for b_i in range(a_i + 1, m):
                ib = idxs[b_i]
                d = pa - positions[ib]
                if float(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) <= tol2:
                    union(ia, ib)
        # Neighbor cells (only half to avoid duplicate checks)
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

    root_to_new = {}
    new_positions = []
    remap = np.empty(n, dtype=np.int64)
    for new_idx, (root, members) in enumerate(sorted(clusters.items())):
        root_to_new[root] = new_idx
        new_positions.append(np.mean(positions[members], axis=0))
        for m_idx in members:
            remap[m_idx] = new_idx

    return np.array(new_positions, dtype=np.float64), remap


def connected_components_from_faces(num_verts: int, faces: np.ndarray):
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
    # Sort shells descending by face count (so cape is shell 0)
    shells.sort(key=lambda s: -len(s))
    return shells


def audit_welded_topology(positions_blender: np.ndarray, faces_raw: np.ndarray):
    raw_shells = connected_components_from_faces(len(positions_blender), faces_raw)
    w_pos, remap = weld_vertices_exact(positions_blender, tol=1e-5)
    w_faces = remap[faces_raw]

    # Check degenerate faces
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
    non_manifold_count_edges = sum(1 for c in undir_counts.values() if c > 2)
    inconsistent_winding_edges = sum(
        1
        for (u, v), c in undir_counts.items()
        if c == 2 and (dir_counts.get((u, v), 0) != 1 or dir_counts.get((v, u), 0) != 1)
    )
    non_manifold_edges = non_manifold_count_edges + inconsistent_winding_edges
    wire_edges = 0  # triangle soup has no standalone wire edges (also cross-checked in bpy)

    # Welded shells & signed volumes
    w_shells = connected_components_from_faces(len(w_pos), w_faces)
    shell_infos = []
    inverted_shells = 0
    min_signed_vol = float("inf")
    for s_idx, f_idxs in enumerate(w_shells):
        sf = w_faces[f_idxs]
        sv0 = w_pos[sf[:, 0]]
        sv1 = w_pos[sf[:, 1]]
        sv2 = w_pos[sf[:, 2]]
        signed_vol = float(np.sum(np.einsum("ij,ij->i", sv0, np.cross(sv1, sv2))) / 6.0)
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
                "signed_volume": signed_vol,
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
            "non_manifold_edges": int(non_manifold_edges),
            "non_manifold_gt2_edges": int(non_manifold_count_edges),
            "inconsistent_winding_edges": int(inconsistent_winding_edges),
            "boundary_edges": int(boundary_edges),
            "wire_edges": int(wire_edges),
            "degenerate_faces": int(degen_faces),
            "loose_verts": int(loose_verts),
            "inverted_shells": int(inverted_shells),
            "min_shell_signed_vol": float(min_signed_vol),
            "min_tri_3d_area": float(np.min(areas)),
            "shells": shell_infos,
        },
    }


# ---------------------------------------------------------------------------
# 5. Exact 3D Geometry Primitives (Self-Intersection & Shell Contact)
# ---------------------------------------------------------------------------
def point_in_tri_2d(px, py, ax, ay, bx, by, cx, cy, eps=1e-11):
    def sign(x1, y1, x2, y2, x3, y3):
        return (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3)
    d1 = sign(px, py, ax, ay, bx, by)
    d2 = sign(px, py, bx, by, cx, cy)
    d3 = sign(px, py, cx, cy, ax, ay)
    has_neg = (d1 < -eps) or (d2 < -eps) or (d3 < -eps)
    has_pos = (d1 > eps) or (d2 > eps) or (d3 > eps)
    return not (has_neg and has_pos)


def sutherland_hodgman_area_2d(poly_a, poly_b):
    """Exact 2D convex polygon intersection area for two triangles (any winding)."""
    def ensure_ccw(p):
        area2 = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0])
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
                    # intersection of segment s->e with line cp1->cp2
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
    """
    Exact Möller-Trumbore segment [p0, p1] vs triangle (a, b, c).
    Returns (hit: bool, t: float, u: float, v: float).
    """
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
    """Project coplanar triangles onto dominant plane and return overlap area."""
    ax = int(np.argmax(np.abs(normal)))
    axes = [0, 1, 2]
    axes.remove(ax)
    i0, i1 = axes
    pa = [(float(a0[i0]), float(a0[i1])), (float(a1[i0]), float(a1[i1])), (float(a2[i0]), float(a2[i1]))]
    pb = [(float(b0[i0]), float(b0[i1])), (float(b1[i0]), float(b1[i1])), (float(b2[i0]), float(b2[i1]))]
    return sutherland_hodgman_area_2d(pa, pb)


def tri_tri_intersect_non_adjacent(a0, a1, a2, b0, b1, b2, eps=1e-9):
    """
    Returns ('none'|'crossing'|'coplanar', detail_val).
    Tests two triangles with 0 shared vertices.
    """
    na = np.cross(a1 - a0, a2 - a0)
    na_len = float(np.linalg.norm(na))
    nb = np.cross(b1 - b0, b2 - b0)
    nb_len = float(np.linalg.norm(nb))
    if na_len < 1e-14 or nb_len < 1e-14:
        return "none", 0.0
    na /= na_len
    nb /= nb_len

    # Signed distances of B vertices to plane A
    da0 = float(np.dot(b0 - a0, na))
    da1 = float(np.dot(b1 - a0, na))
    da2 = float(np.dot(b2 - a0, na))
    if (da0 > eps and da1 > eps and da2 > eps) or (da0 < -eps and da1 < -eps and da2 < -eps):
        return "none", 0.0

    # Signed distances of A vertices to plane B
    db0 = float(np.dot(a0 - b0, nb))
    db1 = float(np.dot(a1 - b0, nb))
    db2 = float(np.dot(a2 - b0, nb))
    if (db0 > eps and db1 > eps and db2 > eps) or (db0 < -eps and db1 < -eps and db2 < -eps):
        return "none", 0.0

    # Coplanar check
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

    # Non-coplanar: check if any edge of A intersects B or any edge of B intersects A
    for p0, p1 in ((a0, a1), (a1, a2), (a2, a0)):
        hit, t, u, v = seg_tri_intersect_3d(p0, p1, b0, b1, b2, strict_endpoints=False, eps=1e-9)
        if hit:
            return "crossing", t
    for p0, p1 in ((b0, b1), (b1, b2), (b2, b0)):
        hit, t, u, v = seg_tri_intersect_3d(p0, p1, a0, a1, a2, strict_endpoints=False, eps=1e-9)
        if hit:
            return "crossing", t
    return "none", 0.0


def tri_tri_intersect_shared_1_vertex(v_shared, u1, u2, w1, w2, eps=1e-9):
    """
    Tests two triangles sharing exactly 1 vertex v_shared:
    Tri A = (v_shared, u1, u2), Tri B = (v_shared, w1, w2).
    Checks BOTH:
      - Coplanar 2D overlap (area > 1e-12)
      - Non-coplanar segment-through-face: opposite edge (u1, u2) piercing Tri B
        or opposite edge (w1, w2) piercing Tri A!
    """
    na = np.cross(u1 - v_shared, u2 - v_shared)
    nb = np.cross(w1 - v_shared, w2 - v_shared)
    na_len = float(np.linalg.norm(na))
    nb_len = float(np.linalg.norm(nb))
    if na_len < 1e-14 or nb_len < 1e-14:
        return "none", 0.0
    na /= na_len
    nb /= nb_len

    # Check if coplanar
    if float(np.linalg.norm(np.cross(na, nb))) <= 1e-6:
        # Since they share v_shared, parallel normals means coplanar!
        area = coplanar_tri_overlap_3d(v_shared, u1, u2, v_shared, w1, w2, na)
        if area > 1e-12:
            return "coplanar", area
        return "none", 0.0

    # Non-coplanar: test opposite edge (u1, u2) against Tri B = (v_shared, w1, w2)
    hit_ab, t_ab, _, _ = seg_tri_intersect_3d(u1, u2, v_shared, w1, w2, strict_endpoints=False, eps=eps)
    if hit_ab:
        return "shared_1_vertex", t_ab

    # Test opposite edge (w1, w2) against Tri A = (v_shared, u1, u2)
    hit_ba, t_ba, _, _ = seg_tri_intersect_3d(w1, w2, v_shared, u1, u2, strict_endpoints=False, eps=eps)
    if hit_ba:
        return "shared_1_vertex", t_ba

    return "none", 0.0


def tri_tri_intersect_shared_2_vertices(e0, e1, u_opp, w_opp, eps=1e-9):
    """
    Tests two edge-adjacent triangles (e0, e1, u_opp) and (e0, e1, w_opp)
    for folded-back coplanar overlap (overlapping on the same side of shared edge).
    """
    na = np.cross(e1 - e0, u_opp - e0)
    nb = np.cross(e1 - e0, w_opp - e0)
    na_len = float(np.linalg.norm(na))
    nb_len = float(np.linalg.norm(nb))
    if na_len < 1e-14 or nb_len < 1e-14:
        return "none", 0.0
    na /= na_len
    nb /= nb_len

    # Parallel normals (same plane) AND same orientation with respect to shared edge (e0, e1)
    # Note: for consistent winding of adjacent faces, normal of (e0,e1,u) and (e1,e0,w) are opposite
    # if folded flat onto each other. Here both computed with (e1-e0) x (opp-e0), so same side
    # means dot(na, nb) > 1 - 1e-6!
    if float(np.dot(na, nb)) > 1.0 - 1e-6:
        area = coplanar_tri_overlap_3d(e0, e1, u_opp, e0, e1, w_opp, na)
        if area > 1e-12:
            return "coplanar", area
    return "none", 0.0


def audit_same_shell_self_intersections(w_pos: np.ndarray, w_faces: np.ndarray, w_shells: list):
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

        # Sort by X min for fast sweep-and-prune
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
                            non_adj_hits.append((s_idx, fi, fj, float(val)))
                        elif kind == "coplanar":
                            s_coplanar += 1
                            coplanar_hits.append((s_idx, fi, fj, "0-shared", float(val)))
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
                            shared1_hits.append((s_idx, fi, fj, float(val)))
                        elif kind == "coplanar":
                            s_coplanar += 1
                            coplanar_hits.append((s_idx, fi, fj, "1-shared", float(val)))
                    elif n_shared == 2:
                        e0, e1 = shared[0], shared[1]
                        u_opp = [v for v in set_i if v not in shared][0]
                        w_opp = [v for v in (vj0, vj1, vj2) if v not in shared][0]
                        kind, val = tri_tri_intersect_shared_2_vertices(
                            w_pos[e0], w_pos[e1], w_pos[u_opp], w_pos[w_opp]
                        )
                        if kind == "coplanar":
                            s_coplanar += 1
                            coplanar_hits.append((s_idx, fi, fj, "2-shared", float(val)))
                j += 1

        per_shell_stats.append(
            {
                "shell_index": s_idx,
                "triangles": m,
                "aabb_pairs_tested": pairs_tested,
                "non_adjacent_crossings": s_non_adj,
                "shared_1_vertex_crossings": s_shared1,
                "coplanar_overlaps": s_coplanar,
            }
        )

    return {
        "shells_checked_for_self_intersection": len(w_shells),
        "same_shell_non_adjacent_crossings": len(non_adj_hits),
        "same_shell_shared_1_vertex_crossings": len(shared1_hits),
        "same_shell_coplanar_overlaps": len(coplanar_hits),
        "same_shell_total_self_intersections": len(non_adj_hits) + len(shared1_hits) + len(coplanar_hits),
        "sample_non_adjacent": non_adj_hits[:10],
        "sample_shared_1_vertex": shared1_hits[:10],
        "sample_coplanar": coplanar_hits[:10],
        "per_shell": per_shell_stats,
    }


# ---------------------------------------------------------------------------
# 6. Shell-to-Shell Contact / Attachment Audit
# ---------------------------------------------------------------------------
def point_tri_dist_sq(p, a, b, c):
    """Exact squared distance from point p to triangle (a, b, c) (Ericson RTCD)."""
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

    # Pairwise shell min distance (early exit on 0.0 intersection!)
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
            # Vectorized AABB filter on overlapping box pairs first for fast 0.0 check
            tmins_i, tmaxs_i = tri_mins[fi_arr], tri_maxs[fi_arr]
            tmins_j, tmaxs_j = tri_mins[fj_arr], tri_maxs[fj_arr]
            pad = 1e-6
            # Check triangle pairs with overlapping AABBs first
            overlap_x = (tmins_i[:, None, 0] - pad <= tmaxs_j[None, :, 0]) & (tmaxs_i[:, None, 0] + pad >= tmins_j[None, :, 0])
            overlap_y = (tmins_i[:, None, 1] - pad <= tmaxs_j[None, :, 1]) & (tmaxs_i[:, None, 1] + pad >= tmins_j[None, :, 1])
            overlap_z = (tmins_i[:, None, 2] - pad <= tmaxs_j[None, :, 2]) & (tmaxs_i[:, None, 2] + pad >= tmins_j[None, :, 2])
            ov_ii, ov_jj = np.where(overlap_x & overlap_y & overlap_z)

            best = float("inf")
            for k in range(len(ov_ii)):
                fa = w_faces[fi_arr[ov_ii[k]]]
                fb = w_faces[fj_arr[ov_jj[k]]]
                d = tri_tri_dist_3d(
                    w_pos[fa[0]], w_pos[fa[1]], w_pos[fa[2]],
                    w_pos[fb[0]], w_pos[fb[1]], w_pos[fb[2]],
                )
                if d < best:
                    best = d
                    if best == 0.0:
                        break

            if best > 0.0 and box_d < best:
                # Compute exact min distance if no zero-dist overlap was found
                # Prune by vertex-to-shell AABB lower bound
                dx = np.maximum(0.0, np.maximum(tmins_i[:, None, 0] - tmaxs_j[None, :, 0], tmins_j[None, :, 0] - tmaxs_i[:, None, 0]))
                dy = np.maximum(0.0, np.maximum(tmins_i[:, None, 1] - tmaxs_j[None, :, 1], tmins_j[None, :, 1] - tmaxs_i[:, None, 1]))
                dz = np.maximum(0.0, np.maximum(tmins_i[:, None, 2] - tmaxs_j[None, :, 2], tmins_j[None, :, 2] - tmaxs_i[:, None, 2]))
                lb = np.sqrt(dx * dx + dy * dy + dz * dz)
                cand_ii, cand_jj = np.where(lb < min(best, 0.05))
                order = np.argsort(lb[cand_ii, cand_jj])
                for idx in order:
                    if lb[cand_ii[idx], cand_jj[idx]] >= best:
                        break
                    fa = w_faces[fi_arr[cand_ii[idx]]]
                    fb = w_faces[fj_arr[cand_jj[idx]]]
                    d = tri_tri_dist_3d(
                        w_pos[fa[0]], w_pos[fa[1]], w_pos[fa[2]],
                        w_pos[fb[0]], w_pos[fb[1]], w_pos[fb[2]],
                    )
                    if d < best:
                        best = d
                        if best == 0.0:
                            break

            dist_mat[i, j] = dist_mat[j, i] = best
            if best <= 1e-6:
                contact_edges.append((i, j, float(best)))

    # Connected components under exact contact (<= 1e-6)
    visited = [False] * n_shells
    comps = 0
    adj = defaultdict(list)
    for i, j, d in contact_edges:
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

    # Nearest other shell gap per shell + Prim MST max edge
    per_shell_min_gap = []
    for s in range(n_shells):
        others = [dist_mat[s, o] for o in range(n_shells) if o != s]
        per_shell_min_gap.append(float(min(others)) if others else 0.0)

    # Prim's MST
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

    floating_gt_0_5mm = sum(1 for g in per_shell_min_gap if g > 0.0005)
    return {
        "shell_contact_components": comps,
        "max_shell_gap_m": float(max(per_shell_min_gap)) if per_shell_min_gap else 0.0,
        "mst_max_shell_gap_m": float(mst_max_gap),
        "floating_shells_gt_0_5mm": int(floating_gt_0_5mm),
        "contact_pairs_count": len(contact_edges),
    }


# ---------------------------------------------------------------------------
# 7. Codex Astra 4-Zone Inspection & Cloak Outer Edge Analysis
# ---------------------------------------------------------------------------
def audit_codex_zones(w_pos_blender: np.ndarray, w_faces: np.ndarray, cape_face_idxs: list):
    cape_faces = w_faces[cape_face_idxs]
    cape_tris = w_pos_blender[cape_faces]  # (M, 3, 3)
    cape_centroids = cape_tris.mean(axis=1)
    cape_v0 = cape_tris[:, 0]
    cape_v1 = cape_tris[:, 1]
    cape_v2 = cape_tris[:, 2]
    cape_normals = np.cross(cape_v1 - cape_v0, cape_v2 - cape_v0)
    cape_n_lens = np.linalg.norm(cape_normals, axis=1)
    cape_normals = np.divide(
        cape_normals,
        cape_n_lens[:, None],
        out=np.zeros_like(cape_normals),
        where=cape_n_lens[:, None] > 1e-12,
    )

    zone_reports = []
    for name, pt_gltf in CODEX_ZONES_GLTF:
        pt_bl = np.array([pt_gltf[0], -pt_gltf[2], pt_gltf[1]], dtype=np.float64)
        # Exact distance from query point to every cape triangle
        dists = np.array(
            [math.sqrt(point_tri_dist_sq(pt_bl, cape_v0[k], cape_v1[k], cape_v2[k])) for k in range(len(cape_faces))]
        )
        nearest_k = int(np.argmin(dists))
        nearest_dist = float(dists[nearest_k])
        local_idxs = np.where(dists <= 0.05)[0]

        # Compute min distance between non-adjacent triangles in this local zone
        # and front-vs-back wall thickness (opposite-facing triangles, dot(nA, nB) < -0.3)
        min_non_adj_dist = float("inf")
        min_opposite_wall_thickness = float("inf")
        local_self_ix = 0
        for a_i in range(len(local_idxs)):
            ka = int(local_idxs[a_i])
            fa = cape_faces[ka]
            set_a = (int(fa[0]), int(fa[1]), int(fa[2]))
            for b_i in range(a_i + 1, len(local_idxs)):
                kb = int(local_idxs[b_i])
                fb = cape_faces[kb]
                shared = [v for v in (int(fb[0]), int(fb[1]), int(fb[2])) if v in set_a]
                if len(shared) == 0:
                    d = tri_tri_dist_3d(
                        cape_v0[ka], cape_v1[ka], cape_v2[ka],
                        cape_v0[kb], cape_v1[kb], cape_v2[kb],
                    )
                    if d == 0.0:
                        local_self_ix += 1
                    if d < min_non_adj_dist:
                        min_non_adj_dist = d
                    if float(np.dot(cape_normals[ka], cape_normals[kb])) < -0.3:
                        if d < min_opposite_wall_thickness:
                            min_opposite_wall_thickness = d

        zone_reports.append(
            {
                "zone": name,
                "query_gltf_xyz": list(pt_gltf),
                "query_blender_xyz": [round(float(x), 5) for x in pt_bl],
                "nearest_cape_tri_dist_m": round(nearest_dist, 6),
                "nearest_cape_tri_centroid_blender": [
                    round(float(x), 5) for x in cape_centroids[nearest_k]
                ],
                "cape_tris_within_5cm": int(len(local_idxs)),
                "local_non_adjacent_self_intersections": local_self_ix,
                "min_non_adjacent_clearance_mm": round(min_non_adj_dist * 1000.0, 4)
                if math.isfinite(min_non_adj_dist)
                else None,
                "min_opposite_wall_thickness_mm": round(min_opposite_wall_thickness * 1000.0, 4)
                if math.isfinite(min_opposite_wall_thickness)
                else None,
            }
        )

    return zone_reports


# ---------------------------------------------------------------------------
# 8. Exact 2D Sutherland-Hodgman UV Audit
# ---------------------------------------------------------------------------
def audit_uvs_exact(uv0_gltf: np.ndarray, faces: np.ndarray):
    # Note: glTF UV has v=0 at top, Blender UV has v_blender = 1 - v_gltf
    u = uv0_gltf[:, 0]
    v_gltf = uv0_gltf[:, 1]
    v_bl = 1.0 - v_gltf

    oob_uvs = int(np.sum((u < 0.0) | (u > 1.0) | (v_gltf < 0.0) | (v_gltf > 1.0)))
    uv_bounds_gltf_min = [round(float(np.min(u)), 5), round(float(np.min(v_gltf)), 5)]
    uv_bounds_gltf_max = [round(float(np.max(u)), 5), round(float(np.max(v_gltf)), 5)]
    uv_bounds_bl_min = [round(float(np.min(u)), 5), round(float(np.min(v_bl)), 5)]
    uv_bounds_bl_max = [round(float(np.max(u)), 5), round(float(np.max(v_bl)), 5)]

    tri_uvs = uv0_gltf[faces]  # (T, 3, 2)
    e1 = tri_uvs[:, 1] - tri_uvs[:, 0]
    e2 = tri_uvs[:, 2] - tri_uvs[:, 0]
    areas = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    zero_area_uv_tris = int(np.sum(areas <= 1e-12))
    min_tri_uv_area = float(np.min(areas))

    # Sweep-and-prune on U min for exact Sutherland-Hodgman
    mins = tri_uvs.min(axis=1)
    maxs = tri_uvs.max(axis=1)
    order = np.argsort(mins[:, 0])
    m = len(faces)
    mins_s = mins[order]
    maxs_s = maxs[order]
    tris_s = tri_uvs[order]

    aabb_pairs_tested = 0
    overlaps = []
    max_overlap_area = 0.0

    for i in range(m):
        max_u_i = maxs_s[i, 0]
        min_v_i, max_v_i = mins_s[i, 1], maxs_s[i, 1]
        pa = [
            (float(tris_s[i, 0, 0]), float(tris_s[i, 0, 1])),
            (float(tris_s[i, 1, 0]), float(tris_s[i, 1, 1])),
            (float(tris_s[i, 2, 0]), float(tris_s[i, 2, 1])),
        ]
        j = i + 1
        while j < m and mins_s[j, 0] < max_u_i:
            if mins_s[j, 1] < max_v_i and maxs_s[j, 1] > min_v_i:
                aabb_pairs_tested += 1
                pb = [
                    (float(tris_s[j, 0, 0]), float(tris_s[j, 0, 1])),
                    (float(tris_s[j, 1, 0]), float(tris_s[j, 1, 1])),
                    (float(tris_s[j, 2, 0]), float(tris_s[j, 2, 1])),
                ]
                ov_area = sutherland_hodgman_area_2d(pa, pb)
                if ov_area > max_overlap_area:
                    max_overlap_area = ov_area
                if ov_area > 1e-10:
                    overlaps.append((int(order[i]), int(order[j]), float(ov_area)))
            j += 1

    return {
        "uv_tris_checked": int(m),
        "aabb_candidate_pairs_tested": int(aabb_pairs_tested),
        "exact_uv_intersections": len(overlaps),
        "max_overlap_area": float(max_overlap_area),
        "sample_overlaps": overlaps[:10],
        "zero_area_uv_tris": zero_area_uv_tris,
        "min_tri_uv_area": min_tri_uv_area,
        "oob_uvs": oob_uvs,
        "uv_bounds_min_blender_vup": uv_bounds_bl_min,
        "uv_bounds_max_blender_vup": uv_bounds_bl_max,
        "uv_bounds_min_gltf_vdown": uv_bounds_gltf_min,
        "uv_bounds_max_gltf_vdown": uv_bounds_gltf_max,
    }


# ---------------------------------------------------------------------------
# 9. Independent Emissive Lining Eyes & Facing (-Y Blender) Verification
# ---------------------------------------------------------------------------
def audit_emissive_eyes_and_facing(
    w_pos_bl: np.ndarray,
    w_faces: np.ndarray,
    w_shells: list,
    uv0_gltf: np.ndarray,
    faces_raw: np.ndarray,
    emissive_pil: Image.Image,
):
    em_arr = np.asarray(emissive_pil.convert("RGB"), dtype=np.float64) / 255.0
    h, w, _ = em_arr.shape

    # Sample emissive luminance at each triangle's UV centroid
    tri_uv_c = uv0_gltf[faces_raw].mean(axis=1)
    px = np.clip((tri_uv_c[:, 0] * w).astype(np.int64), 0, w - 1)
    py = np.clip((tri_uv_c[:, 1] * h).astype(np.int64), 0, h - 1)
    rgb = em_arr[py, px]
    luma = 0.2126 * rgb[:, 0] + 0.7152 * rgb[:, 1] + 0.0722 * rgb[:, 2]

    # Identify shells whose triangles have significant emissive glow (lining eyes!)
    emissive_shells = []
    emissive_normals = []
    for s_idx, f_idxs in enumerate(w_shells):
        s_luma = luma[f_idxs]
        max_l = float(np.max(s_luma))
        mean_l = float(np.mean(s_luma))
        if max_l > 0.20:
            sf = w_faces[f_idxs]
            pts = w_pos_bl[np.unique(sf.ravel())]
            center = pts.mean(axis=0)
            # Compute mean normal of bright triangles on this shell
            bright_f = sf[s_luma > 0.20]
            v0 = w_pos_bl[bright_f[:, 0]]
            v1 = w_pos_bl[bright_f[:, 1]]
            v2 = w_pos_bl[bright_f[:, 2]]
            ns = np.cross(v1 - v0, v2 - v0)
            mean_n = ns.sum(axis=0)
            nlen = float(np.linalg.norm(mean_n))
            if nlen > 1e-12:
                mean_n /= nlen
                emissive_normals.append(mean_n)
            emissive_shells.append(
                {
                    "shell_index": s_idx,
                    "triangles": len(f_idxs),
                    "bright_triangles": int(np.sum(s_luma > 0.20)),
                    "max_emissive_luma": round(max_l, 4),
                    "mean_emissive_luma": round(mean_l, 4),
                    "center_blender_xyz": [round(float(x), 4) for x in center],
                    "mean_normal_blender": [round(float(x), 4) for x in mean_n],
                }
            )

    # Also check emissive connected components in UV image directly (for eye pupils/irises)
    # and distinguish lining eyes (X separated on left/right wings) vs face eyes if any
    # Let's check bright face normals overall
    bright_all = np.where(luma > 0.20)[0]
    if len(bright_all) > 0:
        bf = w_faces[bright_all]
        b_cross = np.cross(
            w_pos_bl[bf[:, 1]] - w_pos_bl[bf[:, 0]],
            w_pos_bl[bf[:, 2]] - w_pos_bl[bf[:, 0]],
        )
        mean_emissive_normal = b_cross.sum(axis=0)
        mean_emissive_normal /= np.linalg.norm(mean_emissive_normal)
    else:
        mean_emissive_normal = np.array([0.0, 0.0, 0.0])

    # Count distinct emissive UV islands (pixel connected components where luma > 0.15)
    # and map each island to its 3D Blender centroid via triangles whose UV centroid falls in the island
    mask = (0.2126 * em_arr[:, :, 0] + 0.7152 * em_arr[:, :, 1] + 0.0722 * em_arr[:, :, 2]) > 0.15
    island_id_map = np.full((h, w), -1, dtype=np.int32)
    uv_emissive_islands = []
    ys, xs = np.where(mask)
    for y0, x0 in zip(ys, xs):
        if island_id_map[y0, x0] != -1:
            continue
        cur_id = len(uv_emissive_islands)
        q = deque([(int(y0), int(x0))])
        island_id_map[y0, x0] = cur_id
        pix_coords = []
        while q:
            cy, cx = q.popleft()
            pix_coords.append((cy, cx))
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and island_id_map[ny, nx] == -1:
                    island_id_map[ny, nx] = cur_id
                    q.append((ny, nx))
        if len(pix_coords) >= 16:
            uv_emissive_islands.append((cur_id, len(pix_coords)))

    # Map each large emissive UV island to 3D triangle centroids
    tri_island_ids = island_id_map[py, px]
    tri_3d_centroids = w_pos_bl[w_faces].mean(axis=1)
    island_details = []
    left_eyes = 0
    right_eyes = 0
    for cid, px_cnt in uv_emissive_islands:
        t_idxs = np.where(tri_island_ids == cid)[0]
        if len(t_idxs) > 0:
            c3d = tri_3d_centroids[t_idxs].mean(axis=0)
            side = "left" if c3d[0] < 0 else "right"
            if side == "left":
                left_eyes += 1
            else:
                right_eyes += 1
            c3d_list = [round(float(v), 4) for v in c3d]
        else:
            side = "unknown"
            c3d_list = None
        island_details.append(
            {
                "pixel_count": px_cnt,
                "triangles": int(len(t_idxs)),
                "side": side,
                "centroid_blender_xyz": c3d_list,
            }
        )

    return {
        "emissive_shells_count": len(emissive_shells),
        "emissive_uv_islands_ge_16px": len(uv_emissive_islands),
        "lining_eyes_left": left_eyes,
        "lining_eyes_right": right_eyes,
        "mean_emissive_normal_blender": [round(float(x), 5) for x in mean_emissive_normal],
        "facing_minus_y_blender": bool(mean_emissive_normal[1] < -0.7),
        "emissive_uv_island_details": island_details,
        "emissive_shells": emissive_shells,
    }


# ---------------------------------------------------------------------------
# 10. Independent bpy Reimport Cross-Check
# ---------------------------------------------------------------------------
def bpy_reimport_crosscheck(glb_path: str) -> dict:
    import bpy
    import bmesh
    from mathutils import Vector

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if len(mesh_objs) != 1:
        raise RuntimeError(f"Expected 1 mesh object on bpy reimport, got {len(mesh_objs)}")
    obj = mesh_objs[0]
    me = obj.data

    # World-space bbox
    world_corners = [obj.matrix_world @ Vector(v.co) for v in me.vertices]
    xs = [c.x for c in world_corners]
    ys = [c.y for c in world_corners]
    zs = [c.z for c in world_corners]
    bmin = [min(xs), min(ys), min(zs)]
    bmax = [max(xs), max(ys), max(zs)]
    dims = [bmax[0] - bmin[0], bmax[1] - bmin[1], bmax[2] - bmin[2]]

    # bmesh check after remove_doubles(1e-5)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.edges.ensure_lookup_table()
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    nm_edges = sum(1 for e in bm.edges if not e.is_manifold and not e.is_boundary)
    b_edges = sum(1 for e in bm.edges if e.is_boundary)
    w_edges = sum(1 for e in bm.edges if e.is_wire)
    loose_v = sum(1 for v in bm.verts if len(v.link_faces) == 0)
    degen_f = sum(1 for f in bm.faces if f.calc_area() <= 1e-12)
    welded_v = len(bm.verts)
    welded_f = len(bm.faces)
    bm.free()

    # Check custom properties (extras)
    custom_props = {k: obj[k] for k in obj.keys() if k != "_RNA_UI"}

    return {
        "object_name": obj.name,
        "origin_world": [round(float(x), 6) for x in obj.location],
        "rotation_euler": [round(float(x), 6) for x in obj.rotation_euler],
        "scale": [round(float(x), 6) for x in obj.scale],
        "materials": len(me.materials),
        "material_names": [m.name for m in me.materials if m],
        "uv_layers": len(me.uv_layers),
        "raw_vertices_reimport": len(me.vertices),
        "triangles_reimport": len(me.polygons),
        "bmesh_welded_vertices": welded_v,
        "bmesh_welded_faces": welded_f,
        "bmesh_non_manifold_edges": nm_edges,
        "bmesh_boundary_edges": b_edges,
        "bmesh_wire_edges": w_edges,
        "bmesh_loose_verts": loose_v,
        "bmesh_degenerate_faces": degen_f,
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "max_extent": round(max(dims), 6),
        "custom_props": custom_props,
    }


# ---------------------------------------------------------------------------
# 11. Reconcile against worker metrics.json
# ---------------------------------------------------------------------------
def reconcile_metrics(worker: dict, report: dict) -> list:
    discrepancies = []

    def check_exact(name, w_val, qa_val):
        if w_val != qa_val:
            discrepancies.append(
                {"field": name, "worker": w_val, "independent_qa": qa_val}
            )

    def check_float(name, w_val, qa_val, tol=1e-4):
        if abs(float(w_val) - float(qa_val)) > tol:
            discrepancies.append(
                {"field": name, "worker": w_val, "independent_qa": qa_val, "tol": tol}
            )

    def check_vec(name, w_vec, qa_vec, tol=1e-4):
        if len(w_vec) != len(qa_vec) or any(
            abs(float(a) - float(b)) > tol for a, b in zip(w_vec, qa_vec)
        ):
            discrepancies.append(
                {"field": name, "worker": w_vec, "independent_qa": qa_vec, "tol": tol}
            )

    raw = report["raw_glb"]
    topo = report["welded_topology"]
    contact = report["shell_contact_audit"]
    self_ix = report["same_shell_self_intersection_audit"]
    uv = report["exact_uv_audit"]
    norm = report["raw_gltf_normal_audit"]
    norm_scale = report["scale_and_normalization"]
    eyes = report["emissive_eyes_and_facing"]

    check_exact("model", worker["model"], raw["extras_model"])
    check_exact("material", worker["material"], raw["materials"][0]["name"])
    check_exact("materials", worker["materials"], raw["materials_count"])
    check_exact("uv_layers", worker["uv_layers"], len(raw["uv_layers"]))
    check_exact(
        "texture_resolution",
        worker["texture_resolution"],
        [raw["embedded_images"][0]["width"], raw["embedded_images"][0]["height"]],
    )
    check_exact("embedded_images", worker["embedded_images"], raw["embedded_images_count"])
    check_exact(
        "has_emissive_texture",
        worker["has_emissive_texture"],
        raw["materials"][0]["emissiveImage"] is not None,
    )
    check_exact(
        "has_occlusion_texture",
        worker["has_occlusion_texture"],
        raw["materials"][0]["occlusionImage"] is not None,
    )
    check_exact("triangles", worker["triangles"], raw["triangles"])
    check_exact("raw_gltf_vertices", worker["raw_gltf_vertices"], raw["raw_gltf_vertices"])
    check_exact("position_welded_vertices", worker["position_welded_vertices"], topo["position_welded_vertices"])
    check_exact("raw_components", worker["raw_components"], topo["raw_components"])
    check_exact("position_welded_shells", worker["position_welded_shells"], topo["position_welded_shells"])
    check_exact("non_manifold_edges", worker["non_manifold_edges"], topo["non_manifold_edges"])
    check_exact("boundary_edges", worker["boundary_edges"], topo["boundary_edges"])
    check_exact("wire_edges", worker["wire_edges"], topo["wire_edges"])
    check_exact("degenerate_faces", worker["degenerate_faces"], topo["degenerate_faces"])
    check_exact("loose_verts", worker["loose_verts"], topo["loose_verts"])
    check_exact("inverted_shells", worker["inverted_shells"], topo["inverted_shells"])
    check_float("max_shell_gap_m", worker["max_shell_gap_m"], contact["max_shell_gap_m"], tol=1e-6)
    check_exact(
        "floating_shells_gt_0_5mm",
        worker["floating_shells_gt_0_5mm"],
        contact["floating_shells_gt_0_5mm"],
    )
    check_exact(
        "shell_contact_components",
        worker["shell_contact_components"],
        contact["shell_contact_components"],
    )
    check_exact(
        "shells_checked_for_self_intersection",
        worker["shells_checked_for_self_intersection"],
        self_ix["shells_checked_for_self_intersection"],
    )
    check_exact(
        "same_shell_non_adjacent_crossings",
        worker["same_shell_non_adjacent_crossings"],
        self_ix["same_shell_non_adjacent_crossings"],
    )
    check_exact(
        "same_shell_shared_1_vertex_crossings",
        worker["same_shell_shared_1_vertex_crossings"],
        self_ix["same_shell_shared_1_vertex_crossings"],
    )
    check_exact(
        "same_shell_coplanar_overlaps",
        worker["same_shell_coplanar_overlaps"],
        self_ix["same_shell_coplanar_overlaps"],
    )
    check_exact(
        "same_shell_total_self_intersections",
        worker["same_shell_total_self_intersections"],
        self_ix["same_shell_total_self_intersections"],
    )
    check_exact("exact_uv_intersections", worker["exact_uv_intersections"], uv["exact_uv_intersections"])
    check_exact("zero_area_uv_tris", worker["zero_area_uv_tris"], uv["zero_area_uv_tris"])
    check_exact("oob_uvs", worker["oob_uvs"], uv["oob_uvs"])
    check_vec("uv_bounds_min", worker["uv_bounds_min"], uv["uv_bounds_min_blender_vup"], tol=2e-5)
    check_vec("uv_bounds_max", worker["uv_bounds_max"], uv["uv_bounds_max_blender_vup"], tol=2e-5)
    check_exact("opposing_normal_faces", worker["opposing_normal_faces"], norm["opposing_mean_vn"])
    check_exact("opposing_any_corner_faces", worker["opposing_any_corner_faces"], norm["opposing_any_corner"])
    check_float("min_dot_mean_vn_gn", worker["min_dot_mean_vn_gn"], norm["min_dot_unit_mean_vn_gn"], tol=2e-5)
    check_float("min_dot_corner_vn_gn", worker["min_dot_corner_vn_gn"], norm["min_dot_corner_vn_gn"], tol=2e-5)
    check_vec("bbox_min_blender_xyz", worker["bbox_min_blender_xyz"], norm_scale["bbox_min_blender_xyz"], tol=2e-5)
    check_vec("bbox_max_blender_xyz", worker["bbox_max_blender_xyz"], norm_scale["bbox_max_blender_xyz"], tol=2e-5)
    check_vec("dimensions_blender_xyz", worker["dimensions_blender_xyz"], norm_scale["dimensions_blender_xyz"], tol=2e-5)
    check_vec("origin_world", worker["origin_world"], norm_scale["origin_world"], tol=1e-6)
    check_exact("lining_eyes_count", worker["lining_eyes_count"], eyes["emissive_uv_islands_ge_16px"])

    return discrepancies


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print(f"[QA] Auditing {GLB_PATH}")

    # 1. check-sculpt.mjs
    cs = run_check_sculpt(GLB_PATH)
    print(f"[QA] check-sculpt.mjs exit_code={cs['exit_code']}")

    # 2. Fresh raw binary GLB parse
    raw = parse_glb_raw(GLB_PATH)
    pos_gltf = raw["positions_gltf"]
    nrm_gltf = raw["normals_gltf"]
    uv0_gltf = raw["uv0_gltf"]
    faces_raw = raw["faces"]
    pos_bl = gltf_to_blender(pos_gltf)

    print(
        f"[QA] Raw GLB: {len(faces_raw)} tris, {len(pos_gltf)} verts, "
        f"{len(raw['images'])} images, extras.model={raw['extras_model']!r}"
    )

    # 3. Raw normal audit
    norm_audit = audit_raw_normals(pos_gltf, nrm_gltf, faces_raw)
    print(
        f"[QA] Normals: opposing_mean_vn={norm_audit['opposing_mean_vn']}, "
        f"opposing_any_corner={norm_audit['opposing_any_corner']}, "
        f"min_dot_mean={norm_audit['min_dot_unit_mean_vn_gn']}, "
        f"min_dot_corner={norm_audit['min_dot_corner_vn_gn']}"
    )

    # 4. Welded topology audit
    topo_res = audit_welded_topology(pos_bl, faces_raw)
    w_pos = topo_res["w_pos"]
    w_faces = topo_res["w_faces"]
    w_shells = topo_res["w_shells"]
    topo_sum = topo_res["summary"]
    print(
        f"[QA] Welded (1e-5): {topo_sum['position_welded_vertices']} verts, "
        f"{topo_sum['position_welded_shells']} shells, NM={topo_sum['non_manifold_edges']}, "
        f"B={topo_sum['boundary_edges']}, W={topo_sum['wire_edges']}, "
        f"degen={topo_sum['degenerate_faces']}, loose={topo_sum['loose_verts']}, "
        f"inv={topo_sum['inverted_shells']}"
    )

    # 5. Shell contact / attachment audit
    contact_audit = audit_shell_contacts(w_pos, w_faces, w_shells)
    print(
        f"[QA] Shell contact: components={contact_audit['shell_contact_components']}, "
        f"max_gap={contact_audit['max_shell_gap_m']} m, "
        f"mst_max_gap={contact_audit['mst_max_shell_gap_m']} m"
    )

    # 6. Strict same-shell self-intersection audit (all 33 shells)
    self_ix_audit = audit_same_shell_self_intersections(w_pos, w_faces, w_shells)
    print(
        f"[QA] Same-shell self-intersections (all {self_ix_audit['shells_checked_for_self_intersection']} shells): "
        f"non_adj={self_ix_audit['same_shell_non_adjacent_crossings']}, "
        f"shared_1v={self_ix_audit['same_shell_shared_1_vertex_crossings']}, "
        f"coplanar={self_ix_audit['same_shell_coplanar_overlaps']}"
    )

    # 7. Codex Astra 4-zone inspection on cape shell 0
    codex_zones = audit_codex_zones(w_pos, w_faces, w_shells[0])
    for z in codex_zones:
        print(
            f"[QA] {z['zone']}: dist_to_cape={z['nearest_cape_tri_dist_m']}m, "
            f"local_ix={z['local_non_adjacent_self_intersections']}, "
            f"min_opp_wall={z['min_opposite_wall_thickness_mm']}mm"
        )

    # 8. Exact 2D Sutherland-Hodgman UV audit
    uv_audit = audit_uvs_exact(uv0_gltf, faces_raw)
    print(
        f"[QA] Exact UV: intersections={uv_audit['exact_uv_intersections']}, "
        f"oob={uv_audit['oob_uvs']}, zero_area={uv_audit['zero_area_uv_tris']}, "
        f"max_ov_area={uv_audit['max_overlap_area']}"
    )

    # 9. Emissive lining eyes & facing check
    em_img_idx = raw["materials"][0]["emissiveImage"]
    eyes_audit = audit_emissive_eyes_and_facing(
        w_pos, w_faces, w_shells, uv0_gltf, faces_raw, raw["image_objs"][em_img_idx]
    )
    print(
        f"[QA] Emissive eyes: uv_islands={eyes_audit['emissive_uv_islands_ge_16px']} "
        f"(L={eyes_audit['lining_eyes_left']}, R={eyes_audit['lining_eyes_right']}), "
        f"mean_normal_bl={eyes_audit['mean_emissive_normal_blender']}, "
        f"facing_-Y={eyes_audit['facing_minus_y_blender']}"
    )

    # 10. Scale & normalization
    bmin_bl = pos_bl.min(axis=0)
    bmax_bl = pos_bl.max(axis=0)
    dims_bl = bmax_bl - bmin_bl
    bmin_gltf = pos_gltf.min(axis=0)
    bmax_gltf = pos_gltf.max(axis=0)
    dims_gltf = bmax_gltf - bmin_gltf
    origin_world = raw["nodes"][0]["translation"]
    scale_audit = {
        "origin_world": [round(float(x), 6) for x in origin_world],
        "bbox_min_blender_xyz": [round(float(x), 5) for x in bmin_bl],
        "bbox_max_blender_xyz": [round(float(x), 5) for x in bmax_bl],
        "dimensions_blender_xyz": [round(float(x), 5) for x in dims_bl],
        "bbox_min_gltf_xyz": [round(float(x), 5) for x in bmin_gltf],
        "bbox_max_gltf_xyz": [round(float(x), 5) for x in bmax_gltf],
        "dimensions_gltf_xyz": [round(float(x), 5) for x in dims_gltf],
        "z_min_blender": round(float(bmin_bl[2]), 6),
        "max_extent": round(float(np.max(dims_bl)), 6),
        "facing_minus_y_blender": eyes_audit["facing_minus_y_blender"],
    }

    # 11. Independent bpy reimport cross-check
    bpy_xcheck = bpy_reimport_crosscheck(GLB_PATH)
    print(
        f"[QA] bpy reimport cross-check: verts={bpy_xcheck['raw_vertices_reimport']}, "
        f"welded={bpy_xcheck['bmesh_welded_vertices']}, "
        f"NM={bpy_xcheck['bmesh_non_manifold_edges']}, B={bpy_xcheck['bmesh_boundary_edges']}, "
        f"W={bpy_xcheck['bmesh_wire_edges']}, origin={bpy_xcheck['origin_world']}"
    )

    # Build report dict (strip non-JSON objects from raw)
    report = {
        "auditor": "Independent QA Auditor (Fresh Binary GLB Parse + Exhaustive 3D/2D Audit)",
        "model_id": "hush_behind",
        "target_glb": os.path.relpath(GLB_PATH, REPO_ROOT),
        "worker_metrics_path": os.path.relpath(WORKER_METRICS_PATH, REPO_ROOT),
        "check_sculpt": cs,
        "raw_glb": {
            "glb_bytes": raw["glb_bytes"],
            "triangles": int(len(faces_raw)),
            "raw_gltf_vertices": int(len(pos_gltf)),
            "uv_layers": raw["uv_layers"],
            "materials_count": len(raw["materials"]),
            "materials": raw["materials"],
            "embedded_images_count": len(raw["images"]),
            "embedded_images": raw["images"],
            "all_images_1024x1024_png": all(
                im["width"] == 1024 and im["height"] == 1024 and im["format"] == "PNG"
                for im in raw["images"]
            ),
            "total_vram_rgba8_bytes": raw["total_vram_rgba8_bytes"],
            "total_vram_rgba8_mb": raw["total_vram_rgba8_mb"],
            "total_vram_rgba8_mipmapped_mb": raw["total_vram_rgba8_mipmapped_mb"],
            "nodes": raw["nodes"],
            "extras_model": raw["extras_model"],
            "extras_model_matches": raw["extras_model"] == "hush_behind",
        },
        "raw_gltf_normal_audit": norm_audit,
        "welded_topology": topo_sum,
        "shell_contact_audit": contact_audit,
        "same_shell_self_intersection_audit": self_ix_audit,
        "codex_astra_4_zones_audit": codex_zones,
        "exact_uv_audit": uv_audit,
        "scale_and_normalization": scale_audit,
        "emissive_eyes_and_facing": eyes_audit,
        "bpy_reimport_crosscheck": bpy_xcheck,
    }

    # 12. Reconcile against worker metrics.json
    with open(WORKER_METRICS_PATH, "r", encoding="utf-8") as f:
        worker_metrics = json.load(f)
    discrepancies = reconcile_metrics(worker_metrics, report)
    report["metrics_reconciliation_discrepancies"] = discrepancies

    # Gates summary
    gates = {
        "check_sculpt_exit_0": cs["exit_code"] == 0,
        "single_material": report["raw_glb"]["materials_count"] == 1,
        "four_1024_png_images": (
            report["raw_glb"]["embedded_images_count"] == 4
            and report["raw_glb"]["all_images_1024x1024_png"]
        ),
        "extras_model_hush_behind": report["raw_glb"]["extras_model_matches"],
        "opposing_mean_vn_0": norm_audit["opposing_mean_vn"] == 0,
        "opposing_any_corner_0": norm_audit["opposing_any_corner"] == 0,
        "nm_0": topo_sum["non_manifold_edges"] == 0 and bpy_xcheck["bmesh_non_manifold_edges"] == 0,
        "b_0": topo_sum["boundary_edges"] == 0 and bpy_xcheck["bmesh_boundary_edges"] == 0,
        "w_0": topo_sum["wire_edges"] == 0 and bpy_xcheck["bmesh_wire_edges"] == 0,
        "degenerate_faces_0": topo_sum["degenerate_faces"] == 0 and bpy_xcheck["bmesh_degenerate_faces"] == 0,
        "loose_verts_0": topo_sum["loose_verts"] == 0 and bpy_xcheck["bmesh_loose_verts"] == 0,
        "inverted_shells_0": topo_sum["inverted_shells"] == 0,
        "all_33_shells_attached": (
            topo_sum["position_welded_shells"] == 33
            and contact_audit["shell_contact_components"] == 1
            and contact_audit["max_shell_gap_m"] == 0.0
            and contact_audit["mst_max_shell_gap_m"] == 0.0
        ),
        "same_shell_non_adjacent_crossings_0": self_ix_audit["same_shell_non_adjacent_crossings"] == 0,
        "same_shell_shared_1_vertex_crossings_0": self_ix_audit["same_shell_shared_1_vertex_crossings"] == 0,
        "same_shell_coplanar_overlaps_0": self_ix_audit["same_shell_coplanar_overlaps"] == 0,
        "codex_4_zones_clean": all(z["local_non_adjacent_self_intersections"] == 0 for z in codex_zones),
        "exact_uv_overlaps_0": uv_audit["exact_uv_intersections"] == 0,
        "oob_uvs_0": uv_audit["oob_uvs"] == 0,
        "zero_area_uv_tris_0": uv_audit["zero_area_uv_tris"] == 0,
        "origin_0_0_0": scale_audit["origin_world"] == [0.0, 0.0, 0.0] and bpy_xcheck["origin_world"] == [0.0, 0.0, 0.0],
        "z_min_0_0": abs(scale_audit["z_min_blender"]) <= 1e-6,
        "max_extent_1_0": abs(scale_audit["max_extent"] - 1.0) <= 1e-6,
        "facing_minus_y_blender": scale_audit["facing_minus_y_blender"],
        "lining_eyes_11": eyes_audit["emissive_uv_islands_ge_16px"] == 11,
        "metrics_json_reconciled_0_discrepancies": len(discrepancies) == 0,
    }
    report["gates"] = gates
    report["technical_verdict"] = "PASS" if all(gates.values()) else "FAIL"

    with open(QA_REPORT_PATH, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    print(f"[QA] Reconciliation discrepancies: {len(discrepancies)}")
    if discrepancies:
        for d in discrepancies:
            print("  DISCREPANCY:", d)
    print(f"[QA] Technical verdict: {report['technical_verdict']} ({sum(gates.values())}/{len(gates)} gates)")
    print(f"[QA] Saved {QA_REPORT_PATH}")


if __name__ == "__main__":
    main()

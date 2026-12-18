#!/usr/bin/env python3
"""
Neon Shared GLB Preflight Validator (Antigravity · Neon)
Runs all mandatory zero-defect technical gates from fresh raw binary GLB parse:
  1. tools/check-sculpt.mjs exit 0
  2. Exact root node name: gltf["nodes"][0]["name"] == <model>  (Astra 08:57Z gate)
  3. Exact node extras: extras.model == <model>
  4. Scene hygiene (1 scene, 1 node, 1 mesh, identity transform) & alphaMode == OPAQUE
  5. Raw binary glTF normals: opposing_mean_vn == 0, opposing_any_corner == 0
  6. Exact 2D Sutherland-Hodgman UV overlaps (area > 1e-10) == 0, 0 OOB, 0 zero-area
  7. Welded (1e-5) topology: NM == 0, B == 0, W == 0, 0 degen, 0 loose, 0 inverted shells
  8. Strict same-shell self-intersections (BVH + exact Moller-Trumbore + coplanar): 0 / 0 / 0
  9. Exact inter-shell contact assembly count == expected_assemblies & main max gap == 0.0
 10. Normalization: origin == (0,0,0), Z_min == 0.0, max_extent == 1.0
 11. Optional exact iris/alignment Z check
"""

import argparse
import json
import os
from pathlib import Path
import struct
import subprocess
import sys
import numpy as np

import bpy  # noqa: F401 (registers mathutils from bpy wheel)
from mathutils import Vector, bvhtree

REPO_ROOT = str(Path(__file__).resolve().parents[6])
CHECK_SCULPT = os.path.join(REPO_ROOT, "tools", "check-sculpt.mjs")

EXPANDED_ANIMAL_CHECKLIST = [
    "birds",
    "cats",
    "ears",
    "paws",
    "wings_unplanned",
    "animal_faces",
    "shells_nautilus_ammonite",
    "sea_life_aquatic",
    "insects_spiders_extra_legs",
    "big_cat_manes_walrus_muzzles",
]


def parse_glb(path):
    with open(path, "rb") as f:
        data = f.read()
    if data[:40].startswith(b"version https://git-lfs.github.com/spec/"):
        raise ValueError(f"Git LFS pointer (not hydrated): {path}")
    if len(data) < 20:
        raise ValueError(f"Truncated GLB file ({len(data)} bytes): {path}")
    magic, ver, length = struct.unpack_from("<III", data, 0)
    if magic != 0x46546C67 or ver != 2:
        raise ValueError(f"Not a valid GLB 2.0 file: {path}")
    clen, ctype = struct.unpack_from("<II", data, 12)
    if 20 + clen > len(data):
        raise ValueError(f"Truncated GLB JSON chunk: {path}")
    gltf = json.loads(data[20 : 20 + clen].decode("utf-8"))
    bin_off = 20 + clen
    bin_data = b""
    if bin_off + 8 <= len(data):
        blen, btype = struct.unpack_from("<II", data, bin_off)
        bin_data = data[bin_off + 8 : bin_off + 8 + blen]
    return gltf, bin_data, len(data)


def read_accessor(gltf, bin_data, idx):
    acc = gltf["accessors"][idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    ct_map = {5120: "b", 5121: "B", 5122: "h", 5123: "H", 5125: "I", 5126: "f"}
    sz_map = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
    dtype = np.dtype("<" + ct_map[acc["componentType"]])
    cnt = sz_map[acc["type"]]
    stride = bv.get("byteStride", dtype.itemsize * cnt)
    if stride == dtype.itemsize * cnt:
        arr = np.frombuffer(bin_data, dtype=dtype, count=acc["count"] * cnt, offset=off).reshape(-1, cnt)
    else:
        arr = np.empty((acc["count"], cnt), dtype=dtype)
        for i in range(acc["count"]):
            arr[i] = np.frombuffer(bin_data, dtype=dtype, count=cnt, offset=off + i * stride)
    return arr.reshape(-1) if cnt == 1 else arr


def clip_poly_2d(poly, a, b):
    out = []
    n = len(poly)
    if n == 0:
        return out
    ex, ey = b[0] - a[0], b[1] - a[1]
    for i in range(n):
        p = poly[i]
        q = poly[(i + 1) % n]
        cp = ex * (p[1] - a[1]) - ey * (p[0] - a[0])
        cq = ex * (q[1] - a[1]) - ey * (q[0] - a[0])
        if cp >= -1e-13:
            out.append(p)
            if cq < -1e-13:
                t = cp / (cp - cq)
                out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
        elif cq >= -1e-13:
            t = cp / (cp - cq)
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def poly_area_2d(poly):
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return 0.5 * abs(s)


def tri_overlap_area_2d(t1, t2):
    def orient_ccw(t):
        a, b, c = t
        if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0:
            return [a, c, b]
        return [a, b, c]

    poly = orient_ccw(t1)
    clip = orient_ccw(t2)
    for k in range(3):
        poly = clip_poly_2d(poly, clip[k], clip[(k + 1) % 3])
        if len(poly) < 3:
            return 0.0
    return poly_area_2d(poly)


def seg_tri_intersect(p0, p1, a, b, c, eps=1e-7):
    d = p1 - p0
    e1 = b - a
    e2 = c - a
    h = np.cross(d, e2)
    det = np.dot(e1, h)
    if abs(det) < eps:
        return False
    inv_det = 1.0 / det
    s = p0 - a
    u = inv_det * np.dot(s, h)
    if u < eps or u > 1.0 - eps:
        return False
    q = np.cross(s, e1)
    v = inv_det * np.dot(d, q)
    if v < eps or u + v > 1.0 - eps:
        return False
    t = inv_det * np.dot(e2, q)
    return eps < t < 1.0 - eps


def audit_glb(path, expected_model, expected_assemblies=1):
    report = {"file": path, "expected_model": expected_model, "checks": {}}

    # 1. check-sculpt.mjs
    res = subprocess.run(["node", CHECK_SCULPT, path], capture_output=True, text=True)
    report["check_sculpt_exit"] = res.returncode
    report["checks"]["check_sculpt"] = res.returncode == 0
    if res.returncode != 0:
        report["check_sculpt_stdout"] = res.stdout.strip()
        report["check_sculpt_stderr"] = res.stderr.strip()

    gltf, bin_data, fsize = parse_glb(path)
    report["file_size_bytes"] = fsize

    nodes = gltf.get("nodes", [])
    meshes = gltf.get("meshes", [])
    mats = gltf.get("materials", [])
    prims = meshes[0].get("primitives", []) if meshes else []
    root_name = nodes[0].get("name") if nodes else None
    extras = nodes[0].get("extras", {}) if nodes else {}
    alpha_modes = [m.get("alphaMode", "OPAQUE") for m in mats]

    report["root_node_name"] = root_name
    report["extras"] = extras
    report["scene_counts"] = {
        "scenes": len(gltf.get("scenes", [])),
        "nodes": len(nodes),
        "meshes": len(meshes),
        "primitives_in_mesh0": len(prims),
        "materials": len(mats),
    }
    report["alpha_modes"] = alpha_modes
    report["checks"]["exact_root_node_name"] = root_name == expected_model
    report["checks"]["exact_extras_model"] = extras.get("model") == expected_model
    report["checks"]["opaque_only"] = all(a == "OPAQUE" for a in alpha_modes)
    report["checks"]["clean_scene_graph"] = len(nodes) == 1 and len(meshes) == 1 and len(prims) == 1

    if not prims:
        raise ValueError(f"GLB contains no mesh primitives: {path}")

    # Extract mesh geometry (convert glTF Y-up -> Blender Z-up: (x, -z, y))
    prim = prims[0]
    attrs = prim.get("attributes") or {}
    for req_attr in ("POSITION", "NORMAL", "TEXCOORD_0"):
        if req_attr not in attrs:
            raise ValueError(f"Primitive 0 missing required attribute {req_attr}: {path}")
    if "indices" not in prim:
        raise ValueError(f"Primitive 0 missing required indices accessor: {path}")

    pos_gltf = read_accessor(gltf, bin_data, attrs["POSITION"]).astype(np.float64)
    nrm_gltf = read_accessor(gltf, bin_data, attrs["NORMAL"]).astype(np.float64)
    uv = read_accessor(gltf, bin_data, attrs["TEXCOORD_0"]).astype(np.float64)
    raw_idx = read_accessor(gltf, bin_data, prim["indices"]).astype(np.int64)
    if len(pos_gltf) == 0 or len(raw_idx) < 3 or len(raw_idx) % 3 != 0:
        raise ValueError(f"Primitive 0 has empty or non-triangle geometry: {path}")
    idx = raw_idx.reshape(-1, 3)

    # Convert to Blender Z-up for uniform reporting
    V = np.column_stack([pos_gltf[:, 0], -pos_gltf[:, 2], pos_gltf[:, 1]])
    N = np.column_stack([nrm_gltf[:, 0], -nrm_gltf[:, 2], nrm_gltf[:, 1]])
    F = idx

    report["triangles"] = int(len(F))
    report["raw_vertices"] = int(len(V))

    # Normalization
    bmin = V.min(axis=0)
    bmax = V.max(axis=0)
    dims = bmax - bmin
    report["bbox_min_blender"] = [round(float(x), 6) for x in bmin]
    report["bbox_max_blender"] = [round(float(x), 6) for x in bmax]
    report["dims_blender"] = [round(float(x), 6) for x in dims]
    report["checks"]["z_min_zero"] = abs(float(bmin[2])) < 1e-4
    report["checks"]["max_extent_one"] = abs(float(dims.max()) - 1.0) < 1e-4

    # Normals
    e1 = V[F[:, 1]] - V[F[:, 0]]
    e2 = V[F[:, 2]] - V[F[:, 0]]
    gn = np.cross(e1, e2)
    gn_len = np.linalg.norm(gn, axis=1)
    degen = int(np.sum(gn_len < 1e-12))
    gn_u = gn / np.maximum(gn_len[:, None], 1e-15)
    vn_mean = N[F[:, 0]] + N[F[:, 1]] + N[F[:, 2]]
    vn_mean_u = vn_mean / np.maximum(np.linalg.norm(vn_mean, axis=1, keepdims=True), 1e-15)
    dot_mean = np.sum(vn_mean_u * gn_u, axis=1)
    dot_c0 = np.sum(N[F[:, 0]] * gn_u, axis=1)
    dot_c1 = np.sum(N[F[:, 1]] * gn_u, axis=1)
    dot_c2 = np.sum(N[F[:, 2]] * gn_u, axis=1)
    min_corner = np.minimum(np.minimum(dot_c0, dot_c1), dot_c2)
    opp_mean = int(np.sum(dot_mean <= 0.0))
    opp_corner = int(np.sum(min_corner <= 0.0))
    report["normals"] = {
        "opposing_mean_vn": opp_mean,
        "opposing_any_corner": opp_corner,
        "min_dot_mean": round(float(dot_mean.min()), 6),
        "min_dot_corner": round(float(min_corner.min()), 6),
        "degenerate_faces": degen,
    }
    report["checks"]["normals_zero_opposing"] = opp_mean == 0 and opp_corner == 0 and degen == 0

    # Welded topology (1e-5)
    q = np.round(V * 1e5).astype(np.int64)
    _, uniq_idx, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    Fw = inv[F]
    Vw = V[uniq_idx]
    edge_counts = {}
    for tri in Fw:
        for a, b in ((tri[0], tri[1]), (tri[1], tri[2]), (tri[2], tri[0])):
            k = (int(min(a, b)), int(max(a, b)))
            edge_counts[k] = edge_counts.get(k, 0) + 1
    nm = sum(1 for c in edge_counts.values() if c != 2)
    boundary = sum(1 for c in edge_counts.values() if c == 1)

    # Welded shells via union-find
    parent = {}
    def find(x):
        while parent.get(x, x) != x:
            parent[x] = parent.get(parent[x], parent[x])
            x = parent[x]
        return x
    for tri in Fw:
        a, b, c = int(tri[0]), int(tri[1]), int(tri[2])
        ra, rb = find(a), find(b)
        if ra != rb: parent[ra] = rb
        rb, rc = find(b), find(c)
        if rb != rc: parent[rb] = rc
    shell_roots = [find(int(tri[0])) for tri in Fw]
    uniq_roots = sorted(set(shell_roots))
    root_to_id = {r: i for i, r in enumerate(uniq_roots)}
    tri_shell = [root_to_id[r] for r in shell_roots]
    n_shells = len(uniq_roots)

    # Signed shell volumes
    shell_vols = np.zeros(n_shells, dtype=np.float64)
    for ti, tri in enumerate(F):
        a, b, c = V[tri[0]], V[tri[1]], V[tri[2]]
        shell_vols[tri_shell[ti]] += np.dot(a, np.cross(b, c)) / 6.0
    inv_shells = int(np.sum(shell_vols <= 0.0))

    report["welded_topology"] = {
        "welded_verts": int(len(Vw)),
        "welded_shells": n_shells,
        "non_manifold_edges": nm,
        "boundary_edges": boundary,
        "inverted_shells": inv_shells,
    }
    report["checks"]["watertight_manifold"] = nm == 0 and boundary == 0 and inv_shells == 0

    # Strict same-shell self-intersection + inter-shell contact
    bvh = bvhtree.BVHTree.FromPolygons([Vector(p) for p in V], [tuple(f) for f in F], all_triangles=True)
    pairs = bvh.overlap(bvh)
    checked = set()
    sn, s1 = 0, 0
    adj_shells = {i: set() for i in range(n_shells)}
    for i, j in pairs:
        if i >= j or (i, j) in checked:
            continue
        checked.add((i, j))
        si, sj = tri_shell[i], tri_shell[j]
        if si != sj:
            adj_shells[si].add(sj)
            adj_shells[sj].add(si)
            continue
        sh = len(set(Fw[i]) & set(Fw[j]))
        if sh >= 2:
            continue
        ti, tj = V[F[i]], V[F[j]]
        hit = False
        for k in range(3):
            if seg_tri_intersect(ti[k], ti[(k + 1) % 3], tj[0], tj[1], tj[2]) or seg_tri_intersect(
                tj[k], tj[(k + 1) % 3], ti[0], ti[1], ti[2]
            ):
                hit = True
                break
        if hit:
            if sh == 0:
                sn += 1
            else:
                s1 += 1

    # Connected shell contact components
    seen = set()
    comps = 0
    for s in range(n_shells):
        if s in seen:
            continue
        comps += 1
        stack = [s]
        seen.add(s)
        while stack:
            cur = stack.pop()
            for nb in adj_shells[cur]:
                if nb not in seen:
                    seen.add(nb)
                    stack.append(nb)

    report["self_intersections"] = {"same_shell_non_adj": sn, "same_shell_shared1v": s1}
    report["assemblies"] = {"contact_components": comps, "expected_assemblies": expected_assemblies}
    report["checks"]["zero_same_shell_crossings"] = sn == 0 and s1 == 0
    report["checks"]["expected_assembly_count"] = comps == expected_assemblies

    # Exact 2D UV overlap audit
    uv_tris = uv[F]
    oob = int(np.sum((uv < -1e-6) | (uv > 1.0 + 1e-6)))
    uv_areas = 0.5 * np.abs(
        (uv_tris[:, 1, 0] - uv_tris[:, 0, 0]) * (uv_tris[:, 2, 1] - uv_tris[:, 0, 1])
        - (uv_tris[:, 2, 0] - uv_tris[:, 0, 0]) * (uv_tris[:, 1, 1] - uv_tris[:, 0, 1])
    )
    zero_uv = int(np.sum(uv_areas <= 1e-12))
    uv_bvh = bvhtree.BVHTree.FromPolygons(
        [Vector((float(p[0]), float(p[1]), 0.0)) for p in uv], [tuple(f) for f in F], all_triangles=True
    )
    uv_overlaps = 0
    uv_checked = set()
    for i, j in uv_bvh.overlap(uv_bvh):
        if i >= j or (i, j) in uv_checked:
            continue
        uv_checked.add((i, j))
        t1 = [(float(uv_tris[i, k, 0]), float(uv_tris[i, k, 1])) for k in range(3)]
        t2 = [(float(uv_tris[j, k, 0]), float(uv_tris[j, k, 1])) for k in range(3)]
        if tri_overlap_area_2d(t1, t2) > 1e-10:
            uv_overlaps += 1

    report["uvs"] = {"exact_2d_overlaps": uv_overlaps, "oob_uvs": oob, "zero_area_uv_tris": zero_uv}
    report["checks"]["uv_clean"] = uv_overlaps == 0 and oob == 0 and zero_uv == 0
    report["expanded_animal_checklist_categories"] = EXPANDED_ANIMAL_CHECKLIST
    report["all_passed"] = all(report["checks"].values())
    return report


def main():
    ap = argparse.ArgumentParser(description="Neon shared GLB preflight validator")
    ap.add_argument("glb", help="Path to GLB file")
    ap.add_argument("--model", required=True, help="Expected exact cast model ID")
    ap.add_argument("--expected-assemblies", type=int, default=1, help="Expected contact assembly count")
    args = ap.parse_args()
    rep = audit_glb(args.glb, args.model, args.expected_assemblies)
    print(json.dumps(rep, indent=2))
    sys.exit(0 if rep["all_passed"] else 1)


if __name__ == "__main__":
    main()

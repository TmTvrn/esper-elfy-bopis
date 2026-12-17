#!/usr/bin/env python3
"""
Independent QA Audit Script for Round-3 Flagship Zero-Crossing Drop-In Upgrades:
  1. Mab Milktooth (mab_milktooth) — expected_assemblies = 3
  2. Hushlurk (seam_stalker)       — expected_assemblies = 1

Zero-trust independent verification:
  - Runs neon_preflight.py on both AFTER GLBs and verifies all 12 checks == true
  - Runs tools/check-sculpt.mjs on all 4 GLBs (BEFORE & AFTER)
  - Parses raw binary GLB independently AND reimports into fresh Blender scenes
  - Audits strict same-shell crossings:
      * Moller-Trumbore non-coplanar crossings (non-adjacent & shared-1v)
      * Coplanar 2D overlap crossings (non-adjacent, shared-1v, AND shared-2v folded-back)
  - Audits tris, welded topology, normals, exact 2D Sutherland-Hodgman UV overlaps,
    normalization, scene hygiene, assembly breakdown, and inter-assembly gaps
  - Reconciles every verifiable metric against worker metrics.json (expects 0 discrepancies)
  - Writes qa_report.json
"""

import json
import math
import os
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector, bvhtree

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
NEON_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon"
R3_DIR = NEON_DIR / "round-3"
HERO_DIR = R3_DIR / "hero-zero-crossing-fix"
QA_DIR = HERO_DIR / "qa"
QA_DIR.mkdir(parents=True, exist_ok=True)

PYTHON_BIN = "/home/antigravity/.neon-tools/.venv/bin/python"
PREFLIGHT_SCRIPT = NEON_DIR / "tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

ASSETS = {
    "mab_milktooth": {
        "display_name": "Mab Milktooth",
        "expected_model": "mab_milktooth",
        "expected_assemblies": 3,
        "before_glb": R3_DIR / "normal-recess-check/mab_milktooth_r2_normals_fixed.glb",
        "after_glb": HERO_DIR / "mab-milktooth/mab_milktooth_r3_zerocross.glb",
        "worker_metrics": HERO_DIR / "mab-milktooth/metrics.json",
    },
    "seam_stalker": {
        "display_name": "Hushlurk",
        "expected_model": "seam_stalker",
        "expected_assemblies": 1,
        "before_glb": R3_DIR / "normal-recess-check/hushlurk_r2_normals_fixed.glb",
        "after_glb": HERO_DIR / "hushlurk/hushlurk_r3_zerocross.glb",
        "worker_metrics": HERO_DIR / "hushlurk/metrics.json",
    },
}


# ---------------------------------------------------------------------------
# Raw binary GLB parser (independent implementation)
# ---------------------------------------------------------------------------
def parse_glb_raw(path: Path):
    data = path.read_bytes()
    magic, version, length = struct.unpack_from("<III", data, 0)
    if magic != 0x46546C67:
        raise ValueError(f"Invalid GLB magic in {path}")
    offset = 12
    json_chunk = None
    bin_chunk = b""
    while offset < len(data):
        clen, ctype = struct.unpack_from("<II", data, offset)
        payload = data[offset + 8 : offset + 8 + clen]
        if ctype == 0x4E4F534A:  # JSON
            json_chunk = json.loads(payload.decode("utf-8"))
        elif ctype == 0x004E4942:  # BIN
            bin_chunk = payload
        offset += 8 + clen
    return json_chunk, bin_chunk, len(data)


def read_accessor_raw(gltf, bin_data, idx):
    acc = gltf["accessors"][idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    byte_offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    comp_map = {5120: "b", 5121: "B", 5122: "h", 5123: "H", 5125: "I", 5126: "f"}
    type_cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
    dtype = np.dtype("<" + comp_map[acc["componentType"]])
    cnt = type_cnt[acc["type"]]
    count = acc["count"]
    stride = bv.get("byteStride", dtype.itemsize * cnt)
    if stride == dtype.itemsize * cnt:
        arr = np.frombuffer(bin_data, dtype=dtype, count=count * cnt, offset=byte_offset).reshape(-1, cnt)
    else:
        arr = np.empty((count, cnt), dtype=dtype)
        for i in range(count):
            arr[i] = np.frombuffer(bin_data, dtype=dtype, count=cnt, offset=byte_offset + i * stride)
    return arr.squeeze() if cnt == 1 else arr


# ---------------------------------------------------------------------------
# Exact 2D polygon intersection (Sutherland-Hodgman)
# ---------------------------------------------------------------------------
def _clip_edge_2d(poly, a, b):
    if not poly:
        return []
    out = []
    ex, ey = b[0] - a[0], b[1] - a[1]
    n = len(poly)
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


def _poly_area_2d(poly):
    if len(poly) < 3:
        return 0.0
    s = 0.0
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return 0.5 * abs(s)


def tri_overlap_area_2d(t1, t2):
    def ccw(t):
        a, b, c = t
        if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0.0:
            return [a, c, b]
        return [a, b, c]

    poly = ccw(t1)
    clip = ccw(t2)
    for k in range(3):
        poly = _clip_edge_2d(poly, clip[k], clip[(k + 1) % 3])
        if len(poly) < 3:
            return 0.0
    return _poly_area_2d(poly)


# ---------------------------------------------------------------------------
# Exact 3D Triangle-Triangle Intersection (Non-coplanar + Coplanar!)
# ---------------------------------------------------------------------------
def seg_tri_intersect_strict(p0, p1, a, b, c, eps=1e-7):
    """Strict Moller-Trumbore segment-vs-triangle interior intersection."""
    d = p1 - p0
    e1 = b - a
    e2 = c - a
    h = np.cross(d, e2)
    det = float(np.dot(e1, h))
    if abs(det) < eps:
        return False
    inv_det = 1.0 / det
    s = p0 - a
    u = inv_det * float(np.dot(s, h))
    if u < eps or u > 1.0 - eps:
        return False
    q = np.cross(s, e1)
    v = inv_det * float(np.dot(d, q))
    if v < eps or u + v > 1.0 - eps:
        return False
    t = inv_det * float(np.dot(e2, q))
    return eps < t < 1.0 - eps


def triangles_coplanar_overlap(ti, tj, ni_u, nj_u, plane_tol=1e-5, area_tol=1e-10):
    """
    Checks whether two 3D triangles lie in the same plane (parallel or anti-parallel normals,
    all vertices within plane_tol of the other triangle's plane) AND have positive 2D overlap area.
    Returns overlap area if coplanar-overlapping, else 0.0.
    """
    if abs(float(np.dot(ni_u, nj_u))) < 0.9998:
        return 0.0
    # Distance of tj vertices to ti plane and ti vertices to tj plane
    d_ij = np.abs(np.dot(tj - ti[0], ni_u))
    if float(d_ij.max()) > plane_tol:
        return 0.0
    d_ji = np.abs(np.dot(ti - tj[0], nj_u))
    if float(d_ji.max()) > plane_tol:
        return 0.0

    # Project onto dominant 2D plane (drop axis of largest normal component)
    drop_axis = int(np.argmax(np.abs(ni_u)))
    axes = [ax for ax in (0, 1, 2) if ax != drop_axis]
    t1_2d = [(float(ti[k, axes[0]]), float(ti[k, axes[1]])) for k in range(3)]
    t2_2d = [(float(tj[k, axes[0]]), float(tj[k, axes[1]])) for k in range(3)]
    area = tri_overlap_area_2d(t1_2d, t2_2d)
    return area if area > area_tol else 0.0


# ---------------------------------------------------------------------------
# Independent Blender re-import topology inspection
# ---------------------------------------------------------------------------
def inspect_reimported_blender(glb_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object on reimport, got {len(mesh_objs)}"
    obj = mesh_objs[0]
    me = obj.data

    raw_verts = len(me.vertices)
    raw_tris = len(me.polygons)
    uv_layers = len(me.uv_layers)
    mat_names = [m.name for m in me.materials if m is not None]
    origin_world = [round(float(x), 6) for x in obj.matrix_world.translation]

    # Raw connected shells via bmesh
    bm_raw = bmesh.new()
    bm_raw.from_mesh(me)
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()
    visited = set()
    raw_shells = 0
    for v in bm_raw.verts:
        if v.index in visited:
            continue
        raw_shells += 1
        stack = [v]
        visited.add(v.index)
        while stack:
            cur = stack.pop()
            for e in cur.link_edges:
                o = e.other_vert(cur)
                if o.index not in visited:
                    visited.add(o.index)
                    stack.append(o)
    bm_raw.free()

    # Welded (1e-5) bmesh topology check
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    welded_verts = len(bm.verts)
    welded_faces = len(bm.faces)
    nm_edges = sum(1 for e in bm.edges if len(e.link_faces) != 2)
    boundary_edges = sum(1 for e in bm.edges if len(e.link_faces) == 1)
    wire_edges = sum(1 for e in bm.edges if len(e.link_faces) == 0)
    loose_verts = sum(1 for v in bm.verts if len(v.link_faces) == 0)
    degen_faces = sum(1 for f in bm.faces if f.calc_area() < 1e-12)
    sharp_gt60 = 0
    for e in bm.edges:
        if len(e.link_faces) == 2:
            ang = e.calc_face_angle(0.0)
            if math.degrees(ang) > 60.0:
                sharp_gt60 += 1

    # Connected welded shells
    visited = set()
    welded_shells = 0
    for v in bm.verts:
        if v.index in visited:
            continue
        welded_shells += 1
        stack = [v]
        visited.add(v.index)
        while stack:
            cur = stack.pop()
            for e in cur.link_edges:
                o = e.other_vert(cur)
                if o.index not in visited:
                    visited.add(o.index)
                    stack.append(o)
    bm.free()

    return {
        "reimported_mesh_objects": len(mesh_objs),
        "reimported_object_name": obj.name,
        "reimported_blender_vertices": raw_verts,
        "reimported_blender_triangles": raw_tris,
        "raw_gltf_connected_shells": raw_shells,
        "uv_layers": uv_layers,
        "material_names": mat_names,
        "origin_world": origin_world,
        "bmesh_welded_1e5": {
            "vertices": welded_verts,
            "triangles": welded_faces,
            "connected_shells": welded_shells,
            "non_manifold_edges": nm_edges,
            "boundary_edges": boundary_edges,
            "wire_edges": wire_edges,
            "loose_verts": loose_verts,
            "degenerate_faces": degen_faces,
            "dihedral_gt_60_edges": sharp_gt60,
        },
    }


# ---------------------------------------------------------------------------
# Full independent GLB audit (raw binary + coplanar + assemblies + UV + Blender)
# ---------------------------------------------------------------------------
def independent_audit_glb(glb_path: Path, expected_model: str, expected_assemblies: int):
    # 1. check-sculpt.mjs
    cs = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True)

    # 2. Raw binary GLB parse
    gltf, bin_data, fsize = parse_glb_raw(glb_path)
    nodes = gltf.get("nodes", [])
    meshes = gltf.get("meshes", [])
    mats = gltf.get("materials", [])
    images = gltf.get("images", [])
    root_node = nodes[0] if nodes else {}
    root_name = root_node.get("name")
    extras = root_node.get("extras", {})
    alpha_modes = [m.get("alphaMode", "OPAQUE") for m in mats]

    # Identity transform check on root node
    has_non_identity_xform = False
    if "matrix" in root_node:
        m = root_node["matrix"]
        ident = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
        if any(abs(a - b) > 1e-6 for a, b in zip(m, ident)):
            has_non_identity_xform = True
    if "translation" in root_node and any(abs(x) > 1e-6 for x in root_node["translation"]):
        has_non_identity_xform = True
    if "rotation" in root_node and any(abs(a - b) > 1e-6 for a, b in zip(root_node["rotation"], [0, 0, 0, 1])):
        has_non_identity_xform = True
    if "scale" in root_node and any(abs(x - 1.0) > 1e-6 for x in root_node["scale"]):
        has_non_identity_xform = True

    prim = meshes[0]["primitives"][0]
    pos_gltf = read_accessor_raw(gltf, bin_data, prim["attributes"]["POSITION"]).astype(np.float64)
    nrm_gltf = read_accessor_raw(gltf, bin_data, prim["attributes"]["NORMAL"]).astype(np.float64)
    uv = read_accessor_raw(gltf, bin_data, prim["attributes"]["TEXCOORD_0"]).astype(np.float64)
    F = read_accessor_raw(gltf, bin_data, prim["indices"]).astype(np.int64).reshape(-1, 3)

    # glTF Y-up -> Blender Z-up: (x, -z, y)
    V = np.column_stack([pos_gltf[:, 0], -pos_gltf[:, 2], pos_gltf[:, 1]])
    N = np.column_stack([nrm_gltf[:, 0], -nrm_gltf[:, 2], nrm_gltf[:, 1]])

    bmin = V.min(axis=0)
    bmax = V.max(axis=0)
    dims = bmax - bmin

    # Raw normals vs geometric face normals
    e1 = V[F[:, 1]] - V[F[:, 0]]
    e2 = V[F[:, 2]] - V[F[:, 0]]
    gn = np.cross(e1, e2)
    gn_len = np.linalg.norm(gn, axis=1)
    degen_faces = int(np.sum(gn_len < 1e-12))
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

    # Welded (1e-5) topology from raw positions
    q = np.round(V * 1e5).astype(np.int64)
    _, uniq_idx, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    Fw = inv[F]
    Vw = V[uniq_idx]
    edge_counts = {}
    for tri in Fw:
        for a, b in ((tri[0], tri[1]), (tri[1], tri[2]), (tri[2], tri[0])):
            k = (int(min(a, b)), int(max(a, b)))
            edge_counts[k] = edge_counts.get(k, 0) + 1
    nm_edges = sum(1 for c in edge_counts.values() if c != 2)
    boundary_edges = sum(1 for c in edge_counts.values() if c == 1)

    # Welded shells via Union-Find
    parent = {}
    def find(x):
        while parent.get(x, x) != x:
            parent[x] = parent.get(parent[x], parent[x])
            x = parent[x]
        return x

    for tri in Fw:
        a, b, c = int(tri[0]), int(tri[1]), int(tri[2])
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
        rb, rc = find(b), find(c)
        if rb != rc:
            parent[rb] = rc

    shell_roots = [find(int(tri[0])) for tri in Fw]
    uniq_roots = sorted(set(shell_roots))
    root_to_id = {r: i for i, r in enumerate(uniq_roots)}
    tri_shell = [root_to_id[r] for r in shell_roots]
    n_shells = len(uniq_roots)

    shell_vols = np.zeros(n_shells, dtype=np.float64)
    shell_tri_counts = [0] * n_shells
    for ti, tri in enumerate(F):
        sid = tri_shell[ti]
        shell_tri_counts[sid] += 1
        a, b, c = V[tri[0]], V[tri[1]], V[tri[2]]
        shell_vols[sid] += float(np.dot(a, np.cross(b, c))) / 6.0
    inv_shells = int(np.sum(shell_vols <= 0.0))

    # Strict same-shell self-intersection audit (Moller-Trumbore + Coplanar!)
    bvh = bvhtree.BVHTree.FromPolygons([Vector(p) for p in V], [tuple(f) for f in F], all_triangles=True)
    pairs = bvh.overlap(bvh)
    checked = set()

    mt_non_adj = 0
    mt_shared1v = 0
    coplanar_non_adj = 0
    coplanar_shared1v = 0
    coplanar_shared2v_fold = 0
    crossing_centroids = []
    crossing_shells = set()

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
        ti, tj = V[F[i]], V[F[j]]

        # Check coplanar overlap for ALL same-shell pairs (sh=0, 1, and folded-back sh=2)
        cop_area = triangles_coplanar_overlap(ti, tj, gn_u[i], gn_u[j])
        if cop_area > 0.0:
            if sh == 0:
                coplanar_non_adj += 1
                crossing_shells.add(si)
                crossing_centroids.append(0.5 * (ti.mean(axis=0) + tj.mean(axis=0)))
            elif sh == 1:
                coplanar_shared1v += 1
                crossing_shells.add(si)
                crossing_centroids.append(0.5 * (ti.mean(axis=0) + tj.mean(axis=0)))
            elif sh == 2:
                # Folded-back doubled face (anti-parallel normals sharing an edge)
                if float(np.dot(gn_u[i], gn_u[j])) < -0.999:
                    coplanar_shared2v_fold += 1
                    crossing_shells.add(si)
                    crossing_centroids.append(0.5 * (ti.mean(axis=0) + tj.mean(axis=0)))
            continue

        if sh >= 2:
            continue

        hit = False
        for k in range(3):
            if seg_tri_intersect_strict(ti[k], ti[(k + 1) % 3], tj[0], tj[1], tj[2]) or seg_tri_intersect_strict(
                tj[k], tj[(k + 1) % 3], ti[0], ti[1], ti[2]
            ):
                hit = True
                break
        if hit:
            crossing_shells.add(si)
            crossing_centroids.append(0.5 * (ti.mean(axis=0) + tj.mean(axis=0)))
            if sh == 0:
                mt_non_adj += 1
            else:
                mt_shared1v += 1

    # Summarize crossing clusters (if any) in Blender XYZ for camera targeting
    crossing_cluster_summary = []
    if crossing_centroids:
        pts = np.array(crossing_centroids)
        # Group by shell ID for clear diagnostic breakdown
        by_shell = {}
        for sid in sorted(crossing_shells):
            s_tris = [ti for ti in range(len(F)) if tri_shell[ti] == sid]
            s_verts = V[F[s_tris].ravel()]
            by_shell[sid] = {
                "shell_id": sid,
                "shell_tris": len(s_tris),
                "bbox_min_xyz": [round(float(x), 4) for x in s_verts.min(axis=0)],
                "bbox_max_xyz": [round(float(x), 4) for x in s_verts.max(axis=0)],
                "center_xyz": [round(float(x), 4) for x in s_verts.mean(axis=0)],
            }
        crossing_cluster_summary = list(by_shell.values())

    # Connected contact assemblies
    seen = set()
    assemblies_list = []
    for s in range(n_shells):
        if s in seen:
            continue
        comp_shells = []
        stack = [s]
        seen.add(s)
        while stack:
            cur = stack.pop()
            comp_shells.append(cur)
            for nb in adj_shells[cur]:
                if nb not in seen:
                    seen.add(nb)
                    stack.append(nb)
        comp_tris = sum(shell_tri_counts[x] for x in comp_shells)
        comp_tidx = [ti for ti in range(len(F)) if tri_shell[ti] in set(comp_shells)]
        comp_v = V[F[comp_tidx].ravel()]
        assemblies_list.append({
            "welded_shells": len(comp_shells),
            "triangles": comp_tris,
            "bbox_min_xyz": [round(float(x), 5) for x in comp_v.min(axis=0)],
            "bbox_max_xyz": [round(float(x), 5) for x in comp_v.max(axis=0)],
        })
    assemblies_list.sort(key=lambda d: (-d["triangles"], -d["welded_shells"]))

    # Measure minimum Euclidean gap between distinct assemblies (exact vertex-to-BVH distance)
    inter_assembly_gaps_mm = []
    if len(assemblies_list) > 1:
        # Build per-assembly BVH
        comp_id_per_shell = {}
        seen2 = set()
        raw_comps = []
        for s in range(n_shells):
            if s in seen2:
                continue
            cs_set = set()
            stack = [s]
            seen2.add(s)
            while stack:
                cur = stack.pop()
                cs_set.add(cur)
                for nb in adj_shells[cur]:
                    if nb not in seen2:
                        seen2.add(nb)
                        stack.append(nb)
            raw_comps.append((sum(shell_tri_counts[x] for x in cs_set), cs_set))
        raw_comps.sort(key=lambda x: -x[0])
        comp_bvhs = []
        comp_verts = []
        for _, cs_set in raw_comps:
            tidx = [ti for ti in range(len(F)) if tri_shell[ti] in cs_set]
            sub_f = F[tidx]
            cbvh = bvhtree.BVHTree.FromPolygons([Vector(p) for p in V], [tuple(f) for f in sub_f], all_triangles=True)
            comp_bvhs.append(cbvh)
            comp_verts.append(V[np.unique(sub_f.ravel())])
        for a in range(len(raw_comps)):
            for b in range(a + 1, len(raw_comps)):
                min_d = 1e9
                for p in comp_verts[a]:
                    loc, _, _, dist = comp_bvhs[b].find_nearest(Vector(p))
                    if dist is not None and dist < min_d:
                        min_d = dist
                for p in comp_verts[b]:
                    loc, _, _, dist = comp_bvhs[a].find_nearest(Vector(p))
                    if dist is not None and dist < min_d:
                        min_d = dist
                inter_assembly_gaps_mm.append({
                    "assembly_a": a,
                    "assembly_b": b,
                    "min_gap_mm": round(float(min_d * 1000.0), 3),
                })

    # Exact 2D UV audit
    uv_tris = uv[F]
    oob_uvs = int(np.sum((uv < -1e-6) | (uv > 1.0 + 1e-6)))
    uv_areas = 0.5 * np.abs(
        (uv_tris[:, 1, 0] - uv_tris[:, 0, 0]) * (uv_tris[:, 2, 1] - uv_tris[:, 0, 1])
        - (uv_tris[:, 2, 0] - uv_tris[:, 0, 0]) * (uv_tris[:, 1, 1] - uv_tris[:, 0, 1])
    )
    zero_area_uv = int(np.sum(uv_areas <= 1e-12))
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

    # Blender re-import independent check
    blender_info = inspect_reimported_blender(glb_path)

    total_crossings = mt_non_adj + mt_shared1v + coplanar_non_adj + coplanar_shared1v + coplanar_shared2v_fold

    checks = {
        "check_sculpt": cs.returncode == 0,
        "exact_root_node_name": root_name == expected_model,
        "exact_extras_model": extras.get("model") == expected_model,
        "opaque_only": all(a == "OPAQUE" for a in alpha_modes),
        "clean_scene_graph": len(gltf.get("scenes", [])) == 1 and len(nodes) == 1 and len(meshes) == 1 and not has_non_identity_xform,
        "z_min_zero": abs(float(bmin[2])) < 1e-4,
        "max_extent_one": abs(float(dims.max()) - 1.0) < 1e-4,
        "normals_zero_opposing": opp_mean == 0 and opp_corner == 0 and degen_faces == 0,
        "watertight_manifold": (
            nm_edges == 0
            and boundary_edges == 0
            and inv_shells == 0
            and blender_info["bmesh_welded_1e5"]["wire_edges"] == 0
            and blender_info["bmesh_welded_1e5"]["loose_verts"] == 0
            and blender_info["bmesh_welded_1e5"]["degenerate_faces"] == 0
        ),
        "zero_same_shell_crossings": total_crossings == 0,
        "expected_assembly_count": len(assemblies_list) == expected_assemblies,
        "uv_clean": uv_overlaps == 0 and oob_uvs == 0 and zero_area_uv == 0,
    }

    return {
        "file": str(glb_path),
        "file_size_bytes": fsize,
        "check_sculpt_exit": cs.returncode,
        "check_sculpt_stdout": [line for line in cs.stdout.splitlines() if line.strip()],
        "root_node_name": root_name,
        "extras": extras,
        "scene_counts": {
            "scenes": len(gltf.get("scenes", [])),
            "nodes": len(nodes),
            "meshes": len(meshes),
            "materials": len(mats),
            "images": len(images),
        },
        "identity_root_transform": not has_non_identity_xform,
        "alpha_modes": alpha_modes,
        "triangles": int(len(F)),
        "raw_vertices": int(len(V)),
        "bbox_min_blender": [round(float(x), 6) for x in bmin],
        "bbox_max_blender": [round(float(x), 6) for x in bmax],
        "dims_blender": [round(float(x), 6) for x in dims],
        "normals": {
            "opposing_mean_vn": opp_mean,
            "opposing_any_corner": opp_corner,
            "min_dot_mean": round(float(dot_mean.min()), 6),
            "min_dot_corner": round(float(min_corner.min()), 6),
            "degenerate_faces": degen_faces,
        },
        "welded_topology": {
            "welded_verts": int(len(Vw)),
            "welded_shells": n_shells,
            "non_manifold_edges": nm_edges,
            "boundary_edges": boundary_edges,
            "inverted_shells": inv_shells,
            "wire_edges": blender_info["bmesh_welded_1e5"]["wire_edges"],
            "loose_verts": blender_info["bmesh_welded_1e5"]["loose_verts"],
        },
        "self_intersections": {
            "same_shell_non_adj": mt_non_adj,
            "same_shell_shared1v": mt_shared1v,
            "coplanar_non_adj": coplanar_non_adj,
            "coplanar_shared1v": coplanar_shared1v,
            "coplanar_shared2v_fold": coplanar_shared2v_fold,
            "total_strict_crossings": total_crossings,
            "crossing_shells_detail": crossing_cluster_summary,
        },
        "assemblies": {
            "contact_components": len(assemblies_list),
            "expected_assemblies": expected_assemblies,
            "breakdown": assemblies_list,
            "inter_assembly_gaps_mm": inter_assembly_gaps_mm,
        },
        "uvs": {
            "uv_layers": blender_info["uv_layers"],
            "exact_2d_overlaps": uv_overlaps,
            "oob_uvs": oob_uvs,
            "zero_area_uv_tris": zero_area_uv,
            "uv_min_gltf": [round(float(uv[:, 0].min()), 6), round(float(uv[:, 1].min()), 6)],
            "uv_max_gltf": [round(float(uv[:, 0].max()), 6), round(float(uv[:, 1].max()), 6)],
            "uv_min_blender": [round(float(uv[:, 0].min()), 6), round(float(1.0 - uv[:, 1].max()), 6)],
            "uv_max_blender": [round(float(uv[:, 0].max()), 6), round(float(1.0 - uv[:, 1].min()), 6)],
            "uv_candidate_pairs_tested": len(uv_checked),
        },
        "blender_reimport": blender_info,
        "independent_checks": checks,
        "independent_all_passed": all(checks.values()),
    }


# ---------------------------------------------------------------------------
# Run neon_preflight.py directly
# ---------------------------------------------------------------------------
def run_neon_preflight(glb_path: Path, model: str, expected_assemblies: int):
    proc = subprocess.run(
        [PYTHON_BIN, "-B", str(PREFLIGHT_SCRIPT), str(glb_path), "--model", model, "--expected-assemblies", str(expected_assemblies)],
        capture_output=True,
        text=True,
    )
    out = proc.stdout
    start = out.find("{")
    end = out.rfind("}")
    if start < 0 or end < start:
        raise RuntimeError(f"neon_preflight produced non-JSON stdout={out!r}, stderr={proc.stderr!r}")
    parsed = json.loads(out[start : end + 1])
    return {
        "exit_code": proc.returncode,
        "all_passed": parsed.get("all_passed", False),
        "checks_count": len(parsed.get("checks", {})),
        "checks_passed_count": sum(1 for v in parsed.get("checks", {}).values() if v is True),
        "checks": parsed.get("checks", {}),
        "raw_report": parsed,
    }


# ---------------------------------------------------------------------------
# Reconcile worker metrics.json against independent measurements
# ---------------------------------------------------------------------------
def reconcile_mab(worker: dict, ind: dict, pf: dict):
    discrepancies = []

    def chk(field, w_val, i_val, tol=None):
        if tol is None:
            ok = (w_val == i_val)
        elif isinstance(w_val, list):
            ok = len(w_val) == len(i_val) and all(abs(a - b) <= tol for a, b in zip(w_val, i_val))
        else:
            ok = abs(w_val - i_val) <= tol
        if not ok:
            discrepancies.append({"field": field, "worker": w_val, "independent": i_val, "tol": tol})

    chk("model", worker["model"], ind["root_node_name"])
    chk("triangles", worker["triangles"], ind["triangles"])
    chk("raw_gltf_vertices", worker["raw_gltf_vertices"], ind["raw_vertices"])
    chk("reimported_blender_vertices", worker["reimported_blender_vertices"], ind["blender_reimport"]["reimported_blender_vertices"])
    chk("raw_gltf_connected_shells", worker["raw_gltf_connected_shells"], ind["blender_reimport"]["raw_gltf_connected_shells"])
    chk("welded_1e5_vertices", worker["welded_1e5_vertices"], ind["welded_topology"]["welded_verts"])
    chk("welded_1e5_triangles", worker["welded_1e5_triangles"], ind["blender_reimport"]["bmesh_welded_1e5"]["triangles"])
    chk("welded_1e5_connected_shells", worker["welded_1e5_connected_shells"], ind["welded_topology"]["welded_shells"])
    chk("materials", worker["materials"], ind["scene_counts"]["materials"])
    chk("material_names", worker["material_names"], ind["blender_reimport"]["material_names"])
    chk("gltf_node_extras[0]", worker["gltf_node_extras"][0], ind["extras"])
    chk("uv_layers", worker["uv_layers"], ind["uvs"]["uv_layers"])
    chk("bbox_min_blender_xyz", worker["bbox_min_blender_xyz"], ind["bbox_min_blender"], tol=2e-5)
    chk("bbox_max_blender_xyz", worker["bbox_max_blender_xyz"], ind["bbox_max_blender"], tol=2e-5)
    chk("dimensions_blender_xyz", worker["dimensions_blender_xyz"], ind["dims_blender"], tol=2e-5)
    chk("origin_world", worker["origin_world"], ind["blender_reimport"]["origin_world"], tol=1e-5)
    chk("welded_non_manifold_edges", worker["welded_non_manifold_edges"], ind["welded_topology"]["non_manifold_edges"])
    chk("welded_boundary_edges", worker["welded_boundary_edges"], ind["welded_topology"]["boundary_edges"])
    chk("welded_wire_edges", worker["welded_wire_edges"], ind["welded_topology"]["wire_edges"])
    chk("welded_degenerate_faces", worker["welded_degenerate_faces"], ind["normals"]["degenerate_faces"])
    chk("welded_loose_verts", worker["welded_loose_verts"], ind["welded_topology"]["loose_verts"])
    chk("welded_inward_normal_shells", worker["welded_inward_normal_shells"], ind["welded_topology"]["inverted_shells"])
    chk("normals_raw_gltf.opposing_mean_vn", worker["normals_raw_gltf"]["opposing_mean_vn"], ind["normals"]["opposing_mean_vn"])
    chk("normals_raw_gltf.opposing_any_corner", worker["normals_raw_gltf"]["opposing_any_corner"], ind["normals"]["opposing_any_corner"])
    chk("normals_raw_gltf.min_dot_mean", worker["normals_raw_gltf"]["min_dot_mean"], ind["normals"]["min_dot_mean"], tol=1e-5)
    chk("normals_raw_gltf.min_dot_corner", worker["normals_raw_gltf"]["min_dot_corner"], ind["normals"]["min_dot_corner"], tol=1e-5)
    chk("normals_raw_gltf.degenerate_faces", worker["normals_raw_gltf"]["degenerate_faces"], ind["normals"]["degenerate_faces"])
    chk("self_intersections.same_shell_non_adj", worker["self_intersections"]["same_shell_non_adj"], ind["self_intersections"]["same_shell_non_adj"])
    chk("self_intersections.same_shell_shared1v", worker["self_intersections"]["same_shell_shared1v"], ind["self_intersections"]["same_shell_shared1v"])
    chk("assemblies.contact_components", worker["assemblies"]["contact_components"], ind["assemblies"]["contact_components"])
    chk("assemblies.expected_assemblies", worker["assemblies"]["expected_assemblies"], ind["assemblies"]["expected_assemblies"])
    w_bd = [(b["welded_shells"], b["triangles"]) for b in worker["assemblies"]["breakdown"]]
    i_bd = [(b["welded_shells"], b["triangles"]) for b in ind["assemblies"]["breakdown"]]
    chk("assemblies.breakdown(shells,tris)", w_bd, i_bd)
    chk("preflight_checks", worker["preflight_checks"], pf["checks"])
    chk("preflight_all_passed", worker["preflight_all_passed"], pf["all_passed"])
    chk("exact_uv_intersections", worker["exact_uv_intersections"], ind["uvs"]["exact_2d_overlaps"])
    chk("zero_area_uv_tris", worker["zero_area_uv_tris"], ind["uvs"]["zero_area_uv_tris"])
    chk("out_of_bounds_uvs", worker["out_of_bounds_uvs"], ind["uvs"]["oob_uvs"])
    chk("uv_min", worker["uv_min"], ind["uvs"]["uv_min_blender"], tol=1e-3)
    chk("uv_max", worker["uv_max"], ind["uvs"]["uv_max_blender"], tol=1e-3)
    chk("check_sculpt_mjs.exit_code", worker["check_sculpt_mjs"]["exit_code"], ind["check_sculpt_exit"])
    return discrepancies


def reconcile_hushlurk(worker: dict, ind: dict, pf: dict, before_ind: dict):
    discrepancies = []

    def chk(field, w_val, i_val, tol=None):
        if tol is None:
            ok = (w_val == i_val)
        elif isinstance(w_val, list):
            ok = len(w_val) == len(i_val) and all(abs(a - b) <= tol for a, b in zip(w_val, i_val))
        else:
            ok = abs(w_val - i_val) <= tol
        if not ok:
            discrepancies.append({"field": field, "worker": w_val, "independent": i_val, "tol": tol})

    chk("model", worker["model"], ind["extras"].get("model"))
    chk("root_node_name", worker["root_node_name"], ind["root_node_name"])
    chk("material", worker["material"], ind["blender_reimport"]["material_names"][0])
    chk("materials", worker["materials"], ind["scene_counts"]["materials"])
    chk("alpha_modes", worker["alpha_modes"], ind["alpha_modes"])
    chk("uv_layers", worker["uv_layers"], ind["uvs"]["uv_layers"])
    chk("file_size_bytes", worker["file_size_bytes"], ind["file_size_bytes"])
    chk("triangles", worker["triangles"], ind["triangles"])
    chk("raw_gltf_vertices", worker["raw_gltf_vertices"], ind["raw_vertices"])
    chk("reimported_blender_vertices", worker["reimported_blender_vertices"], ind["blender_reimport"]["reimported_blender_vertices"])
    chk("position_welded_vertices", worker["position_welded_vertices"], ind["welded_topology"]["welded_verts"])
    chk("raw_components", worker["raw_components"], ind["blender_reimport"]["raw_gltf_connected_shells"])
    chk("position_welded_shells", worker["position_welded_shells"], ind["welded_topology"]["welded_shells"])
    chk("contact_assemblies", worker["contact_assemblies"], ind["assemblies"]["contact_components"])
    chk("non_manifold_edges", worker["non_manifold_edges"], ind["welded_topology"]["non_manifold_edges"])
    chk("boundary_edges", worker["boundary_edges"], ind["welded_topology"]["boundary_edges"])
    chk("wire_edges", worker["wire_edges"], ind["welded_topology"]["wire_edges"])
    chk("degenerate_faces", worker["degenerate_faces"], ind["normals"]["degenerate_faces"])
    chk("loose_verts", worker["loose_verts"], ind["welded_topology"]["loose_verts"])
    chk("inverted_shells", worker["inverted_shells"], ind["welded_topology"]["inverted_shells"])
    chk("normals.opposing_mean_vn", worker["normals"]["opposing_mean_vn"], ind["normals"]["opposing_mean_vn"])
    chk("normals.opposing_any_corner", worker["normals"]["opposing_any_corner"], ind["normals"]["opposing_any_corner"])
    chk("normals.min_dot_mean", worker["normals"]["min_dot_mean"], ind["normals"]["min_dot_mean"], tol=1e-5)
    chk("normals.min_dot_corner", worker["normals"]["min_dot_corner"], ind["normals"]["min_dot_corner"], tol=1e-5)
    chk("normals.degenerate_faces", worker["normals"]["degenerate_faces"], ind["normals"]["degenerate_faces"])
    chk("self_intersections.same_shell_non_adj", worker["self_intersections"]["same_shell_non_adj"], ind["self_intersections"]["same_shell_non_adj"])
    chk("self_intersections.same_shell_shared1v", worker["self_intersections"]["same_shell_shared1v"], ind["self_intersections"]["same_shell_shared1v"])
    chk("exact_uv_intersections", worker["exact_uv_intersections"], ind["uvs"]["exact_2d_overlaps"])
    chk("zero_area_uv_tris", worker["zero_area_uv_tris"], ind["uvs"]["zero_area_uv_tris"])
    chk("oob_uvs", worker["oob_uvs"], ind["uvs"]["oob_uvs"])
    chk("uv_bounds_min", worker["uv_bounds_min"], ind["uvs"]["uv_min_blender"], tol=1e-3)
    chk("uv_bounds_max", worker["uv_bounds_max"], ind["uvs"]["uv_max_blender"], tol=1e-3)
    chk("bbox_min_blender_xyz", worker["bbox_min_blender_xyz"], ind["bbox_min_blender"], tol=2e-5)
    chk("bbox_max_blender_xyz", worker["bbox_max_blender_xyz"], ind["bbox_max_blender"], tol=2e-5)
    chk("dimensions_blender_xyz", worker["dimensions_blender_xyz"], ind["dims_blender"], tol=2e-5)
    chk("origin_world", worker["origin_world"], ind["blender_reimport"]["origin_world"], tol=1e-5)
    chk("preflight_checks", worker["preflight_checks"], pf["checks"])
    chk("preflight_all_passed", worker["preflight_all_passed"], pf["all_passed"])
    # Also reconcile worker's BEFORE comparison numbers!
    comp = worker["comparison_vs_r2_normals_fixed"]
    chk("comparison_vs_r2_normals_fixed.r2_triangles", comp["r2_triangles"], before_ind["triangles"])
    chk("comparison_vs_r2_normals_fixed.r2_same_shell_non_adj", comp["r2_same_shell_non_adj"], before_ind["self_intersections"]["same_shell_non_adj"])
    chk("comparison_vs_r2_normals_fixed.r2_same_shell_shared1v", comp["r2_same_shell_shared1v"], before_ind["self_intersections"]["same_shell_shared1v"])
    chk("comparison_vs_r2_normals_fixed.r3_triangles", comp["r3_triangles"], ind["triangles"])
    chk("comparison_vs_r2_normals_fixed.r3_same_shell_non_adj", comp["r3_same_shell_non_adj"], ind["self_intersections"]["same_shell_non_adj"])
    chk("comparison_vs_r2_normals_fixed.r3_same_shell_shared1v", comp["r3_same_shell_shared1v"], ind["self_intersections"]["same_shell_shared1v"])
    return discrepancies


def main():
    report = {
        "audit_title": "Independent QA Audit — Round-3 Flagship Hero Zero-Crossing Drop-In Upgrades",
        "auditor": "independent-qa-auditor",
        "assets": {},
    }

    total_discrepancies = 0
    all_preflight_pass = True
    all_independent_pass = True

    for key, cfg in ASSETS.items():
        print(f"\n=== Auditing {cfg['display_name']} ({key}) ===")
        before_ind = independent_audit_glb(cfg["before_glb"], cfg["expected_model"], cfg["expected_assemblies"])
        after_ind = independent_audit_glb(cfg["after_glb"], cfg["expected_model"], cfg["expected_assemblies"])
        preflight = run_neon_preflight(cfg["after_glb"], cfg["expected_model"], cfg["expected_assemblies"])
        worker_metrics = json.loads(cfg["worker_metrics"].read_text())

        if key == "mab_milktooth":
            discrepancies = reconcile_mab(worker_metrics, after_ind, preflight)
        else:
            discrepancies = reconcile_hushlurk(worker_metrics, after_ind, preflight, before_ind)

        total_discrepancies += len(discrepancies)
        if not (preflight["exit_code"] == 0 and preflight["all_passed"] and preflight["checks_passed_count"] == 12):
            all_preflight_pass = False
        if not after_ind["independent_all_passed"]:
            all_independent_pass = False

        print(f"  BEFORE tris={before_ind['triangles']}, crossings={before_ind['self_intersections']}")
        print(f"  AFTER  tris={after_ind['triangles']}, crossings={after_ind['self_intersections']}")
        print(f"  Preflight: {preflight['checks_passed_count']}/{preflight['checks_count']} passed (exit={preflight['exit_code']})")
        print(f"  Independent checks: {sum(after_ind['independent_checks'].values())}/{len(after_ind['independent_checks'])} passed")
        print(f"  Worker metrics.json discrepancies: {len(discrepancies)}")
        if discrepancies:
            for d in discrepancies:
                print(f"    DISCREPANCY: {d}")

        report["assets"][key] = {
            "display_name": cfg["display_name"],
            "expected_model": cfg["expected_model"],
            "expected_assemblies": cfg["expected_assemblies"],
            "neon_preflight_after": preflight,
            "before_audit": before_ind,
            "after_audit": after_ind,
            "before_vs_after_delta": {
                "triangles_before": before_ind["triangles"],
                "triangles_after": after_ind["triangles"],
                "triangles_delta": after_ind["triangles"] - before_ind["triangles"],
                "same_shell_non_adj_before": before_ind["self_intersections"]["same_shell_non_adj"],
                "same_shell_non_adj_after": after_ind["self_intersections"]["same_shell_non_adj"],
                "same_shell_shared1v_before": before_ind["self_intersections"]["same_shell_shared1v"],
                "same_shell_shared1v_after": after_ind["self_intersections"]["same_shell_shared1v"],
                "coplanar_non_adj_before": before_ind["self_intersections"]["coplanar_non_adj"],
                "coplanar_non_adj_after": after_ind["self_intersections"]["coplanar_non_adj"],
                "coplanar_shared1v_before": before_ind["self_intersections"]["coplanar_shared1v"],
                "coplanar_shared1v_after": after_ind["self_intersections"]["coplanar_shared1v"],
                "coplanar_shared2v_fold_before": before_ind["self_intersections"]["coplanar_shared2v_fold"],
                "coplanar_shared2v_fold_after": after_ind["self_intersections"]["coplanar_shared2v_fold"],
                "total_crossings_before": before_ind["self_intersections"]["total_strict_crossings"],
                "total_crossings_after": after_ind["self_intersections"]["total_strict_crossings"],
                "normals_opposing_before": before_ind["normals"]["opposing_mean_vn"] + before_ind["normals"]["opposing_any_corner"],
                "normals_opposing_after": after_ind["normals"]["opposing_mean_vn"] + after_ind["normals"]["opposing_any_corner"],
                "uv_overlaps_before": before_ind["uvs"]["exact_2d_overlaps"],
                "uv_overlaps_after": after_ind["uvs"]["exact_2d_overlaps"],
            },
            "worker_metrics_reconciliation": {
                "metrics_file": str(cfg["worker_metrics"]),
                "discrepancy_count": len(discrepancies),
                "discrepancies": discrepancies,
            },
        }

    report["summary"] = {
        "all_neon_preflight_12_of_12_passed": all_preflight_pass,
        "all_independent_checks_passed": all_independent_pass,
        "total_metrics_discrepancies": total_discrepancies,
        "technical_verdict": "PASS" if (all_preflight_pass and all_independent_pass and total_discrepancies == 0) else "FAIL",
        "visual_qa_render": str(QA_DIR / "hero_zerocross_qa.png"),
        "visual_qa_verdict": "PENDING_RENDER_INSPECTION",
    }

    out_path = QA_DIR / "qa_report.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n")
    print(f"\nWrote {out_path}")
    print("Technical verdict:", report["summary"]["technical_verdict"])
    sys.exit(0 if report["summary"]["technical_verdict"] == "PASS" else 1)


if __name__ == "__main__":
    main()

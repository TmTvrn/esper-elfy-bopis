#!/usr/bin/env python3
"""
Neon Round-2 Independent QA Worker — Characters (Checkpoint 1)
Task 1: Independent Technical Audit -> char_qa_report.json

Verifies independently from fresh GLB re-imports in headless Blender 5.3.1:
  1. node tools/check-sculpt.mjs on mab_milktooth_r2.glb and hushlurk_r2.glb
  2. Fresh GLB mesh/topology/bounds/extras metrics vs each worker's metrics.json
  3. Independent exact 2D UV triangle-triangle intersection test (AABB spatial hash +
     exact Sutherland-Hodgman convex polygon clipping, area > 1e-10)
  4. Save Sparky source proportion checks for Mab R2 & Hushlurk R2 (vs R1)
  5. Repo & Git LFS safety checks (Round 1 unmodified, LFS filter on all R2 binaries)
"""

import io
import json
import math
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from PIL import Image

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
NEON_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon"
R2_DIR = NEON_DIR / "round-2"
QA_DIR = R2_DIR / "qa/characters"
QA_DIR.mkdir(parents=True, exist_ok=True)
REPORT_PATH = QA_DIR / "char_qa_report.json"

CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

ASSETS = {
    "mab_milktooth_r2": {
        "glb": R2_DIR / "mab-milktooth/mab_milktooth_r2.glb",
        "metrics_json": R2_DIR / "mab-milktooth/metrics.json",
        "r1_glb": NEON_DIR / "mab-milktooth/mab_milktooth_study.glb",
        "expected_model_id": "mab_milktooth",
    },
    "hushlurk_r2": {
        "glb": R2_DIR / "hushlurk/hushlurk_r2.glb",
        "metrics_json": R2_DIR / "hushlurk/metrics.json",
        "r1_glb": NEON_DIR / "hushlurk/hushlurk_study.glb",
        "expected_model_id": "seam_stalker",
    },
}


# =============================================================================
# 1. Exact 2D Triangle-Triangle Overlap (Sutherland-Hodgman Polygon Clipping)
# =============================================================================
def _tri_signed_area_2d(a, b, c):
    return 0.5 * ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))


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


def _clip_polygon_halfplane(poly, p0, p1):
    """Clip 2D convex polygon against left side of directed edge p0 -> p1."""
    if not poly:
        return []
    ex = p1[0] - p0[0]
    ey = p1[1] - p0[1]

    def inside(pt):
        return ex * (pt[1] - p0[1]) - ey * (pt[0] - p0[0]) >= -1e-14

    def intersect(a, b):
        ax, ay = a
        bx, by = b
        dx = bx - ax
        dy = by - ay
        denom = ex * dy - ey * dx
        if abs(denom) < 1e-20:
            return a
        t = ((p0[0] - ax) * ey - (p0[1] - ay) * ex) / (-denom)
        t = max(0.0, min(1.0, t))
        return (ax + t * dx, ay + t * dy)

    out = []
    prev = poly[-1]
    prev_in = inside(prev)
    for curr in poly:
        curr_in = inside(curr)
        if curr_in:
            if not prev_in:
                out.append(intersect(prev, curr))
            out.append(curr)
        elif prev_in:
            out.append(intersect(prev, curr))
        prev = curr
        prev_in = curr_in
    return out


def exact_tri_overlap_area_2d(t1, t2):
    """
    Exact area of intersection of two CCW 2D triangles t1, t2.
    Shared edges / shared vertices / collinear touches return 0.0.
    """
    poly = [t1[0], t1[1], t1[2]]
    for i in range(3):
        poly = _clip_polygon_halfplane(poly, t2[i], t2[(i + 1) % 3])
        if len(poly) < 3:
            return 0.0
    return _poly_area_2d(poly)


def run_uv_clipper_self_test():
    """Verify exact Sutherland-Hodgman clipper on canonical edge cases."""
    t_base = ((0.0, 0.0), (1.0, 0.0), (0.0, 1.0))
    # 1. Shared edge -> 0
    t_edge = ((1.0, 0.0), (1.0, 1.0), (0.0, 1.0))
    assert exact_tri_overlap_area_2d(t_base, t_edge) < 1e-12
    # 2. Shared vertex -> 0
    t_vert = ((1.0, 0.0), (2.0, 0.0), (1.0, 1.0))
    assert exact_tri_overlap_area_2d(t_base, t_vert) < 1e-12
    # 3. Identical -> 0.5
    assert abs(exact_tri_overlap_area_2d(t_base, t_base) - 0.5) < 1e-12
    # 4. Star-of-David (crossing edges, no vertex inside other tri)
    s1 = ((0.0, 0.2), (1.0, 0.2), (0.5, 1.0))
    s2 = ((0.0, 0.8), (0.5, 0.0), (1.0, 0.8))
    assert exact_tri_overlap_area_2d(s1, s2) > 0.1
    # 5. Disjoint -> 0
    t_far = ((2.0, 2.0), (3.0, 2.0), (2.0, 3.0))
    assert exact_tri_overlap_area_2d(t_base, t_far) == 0.0
    return True


def audit_uv_exact_overlaps(mesh_objs, grid_res=64, area_eps=1e-10):
    """
    Extract all UV triangles directly from imported Blender mesh objects and run
    an independent exact 2D triangle-triangle overlap test (AABB spatial hash +
    Sutherland-Hodgman polygon intersection area > 1e-10).
    """
    tris = []
    bboxes = []
    zero_area_tris = 0
    oob_uvs = 0
    uv_min = [float("inf"), float("inf")]
    uv_max = [float("-inf"), float("-inf")]

    for obj in mesh_objs:
        me = obj.data
        if not me.uv_layers:
            continue
        uv_data = me.uv_layers.active.data
        me.calc_loop_triangles()
        for lt in me.loop_triangles:
            pts = []
            for li in lt.loops:
                u, v = float(uv_data[li].uv[0]), float(uv_data[li].uv[1])
                uv_min[0] = min(uv_min[0], u)
                uv_min[1] = min(uv_min[1], v)
                uv_max[0] = max(uv_max[0], u)
                uv_max[1] = max(uv_max[1], v)
                if u < -1e-6 or u > 1.0 + 1e-6 or v < -1e-6 or v > 1.0 + 1e-6:
                    oob_uvs += 1
                pts.append((u, v))
            sa = _tri_signed_area_2d(pts[0], pts[1], pts[2])
            if abs(sa) <= 1e-12:
                zero_area_tris += 1
                continue
            if sa < 0.0:
                pts = [pts[0], pts[2], pts[1]]
            tris.append(tuple(pts))
            xs = (pts[0][0], pts[1][0], pts[2][0])
            ys = (pts[0][1], pts[1][1], pts[2][1])
            bboxes.append((min(xs), min(ys), max(xs), max(ys)))

    # Spatial hash broad-phase
    grid = {}
    for idx, (x0, y0, x1, y1) in enumerate(bboxes):
        gx0 = max(0, min(grid_res - 1, int(math.floor(x0 * grid_res))))
        gy0 = max(0, min(grid_res - 1, int(math.floor(y0 * grid_res))))
        gx1 = max(0, min(grid_res - 1, int(math.floor(x1 * grid_res))))
        gy1 = max(0, min(grid_res - 1, int(math.floor(y1 * grid_res))))
        for gx in range(gx0, gx1 + 1):
            for gy in range(gy0, gy1 + 1):
                grid.setdefault((gx, gy), []).append(idx)

    tested = set()
    intersections = []
    candidate_pairs = 0
    for cell_tris in grid.values():
        n = len(cell_tris)
        if n < 2:
            continue
        for a_i in range(n):
            i = cell_tris[a_i]
            bx0, by0, bx1, by1 = bboxes[i]
            for b_i in range(a_i + 1, n):
                j = cell_tris[b_i]
                pair = (i, j) if i < j else (j, i)
                if pair in tested:
                    continue
                tested.add(pair)
                cx0, cy0, cx1, cy1 = bboxes[j]
                if bx1 <= cx0 + 1e-10 or cx1 <= bx0 + 1e-10 or by1 <= cy0 + 1e-10 or cy1 <= by0 + 1e-10:
                    continue
                candidate_pairs += 1
                area = exact_tri_overlap_area_2d(tris[i], tris[j])
                if area > area_eps:
                    intersections.append((i, j, area))

    return {
        "total_uv_triangles": len(tris) + zero_area_tris,
        "valid_uv_triangles": len(tris),
        "zero_area_uv_tris": zero_area_tris,
        "oob_uvs": oob_uvs,
        "uv_min": [round(uv_min[0], 6), round(uv_min[1], 6)],
        "uv_max": [round(uv_max[0], 6), round(uv_max[1], 6)],
        "candidate_pairs_tested": candidate_pairs,
        "exact_uv_intersections": len(intersections),
        "sample_intersections": intersections[:10],
    }


# =============================================================================
# 2. Raw GLB JSON & Embedded Image Parser + check-sculpt.mjs
# =============================================================================
def parse_raw_glb(glb_path: Path):
    data = glb_path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", data, 0)
    assert magic == b"glTF" and version == 2 and length == len(data)
    jlen, jtype = struct.unpack_from("<I4s", data, 12)
    assert jtype == b"JSON"
    gdoc = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    blen, btype = struct.unpack_from("<I4s", data, 20 + jlen)
    assert btype == b"BIN\x00"
    bin_off = 20 + jlen + 8

    images_info = []
    basecolor_img = None
    mat0 = (gdoc.get("materials") or [{}])[0]
    bc_tex = (mat0.get("pbrMetallicRoughness") or {}).get("baseColorTexture")
    bc_img_idx = gdoc["textures"][bc_tex["index"]]["source"] if bc_tex else None

    for idx, im in enumerate(gdoc.get("images", [])):
        bv = gdoc["bufferViews"][im["bufferView"]]
        off = bin_off + bv.get("byteOffset", 0)
        raw = data[off : off + bv["byteLength"]]
        pil_im = Image.open(io.BytesIO(raw))
        images_info.append({
            "index": idx,
            "mimeType": im.get("mimeType"),
            "size": list(pil_im.size),
            "bytes": len(raw),
            "name": im.get("name"),
        })
        if idx == bc_img_idx:
            basecolor_img = pil_im.convert("RGB")

    node_extras = [
        {"name": n.get("name"), "extras": n.get("extras")}
        for n in gdoc.get("nodes", [])
    ]
    return gdoc, images_info, node_extras, basecolor_img


def run_check_sculpt(glb_path: Path):
    proc = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    return {
        "exit_code": proc.returncode,
        "stdout": [line for line in proc.stdout.splitlines() if line.strip()],
        "stderr": [line for line in proc.stderr.splitlines() if line.strip()],
        "pass": proc.returncode == 0,
    }


# =============================================================================
# 3. Fresh Blender GLB Import & Welded Topology / Shell Analysis
# =============================================================================
def import_glb_fresh(glb_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    return meshes


def build_welded_bmesh_and_shells(mesh_objs, weld_dist=1e-5):
    """Build combined world-space bmesh, record raw counts, then weld at dist=1e-5."""
    bm = bmesh.new()
    deps = bpy.context.evaluated_depsgraph_get()
    raw_verts = 0
    raw_tris = 0

    for obj in mesh_objs:
        ev = obj.evaluated_get(deps)
        me = ev.to_mesh()
        me.calc_loop_triangles()
        raw_verts += len(me.vertices)
        raw_tris += len(me.loop_triangles)
        bm_tmp = bmesh.new()
        bm_tmp.from_mesh(me)
        bmesh.ops.triangulate(bm_tmp, faces=bm_tmp.faces[:])
        bmesh.ops.transform(bm_tmp, matrix=obj.matrix_world, verts=bm_tmp.verts)
        vmap = {v.index: bm.verts.new(v.co) for v in bm_tmp.verts}
        for f in bm_tmp.faces:
            try:
                bm.faces.new([vmap[v.index] for v in f.verts])
            except ValueError:
                pass
        bm_tmp.free()
        ev.to_mesh_clear()

    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Position weld at dist=1e-5
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=weld_dist)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    welded_verts = len(bm.verts)
    welded_faces = len(bm.faces)
    non_manifold_edges = sum(1 for e in bm.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm.faces if f.calc_area() <= 1e-10)
    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0)

    # World bbox
    all_co = np.array([list(v.co) for v in bm.verts], dtype=np.float64)
    bbox_min = all_co.min(axis=0).tolist()
    bbox_max = all_co.max(axis=0).tolist()
    dims = (all_co.max(axis=0) - all_co.min(axis=0)).tolist()

    # Connected shells + signed volume + Euler characteristic
    visited = set()
    shells = []
    inverted_shells = 0
    for v in bm.verts:
        if v.index in visited:
            continue
        stack = [v]
        comp_v = []
        comp_e = set()
        comp_f = set()
        visited.add(v.index)
        while stack:
            cur = stack.pop()
            comp_v.append(cur)
            for e in cur.link_edges:
                comp_e.add(e)
                ov = e.other_vert(cur)
                if ov.index not in visited:
                    visited.add(ov.index)
                    stack.append(ov)
            for f in cur.link_faces:
                comp_f.add(f)

        # Signed volume of shell
        vol6 = 0.0
        for f in comp_f:
            vs = [fv.co for fv in f.verts]
            if len(vs) == 3:
                vol6 += vs[0].dot(vs[1].cross(vs[2]))
        vol = vol6 / 6.0
        is_closed = all(e.is_manifold for e in comp_e) and len(comp_f) > 0
        if is_closed and vol < 0.0:
            inverted_shells += 1

        pts = np.array([list(p.co) for p in comp_v], dtype=np.float64)
        smin = pts.min(axis=0)
        smax = pts.max(axis=0)
        shells.append({
            "nverts": len(comp_v),
            "nedges": len(comp_e),
            "nfaces": len(comp_f),
            "euler": len(comp_v) - len(comp_e) + len(comp_f),
            "closed": is_closed,
            "signed_volume": vol,
            "min": smin,
            "max": smax,
            "size": smax - smin,
            "center": pts.mean(axis=0),
            "pts": pts,
        })

    bm.free()

    return {
        "raw_gltf_vertices": raw_verts,
        "triangles": raw_tris,
        "position_welded_vertices": welded_verts,
        "position_welded_triangles": welded_faces,
        "position_welded_shells": len(shells),
        "non_manifold_edges": non_manifold_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "inverted_shells": inverted_shells,
        "bbox_min": [round(x, 5) for x in bbox_min],
        "bbox_max": [round(x, 5) for x in bbox_max],
        "dimensions": [round(x, 5) for x in dims],
        "z_min_is_zero": abs(bbox_min[2]) <= 1e-5,
    }, shells


# =============================================================================
# 4. Save Sparky Source Proportion Audits (Mab R2 & Hushlurk R2)
# =============================================================================
def _sample_shell_textures_by_pos_key(mesh_obj, basecolor_pil, samples_per_tri_grid=14):
    """Group mesh polygons into welded shells and return per-shell UV/texture samplers."""
    img = np.asarray(basecolor_pil, dtype=np.float32) / 255.0
    H, W, _ = img.shape
    me = mesh_obj.data
    uv_layer = me.uv_layers.active.data

    def pkey(co):
        return (round(co[0] * 1e4), round(co[1] * 1e4), round(co[2] * 1e4))

    k2p = {}
    for pi, p in enumerate(me.polygons):
        for vi in p.vertices:
            k2p.setdefault(pkey(mesh_obj.matrix_world @ me.vertices[vi].co), []).append(pi)

    visited = set()
    poly_shells = []
    for pi in range(len(me.polygons)):
        if pi in visited:
            continue
        stack = [pi]
        comp = []
        visited.add(pi)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for vi in me.polygons[cur].vertices:
                for nb in k2p[pkey(mesh_obj.matrix_world @ me.vertices[vi].co)]:
                    if nb not in visited:
                        visited.add(nb)
                        stack.append(nb)
        poly_shells.append(comp)
    return img, H, W, me, uv_layer, poly_shells


def audit_mab_proportions(mesh_objs_r2, shells_r2, basecolor_r2, r1_glb: Path):
    """Independent geometric & texture audit of Mab R2 Save Sparky proportions."""
    # 1. Right fingertip to lowest spinning molar air gap (> 5 mm)
    # Spinning molars: 6 shells with f==52 at x < -0.25, z > 0.60
    molars = [s for s in shells_r2 if s["nfaces"] == 52 and s["center"][0] < -0.20 and s["center"][2] > 0.60]
    molars.sort(key=lambda s: s["min"][2])
    lowest_molar = molars[0]

    # Hand/finger shells under the halo (x < -0.28, 0.50 < z_max < 0.615)
    hand_shells = [
        s for s in shells_r2
        if s["center"][0] < -0.28 and 0.50 < s["max"][2] < 0.615 and s["nfaces"] in (12, 24, 40, 42)
    ]
    hand_shells.sort(key=lambda s: s["max"][2], reverse=True)
    fingertip_shell = hand_shells[0]

    z_gap_m = float(lowest_molar["min"][2] - fingertip_shell["max"][2])
    # Exact 3D minimum Euclidean vertex-to-vertex distance between lowest molar and all hand/finger verts
    all_hand_pts = np.vstack([s["pts"] for s in hand_shells])
    molar_pts = lowest_molar["pts"]
    diff = molar_pts[:, None, :] - all_hand_pts[None, :, :]
    min_3d_dist_m = float(np.linalg.norm(diff, axis=-1).min())

    # 2. Eyelid rims (continuous pink torus shells) & ~18% pupil-to-eye ratio
    obj = mesh_objs_r2[0]
    img, H, W, me, uv_layer, poly_shells = _sample_shell_textures_by_pos_key(obj, basecolor_r2)

    eyelid_reports = []
    eyeball_reports = []
    for comp in poly_shells:
        if len(comp) not in (120, 160):
            continue
        pts = np.array([list(obj.matrix_world @ me.vertices[vi].co) for pi in comp for vi in me.polygons[pi].vertices])
        c = pts.mean(axis=0)
        if c[2] < 0.65:
            continue
        sz = pts.max(axis=0) - pts.min(axis=0)
        side = "screen_left_char_right" if c[0] < 0 else "screen_right_char_left"

        if len(comp) == 160:
            # Find matching welded shell for Euler check (torus -> euler == 0, closed == True)
            matched = min(
                [s for s in shells_r2 if s["nfaces"] == 160 and s["center"][2] > 0.65],
                key=lambda s: np.linalg.norm(s["center"] - c),
            )
            pink_count = 0
            total_count = 0
            for pi in comp:
                p = me.polygons[pi]
                uvs = [uv_layer[li].uv for li in p.loop_indices]
                for a in np.linspace(0.0, 1.0, 10):
                    for b in np.linspace(0.0, 1.0 - a, 10):
                        cc = 1.0 - a - b
                        u = a * uvs[0][0] + b * uvs[1][0] + cc * uvs[2][0]
                        v = a * uvs[0][1] + b * uvs[1][1] + cc * uvs[2][1]
                        px = int(np.clip(round(u * (W - 1)), 0, W - 1))
                        py = int(np.clip(round((1.0 - v) * (H - 1)), 0, H - 1))
                        rgb = img[py, px]
                        total_count += 1
                        if rgb[0] > 0.55 and (rgb[0] - rgb[1]) > 0.12:
                            pink_count += 1
            eyelid_reports.append({
                "side": side,
                "faces": len(comp),
                "closed_manifold": matched["closed"],
                "euler_characteristic": matched["euler"],
                "is_continuous_torus": matched["closed"] and matched["euler"] == 0,
                "center": [round(float(x), 5) for x in c],
                "size_xyz": [round(float(x), 5) for x in sz],
                "front_most_y": round(float(pts[:, 1].min()), 5),
                "pink_coverage_pct": round(100.0 * pink_count / max(1, total_count), 2),
            })

        elif len(comp) == 120:
            core_pts = []
            full_pts = []
            for pi in comp:
                p = me.polygons[pi]
                vs = [np.array(obj.matrix_world @ me.vertices[vi].co) for vi in p.vertices]
                uvs = [uv_layer[li].uv for li in p.loop_indices]
                for a in np.linspace(0.0, 1.0, 16):
                    for b in np.linspace(0.0, 1.0 - a, 16):
                        cc = 1.0 - a - b
                        u = a * uvs[0][0] + b * uvs[1][0] + cc * uvs[2][0]
                        v = a * uvs[0][1] + b * uvs[1][1] + cc * uvs[2][1]
                        px = int(np.clip(round(u * (W - 1)), 0, W - 1))
                        py = int(np.clip(round((1.0 - v) * (H - 1)), 0, H - 1))
                        rgb = img[py, px]
                        luma = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
                        p3 = a * vs[0] + b * vs[1] + cc * vs[2]
                        if luma < 0.18:
                            core_pts.append(p3)
                        if luma < 0.55 and (rgb.max() - rgb.min()) < 0.15:
                            full_pts.append(p3)
            eye_diam = float(0.5 * (sz[0] + sz[2]))
            core_arr = np.array(core_pts) if core_pts else np.zeros((1, 3))
            full_arr = np.array(full_pts) if full_pts else np.zeros((1, 3))
            core_d = float(0.5 * ((core_arr[:, 0].max() - core_arr[:, 0].min()) + (core_arr[:, 2].max() - core_arr[:, 2].min())))
            full_d = float(0.5 * ((full_arr[:, 0].max() - full_arr[:, 0].min()) + (full_arr[:, 2].max() - full_arr[:, 2].min())))
            eyeball_reports.append({
                "side": side,
                "center": [round(float(x), 5) for x in c],
                "front_most_y": round(float(pts[:, 1].min()), 5),
                "eyeball_diam_m": round(eye_diam, 5),
                "pupil_core_diam_m": round(core_d, 5),
                "pupil_full_diam_m": round(full_d, 5),
                "pupil_core_to_eye_ratio": round(core_d / eye_diam, 4),
                "pupil_full_to_eye_ratio": round(full_d / eye_diam, 4),
            })

    # 3. Bent right knit-sock leg & leaning pose (R2 vs R1)
    def measure_leg_and_lean(shells):
        # Leg tubes: Z span ~0.27-0.29m, center Z ~0.16-0.17, nfaces == 96
        legs = [s for s in shells if s["nfaces"] == 96 and 0.10 < s["center"][2] < 0.22 and s["size"][2] > 0.20]
        legs.sort(key=lambda s: s["center"][0])  # [0] = screen-left (char right), [1] = screen-right (char left)
        feet = [s for s in shells if s["nfaces"] == 96 and s["center"][2] < 0.05]
        feet.sort(key=lambda s: s["center"][0])
        head = max(shells, key=lambda s: s["nfaces"])

        leg_data = []
        for idx, lg in enumerate(legs):
            pts = lg["pts"]
            z_lo, z_hi = pts[:, 2].min(), pts[:, 2].max()
            # Measure horizontal center at bottom, mid (knee), and top
            bot = pts[pts[:, 2] <= z_lo + 0.03].mean(axis=0)
            mid = pts[(pts[:, 2] >= 0.45 * (z_lo + z_hi) - 0.025) & (pts[:, 2] <= 0.55 * (z_lo + z_hi) + 0.025)].mean(axis=0)
            top = pts[pts[:, 2] >= z_hi - 0.03].mean(axis=0)
            line_mid = 0.5 * (bot + top)
            knee_bend_vec = mid - line_mid
            knee_bend_mm = float(math.hypot(knee_bend_vec[0], knee_bend_vec[1]) * 1000.0)
            leg_data.append({
                "label": "char_right_leg_screen_left" if idx == 0 else "char_left_leg_screen_right",
                "center_x": round(float(lg["center"][0]), 4),
                "width_x": round(float(lg["size"][0]), 4),
                "depth_y": round(float(lg["size"][1]), 4),
                "knee_bend_offset_mm": round(knee_bend_mm, 2),
                "knee_offset_xy_mm": [round(float(knee_bend_vec[0] * 1000), 2), round(float(knee_bend_vec[1] * 1000), 2)],
            })
        feet_mid_x = float(0.5 * (feet[0]["center"][0] + feet[-1]["center"][0])) if len(feet) >= 2 else 0.0
        head_lean_x_mm = float((head["center"][0] - feet_mid_x) * 1000.0)
        return {
            "legs": leg_data,
            "feet_mid_x": round(feet_mid_x, 4),
            "head_center_x": round(float(head["center"][0]), 4),
            "head_lateral_lean_vs_feet_mm": round(head_lean_x_mm, 2),
        }

    r2_pose = measure_leg_and_lean(shells_r2)
    r1_meshes = import_glb_fresh(r1_glb)
    _, shells_r1 = build_welded_bmesh_and_shells(r1_meshes)
    r1_pose = measure_leg_and_lean(shells_r1)

    return {
        "spinning_molar_count": len(molars),
        "fingertip_to_lowest_molar_z_gap_mm": round(z_gap_m * 1000.0, 2),
        "fingertip_to_lowest_molar_3d_min_dist_mm": round(min_3d_dist_m * 1000.0, 2),
        "air_gap_gt_5mm_pass": (z_gap_m * 1000.0 > 5.0) and (min_3d_dist_m * 1000.0 > 5.0),
        "eyelid_rims": eyelid_reports,
        "eyelid_rims_100pct_continuous_pink_pass": (
            len(eyelid_reports) == 2
            and all(e["is_continuous_torus"] and e["pink_coverage_pct"] >= 99.5 for e in eyelid_reports)
        ),
        "eyeballs_and_pupils": eyeball_reports,
        "pupil_ratio_approx_18pct_pass": (
            len(eyeball_reports) == 2
            and all(0.14 <= e["pupil_full_to_eye_ratio"] <= 0.22 for e in eyeball_reports)
        ),
        "pose_r2": r2_pose,
        "pose_r1": r1_pose,
        "right_leg_bent_and_leaning_pass": (
            len(r2_pose["legs"]) == 2
            and r2_pose["legs"][0]["knee_bend_offset_mm"] > r2_pose["legs"][1]["knee_bend_offset_mm"] + 5.0
            and abs(r2_pose["head_lateral_lean_vs_feet_mm"]) > 20.0
        ),
    }


def audit_hushlurk_proportions(mesh_objs_r2, shells_r2, basecolor_r2, r1_glb: Path):
    """Independent geometric & texture audit of Hushlurk R2 Save Sparky proportions (vs R1)."""
    # 1. 17 distinct tooth shells in vertical seam
    teeth_r2 = [s for s in shells_r2 if s["nfaces"] == 12 and s["center"][2] > 0.55]
    teeth_r2.sort(key=lambda s: s["center"][2], reverse=True)
    # Check alternating Y/X stagger along seam
    tooth_centers = [[round(float(x), 4) for x in t["center"]] for t in teeth_r2]
    z_vals = [t["center"][2] for t in teeth_r2]
    z_monotonic = all(z_vals[i] > z_vals[i + 1] for i in range(len(z_vals) - 1))

    # 2. Deeper crouch & broader claws vs R1
    r1_meshes = import_glb_fresh(r1_glb)
    _, shells_r1 = build_welded_bmesh_and_shells(r1_meshes)

    def measure_hl_anatomy(shells):
        shells_by_f = sorted(shells, key=lambda s: s["nfaces"], reverse=True)
        mantle = shells_by_f[0]
        torso = shells_by_f[1]
        # Front claws: shells with center Z < 0.08
        front_claw_shells = [s for s in shells if s["center"][2] < 0.08]
        # Split into left paw (center Y < 0.05) and right paw (center Y >= 0.05)
        left_claws = [s for s in front_claw_shells if s["center"][1] < 0.05]
        right_claws = [s for s in front_claw_shells if s["center"][1] >= 0.05]

        def cluster_span(cls):
            pts = np.vstack([s["pts"] for s in cls])
            sz = pts.max(axis=0) - pts.min(axis=0)
            return {
                "shell_count": len(cls),
                "span_x_m": round(float(sz[0]), 4),
                "span_y_m": round(float(sz[1]), 4),
                "footprint_area_xy_cm2": round(float(sz[0] * sz[1] * 1e4), 2),
                "diag_xy_m": round(float(math.hypot(sz[0], sz[1])), 4),
            }

        teeth = [s for s in shells if s["nfaces"] == 12 and s["center"][2] > 0.55]
        return {
            "teeth_count": len(teeth),
            "mantle_z_min": round(float(mantle["min"][2]), 4),
            "mantle_center_z": round(float(mantle["center"][2]), 4),
            "torso_z_min": round(float(torso["min"][2]), 4),
            "torso_z_max": round(float(torso["max"][2]), 4),
            "torso_center_z": round(float(torso["center"][2]), 4),
            "front_claw_shell_count": len(front_claw_shells),
            "left_paw_claws": cluster_span(left_claws),
            "right_paw_claws": cluster_span(right_claws),
        }

    anat_r2 = measure_hl_anatomy(shells_r2)
    anat_r1 = measure_hl_anatomy(shells_r1)

    crouch_drop_torso_mm = round((anat_r1["torso_center_z"] - anat_r2["torso_center_z"]) * 1000.0, 2)
    crouch_drop_mantle_mm = round((anat_r1["mantle_z_min"] - anat_r2["mantle_z_min"]) * 1000.0, 2)
    left_paw_wider_pct = round(
        100.0 * (anat_r2["left_paw_claws"]["footprint_area_xy_cm2"] / anat_r1["left_paw_claws"]["footprint_area_xy_cm2"] - 1.0), 1
    )
    right_paw_wider_pct = round(
        100.0 * (anat_r2["right_paw_claws"]["footprint_area_xy_cm2"] / anat_r1["right_paw_claws"]["footprint_area_xy_cm2"] - 1.0), 1
    )

    # 3. Staggered pinhole eyes (re-import R2 because import_glb_fresh(r1_glb) cleared scene!)
    r2_meshes_again = import_glb_fresh(ASSETS["hushlurk_r2"]["glb"])
    obj = r2_meshes_again[0]
    img = np.asarray(basecolor_r2, dtype=np.float32) / 255.0
    H, W, _ = img.shape
    me = obj.data
    uv_layer = me.uv_layers.active.data

    ink_pts = []
    for p in me.polygons:
        vs = [np.array(obj.matrix_world @ me.vertices[vi].co) for vi in p.vertices]
        if max(v[2] for v in vs) < 0.72:
            continue
        uvs = [uv_layer[li].uv for li in p.loop_indices]
        for a in np.linspace(0.0, 1.0, 12):
            for b in np.linspace(0.0, 1.0 - a, 12):
                cc = 1.0 - a - b
                u = a * uvs[0][0] + b * uvs[1][0] + cc * uvs[2][0]
                v = a * uvs[0][1] + b * uvs[1][1] + cc * uvs[2][1]
                px = int(np.clip(round(u * (W - 1)), 0, W - 1))
                py = int(np.clip(round((1.0 - v) * (H - 1)), 0, H - 1))
                rgb = img[py, px]
                luma = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
                if luma < 0.15 and (rgb.max() - rgb.min()) < 0.04:
                    ink_pts.append(a * vs[0] + b * vs[1] + cc * vs[2])

    arr = np.array(ink_pts)
    used = np.zeros(len(arr), dtype=bool)
    eye_clusters = []
    for i in range(len(arr)):
        if used[i]:
            continue
        cl = [i]
        used[i] = True
        q = [i]
        while q:
            cur = q.pop()
            d = np.linalg.norm(arr - arr[cur], axis=1)
            nbs = np.where((~used) & (d < 0.035))[0]
            for nb in nbs:
                used[nb] = True
                cl.append(nb)
                q.append(nb)
        pts = arr[cl]
        sz = pts.max(axis=0) - pts.min(axis=0)
        # Compact pinhole socket clusters have size < 0.04 m (excludes tall 0.27 m inner throat shadow)
        if len(cl) >= 50 and sz.max() < 0.045:
            eye_clusters.append({
                "samples": len(cl),
                "center": [round(float(x), 4) for x in pts.mean(axis=0)],
                "size_xyz": [round(float(x), 4) for x in sz],
            })
    eye_clusters.sort(key=lambda e: e["center"][1])  # left-to-right across face
    stagger_dz_mm = round(abs(eye_clusters[0]["center"][2] - eye_clusters[1]["center"][2]) * 1000.0, 2) if len(eye_clusters) == 2 else 0.0

    return {
        "tooth_shell_count": len(teeth_r2),
        "teeth_z_strictly_monotonic": z_monotonic,
        "teeth_count_17_pass": len(teeth_r2) == 17 and z_monotonic,
        "tooth_centers_sample_first5": tooth_centers[:5],
        "anatomy_r2": anat_r2,
        "anatomy_r1": anat_r1,
        "crouch_drop_torso_center_mm": crouch_drop_torso_mm,
        "crouch_drop_mantle_bottom_mm": crouch_drop_mantle_mm,
        "left_paw_footprint_area_change_pct": left_paw_wider_pct,
        "right_paw_footprint_area_change_pct": right_paw_wider_pct,
        "deeper_crouch_and_broader_claws_pass": (
            crouch_drop_torso_mm > 30.0
            and anat_r2["front_claw_shell_count"] == 8
            and anat_r2["left_paw_claws"]["span_x_m"] > anat_r1["left_paw_claws"]["span_x_m"]
            and anat_r2["left_paw_claws"]["span_y_m"] > anat_r1["left_paw_claws"]["span_y_m"]
            and anat_r2["right_paw_claws"]["span_x_m"] > anat_r1["right_paw_claws"]["span_x_m"]
            and anat_r2["right_paw_claws"]["span_y_m"] > anat_r1["right_paw_claws"]["span_y_m"]
            and left_paw_wider_pct >= 15.0
            and right_paw_wider_pct >= 15.0
        ),
        "pinhole_eye_clusters": eye_clusters,
        "eye_vertical_stagger_dz_mm": stagger_dz_mm,
        "staggered_pinhole_eyes_pass": len(eye_clusters) == 2 and stagger_dz_mm >= 8.0,
    }


# =============================================================================
# 5. Reconcile Against Worker metrics.json
# =============================================================================
def reconcile_metrics(asset_key, measured, uv_audit, glb_extras, worker_metrics):
    discrepancies = []

    def cmp_val(field, m_val, w_val, tol=1e-4):
        if w_val is None:
            return
        if isinstance(m_val, (int, bool)) and isinstance(w_val, (int, bool)):
            if m_val != w_val:
                discrepancies.append({"field": field, "measured": m_val, "worker_metrics_json": w_val})
        elif isinstance(m_val, list) and isinstance(w_val, list):
            if len(m_val) != len(w_val) or any(abs(float(a) - float(b)) > tol for a, b in zip(m_val, w_val)):
                discrepancies.append({"field": field, "measured": m_val, "worker_metrics_json": w_val})
        elif isinstance(m_val, (int, float)) and isinstance(w_val, (int, float)):
            if abs(float(m_val) - float(w_val)) > tol:
                discrepancies.append({"field": field, "measured": m_val, "worker_metrics_json": w_val})
        else:
            if m_val != w_val:
                discrepancies.append({"field": field, "measured": m_val, "worker_metrics_json": w_val})

    cmp_val("triangles", measured["triangles"], worker_metrics.get("triangles"))
    cmp_val("raw_gltf_vertices", measured["raw_gltf_vertices"], worker_metrics.get("raw_gltf_vertices"))
    cmp_val(
        "position_welded_vertices",
        measured["position_welded_vertices"],
        worker_metrics.get("position_welded_vertices", worker_metrics.get("welded_1e5_vertices")),
    )
    cmp_val(
        "position_welded_shells",
        measured["position_welded_shells"],
        worker_metrics.get("position_welded_shells", worker_metrics.get("welded_1e5_connected_shells")),
    )
    cmp_val("materials", measured["materials"], worker_metrics.get("materials"))
    cmp_val(
        "non_manifold_edges",
        measured["non_manifold_edges"],
        worker_metrics.get("non_manifold_edges", worker_metrics.get("welded_non_manifold_edges")),
    )
    cmp_val(
        "boundary_edges",
        measured["boundary_edges"],
        worker_metrics.get("boundary_edges", worker_metrics.get("welded_boundary_edges")),
    )
    cmp_val(
        "wire_edges",
        measured["wire_edges"],
        worker_metrics.get("wire_edges", worker_metrics.get("welded_wire_edges")),
    )
    cmp_val(
        "degenerate_faces",
        measured["degenerate_faces"],
        worker_metrics.get("degenerate_faces", worker_metrics.get("welded_degenerate_faces")),
    )
    cmp_val(
        "loose_verts",
        measured["loose_verts"],
        worker_metrics.get("loose_verts", worker_metrics.get("welded_loose_verts")),
    )
    cmp_val(
        "inverted_shells",
        measured["inverted_shells"],
        worker_metrics.get("inverted_shells", worker_metrics.get("welded_inward_normal_shells")),
    )
    cmp_val("bbox_min", measured["bbox_min"], worker_metrics.get("bbox_min_blender_xyz"), tol=2e-4)
    cmp_val("bbox_max", measured["bbox_max"], worker_metrics.get("bbox_max_blender_xyz"), tol=2e-4)
    cmp_val("dimensions", measured["dimensions"], worker_metrics.get("dimensions_blender_xyz"), tol=2e-4)
    cmp_val("origin", measured["origin"], worker_metrics.get("origin_world"), tol=1e-5)
    cmp_val("exact_uv_intersections", uv_audit["exact_uv_intersections"], worker_metrics.get("exact_uv_intersections"))
    cmp_val("zero_area_uv_tris", uv_audit["zero_area_uv_tris"], worker_metrics.get("zero_area_uv_tris"))
    cmp_val(
        "oob_uvs",
        uv_audit["oob_uvs"],
        worker_metrics.get("oob_uvs", worker_metrics.get("out_of_bounds_uvs")),
    )
    cmp_val(
        "uv_min",
        uv_audit["uv_min"],
        worker_metrics.get("uv_min", worker_metrics.get("uv_bounds_min")),
        tol=2e-3,
    )
    cmp_val(
        "uv_max",
        uv_audit["uv_max"],
        worker_metrics.get("uv_max", worker_metrics.get("uv_bounds_max")),
        tol=2e-3,
    )
    return discrepancies


# =============================================================================
# 6. Repo & Git LFS Safety Check
# =============================================================================
def audit_repo_and_lfs():
    r1_paths = [
        "art-source/shelf-atlas/display-lab/studies/neon/mab-milktooth",
        "art-source/shelf-atlas/display-lab/studies/neon/hushlurk",
        "art-source/shelf-atlas/display-lab/scenery/loop.glb",
    ]
    diff_proc = subprocess.run(
        ["git", "diff", "--name-only", "1359258", "--", *r1_paths],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    diff_files = [l.strip() for l in diff_proc.stdout.splitlines() if l.strip()]

    status_proc = subprocess.run(
        ["git", "status", "--porcelain", "--", *r1_paths],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    status_files = [l.strip() for l in status_proc.stdout.splitlines() if l.strip()]

    # Check LFS filter attribute on all .glb, .blend, .png under round-2/{mab-milktooth,hushlurk}/
    binary_files = []
    for sub in ("mab-milktooth", "hushlurk"):
        d = R2_DIR / sub
        for ext in ("*.glb", "*.blend", "*.png"):
            for p in sorted(d.rglob(ext)):
                binary_files.append(str(p.relative_to(REPO_ROOT)))

    lfs_results = {}
    non_lfs = []
    if binary_files:
        attr_proc = subprocess.run(
            ["git", "check-attr", "filter", "--", *binary_files],
            cwd=str(REPO_ROOT),
            capture_output=True,
            text=True,
            check=True,
        )
        for line in attr_proc.stdout.splitlines():
            if ": filter: " in line:
                fp, val = line.split(": filter: ", 1)
                val = val.strip()
                lfs_results[fp] = val
                if val != "lfs":
                    non_lfs.append(fp)

    return {
        "round1_git_diff_vs_1359258": diff_files,
        "round1_git_status_porcelain": status_files,
        "round1_unmodified_pass": len(diff_files) == 0 and len(status_files) == 0,
        "round2_binary_count": len(binary_files),
        "round2_lfs_attributes": lfs_results,
        "round2_non_lfs_files": non_lfs,
        "round2_all_lfs_pass": len(binary_files) > 0 and len(non_lfs) == 0,
    }


def main():
    assert run_uv_clipper_self_test(), "UV clipper self-test failed!"
    report = {
        "qa_suite": "Neon Round-2 Independent QA — Characters (Checkpoint 1)",
        "uv_clipper_self_test_pass": True,
        "assets": {},
    }

    overall_pass = True

    for key, cfg in ASSETS.items():
        glb_path = cfg["glb"]
        print(f"\n=== Auditing {key}: {glb_path.relative_to(REPO_ROOT)} ===")

        # 1. check-sculpt.mjs
        cs = run_check_sculpt(glb_path)
        print(f"  check-sculpt.mjs exit={cs['exit_code']}")

        # 2. Raw GLB parse
        gdoc, images_info, node_extras, basecolor_pil = parse_raw_glb(glb_path)

        # 3. Fresh Blender GLB re-import
        meshes = import_glb_fresh(glb_path)
        topo, shells = build_welded_bmesh_and_shells(meshes, weld_dist=1e-5)

        mat_names = sorted({m.name for o in meshes for m in o.data.materials if m})
        origins = [[round(float(x), 6) for x in o.location] for o in meshes]
        bl_extras = [{k: v for k, v in o.items() if k != "_RNA_UI"} for o in meshes]

        measured = {
            **topo,
            "materials": len(mat_names),
            "material_names": mat_names,
            "embedded_images_count": len(images_info),
            "embedded_images": images_info,
            "origin": origins[0] if len(origins) == 1 else origins,
            "gltf_node_extras_raw": node_extras,
            "blender_imported_extras": bl_extras,
        }

        has_model_id = any(
            isinstance(n.get("extras"), dict) and n["extras"].get("model") == cfg["expected_model_id"]
            for n in node_extras
        )
        measured["model_id_present_and_matches"] = has_model_id
        measured["expected_model_id"] = cfg["expected_model_id"]

        # 4. Independent Exact 2D UV Triangle-Triangle Overlap Audit
        uv_audit = audit_uv_exact_overlaps(meshes, grid_res=64, area_eps=1e-10)
        print(
            f"  UV exact audit: tris={uv_audit['total_uv_triangles']}, "
            f"candidates={uv_audit['candidate_pairs_tested']}, "
            f"exact_intersections={uv_audit['exact_uv_intersections']}, "
            f"zero_area={uv_audit['zero_area_uv_tris']}, oob={uv_audit['oob_uvs']}"
        )

        # 5. Reconcile against worker metrics.json
        worker_metrics = json.loads(cfg["metrics_json"].read_text(encoding="utf-8"))
        discrepancies = reconcile_metrics(key, measured, uv_audit, node_extras, worker_metrics)
        print(f"  metrics.json discrepancies: {len(discrepancies)}")
        for d in discrepancies:
            print(f"    DISCREPANCY: {d}")

        # 6. Save Sparky proportions
        if key == "mab_milktooth_r2":
            proportions = audit_mab_proportions(meshes, shells, basecolor_pil, cfg["r1_glb"])
        else:
            proportions = audit_hushlurk_proportions(meshes, shells, basecolor_pil, cfg["r1_glb"])

        # Determine per-asset pass
        topo_pass = (
            cs["pass"]
            and measured["non_manifold_edges"] == 0
            and measured["boundary_edges"] == 0
            and measured["wire_edges"] == 0
            and measured["degenerate_faces"] == 0
            and measured["loose_verts"] == 0
            and measured["inverted_shells"] == 0
            and measured["z_min_is_zero"]
            and has_model_id
            and uv_audit["exact_uv_intersections"] == 0
            and uv_audit["zero_area_uv_tris"] == 0
            and uv_audit["oob_uvs"] == 0
        )
        prop_pass = all(v for k, v in proportions.items() if k.endswith("_pass"))
        asset_pass = topo_pass and prop_pass and len(discrepancies) == 0
        if not asset_pass:
            overall_pass = False

        report["assets"][key] = {
            "status": "PASS" if asset_pass else "FAIL",
            "check_sculpt_mjs": cs,
            "independent_measurements": measured,
            "independent_uv_audit": uv_audit,
            "worker_metrics_discrepancies": discrepancies,
            "save_sparky_proportion_checks": proportions,
            "gates": {
                "topology_and_gltf_pass": topo_pass,
                "proportions_pass": prop_pass,
                "metrics_json_match_pass": len(discrepancies) == 0,
            },
        }

    # 7. Repo & LFS Safety Check
    repo_lfs = audit_repo_and_lfs()
    report["repo_and_lfs_safety"] = repo_lfs
    if not (repo_lfs["round1_unmodified_pass"] and repo_lfs["round2_all_lfs_pass"]):
        overall_pass = False

    report["overall_technical_verdict"] = "PASS" if overall_pass else "FAIL"
    REPORT_PATH.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"\n=== Wrote {REPORT_PATH.relative_to(REPO_ROOT)} | Verdict: {report['overall_technical_verdict']} ===")
    sys.exit(0 if overall_pass else 1)


if __name__ == "__main__":
    main()

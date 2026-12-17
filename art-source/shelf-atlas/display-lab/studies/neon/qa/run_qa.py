#!/usr/bin/env python3
"""
Neon Independent QA Technical Audit Script
Verifies all 5 production GLBs, original loop.glb baselines, Jawbox Theater animation
and walkway clearance sweep, Sign Study XML/resolution/WCAG/prompt integrity, and
Git/LFS repository cleanliness.

Outputs: art-source/shelf-atlas/display-lab/studies/neon/qa/qa_report.json
"""

import json
import math
import os
import re
import struct
import subprocess
import sys
import xml.etree.ElementTree as ET
from collections import deque
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
NEON_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon"
QA_DIR = NEON_DIR / "qa"
QA_DIR.mkdir(parents=True, exist_ok=True)

BASE_COMMIT = "7cace75905960da86f3cfb81f85f696b8e7e7312"

PRODUCTION_GLBS = {
    "mab_milktooth_study": NEON_DIR / "mab-milktooth/mab_milktooth_study.glb",
    "hushlurk_study": NEON_DIR / "hushlurk/hushlurk_study.glb",
    "jawbox_theater": NEON_DIR / "jawbox-theater/jawbox_theater.glb",
    "jawbox_theater_closed": NEON_DIR / "jawbox-theater/jawbox_theater_closed.glb",
    "jawbox_theater_open": NEON_DIR / "jawbox-theater/jawbox_theater_open.glb",
}

ORIGINAL_BLENDS = {
    "mab_milktooth": Path("/tmp/mab_milktooth_original.blend"),
    "seam_stalker": Path("/tmp/seam_stalker_original.blend"),
}


def run_cmd(cmd, cwd=REPO_ROOT):
    proc = subprocess.run(
        cmd,
        cwd=str(cwd),
        capture_output=True,
        text=True,
    )
    return {
        "cmd": " ".join(str(c) for c in cmd),
        "returncode": proc.returncode,
        "stdout": proc.stdout,
        "stderr": proc.stderr,
    }


def reset_blender():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def parse_glb_header_metadata(glb_path: Path):
    """Parse raw glTF 2.0 JSON chunk for embedded images, materials, animations, buffer stats."""
    data = glb_path.read_bytes()
    magic, version, total_len = struct.unpack_from("<4sII", data, 0)
    assert magic == b"glTF" and version == 2, f"Not valid GLB2: {glb_path}"
    json_len, json_type = struct.unpack_from("<I4s", data, 12)
    assert json_type == b"JSON"
    doc = json.loads(data[20 : 20 + json_len].decode("utf-8"))
    bin_offset = 20 + json_len
    bin_len, bin_type = struct.unpack_from("<I4s", data, bin_offset)
    bin_data = data[bin_offset + 8 : bin_offset + 8 + bin_len]

    images_info = []
    for idx, img in enumerate(doc.get("images", [])):
        bv_idx = img.get("bufferView")
        mime = img.get("mimeType", "unknown")
        name = img.get("name", f"image_{idx}")
        w, h, nbytes = None, None, 0
        if bv_idx is not None:
            bv = doc["bufferViews"][bv_idx]
            off = bv.get("byteOffset", 0)
            blen = bv["byteLength"]
            nbytes = blen
            raw = bin_data[off : off + blen]
            if mime == "image/png" and raw[:8] == b"\x89PNG\r\n\x1a\n":
                w, h = struct.unpack_from(">II", raw, 16)
            elif mime == "image/jpeg":
                from io import BytesIO
                with Image.open(BytesIO(raw)) as im:
                    w, h = im.size
        images_info.append({
            "index": idx,
            "name": name,
            "mimeType": mime,
            "width": w,
            "height": h,
            "bytes": nbytes,
        })

    anims = []
    for a in doc.get("animations", []):
        anims.append({
            "name": a.get("name", ""),
            "channels": len(a.get("channels", [])),
            "samplers": len(a.get("samplers", [])),
        })

    return {
        "file_size_bytes": len(data),
        "file_size_mb": round(len(data) / (1024 * 1024), 3),
        "meshes_count": len(doc.get("meshes", [])),
        "nodes_count": len(doc.get("nodes", [])),
        "materials_count": len(doc.get("materials", [])),
        "material_names": [m.get("name", f"mat_{i}") for i, m in enumerate(doc.get("materials", []))],
        "images_count": len(images_info),
        "images": images_info,
        "animations": anims,
    }


def rasterize_uv_overlap_per_material(mesh_objs, grid_res=512):
    """
    Rasterize all UV0 triangles onto a grid_res x grid_res integer counter per material
    using strict interior half-open edge tests to avoid false double-counting on shared edges.
    Returns per-material overlap statistics.
    """
    # Group triangles by material name
    mat_tris = {}
    out_of_bounds_uvs = 0
    zero_area_uv_tris = 0
    total_uv_tris = 0
    uv_min = [float("inf"), float("inf")]
    uv_max = [float("-inf"), float("-inf")]
    missing_uv_objects = []

    zero_area_by_object = {}
    depsgraph = bpy.context.evaluated_depsgraph_get()

    for obj in mesh_objs:
        eval_obj = obj.evaluated_get(depsgraph)
        me = eval_obj.to_mesh()
        try:
            me.calc_loop_triangles()
            if not me.uv_layers:
                missing_uv_objects.append(obj.name)
                continue
            uv_layer = me.uv_layers.active.data
            mats = me.materials

            for uv_loop in uv_layer:
                u, v = uv_loop.uv.x, uv_loop.uv.y
                if u < uv_min[0]:
                    uv_min[0] = u
                if v < uv_min[1]:
                    uv_min[1] = v
                if u > uv_max[0]:
                    uv_max[0] = u
                if v > uv_max[1]:
                    uv_max[1] = v
                if u < -1e-5 or u > 1.0 + 1e-5 or v < -1e-5 or v > 1.0 + 1e-5:
                    out_of_bounds_uvs += 1

            obj_zero = 0
            for tri in me.loop_triangles:
                total_uv_tris += 1
                li0, li1, li2 = tri.loops
                u0, v0 = uv_layer[li0].uv.x, uv_layer[li0].uv.y
                u1, v1 = uv_layer[li1].uv.x, uv_layer[li1].uv.y
                u2, v2 = uv_layer[li2].uv.x, uv_layer[li2].uv.y
                area2 = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0)
                if abs(area2) * 0.5 < 1e-10:
                    zero_area_uv_tris += 1
                    obj_zero += 1
                    continue
                mat_idx = tri.material_index
                mat_name = mats[mat_idx].name if (mats and mat_idx < len(mats) and mats[mat_idx]) else "_default"
                mat_tris.setdefault(mat_name, []).append((u0, v0, u1, v1, u2, v2))
            if obj_zero > 0:
                zero_area_by_object[obj.name] = obj_zero
        finally:
            eval_obj.to_mesh_clear()

    per_material = {}
    for mat_name, tris in mat_tris.items():
        diff = np.zeros((grid_res, grid_res + 1), dtype=np.int32)
        for (u0, v0, u1, v1, u2, v2) in tris:
            x0, y0 = u0 * grid_res, v0 * grid_res
            x1, y1 = u1 * grid_res, v1 * grid_res
            x2, y2 = u2 * grid_res, v2 * grid_res
            # Ensure CCW winding for consistent edge function signs
            det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if det < 0:
                x1, y1, x2, y2 = x2, y2, x1, y1
                det = -det
            if det < 1e-9 or not math.isfinite(det):
                continue

            min_x = max(0, int(math.floor(min(x0, x1, x2))))
            max_x = min(grid_res - 1, int(math.ceil(max(x0, x1, x2))))
            min_y = max(0, int(math.floor(min(y0, y1, y2))))
            max_y = min(grid_res - 1, int(math.ceil(max(y0, y1, y2))))
            if min_x > max_x or min_y > max_y:
                continue

            ys = np.arange(min_y, max_y + 1, dtype=np.float64) + 0.5
            x_lo = np.full(ys.shape, float(min_x), dtype=np.float64)
            x_hi = np.full(ys.shape, float(max_x), dtype=np.float64)
            valid = np.ones(ys.shape, dtype=bool)
            eps = 1e-12

            # Exact half-plane scanline clipping for CCW edges with top-left tie-breaker
            for (xa, ya, xb, yb) in ((x0, y0, x1, y1), (x1, y1, x2, y2), (x2, y2, x0, y0)):
                dx = xb - xa
                dy = yb - ya
                is_tl = (yb < ya) or (yb == ya and xb < xa)
                if abs(dy) < 1e-12:
                    val = dx * (ys - ya)
                    valid &= (val >= 0.0) if is_tl else (val > 0.0)
                else:
                    xbnd = xa + (dx / dy) * (ys - ya) - 0.5
                    if dy > 0.0:
                        lim = np.floor(xbnd) if is_tl else np.ceil(xbnd - 1.0 - eps)
                        x_hi = np.minimum(x_hi, lim)
                    else:
                        lim = np.ceil(xbnd) if is_tl else np.floor(xbnd + 1.0 + eps)
                        x_lo = np.maximum(x_lo, lim)

            lo_i = np.clip(x_lo.astype(np.int32), 0, grid_res - 1)
            hi_i = np.clip(x_hi.astype(np.int32), -1, grid_res - 1)
            row_ok = valid & (lo_i <= hi_i) & (x_hi >= 0.0) & (x_lo <= grid_res - 1)
            idx_rows = np.nonzero(row_ok)[0]
            if idx_rows.size:
                rows = min_y + idx_rows
                diff[rows, lo_i[idx_rows]] += 1
                diff[rows, hi_i[idx_rows] + 1] -= 1

        grid = np.cumsum(diff[:, :grid_res], axis=1)
        covered = int((grid > 0).sum())
        overlapped = int((grid > 1).sum())
        max_depth = int(grid.max()) if covered > 0 else 0
        total_texels = grid_res * grid_res
        per_material[mat_name] = {
            "uv_tris": len(tris),
            "covered_texels_512": covered,
            "overlapped_texels_512": overlapped,
            "uv_utilization_pct": round(100.0 * covered / total_texels, 2),
            "uv_overlap_pct_of_covered": round(100.0 * overlapped / covered, 3) if covered > 0 else 0.0,
            "uv_overlap_pct_of_atlas": round(100.0 * overlapped / total_texels, 3),
            "max_stack_depth": max_depth,
        }

    return {
        "missing_uv_objects": missing_uv_objects,
        "uv_min": [round(uv_min[0], 5), round(uv_min[1], 5)] if uv_min[0] != float("inf") else None,
        "uv_max": [round(uv_max[0], 5), round(uv_max[1], 5)] if uv_max[0] != float("-inf") else None,
        "out_of_bounds_uv_loops": out_of_bounds_uvs,
        "total_uv_tris": total_uv_tris,
        "zero_area_uv_tris": zero_area_uv_tris,
        "zero_area_uv_by_object": zero_area_by_object,
        "per_material_512": per_material,
    }


def analyze_mesh_topology_and_shells(mesh_objs, check_shell_clearance=True, weld_gltf_seams=True):
    """
    Analyze topology health across all mesh objects in world space.
    Because glTF 2.0 splits vertices along UV seams and sharp normals, we report BOTH:
    - raw_gltf_verts / raw_gltf_seam_split_edges (before welding)
    - geometric topology after welding coincident vertices at dist=1e-5 m (true watertightness,
      non-manifold edges, boundary edges, connected shells, signed volume of closed shells,
      and inter-shell floating gap check).
    """
    depsgraph = bpy.context.evaluated_depsgraph_get()

    total_tris = 0
    total_polys = 0
    raw_verts = 0
    welded_verts = 0
    raw_boundary_edges = 0
    non_manifold_edges = 0
    boundary_edges = 0
    wire_edges = 0
    degenerate_faces = 0
    loose_verts = 0
    total_shells = 0
    closed_shells = 0
    open_shells = 0
    inverted_closed_shells = 0
    non_watertight_objects = {}

    world_min = Vector((float("inf"), float("inf"), float("inf")))
    world_max = Vector((float("-inf"), float("-inf"), float("-inf")))

    shells_data = []  # for inter-shell clearance check

    for obj in mesh_objs:
        eval_obj = obj.evaluated_get(depsgraph)
        me = eval_obj.to_mesh()
        try:
            me.calc_loop_triangles()
            total_tris += len(me.loop_triangles)
            total_polys += len(me.polygons)
            raw_verts += len(me.vertices)

            bm = bmesh.new()
            bm.from_mesh(me)
            bmesh.ops.transform(bm, matrix=obj.matrix_world, verts=bm.verts)
            bm.edges.ensure_lookup_table()
            raw_boundary_edges += sum(1 for e in bm.edges if e.is_boundary)

            if weld_gltf_seams:
                bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)

            bm.verts.ensure_lookup_table()
            bm.edges.ensure_lookup_table()
            bm.faces.ensure_lookup_table()
            welded_verts += len(bm.verts)

            for v in bm.verts:
                co = v.co
                for i in range(3):
                    if co[i] < world_min[i]:
                        world_min[i] = co[i]
                    if co[i] > world_max[i]:
                        world_max[i] = co[i]
                if len(v.link_edges) == 0:
                    loose_verts += 1

            obj_nm = 0
            obj_b = 0
            for e in bm.edges:
                if not e.is_manifold:
                    non_manifold_edges += 1
                    obj_nm += 1
                if e.is_boundary:
                    boundary_edges += 1
                    obj_b += 1
                if e.is_wire:
                    wire_edges += 1
            if obj_nm > 0 or obj_b > 0:
                non_watertight_objects[obj.name] = {"non_manifold": obj_nm, "boundary": obj_b}

            for f in bm.faces:
                if f.calc_area() < 1e-9:
                    degenerate_faces += 1

            # Connected components by vertex-edge adjacency
            visited = set()
            for start_v in bm.verts:
                if start_v.index in visited:
                    continue
                comp_verts = []
                q = deque([start_v])
                visited.add(start_v.index)
                while q:
                    cur = q.popleft()
                    comp_verts.append(cur)
                    for e in cur.link_edges:
                        other = e.other_vert(cur)
                        if other.index not in visited:
                            visited.add(other.index)
                            q.append(other)

                comp_faces = set()
                comp_edges = set()
                for v in comp_verts:
                    for f in v.link_faces:
                        comp_faces.add(f)
                    for e in v.link_edges:
                        comp_edges.add(e)

                has_boundary = any(e.is_boundary or not e.is_manifold for e in comp_edges)
                total_shells += 1

                # Signed volume over triangulated faces of this shell
                signed_vol = 0.0
                shell_tris = []
                smin = Vector((float("inf"), float("inf"), float("inf")))
                smax = Vector((float("-inf"), float("-inf"), float("-inf")))
                for v in comp_verts:
                    for i in range(3):
                        if v.co[i] < smin[i]:
                            smin[i] = v.co[i]
                        if v.co[i] > smax[i]:
                            smax[i] = v.co[i]

                for f in comp_faces:
                    fvs = [v.co for v in f.verts]
                    v0 = fvs[0]
                    for k in range(1, len(fvs) - 1):
                        v1, v2 = fvs[k], fvs[k + 1]
                        signed_vol += v0.dot(v1.cross(v2)) / 6.0
                        if check_shell_clearance:
                            shell_tris.append((v0.copy(), v1.copy(), v2.copy()))

                if not has_boundary and len(comp_faces) >= 4:
                    closed_shells += 1
                    if signed_vol < -1e-10:
                        inverted_closed_shells += 1
                else:
                    open_shells += 1

                if check_shell_clearance and len(comp_faces) > 0:
                    shells_data.append({
                        "object": obj.name,
                        "verts": len(comp_verts),
                        "faces": len(comp_faces),
                        "closed": not has_boundary,
                        "signed_volume": signed_vol,
                        "min": smin,
                        "max": smax,
                        "center": (smin + smax) * 0.5,
                        "tris": shell_tris,
                    })

            bm.free()
        finally:
            eval_obj.to_mesh_clear()

    # Inter-shell clearance & floating shell detection
    floating_shells = []
    overlapping_shell_pairs = 0
    if check_shell_clearance and len(shells_data) > 1:
        # Build BVHTree for each shell
        bvhs = []
        for sd in shells_data:
            # Build simple flat vertex/poly list for BVHTree
            v_list = []
            p_list = []
            for i, (a, b, c) in enumerate(sd["tris"]):
                base = i * 3
                v_list.extend([a, b, c])
                p_list.append((base, base + 1, base + 2))
            bvhs.append(BVHTree.FromPolygons(v_list, p_list))

        n_shells = len(shells_data)
        # Count BVH overlaps (seated/touching parts)
        shell_touches = [False] * n_shells
        for i in range(n_shells):
            si = shells_data[i]
            for j in range(i + 1, n_shells):
                sj = shells_data[j]
                # Quick AABB overlap check with 2mm tolerance
                tol = 0.002
                if (
                    si["max"].x + tol >= sj["min"].x and sj["max"].x + tol >= si["min"].x
                    and si["max"].y + tol >= sj["min"].y and sj["max"].y + tol >= si["min"].y
                    and si["max"].z + tol >= sj["min"].z and sj["max"].z + tol >= si["min"].z
                ):
                    if bvhs[i].overlap(bvhs[j]):
                        overlapping_shell_pairs += 1
                        shell_touches[i] = True
                        shell_touches[j] = True

        # For any shell that doesn't directly intersect another shell, compute exact min distance
        for i in range(n_shells):
            if shell_touches[i]:
                continue
            si = shells_data[i]
            # Sample vertices of shell i against all other BVHs
            sample_pts = []
            step = max(1, len(si["tris"]) // 60)
            for idx in range(0, len(si["tris"]), step):
                sample_pts.extend(si["tris"][idx])
            min_dist = float("inf")
            nearest_obj = None
            for j in range(n_shells):
                if i == j:
                    continue
                bvh_j = bvhs[j]
                for pt in sample_pts:
                    loc, norm, face_idx, dist = bvh_j.find_nearest(pt)
                    if dist is not None and dist < min_dist:
                        min_dist = dist
                        nearest_obj = shells_data[j]["object"]
            if min_dist > 0.003:  # > 3mm gap => genuinely floating / disconnected
                floating_shells.append({
                    "object": si["object"],
                    "faces": si["faces"],
                    "center_xyz": [round(c, 4) for c in si["center"]],
                    "bbox_size_xyz": [round(si["max"][k] - si["min"][k], 4) for k in range(3)],
                    "min_gap_m": round(min_dist, 4),
                    "nearest_object": nearest_obj,
                })

    dims = [world_max[i] - world_min[i] for i in range(3)]
    return {
        "mesh_objects": len(mesh_objs),
        "triangles": total_tris,
        "polygons": total_polys,
        "vertices_raw_gltf": raw_verts,
        "vertices_welded": welded_verts,
        "raw_gltf_seam_split_edges": raw_boundary_edges,
        "non_manifold_edges": non_manifold_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "non_watertight_objects": non_watertight_objects,
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "connected_shells": total_shells,
        "closed_shells": closed_shells,
        "open_shells": open_shells,
        "inverted_closed_shells": inverted_closed_shells,
        "bbox_min_blender_xyz": [round(world_min[i], 5) for i in range(3)],
        "bbox_max_blender_xyz": [round(world_max[i], 5) for i in range(3)],
        "dimensions_blender_xyz": [round(dims[i], 5) for i in range(3)],
        "gltf_bbox_min_xyz": [round(world_min[0], 5), round(world_min[2], 5), round(-world_max[1], 5)],
        "gltf_bbox_max_xyz": [round(world_max[0], 5), round(world_max[2], 5), round(-world_min[1], 5)],
        "gltf_dimensions_whd": [round(dims[0], 5), round(dims[2], 5), round(dims[1], 5)],
        "ground_z_error_m": round(abs(world_min[2]), 5),
        "ground_resting_pass": abs(world_min[2]) < 0.002,
        "overlapping_shell_pairs": overlapping_shell_pairs,
        "floating_shells_gt_3mm": floating_shells,
        "floating_shells_count": len(floating_shells),
    }


def audit_glb(name: str, glb_path: Path, check_shell_clearance=True):
    print(f"[QA] Auditing GLB: {name} ({glb_path.name})")
    # 1. check-sculpt.mjs
    cs = run_cmd(["node", str(REPO_ROOT / "tools/check-sculpt.mjs"), str(glb_path)])
    # 2. Raw GLB JSON metadata
    raw_meta = parse_glb_header_metadata(glb_path)
    # 3. Fresh Blender import
    reset_blender()
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    all_objs = list(bpy.context.scene.objects)

    # Check root/pivot origins
    root_objs = [o for o in all_objs if o.parent is None]
    root_origins = {o.name: [round(c, 5) for c in o.matrix_world.translation] for o in root_objs}
    # For single-character GLBs check primary object origin == (0,0,0); for multi-object check root(s)
    max_root_origin_err = max(
        (Vector(v).length for v in root_origins.values()),
        default=0.0,
    )

    topo = analyze_mesh_topology_and_shells(mesh_objs, check_shell_clearance=check_shell_clearance)
    uv = rasterize_uv_overlap_per_material(mesh_objs, grid_res=512)

    materials_blender = sorted({m.name for o in mesh_objs for m in o.data.materials if m})
    images_blender = [
        {"name": img.name, "size": list(img.size), "channels": img.channels}
        for img in bpy.data.images
        if img.size[0] > 0
    ]

    return {
        "file": str(glb_path.relative_to(REPO_ROOT)),
        "check_sculpt_exit_code": cs["returncode"],
        "check_sculpt_pass": cs["returncode"] == 0,
        "check_sculpt_stdout": cs["stdout"].strip(),
        "check_sculpt_stderr": cs["stderr"].strip(),
        "glb_metadata": raw_meta,
        "blender_materials_count": len(materials_blender),
        "blender_materials": materials_blender,
        "blender_images_count": len(images_blender),
        "root_origins": root_origins,
        "max_root_origin_err_m": round(max_root_origin_err, 5),
        "topology": topo,
        "uv": uv,
    }


def audit_jawbox_animation_sweep(glb_path: Path):
    print(f"[QA] Running Jawbox Theater animation & walkway clearance sweep...")
    reset_blender()
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    scene = bpy.context.scene
    mesh_objs = [o for o in scene.objects if o.type == "MESH"]

    actions = [a.name for a in bpy.data.actions]
    frames = [1, 20, 35, 50, 65, 80, 95, 110, 120]

    # Identify shutters and turntable
    shutter_objs = [o for o in mesh_objs if "Shutter_Left" in o.name or "Shutter_Right" in o.name]
    turntable_objs = [o for o in scene.objects if "Turntable" in o.name]

    def world_bbox_of(objs):
        depsgraph = bpy.context.evaluated_depsgraph_get()
        wmin = Vector((float("inf"), float("inf"), float("inf")))
        wmax = Vector((float("-inf"), float("-inf"), float("-inf")))
        for o in objs:
            eo = o.evaluated_get(depsgraph)
            me = eo.to_mesh()
            try:
                mw = eo.matrix_world
                for v in me.vertices:
                    p = mw @ v.co
                    for i in range(3):
                        if p[i] < wmin[i]:
                            wmin[i] = p[i]
                        if p[i] > wmax[i]:
                            wmax[i] = p[i]
            finally:
                eo.to_mesh_clear()
        return wmin, wmax

    sweep = []
    worst_all_depth = 0.0
    worst_shutter_depth = 0.0
    worst_shutter_abs_x = 0.0
    shutter_left_xs = []
    turntable_rots = []

    for f in frames:
        scene.frame_set(f)
        bpy.context.view_layer.update()
        all_min, all_max = world_bbox_of(mesh_objs)
        sh_min, sh_max = world_bbox_of(shutter_objs) if shutter_objs else (Vector((0, 0, 0)), Vector((0, 0, 0)))

        # In Blender Z-up: back wall at Y=0, front extends toward -Y -> glTF depth Z = -blender_Y
        all_depth_gltf_z = -all_min.y
        sh_front_gltf_z = -sh_min.y
        sh_back_gltf_z = -sh_max.y
        sh_abs_x = max(abs(sh_min.x), abs(sh_max.x))

        worst_all_depth = max(worst_all_depth, all_depth_gltf_z)
        worst_shutter_depth = max(worst_shutter_depth, sh_front_gltf_z)
        worst_shutter_abs_x = max(worst_shutter_abs_x, sh_abs_x)

        sl = next((o for o in shutter_objs if "Shutter_Left" in o.name), None)
        if sl:
            shutter_left_xs.append(round(sl.matrix_world.translation.x, 4))
        tt = turntable_objs[0] if turntable_objs else None
        tt_rot_z = round(math.degrees(tt.matrix_world.to_euler().z), 2) if tt else None
        if tt_rot_z is not None:
            turntable_rots.append(tt_rot_z)

        sweep.append({
            "frame": f,
            "all_blender_min_xyz": [round(c, 5) for c in all_min],
            "all_blender_max_xyz": [round(c, 5) for c in all_max],
            "all_max_depth_gltf_z_m": round(all_depth_gltf_z, 5),
            "shutter_min_x_m": round(sh_min.x, 5),
            "shutter_max_x_m": round(sh_max.x, 5),
            "shutter_front_gltf_z_m": round(sh_front_gltf_z, 5),
            "shutter_back_gltf_z_m": round(sh_back_gltf_z, 5),
            "turntable_rot_z_deg": tt_rot_z,
            "depth_pass_le_1_48": all_depth_gltf_z <= 1.4805,
            "pocket_x_pass_le_1_83": sh_abs_x <= 1.8305,
        })

    wall_bay_limit = 1.52
    margin_m = round(wall_bay_limit - worst_all_depth, 5)
    walkway_intrusion_m = round(max(0.0, worst_all_depth - wall_bay_limit), 5)
    shutters_animated = len(set(shutter_left_xs)) > 1
    turntable_animated = len(set(turntable_rots)) > 1

    return {
        "actions_imported": actions,
        "shutter_objects_found": [o.name for o in shutter_objs],
        "turntable_objects_found": [o.name for o in turntable_objs],
        "frames_tested": frames,
        "worst_all_depth_gltf_z_m": round(worst_all_depth, 5),
        "worst_shutter_front_gltf_z_m": round(worst_shutter_depth, 5),
        "worst_shutter_abs_x_m": round(worst_shutter_abs_x, 5),
        "wall_bay_limit_m": wall_bay_limit,
        "clearance_margin_m": margin_m,
        "walkway_intrusion_m": walkway_intrusion_m,
        "shutters_animated": shutters_animated,
        "turntable_animated": turntable_animated,
        "pass_depth_le_1_48": worst_all_depth <= 1.4805,
        "pass_margin_ge_0_04": margin_m >= 0.0395,
        "pass_pocket_bounds_1_83": worst_shutter_abs_x <= 1.8305,
        "all_frames_pass": (
            worst_all_depth <= 1.4805
            and margin_m >= 0.0395
            and worst_shutter_abs_x <= 1.8305
            and shutters_animated
        ),
        "per_frame": sweep,
    }


def audit_originals_blends():
    """Independently re-measure /tmp/*_original.blend to cross-check originals_audit.json."""
    out = {}
    for key, path in ORIGINAL_BLENDS.items():
        if not path.exists():
            out[key] = {"exists": False}
            continue
        bpy.ops.wm.open_mainfile(filepath=str(path))
        mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
        topo_raw = analyze_mesh_topology_and_shells(mesh_objs, check_shell_clearance=False, weld_gltf_seams=False)
        topo_welded = analyze_mesh_topology_and_shells(mesh_objs, check_shell_clearance=False, weld_gltf_seams=True)
        out[key] = {
            "exists": True,
            "file": str(path),
            "objects": [o.name for o in mesh_objs],
            "triangles": topo_raw["triangles"],
            "polygons": topo_raw["polygons"],
            "vertices_raw": topo_raw["vertices_raw_gltf"],
            "vertices_welded": topo_welded["vertices_welded"],
            "non_manifold_edges_raw": topo_raw["non_manifold_edges"],
            "boundary_edges_raw": topo_raw["boundary_edges"],
            "non_manifold_edges_welded": topo_welded["non_manifold_edges"],
            "boundary_edges_welded": topo_welded["boundary_edges"],
            "connected_shells_raw": topo_raw["connected_shells"],
            "connected_shells_welded": topo_welded["connected_shells"],
            "dimensions_blender_xyz": topo_raw["dimensions_blender_xyz"],
            "bbox_min_blender_xyz": topo_raw["bbox_min_blender_xyz"],
            "bbox_max_blender_xyz": topo_raw["bbox_max_blender_xyz"],
        }
    return out


def verify_jawbox_static_variants():
    """Verify jawbox_theater_closed.glb and jawbox_theater_open.glb have distinct shutter positions."""
    res = {}
    for key in ("jawbox_theater_closed", "jawbox_theater_open"):
        reset_blender()
        bpy.ops.import_scene.gltf(filepath=str(PRODUCTION_GLBS[key]))
        depsgraph = bpy.context.evaluated_depsgraph_get()
        sh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and ("Shutter_Left" in o.name or "Shutter_Right" in o.name)]
        wmin = Vector((float("inf"), float("inf"), float("inf")))
        wmax = Vector((float("-inf"), float("-inf"), float("-inf")))
        for o in sh_objs:
            eo = o.evaluated_get(depsgraph)
            me = eo.to_mesh()
            try:
                mw = eo.matrix_world
                for v in me.vertices:
                    p = mw @ v.co
                    for i in range(3):
                        wmin[i] = min(wmin[i], p[i])
                        wmax[i] = max(wmax[i], p[i])
            finally:
                eo.to_mesh_clear()
        res[key] = {
            "shutter_min_x_m": round(wmin.x, 5),
            "shutter_max_x_m": round(wmax.x, 5),
            "shutter_front_gltf_z_m": round(-wmin.y, 5),
            "shutter_span_x_m": round(wmax.x - wmin.x, 5),
            "actions_count": len(bpy.data.actions),
        }
    res["closed_and_open_distinct"] = (
        abs(res["jawbox_theater_open"]["shutter_span_x_m"] - res["jawbox_theater_closed"]["shutter_span_x_m"]) > 1.0
    )
    return res


def check_jawbox_marquee_visibility():
    """Verify Marquee_SignPlaque clears theater_carcass cornice at horizontal and cart-height sightlines."""
    reset_blender()
    bpy.ops.import_scene.gltf(filepath=str(PRODUCTION_GLBS["jawbox_theater"]))
    def bounds(name):
        o = bpy.data.objects.get(name)
        if not o:
            return None
        pts = [o.matrix_world @ v.co for v in o.data.vertices]
        return (
            [min(p[i] for p in pts) for i in range(3)],
            [max(p[i] for p in pts) for i in range(3)],
        )
    plaque = bounds("Marquee_SignPlaque")
    carcass = bounds("theater_carcass")
    if not plaque or not carcass:
        return {"checked": False}
    p_min, p_max = plaque
    c_min, c_max = carcass
    # Direct front occlusion: how much of plaque Z lies below carcass top Z while recessed behind carcass front Y
    recess_behind_cornice_m = round(p_min[1] - c_min[1], 4)  # positive means plaque is behind front cornice (-Y is front)
    direct_z_buried_m = round(max(0.0, c_max[2] - p_min[2]), 4) if recess_behind_cornice_m > 0 else 0.0
    plaque_height_m = round(p_max[2] - p_min[2], 4)
    direct_buried_pct = round(100.0 * direct_z_buried_m / plaque_height_m, 1) if plaque_height_m > 0 else 0.0
    # Cart height (Z=1.15 m) at 2.0 m in front of 1.48 m shelf lip (Y=-3.48 m)
    cam_y, cam_z = -3.48, 1.15
    sight_z_2m = c_max[2] + (c_max[2] - cam_z) * ((p_min[1] - c_min[1]) / (c_min[1] - cam_y)) if recess_behind_cornice_m > 0 else p_min[2]
    occluded_2m_pct = round(100.0 * max(0.0, min(p_max[2], sight_z_2m) - p_min[2]) / plaque_height_m, 1)
    return {
        "checked": True,
        "plaque_z_range_m": [round(p_min[2], 4), round(p_max[2], 4)],
        "plaque_front_y_m": round(p_min[1], 4),
        "carcass_top_z_m": round(c_max[2], 4),
        "carcass_front_y_m": round(c_min[1], 4),
        "recess_behind_cornice_m": recess_behind_cornice_m,
        "direct_z_buried_in_carcass_m": direct_z_buried_m,
        "direct_buried_pct": direct_buried_pct,
        "cart_height_2m_occluded_pct": occluded_2m_pct,
        "pass_unobstructed": direct_z_buried_m <= 0.005 and occluded_2m_pct <= 15.0,
    }


def wcag_relative_luminance(rgb):
    def ch(c):
        s = c / 255.0
        return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def wcag_contrast(rgb1, rgb2):
    l1 = wcag_relative_luminance(rgb1)
    l2 = wcag_relative_luminance(rgb2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def audit_sign_study():
    print("[QA] Auditing Sign Study...")
    sign_dir = NEON_DIR / "sign-study"
    svg_path = sign_dir / "jawbox-theater-sign.svg"
    plate_path = sign_dir / "jawbox-theater-sign-plate.jpg"
    preview_path = sign_dir / "jawbox-theater-sign-preview.png"
    txt_path = sign_dir / "jawbox-theater-sign.txt"

    # 1. XML parse & live <text> nodes
    svg_valid_xml = False
    sign_title_text = None
    sign_subtitle_text = None
    svg_dims = None
    linked_href = None
    xml_error = None
    try:
        tree = ET.parse(svg_path)
        root = tree.getroot()
        svg_valid_xml = True
        svg_dims = [root.attrib.get("width"), root.attrib.get("height"), root.attrib.get("viewBox")]
        for elem in root.iter():
            tag = elem.tag.split("}")[-1]
            eid = elem.attrib.get("id")
            if tag == "text" and eid == "sign-title":
                sign_title_text = "".join(elem.itertext()).strip()
            elif tag == "text" and eid == "sign-subtitle":
                sign_subtitle_text = "".join(elem.itertext()).strip()
            elif tag == "image" and eid == "emblem-plate":
                linked_href = elem.attrib.get("href") or elem.attrib.get("{http://www.w3.org/1999/xlink}href")
    except Exception as exc:
        xml_error = str(exc)

    # 2. Native dimensions & independent WCAG contrast sampling on plate
    with Image.open(plate_path) as plate_im:
        plate_size = list(plate_im.size)
        plate_mode = plate_im.mode
        plate_arr = np.array(plate_im.convert("RGB"))
    with Image.open(preview_path) as prev_im:
        preview_size = list(prev_im.size)
        preview_mode = prev_im.mode

    # Sample cartouche region x=360..980, y=370..500
    roi = plate_arr[370:500, 360:980, :]
    mean_rgb = [round(float(roi[:, :, c].mean()), 1) for c in range(3)]
    p90_rgb = [round(float(np.percentile(roi[:, :, c], 90)), 1) for c in range(3)]

    ivory_rgb = (0xFF, 0xF3, 0xDC)
    gold_rgb = (0xEF, 0xE2, 0xA8)
    wcag = {
        "sampled_velvet_mean_rgb": mean_rgb,
        "sampled_velvet_p90_rgb": p90_rgb,
        "title_ivory_vs_mean": round(wcag_contrast(ivory_rgb, mean_rgb), 2),
        "title_ivory_vs_p90": round(wcag_contrast(ivory_rgb, p90_rgb), 2),
        "subtitle_gold_vs_mean": round(wcag_contrast(gold_rgb, mean_rgb), 2),
        "subtitle_gold_vs_p90": round(wcag_contrast(gold_rgb, p90_rgb), 2),
        "passes_wcag_aaa": (
            wcag_contrast(ivory_rgb, p90_rgb) >= 7.0
            and wcag_contrast(gold_rgb, p90_rgb) >= 7.0
        ),
    }

    # 3. Prompt & placeholder check in .txt
    txt_content = txt_path.read_text(encoding="utf-8")
    has_verbatim_prompt = (
        "1990s flagship toy store sculpted dimensional marquee sign crest and plaque frame" in txt_content
        and "Verbatim generation prompt" in txt_content
    )
    placeholder_patterns = [r"\bTODO\b", r"\bTBD\b", r"\bFIXME\b", r"\bPLACEHOLDER\b", r"\bXXX\b", r"\[insert"]
    found_placeholders = [p for p in placeholder_patterns if re.search(p, txt_content, re.IGNORECASE)]

    passed = (
        svg_valid_xml
        and bool(sign_title_text)
        and bool(sign_subtitle_text)
        and plate_size == [1344, 756]
        and preview_size == [1344, 756]
        and has_verbatim_prompt
        and len(found_placeholders) == 0
        and wcag["passes_wcag_aaa"]
    )

    return {
        "pass": passed,
        "svg_valid_xml": svg_valid_xml,
        "xml_error": xml_error,
        "svg_dims": svg_dims,
        "linked_href": linked_href,
        "sign_title_text": sign_title_text,
        "sign_subtitle_text": sign_subtitle_text,
        "plate_dimensions": plate_size,
        "plate_mode": plate_mode,
        "preview_dimensions": preview_size,
        "preview_mode": preview_mode,
        "dimensions_match_1344x756": plate_size == [1344, 756] and preview_size == [1344, 756],
        "wcag_independent": wcag,
        "has_verbatim_prompt": has_verbatim_prompt,
        "placeholder_markers_found": found_placeholders,
    }


def audit_git_and_lfs():
    print("[QA] Auditing Git & LFS integrity...")
    status = run_cmd(["git", "status", "--short", "-uall"])
    diff_base = run_cmd(["git", "diff", "--name-only", BASE_COMMIT])
    branch = run_cmd(["git", "rev-parse", "--abbrev-ref", "HEAD"])
    head_commit = run_cmd(["git", "rev-parse", "HEAD"])

    prefix = "art-source/shelf-atlas/display-lab/studies/neon/"
    status_lines = [ln for ln in status["stdout"].splitlines() if ln.strip()]
    outside_status = []
    for ln in status_lines:
        # git status --short format: XY <path>
        path_part = ln[3:].strip()
        if not path_part.startswith(prefix):
            outside_status.append(ln)

    diff_files = [ln.strip() for ln in diff_base["stdout"].splitlines() if ln.strip()]
    outside_diff = [f for f in diff_files if not f.startswith(prefix)]

    # Verify LFS filter on all .glb, .blend, .png, .jpg under studies/neon/
    lfs_exts = {".glb", ".blend", ".png", ".jpg"}
    binary_files = sorted(
        p.relative_to(REPO_ROOT).as_posix()
        for p in NEON_DIR.rglob("*")
        if p.is_file() and p.suffix.lower() in lfs_exts
    )
    lfs_failures = []
    lfs_checked = 0
    if binary_files:
        attr_res = run_cmd(["git", "check-attr", "filter", "--"] + binary_files)
        for line in attr_res["stdout"].splitlines():
            # format: path: filter: lfs
            if ": filter:" in line:
                lfs_checked += 1
                if not line.strip().endswith(": lfs"):
                    lfs_failures.append(line.strip())

    return {
        "current_branch": branch["stdout"].strip(),
        "head_commit": head_commit["stdout"].strip(),
        "expected_base_commit": BASE_COMMIT,
        "diff_files_outside_neon": outside_diff,
        "status_entries_outside_neon": outside_status,
        "originals_untouched": len(outside_diff) == 0,
        "repo_clean_outside_neon": len(outside_diff) == 0 and len(outside_status) == 0,
        "lfs_files_checked": lfs_checked,
        "lfs_failures": lfs_failures,
        "lfs_pass": len(lfs_failures) == 0 and lfs_checked == len(binary_files),
    }


def main():
    originals_audit_json = json.loads((NEON_DIR / "audit/originals_audit.json").read_text())
    originals_reverified = audit_originals_blends()

    glb_audits = {}
    for key, path in PRODUCTION_GLBS.items():
        # Full shell clearance on characters; skip expensive N^2 BVH on 38-mesh architectural cabinet (or run fast)
        check_clearance = key in ("mab_milktooth_study", "hushlurk_study")
        glb_audits[key] = audit_glb(key, path, check_shell_clearance=check_clearance)

    # Compute scale/bbox deltas vs loop.glb originals
    scale_deltas = {}
    for study_key, orig_key in [("mab_milktooth_study", "mab_milktooth"), ("hushlurk_study", "seam_stalker")]:
        orig_dims = originals_audit_json[orig_key]["dimensions_blender_xyz"]
        new_dims = glb_audits[study_key]["topology"]["dimensions_blender_xyz"]
        delta = [round(new_dims[i] - orig_dims[i], 5) for i in range(3)]
        pct = [round(100.0 * (new_dims[i] - orig_dims[i]) / orig_dims[i], 2) for i in range(3)]
        scale_deltas[study_key] = {
            "original_key": orig_key,
            "original_dims_xyz": orig_dims,
            "study_dims_xyz": new_dims,
            "delta_m_xyz": delta,
            "delta_pct_xyz": pct,
            "max_abs_delta_m": round(max(abs(d) for d in delta), 5),
        }

    jawbox_sweep = audit_jawbox_animation_sweep(PRODUCTION_GLBS["jawbox_theater"])
    jawbox_static = verify_jawbox_static_variants()
    jawbox_marquee = check_jawbox_marquee_visibility()
    sign_audit = audit_sign_study()
    git_audit = audit_git_and_lfs()

    # Summarize findings (PASS / WARN / FAIL / INFO)
    findings = []
    for k, g in glb_audits.items():
        if not g["check_sculpt_pass"]:
            findings.append({"severity": "FAIL", "asset": k, "issue": f"check-sculpt.mjs failed: {g['check_sculpt_stderr']}"})
        t = g["topology"]
        if t["non_manifold_edges"] > 0 or t["boundary_edges"] > 0 or t["wire_edges"] > 0:
            sev = "WARN" if k.startswith("jawbox") else "FAIL"
            findings.append({
                "severity": sev,
                "asset": k,
                "issue": f"Non-watertight welded geometry: NM={t['non_manifold_edges']}, B={t['boundary_edges']}, W={t['wire_edges']} (objects: {t['non_watertight_objects']})",
            })
        if t["degenerate_faces"] > 0 or t["loose_verts"] > 0:
            findings.append({
                "severity": "WARN",
                "asset": k,
                "issue": f"Degenerate faces={t['degenerate_faces']}, loose verts={t['loose_verts']}",
            })
        if t["inverted_closed_shells"] > 0:
            findings.append({
                "severity": "FAIL",
                "asset": k,
                "issue": f"{t['inverted_closed_shells']} closed shell(s) have inverted normals (negative signed volume)",
            })
        if not t["ground_resting_pass"]:
            findings.append({
                "severity": "FAIL",
                "asset": k,
                "issue": f"Ground resting Z error {t['ground_z_error_m']} m >= 0.002 m",
            })
        uv = g["uv"]
        if uv["out_of_bounds_uv_loops"] > 0:
            findings.append({
                "severity": "WARN",
                "asset": k,
                "issue": f"{uv['out_of_bounds_uv_loops']} UV loops outside [0,1] (range {uv['uv_min']}..{uv['uv_max']})",
            })
        if uv["zero_area_uv_tris"] > 0:
            findings.append({
                "severity": "WARN",
                "asset": k,
                "issue": f"{uv['zero_area_uv_tris']} zero-area UV triangles (by object: {uv['zero_area_uv_by_object']})",
            })
        for mname, mstat in uv["per_material_512"].items():
            if mstat["uv_overlap_pct_of_covered"] > 1.0:
                if k.startswith("jawbox"):
                    # Intentional shared/tileable material UVs on architectural display; note once on main animated GLB
                    if k == "jawbox_theater":
                        findings.append({
                            "severity": "INFO",
                            "asset": f"{k}:{mname}",
                            "issue": f"Shared/tileable UV overlap {mstat['uv_overlap_pct_of_covered']}% (max stack {mstat['max_stack_depth']}; expected for tiled architectural PBR, precludes single-UV baked AO)",
                        })
                else:
                    findings.append({
                        "severity": "FAIL",
                        "asset": f"{k}:{mname}",
                        "issue": f"Character atlas UV overlap {mstat['uv_overlap_pct_of_covered']}% of covered texels (max stack {mstat['max_stack_depth']})",
                    })
        if t["floating_shells_count"] > 0:
            findings.append({
                "severity": "INFO",
                "asset": k,
                "issue": f"{t['floating_shells_count']} floating shell(s) (>3mm gap from nearest mesh) — details in topology.floating_shells_gt_3mm",
            })

    if not jawbox_sweep["all_frames_pass"]:
        findings.append({"severity": "FAIL", "asset": "jawbox_theater", "issue": "Animation / walkway clearance sweep failed"})
    if not jawbox_static["closed_and_open_distinct"]:
        findings.append({"severity": "FAIL", "asset": "jawbox_theater_static", "issue": "Closed and open static GLBs do not have distinct shutter positions (jawbox_theater_open.glb is byte-identical to closed; export_static_pose needs export_current_frame=True)"})
    if jawbox_marquee.get("checked") and not jawbox_marquee.get("pass_unobstructed"):
        findings.append({
            "severity": "FAIL",
            "asset": "jawbox_theater:Marquee_SignPlaque",
            "issue": (
                f"Marquee plaque bottom {jawbox_marquee['direct_z_buried_in_carcass_m']} m ({jawbox_marquee['direct_buried_pct']}%) is buried inside theater_carcass cornice "
                f"(plaque Z={jawbox_marquee['plaque_z_range_m']} at Y={jawbox_marquee['plaque_front_y_m']} vs carcass top Z={jawbox_marquee['carcass_top_z_m']} at Y={jawbox_marquee['carcass_front_y_m']}); "
                f"{jawbox_marquee['cart_height_2m_occluded_pct']}% occluded at 2 m cart height (hiding 'JAWBOX THEATER' & subtitle)"
            ),
        })
    if not sign_audit["pass"]:
        findings.append({"severity": "FAIL", "asset": "sign-study", "issue": "Sign study verification failed"})
    if not git_audit["originals_untouched"]:
        findings.append({"severity": "FAIL", "asset": "git", "issue": f"Tracked files modified outside studies/neon: {git_audit['diff_files_outside_neon']}"})
    if not git_audit["repo_clean_outside_neon"]:
        findings.append({"severity": "WARN", "asset": "git", "issue": f"Untracked/dirty entries outside studies/neon/: {git_audit['status_entries_outside_neon']}"})
    if not git_audit["lfs_pass"]:
        findings.append({"severity": "FAIL", "asset": "git-lfs", "issue": f"LFS attribute missing on: {git_audit['lfs_failures']}"})

    # Extra texture/material budget note on jawbox_theater
    jb_imgs = glb_audits["jawbox_theater"]["glb_metadata"]["images_count"]
    jb_mats = glb_audits["jawbox_theater"]["glb_metadata"]["materials_count"]
    if jb_mats >= 8 or jb_imgs >= 20:
        findings.append({
            "severity": "WARN",
            "asset": "jawbox_theater",
            "issue": f"Material/texture budget heavy for runtime ({jb_mats} materials, {jb_imgs} embedded 1024px images, {glb_audits['jawbox_theater']['glb_metadata']['file_size_mb']} MB) — recommend trim-sheet atlas consolidation before M2 integration",
        })

    report = {
        "qa_script": "art-source/shelf-atlas/display-lab/studies/neon/qa/run_qa.py",
        "blender_version": bpy.app.version_string,
        "originals_reverified": originals_reverified,
        "scale_deltas_vs_originals": scale_deltas,
        "glb_audits": glb_audits,
        "jawbox_animation_sweep": jawbox_sweep,
        "jawbox_static_variants": jawbox_static,
        "jawbox_marquee_visibility": jawbox_marquee,
        "sign_study": sign_audit,
        "git_and_lfs": git_audit,
        "findings": findings,
    }

    out_path = QA_DIR / "qa_report.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"\n[QA] Wrote {out_path}")
    print(f"[QA] Findings summary ({len(findings)} items):")
    for f in findings:
        print(f"  [{f['severity']}] {f['asset']}: {f['issue']}")


if __name__ == "__main__":
    main()

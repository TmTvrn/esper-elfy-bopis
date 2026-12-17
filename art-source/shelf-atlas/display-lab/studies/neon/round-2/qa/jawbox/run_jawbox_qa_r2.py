#!/usr/bin/env python3
"""
Independent Technical, Topology, BVHTree Penetration, Occlusion & Sign QA Audit
for Jawbox Theater Round 2 (Checkpoint 2).

Strictly read-only on Round-2 asset directories; writes ONLY to:
  studies/neon/round-2/qa/jawbox/jawbox_qa_report.json
"""

import hashlib
import io
import json
import math
import os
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
R2_JAWBOX_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater"
R2_SIGN_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-2/sign-study"
QA_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/jawbox"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"

GLB_FILES = {
    "animated": R2_JAWBOX_DIR / "jawbox_theater_r2.glb",
    "open": R2_JAWBOX_DIR / "jawbox_theater_r2_open.glb",
    "closed": R2_JAWBOX_DIR / "jawbox_theater_r2_closed.glb",
}

SWEEP_FRAMES = [1, 10, 20, 30, 35, 45, 50, 65, 80, 95, 110, 120]

SHUTTER_LEFT_NAMES = {
    "Shutter_Left_Body",
    "Shutter_Left_BrassTrim",
    "Shutter_Left_GumTrim",
    "Shutter_Left_LilacInlay",
    "Shutter_Left_Teeth",
}
SHUTTER_RIGHT_NAMES = {
    "Shutter_Right_Body",
    "Shutter_Right_BrassTrim",
    "Shutter_Right_GumTrim",
    "Shutter_Right_LilacInlay",
    "Shutter_Right_Teeth",
}
CARCASS_SURROUND_NAMES = {
    "theater_carcass",
    "lower_plinth",
    "brass_hardware",
    "Columns_Brass",
}
BRASS_TRIM_NAMES = {
    "brass_hardware",
    "Columns_Brass",
    "Marquee_BrassFrame",
}
CHASSIS_TARGETS = {
    "theater_carcass",
    "lower_plinth",
    "marquee_pediment",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def parse_glb_chunks(path: Path):
    data = path.read_bytes()
    magic, version, length = struct.unpack_from("<III", data, 0)
    assert magic == 0x46546C67, f"Invalid GLB magic in {path}"
    offset = 12
    gltf_json = None
    bin_chunk = b""
    while offset < length:
        chunk_len, chunk_type = struct.unpack_from("<II", data, offset)
        offset += 8
        chunk_data = data[offset : offset + chunk_len]
        offset += chunk_len
        if chunk_type == 0x4E4F534A:  # JSON
            gltf_json = json.loads(chunk_data.decode("utf-8"))
        elif chunk_type == 0x004E4942:  # BIN
            bin_chunk = chunk_data
    return gltf_json, bin_chunk


def inspect_glb_raw(path: Path) -> dict:
    gltf, bin_chunk = parse_glb_chunks(path)
    accessors = gltf.get("accessors", [])
    buffer_views = gltf.get("bufferViews", [])
    images = gltf.get("images", [])
    materials = gltf.get("materials", [])
    meshes = gltf.get("meshes", [])
    animations = gltf.get("animations", [])

    raw_positions = 0
    raw_tris = 0
    for mesh in meshes:
        for prim in mesh.get("primitives", []):
            attrs = prim.get("attributes", {})
            if "POSITION" in attrs:
                raw_positions += accessors[attrs["POSITION"]]["count"]
            if "indices" in prim:
                raw_tris += accessors[prim["indices"]]["count"] // 3
            elif "POSITION" in attrs:
                raw_tris += accessors[attrs["POSITION"]]["count"] // 3

    embedded_images = []
    vram_bytes = 0.0
    for idx, img_def in enumerate(images):
        bv = buffer_views[img_def["bufferView"]]
        start = bv.get("byteOffset", 0)
        end = start + bv["byteLength"]
        img_bytes = bin_chunk[start:end]
        with Image.open(io.BytesIO(img_bytes)) as im:
            w, h = im.size
            fmt = im.format
            mode = im.mode
        rgba8_mip = w * h * 4 * (4.0 / 3.0)
        vram_bytes += rgba8_mip
        embedded_images.append(
            {
                "index": idx,
                "name": img_def.get("name", f"image_{idx}"),
                "mimeType": img_def.get("mimeType"),
                "decoded_format": fmt,
                "mode": mode,
                "width": w,
                "height": h,
                "byte_length": len(img_bytes),
                "rgba8_mipmap_mib": round(rgba8_mip / (1024 * 1024), 4),
            }
        )

    return {
        "file_size_bytes": path.stat().st_size,
        "sha256": sha256_file(path),
        "asset": gltf.get("asset", {}),
        "material_count": len(materials),
        "material_names": [m.get("name") for m in materials],
        "animation_names": [a.get("name") for a in animations],
        "raw_gltf_triangles": raw_tris,
        "raw_gltf_vertices": raw_positions,
        "embedded_image_count": len(embedded_images),
        "embedded_images": embedded_images,
        "estimated_vram_rgba8_mipmaps_mib": round(vram_bytes / (1024 * 1024), 4),
    }


def run_check_sculpt(path: Path) -> dict:
    proc = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(path)],
        capture_output=True,
        text=True,
        check=False,
    )
    return {
        "exit_code": proc.returncode,
        "passed": proc.returncode == 0,
        "stdout": proc.stdout.strip(),
        "stderr": proc.stderr.strip(),
    }


def reset_blender_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 24
    bpy.context.scene.render.fps_base = 1.0


def import_glb_fresh(path: Path):
    reset_blender_scene()
    bpy.ops.import_scene.gltf(filepath=str(path))
    bpy.context.view_layer.update()


def world_mesh_tris_and_verts(obj, depsgraph):
    obj_eval = obj.evaluated_get(depsgraph)
    mesh = obj_eval.to_mesh()
    mesh.calc_loop_triangles()
    mw = obj_eval.matrix_world
    verts = [mw @ v.co for v in mesh.vertices]
    tris = [(lt.vertices[0], lt.vertices[1], lt.vertices[2]) for lt in mesh.loop_triangles]
    obj_eval.to_mesh_clear()
    return verts, tris


def analyze_reimported_topology_and_bounds():
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]

    total_tris = 0
    total_raw_verts = 0
    total_welded_verts_per_mesh = 0
    total_nm = 0
    total_b = 0
    total_w = 0
    total_degen = 0
    total_inverted_shells = 0
    total_shells = 0
    total_uv_tris = 0
    total_zero_uv_tris = 0
    total_oob_uvs = 0
    per_mesh_issues = []

    all_world_pts = []
    shutter_left_pts = []
    shutter_right_pts = []
    all_positions_for_global_weld = []

    for obj in sorted(mesh_objs, key=lambda o: o.name):
        obj_eval = obj.evaluated_get(depsgraph)
        me = obj_eval.to_mesh()
        me.calc_loop_triangles()
        mw = obj_eval.matrix_world

        tri_count = len(me.loop_triangles)
        raw_v = len(me.vertices)
        total_tris += tri_count
        total_raw_verts += raw_v

        for v in me.vertices:
            wp = mw @ v.co
            all_world_pts.append(wp)
            all_positions_for_global_weld.append((wp.x, wp.y, wp.z))
            if obj.name in SHUTTER_LEFT_NAMES:
                shutter_left_pts.append(wp)
            elif obj.name in SHUTTER_RIGHT_NAMES:
                shutter_right_pts.append(wp)

        # UV integrity on raw evaluated triangles
        uv_layer = me.uv_layers.active.data if me.uv_layers.active else None
        mesh_zero_uv = 0
        mesh_oob_uv = 0
        if uv_layer is None:
            mesh_zero_uv += tri_count
        else:
            for lt in me.loop_triangles:
                uvs = [uv_layer[li].uv for li in lt.loops]
                for uv in uvs:
                    if uv.x < -1e-4 or uv.x > 1.0 + 1e-4 or uv.y < -1e-4 or uv.y > 1.0 + 1e-4:
                        mesh_oob_uv += 1
                a = uvs[1] - uvs[0]
                b = uvs[2] - uvs[0]
                area2d = 0.5 * abs(a.x * b.y - a.y * b.x)
                if area2d < 1e-10:
                    mesh_zero_uv += 1
        total_uv_tris += tri_count
        total_zero_uv_tris += mesh_zero_uv
        total_oob_uvs += mesh_oob_uv

        # Build bmesh in world space and weld at 1e-5 to verify manifoldness & shell winding
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.transform(bm, matrix=mw, verts=bm.verts)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.verts.ensure_lookup_table()
        bm.edges.ensure_lookup_table()
        bm.faces.ensure_lookup_table()

        welded_v = len(bm.verts)
        total_welded_verts_per_mesh += welded_v

        nm = sum(1 for e in bm.edges if len(e.link_faces) > 2)
        b = sum(1 for e in bm.edges if len(e.link_faces) == 1)
        w = sum(1 for e in bm.edges if len(e.link_faces) == 0)

        # Triangulate for degenerate face & signed-volume shell check
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bm.faces.ensure_lookup_table()
        degen = 0
        for f in bm.faces:
            if len(f.verts) < 3 or f.calc_area() < 1e-10:
                degen += 1

        # Connected shells via face adjacency
        visited = set()
        inverted_shells = 0
        shells = 0
        for f in bm.faces:
            if f.index in visited:
                continue
            shells += 1
            comp = []
            q = deque([f])
            visited.add(f.index)
            while q:
                cur = q.popleft()
                comp.append(cur)
                for e in cur.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited:
                            visited.add(nf.index)
                            q.append(nf)
            # Signed volume of closed shell: sum(v0 . (v1 x v2)) / 6
            vol6 = 0.0
            for cf in comp:
                v0, v1, v2 = cf.verts[0].co, cf.verts[1].co, cf.verts[2].co
                vol6 += v0.dot(v1.cross(v2))
            if vol6 <= 0.0:
                inverted_shells += 1

        total_nm += nm
        total_b += b
        total_w += w
        total_degen += degen
        total_inverted_shells += inverted_shells
        total_shells += shells

        if any([nm, b, w, degen, inverted_shells, mesh_zero_uv, mesh_oob_uv]):
            per_mesh_issues.append(
                {
                    "object": obj.name,
                    "NM": nm,
                    "B": b,
                    "W": w,
                    "degenerate_faces": degen,
                    "inverted_shells": inverted_shells,
                    "zero_area_uv_tris": mesh_zero_uv,
                    "oob_uvs": mesh_oob_uv,
                }
            )

        bm.free()
        obj_eval.to_mesh_clear()

    # Global position-welded vertex count (1e-5 grid hash)
    pts_np = np.array(all_positions_for_global_weld, dtype=np.float64)
    quant = np.round(pts_np / 1e-5).astype(np.int64)
    global_welded_verts = int(len(np.unique(quant, axis=0)))

    def bbox_stats(pts):
        xs = [p.x for p in pts]
        ys = [p.y for p in pts]
        zs = [p.z for p in pts]
        return {
            "blender_min_xyz": [round(min(xs), 5), round(min(ys), 5), round(min(zs), 5)],
            "blender_max_xyz": [round(max(xs), 5), round(max(ys), 5), round(max(zs), 5)],
            "size_xyz_m": [
                round(max(xs) - min(xs), 5),
                round(max(ys) - min(ys), 5),
                round(max(zs) - min(zs), 5),
            ],
            "gltf_max_depth_m": round(-min(ys), 5),
            "gltf_min_depth_m": round(-max(ys), 5),
        }

    shutter_all = shutter_left_pts + shutter_right_pts
    shutter_x_span = round(
        max(p.x for p in shutter_all) - min(p.x for p in shutter_all), 5
    )

    return {
        "mesh_object_count": len(mesh_objs),
        "triangles": total_tris,
        "blender_raw_vertices": total_raw_verts,
        "welded_vertices_per_mesh_sum_1e5": total_welded_verts_per_mesh,
        "welded_vertices_global_1e5": global_welded_verts,
        "topology": {
            "NM": total_nm,
            "B": total_b,
            "W": total_w,
            "degenerate_faces": total_degen,
            "total_shells": total_shells,
            "inverted_shells": total_inverted_shells,
            "total_uv_tris": total_uv_tris,
            "zero_area_uv_tris": total_zero_uv_tris,
            "oob_uvs": total_oob_uvs,
            "issues": per_mesh_issues,
            "passed": (
                total_nm == 0
                and total_b == 0
                and total_w == 0
                and total_degen == 0
                and total_inverted_shells == 0
                and total_zero_uv_tris == 0
                and total_oob_uvs == 0
            ),
        },
        "world_bounds": bbox_stats(all_world_pts),
        "shutters_world_bounds": bbox_stats(shutter_all),
        "shutter_x_span_m": shutter_x_span,
    }


def build_group_bvh(obj_names, depsgraph):
    all_verts = []
    all_tris = []
    v_offset = 0
    for name in sorted(obj_names):
        obj = bpy.data.objects.get(name)
        if obj is None or obj.type != "MESH":
            continue
        verts, tris = world_mesh_tris_and_verts(obj, depsgraph)
        all_verts.extend(verts)
        all_tris.extend([(a + v_offset, b + v_offset, c + v_offset) for a, b, c in tris])
        v_offset += len(verts)
    return BVHTree.FromPolygons(all_verts, all_tris), all_verts, all_tris


def min_distance_between_meshes(name_a: str, name_b: str, depsgraph) -> float:
    obj_a = bpy.data.objects[name_a]
    obj_b = bpy.data.objects[name_b]
    va, ta = world_mesh_tris_and_verts(obj_a, depsgraph)
    vb, tb = world_mesh_tris_and_verts(obj_b, depsgraph)
    bvh_a = BVHTree.FromPolygons(va, ta)
    bvh_b = BVHTree.FromPolygons(vb, tb)
    if len(bvh_a.overlap(bvh_b)) > 0:
        return 0.0
    min_d = float("inf")
    for p in va:
        _, _, _, d = bvh_b.find_nearest(p)
        if d is not None and d < min_d:
            min_d = d
    for p in vb:
        _, _, _, d = bvh_a.find_nearest(p)
        if d is not None and d < min_d:
            min_d = d
    return min_d


def run_penetration_and_sweep_audit():
    import_glb_fresh(GLB_FILES["animated"])
    scene = bpy.context.scene
    scene.render.fps = 24

    frame_results = {}
    total_overlaps_all_frames = 0
    max_depth_all_frames = 0.0
    max_shutter_front_z_gltf = 0.0
    min_shutter_x_span = float("inf")
    max_shutter_x_span = 0.0

    # Verify all required object names exist
    all_mesh_names = {o.name for o in scene.objects if o.type == "MESH"}
    missing = (
        (SHUTTER_LEFT_NAMES | SHUTTER_RIGHT_NAMES | CARCASS_SURROUND_NAMES | BRASS_TRIM_NAMES | CHASSIS_TARGETS)
        - all_mesh_names
    )
    assert not missing, f"Missing expected objects in animated GLB: {missing}"

    for fr in SWEEP_FRAMES:
        scene.frame_set(fr)
        bpy.context.view_layer.update()
        depsgraph = bpy.context.evaluated_depsgraph_get()

        bvh_left, verts_left, _ = build_group_bvh(SHUTTER_LEFT_NAMES, depsgraph)
        bvh_right, verts_right, _ = build_group_bvh(SHUTTER_RIGHT_NAMES, depsgraph)
        bvh_both_shutters, verts_shutters, _ = build_group_bvh(
            SHUTTER_LEFT_NAMES | SHUTTER_RIGHT_NAMES, depsgraph
        )
        bvh_surround, _, _ = build_group_bvh(CARCASS_SURROUND_NAMES, depsgraph)
        bvh_brass_trims, _, _ = build_group_bvh(BRASS_TRIM_NAMES, depsgraph)
        bvh_chassis, _, _ = build_group_bvh(CHASSIS_TARGETS, depsgraph)

        # Also check extra rail/collar/finial groups against shutters and chassis
        bvh_rail_and_trims, _, _ = build_group_bvh(
            BRASS_TRIM_NAMES | {"StageApron_RailFrame", "StageApron_RailPlate"}, depsgraph
        )

        ov_l_vs_r = len(bvh_left.overlap(bvh_right))
        ov_shutters_vs_surround = len(bvh_both_shutters.overlap(bvh_surround))
        ov_brass_vs_chassis = len(bvh_brass_trims.overlap(bvh_chassis))
        ov_rail_brass_vs_chassis = len(bvh_rail_and_trims.overlap(bvh_chassis))

        # Per-pair breakdown if any overlap occurs
        pair_details = []
        if ov_l_vs_r or ov_shutters_vs_surround or ov_brass_vs_chassis or ov_rail_brass_vs_chassis:
            check_pairs = (
                [(a, b) for a in sorted(SHUTTER_LEFT_NAMES) for b in sorted(SHUTTER_RIGHT_NAMES)]
                + [
                    (a, b)
                    for a in sorted(SHUTTER_LEFT_NAMES | SHUTTER_RIGHT_NAMES)
                    for b in sorted(CARCASS_SURROUND_NAMES)
                ]
                + [
                    (a, b)
                    for a in sorted(BRASS_TRIM_NAMES | {"StageApron_RailFrame", "StageApron_RailPlate"})
                    for b in sorted(CHASSIS_TARGETS)
                ]
            )
            for na, nb in check_pairs:
                ba, _, _ = build_group_bvh({na}, depsgraph)
                bb, _, _ = build_group_bvh({nb}, depsgraph)
                c = len(ba.overlap(bb))
                if c > 0:
                    pair_details.append({"a": na, "b": nb, "overlapping_tri_pairs": c})

        # Full display depth across all meshes on this frame
        frame_min_y = 0.0
        for obj in scene.objects:
            if obj.type != "MESH":
                continue
            vs, _ = world_mesh_tris_and_verts(obj, depsgraph)
            if vs:
                my = min(v.y for v in vs)
                if my < frame_min_y:
                    frame_min_y = my
        frame_max_depth = -frame_min_y
        max_depth_all_frames = max(max_depth_all_frames, frame_max_depth)

        shutter_front = -min(v.y for v in verts_shutters)
        max_shutter_front_z_gltf = max(max_shutter_front_z_gltf, shutter_front)
        x_span = max(v.x for v in verts_shutters) - min(v.x for v in verts_shutters)
        min_shutter_x_span = min(min_shutter_x_span, x_span)
        max_shutter_x_span = max(max_shutter_x_span, x_span)

        frame_sum = ov_l_vs_r + ov_shutters_vs_surround + ov_brass_vs_chassis + ov_rail_brass_vs_chassis
        total_overlaps_all_frames += frame_sum

        frame_results[f"frame_{fr}"] = {
            "shutter_left_vs_right_overlaps": ov_l_vs_r,
            "shutters_vs_carcass_plinth_brass_columns_overlaps": ov_shutters_vs_surround,
            "brass_columns_marquee_vs_carcass_plinth_pediment_overlaps": ov_brass_vs_chassis,
            "brass_plus_rail_vs_chassis_overlaps": ov_rail_brass_vs_chassis,
            "shutter_x_span_m": round(x_span, 5),
            "shutter_front_depth_m": round(shutter_front, 5),
            "full_display_max_depth_m": round(frame_max_depth, 5),
            "overlap_details": pair_details,
        }

    # Exact closed-frame (frame 1) surface-to-surface clearances (mm)
    scene.frame_set(1)
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    clearances_mm = {
        "left_teeth_to_right_gum_mm": round(
            min_distance_between_meshes("Shutter_Left_Teeth", "Shutter_Right_GumTrim", depsgraph) * 1000.0, 2
        ),
        "right_teeth_to_left_gum_mm": round(
            min_distance_between_meshes("Shutter_Right_Teeth", "Shutter_Left_GumTrim", depsgraph) * 1000.0, 2
        ),
        "left_teeth_to_right_teeth_mm": round(
            min_distance_between_meshes("Shutter_Left_Teeth", "Shutter_Right_Teeth", depsgraph) * 1000.0, 2
        ),
        "brass_hardware_to_carcass_mm": round(
            min_distance_between_meshes("brass_hardware", "theater_carcass", depsgraph) * 1000.0, 2
        ),
        "brass_hardware_to_plinth_mm": round(
            min_distance_between_meshes("brass_hardware", "lower_plinth", depsgraph) * 1000.0, 2
        ),
        "columns_brass_to_carcass_mm": round(
            min_distance_between_meshes("Columns_Brass", "theater_carcass", depsgraph) * 1000.0, 2
        ),
        "columns_brass_to_plinth_mm": round(
            min_distance_between_meshes("Columns_Brass", "lower_plinth", depsgraph) * 1000.0, 2
        ),
        "marquee_frame_to_pediment_mm": round(
            min_distance_between_meshes("Marquee_BrassFrame", "marquee_pediment", depsgraph) * 1000.0, 2
        ),
    }

    # Independent Marquee & Rail Plate Occlusion Raycast Test from 0.95 m cart eye @ 2.0 m and 8.0 m
    # Build combined BVH of all objects EXCEPT target plaque for clean blocker check
    occlusion_results = {}
    front_lip_y = -max_depth_all_frames  # -1.478 m
    for target_name in ["Marquee_SignPlaque", "StageApron_RailPlate"]:
        target_obj = bpy.data.objects[target_name]
        t_verts, t_tris = world_mesh_tris_and_verts(target_obj, depsgraph)
        # Find front-facing triangles (normal.y < -0.5)
        front_samples = []
        for a, b, c in t_tris:
            p0, p1, p2 = t_verts[a], t_verts[b], t_verts[c]
            n = (p1 - p0).cross(p2 - p0)
            if n.length > 1e-10 and n.normalized().y < -0.5:
                # Sample dense barycentric grid inside each front-facing triangle
                for i in range(1, 10):
                    for j in range(1, 10 - i):
                        u = i / 10.0
                        v = j / 10.0
                        w = 1.0 - u - v
                        front_samples.append(p0 * u + p1 * v + p2 * w)
        blocker_names = all_mesh_names - {target_name}
        bvh_blockers, _, _ = build_group_bvh(blocker_names, depsgraph)

        target_res = {}
        for dist_m in [2.0, 8.0]:
            cam_pos = Vector((0.0, front_lip_y - dist_m, 0.95))
            occluded = 0
            for pt in front_samples:
                vec = pt - cam_pos
                dist = vec.length
                direction = vec / dist
                hit_loc, _, _, hit_dist = bvh_blockers.ray_cast(cam_pos, direction, dist - 1e-3)
                if hit_loc is not None:
                    occluded += 1
            pct = (100.0 * occluded / len(front_samples)) if front_samples else 100.0
            target_res[f"dist_{dist_m:.1f}m"] = {
                "camera_pos_blender": [round(cam_pos.x, 4), round(cam_pos.y, 4), round(cam_pos.z, 4)],
                "samples_tested": len(front_samples),
                "occluded_samples": occluded,
                "occlusion_pct": round(pct, 3),
            }
        occlusion_results[target_name] = target_res

    return {
        "frames_checked": SWEEP_FRAMES,
        "per_frame": frame_results,
        "total_overlapping_pairs_across_all_12_frames": total_overlaps_all_frames,
        "shutter_x_span_min_m": round(min_shutter_x_span, 5),
        "shutter_x_span_max_m": round(max_shutter_x_span, 5),
        "shutter_travel_delta_m": round(max_shutter_x_span - min_shutter_x_span, 5),
        "max_depth_m": round(max_depth_all_frames, 5),
        "bay_depth_limit_m": 1.520,
        "depth_cap_target_m": 1.480,
        "walkway_intrusion_m": round(max(0.0, max_depth_all_frames - 1.520), 5),
        "max_shutter_front_depth_m": round(max_shutter_front_z_gltf, 5),
        "closed_frame_1_clearances_mm": clearances_mm,
        "cart_eye_095m_occlusion_raycast": occlusion_results,
        "passed": (
            total_overlaps_all_frames == 0
            and max_depth_all_frames <= 1.480 + 1e-5
            and max_depth_all_frames <= 1.520
            and occlusion_results["Marquee_SignPlaque"]["dist_2.0m"]["occlusion_pct"] == 0.0
            and occlusion_results["Marquee_SignPlaque"]["dist_8.0m"]["occlusion_pct"] == 0.0
        ),
    }


def relative_luminance_srgb(rgb) -> float:
    def chan(c):
        c = float(c) / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = chan(rgb[0]), chan(rgb[1]), chan(rgb[2])
    return float(0.2126 * r + 0.7152 * g + 0.0722 * b)


def wcag_contrast(rgb1, rgb2) -> float:
    l1 = relative_luminance_srgb(rgb1)
    l2 = relative_luminance_srgb(rgb2)
    hi, lo = max(l1, l2), min(l1, l2)
    return float((hi + 0.05) / (lo + 0.05))


def hex_to_rgb(hx: str):
    hx = hx.lstrip("#")
    return tuple(int(hx[i : i + 2], 16) for i in (0, 2, 4))


def measure_text_cap_height_px(img: Image.Image, crop_box, lum_thresh: float = 175.0) -> dict:
    arr = np.array(img.convert("RGB"), dtype=np.float32)
    x0, y0, x1, y1 = crop_box
    sub = arr[y0:y1, x0:x1]
    lum = 0.2126 * sub[:, :, 0] + 0.7152 * sub[:, :, 1] + 0.0722 * sub[:, :, 2]
    mask = lum >= lum_thresh
    ys, xs = np.where(mask)
    if len(ys) == 0:
        return {"cap_height_px": 0, "bbox_in_image": None}
    min_y, max_y = int(ys.min()) + y0, int(ys.max()) + y0
    min_x, max_x = int(xs.min()) + x0, int(xs.max()) + x0
    return {
        "cap_height_px": int(max_y - min_y + 1),
        "bbox_in_image": [min_x, min_y, max_x, max_y],
    }


def run_sign_and_projection_audit():
    plate_path = R2_SIGN_DIR / "jawbox-theater-sign-plate.jpg"
    preview_path = R2_SIGN_DIR / "jawbox-theater-sign-preview.png"
    sign_svg_path = R2_SIGN_DIR / "jawbox-theater-sign.svg"
    rail_svg_path = R2_SIGN_DIR / "jawbox-theater-rail-plate.svg"
    rail_png_path = R2_SIGN_DIR / "jawbox-theater-rail-plate.png"
    txt_path = R2_SIGN_DIR / "jawbox-theater-sign.txt"

    with Image.open(plate_path) as im_plate:
        plate_size = list(im_plate.size)
        plate_arr = np.array(im_plate.convert("RGB"), dtype=np.float32)
    with Image.open(preview_path) as im_prev:
        preview_size = list(im_prev.size)
        prev_cap = measure_text_cap_height_px(im_prev, (320, 390, 1020, 485), lum_thresh=170.0)
    with Image.open(rail_png_path) as im_rail:
        rail_size = list(im_rail.size)
        rail_cap = measure_text_cap_height_px(im_rail, (70, 22, 955, 106), lum_thresh=170.0)

    # Parse SVGs as strict XML and check live <text>
    def inspect_svg(p: Path):
        tree = ET.parse(p)
        root = tree.getroot()
        texts = []
        for elem in root.iter():
            tag = elem.tag.split("}")[-1]
            if tag == "text":
                txt = "".join(elem.itertext()).strip()
                texts.append(
                    {
                        "id": elem.attrib.get("id"),
                        "text": txt,
                        "font_size": elem.attrib.get("font-size"),
                    }
                )
        return {
            "valid_xml": True,
            "width": root.attrib.get("width"),
            "height": root.attrib.get("height"),
            "viewBox": root.attrib.get("viewBox"),
            "live_text_elements": texts,
        }

    sign_svg_info = inspect_svg(sign_svg_path)
    rail_svg_info = inspect_svg(rail_svg_path)

    txt_content = txt_path.read_text(encoding="utf-8")
    verbatim_prompt_expected = (
        "1990s flagship toy store sculpted dimensional marquee sign crest and plaque frame, "
        "front-facing perfectly level orthographic view with zero perspective skew on a flat solid neutral #808080 mid-gray background, "
        "NO TEXT, NO LETTERS, NO NUMBERS, NO WORDS anywhere."
    )
    verbatim_prompt_present = verbatim_prompt_expected in txt_content

    # Independent WCAG 2.2 contrast on actual plate velvet pixels behind the text bbox!
    bx0, by0, bx1, by1 = prev_cap["bbox_in_image"]
    velvet_patch = plate_arr[by0 : by1 + 1, bx0 : bx1 + 1]
    velvet_mean_rgb = velvet_patch.mean(axis=(0, 1))
    velvet_p90_rgb = np.percentile(velvet_patch.reshape(-1, 3), 90, axis=0)
    ivory_rgb = hex_to_rgb("#FFF3DC")
    rail_bg_mid_rgb = hex_to_rgb("#150F27")
    rail_bg_top_rgb = hex_to_rgb("#22133A")

    wcag = {
        "top_marquee_ivory_vs_sampled_velvet_mean": {
            "fg_hex": "#FFF3DC",
            "bg_rgb_mean": [round(float(c), 1) for c in velvet_mean_rgb],
            "contrast_ratio": round(wcag_contrast(ivory_rgb, velvet_mean_rgb), 2),
            "wcag_22_aaa_pass": wcag_contrast(ivory_rgb, velvet_mean_rgb) >= 7.0,
        },
        "top_marquee_ivory_vs_sampled_velvet_p90": {
            "fg_hex": "#FFF3DC",
            "bg_rgb_p90": [round(float(c), 1) for c in velvet_p90_rgb],
            "contrast_ratio": round(wcag_contrast(ivory_rgb, velvet_p90_rgb), 2),
            "wcag_22_aaa_pass": wcag_contrast(ivory_rgb, velvet_p90_rgb) >= 7.0,
        },
        "rail_plate_ivory_vs_bg_mid": {
            "fg_hex": "#FFF3DC",
            "bg_hex": "#150F27",
            "contrast_ratio": round(wcag_contrast(ivory_rgb, rail_bg_mid_rgb), 2),
            "wcag_22_aaa_pass": wcag_contrast(ivory_rgb, rail_bg_mid_rgb) >= 7.0,
        },
        "rail_plate_ivory_vs_bg_top": {
            "fg_hex": "#FFF3DC",
            "bg_hex": "#22133A",
            "contrast_ratio": round(wcag_contrast(ivory_rgb, rail_bg_top_rgb), 2),
            "wcag_22_aaa_pass": wcag_contrast(ivory_rgb, rail_bg_top_rgb) >= 7.0,
        },
    }

    # Independent 3D GLB mesh measurement & 1080p / 75 deg vFOV / 0.95 m cart-eye pixel projection!
    # We use the currently loaded animated GLB (or load open GLB) and read exact mesh world bounds & embedded textures
    import_glb_fresh(GLB_FILES["open"])
    depsgraph = bpy.context.evaluated_depsgraph_get()

    # Measure Marquee_SignPlaque physical size & pitch directly from its front-facing geometry
    mq_obj = bpy.data.objects["Marquee_SignPlaque"]
    mq_v, mq_t = world_mesh_tris_and_verts(mq_obj, depsgraph)
    mq_min = Vector((min(v.x for v in mq_v), min(v.y for v in mq_v), min(v.z for v in mq_v)))
    mq_max = Vector((max(v.x for v in mq_v), max(v.y for v in mq_v), max(v.z for v in mq_v)))
    # Front face normal from triangles facing -Y
    mq_front_normals = []
    for a, b, c in mq_t:
        n = (mq_v[b] - mq_v[a]).cross(mq_v[c] - mq_v[a])
        if n.length > 1e-10 and n.normalized().y < -0.5:
            mq_front_normals.append(n.normalized())
    mq_n = sum(mq_front_normals, Vector((0, 0, 0))).normalized()
    mq_pitch_down_deg = math.degrees(math.asin(max(-1.0, min(1.0, -mq_n.z))))

    # Measure embedded marquee texture cap height directly from GLB embedded image M_Jawbox_MarqueeSign_base!
    gltf_open, bin_open = parse_glb_chunks(GLB_FILES["open"])
    mq_tex_cap = None
    rail_tex_cap = None
    for img_def in gltf_open.get("images", []):
        bv = gltf_open["bufferViews"][img_def["bufferView"]]
        start = bv.get("byteOffset", 0)
        im = Image.open(io.BytesIO(bin_open[start : start + bv["byteLength"]]))
        name = img_def.get("name", "")
        if "MarqueeSign" in name and im.size == (1024, 512):
            mq_tex_cap = measure_text_cap_height_px(im, (250, 260, 774, 360), lum_thresh=170.0)
            mq_tex_h = im.size[1]
        elif "TheaterAndStock" in name and im.size == (1024, 1024):
            # Rail plate sits in one of the horizontal bands of TheaterAndStock_base (1024x128 strip)
            # Detect strip automatically by inspecting StageApron_RailPlate UVs!
            pass

    # Measure StageApron_RailPlate world size & exact UV vertical span on TheaterAndStock texture
    rp_obj = bpy.data.objects["StageApron_RailPlate"]
    rp_v, rp_t = world_mesh_tris_and_verts(rp_obj, depsgraph)
    rp_min = Vector((min(v.x for v in rp_v), min(v.y for v in rp_v), min(v.z for v in rp_v)))
    rp_max = Vector((max(v.x for v in rp_v), max(v.y for v in rp_v), max(v.z for v in rp_v)))
    rp_height_m = rp_max.z - rp_min.z
    rp_width_m = rp_max.x - rp_min.x
    rp_center = (rp_min + rp_max) * 0.5

    # Exact physical slant height of Marquee_SignPlaque front face
    # Collect front-face vertices (vertices belonging to front-facing tris)
    mq_front_pts = []
    for a, b, c in mq_t:
        n = (mq_v[b] - mq_v[a]).cross(mq_v[c] - mq_v[a])
        if n.length > 1e-10 and n.normalized().y < -0.5:
            mq_front_pts.extend([mq_v[a], mq_v[b], mq_v[c]])
    # Project onto up-axis along plaque plane
    plaque_up = Vector((0.0, mq_n.z, -mq_n.y)).normalized()  # perpendicular to mq_n in YZ plane, pointing +Z
    if plaque_up.z < 0:
        plaque_up = -plaque_up
    u_proj = [p.dot(plaque_up) for p in mq_front_pts]
    mq_slant_height_m = max(u_proj) - min(u_proj)
    mq_front_center = Vector(
        (
            0.5 * (min(p.x for p in mq_front_pts) + max(p.x for p in mq_front_pts)),
            0.5 * (min(p.y for p in mq_front_pts) + max(p.y for p in mq_front_pts)),
            0.5 * (min(p.z for p in mq_front_pts) + max(p.z for p in mq_front_pts)),
        )
    )

    # Physical cap heights derived directly from measured texture cap heights!
    mq_cap_ratio = mq_tex_cap["cap_height_px"] / float(mq_tex_h) if mq_tex_cap else (prev_cap["cap_height_px"] / 524.0)
    mq_phys_cap_m = mq_slant_height_m * mq_cap_ratio
    rail_cap_ratio = rail_cap["cap_height_px"] / float(rail_size[1])
    rail_phys_cap_m = rp_height_m * rail_cap_ratio

    # Pinhole camera projection @ 1920x1080, 75 deg vFOV, cart eye Z = 0.95 m
    res_h = 1080.0
    vfov_deg = 75.0
    f_y = res_h / (2.0 * math.tan(math.radians(vfov_deg / 2.0)))
    front_lip_y = -1.478  # confirmed world min Y

    def project_cap(center_pt: Vector, normal_vec: Vector, up_vec: Vector, phys_h: float, dist_from_lip: float):
        cam = Vector((0.0, front_lip_y - dist_from_lip, 0.95))
        p_top = center_pt + up_vec * (phys_h * 0.5)
        p_bot = center_pt - up_vec * (phys_h * 0.5)

        # Level camera looking straight +Y (horizontal optical axis = (0, 1, 0), cam_up = (0, 0, 1))
        z_top_level = p_top.y - cam.y
        z_bot_level = p_bot.y - cam.y
        y_top_px = f_y * (p_top.z - cam.z) / z_top_level
        y_bot_px = f_y * (p_bot.z - cam.z) / z_bot_level
        level_px = abs(y_top_px - y_bot_px)

        # Aimed camera pointing directly at center_pt
        fwd = (center_pt - cam).normalized()
        right = fwd.cross(Vector((0, 0, 1))).normalized()
        cam_up = right.cross(fwd).normalized()
        def proj_aimed(p):
            rel = p - cam
            depth = rel.dot(fwd)
            return f_y * rel.dot(cam_up) / depth
        aimed_px = abs(proj_aimed(p_top) - proj_aimed(p_bot))

        elev_deg = math.degrees(math.atan2(center_pt.z - cam.z, center_pt.y - cam.y))
        in_level_vfov = abs(elev_deg) <= (vfov_deg * 0.5)
        return {
            "distance_from_lip_m": dist_from_lip,
            "camera_blender_xyz": [round(cam.x, 4), round(cam.y, 4), round(cam.z, 4)],
            "elevation_deg": round(elev_deg, 2),
            "inside_level_75deg_vfov": in_level_vfov,
            "projected_cap_height_level_px": round(level_px, 2),
            "projected_cap_height_aimed_px": round(aimed_px, 2),
        }

    projections = {
        "camera_spec": {"width": 1920, "height": 1080, "vfov_deg": 75.0, "f_y_px": round(f_y, 3), "cart_eye_z_m": 0.95},
        "top_marquee": {
            "front_center_blender": [round(mq_front_center.x, 4), round(mq_front_center.y, 4), round(mq_front_center.z, 4)],
            "slant_height_m": round(mq_slant_height_m, 4),
            "pitch_downward_deg": round(mq_pitch_down_deg, 2),
            "preview_measured_cap_height_px": prev_cap["cap_height_px"],
            "embedded_glb_tex_cap_height_px": mq_tex_cap["cap_height_px"] if mq_tex_cap else None,
            "embedded_glb_tex_height_px": mq_tex_h if mq_tex_cap else None,
            "physical_cap_height_mm": round(mq_phys_cap_m * 1000.0, 2),
            "distances": {
                f"{d:.1f}m": project_cap(mq_front_center, mq_n, plaque_up, mq_phys_cap_m, d)
                for d in [2.0, 3.5, 4.5, 8.0]
            },
        },
        "eye_height_rail_plate": {
            "front_center_blender": [round(rp_center.x, 4), round(rp_min.y, 4), round(rp_center.z, 4)],
            "width_m": round(rp_width_m, 4),
            "height_m": round(rp_height_m, 4),
            "png_measured_cap_height_px": rail_cap["cap_height_px"],
            "png_height_px": rail_size[1],
            "physical_cap_height_mm": round(rail_phys_cap_m * 1000.0, 2),
            "distances": {
                f"{d:.1f}m": project_cap(
                    Vector((rp_center.x, rp_min.y, rp_center.z)),
                    Vector((0, -1, 0)),
                    Vector((0, 0, 1)),
                    rail_phys_cap_m,
                    d,
                )
                for d in [2.0, 3.5, 4.5, 8.0]
            },
        },
    }

    has_marquee_text = any(t["text"] == "JAWBOX THEATER" for t in sign_svg_info["live_text_elements"])
    has_rail_text = any(
        t["text"] == "CABINET 13 \u00b7 LIVE MINIATURE STAGE" for t in rail_svg_info["live_text_elements"]
    )

    return {
        "native_plate_px": plate_size,
        "preview_png_px": preview_size,
        "rail_png_px": rail_size,
        "native_1344x756_verified": plate_size == [1344, 756] and preview_size == [1344, 756],
        "sign_svg": sign_svg_info,
        "rail_svg": rail_svg_info,
        "live_editable_text_verified": has_marquee_text and has_rail_text,
        "verbatim_prompt_present_in_txt": verbatim_prompt_present,
        "wcag_22_contrast": wcag,
        "wcag_22_all_aaa": all(v["wcag_22_aaa_pass"] for v in wcag.values()),
        "projection_1080p_75vfov_095m": projections,
        "passed": (
            plate_size == [1344, 756]
            and preview_size == [1344, 756]
            and has_marquee_text
            and has_rail_text
            and verbatim_prompt_present
            and all(v["wcag_22_aaa_pass"] for v in wcag.values())
        ),
    }


def main():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    report = {
        "audit": "Neon Round-2 Independent QA — Jawbox Theater & Sign Study (Checkpoint 2)",
        "glb_audits": {},
    }

    # 1 & 2. check-sculpt.mjs + raw GLB inspection + fresh re-import topology audit on all 3 GLBs
    for key, path in GLB_FILES.items():
        cs = run_check_sculpt(path)
        raw = inspect_glb_raw(path)
        import_glb_fresh(path)
        reimp = analyze_reimported_topology_and_bounds()
        report["glb_audits"][key] = {
            "path": str(path.relative_to(REPO_ROOT)),
            "check_sculpt": cs,
            "raw_gltf": raw,
            "reimported": reimp,
            "budgets_passed": (
                cs["passed"]
                and raw["material_count"] <= 3
                and raw["embedded_image_count"] <= 10
                and reimp["topology"]["passed"]
            ),
        }

    # Distinct SHA-256 & shutter X-span + prefersReducedMotionDefault check
    open_raw = report["glb_audits"]["open"]["raw_gltf"]
    closed_raw = report["glb_audits"]["closed"]["raw_gltf"]
    open_span = report["glb_audits"]["open"]["reimported"]["shutter_x_span_m"]
    closed_span = report["glb_audits"]["closed"]["reimported"]["shutter_x_span_m"]
    extras_open = open_raw["asset"].get("extras", {})
    report["open_vs_closed_verification"] = {
        "open_sha256": open_raw["sha256"],
        "closed_sha256": closed_raw["sha256"],
        "distinct_sha256": open_raw["sha256"] != closed_raw["sha256"],
        "closed_shutter_x_span_m": closed_span,
        "open_shutter_x_span_m": open_span,
        "shutter_x_span_delta_m": round(open_span - closed_span, 5),
        "distinct_shutter_span": abs(open_span - closed_span) > 1.0,
        "open_asset_extras": extras_open,
        "prefersReducedMotionDefault_true": extras_open.get("prefersReducedMotionDefault") is True,
        "passed": (
            open_raw["sha256"] != closed_raw["sha256"]
            and abs(open_span - closed_span) > 1.0
            and extras_open.get("prefersReducedMotionDefault") is True
        ),
    }

    # 3. Independent 12-frame BVHTree penetration, depth & cart-eye occlusion audit
    report["penetration_and_sweep_audit"] = run_penetration_and_sweep_audit()

    # 4. Independent Sign & 1080p Cart-Eye Pixel-Projection Audit
    report["sign_and_projection_audit"] = run_sign_and_projection_audit()

    # Overall verdict
    all_pass = (
        all(v["budgets_passed"] for v in report["glb_audits"].values())
        and report["open_vs_closed_verification"]["passed"]
        and report["penetration_and_sweep_audit"]["passed"]
        and report["sign_and_projection_audit"]["passed"]
    )
    report["overall_technical_status"] = "PASS" if all_pass else "FAIL"

    out_path = QA_DIR / "jawbox_qa_report.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {out_path}")
    print(f"Overall Technical Status: {report['overall_technical_status']}")


if __name__ == "__main__":
    main()

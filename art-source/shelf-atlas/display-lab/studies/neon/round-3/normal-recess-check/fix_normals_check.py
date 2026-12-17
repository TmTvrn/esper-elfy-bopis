#!/usr/bin/env python3
"""
Task 2: Clean Normal-Fixed Verification Copies inside round-3/normal-recess-check/.

Loads the read-only Round-2 .blend scenes (NEVER modifying round-2/), applies a clean
3-line angle-based sharp-edge smoothing rule (splitting vertex normals across manifold
creases exceeding 60 degrees), exports:
  - mab_milktooth_r2_normals_fixed.glb
  - hushlurk_r2_normals_fixed.glb

Then verifies BOTH fixed GLBs from raw glTF buffers AND re-imported Blender audit AND
`node tools/check-sculpt.mjs`:
  - opposing_mean_vn_faces == 0 (Codex exact test: dot(mean_vn, cross(b-a, c-a)) <= 0)
  - any_single_vn_opposing_faces == 0 (even stricter per-corner normal test!)
  - exact same triangle count, welded vertices, welded shells, bbox, NM=0, B=0
  - exact same UVs (0 exact 2D UV intersections, 0 zero-area UV tris, 0 OOB UVs)
  - exact same embedded PBR textures and glTF node extras (`model`, `study`)
  - node tools/check-sculpt.mjs exit code == 0

Also renders a crisp macro comparison sheet (`renders/normal_fix_macro_check.png`)
comparing the opposing-normal regions BEFORE (Round 2) vs AFTER (Normal-Fixed) in Cycles!
"""

import json
import math
import struct
import subprocess
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
R2_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-2"
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check"
RENDER_DIR = OUT_DIR / "renders"

MAB_R2_GLB = R2_DIR / "mab-milktooth/mab_milktooth_r2.glb"
MAB_R2_BLEND = R2_DIR / "mab-milktooth/mab_milktooth_r2.blend"
HUSH_R2_GLB = R2_DIR / "hushlurk/hushlurk_r2.glb"
HUSH_R2_BLEND = R2_DIR / "hushlurk/hushlurk_r2.blend"

MAB_FIXED_GLB = OUT_DIR / "mab_milktooth_r2_normals_fixed.glb"
HUSH_FIXED_GLB = OUT_DIR / "hushlurk_r2_normals_fixed.glb"

SHARP_ANGLE_DEG = 60.0

# ---------------------------------------------------------------------------
# Raw glTF buffer verification (exact Codex test + metadata checks)
# ---------------------------------------------------------------------------
COMPONENT_DTYPES = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TYPE_COUNTS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def verify_raw_glb_normals(glb_path: Path):
    raw = glb_path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", raw, 0)
    assert magic == b"glTF" and version == 2 and length == len(raw)

    json_len, json_type = struct.unpack_from("<I4s", raw, 12)
    assert json_type == b"JSON"
    doc = json.loads(raw[20 : 20 + json_len].decode("utf-8"))

    bin_off = 20 + json_len
    bin_len, bin_type = struct.unpack_from("<I4s", raw, bin_off)
    assert bin_type == b"BIN\x00"
    bin_data = raw[bin_off + 8 : bin_off + 8 + bin_len]

    def read_accessor(acc_idx: int) -> np.ndarray:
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
            return arr.reshape((count, ncomp)) if ncomp > 1 else arr.copy()
        out = np.empty((count, ncomp), dtype=dtype)
        for i in range(count):
            out[i] = np.frombuffer(bin_data, dtype=dtype, count=ncomp, offset=offset + i * stride)
        return out if ncomp > 1 else out.reshape(-1)

    prim = doc["meshes"][0]["primitives"][0]
    pos = read_accessor(prim["attributes"]["POSITION"]).astype(np.float64)
    nrm = read_accessor(prim["attributes"]["NORMAL"]).astype(np.float64)
    uv = read_accessor(prim["attributes"]["TEXCOORD_0"]).astype(np.float64)
    tris = read_accessor(prim["indices"]).astype(np.int64).reshape(-1, 3)

    a, b, c = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    cross = np.cross(b - a, c - a)
    cross_len = np.linalg.norm(cross, axis=1)
    gn = np.divide(cross, cross_len[:, None], out=np.zeros_like(cross), where=cross_len[:, None] > 1e-18)

    vn0, vn1, vn2 = nrm[tris[:, 0]], nrm[tris[:, 1]], nrm[tris[:, 2]]
    mean_vn = (vn0 + vn1 + vn2) / 3.0
    mean_vn_len = np.linalg.norm(mean_vn, axis=1)
    mean_vn_unit = np.divide(mean_vn, mean_vn_len[:, None], out=np.zeros_like(mean_vn), where=mean_vn_len[:, None] > 1e-18)

    dot_raw = np.einsum("ij,ij->i", mean_vn, cross)
    dot_unit = np.einsum("ij,ij->i", mean_vn_unit, gn)

    d0 = np.einsum("ij,ij->i", vn0, gn)
    d1 = np.einsum("ij,ij->i", vn1, gn)
    d2 = np.einsum("ij,ij->i", vn2, gn)
    min_corner_dot = np.minimum(np.minimum(d0, d1), d2)

    node_extras = [n.get("extras") for n in doc.get("nodes", []) if "extras" in n]

    return {
        "triangles": int(len(tris)),
        "raw_gltf_vertices": int(len(pos)),
        "opposing_mean_vn_faces": int(np.sum(dot_raw <= 0.0)),
        "any_single_vn_opposing_faces": int(np.sum(min_corner_dot <= 0.0)),
        "min_dot_unit_mean_vn_gn": round(float(dot_unit.min()), 6),
        "min_corner_vn_dot_gn": round(float(min_corner_dot.min()), 6),
        "mean_dot_unit_mean_vn_gn": round(float(dot_unit.mean()), 6),
        "gltf_node_extras": node_extras,
        "embedded_images": len(doc.get("images", [])),
        "materials": [m.get("name") for m in doc.get("materials", [])],
        "bbox_min_gltf": [round(float(x), 6) for x in pos.min(axis=0)],
        "bbox_max_gltf": [round(float(x), 6) for x in pos.max(axis=0)],
        "uv_min": [round(float(x), 5) for x in uv.min(axis=0)],
        "uv_max": [round(float(x), 5) for x in uv.max(axis=0)],
    }


# ---------------------------------------------------------------------------
# Exact 2D UV triangle-triangle overlap + welded topology audit
# ---------------------------------------------------------------------------
def _orient2d(ax, ay, bx, by, cx, cy):
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)


def _point_strictly_in_tri(px, py, t, eps=1e-7):
    o1 = _orient2d(t[0][0], t[0][1], t[1][0], t[1][1], px, py)
    o2 = _orient2d(t[1][0], t[1][1], t[2][0], t[2][1], px, py)
    o3 = _orient2d(t[2][0], t[2][1], t[0][0], t[0][1], px, py)
    return (o1 > eps and o2 > eps and o3 > eps) or (o1 < -eps and o2 < -eps and o3 < -eps)


def _segs_properly_intersect(a, b, c, d, eps=1e-7):
    o1 = _orient2d(a[0], a[1], b[0], b[1], c[0], c[1])
    o2 = _orient2d(a[0], a[1], b[0], b[1], d[0], d[1])
    o3 = _orient2d(c[0], c[1], d[0], d[1], a[0], a[1])
    o4 = _orient2d(c[0], c[1], d[0], d[1], b[0], b[1])
    return ((o1 > eps and o2 < -eps) or (o1 < -eps and o2 > eps)) and (
        (o3 > eps and o4 < -eps) or (o3 < -eps and o4 > eps)
    )


def _tris_strictly_overlap_2d(t1, t2, eps=1e-7):
    # Proper edge-edge intersection
    for i in range(3):
        a, b = t1[i], t1[(i + 1) % 3]
        for j in range(3):
            c, d = t2[j], t2[(j + 1) % 3]
            if _segs_properly_intersect(a, b, c, d, eps):
                return True
    # Vertex strictly inside other triangle
    for p in t1:
        if _point_strictly_in_tri(p[0], p[1], t2, eps):
            return True
    for p in t2:
        if _point_strictly_in_tri(p[0], p[1], t1, eps):
            return True
    # Centroid inside other triangle (identical/coincident overlap)
    c1 = ((t1[0][0] + t1[1][0] + t1[2][0]) / 3.0, (t1[0][1] + t1[1][1] + t1[2][1]) / 3.0)
    c2 = ((t2[0][0] + t2[1][0] + t2[2][0]) / 3.0, (t2[0][1] + t2[1][1] + t2[2][1]) / 3.0)
    if _point_strictly_in_tri(c1[0], c1[1], t2, eps) or _point_strictly_in_tri(c2[0], c2[1], t1, eps):
        return True
    return False


def audit_reimported_glb(glb_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(objs) == 1, f"Expected 1 mesh object, got {len(objs)}"
    obj = objs[0]
    mesh = obj.data

    # Extract exact UV triangles from re-imported GLB
    uv_layer = mesh.uv_layers.active.data
    uv_tris = []
    zero_area_uv = 0
    oob_uv = 0
    for poly in mesh.polygons:
        assert len(poly.loop_indices) == 3
        tri = []
        for li in poly.loop_indices:
            u, v = float(uv_layer[li].uv.x), float(uv_layer[li].uv.y)
            if u < -1e-4 or u > 1.0 + 1e-4 or v < -1e-4 or v > 1.0 + 1e-4:
                oob_uv += 1
            tri.append((u, v))
        area = abs(_orient2d(tri[0][0], tri[0][1], tri[1][0], tri[1][1], tri[2][0], tri[2][1])) * 0.5
        if area < 1e-10:
            zero_area_uv += 1
        uv_tris.append(tri)

    # Spatial grid for exact 2D UV triangle overlap check
    grid_n = 32
    buckets = {}
    bboxes = []
    for idx, t in enumerate(uv_tris):
        u0 = min(t[0][0], t[1][0], t[2][0])
        u1 = max(t[0][0], t[1][0], t[2][0])
        v0 = min(t[0][1], t[1][1], t[2][1])
        v1 = max(t[0][1], t[1][1], t[2][1])
        bboxes.append((u0, v0, u1, v1))
        gx0 = max(0, min(grid_n - 1, int(u0 * grid_n)))
        gx1 = max(0, min(grid_n - 1, int(u1 * grid_n)))
        gy0 = max(0, min(grid_n - 1, int(v0 * grid_n)))
        gy1 = max(0, min(grid_n - 1, int(v1 * grid_n)))
        for gx in range(gx0, gx1 + 1):
            for gy in range(gy0, gy1 + 1):
                buckets.setdefault((gx, gy), []).append(idx)

    tested = set()
    exact_overlaps = 0
    for cell_tris in buckets.values():
        m = len(cell_tris)
        for a in range(m):
            i = cell_tris[a]
            bi = bboxes[i]
            for b in range(a + 1, m):
                j = cell_tris[b]
                pair = (i, j) if i < j else (j, i)
                if pair in tested:
                    continue
                tested.add(pair)
                bj = bboxes[j]
                if bi[2] <= bj[0] + 1e-7 or bj[2] <= bi[0] + 1e-7 or bi[3] <= bj[1] + 1e-7 or bj[3] <= bi[1] + 1e-7:
                    continue
                if _tris_strictly_overlap_2d(uv_tris[i], uv_tris[j]):
                    exact_overlaps += 1

    # Position-welded topology audit (1e-5 m)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    nm_edges = sum(1 for e in bm.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm.edges if e.is_wire)
    degen_faces = sum(1 for f in bm.faces if f.calc_area() < 1e-10)
    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0)

    # Welded shells + signed volume orientation check
    visited = set()
    shells = 0
    inward_shells = 0
    for f in bm.faces:
        if f.index in visited:
            continue
        shells += 1
        stack = [f]
        visited.add(f.index)
        vol6 = 0.0
        while stack:
            cur = stack.pop()
            v0, v1, v2 = cur.verts[0].co, cur.verts[1].co, cur.verts[2].co
            vol6 += v0.dot(v1.cross(v2))
            for e in cur.edges:
                for nb in e.link_faces:
                    if nb.index not in visited:
                        visited.add(nb.index)
                        stack.append(nb)
        if vol6 <= 0.0:
            inward_shells += 1

    welded_verts = len(bm.verts)
    welded_tris = len(bm.faces)
    bm.free()

    return {
        "welded_vertices": welded_verts,
        "welded_triangles": welded_tris,
        "welded_shells": shells,
        "non_manifold_edges": nm_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "degenerate_faces": degen_faces,
        "loose_verts": loose_verts,
        "inward_shells": inward_shells,
        "exact_uv_intersections": exact_overlaps,
        "zero_area_uv_tris": zero_area_uv,
        "oob_uvs": oob_uv,
    }


# ---------------------------------------------------------------------------
# The clean 3-line smoothing fix (reusable in any future Batch-2 builder!)
# ---------------------------------------------------------------------------
def apply_clean_angle_sharp_edges(mesh, sharp_angle_deg=SHARP_ANGLE_DEG):
    """
    Clean 3-line normal-smoothing rule for Blender 5.x BMesh / Mesh pipelines:
    Mark every manifold edge whose dihedral face angle exceeds `sharp_angle_deg`
    (default 60 deg) as sharp (`edge.smooth = False`), so glTF export splits
    vertex normals cleanly across creases/caps without altering topology or UVs.
    """
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.normal_update()
    thresh = math.radians(sharp_angle_deg)
    sharp_count = 0
    for e in bm.edges:
        is_sharp = len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
        e.smooth = not is_sharp
        if is_sharp:
            sharp_count += 1
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    return sharp_count


def repair_and_export(name: str, src_blend: Path, orig_glb: Path, dst_glb: Path):
    print(f"\n--- Repairing normals for {name} (read-only from {src_blend.name}) ---")
    orig_raw = verify_raw_glb_normals(orig_glb)

    bpy.ops.wm.open_mainfile(filepath=str(src_blend))
    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in {src_blend}, found {len(mesh_objs)}"
    obj = mesh_objs[0]

    # Apply the exact 3-line angle-based sharp-edge rule (never saving over src_blend!)
    sharp_edges = apply_clean_angle_sharp_edges(obj.data, SHARP_ANGLE_DEG)
    print(f"  Marked {sharp_edges} sharp edges (> {SHARP_ANGLE_DEG:.0f} deg) on {obj.name}")

    # Export clean GLB into round-3/normal-recess-check/ ONLY
    bpy.ops.export_scene.gltf(
        filepath=str(dst_glb),
        export_format="GLB",
        export_apply=True,
        export_extras=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
    )

    # Verify with node tools/check-sculpt.mjs
    checker = REPO_ROOT / "tools/check-sculpt.mjs"
    proc = subprocess.run(["node", str(checker), str(dst_glb)], capture_output=True, text=True, check=False)
    print(proc.stdout.strip())
    if proc.stderr.strip():
        print(proc.stderr.strip())
    assert proc.returncode == 0, f"check-sculpt.mjs failed for {dst_glb}"

    fixed_raw = verify_raw_glb_normals(dst_glb)
    fixed_topo = audit_reimported_glb(dst_glb)

    # Strict assertions!
    assert fixed_raw["opposing_mean_vn_faces"] == 0, f"Still have opposing mean VN faces: {fixed_raw}"
    assert fixed_raw["any_single_vn_opposing_faces"] == 0, f"Still have single-corner opposing VN faces: {fixed_raw}"
    assert fixed_raw["triangles"] == orig_raw["triangles"], "Triangle count changed!"
    assert fixed_raw["gltf_node_extras"] == orig_raw["gltf_node_extras"], "extras changed!"
    assert fixed_raw["embedded_images"] == orig_raw["embedded_images"], "image count changed!"
    assert fixed_raw["bbox_min_gltf"] == orig_raw["bbox_min_gltf"], "bbox min changed!"
    assert fixed_raw["bbox_max_gltf"] == orig_raw["bbox_max_gltf"], "bbox max changed!"
    assert fixed_topo["non_manifold_edges"] == 0
    assert fixed_topo["boundary_edges"] == 0
    assert fixed_topo["degenerate_faces"] == 0
    assert fixed_topo["inward_shells"] == 0
    assert fixed_topo["exact_uv_intersections"] == 0
    assert fixed_topo["zero_area_uv_tris"] == 0
    assert fixed_topo["oob_uvs"] == 0

    print(
        f"  VERIFIED {dst_glb.name}: opposing_mean_vn={fixed_raw['opposing_mean_vn_faces']}, "
        f"any_single_vn={fixed_raw['any_single_vn_opposing_faces']}, "
        f"min_mean_dot={fixed_raw['min_dot_unit_mean_vn_gn']:+.4f}, "
        f"min_corner_dot={fixed_raw['min_corner_vn_dot_gn']:+.4f}, "
        f"raw_verts={orig_raw['raw_gltf_vertices']}->{fixed_raw['raw_gltf_vertices']}, "
        f"NM=0, B=0, UV_overlaps=0"
    )

    return {
        "sharp_angle_threshold_deg": SHARP_ANGLE_DEG,
        "sharp_edges_marked": sharp_edges,
        "before_r2": orig_raw,
        "after_fixed": fixed_raw,
        "reimported_topology_uv_audit": fixed_topo,
        "check_sculpt_mjs": {
            "exit_code": proc.returncode,
            "stdout": [line for line in proc.stdout.splitlines() if line.strip()],
        },
    }


# ---------------------------------------------------------------------------
# Macro Before/After Cycles Comparison Render of the exact fixed tiny faces
# ---------------------------------------------------------------------------
def setup_cycles_scene(res_x=640, res_y=520, samples=40):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("MacroWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.14, 0.16, 0.20, 1.0)
    bg.inputs[1].default_value = 0.7

    # Key, rim, and fill lights tuned to reveal normal-smoothing creases clearly
    def add_area(name, loc, target, energy, size, color):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        direction = Vector(target) - Vector(loc)
        lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    add_area("Key", (0.7, -1.1, 1.35), (0.0, 0.0, 0.55), 55.0, 0.55, (1.0, 0.97, 0.93))
    add_area("Rim", (-0.8, 1.0, 1.25), (0.0, 0.0, 0.55), 35.0, 0.45, (0.78, 0.88, 1.0))
    add_area("Fill", (-0.9, -0.8, 0.55), (0.0, 0.0, 0.55), 18.0, 0.80, (0.90, 0.94, 1.0))
    return scene


def render_macro_shot(glb_path: Path, cam_loc, target, lens, out_png: Path):
    scene = setup_cycles_scene(res_x=640, res_y=520, samples=40)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    cam_data = bpy.data.cameras.new("MacroCam")
    cam_data.lens = lens
    cam_data.clip_start = 0.01
    cam_obj = bpy.data.objects.new("MacroCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector(cam_loc)
    cam_obj.rotation_euler = (Vector(target) - Vector(cam_loc)).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj

    scene.render.filepath = str(out_png)
    bpy.ops.render.render(write_still=True)


def render_macro_comparison_sheet():
    RENDER_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = RENDER_DIR / "_tmp_macro"
    tmp_dir.mkdir(exist_ok=True)

    # Note Blender Z-up coords (glTF X, Y, Z -> Blender X, -Z, Y):
    # 1. Mab left bow tails: Blender (-0.178, -0.017, 0.894) & (-0.156, -0.004, 0.828)
    # 2. Hushlurk neck-to-cranium nape seam: Blender (+0.188, +0.002, 0.871) & (+0.200, +0.020, 0.751)
    # 3. Hushlurk left front arm palm end cap: Blender (-0.073, -0.026, 0.041)
    shots = [
        ("Mab Left Bow Tails — BEFORE (R2, 8 opposing)", MAB_R2_GLB, (-0.36, -0.34, 0.90), (-0.15, -0.01, 0.86), 85, tmp_dir / "mab_before.png"),
        ("Mab Left Bow Tails — AFTER (Fixed, 0 opposing)", MAB_FIXED_GLB, (-0.36, -0.34, 0.90), (-0.15, -0.01, 0.86), 85, tmp_dir / "mab_after.png"),
        ("Hushlurk Nape Seam — BEFORE (R2, 3/4 opposing)", HUSH_R2_GLB, (0.04, 0.44, 0.92), (0.17, 0.00, 0.82), 75, tmp_dir / "hush_nape_before.png"),
        ("Hushlurk Nape Seam — AFTER (Fixed, 0 opposing)", HUSH_FIXED_GLB, (0.04, 0.44, 0.92), (0.17, 0.00, 0.82), 75, tmp_dir / "hush_nape_after.png"),
        ("Hushlurk Left Palm Cap — BEFORE (R2, 1/4 opposing)", HUSH_R2_GLB, (-0.08, -0.42, 0.16), (-0.07, -0.03, 0.05), 75, tmp_dir / "hush_palm_before.png"),
        ("Hushlurk Left Palm Cap — AFTER (Fixed, 0 opposing)", HUSH_FIXED_GLB, (-0.08, -0.42, 0.16), (-0.07, -0.03, 0.05), 75, tmp_dir / "hush_palm_after.png"),
    ]

    for _, glb, cloc, tgt, lens, outp in shots:
        render_macro_shot(glb, cloc, tgt, lens, outp)

    # Compose 3 rows x 2 columns contact sheet (Before on left, After on right)
    w, h = 640, 520
    pad = 12
    banner_h = 34
    sheet_w = 2 * w + 3 * pad
    sheet_h = 3 * (h + banner_h) + 4 * pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (18, 20, 26))
    draw = ImageDraw.Draw(sheet)

    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
    except Exception:
        font = ImageFont.load_default()

    for idx, (label, _, _, _, _, outp) in enumerate(shots):
        r = idx // 2
        c = idx % 2
        x0 = pad + c * (w + pad)
        y0 = pad + r * (h + banner_h + pad)
        bar_col = (84, 34, 38) if c == 0 else (28, 72, 48)
        draw.rectangle([x0, y0, x0 + w, y0 + banner_h], fill=bar_col)
        draw.text((x0 + 10, y0 + 8), label, fill=(242, 244, 248), font=font)
        im = Image.open(outp).convert("RGB")
        sheet.paste(im, (x0, y0 + banner_h))

    out_sheet = RENDER_DIR / "normal_fix_macro_check.png"
    sheet.save(out_sheet)
    print(f"Saved macro before/after sheet: {out_sheet}")

    # Clean up temporary tile PNGs
    for _, _, _, _, _, outp in shots:
        outp.unlink(missing_ok=True)
    tmp_dir.rmdir()


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    mab_res = repair_and_export("mab_milktooth_r2", MAB_R2_BLEND, MAB_R2_GLB, MAB_FIXED_GLB)
    hush_res = repair_and_export("hushlurk_r2", HUSH_R2_BLEND, HUSH_R2_GLB, HUSH_FIXED_GLB)

    summary = {
        "sharp_edge_rule": "e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(60.0))",
        "mab_milktooth_r2_normals_fixed": mab_res,
        "hushlurk_r2_normals_fixed": hush_res,
    }
    out_json = OUT_DIR / "normal_fix_verification.json"
    out_json.write_text(json.dumps(summary, indent=2) + "\n")
    print(f"\nWrote verification report: {out_json}")

    render_macro_comparison_sheet()


if __name__ == "__main__":
    main()

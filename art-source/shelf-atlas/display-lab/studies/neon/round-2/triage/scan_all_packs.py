#!/usr/bin/env python3
"""
Neon Round-2 Next-Candidates Forensic Scanner (Lane 4)
Scans EVERY mesh across station.glb, loop.glb, attic.glb, and collectibles.glb
directly from the raw GLB binary buffers (so back-to-back double-sided faces
are NEVER silently dropped by Blender's glTF importer!), uses bpy/mathutils
KDTree + BVHTree for exact 1e-5 welding and 1.5 cm floating-fragment surface
gap detection, joins with `node art-source/shelf-atlas/display-lab/tools/casting.mjs --json`
and `casting/roster.tsv`, computes transparent Defect / Prominence / Cost scores,
and writes:
  - all_models_audit.json
  - candidates_ranked.json
"""

import csv
import json
import logging
import math
import os
import struct
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

logging.disable(logging.CRITICAL)

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
DISPLAY_LAB = REPO_ROOT / "art-source/shelf-atlas/display-lab"
SCENERY_DIR = DISPLAY_LAB / "scenery"
REFS_DIR = DISPLAY_LAB / "casting/refs"
ROSTER_TSV = DISPLAY_LAB / "casting/roster.tsv"
CASTING_MJS = DISPLAY_LAB / "tools/casting.mjs"
OUT_DIR = DISPLAY_LAB / "studies/neon/round-2/triage"

PACKS = [
    "station.glb",
    "loop.glb",
    "attic.glb",
    "collectibles.glb",
]

EXCLUDED_MODELS = {
    "wax_wailer": "Owned by Codex (Drippet)",
    "bell_crawler": "Owned by Codex (Crawling Bell / Ashen Tollbeast)",
    "peony": "Owned by Codex (Peony)",
    "brack": "Owned by Codex (Brack)",
    "mab_milktooth": "Already in Neon Pilot Round 1/2 (Mab Milktooth)",
    "seam_stalker": "Already in Neon Pilot Round 1/2 (Hushlurk)",
}

WELD_EPS = 1e-5
FLOAT_DIST_M = 0.015  # 1.5 cm in normalized 1.0 m mesh space

CT_MAP = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TC_MAP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

ROSTER_CONCERN_KEYWORDS = (
    "vanish", "disappear", "obscure", "lost", "crowd", "compete",
    "too organic", "too lifelike", "clinical", "cradle", "poorly",
    "hide", "dwarfs", "eclipse", "tiny", "thin", "spindly", "floating",
    "detached", "dangling", "tangled", "translucent", "filaments", "wire",
)


class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1


def load_casting_data() -> dict:
    raw = subprocess.check_output(
        ["node", str(CASTING_MJS), "--json"],
        cwd=str(REPO_ROOT),
        text=True,
    )
    items = json.loads(raw)
    return {item["id"]: item for item in items}


def load_roster_tsv() -> dict:
    roster = {}
    with open(ROSTER_TSV, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f, delimiter="\t")
        for row in reader:
            mid = (row.get("model") or "").strip()
            if mid:
                roster[mid] = {
                    "name": (row.get("name") or "").strip(),
                    "source": (row.get("source") or "").strip(),
                    "review": (row.get("first review") or "").strip(),
                    "department": (row.get("proposed department") or "").strip(),
                    "notes": (row.get("visual observation") or "").strip(),
                }
    return roster


def read_glb_chunks(path: Path):
    with open(path, "rb") as f:
        magic, _ver, _length = struct.unpack("<4sII", f.read(12))
        assert magic == b"glTF", f"Not a valid GLB: {path}"
        clen, _ctype = struct.unpack("<I4s", f.read(8))
        gltf = json.loads(f.read(clen))
        blen, _btype = struct.unpack("<I4s", f.read(8))
        bin_data = f.read(blen)
    return gltf, bin_data


def get_accessor_array(gltf: dict, bin_data: bytes, acc_idx: int) -> np.ndarray:
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    dt = CT_MAP[acc["componentType"]]
    nc = TC_MAP[acc["type"]]
    cnt = acc["count"]
    stride = bv.get("byteStride")
    item_bytes = np.dtype(dt).itemsize * nc
    if stride and stride != item_bytes:
        raw = np.frombuffer(bin_data, dtype=np.uint8, count=cnt * stride, offset=off)
        raw = raw.reshape(cnt, stride)[:, :item_bytes]
        arr = np.frombuffer(raw.tobytes(), dtype=dt)
    else:
        arr = np.frombuffer(bin_data, dtype=dt, count=cnt * nc, offset=off)
    if acc.get("normalized"):
        ct = acc["componentType"]
        if ct == 5120:    # BYTE
            arr = np.maximum(arr.astype(np.float64) / 127.0, -1.0)
        elif ct == 5121:  # UNSIGNED_BYTE
            arr = arr.astype(np.float64) / 255.0
        elif ct == 5122:  # SHORT
            arr = np.maximum(arr.astype(np.float64) / 32767.0, -1.0)
        elif ct == 5123:  # UNSIGNED_SHORT
            arr = arr.astype(np.float64) / 65535.0
    return arr.reshape(cnt, nc) if nc > 1 else arr


def analyze_raw_mesh(name: str, gltf: dict, bin_data: bytes, mesh_def: dict, pack_name: str) -> dict:
    prims = mesh_def.get("primitives", [])
    pos_parts = []
    tri_parts = []
    uv_layers = 0
    color_attrs = []
    mat_indices = set()
    vert_offset = 0

    for p in prims:
        attrs = p.get("attributes", {})
        if "POSITION" not in attrs:
            continue
        pos = get_accessor_array(gltf, bin_data, attrs["POSITION"]).astype(np.float64)
        # Convert glTF Y-up (x, y, z) -> Blender Z-up (x, -z, y) for consistent reporting
        pos_b = np.column_stack([pos[:, 0], -pos[:, 2], pos[:, 1]])
        if "indices" in p:
            idx = get_accessor_array(gltf, bin_data, p["indices"]).astype(np.int64).reshape(-1, 3)
        else:
            idx = np.arange(len(pos_b), dtype=np.int64).reshape(-1, 3)
        pos_parts.append(pos_b)
        tri_parts.append(idx + vert_offset)
        vert_offset += len(pos_b)

        uv_layers = max(uv_layers, sum(1 for k in attrs if k.startswith("TEXCOORD_")))
        for k in attrs:
            if k.startswith("COLOR_") and k not in color_attrs:
                color_attrs.append(k)
        if "material" in p:
            mat_indices.add(p["material"])

    coords = np.vstack(pos_parts) if pos_parts else np.zeros((0, 3), dtype=np.float64)
    tris = np.vstack(tri_parts) if tri_parts else np.zeros((0, 3), dtype=np.int64)

    n_verts = len(coords)
    n_tris = len(tris)

    if n_verts == 0 or n_tris == 0:
        return {
            "id": name, "pack": pack_name, "raw_vertices": n_verts, "welded_vertices": 0,
            "vert_bloat_ratio": 1.0, "raw_triangles": n_tris, "unique_triangles": 0,
            "duplicate_face_ratio": 0.0, "back_to_back_pairs": 0, "uv_layers": uv_layers,
            "color_attributes": color_attrs, "materials": len(mat_indices),
            "raw_non_manifold_edges": 0, "raw_boundary_edges": 0,
            "welded_edges": 0, "welded_non_manifold_edges": 0, "welded_boundary_edges": 0,
            "welded_over_manifold_edges": 0, "welded_non_manifold_ratio": 0.0,
            "degenerate_faces": 0, "loose_verts": n_verts, "connected_components": 0,
            "floating_fragments": 0, "detached_from_main_gt_1_5cm": 0,
            "tiny_floating_scraps": 0, "max_fragment_gap_m": 0.0,
            "main_shell_tri_ratio": 0.0, "inward_normal_ratio": 0.0,
            "bbox_min": [0.0, 0.0, 0.0], "bbox_max": [0.0, 0.0, 0.0], "dimensions": [0.0, 0.0, 0.0],
        }

    bbox_min = coords.min(axis=0)
    bbox_max = coords.max(axis=0)
    dims = bbox_max - bbox_min
    centroid = coords.mean(axis=0)

    # Loose verts on raw triangles
    used_mask = np.zeros(n_verts, dtype=bool)
    used_mask[tris.ravel()] = True
    loose_verts = int(np.sum(~used_mask))

    # Raw triangle areas, normals, inward-normal ratio
    v0 = coords[tris[:, 0]]
    v1 = coords[tris[:, 1]]
    v2 = coords[tris[:, 2]]
    cross = np.cross(v1 - v0, v2 - v0)
    norms_len = np.linalg.norm(cross, axis=1)
    areas = 0.5 * norms_len
    degenerate_area_faces = int(np.sum(areas < 1e-10))

    tri_centers = (v0 + v1 + v2) / 3.0
    dots = np.einsum("ij,ij->i", cross, tri_centers - centroid)
    inward_normal_ratio = float(np.sum(dots < 0.0) / n_tris)

    # Raw edge manifoldness (before welding)
    raw_edge_counts = Counter()
    for a, b, c in tris.tolist():
        raw_edge_counts[(a, b) if a < b else (b, a)] += 1
        raw_edge_counts[(b, c) if b < c else (c, b)] += 1
        raw_edge_counts[(c, a) if c < a else (a, c)] += 1
    raw_boundary_edges = sum(1 for cnt in raw_edge_counts.values() if cnt == 1)
    raw_non_manifold_edges = sum(1 for cnt in raw_edge_counts.values() if cnt != 2)

    # Exact 1e-5 position welding via KDTree + UnionFind
    kd_raw = KDTree(n_verts)
    for i in range(n_verts):
        kd_raw.insert(Vector(coords[i].tolist()), i)
    kd_raw.balance()

    uf_weld = UnionFind(n_verts)
    for i in range(n_verts):
        for (_co, j, _dist) in kd_raw.find_range(Vector(coords[i].tolist()), WELD_EPS):
            if j > i:
                uf_weld.union(i, j)

    root_to_wid = {}
    vert_to_wid = [0] * n_verts
    wid_coords_accum = []
    wid_counts = []
    for i in range(n_verts):
        r = uf_weld.find(i)
        wid = root_to_wid.get(r)
        if wid is None:
            wid = len(root_to_wid)
            root_to_wid[r] = wid
            wid_coords_accum.append(coords[i].copy())
            wid_counts.append(1)
        else:
            wid_coords_accum[wid] += coords[i]
            wid_counts[wid] += 1
        vert_to_wid[i] = wid

    welded_vertices = len(root_to_wid)
    welded_coords = [
        Vector((wid_coords_accum[w] / wid_counts[w]).tolist())
        for w in range(welded_vertices)
    ]

    # Analyze welded triangles: unique faces, back-to-back pairs, connected components
    unique_unordered = set()
    directed_orientations = defaultdict(set)
    welded_degen_faces = 0
    unique_tris_list = []

    uf_comp = UnionFind(welded_vertices)
    vert_has_face = [False] * welded_vertices

    for a_raw, b_raw, c_raw in tris.tolist():
        a, b, c = vert_to_wid[a_raw], vert_to_wid[b_raw], vert_to_wid[c_raw]
        if a == b or b == c or c == a:
            welded_degen_faces += 1
            continue
        vert_has_face[a] = True
        vert_has_face[b] = True
        vert_has_face[c] = True
        uf_comp.union(a, b)
        uf_comp.union(b, c)

        key = tuple(sorted((a, b, c)))
        m = min(a, b, c)
        if a == m:
            cyc = (a, b, c)
        elif b == m:
            cyc = (b, c, a)
        else:
            cyc = (c, a, b)
        orient = 1 if cyc[1] < cyc[2] else -1
        directed_orientations[key].add(orient)

        if key not in unique_unordered:
            unique_unordered.add(key)
            unique_tris_list.append((a, b, c))

    unique_triangles = len(unique_unordered)
    degenerate_faces = max(degenerate_area_faces, welded_degen_faces)
    duplicate_face_ratio = max(0.0, 1.0 - (unique_triangles / n_tris))
    back_to_back_pairs = sum(1 for s in directed_orientations.values() if len(s) == 2)

    # Welded edge manifoldness on unique welded triangles
    edge_counts = Counter()
    for a, b, c in unique_tris_list:
        edge_counts[(a, b) if a < b else (b, a)] += 1
        edge_counts[(b, c) if b < c else (c, b)] += 1
        edge_counts[(c, a) if c < a else (a, c)] += 1

    welded_edges = len(edge_counts)
    welded_boundary_edges = sum(1 for cnt in edge_counts.values() if cnt == 1)
    welded_over_manifold_edges = sum(1 for cnt in edge_counts.values() if cnt > 2)
    welded_non_manifold_edges = welded_boundary_edges + welded_over_manifold_edges

    # Connected components (after 1e-5 weld)
    comp_verts = defaultdict(list)
    for w in range(welded_vertices):
        if vert_has_face[w]:
            comp_verts[uf_comp.find(w)].append(w)

    comp_tris = defaultdict(list)
    for tri in unique_tris_list:
        comp_tris[uf_comp.find(tri[0])].append(tri)

    comp_roots_sorted = sorted(
        comp_tris.keys(),
        key=lambda r: (len(comp_tris[r]), len(comp_verts[r])),
        reverse=True,
    )
    connected_components = len(comp_roots_sorted)

    floating_fragments = 0
    detached_from_main = 0
    tiny_floating_scraps = 0
    max_fragment_gap_m = 0.0
    main_shell_tri_ratio = (
        len(comp_tris[comp_roots_sorted[0]]) / unique_triangles
        if connected_components > 0 and unique_triangles > 0
        else 0.0
    )

    if connected_components > 1:
        root_to_cid = {r: idx for idx, r in enumerate(comp_roots_sorted)}
        wid_to_cid = [-1] * welded_vertices
        active_wids = []
        for r, cid in root_to_cid.items():
            for w in comp_verts[r]:
                wid_to_cid[w] = cid
                active_wids.append(w)

        kd_w = KDTree(len(active_wids))
        for idx, w in enumerate(active_wids):
            kd_w.insert(welded_coords[w], w)
        kd_w.balance()

        main_root = comp_roots_sorted[0]
        main_bvh = BVHTree.FromPolygons(welded_coords, comp_tris[main_root])

        for cid in range(1, connected_components):
            r = comp_roots_sorted[cid]
            c_verts = comp_verts[r]
            c_tri_count = len(comp_tris[r])

            min_dist_main = float("inf")
            for w in c_verts:
                _loc, _norm, _idx, d = main_bvh.find_nearest(welded_coords[w])
                if d is not None and d < min_dist_main:
                    min_dist_main = d
                    if min_dist_main <= FLOAT_DIST_M:
                        break
            if min_dist_main > FLOAT_DIST_M:
                detached_from_main += 1

            near_other = False
            for w in c_verts:
                for (_co, other_w, _dist) in kd_w.find_range(welded_coords[w], FLOAT_DIST_M):
                    if wid_to_cid[other_w] != cid:
                        near_other = True
                        break
                if near_other:
                    break

            if not near_other:
                other_tris = []
                for other_cid, other_r in enumerate(comp_roots_sorted):
                    if other_cid != cid:
                        other_tris.extend(comp_tris[other_r])
                other_bvh = BVHTree.FromPolygons(welded_coords, other_tris)
                min_dist_rest = float("inf")
                for w in c_verts:
                    _loc, _norm, _idx, d = other_bvh.find_nearest(welded_coords[w])
                    if d is not None and d < min_dist_rest:
                        min_dist_rest = d
                        if min_dist_rest <= FLOAT_DIST_M:
                            break
                if min_dist_rest > FLOAT_DIST_M:
                    floating_fragments += 1
                    if min_dist_rest > max_fragment_gap_m:
                        max_fragment_gap_m = min_dist_rest
                    if c_tri_count <= 20:
                        tiny_floating_scraps += 1

    return {
        "id": name,
        "pack": pack_name,
        "raw_vertices": n_verts,
        "welded_vertices": welded_vertices,
        "vert_bloat_ratio": round(n_verts / max(welded_vertices, 1), 3),
        "raw_triangles": n_tris,
        "unique_triangles": unique_triangles,
        "duplicate_face_ratio": round(duplicate_face_ratio, 4),
        "back_to_back_pairs": back_to_back_pairs,
        "uv_layers": uv_layers,
        "color_attributes": color_attrs,
        "materials": len(mat_indices),
        "raw_non_manifold_edges": raw_non_manifold_edges,
        "raw_boundary_edges": raw_boundary_edges,
        "welded_edges": welded_edges,
        "welded_non_manifold_edges": welded_non_manifold_edges,
        "welded_boundary_edges": welded_boundary_edges,
        "welded_over_manifold_edges": welded_over_manifold_edges,
        "welded_non_manifold_ratio": round(welded_non_manifold_edges / max(welded_edges, 1), 4),
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "connected_components": connected_components,
        "floating_fragments": floating_fragments,
        "detached_from_main_gt_1_5cm": detached_from_main,
        "tiny_floating_scraps": tiny_floating_scraps,
        "max_fragment_gap_m": round(max_fragment_gap_m, 4),
        "main_shell_tri_ratio": round(main_shell_tri_ratio, 4),
        "inward_normal_ratio": round(inward_normal_ratio, 4),
        "bbox_min": [round(float(x), 5) for x in bbox_min],
        "bbox_max": [round(float(x), 5) for x in bbox_max],
        "dimensions": [round(float(x), 5) for x in dims],
    }


def compute_scores(rec: dict) -> dict:
    # 1. Visible Defects Sub-Score (0..100, 40% weight)
    dup_pts = 32.0 * min(rec["duplicate_face_ratio"] / 0.50, 1.0)
    float_pts = 26.0 * min(math.log1p(rec["floating_fragments"]) / math.log1p(12.0), 1.0)
    comp_pts = 18.0 * min(math.log1p(max(0, rec["connected_components"] - 1)) / math.log1p(60.0), 1.0)
    nm_pts = 14.0 * min(rec["welded_non_manifold_ratio"] / 0.35, 1.0)
    inward_pts = 7.0 * min(max(0.0, rec["inward_normal_ratio"] - 0.22) / 0.28, 1.0)
    degen_pts = 3.0 * min(rec["degenerate_faces"] / 20.0, 1.0)
    defect_score = min(100.0, dup_pts + float_pts + comp_pts + nm_pts + inward_pts + degen_pts)

    # 2. Silhouette / Store Prominence Sub-Score (0..100, 35% weight)
    placements = rec["placement_count"]
    stops = rec["stop_count"]
    max_sz = rec["max_display_size"]
    review = rec["review"]

    if placements == 0:
        prominence_score = 4.0 + (3.0 if rec["has_gallery_jpeg"] else 0.0) + (3.0 if rec["roster_concern_flag"] else 0.0)
    else:
        if max_sz <= 0.5:
            size_pts = 15.0 * (max_sz / 0.5)
        elif max_sz <= 1.0:
            size_pts = 15.0 + 15.0 * ((max_sz - 0.5) / 0.5)
        else:
            size_pts = 30.0 + 15.0 * min((max_sz - 1.0) / 0.8, 1.0)

        place_pts = 22.0 * min(math.log1p(placements) / math.log1p(6.0), 1.0)
        stop_pts = 15.0 * min(stops / 3.0, 1.0)
        review_map = {"hero": 12.0, "existing": 10.0, "figure": 6.0, "mini": 3.0, "hold": 2.0, "part": 0.0}
        review_pts = review_map.get(review, 3.0)
        ref_pts = 3.0 if rec["has_gallery_jpeg"] else 0.0
        concern_pts = 3.0 if (rec["roster_concern_flag"] or rec["paired_shell_tris"] > 0) else 0.0
        prominence_score = min(100.0, size_pts + place_pts + stop_pts + review_pts + ref_pts + concern_pts)

    # 3. Triangle / Memory Cost Sub-Score (0..100, 25% weight)
    total_tris = rec["raw_triangles"] + rec["paired_shell_tris"]
    if total_tris <= 2500:
        tri_pts = 10.0 * (total_tris / 2500.0)
    elif total_tris <= 8000:
        tri_pts = 10.0 + 25.0 * ((total_tris - 2500.0) / 5500.0)
    else:
        tri_pts = 35.0 + 25.0 * min((total_tris - 8000.0) / 8000.0, 1.0)

    floor_tris = total_tris * max(placements, 1)
    floor_pts = 25.0 * min(math.log1p(floor_tris) / math.log1p(45000.0), 1.0) if placements > 0 else 0.0
    bloat_pts = 15.0 * min(max(0.0, rec["vert_bloat_ratio"] - 1.2) / 1.8, 1.0)
    cost_score = min(100.0, tri_pts + floor_pts + bloat_pts)

    composite = 0.40 * defect_score + 0.35 * prominence_score + 0.25 * cost_score

    return {
        "defect_score": round(defect_score, 2),
        "defect_breakdown": {
            "dup_face": round(dup_pts, 2),
            "floating_fragments": round(float_pts, 2),
            "component_frag": round(comp_pts, 2),
            "non_manifold": round(nm_pts, 2),
            "inward_normals": round(inward_pts, 2),
            "degenerate": round(degen_pts, 2),
        },
        "prominence_score": round(prominence_score, 2),
        "cost_score": round(cost_score, 2),
        "composite_score": round(composite, 2),
    }


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    casting = load_casting_data()
    roster = load_roster_tsv()
    ref_files = set(os.listdir(REFS_DIR))

    all_records = []
    pack_summaries = {}

    for pack in PACKS:
        pack_path = SCENERY_DIR / pack
        gltf, bin_data = read_glb_chunks(pack_path)
        nodes = sorted(
            [n for n in gltf.get("nodes", []) if "mesh" in n],
            key=lambda n: n.get("name", ""),
        )
        print(f"[Scan] {pack}: analyzing {len(nodes)} raw GLB meshes...", flush=True)
        p_raw_tris = 0
        p_uniq_tris = 0
        for node in nodes:
            name = node.get("name", f"mesh_{node['mesh']}")
            mesh_def = gltf["meshes"][node["mesh"]]
            rec = analyze_raw_mesh(name, gltf, bin_data, mesh_def, pack)
            all_records.append(rec)
            p_raw_tris += rec["raw_triangles"]
            p_uniq_tris += rec["unique_triangles"]
        pack_summaries[pack] = {
            "mesh_count": len(nodes),
            "total_raw_triangles": p_raw_tris,
            "total_unique_triangles": p_uniq_tris,
            "duplicate_triangles": p_raw_tris - p_uniq_tris,
            "file_size_bytes": pack_path.stat().st_size,
        }

    # Index _shell overlays so base models know their paired translucent shell cost
    shell_map = {}
    for rec in all_records:
        if rec["id"].endswith("_shell"):
            shell_map[rec["id"][:-6]] = rec

    # Enrich with casting, roster, refs, exclusions, and composite scores
    for rec in all_records:
        mid = rec["id"]
        is_shell = mid.endswith("_shell")
        rec["is_shell_overlay"] = is_shell
        rec["base_model_id"] = mid[:-6] if is_shell else mid

        paired_shell = shell_map.get(mid) if not is_shell else None
        rec["paired_shell_id"] = paired_shell["id"] if paired_shell else None
        rec["paired_shell_tris"] = paired_shell["raw_triangles"] if paired_shell else 0
        rec["total_effective_tris"] = rec["raw_triangles"] + rec["paired_shell_tris"]

        c_info = casting.get(mid)
        r_info = roster.get(mid)

        rec["display_name"] = (
            (c_info.get("name") if c_info else None)
            or (r_info.get("name") if r_info else None)
            or mid
        )
        rec["source_id"] = (
            (c_info.get("source") if c_info else None)
            or (r_info.get("source") if r_info else "")
        )
        rec["review"] = (
            (c_info.get("review") if c_info else None)
            or (r_info.get("review") if r_info else ("shell" if is_shell else "unlisted"))
        )
        rec["proposed_department"] = (
            (c_info.get("suggestion") if c_info else None)
            or (r_info.get("department") if r_info else "")
        )
        notes = (
            (r_info.get("notes") if r_info else None)
            or (c_info.get("reason") if c_info else "")
        )
        rec["roster_notes"] = notes
        notes_l = notes.lower()
        rec["roster_concern_flag"] = (
            rec["review"] == "hold"
            or any(kw in notes_l for kw in ROSTER_CONCERN_KEYWORDS)
        )

        sites = c_info.get("sites", []) if c_info else []
        rec["sites"] = sites
        rec["placement_count"] = sum(int(s.get("count", 0)) for s in sites)
        rec["stop_count"] = len(sites)
        rec["max_display_size"] = round(max((float(s.get("max", 0.0)) for s in sites), default=0.0), 3)
        rec["has_gallery_jpeg"] = f"{mid}.jpg" in ref_files
        rec["save_sparky_source"] = f"tools/art/gallery/{mid}_draw.mjs"

        rec["excluded"] = mid in EXCLUDED_MODELS
        rec["exclusion_reason"] = EXCLUDED_MODELS.get(mid)

        scores = compute_scores(rec)
        rec.update(scores)

    base_models = [r for r in all_records if not r["is_shell_overlay"]]
    shell_models = [r for r in all_records if r["is_shell_overlay"]]
    placed_models = [r for r in base_models if r["placement_count"] > 0]

    fleet_summary = {
        "packs": pack_summaries,
        "total_meshes_scanned": len(all_records),
        "base_character_models": len(base_models),
        "paired_shell_overlays": len(shell_models),
        "placed_on_floor_models": len(placed_models),
        "total_raw_triangles_all_meshes": sum(r["raw_triangles"] for r in all_records),
        "total_unique_triangles_all_meshes": sum(r["unique_triangles"] for r in all_records),
        "total_duplicate_triangles_all_meshes": sum(r["raw_triangles"] - r["unique_triangles"] for r in all_records),
        "models_with_any_duplicate_faces_gt_1pct": sum(1 for r in base_models if r["duplicate_face_ratio"] >= 0.01),
        "models_with_duplicate_faces_gt_5pct": sum(1 for r in base_models if r["duplicate_face_ratio"] >= 0.05),
        "models_with_double_sided_faces_gt_25pct": sum(1 for r in base_models if r["duplicate_face_ratio"] >= 0.25),
        "models_with_full_double_sided_ge_45pct": sum(1 for r in base_models if r["duplicate_face_ratio"] >= 0.45),
        "models_exceeding_10k_tris_raw": sum(1 for r in base_models if r["raw_triangles"] > 10000),
        "models_exceeding_10k_tris_effective": sum(1 for r in base_models if r["total_effective_tris"] > 10000),
        "models_with_floating_fragments": sum(1 for r in base_models if r["floating_fragments"] > 0),
        "hero_scale_models_ge_1m": sum(1 for r in base_models if r["max_display_size"] >= 1.0),
        "models_with_zero_uvs": sum(1 for r in all_records if r["uv_layers"] == 0),
        "exclusions_verified": {
            mid: {
                "reason": reason,
                "found_in_scan": any(r["id"] == mid for r in all_records),
                "pack": next((r["pack"] for r in all_records if r["id"] == mid), None),
                "raw_triangles": next((r["raw_triangles"] for r in all_records if r["id"] == mid), None),
                "unique_triangles": next((r["unique_triangles"] for r in all_records if r["id"] == mid), None),
                "duplicate_face_ratio": next((r["duplicate_face_ratio"] for r in all_records if r["id"] == mid), None),
                "composite_score_if_included": next((r["composite_score"] for r in all_records if r["id"] == mid), None),
            }
            for mid, reason in EXCLUDED_MODELS.items()
        },
        "scoring_formula": {
            "weights": {"visible_defects": 0.40, "silhouette_prominence": 0.35, "triangle_memory_cost": 0.25},
            "defect_score_max_100": "dup_face (32) + floating_fragments_log (26) + component_frag_log (18) + welded_non_manifold_ratio (14) + inward_normal_excess (7) + degenerate_faces (3)",
            "prominence_score_max_100": "max_display_size_piecewise (45) + placement_count_log (22) + stop_count (15) + review_tier (12) + gallery_jpeg (3) + roster_concern_or_shell (3); unplaced models capped <= 10",
            "cost_score_max_100": "effective_tris_piecewise (60) + floor_weighted_tris_log (25) + vertex_bloat_ratio (15)",
        },
    }

    eligible = [
        r for r in base_models
        if not r["excluded"] and r["placement_count"] > 0 and r["review"] != "part"
    ]
    eligible.sort(key=lambda r: (-r["composite_score"], -r["defect_score"], -r["total_effective_tris"]))

    top12_overall = eligible[:12]

    defect_heroes = sorted(
        [r for r in eligible if r["max_display_size"] >= 0.85 or r["review"] in ("hero", "existing")],
        key=lambda r: (-(0.65 * r["defect_score"] + 0.35 * r["prominence_score"]), -r["defect_score"]),
    )[:6]

    cost_outliers = sorted(
        eligible,
        key=lambda r: (-r["total_effective_tris"], -(r["total_effective_tris"] * r["placement_count"])),
    )[:6]

    high_priority_missing_jpeg = [
        r for r in eligible[:25] if not r["has_gallery_jpeg"]
    ][:10]

    # Top 10 selected for matched contact sheets:
    # Take the highest-ranked eligible candidates with matching casting/refs/<id>.jpg,
    # while explicitly flagging high-priority boss/companion models without Gallery JPEGs!
    # Wait: let's also include the #1 overall model even if it lacks a JPEG (rendering a clear
    # "NO GALLERY JPEG — NEEDS CODEX REF" panel) OR prefer top 10 with JPEGs + flag missing?
    # Let's check the prompt wording carefully:
    # "For the Top 10 Ranked Candidates (preferring candidates that have matching casting/refs/<id>.jpg,
    #  and flagging any high-priority boss/companion without a Gallery JPEG!)"
    top10_with_jpeg = [r for r in eligible if r["has_gallery_jpeg"]][:10]

    audit_payload = {
        "fleet_summary": fleet_summary,
        "models": sorted(all_records, key=lambda r: (r["pack"], r["id"])),
    }
    with open(OUT_DIR / "all_models_audit.json", "w", encoding="utf-8") as f:
        json.dump(audit_payload, f, indent=2)

    ranked_payload = {
        "fleet_summary": fleet_summary,
        "exclusions": EXCLUDED_MODELS,
        "top_12_overall": top12_overall,
        "top_10_for_contact_sheets_with_jpeg": top10_with_jpeg,
        "top_6_worst_visible_defect_heroes": defect_heroes,
        "top_6_highest_triangle_cost_outliers": cost_outliers,
        "high_priority_without_gallery_jpeg": high_priority_missing_jpeg,
    }
    with open(OUT_DIR / "candidates_ranked.json", "w", encoding="utf-8") as f:
        json.dump(ranked_payload, f, indent=2)

    print("\n=== FLEET SUMMARY ===")
    print(json.dumps(fleet_summary, indent=2))
    print("\n=== TOP 18 ELIGIBLE CANDIDATES (COMPOSITE) ===")
    for i, r in enumerate(eligible[:18], 1):
        print(
            f"{i:2d}. {r['id']:24s} ({r['display_name']:22s}) pack={r['pack']:16s} "
            f"comp={r['composite_score']:5.1f} [def={r['defect_score']:4.1f} prom={r['prominence_score']:4.1f} cost={r['cost_score']:4.1f}] "
            f"tris={r['raw_triangles']:5d}->{r['unique_triangles']:5d} (+sh={r['paired_shell_tris']:4d}) dup={r['duplicate_face_ratio']*100:4.1f}% "
            f"shells={r['connected_components']:4d} float={r['floating_fragments']:2d} "
            f"sz={r['max_display_size']:.2f}m stops={r['stop_count']} plc={r['placement_count']} jpg={r['has_gallery_jpeg']} rev={r['review']}"
        )

    print("\n=== TOP 6 WORST VISIBLE-DEFECT HEROES ===")
    for i, r in enumerate(defect_heroes, 1):
        print(
            f"{i}. {r['id']:24s} ({r['display_name']:22s}) def={r['defect_score']:4.1f} prom={r['prominence_score']:4.1f} "
            f"dup={r['duplicate_face_ratio']*100:4.1f}% shells={r['connected_components']:4d} float={r['floating_fragments']:2d} "
            f"tris={r['total_effective_tris']:5d} sz={r['max_display_size']:.2f}m jpg={r['has_gallery_jpeg']}"
        )

    print("\n=== TOP 6 HIGHEST-TRIANGLE COST OUTLIERS ===")
    for i, r in enumerate(cost_outliers, 1):
        print(
            f"{i}. {r['id']:24s} ({r['display_name']:22s}) tris={r['raw_triangles']:5d}(+{r['paired_shell_tris']:4d}={r['total_effective_tris']:5d}) "
            f"floor_tris={r['total_effective_tris']*r['placement_count']:6d} plc={r['placement_count']} sz={r['max_display_size']:.2f}m "
            f"dup={r['duplicate_face_ratio']*100:4.1f}% float={r['floating_fragments']:2d} jpg={r['has_gallery_jpeg']}"
        )

    print("\n=== HIGH-PRIORITY CANDIDATES WITHOUT GALLERY JPEG (FLAGGED FOR CODEX) ===")
    for r in high_priority_missing_jpeg:
        print(
            f"  - {r['id']:24s} ({r['display_name']:22s}) comp={r['composite_score']:5.1f} "
            f"tris={r['total_effective_tris']:5d} dup={r['duplicate_face_ratio']*100:4.1f}% float={r['floating_fragments']:2d} sz={r['max_display_size']:.2f}m rev={r['review']}"
        )


if __name__ == "__main__":
    main()

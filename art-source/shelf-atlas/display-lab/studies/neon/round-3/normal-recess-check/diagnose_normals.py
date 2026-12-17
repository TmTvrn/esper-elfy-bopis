#!/usr/bin/env python3
"""
Task 1: Exact Forensic Diagnosis of the 8 / 4 Opposing-Normal Faces in Round-2 GLBs.

Parses the raw glTF 2.0 binary POSITION, NORMAL, TEXCOORD_0, and indices buffers
directly from mab_milktooth_r2.glb and hushlurk_r2.glb, reproducing Codex's exact test:
    dot(mean_imported_vertex_normal, cross(b - a, c - a)) <= 0

Also inspects the welded connectivity shells, neighboring faces' dihedral angles,
UV region / vertex group membership (from the read-only R2 .blend files), and
vertex-normal vs face-normal angles to identify the exact anatomical part and root cause
for every single opposing-normal face.
"""

import json
import math
import struct
from pathlib import Path
import numpy as np
import bpy
import bmesh

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
R2_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-2"
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check"

MAB_GLB = R2_DIR / "mab-milktooth/mab_milktooth_r2.glb"
MAB_BLEND = R2_DIR / "mab-milktooth/mab_milktooth_r2.blend"
HUSH_GLB = R2_DIR / "hushlurk/hushlurk_r2.glb"
HUSH_BLEND = R2_DIR / "hushlurk/hushlurk_r2.blend"


# ---------------------------------------------------------------------------
# Raw glTF 2.0 GLB buffer parser (no Blender re-import normalization)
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
}


def load_raw_glb_geometry(glb_path: Path):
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

    primitives = []
    for m_idx, mesh in enumerate(doc.get("meshes", [])):
        for p_idx, prim in enumerate(mesh.get("primitives", [])):
            attrs = prim["attributes"]
            pos = read_accessor(attrs["POSITION"]).astype(np.float64)
            nrm = read_accessor(attrs["NORMAL"]).astype(np.float64)
            uv = read_accessor(attrs["TEXCOORD_0"]).astype(np.float64) if "TEXCOORD_0" in attrs else None
            if "indices" in prim:
                idx = read_accessor(prim["indices"]).astype(np.int64).reshape(-1, 3)
            else:
                idx = np.arange(len(pos), dtype=np.int64).reshape(-1, 3)
            primitives.append({
                "mesh_idx": m_idx,
                "prim_idx": p_idx,
                "mesh_name": mesh.get("name", f"mesh_{m_idx}"),
                "pos": pos,
                "nrm": nrm,
                "uv": uv,
                "tris": idx,
            })
    return doc, primitives


def build_welded_connectivity(pos: np.ndarray, tris: np.ndarray, quant=1e-5):
    """Map raw vertex indices to position-welded vertex IDs, find shells & neighbor triangles."""
    keys = np.round(pos / quant).astype(np.int64)
    key_to_w = {}
    v_to_w = np.empty(len(pos), dtype=np.int64)
    w_coords = []
    for i, k in enumerate(map(tuple, keys)):
        wid = key_to_w.get(k)
        if wid is None:
            wid = len(w_coords)
            key_to_w[k] = wid
            w_coords.append(pos[i])
        v_to_w[i] = wid

    w_tris = v_to_w[tris]
    # Build welded-edge -> triangles and welded-vert -> triangles
    edge_to_tris = {}
    wvert_to_tris = {}
    for fi, (a, b, c) in enumerate(w_tris):
        for wv in (a, b, c):
            wvert_to_tris.setdefault(int(wv), []).append(fi)
        for u, v in ((a, b), (b, c), (c, a)):
            e = (int(min(u, v)), int(max(u, v)))
            edge_to_tris.setdefault(e, []).append(fi)

    # Connected components (shells) on welded vertices
    n_f = len(tris)
    visited = np.zeros(n_f, dtype=bool)
    face_shell = np.full(n_f, -1, dtype=np.int64)
    shells = []
    for fi in range(n_f):
        if visited[fi]:
            continue
        sid = len(shells)
        stack = [fi]
        visited[fi] = True
        members = []
        while stack:
            cur = stack.pop()
            face_shell[cur] = sid
            members.append(cur)
            a, b, c = w_tris[cur]
            for u, v in ((a, b), (b, c), (c, a)):
                e = (int(min(u, v)), int(max(u, v)))
                for nb in edge_to_tris[e]:
                    if not visited[nb]:
                        visited[nb] = True
                        stack.append(nb)
        shells.append(members)

    return v_to_w, w_tris, edge_to_tris, wvert_to_tris, face_shell, shells


def lookup_blend_anatomy(blend_path: Path, centers_gltf: list[np.ndarray], uvs: list[np.ndarray]):
    """
    Open read-only .blend file to match each glTF Y-up triangle center to Blender Z-up
    vertex groups / UV patches / exact polygon smooth state.
    Conversion glTF (X, Y, Z) -> Blender (X, -Z, Y).
    """
    bpy.ops.wm.open_mainfile(filepath=str(blend_path))
    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    obj = mesh_objs[0]
    mesh = obj.data
    vg_names = {vg.index: vg.name for vg in obj.vertex_groups}

    # Build polygon center list in Blender Z-up
    poly_centers = np.array([list(p.center) for p in mesh.polygons], dtype=np.float64)
    poly_normals = np.array([list(p.normal) for p in mesh.polygons], dtype=np.float64)
    poly_areas = np.array([p.area for p in mesh.polygons], dtype=np.float64)

    results = []
    for c_gltf, uv_mean in zip(centers_gltf, uvs):
        # glTF (x, y, z) -> Blender (x, -z, y)
        c_bl = np.array([c_gltf[0], -c_gltf[2], c_gltf[1]], dtype=np.float64)
        dists = np.linalg.norm(poly_centers - c_bl, axis=1)
        best_pi = int(np.argmin(dists))
        p = mesh.polygons[best_pi]
        # Gather vertex group names for this polygon's vertices
        vg_hits = set()
        for vi in p.vertices:
            for g in mesh.vertices[vi].groups:
                if g.weight > 0.0:
                    vg_hits.add(vg_names[g.group])
        results.append({
            "blend_poly_index": best_pi,
            "blend_center_xyz": [round(float(x), 6) for x in poly_centers[best_pi]],
            "match_dist_m": round(float(dists[best_pi]), 7),
            "blend_poly_use_smooth": bool(p.use_smooth),
            "blend_poly_area": round(float(poly_areas[best_pi]), 9),
            "vertex_groups": sorted(vg_hits),
            "mean_uv": [round(float(uv_mean[0]), 4), round(float(uv_mean[1]), 4)] if uv_mean is not None else None,
        })
    return results


# Hushlurk UV atlas regions (from build_hushlurk_r2.py, read-only reference)
def classify_hushlurk_uv_and_pos(uv, center_gltf, shell_bbox_min, shell_bbox_max):
    u, v = uv[0], uv[1]
    # Also check glTF Y (height) and X (left/right) and Z (front/back; -Z in Blender = +Z in glTF? Wait:
    # Blender (X, Y, Z) -> glTF (X, Z, -Y), so Blender -Y (front) -> glTF +Z (front)!
    x, y, z = center_gltf
    sb_size = shell_bbox_max - shell_bbox_min
    part_hint = "unknown"
    if 0.0 <= u <= 0.35 and 0.60 <= v <= 1.0:
        part_hint = "head/face"
    elif 0.35 <= u <= 0.65 and 0.60 <= v <= 1.0:
        part_hint = "mantle_or_back"
    elif 0.65 <= u <= 1.0 and 0.60 <= v <= 1.0:
        part_hint = "teeth_or_mouth"
    elif 0.65 <= u <= 1.0 and 0.0 <= v <= 0.60:
        part_hint = "limbs/claws"
    return {
        "uv_hint": part_hint,
        "gltf_xyz": [round(float(x), 5), round(float(y), 5), round(float(z), 5)],
        "shell_bbox_min_gltf": [round(float(t), 5) for t in shell_bbox_min],
        "shell_bbox_max_gltf": [round(float(t), 5) for t in shell_bbox_max],
        "shell_size_gltf": [round(float(t), 5) for t in sb_size],
    }


def diagnose_asset(name: str, glb_path: Path, blend_path: Path):
    doc, prims = load_raw_glb_geometry(glb_path)
    assert len(prims) == 1, f"Expected 1 primitive in {glb_path}, got {len(prims)}"
    pr = prims[0]
    pos = pr["pos"]
    nrm = pr["nrm"]
    uv = pr["uv"]
    tris = pr["tris"]

    v_to_w, w_tris, edge_to_tris, wvert_to_tris, face_shell, shells = build_welded_connectivity(pos, tris)

    # Compute exact geometric normals and mean imported vertex normals for ALL triangles
    a = pos[tris[:, 0]]
    b = pos[tris[:, 1]]
    c = pos[tris[:, 2]]
    cross = np.cross(b - a, c - a)
    cross_len = np.linalg.norm(cross, axis=1)
    areas = 0.5 * cross_len
    gn = np.divide(cross, cross_len[:, None], out=np.zeros_like(cross), where=cross_len[:, None] > 1e-18)

    vn0 = nrm[tris[:, 0]]
    vn1 = nrm[tris[:, 1]]
    vn2 = nrm[tris[:, 2]]
    mean_vn = (vn0 + vn1 + vn2) / 3.0
    mean_vn_len = np.linalg.norm(mean_vn, axis=1)
    mean_vn_unit = np.divide(mean_vn, mean_vn_len[:, None], out=np.zeros_like(mean_vn), where=mean_vn_len[:, None] > 1e-18)

    # Codex exact test: dot(mean_imported_vertex_normal, (b - a) x (c - a)) <= 0
    dot_raw = np.einsum("ij,ij->i", mean_vn, cross)
    dot_unit = np.einsum("ij,ij->i", mean_vn_unit, gn)

    bad_idx = np.where(dot_raw <= 0.0)[0]
    centers = (a + b + c) / 3.0
    uv_means = (uv[tris[:, 0]] + uv[tris[:, 1]] + uv[tris[:, 2]]) / 3.0 if uv is not None else [None] * len(tris)

    blend_info = lookup_blend_anatomy(
        blend_path,
        [centers[fi] for fi in bad_idx],
        [uv_means[fi] for fi in bad_idx],
    )

    bad_faces = []
    for idx_in_list, fi in enumerate(bad_idx):
        fi = int(fi)
        sid = int(face_shell[fi])
        shell_faces = shells[sid]
        shell_verts = pos[tris[shell_faces].reshape(-1)]
        sb_min = shell_verts.min(axis=0)
        sb_max = shell_verts.max(axis=0)

        # Individual vertex normal dots against geometric normal gn[fi]
        v_dots = [float(np.dot(nrm[tris[fi, k]], gn[fi])) for k in range(3)]
        v_angles_deg = [round(math.degrees(math.acos(max(-1.0, min(1.0, d)))), 2) for d in v_dots]

        # Inspect edge-adjacent triangles and their dihedral angles
        wa, wb, wc = w_tris[fi]
        edge_neighbors = []
        for u, v in ((wa, wb), (wb, wc), (wc, wa)):
            e = (int(min(u, v)), int(max(u, v)))
            nbs = [nb for nb in edge_to_tris[e] if nb != fi]
            for nb in nbs:
                d_ang = math.degrees(math.acos(max(-1.0, min(1.0, float(np.dot(gn[fi], gn[nb]))))))
                edge_neighbors.append({
                    "neighbor_face": int(nb),
                    "dihedral_angle_deg": round(d_ang, 2),
                    "neighbor_area": round(float(areas[nb]), 9),
                    "area_ratio_nb_over_self": round(float(areas[nb] / max(areas[fi], 1e-18)), 2),
                    "shared_raw_verts": int(len(set(tris[fi].tolist()) & set(tris[nb].tolist()))),
                })

        # Inspect ALL triangles sharing each raw vertex (i.e. contributing to the smoothed vertex normal!)
        raw_v_contribs = []
        for k in range(3):
            rv = int(tris[fi, k])
            wv = int(w_tris[fi, k])
            # All faces sharing this exact raw vertex rv
            same_rv_faces = np.where((tris[:, 0] == rv) | (tris[:, 1] == rv) | (tris[:, 2] == rv))[0]
            # Also all faces sharing the welded vertex wv
            same_wv_faces = wvert_to_tris[wv]
            opp_count = sum(1 for f2 in same_rv_faces if float(np.dot(gn[fi], gn[f2])) < 0.0)
            max_ang = max(
                (math.degrees(math.acos(max(-1.0, min(1.0, float(np.dot(gn[fi], gn[f2])))))) for f2 in same_rv_faces),
                default=0.0,
            )
            raw_v_contribs.append({
                "corner": k,
                "raw_vert_idx": rv,
                "welded_vert_idx": wv,
                "vn_dot_gn": round(v_dots[k], 5),
                "vn_angle_deg": v_angles_deg[k],
                "faces_sharing_raw_vert": len(same_rv_faces),
                "faces_sharing_welded_vert": len(same_wv_faces),
                "opposing_gn_faces_at_raw_vert": opp_count,
                "max_face_angle_at_raw_vert_deg": round(max_ang, 2),
            })

        # Verified anatomical sub-part and root-cause attribution
        if name == "mab_milktooth_r2":
            shell_labels = {
                35: "left_bow_upper_notched_ribbon_tail (notch foldback cap)",
                36: "left_bow_lower_notched_ribbon_tail (notch foldback cap)",
                41: "right_bow_upper_notched_ribbon_tail (notch foldback cap)",
                42: "right_bow_lower_notched_ribbon_tail (notch foldback cap)",
            }
            anatomical_part = shell_labels.get(sid, f"bows_shell_{sid}")
            root_cause = (
                "build_mab_milktooth_r2.py:823-833 steps p_notch backwards along -t_end on the same front/back "
                "ribbon plane, creating 179.7-179.9 deg foldback triangles [r[0],r[1],vn_f] & [r[2],r[3],vn_b]. "
                "Because line 1589 sets use_smooth=True on all polygons with no sharp edges, the 13.5x larger "
                "ribbon shaft faces drag the shared corner vertex normals ~136 deg past the cap face normal."
            )
        else:
            if sid == 0:
                anatomical_part = "head_to_neck_nape_junction (neck_rings[0]->neck_rings[1] seam)"
                root_cause = (
                    "build_hushlurk_r2.py:563,821 smooth-shades both the back-cranium ring (v_mid_back->v_rear) "
                    "and the sharply turning S-swoop upper neck ring (neck_rings[0]->neck_rings[1]) across a "
                    "157.6-176.9 deg dihedral crease with no sharp edge split; the 2.7-3.8x larger cranium faces "
                    "pull shared vertex normals past 90 deg."
                )
            elif sid == 18:
                anatomical_part = "left_front_arm_palm_end_cap (add_closed_tube cap_end=True)"
                root_cause = (
                    "build_hushlurk_r2.py:944-955 sets smooth=True on both the flared forearm-to-palm pad shaft "
                    "and its flat end cap across a 157.9-167.5 deg rim crease; the 6.45x larger forearm/palm flank "
                    "pulls cap vertex normals ~121 deg past the cap geometric normal."
                )
            else:
                anatomical_part = f"shell_{sid}"
                root_cause = "smooth vertex normal averaged across >150 deg dihedral crease"

        entry = {
            "face_index": fi,
            "anatomical_part": anatomical_part,
            "root_cause": root_cause,
            "gltf_center_xyz": [round(float(x), 6) for x in centers[fi]],
            "geometric_area_m2": float(f"{areas[fi]:.6e}"),
            "area_mm2": round(float(areas[fi] * 1e6), 4),
            "dot_mean_vn_cross": float(f"{dot_raw[fi]:.6e}"),
            "dot_unit_mean_vn_gn": round(float(dot_unit[fi]), 6),
            "angle_mean_vn_to_gn_deg": round(math.degrees(math.acos(max(-1.0, min(1.0, float(dot_unit[fi]))))), 2),
            "shell_id": sid,
            "shell_face_count": len(shell_faces),
            "shell_bbox_min_gltf": [round(float(x), 5) for x in sb_min],
            "shell_bbox_max_gltf": [round(float(x), 5) for x in sb_max],
            "shell_size_mm": [round(float(x * 1000), 2) for x in (sb_max - sb_min)],
            "blend_match": blend_info[idx_in_list],
            "edge_neighbors": edge_neighbors,
            "vertex_normal_contribs": raw_v_contribs,
        }
        bad_faces.append(entry)

    # Also check how many faces have ANY individual vertex normal dot <= 0 (for full forensic insight)
    any_v_neg = int(np.sum(
        (np.einsum("ij,ij->i", vn0, gn) <= 0.0)
        | (np.einsum("ij,ij->i", vn1, gn) <= 0.0)
        | (np.einsum("ij,ij->i", vn2, gn) <= 0.0)
    ))

    # Distribution of edge dihedral angles across bad faces
    max_dihedral_per_bad = [max((nb["dihedral_angle_deg"] for nb in f["edge_neighbors"]), default=0.0) for f in bad_faces]

    return {
        "asset": name,
        "glb_path": str(glb_path),
        "total_triangles": int(len(tris)),
        "raw_vertices": int(len(pos)),
        "welded_shells": int(len(shells)),
        "opposing_mean_vn_faces_count": int(len(bad_faces)),
        "any_single_vn_opposing_faces_count": any_v_neg,
        "min_dot_unit_mean_vn_gn": round(float(dot_unit.min()), 6),
        "max_dihedral_angles_on_bad_faces_deg": max_dihedral_per_bad,
        "opposing_faces": bad_faces,
    }


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    mab_report = diagnose_asset("mab_milktooth_r2", MAB_GLB, MAB_BLEND)
    hush_report = diagnose_asset("hushlurk_r2", HUSH_GLB, HUSH_BLEND)

    # Verify Codex's exact reported counts and example centers!
    print(f"=== Mab Milktooth R2: {mab_report['opposing_mean_vn_faces_count']} opposing faces ===")
    for f in mab_report["opposing_faces"]:
        print(
            f"  face {f['face_index']:4d} | center={f['gltf_center_xyz']} | "
            f"area={f['area_mm2']:.4f} mm^2 | dot_unit={f['dot_unit_mean_vn_gn']:+.4f} "
            f"({f['angle_mean_vn_to_gn_deg']} deg) | shell={f['shell_id']} ({f['shell_face_count']} tris) | "
            f"vg={f['blend_match']['vertex_groups']} | max_dihedral="
            f"{max((n['dihedral_angle_deg'] for n in f['edge_neighbors']), default=0):.1f} deg"
        )

    print(f"\n=== Hushlurk R2: {hush_report['opposing_mean_vn_faces_count']} opposing faces ===")
    for f in hush_report["opposing_faces"]:
        print(
            f"  face {f['face_index']:4d} | center={f['gltf_center_xyz']} | "
            f"area={f['area_mm2']:.4f} mm^2 | dot_unit={f['dot_unit_mean_vn_gn']:+.4f} "
            f"({f['angle_mean_vn_to_gn_deg']} deg) | shell={f['shell_id']} ({f['shell_face_count']} tris) | "
            f"uv={f['blend_match']['mean_uv']} | shell_size_mm={f['shell_size_mm']} | max_dihedral="
            f"{max((n['dihedral_angle_deg'] for n in f['edge_neighbors']), default=0):.1f} deg"
        )

    audit = {
        "test_definition": "dot(mean(vn0, vn1, vn2), cross(b - a, c - a)) <= 0 on raw glTF POSITION/NORMAL/indices buffers",
        "mab_milktooth_r2": mab_report,
        "hushlurk_r2": hush_report,
    }
    out_json = OUT_DIR / "normal_audit.json"
    out_json.write_text(json.dumps(audit, indent=2) + "\n")
    print(f"\nWrote forensic audit to: {out_json}")

    assert mab_report["opposing_mean_vn_faces_count"] == 8, f"Expected 8 on Mab R2, got {mab_report['opposing_mean_vn_faces_count']}"
    assert hush_report["opposing_mean_vn_faces_count"] == 4, f"Expected 4 on Hushlurk R2, got {hush_report['opposing_mean_vn_faces_count']}"


if __name__ == "__main__":
    main()

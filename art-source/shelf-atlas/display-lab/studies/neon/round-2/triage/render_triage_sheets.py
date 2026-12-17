#!/usr/bin/env python3
"""
Neon Round-2 Matched 3D-vs-Reference Triage Contact Sheet Renderer (Lane 4)
Renders the Top 10 Ranked Cleanup Candidates (with matching casting/refs/<id>.jpg)
from the original floor-pack GLBs using headless Blender 5.3.1 Cycles CPU
(Khronos PBR Neutral, neutral #808080 studio backdrop, 3-point studio lighting,
vertex-color shader cleanly wired), and composes two crisp matched contact sheets:
  - renders/triage_contact_sheet_top1_5.png
  - renders/triage_contact_sheet_top6_10.png
"""

import argparse
import json
import logging
import math
import os
import textwrap
from collections import defaultdict
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

logging.disable(logging.CRITICAL)

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
DISPLAY_LAB = REPO_ROOT / "art-source/shelf-atlas/display-lab"
SCENERY_DIR = DISPLAY_LAB / "scenery"
REFS_DIR = DISPLAY_LAB / "casting/refs"
TRIAGE_DIR = DISPLAY_LAB / "studies/neon/round-2/triage"
RENDERS_DIR = TRIAGE_DIR / "renders"
INDIV_DIR = RENDERS_DIR / "individual"
RANKED_JSON = TRIAGE_DIR / "candidates_ranked.json"

SAMPLES = 24
RENDER_RES = 440
PANEL_SIZE = 380

# Neutral #808080 sRGB -> linear ~0.21586
BG_LINEAR = (0.21586, 0.21586, 0.21586, 1.0)

# Visually-verified defect notes confirmed directly via view_file inspection of both contact sheets.
VERIFIED_VISUAL_DEFECTS = {
    "sporelight_drifter": (
        "Stubby bent hood tip crushes to flat black in grayscale; jagged cyan diamond "
        "vertex-color spots replace crisp glow dots; violet orb floats detached (5.0 cm gap); "
        "blocky stub legs; 34.6% back-to-back dup faces on 1.60 m hero (7x placed)."
    ),
    "ranger_gecko": (
        "Severe silhouette collapse: chunky gecko scout degrades into razor-thin stick legs, "
        "boxy grey torso, and empty wire hoop tail with flat neon-lime spike strips; crude "
        "triangle head; 50.0% dup faces (16.3K tris, 82 shells)."
    ),
    "bin_brawler": (
        "Upper mouth cavity crushes into flat pitch-black void with tiny neon-pink star pixels "
        "instead of sculpted jaw bars; lid glowing eyes & top handle missing; flat grey paper "
        "slabs & faceted pink blob gloves; 50.3% dup faces (19.6K tris)."
    ),
    "hush_behind": (
        "1.67 m hero cape degrades into jagged sawtooth crimson paper with coarse blocky eye "
        "blobs; sculpted ribcage collapses to white stick column; zebra-banded neck & flat "
        "disc face; toothpick legs; 15.7K tris (11.5% dup, 56 shells)."
    ),
    "cone_tusker": (
        "Layered pinecone scales vanish into a squat dark-brown faceted lump; oversized pale "
        "ruff shards obscure snout; crude flat eye dots & thin needle tusks; 51.4% dup faces "
        "inflate a compact mini to 14.0K tris."
    ),
    "spout_tortoise": (
        "Extreme 29.3K-tri bloat (#4 heaviest in store, 50.0% dup) on a 0.43 m mini; glowing "
        "emerald dome breaks into harsh flat diamond facets; chaotic checkerboard noise on "
        "dark base/legs; rigid black-striped spout loses tortoise head silhouette."
    ),
    "stripe_grinner": (
        "Crisp shadow-puppet stripes shatter into jagged vertex-color zebra zigzags along "
        "crumbling ribbon limbs; bowed lumpy spine loses sharp 90-deg angle; flat white "
        "triangle placard face with blotch eyes; 50.0% dup faces (15.9K tris)."
    ),
    "moon_harlequin": (
        "Tallest hero (2.26 m, 3x placed) has vanishingly thin toothpick arms & single-leg "
        "stilt; rich indigo star-swirl skirt washes out into pale flat cone with disconnected "
        "yellow beads; flattened collar; 11.4K tris across 55 shells."
    ),
    "lather": (
        "Iridescent soap bubbles collapse into muddy grey-purple faceted disco ball despite "
        "20.4K effective tris (16.0K + 4.4K shell); unclear face/eyes; 12 floating fragments "
        "(up to 12.1 cm gap) across 107 shells; jagged strip skirt."
    ),
    "tundra_belle": (
        "1.97 m winter centaur hero collapses into stiff mannequin: crude ball head with dot "
        "eyes & flat twig antlers, tubular torso, matchstick legs with blocky blue cubes, "
        "stiff banana tail; 85 shells (main 5%) + 4 floating crystal stars (up to 3.9 cm)."
    ),
}


def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    luma_u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([luma_u8, luma_u8, luma_u8], axis=-1), mode="RGB")


def configure_cycles_studio(res: int = RENDER_RES, samples: int = SAMPLES):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 3
    scene.cycles.transparent_max_bounces = 6

    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("Triage_Neutral_World")
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()
    out_node = nt.nodes.new("ShaderNodeOutputWorld")
    mix_node = nt.nodes.new("ShaderNodeMixShader")
    lp_node = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = BG_LINEAR
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.34, 0.34, 0.35, 1.0)
    bg_env.inputs["Strength"].default_value = 0.48

    nt.links.new(lp_node.outputs["Is Camera Ray"], mix_node.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_node.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_node.inputs[2])
    nt.links.new(mix_node.outputs["Shader"], out_node.inputs["Surface"])


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    point_at(lo, target)
    return lo


def setup_studio_lights(target, radius):
    for obj in list(bpy.context.scene.objects):
        if obj.type == "LIGHT":
            bpy.data.objects.remove(obj, do_unlink=True)
    t = Vector(target)
    s = max(radius * 2.0, 0.6)
    add_area_light("Triage_Key",  t + Vector((2.1 * s, -2.5 * s, 1.8 * s)), t, 155.0 * s * s, 1.5 * s, (1.0, 0.98, 0.95))
    add_area_light("Triage_Fill", t + Vector((-2.3 * s, -1.7 * s, 0.9 * s)), t, 78.0 * s * s, 2.1 * s, (0.93, 0.96, 1.0))
    add_area_light("Triage_Rim",  t + Vector((0.1 * s,  2.5 * s, 1.6 * s)), t, 115.0 * s * s, 1.7 * s, (1.0, 0.99, 0.97))


def ensure_vertex_color_shader(obj, is_shell: bool = False):
    mesh = obj.data
    col_attr = mesh.color_attributes[0].name if len(mesh.color_attributes) > 0 else "Color"

    mat = bpy.data.materials.new(name=f"TriageVC_{obj.name}")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = col_attr

    nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
    if is_shell:
        bsdf.inputs["Roughness"].default_value = 0.12
        bsdf.inputs["Alpha"].default_value = 0.30
        bsdf.inputs["IOR"].default_value = 1.38
        bsdf.inputs["Coat Weight"].default_value = 0.6
    else:
        bsdf.inputs["Roughness"].default_value = 0.62
        bsdf.inputs["Metallic"].default_value = 0.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    mesh.materials.clear()
    mesh.materials.append(mat)


def compute_combined_bbox(objs):
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for o in objs:
        for corner in o.bound_box:
            wc = o.matrix_world @ Vector(corner)
            mins.x = min(mins.x, wc.x)
            mins.y = min(mins.y, wc.y)
            mins.z = min(mins.z, wc.z)
            maxs.x = max(maxs.x, wc.x)
            maxs.y = max(maxs.y, wc.y)
            maxs.z = max(maxs.z, wc.z)
    center = 0.5 * (mins + maxs)
    dims = maxs - mins
    return mins, maxs, center, dims


def render_top10_individuals(top10: list, only_missing: bool = False):
    INDIV_DIR.mkdir(parents=True, exist_ok=True)
    by_pack = defaultdict(list)
    for rec in top10:
        out_png = INDIV_DIR / f"{rec['id']}_3d.png"
        if only_missing and out_png.exists():
            continue
        by_pack[rec["pack"]].append(rec)

    for pack, items in by_pack.items():
        pack_path = SCENERY_DIR / pack
        print(f"[Render] Loading {pack} for {len(items)} candidates...", flush=True)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(pack_path), loglevel=50)
        configure_cycles_studio(RENDER_RES, SAMPLES)

        all_meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
        for o in all_meshes:
            o.hide_render = True
            o.hide_viewport = True

        for rec in items:
            mid = rec["id"]
            out_png = INDIV_DIR / f"{mid}_3d.png"
            obj = bpy.data.objects.get(mid)
            if obj is None:
                print(f"[WARN] Missing mesh {mid} in {pack}")
                continue
            active = [obj]
            obj.hide_render = False
            obj.hide_viewport = False
            ensure_vertex_color_shader(obj, is_shell=False)

            shell_id = rec.get("paired_shell_id")
            shell_obj = bpy.data.objects.get(shell_id) if shell_id else None
            if shell_obj is not None:
                shell_obj.hide_render = False
                shell_obj.hide_viewport = False
                ensure_vertex_color_shader(shell_obj, is_shell=True)
                active.append(shell_obj)

            _mins, _maxs, center, dims = compute_combined_bbox(active)
            # Bounding sphere radius for comfortable full-frame margin (~76% fill)
            half_extent = 0.5 * max(dims.x, dims.y, dims.z)
            radius = max(0.5 * dims.length, half_extent * 1.05, 0.35)

            # Matched front-3/4 studio camera (+20 deg azimuth, slight +10 deg elevation)
            lens = 50.0
            sensor = 36.0
            fov = 2.0 * math.atan(sensor / (2.0 * lens))
            dist = (radius / math.sin(fov * 0.5)) * 1.12
            az = math.radians(20.0)
            el = math.radians(9.0)
            cam_offset = Vector((
                dist * math.cos(el) * math.sin(az),
                -dist * math.cos(el) * math.cos(az),
                dist * math.sin(el),
            ))

            # Clean previous cameras
            for cobj in list(bpy.context.scene.objects):
                if cobj.type == "CAMERA":
                    bpy.data.objects.remove(cobj, do_unlink=True)

            cd = bpy.data.cameras.new("Triage_Cam")
            cd.type = "PERSP"
            cd.lens = lens
            cd.sensor_width = sensor
            cd.clip_start = 0.01
            cd.clip_end = 100.0
            co = bpy.data.objects.new("Triage_Cam", cd)
            bpy.context.collection.objects.link(co)
            co.location = center + cam_offset
            point_at(co, center)
            bpy.context.scene.camera = co

            setup_studio_lights(center, radius)

            bpy.context.scene.render.filepath = str(out_png)
            print(f"  -> Rendering {mid} ({rec['display_name']})...", flush=True)
            bpy.ops.render.render(write_still=True)

            for a in active:
                a.hide_render = True
                a.hide_viewport = True


def build_contact_sheet(
    items: list,
    rank_start: int,
    title: str,
    subtitle: str,
    out_path: Path,
):
    pw = PANEL_SIZE
    ph = PANEL_SIZE
    info_w = 430
    pad = 12
    row_hdr_h = 34
    col_lbl_h = 26
    title_h = 74
    n_rows = len(items)

    total_w = pad + 3 * (pw + pad) + info_w + pad
    row_h = row_hdr_h + col_lbl_h + ph + pad
    total_h = title_h + pad + n_rows * row_h

    canvas = Image.new("RGB", (total_w, total_h), (20, 19, 26))
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_rhdr = load_font(15, bold=True)
    f_clbl = load_font(13, bold=True)
    f_k = load_font(13, bold=True)
    f_v = load_font(13, bold=False)
    f_small = load_font(12, bold=False)
    f_warn = load_font(13, bold=True)

    # Banner
    draw.rectangle([0, 0, total_w, title_h], fill=(32, 26, 46))
    draw.line([(0, title_h - 1), (total_w, title_h - 1)], fill=(134, 102, 174), width=2)
    draw.text((16, 10), title, fill=(255, 244, 224), font=f_title)
    draw.text((16, 42), subtitle, fill=(196, 188, 214), font=f_sub)

    for idx, rec in enumerate(items):
        rank = rank_start + idx
        mid = rec["id"]
        y0 = title_h + pad + idx * row_h

        # Row header bar
        draw.rectangle([pad, y0, total_w - pad, y0 + row_hdr_h], fill=(44, 36, 62))
        hdr_text = (
            f"#{rank}  {rec['display_name']}  ({mid})   ·   {rec['pack']}   ·   "
            f"Review: {rec['review'].upper()}   ·   Composite: {rec['composite_score']:.1f} "
            f"(Def {rec['defect_score']:.1f} / Prom {rec['prominence_score']:.1f} / Cost {rec['cost_score']:.1f})"
        )
        draw.text((pad + 10, y0 + 8), hdr_text, fill=(255, 243, 214), font=f_rhdr)

        # Load images
        img_3d_path = INDIV_DIR / f"{mid}_3d.png"
        img_ref_path = REFS_DIR / f"{mid}.jpg"
        im_3d = Image.open(img_3d_path).convert("RGB").resize((pw, ph), Image.Resampling.LANCZOS)
        im_gray = to_rec709_luma(im_3d)
        im_ref = Image.open(img_ref_path).convert("RGB").resize((pw, ph), Image.Resampling.LANCZOS)

        panels = [
            (im_3d, f"Original 3D Floor Pack ({rec['pack']})"),
            (im_gray, "Rec.709 Grayscale Silhouette"),
            (im_ref, f"Reference (refs/{mid}.jpg)"),
        ]

        y_lbl = y0 + row_hdr_h
        y_img = y_lbl + col_lbl_h
        for c_idx, (im, lbl) in enumerate(panels):
            x0 = pad + c_idx * (pw + pad)
            draw.rectangle([x0, y_lbl, x0 + pw, y_img], fill=(34, 30, 44))
            draw.text((x0 + 8, y_lbl + 5), lbl, fill=(232, 226, 245), font=f_clbl)
            canvas.paste(im, (x0, y_img))
            draw.rectangle([x0, y_lbl, x0 + pw - 1, y_img + ph - 1], outline=(76, 68, 96), width=1)

        # Right-hand Forensic Metrics + Visual Defect Card
        ix0 = pad + 3 * (pw + pad)
        ix1 = total_w - pad
        draw.rectangle([ix0, y_lbl, ix1, y_img], fill=(38, 48, 58))
        draw.text((ix0 + 10, y_lbl + 5), "Forensic Metrics & Verified Defects", fill=(230, 245, 255), font=f_clbl)
        draw.rectangle([ix0, y_img, ix1, y_img + ph - 1], fill=(28, 27, 36))
        draw.rectangle([ix0, y_lbl, ix1 - 1, y_img + ph - 1], outline=(76, 68, 96), width=1)

        ty = y_img + 10
        lh = 20

        def kv(label, val, val_color=(235, 234, 244)):
            nonlocal ty
            draw.text((ix0 + 10, ty), label, fill=(166, 160, 186), font=f_k)
            draw.text((ix0 + 148, ty), val, fill=val_color, font=f_v)
            ty += lh

        sh_str = f" (+{rec['paired_shell_tris']:,} shell)" if rec["paired_shell_tris"] > 0 else ""
        tri_col = (255, 130, 120) if rec["total_effective_tris"] >= 14000 else (245, 210, 130)
        kv("Raw / Unique Tris:", f"{rec['raw_triangles']:,} / {rec['unique_triangles']:,}{sh_str}", tri_col)

        dup_pct = rec["duplicate_face_ratio"] * 100.0
        dup_col = (255, 110, 110) if dup_pct >= 25.0 else ((255, 196, 100) if dup_pct >= 5.0 else (160, 225, 175))
        kv("Duplicate Faces:", f"{dup_pct:.1f}% ({rec['back_to_back_pairs']:,} b2b pairs)", dup_col)

        sh_col = (255, 190, 105) if rec["connected_components"] >= 50 else (235, 234, 244)
        kv("Welded Shells:", f"{rec['connected_components']} (main {rec['main_shell_tri_ratio']*100:.0f}%)", sh_col)

        fl_col = (255, 120, 120) if rec["floating_fragments"] > 0 else (160, 225, 175)
        fl_extra = f" (max {rec['max_fragment_gap_m']*100:.1f} cm)" if rec["floating_fragments"] > 0 else ""
        kv("Floating (>1.5cm):", f"{rec['floating_fragments']}{fl_extra}", fl_col)

        kv("Non-Manifold:", f"{rec['welded_non_manifold_edges']:,} ({rec['welded_non_manifold_ratio']*100:.1f}%) · Inw {rec['inward_normal_ratio']*100:.0f}%")

        sz_col = (255, 220, 130) if rec["max_display_size"] >= 1.0 else (225, 225, 238)
        kv("Max Stage Size:", f"{rec['max_display_size']:.2f} m · {rec['stop_count']} stop(s) · {rec['placement_count']}x placed", sz_col)

        sites_str = ", ".join(s.get("name", s.get("key", "")) for s in rec.get("sites", [])[:2])
        if len(sites_str) > 38:
            sites_str = sites_str[:35] + "..."
        kv("Floor Stops:", sites_str or "Unplaced")

        ty += 4
        draw.line([(ix0 + 10, ty), (ix1 - 10, ty)], fill=(64, 58, 84), width=1)
        ty += 8

        # Roster notes
        draw.text((ix0 + 10, ty), "Roster Note:", fill=(166, 196, 226), font=f_k)
        ty += 18
        for line in textwrap.wrap(rec.get("roster_notes", "") or "—", width=52)[:3]:
            draw.text((ix0 + 12, ty), line, fill=(205, 212, 226), font=f_small)
            ty += 16

        ty += 6
        draw.line([(ix0 + 10, ty), (ix1 - 10, ty)], fill=(64, 58, 84), width=1)
        ty += 8

        # Visually-Verified Defect section
        vnote = VERIFIED_VISUAL_DEFECTS.get(mid)
        if vnote:
            draw.text((ix0 + 10, ty), "Visually-Verified Defects:", fill=(255, 198, 122), font=f_warn)
            ty += 18
            for line in textwrap.wrap(vnote, width=50)[:6]:
                if ty + 15 > y_img + ph - 6:
                    break
                draw.text((ix0 + 12, ty), line, fill=(255, 238, 214), font=f_small)
                ty += 16
        else:
            draw.text((ix0 + 10, ty), "Automated Forensic Summary (Pending Visual QA):", fill=(255, 198, 122), font=f_warn)
            ty += 18
            flags = []
            if dup_pct >= 25.0:
                flags.append(f"Double-sided duplicate bake ({dup_pct:.0f}% dup tris)")
            elif dup_pct >= 5.0:
                flags.append(f"Partial double-sided faces ({dup_pct:.0f}% dup)")
            if rec["floating_fragments"] > 0:
                flags.append(f"{rec['floating_fragments']} detached floating shell(s) >1.5 cm")
            if rec["connected_components"] >= 50:
                flags.append(f"Fragmented into {rec['connected_components']} welded shells")
            if rec["total_effective_tris"] >= 14000:
                flags.append(f"High density ({rec['total_effective_tris']:,} eff. tris)")
            if rec["max_display_size"] >= 1.0:
                flags.append(f"Hero-scale stage visibility ({rec['max_display_size']:.2f} m)")
            for line in textwrap.wrap("; ".join(flags) or "High composite score", width=50)[:5]:
                draw.text((ix0 + 12, ty), line, fill=(235, 224, 200), font=f_small)
                ty += 16

    canvas.save(out_path, format="PNG")
    print(f"[Contact Sheet] Saved {out_path.relative_to(REPO_ROOT)} ({total_w}x{total_h})", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--recompose-only", action="store_true", help="Skip Cycles renders and recompose sheets from cached renders")
    parser.add_argument("--only-missing", action="store_true", help="Render only candidates lacking a cached individual 3D PNG")
    args = parser.parse_args()

    RENDERS_DIR.mkdir(parents=True, exist_ok=True)
    with open(RANKED_JSON, "r", encoding="utf-8") as f:
        ranked = json.load(f)

    top10 = ranked["top_10_for_contact_sheets_with_jpeg"]
    assert len(top10) == 10, f"Expected 10 candidates, got {len(top10)}"

    if not args.recompose_only:
        render_top10_individuals(top10, only_missing=args.only_missing)

    build_contact_sheet(
        top10[:5],
        rank_start=1,
        title="Neon Round-2 Triage Contact Sheet — Ranks #1–#5 (Matched Floor Pack 3D vs Gallery Reference)",
        subtitle="Cycles CPU · Khronos PBR Neutral · #808080 Studio · Excludes wax_wailer, bell_crawler, peony, brack, mab_milktooth, seam_stalker · Note: cerebrax_3d (#2 raw) lacks JPEG",
        out_path=RENDERS_DIR / "triage_contact_sheet_top1_5.png",
    )
    build_contact_sheet(
        top10[5:10],
        rank_start=6,
        title="Neon Round-2 Triage Contact Sheet — Ranks #6–#10 (Matched Floor Pack 3D vs Gallery Reference)",
        subtitle="Cycles CPU · Khronos PBR Neutral · #808080 Studio · Excludes wax_wailer, bell_crawler, peony, brack, mab_milktooth, seam_stalker · Note: molting_saint_3d (#7 raw) lacks JPEG",
        out_path=RENDERS_DIR / "triage_contact_sheet_top6_10.png",
    )


if __name__ == "__main__":
    main()

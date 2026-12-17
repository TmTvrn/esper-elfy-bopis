#!/usr/bin/env python3
"""
Neon Batch 5 — Scoreblaze (scoreblaze, Gallery 132, Noise Parade) Production Builder.

Builds a faithful, crisp, low-poly OPAQUE PBR GLB replacement under:
  art-source/shelf-atlas/display-lab/studies/neon/batch-5/scoreblaze/

Design & Technical Guarantees:
  - Faithful chunky matte-charcoal arcade robot silhouette matching casting/refs/scoreblaze.jpg
    and /tmp/scoreblaze_original.blend (1.000 x ~0.34 x ~0.91, Z_min = 0.0, facing -Y Blender).
  - Hero focal point: recessed matte-black LED face matrix screen framed by a proud glowing
    crimson-red dotted LED bezel border, displaying crisp pure-white pixel-art slanted
    mischievous eyes and huge curved toothy pixel-art grin (readable at parade-floor distance
    in both Color and Rec.709 Grayscale).
  - Iconic back easter egg preserved: recessed yellow "99" arcade high-score display with
    green equalizer bars and crimson LED frame.
  - Flexed blocky rainbow LED arms, sculpted matte-charcoal clenched fists (curled 4-knuckle
    finger wraps + thumbs), three tapered rainbow LED crown mohawk spikes, chamfered rainbow
    belly panel, and wide blocky feet with bold white-red-blue front LED toe panels planted
    flat on Z = 0.0.
  - Single OPAQUE PBR material (M_Scoreblaze_B5), 4x1K PNG textures (albedo, orm, normal,
    emissive), zero UV distortion (edge-aligned planar projection + exact 2D shelf packing),
    1,600-2,800 tris, 100% pass on neon_preflight.py (12/12 checks).
"""

from __future__ import annotations

import json
import math
import os
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
OUT_DIR = SCRIPT_DIR
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)

REPO_ROOT = SCRIPT_DIR.parents[6]
REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/scoreblaze.jpg"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "scoreblaze"
ASSET_NAME = "scoreblaze_b5"
STUDY_ID = "neon-batch-5"
MATERIAL_NAME = "M_Scoreblaze_B5"

GLB_PATH = OUT_DIR / f"{ASSET_NAME}.glb"
BLEND_PATH = OUT_DIR / f"{ASSET_NAME}.blend"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_SHEET_PATH = OUT_DIR / "proof_sheet.png"

TEX_SIZE = 1024
HERO_PARADE_SCALE = 1.302  # Exact Noise Parade hero scale from floor/parade.js:99

# Canonical Scoreblaze 26-block chassis blueprint (Blender Z-up, facing -Y, normalized footprint)
CANONICAL_BLOCKS = [
    # 0: Pelvis / lower waist block
    {
        "id": 0, "name": "pelvis", "role": "led_body", "bevel_segs": 2, "bevel_w": 0.0055,
        "verts": [[0.12869, 0.09238, 0.17816], [-0.17039, 0.10353, 0.27877], [-0.17039, -0.11977, 0.28578],
                  [0.15643, -0.12022, 0.27152], [0.15643, 0.10308, 0.2645], [0.12869, -0.11496, 0.18467],
                  [-0.15031, -0.11458, 0.19685], [-0.15031, 0.09277, 0.19033]],
        "faces": [[4, 3, 5, 0], [2, 3, 4, 1], [1, 4, 0, 7], [0, 5, 6, 7], [6, 2, 1, 7], [5, 3, 2, 6]],
    },
    # 1: Chamfered hexagonal lower torso / rainbow belly block
    {
        "id": 1, "name": "belly", "role": "led_belly", "bevel_segs": 2, "bevel_w": 0.006,
        "verts": [[0.15893, 0.09458, 0.24126], [0.25618, 0.12567, 0.31873], [0.23611, -0.16808, 0.34018],
                  [-0.25544, -0.13145, 0.3821], [-0.23892, -0.12567, 0.47657], [-0.21886, 0.16808, 0.45511],
                  [0.23677, -0.16113, 0.43601], [0.25684, 0.13263, 0.41455], [-0.23537, 0.16231, 0.36064],
                  [0.1432, -0.13566, 0.25808], [-0.17393, -0.11202, 0.28512], [-0.1582, 0.11822, 0.26831]],
        "faces": [[7, 6, 2, 1], [3, 2, 6, 4], [10, 3, 8, 11], [8, 1, 0, 11], [7, 1, 8, 5],
                  [0, 9, 10, 11], [8, 3, 4, 5], [1, 2, 9, 0], [9, 2, 3, 10], [5, 4, 6, 7]],
    },
    # 2: Tilted trapezoidal head-chest arcade monitor block
    {
        "id": 2, "name": "head", "role": "led_head", "bevel_segs": 2, "bevel_w": 0.007,
        "verts": [[0.23492, 0.14954, 0.41509], [0.21333, -0.06476, 0.72179], [-0.18593, 0.15127, 0.70378],
                  [-0.1773, -0.07841, 0.73052], [0.2047, 0.16492, 0.69505], [0.24474, -0.11182, 0.44552],
                  [-0.21764, -0.12798, 0.45584], [-0.22745, 0.13338, 0.42542]],
        "faces": [[2, 3, 1, 4], [6, 5, 1, 3], [0, 5, 6, 7], [4, 0, 7, 2], [1, 5, 0, 4], [7, 6, 3, 2]],
    },
    # 3: Center crown mohawk spike (tallest)
    {
        "id": 3, "name": "spike_c", "role": "led_spike", "bevel_segs": 2, "bevel_w": 0.0042,
        "verts": [[0.05474, 0.08508, 0.68497], [0.04324, 0.05689, 0.91258], [-0.00973, 0.10542, 0.90517],
                  [-0.00778, 0.05511, 0.91372], [0.04129, 0.1072, 0.90403], [0.05779, 0.00648, 0.69832],
                  [-0.02831, 0.00347, 0.70024], [-0.03136, 0.08207, 0.68689]],
        "faces": [[2, 3, 1, 4], [7, 6, 3, 2], [0, 5, 6, 7], [6, 5, 1, 3], [4, 0, 7, 2], [1, 5, 0, 4]],
    },
    # 4: Left (-X) flanking crown spike
    {
        "id": 4, "name": "spike_l", "role": "led_spike", "bevel_segs": 2, "bevel_w": 0.0038,
        "verts": [[-0.0668, 0.07648, 0.69961], [-0.14646, 0.03501, 0.83859], [-0.18231, 0.03166, 0.82139],
                  [-0.18385, 0.07284, 0.8166], [-0.14801, 0.07619, 0.83379], [-0.0643, 0.00995, 0.70735],
                  [-0.12739, 0.00406, 0.67709], [-0.12989, 0.07059, 0.66935]],
        "faces": [[2, 1, 4, 3], [7, 6, 2, 3], [1, 5, 0, 4], [0, 5, 6, 7], [4, 0, 7, 3], [6, 5, 1, 2]],
    },
    # 5: Right (+X) flanking crown spike
    {
        "id": 5, "name": "spike_r", "role": "led_spike", "bevel_segs": 2, "bevel_w": 0.0038,
        "verts": [[0.15295, 0.08047, 0.66303], [0.21469, 0.04553, 0.81253], [0.1795, 0.0464, 0.83131],
                  [0.17795, 0.08758, 0.82651], [0.21314, 0.08672, 0.80773], [0.15545, 0.01395, 0.67078],
                  [0.09352, 0.01547, 0.70383], [0.09102, 0.08199, 0.69608]],
        "faces": [[2, 1, 4, 3], [4, 0, 7, 3], [6, 5, 1, 2], [0, 5, 6, 7], [7, 6, 2, 3], [1, 5, 0, 4]],
    },
    # 6: Left (-X) shoulder joint
    {
        "id": 6, "name": "shld_l", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.005,
        "verts": [[-0.27165, -0.03652, 0.38203], [-0.17772, 0.05542, 0.3674], [-0.16885, 0.062, 0.46572],
                  [-0.17557, -0.03645, 0.47292], [-0.18444, -0.04302, 0.3746], [-0.26278, -0.02995, 0.48035],
                  [-0.25606, 0.0685, 0.47316], [-0.26493, 0.06192, 0.37484]],
        "faces": [[1, 4, 0, 7], [0, 5, 6, 7], [2, 3, 4, 1], [7, 6, 2, 1], [3, 5, 0, 4], [5, 3, 2, 6]],
    },
    # 7: Left (-X) bicep / upper arm
    {
        "id": 7, "name": "bicep_l", "role": "led_arm", "bevel_segs": 2, "bevel_w": 0.0048,
        "verts": [[-0.25397, 0.07266, 0.47848], [-0.3777, -0.05609, 0.42493], [-0.33584, -0.05737, 0.32483],
                  [-0.3473, 0.05036, 0.31866], [-0.38916, 0.05164, 0.41876], [-0.24184, -0.04141, 0.48501],
                  [-0.19752, -0.04277, 0.37902], [-0.20965, 0.0713, 0.37249]],
        "faces": [[1, 5, 0, 4], [4, 0, 7, 3], [0, 5, 6, 7], [7, 6, 2, 3], [6, 5, 1, 2], [2, 1, 4, 3]],
    },
    # 8: Left (-X) elbow joint
    {
        "id": 8, "name": "elbow_l", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.005,
        "verts": [[-0.29734, -0.04383, 0.3494], [-0.41788, -0.05379, 0.39945], [-0.42765, 0.0381, 0.39419],
                  [-0.33305, -0.04274, 0.43478], [-0.34282, 0.04915, 0.42952], [-0.38217, -0.05488, 0.31407],
                  [-0.39195, 0.03701, 0.30881], [-0.30712, 0.04806, 0.34414]],
        "faces": [[4, 2, 1, 3], [1, 5, 0, 3], [5, 1, 2, 6], [0, 5, 6, 7], [4, 3, 0, 7], [6, 2, 4, 7]],
    },
    # 9: Left (-X) forearm
    {
        "id": 9, "name": "forearm_l", "role": "led_arm", "bevel_segs": 2, "bevel_w": 0.0048,
        "verts": [[-0.31628, 0.06316, 0.39562], [-0.36586, -0.07482, 0.5184], [-0.45526, -0.08595, 0.4775],
                  [-0.47342, 0.01037, 0.49098], [-0.38402, 0.0215, 0.53188], [-0.29461, -0.0518, 0.37954],
                  [-0.40131, -0.06508, 0.33073], [-0.42298, 0.04988, 0.34681]],
        "faces": [[6, 5, 1, 2], [0, 5, 6, 7], [1, 5, 0, 4], [2, 1, 4, 3], [7, 6, 2, 3], [4, 0, 7, 3]],
    },
    # 10: Left (-X) fist outer LED block
    {
        "id": 10, "name": "fist_l", "role": "led_fist", "bevel_segs": 2, "bevel_w": 0.0052,
        "verts": [[-0.38489, 0.02994, 0.51838], [-0.33811, -0.07956, 0.5965], [-0.48005, -0.02735, 0.62404],
                  [-0.44436, -0.1217, 0.6081], [-0.37379, 0.0148, 0.61244], [-0.34697, -0.07031, 0.50144],
                  [-0.46208, -0.11597, 0.514], [-0.5, -0.01571, 0.53094]],
        "faces": [[2, 3, 1, 4], [4, 0, 7, 2], [0, 5, 6, 7], [1, 5, 0, 4], [7, 6, 3, 2], [6, 5, 1, 3]],
    },
    # 11: Left (-X) wrist / palm block (dark matte charcoal)
    {
        "id": 11, "name": "wrist_l", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.0045,
        "verts": [[-0.42508, -0.07806, 0.48493], [-0.35129, -0.04879, 0.47688], [-0.37805, 0.02198, 0.48883],
                  [-0.36748, 0.01432, 0.55783], [-0.34072, -0.05645, 0.54587], [-0.41451, -0.08572, 0.55392],
                  [-0.44127, -0.01495, 0.56588], [-0.45184, -0.00729, 0.49689]],
        "faces": [[1, 0, 7, 2], [3, 4, 1, 2], [4, 5, 0, 1], [6, 3, 2, 7], [0, 5, 6, 7], [5, 4, 3, 6]],
    },
    # 12: Left (-X) thumb block (dark matte charcoal)
    {
        "id": 12, "name": "thumb_l", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.0045,
        "verts": [[-0.39223, -0.08998, 0.53704], [-0.34534, -0.06438, 0.49048], [-0.36207, -0.02016, 0.49795],
                  [-0.35583, -0.02468, 0.53872], [-0.3391, -0.06891, 0.53125], [-0.40895, -0.04575, 0.54452],
                  [-0.4152, -0.04123, 0.50375], [-0.39847, -0.08546, 0.49628]],
        "faces": [[5, 0, 4, 3], [2, 3, 4, 1], [5, 3, 2, 6], [0, 5, 6, 7], [1, 4, 0, 7], [2, 1, 7, 6]],
    },
    # 13: Right (+X) shoulder joint
    {
        "id": 13, "name": "shld_r", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.005,
        "verts": [[0.17867, -0.07009, 0.34363], [0.27475, -0.07001, 0.43452], [0.28148, 0.02844, 0.42733],
                  [0.2726, 0.02186, 0.32901], [0.26588, -0.07659, 0.3362], [0.18754, -0.06351, 0.44195],
                  [0.19427, 0.03494, 0.43476], [0.18539, 0.02836, 0.33644]],
        "faces": [[5, 1, 2, 6], [7, 6, 2, 3], [0, 5, 6, 7], [4, 0, 7, 3], [1, 5, 0, 4], [2, 1, 4, 3]],
    },
    # 14: Right (+X) bicep / upper arm
    {
        "id": 14, "name": "bicep_r", "role": "led_arm", "bevel_segs": 2, "bevel_w": 0.0048,
        "verts": [[0.2358, -0.08313, 0.33071], [0.38181, -0.09801, 0.35796], [0.39669, 0.00914, 0.34945],
                  [0.36536, -0.08725, 0.46468], [0.38024, 0.0199, 0.45617], [0.21838, -0.07174, 0.4437],
                  [0.23414, 0.04171, 0.43469], [0.25156, 0.03032, 0.3217]],
        "faces": [[1, 0, 7, 2], [5, 0, 1, 3], [6, 5, 3, 4], [2, 7, 6, 4], [0, 5, 6, 7], [4, 3, 1, 2]],
    },
    # 15: Right (+X) elbow joint
    {
        "id": 15, "name": "elbow_r", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.005,
        "verts": [[0.41296, -0.08586, 0.46376], [0.427, -0.09503, 0.37274], [0.3364, -0.08365, 0.35763],
                  [0.34909, 0.00774, 0.35037], [0.43969, -0.00364, 0.36548], [0.42565, 0.00554, 0.45651],
                  [0.33505, 0.01692, 0.44139], [0.32236, -0.07448, 0.44865]],
        "faces": [[0, 1, 4, 5], [0, 5, 6, 7], [4, 1, 2, 3], [5, 4, 3, 6], [1, 0, 7, 2], [2, 7, 6, 3]],
    },
    # 16: Right (+X) forearm
    {
        "id": 16, "name": "forearm_r", "role": "led_arm", "bevel_segs": 2, "bevel_w": 0.0048,
        "verts": [[0.4255, -0.10919, 0.39414], [0.46085, -0.07691, 0.54447], [0.38194, 0.03846, 0.55085],
                  [0.36688, -0.05767, 0.56873], [0.47591, 0.01923, 0.52658], [0.31334, -0.08624, 0.4231],
                  [0.33132, 0.02851, 0.40176], [0.44347, 0.00555, 0.37279]],
        "faces": [[1, 0, 7, 4], [6, 5, 3, 2], [4, 7, 6, 2], [5, 0, 1, 3], [0, 5, 6, 7], [2, 3, 1, 4]],
    },
    # 17: Right (+X) fist outer LED block
    {
        "id": 17, "name": "fist_r", "role": "led_fist", "bevel_segs": 2, "bevel_w": 0.0052,
        "verts": [[0.5, 0.00816, 0.57072], [0.44252, -0.06922, 0.67556], [0.33615, -0.03755, 0.64587],
                  [0.3686, 0.05825, 0.63177], [0.47498, 0.02658, 0.66147], [0.46551, -0.09363, 0.5857],
                  [0.35027, -0.05932, 0.55352], [0.38476, 0.04247, 0.53855]],
        "faces": [[2, 1, 4, 3], [4, 0, 7, 3], [0, 5, 6, 7], [7, 6, 2, 3], [6, 5, 1, 2], [1, 5, 0, 4]],
    },
    # 18: Right (+X) wrist / palm block (dark matte charcoal)
    {
        "id": 18, "name": "wrist_r", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.0045,
        "verts": [[0.34113, -0.03205, 0.59065], [0.42936, -0.06879, 0.54414], [0.4537, 0.00307, 0.53357],
                  [0.41501, -0.05405, 0.61127], [0.43935, 0.0178, 0.6007], [0.36548, 0.0398, 0.58008],
                  [0.37983, 0.02506, 0.51294], [0.35549, -0.04679, 0.52351]],
        "faces": [[1, 3, 0, 7], [0, 5, 6, 7], [0, 3, 4, 5], [1, 7, 6, 2], [6, 5, 4, 2], [4, 3, 1, 2]],
    },
    # 19: Right (+X) thumb block (dark matte charcoal)
    {
        "id": 19, "name": "thumb_r", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.0045,
        "verts": [[0.34914, -0.05736, 0.54117], [0.40233, -0.07319, 0.55601], [0.39384, -0.06448, 0.59568],
                  [0.40906, -0.01957, 0.58908], [0.41754, -0.02828, 0.54941], [0.34066, -0.04865, 0.58084],
                  [0.35587, -0.00374, 0.57423], [0.36435, -0.01245, 0.53456]],
        "faces": [[6, 5, 2, 3], [0, 5, 6, 7], [6, 3, 4, 7], [1, 0, 7, 4], [1, 2, 5, 0], [3, 2, 1, 4]],
    },
    # 20: Left (-X) foot block (flat on Z = 0.0)
    {
        "id": 20, "name": "foot_l", "role": "led_foot", "bevel_segs": 2, "bevel_w": 0.0052,
        "verts": [[-0.23406, -0.15283, 0.0], [-0.09886, -0.10908, 0.10053], [-0.27477, 0.00649, 0.10053],
                  [-0.14285, 0.04432, 0.10053], [-0.23078, -0.14691, 0.10053], [-0.09294, -0.11236, 0.0],
                  [-0.28069, 0.00977, 0.0], [-0.13956, 0.05024, 0.0]],
        "faces": [[6, 0, 4, 2], [7, 5, 0, 6], [1, 5, 7, 3], [1, 3, 2, 4], [3, 7, 6, 2], [0, 5, 1, 4]],
    },
    # 21: Left (-X) ankle joint
    {
        "id": 21, "name": "ankle_l", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.0045,
        "verts": [[-0.22338, -0.09166, 0.1133], [-0.13441, -0.06615, 0.06862], [-0.1608, 0.02589, 0.06862],
                  [-0.1608, 0.02589, 0.1133], [-0.13441, -0.06615, 0.1133], [-0.24977, 0.00037, 0.1133],
                  [-0.24977, 0.00037, 0.06862], [-0.22338, -0.09166, 0.06862]],
        "faces": [[2, 1, 7, 6], [0, 5, 6, 7], [0, 4, 3, 5], [5, 3, 2, 6], [1, 4, 0, 7], [2, 3, 4, 1]],
    },
    # 22: Left (-X) thigh / leg block
    {
        "id": 22, "name": "leg_l", "role": "led_leg", "bevel_segs": 2, "bevel_w": 0.0052,
        "verts": [[-0.25059, 0.02197, 0.10325], [-0.15285, 0.0456, 0.24939], [-0.14398, -0.06167, 0.26317],
                  [-0.05539, -0.06167, 0.20621], [-0.06425, 0.0456, 0.19243], [-0.15663, 0.02197, 0.04284],
                  [-0.14724, -0.09161, 0.05744], [-0.24121, -0.09161, 0.11784]],
        "faces": [[1, 0, 7, 2], [4, 1, 2, 3], [5, 0, 1, 4], [0, 5, 6, 7], [2, 7, 6, 3], [6, 5, 4, 3]],
    },
    # 23: Right (+X) foot block (flat on Z = 0.0)
    {
        "id": 23, "name": "foot_r", "role": "led_foot", "bevel_segs": 2, "bevel_w": 0.0052,
        "verts": [[0.20841, -0.0874, 0.0], [0.20493, -0.0816, 0.10053], [0.11037, 0.10644, 0.10053],
                  [0.07177, -0.0484, 0.10053], [0.24353, 0.07324, 0.10053], [0.24934, 0.07673, 0.0],
                  [0.06596, -0.05189, 0.0], [0.10689, 0.11224, 0.0]],
        "faces": [[6, 0, 1, 3], [7, 5, 0, 6], [1, 0, 5, 4], [7, 6, 3, 2], [4, 5, 7, 2], [1, 4, 2, 3]],
    },
    # 24: Right (+X) ankle joint
    {
        "id": 24, "name": "ankle_r", "role": "chassis", "bevel_segs": 1, "bevel_w": 0.0045,
        "verts": [[0.1058, -0.00426, 0.06862], [0.21877, 0.06626, 0.06862], [0.21877, 0.06626, 0.1133],
                  [0.1956, -0.02665, 0.06862], [0.1956, -0.02665, 0.1133], [0.1058, -0.00426, 0.1133],
                  [0.12896, 0.08865, 0.1133], [0.12896, 0.08865, 0.06862]],
        "faces": [[1, 3, 0, 7], [0, 5, 6, 7], [7, 6, 2, 1], [5, 4, 2, 6], [4, 5, 0, 3], [2, 4, 3, 1]],
    },
    # 25: Right (+X) thigh / leg block
    {
        "id": 25, "name": "leg_r", "role": "led_leg", "bevel_segs": 2, "bevel_w": 0.0052,
        "verts": [[0.12947, -0.02019, 0.03725], [0.0483, -0.06657, 0.1779], [0.13847, -0.06657, 0.23232],
                  [0.12205, 0.03719, 0.25952], [0.03188, 0.03719, 0.2051], [0.11208, 0.08967, 0.06605],
                  [0.20772, 0.08967, 0.12377], [0.2251, -0.02019, 0.09497]],
        "faces": [[1, 0, 7, 2], [2, 3, 4, 1], [7, 6, 3, 2], [6, 5, 4, 3], [0, 5, 6, 7], [4, 5, 0, 1]],
    },
]


# ---------------------------------------------------------------------------
# Geometry Construction Helpers
# ---------------------------------------------------------------------------
def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)


def compute_face_frame(verts_3d: list[Vector], normal: Vector) -> tuple[Vector, Vector]:
    """
    Compute an undistorted, edge-aligned 2D tangent frame (u_axis, v_axis) for a planar face.
    - v_axis aligns with the quad's edge axis closest to world +Z (or +Y for horizontal faces).
    - u_axis = cross(v_axis, normal) points viewer-RIGHT when looking straight at the face.
    """
    n = normal.normalized()
    ref_up = Vector((0.0, 0.0, 1.0)) if abs(n.z) < 0.82 else Vector((0.0, 1.0, 0.0))

    if len(verts_3d) == 4:
        p0, p1, p2, p3 = verts_3d
        d_a = (p1 - p0) + (p2 - p3)
        d_b = (p3 - p0) + (p2 - p1)
        cands = []
        for d in (d_a, -d_a, d_b, -d_b):
            dp = d - n * d.dot(n)
            if dp.length > 1e-8:
                cands.append(dp.normalized())
        if cands:
            v_axis = max(cands, key=lambda c: c.dot(ref_up))
            u_axis = v_axis.cross(n).normalized()
            v_axis = n.cross(u_axis).normalized()
            return u_axis, v_axis

    v_axis = (ref_up - n * ref_up.dot(n))
    if v_axis.length < 1e-8:
        v_axis = Vector((1.0, 0.0, 0.0)) - n * n.x
    v_axis.normalize()
    u_axis = v_axis.cross(n).normalized()
    return u_axis, v_axis


def classify_panel_face(blk_name: str, role: str, normal: Vector, center: Vector, blk_center: Vector) -> str:
    """Classify a main block face into a named LED panel kind or 'chassis'."""
    nx, ny, nz = normal.x, normal.y, normal.z
    if role == "chassis":
        return "chassis"

    if role == "led_head":
        if ny < -0.7:
            return "head_front_raw"
        if ny > 0.7:
            return "head_back_raw"
        if nz < -0.7:
            return "chassis"
        if nz > 0.7:
            return "head_top"
        return "head_side_r" if nx > 0 else "head_side_l"

    if role == "led_belly":
        if nz > 0.7 or nz < -0.7:
            return "chassis"
        if ny < -0.75:
            return "belly_front_upper" if nz > -0.10 else "belly_front_lower"
        if ny > 0.75:
            return "belly_back_upper" if nz > -0.20 else "belly_back_lower"
        return "belly_side_upper" if nz > -0.35 else "belly_side_lower"

    if role == "led_spike":
        if abs(nz) > 0.75:
            return "chassis"
        if ny < -0.5:
            return f"{blk_name}_front"
        if ny > 0.5:
            return f"{blk_name}_back"
        return f"{blk_name}_side"

    if role == "led_body":  # pelvis
        if abs(nz) > 0.7:
            return "chassis"
        if ny < -0.6:
            return "pelvis_front"
        if ny > 0.6:
            return "pelvis_back"
        return "pelvis_side"

    if role == "led_arm":
        # Arms have 4 long faces and 2 cap ends facing inward/outward along the limb
        # Bicep runs mainly along X; forearm runs mainly along Z
        if "bicep" in blk_name:
            if abs(nx) > 0.80:
                return "chassis"
            return f"{blk_name}_panel"
        else:  # forearm
            if abs(nz) > 0.80:
                return "chassis"
            return f"{blk_name}_panel"

    if role == "led_fist":
        # Fist shows vibrant LEDs on front, back, outer side, and top; inner palm/bottom are dark charcoal
        if nz < -0.70:
            return "chassis"
        if blk_name == "fist_l" and nx > 0.72:
            return "chassis"  # inner palm faces +X on left fist
        if blk_name == "fist_r" and nx < -0.72:
            return "chassis"  # inner palm faces -X on right fist
        return f"{blk_name}_panel"

    if role == "led_leg":
        # Thigh runs obliquely along X/Z; caps have |nz|>0.72 and |nx|>0.4
        if abs(nz) > 0.75:
            return "chassis"
        return f"{blk_name}_panel"

    if role == "led_foot":
        if nz < -0.7 or nz > 0.7:
            return "chassis"
        if ny < -0.75:
            return f"{blk_name}_front"
        if ny > 0.75:
            return f"{blk_name}_back"
        return f"{blk_name}_side"

    return "chassis"


def make_beveled_block_bmesh(blk: dict) -> tuple[bmesh.types.BMesh, dict[int, str]]:
    """
    Build one watertight, outward-normal beveled block BMesh from a canonical block spec.
    Returns (bm, tag_to_panel_name) where face layer 'panel_tag' stores integer panel IDs (0 = chassis).
    """
    bm = bmesh.new()
    tag_layer = bm.faces.layers.int.new("panel_tag")

    pts = np.array(blk["verts"], dtype=np.float64)
    blk_center = Vector(pts.mean(axis=0))
    # Subtle +7% strongman chunkiness boost on bicep/forearm/fist armor blocks matching scoreblaze.jpg
    arm_boost = 1.07 if blk["role"] in ("led_arm", "led_fist") else 1.0
    bverts = [bm.verts.new(blk_center + (Vector(co) - blk_center) * arm_boost) for co in blk["verts"]]

    for f_idx in blk["faces"]:
        bm.faces.new([bverts[i] for i in f_idx])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.faces.ensure_lookup_table()
    bm.edges.ensure_lookup_table()

    tag_to_name: dict[int, str] = {0: "chassis"}
    next_tag = 1
    for f in bm.faces:
        pname = classify_panel_face(blk["name"], blk["role"], f.normal, f.calc_center_median(), blk_center)
        if pname == "chassis":
            f[tag_layer] = 0
        else:
            f[tag_layer] = next_tag
            tag_to_name[next_tag] = pname
            next_tag += 1

    # Clamp bevel width cleanly to avoid any edge collapse
    min_edge = min(e.calc_length() for e in bm.edges)
    bevel_w = min(blk["bevel_w"], min_edge * 0.18)

    ret = bmesh.ops.bevel(
        bm,
        geom=list(bm.edges),
        offset=bevel_w,
        offset_type="OFFSET",
        segments=blk["bevel_segs"],
        profile=0.55,
        affect="EDGES",
        clamp_overlap=True,
    )
    for bf in ret["faces"]:
        bf[tag_layer] = 0

    # Special hero geometry: physically recessed front arcade screen & back "99" scoreboard on Head
    if blk["name"] == "head":
        bm.faces.ensure_lookup_table()
        front_faces = [f for f in bm.faces if tag_to_name.get(f[tag_layer]) == "head_front_raw"]
        back_faces = [f for f in bm.faces if tag_to_name.get(f[tag_layer]) == "head_back_raw"]

        if front_faces:
            ff = front_faces[0]
            fn = ff.normal.copy().normalized()
            f_center = ff.calc_center_median().copy()
            u_ax, v_ax = compute_face_frame([v.co for v in ff.verts], fn)

            # 1. Inset outer proud bezel rim (carries the glowing crimson-red LED dots!)
            ins = bmesh.ops.inset_individual(
                bm, faces=[ff], thickness=0.021, depth=0.0, use_even_offset=True
            )
            for rf in ins["faces"]:
                rc = rf.calc_center_median() - f_center
                du, dv = rc.dot(u_ax), rc.dot(v_ax)
                if abs(dv) >= abs(du) * 0.65:
                    bname = "head_bezel_top" if dv > 0 else "head_bezel_bot"
                else:
                    bname = "head_bezel_right" if du > 0 else "head_bezel_left"
                rf[tag_layer] = next_tag
                tag_to_name[next_tag] = bname
                next_tag += 1

            # 2. Recess inner screen pocket cleanly inward (-fn * 0.015m) with subtle chamfer wall
            ext = bmesh.ops.extrude_discrete_faces(bm, faces=[ff])
            new_screen = ext["faces"][0]
            sc_center = new_screen.calc_center_median()
            for v in new_screen.verts:
                v.co = sc_center + (v.co - sc_center) * 0.965 - fn * 0.015
            # Tag the 4 recess side walls as dark matte-charcoal chassis
            for e in new_screen.edges:
                for lf in e.link_faces:
                    if lf != new_screen:
                        lf[tag_layer] = 0
            new_screen[tag_layer] = next_tag
            tag_to_name[next_tag] = "head_front_screen"
            next_tag += 1

        if back_faces:
            bf_face = back_faces[0]
            bn = bf_face.normal.copy().normalized()
            # Subtle recessed arcade scoreboard pocket on back of head
            ins_b = bmesh.ops.inset_individual(
                bm, faces=[bf_face], thickness=0.016, depth=0.0, use_even_offset=True
            )
            for rf in ins_b["faces"]:
                rf[tag_layer] = 0
            ext_b = bmesh.ops.extrude_discrete_faces(bm, faces=[bf_face])
            new_back = ext_b["faces"][0]
            bc_center = new_back.calc_center_median()
            for v in new_back.verts:
                v.co = bc_center + (v.co - bc_center) * 0.975 - bn * 0.008
            for e in new_back.edges:
                for lf in e.link_faces:
                    if lf != new_back:
                        lf[tag_layer] = 0
            new_back[tag_layer] = next_tag
            tag_to_name[next_tag] = "head_back_score"
            next_tag += 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm, tag_to_name


def make_sculpted_knuckle_shells() -> list[tuple[bmesh.types.BMesh, dict[int, str]]]:
    """
    Add 4 crisp beveled dark matte-charcoal curled knuckle/finger blocks along the inner-palm
    side of each clenched fist (matching scoreblaze.jpg's chunky strongman fists).
    Embedded cleanly into fist/wrist shells so contact_components stays strictly 1.
    """
    shells = []
    fist_specs = [
        # Left fist (-X): palm faces (+X, -Y), fingers wrap along the inner-front edge
        (CANONICAL_BLOCKS[10], CANONICAL_BLOCKS[11], -1.0),
        # Right fist (+X): palm faces (-X, -Y), fingers wrap along the inner-front edge
        (CANONICAL_BLOCKS[17], CANONICAL_BLOCKS[18], +1.0),
    ]
    for fist_blk, wrist_blk, side_sign in fist_specs:
        f_pts = np.array(fist_blk["verts"], dtype=np.float64)
        w_pts = np.array(wrist_blk["verts"], dtype=np.float64)
        f_c = Vector(f_pts.mean(axis=0))
        w_c = Vector(w_pts.mean(axis=0))

        # Local orthonormal fist basis:
        # up_ax: wrist -> fist top
        up_ax = (f_c - w_c).normalized()
        # in_ax: pointing inward toward body center (side_sign = -1 -> +X, side_sign = +1 -> -X)
        raw_in = Vector((-side_sign * 0.92, -0.35, -0.08))
        in_ax = (raw_in - up_ax * raw_in.dot(up_ax)).normalized()
        # fwd_ax: pointing roughly -Y (front of fist)
        fwd_ax = up_ax.cross(in_ax).normalized()
        if fwd_ax.y > 0:
            fwd_ax = -fwd_ax
        in_ax = fwd_ax.cross(up_ax).normalized()
        if in_ax.x * (-side_sign) < 0:
            in_ax = -in_ax

        # Place 3 bold curled knuckle/finger ridges cleanly along fwd_ax across the inner palm
        for ki, t in enumerate((-0.028, 0.0, 0.028)):
            bm = bmesh.new()
            tag_layer = bm.faces.layers.int.new("panel_tag")
            # Dimensions: thickness along in_ax, width along fwd_ax, height along up_ax
            dims = (0.044, 0.024, 0.050)
            bmesh.ops.create_cube(bm, size=1.0)
            for v in bm.verts:
                v.co.x *= dims[0]
                v.co.y *= dims[1]
                v.co.z *= dims[2]
            bmesh.ops.bevel(
                bm,
                geom=list(bm.edges),
                offset=0.0045,
                offset_type="OFFSET",
                segments=1,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
            )
            center = f_c + in_ax * 0.042 + fwd_ax * t - up_ax * 0.006
            rot_m = Matrix((
                (in_ax.x, fwd_ax.x, up_ax.x, center.x),
                (in_ax.y, fwd_ax.y, up_ax.y, center.y),
                (in_ax.z, fwd_ax.z, up_ax.z, center.z),
                (0.0, 0.0, 0.0, 1.0),
            ))
            bmesh.ops.transform(bm, matrix=rot_m, verts=bm.verts)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            for f in bm.faces:
                f[tag_layer] = 0
            shells.append((bm, {0: "chassis"}))
    return shells


# ---------------------------------------------------------------------------
# Undistorted Per-Face UV Projection & Exact Non-Overlapping 2D Shelf Packer
# ---------------------------------------------------------------------------
def get_panel_priority_px_per_m(panel_name: str) -> float:
    """Return target texel density (px/m) so hero face/belly get ultra-crisp LED detail."""
    if panel_name == "head_front_screen":
        return 1020.0
    if panel_name.startswith("head_bezel_"):
        return 960.0
    if panel_name == "head_back_score":
        return 820.0
    if panel_name in ("belly_front_upper", "belly_front_lower"):
        return 800.0
    if panel_name in ("belly_back_upper", "belly_back_lower"):
        return 640.0
    if panel_name == "chassis":
        return 68.0
    if "foot" in panel_name and "front" in panel_name:
        return 760.0
    if "spike" in panel_name or "fist" in panel_name or "forearm" in panel_name:
        return 620.0
    return 560.0


def shelf_pack_rects(rects: list[tuple[int, int, int]], atlas_size: int, pad: int = 5, margin: int = 8):
    """
    Deterministic non-overlapping 2D skyline/shelf packer.
    rects: list of (idx, width_px, height_px)
    Returns (success, placements_dict[idx -> (x0, y0, w, h)]) where coordinates are in [margin, atlas_size - margin].
    """
    usable = atlas_size - 2 * margin
    # Sort tallest first, then widest
    ordered = sorted(rects, key=lambda r: (-r[2], -r[1], r[0]))
    x, y, row_h = margin, margin, 0
    placements = {}
    for idx, w, h in ordered:
        if w > usable or h > usable:
            return False, {}
        if x + w > atlas_size - margin:
            x = margin
            y += row_h + pad
            row_h = 0
        if y + h > atlas_size - margin:
            return False, {}
        placements[idx] = (x, y, w, h)
        x += w + pad
        if h > row_h:
            row_h = h
    return True, placements


def build_combined_mesh_and_uvs() -> tuple[bpy.types.Object, list[dict]]:
    """
    Construct all beveled blocks + sculpted knuckles, normalize cleanly to
    origin=(0,0,0), Z_min=0.0, max_extent=1.0, assign strictly non-overlapping
    undistorted UVs to every face, triangulate, and return (mesh_obj, panel_uv_specs).
    """
    all_shells: list[tuple[bmesh.types.BMesh, dict[int, str]]] = []
    for blk in CANONICAL_BLOCKS:
        all_shells.append(make_beveled_block_bmesh(blk))
    all_shells.extend(make_sculpted_knuckle_shells())

    # Merge into one unified BMesh while preserving unique global panel_tag integers
    master = bmesh.new()
    m_tag = master.faces.layers.int.new("panel_tag")
    global_tag_to_name: dict[int, str] = {0: "chassis"}
    next_gtag = 1

    for sub_bm, sub_map in all_shells:
        s_tag = sub_bm.faces.layers.int.get("panel_tag")
        local_to_global = {0: 0}
        for k, v in sub_map.items():
            if k == 0:
                continue
            local_to_global[k] = next_gtag
            global_tag_to_name[next_gtag] = v
            next_gtag += 1

        vmap = {}
        for v in sub_bm.verts:
            vmap[v] = master.verts.new(v.co)
        for f in sub_bm.faces:
            nf = master.faces.new([vmap[v] for v in f.verts])
            nf[m_tag] = local_to_global[f[s_tag]]
        sub_bm.free()

    bmesh.ops.recalc_face_normals(master, faces=master.faces)

    # Normalize geometry: center X/Y at 0, place Z_min == 0.0, max_extent == 1.0
    coords = np.array([list(v.co) for v in master.verts], dtype=np.float64)
    bmin = coords.min(axis=0)
    bmax = coords.max(axis=0)
    dims = bmax - bmin
    scale = 1.0 / float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = bmin[2]
    for v in master.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - zmin) * scale

    master.verts.ensure_lookup_table()
    master.faces.ensure_lookup_table()

    # Project every polygon onto its exact edge-aligned 2D tangent plane
    face_records = []
    for fi, f in enumerate(master.faces):
        pname = global_tag_to_name[f[m_tag]]
        n = f.normal.normalized()
        verts_3d = [v.co.copy() for v in f.verts]
        u_ax, v_ax = compute_face_frame(verts_3d, n)
        pts_2d = [(p.dot(u_ax), p.dot(v_ax)) for p in verts_3d]
        us = [p[0] for p in pts_2d]
        vs = [p[1] for p in pts_2d]
        umin, umax = min(us), max(us)
        vmin, vmax = min(vs), max(vs)
        w_m = max(umax - umin, 1e-6)
        h_m = max(vmax - vmin, 1e-6)
        norm_pts = [(u - umin, v - vmin) for (u, v) in pts_2d]
        face_records.append({
            "fi": fi,
            "face": f,
            "panel_name": pname,
            "is_led": pname != "chassis",
            "w_m": w_m,
            "h_m": h_m,
            "pts_local": norm_pts,
            "normal": n,
            "center": f.calc_center_median().copy(),
            "base_ppm": get_panel_priority_px_per_m(pname),
        })

    # Binary search global scale multiplier so ALL islands fit comfortably with generous gutters
    lo, hi = 0.25, 1.50
    best_placements = None
    best_mult = lo
    for _ in range(18):
        mid = 0.5 * (lo + hi)
        rects = []
        for rec in face_records:
            ppm = rec["base_ppm"] * (mid if rec["is_led"] else min(1.0, mid * 0.95))
            if rec["is_led"]:
                w_px = max(18, int(math.ceil(rec["w_m"] * ppm)))
                h_px = max(18, int(math.ceil(rec["h_m"] * ppm)))
            else:
                # Guarantee minimum 5 px on every chassis/bevel island so zero_area_uv_tris == 0
                w_px = max(5, int(math.ceil(rec["w_m"] * ppm)))
                h_px = max(5, int(math.ceil(rec["h_m"] * ppm)))
            rects.append((rec["fi"], w_px, h_px))
        ok, placements = shelf_pack_rects(rects, TEX_SIZE, pad=4, margin=8)
        if ok:
            best_placements = placements
            best_mult = mid
            lo = mid
        else:
            hi = mid

    assert best_placements is not None, "UV shelf packer failed to fit atlas"
    print(f"UV shelf packer converged at scale_mult={best_mult:.3f} for {len(face_records)} faces")

    # Assign exact undistorted UVs (preserving true Euclidean aspect ratio inside each packed box!)
    uv_layer = master.loops.layers.uv.new("UVMap")
    panel_uv_specs = []
    inv_s = 1.0 / float(TEX_SIZE)

    for rec in face_records:
        fi = rec["fi"]
        x0, y0, box_w, box_h = best_placements[fi]
        # Uniform scale inside the packed box so circles stay 100% circular!
        s_px = min(box_w / rec["w_m"], box_h / rec["h_m"])
        actual_w = rec["w_m"] * s_px
        actual_h = rec["h_m"] * s_px
        ox = x0 + 0.5 * (box_w - actual_w)
        oy = y0 + 0.5 * (box_h - actual_h)

        # In Blender UV: u = px / S, v = 1.0 - py / S (PIL y=0 is top -> v=1.0)
        # Note: in our tangent frame v_local increases UPWARD -> PIL py decreases as v_local increases!
        poly_px = []
        for loop, (lu, lv) in zip(rec["face"].loops, rec["pts_local"]):
            px = ox + lu * s_px
            py = (oy + actual_h) - lv * s_px
            u_uv = px * inv_s
            v_uv = 1.0 - py * inv_s
            loop[uv_layer].uv = (u_uv, v_uv)
            poly_px.append((px, py))

        if rec["is_led"]:
            panel_uv_specs.append({
                "panel_name": rec["panel_name"],
                "x0": ox, "y0": oy,
                "w": actual_w, "h": actual_h,
                "box": (x0, y0, box_w, box_h),
                "poly_px": poly_px,
                "w_m": rec["w_m"], "h_m": rec["h_m"],
                "center": tuple(rec["center"]),
                "normal": tuple(rec["normal"]),
            })

    # Triangulate cleanly (preserving exact UVs inside every convex polygon -> zero UV overlap!)
    bmesh.ops.triangulate(master, faces=master.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(master, faces=master.faces)

    # Create final Blender Mesh & Object with exact engine root node name "scoreblaze"
    mesh = bpy.data.meshes.new(MODEL_ID)
    master.to_mesh(mesh)
    master.free()

    # Crisp flat shading on machined panels & chamfered edges -> dot(vn, gn) == 1.0 everywhere!
    mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = 1

    print(f"Built {MODEL_ID}: {len(mesh.polygons)} tris, {len(mesh.vertices)} verts, {len(panel_uv_specs)} LED panels")
    return obj, panel_uv_specs


# ---------------------------------------------------------------------------
# Procedural 4x1K Emissive Dot-Matrix PBR Texture Painting
# ---------------------------------------------------------------------------
# Crisp arcade LED color palette (sRGB values; rendered with hot luminous core + saturated ring)
LED_COLORS = {
    "R": np.array([1.00, 0.11, 0.10], dtype=np.float32),  # Vivid crimson arcade red
    "O": np.array([1.00, 0.44, 0.05], dtype=np.float32),  # Hot arcade orange
    "Y": np.array([1.00, 0.88, 0.06], dtype=np.float32),  # Blazing arcade yellow
    "G": np.array([0.08, 0.96, 0.24], dtype=np.float32),  # Neon emerald green
    "C": np.array([0.05, 0.86, 1.00], dtype=np.float32),  # Electric cyan
    "B": np.array([0.10, 0.34, 1.00], dtype=np.float32),  # Cobalt arcade blue
    "M": np.array([0.96, 0.14, 0.72], dtype=np.float32),  # Neon magenta
    "W": np.array([1.00, 1.00, 1.00], dtype=np.float32),  # Blazing pure white
    "U": None,  # Unlit glossy dark LED dome (visible dot-matrix grid on black face screen!)
}

# Iconic Scoreblaze Face Screen Pixel Art (21 cols x 13 rows)
# Mischievous slanted V-eyes with tiny 1-px inner pupil glint + HUGE wide curved toothy pixel grin!
FACE_BITMAP = [
    "..WW.............WW..",
    "..WWWW.........WWWW..",
    "...WWWW.......WWWW...",
    "....WW.WW...WW.WW....",
    ".....WWWW...WWWW.....",
    ".W.................W.",
    ".WWWW...........WWWW.",
    ".WWWWWWWWWWWWWWWWWWW.",
    "..WW.WW.WWWWW.WW.WW..",
    "..WWWWWWWWWWWWWWWWW..",
    "...WW.WW.WWW.WW.WW...",
    ".....WWWWWWWWWWW.....",
    ".......WWWWWWW.......",
]

# Iconic Back "99" Arcade High-Score Screen (19 cols x 12 rows, matching original collectibles.glb!)
BACK_SCORE_BITMAP = [
    "RRRRRRRRRRRRRRRRRRR",
    "R.................R",
    "R...YYYY...YYYY...R",
    "R...Y..Y...Y..Y...R",
    "R.G.Y..Y...Y..Y.G.R",
    "R.G.YYYY...YYYY.G.R",
    "R.G....Y......Y.G.R",
    "R.G....Y......Y.G.R",
    "R.G.YYYY...YYYY.G.R",
    "R.................R",
    "RRRRR..RRRRR..RRRRR",
    "RRRRR..RRRRR..RRRRR",
]


def point_in_poly_mask(xs: np.ndarray, ys: np.ndarray, poly: list[tuple[float, float]]) -> np.ndarray:
    """Vectorized point-in-polygon ray casting for a 2D pixel grid."""
    inside = np.zeros(xs.shape, dtype=bool)
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        cond = ((y1 > ys) != (y2 > ys)) & (xs < (x2 - x1) * (ys - y1) / ((y2 - y1) + 1e-12) + x1)
        inside ^= cond
    return inside


def paint_led_dot(
    albedo: np.ndarray,
    ao: np.ndarray,
    rough: np.ndarray,
    metal: np.ndarray,
    nrm_x: np.ndarray,
    nrm_y: np.ndarray,
    emissive: np.ndarray,
    cx: float,
    cy: float,
    pitch: float,
    color_key: str,
    emissive_gain: float = 1.0,
    is_hero_white: bool = False,
) -> None:
    """Paint a single physically shaded circular-squircle LED lens dome into the 4 PBR buffers."""
    S = albedo.shape[0]
    rad_outer = pitch * 0.60
    x0 = max(0, int(math.floor(cx - rad_outer - 1)))
    x1 = min(S, int(math.ceil(cx + rad_outer + 2)))
    y0 = max(0, int(math.floor(cy - rad_outer - 1)))
    y1 = min(S, int(math.ceil(cy + rad_outer + 2)))
    if x1 <= x0 or y1 <= y0:
        return

    yy, xx = np.mgrid[y0:y1, x0:x1]
    dx = (xx + 0.5 - cx) / (pitch * 0.5)
    dy = (yy + 0.5 - cy) / (pitch * 0.5)

    # Rounded-square (squircle p=2.4) distance for crisp lush arcade LED lens silhouette
    p_exp = 2.4
    r_sq = (np.abs(dx) ** p_exp + np.abs(dy) ** p_exp) ** (1.0 / p_exp)
    r_circ = np.sqrt(dx * dx + dy * dy)

    lens_r = 0.80 if is_hero_white else 0.77
    socket_r = 0.92

    # 1. Dark recessed socket well around every LED diode
    in_socket = (r_sq >= lens_r) & (r_sq < socket_r)
    if np.any(in_socket):
        albedo[y0:y1, x0:x1][in_socket] = np.array([0.042, 0.045, 0.055], dtype=np.float32)
        ao[y0:y1, x0:x1][in_socket] = 0.42
        rough[y0:y1, x0:x1][in_socket] = 0.78

    # 2. LED lens dome (smooth convex normal + glossy clear epoxy ORM)
    in_lens = r_sq < lens_r
    rn = np.clip(r_circ / max(lens_r, 1e-4), 0.0, 1.0)
    dome_edge = np.clip((lens_r - r_sq) / 0.14, 0.0, 1.0)

    col = LED_COLORS[color_key]
    if col is None:
        # Unlit dark LED lens diode (subtle dark glassy bump on black face matrix!)
        if np.any(in_lens):
            unlit_col = np.array([0.068, 0.072, 0.088], dtype=np.float32)
            sl_alb = albedo[y0:y1, x0:x1]
            sl_alb[in_lens] = unlit_col
            ao[y0:y1, x0:x1][in_lens] = 0.82
            rough[y0:y1, x0:x1][in_lens] = 0.25
            metal[y0:y1, x0:x1][in_lens] = 0.05
            # OpenGL tangent-space dome normal (+X right, +Y up -> -dy!)
            nrm_x[y0:y1, x0:x1][in_lens] = np.clip(dx[in_lens] * 0.55, -0.75, 0.75)
            nrm_y[y0:y1, x0:x1][in_lens] = np.clip(-dy[in_lens] * 0.55, -0.75, 0.75)
        return

    # Lit LED lens: hot luminous core inside vivid saturated LED ring!
    core = np.clip(1.0 - rn * rn, 0.0, 1.0) ** 1.25
    white_mix = 0.78 if is_hero_white else 0.48
    lens_rgb = col[None, None, :] * (1.0 - white_mix * core[:, :, None]) + (white_mix * core[:, :, None])
    em_rgb = lens_rgb * (0.72 + 0.28 * core[:, :, None]) * emissive_gain

    if np.any(in_lens):
        w = dome_edge[:, :, None]
        albedo[y0:y1, x0:x1] = np.where(in_lens[:, :, None], lens_rgb * w + albedo[y0:y1, x0:x1] * (1.0 - w), albedo[y0:y1, x0:x1])
        ao[y0:y1, x0:x1] = np.where(in_lens, 1.0, ao[y0:y1, x0:x1])
        rough[y0:y1, x0:x1] = np.where(in_lens, 0.16, rough[y0:y1, x0:x1])
        metal[y0:y1, x0:x1] = np.where(in_lens, 0.03, metal[y0:y1, x0:x1])
        nrm_x[y0:y1, x0:x1] = np.where(in_lens, np.clip(dx * 0.78, -0.82, 0.82), nrm_x[y0:y1, x0:x1])
        nrm_y[y0:y1, x0:x1] = np.where(in_lens, np.clip(-dy * 0.78, -0.82, 0.82), nrm_y[y0:y1, x0:x1])
        emissive[y0:y1, x0:x1] = np.where(in_lens[:, :, None], np.maximum(emissive[y0:y1, x0:x1], em_rgb * w), emissive[y0:y1, x0:x1])

    # 3. Subtle colored LED halo bounce onto immediate dark socket housing (gives authentic arcade glow!)
    halo_mask = (~in_lens) & (r_circ < 1.18)
    if np.any(halo_mask):
        fall = np.clip((1.18 - r_circ) / (1.18 - lens_r), 0.0, 1.0) ** 1.9
        halo_strength = 0.28 if is_hero_white else 0.26
        halo_rgb = col[None, None, :] * (fall[:, :, None] * halo_strength * emissive_gain)
        emissive[y0:y1, x0:x1] = np.where(
            halo_mask[:, :, None],
            np.maximum(emissive[y0:y1, x0:x1], halo_rgb),
            emissive[y0:y1, x0:x1],
        )


def pick_rainbow_color(panel_name: str, col: int, row: int, ncols: int, nrows: int) -> str:
    """
    Deterministic, art-directed rainbow LED color choreography matching scoreblaze.jpg:
    - Belly front: sweeping diagonal rainbow waves (blue -> green -> yellow -> red -> blue + white sparks)
    - Crown spikes: stacked vivid rainbow color bars (red, yellow, green, blue, red)
    - Feet front: iconic bright white center grid flanked by vivid red & electric blue columns!
    - Arms/fists/legs/pelvis: vibrant arcade rainbow diagonal/block matrices with sparkling accents!
    """
    u = col / max(ncols - 1, 1)
    v = row / max(nrows - 1, 1)  # 0 = top, 1 = bottom

    # Feet front: unmistakable white-center + red & blue side columns (scoreblaze.jpg!)
    if "foot" in panel_name and "front" in panel_name:
        if col == 0:
            return "R" if "foot_l" in panel_name else "B"
        if col == ncols - 1:
            return "B" if "foot_l" in panel_name else "R"
        if row == 0 and col in (1, ncols - 2):
            return "B" if col == ncols - 2 else "R"
        return "W"

    # Feet sides: crisp rainbow bands
    if "foot" in panel_name:
        bands = ["G", "Y", "R", "B", "G", "R"]
        return bands[(col + row // 2) % len(bands)]

    # Crown spikes: vibrant horizontal/diagonal rainbow stacks matching scoreblaze.jpg!
    if panel_name.startswith("spike_"):
        if "spike_c" in panel_name:
            # Center spike: red top, yellow/green upper-mid, cobalt blue lower-mid, red base!
            if row <= 1:
                return "R" if col in (0, ncols - 1) else "W" if row == 1 and col == 1 else "R"
            if row <= 3:
                return "G" if col == 1 else "Y" if col == 2 else "R"
            if row <= 5:
                return "C" if col in (1, 2) else "G"
            if row <= 7:
                return "B"
            return "R"
        else:
            # Flanking spikes: red tip -> yellow/green -> cyan/blue -> red/yellow base
            if row == 0:
                return "R"
            if row <= 2:
                return "G" if (col + row) % 2 == 0 else "Y"
            if row <= 4:
                return "B" if col != 0 else "C"
            return "R" if col != 1 else "O"

    # Belly front: hero diagonal sweeping rainbow waves (exact visual rhythm of scoreblaze.jpg!)
    if panel_name.startswith("belly_front"):
        # Continuous diagonal phase across upper & lower belly panels
        row_off = 0 if "upper" in panel_name else 4
        diag = (col * 0.62 + (row + row_off) * 0.95)
        wave = ["B", "B", "G", "G", "Y", "O", "R", "R", "B", "C", "G", "Y", "R"]
        c_key = wave[int(math.floor(diag)) % len(wave)]
        # Crisp white sparkle accent dots (like scoreblaze.jpg's bright white highlights!)
        if (col == 2 and (row + row_off) in (3, 4)) or (col == ncols - 4 and (row + row_off) == 5):
            return "W"
        if (col == ncols // 2 and (row + row_off) == 6):
            return "Y"
        return c_key

    # Belly back & sides
    if panel_name.startswith("belly_"):
        wave = ["Y", "G", "G", "B", "B", "R", "R", "O"]
        return wave[(col + row) % len(wave)]

    # Head side panels (+X / -X): dense multi-color vertical/diagonal arcade matrix
    if panel_name.startswith("head_side") or panel_name == "head_top":
        wave = ["R", "O", "Y", "G", "C", "B", "B", "R"]
        idx = int(math.floor(row * 0.75 + col * 0.55)) % len(wave)
        if row == 2 and col == ncols // 2:
            return "W"
        return wave[idx]

    # Pelvis
    if panel_name.startswith("pelvis_"):
        wave = ["R", "R", "B", "C", "G", "Y", "R", "B"]
        if col == ncols // 2 and row == nrows - 1:
            return "W"
        return wave[(col + row) % len(wave)]

    # Arms (biceps & forearms): energetic rainbow panels matching scoreblaze.jpg!
    if "bicep" in panel_name or "forearm" in panel_name:
        seed = 3 if "_r" in panel_name else 0
        wave = ["R", "O", "Y", "G", "B", "B", "C", "R"]
        idx = (col * 2 + row + seed) % len(wave)
        if col == ncols // 2 and row == nrows // 2:
            return "W"
        return wave[idx]

    # Fists: bright RGB outer knuckle panels!
    if "fist" in panel_name:
        seed = 2 if "_r" in panel_name else 5
        wave = ["R", "Y", "G", "B", "C", "R", "O", "B"]
        if col == 1 and row == 1:
            return "W"
        return wave[(col + row * 2 + seed) % len(wave)]

    # Thighs / legs: bold red, blue, green, yellow grid
    if "leg" in panel_name:
        wave = ["R", "R", "B", "B", "G", "Y", "R", "C"]
        return wave[(col + row) % len(wave)]

    return "B"


def generate_textures(panel_uv_specs: list[dict]) -> dict[str, Path]:
    """Generate 4x1K PBR textures (albedo, orm, normal, emissive) for Scoreblaze."""
    S = TEX_SIZE
    rng = np.random.default_rng(13205)

    # 1. Base matte-charcoal arcade chassis housing (dark anodized plastic with fine micro-grain)
    grain = rng.normal(0.0, 0.008, size=(S, S)).astype(np.float32)
    albedo = np.zeros((S, S, 3), dtype=np.float32)
    albedo[:, :, 0] = np.clip(0.118 + grain, 0.08, 0.16)
    albedo[:, :, 1] = np.clip(0.122 + grain, 0.08, 0.17)
    albedo[:, :, 2] = np.clip(0.142 + grain, 0.10, 0.19)

    ao = np.full((S, S), 0.92, dtype=np.float32)
    rough = np.clip(0.65 + grain * 2.5, 0.55, 0.76).astype(np.float32)
    metal = np.full((S, S), 0.08, dtype=np.float32)
    nrm_x = (rng.normal(0.0, 0.018, size=(S, S))).astype(np.float32)
    nrm_y = (rng.normal(0.0, 0.018, size=(S, S))).astype(np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    # 2. Paint every LED panel island cleanly in its exact undistorted pixel rectangle
    for spec in panel_uv_specs:
        pname = spec["panel_name"]
        ox, oy, w, h = spec["x0"], spec["y0"], spec["w"], spec["h"]
        poly = spec["poly_px"]

        # Dark recessed screen backing for face & back scoreboard (deep matte black #101116!)
        bx0 = max(0, int(math.floor(ox)) - 3)
        by0 = max(0, int(math.floor(oy)) - 3)
        bx1 = min(S, int(math.ceil(ox + w)) + 4)
        by1 = min(S, int(math.ceil(oy + h)) + 4)

        if pname in ("head_front_screen", "head_back_score"):
            albedo[by0:by1, bx0:bx1] = np.array([0.042, 0.044, 0.054], dtype=np.float32)
            rough[by0:by1, bx0:bx1] = 0.72
            ao[by0:by1, bx0:bx1] = 0.78
        else:
            # Slightly deeper charcoal LED housing well inside each panel
            albedo[by0:by1, bx0:bx1] = np.array([0.085, 0.088, 0.105], dtype=np.float32)
            rough[by0:by1, bx0:bx1] = 0.68

        # Precompute polygon mask helper for checking LED cell centers inside tapered trapezoids
        def inside_panel(px_c: float, py_c: float, inset_margin: float) -> bool:
            # Check center and 4 tiny offset points so no LED clips an angled edge
            test_pts = [
                (px_c, py_c),
                (px_c - inset_margin, py_c),
                (px_c + inset_margin, py_c),
                (px_c, py_c - inset_margin),
                (px_c, py_c + inset_margin),
            ]
            xs = np.array([p[0] for p in test_pts])
            ys = np.array([p[1] for p in test_pts])
            return bool(np.all(point_in_poly_mask(xs, ys, poly)))

        # --- HERO CASE 1: HEAD FRONT FACE SCREEN (Pixel Eyes + Huge Toothy Grin!) ---
        if pname == "head_front_screen":
            nrows = len(FACE_BITMAP)
            ncols = len(FACE_BITMAP[0])
            pad_x = w * 0.032
            pad_y = h * 0.032
            # Uniform square LED pitch fitted inside screen width & height
            pitch = min((w - 2 * pad_x) / ncols, (h - 2 * pad_y) / nrows)
            grid_w = pitch * ncols
            grid_h = pitch * nrows
            gx0 = ox + 0.5 * (w - grid_w)
            gy0 = oy + 0.5 * (h - grid_h)
            for r in range(nrows):
                for c in range(ncols):
                    cx = gx0 + (c + 0.5) * pitch
                    cy = gy0 + (r + 0.5) * pitch
                    ch = FACE_BITMAP[r][c]
                    if ch == "W":
                        paint_led_dot(
                            albedo, ao, rough, metal, nrm_x, nrm_y, emissive,
                            cx, cy, pitch, "W", emissive_gain=1.0, is_hero_white=True,
                        )
                    else:
                        # Subtle unlit dark circular LED matrix diodes across the black screen!
                        if inside_panel(cx, cy, pitch * 0.20):
                            paint_led_dot(
                                albedo, ao, rough, metal, nrm_x, nrm_y, emissive,
                                cx, cy, pitch, "U", emissive_gain=0.0,
                            )
            continue

        # --- HERO CASE 2: HEAD FRONT GLOWING CRIMSON-RED DOTTED LED BEZEL ---
        if pname.startswith("head_bezel_"):
            is_horiz = pname in ("head_bezel_top", "head_bezel_bot")
            if is_horiz:
                n_dots = 20 if pname == "head_bezel_top" else 22
                pitch = min(h * 0.88, (w * 0.92) / n_dots)
                # Walk along the centerline of the strip
                ys_mid = oy + 0.5 * h
                step = (w * 0.90) / max(n_dots - 1, 1)
                start_x = ox + 0.05 * w
                for i in range(n_dots):
                    cx = start_x + i * step
                    paint_led_dot(
                        albedo, ao, rough, metal, nrm_x, nrm_y, emissive,
                        cx, ys_mid, pitch, "R", emissive_gain=1.0,
                    )
            else:
                # Left or right slanted trapezoid bezel strip: compute centerline from top edge to bottom edge!
                pts = sorted(poly, key=lambda p: p[1])
                top_mid = (0.5 * (pts[0][0] + pts[1][0]), 0.5 * (pts[0][1] + pts[1][1]))
                bot_mid = (0.5 * (pts[2][0] + pts[3][0]), 0.5 * (pts[2][1] + pts[3][1]))
                n_dots = 14
                strip_len = math.hypot(bot_mid[0] - top_mid[0], bot_mid[1] - top_mid[1])
                strip_thick = min(
                    math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]),
                    math.hypot(pts[3][0] - pts[2][0], pts[3][1] - pts[2][1]),
                )
                pitch = min(strip_thick * 0.88, (strip_len * 0.90) / n_dots)
                for i in range(n_dots):
                    t = 0.04 + 0.92 * (i / max(n_dots - 1, 1))
                    cx = top_mid[0] + t * (bot_mid[0] - top_mid[0])
                    cy = top_mid[1] + t * (bot_mid[1] - top_mid[1])
                    paint_led_dot(
                        albedo, ao, rough, metal, nrm_x, nrm_y, emissive,
                        cx, cy, pitch, "R", emissive_gain=1.0,
                    )
            continue

        # --- HERO CASE 3: HEAD BACK "99" ARCADE SCOREBOARD ---
        if pname == "head_back_score":
            nrows = len(BACK_SCORE_BITMAP)
            ncols = len(BACK_SCORE_BITMAP[0])
            pad_x = w * 0.045
            pad_y = h * 0.05
            pitch = min((w - 2 * pad_x) / ncols, (h - 2 * pad_y) / nrows)
            gx0 = ox + 0.5 * (w - pitch * ncols)
            gy0 = oy + 0.5 * (h - pitch * nrows)
            for r in range(nrows):
                for c in range(ncols):
                    cx = gx0 + (c + 0.5) * pitch
                    cy = gy0 + (r + 0.5) * pitch
                    ch = BACK_SCORE_BITMAP[r][c]
                    ckey = ch if ch in LED_COLORS else "U"
                    if inside_panel(cx, cy, pitch * 0.16):
                        paint_led_dot(
                            albedo, ao, rough, metal, nrm_x, nrm_y, emissive,
                            cx, cy, pitch, ckey, emissive_gain=0.95,
                        )
            continue

        # --- GENERAL RAINBOW LED DOT-MATRIX PANELS (Belly, Spikes, Arms, Fists, Legs, Feet) ---
        # Dense arcade LED pitch (~16-19 mm per LED cell) matching scoreblaze.jpg's lush glowing walls!
        target_pitch_m = 0.0185
        if "spike" in pname:
            target_pitch_m = 0.0168
        elif "foot" in pname and "front" in pname:
            target_pitch_m = 0.0195
        elif "fist" in pname:
            target_pitch_m = 0.0175
        elif "bicep" in pname or "forearm" in pname or "leg" in pname:
            target_pitch_m = 0.0172
        elif "belly" in pname:
            target_pitch_m = 0.0175

        px_per_m = w / max(spec["w_m"], 1e-5)
        pitch = target_pitch_m * px_per_m
        margin_px = max(1.8, pitch * 0.16)
        ncols = max(3, int(math.floor((w - 2 * margin_px) / pitch)))
        nrows = max(3, int(math.floor((h - 2 * margin_px) / pitch)))
        # Ensure belly front upper & lower each pack lush 4 rows for continuous 8-row rainbow wall!
        if "belly_front" in pname:
            nrows = max(nrows, 4)
            pitch = min(pitch, (h - 2 * margin_px) / nrows)
            ncols = max(10, int(math.floor((w - 2 * margin_px) / pitch)))
        # Ensure foot front always has crisp 6 cols x 4 rows for bold white-red-blue pattern
        if "foot" in pname and "front" in pname:
            ncols = max(ncols, 6)
            nrows = max(nrows, 4)
            pitch = min((w - 2 * margin_px) / ncols, (h - 2 * margin_px) / nrows)

        gx0 = ox + 0.5 * (w - ncols * pitch)
        gy0 = oy + 0.5 * (h - nrows * pitch)

        for r in range(nrows):
            for c in range(ncols):
                cx = gx0 + (c + 0.5) * pitch
                cy = gy0 + (r + 0.5) * pitch
                if inside_panel(cx, cy, pitch * 0.18):
                    ckey = pick_rainbow_color(pname, c, r, ncols, nrows)
                    gain = 0.98 if ckey == "W" else 0.92
                    paint_led_dot(
                        albedo, ao, rough, metal, nrm_x, nrm_y, emissive,
                        cx, cy, pitch, ckey, emissive_gain=gain, is_hero_white=(ckey == "W"),
                    )

    # 3. Normalize Tangent-Space Normal Map & Save 4x1K PNGs
    nrm_z = np.sqrt(np.clip(1.0 - np.clip(nrm_x * nrm_x + nrm_y * nrm_y, 0.0, 0.90), 0.10, 1.0))
    nlen = np.sqrt(nrm_x * nrm_x + nrm_y * nrm_y + nrm_z * nrm_z)
    nrm_rgb = np.stack([
        0.5 + 0.5 * (nrm_x / nlen),
        0.5 + 0.5 * (nrm_y / nlen),
        0.5 + 0.5 * (nrm_z / nlen),
    ], axis=-1)
    orm_rgb = np.stack([ao, rough, metal], axis=-1)

    paths = {
        "albedo":   TEX_DIR / f"{ASSET_NAME}_albedo.png",
        "orm":      TEX_DIR / f"{ASSET_NAME}_orm.png",
        "normal":   TEX_DIR / f"{ASSET_NAME}_normal.png",
        "emissive": TEX_DIR / f"{ASSET_NAME}_emissive.png",
    }

    def save_rgb(arr: np.ndarray, path: Path) -> None:
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, compress_level=6)

    save_rgb(albedo, paths["albedo"])
    save_rgb(orm_rgb, paths["orm"])
    save_rgb(nrm_rgb, paths["normal"])
    save_rgb(emissive, paths["emissive"])
    print("Saved 4x1K PBR textures to", TEX_DIR)
    return paths


def assign_pbr_material(obj: bpy.types.Object, tex_paths: dict[str, Path]) -> bpy.types.Material:
    """Create single OPAQUE PBR material M_Scoreblaze_B5 with embedded 4x1K textures."""
    mat = bpy.data.materials.new(MATERIAL_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (560, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-440, 320)
    img_alb = bpy.data.images.load(str(tex_paths["albedo"]))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=AO -> glTF Material Output, G=Roughness, B=Metallic)
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-440, 20)
    img_orm = bpy.data.images.load(str(tex_paths["orm"]))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-140, 20)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (220, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3. Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-440, -280)
    img_nrm = bpy.data.images.load(str(tex_paths["normal"]))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-120, -280)
    nrm_node.inputs["Strength"].default_value = 1.0
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — vivid LED glow readable from parade floor!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-440, -560)
    img_emi = bpy.data.images.load(str(tex_paths["emissive"]))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 3.6

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


def export_assets(obj: bpy.types.Object) -> None:
    """Save clean .blend and export single-node OPAQUE .glb."""
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_extras=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
    )
    print(f"Exported {GLB_PATH} ({GLB_PATH.stat().st_size:,} bytes) and {BLEND_PATH}")


# ---------------------------------------------------------------------------
# Cycles CPU Proof Sheet Rendering (Freshly Re-Imported GLB!)
# ---------------------------------------------------------------------------
def configure_cycles_studio(res_x: int, res_y: int, samples: int = 32, bg_linear: float = 0.21586) -> None:
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 8
    sc.cycles.diffuse_bounces = 4
    sc.cycles.glossy_bounces = 4
    sc.render.resolution_x = res_x
    sc.render.resolution_y = res_y
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"

    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0
    sc.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("StudioWorld")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (bg_linear, bg_linear, bg_linear, 1.0)
    bg.inputs["Strength"].default_value = 1.0
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def add_area_light(name: str, loc, target, energy: float, size: float, color=(1.0, 1.0, 1.0)) -> None:
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    obj = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = Vector(loc)
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def setup_studio_lights(target=(0.0, 0.0, 0.45)) -> None:
    t = Vector(target)
    add_area_light("Key_FR", (1.6, -2.0, 1.8), t, 120.0, 1.8, (1.0, 0.99, 0.97))
    add_area_light("Fill_FL", (-1.8, -1.6, 1.3), t, 85.0, 2.2, (0.95, 0.97, 1.0))
    add_area_light("Top_Soft", (0.0, -0.2, 2.5), t, 75.0, 2.2, (1.0, 1.0, 1.0))
    add_area_light("Rim_BL", (-1.4, 2.0, 1.6), t, 105.0, 1.8, (0.97, 0.98, 1.0))
    add_area_light("Rim_BR", (1.4, 2.0, 1.2), t, 90.0, 1.8, (1.0, 0.97, 0.95))


def make_camera(loc, target, lens: float | None = 50.0, vfov_deg: float | None = None) -> bpy.types.Object:
    cam_data = bpy.data.cameras.new("ProofCam")
    cam_data.clip_start = 0.01
    cam_data.clip_end = 100.0
    if vfov_deg is not None:
        cam_data.sensor_fit = "VERTICAL"
        cam_data.sensor_height = 24.0
        cam_data.angle = math.radians(vfov_deg)
    else:
        cam_data.sensor_fit = "AUTO"
        cam_data.sensor_width = 36.0
        cam_data.lens = lens or 50.0
    cam_obj = bpy.data.objects.new("ProofCam", cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector(loc)
    cam_obj.rotation_euler = (Vector(target) - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam_obj
    return cam_obj


def make_pbr_mat(name: str, rgba, roughness: float = 0.6, metallic: float = 0.0) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def add_box(name: str, center, dims, mat) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=center)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    obj.data.materials.append(mat)
    return obj


def to_rec709_luma(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y_lin = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    y_srgb = np.where(y_lin <= 0.0031308, y_lin * 12.92, 1.055 * (np.clip(y_lin, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(np.round(y_srgb * 255.0), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def get_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidates:
        if Path(c).exists():
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def render_proof_sheet() -> None:
    """
    Render mandatory Astra proof_sheet.png (2x5: Color top | Rec.709 Grayscale bottom):
      1. Gallery Ref (scoreblaze.jpg)
      2. B5 Matched Portrait 3/4
      3. B5 Front (-Y)
      4. B5 Turned Side/Back Profile (showing beveled profile + "99" scoreboard)
      5. Exact BOPIS Cart-Height Parade-Floor Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop, 1.302m hero scale)
    """
    tile_w, tile_h = 560, 560
    tmp_dir = Path(tempfile.mkdtemp(prefix="scoreblaze_proof_"))

    def render_shot(fname: str) -> Image.Image:
        p = tmp_dir / fname
        bpy.context.scene.render.filepath = str(p)
        bpy.ops.render.render(write_still=True)
        with Image.open(p) as im:
            return im.convert("RGB").copy()

    # Load Gallery Ref
    with Image.open(REF_IMG_PATH) as ref_raw:
        ref_im = ref_raw.convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)

    # Studio views from freshly re-imported GLB
    clear_scene()
    configure_cycles_studio(tile_w, tile_h, samples=32, bg_linear=0.21586)
    setup_studio_lights((0.0, 0.0, 0.45))
    bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))

    # 2. Matched Portrait 3/4 (matching scoreblaze.jpg camera angle & hero framing)
    make_camera((0.76, -1.42, 0.56), (0.0, 0.0, 0.45), lens=50.0)
    im_3q = render_shot("b5_3q.png")

    # 3. Front (-Y)
    make_camera((0.0, -1.66, 0.47), (0.0, 0.0, 0.45), lens=50.0)
    im_front = render_shot("b5_front.png")

    # 4. Turned Side/Back Profile (shows crisp beveled side profile + glowing "99" back scoreboard)
    make_camera((1.02, 1.32, 0.54), (0.0, 0.0, 0.45), lens=50.0)
    im_sideback = render_shot("b5_sideback.png")

    # 5. Exact BOPIS Cart-Height Parade-Floor Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop!)
    clear_scene()
    configure_cycles_studio(tile_w, tile_h, samples=32, bg_linear=0.065)
    # Parade-floor retail aisle lighting (overhead track + ambient bounce)
    add_area_light("Parade_Over_Key", (0.8, -1.4, 3.2), (0.0, 0.0, 1.0), 260.0, 2.5, (1.0, 0.98, 0.95))
    add_area_light("Parade_Fill_L", (-1.8, -1.8, 2.2), (0.0, 0.0, 0.9), 120.0, 2.5, (0.90, 0.95, 1.0))
    add_area_light("Parade_Rim", (0.0, 1.8, 2.6), (0.0, 0.0, 1.0), 140.0, 2.2, (0.95, 0.96, 1.0))

    # Noise Parade synthesizer float pedestal & dark retail floor
    deck_z = 0.55
    mat_floor = make_pbr_mat("Parade_Floor", (0.12, 0.125, 0.14, 1.0), roughness=0.72)
    mat_float = make_pbr_mat("Parade_SynthBase", (0.07, 0.075, 0.11, 1.0), roughness=0.45, metallic=0.12)
    mat_trim = make_pbr_mat("Parade_Trim", (0.18, 0.24, 0.42, 1.0), roughness=0.35, metallic=0.15)
    mat_key_w = make_pbr_mat("Synth_WhiteKey", (0.78, 0.78, 0.80, 1.0), roughness=0.30)
    mat_key_b = make_pbr_mat("Synth_BlackKey", (0.03, 0.03, 0.04, 1.0), roughness=0.35)
    mat_back = make_pbr_mat("Parade_BackWall", (0.05, 0.055, 0.08, 1.0), roughness=0.80)

    add_box("Floor", (0.0, -0.5, -0.05), (10.0, 10.0, 0.10), mat_floor)
    add_box("BackWall", (0.0, 1.6, 1.6), (8.0, 0.1, 3.6), mat_back)
    add_box("FloatBase", (0.0, 0.10, deck_z * 0.5), (1.90, 1.10, deck_z), mat_float)
    add_box("FloatTrim", (0.0, -0.44, deck_z - 0.04), (1.92, 0.04, 0.08), mat_trim)
    # Tiny synthesizer keys along the front edge of the Noise Parade float
    for ki in range(-6, 7):
        add_box(f"KeyW_{ki}", (ki * 0.12, -0.49, deck_z - 0.07), (0.105, 0.12, 0.035), mat_key_w)
        if ki % 7 not in (-3, 0, 4) and ki < 6:
            add_box(f"KeyB_{ki}", (ki * 0.12 + 0.06, -0.46, deck_z - 0.048), (0.06, 0.075, 0.025), mat_key_b)

    # Import freshly exported scoreblaze_b5.glb at exact Noise Parade hero scale (1.302m)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
    roots = [o for o in bpy.data.objects if o not in before and o.parent is None]
    for r in roots:
        r.location = Vector((0.0, 0.0, deck_z))
        r.scale = Vector((HERO_PARADE_SCALE, HERO_PARADE_SCALE, HERO_PARADE_SCALE))
        r.rotation_euler = (0.0, 0.0, math.radians(-10.0))

    # Exact BOPIS cart-height eye (Z=0.95m), 75 deg vFOV, 2.0m stop distance
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.98), vfov_deg=75.0)
    im_parade = render_shot("b5_parade_cart.png")

    # Compose crisp 2x5 proof sheet (Color top, Exact Rec.709 Grayscale bottom)
    cols_data = [
        ("1. Gallery Ref (scoreblaze.jpg)", ref_im),
        ("2. B5 Matched Portrait 3/4", im_3q),
        ("3. B5 Front (-Y)", im_front),
        ("4. B5 Turned Side/Back ('99')", im_sideback),
        ("5. BOPIS Parade (Z=0.95m, 75°, 2.0m)", im_parade),
    ]

    pad = 14
    header_h = 54
    lbl_h = 30
    n_cols = len(cols_data)
    sheet_w = pad + n_cols * (tile_w + pad)
    sheet_h = header_h + 2 * (lbl_h + tile_h + pad) + pad

    sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 26, 32))
    draw = ImageDraw.Draw(sheet)
    f_title = get_font(22, bold=True)
    f_lbl = get_font(15, bold=True)

    draw.text(
        (pad, 14),
        "Neon Batch 5 · Scoreblaze (scoreblaze, Gallery 132) · Cycles CPU Khronos PBR Neutral · Color & Rec.709 Grayscale",
        fill=(242, 244, 248),
        font=f_title,
    )

    for ci, (label, img_rgb) in enumerate(cols_data):
        x = pad + ci * (tile_w + pad)
        # Row 0: Color
        y0 = header_h
        draw.text((x + 4, y0 + 5), f"{label} [Color]", fill=(230, 236, 246), font=f_lbl)
        sheet.paste(img_rgb, (x, y0 + lbl_h))
        # Row 1: Exact Rec.709 Grayscale
        y1 = header_h + lbl_h + tile_h + pad
        draw.text((x + 4, y1 + 5), f"{label} [Rec.709 Gray]", fill=(195, 202, 214), font=f_lbl)
        sheet.paste(to_rec709_luma(img_rgb), (x, y1 + lbl_h))

    sheet.save(PROOF_SHEET_PATH, compress_level=6)
    print("Saved proof sheet to", PROOF_SHEET_PATH)


# ---------------------------------------------------------------------------
# Run Shared Preflight & Write metrics.json + preflight.json
# ---------------------------------------------------------------------------
def run_preflight_and_write_metrics() -> dict:
    cmd = [
        sys.executable,
        str(PREFLIGHT_PY),
        str(GLB_PATH),
        "--model",
        MODEL_ID,
        "--expected-assemblies",
        "1",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    # Extract JSON payload cleanly from stdout (Blender may emit a banner line before JSON)
    stdout = res.stdout
    j_start = stdout.find("{")
    assert j_start != -1, f"Preflight produced no JSON:\nSTDOUT:\n{stdout}\nSTDERR:\n{res.stderr}"
    preflight = json.loads(stdout[j_start:])
    PREFLIGHT_PATH.write_text(json.dumps(preflight, indent=2) + "\n")

    cs_res = subprocess.run(["node", str(CHECK_SCULPT_JS), str(GLB_PATH)], capture_output=True, text=True)

    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "neon_preflight_fresh_glb_parse",
        "root_node_name": preflight["root_node_name"],
        "gltf_root_node_name": preflight["root_node_name"],
        "triangles": preflight["triangles"],
        "raw_gltf_vertices": preflight["raw_vertices"],
        "welded_1e5_vertices": preflight["welded_topology"]["welded_verts"],
        "welded_1e5_triangles": preflight["triangles"],
        "welded_1e5_connected_shells": preflight["welded_topology"]["welded_shells"],
        "materials": preflight["scene_counts"]["materials"],
        "material_names": [MATERIAL_NAME],
        "alpha_modes": preflight["alpha_modes"],
        "embedded_images": 4,
        "gltf_node_extras": [preflight["extras"]],
        "uv_layers": 1,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "file_size_bytes": preflight["file_size_bytes"],
        "bbox_min_blender_xyz": preflight["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight["bbox_max_blender"],
        "dimensions_blender_xyz": preflight["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_non_manifold_edges": preflight["welded_topology"]["non_manifold_edges"],
        "welded_boundary_edges": preflight["welded_topology"]["boundary_edges"],
        "welded_inward_normal_shells": preflight["welded_topology"]["inverted_shells"],
        "same_shell_non_adj": preflight["self_intersections"]["same_shell_non_adj"],
        "same_shell_shared1v": preflight["self_intersections"]["same_shell_shared1v"],
        "shell_contact_components": preflight["assemblies"]["contact_components"],
        "expected_assemblies": preflight["assemblies"]["expected_assemblies"],
        "exact_uv_intersections": preflight["uvs"]["exact_2d_overlaps"],
        "zero_area_uv_tris": preflight["uvs"]["zero_area_uv_tris"],
        "out_of_bounds_uvs": preflight["uvs"]["oob_uvs"],
        "opposing_normal_faces": preflight["normals"]["opposing_mean_vn"],
        "opposing_any_corner_faces": preflight["normals"]["opposing_any_corner"],
        "min_dot_mean_vn_gn": preflight["normals"]["min_dot_mean"],
        "min_dot_corner_vn_gn": preflight["normals"]["min_dot_corner"],
        "degenerate_faces": preflight["normals"]["degenerate_faces"],
        "preflight_all_passed": preflight["all_passed"],
        "preflight_checks_passed": sum(1 for v in preflight["checks"].values() if v),
        "preflight_checks_total": len(preflight["checks"]),
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": [line for line in cs_res.stdout.splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "original_source": "collectibles.glb / scoreblaze_original.blend",
            "original_triangles": 2880,
            "new_triangles": preflight["triangles"],
            "original_welded_shells": 1306,
            "new_welded_shells": preflight["welded_topology"]["welded_shells"],
            "original_non_manifold_edges": 5120,
            "new_non_manifold_edges": preflight["welded_topology"]["non_manifold_edges"],
            "original_boundary_edges": 5120,
            "new_boundary_edges": preflight["welded_topology"]["boundary_edges"],
            "original_uv_layers": 0,
            "new_uv_layers": 1,
            "original_bbox_size_blender_xyz": [1.0, 0.33616, 0.91372],
            "new_bbox_size_blender_xyz": preflight["dims_blender"],
        },
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")
    print(f"Preflight: {metrics['preflight_checks_passed']}/{metrics['preflight_checks_total']} passed (all_passed={preflight['all_passed']})")
    if not preflight["all_passed"]:
        print("FAILED CHECKS:", {k: v for k, v in preflight["checks"].items() if not v})
    return preflight


def main() -> None:
    clear_scene()
    obj, panel_uv_specs = build_combined_mesh_and_uvs()
    tex_paths = generate_textures(panel_uv_specs)
    assign_pbr_material(obj, tex_paths)
    export_assets(obj)
    preflight = run_preflight_and_write_metrics()
    render_proof_sheet()
    if not preflight["all_passed"]:
        sys.exit(1)


if __name__ == "__main__":
    main()

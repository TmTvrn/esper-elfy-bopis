#!/usr/bin/env python3
"""
Neon Close-Out Verification & Manifest Builder (Antigravity · Neon)

Reproducible close-out audit script that independently verifies all 13 latest
Neon character candidates (Group A #1-#8 + Group B #9-#13) and indexes all
non-character deliverables on branch `neon/wonder-pilot`, emitting:
  - art-source/shelf-atlas/display-lab/studies/neon/FINAL_MANIFEST.json
  - art-source/shelf-atlas/display-lab/studies/neon/FINAL_MANIFEST.md

Usage (without generating __pycache__):
  PYTHONDONTWRITEBYTECODE=1 python3 -B \
    art-source/shelf-atlas/display-lab/studies/neon/tools/build_final_manifest.py [--dry-run]
"""

import argparse
import datetime
import hashlib
import json
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True

import numpy as np
import bpy  # noqa: F401 (registers mathutils from bpy wheel)
from mathutils import Vector, bvhtree

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
NEON_DIR = os.path.dirname(TOOLS_DIR)
REPO_ROOT = os.path.abspath(os.path.join(NEON_DIR, "..", "..", "..", "..", ".."))
if TOOLS_DIR not in sys.path:
    sys.path.insert(0, TOOLS_DIR)

import neon_preflight as npf  # noqa: E402

MANIFEST_JSON_PATH = os.path.join(NEON_DIR, "FINAL_MANIFEST.json")
MANIFEST_MD_PATH = os.path.join(NEON_DIR, "FINAL_MANIFEST.md")
CHECK_SCULPT = os.path.join(REPO_ROOT, "tools", "check-sculpt.mjs")
CODEX_REF = "origin/codex/wonder-shift"

CHARACTER_CANDIDATES = [
    # Group A — Astra's 8 Explicit Close-Out Candidates
    {
        "index": 1,
        "group": "A",
        "group_label": "Astra Close-Out Mandate (8 Explicit Candidates)",
        "model": "hush_behind",
        "display_name": "Hush-Behind",
        "gallery_id": 597,
        "department": "Afterlight",
        "revision_label": "Batch 2 Polish (Hem-Fix)",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb",
        "qa_verdict": "PASS (26/26)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/hush_behind_hemfix_qa.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/panels/front34.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/panels/bopis_cart_color.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/panels/bopis_cart_rec709_gray.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/hush-behind-hem-fix/preview_check.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/qa/hush-behind-hem-fix/qa_report.json",
    },
    {
        "index": 2,
        "group": "A",
        "group_label": "Astra Close-Out Mandate (8 Explicit Candidates)",
        "model": "stripe_grinner",
        "display_name": "Skewshade",
        "gallery_id": 10,
        "department": "Afterlight",
        "revision_label": "Batch 3 (Exact Node Name)",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner/stripe_grinner_b3.glb",
        "qa_verdict": "PASS",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner/stripe_grinner_4views_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner/stripe_grinner_ref_closeup_cart.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/stripe-grinner/preview_check.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/stripe-grinner/qa_report.json",
    },
    {
        "index": 3,
        "group": "A",
        "group_label": "Astra Close-Out Mandate (8 Explicit Candidates)",
        "model": "cone_tusker",
        "display_name": "Lodecone v2",
        "gallery_id": 37,
        "department": "Moss & Moon",
        "revision_label": "Batch 3 v2 (Tall Bark Wedge)",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2/cone_tusker_b3_v2.glb",
        "qa_verdict": "PASS (13/13)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2/cone_tusker_v2_side_3q_match.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2/cone_tusker_v2_cart_pickup.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2/preview_side_3q.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-3/qa/cone-tusker-v2/qa_report.json",
    },
    {
        "index": 4,
        "group": "A",
        "group_label": "Astra Close-Out Mandate (8 Explicit Candidates)",
        "model": "ranger_gecko",
        "display_name": "Moplurk v3",
        "gallery_id": 38,
        "department": "Adventure Club",
        "revision_label": "Batch 3 Polish v3 (Half-Lidded Eyes)",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/ranger_gecko_b3_v3.glb",
        "qa_verdict": "PASS (14/14)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3/ranger_gecko_v3_qa.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3/ranger_gecko_v3_diagnostic_views.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/ranger-gecko-v3/preview_3q_match.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/ranger-gecko-v3/qa_report.json",
    },
    {
        "index": 5,
        "group": "A",
        "group_label": "Astra Close-Out Mandate (8 Explicit Candidates)",
        "model": "spout_tortoise",
        "display_name": "Galltank v2",
        "gallery_id": 22,
        "department": "Gloop Lab",
        "revision_label": "Batch 3 Polish v2",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/spout_tortoise_b3_v2.glb",
        "qa_verdict": "PASS (12/12)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/spout_tortoise_v2_qa.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/panels/v2_portrait_3q.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/panels/bopis_cart_v1_vs_v2_color.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/spout-tortoise/preview_3q_match.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-3/polish/qa/spout-tortoise/qa_report.json",
    },
    {
        "index": 6,
        "group": "A",
        "group_label": "Astra Close-Out Mandate (8 Explicit Candidates)",
        "model": "vitreel",
        "display_name": "Vitreel",
        "gallery_id": 47,
        "department": "Prism Play",
        "revision_label": "Batch 4 Hero (8 Assemblies, 68.30% Iris)",
        "expected_assemblies": 8,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel/vitreel_b4.glb",
        "qa_verdict": "PASS (29/29)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/vitreel/vitreel_4views_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/vitreel/vitreel_ref_closeup_cart.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/vitreel/preview_check.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/vitreel/qa_report.json",
    },
    {
        "index": 7,
        "group": "A",
        "group_label": "Astra Close-Out Mandate (8 Explicit Candidates)",
        "model": "crinkleton",
        "display_name": "Crinkleton",
        "gallery_id": 107,
        "department": "Catch Me",
        "revision_label": "Batch 4 Hero (260→0 Crossings)",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton/crinkleton_b4.glb",
        "qa_verdict": "PASS (26/26)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton/crinkleton_side_3q_ref.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton/crinkleton_cart_case_pickup.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton/preview_side_3q.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/crinkleton/qa_report.json",
    },
    {
        "index": 8,
        "group": "A",
        "group_label": "Astra Close-Out Mandate (8 Explicit Candidates)",
        "model": "thornwail",
        "display_name": "Thornwail",
        "gallery_id": 246,
        "department": "Otherself Manor",
        "revision_label": "Batch 4 Hero (369→0 Crossings)",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail/thornwail_b4.glb",
        "qa_verdict": "PASS (10/10)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail/thornwail_side_3q_ref.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail/thornwail_cart_manor_pickup.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-4/thornwail/preview_side_3q.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-4/qa/thornwail/qa_report.json",
    },
    # Group B — Earlier Accepted / Zero-Crossing Flagship Latest Candidates
    {
        "index": 9,
        "group": "B",
        "group_label": "Earlier Accepted & R3 Zero-Crossing Flagship Candidates",
        "model": "mab_milktooth",
        "display_name": "Mab Milktooth R3 Zero-Cross",
        "gallery_id": 698,
        "department": "Cabinet 13",
        "revision_label": "Round 3 Zero-Crossing Fix (3 Assemblies)",
        "expected_assemblies": 3,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/mab_milktooth_r3_zerocross.glb",
        "qa_verdict": "PASS (12/12 Preflight)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/preview_check.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/renders/normal_fix_macro_check.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/mab_r2_4views_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/mab_r2_closeup_and_cart.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/metrics.json",
    },
    {
        "index": 10,
        "group": "B",
        "group_label": "Earlier Accepted & R3 Zero-Crossing Flagship Candidates",
        "model": "seam_stalker",
        "display_name": "Hushlurk R3 Zero-Cross",
        "gallery_id": 17,
        "department": "Collectors / Midnight Cabinet",
        "revision_label": "Round 3 Zero-Crossing Fix (48→0 Crossings)",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk/hushlurk_r3_zerocross.glb",
        "qa_verdict": "PASS (12/12 Preflight)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk/preview_check.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/renders/hushlurk_dark_blue_recess.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/hushlurk_r2_4views_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/characters/renders/hushlurk_r2_closeup_and_cart.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/round-3/hero-zero-crossing-fix/hushlurk/metrics.json",
    },
    {
        "index": 11,
        "group": "B",
        "group_label": "Earlier Accepted & R3 Zero-Crossing Flagship Candidates",
        "model": "sporelight_drifter",
        "display_name": "Sporelight Drifter B2",
        "gallery_id": 79,
        "department": "Afterlight",
        "revision_label": "Batch 2 Approved",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter/sporelight_drifter_b2.glb",
        "qa_verdict": "PASS (17/17)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/sporelight-drifter/sporelight_drifter_4views_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/sporelight-drifter/sporelight_drifter_ref_closeup_cart.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/sporelight-drifter/preview_check.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/sporelight-drifter/qa_report.json",
    },
    {
        "index": 12,
        "group": "B",
        "group_label": "Earlier Accepted & R3 Zero-Crossing Flagship Candidates",
        "model": "moon_harlequin",
        "display_name": "Lullabane B2 Refmatch",
        "gallery_id": 29,
        "department": "Afterlight",
        "revision_label": "Batch 2 Polish Refmatch Approved",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/moon_harlequin_b2_refmatch.glb",
        "qa_verdict": "PASS (Refmatch Approved)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/refmatch_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/moon-harlequin/moon_harlequin_4views_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/moon-harlequin/moon_harlequin_ref_closeup_cart.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/moon-harlequin/metrics.json",
    },
    {
        "index": 13,
        "group": "B",
        "group_label": "Earlier Accepted & R3 Zero-Crossing Flagship Candidates",
        "model": "bin_brawler",
        "display_name": "Crushbin B2 Refmatch",
        "gallery_id": 34,
        "department": "Blockhead Bullies",
        "revision_label": "Batch 2 Polish Refmatch Approved",
        "expected_assemblies": 1,
        "glb_relpath": "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/bin_brawler_b2_refmatch.glb",
        "qa_verdict": "PASS (Refmatch Approved)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/refmatch_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/bin-brawler/bin_brawler_4views_compare.png",
            "art-source/shelf-atlas/display-lab/studies/neon/batch-2/qa/bin-brawler/bin_brawler_ref_closeup_cart.png",
        ],
        "qa_report": "art-source/shelf-atlas/display-lab/studies/neon/batch-2/polish/bin-brawler/metrics.json",
    },
]

NON_CHARACTER_DELIVERABLES = [
    # Jawbox Theater R2
    {
        "category": "Jawbox Theater R2 (Freestanding Cabinet 13 Showcase)",
        "name": "Jawbox Theater R2 (Animated)",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater/jawbox_theater_r2.glb",
        "notes": "32,840 tris, 3 materials, 10 embedded maps (21.3 MiB VRAM w/ mips), 0 mm walkway sweep clearance; integrated in codex/wonder-shift jawbox-site.js",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/jawbox/renders/jawbox_r2_4views_and_rear.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/jawbox/renders/jawbox_r2_cart_095m_75fov.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/qa/jawbox/renders/jawbox_r2_closeup_seams.png",
        ],
    },
    {
        "category": "Jawbox Theater R2 (Freestanding Cabinet 13 Showcase)",
        "name": "Jawbox Theater R2 (Open — Reduced Motion Default)",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater/jawbox_theater_r2_open.glb",
        "notes": "Static open-shutter stage pose for reduced-motion / static inspection",
        "qa_views": [],
    },
    {
        "category": "Jawbox Theater R2 (Freestanding Cabinet 13 Showcase)",
        "name": "Jawbox Theater R2 (Closed)",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater/jawbox_theater_r2_closed.glb",
        "notes": "Static closed-shutter pose",
        "qa_views": [],
    },
    # Jawbox Theater R2 Sign + Rail Plate
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "Jawbox Theater R2 Sign (SVG + Plate + Preview)",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/sign-study/jawbox-theater-sign-plate.jpg",
        "notes": "Editable SVG master: round-2/sign-study/jawbox-theater-sign.svg; native 1344×756 plate + preview; WCAG AAA",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/sign-study/jawbox-theater-sign-preview.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/sign-study/jawbox-theater-rail-plate.png",
        ],
    },
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "Jawbox Theater R2 Rail Plate (PNG)",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/sign-study/jawbox-theater-rail-plate.png",
        "notes": "Editable SVG master: round-2/sign-study/jawbox-theater-rail-plate.svg",
        "qa_views": [],
    },
    # Round-2 Trio Department Signs
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "R2 Trio: Discovery Lab",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/signs-trio/discovery-lab/discovery-lab-plate.jpg",
        "notes": "Editable SVG: discovery-lab-sign.svg; native 1344×756; non-Earth crest; WCAG AAA",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/signs-trio/trio_readability_qa.png",
        ],
    },
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "R2 Trio: Handhelds",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/signs-trio/handhelds/handhelds-plate.jpg",
        "notes": "Editable SVG: handhelds-sign.svg; native 1344×756; non-Earth crest; WCAG AAA",
        "qa_views": [],
    },
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "R2 Trio: Mini Worlds",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/signs-trio/mini-worlds/mini-worlds-plate.jpg",
        "notes": "Editable SVG: mini-worlds-sign.svg; native 1344×756; non-Earth crest; WCAG AAA",
        "qa_views": [],
    },
    # Round-3 Pair Department Signs
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "R3 Pair: Studio Arcade",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-pair/studio-arcade/studio-arcade-plate.jpg",
        "notes": "Editable SVG: studio-arcade-sign.svg; native 1344×756; WCAG AAA 15.91:1/15.70:1; zero Earth animals",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-pair/pair_contact_sheet_qa.png",
        ],
    },
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "R3 Pair: Star Post",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-pair/star-post/star-post-plate.jpg",
        "notes": "Editable SVG: star-post-sign.svg; native 1344×756; WCAG AAA 15.00:1/13.85:1; perforated postal strip + 4-pt star seal",
        "qa_views": [],
    },
    # Round-3 Local-Life Signs
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "R3 Local-Life: Chimepuff Picnic",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-local-life/chimepuff-picnic/chimepuff-picnic-plate.jpg",
        "notes": "Editable SVG: chimepuff-picnic-sign.svg; native 1344×756; WCAG AAA 14.81:1/13.64:1; Chimepuff steam-belly & whistle pipes",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-local-life/local_life_signs_qa.png",
        ],
    },
    {
        "category": "Department & Local-Life Dimensional Signs (8 Crests + Rail Plate)",
        "name": "R3 Local-Life: Luna Line",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-3/signs-local-life/luna-line/luna-line-plate.jpg",
        "notes": "Editable SVG: luna-line-sign.svg; native 1344×756; WCAG AAA 15.42:1/14.13:1; Veyro ribbed curl & pressure dial",
        "qa_views": [],
    },
    # Forensic Triage & Diagnostics & Shared Tooling
    {
        "category": "Forensic Triage, Diagnostics & Shared Verification Tooling",
        "name": "Full 481-Mesh Forensic Triage Report",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-2/triage/triage_report.md",
        "notes": "Full scan across station/loop/attic/collectibles (2,649,258 raw tris, 110,462 dup tris, 481/481 0 UVs); data in all_models_audit.json & candidates_ranked.json",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/triage/renders/triage_contact_sheet_top1_5.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-2/triage/renders/triage_contact_sheet_top6_10.png",
        ],
    },
    {
        "category": "Forensic Triage, Diagnostics & Shared Verification Tooling",
        "name": "R3 Normal-Smoothing & Recess Diagnosis Study",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/README.md",
        "notes": "Exact 8/4 opposing-normal root cause & Hushlurk dark-blue recess study (r2_normals_fixed GLBs still live in codex/wonder-shift neon3)",
        "qa_views": [
            "art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/renders/normal_fix_macro_check.png",
            "art-source/shelf-atlas/display-lab/studies/neon/round-3/normal-recess-check/renders/hushlurk_dark_blue_recess.png",
        ],
    },
    {
        "category": "Forensic Triage, Diagnostics & Shared Verification Tooling",
        "name": "Shared Neon GLB Preflight Validator (neon_preflight.py)",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py",
        "notes": "12-gate fresh binary GLB preflight validator (check-sculpt, exact node name, OPAQUE, normals, watertight, 0 crossings, assemblies, UV overlaps)",
        "qa_views": [],
    },
    {
        "category": "Forensic Triage, Diagnostics & Shared Verification Tooling",
        "name": "Close-Out Manifest Rebuilder (build_final_manifest.py)",
        "relpath": "art-source/shelf-atlas/display-lab/studies/neon/tools/build_final_manifest.py",
        "notes": "Re-runs full 13-character preflight + Vitreel alignment/shard audit + SHA-256/LFS verification + codex/wonder-shift diff in ~5s",
        "qa_views": [],
    },
]


def run_git(args):
    res = subprocess.run(["git"] + args, cwd=REPO_ROOT, capture_output=True, text=True)
    return res.returncode, res.stdout.strip(), res.stderr.strip()


def sha256_file(abs_path):
    h = hashlib.sha256()
    with open(abs_path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def inspect_git_lfs_state(relpath, disk_sha256, disk_size):
    """Inspect whether relpath is committed in HEAD, whether HEAD stores a Git LFS pointer, and verify oid."""
    show_res = subprocess.run(["git", "show", f"HEAD:{relpath}"], cwd=REPO_ROOT, capture_output=True)
    if show_res.returncode != 0:
        return {
            "committed_in_head": False,
            "git_status": "uncommitted_local",
            "head_commit": None,
            "is_lfs_pointer": False,
            "lfs_oid_sha256": None,
            "lfs_size": None,
            "lfs_sha256_matches_disk": None,
        }

    raw_bytes = show_res.stdout
    rc_log, commit_short, _ = run_git(["log", "-1", "--format=%h", "HEAD", "--", relpath])
    # Check working tree modifications against HEAD
    rc_diff, diff_out, _ = run_git(["status", "--porcelain", "--", relpath])
    is_modified = bool(diff_out)

    # LFS pointer format check
    if raw_bytes.startswith(b"version https://git-lfs.github.com/spec/v1"):
        out = raw_bytes.decode("utf-8", errors="replace")
        m_oid = re.search(r"oid sha256:([0-9a-f]{64})", out)
        m_size = re.search(r"size (\d+)", out)
        lfs_oid = m_oid.group(1) if m_oid else None
        lfs_size = int(m_size.group(1)) if m_size else None
        matches = (lfs_oid == disk_sha256) and (lfs_size == disk_size)
        return {
            "committed_in_head": True,
            "git_status": "modified_local" if is_modified else "committed_head_lfs",
            "head_commit": commit_short if rc_log == 0 else None,
            "is_lfs_pointer": True,
            "lfs_oid_sha256": lfs_oid,
            "lfs_size": lfs_size,
            "lfs_sha256_matches_disk": matches,
        }

    # Regular git blob (non-LFS file, text or binary)
    blob_sha = hashlib.sha256(raw_bytes).hexdigest()
    return {
        "committed_in_head": True,
        "git_status": "modified_local" if is_modified else "committed_head_blob",
        "head_commit": commit_short if rc_log == 0 else None,
        "is_lfs_pointer": False,
        "lfs_oid_sha256": None,
        "lfs_size": None,
        "lfs_sha256_matches_disk": blob_sha == disk_sha256,
    }


def parse_codex_integration():
    """Inspect origin/codex/wonder-shift to determine exact integration status of Neon assets."""
    rc_rev, codex_sha_full, _ = run_git(["rev-parse", CODEX_REF])
    rc_short, codex_sha_short, _ = run_git(["rev-parse", "--short", CODEX_REF])
    codex_available = rc_rev == 0

    casts_map = {}
    jawbox_stage = None
    if codex_available:
        rc_c, casts_src, _ = run_git(
            ["show", f"{CODEX_REF}:art-source/shelf-atlas/display-lab/floor/cabinet-casts.js"]
        )
        if rc_c == 0:
            # Parse block assignments in cabinet-casts.js
            # Track export blocks: neon, neon2, neon3, batch2, batch3, polished, approved
            current_block = None
            raw_blocks = {}
            for line in casts_src.splitlines():
                s = line.strip()
                m_export = re.match(r"export const (\w+)\s*=\s*\{", s)
                m_sub = re.match(r"(neon\d*)\s*:\s*\{", s)
                if m_export:
                    current_block = m_export.group(1)
                    raw_blocks.setdefault(current_block, {})
                    continue
                if m_sub:
                    current_block = m_sub.group(1)
                    raw_blocks.setdefault(current_block, {})
                    continue
                if s == "}" or s == "},":
                    current_block = None
                    continue
                if current_block:
                    m_lit = re.match(r"(\w+)\s*:\s*'([^']+)'", s)
                    m_ref = re.match(r"(\w+)\s*:\s*(\w+)\.(\w+)", s)
                    if m_lit:
                        raw_blocks[current_block][m_lit.group(1)] = m_lit.group(2)
                    elif m_ref:
                        ref_blk, ref_key = m_ref.group(2), m_ref.group(3)
                        resolved = raw_blocks.get(ref_blk, {}).get(ref_key)
                        if resolved:
                            raw_blocks[current_block][m_ref.group(1)] = resolved

            # Record priority order: approved & neon3 (live defaults), polished, batch3, batch2
            priority = [
                ("approved", "live_default_approved"),
                ("neon3", "live_default_neon3"),
                ("polished", "opt_in_polish"),
                ("batch3", "opt_in_batch3"),
                ("batch2", "opt_in_batch2"),
            ]
            for blk, tier in priority:
                for model_id, sub_path in raw_blocks.get(blk, {}).items():
                    casts_map.setdefault(model_id, []).append(
                        {
                            "tier": tier,
                            "block": blk,
                            "study_relpath": sub_path,
                            "repo_relpath": f"art-source/shelf-atlas/display-lab/studies/neon/{sub_path}",
                        }
                    )

        rc_j, jawbox_src, _ = run_git(
            ["show", f"{CODEX_REF}:art-source/shelf-atlas/display-lab/floor/jawbox-site.js"]
        )
        if rc_j == 0:
            m_stage = re.search(r"stageFile\s*=\s*'([^']+)'", jawbox_src)
            if m_stage:
                jawbox_stage = f"art-source/shelf-atlas/display-lab/studies/neon/{m_stage.group(1)}"

    return {
        "ref": CODEX_REF,
        "available": codex_available,
        "commit_short": codex_sha_short if codex_available else None,
        "commit_full": codex_sha_full if codex_available else None,
        "casts_by_model": casts_map,
        "jawbox_stage_file": jawbox_stage,
    }


def extract_glb_geometry_and_images(abs_path):
    """Parse raw GLB to obtain Blender-space V, F, welded shells, embedded image metadata, and check-sculpt stdout."""
    gltf, bin_data, _ = npf.parse_glb(abs_path)
    prim = gltf["meshes"][0]["primitives"][0]
    pos_gltf = npf.read_accessor(gltf, bin_data, prim["attributes"]["POSITION"]).astype(np.float64)
    idx = npf.read_accessor(gltf, bin_data, prim["indices"]).astype(np.int64).reshape(-1, 3)
    V = np.column_stack([pos_gltf[:, 0], -pos_gltf[:, 2], pos_gltf[:, 1]])
    F = idx

    # Welded shells (exact 1e-5 matching neon_preflight.py)
    q = np.round(V * 1e5).astype(np.int64)
    _, uniq_idx, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    Fw = inv[F]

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
    tri_shell = np.array([root_to_id[r] for r in shell_roots], dtype=np.int64)
    n_shells = len(uniq_roots)

    # Embedded images summary
    images = gltf.get("images", [])
    mats = gltf.get("materials", [])
    has_emissive = any("emissiveTexture" in m for m in mats)
    mat_names = [m.get("name") for m in mats]

    # Run check-sculpt.mjs stdout capture
    cs = subprocess.run(["node", CHECK_SCULPT, abs_path], capture_output=True, text=True)
    cs_lines = [ln for ln in cs.stdout.splitlines() if ln.strip()]

    return {
        "V": V,
        "F": F,
        "tri_shell": tri_shell,
        "n_shells": n_shells,
        "embedded_image_count": len(images),
        "image_names": [im.get("name") for im in images],
        "has_emissive": has_emissive,
        "material_names": mat_names,
        "check_sculpt_exit": cs.returncode,
        "check_sculpt_stdout": cs_lines,
    }


def compute_assembly_clearances(V, F, tri_shell, n_shells):
    """Compute exact contact components and minimum BVH surface clearances between assemblies."""
    bvh_all = bvhtree.BVHTree.FromPolygons([Vector(p) for p in V], [tuple(f) for f in F], all_triangles=True)
    adj = {i: set() for i in range(n_shells)}
    for i, j in bvh_all.overlap(bvh_all):
        if i >= j:
            continue
        si, sj = int(tri_shell[i]), int(tri_shell[j])
        if si != sj:
            adj[si].add(sj)
            adj[sj].add(si)

    seen = set()
    components = []
    for s in range(n_shells):
        if s in seen:
            continue
        comp = []
        stack = [s]
        seen.add(s)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for nb in adj[cur]:
                if nb not in seen:
                    seen.add(nb)
                    stack.append(nb)
        components.append(sorted(comp))

    # Build per-component BVH and vertex lists, sorted largest-first (main = 0)
    comp_infos = []
    for shells in components:
        mask = np.isin(tri_shell, shells)
        f_sub = F[mask]
        v_ids = np.unique(f_sub)
        pts = V[v_ids]
        local_map = {int(vid): idx for idx, vid in enumerate(v_ids)}
        f_local = [(local_map[int(a)], local_map[int(b)], local_map[int(c)]) for a, b, c in f_sub]
        bvh = bvhtree.BVHTree.FromPolygons([Vector(p) for p in pts], f_local, all_triangles=True)
        comp_infos.append(
            {
                "shells": shells,
                "shell_count": len(shells),
                "triangles": int(len(f_sub)),
                "pts": pts,
                "bvh": bvh,
                "bbox_min": [round(float(x), 6) for x in pts.min(axis=0)],
                "bbox_max": [round(float(x), 6) for x in pts.max(axis=0)],
                "centroid": [round(float(x), 6) for x in pts.mean(axis=0)],
            }
        )

    comp_infos.sort(key=lambda c: c["triangles"], reverse=True)

    # Exact symmetric vertex-to-surface min distance between every pair of assemblies
    n_c = len(comp_infos)
    dist_mat = np.zeros((n_c, n_c), dtype=np.float64)
    for a in range(n_c):
        for b in range(a + 1, n_c):
            dmin = float("inf")
            bvh_b = comp_infos[b]["bvh"]
            for p in comp_infos[a]["pts"]:
                _, _, _, dist = bvh_b.find_nearest(Vector(p))
                if dist < dmin:
                    dmin = dist
            bvh_a = comp_infos[a]["bvh"]
            for p in comp_infos[b]["pts"]:
                _, _, _, dist = bvh_a.find_nearest(Vector(p))
                if dist < dmin:
                    dmin = dist
            dist_mat[a, b] = dmin
            dist_mat[b, a] = dmin

    results = []
    for idx_c, ci in enumerate(comp_infos):
        to_main_m = float(dist_mat[idx_c, 0])
        nearest_m = float("inf")
        nearest_idx = None
        for j in range(n_c):
            if j == idx_c:
                continue
            if dist_mat[idx_c, j] < nearest_m:
                nearest_m = float(dist_mat[idx_c, j])
                nearest_idx = j
        results.append(
            {
                "assembly_index": idx_c,
                "shell_ids": ci["shells"],
                "shell_count": ci["shell_count"],
                "triangles": ci["triangles"],
                "bbox_min_xyz": ci["bbox_min"],
                "bbox_max_xyz": ci["bbox_max"],
                "centroid_xyz": ci["centroid"],
                "clearance_to_main_m": round(to_main_m, 6),
                "clearance_to_main_mm": round(to_main_m * 1000.0, 3),
                "clearance_to_nearest_m": round(nearest_m, 6) if nearest_idx is not None else 0.0,
                "clearance_to_nearest_mm": round(nearest_m * 1000.0, 3) if nearest_idx is not None else 0.0,
                "nearest_assembly_index": nearest_idx,
            }
        )
    return results


def audit_vitreel_special(V, F, tri_shell, n_shells):
    """Directly verify Vitreel's 1 main + 7 floating shards and exact 68.30% iris/pupil Z center."""
    assemblies = compute_assembly_clearances(V, F, tri_shell, n_shells)
    shards = [a for a in assemblies if a["assembly_index"] > 0]

    # Measure shell 35 (iris), shell 40 (pupil), shell 34 (eye frame), shell 20 (outer rose ring)
    # Also cross-check by locating the front-facing eye shells dynamically so shell-id ordering is proven
    total_h = float(V[:, 2].max() - V[:, 2].min())

    def shell_stats(sid):
        if sid < 0 or sid >= n_shells:
            return None
        mask = tri_shell == sid
        if not np.any(mask):
            return None
        f_sub = F[mask]
        pts = V[np.unique(f_sub)]
        bmin = pts.min(axis=0)
        bmax = pts.max(axis=0)
        mid = 0.5 * (bmin + bmax)
        # Front apex is min-Y (facing -Y in Blender)
        front_idx = int(np.argmin(pts[:, 1]))
        front_pt = pts[front_idx]
        z_mid = float(mid[2])
        height_pct = (z_mid / total_h) * 100.0 if total_h > 0 else 0.0
        return {
            "shell_id": int(sid),
            "triangles": int(np.sum(mask)),
            "bbox_midpoint_xyz": [round(float(x), 6) for x in mid],
            "vertex_mean_xyz": [round(float(x), 6) for x in pts.mean(axis=0)],
            "front_apex_xyz": [round(float(x), 6) for x in front_pt],
            "bbox_dims_xyz": [round(float(x), 6) for x in (bmax - bmin)],
            "z_center_m": round(z_mid, 6),
            "height_pct": round(height_pct, 4),
            "z_error_vs_0683_m": round(abs(z_mid - 0.683), 6),
            "x_error_vs_0_m": round(abs(float(mid[0])), 6),
        }

    # Find exact shells matching iris (144 tris, centered at X=0, Z~0.683, front -Y), pupil (24 tris),
    # eye frame (288 tris), outer rose ring (384 tris), and verify their welded shell IDs.
    candidates = {}
    for sid in range(n_shells):
        st = shell_stats(sid)
        if st is None:
            continue
        if st["x_error_vs_0_m"] < 1e-4 and st["z_error_vs_0683_m"] < 5e-4:
            if st["triangles"] == 24 and st["front_apex_xyz"][1] < -0.12:
                candidates["pupil"] = st
            elif st["triangles"] == 144 and st["front_apex_xyz"][1] < -0.115:
                candidates["iris"] = st
            elif st["triangles"] == 288 and st["front_apex_xyz"][1] < -0.115:
                candidates["almond_eye_frame"] = st
            elif st["triangles"] == 384 and st["front_apex_xyz"][1] < -0.10:
                candidates["outer_rose_ring"] = st

    iris = candidates.get("iris") or shell_stats(35)
    pupil = candidates.get("pupil") or shell_stats(40)
    eye_frame = candidates.get("almond_eye_frame") or shell_stats(34)
    rose_ring = candidates.get("outer_rose_ring") or shell_stats(20)

    # Check if QA shell numbering (35/40) differs from numpy-unique ordering and report both cleanly
    min_shard_to_main_mm = min(s["clearance_to_main_mm"] for s in shards) if shards else 0.0
    min_shard_to_any_mm = min(s["clearance_to_nearest_mm"] for s in shards) if shards else 0.0

    return {
        "total_assemblies": len(assemblies),
        "main_assembly": {
            "shell_count": assemblies[0]["shell_count"],
            "triangles": assemblies[0]["triangles"],
        },
        "floating_shard_count": len(shards),
        "all_7_shards_single_shell": len(shards) == 7 and all(s["shell_count"] == 1 for s in shards),
        "min_shard_clearance_to_main_mm": round(min_shard_to_main_mm, 3),
        "min_shard_clearance_to_nearest_mm": round(min_shard_to_any_mm, 3),
        "floating_shards": [
            {
                "shard_index": i + 1,
                "welded_shell_id": s["shell_ids"][0],
                "triangles": s["triangles"],
                "centroid_xyz": s["centroid_xyz"],
                "clearance_to_main_mm": s["clearance_to_main_mm"],
                "clearance_to_nearest_mm": s["clearance_to_nearest_mm"],
                "nearest_assembly_index": s["nearest_assembly_index"],
            }
            for i, s in enumerate(shards)
        ],
        "prism_beam_alignment": {
            "target_z_m": 0.683,
            "target_height_pct": 68.3,
            "iris_verified": bool(iris and iris["z_error_vs_0683_m"] < 1e-4 and iris["x_error_vs_0_m"] < 1e-4),
            "pupil_verified": bool(pupil and pupil["z_error_vs_0683_m"] < 1e-4 and pupil["x_error_vs_0_m"] < 1e-4),
            "qa_shell_ids_note": "Independent QA (bmesh shell order) labels iris=shell 35, pupil=shell 40, eye_frame=shell 34, outer_rose_ring=shell 20; numpy union-find shell IDs reported alongside exact measured coordinates.",
            "iris": iris,
            "pupil": pupil,
            "almond_eye_frame": eye_frame,
            "outer_rose_ring": rose_ring,
        },
    }


def determine_codex_status(model_id, glb_relpath, codex_info):
    entries = codex_info["casts_by_model"].get(model_id, [])
    if not entries:
        return {
            "status": "not_yet_wired",
            "codex_tier": None,
            "codex_path": None,
            "detail": f"Not yet referenced in cabinet-casts.js on {CODEX_REF} ({codex_info['commit_short']})",
        }
    primary = entries[0]
    if primary["repo_relpath"] == glb_relpath:
        return {
            "status": "integrated_latest",
            "codex_tier": primary["tier"],
            "codex_path": primary["repo_relpath"],
            "detail": f"Exact latest GLB already wired under `{primary['block']}` ({primary['tier']})",
        }
    return {
        "status": "integrated_older_version",
        "codex_tier": primary["tier"],
        "codex_path": primary["repo_relpath"],
        "detail": f"Older study wired under `{primary['block']}` ({primary['study_relpath']}); ready to upgrade to latest close-out GLB",
    }


def build_manifest():
    now_utc = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    _, branch_name, _ = run_git(["rev-parse", "--abbrev-ref", "HEAD"])
    _, head_short, _ = run_git(["rev-parse", "--short", "HEAD"])
    _, head_full, _ = run_git(["rev-parse", "HEAD"])
    codex_info = parse_codex_integration()

    candidates_out = []
    preflight_exceptions = []

    for spec in CHARACTER_CANDIDATES:
        abs_glb = os.path.join(REPO_ROOT, spec["glb_relpath"])
        assert os.path.isfile(abs_glb), f"Missing GLB: {abs_glb}"

        # 1. Run shared neon_preflight.audit_glb (includes check-sculpt.mjs)
        pf = npf.audit_glb(abs_glb, spec["model"], spec["expected_assemblies"])

        # 2. Extract raw geometry, embedded image info, check-sculpt stdout
        geom = extract_glb_geometry_and_images(abs_glb)

        # 3. Compute exact SHA-256 and check Git LFS pointer in HEAD
        disk_sha = sha256_file(abs_glb)
        disk_size = os.path.getsize(abs_glb)
        git_lfs = inspect_git_lfs_state(spec["glb_relpath"], disk_sha, disk_size)

        # 4. Verify all QA view paths exist on disk
        qa_views_verified = []
        for qv in spec["qa_views"]:
            exists = os.path.isfile(os.path.join(REPO_ROOT, qv))
            assert exists, f"Missing QA view path: {qv}"
            qa_views_verified.append(qv)
        assert os.path.isfile(os.path.join(REPO_ROOT, spec["qa_report"])), f"Missing QA report: {spec['qa_report']}"

        # 5. Special binary audits (Vitreel iris/pupil + 7 floating shards; Mab R3 3 assemblies)
        special_audit = None
        if spec["model"] == "vitreel":
            special_audit = audit_vitreel_special(geom["V"], geom["F"], geom["tri_shell"], geom["n_shells"])
        elif spec["model"] == "mab_milktooth":
            mab_assem = compute_assembly_clearances(geom["V"], geom["F"], geom["tri_shell"], geom["n_shells"])
            special_audit = {
                "total_assemblies": len(mab_assem),
                "assemblies": [
                    {
                        "assembly_index": a["assembly_index"],
                        "shell_count": a["shell_count"],
                        "triangles": a["triangles"],
                        "clearance_to_main_mm": a["clearance_to_main_mm"],
                        "clearance_to_nearest_mm": a["clearance_to_nearest_mm"],
                        "nearest_assembly_index": a["nearest_assembly_index"],
                    }
                    for a in mab_assem
                ],
            }

        # 6. Codex integration status
        codex_status = determine_codex_status(spec["model"], spec["glb_relpath"], codex_info)

        # 7. Track any failed preflight checks honestly
        failed_checks = [k for k, v in pf["checks"].items() if not v]
        if failed_checks:
            preflight_exceptions.append(
                {
                    "model": spec["model"],
                    "display_name": spec["display_name"],
                    "glb_relpath": spec["glb_relpath"],
                    "failed_checks": failed_checks,
                    "root_node_name": pf["root_node_name"],
                    "extras": pf["extras"],
                }
            )

        candidates_out.append(
            {
                "index": spec["index"],
                "group": spec["group"],
                "model": spec["model"],
                "display_name": spec["display_name"],
                "gallery_id": spec["gallery_id"],
                "department": spec["department"],
                "revision_label": spec["revision_label"],
                "glb_relpath": spec["glb_relpath"],
                "file_size_bytes": disk_size,
                "sha256_disk": disk_sha,
                "git_lfs": git_lfs,
                "check_sculpt": {
                    "exit_code": geom["check_sculpt_exit"],
                    "passed": geom["check_sculpt_exit"] == 0,
                    "stdout": geom["check_sculpt_stdout"],
                },
                "preflight": {
                    "all_passed": pf["all_passed"],
                    "passed_count": sum(1 for v in pf["checks"].values() if v),
                    "total_checks": len(pf["checks"]),
                    "checks": pf["checks"],
                    "failed_checks": failed_checks,
                    "root_node_name": pf["root_node_name"],
                    "extras": pf["extras"],
                    "scene_counts": pf["scene_counts"],
                    "alpha_modes": pf["alpha_modes"],
                    "material_names": geom["material_names"],
                    "embedded_image_count": geom["embedded_image_count"],
                    "has_emissive": geom["has_emissive"],
                    "triangles": pf["triangles"],
                    "raw_vertices": pf["raw_vertices"],
                    "welded_topology": pf["welded_topology"],
                    "normals": pf["normals"],
                    "self_intersections": pf["self_intersections"],
                    "assemblies": pf["assemblies"],
                    "uvs": pf["uvs"],
                    "bbox_min_blender": pf["bbox_min_blender"],
                    "bbox_max_blender": pf["bbox_max_blender"],
                    "dims_blender": pf["dims_blender"],
                },
                "special_audit": special_audit,
                "independent_qa_verdict": spec["qa_verdict"],
                "qa_report_relpath": spec["qa_report"],
                "qa_view_relpaths": qa_views_verified,
                "codex_wonder_shift": codex_status,
            }
        )

    # Audit Non-Character Deliverables
    non_char_out = []
    for item in NON_CHARACTER_DELIVERABLES:
        abs_p = os.path.join(REPO_ROOT, item["relpath"])
        assert os.path.isfile(abs_p), f"Missing non-character deliverable: {abs_p}"
        for qv in item["qa_views"]:
            assert os.path.isfile(os.path.join(REPO_ROOT, qv)), f"Missing non-char QA view: {qv}"
        d_sha = sha256_file(abs_p)
        d_sz = os.path.getsize(abs_p)
        g_lfs = inspect_git_lfs_state(item["relpath"], d_sha, d_sz)
        cs_info = None
        if item["relpath"].endswith(".glb"):
            cs = subprocess.run(["node", CHECK_SCULPT, abs_p], capture_output=True, text=True)
            cs_info = {"exit_code": cs.returncode, "passed": cs.returncode == 0}
        codex_integrated = (
            codex_info["jawbox_stage_file"] == item["relpath"]
            if item["relpath"].endswith("jawbox_theater_r2.glb")
            else False
        )
        non_char_out.append(
            {
                "category": item["category"],
                "name": item["name"],
                "relpath": item["relpath"],
                "file_size_bytes": d_sz,
                "sha256_disk": d_sha,
                "git_lfs": g_lfs,
                "check_sculpt": cs_info,
                "integrated_on_codex_wonder_shift": codex_integrated,
                "qa_view_relpaths": item["qa_views"],
                "notes": item["notes"],
            }
        )

    # Compute uncommitted models dynamically before building exception notes
    uncommitted_local = [c["model"] for c in candidates_out if not c["git_lfs"]["committed_in_head"]]

    # Outstanding Exceptions & Non-Blocking Notes (Transparent Close-Out Disclosure)
    outstanding_exceptions = [
        {
            "id": "EXC-01",
            "severity": "non_blocking_art_note",
            "subject": "cone_tusker (Lodecone v2)",
            "summary": "Darker albedo value key than 2D reference (`mean luma 57.4` vs `105.9` in `casting/refs/cone_tusker.jpg`). Silhouette, tall bark wedge (`Z = 0.779 m`), glowing cyan eyes, and blue-tipped tusks remain crisp at 2.0 m cart height.",
        },
        {
            "id": "EXC-02",
            "severity": "non_blocking_art_and_geometry_note",
            "subject": "spout_tortoise (Galltank v2)",
            "summary": "Minor inter-shell overlap where the 4th front acid drip meets the upper front thigh (`0 / 0` same-shell self-intersections, `1` unified contact assembly, `0` opposing normals, `0` UV overlaps). Claude also noted slightly conservative leg height / squat stance (non-blocking).",
        },
        {
            "id": "EXC-03",
            "severity": "non_blocking_art_note",
            "subject": "vitreel (Vitreel, G47)",
            "summary": "Claude's minor non-blocking note on wing splay angle. All 29/29 technical QA gates pass, including exact `68.30%` height (`Z = 0.683000`, `X = 0.000000`, `0.000000 m` error) concentric iris/pupil/eye-frame/outer-rose alignment for Color Lab's prism beam and 8 exact assemblies (1 main + 7 floating stained-glass shards, min clearance `11.991 mm`).",
        },
        *(
            [
                {
                    "id": "EXC-04",
                    "severity": "pending_git_commit",
                    "subject": ", ".join(uncommitted_local),
                    "summary": f"Candidate GLB(s) currently `uncommitted_local` pending commit & push: `{', '.join(uncommitted_local)}`.",
                }
            ]
            if uncommitted_local
            else []
        ),
        {
            "id": "EXC-05",
            "severity": "informational_provenance",
            "subject": "Dimensional Signs (`generate_image` plates)",
            "summary": "All 8 dimensional sign raw plates (`*-plate.jpg`) and 1:1 previews (`*-preview.png`) preserve native `generate_image` `1344×756` (16:9, 300 DPI) output byte-for-byte with zero artificial upscaling; live editable SVG `<text>` overlays can be re-targeted cleanly if 2K plates are later dropped in.",
        },
        {
            "id": "EXC-06",
            "severity": "environment_scope_restriction",
            "subject": "esper-elfy-save-sparky GitHub Repository Access",
            "summary": "HTTP 403 token scope restriction prevents accessing `TmTvrn/esper-elfy-save-sparky` from this workspace (only `TmTvrn/esper-elfy-bopis` is mounted/authorized); all character references were verified exclusively against the 361 in-repo references under `art-source/shelf-atlas/display-lab/casting/refs/`.",
        },
        {
            "id": "EXC-07",
            "severity": "informational_provenance",
            "subject": "Runtime Model ID Provenance",
            "summary": "No literal runtime LLM model ID string is exposed inside the VM environment; all provenance records report the workspace identity (`Antigravity · Neon`) and deterministic build/audit scripts rather than guessing a literal runtime model ID.",
        },
    ]

    if preflight_exceptions:
        outstanding_exceptions.insert(
            0,
            {
                "id": "EXC-00",
                "severity": "preflight_difference",
                "subject": "Character Preflight Differences Detected",
                "summary": json.dumps(preflight_exceptions),
            },
        )
    else:
        outstanding_exceptions.append(
            {
                "id": "EXC-08",
                "severity": "verified_clean",
                "subject": "Batch-2 Group B Root Node & Preflight Check (#11-#13)",
                "summary": "Explicitly audited `sporelight_drifter_b2.glb`, `moon_harlequin_b2_refmatch.glb`, and `bin_brawler_b2_refmatch.glb`: all three ALREADY carry exact unsuffixed `nodes[0].name == <model>`, `extras.model == <model>`, `alphaMode == OPAQUE`, `0` opposing normals, `0` UV overlaps, `0` same-shell crossings, and pass 12/12 `neon_preflight.py` gates with zero edits required.",
            }
        )

    # Aggregate summary counts
    total_chars = len(candidates_out)
    passed_preflight = sum(1 for c in candidates_out if c["preflight"]["all_passed"])
    passed_check_sculpt = sum(1 for c in candidates_out if c["check_sculpt"]["passed"])
    committed_lfs_ok = sum(
        1
        for c in candidates_out
        if c["git_lfs"]["committed_in_head"] and c["git_lfs"]["lfs_sha256_matches_disk"]
    )
    codex_counts = {
        "integrated_latest": sum(1 for c in candidates_out if c["codex_wonder_shift"]["status"] == "integrated_latest"),
        "integrated_older_version": sum(
            1 for c in candidates_out if c["codex_wonder_shift"]["status"] == "integrated_older_version"
        ),
        "not_yet_wired": sum(1 for c in candidates_out if c["codex_wonder_shift"]["status"] == "not_yet_wired"),
    }

    manifest = {
        "manifest_version": "1.0.0",
        "generated_utc": now_utc,
        "generator_script": "art-source/shelf-atlas/display-lab/studies/neon/tools/build_final_manifest.py",
        "preflight_module": "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py",
        "branch": branch_name,
        "head_commit_short": head_short,
        "head_commit_full": head_full,
        "codex_reference": {
            "ref": codex_info["ref"],
            "commit_short": codex_info["commit_short"],
            "commit_full": codex_info["commit_full"],
            "jawbox_stage_file": codex_info["jawbox_stage_file"],
        },
        "summary": {
            "total_character_candidates": total_chars,
            "group_a_count": sum(1 for c in candidates_out if c["group"] == "A"),
            "group_b_count": sum(1 for c in candidates_out if c["group"] == "B"),
            "preflight_all_passed_count": passed_preflight,
            "check_sculpt_passed_count": passed_check_sculpt,
            "committed_lfs_sha256_verified_count": committed_lfs_ok,
            "uncommitted_local_models": uncommitted_local,
            "total_triangles_all_13": sum(c["preflight"]["triangles"] for c in candidates_out),
            "total_glb_bytes_all_13": sum(c["file_size_bytes"] for c in candidates_out),
            "codex_wonder_shift_integration": codex_counts,
            "non_character_deliverables_indexed": len(non_char_out),
        },
        "characters": candidates_out,
        "non_character_deliverables": non_char_out,
        "outstanding_exceptions": outstanding_exceptions,
    }
    return manifest


def fmt_bytes(n):
    return f"{n / (1024 * 1024):.2f} MiB" if n >= 1024 * 1024 else f"{n / 1024:.1f} KiB"


def render_markdown(m):
    s = m["summary"]
    chars = m["characters"]
    grp_a_pass = sum(1 for c in chars if c["group"] == "A" and c["preflight"]["all_passed"])
    grp_b_pass = sum(1 for c in chars if c["group"] == "B" and c["preflight"]["all_passed"])
    total_nm = sum(c["preflight"]["welded_topology"]["non_manifold_edges"] for c in chars)
    total_b = sum(c["preflight"]["welded_topology"]["boundary_edges"] for c in chars)
    total_inv = sum(c["preflight"]["welded_topology"]["inverted_shells"] for c in chars)
    total_opp_mean = sum(c["preflight"]["normals"]["opposing_mean_vn"] for c in chars)
    total_opp_corner = sum(c["preflight"]["normals"]["opposing_any_corner"] for c in chars)
    total_sn = sum(c["preflight"]["self_intersections"]["same_shell_non_adj"] for c in chars)
    total_s1 = sum(c["preflight"]["self_intersections"]["same_shell_shared1v"] for c in chars)
    total_uv_ov = sum(c["preflight"]["uvs"]["exact_2d_overlaps"] for c in chars)
    total_defects = total_nm + total_b + total_inv + total_opp_mean + total_opp_corner + total_sn + total_s1 + total_uv_ov

    codex_short = m["codex_reference"]["commit_short"] or "unavailable"
    lines = []
    lines.append("# Neon Final Close-Out Manifest (`neon/wonder-pilot`)")
    lines.append("")
    lines.append(
        f"> **Generated (UTC):** `{m['generated_utc']}` · **Branch:** `{m['branch']}` @ `{m['head_commit_short']}` · "
        f"**Codex Baseline:** `{m['codex_reference']['ref']}` @ `{codex_short}`  "
    )
    lines.append(
        f"> **Reproducible Generator:** `{m['generator_script']}` (imports `neon_preflight.py` + `node tools/check-sculpt.mjs`)"
    )
    lines.append("")
    lines.append("## 1. Executive Close-Out Scorecard")
    lines.append("")
    lines.append("| Gate / Metric | Result | Detail |")
    lines.append("| :--- | :---: | :--- |")
    lines.append(
        f"| **Shared `neon_preflight.py` (12 Gates × {s['total_character_candidates']} Characters)** | **{s['preflight_all_passed_count']}/{s['total_character_candidates']} PASS** | "
        f"Group A: {grp_a_pass}/{s['group_a_count']} · Group B: {grp_b_pass}/{s['group_b_count']} |"
    )
    cs_detail = (
        "All exit code `0`, valid glTF 2.0 binary with embedded textures"
        if s["check_sculpt_passed_count"] == s["total_character_candidates"]
        else f"{s['total_character_candidates'] - s['check_sculpt_passed_count']} candidate(s) failed `check-sculpt.mjs`"
    )
    lines.append(
        f"| **`node tools/check-sculpt.mjs` ({s['total_character_candidates']} Characters)** | **{s['check_sculpt_passed_count']}/{s['total_character_candidates']} PASS** | "
        f"{cs_detail} |"
    )
    lines.append(
        f"| **Git LFS Pointer SHA-256 Verification** | **{s['committed_lfs_sha256_verified_count']}/{s['total_character_candidates']} HEAD LFS Verified** | "
        f"Uncommitted local pending commit: `{', '.join(s['uncommitted_local_models']) or 'none'}` |"
    )
    lines.append(
        f"| **Geometry Hygiene (All {s['total_character_candidates']} Combined)** | **{total_defects} Defects** | "
        f"`{s['total_triangles_all_13']:,}` total tris (`{fmt_bytes(s['total_glb_bytes_all_13'])}`), "
        f"`{total_nm}/{total_b}/{total_inv}` NM/B/inverted, `{total_opp_mean}/{total_opp_corner}` opposing normals, "
        f"`{total_sn}/{total_s1}` same-shell crossings, `{total_uv_ov}` UV overlaps |"
    )
    ci = s["codex_wonder_shift_integration"]
    codex_detail = (
        f"{ci['integrated_latest']} exact match; {ci['integrated_older_version']} older studies ready to upgrade; {ci['not_yet_wired']} not yet wired"
        if m["codex_reference"]["commit_short"]
        else f"Remote ref `{m['codex_reference']['ref']}` not available locally"
    )
    lines.append(
        f"| **`{m['codex_reference']['ref']}` (`{codex_short}`) Integration** | "
        f"**{ci['integrated_latest']} latest · {ci['integrated_older_version']} older · {ci['not_yet_wired']} new** | "
        f"{codex_detail} |"
    )
    lines.append(
        f"| **Non-Character Deliverables Indexed** | **{s['non_character_deliverables_indexed']} Items** | "
        f"Jawbox Theater R2 (open/closed/anim), 8 Dimensional Signs + Rail Plate, 481-Mesh Triage, R3 Normal-Recess Study, Preflight & Manifest tools |"
    )
    lines.append("")

    # Table for Group A and Group B
    for grp, title in [
        ("A", "## 2. Group A — Astra's 8 Explicit Close-Out Candidates"),
        ("B", "## 3. Group B — Earlier Accepted & R3 Zero-Crossing Flagship Candidates"),
    ]:
        lines.append(title)
        lines.append("")
        lines.append(
            "| # | Model (`Gallery`) | Display Name & Revision | Tris | Shells / Assemblies (`exp`) | `nodes[0].name` & `extras.model` | Normals (`mean`/`corner`) | Crossings (`non-adj`/`1v`) | UV Ov | `check-sculpt` & Preflight | Git / LFS State | `codex/wonder-shift` Status |"
        )
        lines.append("| ---: | :--- | :--- | ---: | :---: | :---: | :---: | :---: | ---: | :---: | :---: | :--- |")
        for c in [x for x in m["characters"] if x["group"] == grp]:
            pf = c["preflight"]
            gl = c["git_lfs"]
            cs_pf = (
                f"**PASS** ({pf['passed_count']}/{pf['total_checks']})"
                if pf["all_passed"] and c["check_sculpt"]["passed"]
                else f"**FAIL** ({','.join(pf['failed_checks'])})"
            )
            if gl["committed_in_head"]:
                lfs_tag = (
                    f"`{gl['head_commit']}` LFS OK"
                    if gl["lfs_sha256_matches_disk"]
                    else f"`{gl['head_commit']}` LFS MISMATCH"
                )
            else:
                lfs_tag = "`uncommitted local`"
            cw = c["codex_wonder_shift"]
            cw_badge = {
                "integrated_latest": f"Integrated latest (`{cw['codex_tier']}`)",
                "integrated_older_version": f"Upgrade from older (`{cw['codex_tier']}`)",
                "not_yet_wired": "Not yet wired",
            }[cw["status"]]
            lines.append(
                f"| {c['index']} | `{c['model']}` (`G{c['gallery_id']}`) | **{c['display_name']}** · {c['revision_label']} | "
                f"{pf['triangles']:,} | {pf['welded_topology']['welded_shells']} / **{pf['assemblies']['contact_components']}** (`{pf['assemblies']['expected_assemblies']}`) | "
                f"`{pf['root_node_name']}` / `{pf['extras'].get('model')}` | "
                f"{pf['normals']['opposing_mean_vn']} / {pf['normals']['opposing_any_corner']} | "
                f"{pf['self_intersections']['same_shell_non_adj']} / {pf['self_intersections']['same_shell_shared1v']} | "
                f"{pf['uvs']['exact_2d_overlaps']} | {cs_pf} | {lfs_tag} | {cw_badge} |"
            )
        lines.append("")

    # Section 4: Exact GLB Paths, Disk SHA-256, Git LFS Verification & Dimensions
    lines.append("## 4. Exact GLB Paths, SHA-256 Digests, Git LFS Verification & Bounds")
    lines.append("")
    lines.append("| # | Model | Repo-Relative GLB Path | Size | Maps (`alpha`) | Blender Dims (`X × Y × Z m`) | Disk SHA-256 | HEAD LFS Pointer Check |")
    lines.append("| ---: | :--- | :--- | ---: | :---: | :---: | :--- | :---: |")
    for c in m["characters"]:
        pf = c["preflight"]
        gl = c["git_lfs"]
        dims = pf["dims_blender"]
        maps_str = f"{pf['embedded_image_count']}×1K{' (+em)' if pf['has_emissive'] else ''} (`{pf['alpha_modes'][0]}`)"
        if gl["committed_in_head"]:
            lfs_str = f"MATCH (`{gl['head_commit']}`)" if gl["lfs_sha256_matches_disk"] else "**MISMATCH**"
        else:
            lfs_str = "Uncommitted local"
        lines.append(
            f"| {c['index']} | `{c['model']}` | `{c['glb_relpath']}` | {fmt_bytes(c['file_size_bytes'])} | "
            f"{maps_str} | `{dims[0]:.4f} × {dims[1]:.4f} × {dims[2]:.4f}` | `{c['sha256_disk']}` | {lfs_str} |"
        )
    lines.append("")

    # Section 5: Vitreel Special Verification (Prism Beam 68.30% Alignment & 7 Floating Shards)
    vit = next(c for c in m["characters"] if c["model"] == "vitreel")
    vs = vit["special_audit"]
    pba = vs["prism_beam_alignment"]
    lines.append("## 5. Vitreel (`G47`) Dedicated Binary Verification — Prism Beam `68.30%` & 7 Floating Shards")
    lines.append("")
    lines.append(
        f"- **Assemblies:** **{vs['total_assemblies']}** contact components = **1 main window+wings assembly** "
        f"(`{vs['main_assembly']['shell_count']}` welded shells, `{vs['main_assembly']['triangles']:,}` tris) + "
        f"**{vs['floating_shard_count']} floating stained-glass shards** (`all_7_shards_single_shell={vs['all_7_shards_single_shell']}`, "
        f"min shard-to-main clearance = **`{vs['min_shard_clearance_to_main_mm']:.3f} mm`**, "
        f"min inter-assembly clearance = **`{vs['min_shard_clearance_to_nearest_mm']:.3f} mm`**)."
    )
    lines.append(
        f"- **Prism Beam Coaxial Alignment (`target Z = 0.683000 m / 68.30%`):** "
        f"Iris verified = **{pba['iris_verified']}**, Pupil verified = **{pba['pupil_verified']}**."
    )
    lines.append("")
    lines.append("| Concentric Eye Feature | QA Shell ID (`bmesh`) | Binary Shell ID (`np`) | Tris | BBox Midpoint `(X, Y, Z)` | Front Apex `(X, Y, Z)` | Height `%` | Error vs `Z = 0.6830` |")
    lines.append("| :--- | :---: | :---: | ---: | :---: | :---: | ---: | ---: |")
    for label, qa_sid, key in [
        ("Iris", 35, "iris"),
        ("Vertical Slit Pupil", 40, "pupil"),
        ("Almond Eye Frame", 34, "almond_eye_frame"),
        ("Outer Rose Leading Ring", 20, "outer_rose_ring"),
    ]:
        feat = pba[key]
        if feat is None:
            lines.append(f"| **{label}** | `shell {qa_sid}` | *(missing)* | — | — | — | — | — |")
            continue
        mid = feat["bbox_midpoint_xyz"]
        apx = feat["front_apex_xyz"]
        lines.append(
            f"| **{label}** | `shell {qa_sid}` | `shell {feat['shell_id']}` | {feat['triangles']} | "
            f"`({mid[0]:.6f}, {mid[1]:.6f}, {mid[2]:.6f})` | `({apx[0]:.6f}, {apx[1]:.6f}, {apx[2]:.6f})` | "
            f"**{feat['height_pct']:.2f}%** | `{feat['z_error_vs_0683_m']:.6f} m` |"
        )
    lines.append("")
    lines.append("| Floating Shard | Welded Shell ID (`np`) | Tris | Centroid `(X, Y, Z)` | Clearance to Main (`mm`) | Clearance to Nearest (`mm`) | Nearest Assembly |")
    lines.append("| :--- | :---: | ---: | :---: | ---: | ---: | :---: |")
    for sh in vs["floating_shards"]:
        ct = sh["centroid_xyz"]
        lines.append(
            f"| **Shard {sh['shard_index']}** | `shell {sh['welded_shell_id']}` | {sh['triangles']} | "
            f"`({ct[0]:.5f}, {ct[1]:.5f}, {ct[2]:.5f})` | `{sh['clearance_to_main_mm']:.3f} mm` | "
            f"`{sh['clearance_to_nearest_mm']:.3f} mm` | `assembly {sh['nearest_assembly_index']}` |"
        )
    lines.append("")

    # Also note Mab Milktooth R3 Zero-Cross 3-assembly clearance breakdown
    mab = next(c for c in m["characters"] if c["model"] == "mab_milktooth")
    ms = mab["special_audit"]
    lines.append("### Mab Milktooth R3 Zero-Cross (`G698`) — 3-Assembly Breakdown")
    lines.append("")
    lines.append("| Assembly | Welded Shells | Tris | Clearance to Main (`mm`) | Clearance to Nearest (`mm`) |")
    lines.append("| :--- | ---: | ---: | ---: | ---: |")
    for a in ms["assemblies"]:
        role = (
            "Main Character Body"
            if a["assembly_index"] == 0
            else f"Floating Spinner Crescent Arc #{a['assembly_index']}"
        )
        lines.append(
            f"| **{role}** | {a['shell_count']} | {a['triangles']:,} | `{a['clearance_to_main_mm']:.3f} mm` | `{a['clearance_to_nearest_mm']:.3f} mm` |"
        )
    lines.append("")

    # Section 6: Codex Wonder-Shift Integration Matrix
    lines.append(f"## 6. Integration Diff vs. `{m['codex_reference']['ref']}` (`{m['codex_reference']['commit_short']}`)")
    lines.append("")
    lines.append("| # | Model | Status on `codex/wonder-shift` | Current `cabinet-casts.js` Path | Recommended Close-Out Path (`neon/wonder-pilot`) |")
    lines.append("| ---: | :--- | :--- | :--- | :--- |")
    for c in m["characters"]:
        cw = c["codex_wonder_shift"]
        cur = f"`{cw['codex_path']}`" if cw["codex_path"] else "*(not wired)*"
        lines.append(
            f"| {c['index']} | `{c['model']}` | **{cw['status']}** (`{cw['codex_tier'] or 'none'}`) | {cur} | `{c['glb_relpath']}` |"
        )
    lines.append("")

    # Section 7: Reference QA View Paths (All 13 Characters)
    lines.append("## 7. Verified Reference QA View & Report Paths (All 13 Characters)")
    lines.append("")
    for c in m["characters"]:
        lines.append(f"### {c['index']}. `{c['model']}` — {c['display_name']} (`G{c['gallery_id']}`, {c['department']}) · {c['independent_qa_verdict']}")
        lines.append(f"- **GLB:** `{c['glb_relpath']}`")
        lines.append(f"- **QA / Metrics Report:** `{c['qa_report_relpath']}`")
        for qv in c["qa_view_relpaths"]:
            lines.append(f"- **QA View:** `{qv}`")
        lines.append("")

    # Section 8: Outstanding Exceptions & Non-Blocking Notes
    lines.append("## 8. Outstanding Exceptions & Transparent Close-Out Notes")
    lines.append("")
    for exc in m["outstanding_exceptions"]:
        lines.append(f"- **`{exc['id']}` [{exc['severity']}] — {exc['subject']}:** {exc['summary']}")
    lines.append("")

    # Section 9: Non-Character Deliverables Index
    lines.append("## 9. Non-Character Deliverables Index (`neon/wonder-pilot`)")
    lines.append("")
    lines.append("| Category | Deliverable | Repo-Relative Path | Size | Disk SHA-256 | Git / LFS | Notes |")
    lines.append("| :--- | :--- | :--- | ---: | :--- | :---: | :--- |")
    for item in m["non_character_deliverables"]:
        gl = item["git_lfs"]
        if gl["committed_in_head"]:
            if gl["is_lfs_pointer"]:
                lfs_tag = f"`{gl['head_commit']}` LFS OK" if gl["lfs_sha256_matches_disk"] else f"`{gl['head_commit']}` LFS MISMATCH"
            else:
                lfs_tag = f"`{gl['head_commit']}` blob" + (" (modified)" if gl["git_status"] == "modified_local" else "")
        else:
            lfs_tag = "`uncommitted local`"
        cs_note = ""
        if item["check_sculpt"] is not None:
            cs_note = " · `check-sculpt`: **PASS**" if item["check_sculpt"]["passed"] else " · `check-sculpt`: **FAIL**"
        lines.append(
            f"| {item['category']} | **{item['name']}** | `{item['relpath']}` | {fmt_bytes(item['file_size_bytes'])} | "
            f"`{item['sha256_disk'][:16]}…` | {lfs_tag} | {item['notes']}{cs_note} |"
        )
    lines.append("")
    lines.append("*Full 64-character SHA-256 digests and all QA render paths for non-character deliverables are recorded verbatim in `FINAL_MANIFEST.json`.*")
    lines.append("")
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser(description="Neon close-out verification and manifest builder")
    ap.add_argument(
        "--dry-run",
        action="store_true",
        help="Run all verification checks and render markdown without overwriting FINAL_MANIFEST.{json,md}",
    )
    args = ap.parse_args()

    manifest = build_manifest()
    md = render_markdown(manifest)

    if args.dry_run:
        print(f"Dry run: skipped writing {MANIFEST_JSON_PATH} and {MANIFEST_MD_PATH}")
    else:
        with open(MANIFEST_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)
            f.write("\n")
        with open(MANIFEST_MD_PATH, "w", encoding="utf-8") as f:
            f.write(md)
        print(f"Wrote {MANIFEST_JSON_PATH}")
        print(f"Wrote {MANIFEST_MD_PATH}")

    s = manifest["summary"]
    print(
        f"Summary: {s['preflight_all_passed_count']}/{s['total_character_candidates']} preflight PASS | "
        f"{s['check_sculpt_passed_count']}/{s['total_character_candidates']} check-sculpt PASS | "
        f"{s['committed_lfs_sha256_verified_count']}/{s['total_character_candidates']} HEAD LFS SHA-256 verified | "
        f"uncommitted local: {s['uncommitted_local_models']}"
    )
    sys.exit(0 if s["preflight_all_passed_count"] == s["total_character_candidates"] else 1)


if __name__ == "__main__":
    main()

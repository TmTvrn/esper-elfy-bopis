#!/usr/bin/env python3
"""Neon Agent 2 — Assortment & Fixture Capacity Placement Schedule Compiler.

Reads the canonical Wonder Wheel baseline ledgers and compiles the complete
3,629-row Placement Schedule (`placement-schedule.tsv`) with 100% mathematical
reconciliation across stock, cast, bays, scenes, visual references, holds,
alien-pass silhouettes, and licensed research.

Uses Python standard library only and repo-relative paths.
"""

from __future__ import annotations

import csv
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]
PARK_DIR = REPO_ROOT / "docs" / "plans" / "park"
OUT_DIR = Path(__file__).resolve().parent
OUT_TSV = OUT_DIR / "placement-schedule.tsv"

COLUMNS = [
    "source",
    "key",
    "name",
    "old_stop",
    "new_zone",
    "fixture_id",
    "fixture_type",
    "facings",
    "depth_m",
    "reach_band_m",
    "capacity_units",
    "role",
    "disposition",
    "billboard_format",
    "rationale",
]

# Study 03 baseline room footprints (m²) from coordination/park-review/study-03/maps.mjs
# Standard merchandise/show pad = 18.55 m x 16.40 m = 304.22 m²; S1 = 33.0 x 19.0 = 627.00 m².
STUDY03_AREA_M2 = {
    "S1": 627.00,
    "S2": 304.22,
    "S3": 304.22,
    "S4": 304.22,
    "S5": 304.22,
    "SD": 304.22,
    "S6": 304.22,
    "S7": 304.22,
    "S8": 304.22,
    "G1": 304.22,
    "GX": 304.22,
    "R1": 304.22,
    "R2": 304.22,
    "R3": 304.22,
    "L1": 304.22,
    "L2": 304.22,
    "L3": 304.22,
    "L4": 304.22,
    "L5": 304.22,
    "L6": 304.22,
    "SHOW": 304.22,
    "A1": 304.22,
    "A2": 304.22,
    "A3": 304.22,
    "A4": 304.22,
}

# Compact Neon Agent 2 proposed gross department footprints (m²) sized from
# actual variable-depth fixture runs, ergonomic circulation, demo/test zones,
# small-brand merges, and 10 x 1.5 m flex inserts + 2 oversize pad reserves.
NEON_AREA_M2 = {
    "S1": 340.00,   # 10 tills + 5.25 m shared Star Post dry/chill/frost wall + bypass exit
    "S2": 96.00,    # Merged dry/wet craft & print counter + Ink Parade ribbon
    "S3": 145.00,   # Wet sluice + Gloxnor bend + Arch 5 dry counter + 2 flex inserts
    "S4": 36.00,    # Compact 5-arch preview portal to L6 (zero retail stock)
    "S5": 195.00,   # Matt's garage, geology bench, Little Inventors, Model Kits & finishes
    "SD": 140.00,   # Alien fossil dig + moved Bay 14 Building Sets + 1 oversize pad reserve
    "S6": 170.00,   # Early play, Discovery Lab, Brickworks, soft floor course + parent sightline
    "S7": 215.00,   # Water lab, SipZip panel, Bubble Villa 2.1x0.7 m case, Pond Pals, 52 cast
    "S8": 155.00,   # Die-cast loop track + Playsets/Rescue wall + 1 flex insert (no ride-ons)
    "G1": 230.00,   # Robots/mecha wall + dual-height video-game kiosks + 2 flex inserts
    "GX": 120.00,   # Tabletop board game bay + demo tables directly paired with G1
    "R1": 150.00,   # Bikes/trikes 1.2 m pads + share of north ride-on test spine & fitting
    "R2": 185.00,   # Ride-in 4x4s 1.2 m pads + Motor Pool wall + Ladder Track + oversize pad
    "R3": 155.00,   # Hovercraft/kickboard 0.8 m racks + share of ride-on return lane
    "L1": 210.00,   # Devoura curtain, Mab stage, recessed audience, opt-in Split Grins gallery
    "L2": 110.00,   # Synth/drum counter + 2 isolated listening booths
    "L3": 115.00,   # Wind-up wall + marble escapement gantry linked to L2
    "L4": 225.00,   # Zero-suffering plant counters (Pour/Moonmilk/JarBar/Foodline) + allergen desk
    "L5": 185.00,   # Shared collector cases (4 bays, 43 cast, Serpent + Monster SKU proposals)
    "L6": 195.00,   # 7 rear-load collector windows + sofubi/kaiju cases + 2 flex inserts
    "SHOW": 210.00, # Mechanical band, arcade, costumed performer greeting pocket + bypass
    "A1": 240.00,   # Turning runway + merged scent/charm/fan counter + knit rail + 2 flex inserts
    "A2": 125.00,   # Split geode entry + lockworks table + puzzle wall (19 cast)
    "A3": 235.00,   # Sheltered plush reading den + Pogoform/rug pad + 39 cast + 1 flex insert
    "A4": 265.00,   # Largest live toy SKU count (33 IDs / 123 units) merged into 4 tight runs
}

# Department metadata for clean reporting
ZONE_META = {
    "S1": ("Station", "Star Post"),
    "S2": ("Station", "Print Shop"),
    "S3": ("Station", "Goo Falls"),
    "S4": ("Station", "Vinyl Arches"),
    "S5": ("Station", "Understone"),
    "SD": ("Station", "Fossil Dig"),
    "S6": ("Station", "Tumble Yard"),
    "S7": ("Station", "Agate Lagoon"),
    "S8": ("Station", "Skyway"),
    "G1": ("Station", "Relay Works"),
    "GX": ("Station", "Game Night"),
    "R1": ("Station", "Trail Cycles"),
    "R2": ("Station", "Crawler Canyon"),
    "R3": ("Station", "Skiff Works"),
    "S9": ("Station", "The Spring"),
    "RAIL": ("Site/All", "Night Circuit"),
    "L1": ("Loop", "Grin Theatre"),
    "L2": ("Loop", "Listening Room"),
    "L3": ("Loop", "Clock Garden"),
    "L4": ("Loop", "Sky Canteen"),
    "DIN": ("Loop", "Canopy Dining"),
    "L5": ("Loop", "Cast Parade"),
    "L6": ("Loop", "Vinyl Vault"),
    "SHOW": ("Loop", "The Midway"),
    "REST": ("Loop", "Sensory Retreat"),
    "A1": ("Attic", "Opal Atelier"),
    "A2": ("Attic", "Crystal Choir"),
    "A3": ("Attic", "Cloud Room"),
    "A4": ("Attic", "High Orchard"),
    "ARCHIVE": ("Off-floor", "Reference Archive (Locked)"),
    "HOLD": ("Off-floor", "Intentional Concept Hold"),
}

# Exact review & disposition of ALL 71 unassigned visual references (plus 5 holds = 76 total blank-stop rows).
UNASSIGNED_REF_MAP: dict[str, tuple[str, str, str, str, str, str]] = {
    # 3 Serpent figure studies -> Future SKU Proposal trio in L5 Cast Parade
    "esper-elfy/068-venoma.jpg": (
        "L5", "L5-SERPENT-TRIO", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (1/71): Serpent boxed action figure trio left slot beside Vez; rear art on box back; reserve in L5 collector showcase."
    ),
    "esper-elfy/069-vez.jpg": (
        "L5", "L5-SERPENT-TRIO", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (2/71): Serpent boxed action figure trio center anchor (white/gold hood contrasts dark flanking figures); rear art on box back."
    ),
    "esper-elfy/070-serpent-wrought.jpg": (
        "L5", "L5-SERPENT-TRIO", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (3/71): Serpent boxed action figure trio right slot beside Vez; twin shoulder cannons; reserve in L5 collector showcase."
    ),
    # 35 Monster figure studies -> routed by toy archetype (11 Cronen horror -> L1, 1 plush -> A3, 13 articulated -> L5, 10 kaiju/vinyl -> L6)
    "esper-elfy/081-cronen.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (4/71): Cronen horror figure study (bendable tendrils); future SKU reserved inside opt-in L1 Grin Theatre gallery."
    ),
    "esper-elfy/082-cronen.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "blister_card",
        "Reviewed unassigned ref (5/71): Cronen horror figure study (squeeze belly-jaw action); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/083-cronen.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (6/71): Cronen horror figure study (six sickles, stacked mint eyes); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/084-cronen.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "blister_card",
        "Reviewed unassigned ref (7/71): Cronen horror figure study (eye-tipped tail crawler); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/085-cronen.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (8/71): Cronen horror figure study (chained coral pincers); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/086-cronen.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "blister_card",
        "Reviewed unassigned ref (9/71): Cronen horror figure study (luminous amber eyes both sides); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/087-cronen-demon.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (10/71): Cronen Demon horror figure study (clip-on gold shoulder plates); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/088-cronen-canine.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (11/71): Cronen Canine horror figure study (hinged golden snout); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/089-cronen-canine.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (12/71): Cronen Canine horror figure study (side-window blade tail carton); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/090-cronen-aquatic.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (13/71): Cronen Aquatic horror figure study (hinged gold pincers); future SKU reserved inside opt-in L1 gallery."
    ),
    "esper-elfy/091-cronen-costume.jpg": (
        "A3", "A3-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "header_bag",
        "Reviewed unassigned ref (14/71): Cronen Costume shaggy plush study (felt nails, embroidered grille); allocated to A3 Cloud Room plush flex insert."
    ),
    "esper-elfy/093-cronen.jpg": (
        "L1", "L1-HORROR-FUT", "lit_gallery_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (15/71): Cronen five-mouth spine-action figure study; future SKU reserved inside opt-in L1 Grin Theatre gallery."
    ),
    "esper-elfy/095-demon.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (16/71): Demon articulated action figure study (twisting punch waist swivel); future SKU for L5 Cast Parade."
    ),
    "esper-elfy/099-demon-a.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (17/71): Demon A light-up shoulder-disc action figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/104-demon-insectoid.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "blister_card",
        "Reviewed unassigned ref (18/71): Demon Insectoid action figure study (clip-on wrist blades); future SKU for L5 Cast Parade."
    ),
    "esper-elfy/105-demon.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (19/71): Demon saw-arm action figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/115-marrow-reptilian-serpent.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (20/71): Marrow Reptilian Serpent gear-jaw action figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/136-umbra.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (21/71): Umbra seven-eye light-up action figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/144-vanta-sentai.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (22/71): Vanta Sentai violet-scythe action figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/155-wrought.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (23/71): Wrought four-arm rolling-eye action figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/162-vanta-a.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (24/71): Vanta A twin-sword action figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/163-wrought-sentai.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (25/71): Wrought Sentai amber-lightning blaster figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/175-lithoid-reptilian-draco.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (26/71): World sheet #175 Lithoid Reptilian Draco light-up stone figure (distinct from Critter hold #175); future SKU for L5."
    ),
    "esper-elfy/187-canine-wrought-demon.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (27/71): Canine Wrought Demon lava-drip jaw figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/196-zyraen-yokai-a.jpg": (
        "L5", "L5-MONSTER-FUT", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (28/71): Zyraen Yokai A chattering-head figure study; future SKU for L5 Cast Parade."
    ),
    "esper-elfy/215-aquatic-cronen-kaiju.jpg": (
        "L6", "L6-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "header_bag",
        "Reviewed unassigned ref (29/71): Aquatic Cronen Kaiju ice-blue bendable vinyl study; future sofubi SKU reserved in L6 Vinyl Vault flex insert."
    ),
    "esper-elfy/216-aquatic-amphibian.jpg": (
        "L6", "L6-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "header_bag",
        "Reviewed unassigned ref (30/71): Aquatic Amphibian iridescent vinyl figure study; future sofubi SKU reserved in L6 Vinyl Vault flex insert."
    ),
    "esper-elfy/219-aquatic-cryptid.jpg": (
        "L6", "L6-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "header_bag",
        "Reviewed unassigned ref (31/71): Aquatic Cryptid glow-sail clear-teal sofubi study; future SKU reserved in L6 Vinyl Vault flex insert."
    ),
    "esper-elfy/225-avian-cronen.jpg": (
        "L6", "L6-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (32/71): Avian Cronen six-beak flight-stand collector study; future SKU reserved in L6 Vinyl Vault."
    ),
    "esper-elfy/244-kaiju-aquatic.jpg": (
        "L6", "L6-FLEX-02", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "header_bag",
        "Reviewed unassigned ref (33/71): Kaiju Aquatic light-up shell sofubi study; future SKU reserved in L6 Vinyl Vault flex insert."
    ),
    "esper-elfy/245-kaiju-canine.jpeg": (
        "L6", "L6-FLEX-02", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (34/71): Kaiju Canine hinged hound-head collector kaiju study; future SKU reserved in L6 Vinyl Vault."
    ),
    "esper-elfy/246-kaiju-aquatic-lotl-canine.jpg": (
        "L6", "L6-FLEX-02", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "header_bag",
        "Reviewed unassigned ref (35/71): Kaiju Aquatic Lotl Canine flocked/bubble-dome sofubi study; future SKU reserved in L6 Vinyl Vault."
    ),
    "esper-elfy/247-kaiju-yokai-canine.jpg": (
        "L6", "L6-FLEX-02", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (36/71): Kaiju Yokai Canine brass-bell kaiju collector study; future SKU reserved in L6 Vinyl Vault."
    ),
    "esper-elfy/248-kaiju-reptilian.jpg": (
        "L6", "L6-FLEX-02", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "header_bag",
        "Reviewed unassigned ref (37/71): Kaiju Reptilian swinging-tail sofubi study; future SKU reserved in L6 Vinyl Vault."
    ),
    "esper-elfy/251-kaiju.jpg": (
        "L6", "L6-FLEX-02", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (38/71): Kaiju sequential light-up dorsal-plate deluxe figure study; future SKU reserved in L6 Vinyl Vault."
    ),
    # 2 Pose & Chamber studies
    "esper-elfy/319-lithoid-b.jpg": (
        "L5", "L5-HERO-CASES", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (39/71): Lithoid B crystal-lancer wide landscape window-carton pose study; violet floor also informs SHOW amphitheater."
    ),
    "esper-elfy/343-cronen.jpg": (
        "S3", "S3-CRONEN-BEND", "scenic_recess_chamber", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (40/71): Cronen pulsating sac recessed chamber behind S3 Goo Falls bend; keeps path dry and green glow off price labels."
    ),
    # 10 T6 World scenes
    "esper-elfy/elfy-t6-017.jpg": (
        "DIN", "DIN-LAVA-WIN", "scenic_backdrop_window", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (41/71): T6 017 Downstairs dining scenic diorama; frames lava-fall window & blue stair arch from seated eye height."
    ),
    "esper-elfy/elfy-t6-018.jpg": (
        "SHOW", "SHOW-AMPHI-SET", "scenic_stage_bowl", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (42/71): T6 018 Amphitheater scenic diorama; ochre terraced seating & violet stage lip framing Midway performances."
    ),
    "esper-elfy/elfy-t6-023.jpg": (
        "S9", "S9-TOWER-VISTA", "scenic_landmark_layer", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (43/71): T6 023 Ice cavern & lava river distant forked-tower landmark vista above the central Spring canopy."
    ),
    "esper-elfy/elfy-t6-027.jpg": (
        "G1", "G1-DEMO-KIOSKS", "playable_kiosk_bank", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (44/71): T6 027 Alien arcade hardware study; shapes dual-height crystal/radial playable demo cabinets in G1 Relay Works."
    ),
    "esper-elfy/elfy-t6-028.jpg": (
        "G1", "G1-OVERHEAD-RIG", "overhead_scenic_canopy", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (45/71): T6 028 Alien arcade overhead pipes & violet energy column canopy above G1/GX game threshold."
    ),
    "esper-elfy/elfy-t6-029.jpg": (
        "L4", "L4-SIGN-STUDY", "scenic_sign_reference", "VISUAL_MOOD_REFERENCE", "scenic_flat_layer",
        "Reviewed unassigned ref (46/71): T6 029 Cavern bar mood & alien lettering study for L4 Sky Canteen counter lighting and pictograms."
    ),
    "esper-elfy/elfy-t6-031.jpg": (
        "L4", "L4-SIGN-STUDY", "scenic_sign_reference", "VISUAL_MOOD_REFERENCE", "scenic_flat_layer",
        "Reviewed unassigned ref (47/71): T6 031 Street bars projecting alien typography & menu-sign study for L4 Sky Canteen."
    ),
    "esper-elfy/elfy-t6-033.jpg": (
        "S1", "S1-TRAY-STUDY", "merchandising_study", "VISUAL_MOOD_REFERENCE", "open_tray",
        "Reviewed unassigned ref (48/71): T6 033 Fruit stand tiered sloping-tray & open-bin merchandising grammar applied to loose collectible & snack trays."
    ),
    "esper-elfy/elfy-t6-054.jpg": (
        "R2", "R2-DESERT-STALL", "scenic_demo_alcove", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (49/71): T6 054 Desert market kneeling child-eye demo alcove beside canyon awning in R2 Crawler Canyon."
    ),
    "esper-elfy/elfy-t6-059.jpg": (
        "A4", "A4-GLASS-WALK", "scenic_floor_window", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (50/71): T6 059 Garden walkway flowering pergola, burgundy benches & floor glass sightline windows in A4 High Orchard."
    ),
    # 1 External AI visual mood study ONLY
    "esper-elfy/external-ai-night-garden.jpeg": (
        "A4", "A4-MOOD-REF", "mood_study_archive", "STUDY_ONLY", "ref_sheet_only",
        "Reviewed unassigned ref (51/71): External AI NOT MINE SOURCE — strictly STUDY_ONLY visual mood reference for A4 night plant silhouettes; never store art or stock."
    ),
    # 20 Frutiger-Liminal visual studies
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_124.jpg": (
        "S7", "S7-LAGOON-SCENIC", "scenic_backdrop_layer", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (52/71): Liminal 124 Amber Siren black-glass & rainbow current backdrop for S7 Agate Lagoon."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_126.jpg": (
        "S7", "S7-LAGOON-SCENIC", "scenic_backdrop_layer", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (53/71): Liminal 126 Big Blip giant tentacle lagoon diorama with off-path standing pocket in S7."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_137.jpg": (
        "S7", "S7-LAGOON-SCENIC", "scenic_backdrop_layer", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (54/71): Liminal 137 Jelly Palm Lagoon boardwalk & stepping-stone paving cue in S7."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_150.jpg": (
        "G1", "G1-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (55/71): Liminal 150 Sparkplug clawed robot figure proposal allocated to G1 Relay Works flex insert."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_159.jpg": (
        "S8", "S8-LOOP-TRACK", "scenic_track_canopy", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (56/71): Liminal 159 Bubble Twister converging twin-track rainbow bubble funnel canopy over S8 Skyway."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_16.jpg": (
        "A4", "A4-CANOPY-LIGHT", "overhead_scenic_canopy", "VISUAL_MOOD_REFERENCE", "scenic_flat_layer",
        "Reviewed unassigned ref (57/71): Liminal 016 Prism Cap radial mushroom-gill canopy lighting reference for A4 High Orchard."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_168.jpg": (
        "S8", "S8-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (58/71): Liminal 168 Castle Flyer toy plane & landing-pad playset proposal allocated to S8 Skyway flex insert."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_178.jpg": (
        "A1", "A1-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (59/71): Liminal 178 Skylight Grotto miniature home playset proposal allocated to A1 Opal Atelier flex insert."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_184.jpg": (
        "S7", "S7-ARCH-WALL", "scenic_wall_treatment", "VISUAL_MOOD_REFERENCE", "scenic_flat_layer",
        "Reviewed unassigned ref (60/71): Liminal 184 Tangerine Agate banded arch & amber stone wall-treatment reference for S7."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_194.jpg": (
        "S7", "S7-BUBBLE-VILLA", "scale_display_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (61/71): Liminal 194 Bubble Villa poolside dollhouse featured in 2.10x0.70 m forced-perspective S7 scale case (companion to Coral Glider)."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_197.jpg": (
        "S7", "S7-BUBBLE-VILLA", "scale_display_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (62/71): Liminal 197 Coral Glider glass-dome toy companion paired inside S7 Bubble Villa scale case."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_198.jpg": (
        "S8", "S8-LOOP-TRACK", "scenic_track_canopy", "VISUAL_MOOD_REFERENCE", "scenic_flat_layer",
        "Reviewed unassigned ref (63/71): Liminal 198 Sunset Run mirrored pearl twin-rail lighting reference for S8 Skyway loop."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_201.jpg": (
        "RAIL", "RAIL-VISTA-FRAME", "train_corridor_vista", "VISUAL_MOOD_REFERENCE", "scenic_flat_layer",
        "Reviewed unassigned ref (64/71): Liminal 201 Pocket Horizon circular portal framing reference along RAIL Night Circuit."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_214.jpg": (
        "S3", "S3-FLEX-01", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "capsule_tube",
        "Reviewed unassigned ref (65/71): Liminal 214 Prism Urchin soft-spike squeeze toy proposal allocated to S3 Goo Falls flex insert."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_215-crop.jpg": (
        "S9", "S9-TOWER-VISTA", "scenic_landmark_layer", "VISUAL_MOOD_REFERENCE", "scenic_flat_layer",
        "Reviewed unassigned ref (66/71): Liminal 215 Ember Spire vertical melt-pool & blue-landmark lighting reference for S9 central atrium."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_216-crop.jpg": (
        "S3", "S3-FLEX-02", "modular_flex_insert", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (67/71): Liminal 216 Fizz pink-gel boxed toy portrait allocated to S3 Goo Falls flex insert."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_241.jpg": (
        "A3", "A3-PLUSH-DEN", "scenic_reading_den", "SCENIC_DIORAMA", "scenic_flat_layer",
        "Reviewed unassigned ref (68/71): Liminal 241 Cloud City Sleepover warm-quilt scale diorama anchoring A3 Cloud Room reading den."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_38.jpg": (
        "L5", "L5-HERO-CASES", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (69/71): Liminal 038 Candy Reaper translucent-armor action figure study paired with Cobalt Wisp in L5 Cast Parade."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_43.jpg": (
        "RAIL", "RAIL-VISTA-FRAME", "train_corridor_vista", "VISUAL_MOOD_REFERENCE", "scenic_flat_layer",
        "Reviewed unassigned ref (70/71): Liminal 043 Bubble Bloom coral-bubble skyline panorama reference seen from RAIL Night Circuit."
    ),
    "frutiger-liminal/frutiger_aero_y2k_outdoor_void_liminal_space_66.jpg": (
        "L5", "L5-HERO-CASES", "collector_showcase_case", "FUTURE_SKU_PROPOSAL", "window_carton",
        "Reviewed unassigned ref (71/71): Liminal 066 Cobalt Wisp cyan-flame action figure study paired with Candy Reaper in L5 Cast Parade."
    ),
}

# Exact 5 intentional holds (must remain strictly out of active retail circulation).
INTENTIONAL_HOLDS = {
    ("image", "esper-elfy/logo/esper_elfy_logo.png"): (
        "ARCHIVE", "ARCHIVE-LOCKED", "locked_archive", "ARCHIVE_ONLY", "none_archived",
        "Intentional hold (1/5): Esper Elfy transparent logo with margins — strictly ARCHIVE_ONLY; prohibited from game, UI, packaging, and signage."
    ),
    ("image", "esper-elfy/logo/esper_elfy_logo_black-bg.jpg"): (
        "ARCHIVE", "ARCHIVE-LOCKED", "locked_archive", "ARCHIVE_ONLY", "none_archived",
        "Intentional hold (2/5): Esper Elfy black-background logo — strictly ARCHIVE_ONLY; prohibited from game, UI, packaging, and signage."
    ),
    ("image", "esper-elfy/logo/esper_elfy_logo_tight_crop.png"): (
        "ARCHIVE", "ARCHIVE-LOCKED", "locked_archive", "ARCHIVE_ONLY", "none_archived",
        "Intentional hold (3/5): Esper Elfy tight-crop transparent logo — strictly ARCHIVE_ONLY; prohibited from game, UI, packaging, and signage."
    ),
    ("number", "160"): (
        "HOLD", "HOLD-REF-160", "concept_hold_ledger", "HOLD_REF_160", "none_archived",
        "Intentional hold (4/5): Critter number 160 (Black horror serpent) — preserved as unplaced reference-only hold per Study 02/03 rules."
    ),
    ("number", "175"): (
        "HOLD", "HOLD-STORY-175", "concept_hold_ledger", "HOLD_STORY_175", "none_archived",
        "Intentional hold (5/5): Critter number 175 (Ruffle and Raincurl) — held out of circulation until Ruffle and Raincurl share a unified story."
    ),
}

# SipZip-inspired native anatomy replacement notes for Earth-like silhouettes (alien pass).
def alien_pass_note(name: str) -> str:
    low = name.lower()
    if "dragon" in low:
        return "Alien pass: replace Earth dragon wings/snout with native bioluminescent canopy gliders (SipZip-style expressive silhouette, non-Earth radial frills)."
    if "rabbit" in low or "bunny" in low or "hare" in low or "lop" in low:
        return "Alien pass: replace Earth rabbit/hare ears & paws with native spring-pod hopper anatomy (SipZip-style playful gesture, twin glowing feelers)."
    if "owl" in low:
        return "Alien pass: replace Earth owl beak/feathers with native wide-eyed nocturnal spore-percher (keep head-tilt appeal, invent radial crest)."
    if "fox" in low or "lynx" in low:
        return "Alien pass: replace Earth fox/lynx muzzle with native brush-tailed lurker anatomy (keep agile silhouette, invent faceted sensory mask)."
    return "Alien pass: replace familiar Earth fauna silhouette with native Esper Elfy anatomy using SipZip's expression and unusual proportions as guide."


def load_tsv(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def clean_cell(val: object) -> str:
    s = str(val).replace("\t", " ").replace("\r", " ").replace("\n", " ").strip()
    return s


def stock_fixture_spec(
    pid: str,
    prod_row: dict[str, str],
    addr_row: dict[str, str],
    chk_by_pid: dict[str, dict[str, str]],
    cast_by_pid: dict[str, dict[str, str]],
) -> dict[str, object]:
    """Return exact fixture, depth, reach, facings, reserve, refill, and billboard format for each of the 204 stock IDs."""
    stop = prod_row["current_stop"]
    zone = addr_row["stop"]
    units = int(prod_row["current_units"])
    name = prod_row["product"]

    # S1 Star Post — exact match to checkout.tsv & checkout.md
    if zone == "S1":
        c = chk_by_pid[pid]
        fix = c["fixture"]
        slot = c["slot"]
        vis = int(c["visible_units"])
        beh = int(c["behind_units"])
        res = int(c["reserve_units"])
        assert vis + beh + res == units, f"S1 unit mismatch for {pid}"
        if fix == "A upper":
            return dict(
                new_zone="S1", fixture_id=f"S1-DRY-A-{slot}", fixture_type="shared_impulse_bay_dry",
                facings=1, depth_m="0.45", reach_band_m="1.20-1.55",
                billboard_format="counter_display",
                rationale=(
                    f"Star Post shared dry bay A upper slot {slot} ({c['pitch_mm']} mm pitch, 450 mm deck); "
                    f"{vis} visible + {res} under-counter reserve ({round(100*res/units)}% reserve); front-cart-load."
                ),
            )
        if fix == "A lower":
            bf = "hanging_strip" if pid == "express-sun" else "counter_display"
            return dict(
                new_zone="S1", fixture_id=f"S1-DRY-A-{slot}", fixture_type="shared_impulse_bay_dry",
                facings=1, depth_m="0.45", reach_band_m="0.84-1.17",
                billboard_format=bf,
                rationale=(
                    f"Star Post shared dry bay A lower slot {slot} ({c['pitch_mm']} mm pitch, 450 mm deck); "
                    f"{vis} visible + {res} under-counter reserve ({round(100*res/units)}% reserve); front-cart-load."
                ),
            )
        if fix == "B upper":
            return dict(
                new_zone="S1", fixture_id=f"S1-DRY-B-{slot}", fixture_type="shared_impulse_bay_dry",
                facings=1, depth_m="0.45", reach_band_m="1.20-1.55",
                billboard_format="counter_display",
                rationale=(
                    f"Star Post shared dry bay B upper slot {slot} ({c['pitch_mm']} mm pitch, 450 mm deck); "
                    f"{vis} visible + {res} under-counter reserve ({round(100*res/units)}% reserve); front-cart-load."
                ),
            )
        if fix == "B lower":
            bf = "tin_canister" if pid == "mints" else "counter_display"
            note_extra = " Mintkind lid visible at 0.84 m for 0.95 m child/cart eye height." if pid == "mints" else ""
            return dict(
                new_zone="S1", fixture_id=f"S1-DRY-B-{slot}", fixture_type="shared_impulse_bay_dry",
                facings=1, depth_m="0.45", reach_band_m="0.84-1.17",
                billboard_format=bf,
                rationale=(
                    f"Star Post shared dry bay B lower slot {slot} ({c['pitch_mm']} mm pitch, 450 mm deck); "
                    f"{vis} visible + {res} under-counter reserve ({round(100*res/units)}% reserve); front-cart-load.{note_extra}"
                ),
            )
        if fix == "Void variants":
            return dict(
                new_zone="S1", fixture_id=f"S1-VOID-{slot}", fixture_type="recessed_variant_tray",
                facings=1, depth_m="0.15", reach_band_m="0.50-0.75",
                billboard_format="open_tray",
                rationale=(
                    f"Recessed 400x150 mm Void variant tray ({slot}) under dry slots 06-07; "
                    f"{vis} visible + {res} dry backstock reserve; front-cart-load; keeps Rings as single main facing."
                ),
            )
        if fix == "chilled drinks":
            if slot.startswith("Sunpogo"):
                return dict(
                    new_zone="S1", fixture_id="S1-CHILL-SUN", fixture_type="chilled_cooler_open",
                    facings=2, depth_m="0.70", reach_band_m="0.60-1.45",
                    billboard_format="counter_display",
                    rationale=(
                        f"Star Post chilled drinks Sunpogo section ({slot}, 208 mm centers, 2 cols x 2 decks); "
                        f"4 visible cans on cold deck + 30% walk-in cold backroom buffer; rear-load."
                    ),
                )
            deck_num = slot.split()[-1]
            reach_map = {"1": "0.55-0.80", "2": "0.80-1.05", "3": "1.05-1.30", "4": "1.30-1.55"}
            return dict(
                new_zone="S1", fixture_id=f"S1-CHILL-D{deck_num}", fixture_type="chilled_gravity_cooler",
                facings=1, depth_m="0.70", reach_band_m=reach_map[deck_num],
                billboard_format="counter_display",
                rationale=(
                    f"Star Post chilled gravity lane ({slot}, 233 mm pitch, 2 deep: 1 visible + 1 behind); "
                    f"cold reserve in west chiller alcove (30% target); rear-load."
                ),
            )
        if fix == "frozen chest":
            return dict(
                new_zone="S1", fixture_id=f"S1-FROST-{slot.upper()}", fixture_type="dedicated_frost_chest",
                facings=1, depth_m="0.70", reach_band_m="0.55-0.95",
                billboard_format="counter_display",
                rationale=(
                    f"Dedicated Star Post frozen chest ({slot} of central sample; {vis} visible + {beh} behind); "
                    f"strictly isolated from drink decks; insulated cart front-cart-load + freezer reserve."
                ),
            )

    # Helper for local reserve calculation (25-35% rule, min 1 unit when units >= 3)
    res_units = max(1, round(units * 0.30)) if units >= 3 else 0
    shelf_units = units - res_units
    res_pct = round(100 * res_units / units) if units else 0
    cast_link = cast_by_pid.get(pid)
    overlap_note = (
        f" Shares character identity with active cast `{cast_link['model']}` (zero duplicate linear width)."
        if cast_link else ""
    )

    # S2 Print Shop — merged dry/wet craft & print counter
    if zone == "S2":
        if stop == "waxworks":
            return dict(
                new_zone="S2", fixture_id="S2-STAMP-PEG", fixture_type="merged_craft_peg_wall",
                facings=2 if units >= 8 else 1, depth_m="0.45", reach_band_m="0.80-1.50",
                billboard_format="die_cut_sleeve",
                rationale=f"Merged S2 craft/print peg wall under Ink Parade ribbon; {shelf_units} on-shelf + {res_units} under-counter tote reserve ({res_pct}%); front-cart-load.",
            )
        return dict(
            new_zone="S2", fixture_id="S2-CRAFT-CTR", fixture_type="merged_craft_counter",
            facings=2, depth_m="0.60", reach_band_m="0.70-1.45",
            billboard_format="window_carton",
            rationale=f"Merged S2 dry/wet print & maker counter (eliminates duplicate entry craft stand); {shelf_units} on-shelf + {res_units} reserve ({res_pct}%); front-cart-load.",
        )

    # S3 Goo Falls — wet demo separated from Arch 5 & Gloop dry stock
    if zone == "S3":
        if stop in ("goowells", "gunkworks"):
            return dict(
                new_zone="S3", fixture_id="S3-ARCH5-DRY", fixture_type="dry_counter_alcove",
                facings=3 if units >= 10 else 1, depth_m="0.60", reach_band_m="0.75-1.45",
                billboard_format="capsule_tube" if pid == "sludge-wink" else "window_carton",
                rationale=f"S3 Arch 5 dry counter separated from wet sluice well; {shelf_units} on-shelf + {res_units} top-stock reserve ({res_pct}%); front-cart-load.",
            )
        return dict(
            new_zone="S3", fixture_id="S3-MONSTER-ISL", fixture_type="gloop_island_dry_return",
            facings=2 if units >= 4 else 1, depth_m="0.60", reach_band_m="0.65-1.40",
            billboard_format="capsule_tube" if pid == "swamp-club" else "window_carton",
            rationale=f"S3 Gloop island dry return clear of splash lip; {shelf_units} on-shelf + {res_units} under-deck reserve ({res_pct}%); front-cart-load.",
        )

    # S5 Understone
    if zone == "S5":
        if stop in ("cradle", "deepglow", "riftwick"):
            bf = "tin_canister" if stop == "cradle" else "window_carton"
            return dict(
                new_zone="S5", fixture_id="S5-GEOLOGY-BCH", fixture_type="geology_bench_bay",
                facings=1, depth_m="0.60", reach_band_m="0.70-1.45",
                billboard_format=bf,
                rationale=f"S5 Understone geology bench under rock lip; {shelf_units} on-shelf + {res_units} drawer reserve ({res_pct}%); front-cart-load.{overlap_note}",
            )
        if stop == "gearbench":
            return dict(
                new_zone="S5", fixture_id="S5-GEAR-BENCH", fixture_type="standard_carton_bay",
                facings=2 if units >= 6 else 1, depth_m="0.60", reach_band_m="0.60-1.50",
                billboard_format="window_carton",
                rationale=f"S5 Little Inventors gear bench wall; {shelf_units} on-shelf + {res_units} top-stock reserve ({res_pct}%); front-cart-load.",
            )
        return dict(
            new_zone="S5", fixture_id="S5-FINISH-WALL", fixture_type="peg_blister_wall",
            facings=2 if units >= 6 else 1, depth_m="0.45", reach_band_m="0.80-1.55",
            billboard_format="die_cut_sleeve",
            rationale=f"S5 Model finishes & paints wall beside Bay 13 Model Kits; {shelf_units} on-shelf + {res_units} alcove reserve ({res_pct}%); front-cart-load.",
        )

    # S6 Tumble Yard
    if zone == "S6":
        if stop == "softcourse":
            return dict(
                new_zone="S6", fixture_id="S6-SOFT-COURSE", fixture_type="oversize_playset_bay",
                facings=2 if units >= 5 else 1, depth_m="0.80", reach_band_m="0.00-1.10",
                billboard_format="open_tray",
                rationale=f"S6 Tumble Yard low soft-course floor bay with parent seating sightline; {shelf_units} on-pad + {res_units} alcove reserve ({res_pct}%); front-cart-load.",
            )
        return dict(
            new_zone="S6", fixture_id="S6-FIRST-PLAY", fixture_type="low_toddler_bay",
            facings=1, depth_m="0.60", reach_band_m="0.45-1.25",
            billboard_format="open_tray" if "plush" in pid else "window_carton",
            rationale=f"S6 First Play child-height bay (max 1.25 m reach); {shelf_units} on-shelf + {res_units} under-deck reserve ({res_pct}%); front-cart-load.",
        )

    # S7 Agate Lagoon
    if zone == "S7":
        if stop == "sipzip":
            return dict(
                new_zone="S7", fixture_id="S7-SIPZIP-BAY", fixture_type="standard_carton_bay",
                facings=1, depth_m="0.60", reach_band_m="0.70-1.50",
                billboard_format="window_carton",
                rationale=f"S7 SipZip reusable-bottle wall beside motion panel (drinks stay at S1); {shelf_units} on-shelf + {res_units} top-stock reserve ({res_pct}%); front-cart-load.",
            )
        if stop == "pondpals":
            return dict(
                new_zone="S7", fixture_id="S7-POND-PALS", fixture_type="peg_blister_wall",
                facings=1, depth_m="0.45", reach_band_m="0.75-1.45",
                billboard_format="blister_card",
                rationale=f"S7 Pond Pals dock return wall; {shelf_units} on-peg + {res_units} alcove reserve ({res_pct}%); front-cart-load.{overlap_note}",
            )
        return dict(
            new_zone="S7", fixture_id="S7-BOAT-DOCK", fixture_type="standard_carton_bay",
            facings=1, depth_m="0.60", reach_band_m="0.60-1.50",
            billboard_format="blister_card" if pid == "tide-stencil" else "window_carton",
            rationale=f"S7 Blueberry Current water-toy bay above dry canal race; {shelf_units} on-shelf + {res_units} reserve ({res_pct}%); front-cart-load.",
        )

    # G1 Relay Works
    if zone == "G1":
        return dict(
            new_zone="G1", fixture_id="G1-POCKET-WALL", fixture_type="peg_blister_wall",
            facings=2 if units >= 6 else 1, depth_m="0.45", reach_band_m="0.75-1.55",
            billboard_format="die_cut_sleeve" if stop == "pocketduo" else "blister_card",
            rationale=f"G1 Relay Works handheld/power peg wall beside playable demo kiosks (moved from L2); {shelf_units} on-shelf + {res_units} reserve ({res_pct}%); front-cart-load.",
        )

    # R1 / R2 / R3 Ride-On Spine (separated by movement mode, distinct from S8 die-cast)
    if zone == "R1":
        return dict(
            new_zone="R1", fixture_id="R1-CYCLE-PAD", fixture_type="ride_on_floor_pad",
            facings=2 if units >= 6 else 1, depth_m="1.20", reach_band_m="0.00-1.20",
            billboard_format="low_poly_volume",
            rationale=f"R1 Trail Cycles 1.20 m floor pad beside fitting zone & shared return test lane (separated from S8 die-cast); {shelf_units} floor + {res_units} rear cage reserve ({res_pct}%); front-cart-load.",
        )
    if zone == "R2":
        return dict(
            new_zone="R2", fixture_id="R2-CRAWLER-PAD", fixture_type="ride_on_floor_pad",
            facings=1, depth_m="1.20", reach_band_m="0.00-1.20",
            billboard_format="low_poly_volume",
            rationale=f"R2 Crawler Canyon 1.20 m ride-in 4x4 pad beside Ladder Track (separated from S8 die-cast); {shelf_units} floor + {res_units} rear cage reserve ({res_pct}%); front-cart-load.",
        )
    if zone == "R3":
        return dict(
            new_zone="R3", fixture_id="R3-SKIFF-RACK", fixture_type="oversize_playset_bay",
            facings=2 if units >= 5 else 1, depth_m="0.80", reach_band_m="0.45-1.45",
            billboard_format="low_poly_volume",
            rationale=f"R3 Skiff Works 0.80 m hovercraft/kickboard rack on north ride-on spine (separated from S8 die-cast); {shelf_units} on-rack + {res_units} reserve ({res_pct}%); front-cart-load.",
        )

    # L1 Grin Theatre (behind opt-in curtain)
    if zone == "L1":
        if stop == "grins":
            return dict(
                new_zone="L1", fixture_id="L1-GRINS-GALLERY", fixture_type="lit_gallery_case",
                facings=1, depth_m="0.45", reach_band_m="0.75-1.55",
                billboard_format="blister_card",
                rationale=f"L1 Split Grins lit side gallery behind opt-in curtain (no horror faces on P4/vinyl windows); {shelf_units} on-peg + {res_units} backstage reserve ({res_pct}%); rear-load.{overlap_note}",
            )
        bf = "capsule_tube" if "mystery" in pid else ("header_bag" if "pouch" in pid else "blister_card")
        return dict(
            new_zone="L1", fixture_id="L1-CURIO-CTR", fixture_type="peg_blister_wall",
            facings=2 if units >= 6 else 1, depth_m="0.45", reach_band_m="0.75-1.50",
            billboard_format=bf,
            rationale=f"L1 Cabinet 13 curio counter inside steadily lit gallery; {shelf_units} on-peg + {res_units} backstage reserve ({res_pct}%); front-cart-load.",
        )

    # L2 Listening Room
    if zone == "L2":
        if pid in ("crown-chimes", "ribbon-vase"):
            return dict(
                new_zone="L2", fixture_id="L2-CHIME-WALL", fixture_type="peg_blister_wall",
                facings=2 if units >= 5 else 1, depth_m="0.45", reach_band_m="0.80-1.50",
                billboard_format="window_carton",
                rationale=f"L2 Listening Room chime/instrument wall beside isolated booths; {shelf_units} on-shelf + {res_units} drawer reserve ({res_pct}%); front-cart-load.",
            )
        return dict(
            new_zone="L2", fixture_id="L2-SYNTH-BENCH", fixture_type="standard_carton_bay",
            facings=1, depth_m="0.60", reach_band_m="0.75-1.40",
            billboard_format="window_carton",
            rationale=f"L2 Listening Room synth/drum demo bench (sound localized to player); {shelf_units} on-shelf + {res_units} reserve ({res_pct}%); front-cart-load.",
        )

    # L4 Sky Canteen (100% zero-suffering plant & cultivated food)
    if zone == "L4":
        if stop == "pour":
            return dict(
                new_zone="L4", fixture_id="L4-POUR-BAR", fixture_type="chilled_service_counter",
                facings=1, depth_m="0.70", reach_band_m="0.85-1.20",
                billboard_format="counter_display",
                rationale=f"L4 Daily Pour zero-suffering plant coffee/melt counter (allergen-labeled); {units} active counter units + kitchen backstock (30% buffer); rear-load.",
            )
        if stop == "moonmilk":
            return dict(
                new_zone="L4", fixture_id="L4-MOON-SHAKE", fixture_type="chilled_service_counter",
                facings=2 if units >= 8 else 1, depth_m="0.70", reach_band_m="0.85-1.20",
                billboard_format="counter_display",
                rationale=f"L4 Moonmilk chilled plant shake/slush counter (zero-suffering, allergen-labeled); {shelf_units} active + {res_units} cold-kitchen reserve ({res_pct}%); rear-load.",
            )
        if stop == "jarbar":
            return dict(
                new_zone="L4", fixture_id="L4-JAR-BAR", fixture_type="dry_pantry_shelf",
                facings=2, depth_m="0.45", reach_band_m="0.75-1.50",
                billboard_format="tin_canister",
                rationale=f"L4 Six Spoons plant preserves dry shelf clear of restroom entry; {shelf_units} on-shelf + {res_units} pantry reserve ({res_pct}%); front-cart-load.",
            )
        return dict(
            new_zone="L4", fixture_id="L4-FOOD-LINE", fixture_type="heated_chilled_pickup_counter",
            facings=1, depth_m="0.70", reach_band_m="0.85-1.20",
            billboard_format="counter_display",
            rationale=f"L4 Sprout Riot zero-suffering plant meal pickup counter separated from order line; {shelf_units} hot/cold pass + {res_units} kitchen prep reserve ({res_pct}%); rear-load.",
        )

    # A1 Opal Atelier — merged beauty/scent/charm counter + knit rail
    if zone == "A1":
        if stop in ("scentbar", "atomizers", "charmbar", "windveil"):
            bf = (
                "tin_canister" if stop in ("scentbar", "atomizers")
                else ("hanging_strip" if "charm" in pid or "cuffs" in pid or "bracelet" in pid else "die_cut_sleeve")
            )
            return dict(
                new_zone="A1", fixture_id="A1-SCENT-CHARM", fixture_type="merged_vanity_charm_bar",
                facings=2 if units >= 6 else 1, depth_m="0.45", reach_band_m="0.75-1.50",
                billboard_format=bf,
                rationale=f"A1 merged scent/atomizer/charm/fan vanity bar (consolidates 4 micro-stops off the runway); {shelf_units} on-bar + {res_units} drawer reserve ({res_pct}%); front-cart-load.",
            )
        return dict(
            new_zone="A1", fixture_id="A1-KNIT-RAIL", fixture_type="apparel_hanging_rail",
            facings=1, depth_m="0.60", reach_band_m="0.80-1.55",
            billboard_format="die_cut_sleeve",
            rationale=f"A1 Dress Circle knitwear & couture rail (expedition pack moved to A4); {shelf_units} hung + {res_units} drawer reserve ({res_pct}%); front-cart-load.",
        )

    # A2 Crystal Choir
    if zone == "A2":
        if stop == "lockworks":
            return dict(
                new_zone="A2", fixture_id="A2-LOCK-TABLE", fixture_type="interactive_lock_table",
                facings=1, depth_m="0.60", reach_band_m="0.65-1.45",
                billboard_format="window_carton",
                rationale=f"A2 Crystal Choir lockworks table & boxed shelf behind split-geode portal; {units} units on-table + 30% under-table alcove buffer; front-cart-load.",
            )
        return dict(
            new_zone="A2", fixture_id="A2-PUZZLE-WALL", fixture_type="peg_blister_wall",
            facings=1, depth_m="0.45", reach_band_m="0.75-1.50",
            billboard_format="die_cut_sleeve",
            rationale=f"A2 Crystal Choir shared puzzle wall; {shelf_units} on-shelf + {res_units} alcove reserve ({res_pct}%); front-cart-load.",
        )

    # A3 Cloud Room
    if zone == "A3":
        if pid in ("pogoform-play-furniture", "root-rising-grove"):
            return dict(
                new_zone="A3", fixture_id="A3-FORT-PAD", fixture_type="oversize_playset_bay",
                facings=1, depth_m="0.80", reach_band_m="0.00-1.20",
                billboard_format="low_poly_volume",
                rationale=f"A3 Cloud Room 0.80 m oversize play-furniture/rug pad beside reading den; {shelf_units} on-pad + {res_units} rear alcove reserve ({res_pct}%); front-cart-load.",
            )
        bf = "header_bag" if "pouch" in pid or "wrap" in pid else "window_carton"
        return dict(
            new_zone="A3", fixture_id="A3-PLUSH-DEN", fixture_type="standard_carton_bay",
            facings=1, depth_m="0.60", reach_band_m="0.45-1.50",
            billboard_format=bf,
            rationale=f"A3 Cloud Room soft plush & night-light bay framing sheltered reading den; {shelf_units} on-shelf + {res_units} reserve ({res_pct}%); front-cart-load.",
        )

    # A4 High Orchard — consolidates 10 Attic garden/camp micro-stops into 4 tight runs
    if zone == "A4":
        if pid in (
            "arrowhead-ranch-trail-shelter", "zipzap-camp-goods-foldout",
            "hanson-field-cart", "elk-and-bear-garden-kit", "abes-habitat-tiles",
        ):
            return dict(
                new_zone="A4", fixture_id="A4-CAMP-PAD", fixture_type="oversize_playset_bay",
                facings=2 if units >= 6 else 1, depth_m="0.80", reach_band_m="0.45-1.40",
                billboard_format="window_carton",
                rationale=f"A4 High Orchard 0.80 m bulky camp-shelter/cart/tile bay; {shelf_units} on-deck + {res_units} alcove reserve ({res_pct}%); front-cart-load.",
            )
        if stop == "lampstudio":
            return dict(
                new_zone="A4", fixture_id="A4-LAMP-ALCOVE", fixture_type="standard_carton_bay",
                facings=1, depth_m="0.60", reach_band_m="0.75-1.50",
                billboard_format="window_carton",
                rationale=f"A4 Lamp Studio east-glass seed-lantern shelf; {units} on-shelf + 30% under-bench buffer; front-cart-load.",
            )
        if stop in ("trailmap", "updraft", "knitrail", "fieldclub"):
            bf = (
                "hanging_strip" if "beacon" in pid
                else ("die_cut_sleeve" if "guide" in pid else ("tin_canister" if "lamp" in pid or "flask" in pid else "window_carton"))
            )
            return dict(
                new_zone="A4", fixture_id="A4-TRAIL-WALL", fixture_type="merged_trail_gear_wall",
                facings=2 if units >= 6 else 1, depth_m="0.60", reach_band_m="0.55-1.55",
                billboard_format=bf,
                rationale=f"A4 merged expedition/trail/flight gear wall (consolidates trailmap, updraft, fieldclub & Packier); {shelf_units} on-shelf + {res_units} reserve ({res_pct}%); front-cart-load.",
            )
        bf = "tin_canister" if "ripple" in pid else "window_carton"
        return dict(
            new_zone="A4", fixture_id="A4-GARDEN-BENCH", fixture_type="merged_specimen_garden_bay",
            facings=2 if units >= 6 else 1, depth_m="0.60", reach_band_m="0.55-1.50",
            billboard_format=bf,
            rationale=f"A4 merged Stillgrove/Sproutlab/Gardenbench specimen & grow bay; {shelf_units} on-shelf + {res_units} under-bench reserve ({res_pct}%); front-cart-load.",
        )

    raise ValueError(f"Unhandled stock zone {zone} for {pid} ({name})")


def cast_fixture_spec(
    key: str,
    cat_row: dict[str, str],
    addr_row: dict[str, str],
    cast_row: dict[str, str],
) -> dict[str, object]:
    """Return placement spec for each of the 454 cast rows (423 active + 31 holds/parts)."""
    zone = addr_row["stop"]
    status = cast_row["status"]
    pid = cast_row["product_id"]
    access = cast_row["access"]
    target_bay = cast_row["target_bay"]

    # Non-active cast (16 reserve + 9 part + 6 held part = 31)
    if status != "active":
        if status == "reserve":
            disp = "HOLD_CAST_RESERVE"
            fix_id = f"{zone}-RSV-HOLD"
            fix_type = "backstage_cast_reserve"
            rat = f"Cast reserve model ({cat_row['state']}); held off active sales rack for future seasonal rotation in {zone}."
        elif status == "held part":
            disp = "HOLD_CAST_PART"
            fix_id = f"{zone}-PART-HOLD"
            fix_type = "backstage_part_hold"
            rat = f"Held cast sub-part of `{cast_row['parent']}`; strictly off sale per cast.md."
        else:
            disp = "ATTACHED_CAST_PART"
            fix_id = f"{zone}-PART-PARENT"
            fix_type = "parent_model_component"
            rat = f"Attached sub-part belonging to parent `{cast_row['parent']}` (zero separate rack facing)."
        return dict(
            new_zone=zone, fixture_id=fix_id, fixture_type=fix_type,
            facings=0, depth_m="0.00", reach_band_m="staff_only",
            role="hold", disposition=disp, billboard_format="square_portrait_1x1",
            rationale=rat,
        )

    # Active cast (423 total)
    conceal_note = " Access=conceal: keep behind flap/curtain until visitor opts in." if access == "conceal" else ""
    if pid not in ("", "-"):
        # Exact 13 cast entries linked to a sellable stock product_id!
        stock_fix_map = {
            "L1": ("L1-GRINS-GALLERY", "lit_gallery_case", "0.45", "0.75-1.55"),
            "S5": ("S5-GEOLOGY-BCH", "geology_bench_bay", "0.60", "0.70-1.45"),
            "S7": ("S7-POND-PALS", "peg_blister_wall", "0.45", "0.75-1.45"),
        }
        fix_id, fix_type, dm, rb = stock_fix_map[zone]
        return dict(
            new_zone=zone, fixture_id=fix_id, fixture_type=fix_type,
            facings=0, depth_m=dm, reach_band_m=rb,
            role="cast_stock_overlap", disposition="LINKED_TO_STOCK_SKU",
            billboard_format="square_portrait_1x1",
            rationale=(
                f"Active Save Sparky cast overlapping sellable stock ID `{pid}` (bay {target_bay}); "
                f"shares stock fixture slot (0 extra linear width; Study 03 rack {addr_row['rack']}).{conceal_note}"
            ),
        )

    # Stand-alone active cast (410 entries)
    zone_cast_fixtures = {
        "S2": ("S2-CAST-WALL", "merged_craft_peg_wall", "0.45", "0.85-1.55"),
        "S3": ("S3-CAST-WALL", "pipe_rib_cast_wall", "0.45", "0.85-1.55"),
        "S5": ("S5-CAST-NICHE", "rock_shelf_cast_gallery", "0.45", "0.80-1.55"),
        "S6": ("S6-BRICK-BAY", "low_toddler_bay", "0.60", "0.55-1.35"),
        "S7": ("S7-CAST-REEF", "rotating_reef_cast_wall", "0.45", "0.80-1.55"),
        "S8": ("S8-DIECAST-WALL", "peg_blister_wall", "0.45", "0.80-1.55"),
        "G1": ("G1-MECHA-WALL", "stepped_mecha_cast_wall", "0.60", "0.75-1.55"),
        "GX": ("GX-BOARD-WALL", "tabletop_game_bay", "0.60", "0.75-1.55"),
        "R2": ("R2-MOTOR-WALL", "standard_carton_bay", "0.60", "0.75-1.55"),
        "L1": ("L1-GRINS-GALLERY", "lit_gallery_case", "0.45", "0.75-1.55"),
        "L3": ("L3-WINDUP-WALL", "kinetic_blister_wall", "0.45", "0.75-1.55"),
        "L5": ("L5-HERO-CASES", "collector_showcase_case", "0.50", "0.70-1.55"),
        "L6": ("L6-EDITION-WIN", "collector_edition_window", "0.50", "0.70-1.55"),
        "A1": ("A1-DOLL-RUNWAY", "runway_showcase_bay", "0.60", "0.70-1.55"),
        "A2": ("A2-PUZZLE-WALL", "peg_blister_wall", "0.45", "0.75-1.55"),
        "A3": ("A3-PLUSH-DEN", "standard_carton_bay", "0.60", "0.55-1.50"),
        "A4": ("A4-CAST-CANOPY", "canopy_specimen_wall", "0.45", "0.75-1.55"),
    }
    fix_id, fix_type, dm, rb = zone_cast_fixtures[zone]
    return dict(
        new_zone=zone, fixture_id=fix_id, fixture_type=fix_type,
        facings=1, depth_m=dm, reach_band_m=rb,
        role="cast", disposition="ACTIVE_CAST_DISPLAY",
        billboard_format="square_portrait_1x1",
        rationale=(
            f"Active Save Sparky cast (target bay {target_bay}; Study 03 rack {addr_row['rack']}); "
            f"1:1 square portrait/figure mount, non-SKU display until promoted.{conceal_note}"
        ),
    )


def main() -> None:
    cat_rows = load_tsv(PARK_DIR / "revision" / "catalog.tsv")
    addr_rows = load_tsv(PARK_DIR / "blockout" / "addresses.tsv")
    prod_rows = load_tsv(PARK_DIR / "products.tsv")
    bay_rows = load_tsv(PARK_DIR / "bays.tsv")
    set_rows = load_tsv(PARK_DIR / "sets.tsv")
    cast_rows = load_tsv(PARK_DIR / "cast.tsv")
    chk_rows = load_tsv(PARK_DIR / "checkout.tsv")
    inv_rows = load_tsv(REPO_ROOT / "coordination" / "vendor" / "stock" / "inventory.tsv")

    # Baseline input assertions
    assert len(cat_rows) == 3629, f"Expected 3629 catalog rows, got {len(cat_rows)}"
    assert len(addr_rows) == 3629, f"Expected 3629 address rows, got {len(addr_rows)}"
    assert len(prod_rows) == 204, f"Expected 204 products, got {len(prod_rows)}"
    assert len(inv_rows) == 204, f"Expected 204 inventory rows, got {len(inv_rows)}"
    assert len(bay_rows) == 47, f"Expected 47 bays, got {len(bay_rows)}"
    assert len(set_rows) == 151, f"Expected 151 scenes, got {len(set_rows)}"
    assert len(cast_rows) == 454, f"Expected 454 cast rows, got {len(cast_rows)}"

    addr_by_pk = {(r["source"], r["key"]): r for r in addr_rows}
    prod_by_id = {r["product_id"]: r for r in prod_rows}
    inv_by_id = {r["id"]: r for r in inv_rows}
    bay_by_id = {r["bay_id"]: r for r in bay_rows}
    set_by_id = {r["set_id"]: r for r in set_rows}
    cast_by_model = {r["model"]: r for r in cast_rows}
    cast_by_pid = {r["product_id"]: r for r in cast_rows if r["product_id"] not in ("", "-")}
    chk_by_pid = {r["product_id"]: r for r in chk_rows if r["product_id"]}
    chk_by_slot = {r["slot"]: r for r in chk_rows if not r["product_id"]}

    # Cross-check products.tsv vs vendor inventory.tsv unit-for-unit
    assert set(prod_by_id.keys()) == set(inv_by_id.keys()), "Stock ID set mismatch!"
    for pid, pr in prod_by_id.items():
        assert int(pr["current_units"]) == int(inv_by_id[pid]["capacity"]), f"Unit mismatch for {pid}"
    assert sum(int(r["current_units"]) for r in prod_rows) == 690, "Stock total units != 690"
    assert len(cast_by_pid) == 13, f"Expected 13 stock-cast overlaps, got {len(cast_by_pid)}"

    # Build all 3,629 output rows
    out_rows: list[dict[str, str]] = []
    reviewed_unassigned_keys: set[str] = set()
    preserved_hold_pks: set[tuple[str, str]] = set()

    for cat in cat_rows:
        src = cat["source"]
        key = cat["key"]
        name = cat["name"]
        state = cat["state"]
        detail = cat["detail"]
        addr = addr_by_pk[(src, key)]
        old_stop = addr["stop"]
        review = addr["review"]

        # 1. Exact 5 Intentional Holds
        if (src, key) in INTENTIONAL_HOLDS:
            nz, fid, ftype, disp, bf, rat = INTENTIONAL_HOLDS[(src, key)]
            preserved_hold_pks.add((src, key))
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=fid, fixture_type=ftype, facings=0, depth_m="0.00",
                reach_band_m="off_floor", capacity_units=0, role="hold",
                disposition=disp, billboard_format=bf, rationale=rat,
            )

        # 2. 71 Unassigned Visual References (old_stop == '-')
        elif old_stop == "-":
            assert src == "image" and key in UNASSIGNED_REF_MAP, f"Unmapped unassigned row: {src}/{key}"
            nz, fid, ftype, disp, bf, rat = UNASSIGNED_REF_MAP[key]
            reviewed_unassigned_keys.add(key)
            role_val = "study_only" if disp == "STUDY_ONLY" else ("future_sku" if disp == "FUTURE_SKU_PROPOSAL" else "scenic_reference")
            dm = "0.60" if disp == "FUTURE_SKU_PROPOSAL" else "0.00"
            rb = "0.60-1.55" if disp == "FUTURE_SKU_PROPOSAL" else "scenic_or_ref"
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=fid, fixture_type=ftype, facings=0, depth_m=dm,
                reach_band_m=rb, capacity_units=0, role=role_val,
                disposition=disp, billboard_format=bf, rationale=rat,
            )

        # 3. 204 Sellable Stock IDs (exact 690 units!)
        elif src == "stock":
            p = prod_by_id[key]
            units = int(p["current_units"])
            spec = stock_fixture_spec(key, p, addr, chk_by_pid, cast_by_pid)
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop,
                new_zone=spec["new_zone"], fixture_id=spec["fixture_id"],
                fixture_type=spec["fixture_type"], facings=spec["facings"],
                depth_m=spec["depth_m"], reach_band_m=spec["reach_band_m"],
                capacity_units=units, role="stock",
                disposition="ACTIVE_STOCK_SKU", billboard_format=spec["billboard_format"],
                rationale=spec["rationale"],
            )

        # 4. 454 Cast Records (423 active + 31 reserve/part/held)
        elif src == "cast":
            c = cast_by_model[key]
            spec = cast_fixture_spec(key, cat, addr, c)
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop,
                new_zone=spec["new_zone"], fixture_id=spec["fixture_id"],
                fixture_type=spec["fixture_type"], facings=spec["facings"],
                depth_m=spec["depth_m"], reach_band_m=spec["reach_band_m"],
                capacity_units=0, role=spec["role"],
                disposition=spec["disposition"], billboard_format=spec["billboard_format"],
                rationale=spec["rationale"],
            )

        # 5. 47 Fixture Families (bays.tsv)
        elif src == "bay":
            b = bay_by_id[key]
            # Explicit Neon refinement: transfer Bay 14 Building Sets from S5 to SD Fossil Dig
            # so Fossil Dig owns construction sets per the design brief (resolves SD empty-room bug).
            nz = "SD" if key == "14" else old_stop
            if nz in ("S8", "L3", "L5", "L6", "A2"):
                dm, ftype = ("0.45", "peg_or_showcase_family")
            elif nz in ("SD", "S6"):
                dm, ftype = ("0.80", "oversize_build_family")
            elif nz == "R2":
                dm, ftype = ("1.20", "ride_on_family")
            else:
                dm, ftype = ("0.60", "standard_carton_family")
            move_note = (
                " Moved from S5 to SD Fossil Dig so construction sets anchor Fossil Dig alongside alien giants (escalated boundary check)."
                if key == "14" else ""
            )
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=f"{nz}-BAY-{key}", fixture_type=ftype, facings=0,
                depth_m=dm, reach_band_m="0.45-1.55", capacity_units=0, role="family",
                disposition="FIXTURE_FAMILY_ANCHOR", billboard_format="window_carton",
                rationale=f"Fixture family bay {key} ({b['title']}, Study 01 home {b['proposed_family_home']}); governs modular shelving in {nz}.{move_note}",
            )

        # 6. 151 Scenes (sets.tsv)
        elif src == "scene":
            s = set_by_id[key]
            dec = s["decision"]
            nz = old_stop
            if review == "hold" or dec == "retire":
                disp = "RETIRED_SCENE"
                role_val = "hold"
                bf = "none_archived"
                rat = f"Retired scene ({s['kind']}): {s['fit']}."
            elif review == "alien pass":
                disp = "ALIEN_PASS_REDESIGN"
                role_val = "alien_pass"
                bf = "low_poly_volume"
                rat = f"Active scenic island ({s['fit']}). {alien_pass_note(name)}"
            else:
                disp = f"SCENE_{dec.upper()}"
                role_val = "scene"
                bf = "low_poly_volume"
                rat = f"Park set piece ({s['kind']}, decision={dec}): {s['fit']}."
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=f"{nz}-SET-{key}", fixture_type=f"scene_{s['kind']}",
                facings=0, depth_m="0.00", reach_band_m="scenic_set",
                capacity_units=0, role=role_val, disposition=disp,
                billboard_format=bf, rationale=rat,
            )

        # 7. 6 Star Post Sample Slots (unfilled dry impulse briefs)
        elif src == "sample":
            c = chk_by_slot[key]
            bay_letter = "A" if c["fixture"].startswith("A") else "B"
            rb = "1.20-1.55" if "upper" in c["fixture"] else "0.84-1.17"
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone="S1",
                fixture_id=f"S1-DRY-{bay_letter}-{key}", fixture_type="shared_impulse_bay_dry",
                facings=1, depth_m="0.45", reach_band_m=rb, capacity_units=0,
                role="sample", disposition="SAMPLE_SLOT_RESERVED",
                billboard_format="counter_display",
                rationale=(
                    f"Star Post unfilled sample brief slot {key} ({c['fixture']}, {c['pitch_mm']} mm pitch, "
                    f"max 145x260x120 mm pack); 0 live units; ready for rotating micro-maker intake."
                ),
            )

        # 8. 2 Open Shelf Sketches (Night Jelly, Pocket Weather)
        elif src == "sketch":
            fid = "S3-FLEX-01" if key == "weather-bag" else "S3-FLEX-02"
            bf = "header_bag" if key == "weather-bag" else "window_carton"
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone="S3",
                fixture_id=fid, fixture_type="modular_flex_insert", facings=0,
                depth_m="0.60", reach_band_m="0.75-1.50", capacity_units=0,
                role="sketch", disposition="FUTURE_SKU_PROPOSAL", billboard_format=bf,
                rationale=f"Optional shelf sketch ({detail}); allocated to S3 Goo Falls 1.5 m flex insert (no new SKU created yet).",
            )

        # 9. 6 Batch-01 Intake Art Studies
        elif src == "batch":
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=old_stop,
                fixture_id=f"{old_stop}-BATCH-REF", fixture_type="intake_concept_study",
                facings=0, depth_m="0.00", reach_band_m="scenic_or_ref",
                capacity_units=0, role="batch", disposition="INTAKE_ART_STUDY",
                billboard_format="scenic_flat_layer",
                rationale=f"Batch-01 visual concept study for {old_stop} ({detail}); held in incoming art pipeline, not live stock.",
            )

        # 10. Licensed Research (`replace IP`: 237 research + 208 atlas = 445 rows)
        elif review == "replace IP":
            nz = old_stop
            job_hint = detail if detail else f"retail category reference in {nz}"
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=f"{nz}-IP-REF", fixture_type="research_only_reference",
                facings=0, depth_m="0.00", reach_band_m="off_floor",
                capacity_units=0, role="replace_ip",
                disposition="RESEARCH_ONLY_DO_NOT_STOCK", billboard_format="ref_sheet_only",
                rationale=(
                    f"Licensed IP research ({src}, {state}): records retail job ({job_hint}) only. "
                    f"Strictly DO NOT STOCK or promote source photo; shelf space reserved for original Esper Elfy brands."
                ),
            )

        # 11. Earth-like Silhouettes (`alien pass`: 71 non-scene + 1 scene already handled above = 72 total)
        elif review == "alien pass":
            nz = old_stop
            bf = "header_bag" if src == "image" else "ref_sheet_only"
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=f"{nz}-ALIEN-PASS", fixture_type="redesign_review_queue",
                facings=0, depth_m="0.00", reach_band_m="off_floor",
                capacity_units=0, role="alien_pass",
                disposition="ALIEN_PASS_REDESIGN", billboard_format=bf,
                rationale=f"Flagged Earth-like silhouette ({src}, {state}). {alien_pass_note(name)}",
            )

        # 12. 30 Esper Elfy Customer Candidates (`guest study`)
        elif review == "guest study":
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone="SHOW",
                fixture_id="SHOW-CROWD-PATH", fixture_type="roaming_guest_corridor",
                facings=0, depth_m="0.00", reach_band_m="corridor_clearance",
                capacity_units=0, role="guest_study",
                disposition="ROAMING_NPC_CANDIDATE", billboard_format="roaming_cutout",
                rationale=f"Esper Elfy clothed shopper candidate ({detail}); roams Midway/S1/L4/S9 corridors with wing/tail clearance around carts.",
            )

        # 13. Remaining Image Holds (12 redesign holds + 2 legacy fixtures)
        elif src == "image" and review == "hold":
            nz = old_stop
            if state == "redesign hold":
                disp = "HOLD_REDESIGN_ALIEN_PASS"
                rat = f"Image on redesign hold ({detail}). {alien_pass_note(name)}"
            else:
                disp = "HOLD_LEGACY_FIXTURE"
                rat = f"Legacy fixture study ({detail}); retained for scale/silhouette archive only, not active stock."
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=f"{nz}-IMG-HOLD", fixture_type="redesign_hold_archive",
                facings=0, depth_m="0.00", reach_band_m="off_floor",
                capacity_units=0, role="hold", disposition=disp,
                billboard_format="ref_sheet_only", rationale=rat,
            )

        # 14. Remaining Active Images (61 critters, 47 active sofubi, 19 panoramas, 19 fixtures, 7 liminal, 4 sludge, 2 elves)
        elif src == "image":
            nz = old_stop
            prefix = key.split("/")[0]
            if prefix == "park":
                disp, fid, ftype, bf = "SCENIC_PANORAMA_REF", "RAIL-PANORAMA", "train_corridor_vista", "scenic_flat_layer"
                rat = f"Park panorama study ({detail}); guides hover-train & mountain reveal sightlines."
            elif prefix == "sofubi":
                disp, fid, ftype, bf = "FUTURE_SKU_PROPOSAL", f"{nz}-SOFUBI-SHELF", "collector_showcase_case", "header_bag"
                rat = f"Original sofubi figure study ({detail}); queued for L6 Vinyl Vault shared collector showcase & flex inserts."
            elif prefix == "critters":
                disp, fid, ftype, bf = "FUTURE_SKU_PROPOSAL", f"{nz}-CRITTER-REF", "creature_concept_slot", "capsule_tube"
                rat = f"Original Critter concept study ({detail}); candidate for {nz} shelf rotation or scenic cameo."
            elif prefix == "frutiger-liminal":
                disp, fid, ftype, bf = "SCENIC_DIORAMA", f"{nz}-LIMINAL-SET", "scenic_backdrop_layer", "scenic_flat_layer"
                rat = f"Frutiger-Liminal shelf/garden proposal ({detail}); informs {nz} biome & display mood."
            elif prefix == "sludge":
                disp, fid, ftype, bf = "SCENIC_DIORAMA", "S3-SLUICE-DEMO", "wet_sluice_set", "scenic_flat_layer"
                rat = f"Goo Falls sluice benchmark study ({detail}); anchors wet pipe-rib & Gloxnor overhead channel."
            elif prefix == "elves":
                disp, fid, ftype, bf = "SCENIC_DIORAMA", f"{nz}-CHARACTER-REF", "character_lore_study", "roaming_cutout"
                rat = f"Esper Elfy world character study ({detail}); guides scale and native world tone."
            else:
                disp, fid, ftype, bf = "FIXTURE_DESIGN_STUDY", f"{nz}-FIXTURE-REF", "fixture_concept_study", "low_poly_volume"
                rat = f"Earlier store fixture study ({detail}); retained as spatial & proportion benchmark for {nz}."
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=fid, fixture_type=ftype, facings=0, depth_m="0.00",
                reach_band_m="scenic_or_ref", capacity_units=0, role=review,
                disposition=disp, billboard_format=bf, rationale=rat,
            )

        # 15. Remaining Atlas Sightings (non-replace-IP, non-alien-pass)
        elif src == "atlas":
            nz = old_stop
            is_front = "front " in detail.lower()
            disp = "ATLAS_FRONT_STUDY" if is_front else "ATLAS_RESEARCH_REF"
            rat = (
                f"Shelf atlas front-package study ({state}, {detail}); informs #44 transparent billboard proportions (research only, private photos excluded)."
                if is_front
                else f"Shelf atlas sighting ({state}, {detail}); filing reference for {nz} assortment grammar (research only, private photos excluded)."
            )
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=f"{nz}-ATLAS-REF", fixture_type="research_only_reference",
                facings=0, depth_m="0.00", reach_band_m="off_floor",
                capacity_units=0, role="reference", disposition=disp,
                billboard_format="ref_sheet_only", rationale=rat,
            )

        # 16. Production & Design Lineage Records (pack art, vendor, master, brief, number, note)
        elif src in ("pack art", "vendor", "master", "brief", "number", "note"):
            nz = old_stop
            disp_map = {
                "pack art": "PACKAGING_ART_LINK",
                "vendor": "VENDOR_JOB_LINK",
                "master": "STUDIO_MASTER_LINK",
                "brief": "CREATIVE_BRIEF_LINK",
                "number": "NUMBERED_CRITTER_CONCEPT",
                "note": "DESIGN_NOTE_CONCEPT",
            }
            bf = "die_cut_sleeve" if src == "pack art" else "ref_sheet_only"
            rec = dict(
                source=src, key=key, name=name, old_stop=old_stop, new_zone=nz,
                fixture_id=f"{nz}-{src.upper().replace(' ', '')}-REF",
                fixture_type="production_lineage_record", facings=0, depth_m="0.00",
                reach_band_m="off_floor", capacity_units=0, role="design",
                disposition=disp_map[src], billboard_format=bf,
                rationale=f"Production/concept lineage ({src}, {state}): {detail or 'linked to department development'}.",
            )

        else:
            raise ValueError(f"Unhandled record: {src} / {key} / {review}")

        out_rows.append({col: clean_cell(rec[col]) for col in COLUMNS})

    # === 100% MATHEMATICAL RECONCILIATION ASSERTIONS ===
    assert len(out_rows) == 3629, f"Output row count {len(out_rows)} != 3629"

    # Unique (source, key) match against catalog & addresses
    out_pks = [(r["source"], r["key"]) for r in out_rows]
    assert len(set(out_pks)) == 3629, "Duplicate (source, key) found!"
    assert set(out_pks) == set(addr_by_pk.keys()), "PK set mismatch vs baseline!"

    # Source counts exact match
    src_counts = Counter(r["source"] for r in out_rows)
    expected_src = {
        "atlas": 1412, "cast": 454, "pack art": 305, "image": 273, "research": 237,
        "vendor": 214, "stock": 204, "scene": 151, "master": 149, "brief": 109,
        "bay": 47, "number": 37, "note": 23, "sample": 6, "batch": 6, "sketch": 2,
    }
    assert dict(src_counts) == expected_src, f"Source count mismatch: {dict(src_counts)}"

    # Stock units exact reconciliation
    stock_out = [r for r in out_rows if r["source"] == "stock"]
    assert len(stock_out) == 204
    assert sum(int(r["capacity_units"]) for r in stock_out) == 690
    assert sum(int(r["capacity_units"]) for r in out_rows) == 690

    # Cast reconciliation (423 active = 410 display + 13 stock-linked; 31 holds/parts)
    cast_out = [r for r in out_rows if r["source"] == "cast"]
    assert len(cast_out) == 454
    cast_active_out = [r for r in cast_out if r["disposition"] in ("ACTIVE_CAST_DISPLAY", "LINKED_TO_STOCK_SKU")]
    cast_overlap_out = [r for r in cast_out if r["disposition"] == "LINKED_TO_STOCK_SKU"]
    cast_hold_out = [r for r in cast_out if r["role"] == "hold"]
    assert len(cast_active_out) == 423
    assert len(cast_overlap_out) == 13
    assert len(cast_hold_out) == 31

    # Study 03 rack reconciliation: 204 stock + 423 active cast = 627
    assert len(stock_out) + len(cast_active_out) == 627

    # Unassigned 76 reconciliation: 71 visual refs + 5 intentional holds
    assert len(reviewed_unassigned_keys) == 71, f"Reviewed unassigned refs = {len(reviewed_unassigned_keys)}"
    assert len(preserved_hold_pks) == 5, f"Preserved holds = {len(preserved_hold_pks)}"
    assert sum(1 for r in out_rows if r["old_stop"] == "-") == 76
    assert sum(1 for r in out_rows if r["disposition"] == "ARCHIVE_ONLY") == 3
    assert sum(1 for r in out_rows if r["disposition"] == "HOLD_REF_160") == 1
    assert sum(1 for r in out_rows if r["disposition"] == "HOLD_STORY_175") == 1
    assert sum(1 for r in out_rows if r["disposition"] == "STUDY_ONLY") == 1

    # Alien pass & Replace IP reconciliation
    alien_out = [r for r in out_rows if r["role"] == "alien_pass"]
    assert len(alien_out) == 72, f"Expected 72 alien_pass rows, got {len(alien_out)}"
    ip_out = [r for r in out_rows if r["disposition"] == "RESEARCH_ONLY_DO_NOT_STOCK"]
    assert len(ip_out) == 445, f"Expected 445 replace_ip rows, got {len(ip_out)}"
    assert all(int(r["capacity_units"]) == 0 and int(r["facings"]) == 0 for r in ip_out)

    # Atlas 50 front studies check
    front_out = [r for r in out_rows if r["disposition"] == "ATLAS_FRONT_STUDY"]
    # Note: 50 front studies total in atlas; some may be in replace IP or alien pass
    atlas_front_total = sum(
        1 for r in cat_rows if r["source"] == "atlas" and "front " in r["detail"].lower()
    )
    assert atlas_front_total == 50, f"Expected 50 atlas front studies, got {atlas_front_total}"

    # Zero blank cells anywhere
    for idx, r in enumerate(out_rows, 1):
        for col in COLUMNS:
            assert r[col] != "", f"Blank cell at row {idx} col {col}"

    # Write placement-schedule.tsv with LF line endings
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with OUT_TSV.open("w", encoding="utf-8", newline="\n") as f:
        writer = csv.DictWriter(f, fieldnames=COLUMNS, delimiter="\t", lineterminator="\n")
        writer.writeheader()
        writer.writerows(out_rows)

    # Compute exact department fixture capacity & linear-metre budget summary
    print("=== NEON AGENT 2 PLACEMENT SCHEDULE VERIFIED (0 ERRORS) ===")
    print(f"Output: {OUT_TSV.relative_to(REPO_ROOT)}")
    print(f"Total rows: {len(out_rows)} | Stock IDs: {len(stock_out)} | Total units: {sum(int(r['capacity_units']) for r in out_rows)}")
    print(f"Cast active: {len(cast_active_out)} / 454 (13 stock-linked overlaps, 31 reserve/parts) | Bays: {src_counts['bay']} | Scenes: {src_counts['scene']}")
    print(f"Study 03 rack addresses reconciled: {len(stock_out) + len(cast_active_out)} (614 distinct retail/cast entities)")
    print(f"Unassigned refs reviewed: {len(reviewed_unassigned_keys)} | Intentional holds preserved: {len(preserved_hold_pks)} (+1 STUDY_ONLY)")
    print(f"Alien pass flagged: {len(alien_out)} (+12 image redesign holds) | Replace IP Research-Only: {len(ip_out)}")
    print(f"Atlas front studies: {atlas_front_total} ({len(front_out)} non-IP/non-alien-pass)")
    print("\n--- Billboard format distribution ---")
    for bf, cnt in Counter(r["billboard_format"] for r in out_rows).most_common():
        print(f"  {bf:22s}: {cnt:4d}")

    # Exact engineered linear metres and fixture footprints (sum of named fixtures + flex inserts)
    # Study 03 uniform boxes stamped 20.71 m (7x1.53 m north + 10 m east) or 28.26 m (S3/S4/S7 w/ 5 west arches).
    DEPT_FIXTURES = {
        "S1": (6.05, 3.60),   # 2.40x0.45 dry A+B + 0.40x0.15 Void tray + 2.45x0.70 chill + 1.20x0.70 frost
        "S2": (5.40, 2.88),   # 3.00x0.60 craft counter + 2.40x0.45 stamp peg wall
        "S3": (9.60, 5.40),   # 1.80x0.60 Arch 5 + 2.40x0.60 Monster Isl + 2.40x0.45 Cast + 3.00x0.60 Flex(2)
        "S4": (4.50, 2.03),   # 5x0.90x0.45 backlit preview arches (0 stock)
        "S5": (11.40, 6.03),  # 3.60x0.60 Geology + 2.40x0.60 Gear + 1.80x0.45 Finish + 3.60x0.45 Cast
        "SD": (7.80, 7.44),   # 4.80x0.80 Build Wall + 3.00x1.20 Dig Table (+ oversize pad reserve)
        "S6": (9.60, 6.48),   # 2.40x0.60 First Play + 3.60x0.80 Soft Course + 3.60x0.60 Brick Bay
        "S7": (14.70, 7.86),  # 1.80x0.60 SipZip + 3.00x0.60 Boat + 1.80x0.45 Pond + 2.10x0.70 Villa + 6.00x0.45 Cast
        "S8": (9.90, 5.94),   # 4.80x0.45 Diecast + 3.60x0.80 Playsets + 1.50x0.60 Flex(1)
        "G1": (13.80, 7.92),  # 2.40x0.45 Pocket + 4.80x0.60 Mecha + 3.60x0.60 Kiosks + 3.00x0.60 Flex(2)
        "GX": (6.60, 5.76),   # 3.60x0.60 Board Wall + 3.00x1.20 Tabletop Island
        "R1": (3.60, 4.32),   # 3.60x1.20 Trail Cycle floor pad (shares north ride-on test track)
        "R2": (6.00, 5.76),   # 3.60x1.20 Crawler pad + 2.40x0.60 Motor Pool wall (+ oversize pad reserve)
        "R3": (3.60, 2.88),   # 3.60x0.80 Skiff/hovercraft rack (shares north ride-on test track)
        "L1": (6.00, 2.70),   # 3.60x0.45 Split Grins lit gallery + 2.40x0.45 Curio counter
        "L2": (4.20, 2.25),   # 2.40x0.60 Synth bench + 1.80x0.45 Chime wall
        "L3": (4.80, 2.52),   # 2.40x0.45 Windup wall + 2.40x0.60 Marble wall
        "L4": (10.80, 6.96),  # 2.40x0.70 Pour + 2.40x0.70 Moonmilk + 2.40x0.45 Jar + 3.60x0.70 Foodline
        "L5": (8.40, 4.08),   # 6.00x0.50 Collector Showcase + 2.40x0.45 Tiny Titans peg wall
        "L6": (15.00, 7.62),  # 8.40x0.50 7 Windows + 3.60x0.45 Sofubi + 3.00x0.60 Flex(2)
        "SHOW": (4.80, 2.88), # 4.80x0.60 Midway arcade/token cabinets (0 stock)
        "A1": (16.20, 9.09),  # 4.20x0.45 Scent/Charm + 3.00x0.60 Knit + 6.00x0.60 Runway + 3.00x0.60 Flex(2)
        "A2": (6.00, 3.06),   # 2.40x0.60 Lock Table + 3.60x0.45 Puzzle Wall
        "A3": (9.30, 6.18),   # 3.00x0.80 Fort Pad + 4.80x0.60 Plush Den + 1.50x0.60 Flex(1)
        "A4": (17.40, 10.62), # 3.60x0.60 Trail + 3.60x0.80 Camp + 4.80x0.60 Garden + 1.80x0.60 Lamp + 3.60x0.45 Cast
    }

    print("\n--- Department Fixture Capacity & Area Recovery Summary ---")
    print(f"{'Zone':4s} {'Level':7s} {'Name':16s} {'SKUs':>4s} {'Units':>5s} {'Cast':>4s} {'Bays':>4s} {'Facings':>7s} {'Lin_m':>6s} {'Fix_m2':>6s} {'S3_m2':>7s} {'N2_m2':>7s} {'Saved_m2':>8s}")
    tot_s3 = tot_n2 = tot_lin = tot_fix = 0.0
    tot_skus = tot_units = tot_cast = tot_bays = tot_fac = 0
    for z in STUDY03_AREA_M2:
        z_rows = [r for r in out_rows if r["new_zone"] == z]
        skus = sum(1 for r in z_rows if r["source"] == "stock")
        units = sum(int(r["capacity_units"]) for r in z_rows)
        cast_a = sum(1 for r in z_rows if r["source"] == "cast" and r["disposition"] in ("ACTIVE_CAST_DISPLAY", "LINKED_TO_STOCK_SKU"))
        bays = sum(1 for r in z_rows if r["source"] == "bay")
        fac = sum(int(r["facings"]) for r in z_rows)
        lin_m, fix_m2 = DEPT_FIXTURES[z]
        s3 = STUDY03_AREA_M2[z]
        n2 = NEON_AREA_M2[z]
        saved = s3 - n2
        tot_s3 += s3; tot_n2 += n2; tot_lin += lin_m; tot_fix += fix_m2
        tot_skus += skus; tot_units += units; tot_cast += cast_a; tot_bays += bays; tot_fac += fac
        lvl, nm = ZONE_META[z]
        print(f"{z:4s} {lvl:7s} {nm:16s} {skus:4d} {units:5d} {cast_a:4d} {bays:4d} {fac:7d} {lin_m:6.2f} {fix_m2:6.2f} {s3:7.2f} {n2:7.2f} {saved:8.2f}")
    print("-" * 100)
    print(f"{'TOT':4s} {'ALL':7s} {'25 Retail/Show':16s} {tot_skus:4d} {tot_units:5d} {tot_cast:4d} {tot_bays:4d} {tot_fac:7d} {tot_lin:6.2f} {tot_fix:6.2f} {tot_s3:7.2f} {tot_n2:7.2f} {tot_s3-tot_n2:8.2f}")


if __name__ == "__main__":
    main()

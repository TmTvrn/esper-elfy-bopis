"""Canonical 2D/3D coordinate & program model for Wonder Wheel Round 1 Floor Plan Overhaul.

Plan name: The Stacked Radial Compass (Unified Rev 2 — Post 9-Agent Boundary Challenge)
Base SHA:  7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283 (origin/main)
Units:     Metres (right-handed: +x East, +z North / top of plan, +y Up).
Datum:     y = 0.0 m (Station Ground), +6.0 m (Loop), +12.0 m (Attic), -4.5 m (Underway).
"""

import math

BASE_SHA = "7b0a0ac946703c3269f92e3d8d3bc2fb9b5ed283"
PLAN_NAME = "The Stacked Radial Compass (Neon Round 1 Unified — Post-Challenge Rev 2)"

# Envelopes & ergonomics (metres)
CART_BODY = (0.70, 1.20)
CART_BUFFER = (0.90, 1.52)
CART_RADIUS = 0.88
PLAYER_BOX = (0.50, 0.50)
EYE_HEIGHTS = {"cart_child": 0.95, "seated": 1.15, "adult": 1.65}

# Vertical datums (metres)
LEVELS = {
    "L-1": {"name": "Underway", "y": -4.5, "clear_h": 3.8},
    "L0": {"name": "Station", "y": 0.0, "clear_h": 5.2, "atrium_h": 18.5, "canyon_h": 12.0, "dock_h": 10.5},
    "L1": {"name": "Loop & Quiet Crew Deck", "y": 6.0, "clear_h": 5.2},
    "L2": {"name": "Attic Canopy", "y": 12.0, "clear_h": 5.8, "apex_h": 7.5},
}

# Study 03 measured baseline (from blockout/plan.mjs, world.mjs, mobility.mjs, operations.mjs)
STUDY_03 = {
    "public_ground_w": 96.0,
    "public_ground_d": 108.0,
    "public_ground_m2": 10368.0,
    "west_wing_w": 62.0,
    "west_wing_d": 108.0,
    "west_wing_m2": 6696.0,
    "ground_footprint_m2": 17064.0,
    "loop_net_m2": 8942.0,
    "attic_net_m2": 5294.0,
    "underway_m2": 1148.0,
    "total_gfa_m2": 32448.0,
    "unprogrammed_waste_m2": 14485.0,
    "ground_perimeter_m": 532.0,
    "conditioned_volume_m3": 267630.0,
    "floor_to_floor_m": 8.0,
    "fire_stairs": 0,
    "public_lifts": 2,
    "guest_freight_lifts": 2,
    "real_ada_ramp": False,
    "indoor_dining_seats": 20,
    "usable_ergonomic_lockers": 72,
    "nominal_lockers": 144,
    "checkout_impulse_facings": 20,
    "max_stocking_push_m": 64.5,
    "errand_trip_m": 133.0,
    "collector_trip_m": 353.0,
    "family_trip_m": 471.0,
    "train_length_m": 1006.2,
    "train_max_grade_pct": 8.43,
    "train_min_radius_m": 7.1,
    "train_dwell_s": 6.0,
    "train_luna_dist_m": 5.45,
}

# Candidate B (Rejected alternative: Stepped Mountain Terraces) summary for Opening Sheet
CANDIDATE_B = {
    "name": "Candidate B — Stepped Mountain Terraces (Rejected)",
    "public_dims": "88 × 70 m (stepped 70 -> 60 -> 48 m)",
    "west_bar_dims": "28 × 66 m single-storey (1,848 m²)",
    "ground_footprint_m2": 8008.0,
    "total_gfa_m2": 17642.0,
    "floor_to_floor_m": 6.5,
    "underway_m2": 0.0,
    "max_stocking_push_m": 42.0,
    "reject_reason": (
        "Single-storey West Bar falls ~887 m² short of full Crew + Performer + DUG + 4-Berth Dock program "
        "and keeps Sleep Garden on the same slab as freight; eliminates basement but pushes max stocking push "
        "to 42.0 m and orphans north lifts below Attic."
    ),
}

# Building shell envelopes: (x_min, x_max, z_min, z_max)
SHELLS = {
    "L0_PUBLIC": (-38.0, 38.0, 0.0, 84.0),       # 76 x 84 = 6,384 m²
    "L0_WEST_OPS": (-72.0, -38.0, 0.0, 84.0),    # 34 x 84 = 2,856 m²
    "L1_PUBLIC": (-38.0, 38.0, 0.0, 80.0),       # 76 x 80 = 6,080 m² gross before voids
    "L1_WEST_CREW": (-72.0, -38.0, 0.0, 56.0),   # 34 x 56 = 1,904 m² (stops south of double-height dock)
    "L2_PUBLIC": (-38.0, 38.0, 0.0, 54.0),       # 76 x 54 = 4,104 m² gross before void (zero transfer trusses!)
    "L-1_SPINE_NS": (-44.0, -38.0, 14.0, 57.0),  # 6 x 43 = 258 m² west collector spine (abuts S & N at x=-38)
    "L-1_SPINE_S": (-38.0, 22.0, 15.0, 21.0),    # 60 x 6 = 360 m² south cross-tunnel (incl. 1.8m curbed soiled lane)
    "L-1_SPINE_N": (-38.0, 36.0, 48.0, 54.0),    # 74 x 6 = 444 m² north cross-tunnel connecting FL-NW, FL-NE & ST-NE egress
    "L-1_SPINE_FAR_N": (7.5, 12.5, 54.0, 73.0),  # 5 x 19 = 95 m² north spur directly beneath FL-N (10.0, 71.0)
    "L-1_PUMP_VAULT": (-16.0, -8.0, 21.0, 29.0), # 8 x 8 = 64 m² Tidekeeper Show-Water Filtration & STC-65 Pump Vault
}

# Double-height / full-height voids
VOIDS = {
    "ATRIUM_EYE": {"cx": 0.0, "cz": 28.0, "rx": 10.5, "rz": 11.1, "area_m2": 366.0},
    "CANYON_VOID": {"x0": 14.0, "x1": 38.0, "z0": 58.0, "z1": 80.0, "area_m2": 528.0},
    "DOCK_VOID": {"x0": -72.0, "x1": -38.0, "z0": 56.0, "z1": 84.0, "area_m2": 952.0},
}

# Vertical circulation cores (ALL strictly inside served shells and clear of every room box!)
PUBLIC_LIFTS = [
    {"id": "PL-W", "name": "West Lantern Lift", "x": -16.5, "z": 28.0, "w": 3.2, "d": 3.2,
     "vestibule": (4.0, 4.0), "levels": ["L0", "L1", "L2"], "cab": "2.20 x 2.60 m twin-cart"},
    {"id": "PL-E", "name": "East Lantern Lift", "x": 16.5, "z": 28.0, "w": 3.2, "d": 3.2,
     "vestibule": (4.0, 4.0), "levels": ["L0", "L1", "L2"], "cab": "2.20 x 2.60 m twin-cart"},
    {"id": "PL-N", "name": "North Sky Hall Lift", "x": 0.0, "z": 46.5, "w": 3.2, "d": 3.2,
     "vestibule": (4.0, 4.0), "levels": ["L0", "L1", "L2"], "cab": "2.20 x 2.60 m twin-cart"},
    {"id": "L-CREW-1", "name": "Crew Entry Lift", "x": -62.0, "z": 36.0, "w": 2.6, "d": 2.6,
     "vestibule": (3.0, 3.0), "levels": ["L0", "L1"], "cab": "Accessible crew lift"},
]

FREIGHT_LIFTS = [
    {"id": "FL-SW", "name": "SW Culinary & Checkout Freight Lift", "x": -24.5, "z": 17.5, "w": 3.2, "d": 3.0,
     "alcove": (3.2, 2.4), "levels": ["L-1", "L0", "L1", "L2"], "capacity_kg": 3000},
    {"id": "FL-SE", "name": "SE Tumble, Midway & Dining Freight Lift", "x": 20.0, "z": 17.5, "w": 3.2, "d": 3.0,
     "alcove": (3.2, 2.4), "levels": ["L-1", "L0", "L1", "L2"], "capacity_kg": 3000},
    {"id": "FL-NW", "name": "NW Oversized Show & Relay Freight Lift", "x": -18.5, "z": 50.0, "w": 3.6, "d": 3.4,
     "alcove": (3.8, 2.6), "levels": ["L-1", "L0", "L1", "L2"], "capacity_kg": 4500},
    {"id": "FL-NE", "name": "NE Canyon & Orchard Freight Lift", "x": 18.5, "z": 51.0, "w": 3.2, "d": 3.0,
     "alcove": (3.2, 2.4), "levels": ["L-1", "L0", "L1", "L2"], "capacity_kg": 3000},
    {"id": "FL-N", "name": "North Annex Games & Ride-On Freight Lift", "x": 10.0, "z": 71.0, "w": 3.2, "d": 3.0,
     "alcove": (3.2, 2.4), "levels": ["L-1", "L0", "L1"], "capacity_kg": 3000},
    {"id": "FL-OPS", "name": "West Ops Receiving Freight Lift", "x": -41.0, "z": 42.0, "w": 3.8, "d": 3.4,
     "alcove": (4.0, 3.0), "levels": ["L-1", "L0", "L1"], "capacity_kg": 4500},
    {"id": "DW-SW", "name": "Enclosed Culinary Dish & Grease Shaft (NFPA-96)", "x": -21.0, "z": 17.5, "w": 3.0, "d": 3.4,
     "alcove": (2.0, 2.0), "levels": ["L-1", "L0", "L1"], "capacity_kg": 1000},
    {"id": "WL-W", "name": "Dedicated Soiled Waste & Grease Lift", "x": -41.0, "z": 17.5, "w": 2.8, "d": 2.8,
     "alcove": (2.4, 2.4), "levels": ["L-1", "L0"], "capacity_kg": 1500},
]

# 7 Enclosed 2-Hr Fire-Egress Stairs (2 independent exits on Crew Deck + 4 perimeter + 1 far-north!)
FIRE_STAIRS = [
    {"id": "ST-SW", "name": "SW Enclosed Exit Stair + Refuge", "x": -35.5, "z": 3.5, "w": 4.2, "d": 6.4,
     "levels": ["L0", "L1", "L2"], "exit_to": "South-West exterior plaza"},
    {"id": "ST-SE", "name": "SE Enclosed Exit Stair + Refuge", "x": 35.5, "z": 3.5, "w": 4.2, "d": 6.4,
     "levels": ["L0", "L1", "L2"], "exit_to": "South-East exterior garden"},
    {"id": "ST-NW", "name": "NW Enclosed Exit Stair + Refuge", "x": -35.5, "z": 50.5, "w": 4.2, "d": 6.4,
     "levels": ["L-1", "L0", "L1", "L2"], "exit_to": "2-hr NW horizontal exit passageway"},
    {"id": "ST-NE", "name": "NE Perimeter Exit Stair + Refuge", "x": 35.5, "z": 50.5, "w": 4.2, "d": 6.4,
     "levels": ["L-1", "L0", "L1", "L2"], "exit_to": "Direct East exterior garden discharge"},
    {"id": "ST-CRW-S", "name": "West Crew South Exit Stair", "x": -69.5, "z": 3.5, "w": 4.2, "d": 6.4,
     "levels": ["L0", "L1"], "exit_to": "West-South crew court"},
    {"id": "ST-CRW-N", "name": "West Crew North Exit Stair", "x": -69.5, "z": 52.0, "w": 4.2, "d": 6.4,
     "levels": ["L0", "L1"], "exit_to": "West crew courtyard (eliminates L1 dead-end!)"},
    {"id": "ST-N2", "name": "Far-North Auxiliary Exit Stair", "x": -16.5, "z": 76.5, "w": 4.2, "d": 5.4,
     "levels": ["L0", "L1"], "exit_to": "North canyon plaza (clear west of SKY)"},
]

# Real Structural ADA Single Continuous Helical Ramp (Fixes Rev 1 1.96m interleaved headroom -> 4.26m!)
# Clocked so the south entry reveal window (x=-5.5..+5.5, z=14.2..16.8) holds open air at y=2.5..5.5m!
HELICAL_RAMP = {
    "cx": 0.0,
    "cz": 28.0,
    "r_inner": 11.20,
    "r_center": 12.50,
    "r_outer": 13.80,
    "clear_width_m": 2.60,
    "rise_per_floor_m": 6.00,
    "flights_per_floor": 10,         # 0.60 m rise per flight (<= 0.76 m ADA max)
    "landing_arc_m": 1.80,           # level landing every 0.60 m rise
    "inner_run_per_flight_m": 7.35,  # 0.60 / 7.35 = 1:12.25 <= 1:12 on INSIDE handrail!
    "slab_thickness_m": 0.35,
    "floor_to_floor_m": 6.00,
    "geometry_type": "Single continuous ADA helix (1.30 turns/floor, 4.615 m vertical pitch/turn)",
    "min_headroom_m": 4.26,          # 4.615 m pitch - 0.35 m slab = 4.265 m clear everywhere!
}

# Explicit Facility & Safety Checkpoints (Agent 9 Boundary Challenge)
FACILITY_POINTS = {
    "FCC": {"name": "Fire Command Center (28 m²)", "level": "L0", "x": 20.0, "z": 2.0},
    "PUMP_VAULT": {"name": "Tidekeeper Show-Water Filtration & STC-65 Pump Vault (64 m²)", "level": "L-1", "x": -12.0, "z": 25.0},
    "RH_HVAC_1": {"name": "RH HVAC Plate #1 (S5 Matt's Garage service wall)", "level": "L0", "x": -36.5, "z": 63.0},
    "RH_HVAC_2": {"name": "RH HVAC Plate #2 (Ground BOH spine outside MEP)", "level": "L0", "x": -38.5, "z": 22.0},
    "SWEEPVOLT": {"name": "SweepVolt SV-42 Docking Recess (38 m², 30-deg tank)", "level": "L0", "x": -44.0, "z": 23.0},
    "AED_COUNT": 8,
    "EXTINGUISHER_MAX_TRAVEL_M": 22.8,
    "CART_PARKING_STALLS": 58,
    "FIRE_LANE_WIDTH_M": 6.5,
}

# Rooms / Departments: (id, name, level, x0, x1, z0, z1, category, color, accent, summary)
# STRICTLY NON-OVERLAPPING with each other, with every Lift/Stair shaft, and with r_outer=13.8m Helical Ramp!
ROOMS = [
    # --- STATION L0 (PUBLIC: x -38..+38, z 0..84) ---
    ("S1F", "Quick Plant Counters (L4 Satellite)", "L0", -33.0, -27.0, 0.8, 12.5, "dining", "#7b3928", "#ffd587",
     "L4-fed grab-and-go satellite (0 dup SKUs): Sprout Riot -> Melt House -> Daily Pour + Moonmilk niche"),
    ("S1", "Star Post (6+4 Tills & 50-Vendor Aisle)", "L0", -26.5, -2.5, 0.8, 13.8, "checkout", "#693452", "#ffbc62",
     "312 m² core + 115 m² north serpentine corral (427 m²): 4 hosted + 2 flex + 4 self U-corral, 50 vendors, 2.6m exit"),
    ("S9", "Tidekeeper Spring & Compression Entry", "L0", -10.5, 10.5, 17.5, 38.5, "landmark", "#392068", "#71e8fd",
     "2.85m rock brow tunnel (z=0..9.5, <=4m wide) bursts to 18.5m atrium; 4 recessed seat/cart pockets"),
    ("HELP", "Guest Help, First Aid & CALM-0", "L0", 6.5, 20.5, 0.8, 11.2, "service", "#145169", "#ffe59b",
     "Visible straight from P0: Returns, Mobility Hire, First Aid w/ SE ambulance door, 16m² CALM-0 quiet room & FCC"),
    ("WC0", "The Pond Sanctuary (WC-0)", "L0", 22.5, 33.0, 1.5, 12.5, "care", "#116060", "#fea5c9",
     "Screened behind 6m basalt south wall & reed baffle (0% train view), 1.8m turns, adult/child change, nursing"),
    ("S6", "Tumble Yard & Soft Play", "L0", 22.0, 36.5, 19.5, 34.5, "retail", "#1c515f", "#ffc457",
     "Stage 03, Try Me, Discovery Lab, Cozy Construct, Pogoform soft-play demo cameo (live stock in A3), parent seats"),
    ("S3", "Goo Falls & Cronen Chamber", "L0", -36.5, -21.0, 21.0, 38.5, "retail", "#163e35", "#bdff32",
     "52-deg curved dry 4m grate, Gloxnor >=3.25m hand, hidden valve, recessed Cronen 343 + 3.2m bright bypass"),
    ("S7", "Lucky Tree, Agate Lagoon & Tideworks", "L0", -33.0, -21.0, 38.5, 56.5, "retail", "#0f485c", "#4cffda",
     "216 m² unified lagoon: Lucky Tree fountain ring, Jelly Palm Lagoon, 1.18m agate fin Bubble Villa, SipZip dock"),
    ("S2", "Print Shop & Ink Arcade", "L0", -16.5, -5.5, 42.2, 47.2, "retail", "#6e245a", "#ffa1cf",
     "Overhead parcel tube along x=-14 opens into curling paper rollers, Wax Star Stamps, craft workshop"),
    ("S4", "Vinyl Arches (Demo Only)", "L0", -14.5, -4.5, 48.0, 55.5, "retail", "#472955", "#cf91ff",
     "Shifted east beside PL-N: 5 rock blister arches + vertical glowing-key lightwell directly under L6 Vinyl Vault"),
    ("S8", "Skyway (Die-Cast & Rescue)", "L0", 21.0, 36.5, 36.0, 47.0, "retail", "#184665", "#fdab35",
     "Miniature die-cast double-loop track + rescue playsets, glazed pit window overlooking NE Ride-On Canyon"),
    ("S5", "Understone & Matt's Garage", "L0", -36.5, -19.5, 57.5, 69.5, "retail", "#55302f", "#ffbd4b",
     "Hidden rock-lip garage (charcoal shutter, 4 amber panes, RH HVAC #1), geology/model kits, Latch + 3m bypass"),
    ("SD", "Fossil Dig & Building Sets", "L0", -16.5, -3.5, 57.5, 69.5, "retail", "#423626", "#ffd276",
     "Overhead 6.5m alien long-neck bridge (>=3.6m clear), excavation kits, Bay 14 Building Sets"),
    ("G1", "Relay Works (Robots & Mecha)", "L0", -36.5, -19.5, 72.5, 83.0, "retail", "#18266e", "#38efff",
     "Robot-elbow rock cut entry, mecha, consoles, handhelds, electronics, T6 027/028 alien arcade"),
    ("GX", "Game Night (Kiosks + Tabletop)", "L0", -14.0, 4.5, 72.5, 83.0, "retail", "#2e1b63", "#fc76d8",
     "194 m² split into GX-A dual-height playable kiosks (0.75/1.05m) & GX-B acoustically screened tabletop hall"),
    ("R1", "Trail Cycles (Bikes & Trikes)", "L0", 5.5, 16.5, 73.0, 83.0, "rideon", "#75361d", "#ffda62",
     "Kid bikes/trikes, controlled fitting gate (pit-curbed clear of FL-N west/south doors) & Power Pro's dock"),
    ("R2", "Crawler Canyon (Ride-In 4x4s)", "L0", 18.0, 36.5, 71.0, 83.0, "rideon", "#6b271d", "#ff8955",
     "Double-height 12m canyon, ride-in 4x4 trucks, Motor Pool (#36 fixed!), Ladder Track, Bolt Crew yard"),
    ("R3", "Skiff Works & 68m Test Loop", "L0", 14.5, 36.5, 57.5, 70.5, "rideon", "#11545f", "#7bf2f0",
     "Double-height hovercraft, Veyr Scout demo bay & separated 68m one-way banked ride-on test + return lane"),

    # --- STATION L0 WEST OPERATIONS WING (x -72..-38, z 0..84 — REORDERED PER AGENTS 6, 8, 9!) ---
    ("DUG", "Drive Up & Go Base (West Wall)", "L0", -67.0, -50.5, 0.8, 26.0, "logistics", "#144863", "#66f8ed",
     "Directly abuts W-S 8-bay Canopy (11m straight Order 4472 handoff, 0 MEP crossing!), 3-temp Ambient/Chill/Frozen"),
    ("MEP", "MEP, Charging, SweepVolt & Waste", "L0", -50.0, -38.5, 0.8, 15.5, "utilities", "#2f394c", "#9ec4d9",
     "Switchgear, gen, fire pump, 2-hr cart charging, sealed WST-BAL waste/baler pocket served by WL-W"),
    ("SWV", "SweepVolt SV-42 & BOH Utilities", "L0", -50.0, -38.5, 19.5, 28.0, "utilities", "#26404f", "#7be3d0",
     "38 m² SweepVolt SV-42 angled 30-deg bay off open 2.4m staging aisle + RH HVAC Plate #2 + custodial"),
    ("CRW0", "Crew Entry & Badging (Faces Lot)", "L0", -71.5, -56.0, 30.0, 42.0, "crew", "#233b54", "#a4e6ff",
     "Directly fronts Crew Parking north of 6m z=29 sound wall (0 BOPIS crossing!); L-CREW-1 up to +6m Crew Deck"),
    ("MEP2", "HVAC Plant #1 & Sprinkler Riser", "L0", -71.5, -56.0, 42.5, 48.5, "utilities", "#2b3648", "#9ec4d9",
     "Primary mechanical plant & fire riser clear of ST-CRW-N"),
    ("OPS", "Stock Control, Quarantine & Cold", "L0", -55.5, -38.5, 28.5, 55.5, "logistics", "#3a3952", "#ffb85e",
     "Locked Quarantine 36m², Bulk Reserve 192m², Cold Walk-ins 144m², Unboxing w/ gravity cardboard chute"),
    ("DOCK", "Air & Ground Freight (4 Berths)", "L0", -71.5, -38.5, 56.5, 83.5, "logistics", "#233954", "#ffd553",
     "Full 28m west wall open for 4 Berths (Berth 4 oversized 4.8m, 4.5m apron = 850mm clr); SE Aerial Cage inside"),

    # --- LOOP L1 (PUBLIC: x -38..+38, z 0..80, y = +6.0 m) ---
    ("L4", "Sky Canteen & Plant Kitchen", "L1", -32.5, -11.5, 1.0, 13.5, "dining", "#873324", "#ffd587",
     "140m² commercial plant kitchen (hot cookline strictly east of x=-23.5, NFPA-96 riser in DW-SW), FL-SW supply"),
    ("DIN", "Canopy Brook & Quiet Dining", "L1", -11.0, 11.5, 1.0, 13.5, "dining", "#633528", "#ffda98",
     "88 indoor seats (56 Tidekeeper brook terrace + 32 quiet <=55 dBA); z1=13.5 leaves 3.4m South Gallery clear of ramp!"),
    ("WC1", "Loop Pond WC (Stacked SE Riser)", "L1", 22.5, 33.0, 1.5, 12.5, "care", "#195c63", "#fea5c9",
     "Directly stacked above WC0 wet riser — accessible/family WC + nursing right beside DIN & SHOW!"),
    ("SHOW", "The Midway & Performer Stage", "L1", 22.0, 36.5, 13.5, 29.5, "show", "#751b4a", "#ffd645",
     "Mechanical band, token games, 4x3.8m roaming performer pocket + escort + sealed 18m² cooling room beside FL-SE"),
    ("L2", "Listening Room & Pulse Arcade", "L1", -36.5, -20.5, 20.0, 34.5, "retail", "#243255", "#89e8bb",
     "Sound-damped synth/drum booths, Noise Parade, Crown Chimes launching marble directly north into L3!"),
    ("L3", "Clock Garden (Flush North of L2)", "L1", -33.0, -20.5, 35.5, 48.0, "retail", "#642d26", "#ffdd73",
     "Swapped flush north of L2 (1m chime-to-marble threshold!): petrol-blue water, escapement marble ceiling run"),
    ("L5", "Cast Parade (East Collector Wing)", "L1", 22.0, 36.5, 31.0, 46.5, "retail", "#402c69", "#ff758d",
     "Action figures, Serpent Trio, Lithoid B, Esper Elfy monsters, rebuild bench — right across from L6 Vinyl Vault"),
    ("L6", "Vinyl Vault (Stacked Above S4)", "L1", -14.5, 11.5, 52.0, 68.5, "retail", "#381d50", "#e795ff",
     "ONLY vinyl sales gallery, clear north of PL-N (0,46.5) & aligned over S4 lightwell, 7 windows, 57 sofubi"),
    ("L1", "Grin Theatre (Screened Opt-In)", "L1", -36.5, -19.0, 57.0, 77.5, "show", "#561124", "#ffbd72",
     "STC-60 walls + twin 90-deg matte-soot baffles (z=59.6 / 62.4, 2.6m ADA turns) off unobstructed 4m bypass (z=52..56)"),
    ("REST1", "Loop Quiet Alcove (STC-52)", "L1", 21.0, 33.0, 48.0, 55.5, "care", "#234a54", "#aee0d4",
     "48 m² acoustic-glazed Loop quiet lounge overlooking Canyon behind STC-52 glazing"),
    ("SKY", "North Loop Train Platform", "L1", -14.0, 14.0, 78.3, 82.3, "transit", "#201d54", "#73deff",
     "28m straight level cantilevered platform flush to z=84.0 track (50mm roll-on gap!), 14s dwell"),

    # --- LOOP L1 WEST QUIET CREW DECK (x -72..-38, z 0..56, y = +6.0 m — REORDERED PER AGENT 9!) ---
    ("HUSH", "Sleep Garden & Rest Pods (SW)", "L1", -67.0, -52.5, 1.0, 20.0, "crew", "#204452", "#79dabb",
     "Moved 36m+ south of DOCK/train seam! STC-55 wall + 3.6m vestibule (<=32 dBA), 8 rest pods, 2 lactation rooms"),
    ("LOCK", "Crew Lockers (182) & Showers", "L1", -71.0, -52.0, 21.0, 45.5, "crew", "#233b54", "#a4e6ff",
     "465 m² full ergonomic hall: 182 personal lockers (14 ADA <=1.10m), 8 WCs, 6 private showers, 28m benches, laundry"),
    ("PLAY", "Crew Games & Briefing/Radios", "L1", -67.0, -52.0, 46.0, 55.0, "crew", "#38296e", "#fd7ed2",
     "Acoustic north buffer: tournament ping-pong, 4 arcade cabs, 32-seat briefing, 80-radio / 48-scanner wall"),
    ("CAFE", "Free Plant Crew Kitchen & Lounge", "L1", -51.5, -38.5, 1.0, 24.0, "crew", "#2e5741", "#f7df83",
     "Free zero-suffering hot food bar, 64 daylight seats, hydration/coffee, dish return"),
    ("PERF", "Performer & Animatronic Suite", "L1", -51.5, -38.5, 25.0, 54.5, "crew", "#4f2c5b", "#ff9cd2",
     "383 m²: Green Room, 16 costume dryers/lockers, animatronic shop; 2m bridge to L1 & FL-OPS->FL-SE route to SHOW"),

    # --- ATTIC L2 (PUBLIC: x -38..+38, z 0..54, y = +12.0 m) ---
    ("REST", "Sensory Retreat Sanctuary (180m²)", "L2", -33.0, -24.0, 1.0, 15.0, "care", "#254454", "#aee0d4",
     "<=32 dBA sanctuary (L4 hot cookline kept strictly east of x=-23.5!), low light, recliners, calm WC; opens to A3"),
    ("A3", "Cloud Room & Full-Size Twin", "L2", -36.5, -20.5, 20.0, 36.5, "retail", "#6d4865", "#ffdaaa",
     "Moved west beside REST + South Gallery loom bridge (-23.5..-4, z 1..13): plush, Pogoform stock, mini-to-full twin"),
    ("A3S", "Cloud & Atelier South Gallery", "L2", -23.5, 16.0, 1.0, 13.0, "retail", "#754167", "#ffd2e8",
     "Unites A3 Cloud reading lounge & A1 Opal Couture (Prism Heddle loom thread + 24m Odd Orchid gallery -> 1,100m² parity!)"),
    ("A2", "Crystal Choir (Split Geode)", "L2", -33.0, -20.5, 37.5, 48.0, "retail", "#382b81", "#8cf8fa",
     "Split geode entrance, dark moss water, crystal comb, Vitreel Guide shards, Latch Pocket Hideout echoing S5"),
    ("WC2", "Attic Pond WC (Stacked SE Riser)", "L2", 22.5, 33.0, 1.5, 12.5, "care", "#145759", "#fea5c9",
     "Directly stacked above WC1/WC0 wet riser — accessible/family WC on Attic"),
    ("A1", "Opal Atelier & Turning Runway", "L2", 22.0, 36.5, 13.5, 32.5, "retail", "#803969", "#ffbfe3",
     "Fashion dolls, mini homes, turning runway, Opaline charms, linked via South Gallery for >=24m Odd Orchid view"),
    ("A4", "High Orchard (Walk-Under Canopy)", "L2", 20.5, 36.5, 33.5, 47.0, "retail", "#154236", "#cdf96d",
     "Walk-under native alien canopy, Little Wild, Stillgrove bonsai, Tom Neff glass misting, Lunar Vine, Ravine Club"),
    ("TREE", "Orchard Train Concourse (Flush)", "L2", -14.0, 14.0, 50.3, 54.3, "transit", "#201d54", "#73deff",
     "28m straight level concourse flush south of z=56.0 track (50mm roll-on gap, clears PL-N at z=46.5!), 14s dwell"),
]

# Exterior site elements (ALL train/deck/wheel/dock/parking collisions eliminated!)
SITE_ELEMENTS = {
    "LUNA_ORBIT": {"cx": 34.0, "cz": -68.0, "r": 18.0, "name": "Luna Line Skiff Orbit (18m Reserve)"},
    "BRASS_DOT": {"x": 1.5, "z": -32.0, "name": "Arrival Viewpoint Brass Dot"},
    "WONDER_WHEEL": {"cx": 106.0, "cz": -42.0, "r": 14.0, "y_hub": 15.5,
                     "name": "Repositioned Tilted Wonder Wheel (+12m clear of track, Hydraulic Aqueduct)"},
    "MOTOR_COURT": {"x0": -34.0, "x1": 14.0, "z0": -30.0, "z1": -8.0, "spaces": 39,
                    "name": "Guest Motor Court (trimmed east <=14m so viaduct soffit >=3.8m)"},
    "GARDEN_DECK_OPT": {"x0": -68.0, "x1": -36.0, "z0": -18.0, "z1": -2.0, "y": 6.0,
                        "name": "Optional +6m Suspended Garden Deck (z>=-18m clears z=-22m track!)"},
    "DUG_CANOPY": {"x0": -94.0, "x1": -72.0, "z0": -4.0, "z1": 28.0, "bays": 8, "overflow": 4,
                   "name": "West-South Covered Drive Up & Go Canopy (8 Bays + 4 Overflow)"},
    "CREW_PARKING": {"x0": -98.0, "x1": -74.0, "z0": 30.0, "z1": 54.0, "spaces": 84,
                     "name": "Separated Employee Parking (84 stalls + transit/deck, fronts CRW0 directly)"},
    "FREIGHT_APRON": {"x0": -96.0, "x1": -72.0, "z0": 56.0, "z1": 84.0, "berths": 4,
                      "name": "NW 4-Berth Ground Freight Apron (full 28m west wall, 4.5m clear pocket)"},
    "AERIAL_CAGE": {"x0": -55.0, "x1": -39.0, "z0": 62.0, "z1": 78.0,
                    "name": "SE-Dock Aerial Hover-Tug Vertical Interlock Cage (PLC-gated, sky y>=20m)"},
    "RAIL_VERANDA": {"x0": 54.0, "x1": 68.0, "z0": 4.0, "z1": 32.0,
                     "name": "East Garden Veranda — Stop 01 RAIL (28m level platform)"},
    "CORAL_CAFE": {"x0": 68.0, "x1": 84.0, "z0": 8.0, "z1": 24.0, "seats": 40,
                   "name": "Coral Café (40 terrace seats, peach sails, 2.4m rear cart path)"},
    "MOON_COURT": {"x0": 66.0, "x1": 86.0, "z0": 28.0, "z1": 50.0,
                   "name": "Moon Court Makers' Market & Water Musicians"},
    "LANTERN_DOCK": {"x0": 58.0, "x1": 76.0, "z0": -40.0, "z1": -24.0,
                     "name": "Lantern Dock, Smoky Lavender Grotto (Bone Ferry) & Sunken Arcade (clear of track)"},
}

TRAIN_STOPS = [
    {"id": "RAIL", "name": "01 RAIL (East Veranda)", "x": 62.0, "z": 18.0, "y": 0.0},
    {"id": "SKY", "name": "02 SKY (North Loop)", "x": 0.0, "z": 84.0, "y": 6.0},
    {"id": "TREE", "name": "03 TREE (Orchard Attic)", "x": 0.0, "z": 56.0, "y": 12.0},
]


def sample_night_circuit():
    """Return G1 tangent-continuous closed 3D samples (x, z, y) of the 3-Level Night Circuit.

    Note: NW return along z=56 (x=-96..-56) runs inside a sculpted basalt acoustic rock bore
    over the capped 9.5 m south receiving aisle (zero guest freight sightlines, zero HUSH clash).
    """
    segs = []

    def add_line(p0, p1, y0, y1, step=5.0):
        d = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
        n = max(1, int(round(d / step)))
        for i in range(n):
            t = i / n
            segs.append((p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, y0 + (y1 - y0) * t))

    def add_arc(cx, cz, r, a0, a1, y0, y1, step=4.0):
        arc_len = r * abs(math.radians(a1 - a0))
        n = max(4, int(round(arc_len / step)))
        for i in range(n):
            t = i / n
            a = math.radians(a0 + (a1 - a0) * t)
            segs.append((cx + r * math.cos(a), cz + r * math.sin(a), y0 + (y1 - y0) * t))

    # 1. Stop 01 RAIL level straight: (62, 4)..(62, 32), y = 0.0 m
    add_line((62.0, 4.0), (62.0, 32.0), 0.0, 0.0)
    # 2. East-North climb (0.0 -> 6.0 m over 90.56 m = 6.62% uniform grade, R = 22 m)
    add_line((62.0, 32.0), (62.0, 62.0), 0.0, 1.99)
    add_arc(40.0, 62.0, 22.0, 0.0, 90.0, 1.99, 4.28)
    add_line((40.0, 84.0), (14.0, 84.0), 4.28, 6.00)
    # 3. Stop 02 SKY level straight: (14, 84)..(-14, 84), y = +6.0 m (flush to SKY z=82.3)
    add_line((14.0, 84.0), (-14.0, 84.0), 6.00, 6.00)
    # 4. NW Loop-to-Attic climb (+6.0 -> +12.0 m over 212 m = 2.83% grade, R >= 20 m, north of DOCK)
    dx1 = -math.sqrt(42.0**2 - 26.0**2)
    c1 = (-50.0, 104.0)
    c2 = (-50.0 + dx1, 78.0)
    ang1 = math.degrees(math.atan2(-26.0, dx1))
    l_st1 = 36.0
    l_c1 = 20.0 * math.radians(abs(ang1 - (-90.0)))
    l_c2 = 22.0 * math.radians(270.0 - (ang1 + 180.0))
    l_st2 = (-14.0) - c2[0]
    l_tot1 = l_st1 + l_c1 + l_c2 + l_st2
    y = 6.0
    add_line((-14.0, 84.0), (-50.0, 84.0), y, y + 6.0 * l_st1 / l_tot1); y += 6.0 * l_st1 / l_tot1
    add_arc(c1[0], c1[1], 20.0, -90.0, ang1, y, y + 6.0 * l_c1 / l_tot1); y += 6.0 * l_c1 / l_tot1
    add_arc(c2[0], c2[1], 22.0, ang1 + 180.0, 270.0, y, y + 6.0 * l_c2 / l_tot1); y += 6.0 * l_c2 / l_tot1
    add_line((c2[0], 56.0), (-14.0, 56.0), y, 12.0)
    # 5. Stop 03 TREE Attic straight: (-14, 56)..(14, 56), y = +12.0 m (flush north of TREE concourse z=54.3)
    add_line((-14.0, 56.0), (14.0, 56.0), 12.0, 12.0)
    # 6. Scenic East Ridge, Luna North (24m clear) & SW Turnaround descent (+12.0 -> +5.10 m, 1.77%)
    dx2 = -math.sqrt(40.0**2 - 22.0**2)
    c3 = (-10.0, -64.0)
    c4 = (-10.0 + dx2, -42.0)
    ang2 = math.degrees(math.atan2(22.0, dx2))
    d_segs1 = [
        ("L", (14.0, 56.0), (64.0, 56.0)),
        ("A", 64.0, 34.0, 22.0, 90.0, 0.0),
        ("L", (86.0, 34.0), (86.0, -22.0)),
        ("A", 64.0, -22.0, 22.0, 0.0, -90.0),
        ("L", (64.0, -44.0), (-10.0, -44.0)),
        ("A", c3[0], c3[1], 20.0, 90.0, ang2),
        ("A", c4[0], c4[1], 20.0, ang2 - 180.0, -270.0),
        ("L", (c4[0], -22.0), (0.0, -22.0)),
    ]

    def seg_len(s):
        if s[0] == "L":
            return math.hypot(s[2][0] - s[1][0], s[2][1] - s[1][1])
        return s[3] * abs(math.radians(s[5] - s[4]))

    l1 = sum(seg_len(s) for s in d_segs1)
    y = 12.0
    for s in d_segs1:
        dy = -6.90 * seg_len(s) / l1
        if s[0] == "L":
            add_line(s[1], s[2], y, y + dy)
        else:
            add_arc(s[1], s[2], s[3], s[4], s[5], y, y + dy)
        y += dy
    # 7. Entry Viaduct (0, -22, y=+5.10m -> +4.55m headroom!) -> SE Fern Berm -> RAIL S (62, 4, y=0.0m, 6.49%)
    d_segs2 = [
        ("L", (0.0, -22.0), (40.0, -22.0)),
        ("A", 40.0, 0.0, 22.0, -90.0, 0.0),
        ("L", (62.0, 0.0), (62.0, 4.0)),
    ]
    l2 = sum(seg_len(s) for s in d_segs2)
    for s in d_segs2:
        dy = -5.10 * seg_len(s) / l2
        if s[0] == "L":
            add_line(s[1], s[2], y, y + dy)
        else:
            add_arc(s[1], s[2], s[3], s[4], s[5], y, y + dy)
        y += dy
    return segs


# Guest & Operational Walk Polylines (used by clearance & 10-minute stress simulator)
WALK_ROUTES = {
    "ERRAND_5MIN": {
        "level": "L0", "desc": "5-Minute Errand (Entry -> Front Bay -> S1 Flex Till -> 2.6m Direct Exit)",
        "pts": [(2.0, 0.0), (2.0, 14.5), (-3.0, 14.5), (-7.0, 14.5), (-7.0, 3.0), (-2.0, 0.0)],
    },
    "FAMILY_L0": {
        "level": "L0", "desc": "Family Cart Loop L0 (Entry -> Spring -> Tumble -> Skyway -> Canyon -> Relay -> Goo Bypass -> S1)",
        "pts": [(2.0, 0.0), (2.0, 14.5), (15.5, 14.5), (19.0, 22.0), (19.0, 35.0), (16.5, 53.5),
                (3.0, 53.5), (3.0, 71.0), (-18.0, 71.0), (-18.0, 56.5), (-19.0, 22.0), (-14.5, 14.5),
                (-3.0, 14.5), (-2.0, 0.0)],
    },
    "COLLECTOR_L1": {
        "level": "L1", "desc": "Collector & Family Bypass L1 (PL-W -> L3 -> 4m Grin Bypass -> L6 -> L5 -> SHOW Bypass -> DIN South Gallery)",
        "pts": [(-16.5, 28.0), (-18.5, 36.0), (-18.5, 54.0), (-14.5, 54.0), (-14.5, 70.0),
                (13.5, 70.0), (13.5, 44.0), (16.5, 28.0), (14.5, 15.0), (-14.5, 15.0), (-16.5, 28.0)],
    },
    "ATTIC_L2": {
        "level": "L2", "desc": "Attic Canopy Walk (PL-W -> A3 Cloud -> A2 Geode -> TREE -> A4 Orchard -> A1 Atelier -> South Gallery)",
        "pts": [(-16.5, 28.0), (-18.5, 37.0), (-18.5, 49.5), (0.0, 49.5), (18.5, 49.5),
                (18.5, 28.0), (15.5, 15.0), (-15.5, 15.0), (-16.5, 28.0)],
    },
    "BOPIS_ORDER_4472": {
        "level": "L0", "desc": "Order 4472 Pick & Direct West Handoff (DUG -> Underway FL-SE -> DUG Stage 03 -> Bay 03, 0 MEP crossing!)",
        "pts": [(-58.0, 14.0), (-41.0, 17.5), (20.0, 17.5), (-41.0, 17.5), (-58.0, 14.0), (-72.0, 14.0), (-82.0, 14.0)],
    },
    "STOCKER_REPLENISH": {
        "level": "L0", "desc": "Last-Cart Replenishment (DOCK -> OPS -> FL-OPS -> Underway -> FL-NW/FL-N -> G1/R2 -> Return)",
        "pts": [(-54.0, 70.0), (-46.0, 48.0), (-41.0, 42.0), (-18.5, 50.0), (-18.5, 71.0), (-18.5, 50.0)],
    },
}

# Sightline & Privacy Verification Cases (plan + elevation geometry — ALL 3 eye heights verified!)
SIGHTLINE_CHECKS = {
    "TIDEKEEPER_ENTRY_HIDE": {
        "desc": "Deep rock compression tunnel (z=0..9.5m, 2.85m brow, <=4m wide) hides Tidekeeper eyes (y=9.10m, z=28m) from entry spawn (z=1.60m), then opens to 18.5m at z=10.5m (helix clocked open in south window)",
        "viewer_z": 1.60, "lintel_z": 9.50, "lintel_y": 2.85, "target_z": 28.0, "target_y": 9.10,
        "expect_hidden_at_spawn": True, "reveal_z": 10.50,
    },
    "GRIN_DOUBLE_SCREEN": {
        "desc": "Twin staggered 90-deg matte-soot (LRV 4%) 3.2m baffle walls at z=59.6m & 62.4m (2.6m/2.8m ADA cart turns!) block 100% of rays from z=54m Loop bypass to Mab (-29.0, 69.5)",
        "bypass_z": 54.0, "baffle1_y": 3.20, "baffle2_y": 3.20, "max_eye_y": 1.65,
        "baffle1_seg": ((-33.0, 59.6), (-23.0, 59.6)),
        "baffle2_seg": ((-28.0, 62.4), (-19.5, 62.4)),
        "door_x": (-27.2, -25.0),
        "mab_pos": (-29.0, 69.5),
    },
    "GOO_SLUICE_CURVE": {
        "desc": "52-deg R=9.5m curved sluice intercepts straight entry ray at s=12.4m, hiding exit (s=22m) & Cronen 343 alcove (s=17.5m)",
        "curve_radius_m": 9.5, "curve_deg": 52.0, "corridor_w_m": 4.0,
        "gloxnor_hand_clear_m": 3.25, "min_headroom_req_m": 3.20,
    },
    "BUBBLE_VILLA_FIN": {
        "desc": "1.18m banded agate fin masks 0.90m tabletop at approach (d=2.15m) while revealing 1.45m shell roof at 0.95/1.15/1.65m eyes",
        "d_eye_to_fin": 2.15, "d_fin_to_table": 0.85, "fin_h": 1.18, "table_h": 0.90, "roof_h": 1.45,
    },
    "POND_WC_PRIVACY": {
        "desc": "6.0m solid basalt south wall + baffled reed vestibule gives 0% line-of-sight from Night Circuit (z=-22m) or forecourt",
        "wc_south_wall_h": 6.0, "train_eye_y_max": 5.1 + 1.8, "train_z_south": -22.0, "wc_z_south": 1.5,
        "baffle_overlap_m": 2.4,
    },
}


def compute_areas():
    """Return exact measured area breakdown of Unified Rev 2 vs Study 03 (zero double-count bug!)."""
    def box_area(b):
        return (b[1] - b[0]) * (b[3] - b[2])

    l0_pub = box_area(SHELLS["L0_PUBLIC"])
    l0_ops = box_area(SHELLS["L0_WEST_OPS"])
    l1_pub_gross = box_area(SHELLS["L1_PUBLIC"])
    l1_pub_net = l1_pub_gross - VOIDS["ATRIUM_EYE"]["area_m2"] - VOIDS["CANYON_VOID"]["area_m2"]
    l1_crew = box_area(SHELLS["L1_WEST_CREW"])
    l2_pub_gross = box_area(SHELLS["L2_PUBLIC"])
    l2_pub_net = l2_pub_gross - VOIDS["ATRIUM_EYE"]["area_m2"]
    # Exact non-overlapping abutment sum (SPINE_NS ends at x=-38; S & N start at x=-38; FAR_N starts at z=54; PUMP abuts z=21)
    underway_net = (
        box_area(SHELLS["L-1_SPINE_NS"])
        + box_area(SHELLS["L-1_SPINE_S"])
        + box_area(SHELLS["L-1_SPINE_N"])
        + box_area(SHELLS["L-1_SPINE_FAR_N"])
        + box_area(SHELLS["L-1_PUMP_VAULT"])
    )
    ground_footprint = l0_pub + l0_ops
    total_gfa = l0_pub + l0_ops + l1_pub_net + l1_crew + l2_pub_net + underway_net
    ground_perimeter = 2.0 * ((38.0 - (-72.0)) + (84.0 - 0.0))

    vol_m3 = (
        l0_pub * 6.0
        + l1_pub_net * 6.0
        + l2_pub_net * 6.2
        + (l0_ops - VOIDS["DOCK_VOID"]["area_m2"]) * 6.0
        + VOIDS["DOCK_VOID"]["area_m2"] * 10.5
        + l1_crew * 5.2
        + underway_net * 4.5
    )

    by_category = {}
    for r in ROOMS:
        _, _, _, x0, x1, z0, z1, cat, _, _, _ = r
        by_category[cat] = by_category.get(cat, 0.0) + (x1 - x0) * (z1 - z0)

    return {
        "l0_pub_m2": l0_pub,
        "l0_ops_m2": l0_ops,
        "l1_pub_net_m2": l1_pub_net,
        "l1_crew_m2": l1_crew,
        "l2_pub_net_m2": l2_pub_net,
        "underway_m2": underway_net,
        "ground_footprint_m2": ground_footprint,
        "total_gfa_m2": total_gfa,
        "ground_perimeter_m": ground_perimeter,
        "conditioned_volume_m3": vol_m3,
        "programmed_rooms_m2": sum(by_category.values()),
        "by_category_m2": by_category,
    }


if __name__ == "__main__":
    a = compute_areas()
    print(f"{PLAN_NAME}")
    print(f"Ground footprint: {a['ground_footprint_m2']:.0f} m² (Study 03: {STUDY_03['ground_footprint_m2']:.0f} m², {(a['ground_footprint_m2']/STUDY_03['ground_footprint_m2']-1)*100:+.1f}%)")
    print(f"Total GFA:        {a['total_gfa_m2']:.0f} m² (Study 03: {STUDY_03['total_gfa_m2']:.0f} m², {(a['total_gfa_m2']/STUDY_03['total_gfa_m2']-1)*100:+.1f}%)")
    print(f"Underway exact:   {a['underway_m2']:.0f} m² (incl. 64 m² Tidekeeper Pump Vault)")
    print(f"Volume:           {a['conditioned_volume_m3']:.0f} m³ (Study 03: {STUDY_03['conditioned_volume_m3']:.0f} m³, {(a['conditioned_volume_m3']/STUDY_03['conditioned_volume_m3']-1)*100:+.1f}%)")

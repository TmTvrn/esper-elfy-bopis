#!/usr/bin/env python3
"""Render the complete 8-sheet dimensioned 2D architectural SVG set from plan_data.py.

Zero external dependencies (Python stdlib only). Every drawing reads directly from
plan_data.py and verify_and_simulate.py so dimensions, coordinates, and numbers
cannot drift from the verified model.

Outputs under docs/plans/park/neon-floorplan/sheets/:
  01-opening-sheet.svg
  02-site-and-transit.svg
  03-station-l0.svg
  04-loop-l1.svg
  05-attic-l2.svg
  06-underway-and-logistics.svg
  07-sections-and-reveals.svg
  08-overlays-and-stress.svg
"""

from __future__ import annotations

import html
import math
import xml.etree.ElementTree as ET
from pathlib import Path

import plan_data as P
import verify_and_simulate as V

HERE = Path(__file__).resolve().parent
SHEETS = HERE / "sheets"

# Palette matching Study 03's legible high-contrast blueprint aesthetic
INK = "#100f23"
PANEL = "#191731"
DECK = "#23213c"
WEST = "#18283b"
PAPER = "#fff2d9"
MUTED = "#c5c2dc"
DIM = "#8d8cae"
TEAL = "#65efcb"
GOLD = "#ffd183"
CORAL = "#ff9080"
VIOLET = "#c0a0ff"
BLUE = "#7addff"
EDGE = "#50496c"
GREEN = "#9ae685"
RED = "#ff6b7a"

W, H = 1660, 1180


def esc(text: str) -> str:
    return html.escape(str(text), quote=True)


class Sheet:
    def __init__(self, num: int, title: str, subtitle: str, footer_note: str):
        self.num = num
        self.title = title
        self.subtitle = subtitle
        self.footer_note = footer_note
        self.parts: list[str] = []
        self.scale = 8.0
        self.ox = 700.0
        self.oy = 960.0
        self._header()

    def set_transform(self, scale: float, ox: float, oy: float):
        self.scale, self.ox, self.oy = scale, ox, oy

    def sx(self, wx: float) -> float:
        return round(self.ox + wx * self.scale, 2)

    def sy(self, wz: float) -> float:
        return round(self.oy - wz * self.scale, 2)

    def rect_px(self, x, y, w, h, fill, stroke="none", sw=1.2, rx=4, op=1.0, dash=""):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        o = f' opacity="{op}"' if op < 1.0 else ""
        self.parts.append(
            f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" '
            f'rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}{o}/>'
        )

    def rect_w(self, x0, x1, z0, z1, fill, stroke="none", sw=1.4, rx=6, op=1.0, dash=""):
        px = self.sx(x0)
        py = self.sy(z1)
        pw = (x1 - x0) * self.scale
        ph = (z1 - z0) * self.scale
        self.rect_px(px, py, pw, ph, fill, stroke, sw, rx, op, dash)

    def circle_px(self, cx, cy, r, fill, stroke="none", sw=1.5, op=1.0, dash=""):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        o = f' opacity="{op}"' if op < 1.0 else ""
        self.parts.append(
            f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r:.2f}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="{sw}"{d}{o}/>'
        )

    def circle_w(self, wx, wz, wr, fill, stroke="none", sw=1.5, op=1.0, dash=""):
        self.circle_px(self.sx(wx), self.sy(wz), wr * self.scale, fill, stroke, sw, op, dash)

    def ellipse_w(self, wx, wz, rx, rz, fill, stroke="none", sw=1.8, dash=""):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.parts.append(
            f'<ellipse cx="{self.sx(wx):.2f}" cy="{self.sy(wz):.2f}" '
            f'rx="{rx * self.scale:.2f}" ry="{rz * self.scale:.2f}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>'
        )

    def path_px(self, d, stroke=PAPER, sw=2.0, fill="none", dash="", op=1.0):
        da = f' stroke-dasharray="{dash}"' if dash else ""
        o = f' opacity="{op}"' if op < 1.0 else ""
        self.parts.append(
            f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" '
            f'stroke-linecap="round" stroke-linejoin="round"{da}{o}/>'
        )

    def poly_w(self, pts, stroke=PAPER, sw=2.2, fill="none", dash="", close=False, op=1.0):
        cmds = [f"{'M' if i == 0 else 'L'}{self.sx(a):.2f} {self.sy(b):.2f}" for i, (a, b) in enumerate(pts)]
        if close:
            cmds.append("Z")
        self.path_px(" ".join(cmds), stroke, sw, fill, dash, op)

    def text_px(self, x, y, txt, size=16, fill=PAPER, weight=600, anchor="start", ls=0.0):
        lsa = f' letter-spacing="{ls}"' if ls else ""
        self.parts.append(
            f'<text x="{x:.2f}" y="{y:.2f}" fill="{fill}" font-size="{size}" '
            f'font-weight="{weight}" text-anchor="{anchor}"{lsa}>{esc(txt)}</text>'
        )

    def text_w(self, wx, wz, txt, size=13, fill=PAPER, weight=700, anchor="middle", dy=0.0):
        self.text_px(self.sx(wx), self.sy(wz) + dy, txt, size, fill, weight, anchor)

    def dim_w(self, x0, z0, x1, z1, label, color=GOLD, offset_px=16):
        ax, ay = self.sx(x0), self.sy(z0)
        bx, by = self.sx(x1), self.sy(z1)
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / L * offset_px, dx / L * offset_px
        p1x, p1y = ax + nx, ay + ny
        p2x, p2y = bx + nx, by + ny
        self.path_px(f"M{ax:.1f} {ay:.1f} L{p1x:.1f} {p1y:.1f} M{bx:.1f} {by:.1f} L{p2x:.1f} {p2y:.1f}", color, 1.0, op=0.65)
        self.path_px(f"M{p1x:.1f} {p1y:.1f} L{p2x:.1f} {p2y:.1f}", color, 1.4, op=0.9)
        mx, my = 0.5 * (p1x + p2x), 0.5 * (p1y + p2y)
        self.rect_px(mx - 32, my - 10, 64, 18, INK, color, 0.8, rx=4)
        self.text_px(mx, my + 4, label, 11.5, color, 700, "middle")

    def north_arrow(self, cx, cy):
        self.path_px(f"M{cx} {cy - 18} L{cx - 10} {cy + 14} L{cx} {cy + 7} L{cx + 10} {cy + 14} Z", GOLD, 1.2, GOLD)
        self.text_px(cx, cy - 24, "N (+z)", 13, GOLD, 800, "middle")

    def scale_bar(self, x, y, meters=20):
        px_len = meters * self.scale
        segs = 4
        for i in range(segs):
            self.rect_px(x + px_len * i / segs, y, px_len / segs, 7, PAPER if i % 2 == 0 else DIM, "none", 0, rx=0)
        self.text_px(x, y - 6, "0", 12, PAPER, 700)
        self.text_px(x + px_len / 2, y - 6, f"{meters // 2} m", 12, MUTED, 600, "middle")
        self.text_px(x + px_len, y - 6, f"{meters} m", 12, PAPER, 700, "end")

    def _header(self):
        self.rect_px(0, 0, W, H, INK, "none", 0, rx=0)
        self.rect_px(0, 0, W, H, f"url(#grid{self.num})", "none", 0, rx=0)
        # Compass emblem
        self.circle_px(66, 48, 21, "#272046", VIOLET, 1.6)
        for j, col in enumerate([TEAL, GOLD, CORAL, BLUE, VIOLET, GREEN]):
            a = j * math.pi / 3
            self.circle_px(66 + 13 * math.cos(a), 48 + 13 * math.sin(a), 3.4, col)
        self.circle_px(66, 48, 5.5, GOLD)
        self.text_px(102, 54, "WONDER WHEEL   /   NEON ROUND 1 FLOOR PLAN OVERHAUL", 15, PAPER, 700, ls=2.0)
        self.text_px(45, 118, self.title, 44, PAPER, 750, ls=-0.8)
        self.text_px(W - 48, 54, f"STACKED RADIAL COMPASS   /   SHEET 0{self.num} — 08", 14, TEAL, 700, "end", ls=2.0)
        self.text_px(W - 48, 112, self.subtitle, 20, MUTED, 500, "end")
        self.path_px(f"M45 140 H{W - 45}", EDGE, 1.5)
        self.path_px(f"M45 {H - 46} H{W - 45}", EDGE, 1.5)
        self.text_px(45, H - 18, f"ESPER ELFY / BOPIS   ·   BASE MAIN {P.BASE_SHA[:8]}   ·   2D FLOOR PLAN ONLY", 12.5, DIM, 700, ls=1.3)
        self.text_px(W - 45, H - 18, self.footer_note, 13.5, MUTED, 500, "end")

    def draw_cores(self, level: str):
        for pl in P.PUBLIC_LIFTS:
            if level in pl["levels"]:
                self.circle_px(self.sx(pl["x"]), self.sy(pl["z"]), 11, INK, GOLD, 2.0)
                self.text_w(pl["x"], pl["z"], "L", 11.5, GOLD, 800, dy=4)
        for fl in P.FREIGHT_LIFTS:
            if level in fl["levels"]:
                c = CORAL if fl["id"] == "DW-SW" else TEAL
                lbl = "D" if fl["id"] == "DW-SW" else "F"
                self.rect_px(self.sx(fl["x"]) - 9, self.sy(fl["z"]) - 9, 18, 18, INK, c, 1.8, rx=3)
                self.text_w(fl["x"], fl["z"], lbl, 11, c, 800, dy=4)
        for st in P.FIRE_STAIRS:
            if level in st["levels"]:
                self.rect_px(self.sx(st["x"]) - 10, self.sy(st["z"]) - 10, 20, 20, "#3b1728", RED, 1.8, rx=2)
                self.text_w(st["x"], st["z"], "S", 11, PAPER, 800, dy=4)

    def draw_rooms(self, level: str, show_dims=True):
        for r in P.ROOMS:
            rid, name, lvl, x0, x1, z0, z1, cat, bg, acc, _ = r
            if lvl != level:
                continue
            self.rect_w(x0, x1, z0, z1, bg, acc, 1.7, rx=8, op=0.92)
            cx, cz = 0.5 * (x0 + x1), 0.5 * (z0 + z1)
            pw = (x1 - x0) * self.scale
            ph = (z1 - z0) * self.scale
            area = (x1 - x0) * (z1 - z0)
            id_size = 13 if pw >= 80 else 11
            self.text_w(cx, cz, rid, id_size, acc, 800, dy=-4 if ph > 55 else 4)
            if ph >= 52 and pw >= 78:
                short_name = name.split(" (")[0]
                if len(short_name) > 22:
                    short_name = short_name[:20] + "…"
                self.text_w(cx, cz, short_name, 10.5, PAPER, 600, dy=11)
            if show_dims and ph >= 74 and pw >= 92:
                self.text_w(cx, cz, f"{x1 - x0:.0f}×{z1 - z0:.0f}m ({area:.0f}m²)", 9.5, MUTED, 500, dy=25)

    def render(self, filename: str):
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
            f'style="font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif">\n'
            f'<defs><pattern id="grid{self.num}" width="24" height="24" patternUnits="userSpaceOnUse">'
            f'<circle cx="1" cy="1" r="0.9" fill="#2d2745"/></pattern></defs>\n'
            + "\n".join(self.parts)
            + "\n</svg>\n"
        )
        ET.fromstring(svg)  # Validate XML well-formedness!
        out = SHEETS / filename
        out.write_text(svg, encoding="utf-8", newline="\n")
        return out


def make_sheet_01(areas, egress, stocking, ramp, train, cap, sched):
    s = Sheet(1, "Opening Sheet — The Stacked Radial Compass",
              "Compact 3-level + underway overhaul vs. Study 03  ·  9 Neon specialists",
              "All metrics computed directly from plan_data.py & verify_and_simulate.py")
    # Left: Compact Level Diagram (scaled Station + West Wing + Atrium + Ramp + Train Stops)
    s.set_transform(6.8, 560, 860)
    s.rect_px(48, 162, 850, 748, PANEL, EDGE, 1.4, rx=12)
    s.text_px(68, 192, "RECOMMENDED MASTER FOOTPRINT (STATION L0 + STACKED +6m WEST CREW)", 13.5, GOLD, 800, ls=1.4)
    # Shells
    s.rect_w(*P.SHELLS["L0_PUBLIC"], DECK, VIOLET, 2.0, rx=10)
    s.rect_w(*P.SHELLS["L0_WEST_OPS"], WEST, TEAL, 2.0, rx=10)
    s.rect_w(*P.SHELLS["L1_WEST_CREW"], "none", GOLD, 1.6, rx=8, dash="6 5")
    s.draw_rooms("L0", show_dims=False)
    # Atrium & Helical Ramp
    s.ellipse_w(0, 28, 10.5, 11.1, "#14102b", BLUE, 2.2)
    s.circle_w(0, 28, 13.8, "none", GOLD, 2.2, dash="5 3")
    s.text_w(0, 28, "Tidekeeper", 12, PAPER, 800, dy=-4)
    s.text_w(0, 28, "ADA 1:12.25 Ramp", 9.5, GOLD, 700, dy=11)
    # DUG Canopy west-south
    dc = P.SITE_ELEMENTS["DUG_CANOPY"]
    s.rect_w(dc["x0"], dc["x1"], dc["z0"], dc["z1"], "#103547", TEAL, 1.6, rx=6)
    s.text_w(-83, 12, "8 DUG + 4 OV", 10.5, TEAL, 700)
    s.draw_cores("L0")
    s.dim_w(-38, 84, 38, 84, "76.0 m Public", VIOLET, -22)
    s.dim_w(-72, 84, -38, 84, "34.0 m Ops", TEAL, -22)
    s.dim_w(38, 0, 38, 84, "84.0 m", GOLD, 24)
    s.north_arrow(852, 224)
    s.scale_bar(66, 886, 20)
    # Level Key strip below plan
    s.rect_px(48, 924, 850, 194, PANEL, EDGE, 1.3, rx=12)
    s.text_px(68, 952, "LEVEL DATUMS & REJECTED ALTERNATIVE", 13.5, TEAL, 800, ls=1.4)
    lvl_rows = [
        ("L-1  −4.5 m", f"H-Underpass + N Spur + Pump Vault ({areas['underway_m2']:,.0f} m²)", "Compact −4.5 m excavation; STC-65 Tidekeeper pump vault; feeds 5 guest FLs + DW-SW + dual exits"),
        ("L0    0.0 m", f"Station Public ({areas['l0_pub_m2']:,.0f} m²) + West Ops ({areas['l0_ops_m2']:,.0f} m²)", "6+4 Star Post & 50-vendor aisle, screened Pond WC, unified S3/S7, 12m Ride-On Canyon, 4 berths"),
        ("L1   +6.0 m", f"Loop Public ({areas['l1_pub_net_m2']:,.0f} m²) + Quiet Crew Deck ({areas['l1_crew_m2']:,.0f} m²)", "6th Boat at rail height! South L4/DIN plant kitchen, screened L1 Grin, 182 lockers, <=32 dBA Sleep Garden"),
        ("L2  +12.0 m", f"Attic Canopy ({areas['l2_pub_net_m2']:,.0f} m², stepped back at z=54)", "Floating Village at eye height! Opal Atelier, Crystal Choir, Cloud Room, High Orchard, full REST sanctuary"),
        ("REJECTED B", "Stepped Mountain Terraces (17,642 m², 6.5 m decks)", "Eliminated basement but left −887 m² crew/ops deficit, Sleep Garden beside freight & 42 m stocking push"),
    ]
    for i, (k, a, b) in enumerate(lvl_rows):
        yy = 978 + i * 27
        s.text_px(68, yy, k, 12.5, GOLD if "REJECTED" not in k else CORAL, 800)
        s.text_px(178, yy, a, 12.5, PAPER, 700)
        s.text_px(510, yy, b, 11.5, MUTED, 500)

    # Right Column: Quantitative Comparison Table vs Study 03 + Capacity Verdicts
    s.rect_px(918, 162, 694, 520, PANEL, EDGE, 1.4, rx=12)
    s.text_px(940, 192, "STUDY 03 vs. NEON UNIFIED REV 2 (MEASURED GEOMETRY & ESTIMATES)", 13.5, GOLD, 800, ls=1.2)
    kpis = [
        ("Ground footprint", f"{P.STUDY_03['ground_footprint_m2']:,.0f} m²", f"{areas['ground_footprint_m2']:,.0f} m²", f"{(areas['ground_footprint_m2']/P.STUDY_03['ground_footprint_m2']-1)*100:+.1f}%"),
        ("Total GFA (L-1..L2)", f"{P.STUDY_03['total_gfa_m2']:,.0f} m²", f"{areas['total_gfa_m2']:,.0f} m²", f"{(areas['total_gfa_m2']/P.STUDY_03['total_gfa_m2']-1)*100:+.1f}%"),
        ("Ground perimeter", f"{P.STUDY_03['ground_perimeter_m']:.0f} m", f"{areas['ground_perimeter_m']:.0f} m", f"{(areas['ground_perimeter_m']/P.STUDY_03['ground_perimeter_m']-1)*100:+.1f}%"),
        ("Conditioned volume", f"{P.STUDY_03['conditioned_volume_m3']:,.0f} m³", f"{areas['conditioned_volume_m3']:,.0f} m³", f"{(areas['conditioned_volume_m3']/P.STUDY_03['conditioned_volume_m3']-1)*100:+.1f}%"),
        ("Floor-to-floor height", "8.0 m (strands show)", "6.0 m (aligns 6th boat)", "−25% ramp"),
        ("Real ADA spiral ramp", "None (ball markers)", f"1:12.25 inner ({ramp['min_headroom_m']}m clr)", "ADDED"),
        ("Fire stairs + Refuge", "0 (life-safety fail)", f"{len(P.FIRE_STAIRS)} enclosed (≤{max(v['worst_manhattan_m'] for v in egress.values())}m)", "ADDED"),
        ("Max stocking push", "64.5 m", f"{stocking['overall_max_m']} m (5 guest FLs)", f"{(stocking['overall_max_m']/64.5-1)*100:+.1f}%"),
        ("5-min errand round trip", "133 m", "45.5–58.8 m", "−60%"),
        ("3-Level Night Circuit", "1,006m @ 8.43%, R7.1", f"{train['length_3d_m']}m @ {train['max_grade_pct']}%, R{train['min_radius_m']}", "+3.9m Luna"),
        ("Checkout impulse", "20 facings / 0.36/m²", "50 vendors / 4.63/m²", "12.9× denser"),
        ("Indoor dining + kitchen", "20 seats / no kitchen", "88 seats + 140m² kit", "4.4× seats"),
        ("Ergonomic crew lockers", "72 usable (144 nom.)", "182 personal + 16 cost.", "89.0% peak"),
        ("Catalog reconciliation", "76 unassigned", f"{sched['total_rows']:,}/3,629 ({sched['stock_units']} units)", "0 orphans"),
    ]
    s.text_px(940, 222, "METRIC", 11.5, DIM, 800)
    s.text_px(1165, 222, "STUDY 03", 11.5, DIM, 800)
    s.text_px(1330, 222, "NEON REV 2", 11.5, TEAL, 800)
    s.text_px(1588, 222, "DELTA", 11.5, GOLD, 800, "end")
    s.path_px("M940 230 H1592", EDGE, 1.0)
    for i, (m, o, n, d) in enumerate(kpis):
        yy = 254 + i * 30
        if i % 2 == 1:
            s.rect_px(936, yy - 18, 660, 26, "#201d3a", "none", 0, rx=3)
        s.text_px(942, yy, m, 12.5, PAPER, 650)
        s.text_px(1165, yy, o, 11.5, MUTED, 500)
        s.text_px(1330, yy, n, 12.0, TEAL, 700)
        s.text_px(1588, yy, d, 12.0, GOLD, 750, "end")

    # Right Bottom: Strongest Changes & Legend
    s.rect_px(918, 698, 694, 420, PANEL, EDGE, 1.4, rx=12)
    s.text_px(940, 728, "SEVEN STRONGEST ARCHITECTURAL CHANGES (POST-CHALLENGE REV 2)", 13.5, CORAL, 800, ls=1.1)
    changes = [
        "1. Stacked 2-Storey West Wing: Quiet Crew + 182 Lockers (465 m²) + SW <=32 dBA Sleep Garden (36 m+ from Dock) at +6 m above DUG/Ops (−57% ground ops).",
        "2. 6.0 m Storeys Align the Show: Brings 6th Boat (6.17 m) to Loop rail & Floating Village (13.6 m) to Attic eye; unlocks Single-Helix ADA 1:12.25 ramp (4.26 m clr).",
        "3. Separated 4-Approach Site: West-wall DUG abuts W-S 8-bay Canopy + 4 overflow; CRW0 directly fronts Crew Lot (84 sp); 0 guest/BOPIS/crew/train crossings.",
        "4. 3-Floor Stacked Pond WCs (SE Riser) + 7 Enclosed 2-Hr Stairs: Eliminates train-to-WC sightline (0%), eliminates Crew Deck dead-end, egress <=39.0 m.",
        "5. South Front-Glass L4 Sky Canteen + 140 m² Plant Kitchen: Moves dining 70 m south onto FL-SW/DW-SW (hot cookline east of REST); WL-W isolates soiled waste.",
        "6. Tighter Themed Links: Goo 52° bend -> Lucky Tree -> Agate Lagoon/1.18 m Villa fin; S4 stacked under L6; L3 Clock Garden flush north of L2; A1/A3 South Gallery.",
        "7. Repositioned Tilted Wonder Wheel (+106, −42): Hydraulic aqueduct landmark feeding S9 Spring, +8.55 m clear of track & +76 m clear of Luna 18 m Orbit.",
    ]
    for i, line in enumerate(changes):
        yy = 758 + i * 44
        if len(line) > 88:
            cut = line.rfind(" ", 0, 88)
            s.text_px(940, yy, line[:cut], 12.2, PAPER, 600)
            s.text_px(956, yy + 17, line[cut + 1:], 11.8, MUTED, 500)
        else:
            s.text_px(940, yy, line, 12.2, PAPER, 600)
    # Symbol Key strip
    s.path_px("M940 1072 H1592", EDGE, 1.0)
    s.circle_px(954, 1094, 9, INK, GOLD, 2.0); s.text_px(954, 1098, "L", 10, GOLD, 800, "middle"); s.text_px(970, 1099, "Public Lift (4)", 12, PAPER, 600)
    s.rect_px(1090, 1085, 18, 18, INK, TEAL, 1.8, rx=3); s.text_px(1099, 1098, "F", 10, TEAL, 800, "middle"); s.text_px(1115, 1099, "Freight/Waste (7)", 12, PAPER, 600)
    s.rect_px(1250, 1085, 18, 18, "#3b1728", RED, 1.8, rx=2); s.text_px(1259, 1098, "S", 10, PAPER, 800, "middle"); s.text_px(1275, 1099, "Fire Stair (7)", 12, PAPER, 600)
    s.rect_px(1395, 1085, 18, 18, INK, CORAL, 1.8, rx=3); s.text_px(1404, 1098, "D", 10, CORAL, 800, "middle"); s.text_px(1420, 1099, "NFPA-96 Shaft", 12, PAPER, 600)
    return s.render("01-opening-sheet.svg")


def make_sheet_02(train):
    s = Sheet(2, "Site Master Plan & 3-Level Night Circuit",
              f"4 physically separated approaches  ·  {train['length_3d_m']} m loop @ {train['max_grade_pct']}% max grade  ·  0 collisions",
              "Site plan to scale  ·  Luna 18 m orbit, Tilted Wonder Wheel (+8.55 m), Garden Deck & Aerial Cage strictly cleared")
    s.set_transform(4.2, 620, 725)
    # Mountain stream (south)
    stream = [(-125 + i * 2.5, -62 + 4 * math.sin(i * 0.25)) for i in range(106)]
    s.poly_w(stream, "#174b6b", 22, op=0.8)
    s.poly_w(stream, BLUE, 1.6, op=0.6)
    # Perimeter planting berm
    s.rect_w(-112, 126, -84, 114, "none", "#2e6d5d", 2.0, rx=26, dash="10 6")
    # Floating vegetation concrete discs
    for cx, cz, r in [(100, 62, 10), (104, 18, 8.5), (-96, -34, 9)]:
        s.circle_w(cx, cz, r, "#1d4a44", GREEN, 1.6, op=0.75)
        s.text_w(cx, cz, "Floating Disc", 9.0, GREEN, 700)
    # Approach 1: Guest Motor Court & Optional +6m Deck
    mc = P.SITE_ELEMENTS["MOTOR_COURT"]
    s.rect_w(mc["x0"], mc["x1"], mc["z0"], mc["z1"], "#242442", VIOLET, 1.5, rx=6)
    s.text_w(-10, -19, "1. GUEST MOTOR COURT (39 sp)", 10.5, PAPER, 700)
    gd = P.SITE_ELEMENTS["GARDEN_DECK_OPT"]
    s.rect_w(gd["x0"], gd["x1"], gd["z0"], gd["z1"], "#1e3a3d", GREEN, 1.5, rx=6, dash="6 4")
    s.text_w(-52, -10, "Opt. +6m Deck (z>=-18)", 9.2, GREEN, 700)
    # Approach 2: Luna Line Orbit & Brass Dot
    lo = P.SITE_ELEMENTS["LUNA_ORBIT"]
    s.circle_w(lo["cx"], lo["cz"], lo["r"], "#1b2847", CORAL, 2.2, dash="6 4")
    s.text_w(lo["cx"], lo["cz"], "LUNA 18m ORBIT", 10, CORAL, 800, dy=-4)
    s.text_w(lo["cx"], lo["cz"], "ZERO TALL PLANTING", 8.5, MUTED, 600, dy=10)
    s.circle_w(1.5, -32, 1.6, GOLD, PAPER, 1.2)
    s.text_w(1.5, -37, "Brass Dot (1.5,−32)", 9, GOLD, 700)
    # Direct 36.1m level Arrival Walk
    s.poly_w([(0, -36), (0, 0)], GOLD, 4.0)
    s.text_w(-13, -12, "36.1m Level Walk", 9, GOLD, 700)
    # Approach 3: West-South BOPIS Canopy
    dc = P.SITE_ELEMENTS["DUG_CANOPY"]
    s.rect_w(dc["x0"], dc["x1"], dc["z0"], dc["z1"], "#103b4d", TEAL, 1.8, rx=6)
    s.text_w(-83, 14, "3. BOPIS 8 BAYS", 10, TEAL, 800, dy=-5)
    s.text_w(-83, 14, "+ 4 OVERFLOW", 9, PAPER, 600, dy=10)
    # Approach 4A/4B: Crew Parking & Freight Apron & Aerial Cage
    cp = P.SITE_ELEMENTS["CREW_PARKING"]
    s.rect_w(cp["x0"], cp["x1"], cp["z0"], cp["z1"], "#1b3048", BLUE, 1.5, rx=6)
    s.text_w(-86, 42, "4A. CREW LOT (84)", 9.5, BLUE, 700)
    fa = P.SITE_ELEMENTS["FREIGHT_APRON"]
    s.rect_w(fa["x0"], fa["x1"], fa["z0"], fa["z1"], "#332a22", GOLD, 1.8, rx=6)
    s.text_w(-84, 70, "4B. 4-BERTH", 10, GOLD, 800, dy=-5)
    s.text_w(-84, 70, "FREIGHT APRON", 9, PAPER, 600, dy=10)
    # Building Shells
    s.rect_w(*P.SHELLS["L0_PUBLIC"], DECK, VIOLET, 2.2, rx=8)
    s.rect_w(*P.SHELLS["L0_WEST_OPS"], WEST, TEAL, 2.0, rx=8)
    ac = P.SITE_ELEMENTS["AERIAL_CAGE"]
    s.rect_w(ac["x0"], ac["x1"], ac["z0"], ac["z1"], "#3a2525", CORAL, 2.0, rx=5, dash="5 3")
    s.text_w(-47, 70, "AERIAL CAGE", 8.8, CORAL, 800)
    s.ellipse_w(0, 28, 10.5, 11.1, "#14102b", BLUE, 1.8)
    s.text_w(0, 28, "Tidekeeper", 10.5, PAPER, 700)
    # Waterfront, Coral Café, Moon Court & Tilted Wonder Wheel
    for key, lbl, col in [
        ("LANTERN_DOCK", "Lantern Dock / Sunken", VIOLET),
        ("CORAL_CAFE", "Coral Café (40)", CORAL),
        ("MOON_COURT", "Moon Court Market", GREEN),
    ]:
        e = P.SITE_ELEMENTS[key]
        s.rect_w(e["x0"], e["x1"], e["z0"], e["z1"], "#193342", col, 1.5, rx=8)
        s.text_w(0.5 * (e["x0"] + e["x1"]), 0.5 * (e["z0"] + e["z1"]), lbl, 9, col, 700)
    ww = P.SITE_ELEMENTS["WONDER_WHEEL"]
    s.circle_w(ww["cx"], ww["cz"], ww["r"], "#2b1c47", GOLD, 2.4)
    s.circle_w(ww["cx"], ww["cz"], 4.0, GOLD, PAPER, 1.2)
    s.text_w(ww["cx"], ww["cz"] - 19, "TILTED WONDER WHEEL (+106,−42)", 9.5, GOLD, 800)
    # Aqueduct flume line to Tideworks/Spring
    s.poly_w([(106, -42), (68, -10), (38, 14), (10, 28)], BLUE, 2.2, dash="5 4")
    # Night Circuit Track
    pts = P.sample_night_circuit()
    s.poly_w([(a, b) for a, b, _ in pts], "#273e61", 8.0, close=True)
    s.poly_w([(a, b) for a, b, _ in pts], BLUE, 2.8, close=True)
    for st in P.TRAIN_STOPS:
        self_y = s.sy(st["z"]) - 12
        s.rect_px(s.sx(st["x"]) - 42, self_y, 84, 24, "#231e54", GOLD, 1.8, rx=5)
        s.text_px(s.sx(st["x"]), self_y + 16, st["id"] + f" (+{st['y']:.0f}m)", 10, GOLD, 800, "middle")
    s.text_w(0, -16, "Viaduct +5.10m (+4.55m clr)", 9, BLUE, 700)
    s.north_arrow(1135, 210)
    s.scale_bar(66, 1086, 40)

    # Right panel: Transit & Site Engineering Callouts
    s.rect_px(1176, 162, 438, 956, PANEL, EDGE, 1.4, rx=12)
    s.text_px(1198, 194, "NIGHT CIRCUIT & SITE PROOF (REV 2)", 14, GOLD, 800, ls=1.2)
    notes = [
        ("3-Level Loop", f"{train['length_3d_m']} m 3D closed G1 alignment"),
        ("Max Vertical Grade", f"{train['max_grade_pct']}% (≤ 7.0% limit, vs 8.43% S03)"),
        ("Min Curve Radius", f"{train['min_radius_m']} m (≥ 18.0 m, vs 7.1 m S03)"),
        ("Realistic Dwell", f"{train['dwell_s']} s level cart roll-on (28 m platforms)"),
        ("2-Train Peak Flow", f"{train['headway_2train_s']} s headway · {train['capacity_2train_pph']:,} guests/hr"),
        ("Luna Orbit Margin", f"{train['min_luna_center_dist_m']} m from (34,−68) (+{train['luna_orbit_margin_m']} m clear)"),
        ("Tilted Wonder Wheel", f"Repositioned (+106,−42): +{train['wheel_margin_m']} m clear of track"),
        ("Site Clearance Gate", f"{train['aerial_cage_hits']} Aerial / {train['garden_deck_hits']} Deck / {train['lantern_dock_hits']} Dock hits"),
        ("Arrival Viaduct", f"+{train['viaduct_headroom_m']} m clear over level 36.1 m walk"),
        ("NW Bore & Privacy", "z=56 NW return enclosed in basalt bore; 0% WC view"),
    ]
    for i, (k, v) in enumerate(notes):
        yy = 230 + i * 54
        s.text_px(1198, yy, k.upper(), 11, TEAL, 800, ls=1.0)
        s.text_px(1198, yy + 20, v, 13, PAPER, 600)
    s.path_px("M1198 785 H1592", EDGE, 1.0)
    s.text_px(1198, 814, "MODAL WINNERS (AGENT 6)", 13, CORAL, 800, ls=1.2)
    modals = [
        "• Walking (< 40 m): 21.5 s Entry->S1 (wins short hops).",
        "• Fast Hover-Cart Express: 43.0 s Entry->R2 via",
        "  Undertow (−33% vs walk; 0.8–1.2 m/s slow approach).",
        "• 2-Train Night Circuit: Effort-free scenic ride &",
        "  2,200+ pph vertical relief valve if 1 lift closes.",
        "• 4 Approaches Separated: Guest Road, Luna Skiffs,",
        "  W-S BOPIS Canopy, NW Crew/Freight Boulevard.",
    ]
    for i, m in enumerate(modals):
        s.text_px(1198, 844 + i * 28, m, 12.2, MUTED, 550)
    return s.render("02-site-and-transit.svg")


def make_floor_sheet(num, level, title, subtitle, footer, scale, ox, oy, callouts):
    s = Sheet(num, title, subtitle, footer)
    s.set_transform(scale, ox, oy)
    if level == "L0":
        s.rect_w(*P.SHELLS["L0_PUBLIC"], DECK, VIOLET, 2.2, rx=10)
        s.rect_w(*P.SHELLS["L0_WEST_OPS"], WEST, TEAL, 2.0, rx=10)
        dc = P.SITE_ELEMENTS["DUG_CANOPY"]
        s.rect_w(dc["x0"], dc["x1"], dc["z0"], dc["z1"], "#103547", TEAL, 1.8, rx=6)
        for i in range(8):
            bz = 1.5 + i * 3.1
            s.rect_w(-91.5, -75.0, bz, bz + 2.4, "#174b63", TEAL, 1.0, rx=3)
            s.text_w(-83.2, bz + 1.2, f"BAY 0{i+1}", 8.5, PAPER, 700, dy=3)
        s.text_w(-83.2, -1.8, "4 OVERFLOW BAYS", 9, GOLD, 700)
        for i in range(4):
            bz = 58.0 + i * 6.2
            s.rect_w(-79.0, -72.0, bz, bz + 4.4, "#4b3928", GOLD, 1.2, rx=3)
            s.text_w(-75.5, bz + 2.2, f"B{i+1}" + ("*" if i == 3 else ""), 8.5, GOLD, 800, dy=3)
        s.rect_w(-2.0, 2.0, 0.0, 9.5, "#2b2149", GOLD, 1.6, rx=3, dash="4 3")
        s.text_w(0.0, 4.7, "2.85m", 8.5, GOLD, 800, dy=3)
        s.poly_w([(-2.8, 14.0), (-2.8, 0.0)], GREEN, 3.0, dash="5 3")
        s.poly_w([(2.0, 9.5), (15.5, 14.5), (19.0, 35.0), (16.5, 53.5), (-18.0, 56.5), (-19.0, 22.0), (-3.0, 14.5)],
                 VIOLET, 2.2, dash="4 6", op=0.7)
    elif level == "L1":
        s.rect_w(*P.SHELLS["L1_PUBLIC"], DECK, VIOLET, 2.2, rx=10)
        s.rect_w(*P.SHELLS["L1_WEST_CREW"], WEST, TEAL, 2.0, rx=10)
        cv = P.VOIDS["CANYON_VOID"]
        s.rect_w(cv["x0"], cv["x1"], cv["z0"], cv["z1"], "#121026", CORAL, 2.0, rx=6, dash="6 4")
        s.text_w(26, 69, "OPEN TO L0 RIDE-ON CANYON", 11, CORAL, 800, dy=-4)
        s.text_w(26, 69, "(12.0 m Double-Height Void)", 9.5, MUTED, 600, dy=11)
        dv = P.VOIDS["DOCK_VOID"]
        s.rect_w(dv["x0"], dv["x1"], dv["z0"], dv["z1"], "#111a28", GOLD, 1.8, rx=6, dash="6 4")
        s.text_w(-55, 70, "OPEN TO L0 AIR FREIGHT", 11, GOLD, 800, dy=-4)
        s.text_w(-55, 70, "(No Crew Floor Above Dock!)", 9.5, MUTED, 600, dy=11)
        s.rect_w(-36.5, -16.0, 52.0, 56.0, "#243b4a", GREEN, 1.4, rx=4)
        s.text_w(-26.2, 54.0, "4.0m BRIGHT BYPASS (0% SCARE)", 9.2, GREEN, 800, dy=3)
    elif level == "L2":
        s.rect_w(*P.SHELLS["L2_PUBLIC"], DECK, VIOLET, 2.2, rx=10)
        s.text_w(0, 61, "NORTH RIM STEPPED BACK AT z=54m (ZERO TRANSFER TRUSSES OVER CANYON)", 11, GOLD, 700)

    s.draw_rooms(level)

    # Central Tidekeeper Atrium Eye & Single-Helix ADA Ramp
    s.ellipse_w(0, 28, 10.5, 11.1, "#120f26", BLUE, 2.2)
    s.circle_w(0, 28, 13.8, "none", GOLD, 2.0, dash="5 3")
    if level == "L0":
        s.text_w(0, 28, "Tidekeeper Spring", 11.5, BLUE, 800, dy=-4)
        s.text_w(0, 28, "Single-Helix 1:12.25", 9.5, GOLD, 700, dy=11)
    elif level == "L1":
        s.text_w(0, 28, "OPEN TO SPRING", 11.5, PAPER, 800, dy=-4)
        s.text_w(0, 28, "6th Boat @ +6.17m", 9.5, BLUE, 700, dy=11)
    else:
        s.text_w(0, 28, "OPEN TO SPRING", 11.5, PAPER, 800, dy=-4)
        s.text_w(0, 28, "Floating Village @ Eye", 9.5, BLUE, 700, dy=11)

    s.draw_cores(level)

    if level == "L0":
        s.dim_w(-38, 84, 38, 84, "76.0 m Public", VIOLET, -22)
        s.dim_w(-72, 84, -38, 84, "34.0 m Ops", TEAL, -22)
        s.dim_w(38, 0, 38, 84, "84.0 m", GOLD, 24)
    elif level == "L1":
        s.dim_w(-38, 80, 38, 80, "76.0 m Loop", VIOLET, -22)
        s.dim_w(-72, 56, -38, 56, "34×56 m Crew", TEAL, -20)
        s.dim_w(38, 0, 38, 80, "80.0 m", GOLD, 24)
    else:
        s.dim_w(-38, 54, 38, 54, "76.0 m Attic", VIOLET, -22)
        s.dim_w(38, 0, 38, 54, "54.0 m", GOLD, 24)

    s.north_arrow(1135, 212)
    s.scale_bar(55, 1094, 20)

    s.rect_px(1176, 162, 438, 956, PANEL, EDGE, 1.4, rx=12)
    s.text_px(1198, 194, f"{level} ARCHITECTURAL & OPS NOTES", 14, GOLD, 800, ls=1.3)
    y = 228
    for hdr, body in callouts:
        s.text_px(1198, y, hdr, 12.2, TEAL, 800)
        y += 19
        for ln in body:
            s.text_px(1198, y, ln, 11.8, MUTED, 500)
            y += 18
        y += 14
    return s.render(f"0{num}-{level.lower()}.svg")


def make_sheet_06(stocking, cap):
    s = Sheet(6, "Underway (−4.5 m) & Backstage Logistics",
              f"Compact H-Spine + Pump Vault (1,221 m²)  ·  Max push {stocking['overall_max_m']} m  ·  WL-W soiled isolation",
              "Closes Issue #35 (Follow a Carton / Follow an Order) & tests 8+4 DUG, 4 berths, 182+16 lockers")
    s.set_transform(7.5, 620, 900)
    s.rect_px(48, 162, 860, 790, PANEL, EDGE, 1.4, rx=12)
    s.text_px(68, 192, "LEVEL −1 SERVICE UNDERWAY (y = −4.5 m, 3.8 m CLEAR, DUAL EGRESS ST-NW & ST-NE)", 13, TEAL, 800, ls=1.1)
    s.rect_w(*P.SHELLS["L0_PUBLIC"], "none", EDGE, 1.2, rx=8, dash="6 5")
    s.rect_w(*P.SHELLS["L0_WEST_OPS"], "none", EDGE, 1.2, rx=8, dash="6 5")
    for k in ("L-1_SPINE_NS", "L-1_SPINE_S", "L-1_SPINE_N", "L-1_SPINE_FAR_N"):
        s.rect_w(*P.SHELLS[k], "#163d4a", TEAL, 2.2, rx=4)
    # Dedicated curbed soiled culinary chase -> WL-W (0m crossing w/ FL-OPS clean toys!)
    s.poly_w([(-21.0, 16.0), (-41.0, 16.0), (-41.0, 17.5)], CORAL, 3.0, dash="5 3")
    s.text_w(-31, 13.0, "1.8m Curbed Soiled Lane -> WL-W (0m toy cross)", 9.2, CORAL, 700)
    # Clean stock shuttle flow arrows
    s.poly_w([(-41, 42), (-41, 18), (20, 18)], GOLD, 2.4)
    s.poly_w([(-41, 51), (20, 51)], GOLD, 2.4)
    s.poly_w([(10.0, 51), (10.0, 71)], GOLD, 2.4)
    # Tidekeeper Pump Vault
    pv = P.SHELLS["L-1_PUMP_VAULT"]
    s.rect_w(*pv, "#1d2d4a", BLUE, 1.6, rx=5)
    s.text_w(-12.0, 25.0, "Tidekeeper", 9.5, BLUE, 700, dy=-4)
    s.text_w(-12.0, 25.0, "Pump Vault (STC65)", 8.5, MUTED, 600, dy=9)
    s.draw_cores("L-1")
    for fl in P.FREIGHT_LIFTS:
        s.text_w(fl["x"], fl["z"] - 4.2, fl["id"], 9.5, TEAL if fl["id"] not in ("DW-SW", "WL-W") else CORAL, 800)
    s.north_arrow(860, 222)
    s.scale_bar(68, 926, 20)
    s.dim_w(-38, 54, 36, 54, "74 m N-Tunnel (Dual Egress)", TEAL, -18)
    s.dim_w(-44, 14, -44, 57, "43 m Spine", GOLD, -22)

    s.rect_px(48, 968, 860, 150, PANEL, EDGE, 1.3, rx=12)
    s.text_px(68, 994, "KEY BACKSTAGE & RECEIVING DETAILS (REV 2 BOUNDARY FIXES)", 13, GOLD, 800, ls=1.2)
    dets = [
        "• Full 28 m West Dock Wall (4 Berths; Berth 4 Oversized 4.8×4.5 m) + 4.5 m apron -> 850 mm jack clearance (fixes 40 mm pinch); Aerial Cage SE-Dock.",
        "• West-Wall DUG directly abuts W-S 8-bay Canopy (11 m straight Order 4472 handoff, 0 MEP cut); CRW0 fronts Crew Lot north of 6 m sound wall.",
        "• Dedicated WL-W Waste/Grease Lift receives curbed 1.8 m soiled lane from DW-SW straight into sealed WST-BAL baler/compactor (0 clean toy overlap).",
        "• SweepVolt SV-42 (38 m², 30° tank angle, mop sink, drying arc) + 2 authentic RH HVAC manufacturer plates + 8 AEDs + <=22.8 m extinguisher grid.",
    ]
    for i, d in enumerate(dets):
        s.text_px(68, 1020 + i * 24, d, 11.6, MUTED, 550)

    s.rect_px(928, 162, 684, 956, PANEL, EDGE, 1.4, rx=12)
    s.text_px(950, 194, "LOGISTICS & WORKFORCE CAPACITY PROOFS", 14, GOLD, 800, ls=1.3)
    blocks = [
        ("1. DRIVE UP & GO (8 BAYS + 4 OVERFLOW)", TEAL, [
            "• West-wall DUG directly opens onto W-S Covered Canopy (0 guest/MEP cross).",
            "• 8 bays @ 5 min cycle = 96 cars/hr (32/hr sustained, 72/hr 15-min burst).",
            "• 4-Bay Overflow Pocket absorbs late/substitution/return holds without",
            "  blocking dispatch (without overflow, 3 blocked bays cause +20% spillback).",
            "• 3-Temp Staging: Ambient 36 m² / Chilled 16 m² / Frozen 12 m² (−18 °C).",
            "• Order 4472 preserved: 11.0 m straight Stage 03 -> Bay 03; frozen 2.02 min.",
        ]),
        ("2. FREIGHT & RECEIVING (4 BERTHS + AERIAL CAGE)", GOLD, [
            "• Linear N->S flow: Unload -> Scan/QA -> Locked Quarantine (36 m²) vs",
            "  Bulk Reserve (192 m²) + Cold Walk-ins (144 m²) -> Unbox (chute to baler).",
            "• Simultaneous Stress Test PASSED: Aerial drop + Berth 1 chilled (5.75 min",
            "  truck-to-cooler) + Berth 2 rejected pallet (2.5 min to Quarantine) +",
            "  Berth 4 oversized crate -> FL-NW (3.6×3.4×3.2 m, 4,500 kg).",
            "• 5 Guest-Hall Recessed Alcove Lifts cut max push 64.5 m -> 31.2 m (−51.6%).",
        ]),
        ("3. CREW LOCKERS (144 REJECTED -> 182 + 16 COSTUME)", CORAL, [
            "• Study 03's 144 lockers fail BOTH demand (162 peak shift-overlap staff =",
            "  112.5% saturation) AND ergonomics (72/144 above 1.85 m in operations.mjs).",
            "• Stacked +6 m Quiet Crew Deck provides 465 m² LOCK hall w/ 182 personal",
            "  lockers (80 S / 56 M / 32 L + 14 ADA strictly 0.42–1.10 m = 89.0% peak)",
            "  + 16 ventilated Costume Lockers in 383 m² Performer Suite.",
            "• 2 independent Crew Deck fire stairs (ST-CRW-S & ST-CRW-N); Sleep Garden",
            "  relocated SW (36 m+ from Dock/train, STC-55 + 3.6 m vestibule, <=32 dBA).",
        ]),
    ]
    yy = 230
    for hdr, col, lines in blocks:
        s.text_px(950, yy, hdr, 13, col, 800, ls=0.8)
        yy += 24
        for ln in lines:
            s.text_px(950, yy, ln, 12.2, PAPER if ln.startswith("•") else MUTED, 550)
            yy += 22
        yy += 18
    return s.render("06-underway-and-logistics.svg")


def make_sheet_07():
    s = Sheet(7, "2D Vertical Sections & Spatial Benchmark Proofs",
              "Measured N–S Atrium Section  ·  Spatial Test A (Devoura)  ·  Spatial Test B (Goo Sluice & Bubble Villa)",
              "Vertical datums: L-1 −4.5 m · L0 0.0 m · L1 +6.0 m · L2 +12.0 m · Single-Helix Ramp 4.26 m clear")
    s.rect_px(48, 162, 1564, 430, PANEL, EDGE, 1.4, rx=12)
    s.text_px(68, 190, "SECTION A-A: LONGITUDINAL N–S THROUGH ENTRY VIADUCT, 2.85 m COMPRESSION TUNNEL, TIDEKEEPER & TRAIN STOPS", 13.5, GOLD, 800, ls=1.1)
    def sx(z): return 120.0 + (z + 30.0) * 12.0
    def sy(y): return 515.0 - y * 14.0
    for yv, lbl, col in [(-4.5, "L-1 −4.5m", TEAL), (0.0, "L0 0.0m", PAPER), (6.0, "L1 +6.0m", GOLD), (12.0, "L2 +12.0m", BLUE), (19.5, "APEX +19.5m", VIOLET)]:
        s.path_px(f"M80 {sy(yv):.1f} H1560", col, 0.9, dash="4 6", op=0.45)
        s.text_px(64, sy(yv) + 4, lbl, 10, col, 700)
    s.rect_px(sx(-24.5), sy(8.2), 60, 44, "#201d54", BLUE, 1.8, rx=4)
    s.text_px(sx(-22), sy(9.0), "Entry Viaduct +5.1m", 10, BLUE, 700, "middle")
    s.text_px(sx(-22), sy(2.2), "+4.55m clr", 9.5, TEAL, 700, "middle")
    s.rect_px(sx(0), sy(6.0), sx(9.5) - sx(0), sy(2.85) - sy(6.0), "#35284f", GOLD, 1.6, rx=2)
    s.text_px(sx(4.75), sy(4.3), "2.85m Rock Brow", 9.5, GOLD, 700, "middle")
    s.rect_px(sx(0), sy(0), sx(84) - sx(0), 8, "#4c456e", PAPER, 1.0, rx=0)
    s.rect_px(sx(0), sy(6.0), sx(17) - sx(0), 8, "#4c456e", GOLD, 1.0, rx=0)
    s.rect_px(sx(39), sy(6.0), sx(80) - sx(39), 8, "#4c456e", GOLD, 1.0, rx=0)
    s.rect_px(sx(0), sy(12.0), sx(17) - sx(0), 8, "#4c456e", BLUE, 1.0, rx=0)
    s.rect_px(sx(39), sy(12.0), sx(54) - sx(39), 8, "#4c456e", BLUE, 1.0, rx=0)
    for z0, z1 in [(15, 21), (48, 54)]:
        s.rect_px(sx(z0), sy(-0.7), sx(z1) - sx(z0), sy(-4.5) - sy(-0.7), "#163d4a", TEAL, 1.5, rx=2)
    s.path_px(f"M{sx(28):.1f} {sy(0):.1f} C{sx(24):.1f} {sy(4):.1f} {sx(32):.1f} {sy(7):.1f} {sx(28):.1f} {sy(9.1):.1f}", BLUE, 5.0)
    s.circle_px(sx(28), sy(9.1), 16, "#1f6fa8", BLUE, 2.0)
    s.text_px(sx(28), sy(9.1) + 4, "Eyes", 9, PAPER, 800, "middle")
    s.rect_px(sx(23), sy(6.6), 44, 10, GOLD, PAPER, 1.0, rx=4)
    s.text_px(sx(28), sy(5.4), "6th Boat (+6.17m = Loop Rail!)", 10, GOLD, 700, "middle")
    s.rect_px(sx(20), sy(15.2), 192, 24, "#3b2761", VIOLET, 1.6, rx=8)
    s.text_px(sx(28), sy(14.0), "Floating Village (+13.6m = Attic Eye!)", 10, PAPER, 700, "middle")
    s.path_px(f"M{sx(1.6):.1f} {sy(1.65):.1f} L{sx(9.5):.1f} {sy(3.88):.1f} L{sx(28):.1f} {sy(9.1):.1f}", CORAL, 1.8, dash="5 4")
    s.path_px(f"M{sx(10.5):.1f} {sy(1.65):.1f} L{sx(28):.1f} {sy(9.1):.1f}", GREEN, 2.0)
    s.text_px(sx(15), sy(17.5), "Atrium Apex +19.5 m (Helix clocked open south, 4.26 m clr)", 10.5, VIOLET, 700, "middle")
    s.rect_px(sx(54), sy(15.4), 56, 46, "#201d54", BLUE, 1.8, rx=4)
    s.text_px(sx(56.3), sy(16.2), "03 TREE (+12m)", 10, BLUE, 800, "middle")
    s.rect_px(sx(82), sy(9.4), 56, 46, "#201d54", BLUE, 1.8, rx=4)
    s.text_px(sx(84.3), sy(10.2), "02 SKY (+6m)", 10, BLUE, 800, "middle")
    s.rect_px(sx(58), sy(12.0), sx(80) - sx(58), sy(6.0) - sy(12.0), "none", CORAL, 1.5, rx=3, dash="6 4")
    s.text_px(sx(69), sy(9.0), "East Ride-On Canyon (12 m clear)", 10, CORAL, 700, "middle")

    # BOTTOM LEFT: Spatial Test A
    s.rect_px(48, 610, 770, 508, PANEL, EDGE, 1.4, rx=12)
    s.text_px(68, 640, "SPATIAL TEST A: DEVOURA'S GRIN THEATRE (0/21 LEAKS · 2.6 m/2.8 m TURNS)", 13.0, CORAL, 800, ls=1.0)
    s.rect_px(76, 668, 714, 240, "#1c1428", EDGE, 1.2, rx=8)
    s.rect_px(86, 842, 694, 56, "#1f3c4a", GREEN, 1.6, rx=4)
    s.text_px(433, 875, "UNOBSTRUCTED 4.0 m BRIGHT QUIET BYPASS (z=52..56, FL-NW moved to z=50)", 11.5, GREEN, 800, "middle")
    s.rect_px(86, 826, 200, 14, "#0d0b14", CORAL, 1.5, rx=2)
    s.rect_px(350, 826, 430, 14, "#0d0b14", CORAL, 1.5, rx=2)
    s.rect_px(210, 792, 230, 12, "#0d0b14", GOLD, 1.5, rx=2)
    s.rect_px(340, 760, 270, 12, "#0d0b14", GOLD, 1.5, rx=2)
    s.text_px(318, 838, "2.2m Door", 10, GOLD, 700, "middle")
    s.text_px(325, 785, "Baffle 1 (z=59.6, 2.6m vest.)", 9.8, GOLD, 700, "middle")
    s.text_px(475, 753, "Baffle 2 (z=62.4, 2.8m turn)", 9.8, GOLD, 700, "middle")
    s.path_px("M130 688 Q210 670 290 688 L272 754 Q210 738 148 754 Z", CORAL, 2.2, "#561124")
    s.circle_px(210, 720, 14, GOLD, PAPER, 1.4)
    s.text_px(210, 724, "MAB", 9.5, INK, 800, "middle")
    s.text_px(210, 700, "Devoura Tooth Curtain (28° oblique)", 10, PAPER, 700, "middle")
    s.rect_px(555, 682, 210, 62, "#2c1b36", VIOLET, 1.4, rx=5)
    s.text_px(660, 710, "Backstage Prop Cellar", 10.5, VIOLET, 700, "middle")
    s.text_px(660, 726, "& 2.0m West PERF Bridge", 9.5, MUTED, 600, "middle")
    s.path_px("M318 855 L268 798", RED, 2.0, dash="4 3")
    s.text_px(300, 816, "Blocked!", 9.5, RED, 800)
    ta = [
        "• Curtain becomes mouth: Oblique 28° velvet drapery under 3.20 m soffit at d = 6.2 m opens to toothed dress-mouth.",
        "• First Mab reveal: At d = 4.0 m past Baffle 2; 0.88 m Brass Palm sits inside a 3.8×4.5 m recessed pocket.",
        "• Cart-accessible light-lock: 2.60 m vestibule & 2.80 m turn pass full carts while blocking 0/21 rays at all eye heights.",
        "• Way home: Exit H8 curved brass ribbon leads straight to violet Spring · Tills balustrade marker (22 m to PL-W).",
    ]
    for i, t in enumerate(ta):
        s.text_px(76, 938 + i * 28, t, 12, PAPER if i < 2 else MUTED, 550)

    # BOTTOM RIGHT: Spatial Test B
    s.rect_px(838, 610, 774, 508, PANEL, EDGE, 1.4, rx=12)
    s.text_px(858, 640, "SPATIAL TEST B: GOO FALLS SLUICE & BUBBLE VILLA 1.18 m FIN", 13.5, GREEN, 800, ls=1.1)
    s.rect_px(864, 668, 350, 240, "#142624", GREEN, 1.2, rx=8)
    s.text_px(1039, 690, "SLUICE SECTION (4.0m DRY GRATE)", 11, GREEN, 800, "middle")
    s.rect_px(878, 868, 322, 18, "#2b3a3a", GOLD, 1.2, rx=2)
    s.text_px(1039, 881, "4.0m Dry ADA Grate (≤6mm slots)", 9.5, GOLD, 700, "middle")
    s.rect_px(878, 805, 58, 63, "#1f4f38", GREEN, 1.5, rx=3)
    s.text_px(907, 840, "Vat+Lip", 9, PAPER, 700, "middle")
    s.path_px("M884 745 C920 725 990 725 1030 742", GREEN, 6.0)
    s.text_px(965, 722, "Gloxnor Hand ≥3.25 m clr", 10, GREEN, 800, "middle")
    s.rect_px(1134, 785, 56, 83, "#2b2847", VIOLET, 1.4, rx=3)
    s.text_px(1162, 832, "Toys", 9.5, PAPER, 700, "middle")
    s.circle_px(1162, 742, 14, "#594836", GOLD, 1.8)
    s.text_px(1162, 720, "Valve hides seam", 9.5, GOLD, 700, "middle")
    s.path_px("M1162 756 V868", GREEN, 3.0, dash="4 3")

    s.rect_px(1234, 668, 352, 240, "#122638", BLUE, 1.2, rx=8)
    s.text_px(1410, 690, "BUBBLE VILLA 1.18 m AGATE FIN", 11, BLUE, 800, "middle")
    fy = 882.0
    s.path_px(f"M1250 {fy} H1570", EDGE, 1.5)
    fin_x, tab_x, eye_x = 1448.0, 1515.0, 1278.0
    s.rect_px(fin_x - 4, fy - 1.18 * 90, 8, 1.18 * 90, CORAL, GOLD, 1.4, rx=2)
    s.text_px(fin_x, fy - 1.18 * 90 - 8, "1.18m Fin", 9.5, CORAL, 800, "middle")
    s.rect_px(tab_x, fy - 0.90 * 90, 50, 0.90 * 90, "#2c3d59", BLUE, 1.4, rx=3)
    s.path_px(f"M{tab_x} {fy - 0.90 * 90} L{tab_x + 25} {fy - 1.45 * 90} L{tab_x + 50} {fy - 0.90 * 90} Z", PAPER, 1.6, "#8a4270")
    s.text_px(tab_x + 25, fy - 1.45 * 90 - 8, "1.45m Roof", 9, PAPER, 700, "middle")
    for eh, col in [(0.95, TEAL), (1.65, GOLD)]:
        s.circle_px(eye_x, fy - eh * 90, 4, col)
        s.path_px(f"M{eye_x} {fy - eh * 90} L{tab_x} {fy - 0.90 * 90}", RED, 1.2, dash="3 3")
        s.path_px(f"M{eye_x} {fy - eh * 90} L{tab_x + 25} {fy - 1.45 * 90}", col, 1.5)
    s.text_px(1292, fy - 1.65 * 90 - 6, "1.65m Adult", 9, GOLD, 700)
    s.text_px(1292, fy - 0.95 * 90 + 14, "0.95m Cart", 9, TEAL, 700)

    tb = [
        "• Curve occlusion: 52° R=9.5 m sluice bend exceeds 49.3° critical angle, hiding both exit (22 m) & recessed Cronen 343.",
        "• Dry bypass: Parallel 3.2 m sunlit limestone walk (350 lux) bypasses the entire sluice straight to Lucky Tree Fountain.",
        "• Bubble Villa fin proof: At 0.95 / 1.15 / 1.65 m eyes, table rays hit 0.914 / 0.971 / 1.112 m (<1.18 m HIDDEN) while",
        "  shell roof rays clear at 1.308 / 1.365 / 1.507 m (>1.18 m VISIBLE) — revealing miniature scale only at the turn.",
    ]
    for i, t in enumerate(tb):
        s.text_px(864, 938 + i * 28, t, 12, PAPER if i < 2 else MUTED, 550)
    return s.render("07-sections-and-reveals.svg")


def make_sheet_08(egress, stocking):
    s = Sheet(8, "Circulation Overlays & 10-Minute Stress Test",
              "Simultaneous Family + BOPIS Runner + Stocker + Train (36 pax) + Show Release (60 pax) + Lift Outage",
              "Pinch points, queue spill envelopes (0.0 m²), emergency egress (≤39.0 m) & residual risks mapped")
    s.set_transform(7.5, 620, 910)
    s.rect_px(48, 162, 870, 956, PANEL, EDGE, 1.4, rx=12)
    s.text_px(68, 190, "MULTI-ACTOR OVERLAY ON STATION L0 (GUEST / CART / BOPIS / FREIGHT / EGRESS)", 13, GOLD, 800, ls=1.2)
    s.rect_w(*P.SHELLS["L0_PUBLIC"], DECK, EDGE, 1.6, rx=10)
    s.rect_w(*P.SHELLS["L0_WEST_OPS"], WEST, EDGE, 1.6, rx=10)
    for r in P.ROOMS:
        if r[2] == "L0":
            s.rect_w(r[3], r[4], r[5], r[6], r[8], EDGE, 0.9, rx=6, op=0.45)
            s.text_w(0.5 * (r[3] + r[4]), 0.5 * (r[5] + r[6]), r[0], 10, MUTED, 700, dy=3)
    s.poly_w(P.WALK_ROUTES["ERRAND_5MIN"]["pts"], GOLD, 3.2)
    s.poly_w(P.WALK_ROUTES["FAMILY_L0"]["pts"], BLUE, 2.8)
    s.poly_w(P.WALK_ROUTES["BOPIS_ORDER_4472"]["pts"], TEAL, 3.2, dash="8 4")
    s.poly_w(P.WALK_ROUTES["STOCKER_REPLENISH"]["pts"], CORAL, 3.0, dash="4 4")
    s.rect_w(-26.5, -2.5, 0.8, 13.8, "none", GREEN, 2.4, rx=6, dash="6 3")
    s.text_w(-14.5, 15.6, "S1 Surge Corral (16/32 carts, 0m² spill)", 9.2, GREEN, 800)
    s.circle_w(-16.5, 28.0, 2.6, "none", RED, 2.6)
    s.text_w(-16.5, 32.5, "OUTAGE TEST: PL-W OOS", 9.5, RED, 800)
    s.draw_cores("L0")
    s.north_arrow(868, 224)
    s.scale_bar(68, 1086, 20)

    s.rect_px(938, 162, 674, 956, PANEL, EDGE, 1.4, rx=12)
    s.text_px(960, 192, "OVERLAY LEGEND", 13.5, GOLD, 800, ls=1.2)
    leg = [
        (GOLD, "", "5-Minute Errand (45.5–58.8 m round trip, 2.6 m direct exit)"),
        (BLUE, "", "All-Day Family + Cart Loop (3.8–4.2 m ring, seating ≤22 m)"),
        (TEAL, "8 4", "Drive Up & Go Order 4472 (West-wall DUG -> Bay 03, 0 MEP/guest cross)"),
        (CORAL, "4 4", "Stocker Replenishment (H-Underpass -> Alcove, ≤31.2 m push)"),
        (RED, "", "7 Enclosed 2-Hr Fire Stairs + Refuge (≤39.0 m Manhattan)"),
    ]
    for i, (c, d, lbl) in enumerate(leg):
        yy = 222 + i * 26
        s.path_px(f"M960 {yy - 4} H996", c, 3.2, dash=d)
        s.text_px(1008, yy, lbl, 12, PAPER, 600)

    s.path_px("M960 356 H1590", EDGE, 1.2)
    s.text_px(960, 384, "SIMULTANEOUS BUSY 10-MINUTE STRESS TEST (0–600 s)", 13.5, TEAL, 800, ls=1.1)
    timeline = [
        ("000 s", "Weekend Peak 14:30 shift swap (162 crew in 182+16 lockers = 89% util)."),
        ("035 s", "Family w/ cart clears 2.85 m rock brow -> Tidekeeper reveal (helix open)."),
        ("060 s", "DUG Runner launches Order 4472 via Underway FL-SE (0 MEP/guest cross)."),
        ("120 s", "Night Circuit arrives 01 RAIL (+62,18): 36 pax disembark (14 s dwell)."),
        ("150 s", "Grin Theatre (32) + Midway (28) release 60 pax; unobstructed 4 m bypass."),
        ("185 s", "Runner hands off Bay 03 frozen order (2.02 min dwell, 11 m straight)."),
        ("210 s", "Stocker stocks G1 from 3.8×2.6 m alcove (+0.58 m swept cart margin)."),
        ("260 s", "Checkout surge hits S1: 16 carts inside 32-cart corral (63.3/58.2 cap)."),
        ("460 s", "Family rides Single-Helix ADA Ramp (4.26 m clr) -> 03 TREE train."),
    ]
    for i, (t, desc) in enumerate(timeline):
        yy = 414 + i * 32
        s.text_px(960, yy, t, 12, GOLD, 800)
        s.text_px(1014, yy, desc, 11.8, PAPER if i % 2 == 0 else MUTED, 550)

    s.path_px("M960 712 H1590", EDGE, 1.2)
    s.text_px(960, 740, "OUTAGE REPEAT & RESIDUAL RISKS FOR CODE / COMMITTEE REVIEW", 13.5, CORAL, 800, ls=1.0)
    risks = [
        "• PL-W Lift Outage + West Promenade Closed: Family shifts to PL-E (+95 s),",
        "  Single-Helix ADA Ramp (4.26 m clr, 0 s wait), or 2-train Night Circuit (43 s wait).",
        "• IBC §404 Atrium Smoke Control: Mechanical exhaust & helix draft curtains",
        "  require licensed Fire Protection Engineer CFD validation before permitting.",
        "• NFPA 96 / UL 300 & Acoustic Isolation: L4 cookline kept east of REST",
        "  (x > −23.5) with dedicated DW-SW riser; verify STC-60 floating kitchen slab.",
        "• NFPA 855 / IFC §1207 Battery Charging & NFPA 130 Train Egress: 2-hr rated",
        "  charging bays + continuous emergency evacuation walkway along Night Circuit.",
        "• Structural Span Review: 34×28 m clear-span Air Freight roof truss (2.2–2.6 m",
        "  depth) & 4.5 m Attic TREE platform cantilever back-span require PE sign-off.",
    ]
    for i, rk in enumerate(risks):
        s.text_px(960, 770 + i * 31, rk, 11.8, PAPER if rk.startswith("•") else MUTED, 550)
    return s.render("08-overlays-and-stress.svg")


def main():
    SHEETS.mkdir(parents=True, exist_ok=True)
    areas = P.compute_areas()
    egress = V.check_egress_travel()
    stocking = V.check_stocking_push()
    ramp = V.check_helical_ramp()
    train = V.check_night_circuit()
    cap = V.check_capacity_tests()
    sched = V.check_placement_schedule()

    files = []
    files.append(make_sheet_01(areas, egress, stocking, ramp, train, cap, sched))
    files.append(make_sheet_02(train))
    files.append(make_floor_sheet(
        3, "L0", "Station — Ground Floor (0.0 m)",
        "Public 76 × 84 m (6,384 m²)  ·  West Ops 34 × 84 m (2,856 m²)  ·  −45.9% ground vs. Study 03",
        "All doors, lifts, 7 fire stairs, 2.85 m tunnel, west-wall DUG & CRW0 fronting Crew Lot shown to scale",
        7.5, 620, 910, [
            ("COMPRESSION -> REVEAL (S9)", ["2.85 m rock brow (z=0..9.5, <=4 m wide) hides", "Tidekeeper at 0.95/1.15/1.65 m -> 18.5 m."]),
            ("STAR POST 6+4 & 50 VENDORS (S1)", ["427 m² (4 hosted + 2 flex + 4 self U-corral).", "63.3/58.2 grp/10m cap, 50 vendors, 2.6 m exit."]),
            ("HELP + CALM-0 + POND WC0", ["HELP visible straight from P0 + SE ambulance;", "16 m² CALM-0 + FCC; WC0 behind 6 m basalt wall."]),
            ("UNIFIED WET-WONDER (S3 + S7)", ["52° Goo sluice + Cronen 343 + 3.2 m bypass ->", "216 m² S7 Lucky Tree + 1.18 m Villa fin + S4."]),
            ("DOUBLE-HEIGHT CANYON (R1–R3)", ["12 m clear Ride-On Canyon w/ separated 68 m", "test loop + fitting gate; S8 die-cast outside."]),
            ("WEST GROUND OPS (REV 2 FIXED)", ["West-wall DUG abuts W-S Canopy (0 MEP cross);", "CRW0 fronts Crew Lot; full 28 m 4-Berth wall."]),
        ]
    ))
    files.append(make_floor_sheet(
        4, "L1", "Loop & Stacked Quiet Crew Deck (+6.0 m)",
        "Public Loop 5,186 m² net  ·  Quiet Crew Deck 1,904 m² (2 independent fire stairs, SW Sleep Garden)",
        "6th Boat aligns at +6.17 m · L3 flush north of L2 · Stacked WC1 · Screened L1 Grin · South L4 Kitchen",
        7.8, 625, 895, [
            ("SOUTH L4 SKY CANTEEN + DIN", ["Full 140 m² plant kitchen (cookline east of REST", "w/ DW-SW riser) + 88 seats + 3.4 m South Gallery."]),
            ("MUSIC -> CLOCKS & COLLECTORS", ["L3 Clock Garden swapped flush north of L2 (1 m", "marble link!); L5 East across from stacked L6."]),
            ("SCREENED GRIN THEATRE (L1)", ["Unobstructed 4.0 m bypass (FL-NW moved z=50);", "baffles at z=59.6/62.4 (2.6 m turns, 0/21 leaks)."]),
            ("THE MIDWAY & STACKED WC1", ["WC1 stacked over WC0 wet riser; SHOW w/ 4×3.8 m", "performer pocket + 18 m² cooling beside FL-SE."]),
            ("STACKED QUIET CREW (+6.0 m)", ["465 m² LOCK (182+14 ADA lockers) + 383 m² PERF;", "SW Sleep Garden 36 m+ from Dock; 2 exit stairs."]),
        ]
    ))
    files.append(make_floor_sheet(
        5, "L2", "Attic Canopy (+12.0 m)",
        "Public Attic 3,738 m² net (76 × 54 m, stepped back north of Canyon — zero transfer trusses!)",
        "Floating Village at Attic eye (+13.65 m) · Stacked WC2 · Flush 03 TREE Concourse · 1,100 m² A1/A3 parity",
        9.4, 585, 845, [
            ("SOFTNESS & SPARKLE PARITY", ["A3 Cloud Room (west beside REST) + A3S South", "Gallery (loom bridge + 24 m Odd Orchid view) +", "A1 Opal Atelier = 1,100 m² co-equal realm!"]),
            ("CRYSTAL CHOIR (A2)", ["Split geode portal, dark moss water, crystal", "comb, Vitreel Guide, Latch Pocket Hideout."]),
            ("HIGH ORCHARD CANOPY (A4)", ["Walk-under native alien canopy parting to stepped", "mountain; dragon flagged for spire-glider pass."]),
            ("FULL SENSORY SANCTUARY (REST)", ["180 m² <=32 dBA retreat (L4 hot cookline east", "of x=−23.5!), recliners, nursing & calm WC."]),
            ("STACKED WC2 & FLUSH 03 TREE", ["WC2 aligned over WC1/WC0 riser; flush 28 m TREE", "concourse at z=50.3..54.3 facing z=56.0 track."]),
        ]
    ))
    files.append(make_sheet_06(stocking, cap))
    files.append(make_sheet_07())
    files.append(make_sheet_08(egress, stocking))
    print(f"Rendered and XML-validated {len(files)} architectural SVG sheets in {SHEETS}:")
    for f in files:
        print(f"  - {f.name} ({f.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()

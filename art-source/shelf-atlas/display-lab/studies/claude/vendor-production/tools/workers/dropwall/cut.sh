#!/usr/bin/env bash
# Drop Wall loose cutout (#19 / #21 check). Run from the repo root:
#   PY=<python with Pillow, numpy, OpenCV> art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/dropwall/cut.sh
# Polygon-seeded GrabCut via tools/cutout.py --mode poly, then keep_main.py drops
# detached slivers. All coordinates are master px (1248x832).
set -euo pipefail
PY=${PY:-python3}
V=art-source/shelf-atlas/display-lab/studies/claude/vendor-production
M=art-source/shelf-atlas/display-lab/studies/neon/vendor-art/03-racing-mech-construction/break-form-block-wall/break-form-block-wall_master.jpg
O=$V/derivatives/faces/gear__break-form-block-wall/cutout
D=$V/tools/workers/dropwall
# subject: tilted top block, B, orange joint, F
POLY=260,160,575,58,598,76,602,112,655,111,730,126,790,144,860,170,906,214,908,305,859,307,859,357,908,358,908,451,859,453,859,579,740,591,706,600,684,630,268,632,264,222,264,187
JOINT=589,217,630,218,651,246,674,266,676,292,678,300,661,360,649,400,666,445,686,480,700,520,700,594,684,598,684,525,661,486,633,440,624,400,638,355,656,300,631,266,621,236,589,224
EXCAVATOR=682,240,690,230,725,217,735,187,760,180,780,175,820,150,835,125,875,105,910,105,935,120,935,265,915,235,895,210,880,192,860,187,800,222,780,226,780,246,773,290,773,336,760,341,720,336,695,311,682,281
$PY $V/tools/cutout.py "$M" "$O/wall.png" --mode poly --pad 12 --feather 0.7 --choke 1 \
  --poly "$POLY" \
  --fg-poly "$JOINT" \
  --fg-poly 278,175,568,78,592,92,598,140,288,212 \
  --fg-poly 282,232,404,232,404,612,282,612 \
  --fg-poly 282,232,596,232,596,300,282,300 \
  --fg-poly 282,372,596,372,596,452,282,452 \
  --fg-poly 282,520,596,520,596,600,282,600 \
  --fg-poly 610,122,720,132,720,205,610,205 \
  --fg-poly 790,226,898,226,898,298,790,298 \
  --fg-poly 785,345,850,345,850,356,785,356 \
  --fg-poly 690,366,898,366,898,442,690,442 \
  --fg-poly 706,458,850,458,850,572,706,580 \
  --bg-poly 420,316,498,316,498,363,420,363 \
  --bg-poly 420,466,497,466,497,511,420,511 \
  --bg-poly "$EXCAVATOR" \
  --report "$O/wall-cutout-report.json"
$PY $D/keep_main.py "$O/wall.png"

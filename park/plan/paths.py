"""Every folder the plan reads from or writes to, in one place."""
from pathlib import Path
PARK=Path(__file__).resolve().parents[1]
REPO=PARK.parent
DATA,ASSETS,SRC,DOCS=PARK/'data',PARK/'assets',PARK/'src',PARK/'docs'
RESEARCH=REPO/'docs/plans/park'          # product and shelf studies the merchandise plan starts from

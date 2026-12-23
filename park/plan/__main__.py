"""python3 -B -m plan   writes data/layout.json"""
from .build_layout import lay_out_park
from .layout_kit import write
lay_out_park()
write()

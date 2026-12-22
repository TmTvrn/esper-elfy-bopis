"""Outdoors, metres on the site plane (y 0 is the plaza). Owner of this file: whoever builds the arrival. Level name for outdoor things is '0'."""
from plankit import *
def lay():
    # Somewhere to stop and watch the closing show over the roof, clear of the fire lane.
    for x in (-24,-28.5,-33):put('bench_out','','0',x,-11.6,NORTH,y=-.01)
    for x in (-21.3,-35.7):put('bin1_out','','0',x,-11.6,y=-.01)

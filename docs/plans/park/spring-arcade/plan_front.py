"""Level 0 from the front door to the spring and the west plaza. Owner of this file: the Front seat."""
from plankit import *
def lay():
    area=guest('0').intersection(unary_union([box(-40,0,13,41),box(-40,41,-14,52.5)]))
    land('tide','0',area,ceil=5.62,drop=.5)

"""Level 0 north of the spring and east of x 13. Owner of this file: the North seat."""
from plankit import *
def lay():
    area=guest('0').difference(unary_union([box(-40,0,13,41),box(-40,41,-14,52.5)]))
    land('tide','0',area,ceil=5.62,drop=.5)

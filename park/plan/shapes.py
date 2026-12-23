"""Boxes and floor shapes. A box is [west,south,width,depth] in metres, x east and z north; a shape is a shapely area."""
from shapely.geometry import box

def box_shape(b):
    """The area a box covers."""
    x,z,w,d=b
    return box(x,z,x+w,z+d)
def box_round(g):
    """The smallest box round a shape."""
    x,z,X,Z=g.bounds
    return [x,z,X-x,Z-z]
def center(b):return (b[0]+b[2]/2,b[1]+b[3]/2)
def corners(line):
    """Corner list of a closed edge, without the closing point."""
    return [[round(x,3),round(z,3)] for x,z in list(line.coords)[:-1]]
def polygons(g):
    """The polygons of a shape that are more than a sliver."""
    return [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>.05]

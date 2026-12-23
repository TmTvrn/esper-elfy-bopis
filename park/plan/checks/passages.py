"""Whether a cart, a pram or a wheelchair gets through: past every placed thing, and from the doors to every stop."""
from functools import cache
import numpy as np
from shapely import prepare
from shapely.geometry import LineString, Point
from shapely.ops import nearest_points, unary_union
from shapely.strtree import STRtree
from ..layout_kit import footprint, props
from ..modelled_rooms import LEVEL_HEIGHT, exits, floor_slab, solids, spring
from ..shapes import box_shape
from .floors import KINDS, LEVEL_NAMES, guest_side, guest_street, obstacles_on, shut_solids

PASS_WIDTH=1.2          # metres left beside every thing for a cart, a pram or a wheelchair
NEAR,FAR=4.5,11   # how close a thing has to be to a way, and how far round the detour may go

@cache
def surroundings():
    """Every thing put down on the floor, its footprint, and the free floor within FAR metres of it as if it were not there."""
    out=[]
    for l in LEVEL_HEIGHT:
        slab=floor_slab(l).difference(spring) if l=='0' else floor_slab(l);edge=slab.buffer(.3);prepare(edge)
        fixed=[box_shape(q['b']) for q in solids if q['l']==l and q['solid']]
        placed=[(p,g) for p,g in ((p,footprint(p)) for p in props if p[1]==l and p[5]>=0) if g and edge.covers(g) and g.within(edge)]
        every=fixed+[g for _,g in placed];tree=STRtree(every)
        for i,(p,g) in enumerate(placed):
            big=Point(p[2],p[3]).buffer(FAR)
            out.append((p,g,slab.intersection(big).difference(unary_union([every[j] for j in tree.query(big) if j!=len(fixed)+i]))))
    return out
def pinched_ways(width=PASS_WIDTH):
    """Things that close a way through: a body this wide passed here before the thing stood there, and now has no way round nearby."""
    pieces=lambda g:[q for q in getattr(g,'geoms',[g]) if q.area>.05]
    found=[]
    for p,g,free in surroundings():
        c=Point(p[2],p[3]);after=pieces(free.difference(g).buffer(-width/2+.001))
        if len(after)<2:continue          # the way is still in one piece
        rim=c.buffer(NEAR-width/2-.12).exterior.buffer(.1)
        for a in pieces(free.intersection(c.buffer(NEAR)).buffer(-width/2+.001)):
            sides=[s for s in ({n for n,q in enumerate(after) if q.intersection(w).area>.01} for w in pieces(a.intersection(rim))) if s]
            if len(sides)>1 and not set.intersection(*sides):found.append((f'leaves less than {width} m to pass',p));break
    return found

WAY_WIDTH=.9            # metres free on the whole way from the doors to every stop, and past every thing put down later
CORNER_AREA=5          # square metres: a smaller piece of floor with nothing to use on it is a corner, not a way
def check_ways(width=WAY_WIDTH,show=False):
    """Walks a body this wide from the doors, lifts and stairs of each level. Finds guest floor it cannot get to, shelves and
    things it cannot come up to, and things put down later that close a way through."""
    found=[];spot=lambda p:[round(p.x,1),round(p.y,1)]
    parts=lambda g:[q for q in getattr(g,'geoms',[g]) if q.area>1e-4]
    for l in '012G':
        space=guest_side(l);free=space.difference(unary_union(shut_solids(l)+obstacles_on(l)));guests=guest_street(l)
        doors=[Point(u,v) for u,v,_ in exits[l].values() if u>-40.5]
        def reached(w):                                                # the floor a body of width w walks on, joined to a door
            ok=parts(free.buffer(-w/2,quad_segs=4));main=[q for q in ok if any(q.distance(d)<1.5 for d in doors)]
            return main,[q for q in ok if not any(q is m for m in main)]
        main,rest=reached(width);all_=unary_union(main)
        def tight(p):                                                  # how wide the way there really is, and where a wide body has to stop
            at=nearest_points(p,all_);at=spot(LineString([at[0],at[1]]).centroid if at[0].distance(at[1])>.01 else at[0])
            for w in np.arange(width-.05,.25,-.05):
                if any(q.distance(p)<w/2+.3 for q in reached(w)[0]):return f'{w:.2f} m',at
            return 'less than 0.30 m',at
        for q in rest:                                                 # floor cut off
            whole=q.buffer(width/2).intersection(guests)
            if whole.area<(.5 if show else CORNER_AREA):continue
            w,at=tight(q);found.append((f'{LEVEL_NAMES[l]}: {whole.area:.0f} m2 of guest floor lie behind a gap of {w}, needed {width} m',at)+((spot(q.representative_point()),) if show else ()))
        for q in solids:                                               # shelves nobody that wide can come up to
            if q['l']!=l or q['k']!='run' or not box_shape(q['b']).intersects(space):continue
            if all_.distance(box_shape(q['b']))>width/2+.3:w,at=tight(box_shape(q['b']));found.append((f"{LEVEL_NAMES[l]}: shelf {q['tag']} can only be reached through {w}, needed {width} m",at))
        for p in props:                                                # placed things a guest uses
            k=p[0].rsplit('_',1)[0]
            if p[1]!=l or not any(k in v for v in KINDS.values()) or k=='clock' or not (g:=footprint(p) or Point(p[2],p[3]).buffer(.15)).intersects(guests):continue
            if all_.distance(g)>width/2+.3:w,at=tight(g);found.append((f'{LEVEL_NAMES[l]}: {p[0]} can only be reached through {w}, needed {width} m',at))
    found+=[(f'leaves less than {width} m to pass',p) for _,p in pinched_ways(width)]
    return found

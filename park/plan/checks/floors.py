"""What every walking check starts from: the floor of a level, what is fixed on it, what stands in the way, and where guests may be."""
from shapely.geometry import LineString, box
from shapely.ops import unary_union
from ..layout_kit import back_wall, footprint, props, walls
from ..modelled_rooms import floor_slab, rooms, shafts, solids, spring
from ..shapes import box_shape

def obstacles_on(l):
    """Everything a body has to go round on a level: shelves, room backs, tucked chairs, the Grin's shell and placed things."""
    obstacles=[box_shape(s['b']) for s in solids if s['l']==l and s['solid']]
    # Model the same end returns, recessed stage sides and chair backs as the WebGL pass.
    for k,r in rooms.items():
        if r['level']!=l or k in ('S7','SD','L4','CAFE','DOCK','BACK','DIN','S3','L1') or 'back' in r.get('off',()) or r.get('new'):continue
        obstacles.append(box_shape(back_wall(k)))
    for s in solids:
        if s['l']!=l or s['k']!='table' or s['p']=='PLAY':continue
        x,z,w,d=s['b']
        tuck=.60
        obstacles.append(box(x,z-tuck,x+w,z+d+tuck))
    if l=='G':obstacles += [box(-40,60,-39.88,78),box(-40,81,-39.88,82),box(-40,81.88,-20,82),
                           box(-20.12,60,-20,69.7),box(-20.12,72.3,-20,82)]
    if l=='G':obstacles += [box(-40,60,-32,60.3),box(-28,60,-20,60.3)]
    # Lamps, seats, bins and planters from the plan.
    obstacles+=[g for g in (footprint(p) for p in props if p[1]==l) if g]
    return obstacles
def shut_solids(l):
    """Walls, towers and tall solids. Land fronts and party walls have their openings as gaps between them; a tower is shut to the floor beside it."""
    return ([LineString([w['a'],w['b']]).buffer(.12,cap_style=2) for w in walls if w['level']==l and w.get('y',0)<1.2]
        +[box_shape(b) for (a,k),b in shafts.items() if a==l]
        +[box_shape(q['b']) for q in solids if q['l']==l and q['solid'] and q['h']>1.6])
def guest_side(l):
    """The slab on the guests' side of the wall, without the water of the spring."""
    space=floor_slab(l).intersection(box(-40,0,40,90))
    return space.difference(spring) if l=='0' else space

KINDS=dict(bin=('bin','bin1'),seat=('bench','perch'),water=('water',),map=('map',),safety=('safety','aed'),aed=('aed',),clock=('clock',))  # the defibrillator cabinet holds an extinguisher too
LEVEL_NAMES=dict(zip('012G',('Station','Loop','Attic','Grin')))
HALLS={'S3','L1','PARADE','NOOK','REST','DIN'}      # courts and halls: their whole floor counts as street
CREW_ROOMS={'STAGE','HATCHN','LANE1'}                      # crew only
STAFF={'1':((-35.6,10.9,-22.2,12.3),(-22.3,0,-17.7,12.3))}        # behind the chilled cases and the counter of the Canopy Market: cooks only
def guest_street(l):
    """The floor where every limit must hold. A shop with a front and a floor of its own counts from its door."""
    shops=[box_shape(r['b']) for k,r in rooms.items() if r['level']==l and (k in CREW_ROOMS or k not in HALLS and 'floor' not in r.get('off',()))]
    shops+=[box(*b) for b in STAFF.get(l,())]
    return floor_slab(l).intersection(box(-40,0,40,90)).difference(unary_union(shops).buffer(.05)) if shops else floor_slab(l)

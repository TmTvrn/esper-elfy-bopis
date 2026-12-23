"""Every small thing of the plan: on real floor, clear of its neighbours and the walks, within reach, and in nobody's way."""
from shapely.geometry import LineString
from shapely.strtree import STRtree
from ..layout_kit import footprint, props, walks
from ..modelled_rooms import floor_slab, solids
from ..shapes import box_shape
from .passages import check_ways, pinched_ways
from .reach import check_rail_station, check_reach

def close(a,b):
    """Index pairs of (name, shape) lists whose boxes touch, in the order of the lists."""
    if not a or not b:return []
    return sorted(zip(*STRtree([g for _,g in b]).query([g for _,g in a]).tolist()))
def check_small_things(strict=False):
    """Every placed thing stands on real floor, clear of walls, shelves and its neighbours, and nothing needed is far away."""
    faults=[]
    for l in '012':
        slab=floor_slab(l).buffer(.02);built=[(q['k']+' '+q['tag'],box_shape(q['b'])) for q in solids if q['l']==l and q['solid']]
        placed=[(p,footprint(p)) for p in props if p[1]==l and p[5]>=0 and p[3]>-14]          # things set below the floor finish, or south of the front walk, stand outdoors
        placed=[(p,g) for p,g in placed if g]
        hits={}
        for i,k in close(placed,built):hits.setdefault(i,[]).append(k)
        for i,(p,g) in enumerate(placed):
            if g.difference(slab).area>.02 and not(p[2]>40.3 and p[3]<55):faults.append(('off the floor',p))    # the Rail gardens
            for k in hits.get(i,()):
                name,solid=built[k]
                if g.intersection(solid).area>.02:faults.append(('stands in '+name,p));break
        for i,j in close(placed,placed):
            if i<j and placed[i][1].intersection(placed[j][1]).area>.02:faults.append(('stands in '+placed[j][0][0],placed[i][0]))
        for w in walks:
            if w['level']!=l:continue
            path=LineString(w['path']+([w['path'][0]] if w.get('closed',True) else []))
            lane=path.buffer(1.3,join_style=2)
            for _,k in close([(None,lane)],built):
                n,b=built[k]
                if lane.intersection(b).area>.05:faults.append((f'{n} blocks a walk',l,[round(v,1) for v in lane.intersection(b).centroid.coords[0]]))
            for _,k in close([(None,lane)],placed):
                p,g=placed[k]
                if lane.intersection(g).area>.05:faults.append(('blocks a walk',p))
            if lane.difference(slab).area>.05:faults.append(('walk leaves the floor',l,[round(v,1) for v in lane.difference(slab).centroid.coords[0]]))
    found,_=check_reach(True);faults+=found
    faults+=check_rail_station()
    faults+=pinched_ways()+check_ways()
    for f in faults:print('small things:',*f)
    print(len(props),'small things,',len(faults),'faults')
    if strict:assert not faults
    return faults

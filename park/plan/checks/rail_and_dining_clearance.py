"""Check the arrival arch, service interlock and dining aisles in the colour study.
A paper timing test at the proposed headway. No external equipment is controlled.
"""
from itertools import pairwise
from math import dist, sqrt
from shapely.geometry import LineString, Point
from .. import railway
from ..build_layout import lay_out_park
from ..modelled_rooms import rooms, solids
from ..shapes import box_shape

def check_rail():
    track=railway.TRACK
    parts=[LineString([a[:2],b[:2]]) for a,b in pairwise(track)]
    arc=[0.]
    for part in parts:
        arc.append(arc[-1]+part.length)
    # Lowest end within swept distance of the arch cap, including both fascia and sign.
    cap=box_shape([-11,-23.55,22,3.05])
    reserve=min(min(track[i][2],track[i+1][2])-1.101-3.755
                for i,p in enumerate(parts) if p.distance(cap)<=2.251)
    assert reserve>0, reserve
    print('Arch reserve above fascia',round(reserve,3))
    cage=box_shape(next(q['b'] for q in solids if q['k']=='cage'))
    print('Cage to swept rail',round(min(g.distance(cage) for g in parts)-2.251,3))

    # Distance and passage time from RAIL departure. Low acceleration near each stop.
    start=[min(range(len(track)),key=lambda i:dist(track[i],s)) for s in railway.STOPS.values()]
    bounds=[arc[i] for i in start]+[arc[-1]+arc[start[0]]]
    def elapsed(x,length):
        # Five-second acceleration, then the matching brake over the last ten metres.
        if x<10:return sqrt(2*x/.8)
        if length-x<10:return length/4+5-sqrt(2*max(0,length-x)/.8)
        return x/4+2.5
    clock=0
    for leg,(a,b) in enumerate(pairwise(bounds)):
        if leg==1:
            # Keep the entire train out of a 6 m buffer beyond the swept envelope.
            near=[i for i,p in enumerate(parts) if p.distance(cage)<=8.251]
            lo,hi=arc[min(near)]-10.3,arc[max(near)+1]+10.3
            assert a<lo<hi<b
            close=clock+elapsed(lo-a,b-a)-10
            release=clock+elapsed(hi-a,b-a)+10
        clock+=(b-a)/4+5+30
    headway=clock/2
    assert 0<close<release<clock and 0<release-close<headway
    # Never start an assumed 45 s cycle unless the whole interval is granted.
    def grant(t,known=True,gate=True,occupied=False):
        return (known and gate and not occupied and
                (t-release)%headway + 45 <= headway-(release-close))
    assert grant(release) and not grant(close) and not grant(close-20)
    assert not grant(release,known=False) and not grant(release,gate=False)
    assert not grant(release,occupied=True)
    assert all(not grant(close+k/10) for k in range(int((release-close)*10)))
    print('Pass lock, headway, unlocked, latest start relative to release',
          [round(x,2) for x in [close,release,headway,headway-release+close,headway-release+close-45]])

def check_dining():
    for area,n in [('DIN',9),('CAFE',4)]:
        tables=[s['b'] for s in solids if s['p']==area and s['k']=='table']
        assert len(tables)==2*n
        shapes=[box_shape([x,z-.60,w,d+1.20]) for x,z,w,d in tables]
        along=min(g.distance(h) for g,h in pairwise(shapes[:n]))
        between=min(g.distance(h) for g,h in zip(shapes[:n],shapes[n:]))
        print(area,'side gap, cross aisle',round(along,2),round(between,2))
        assert min(along,between)>=(2.09 if area=='DIN' else 1.39)
        assert all(box_shape(rooms[area]['b']).covers(g) for g in shapes)

if __name__=='__main__':
    lay_out_park()
    check_rail()
    check_dining()

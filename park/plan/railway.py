"""The Night Circuit: track, stops, platforms and the places outside. Metres, x east, z north, y up.
Copied from docs/plans/park/astra-floorplan/transit.py, which stays as the record of that study."""
from itertools import combinations
from math import atan2, ceil, cos, degrees, dist, hypot, radians, sin, sqrt
from shapely.geometry import LineString, Point, box
from shapely.strtree import STRtree

STOPS = dict(RAIL=(70,18,0), SKY=(0,90,6), TREE=(0,60,12))
PLATFORMS = dict(RAIL=(62,68,4,32), SKY=(-14,14,84,88), TREE=(-14,14,54,58))
CIRCLES = dict(Luna=(34,-68,18), Wheel=(116,-42,14))
SITE = dict(Motor=(-58,-8,-37,-15), Drop=(-63,-30,-13,-6), Air=(12,28,-17,-1),
            DUG=(-94,-70,0,32), Crew=(-143,-70,33,55), Apron=(-112,-70,56,84),
            Cage=(-57,-41,66,82), Coral=(44,60,22,32), Moon=(44,60,36,52),
            Dock=(20,38,-40,-27), Walk=(-8,8,-36,0), Veranda=(40,62,13,19),
            Bridge=(-14,14,80,84), Shelf=(40,44,0,55),
            Road=(-150,-58,-29,-21), Taxi=(-150,-63,-13,-6),
            Pickup=(-150,-94,23,30), Return=(-150,-94,1,8),
            Staff=(-150,-143,40,48), Freight=(-150,-112,65,75))
STALLS = {}
for name, count, end, z in [('G',15,-11,-35), ('C',21,-74,34)]:
    for row in range(2):
        x = end
        for i in range(count):
            w = 5 if i == 0 else 3
            low = z + row*14
            STALLS[f'{name}{i+row*count+1:02d}'] = x-w,x,low,low+6
            x -= w
for i in range(8):
    STALLS[f'Bay{i+1:02d}'] = (-79,-73,i*4,i*4+4)
for i in range(4):
    STALLS[f'Hold{i+1}'] = (-94,-88,9+i*3,12+i*3)
    STALLS[f'Berth{i+1}'] = (-84,-70,57+i*7,62+i*7)

# Each run starts and ends on a level tangent. Exact plan primitives precede
# tessellation. Arc tuple = centre x,z, radius, entry/exit polar degrees.
def reverse_bend(x,z,offset):
    dx = -sqrt(40**2-offset**2)
    a = degrees(atan2(offset,dx))
    if offset < 0:
        return [(x,z,20,-90,a), (x+dx,z+offset,20,a+180,270)]
    return [(x,z,20,90,a), (x+dx,z+offset,20,a-180,-270)]

RUNS = [
    (0,0,[(70,32)]),
    (6,8,[(70,68),(48,68,22,0,90),(14,90)]),
    (6,0,[(-14,90)]),
    (12,10,[(-50,90), *reverse_bend(-50,110,-30), (-74,60)]),
    (12,0,[(-14,60),(14,60),(44,60)]),
    (5.7,10,[(74,60),(74,38,22,90,0),(96,-22),(74,-22,22,0,-90),
             (-10,-44), *reverse_bend(-10,-64,22), (0,-22)]),
    (0,4,[(48,-22),(48,0,22,-90,0),(70,4)])
]

def arc(seg,t):
    x,z,r,a,b = seg
    ang = radians(a+t*(b-a))
    return (x+r*cos(ang),z+r*sin(ang)), (ang+radians(90 if b>a else -90))

def alignment():
    pos,heading,y = (70,4), radians(90), 0
    track, grades, radii = [(*pos,y)], [], []
    for target,ease,segments in RUNS:
        run, length = [], 0
        for seg in segments:
            if len(seg)==2:
                dx,dz = seg[0]-pos[0],seg[1]-pos[1]
                size = hypot(dx,dz)
                start = end = atan2(dz,dx)
            else:
                p,start = arc(seg,0)
                assert dist(p,pos)<1e-7
                end = arc(seg,1)[1]
                radii.append(seg[2])
                size = abs(radians(seg[4]-seg[3]))*seg[2]
            assert cos(start-heading)>1-1e-10,seg
            heading = end
            n = ceil(size/.25)
            for i in range(1,n+1):
                t = i/n
                pt = (pos[0]+dx*t,pos[1]+dz*t) if len(seg)==2 else arc(seg,t)[0]
                run.append((*pt,length+size*t))
            length += size
            pos = run[-1][:2]
        assert 2*ease < length
        slope = (target-y)/(length-ease)
        grades.append(abs(slope)*100)
        for x,z,s in run:
            h = s-ease/2
            if s<ease:
                h = s*s/(2*ease)
            elif s>length-ease:
                h = length-ease-(length-s)**2/(2*ease)
            track.append((x,z,y+slope*h))
        y = target
    assert dist(track[0],track[-1])<1e-7 and sin(heading)>1-1e-10
    return track,max(grades),min(radii)

TRACK,GRADE,RADIUS = alignment()
LENGTH = sum(dist(a,b) for a,b in zip(TRACK,TRACK[1:]))

def rect(r):
    x,X,z,Z = r
    return box(x,z,X,Z)

def verify():
    assert GRADE<=7 and RADIUS>=18
    # Full corridor includes vehicle, curvature throw, lateral restraint and
    # dimensional allowance. Add 1 mm for <=0.25 m chords on R20 arcs.
    half,down,up = 2.251,1.101,3.701
    parts = [LineString([a[:2],b[:2]]) for a,b in zip(TRACK,TRACK[1:])]
    tree = STRtree(parts)
    bounds = [(min(a[2],b[2])-down,max(a[2],b[2])+up) for a,b in zip(TRACK,TRACK[1:])]
    chain = [0.]
    for line in parts:
        chain.append(chain[-1]+line.length)
    def check(label,shape,top,extra=0):
        gap = min((bounds[i][0]-top for i in tree.query(shape,predicate='dwithin',distance=half+extra)),default=None)
        if gap is not None:
            print(label,'vertical reserve',round(gap,3))
            assert gap>0, (label,gap)
        else:
            print(label,'lateral reserve',round(min(p.distance(shape) for p in parts)-extra-half,3))
    for label,(x,z,r) in CIRCLES.items():
        check(label,Point(x,z),100,r)
    for label,area in SITE.items():
        top = dict(Air=100,Cage=100,Apron=5,Freight=5,Bridge=9.8,Walk=3.2,
                   Dock=4.5,Motor=3.8,Road=3.8,Taxi=3.8).get(label,6)
        check(label,rect(area),top)
    for label,area,top in [('West',(-70,-40,0,56),12), ('South',(-40,40,0,56),20),
                           ('North',(-40,40,56,82),10.5), ('Dock roof',(-70,-40,56,84),10.5)]:
        check(label,rect(area),top)
    for tag,area in STALLS.items():
        owner = ('DUG' if tag.startswith(('Bay','Hold')) else 'Apron' if tag.startswith('Berth')
                 else 'Motor' if tag.startswith('G') else 'Crew')
        assert rect(SITE[owner]).covers(rect(area)), tag
    for a,b in combinations(STALLS,2):
        assert rect(STALLS[a]).intersection(rect(STALLS[b])).area == 0,(a,b)
    for a,b in combinations(SITE,2):
        # Shelf and veranda are a common accessible concourse.
        assert {a,b}=={'Shelf','Veranda'} or rect(SITE[a]).intersection(rect(SITE[b])).area==0,(a,b)
    for tag,area in PLATFORMS.items():
        face = rect(area)
        x,z,y = STOPS[tag]
        assert face.distance(Point(x,z))==2
        straight = [parts[i] for i in tree.query(face,predicate='dwithin',distance=half)]
        for i in tree.query(face,predicate='dwithin',distance=half):
            for X,Z,Y in TRACK[i:i+2]:
                assert abs(Y-y)<.02 and (abs(X-x) if tag=='RAIL' else abs(Z-z))<.001
        assert sum(parts[i].length for i in tree.query(face,predicate="dwithin",distance=2.000001) if all(abs(Y-y)<1e-8 for X,Z,Y in TRACK[i:i+2]))>=27.999
        assert min(p.distance(face) for p in straight)>1.85

    margin,cross = 1e6,set()
    for i,j in tree.query(parts,predicate='dwithin',distance=2*half).T:
        if j<=i: continue
        ds = chain[j]-chain[i]
        if min(ds,chain[-1]-ds)<6: continue # contiguous local tube
        lo,hi = bounds[i]
        l,h = bounds[j]
        margin = min(margin,max(lo-h,l-hi))
        p = parts[i].intersection(parts[j])
        if not p.is_empty: cross.add((round(p.centroid.x,2),round(p.centroid.y,2)))
    print('crossings',cross,'minimum nonlocal vertical margin',round(margin,3))
    assert margin>0
    print('plan, slope length, grade %, radius',chain[-1], LENGTH,GRADE,RADIUS)
    indices = [min(range(len(TRACK)),key=lambda i: dist(TRACK[i],p)) for p in STOPS.values()]
    spans = [chain[i] for i in indices]
    legs = [b-a for a,b in zip(spans,spans[1:]+[spans[0]+chain[-1]])]
    times = [s/4+4/.8 for s in legs]
    lap = sum(times)+90
    print('legs, running seconds, lap, pph',legs,times,lap,36*7200/lap)

"""Reproduce the committee checks. No reads of a previous pass report."""
from routes import *
from itertools import combinations
import csv, subprocess, sys
import transit

def check():
    count=0
    for l in floors:
        pieces=rooms[l]|cores[l]
        assert len(pieces)==len(rooms[l])+len(cores[l])
        for k,g in pieces.items():
            assert g.is_valid and g.area>0 and g.difference(slabs[l]).area<1e-7,(l,k)
            if l==0 and k!='S9':assert not eye.intersects(g), k
        for (j,a),(k,b) in combinations(pieces.items(),2):
            assert a.intersection(b).area<1e-7,(l,j,k)
            count+=1
        if l!=-1:
            for k,g in lobbies.items():
                assert g.difference(commons(l)).area<1e-7,(l,k)
        for k,(host,g) in fittings[l].items():
            assert g.difference(rooms[l][host]).area<1e-7,(l,k,'host',host)
        for (j,(_,a)),(k,(_,b)) in combinations(fittings[l].items(),2):
            assert a.intersection(b).area<1e-7,(l,j,k)
            count+=1
    print('disjoint pairs',count)
    return count

INNER,RUN,FLAT,THICK=11.2,7.35,1.85,.35
STEP=RUN+FLAT
CLOCK=-70
def height(s):
    n,q=divmod(s+FLAT/2,STEP)
    return .6*(n+max(q-FLAT,0)/RUN)
def helix():
    # extrema occur at a change of gradient on either deck
    loop=math.tau*INNER
    points=[i*STEP+sign*FLAT/2 for i in range(21) for sign in (-1,1)]
    samples=[0,20*STEP-loop]+[s for p in points for s in (p,p-loop) if 0<=s<=20*STEP-loop]
    headroom=min(height(s+loop)-height(s)-THICK for s in samples)
    assert RUN/.6>=12 and headroom>3.2 and 2*INNER*math.sin(FLAT/INNER/2)>1.8
    assert math.isclose(height(10*STEP),6) and math.isclose(height(20*STEP),12)
    print('headroom',headroom)
    return headroom

def reveals():
    # Probe the original centre eye and its clear window under the first coil.
    # A level guard edge at the opening must be transparent along these rays.
    for eye_h in (.95,1.15,1.65):
        assert eye_h+(9.1-eye_h)*(9.5-1.6)/(28-1.6)>2.85
        for r in np.arange(11.1,14,.01):
            y=eye_h+(9.1-eye_h)*(28-r-12.2)/(28-12.2)
            s=INNER*math.radians(270-CLOCK)
            assert y < height(s)-THICK,(r,y,height(s))
        def at_fin(h):return eye_h+(h-eye_h)*2.15/3
        assert at_fin(.9)<1.18<at_fin(1.45)
    assert LineString([goo[0],goo[-1]]).intersects(sluice_fin)
    assert rooms[0]['S3'].covers(LineString(goo).buffer(2))
    for k,(host,g) in fittings[0].items():
        if host=='S3':assert LineString(goo).distance(g)>=2,k
    for k,(host,g) in fittings[1].items():
        if host=='L1':assert LineString(grin).distance(g)>=1.2,k
    # Sample the full public edge and width of the high-contrast stage.
    screens=union(baffles+[B(-39,-29,57.9,58.1), B(-25,-20,57.9,58.1)])
    assert LineString(grin).distance(screens)>=1.2
    rays=[LineString([(x,56),(a,73)]) for x in np.arange(-39,-19.9,.25) for a in np.arange(-34,-23.9,.25)]
    assert all(screens.intersects(q) for q in rays)
    for q in grin[1:]:
        if not screens.intersects(LineString([q,(-29,73)])):break
    else:raise AssertionError('Mab never visible')
    # Return rail and timed exit require a separate fire strategy.
    print('Ray count',len(rays),'first clear waypoint',q)
    return len(rays),q

def backstage(G):
    for k,pts in ops_paths.items():
        path=LineString(pts).buffer(1.1)
        for j,(_,v) in fittings[0].items():
            assert path.intersection(v).area<1e-7,(k,j)
        assert union([slabs[0],B(*transit.SITE['DUG'])]).covers(path)
    # Staff reservations are open shells. Remove hard fixtures before finding
    # the closest unobstructed approach, using both crew stairs on both floors.
    legs=[]
    for l in (0,1,-1):
        if l<0:
            g=G[l]
            dest=[(-37.5,43.25),(34,48),(-37.5,10.25),(37.5,10.25)]
            src=freight|{'PUMP':(-13,20),'OPS':(-46,42)}
        else:
            g=Grid(slabs[l].intersection(B(-70,-40,0,84)).difference(
                union([*cores[l].values(),*[v for _,v in fittings[l].values()]])))
            dest=[(-67.5,10.25),(-64,51.5) if l else (-67.5,45.75)]
            src=({'DUG':(-58,23),'MEP':(-45,10),'SWV':(-44,24),'CRW0':(-65,35),
                  'OPS':(-52,47),'DOCK':(-58,62),'MEP2':(-66,44)} if l==0 else
                 {'CAFE':(-47,15),'HUSH':(-59,10),'LOCK':(-62,33),'PLAY':(-59,48),
                  'PERF':(-49,42)})
        for k,s in src.items():
            tests=sorted((g.run(a,s).length,a) for a in dest)
            legs.append((l,k,*s,*tests[0][1],round(tests[0][0]+1.25,2),round(tests[1][0]+1.25,2)))
    with (HERE/'staff-access.tsv').open('w') as f:
        print('level','zone','x','z','stair_x','stair_z','first_m','second_m',sep='\t',file=f)
        for row in legs:print(*row,sep='\t',file=f)
    return legs

def register(G,r):
    # Farthest sample to the faster of two doors. Orthogonal journey within
    # the room is a proxy. Frontage access is tested on the same grid as exits.
    lines=[]
    for l,(k,p,st) in extra.items():
        q=G[l].run(stairs[st],p)
        a,b=doors[l][k]
        row=next(x for x in r if x[:2]==(l,k))
        x,z,X,Z=rooms[l][k].bounds
        worst=max(min(abs(i-a)+abs(j-b)+row[5],
                      abs(i-p[0])+abs(j-p[1])+q.length+1.25)
                  for i in np.arange(x,X+.01,.25) for j in np.arange(z,Z+.01,.25)
                  if rooms[l][k].covers(Point(i,j)))
        assert worst<row[8]
        lines.append(f'| {k} | {p} | {st} | {q.length+1.25:.2f} | {row[8]} | {worst:.2f} |')
        ang=CLOCK+math.degrees(STEP*10*l/INNER)
        assert commons(l).covers(Point(polar((0,28),15.6,ang)).buffer(1.1))
    with (HERE/'rooms.tsv').open('w') as f:
        print('level','ID','use','west','south','east','north','net_m2','fittings_m2','components',sep='\t',file=f)
        for l in floors:
            for k,g in (rooms[l]|cores[l]).items():
                area=sum(o.area for h,o in fittings[l].values() if h==k)
                print(l,k,names.get(k,'core'),*map(lambda a:round(a,3),g.bounds),round(g.area,2),
                      round(area,2),len(getattr(g,'geoms',[g])),sep='\t',file=f)
    return lines

def run():
    if not __debug__: raise RuntimeError('Enable assertions')
    def generate(script):
        subprocess.run([sys.executable,'-B',script+'.py'],cwd=HERE,check=True)
    generate('stock')
    generate('service')
    count=check()
    head=helix()
    n,q=reveals()
    G,P=paths()
    d=distances(P)
    r=exits(G)
    secondary=register(G,r)
    staff=backstage(G)
    transit.verify()
    transit.verify_service()
    transit.apron()
    generate('peak')
    with (HERE/'verification.md').open('w') as f:
        def say(s):print(s,file=f)
        say('# Plan checks · The Spring Arcade\n')
        say('Run `python3 -B verify.py` in this directory. An assertion failure blocks the refresh. See [boundaries of approval](approvals.md) before interpreting the results.\n')
        say(f'**Zero positive-area conflicts** in {count:,} same-level pairs of rooms and cores or internal fixtures. All fit their hosts. The spring reserve excludes other ground uses. Nine lift landings sit in the commons. Room allowances include fittings. No walls, supports, piping, moving bodies or invisible equipment are inferred.\n')
        say('| Deck | Plate m² | Rooms m² | Cores m² | Remaining m² |\n|---|---:|---:|---:|---:|')
        for l in floors:
            a=slabs[l].area
            b=sum(g.area for g in rooms[l].values())
            c=sum(g.area for g in cores[l].values())
            say(f'| {l} | {a:,.2f} | {b:,.2f} | {c:,.2f} | {a-b-c:,.2f} |')
        say('\nRemaining includes aisles, the ground ring, future protection, shafts still to detail and clear separation. Count ramp decks separately.\n')
        say(f'* Spiral minimum calculated underside {head:.3f} m at slope changes. Inner flat chord {2*INNER*math.sin(FLAT/INNER/2):.3f} m. Each 6 m climb uses ten 0.6 m rises. Rail, access bridge and refuge details remain open.')
        say(f'* Theatre screens intercept {n:,} bypass-to-stage rays. First clear sampled turn to centre {q}. S3 has a checked 2 m sweep radius and blocked end chord. Three vertical samples for Tidekeeper and Villa. See sheet 07 for limits.')
        say(f'* {len(P)} [sample walks](routes.json) including closure detours. [Public](access.tsv) and [staff](staff-access.tsv) each require two reachable destinations per sample. On a 250 mm grid a centre can snap up to 500 mm. Each accepted route retains a continuous 900 mm swept radius. Add 1.25 m at the stair or exit approach. This tests one cart at a time.')
        say(f'* {len(r)} public thresholds. Maximum primary {max(a[5] for a in r)} m, nearest alternative {max(a[7] for a in r)} m at worst, far-corner screen {max(a[8] for a in r)} m including straight orthogonal allowance inside each room. The allowance ignores partitions. Separate destinations can share one approach.')
        say(f'* {len(staff)} staff probes including the tunnel. Longest first / second approaches {max(a[-2] for a in staff)} / {max(a[-1] for a in staff)} m. Open room boundaries assumed. A long alternate or shared dead end needs fire review.')
        say(f'* Longest dispatch approach {max(a[10] for a in r)} m, {max(a[10] for a in r if a[1]!="S1F")} m excluding takeaway. From stage to freight launch only. [Stock](fixture-capacity.tsv) checks cell allocations. Three OPS legs also clear fixed fittings at 1.10 m swept radius.')
        say(f'* [Train](transit.md) {transit.LENGTH:.2f} m on grade, maximum {transit.GRADE:.4f}%, R{transit.RADIUS:.1f}. Run includes swept envelopes and elevated crossing. [Peak and outages](peak.md) and [lane and staffing sensitivities](service.md) report overloads separately from static geometry.')
        say('\n## Additional doors after the first screen\n')
        say('The gold dots on 03–05 and green lines on 08 add a second approach to three long rooms. The last column samples the faster of two routes on a 0.25 m grid inside the room. Measure again after racks, furniture and turn barriers. Do not count this as certified travel. [Room register](rooms.tsv) lists net areas excluding cores, with separate fixture footprints.\n')
        say('| Room | Extra approach | Stair | Common m | Single screen m | Two doors m |\n|---|---|---|---:|---:|---:|')
        for row in secondary:say(row)
if __name__=='__main__':run()

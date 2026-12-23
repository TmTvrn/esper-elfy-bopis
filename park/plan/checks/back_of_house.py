"""The freight basin, the lanes of the Underway and the crew rooms."""
import re
from shapely.affinity import scale
from shapely.geometry import LineString, Point, box
from .. import railway
from ..modelled_rooms import BACK_OF_HOUSE, floor_slab, rooms, shafts, solids, terrain
from ..source_values import file_exporting
from ..shapes import box_round, box_shape

def same_anchors():
    """The freight craft are drawn round the ANCHOR numbers in src/, which must be the plan's."""
    text=file_exporting('ANCHOR').read_text(encoding='utf8')
    text=text[re.search(r'export const ANCHOR *=',text).start():];found=0
    for k,v in BACK_OF_HOUSE.items():
        m=re.search(k+r': *\[([^\]]*)\]',text)
        if m:found+=1;assert [float(x) for x in m.group(1).split(',')]==[float(x) for x in v],('ANCHOR differs from the plan',k)
    assert found,'ANCHOR has none of the numbers of the plan'
def check_back_of_house():
    """Freight basin, utilidor lanes, crew zoning and quick ways down."""
    same_anchors()
    S=railway.SITE
    basin,quay,apron=[railway.rect(S[k]) for k in ('Basin','Quay','Apron')]
    assert box_round(basin)==BACK_OF_HOUSE['basin'] and box_round(quay)==BACK_OF_HOUSE['basinQuay'] and quay.distance(basin)==0 and quay.distance(apron)==0
    assert railway.rect(S['Shore']).distance(railway.rect(S['Freight']))==0
    for k,a in S.items():
        if k not in ('Basin','Quay','Shore'):assert basin.intersection(railway.rect(a)).area==0,k
    track=LineString([p[:2] for p in railway.TRACK])
    assert basin.distance(track)>10,basin.distance(track)
    for x,z,w,d,h in terrain:
        gap=scale(Point(x,z).buffer(1,quad_segs=128),w,d).distance(basin)
        assert gap>.25*min(w,d),('terrain bands reach the basin',x,z,gap)
    hl,hh,hw=BACK_OF_HOUSE['hull']
    wx,wy,wz=BACK_OF_HOUSE['water']
    assert basin.buffer(-4).covers(box(wx-hl/2,wz-hw/2,wx+hl/2,wz+hw/2)),'water-landed hull needs 4 m of open water'
    hx,hy,hz=BACK_OF_HOUSE['hover']
    air=box(hx-hl/2,hz-hw/2,hx+hl/2,hz+hw/2)
    assert apron.covers(air),'hover hull stays over the apron'
    bad=[p for p in railway.TRACK if air.buffer(2.3).contains(Point(p[:2])) and hy-hh/2<p[2]+3.7+.5]
    if bad:print('NOTE hover hull at y',hy,'is inside the train envelope for',len(bad),'track points at y',round(min(p[2] for p in bad),1),'-',round(max(p[2] for p in bad),1),'; raise hover to y >=',round(max(p[2] for p in bad)+3.7+.5+hh/2,1))
    # Lanes: widths, inside the slab, clear of every solid, room and shaft on the level.
    slab=floor_slab('B')
    lanes=[q for q in solids if q['k']=='lane']
    assert {q['tag'] for q in lanes}=={'Tugger south','Walk south','Tugger north','Walk north','Tugger west','Walk west'}
    for q in lanes:
        g=box_shape(q['b'])
        assert g.difference(slab).area<1e-5,q
        assert min(q['b'][2:])>=(3 if q['p']=='TUG' else 1.8)-1e-9,q
        assert not any(g.intersection(box_shape(o['b'])).area>1e-6 for o in solids if o['l']=='B' and o['solid']),q
        assert not any(g.intersection(box_shape(r['b'])).area>1e-6 for r in rooms.values() if r['level']=='B'),q
        assert not any(g.intersection(box_shape(b)).area>1e-6 for (l,_),b in shafts.items() if l=='B'),q
    assert sum(1 for r in rooms if r.startswith('NICHE'))==3
    # Zoning: games keep 18 m from the sleepers (HUSH and CAFE share a wall that the crew rooms buffer).
    assert box_shape(rooms['HUSH']['b']).distance(box_shape(rooms['PLAY']['b']))>=18
    assert box_shape(rooms['CAFE']['b']).covers(box(-52.5,11.5,-40.2,16.3)),'CAFE annex'
    assert box_shape(rooms['CAFE']['b']).distance(box_shape(shafts['1','WL-W']))>0
    # Every crew room is within 15 m of a lift or stair that reaches the Underway.
    links={l:[box_shape(b) for (a,k),b in shafts.items() if a==l and ('B',k) in shafts] for l in '01'}
    for k,r in rooms.items():
        if r['level'] in '01' and r['b'][0]<-40:
            d=min(box_shape(r['b']).distance(g) for g in links[r['level']])
            assert d<=15,('no quick way down',k,d)
    for need in ('LAUN','MAINT','BRIEF','PLAZ'):assert need in rooms,need

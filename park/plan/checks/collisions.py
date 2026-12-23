"""Nothing stands in anything else, rooms hold their shelves, and neighbouring rooms differ in lightness."""
from shapely.affinity import scale
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
from .. import railway
from ..modelled_rooms import LEVEL_HEIGHT, floor_slab, lightness, palette, rooms, shafts, solids, terrain
from ..shapes import box_round, box_shape

def check_collisions():
    pairs=0
    for l in LEVEL_HEIGHT:
        slab=floor_slab(l)
        for pieces in [
            {k:box_shape(r['b']) for k,r in rooms.items() if r['level']==l} | {k:box_shape(b) for (a,k),b in shafts.items() if a==l},
            {str(i)+q['k']+q['tag']:box_shape(q['b']) for i,q in enumerate(solids) if q['l']==l and q['solid']}]:
            for k,g in pieces.items():
                assert g.difference(slab).area<.00001,(l,k)
            names,shapes=list(pieces),list(pieces.values())
            for i,j in zip(*STRtree(shapes).query(shapes)):
                if i<j:assert shapes[i].intersection(shapes[j]).area<.00001,(l,names[i],names[j])
            pairs+=len(shapes)*(len(shapes)-1)//2
    for item in solids:
        if item['k']=='run':
            assert box_shape(rooms[item['room']]['b']).buffer(.001).covers(box_shape(item['b']))
        if item['tag'].startswith('PL-'):
            assert box_shape(item['b']).distance(Point(0,28))-14.2>=6.0
    for a,b in [('G1','S5'),('S4','L1'),('L1','L6'),('L6','S4'),('S3','S7'),('L5','CARE')]:
        assert abs(lightness(palette[a][0])-lightness(palette[b][0]))>=20
    assert box_shape(box_round(railway.rect(railway.SITE['Air']))).distance(Point(34,-68))>18
    for item in solids:
        if item['k']=='bay':
            # Service passing bays stay clear of hard fixtures, shafts and the strip's cart width.
            g=box_shape(item['b']);assert min(item['b'][2:])>=3.6
            assert not any(g.intersects(box_shape(q['b'])) for q in solids if q['l']==item['l'] and q['solid']),item
    track=LineString([s[:2] for s in railway.TRACK])
    for x,z,w,d,h in terrain:
        hill=scale(Point(x,z).buffer(1,quad_segs=128),w,d)
        assert hill.distance(track)>2.26,(x,z,hill.distance(track))
    return pairs

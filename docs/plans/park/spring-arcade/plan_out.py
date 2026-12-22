"""Outdoors, metres on the site plane (y 0 is the plaza). Owner of this file: whoever builds the arrival. Level name for outdoor things is '0'."""
from plankit import *
def lay():
    # The geode at the gate (park/geode.mjs): a stone bench on each side of the walk, and beside each a stone that sings when touched.
    for s,a in ((-1,EAST),(1,WEST)):put('bench_geode','','0',s*4.98,-10.66,a,y=-.01);put('songstone','','0',s*4.98,-12.3,a,y=-.01)
    # Today's programme, on the ends of the two kiosks where the walk narrows: seen coming in and going out.
    for s,a in ((-1,EAST),(1,WEST)):signs.append(dict(kind='times',land='tide',level='0',x=s*6.8,y=2.5,z=-17.98,ang=a,text='Today',
        rows=[['Hourly','Turn of the Tide','Tide Court'],['2-hourly','Lantern March','The Loop'],['All day','The Grin on tour','Midway'],['All day','Fossil Dig','Diggings'],['Closing','Sky fire','The lake']]))
    # Somewhere to stop and watch the closing show over the roof, clear of the fire lane.
    for x in (-24,-28.5,-33):put('bench_out','','0',x,-11.6,NORTH,y=-.01)
    for x in (-21.3,-35.7):put('bin1_out','','0',x,-11.6,y=-.01)
    # Rail station, on the platform behind the door ramps.
    for z in (7,14.5,21.5,29):put('bench_yard','','0',62.6,z,EAST,y=-.01)
    for z in (11.6,26.9):put('bin_yard','','0',62.3,z,EAST,y=-.01)
    for z in (6.8,29.2):put('lamp_yard','','0',60.2,z,y=-.01)
    put('map_yard','','0',62.3,24.4,EAST,y=-.01)
    put('clock_star','','0',63.4,5,SOUTH,y=-.01)
    put('cartbay_star','','0',59.3,9.8,WEST,y=-.01)
    for x,z in ((46,13.4),(54,18.6)):put('bench_yard','','0',x,z,SOUTH if z>15 else NORTH,y=-.01)
    put('bin1_yard','','0',56.4,13.3,y=-.01)
    # The forecourt of the Rail door (park/palace.mjs, park/rail.mjs): two lamps at its corners, a planter each side of the door,
    # and the cart bay with its two rows beside the path.
    for x,z in ((45.5,12.3),(45.5,20.9),(59.6,52.6)):put('lamp_yard','','0',x,z,y=-.01)
    for z in (14.25,21.7):put('planter_star','','0',41.25,z,EAST,y=-.01)
    put('bin1_star','','0',43.3,21.6,SOUTH,y=-.01)
    put('cartbay_star','','0',51.2,11.1,NORTH,y=-.01);put('cartrow','','0',50.65,11.2,SOUTH,y=-.01);put('cartrow','','0',51.75,11.2,SOUTH,y=-.01)
    for x,z in ((45,21.6),(57.6,21.6),(45,31.6),(57.6,31.6),(45,37),(57.6,37),(45,50.6),(57.6,50.6)):put('lamp_yard','','0',x,z,y=-.01,s=.6)
    for z in (6.75,14.25,21.75,29.25):put('pendant_yard','','0',64.4,z,y=4.4)
    name=dict(kind='shop',land='yard',level='0',x=64.4,y=3.45,text='01 Rail',w=3.6)
    signs.extend([dict(name,z=2.12,ang=SOUTH),dict(name,z=2.28,ang=NORTH),dict(name,z=33.72,ang=SOUTH),dict(name,z=33.88,ang=NORTH)])
    for x,z,t in ((50.25,21.48,'Coral Garden'),(51,36.98,'Moon Garden')):
        signs.append(dict(kind='shop',land='yard',level='0',x=x,y=2.54,z=z,ang=SOUTH,text=t,w=2.5))
        signs.append(dict(kind='shop',land='yard',level='0',x=x,y=2.54,z=z+.16,ang=NORTH,text=t,w=2.5))
    signs.append(dict(kind='times',land='yard',level='0',x=62.2,y=1.75,z=16.4,ang=EAST,stand=True,text='Rail trains',rows=[['Next','Sky','2 min'],['Then','Tree','6 min'],['Loop','All stops','11 min']]))
    signs.append(dict(kind='hang',land='yard',level='0',x=64.4,y=3.15,z=12.2,ang=SOUTH,drop=1.2,lines=[dict(text='Trains',arrow=pi/2,icon='train'),dict(text='Park',arrow=-pi/2)]))
    # Car park: lamps behind the rows, cart returns at the west ends, shelters on the taxi walk and lamps down the road.
    for x in (-20,-29,-38,-47,-56):
        for z in (-13.4,-36.6):put('lamp_out','','0',x,z,y=-.01)
    for z in (-17.6,-32.4):put('trolleys_out','','0',-61,z,y=-.01)
    for x in (-76,-102,-128):put('tramstop_out','','0',x,-9.4,y=-.01)
    for x in (-72,-90,-108,-126,-144):
        put('lamp_out','','0',x,-30.4,y=-.01);put('lamp_out','','0',x+9,-19.5,y=-.01)
    for z,a,text,land in ((-35.05,NORTH,'Coral row · G01–15','market'),(-14.95,SOUTH,'Lagoon row · G16–30','tide')):
        for x in (-57.2,-37.9,-17.6 if a==NORTH else -20.2):
            # both faces, so the name reads from the lane and from behind
            signs.append(dict(kind='shop',land=land,level='0',x=x,y=2.75,z=z+(.09 if a==NORTH else -.09),ang=a,text=text,w=2.6))
            signs.append(dict(kind='shop',land=land,level='0',x=x,y=2.75,z=z-(.09 if a==NORTH else -.09),ang=SOUTH if a==NORTH else NORTH,text=text,w=2.6))
    for x in (-76,-102,-128):
        signs.append(dict(kind='shop',land='star',level='0',x=x,y=3.55,z=-9.4,ang=SOUTH,text='Taxi',w=1.6))
    # and on the two terraces (their floor is 0.3 up) and the walk by the building
    put('bin1_yard','','0',47.5,13.3,NORTH,y=-.01)
    for x,z in ((45.9,38),(45.9,26.6),(56.6,45),(56.6,28)):put('bin1_yard','','0',x,z,y=.3)
    put('bench_yard','','0',50.8,49.7,SOUTH,y=.3)
    put('clock_star','','0',59.3,37,WEST,y=-.01)
    # Rail: drinking water, first aid and a fire point on the platform. Lot: bins, a bench, a fire point and a map by the rows.
    put('water_yard','','0',62.3,19.6,EAST,y=-.01);put('safety_yard','','0',62.3,31,EAST,y=-.01);put('aed_yard','','0',62.3,33.5,EAST,y=-.01)
    for x,z in ((-57.2,-13.5),(-57.2,-36.7),(-21.4,-36.7)):put('bin1_out','','0',x,z,y=-.01)
    put('bench_out','','0',-36.2,-13.2,SOUTH,y=-.01);put('safety_yard','','0',-54,-13.3,SOUTH,y=-.01);put('map_yard','','0',-22.8,-13.2,SOUTH,y=-.01)
    # The Spiral Garden's pavilion (eye at -49, -49.5): clock in the middle, water and map under the roof.
    put('clock_star','','0',-49,-49.5,SOUTH,y=-.01);put('water_yard','','0',-50.4,-48.2,SOUTH,y=-.01);put('map_yard','','0',-47.7,-50.9,NORTH,y=-.01)
    # Water and a clock at the covered walk in the lot.
    put('water_yard','','0',-24.7,-20.8,SOUTH,y=-.01);put('clock_star','','0',-27.3,-20.8,SOUTH,y=-.01)
    # Two low lamps to light the way onto the south end of the platform.
    put('lamp_yard','','0',59.6,-1.6,SOUTH,y=-.01,s=.6);put('lamp_yard','','0',59.6,2,SOUTH,y=-.01,s=.6)

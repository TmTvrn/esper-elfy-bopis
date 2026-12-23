"""The park as it is built now. The rooms were modelled at the places in modelled_rooms.py; each file in areas/ says where the
rooms of one area stand, what floor, ceiling and walls run between them, and where every small thing goes. layout_kit.py has the
verbs. Run `python3 -B -m plan` from park/ to write data/layout.json. The order of the areas is part of the result."""
from functools import cache
from .areas import attic,crew,loop,outdoors,station_north,station_south
from .layout_kit import clear_street_pieces,cores,dress_towers,lay_seams,move_core
from .modelled_rooms import shafts,solids
TWIN_LIFTS=('PL-W','PL-E','PL-N','GR')

@cache
def lay_out_park():
    """Changes the modelled rooms into the present plan, once. Everything stands in the lists of layout_kit and modelled_rooms."""
    loop.place_corner_bins()
    clear_street_pieces('screen','lintel','grove','bench','park','refuge','stage','help','root')
    # Two risers slide against their neighbours, so the ways from the spring to the north side of the Loop are over 4 m wide.
    move_core('MEP2',-5.4,48.6);move_core('MEP3',24,48)
    # The kitchen riser stands across its old place, behind the goods lift, so the south-west stair opens onto a 2 m passage.
    for key in [k for k in shafts if k[1]=='GREASE']:shafts[key]=[-38,10.95,2.45,2.05]
    for q in solids:
        if q['tag']=='GREASE':q['b']=[-38,10.95,2.45,2.05]
    for area in (crew,station_south,station_north,loop,attic,outdoors):area.lay_out()
    loop.cut_openings()
    dress_bare_towers()
    lay_seams()
    # Free-standing shelves are chest high: the walk, the crew and the drawing all get the same number.
    for q in solids:
        if q['k']=='run' and q.get('tag','').endswith('/I'):q['h']=1.5

def dress_bare_towers():
    """Any tower no area has dressed yet gets a plain one, so nothing is ever missing."""
    done={(q['level'],q['tag']) for q in cores}
    for level in '012':
        for tag in dict.fromkeys(k[:-1] if k[:-1] in TWIN_LIFTS else k for (a,k) in shafts if a==level):
            if (level,tag) in done:continue
            on_crew_side=any(b[0]<-40.2 for (a,k),b in shafts.items() if a==level and k.startswith(tag))
            dress_towers('crew' if on_crew_side else 'tide',level,tag)

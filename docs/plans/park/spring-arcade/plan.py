"""The park as it is built now. The rooms were modelled at the places in authored.py; the plan files say where each one stands,
what floor, ceiling and walls run between them, and where every small thing goes. Run this file to write layout.json.
plan_front.py, plan_north.py, plan_loop.py, plan_attic.py, plan_crew.py and plan_out.py each hold one area. plankit.py has the verbs."""
from plankit import *
import plan_front,plan_north,plan_loop,plan_attic,plan_crew,plan_out
clear('screen','lintel','grove','bench','park','refuge','stage','help','root')
# Two risers slide against their neighbours, so the ways from the spring to the north side of the Loop are over 4 m wide.
core_to('MEP2',-5.4,48.6);core_to('MEP3',24,48)
# The kitchen riser stands across its old place, behind the goods lift, so the south-west stair opens onto a 2 m passage.
for k in [k for k in shafts if k[1]=='GREASE']:shafts[k]=[-38,10.95,2.45,2.05]
for q in solids:
    if q['tag']=='GREASE':q['b']=[-38,10.95,2.45,2.05]
for area in (plan_crew,plan_front,plan_north,plan_loop,plan_attic,plan_out):area.lay()
plan_loop.openings()
# Any tower no area has dressed yet gets a plain one, so nothing is ever missing.
done={(q['level'],q['tag']) for q in cores}
for l in '012':
    for k in dict.fromkeys(k[:-1] if k[:-1] in ('PL-W','PL-E','PL-N','GR') else k for (a,k) in shafts if a==l):
        if (l,k) not in done:dress('crew' if any(b[0]<-40.2 for (a,q),b in shafts.items() if a==l and q.startswith(k)) else 'tide',l,k)
seams()
# Free-standing shelves are chest high: the walk, the crew and the drawing all get the same number.
for q in solids:
    if q['k']=='run' and q.get('tag','').endswith('/I'):q['h']=1.5
if __name__=='__main__':write()

from w8lib import *
j = Job('studies/jireh-rift-echo-drums')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed landscape box front, already straight-on; identity warp')
j.mark_cutout((140,100,880,670), args=['--mode','flat','--pad','8'], method_note='RIFT lettering, pads and ECHO DRUMS brush line on black')
C=0.727
j.type({"canvas":[1152,864],"font":"Inter Display","weight":900,"lines":[
 {"text":"RIFT","x":575,"y":575,"size":250/C,"fill":"#c9ccd1","outline":{"color":"#8fe02a","width":6},"fit":820,"tracking":0.02},
 {"text":"ECHO DRUMS","x":570,"y":702,"size":80/C,"fill":"#c8f03a","italic":True,"weight":800,"fit":600,"tracking":0.0}]})

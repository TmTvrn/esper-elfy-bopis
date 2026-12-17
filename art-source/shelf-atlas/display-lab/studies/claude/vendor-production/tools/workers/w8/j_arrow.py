from w8lib import *
j = Job('gear/arrowhead-ranch-trail-shelter')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed landscape sign/box face, already straight-on; identity warp')
j.mark_cutout((215,275,175,200), args=['--mode','flat','--pad','8'], method_note='stone arrowhead emblem with tent window')
C=0.66
j.type({"canvas":[1152,864],"font":"Caladea","weight":400,"lines":[
 {"text":"ARROWHEAD","x":298,"y":548,"size":66/C,"fill":"#eee3cf","fit":425,"tracking":0.0},
 {"text":"RANCH","x":298,"y":580,"size":24/C,"fill":"#c79a4c","tracking":0.35}]}, proof_bg="#3a2436")

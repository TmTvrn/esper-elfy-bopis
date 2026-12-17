from w8lib import *
j = Job('gear/bunker-boy-trail-beacon')
j.warp('face',[[347,62],[797,69],[796,803],[348,808]],round_px=8,method_note='printed blister card under the clear clamshell; outer clear flange and white backdrop excluded')
j.mark_poly([(400,178),(425,150),(500,148),(540,128),(575,116),(610,128),(650,148),(728,150),(748,178),(748,240),(728,262),(670,265),(660,288),(605,296),(596,318),(556,318),(547,296),(490,288),(480,265),(425,262),(400,240)], method_note='BUNKER BOY badge with mountain crest and compass')
C=0.727
j.type({"canvas":[450,740],"font":"Inter Display","weight":900,"lines":[
 {"text":"BUNKER","x":225,"y":180,"size":62/C,"fill":"#efe2c2","outline":{"color":"#2b2b22","width":5},"fit":330,"tracking":0.01},
 {"text":"BOY","x":225,"y":240,"size":36/C,"fill":"#1f1f1c","tracking":0.08},
 {"text":"TRAIL BEACON","x":225,"y":285,"size":14/C,"fill":"#e0742a","weight":700,"tracking":0.2}]}, proof_bg="#3c4033")

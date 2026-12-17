from w8lib import *
j = Job('gear/precision-finish-craft-paints')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed landscape box front, already straight-on; identity warp')
j.mark_cutout((100,365,1340,320), args=['--mode','grabcut','--rect','8,8,1324,304','--pad','8'], method_note='PRECISION FINISH MODEL PAINTS lockup with speed rules and blue banner')
C=0.727
j.type({"canvas":[1536,1024],"font":"Inter Display","weight":900,"italic":True,"lines":[
 {"text":"PRECISION","x":768,"y":520,"size":125/C,"fill":"#d9dce1","outline":{"color":"#2a2d33","width":6},"fit":1240,"tracking":0.0},
 {"text":"FINISH","x":760,"y":608,"size":88/C,"fill":"#d81e25","outline":{"color":"#3a0a0a","width":5},"fit":700},
 {"text":"MODEL PAINTS","x":768,"y":662,"size":38/C,"fill":"#ffffff","italic":False,"weight":700,"tracking":0.12}]}, proof_bg="#15171b")

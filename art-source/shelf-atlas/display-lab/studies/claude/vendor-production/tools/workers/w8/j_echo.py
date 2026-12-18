from w8lib import *
j = Job('retail/echo-pulse-makers')
j.warp('face',[[266,98],[910,98],[910,752],[266,752]],size=(644,644),ellipse=True,method_note='round drum head viewed nearly face-on; bounding quad of the head ellipse warped to a square, circular alpha; hanging tag and lower stand edge stay in front as photographed')
j.warp('face-2',[[686,592],[786,578],[800,738],[697,742]],method_note='kraft hang tag with three rhythm dots')
j.mark_cutout((375,340,430,200), args=['--mode','grabcut','--rect','8,8,414,186','--pad','8'], method_note='inked wave with tethered red striker')
C=0.727
j.type({"canvas":[644,644],"font":"Inter","weight":500,"lines":[
 {"text":"ECHO PULSE","x":322,"y":224,"size":34/C,"fill":"#3b2a20","tracking":0.02,"fit":260}]})

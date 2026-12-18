from w8lib import *
j = Job('gear/coat-field-folding-room')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed landscape box front, already straight-on; identity warp')
m=np.zeros((H,W),np.uint8); cv2.rectangle(m,(876,363),(1458,741),255,-1); cv2.ellipse(m,(1167,363),(291,291),0,180,360,255,-1)
j.mark_mask(m,feather=1.0,note='arched die-cut window (semicircle r=291 at 1167,363 over a rectangle to y=741): the folding paint-room diorama as the hero element')
C=0.66
j.type({"canvas":[1536,1024],"font":"Caladea","weight":400,"lines":[
 {"text":"COAT","x":38,"y":470,"anchor":"start","size":92/C,"fill":"#f3ead8","fit":345,"tracking":0.01},
 {"text":"/","x":420,"y":495,"anchor":"middle","size":130/C,"fill":"#e39a2b"},
 {"text":"FIELD","x":472,"y":470,"anchor":"start","size":92/C,"fill":"#0f1f45","fit":380,"tracking":0.01}]}, proof_bg="#8a8070")

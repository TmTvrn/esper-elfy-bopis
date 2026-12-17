import sys; sys.path.insert(0,'.')
from fx import *
job='toys/parasite-picnic-pack-comparison'
t,m,p,im=load(job); d=outdir(job); A=rgba_of(im)
bg=(145.6,92.9,112.8)
x0,y0,x1,y1=80,40,770,990
c=A[y0:y1,x0:x1].copy()
a=clean_alpha(key_mask(c,bg,45,75),min_area=5000,fill=False)
# fill everything except the hanger slot (slot is the only enclosed plum area in the top 140 rows)
c[:,:,3]=(a*255).astype(np.uint8); c,bb=trim(c)
save(c,d+'/face-2.png')
q=[[x0+bb[0],y0+bb[1]],[x0+bb[2],y0+bb[1]],[x0+bb[2],y0+bb[3]],[x0+bb[0],y0+bb[3]]]
prov(job,d+'/face-2.png',m,p,'axis-aligned crop (pouch hangs dead straight-on, no warp needed) + colour key against the plum sweep (soft ramp 45..75 RGB), components >= 5000 px; hanger slot stays open',quad=q,extra={'face':'foil mystery pouch (left package)'})
# mark: header lockup keyed off the flat card colour
x0,y0,x1,y1=840,100,1395,432
c=A[y0:y1,x0:x1].copy()
a=clean_alpha(key_mask(c,(34,11,24),22,40),min_area=150)
c[:,:,3]=(a*255).astype(np.uint8); c,bb=trim(c)
save(c,d+'/mark.png')
prov(job,d+'/mark.png',m,p,'crop of the card header + colour key against the card (34,11,24), soft ramp 22..40, small specks dropped, holes filled',quad=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])

import sys; sys.path.insert(0,'.')
from fx import *
job='toys/parasite-picnic-pack-comparison'
t,m,p,im=load(job); d=outdir(job); A=rgba_of(im)
bg=(145.6,92.9,112.8)
x0,y0,x1,y1=80,40,770,990
c=A[y0:y1,x0:x1].copy()
k=key_mask(c,bg,45,75)
a=clean_alpha(k,min_area=20000,fill=True,close=5)
# re-open the hanger slot: enclosed plum pixels in the top band
slot=(k<0.2); slot[150:]=False; slot[:, :250]=False; slot[:, 450:]=False
a[slot]=k[slot]
# drop the contact-shadow sliver right of the bottom crimp: keep columns within the pouch width
c[:,:,3]=(a*255).astype(np.uint8); c,bb=trim(c)
save(c,d+'/face-2.png')
q=[[x0+bb[0],y0+bb[1]],[x0+bb[2],y0+bb[1]],[x0+bb[2],y0+bb[3]],[x0+bb[0],y0+bb[3]]]
prov(job,d+'/face-2.png',m,p,'axis-aligned crop (pouch hangs dead straight-on, no warp) + colour key against the plum sweep (ramp 45..75 RGB), largest component, enclosed highlights filled, hanger slot re-opened',quad=q,extra={'face':'foil mystery pouch (left package)'})
x0,y0,x1,y1=840,134,1395,428
c=A[y0:y1,x0:x1].copy()
a=clean_alpha(key_mask(c,(34,11,24),22,40),min_area=700)
c[:,:,3]=(a*255).astype(np.uint8); c,bb=trim(c)
save(c,d+'/mark.png')
prov(job,d+'/mark.png',m,p,'crop of the card header (below the hanger slot) + colour key against the card (34,11,24), ramp 22..40, components >= 700 px, holes filled',quad=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])

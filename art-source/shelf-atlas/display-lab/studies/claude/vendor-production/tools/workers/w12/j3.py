from lib import *
job='retail/quantum-cookies-pack'; d=jdir(job)
M1=A+'quantum-cookies/quantum-cookies-face.png'; M2=A+'quantum-cookies/quantum-cookies-portal.png'
f=rgba(M1); f.save(d/'face.png',optimize=True)
rec(d/'face.png',job,M1,{'crop_quad_TL_TR_BR_BL':[[0,0],[1254,0],[1254,1254],[0,1254]],'method':'flat full-bleed print art, copied without warp','face':'carton/pouch front print (220 x 220 mm carton per derivatives/shelf/plan.tsv)'})
img=cv2.imread(str(SRC/M2)); q=[[95,150],[632,140],[628,880],[102,895]]
w,_,size=warp(img,q,(700,700))
Image.fromarray(cv2.cvtColor(w,cv2.COLOR_BGR2RGB)).convert('RGBA').save(d/'face-2.png',optimize=True)
rec(d/'face-2.png',job,M2,{'crop_quad_TL_TR_BR_BL':q,'method':'cv2.getPerspectiveTransform + warpPerspective to a square (the print is 1:1); the zip seal band, gusset and pouch margin are excluded (printed art only)','face':'photographed pouch front from the portal-puzzle study'})
# traveler
rgb=np.array(Image.open(SRC/M1).convert('RGB')); a=np.load(SCR/'trav_alpha2.npy')
t,bb=trim(Image.fromarray(np.dstack([rgb,a])),24)
t.save(d/'traveler.png',optimize=True)
rec(d/'traveler.png',job,M1,{'method':'hand-traced outline polygon (scratch trav.py) as the GrabCut seed (inside eroded 41 px = FG, polygon = probable FG, 41 px outer band = probable BG); largest component, holes filled; dark background pockets that touch the edge removed; cookie crumb under the left tentacle cleared','bbox_in_master_x0y0x1y1':list(bb),'face':'startled traveler (the cookie it holds is excluded; its tentacle tips stay)'})
# die-cut offset: 3 mm at 220 mm = 1254 px -> 5.70 px/mm -> 17 px
pxmm=1254/220.0; off=int(round(3*pxmm))
al=np.array(t)[...,3]; pad=off+6
big=cv2.copyMakeBorder((al>127).astype(np.uint8)*255,pad,pad,pad,pad,cv2.BORDER_CONSTANT,0)
k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*off+1,2*off+1)); dil=cv2.dilate(big,k)
dil=cv2.morphologyEx(dil,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
cs,_=cv2.findContours(dil,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
c=cv2.approxPolyDP(c,1.2,True).reshape(-1,2)-pad
W_,H_=t.size
# smooth with Catmull-Rom -> cubic Bezier
P=c.astype(float); n=len(P); dpath=f'M{P[0][0]:.1f} {P[0][1]:.1f}'
for i in range(n):
    p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%n],P[(i+2)%n]
    c1=p1+(p2-p0)/6; c2=p2-(p3-p1)/6
    dpath+=f'C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
dpath+='Z'
x0,y0=int(min(0,c[:,0].min()-4)),int(min(0,c[:,1].min()-4)); x1,y1=int(max(W_,c[:,0].max()+4)),int(max(H_,c[:,1].max()+4))
svg=(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{x0} {y0} {x1-x0} {y1-y0}" width="{(x1-x0)/pxmm:.1f}mm" height="{(y1-y0)/pxmm:.1f}mm">\n'
     f'<!-- Die line for the traveler flap: {off} px = 3 mm outside the art at {pxmm:.2f} px/mm (220 mm carton = 1254 px). Coordinates are traveler.png pixels. -->\n'
     f'<image id="art" href="traveler.png" xlink:href="traveler.png" x="0" y="0" width="{W_}" height="{H_}"/>\n'
     f'<path id="die-cut" d="{dpath}" fill="none" stroke="#ff00ff" stroke-width="2"/>\n</svg>\n')
(d/'traveler-diecut.svg').write_text(svg)
rec(d/'traveler-diecut.svg',job,M1,{'method':'alpha>127 dilated by a 3 mm disc, closed with a 25 px disc so narrow notches between fins bridge, outer contour simplified (1.2 px) and smoothed into cubic Béziers','params':{'px_per_mm':round(pxmm,3),'offset_px':off,'offset_mm':3,'scale_basis':'Quantum Cookies carton 220x220 mm, derivatives/shelf/plan.tsv'},'output_size':[x1-x0,y1-y0],'output_units':'traveler.png px; width/height attributes in mm'})
# lettering raster
hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)
cream=((hsv[...,0]>=12)&(hsv[...,0]<=35)&(hsv[...,1]<=120)&(hsv[...,2]>=200)).astype(np.uint8)*255
band=np.zeros_like(cream); band[:335]=255; band[930:]=255; cream&=band
cream=cv2.morphologyEx(cream,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); cream=cv2.morphologyEx(cream,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(cream); keep=np.isin(l,[i for i in range(1,n) if st[i,4]>1500])
al=np.where(keep,255,0).astype(np.uint8)
# fill letter-internal specks (texture), not counters
inv=(al==0).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
for i in range(1,n):
    if st[i,4]<120: al[l==i]=255
al=cv2.GaussianBlur(al,(3,3),0)
L,bb2=trim(Image.fromarray(np.dstack([rgb,al])),8); L.save(d/'lettering.png',optimize=True)
rec(d/'lettering.png',job,M1,{'method':'HSV key for the cream letter faces (H 12-35, S<=120, V>=200) inside the top (y<335) and bottom (y>=930) bands; components over 1500 px; the violet extrusion is left behind','bbox_in_master_x0y0x1y1':list(bb2),'face':'QUANTUM / COOKIES lettering faces'})
spec={'lines':[{'text':'Quantum','font':'Caladea','weight':700,'size':120,'tracking':0.02,'case':'upper','fill':'#f8e6a8','outline':{'color':'#3a1670','width':10},'shadow':{'type':'drop','dx':6,'dy':8,'color':'#2a0f55'}},
               {'text':'Cookies','font':'Caladea','weight':700,'size':120,'tracking':0.02,'case':'upper','fill':'#f8e6a8','outline':{'color':'#3a1670','width':10},'shadow':{'type':'drop','dx':6,'dy':8,'color':'#2a0f55'},'gap':20}]}
tp=do_type(job,d,M1,spec)
proof(job,M1,d/'face.png',d/'traveler.png',d/'lettering.png')
print('ok', off)

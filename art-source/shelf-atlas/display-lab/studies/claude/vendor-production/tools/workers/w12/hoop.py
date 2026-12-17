from lib import *
M=A+'calyx-orbit/calyx-orbit-rings.png'
rgb=np.array(Image.open(SRC/M).convert('RGB')).astype(np.int32); H,W=rgb.shape[:2]
R,G,B=rgb[...,0],rgb[...,1],rgb[...,2]
wedge=np.zeros((H,W),np.uint8); cv2.fillPoly(wedge,[np.int32([(395,640),(852,640),(1254,1236),(1254,1254),(0,1254),(0,1232)])],255)
m=((G>92)&(R>150)&(wedge==0)).astype(np.uint8)
n,l,st,cen=cv2.connectedComponentsWithStats(m)
# component through the top of the hoop
cands=[i for i in range(1,n) if st[i,4]>2000]
lab=max(cands,key=lambda i:(l[20:60,600:660]==i).sum())
hm=(l==lab).astype(np.uint8)
ys,xs=np.where(hm>0); pts=np.stack([xs,ys],1).astype(np.float32)
(cx,cy),(ax1,ax2),ang=cv2.fitEllipse(pts)
# the fit is pulled inward by the enamel insets; use the outer extremes for the centre instead
xs_o=xs; cx=(xs.min()+xs.max())/2.0; r=(xs.max()-xs.min())/2.0; cy=ys.min()+r
print('ellipse',cx,cy,ax1,ax2,ang,'r',r)
ax1=ax2=2*r; ang=0
# annulus mask around the fitted ellipse to drop stray pixels (cone light, small rings)
el_out=np.zeros_like(hm); el_in=np.zeros_like(hm)
cv2.ellipse(el_out,((cx,cy),(ax1+70,ax2+70),ang),1,-1); cv2.ellipse(el_in,((cx,cy),(ax1-150,ax2-150),ang),1,-1)
ann=(el_out>0)&(el_in==0)
m2=((G>80)&(R>140)&(wedge==0)&ann).astype(np.uint8)
m2=cv2.morphologyEx(m2,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))); m2=cv2.morphologyEx(m2,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(m2); k=1+np.argmax(st[1:,4]); m2=(l==k).astype(np.uint8)
# fill tiny holes inside the band (dark reflections)
inv=1-m2; n,l,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
for i in range(1,n):
    if st[i,4]<400: m2[l==i]=1
# choose the reflection centre that best maps the visible hoop onto itself (perspective makes the extremes unreliable)
best=None
vis=(m2>0)&(wedge==0)
ys2,xs2=np.where(vis)
for tcx in np.arange(cx-40,cx+41,4):
    for tcy in np.arange(cy-50,cy+51,4):
        rx=np.round(2*tcx-xs2).astype(int); ry=np.round(2*tcy-ys2).astype(int)
        ok=(rx>=0)&(rx<W)&(ry>=0)&(ry<H)
        ok2=ok.copy(); ok2[ok]=wedge[ry[ok],rx[ok]]==0
        if ok2.sum()==0: continue
        score=m2[ry[ok2],rx[ok2]].mean()
        if best is None or score>best[0]: best=(score,tcx,tcy)
print('best centre',best); cx,cy=best[1],best[2]
for tcx in np.arange(cx-4,cx+4.1,1):
    for tcy in np.arange(cy-4,cy+4.1,1):
        rx=np.round(2*tcx-xs2).astype(int); ry=np.round(2*tcy-ys2).astype(int)
        ok=(rx>=0)&(rx<W)&(ry>=0)&(ry<H); ok2=ok.copy(); ok2[ok]=wedge[ry[ok],rx[ok]]==0
        score=m2[ry[ok2],rx[ok2]].mean()
        if score>best[0]: best=(score,tcx,tcy)
print('refined',best); cx,cy=best[1],best[2]
# complete the occluded bottom by point reflection through that centre
occl=(wedge>0)
cxi,cyi=cx,cy
yy,xx=np.mgrid[0:H+400,0:W]
canvasH=int(min(H+400, 2*cy+ax2/2+80))
src_rgb=np.zeros((canvasH,W,3),np.uint8); al=np.zeros((canvasH,W),np.uint8)
src_rgb[:H]=rgb.astype(np.uint8); al[:H]=m2*255
oc=np.zeros((canvasH,W),bool); oc[:H]=occl; oc[H:]=True
yy,xx=np.mgrid[0:canvasH,0:W]
rx=np.round(2*cxi-xx).astype(int); ry=np.round(2*cyi-yy).astype(int)
ok=oc&(rx>=0)&(rx<W)&(ry>=0)&(ry<H)
take=np.zeros_like(ok); take[ok]=m2[ry[ok],rx[ok]]>0
al[take]=255; src_rgb[take]=rgb[ry[take],rx[take]].astype(np.uint8)
al[oc&~take]=0
al=cv2.GaussianBlur(al,(3,3),0)
hoop=Image.fromarray(np.dstack([src_rgb,al]))
hoop_t,bb=trim(hoop,40)
# shadow layer, same canvas as hoop.png plus room below
hw,hh=hoop_t.size; extra=int(hh*0.12)
a=np.array(hoop_t)[...,3]
sh=np.zeros((hh+extra,hw),np.float32)
# contact shadow: squash the hoop's footprint into a flat ellipse at the base
foot_w=int(hw*0.62); foot_h=max(10,int(hh*0.05))
cv2.ellipse(sh,(hw//2,hh-40),(foot_w//2,foot_h),0,0,360,0.55,-1)
cv2.ellipse(sh,(hw//2,hh-40),(int(foot_w*0.18),max(4,foot_h//2)),0,0,360,0.85,-1)
sh=cv2.GaussianBlur(sh,(0,0),18)
shadow=np.zeros((hh+extra,hw,4),np.uint8); shadow[...,0]=28; shadow[...,1]=6; shadow[...,2]=14; shadow[...,3]=np.clip(sh*255,0,255).astype(np.uint8)
hoop_full=Image.new('RGBA',(hw,hh+extra),(0,0,0,0)); hoop_full.alpha_composite(hoop_t,(0,0))
hoop_full.save(SCR/'_hoop.png'); Image.fromarray(shadow).save(SCR/'_hoop_shadow.png')
comp=Image.new('RGBA',hoop_full.size,(0,0,0,0)); comp.alpha_composite(Image.fromarray(shadow)); comp.alpha_composite(hoop_full); comp.save(SCR/'_hoop_comp.png')
json.dump({'reflection_centre':[float(cx),float(cy)],'reflection_overlap_score':float(best[0]),'ellipse_center':[cx,cy],'ellipse_axes':[ax1,ax2],'ellipse_angle':ang,'wedge_polygon':[(395,640),(852,640),(1254,1236),(1254,1254),(0,1254),(0,1232)],'bbox':list(bb),'canvas':[hw,hh+extra]},open(SCR/'_hoop.json','w'))
v=Image.new('RGBA',comp.size,(235,225,215,255)); v.alpha_composite(comp); v.thumbnail((700,800)); v.save(SCR/'_hoopv.png')

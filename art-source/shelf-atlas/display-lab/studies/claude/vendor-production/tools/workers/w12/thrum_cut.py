from lib import *
M=A+'thrum/thrum-face.png'
img=np.array(Image.open(SRC/M).convert('RGB'))
R=[(335,0),(1165,0),(1165,425),(945,432),(870,560),(870,875),(760,885),(600,905),(565,945),(572,1060),(625,1130),(625,1250),(515,1250),(528,1125),(452,1005),(452,905),(392,862),(392,610),(330,488),(110,478),(110,128),(335,118)]
reg=np.zeros(img.shape[:2],np.uint8); cv2.fillPoly(reg,[np.int32(R)],255)
paper=np.median(img[reg==0].reshape(-1,3),0) if False else np.median(img[(reg==0)].reshape(-1,3),0)
prep=img.copy(); prep[reg==0]=paper.astype(np.uint8)
Image.fromarray(prep).save(SCR/'_thrum_prep.png')
import sys
for mode,holes,tol in [('flat','punch',float(sys.argv[1]) if len(sys.argv)>1 else 0)]:
    out,rep=CU.cutout(str(SCR/'_thrum_prep.png'),mode=mode,holes=holes,tol=tol,pad=8)
    out.save(SCR/f'_pol_{mode}.png'); print(mode,{k:rep[k] for k in ('mode','alpha_coverage_pct','fringe_score','halo_ratio','confidence','bbox')})
    v=Image.new('RGBA',out.size,(40,40,60,255)); v.alpha_composite(out); v.save(SCR/'_pol_view.png')
# post-process: fill small enclosed holes (pale glass and membrane), drop letter bits and specks
arr=np.array(out); al=arr[...,3].copy()
solid=(al>100).astype(np.uint8)
inv=(1-solid).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
h,w=al.shape
ox,oy=rep['bbox'][0]-8,rep['bbox'][1]-8
src=img[oy:oy+h,ox:ox+w]
yy,xx=np.mgrid[0:h,0:w]; jar=((xx+ox-628)/178.0)**2+((yy+oy-385)/215.0)**2<1
filled=np.zeros_like(al,bool)
for i in range(1,n):
    x,y,ww,hh,area=st[i]
    border = x==0 or y==0 or x+ww>=w or y+hh>=h
    comp=l==i
    if not border and (area<3000 or (area<20000 and jar[comp].mean()>0.6)):
        filled|=comp
filled=cv2.dilate(filled.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&(filled|(al>0)); al[filled]=255; arr[filled,:3]=src[filled]
hsv=cv2.cvtColor(arr[...,:3],cv2.COLOR_RGB2HSV)
burg=((hsv[...,0]>160)|(hsv[...,0]<8))&(hsv[...,2]<110)&(hsv[...,1]>80)
bm=burg.copy(); bm[:max(0,880-oy)]=False; al[bm]=0
n,l,st,_=cv2.connectedComponentsWithStats((al>100).astype(np.uint8))
keep=1+np.argmax(st[1:,4]); al[(l!=keep)&(l>0)]=0; al[l==0]=np.minimum(al[l==0],al[l==0])
# remove faint residue outside the kept component
mask=cv2.dilate((l==keep).astype(np.uint8),np.ones((3,3),np.uint8)); al[mask==0]=0
arr[...,3]=al; out2=Image.fromarray(arr)
out2.save(SCR/'_pol_final.png'); v=Image.new('RGBA',out2.size,(40,40,60,255)); v.alpha_composite(out2); v.save(SCR/'_pol_view.png')
json.dump({'region_polygon':R,'cutout_report':{k:rep[k] for k in ('mode','alpha_coverage_pct','fringe_score','halo_ratio','confidence','bbox')}},open(SCR/'_pol_meta.json','w'))

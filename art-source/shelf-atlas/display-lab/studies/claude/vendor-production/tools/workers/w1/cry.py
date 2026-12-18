import sys; sys.path.insert(0,'.')
from fx import *; from emb import emblem
job='toys/cryptid-department-evidence'
t,m,p,A,d,bb=emblem(job,'emblem: Cryptid title on the DEPARTMENT case folder (shelf header / lid art)')
# mark: navy floating-slabs pictogram stamped on the folder
x0,y0,x1,y1=118,560,365,790
c=A[y0:y1,x0:x1].copy(); rgb=c[:,:,:3].astype(np.float32)
lum=rgb.mean(2); k=np.clip((120-lum)/50,0,1)*(c[:,:,3]/255)
a=clean_alpha(k,min_area=40,fill=False,close=0)
big=(a>0.5).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(big,8)
pts=np.concatenate([np.column_stack(np.nonzero(lab==i))[:,::-1] for i in range(1,n) if st[i,4]>=2000])
hull=np.zeros_like(big); cv2.fillConvexPoly(hull,cv2.convexHull(pts.astype(np.int32)),1)
hull=cv2.dilate(hull,np.ones((9,9),np.uint8)); a=a*hull
c[:,:,3]=(a*255).astype(np.uint8); c,b2=trim(c,3)
save(c,d+'/mark.png')
prov(job,d+'/mark.png',m,p,'navy pictogram (two floating slabs, hairline gap) keyed off the buff folder by luminance (ramp 70..120), limited to the convex hull of the two slabs (drops hinge and folder-edge bits)',quad=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])
spec={"name":"cryptid-department","source":{"board":"cabinet","job":job,"master":m,"master_commit":COMMIT,"proposed_use":"Cryptid Department",
 "notes":"Re-set of the emblem: rounded lively Cryptid over weathered navy stencil DEPARTMENT on a buff folder. Study title 'A case of missing footprints' is not printed. CLASSIFIED stamp left as art, not lettering."},
 "badge":{"shape":"rect","fill":"#e2c48f","stroke":"#8a6a3a","stroke_width":4,"rx":10},"padding":28,
 "lines":[
  {"text":"Cryptid","font":"Inter Display","weight":900,"size":124,"tracking":0.0,"case":"as-is","fill":"#79c11f","round":10,"outline":{"color":"#1f2a44","width":8}},
  {"text":"Department","font":"Inter Display","weight":800,"size":72,"tracking":0.06,"case":"upper","fill":"#1f2a44","gap":8}]}
png=lettering(job,spec)
for n in ('type.json','type-outlined.json'):
    r=json.load(open(d+'/'+n)); r.update(master=m,master_commit=COMMIT,master_sha256=sha(p)); json.dump(r,open(d+'/'+n,'w'),indent=2)
print(proof(job,p,d+'/face.png',d+'/mark.png',png))

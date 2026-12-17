import sys; sys.path.insert(0,'.')
from fx import *
job='toys/hazard-berry-charm-set'
t,m,p,im=load(job); d=outdir(job); A=rgba_of(im)
H,W=A.shape[:2]
# 1. cylinder unwrap of the front wrap label
cx,R,b=457.0,258.0,30.0      # jar axis x, radius px, ellipse minor half-axis of a horizontal ring
tm=math.radians(62); y_top,y_bot=250.0,562.0   # label band at the front centre line
Wo=int(round(R*2*tm)); Ho=int(round(y_bot-y_top))
u=np.linspace(-tm,tm,Wo,dtype=np.float32); v=np.linspace(y_top,y_bot,Ho,dtype=np.float32)
U,V=np.meshgrid(u,v)
mapx=(cx+R*np.sin(U)).astype(np.float32); mapy=(V-b*(1-np.cos(U))).astype(np.float32)
lab=cv2.remap(A,mapx,mapy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
lab[:,:,3]=255
save(lab,d+'/face.png')
prov(job,d+'/face.png',m,p,'cylinder unwrap of the tub wrap label with cv2.remap: x = cx + R sin(t), y = v - b (1 - cos t)',quad=None,
     extra={'unwrap':{'axis_x':cx,'radius_px':R,'ring_minor_half_axis_px':b,'theta_deg':[-62,62],'band_y_at_centre':[y_top,y_bot]},
            'face':'tub wrap label, unwrapped (HAZARD PULSE)'})
# 2. whole tub front, silhouette mask (lid ellipse + body + base ellipse)
mk=Image.new('L',(W*4,H*4),0); dr=ImageDraw.Draw(mk)
s=4
dr.ellipse([(457-261)*s,(38)*s,(457+261)*s,(152)*s],fill=255)
dr.rectangle([196*s,95*s,718*s,578*s],fill=255)
dr.ellipse([(457-259)*s,(540)*s,(457+259)*s,(612)*s],fill=255)
al=np.array(mk.resize((W,H),Image.LANCZOS))
tub=A.copy(); tub[:,:,3]=al; tub,bb=trim(tub,0)
save(tub,d+'/face-2.png')
prov(job,d+'/face-2.png',m,p,'whole tub, front three-quarter (not rectified: round object); silhouette mask from the lid ellipse, body rectangle and base ellipse',quad=[[bb[0],bb[1]],[bb[2],bb[1]],[bb[2],bb[3]],[bb[0],bb[3]]],
     extra={'face':'collector tub, whole front view'})
# 3/4. die-cut stickers: white border keyed, holes filled
def sticker(box,name,label):
    x0,y0,x1,y1=box; c=A[y0:y1,x0:x1].copy()
    rgb=c[:,:,:3].astype(np.float32)
    white=((rgb.min(2)>120)&((rgb.max(2)-rgb.min(2))<55)).astype(np.uint8)
    white=cv2.morphologyEx(white,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    n,labm,st,_=cv2.connectedComponentsWithStats(white,8)
    i=1+np.argmax(st[1:,4]); ring=(labm==i).astype(np.uint8)
    a=clean_alpha(ring.astype(np.float32),min_area=1000,fill=True,close=0)
    a=cv2.GaussianBlur(a.astype(np.float32),(0,0),0.7)
    c[:,:,3]=(a*255).astype(np.uint8); c,bb=trim(c,2)
    out=d+f'/{name}.png'; save(c,out)
    prov(job,out,m,p,'die-cut sticker: largest white-border component keyed (min RGB > 120, chroma < 55), enclosed area filled; lies flat on the satin and is NOT rectified',quad=[[x0+bb[0],y0+bb[1]],[x0+bb[2],y0+bb[1]],[x0+bb[2],y0+bb[3]],[x0+bb[0],y0+bb[3]]],extra={'face':label})
    return out
sticker((160,625,580,935),'face-3','sticker, scrunched coil')
sticker((590,625,1310,960),'face-4','sticker, sprung-open coil')
import shutil; shutil.copy(d+'/face-3.png',d+'/mark.png')
r=json.load(open(d+'/face-3.json')); r['output']=r['output'].replace('face-3.png','mark.png'); r['method']+='; used as the brand mark (the coil character)'
json.dump(r,open(d+'/mark.json','w'),indent=2)
print(lab.shape,tub.shape)

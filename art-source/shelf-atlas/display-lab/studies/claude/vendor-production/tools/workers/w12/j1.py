from lib import *
import header, cairosvg
job='retail/chromabyte-kiosk'; d=jdir(job)
M1=A+'chromabyte/chromabyte-face.png'; M2=A+'chromabyte/chromabyte-pouch.png'
f=rgba(M1); f.save(d/'face.png',optimize=True)
rec(d/'face.png',job,M1,{'crop_quad_TL_TR_BR_BL':[[0,0],[1254,0],[1254,1254],[0,1254]],'method':'flat full-bleed print art, copied without warp','face':'pouch front print'})
img=cv2.imread(str(SRC/M2)); q=[[122,22],[872,22],[868,885],[128,885]]
w,H_,size=warp(img,q)
im=Image.fromarray(cv2.cvtColor(w,cv2.COLOR_BGR2RGB)).convert('RGBA')
# soften the pouch's rounded top corners
a=np.full((size[1],size[0]),255,np.uint8); r=22
for cx in (r,size[0]-r):
    a[:r,cx-r if cx>r else 0:cx+r if cx>r else r][:]=a[:r,cx-r if cx>r else 0:cx+r if cx>r else r]
m=np.zeros_like(a); cv2.rectangle(m,(r,0),(size[0]-r,size[1]),255,-1); cv2.rectangle(m,(0,r),(size[0],size[1]),255,-1)
cv2.circle(m,(r,r),r,255,-1); cv2.circle(m,(size[0]-r,r),r,255,-1); im.putalpha(Image.fromarray(m))
im.save(d/'face-2.png',optimize=True)
rec(d/'face-2.png',job,M2,{'crop_quad_TL_TR_BR_BL':q,'method':'cv2.getPerspectiveTransform + warpPerspective; rounded top corners masked; the pedestal edge cuts the bottom','face':'photographed stand-up pouch front (window shows real crisps)'})
# mark: the printed wordmark keyed off the aubergine field
arr=np.array(rgba(M1).convert('RGB'))[8:196,15:1245].astype(np.float32)
bgc=np.median(np.concatenate([arr[:4].reshape(-1,3),arr[:,:4].reshape(-1,3),arr[:,-4:].reshape(-1,3)]),0)
dist=np.linalg.norm(arr-bgc,axis=2); al=np.clip((dist-35)/45,0,1)
al=cv2.morphologyEx((al*255).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats((al>128).astype(np.uint8)); big=np.isin(l,[i for i in range(1,n) if st[i,4]>400]); al[~cv2.dilate(big.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)]=0
# unmix the aubergine from soft edges
a3=(al/255.0)[...,None]; fgc=np.where(a3>0.05,(arr-bgc*(1-a3))/np.maximum(a3,0.05),arr); fgc=np.clip(fgc,0,255)
out,_bb=trim(Image.fromarray(np.dstack([fgc.astype(np.uint8),al])),8); rep=None
out.save(d/'mark.png',optimize=True)
rec(d/'mark.png',job,M1,{'crop_box_xywh':[15,8,1230,188],'method':'colour-distance key against the aubergine field (ramp 35..80 RGB units), specks under 400 px removed, edge colour unmixed','face':'printed CHROMABYTE wordmark with orange shadow (as generated; its B reads like a lowercase b, header.svg corrects it)'})
# header
info=header.build(d)
cairosvg.svg2png(url=str(d/'header-outlined.svg'),write_to=str(d/'header.png'),output_width=2048,output_height=256)
for n in ('header.svg','header-outlined.svg'):
    rec(d/n,job,M1,{'output_size':[2048,256],'output_units':'SVG px','method':'scratch header.py: HarfBuzz shaping + fontTools outlines; live flavour keeps <text> with an even-odd clip path for the bite, outlined flavour removes the bite by boolean difference (skia-pathops)','params':info,'face':'shelf-edge header strip, 8:1, square pixel bite from the top-right of the B'})
rec(d/'header.png',job,M1,{'method':'cairosvg render of header-outlined.svg, transparent','params':info,'face':'shelf-edge header strip, 8:1'})
spec={'lines':[{'text':'CHROMABYTE','font':'Inter Display','weight':900,'italic':True,'size':120,'tracking':0.0,'case':'upper','fill':'#fbefd6','shadow':{'type':'drop','dx':6,'dy':6,'color':'#ee7a1c'}},
               {'text':'Tricolor crisps','font':'Inter Display','weight':800,'italic':True,'size':52,'tracking':0.01,'case':'as-is','fill':'#f6c618','gap':24}],'background':'#2a0b2e','padding':30}
tp=do_type(job,d,M1,spec)
proof(job,M1,d/'face.png',d/'mark.png',d/'header.png')
print('ok')

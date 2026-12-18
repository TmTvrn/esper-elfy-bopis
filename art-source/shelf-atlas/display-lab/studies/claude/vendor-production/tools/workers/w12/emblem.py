from lib import *
M=A+'solweft/solweft-sun.png'
img=cv2.imread(str(SRC/M)); x0,y0,x1,y1=295,330,980,722
c=cv2.medianBlur(img,9)[y0:y1,x0:x1]
hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV).astype(int); S,V=hsv[...,1],hsv[...,2]
lbl=np.zeros(c.shape[:2],np.uint8)            # 0 cream / background
H=hsv[...,0]; lbl[(S>=150)&(H>=12)]=1                      # ochre sun (hue, robust to cushion shading)
lbl[(S>=150)&(H<12)]=2                       # rust strokes
poly=np.int32([(300,450),(400,370),(520,342),(640,348),(700,372),(905,335),(975,400),(975,560),(900,640),(700,716),(500,716),(400,670),(300,500)])-[x0,y0]
pm=np.zeros_like(lbl); cv2.fillPoly(pm,[poly],1); lbl[pm==0]=0
lbl[(lbl==1)&(np.arange(lbl.shape[0])[:,None]+y0>660)]=0   # piping and seat below the sun are not motif
# seam between the two cushions: fill from the neighbouring columns
sa,sb=616-x0,646-x0
for y in range(lbl.shape[0]):
    L,R=lbl[y,sa-1],lbl[y,sb]
    mid=(sa+sb)//2
    lbl[y,sa:mid]=L; lbl[y,mid:sb]=R if R==L or True else L
for _ in range(3):
    votes=np.stack([cv2.blur((lbl==i).astype(np.float32),(9,9)) for i in range(3)],0); lbl=votes.argmax(0).astype(np.uint8)
pal=np.array([[200,225,240],[34,128,232],[28,60,165]],np.uint8)  # BGR: cream, ochre, rust
post=pal[lbl]
up=cv2.resize(post,(post.shape[1]*2,post.shape[0]*2),interpolation=cv2.INTER_NEAREST)
cv2.imwrite(str(SCR/'_emb_post.png'),up)
json.dump({'crop_x0y0x1y1':[x0,y0,x1,y1],'seam_columns':[616,646],'classes':'cream S<150 or V..; ochre S>=150 and H>=12; rust S>=150 and H<12 (OpenCV HSV after a 9 px median)','motif_polygon':(poly+[x0,y0]).tolist(),'palette_hex':['#f0e1c8','#e88022','#a53c1c']},open(SCR/'_emb.json','w'))

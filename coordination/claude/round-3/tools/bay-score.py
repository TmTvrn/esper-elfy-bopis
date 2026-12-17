import sys,glob,re,numpy as np
from PIL import Image
rows=[]
for f in sorted(glob.glob(sys.argv[1]+'/bay*-g.png')):
    bid=re.search(r'bay(\d+)-g',f).group(1)
    a=np.asarray(Image.open(f).convert('RGB'),dtype=float)
    L=a[...,0]*.2126+a[...,1]*.7152+a[...,2]*.0722
    H,W=L.shape; y0=int(.20*H)
    c=L[int(.10*H):int(.85*H),int(.25*W):int(.75*W)]
    s=np.concatenate([L[int(.10*H):int(.85*H),:int(.20*W)].ravel(),L[int(.10*H):int(.85*H),int(.80*W):].ravel()])
    body=L[y0:]
    t=np.percentile(body,98)
    mask=body>=t
    inside=mask[:, int(.25*W):int(.75*W)].copy()
    inside[int(.85*H)-y0:]=False
    own=inside.sum()/mask.sum()
    sd=c.std(); dm=abs(c.mean()-s.mean())
    score=100*(.4*min(sd/60,1)+.3*min(dm/40,1)+.3*own)
    rows.append((score,bid,sd,c.mean(),s.mean(),own))
rows.sort()
for r in rows: print('%5.1f bay%s sdC %4.1f mC %5.1f mS %5.1f own %.2f'%r)

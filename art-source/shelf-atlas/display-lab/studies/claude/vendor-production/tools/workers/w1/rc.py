import sys; sys.path.insert(0,'.')
from fx import *
job='toys/rotten-cherry-arcade-mystery-pack'
t,m,p,im=load(job); d=outdir(job); A=rgba_of(im)
# face: sealed pouch, straight-on; outline polygon follows the crimped seals and the pillowed right side
poly=[(38,50),(597,48),(588,140),(560,700),(552,822),(45,826),(42,700),(40,140)]
H,W=A.shape[:2]
f=A.copy(); f[:,:,3]=poly_alpha(W,H,poly)
f,bb=trim(f,0)
save(f,d+'/face.png')
prov(job,d+'/face.png',m,p,'pouch hangs straight-on (no warp); polygon mask along the crimp seals and the pillowed right edge, cropped to its bbox',quad=[list(map(int,(bb[0],bb[1]))),[bb[2],bb[1]],[bb[2],bb[3]],[bb[0],bb[3]]],
     extra={'polygon':poly,'face':'foil mystery pouch, front'})
# face-2: the trading card, tilted back -> perspective warp to 63x88 proportion
q=[[1069,216],[1497,226],[1468,850],[1030,830]]
W2,H2=448,626
c,M=warp(A,q,(W2,H2))
c[:,:,3]=rounded_alpha(W2,H2,26)
save(c,d+'/face-2.png')
prov(job,d+'/face-2.png',m,p,'cv2.getPerspectiveTransform on the card corners (virtual sharp corners), output at the 63x88 mm card proportion, 26 px rounded-corner mask',quad=q,
     extra={'face':'uncaptioned trading card (two-ink screenprint)','aspect_source':'prompt: 63 x 88 mm card'})
# mark: the screenprinted creature keyed off the black card
card=np.median(c[30:80,30:80,:3].reshape(-1,3),0)
k=key_mask(c,card,40,75)
a=clean_alpha(k,min_area=60,fill=False,close=0)
mk=c.copy(); mk[:,:,3]=(a*255).astype(np.uint8); mk[:,:,3][rounded_alpha(W2,H2,26)<255]=0
mk[:24]=0; mk[-24:]=0; mk[:,:24]=0; mk[:,-24:]=0
mk,bb=trim(mk,3)
save(mk,d+'/mark.png')
prov(job,d+'/mark.png',m,p,'from face-2.png: the violet/volt screenprint creature keyed off the black card (median card colour, ramp 40..75 RGB)',quad=q,extra={'derived_from':'face-2.png','card_colour':card.tolist()})
print(f.shape,card)

"""Bakes the album of the park's friends: assets/paintings/friends.webp and src/people/friend-portraits.mjs.
From park/:   python3 -B -m tools.bakes.friends_album <folder with <slug>.png renders>     (without the folder those fifteen are left out)
Thirty-five are Steven's own Save Sparky portraits (art-source/shelf-atlas/display-lab/casting/refs, CC0). The figure is taken as it is;
only the plain gray behind it gives way to a backdrop in the colors of the land where that friend lives. The other fifteen friends never had a
portrait: they are renders of their own park models on a clear ground, and only the passport shows them. Needs Pillow, numpy and scipy."""
import json,os,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
from plan.paths import ASSETS,REPO,SRC
from plan.source_values import exported_value
REFS=f'{REPO}/art-source/shelf-atlas/display-lab/casting/refs/'
LANDS=exported_value('LANDS','lands.mjs')
SOURCE=dict(pluvia_grey='rain_belle',puffpet='gem_grinner',trunkle='maw_chest',bow_spectra='prism_titan',lullabane='moon_harlequin',periscout='goggle_strider',buzzglow='neon_box',
 isolde_coldfire='frost_puff',countess_driftbell='jelly_ballerina',snorkmaw='hazard_ogre',drizzle_bead='drip_harpist',dahl_ironbloom='jet_knuckle',drainspout='wave_sprite',shardling='amethyst_crawler')
# who lives where. The first of each row marked with * hangs large.
HOME=dict(tide='*tidebauble isolde_coldfire countess_driftbell drainspout brine polyp lagoon puddle',pipe='*geyser wrack plasmo',dig='shardling periscout vug',midway='buzzglow scoreblaze',
 collect='*boggleflop drizzle_bead dahl_ironbloom chalkfiend quillbreach snorkmaw',clock='orbitot',crew='hush_behind',orchard='sporelight_drifter thornwail',
 cloud='*lanterngrin lullabane crinkleton nova_twinkle pluvia_grey vitreel puffpet trunkle bow_spectra')
MODELS=dict(cloud='big_compact hushery',yard='big_windup big_rail big_tread big_skate',paper='big_crayons',collect='big_harp',pipe='big_gloop',midway='big_drums wander_stage',market='big_oven',dig='sighing_arch the_forgotten',star='ollo')
if sys.argv[1:2]==['homes']:print(json.dumps({**{s.strip('*'):k for k,v in HOME.items() for s in v.split()},**{s:k for k,v in MODELS.items() for s in v.split()}}));sys.exit()
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
mix=lambda a,b,t:a+(b-a)*t
def backdrop(land,n,light):
    L=LANDS[land];w0,w1,w2=map(rgb,L['wall']);glow,metal=rgb(L['glow']),rgb(L['metal'][0])
    if land=='crew':w0,w1,w2=rgb('#2b1840'),rgb('#5a2f73'),rgb('#a35cb0') # the Grin has its own violet
    if land=='paper':w2=rgb('#8f7fc9')
    y,x=np.mgrid[0:n,0:n]/(n-1);r=np.hypot(x-.5,y-.45)
    im=mix(mix(w0,np.zeros(3),.12),mix(w0,w1,.75),y[...,None]**1.2)
    disc=mix(w0,w1,.95) if light else mix(w1,w2,.7);heart=mix(disc,glow,.14 if light else .3)
    e=1.5/n;a=np.clip((.4-r)/e+.5,0,1)[...,None];im=mix(im,mix(heart,disc,np.clip(r/.4,0,1)[...,None]**1.4),a)
    ring=np.clip((.009-abs(r-.437))/e+.5,0,1)[...,None];im=mix(im,mix(metal,w1,.2),ring*.8)
    return im*(1-.34*np.clip((np.hypot(x-.5,y-.5)-.42)/.3,0,1)[...,None])
def key(p):
    """figure and how solid it is: what differs from the gray, plus everything the gray cannot reach from the edge"""
    im=np.asarray(Image.open(p).convert('RGB'),float);bg=np.median(np.concatenate([im[:6].reshape(-1,3),im[-6:].reshape(-1,3),im[:,:6].reshape(-1,3),im[:,-6:].reshape(-1,3)]),0)
    d=np.abs(im-bg).max(2);s=nd.gaussian_filter(d,.8);near=s<9
    lab,_=nd.label(near);edge=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));out=np.isin(lab,edge[edge>0])
    size=np.bincount(lab.ravel());flat=nd.gaussian_filter((s<4.5).astype(float),2)
    inner=np.isin(lab,[i for i in range(1,len(size)) if size[i]>220 and i not in edge and flat[lab==i].mean()>.6]);hole=out|inner
    soft=np.clip((s-5)/17,0,1);reach=nd.binary_dilation(hole,iterations=3);a=np.where(hole,0,np.where(reach,soft,1.))
    return im,bg,a
def place(im,bg,a,n):
    """the figure at one common size, feet on one line"""
    ys,xs=np.where(a>.5);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;k=float(min(.9*n/(x1-x0),.885*n/(y1-y0)))
    ox=float(n/2-k*(x0+x1)/2);oy=float(.945*n-k*y1);M=(1/k,0,-ox/k,0,1/k,-oy/k)
    big=lambda q,fill:np.asarray(Image.fromarray(np.uint8(np.clip(q,0,255))).filter(ImageFilter.GaussianBlur(max(0,.42/k-.42))).transform((n,n),Image.AFFINE,M,Image.BICUBIC,fillcolor=fill),float)
    return big(im,tuple(int(v) for v in bg)),big(a*255,0)/255,(ox+k*x0,ox+k*x1)
def portrait(land,n,im,bg,a):
    f,al,(x0,x1)=place(im,bg,a,n);lum=(f@[.3,.59,.11])[al>.6].mean()/255;back=backdrop(land,n,lum>.5)
    y,x=np.mgrid[0:n,0:n];sh=np.exp(-(((x-(x0+x1)/2)/(.42*(x1-x0)))**2+((y-.945*n)/(.035*n))**2)*1.3)[...,None];back=back*(1-.55*sh)
    al=al[...,None];return np.uint8(np.clip(f+(1-al)*(back-bg),0,255)) # what shines through glass and water takes the new ground too
W,H,C=2048,1664,256;sheet=Image.new('RGB',(W,H),'#241242');cells={};free=[(x*C,y*C) for y in range(6) for x in range(8)]
big=[(s[1:],k) for k,v in HOME.items() for s in v.split() if s[0]=='*'];small=[(s,k) for k,v in HOME.items() for s in v.split() if s[0]!='*']
for i,(s,land) in enumerate(big):
    x,y=i*2*C,0;sheet.paste(Image.fromarray(portrait(land,2*C,*key(REFS+SOURCE.get(s,s)+'.jpg'))),(x,y));cells[s]=[x,y,2*C]
    free=[q for q in free if not(x<=q[0]<x+2*C and q[1]<2*C)]
for s,land in small:
    x,y=free.pop(0);sheet.paste(Image.fromarray(portrait(land,C,*key(REFS+SOURCE.get(s,s)+'.jpg'))),(x,y));cells[s]=[x,y,C]
x,y=free.pop(0) # the mirror's silver: a cool sky, a warm floor and two long glints
v,u=np.mgrid[0:C,0:C]/(C-1);m=mix(mix(rgb('#f4fbff'),rgb('#8fb4d6'),np.clip(v*1.5,0,1)[...,None]),rgb('#ffe0c0'),np.clip(v*2.2-1.35,0,1)[...,None])
for c,w in((.62,.09),(.86,.035)):m=mix(m,np.full(3,255.),(np.clip((w-abs(u+v*.55-c))/.012,0,1)*.6)[...,None])
sheet.paste(Image.fromarray(np.uint8(m)),(x,y));cells['you']=[x,y,C]
if sys.argv[1:]:
    for i,(s,land) in enumerate((s,k) for k,v in MODELS.items() for s in v.split()):
        q=np.asarray(Image.open(f'{sys.argv[1]}/{s}.png').convert('RGBA'),float);a=q[...,3]/255;im=q[...,:3]*a[...,None]+127*(1-a[...,None])
        x,y=i*C//2,6*C;sheet.paste(Image.fromarray(portrait(land,2*C,im,np.full(3,127.),a)).resize((C//2,C//2),Image.LANCZOS),(x,y));cells[s]=[x,y,C//2]
sheet.save(ASSETS/'paintings/friends.webp',quality=84,method=6)
open(SRC/'people/friend-portraits.mjs','w').write('// Where each friend of the park stands on assets/paintings/friends.webp: [x, y, size] in pixels. Written by tools/bakes/friends_album.py.\n'
 f'export const SHEET=[{W},{H}]\nexport const FACE={{'+',\n '.join(', '.join(f'{k}:{json.dumps(v,separators=(",",":"))}' for k,v in list(cells.items())[i:i+6]) for i in range(0,len(cells),6))+'}\n')
print(len(cells),'cells',os.path.getsize(ASSETS/'paintings/friends.webp')//1024,'KB')

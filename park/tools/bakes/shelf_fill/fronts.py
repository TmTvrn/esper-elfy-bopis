"""The printed front of a pack: the print shop draws it (studio/print-shop, node print.mjs build)."""
import colorsys,os
from PIL import Image
from .catalog import CELL,contrast_ink,lum

def palette_from(im):
    q=im.convert('RGB').resize((64,64)).quantize(colors=10,method=Image.MEDIANCUT)
    pal=q.getpalette();cols=sorted(q.getcolors(),reverse=True)
    best=[]
    for n,i in cols:
        c=tuple(pal[3*i:3*i+3]);h,s,v=colorsys.rgb_to_hsv(*[x/255 for x in c])
        best.append((n*(.15+s*s)*(.2+v),c,h,s,v))
    best.sort(reverse=True)
    ground=best[0]
    g=colorsys.hsv_to_rgb(ground[2],min(.85,max(ground[3],.45)),min(.78,max(ground[4],.34)))
    if ground[3]<.12:g=colorsys.hsv_to_rgb(ground[2],ground[3],min(.9,max(ground[4],.2)))
    ground_rgb=tuple(int(x*255) for x in g)
    acc=None
    for sc,c,h,s,v in best[1:]:
        if abs(lum(c)-lum(ground_rgb))>70:acc=c;break
    return ground_rgb,acc or contrast_ink(ground_rgb)
# Sibling editions: shelf dressing that keeps one line from filling a whole deck. new key: (base, name).
EDITION={'geode-mosswink':('geode-gazestone','Geode · Mosswink'),'geode-tidepurr':('geode-quakebelly','Geode · Tidepurr'),
 'geode-nightnub':('geode-corona','Geode · Nightnub'),'geode-peachfuss':('geode-sulkstone','Geode · Peachfuss'),
 'riftwick-frost':('riftwick-box','Riftwick Frost'),
 'phantom-picnic-moonlit':('phantom-picnic-pouch','Picnic Moonlit'),'plushtosh-mint':('plushtosh-pillow-wrap','Plushtosh Mint'),
 'peppermoon-tide':('peppermoon-crescent-light','Peppermoon Tide'),
 'foamline-surf':('foamline','Foamline Surf'),'foamline-grape':('foamline','Foamline Grape'),'fuzzy-lime':('fuzzy-theory-plush-and-clip','Fuzzy Lime'),
 'bather-coral':('pond-drowned_bather_3d','Bather Coral'),'minnow-gold':('pond-dewdrop_minnow','Minnow Gold'),'calyx-moss':('calyx-dawn','Moss Prism'),
 'tide-coral':('tide-tide','Tide Coral'),'tide-racer-violet':('tide-racer','Racer Violet'),'tide-spray-lime':('tide-spray','Spray Lime')}
def front(k):
    """The front of this line as one cell, with the pack colour and accent taken from it."""
    im=Image.open(os.path.join(os.path.dirname(__file__),'prints',k+'.webp')).convert('RGB').resize((CELL,CELL),Image.LANCZOS)
    return (im,*palette_from(im))

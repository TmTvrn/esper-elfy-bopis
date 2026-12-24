"""Draws the printed front of a pack: from its face image where there is one, else by hand."""
import colorsys,math,os,random,zlib
from PIL import Image,ImageDraw,ImageFont
from plan.paths import REPO as ROOT
from .catalog import CELL,DEPT,DRAWN,MOTIF_FALLBACK,PROD,contrast_ink,hexrgb,lum,mix

F=lambda n:'/usr/share/fonts/opentype/inter/Inter-%s.otf'%n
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
def fit_font(d,text,font,maxw,size,minsize=18):
    while size>minsize:
        f=ImageFont.truetype(font,size)
        if d.textlength(text,font=f)<=maxw:return f
        size-=2
    return ImageFont.truetype(font,minsize)
def mark(d,cx,cy,r,seed,fg,bg):
    """Maker mark: one of eight original geometric badges."""
    k=seed%8
    d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=fg)
    r2=r*.62
    pts=lambda n,off,rr:[(cx+rr*math.sin(off+i*math.tau/n),cy-rr*math.cos(off+i*math.tau/n)) for i in range(n)]
    if k==0:d.polygon(pts(3,0,r2),fill=bg)
    elif k==1:d.polygon(pts(4,0,r2),fill=bg)
    elif k==2:
        d.ellipse((cx-r2,cy-r2,cx+r2,cy+r2),outline=bg,width=max(2,int(r*.2)));d.ellipse((cx-r*.2,cy-r*.2,cx+r*.2,cy+r*.2),fill=bg)
    elif k==3:
        for s in(-.34,.34):d.polygon([(cx-r2,cy+s*r+r*.18),(cx,cy+s*r-r*.28),(cx+r2,cy+s*r+r*.18),(cx,cy+s*r-r*.02)],fill=bg)
    elif k==4:d.polygon([(x,y) for i,(x,y) in enumerate(sum(zip(pts(5,0,r2*1.15),pts(5,math.pi/5,r2*.5)),()) if False else []) ] or sum([[a,b] for a,b in zip(pts(5,0,r2*1.15),pts(5,math.pi/5,r2*.5))],[]),fill=bg)
    elif k==5:d.pieslice((cx-r2,cy-r2,cx+r2,cy+r2),20,200,fill=bg);d.ellipse((cx+r*.1,cy-r*.55,cx+r*.45,cy-r*.2),fill=bg)
    elif k==6:
        for a,b in((-.3,-.3),(.3,.3),(-.3,.3),(.3,-.3)):d.rectangle((cx+a*r-r*.2,cy+b*r-r*.2,cx+a*r+r*.2,cy+b*r+r*.2),fill=bg)
    else:d.polygon(pts(6,0,r2),fill=bg);d.polygon(pts(3,math.pi,r2*.55),fill=fg)
def eyes(d,x,y,r,n,ink):
    for i in range(n):
        ex=x+(i-(n-1)/2)*r*2.3
        d.ellipse((ex-r,y-r*1.1,ex+r,y+r*1.1),fill=(255,250,235),outline=ink,width=max(2,int(r*.18)))
        d.ellipse((ex-r*.45,y-r*.45,ex+r*.45,y+r*.5),fill=ink)
        d.ellipse((ex-r*.3,y-r*.35,ex-r*.02,y-r*.08),fill=(255,255,255))
VARIANT={'pond-dewdrop_minnow':4,'fuzzy-theory-plush-and-clip':1,'plushtosh-pillow-wrap':2,'phantom-picnic-pouch':3,'sludge-wink':0,
         'yard-solutions-turning-tree':1}
# Sibling editions: shelf dressing that keeps one line from filling a whole deck. new key: (base, name, hue turn).
EDITION={'geode-mosswink':('geode-gazestone','Geode · Mosswink',.34),'geode-tidepurr':('geode-quakebelly','Geode · Tidepurr',.5),
 'geode-nightnub':('geode-corona','Geode · Nightnub',.62),'geode-peachfuss':('geode-sulkstone','Geode · Peachfuss',.42),
 'riftwick-frost':('riftwick-box','Riftwick Frost',.52),
 'phantom-picnic-moonlit':('phantom-picnic-pouch','Picnic Moonlit',.46),'plushtosh-mint':('plushtosh-pillow-wrap','Plushtosh Mint',.4),
 'peppermoon-tide':('peppermoon-crescent-light','Peppermoon Tide',.5),
 'foamline-surf':('foamline','Foamline Surf',.34),'foamline-grape':('foamline','Foamline Grape',.7),'fuzzy-lime':('fuzzy-theory-plush-and-clip','Fuzzy Lime',.3),
 'bather-coral':('pond-drowned_bather_3d','Bather Coral',.55),'minnow-gold':('pond-dewdrop_minnow','Minnow Gold',.6),'calyx-moss':('calyx-dawn','Moss Prism',.25),
 'tide-coral':('tide-tide','Tide Coral',.52),'tide-racer-violet':('tide-racer','Racer Violet',.66),'tide-spray-lime':('tide-spray','Spray Lime',.3)}
def turned(rgb,by):
    h,l,s=colorsys.rgb_to_hls(*[v/255 for v in rgb])
    return tuple(int(v*255) for v in colorsys.hls_to_rgb((h+by)%1,l,s))
def motif(d,kind,cx,cy,s,acc,ground,rng):
    """One bold original toy picture, radius about s."""
    ink=(30,20,52);light=mix(acc,(255,255,255),.45);dark=mix(ground,(0,0,0),.4);w=max(3,int(s*.06))
    P=lambda pts,fill:d.polygon([(cx+x*s,cy+y*s) for x,y in pts],fill=fill,outline=ink,width=w)
    E=lambda x0,y0,x1,y1,fill,o=ink:d.ellipse((cx+x0*s,cy+y0*s,cx+x1*s,cy+y1*s),fill=fill,outline=o,width=w)
    if kind=='blob':
        v=VARIANT.get(rng.key,rng.randrange(5))
        if v in(0,3):
            for x in(-.55,.55):
                d.line((cx+x*s*.6,cy-s*.3,cx+x*s,cy-s),fill=ink,width=w*2);E(x-.14,-1.14,x+.14,-.86,light)
        if v==1:
            for i,x in enumerate((-.55,-.18,.2,.56)):P([(x-.16,-.3),(x,-1.05+.12*(i%2)),(x+.18,-.3)],light)
        if v==2:
            for x in(-1,1):P([(x*.6,-.1),(x*1.25,-.75),(x*1.15,.35),(x*.7,.4)],light)
        if v==4:
            d.line((cx,cy-s*.4,cx+s*.3,cy-s*.95),fill=ink,width=w*2);E(.14,-1.2,.56,-.8,light)
        for x in((-.62,0,.62) if v%2==0 else (-.4,.4)):E(x-.28,.45,x+.28,.92,mix(acc,ground,.25))
        if v==1:d.rounded_rectangle((cx-s*.8,cy-s*.55,cx+s*.8,cy+s*.75),radius=int(s*.35),fill=acc,outline=ink,width=w)
        elif v==2:P([(-.45,-.75),(.45,-.75),(.9,.75),(-.9,.75)],acc)
        elif v==4:E(-.68,-.85,.68,.8,acc)
        else:E(-.9,-.6,.9,.75,acc)
        eyes(d,cx,cy-s*.08,s*(.2 if v!=4 else .26),(1,3,2,2,1)[v],ink)
        if v==3:P([(-.3,.22),(.3,.22),(0,.6)],dark)
        else:d.arc((cx-s*.3,cy+s*.1,cx+s*.3,cy+s*.48),15,165,fill=ink,width=w)
    elif kind=='bather':
        E(-1.0,.25,1.0,.95,light)
        P([(-.55,.5),(-.62,-.35),(-.2,-.8),(.3,-.75),(.6,-.3),(.55,.5)],acc)
        for x in(-.75,.75):P([(x*.75,-.1),(x*1.35,-.55),(x*1.2,.15)],mix(acc,ground,.3))
        eyes(d,cx,cy-s*.28,s*.16,2,ink);E(-.95,.45,.95,.9,mix(light,ground,.35))
    elif kind=='harp':
        P([(-.75,.8),(-.5,-.85),(.55,-.6),(.8,.8),(.55,.8),(.4,-.3),(-.35,-.4),(-.5,.8)],acc)
        for i in range(5):
            x=-.3+i*.15;d.line((cx+x*s,cy-s*.35,cx+x*s,cy+s*.55),fill=light,width=w)
        E(-.42,.3,.42,.95,light);eyes(d,cx,cy+s*.55,s*.11,2,ink)
    elif kind=='grin':
        v=rng.gv
        for x in(-1,1):
            if v%3==0:P([(x*.35,-.62),(x*1.05,-1.05),(x*.85,-.3)],light)
            elif v%3==1:E(x*.78-.3,-.95,x*.78+.3,-.35,light)
            else:P([(x*.7,-.2),(x*1.3,-.55),(x*1.05,.05),(x*1.3,.4),(x*.7,.35)],light)
        if v==1:P([(-.55,-.85),(.55,-.85),(1.0,.9),(-1.0,.9)],acc)
        elif v==2:d.rounded_rectangle((cx-s*.9,cy-s*.7,cx+s*.9,cy+s*.95),radius=int(s*.3),fill=acc,outline=ink,width=w)
        elif v==3:P([(0,-1.0),(.95,-.2),(.75,.95),(-.75,.95),(-.95,-.2)],acc)
        elif v==4:E(-.78,-1.0,.78,.98,acc)
        elif v==5:P([(-.95,-.6),(-.3,-.8),(0,-.5),(.3,-.8),(.95,-.6),(.65,.95),(-.65,.95)],acc)
        else:E(-.95,-.75,.95,.95,acc)
        eyes(d,cx,cy-s*.3,s*.14,(2,3,4,1,5,2)[v],ink)
        E(-.7,.02,.7,.72,dark)
        for i in range(6):
            x=-.55+i*.22;P([(x-.08,.1),(x+.08,.1),(x,.34)],(255,248,226));P([(x-.02,.65),(x+.2,.65),(x+.09,.44)],(255,248,226))
    elif kind=='geode':
        P([(-.95,.25),(-.7,-.55),(0,-.9),(.75,-.5),(.95,.3),(.45,.9),(-.5,.88)],mix(ground,(255,255,255),.25))
        P([(-.6,.18),(-.45,-.35),(0,-.58),(.48,-.3),(.6,.2),(.28,.55),(-.32,.55)],dark)
        for x,h,c in((-.3,.55,acc),(0,.85,light),(.3,.62,acc)):P([(x-.14,.5),(x-.14,.5-h*.7),(x,.5-h),(x+.14,.5-h*.7),(x+.14,.5)],c)
        eyes(d,cx,cy+s*.62,s*.13,2,ink)
    elif kind=='prism':
        P([(0,-1.0),(.62,-.25),(0,.95),(-.62,-.25)],acc);P([(0,-1.0),(.2,-.22),(0,.95),(-.2,-.22)],light)
        for x,y in((-.85,.35),(.85,.1),(.7,-.75)):P([(x,y-.2),(x+.14,y),(x,y+.2),(x-.14,y)],light)
    elif kind=='swirl':
        for i in range(70):
            a=i*.24;r=.08+i*.0125;x=r*math.cos(a);y=r*math.sin(a);q=.08+i*.0022
            d.ellipse((cx+(x-q)*s,cy+(y-q)*s,cx+(x+q)*s,cy+(y+q)*s),fill=mix(acc,light,(i//6)%2),outline=None)
        eyes(d,cx,cy,s*.12,2,ink)
    elif kind=='puffs':
        for i in range(17):
            x=rng.uniform(-.75,.75);y=rng.uniform(-.55,.55)-.1;q=rng.uniform(.18,.3)
            E(x-q,y-q,x+q,y+q,mix(acc,(255,255,255),rng.choice((0,.25,.5))))
        P([(-.8,.3),(.8,.3),(.6,1.0),(-.6,1.0)],mix(ground,(255,255,255),.2));eyes(d,cx,cy+s*.62,s*.14,2,ink)
    elif kind=='cup':
        d.line((cx+s*.1,cy-s*.5,cx+s*.55,cy-s*1.1),fill=ink,width=int(s*.17));d.line((cx+s*.1,cy-s*.5,cx+s*.55,cy-s*1.1),fill=light,width=int(s*.09))
        P([(-.62,-.45),(.62,-.45),(.42,.95),(-.42,.95)],acc);E(-.7,-.66,.7,-.3,light)
        eyes(d,cx,cy+s*.12,s*.16,2,ink);d.arc((cx-s*.22,cy+s*.24,cx+s*.22,cy+s*.55),10,170,fill=ink,width=w)
    elif kind=='rift':
        P([(-.85,-.7),(.85,-.7),(.85,.85),(-.85,.85)],dark)
        P([(.1,-.95),(-.35,.05),(0,.05),(-.2,.95),(.45,-.2),(.08,-.2),(.45,-.95)],acc);eyes(d,cx-s*.45,cy+s*.45,s*.12,2,ink)
    elif kind=='keys':
        for x,c,t in((-.35,acc,-.35),(.35,light,.35)):
            E(x-.34,-.82,x+.34,-.14,c);E(x-.13,-.61,x+.13,-.35,ground)
            P([(x-.09,-.2),(x+.09,-.2),(x+t*.5+.09,.85),(x+t*.5-.09,.85)],c);P([(x+t*.4,.5),(x+t*.4+.28*(1 if t>0 else -1),.52),(x+t*.45,.7)],c)
    elif kind=='reel':
        E(-.95,-.95,.95,.95,acc)
        for i in range(5):
            a=i*math.tau/5;E(.56*math.cos(a)-.24,.56*math.sin(a)-.24,.56*math.cos(a)+.24,.56*math.sin(a)+.24,dark)
        E(-.2,-.2,.2,.2,light)
    elif kind=='garment':
        P([(-.3,-.8),(0,-.66),(.3,-.8),(.95,-.35),(.72,.1),(.5,-.05),(.55,.9),(-.55,.9),(-.5,-.05),(-.72,.1),(-.95,-.35)],acc)
        E(-.25,.05,.25,.55,light);eyes(d,cx,cy+s*.28,s*.08,2,ink)
    elif kind=='pack':
        P([(-.62,-.55),(-.3,-.95),(.3,-.95),(.62,-.55),(.7,.9),(-.7,.9)],acc);P([(-.45,.2),(.45,.2),(.45,.75),(-.45,.75)],light)
        P([(-.55,-.4),(.55,-.4),(.5,-.05),(-.5,-.05)],mix(acc,ground,.3))
    elif kind=='pan':
        P([(.5,.05),(1.15,-.45),(1.3,-.28),(.62,.3)],light);E(-.95,-.3,.6,.85,dark);E(-.78,-.14,.43,.68,acc)
        for x,y in((-.35,.15),(.05,.35),(-.2,.45)):E(x-.14,y-.12,x+.14,y+.12,light)
        for x in(-.5,0):d.arc((cx+x*s,cy-s,cx+(x+.35)*s,cy-s*.4),90,270,fill=light,width=w)
    elif kind=='lamp':
        P([(-.25,.0),(-.7,-1.0),(.7,-1.0),(.25,0)],mix(acc,ground,.45));P([(-.34,0),(.34,0),(.26,.9),(-.26,.9)],acc);E(-.42,-.2,.42,.2,light)
    else:raise ValueError(kind)
def lines_for(name,wide):
    name=name.upper().replace(' • ',' ').replace(' · ',' ')
    words=name.split()
    if len(words)<2 or (wide and len(name)<16):return [name]
    best=min(range(1,len(words)),key=lambda i:max(len(' '.join(words[:i])),len(' '.join(words[i:]))))
    return [' '.join(words[:best]),' '.join(words[best:])]
def studio(k):
    """The print-shop front of this line, if it has one (studio/print-shop, node print.mjs build)."""
    path=os.path.join(os.path.dirname(__file__),'prints',k+'.webp')
    if not os.path.exists(path):return None
    im=Image.open(path).convert('RGB').resize((CELL,CELL),Image.LANCZOS)
    return (im,*palette_from(im),True)
def front(k,p,shape):
    if done:=studio(k):return done
    base,by=(EDITION[k][0],EDITION[k][2]) if k in EDITION else (k,0)
    seed=zlib.crc32(k.encode());rng=random.Random(seed);rng.key=k
    grins=sorted(q for q in PROD if q.startswith('grins-'));rng.gv=grins.index(k)%6 if k in grins else seed%6
    a=max(.5,min(2.2,p['w']/p['h']))
    H=512;W=int(H*a)
    src=p['src'];path=os.path.join(ROOT,src)
    use=src.endswith('.webp') and not p['flag'] and base not in DRAWN and os.path.exists(path)
    if base in MOTIF_FALLBACK and p['flag']:use=False
    if use:
        art=Image.open(path).convert('RGB')
        aw,ah=art.size
        art=art.crop((int(aw*.09),int(ah*.01),int(aw*.91),int(ah*.99)))   # derivatives smear their outer edge
        if by:
            hsv=art.convert('HSV');h,sat,v=hsv.split()
            art=Image.merge('HSV',(h.point(lambda x:(x+int(by*256))%256),sat,v)).convert('RGB')
        ground,acc=palette_from(art)
    else:
        g,c,m=DRAWN.get(base) or MOTIF_FALLBACK.get(base) or (DEPT[p['dept']][0],DEPT[p['dept']][2],'blob')
        ground,acc=hexrgb(g),hexrgb(c)
        if by:ground,acc=turned(ground,by),turned(acc,by)
    # variants sharing one print get their own ground colour
    if k in('wedges','moons'):
        ground=hexrgb({'wedges':'#c2521f','moons':'#3b2f9e'}[k]);acc=(255,220,90)
    for pre in ('car-wave-','car-sip-','car-bloom-','car-cap-','car-milk-','riot-','melt-','ring-','night-','spoon-'):
        if k.startswith(pre):
            sib=sorted(q for q in PROD if q.startswith(pre));i=sib.index(k)
            h,l,s=colorsys.rgb_to_hls(*[v/255 for v in ground])
            r=colorsys.hls_to_rgb((h+i*.137)%1,min(.62,max(.3,l)),max(.5,s));ground=tuple(int(v*255) for v in r);acc=contrast_ink(ground)
    ink=contrast_ink(ground)
    im=Image.new('RGB',(W,H),ground);d=ImageDraw.Draw(im)
    # backdrop: rays, bubbles or slant stripes so neighbours never share a texture
    style=seed%3;soft=mix(ground,(255,255,255),.14)
    if style==0:
        for i in range(0,360,30):d.pieslice((W/2-640,H*.4-640,W/2+640,H*.4+640),i,i+14,fill=soft)
    elif style==1:
        for i in range(14):
            q=rng.randint(16,70);x=rng.randint(0,W);y=rng.randint(0,H);d.ellipse((x-q,y-q,x+q,y+q),fill=soft)
    else:
        for x in range(-H,W,96):d.polygon([(x,H),(x+H,0),(x+H+44,0),(x+44,H)],fill=soft)
    narrow={'hex':.62,'capsule':.66}.get(shape,1)
    nl=lines_for(p['name'],a>1.25 and narrow==1)
    band=int(H*(.25 if len(nl)==1 else .34))
    top=int(H*.1)
    ax,ay,aw_,ah_=int(W*.05),top,int(W*.9),H-band-int(H*.045)-top-8
    if use:
        sc=min(aw_/art.width,ah_/art.height);sc=max(sc,min(W/art.width,ah_/art.height))
        q=art.resize((max(1,int(art.width*sc)),max(1,int(art.height*sc))),Image.LANCZOS)
        if q.width>aw_:q=q.crop(((q.width-aw_)//2,0,(q.width-aw_)//2+aw_,q.height))
        x=ax+(aw_-q.width)//2;y=ay+(ah_-q.height)//2
        mk=Image.new('L',q.size,0);ImageDraw.Draw(mk).rounded_rectangle((0,0,q.width-1,q.height-1),radius=int(min(q.size)*.09),fill=255)
        d.rounded_rectangle((x-7,y-7,x+q.width+6,y+q.height+6),radius=int(min(q.size)*.1)+6,fill=acc)
        im.paste(q,(x,y),mk)
    else:
        m=(DRAWN.get(base) or MOTIF_FALLBACK.get(base) or (0,0,'blob'))[2]
        r=min(aw_,ah_)*.45
        burst=[(W/2+r*(1.22 if i%2 else .98)*math.cos(i*math.pi/12),ay+ah_/2+r*(1.22 if i%2 else .98)*math.sin(i*math.pi/12)) for i in range(24)]
        d.polygon(burst,fill=mix(ground,(0,0,0),.28))
        motif(d,m,W/2,ay+ah_/2+r*.02,r*.86,acc,ground,rng)
    # maker tab and mark
    mf=fit_font(d,p['maker'].upper(),F('ExtraBold'),W*.62*narrow,34,16);tx=int(W*(1-narrow)/2)
    tw=d.textlength(p['maker'].upper(),font=mf)
    d.rounded_rectangle((tx+10,8,tx+56+tw+14,48),radius=20,fill=ink)
    mark(d,tx+32,28,17,zlib.crc32(p['maker'].encode()),acc if abs(lum(acc)-lum(ink))>50 else ground,ink)
    d.text((tx+56,29),p['maker'].upper(),font=mf,fill=mix(ground,(0,0,0),.55) if lum(ink)>150 else (255,247,222),anchor='lm')
    # name, in heavy type
    pad=int(H*.045);y0=H-band-pad
    d.rectangle((0,y0,W,H),fill=ink);d.rectangle((0,y0,W,y0+9),fill=acc)
    lh=(band-12)/len(nl)
    size=min(int(lh*.95),110)
    fonts=[fit_font(d,t,F('Black'),int(W*narrow)-24,size,22) for t in nl]
    fs=min(f.size for f in fonts);f=ImageFont.truetype(F('Black'),fs)
    for i,t in enumerate(nl):
        col=mix(ground,(0,0,0),.6) if lum(ink)>150 else (255,247,222)
        d.text((W/2,y0+11+lh*(i+.5)),t,font=f,fill=col,anchor='mm')
    return im.resize((CELL,CELL),Image.LANCZOS),ground,acc,use

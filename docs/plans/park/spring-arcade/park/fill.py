#!/usr/bin/env python3
"""Builds park/fill.json and the shared 4096 front atlas park/fill-atlas.webp.
Inputs: fill-plan.tsv (which line stands where) and fill-products.tsv (sizes and prints) beside this file. Face images
are only read. Run from anywhere: python3 -I park/fill.py, then node park/fill-skip.mjs"""
import colorsys,csv,json,math,os,random,sys,zlib
from PIL import Image,ImageDraw,ImageFont,ImageStat,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.normpath(os.path.join(HERE,'../../../../..'))          # worktree root (art-source lives here)
rows=lambda f:list(csv.DictReader(open(os.path.join(HERE,f)),delimiter='\t'))
# prices come from the stock inventory, where the line is in it
PRICE={r['id']:int(r['price']) for r in csv.DictReader(open(os.path.join(HERE,'../../../../../coordination/vendor/stock/inventory.tsv')),delimiter='\t')}
PROD={r['id']:r for r in rows('fill-products.tsv')}
FILL=rows('fill-plan.tsv')
F=lambda n:'/usr/share/fonts/opentype/inter/Inter-%s.otf'%n
GRID=16; CELL=4096//GRID

# ---------- pack shape per product (names match park/packs.mjs)
SHAPE={}
for shape,ids in {
 'carton':'cookies car-prismelt relax-ripple yard-solutions-turning-tree clearspace-grove kiln-and-line-light-tiles tideform-makers abes-habitat-tiles charmstorm-letter-studio taffy-pod common-scent-gift-set',
 'tall':'junk-ops-cloud-stack bloblight-lamp-pair earth-love-rootlight tom-neff-tile-mist-alcove glass-grove-grove prana-pulse-grove zipzap-camp-goods-foldout',
 'gamebox':'tide-spray tide-triple drop-wall mobile-mechanic cryptid-department-evidence sector-13-puzzle-vault renewal-portal finders-and-keepers arc-forge zoomkin junk-ops-rock-drop nibbin-letter-board oddbean-learning-goods-slider-panel noahs-ark-terrace fern-spiral-grove crown-chimes bramblepop foamline arrowhead-ranch-trail-shelter buck-wild-camp-kitchen coat-field-folding-room pogoform-play-furniture',
 'window':'tide-racer clickle-grabber vendor/toys__dirt-angel-trail-racer vendor/gear__radbug-remote-runner plume-shard grins-frill_gulper grins-maw_maiden grins-ribcage_brute grins-seam_stalker grins-mab_milktooth grins-apron_ghoul matts-latch-hideout peppermoon-crescent-light spartan-pod-guard vibrance-balance-tree plant-room-trail-display campoodle-nesting-flask',
 'blister':'tide-stencil lk-link-kit dirt-angel-14 hazard-berry-charm-set parasite-picnic-pack-comparison-blister nightcrawler-field-lamp wingman-pilot-duo baby-muscles-grip-rattle blinkcase-orbit-charm static-bloom-ear-cuffs crush-protocol-heart-lock ghoul-patrol-searchlight chargepoint-duo fix-flow bunker-boy-trail-beacon windveil-makers',
 'tube':'express-curl express-zoom jireh-updraft root-rising-grove car-sip-0 car-sip-1 car-sip-2 car-sip-3 car-sip-4',
 'headerbag':'ribbons crisps express-braid tide-rings',
 'pouch':'rings wedges moons solar express-sun parasite-picnic-pack-comparison rotten-cherry-arcade-mystery-pack phantom-picnic-pouch velvet-comet-orbit-pouch asphalt-jelly',
 'jar':'express-spark mondomold ember-glass-grove ribbon-vase paintpuddle-studio-roller-pods',
 'bottle':'car-wave-0 car-wave-1 car-wave-2 car-bloom-0 car-bloom-1 car-cap-0 car-cap-1 bad-apple-fragrance dead-battery-society-fragrance chrome-fang-atomizer',
 'can':'petals coil stars sip-blue sip-pink sip-lime',
 'tin':'mints express-truffle tide-tide velvet-chainsaw-scent-trio doodlevolt-stroke-kit scribblepop-star-stamps precision-finish-craft-paints virelight-grove fuzion-core',
 'book':'field-office-press-pocket-guide',
 'plush':'pond-dewdrop_minnow pond-drip_harpist pond-drowned_bather_3d fuzzy-theory-plush-and-clip plushtosh-pillow-wrap snugbug-nook',
 'bucket':'express-corn gunkworks-kit mutation-station sludge-wink',
 'wheel':'rooms-on-a-reel echo-pulse',
 'drum':'express-puff car-ghost rift-drums',
 'hex':'calyx-dawn calyx-tide calyx-dusk riftwick-box',
 'gable':'car-milk-0 car-milk-1 car-milk-2 car-milk-3',
 'clam':'think-drip-makers',
 'garment':'basement-ufo-star-jacket cloudberry-rain-loop-cape odd-orchid-apparel-sorbet odd-orchid-apparel-heart bohemian-blends-hangtag velvet-zip-letter-pockets',
 'backpack':'ravine-club-trail-pack packier-expedition-pack',
 'crate':'mudberry-garden-club-clay-letters garden-eden hanson-field-cart elk-and-bear-garden-kit',
 'capsule':'geode-gazestone geode-quakebelly geode-corona geode-sulkstone',
}.items():
    for i in ids.split(): SHAPE[i]=shape
for shape,ids in {'bucket':'melt-cloud melt-vanilla melt-berry','jar':'ring-mint ring-cobalt ring-pearl riot-jelly riot-heart riot-cloud riot-pop',
 'carton':'riot-house riot-double','pouch':'riot-fries riot-loaded'}.items():
    for i in ids.split(): SHAPE[i]=shape
CARD=('night-','spoon-','riot-','melt-','ring-')
# Lines that stand on real shelves of their own get a pack of their own kind (shape, w, h, d in mm).
FOOD={'night-nutricoven-embercup':('tin',100,150,100),'night-wildcell-brightseed':('pouch',130,185,60),'night-moonmilk-night-shakes':('bottle',85,225,85),
 'night-icespore-nectar':('bucket',115,150,115),'night-petalfast-kiosk':('jar',115,120,115),'spoon-bluebellion':('jar',90,135,90),
 'spoon-bluebellion-sugar':('pouch',130,185,60),'spoon-rootkind':('jar',130,100,130),'spoon-fireroot':('headerbag',130,200,45),
 'spoon-citralore':('headerbag',130,200,45),'spoon-sap-soil':('tin',110,150,80),
 'sip-blue':('bottle',110,280,110),'sip-pink':('bottle',110,280,110),'sip-lime':('bottle',110,280,110)}

# Guide notes: Stillgrove makes the Field Cart, the water toys are Drop Trio's, and the garden is no longer "Eden".
MAKER={'hanson-field-cart':'Stillgrove','tide-spray':'Drop Trio','tide-triple':'Drop Trio','garden-eden':'Garden Haven'}
NAME={'garden-eden':'Garden Haven'}
# Some lines grew out of logos of real businesses. Their packs carry the invented names from the briefs (display-lab/studies/astra/packaging/prompts), never the business's own.
MAKER.update({'tom-neff-tile-mist-alcove':'Stillgrove','elk-and-bear-garden-kit':'Stillgrove','yard-solutions-turning-tree':'Stillgrove','noahs-ark-terrace':'Stillgrove',
 'fuzion-core':'Veyr','jireh-updraft':'Updraft','lk-link-kit':'Bolt Crew','matts-latch-hideout':'Latch'})
NAME.update({'jireh-updraft':'Sky Seeds','matts-latch-hideout':'Pocket Hideout'})
# ---------- hand palettes (ground, ink-accent) and motifs for lines with no usable approved print
DRAWN={
 'express-corn':('#c9262e','#ffe27a','puffs'),'express-puff':('#4a2f8f','#ffb8e6','puffs'),'express-curl':('#1f7a5c','#d9ff8a','swirl'),
 'sip-blue':('#1c43c9','#7fe4ff','cup'),'sip-pink':('#c51f7f','#ffd1ee','cup'),'sip-lime':('#3f8f1d','#e8ff6a','cup'),
 'pond-dewdrop_minnow':('#0f6e8c','#9bf6e4','blob'),'pond-drip_harpist':('#31508f','#b9c8ff','harp'),'pond-drowned_bather_3d':('#1c5a55','#c6f26b','bather'),
 'calyx-dawn':('#b4492f','#ffd9a0','prism'),'calyx-tide':('#136a86','#a8f4ff','prism'),'calyx-dusk':('#4b2a7a','#ffb0d8','prism'),
 'geode-gazestone':('#39235f','#6ff2ff','geode'),'geode-quakebelly':('#6a2a1e','#ffb14a','geode'),'geode-corona':('#8a1f5c','#ffe866','geode'),'geode-sulkstone':('#243a4f','#b497ff','geode'),
 'grins-frill_gulper':('#3b1030','#9dfc5c','grin'),'grins-maw_maiden':('#5a0f22','#ff9ad1','grin'),'grins-ribcage_brute':('#1f1a35','#ffb63d','grin'),
 'grins-seam_stalker':('#12302f','#7ff7d4','grin'),'grins-mab_milktooth':('#3a1c52','#fff0a8','grin'),'grins-apron_ghoul':('#43210f','#c8e85a','grin'),
 'riftwick-box':('#261a63','#ff8a3d','rift'),'finders-and-keepers':('#14594a','#ffcf4d','keys'),'rooms-on-a-reel':('#7a2448','#ffe3b0','reel'),
 'odd-orchid-apparel-sorbet':('#e2627b','#fff0c2','garment'),'odd-orchid-apparel-heart':('#7c3fa8','#ffc2d8','garment'),
 'packier-expedition-pack':('#2f5d3a','#ffb347','pack'),'sludge-wink':('#4a1d6b','#9dff3f','blob'),
 'night-wildcell-brightseed':('#b8321f','#ffe9a6','puffs'),
 # their old prints carry the retired names
 'garden-eden':('#2f6b3a','#ffd86b','swirl'),'tide-spray':('#1565a8','#ffd34a','cup'),'tide-triple':('#0f7f86','#ffe27a','puffs'),
}
# Rejected art: draw these instead of loading the print (stock.md, products.tsv art_flag).
MOTIF_FALLBACK={'field-office-press-pocket-guide':('#1f4f6b','#f4d27a','keys'),'buck-wild-camp-kitchen':('#7a4a18','#ffd98a','pan'),
 'campoodle-nesting-flask':('#2c5c4a','#ffc56b','cup'),'coat-field-folding-room':('#43557f','#ff8f5c','prism'),'common-scent-gift-set':('#8a5a1c','#ffe1a8','prism'),
 'velvet-zip-letter-pockets':('#5b2a6e','#8ff0d0','garment'),'phantom-picnic-pouch':('#24305e','#c9a6ff','blob'),'fuzzy-theory-plush-and-clip':('#b8436a','#ffe0ea','blob'),
 'plushtosh-pillow-wrap':('#6a4bb0','#ffd0f0','blob'),'fern-spiral-grove':('#1d6a50','#c8ff9a','swirl'),'nightcrawler-field-lamp':('#2b1550','#b6ff4d','lamp')}
DEPT={ # back panel, shelf board, front lip, price rail
 'S1':('#2f5d9e','#e9d9b0','#ffc84d','#f2ead2'),'S2':('#d4533f','#f3e6c8','#2fc3c9','#fff3d6'),'S3':('#3f7d34','#d7c9a2','#b6f23c','#efe9cf'),
 'S4':('#5a3f9a','#eadfc0','#ff9e57','#f6ecd4'),'S5':('#4b3a6e','#d8c6a4','#f6c552','#efe4cc'),'SD':('#8c3f2a','#e5c89b','#36c9b0','#f4e3c0'),
 'S6':('#0e7c80','#f2dfae','#ff6f61','#fff0cd'),'S7':('#1668a0','#e7ddc0','#4fe0d0','#eef7ee'),'S8':('#6b4a9e','#d9d3e6','#ff5c8a','#f4f0fa'),
 'G1':('#2d3f7a','#cfd6e8','#ff7b2e','#eef1fb'),'GX':('#7b2a66','#ecd9b4','#ffd447','#f7ecd2'),'R1':('#1f6f78','#e4d8bd','#ffb12e','#f3ecd6'),
 'R2':('#a4471f','#e8d2a8','#5fd2c4','#f7e8c8'),'R3':('#97355c','#eed9b6','#ffc04a','#fbefd4'),'L1':('#5c1630','#cbb48e','#9dfc5c','#e9dcc0'),
 'L2':('#3a2c6e','#ded3ee','#ffd35a','#f2ecfb'),'L3':('#5d3352','#e0c490','#56e0cf','#f4e6c4'),'L4':('#9a2233','#efe0c0','#ffbe3d','#fff0d0'),
 'L5':('#343c78','#e6dcc8','#ff8f6b','#f4eee0'),'L6':('#8a1f4a','#eed6a6','#ffd766','#fbecc8'),'A1':('#2b2a6b','#e8d6e8','#f6b8ff','#f8eefa'),
 'A2':('#0f5f70','#e2dcc0','#ffd866','#f2efd8'),'A3':('#6e4a86','#f1e2d4','#ffc1a1','#fbf0e6'),'A3S':('#8e3046','#f0dcb8','#c9ef6a','#fbeecf'),
 'A4':('#1f6b3f','#dcc596','#ffd25a','#f1e7c4'),'PR':('#c4572b','#efe2c2','#45c7b8','#fff2d4')}

def hexrgb(h):return tuple(int(h[i:i+2],16) for i in (1,3,5))
def rgbhex(c):return '#%02x%02x%02x'%tuple(max(0,min(255,int(v))) for v in c)
def mix(a,b,t):return tuple(int(a[i]*(1-t)+b[i]*t) for i in range(3))
def lum(c):return .299*c[0]+.587*c[1]+.114*c[2]
def contrast_ink(bg):return (255,247,222) if lum(bg)<150 else (32,24,58)
def title(s):return ' '.join(w if not w else w[0].upper()+w[1:] for w in s.replace('__',' ').replace('-',' ').replace('_',' ').split())

def info(k):
    if k.startswith('vendor/'):
        name={'vendor/toys__dirt-angel-trail-racer':('Trail Racer','Dirt Angel'),'vendor/gear__radbug-remote-runner':('Radbug Runner','Radbug')}[k]
        return dict(name=name[0],maker=name[1],w=300 if 'trail' in k else 420,h=210 if 'trail' in k else 300,d=100 if 'trail' in k else 200,
                    dept='R1' if 'trail' in k else 'R2',src='art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/%s/face-512.webp'%k[7:],flag='')
    p=PROD[k]
    return dict(name=NAME.get(k,p['name']),maker=MAKER.get(k) or p['maker'].split(' (')[0].split(' / ')[0],w=int(p['w_mm']),h=int(p['h_mm']),d=int(p['d_mm']),dept=p['dept'],
                src=p['art_source'],flag=p['art_flag'])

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
# The line-up each of these departments cycles through, block after block, so neighbours always differ.
LINEUP={
 'SD':'geode-gazestone geode-mosswink geode-quakebelly riftwick-box geode-tidepurr geode-corona geode-nightnub geode-sulkstone riftwick-frost geode-peachfuss',
 'A3':'phantom-picnic-pouch peppermoon-crescent-light plushtosh-mint snugbug-nook phantom-picnic-moonlit ember-glass-grove plushtosh-pillow-wrap peppermoon-tide',
 'S6':'foamline fuzzy-theory-plush-and-clip nibbin-letter-board foamline-grape baby-muscles-grip-rattle fuzzy-lime oddbean-learning-goods-slider-panel foamline-surf bramblepop',
 'L6':'pond-drowned_bather_3d pond-drip_harpist minnow-gold pond-dewdrop_minnow bather-coral',
 'S7':'tide-tide tide-racer tide-spray-lime tide-rings tide-coral tide-triple tide-racer-violet tide-spray'}

# Runs with their own displays: stock only where those leave room. run: (deck mm, from mm, to mm, pack height mm, line-up)
GOREY='cryptid-department-evidence hazard-berry-charm-set parasite-picnic-pack-comparison rotten-cherry-arcade-mystery-pack parasite-picnic-pack-comparison-blister'
MENU='melt-cloud ring-mint riot-house riot-cloud melt-berry ring-cobalt riot-fries riot-pop melt-vanilla ring-pearl riot-double riot-jelly riot-loaded riot-heart'
COLLECT=LINEUP['L6']
EXTRA={
 'L1/W':[(100,2250,4080,330,'cryptid-department-evidence hazard-berry-charm-set'),(1350,2250,4270,330,'rotten-cherry-arcade-mystery-pack cryptid-department-evidence hazard-berry-charm-set')],
 'L4/W':[(100,100,7900,180,MENU),(500,100,7900,180,MENU)],
 'L4/I':[(250,80,1620,170,MENU),(580,80,1620,190,MENU)],
 'L6/I':[(150,100,5900,300,COLLECT),(620,100,5900,300,COLLECT)]}
def extra():
    rows=[]
    for run,decks in EXTRA.items():
        for di,(deck,a,b,high,line) in enumerate(decks):
            line=line.split();x=a;i=di*3
            while True:
                k=line[i%len(line)];p=info(EDITION[k][0] if k in EDITION else k)
                w0,h0,d0=(FOOD[k][1:] if k in FOOD else (p['w'],p['h'],p['d']))
                if (w0,h0,d0)==(500,540,450):w0,h0,d0=240,280,200
                if (w0,h0)==(260,330):w0,h0,d0=130,165,90        # a menu card's stock is a small box or cup
                f=min(1,high/h0);w,h,d=int(w0*f),int(h0*f),max(30,int(d0*f));n=3
                while n and x+n*w+(n-1)*15>b:n-=1
                if not n:break
                span=n*w+(n-1)*15
                rows.append(dict(run=run,deck_mm=deck,x_mm=x+span//2,product_key=k,facings=n,depth=3,w_mm=w,h_mm=h,d_mm=d,kind='dup'))
                x+=span+40;i+=1
    return rows

# Jewelry is sold in the Opal Atelier only.
ATELIER='calyx-dawn blinkcase-orbit-charm calyx-tide static-bloom-ear-cuffs charmstorm-letter-studio calyx-dusk velvet-comet-orbit-pouch calyx-moss'
# Runs filled from their faces outward. run: (deck heights mm, line-up, keep the plan's own duplicates)
REFILL={
 'A3/I':((100,450,800,1100),LINEUP['A3'],False),
 'S2/I':((100,450,800,1100),'doodlevolt-stroke-kit paintpuddle-studio-roller-pods scribblepop-star-stamps tideform-makers think-drip-makers',False),
 'L1/I':((100,450,800,1100),GOREY,False),
 # the jewel island is full of its own displays: it takes no cartons and no boards
 'A1/I':((),ATELIER,False),
 'A4/W':((100,500,1600),'jireh-updraft earth-love-rootlight mudberry-garden-club-clay-letters clearspace-grove buck-wild-camp-kitchen bunker-boy-trail-beacon hanson-field-cart garden-eden',True),
 'S1/I':((100,450,800,1100),'scribblepop-star-stamps tide-stencil field-office-press-pocket-guide doodlevolt-stroke-kit nibbin-letter-board think-drip-makers',False),
 'S1/E':((100,450,800,1100),'tide-stencil field-office-press-pocket-guide scribblepop-star-stamps nibbin-letter-board',False)}
def size(k):
    p=info(EDITION[k][0] if k in EDITION else k)
    w,h,d=FOOD[k][1:] if k in FOOD else (p['w'],p['h'],p['d'])
    return (240,280,200) if (w,h,d)==(500,540,450) else (w,h,d)
def refill():
    stock={r['id']:r for l in json.load(open(os.path.join(HERE,'../stock.json'))).values() for r in l}
    out=[r for r in FILL if not(r['kind']=='dup' and r['run'] in REFILL and not REFILL[r['run']][2])]
    for run,(decks,line,keep) in REFILL.items():
        line=line.split();length=int(stock[run]['length']*1000);island=run.endswith('/I')
        # side 1: the pick face, round the stock that is on sale. side 2: the island's back, all free.
        for side in ((1,2) if island else (0,)):
            for di,deck in enumerate(decks):
                tall=min(300,(decks[di+1]-deck-45) if di+1<len(decks) else 300)
                taken=[(int(r['x_mm'])-(int(r['facings'])*(int(r['w_mm'])+15)-15)//2,int(r['x_mm'])+(int(r['facings'])*(int(r['w_mm'])+15)-15)//2,0)
                       for r in out if keep and r['kind']=='dup' and r['run']==run and int(r['deck_mm'])==deck]
                for f in stock[run]['faces'] if side<2 else []:
                    if f['key'].split('/')[0] in('atlas','brief'):continue
                    y,h=f['y']*1000,f['h']*1000
                    if y<deck+tall and y+h>deck+10:
                        room=int(y-deck-40) if y-deck>=160 else 0
                        taken.append((int((f['x']-f['w']/2)*1000),int((f['x']+f['w']/2)*1000),room))
                cuts=sorted({50,length-50,*[c for a,b,_ in taken for c in(a-20,b+20) if 50<c<length-50]})
                parts=[]
                for a,b in zip(cuts,cuts[1:]):
                    over=[room for p,q,room in taken if p-20<(a+b)/2<q+20]
                    high=min([tall,*over])
                    if parts and parts[-1][2]==high:parts[-1][1]=b
                    else:parts.append([a,b,high])
                i=di*3
                for a,b,high in parts:
                    x=a
                    while high>=90:
                        for t in range(len(line)):
                            k=line[(i+t)%len(line)];w0,h0,d0=size(k);f=min(1,high/h0);w,h,d=int(w0*f),int(h0*f),max(30,int(d0*f))
                            n=min(3,(b-x+15)//(w+15))
                            if n>=1:break
                        else:break
                        span=n*w+(n-1)*15
                        out.append(dict(run=run,deck_mm=deck,x_mm=x+span//2,product_key=k,facings=n,depth=2,w_mm=w,h_mm=h,d_mm=d,kind='dup',side=side))
                        x+=span+20;i+=t+1
    FILL[:]=out

# The Calyx boxes have no room on the full jewel island: every other copy on the Atelier wall makes way for one.
def jewels():
    boxes='calyx-dawn calyx-tide calyx-dusk calyx-moss'.split()
    rows=[r for r in FILL if r['run']=='A1/W' and r['kind']=='dup' and r['product_key'] in ATELIER.split()]
    for i,r in enumerate(rows[1::2]):
        k=boxes[i%4];w0,h0,d0=size(k);w,h=int(r['w_mm']),int(r['h_mm']);f=min(1,w/w0,h/h0)
        r.update(product_key=k,w_mm=int(w0*f),h_mm=int(h0*f),d_mm=max(30,int(d0*f)))

# One more board of display copies where a wall showed a bare back. run: (deck mm, tallest mm, from mm, to mm, big)
# big: a few larger pieces well apart, for a board above a guest's reach.
UPPER={'S7/W':(1000,262,1000,7950,False),'G1/W':(1000,262,1680,3780,False),
  'L5/W':(880,262,50,5950,False),'L6/W':(1660,330,250,8150,True)}
def upper():
    stock={r['id']:r for l in json.load(open(os.path.join(HERE,'../stock.json'))).values() for r in l}
    for run,(deck,tall,lo,hi,big) in UPPER.items():
        line=list(dict.fromkeys(r['product_key'] for r in FILL if r['kind']=='dup' and r['run']==run))
        taken=sorted(((f['x']-f['w']/2)*1000,(f['x']+f['w']/2)*1000) for f in stock[run]['faces']
                     if f['key'].split('/')[0] not in('atlas','brief') and f['y']*1000<deck+tall+30 and (f['y']+f['h'])*1000>deck+10)
        free=[];x=lo
        for a,b in taken:
            if a-20>x:free.append((x,min(a-20,hi)))
            x=max(x,b+20)
        if hi>x:free.append((x,hi))
        i=0
        for a,b in free:
            x=a+(0 if big else 30)
            while x<b:
                k=line[i%len(line)];w0,h0,d0=size(k)
                s=min(1.0 if big else (1,.76,.9)[i%3],(1,.8,.92)[i%3]*tall/h0) if not big else (1,.8,.9)[i%3]*tall/h0
                w,h,d=int(w0*s),int(h0*s),max(30,int(d0*s))
                n=1 if big else min((3,2,3,1)[i%4],int((b-x+15)//(w+15)))
                if n<1 or x+w>b:break
                span=n*w+(n-1)*15
                FILL.append(dict(run=run,deck_mm=deck,x_mm=int(x+span/2),product_key=k,facings=n,depth=1 if big else 2,w_mm=w,h_mm=h,d_mm=d,kind='dup'))
                # honest gaps: a small step between lines, a wider one after every third
                x+=span+((760,1050,880)[i%3] if big else (35,45,330)[i%3]);i+=1

# The back of the lagoon gondola: its two upper boards, wherever nothing stands yet.
def lagoon():
    run='S7/I';length=4000
    line=list(dict.fromkeys(r['product_key'] for r in FILL if r['kind']=='dup' and r['run']==run))
    i=0
    for deck,tall in ((800,290),(1150,300)):
        x=60
        taken=sorted((int(r['x_mm'])-(int(r['facings'])*(int(r['w_mm'])+15)-15)/2,int(r['x_mm'])+(int(r['facings'])*(int(r['w_mm'])+15)-15)/2)
                     for r in FILL if r['kind']=='dup' and r['run']==run and int(r['deck_mm'])==deck)
        for a,b in taken+[(length-40,length)]:
            while x<a-30:
                k=line[i%len(line)];w0,h0,d0=size(k);s=min(1,(1,.82,.9)[i%3]*tall/h0)
                w,h,d=int(w0*s),int(h0*s),max(30,int(d0*s));n=min((3,2,3,1)[i%4],int((a-20-x+15)//(w+15)))
                if n<1:break
                span=n*w+(n-1)*15
                FILL.append(dict(run=run,deck_mm=deck,x_mm=int(x+span/2),product_key=k,facings=n,depth=2,w_mm=w,h_mm=h,d_mm=d,kind='dup',side=2))
                x+=span+(35,45,240)[i%3];i+=1
            x=max(x,b+35)

# The High Orchard island: deep cartons poked into the work round it, so both its sides are laid again with shallow ones.
def orchard():
    run='A4/I';length=6000
    stock={r['id']:r for l in json.load(open(os.path.join(HERE,'../stock.json'))).values() for r in l}
    line=list(dict.fromkeys(r['product_key'] for r in FILL if r['kind']=='dup' and r['run'] in(run,'A4/W')))
    FILL[:]=[r for r in FILL if not(r['kind']=='dup' and r['run']==run)]
    faces=[f for f in stock[run]['faces'] if f['key'].split('/')[0] not in('atlas','brief')]
    i=0
    for side in (1,2):
        for di,deck in enumerate((100,450,800)):
            # on the pick face the stock on sale stands through some boards and hangs low over others
            here=[((f['x']-f['w']/2)*1000,(f['x']+f['w']/2)*1000,f['y']*1000) for f in faces] if side==1 else []
            x=60
            while x<length-60:
                hit=next((b for a,b,y in sorted(here) if y<deck+40 and y>deck-260 and a-20<x<b+20),None)
                if hit:x=hit+30;continue
                k=line[(i+di*3)%len(line)];w0,h0,d0=size(k)
                above=[y-deck-45 for a,b,y in here if deck+40<=y<deck+340 and a-240<x<b]
                tall=min([(300,250,280)[i%3],*above]);s=min(1,tall/h0)
                w,h,d=int(w0*s),int(h0*s),max(30,min(130,int(d0*s)))
                stop=min([length-50,*[a-20 for a,b,y in here if y<deck+40 and y>deck-260 and a>x]])
                n=min((3,2,3,2)[i%4],int((stop-x+15)//(w+15)))
                if n<1:
                    x=stop+25 if stop<length-60 else length;i+=1;continue
                span=n*w+(n-1)*15
                FILL.append(dict(run=run,deck_mm=deck,x_mm=int(x+span/2),product_key=k,facings=n,depth=2,w_mm=w,h_mm=h,d_mm=d,kind='dup',side=side))
                x+=span+(30,40,140)[i%3];i+=1

# Boards that looked bare because a full-height carton cannot stand there: low, shallow copies go in instead.
# (run, side, deck mm, tallest mm, from, to); side 1 the pick face, 2 the back, 0 a wall; without from and to, the whole board.
LOW=[('G1/I',1,d,150) for d in(100,450,800)]+[('L2/I',s,100,140) for s in(1,2)]+[('L2/I',1,800,140),
  ('L3/I',1,100,140),('L3/I',1,800,140),('R3/I',1,1150,150),('SD/W',0,100,140),('R3/I',1,800,150,60,3520),('R3/I',1,100,150,60,1660),('R3/I',1,100,150,2600,3420)]
def low():
    stock={r['id']:r for l in json.load(open(os.path.join(HERE,'../stock.json'))).values() for r in l}
    lines={run:list(dict.fromkeys(r['product_key'] for r in FILL if r['kind']=='dup' and r['run']==run)) for run,*_ in LOW}
    for n0,(run,side,deck,tall,*part) in enumerate(LOW):
        line=lines[run];length=int(stock[run]['length']*1000);i=n0
        taken=sorted(((f['x']-f['w']/2)*1000,(f['x']+f['w']/2)*1000) for f in stock[run]['faces']
                     if side!=2 and f['key'].split('/')[0] not in('atlas','brief') and f['y']*1000<deck+tall+30 and (f['y']+f['h'])*1000>deck+10)
        x,end=part or (90,length-60)
        for a,b in [t for t in taken if t[1]>x and t[0]<end]+[(end,length)]:
            while x<a-30:
                k=line[i%len(line)];w0,h0,d0=size(k);s=min(1,(1,.85,.93)[i%3]*tall/h0)
                w,h,d=int(w0*s),int(h0*s),max(30,min(100,int(d0*s)));n=min((3,2,3,1)[i%4],int((a-20-x+15)//(w+15)))
                if n<1:break
                span=n*w+(n-1)*15
                FILL.append(dict(run=run,deck_mm=deck,x_mm=int(x+span/2),product_key=k,facings=n,depth=1,w_mm=w,h_mm=h,d_mm=d,kind='dup',**({'side':side} if side else {})))
                x+=span+(40,55,260)[i%3];i+=1
            x=max(x,b+35)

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

def front(k,p,shape):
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

# Nine tenths full: what is still bare on any board gets more of that run's own lines. Added last, so that the
# numbering fill-skip.mjs goes by stays as it was.
def topup():
    stock={r['id']:r for l in json.load(open(os.path.join(HERE,'../stock.json'))).values() for r in l}
    tall_of={i['tag']:int(i.get('h',2.1)*1000) for i in json.load(open(os.path.join(HERE,'../layout.json')))['items'] if i['k']=='run'}
    mine={}
    for r in FILL:
        if r['kind']=='dup' and r['run'] in stock:mine.setdefault(r['run'],[]).append(r)
    n0=0
    for run,rows in sorted(mine.items()):
        if run in('A1/I','L4/E','S1/W'):continue
        length=int(stock[run]['length']*1000);faces=[f for f in stock[run]['faces'] if f['key'].split('/')[0] not in('atlas','brief')]
        line=list(dict.fromkeys(r['product_key'] for r in rows))
        sides=sorted({r.get('side',0) for r in rows})
        for side in sides:
            here=[r for r in rows if r.get('side',0)==side];decks=sorted({int(r['deck_mm']) for r in here})
            span=lambda r:(int(r['x_mm'])-(int(r['facings'])*(int(r['w_mm'])+15)-15)/2,int(r['x_mm'])+(int(r['facings'])*(int(r['w_mm'])+15)-15)/2)
            total=2*length if max(span(r)[1] for r in here)>length*1.15 else length
            for di,deck in enumerate(decks):
                above=[d for d in decks if d>deck+150]
                tall=min(300,(min(above) if above else tall_of.get(run,2100)+80)-deck-45)
                if tall<110:continue
                taken=[span(r) for r in here if int(r['deck_mm'])<deck+tall and int(r['deck_mm'])+int(r['h_mm'])>deck+10]
                if side!=2:taken+=[((f['x']-f['w']/2)*1000,(f['x']+f['w']/2)*1000) for f in faces if f['y']*1000<deck+tall+30 and (f['y']+f['h'])*1000>deck+10]
                x=60;i=n0
                for a,b in sorted(t for t in taken if t[1]>60)+[(total-60,total)]:
                    while x<a-90:
                        k=line[i%len(line)];w0,h0,d0=size(k);s=min(1,tall*(1,.9,.95)[i%3]/h0)
                        s=min(s,max(75,a-15-x)/w0) if a-15-x>=75 else s
                        w,h,d=int(w0*s),int(h0*s),max(30,min(160,int(d0*s)));n=min(3,int((a-15-x+15)//(w+15)))
                        i+=1
                        if n<1:
                            if i-n0>len(line)*2:break
                            continue
                        width=n*w+(n-1)*15
                        FILL.append(dict(run=run,deck_mm=deck,x_mm=int(x+width/2),product_key=k,facings=n,depth=2,w_mm=w,h_mm=h,d_mm=d,kind='dup',**({'side':side} if side else {})))
                        x+=width+25;n0+=1
                    x=max(x,b+20)

def main():
    FILL.extend(extra())
    order={}
    for r in FILL:
        if r['kind']=='dup' and r['run'].split('/')[0] in LINEUP:order.setdefault(r['run'],[]).append(r)
    for run,rows in order.items():
        line=LINEUP[run.split('/')[0]].split();decks=sorted({int(r['deck_mm']) for r in rows})
        for di,deck in enumerate(decks):
            for i,r in enumerate(sorted((r for r in rows if int(r['deck_mm'])==deck),key=lambda r:int(r['x_mm']))):
                r['product_key']=line[(i+di*3)%len(line)]
    refill()
    jewels()
    upper()
    lagoon()
    orchard()
    low()
    topup()
    keys=sorted(set(PROD)|{r['product_key'] for r in FILL})
    assert len(keys)<=GRID*GRID
    atlas=Image.new('RGB',(4096,4096),(40,32,70))
    products={};printed=0
    for cell,k in enumerate(keys):
        p=dict(info(EDITION[k][0]),name=EDITION[k][1]) if k in EDITION else info(k)
        if k in FOOD:p=dict(p,w=FOOD[k][1],h=FOOD[k][2],d=FOOD[k][3])
        shape=(FOOD[k][0] if k in FOOD else None) or SHAPE.get(EDITION[k][0] if k in EDITION else k) or ('card' if k.startswith(CARD) else None)
        assert shape,('no shape',k)
        img,ground,acc,used=front(k,p,shape);printed+=used
        x,y=cell%GRID*CELL,cell//GRID*CELL
        atlas.paste(img,(x,y))
        w,h,dp=p['w'],p['h'],p['d']
        if (w,h,dp)==(500,540,450):w,h,dp=240,280,200           # ledger allowance, shelf-size carton
        products[k]=dict(cell=cell,shape=shape,name=p['name'],**({'price':PRICE[k]} if k in PRICE else {}),maker=p['maker'],dept=p['dept'],col=[rgbhex(ground),rgbhex(acc)],w=w,h=h,d=dp,print=bool(used))
    atlas.save(os.path.join(HERE,'fill-atlas.webp'),quality=84,method=6)
    blocks={}
    for r in FILL:
        if r['kind']!='dup':continue
        blocks.setdefault(r['run'],[]).append([int(r['deck_mm']),int(r['x_mm']),r['product_key'],int(r['facings']),int(r['depth']),int(r['w_mm']),int(r['h_mm']),int(r['d_mm']),*([r['side']] if r.get('side') else [])])
    blocks.setdefault('A1/I',[])
    pantry=[[int(r['deck_mm']),int(r['x_mm']),r['product_key'],int(r['facings']),int(r['depth']),int(r['w_mm']),int(r['h_mm']),int(r['d_mm'])] for r in FILL if r['kind']=='new-unit']
    json.dump(dict(grid=GRID,products=products,depts={k:dict(back=v[0],board=v[1],lip=v[2],rail=v[3]) for k,v in DEPT.items()},blocks=blocks,pantry=pantry),
              open(os.path.join(HERE,'fill.json'),'w'),separators=(',',':'))
    print('products',len(products),'approved prints',printed,'drawn',len(products)-printed,'runs',len(blocks),'blocks',sum(map(len,blocks.values())),
          'atlas kB',os.path.getsize(os.path.join(HERE,'fill-atlas.webp'))//1024)
if __name__=='__main__':main()

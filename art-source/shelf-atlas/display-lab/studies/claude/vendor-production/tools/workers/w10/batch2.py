from engine import *
import math
SERIF={'font':'Caladea','fallback':['Liberation Serif']}
def arch(x0,x1,ytop,ybot,rb=48,n=40):
    cx=(x0+x1)/2; r=(x1-x0)/2; cy=ytop+r; pts=[]
    for i in range(n+1):
        a=math.pi+math.pi*i/n; pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    for i in range(n//4+1):
        a=0+math.pi/2*i/(n//4); pts.append((x1-rb+rb*math.cos(a),ybot-rb+rb*math.sin(a)))
    for i in range(n//4+1):
        a=math.pi/2+math.pi/2*i/(n//4); pts.append((x0+rb+rb*math.cos(a),ybot-rb+rb*math.sin(a)))
    return [(round(x,1),round(y,1)) for x,y in pts]
J={}
def lamp_clean(arr):
    hsv=cv2.cvtColor(arr[:,:,:3],cv2.COLOR_RGB2HSV)
    lum=arr[:,:,:3].astype(np.float32).mean(2)
    yy,xx=np.mgrid[0:arr.shape[0],0:arr.shape[1]]
    kill=(lum<75)&(hsv[:,:,1]<90)&(yy<arr.shape[0]-150)
    kill|=(xx>arr.shape[1]-45)&(yy>arr.shape[0]*0.6)
    arr[:,:,3][kill]=0
    return arr
J['retail/windveil-makers']=dict(ops=[
 dict(out='face',kind='poly',poly=[(round(555+436*math.cos(math.radians(a)),1),round(501+436*math.sin(math.radians(a)),1)) for a in range(177,349,3)]+[(986,428),(640,560),(634,702),(583,702),(572,560),(122,526)],label='folding fan with spiral print: leaf arc fitted through both guard tips and the top rib, plus handle'),
 dict(out='face-2',kind='quad',q=[[268,688],[493,657],[507,735],[281,768]],label='brushed plaque WINDVEIL'),
 dict(out='mark',kind='crop',crop=[440,95,700,355],circle_mask=True,label='spiral motif from the fan leaf')],
 type=T('windveil',[dict(text='Windveil',size=88,tracking=0.08,case='upper',fill='#4a4d52',weight=400,**SERIF),
   dict(text='Folding fan',size=32,tracking=0.3,case='upper',fill='#2fa7c8',weight=400,**SERIF)],
   badge=dict(shape='rect',fill='#d9dade',stroke='#9a9ca2',stroke_width=3,rx=4),notes='Engraved serif capitals as on the plaque; product line from the queue title.'))
J['retail/fern-spiral-grove']=dict(ops=[
 dict(out='face',kind='circle',box=[205,72,848,766],size=660,label='round wall puzzle: fern spiral in a walnut ring, Glowcurl on the rim'),
 dict(out='face-2',kind='quad',q=[[278,860],[572,887],[571,957],[280,924]],label='kraft box front: Glowcurl'),
 dict(out='face-3',kind='quad',q=[[392,804],[650,825],[572,887],[278,860]],label='kraft box lid with round spiral label'),
 dict(out='mark',kind='from',src='face',crop=[150,150,510,510],circle_mask=True,label='fern spiral centre')],
 type=T('glowcurl',[dict(text='Glowcurl',font='Inter Display',weight=700,size=96,tracking=0.0,case='as-is',fill='#3e3226'),
   dict(text='Wall puzzle',font='Inter Display',weight=500,size=32,tracking=0.25,case='upper',fill='#5c8a3a')],
   badge=dict(shape='rect',fill='#c9a77c',stroke='#8d6b45',stroke_width=3,rx=6),notes='Bold sans as printed on the kraft box; product line from the queue title.'))
J['retail/prana-pulse-grove']=dict(ops=[
 dict(out='face',kind='grab',crop=[70,170,720,960],post=lamp_clean,post_note='background chair (dark, low saturation, above the base) and the counter-top sliver at right removed',label='rhythm lamp: fibre fronds around a lit column on a round base'),
 dict(out='face-2',kind='cyl',cx=432,R=188,b=26,deg=55,band=[878,948],label='lamp base band PULSE GARDEN, unwrapped'),
 dict(out='mark',kind='from',src='face',crop=[0,0,650,520],label='lamp head (fibre fronds and lit column)')],
 type=T('pulse-garden',[dict(text='Pulse Garden',font='Inter Display',weight=400,size=80,tracking=0.1,case='upper',fill='#d8dde2'),
   dict(text='Rhythm lamp',font='Inter Display',weight=400,size=30,tracking=0.3,case='upper',fill='#f07a62')],
   badge=dict(shape='rect',fill='#1e2a3c',stroke='#3c4f66',stroke_width=3,rx=10),notes='Light sans capitals as on the base; product line from the queue title.'))
J['retail/ceremonia-orbit-loom']=dict(ops=[
 dict(out='face',kind='poly',poly=[(190,68),(330,76),(470,72),(625,92),(645,250),(690,560),(692,786),(380,796),(48,776),(68,520),(108,240),(150,118)],label='linen drawstring pouch with ORBIT LOOM print (outline traced, cords trimmed at the gather)'),
 dict(out='face-2',kind='circle',box=[703,528,1187,1012],label='brass spiral loom disc'),
 dict(out='mark',kind='crop',crop=[160,235,612,700],key=dict(mode='sat',t0=90,t1=140,min_area=40),label='spiral roundel and ORBIT LOOM, keyed off the linen')],
 type=T('orbit-loom',[dict(text='Orbit Loom',font='Inter Display',weight=700,size=88,tracking=0.04,case='upper',fill='#b8501c'),
   dict(text='Cord kit',font='Inter Display',weight=500,size=32,tracking=0.3,case='upper',fill='#2c3a6b')],
   badge=dict(shape='rect',fill='#e6d7bd',stroke='#b8501c',stroke_width=3,rx=6),notes='Rust capitals as stencilled on the pouch; product line from the queue title.'))
J['retail/daytide-scent-pair']=dict(ops=[
 dict(out='face',kind='quad',q=[[432,55],[942,268],[688,668],[176,410]],label='woven sleeve top: DAYTIDE / Twin scents (cotton tie crosses the left end)'),
 dict(out='mark',kind='from',src='face',crop=[120,110,490,300],key=dict(mode='lum',t0=70,t1=110,dark=True,min_area=12),label='DAYTIDE / Twin scents hot-stamp')],
 type=T('daytide',[dict(text='Daytide',size=88,tracking=0.3,case='upper',fill='#123a4a',weight=400,**SERIF),
   dict(text='Twin scents',size=36,tracking=0.04,case='as-is',fill='#123a4a',weight=400,**SERIF)],
   badge=dict(shape='rect',fill='#c99a62',stroke='#a77a46',stroke_width=2,rx=4),notes='Tide-blue serif capitals over a small serif line, as hot-stamped on the sleeve.'))
J['gear/chrome-fang-atomizer']=dict(ops=[
 dict(out='face',kind='poly',poly=[(585,25),(830,25),(830,195),(890,210),(868,415),(1000,470)]+[(577+515*math.cos(a),862+505*math.sin(a)) for a in [i*math.pi/36 for i in range(-11,49)]]+[(160,470),(468,415),(455,210),(585,195)],label='round atomizer with twist collar and CHROME FANG lettering'),
 dict(out='mark',kind='grab',crop=[105,495,1015,1095],label='CHROME FANG mirror lettering')],
 type=T('chrome-fang',[dict(text='Chrome Fang',font='Inter Display',weight=900,italic=True,size=110,tracking=0.0,case='upper',fill='#eef1f6',round=4,outline={'color':'#1336c8','width':12},shadow={'type':'drop','dx':5,'dy':6,'color':'#d81f26'})],
   notes='Mirror-chrome italic capitals with cobalt keyline and red flash; no fang-shaped glyph face installed.'))
J['retail/sewer-mermaid-valve-mist']=dict(ops=[
 dict(out='face',kind='cyl',cx=553,R=452,b=36,deg=58,band=[900,1218],label='drum base band with Drainlight pipe lettering, unwrapped'),
 dict(out='face-2',kind='grab',crop=[190,160,925,905],label='aqua-to-lilac bottle with valve and glass vanes'),
 dict(out='mark',kind='from',src='face',crop=[0,38,915,318],key=dict(mode='sat',t0=70,t1=120,vmin=60,min_area=200,fill=True),label='Drainlight pipe lettering')],
 type=T('drainlight',[dict(text='Drainlight',font='Inter Display',weight=800,italic=True,size=116,tracking=0.0,case='as-is',fill='#2fd6b8',round=8,outline={'color':'#0b4a44','width':10})],
   notes='Turquoise rounded italic standing in for the pipe script.'))
J['retail/velvet-chainsaw-scent-trio']=dict(ops=[
 dict(out='face',kind='quad',q=[[212,52],[1030,55],[1082,540],[155,540]],label='flocked lid: embroidered Velvet over furry CHAINSAW'),
 dict(out='face-2',kind='quad',q=[[157,910],[1090,910],[1092,1045],[160,1045]],label='drawer front with gold heart pull'),
 dict(out='mark',kind='from',src='face',crop=[14,14,859,476],key=dict(mode='bg',col=(22,10,14),t0=70,t1=120,min_area=150),label='Velvet CHAINSAW lettering')],
 type=T('velvet-chainsaw',[dict(text='Velvet',font='Inter Display',weight=800,italic=True,size=120,tracking=0.0,case='as-is',fill='#c8174a',outline={'color':'#f07aa2','width':10},round=6),
   dict(text='Chainsaw',font='Inter Display',weight=900,size=88,tracking=0.04,case='upper',fill='#ff5c9a')],
   badge=dict(shape='rect',fill='#111012',stroke='#c8174a',stroke_width=3,rx=8),notes='Script-like heavy italic for Velvet over spiky capitals; no embroidery face installed.'))
J['retail/common-scent-gift-set']=dict(ops=[
 dict(out='face',kind='quad',q=[[378,244],[602,262],[602,668],[378,672]],label='aubergine carton front with copper arcs (no wordmark, by direction)'),
 dict(out='face-2',kind='quad',q=[[673,505],[866,505],[866,682],[673,682]],round=10,label='clipped-corner bottle label with copper arcs'),
 dict(out='mark',kind='from',src='face',crop=[70,170,180,228],key=dict(mode='lum',t0=55,t1=85,min_area=10),label='two kissing copper arcs from the carton face')],
 type=None)
J['retail/bad-apple-fragrance']=dict(ops=[
 dict(out='face',kind='full',label='campaign poster, flat artwork'),
 dict(out='face-2',kind='poly',poly=arch(443,1070,16,1000),label='arched portrait window'),
 dict(out='mark',kind='crop',crop=[28,148,497,412],key=dict(mode='bg',col=(0,0,0),t0=40,t1=80,min_area=300,fill=True),label='Bad Apple Research Lab logo')],
 type=T('bad-apple',[dict(text='Bad Apple',font='Inter Display',weight=900,size=120,tracking=0.0,case='as-is',fill='#e0141e',round=10,outline={'color':'#5c0006','width':10}),
   dict(text='Research Lab',font='Inter Display',weight=800,size=46,tracking=0.06,case='upper',fill='#1a1a1a')],
   badge=dict(shape='pill',fill='#e8e8e4',stroke='#f2c21b',stroke_width=5),notes='Glossy red title over the lab plate, as in the logo.'))
J['retail/dead-battery-society-fragrance']=dict(ops=[
 dict(out='face',kind='full',label='campaign poster, flat artwork'),
 dict(out='mark',kind='grab',crop=[25,8,518,338],label='Dead Battery Society logo')],
 type=T('dead-battery-society',[dict(text='Dead',font='Inter Display',weight=900,size=120,tracking=0.0,case='upper',fill='#a8e61c',round=6,outline={'color':'#111','width':10}),
   dict(text='Battery',font='Inter Display',weight=900,size=96,tracking=0.0,case='upper',fill='#ffffff',outline={'color':'#111','width':10}),
   dict(text='Society',font='Inter Display',weight=700,size=30,tracking=0.4,case='upper',fill='#ffffff')],
   badge=dict(shape='rect',fill='#1a1a1a',stroke='#4cd02a',stroke_width=4,rx=18),notes='Bulky gradient-free stand-in for the DEAD / BATTERY / SOCIETY stack.'))
J['retail/sunpogo-portrait']=dict(ops=[
 dict(out='face',kind='full',label='unlettered campaign portrait (label kept blank by direction)'),
 dict(out='face-2',kind='crop',crop=[285,10,1300,1000],key=dict(mode='bg',col=(30,20,100),t0=45,t1=80,min_area=20000,fill=True),largest=15,label='wavy pink portrait window'),
 dict(out='mark',kind='crop',crop=[1280,0,1465,175],key=dict(mode='bg',col=(30,20,100),t0=45,t1=80,min_area=500,fill=True),largest=5,label='lime starburst (the portrait is unlettered; no brand mark by direction)')],
 type=None)
import sys
for j in (sys.argv[1:] or J):
    c=J[j]; print(do_job(j,c['ops'],c.get('type')))

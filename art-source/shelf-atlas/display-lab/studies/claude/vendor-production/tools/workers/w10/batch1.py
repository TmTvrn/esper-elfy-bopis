from engine import *
SERIF={'font':'Caladea','fallback':['Liberation Serif']}
J={}
J['retail/root-rising-grove']=dict(ops=[
 dict(out='face',kind='quad',q=[[205,118],[556,183],[556,538],[205,566]],label='back-wall sign panel: ROOT & RISING wordmark over the tree-and-roots emblem'),
 dict(out='mark',kind='from',src='face',crop=[0,70,272,402],key=dict(mode='sat',t0=45,t1=85,min_area=60,fill=True,hull=3000),label='tree-and-roots emblem')],
 type=T('root-rising',[dict(text='Root & Rising',font='Inter Display',weight=500,size=84,tracking=0.06,case='upper',fill='#3b332e'),
   dict(text='Play rug',font='Inter Display',weight=400,size=34,tracking=0.3,case='upper',fill='#a45a3c')],
   badge=dict(shape='rect',fill='#efe6d6',stroke='#c9b79a',stroke_width=3,rx=6),notes='Wall wordmark re-set in a humanist sans; product line from the queue title.'))
J['retail/ember-glass-grove']=dict(ops=[
 dict(out='face',kind='quad',q=[[604,213],[776,190],[777,380],[606,391]],label='hanging blade sign: flame-in-egg emblem and EMBER GLASS'),
 dict(out='face-2',kind='quad',q=[[117,170],[470,130],[470,263],[117,300]],label='fascia board EMBER GLASS'),
 dict(out='mark',kind='from',src='face',key=dict(mode='lum',t0=120,t1=160,min_area=40,hull=800),crop=[52,36,128,128],label='flame-in-egg emblem')],
 type=T('ember-glass',[dict(text='Ember Glass',size=84,tracking=0.05,case='upper',fill='#d9946a',weight=400,**SERIF),
   dict(text='Lantern',size=36,tracking=0.3,case='upper',fill='#e8c4a8',weight=400,**SERIF)],
   badge=dict(shape='rect',fill='#2b2b30',stroke='#b77a55',stroke_width=3,rx=4),notes='Copper serif capitals as on the fascia; product line from the queue title.'))
J['retail/glass-grove-grove']=dict(ops=[
 dict(out='face',kind='quad',q=[[428,148],[735,115],[736,484],[429,489]],label='hanging sign: crystal light tree on pale aqua'),
 dict(out='mark',kind='from',src='face',key=dict(mode='bg',t0=30,t1=60,min_area=30,hull=2000),crop=[40,30,280,350],label='crystal light-tree emblem'),],
 type=T('glass-grove',[dict(text='Glass Grove',size=84,tracking=0.06,case='upper',fill='#6c5a3a',weight=400,**SERIF),
   dict(text='Light tree',size=34,tracking=0.3,case='upper',fill='#a8894f',weight=400,**SERIF)],
   badge=dict(shape='rect',fill='#cfe3e6',stroke='#b7975a',stroke_width=3,rx=2),notes='Serif capitals as on the window and case; product line from the queue title.'))
J['retail/lunar-vine-grove']=dict(ops=[
 dict(out='face',kind='quad',q=[[107,207],[614,205],[614,752],[107,752]],label='hanging sign: vine ring with glass pods and LUNAR VINE'),
 dict(out='mark',kind='from',src='face',crop=[12,18,495,430],key=dict(mode='sat',t0=70,t1=120,min_area=40,hull=3000),label='vine ring with glass seed pods')],
 type=T('lunar-vine',[dict(text='Lunar Vine',size=80,tracking=0.18,case='upper',fill='#2f4a2c',weight=400,**SERIF),
   dict(text='Trailing garden',size=32,tracking=0.25,case='upper',fill='#8a7a3c',weight=400,**SERIF)],
   badge=dict(shape='rect',fill='#efe8d6',stroke='#c4ad7a',stroke_width=3,rx=2),notes='Widely spaced serif capitals as on the sign; product line from the queue title.'))
J['retail/virelight-grove']=dict(ops=[
 dict(out='face',kind='quad',q=[[234,30],[1000,30],[1000,484],[234,486]],label='sign panel: circuit roundel and VIRELIGHT (Earth toys at the sides are outside the crop)'),
 dict(out='face-2',kind='ellipse',box=[214,555,906,1112],label='luminous brooch, top face'),
 dict(out='mark',kind='crop',crop=[452,52,728,322],circle_mask=True,label='circuit roundel with glowing core')],
 type=T('virelight',[dict(text='Virelight',font='Inter Display',weight=300,size=90,tracking=0.22,case='upper',fill='#c79a4a'),
   dict(text='Brooch',font='Inter Display',weight=400,size=32,tracking=0.4,case='upper',fill='#3fd6c8')],
   badge=dict(shape='rect',fill='#0c1a1a',stroke='#8a6a32',stroke_width=3,rx=4),notes='Light wide sans capitals in gold as on the sign; product line from the queue title.'))
J['retail/clearspace-grove']=dict(ops=[
 dict(out='face',kind='quad',q=[[70,898],[796,898],[796,994],[70,994]],label='plinth front band: HALO STACK (knob at right is hardware)'),
 dict(out='mark',kind='grab',crop=[200,70,690,590],label='colour mobile (translucent discs)')],
 type=T('halo-stack',[dict(text='Halo Stack',font='Inter Display',weight=400,size=80,tracking=0.12,case='upper',fill='#4a3c32'),
   dict(text='Color mobile',font='Inter Display',weight=400,size=30,tracking=0.3,case='upper',fill='#7b8fb8')],
   badge=dict(shape='rect',fill='#e9dcc6',stroke='#c4ab86',stroke_width=3,rx=6),notes='Plain sans capitals as engraved on the plinth; product line from the queue title.'))
J['retail/plume-shard-kiosk']=dict(ops=[
 dict(out='face',kind='quad',q=[[168,38],[942,58],[1004,1212],[146,1222]],label='display card: vane clasp in a fine triangle, PLUME * SHARD'),
 dict(out='mark',kind='grab',crop=[190,280,940,995],label='vane shoulder clasp')],
 type=T('plume-shard-card',[dict(text='Plume \u25c6 Shard',font='Inter Display',weight=200,size=84,tracking=0.3,case='upper',fill='#c9c9cf')],
   badge=dict(shape='rect',fill='#151517',stroke='#77777f',stroke_width=2,rx=2),notes='Thin wide capitals with a lozenge divider as on the card.'))
J['retail/plume-shard-makers']=dict(ops=[
 dict(out='face',kind='quad',q=[[284,953],[580,953],[582,1022],[284,1022]],label='plinth plaque PLUME SHARD'),
 dict(out='mark',kind='grab',crop=[30,205,830,905],label='feather shoulder clasp on the cloak')],
 type=T('plume-shard',[dict(text='Plume Shard',font='Inter Display',weight=300,size=80,tracking=0.14,case='upper',fill='#d8d8dc'),
   dict(text='Shoulder clasp',font='Inter Display',weight=400,size=30,tracking=0.3,case='upper',fill='#9fd4c4')],
   badge=dict(shape='rect',fill='#2a2b2e',stroke='#55565c',stroke_width=2,rx=2),notes='Brushed-metal plaque capitals; product line from the queue title.'))
J['retail/eclipse-atelier-grove']=dict(ops=[
 dict(out='face',kind='grab',crop=[190,120,820,1265],largest=9,label='hooded cloak, reverse view'),
 dict(out='face-2',kind='quad',q=[[100,1272],[1020,1272],[1022,1385],[98,1385]],label='plinth band: ECLIPSE ATELIER'),
 dict(out='mark',kind='crop',crop=[492,352,615,432],key=dict(mode='lum',t0=75,t1=105,dark=True,min_area=60,hull=1500),label='fan clasp at the throat')],
 type=T('eclipse-atelier',[dict(text='Eclipse',size=80,tracking=0.5,case='upper',fill='#b8925a',weight=400,**SERIF),
   dict(text='Atelier',size=34,tracking=0.5,case='upper',fill='#a3865a',weight=400,**SERIF),
   dict(text='Cloak',size=24,tracking=0.4,case='upper',fill='#e8e0d0',weight=400,**SERIF)],
   badge=dict(shape='rect',fill='#1a1716',stroke='#6b5638',stroke_width=2,rx=2),notes='Very widely spaced bronze serif capitals as on the plinth; product line from the queue title.'))
import sys
for j in (sys.argv[1:] or J):
    c=J[j]; print(do_job(j,c['ops'],c.get('type')))

from engine import *
import flatbuild as FB
SERIF={'font':'Caladea','fallback':['Liberation Serif']}
def cyl(out,cx,R,b,band,label,deg=58,**k): return dict(out=out,kind='cyl',cx=cx,R=R,b=b,deg=deg,band=band,label=label,**k)
J={}
def drop_below_baseline(arr, frac=0.80):
    a = (arr[:, :, 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(a, 8)
    for i in range(1, n):
        if st[i, 1] > frac * arr.shape[0]:
            m = cv2.dilate((lab == i).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
            arr[:, :, 3][m] = 0
    arr[:, :, 3][arr[:, :, 3] < 40] = 0
    return arr

def drop_edge_bits(arr, frac=0.06):
    a = (arr[:, :, 3] > 60).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(a, 8)
    W = arr.shape[1]
    for i in range(1, n):
        x, w = st[i, 0], st[i, 2]
        if x + w < frac * W or x > (1 - frac) * W:
            m = cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
            arr[:, :, 3][m] = 0
    return arr

def drop_saturated(arr):
    hsv = cv2.cvtColor(arr[:, :, :3], cv2.COLOR_RGB2HSV)
    arr[:, :, 3][(hsv[:, :, 1] > 110) & (hsv[:, :, 2] > 100)] = 0
    a = arr[:, :, 3].astype(np.float32) / 255
    arr[:, :, 3] = (clean_alpha(a, min_area=120, fill=False, close=0) * 255).astype(np.uint8)
    return arr
J['retail/bloom-tonic-kiosk']=dict(
 ops=[cyl('face',432,123,6,[624,946],'wrap label, unwrapped (lotus mark, Bloom Tonic, painted blossoms)',deg=62),
      dict(out='mark',kind='from',src='face',crop=[22,18,212,255],key=dict(mode='lum',t0=120,t1=165,dark=True,min_area=25,hull=150),label='three-loop flower over Bloom Tonic')],
 type=T('bloom-tonic',[dict(text='Bloom',size=110,weight=400,fill='#5a2342',**SERIF),dict(text='Tonic',size=110,weight=400,fill='#5a2342',gap=-10,**SERIF)],
   badge=dict(shape='rect',fill='#f6d9de',stroke='#c98ea2',stroke_width=3,rx=8),notes='Name only, as the prompt asks.'),
 flat=dict(template='label',args=['--w',201,'--h',83,'--dia',64],span_deg=124,copy='Blossom soda from the tasting counter. Watch the petal curls rise, then pour slowly.',size_line='Provisional size: bottle 64 mm across, label 83 mm tall (game mm)',ink='#5a2342',paper='#f4d8de'),
 form='wrap label (bottle)', flags='Earth blossom/lavender motifs painted on the label (from the master; none added)')
J['retail/bluebellion-kiosk']=dict(
 ops=[cyl('face',576,148,10,[217,391],'pale jar band (dry star flakes), unwrapped',deg=62),
      cyl('face-2',576,148,10,[564,742],'deep indigo jar band (glossy spread), unwrapped',deg=62),
      dict(out='mark',kind='from',src='face',crop=[0,10,320,165],key=dict(mode='sat',t0=60,t1=110,min_area=25),label='curling spoon mark, BLUEBELLION wordmark and wave')],
 type=T('bluebellion',[dict(text='Bluebellion',font='Inter Display',weight=800,size=96,tracking=0.02,case='upper',fill='#2b3a7c'),
   dict(text='Flakes',font='Inter Display',weight=600,size=36,tracking=0.3,case='upper',fill='#4f73c4')],
   badge=dict(shape='rect',fill='#dbe8f3',stroke='#2b3a7c',stroke_width=3,rx=6),notes='Condensed-feel heavy sans in navy as on the pale band; product line from the queue title.'),
 flat=dict(template='label',args=['--w',251,'--h',46,'--dia',80],span_deg=124,copy='Dry star flakes from a fruit that only grows out here. Sprinkle with the curled spoon.',size_line='Provisional size: jar 80 mm across, band 46 mm tall (game mm)',ink='#2b3a7c',paper='#d9e6f1'),
 form='jar band (two textures: pale flakes band, deep spread band)', flags='spoon of blue fruit flakes: fictional fruit, fine')
J['retail/citralore-kiosk']=dict(
 ops=[cyl('face',715,348,26,[396,768],'deckle-edged jar band, unwrapped (spiral-wheel window, Citralore)',deg=56),
      dict(out='mark',kind='crop',crop=[576,382,860,674],circle_mask=True,label='turquoise spiral wheel with the amber peel ribbon')],
 type=T('citralore',[dict(text='Citralore',size=110,weight=700,fill='#4a1a34',**SERIF),dict(text='Gift preserve',size=34,weight=400,tracking=0.2,case='upper',fill='#1f8a86',**SERIF)],
   badge=dict(shape='rect',fill='#f2c2b0',stroke='#1f8a86',stroke_width=3,rx=8),notes='Heavy plum serif as on the band; line from the master prompt (gift preserve).'),
 flat=dict(template='label',args=['--w',346,'--h',57,'--dia',110],span_deg=112,copy='Amber peel ribbon in orange jelly. Lift the wire clasp, spoon from the spiral.',size_line='Provisional size: jar 110 mm across, band 57 mm tall (game mm)',ink='#4a1a34',paper='#efe2cc'),
 form='jar band (deckle paper)', flags='amber peel reads as Earth citrus peel (from the master; none added)')
import sys
DONE={}
def run_job(j):
    c=J[j]; em=os.path.join(FACES,c['ext_mark']) if c.get('ext_mark') else None
    do_job(j,c['ops'],c.get('type'),ext_mark=em)
    f=c.get('flat')
    if f: FB.build(j,f['template'],f['args'],span_deg=f.get('span_deg'),copy=f['copy'],size_line=f['size_line'],ink=f.get('ink','#1d1d1d'),face=f.get('face','face.png'),paper=f.get('paper'),extras=f.get('extras'))
    FB.game(j,[n for n in ('face','face-2','face-3','face-4','mark') if os.path.exists(os.path.join(outdir(j),n+'.png'))])

J['retail/fireroot-kiosk']=dict(
 ops=[cyl('face',576,248,18,[366,688],'kraft tub sleeve, unwrapped (flame-root mark, FIREROOT)'),
      dict(out='mark',kind='from',src='face',crop=[110,22,400,306],key=dict(mode='lum',t0=65,t1=95,dark=True,min_area=20,hull=300),label='black root curling into a flame with red buds, FIREROOT')],
 type=T('fireroot',[dict(text='Fireroot',font='Inter Display',weight=800,size=100,tracking=0.04,case='upper',fill='#1d1d1d'),
   dict(text='Pickles',font='Inter Display',weight=600,size=36,tracking=0.3,case='upper',fill='#c0392b')],
   badge=dict(shape='rect',fill='#c9a67c',stroke='#1d1d1d',stroke_width=3,rx=6),notes='Heavy black sans as on the kraft sleeve; product line from the queue title.'),
 flat=dict(template='label',args=['--w',377,'--h',77,'--dia',120],span_deg=116,copy='Crunchy pickled ribbons from the savory counter. Count the little red buds for the heat.',size_line='Provisional size: tub 120 mm across, sleeve 77 mm tall (game mm)',ink='#1d1d1d',paper='#c9a67c'),
 form='tub sleeve (kraft)', flags='tree-with-roots mark: generic, from the master')
J['retail/rootkind-kiosk']=dict(
 ops=[cyl('face',517,400,20,[318,782],'jar label, unwrapped (Rootkind wordmark over three woodcut icons)',deg=56),
      cyl('mark',517,400,20,[348,528],'Rootkind plum wordmark (own 62 deg unwrap, band 348-528, so the R swash is whole; icon tops below the baseline dropped)',deg=62,key=dict(mode='lum',t0=100,t1=150,dark=True,min_area=40,fill=False),post=drop_below_baseline,post_note='components whose top lies below the wordmark baseline (the root icon tendrils) dropped')],
 type=T('rootkind',[dict(text='Rootkind',size=120,weight=700,fill='#6b1238',**SERIF),dict(text='Dip',size=40,weight=400,tracking=0.3,case='upper',fill='#d9573f',**SERIF)],
   badge=dict(shape='rect',fill='#efe4cc',stroke='#6b1238',stroke_width=3,rx=8),notes='Sculpted plum serif stands in for the soft display wordmark; product line from the queue title.'),
 flat=dict(template='label',args=['--w',314,'--h',58,'--dia',100],span_deg=112,copy='Savory dip for curled crisps. Dip halfway, turn the crisp, then dip again.',size_line='Provisional size: jar 100 mm across, label 58 mm tall (game mm)',ink='#6b1238',paper='#efe4cc'),
 form='jar label', flags='middle icon is a twisting root with tendrils; reads as an Earth root vegetable (from the master; none added)')
J['retail/sap-soil-kiosk']=dict(
 ops=[cyl('face',862,245,15,[312,655],'wavy cream jar label, unwrapped (ring emblem, Sapstone)',deg=56),
      dict(out='mark',kind='crop',crop=[792,330,943,476],circle_mask=True,label='amber relief rings around a bronze seed')],
 type=T('sapstone',[dict(text='Sapstone',size=110,weight=400,fill='#1f241b',**SERIF),dict(text='Sipping broth',size=34,weight=400,tracking=0.2,case='upper',fill='#a5642a',**SERIF)],
   badge=dict(shape='rect',fill='#ece0c6',stroke='#a5642a',stroke_width=3,rx=8),notes='Carved serif in moss black as on the label; product line from the queue title.'),
 flat=dict(template='label',args=['--w',283,'--h',62,'--dia',90],span_deg=112,copy='A savory sipping broth from the woodland tasting cabin. Warm a cup and sip slowly.',size_line='Provisional size: jar 90 mm across, label 62 mm tall (game mm)',ink='#1f241b',paper='#ece0c6'),
 form='jar label (wavy cream band)', flags='')
J['retail/nutricoven-embercup']=dict(
 ops=[cyl('face',550,237,22,[428,866],'everyday tin wrap, unwrapped (EMBERCUP, Spiced cocoa, pot symbol)'),
      cyl('face-2',1092,236,22,[212,852],'tall gift tin wrap, unwrapped (steam motif)'),
      dict(out='face-3',kind='ellipse',box=[313,305,789,425],label='everyday tin lid top with three copper curls (not rectified)'),
      cyl('mark',550,237,22,[470,558],'EMBERCUP / Spiced cocoa (own 66 deg unwrap so the final a of cocoa is whole)',deg=66,key=dict(mode='lum',t0=120,t1=170,min_area=12),post=drop_edge_bits,post_note='ornament bits at the far left and right dropped')],
 type=T('embercup',[dict(text='Embercup',size=100,weight=700,tracking=0.04,case='upper',fill='#f2dcb6',**SERIF),dict(text='Spiced cocoa',size=40,weight=400,tracking=0.2,case='as-is',fill='#e9b07a',**SERIF)],
   badge=dict(shape='rect',fill='#4a1c16',stroke='#c99a52',stroke_width=3,rx=8),notes='Cream serif capitals over a spaced serif line, as on both tins.'),
 flat=dict(template='label',args=['--w',298,'--h',87,'--dia',95],span_deg=116,copy="Spiced cocoa for a stargazing family's pantry. Stir a spoonful into a warm mug.",size_line='Provisional size: tin 95 mm across, wrap 87 mm tall (game mm)',ink='#f2dcb6',paper='#5a2418'),
 form='tin wrap (everyday tin) + lid', flags='')
J['retail/wildcell-brightseed']=dict(
 ops=[cyl('face',612,222,4,[586,1068],'bottle label, unwrapped (BRIGHTSEED, split seed, ruby band)'),
      cyl('mark',612,222,4,[588,668],'BRIGHTSEED wordmark (own wider unwrap, 66 deg, so the final D is whole)',deg=66,key=dict(mode='lum',t0=80,t1=130,dark=True,min_area=60),post=drop_saturated,post_note='orange splash and red seed edges dropped (saturation above 110 and value above 100; the black letters stay)')],
 type=T('brightseed',[dict(text='Brightseed',font='Inter Display',weight=900,size=100,tracking=0.0,case='upper',fill='#141414'),
   dict(text='Tart mixer drops',font='Inter Display',weight=600,size=40,tracking=0.02,case='as-is',fill='#c41e3a')],
   badge=dict(shape='rect',fill='#f1e8d8',stroke='#c41e3a',stroke_width=4,rx=8),notes='Bold black sans over the product line, as on the label.'),
 flat=dict(template='label',args=['--w',163,'--h',56,'--dia',52],span_deg=116,copy="Tart mixer drops for the off-world bar. Shake, count a few drops, then stir.",size_line='Provisional size: bottle 52 mm across, label 56 mm tall (game mm)',ink='#141414',paper='#f1e8d8'),
 form='bottle label', flags='split seed with ruby chambers reads like an Earth pomegranate (from the master; none added); mark uses the wordmark instead')
J['studies/red-mill-counter-tin']=dict(
 ops=[cyl('face',693,310,25,[462,1002],'spice tin wrap, unwrapped (cropped R, RED MILL, HOUSE SPICE)'),
      dict(out='mark',kind='from',src='face',crop=[330,30,620,235],label='dome-and-rays emblem only (badge crop; the printed brand name is left out pending a vendor name)')],
 type=T('house-seasoning',[dict(text='House Spice',size=100,weight=700,tracking=0.02,case='upper',fill='#f1e2c4',**SERIF),dict(text='Seasoning tin',font='Inter Display',weight=500,size=34,tracking=0.3,case='upper',fill='#e0b25a')],
   badge=dict(shape='rect',fill='#2a2a1f',stroke='#a5331f',stroke_width=3,rx=6),notes='Working name only (House seasoning tin). The master prints a brand name that may collide with a real food brand; it is not re-set here. Awaiting a vendor name from Astra.'),
 flat=dict(template='label',args=['--w',251,'--h',70,'--dia',80],span_deg=116,copy='House spice from the burger counter. Twist the knob and shake over the tray.',size_line='Provisional size: tin 80 mm across, wrap 70 mm tall (game mm)',ink='#f1e2c4',paper='#2b2a1e'),
 form='tin wrap', flags='master prints "RED MILL", which may collide with a real food brand; kept only inside the extracted face art, not in new lettering or the mark; working name House seasoning tin until Astra names the vendor')
def bag(out,box,label):
    return dict(out=out,kind='crop',crop=box,key=dict(mode='bg',col=(20,8,35),t0=55,t1=95,min_area=20000,fill=True),largest=9,label=label)
J['retail/void-snacks-puff-pouches']=dict(
 ops=[bag('face',[101,18,622,728],'RINGS pouch (green), straight-on'),
      bag('face-2',[622,18,1150,728],'WEDGES pouch (violet), straight-on'),
      bag('face-3',[1150,18,1682,728],'CRESCENTS pouch (orange), straight-on'),
      dict(out='face-4',kind='quad',q=[[32,706],[1742,706],[1766,862],[8,862]],label='guide strip: ring, wedge and crescent on the shelf lip'),
      dict(out='mark',kind='crop',crop=[160,98,585,446],key=dict(mode='bg',col=(8,5,12),t0=45,t1=85,min_area=200,fill=True),label='VOID SNACKS lockup with the ring window')],
 type=T('void-snacks',[dict(text='Void Snacks',font='Inter Display',weight=900,size=110,tracking=0.0,case='upper',fill='#9b3cff',round=6,outline={'color':'#f2f2f2','width':8}),
   dict(text='Rings \u00b7 Wedges \u00b7 Crescents',font='Inter Display',weight=800,size=40,tracking=0.06,case='upper',fill='#f3e6c8')],
   badge=dict(shape='rect',fill='#0d0a12',stroke='#ff8a00',stroke_width=4,rx=12),notes='Chunky rounded caps with a light keyline stand in for the rainbow lettering; flavour line from the queue note.'),
 flat=dict(template='pouch',args=['--w',120,'--h',162,'--d',40],copy='Hollow rings, wedges and crescents. Match your bag to the shape on the shelf lip.',size_line='Provisional size: pouch 120 x 162 mm, gusset 40 mm (game mm)',ink='#f3e6c8',paper='#0d0a12'),
 form='pouch (rings shown; wedges and crescents swap face-2/face-3) + guide strip', flags='queue note says six bags; this master shows three pouches and the strip')
J['retail/solbird-grove']=dict(
 ops=[dict(out='face',kind='quad',q=[[205,68],[1057,68],[1052,722],[203,720]],label='display throw: cream cord fan on rust knit (tassels below the hem not included)'),
      dict(out='face-2',kind='quad',q=[[399,990],[549,962],[562,1012],[411,1042]],label='SOLWEFT hang tag')],
 type=T('solweft',[dict(text='Solweft',size=96,weight=400,tracking=0.3,case='upper',fill='#f0e2c8',**SERIF),dict(text='Throw',size=32,weight=400,tracking=0.4,case='upper',fill='#e4b98c',**SERIF)],
   badge=dict(shape='rect',fill='#8a3a22',stroke='#f0e2c8',stroke_width=2,rx=4),notes='Wide-spaced serif capitals as on the tag.'),
 flat=dict(template='tag',args=['--w',60,'--h',30],face='face-2.png',copy='Fired clay knit with six cream cords. Fold over a rail, or spread wide.',size_line='Provisional size: tag 60 x 30 mm (game mm)',ink='#f0e2c8',paper='#8a3a22',
   extras=[dict(id='trim',panel='front',rect=[3,26,54,3.2],href='art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/retail__solbird-grove/trim-strip.svg',note='production trim: six cream cords grouped 1+2+3 (Astra, issue #1 23:49); drawn by tools/workers/solweft/trim.py')]),
 form='hang tag (throw face + tag); mark reused from derivatives/faces/retail__solweft/textile-emblem.png',
 ext_mark='retail__solweft/textile-emblem.png', flags='master throw shows seven tassels; Astra asks for six cords on future versions')

if __name__=='__main__':
    for j in (sys.argv[1:] or J): run_job(j); print('done',j)

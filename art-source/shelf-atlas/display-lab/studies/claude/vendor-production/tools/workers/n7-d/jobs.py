from engine import *
import flatbuild as FB
SERIF={'font':'Caladea','fallback':['Liberation Serif']}
def cyl(out,cx,R,b,band,label,deg=58,**k): return dict(out=out,kind='cyl',cx=cx,R=R,b=b,deg=deg,band=band,label=label,**k)
J={}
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
    c=J[j]; do_job(j,c['ops'],c.get('type'))
    f=c.get('flat')
    if f: FB.build(j,f['template'],f['args'],span_deg=f.get('span_deg'),copy=f['copy'],size_line=f['size_line'],ink=f.get('ink','#1d1d1d'),face=f.get('face','face.png'),paper=f.get('paper'))
    FB.game(j,[n for n in ('face','face-2','face-3','face-4','mark') if os.path.exists(os.path.join(outdir(j),n+'.png'))])
if __name__=='__main__':
    for j in (sys.argv[1:] or J): run_job(j); print('done',j)

import sys, json
from pipe import run, bolt_lines
N='art-source/shelf-atlas/display-lab/studies/neon/vendor-art/03-racing-mech-construction/'
A='art-source/shelf-atlas/display-lab/studies/astra/production/'
J={}
J['toys/c-and-b-bolt-crew-claws']=dict(master=N+'c-and-b-bolt-crew-claws/c-and-b-bolt-crew-claws_master.jpg',
  faces=[dict(quad=[[114,104],[1035,103],[1033,778],[118,778]])],
  mark=dict(box=[282,122,555,185],method='cobalt',label='Bolt Crew lockup with Twin Claws strip'),
  type=dict(lines=bolt_lines('Twin Claws','#ffffff','#14214d')))
J['toys/bedrock-structural-bridge']=dict(master=N+'bedrock-structural-bridge/bedrock-structural-bridge_master.jpg',
  faces=[dict(quad=[[117,268],[1037,268],[1022,712],[127,712]],mask='poly',
    poly=[[176,268],[1000,268],[1035,327],[1022,712],[127,712],[118,327]],label='front panel, chamfered top corners')],
  mark=dict(box=[216,318,276,312],margin=10,method='poly',poly=[[222,336],[246,322],[440,324],[466,350],[474,405],[462,452],[480,472],[489,530],[482,592],[462,622],[226,626],[219,566],[226,505],[230,445],[221,400]],label='layered stone B pier (hero toy element)'),
  type=dict(lines=[{'text':'BEDROCK','font':'Inter Display','weight':800,'size':110,'tracking':0.06,'case':'upper','fill':'#e9e1cf','outline':{'color':'#5b5546','width':6}},
                   {'text':'STRUCTURAL','font':'Inter','weight':600,'size':30,'tracking':0.4,'case':'upper','fill':'#e9e1cf','outline':{'color':'#5b5546','width':4}},
                   {'text':'Lift Bridge','font':'Inter Display','weight':600,'size':72,'tracking':0.08,'case':'upper','fill':'#c79a62','gap':40}]))
J['toys/romeos-cut-grade']=dict(master=N+'romeos-cut-grade/romeos-cut-grade_master.png',
  faces=[dict(direct=True,label='whole display object (no carton): excavator, dig tray and logo plinth')],
  mark=dict(box=[122,500,912,350],method='cobalt',label='Bolt Crew lockup with CUT & GRADE plinth plate'),
  type=dict(lines=bolt_lines('Cut & Grade','#f7c600','#1a1a1a',italic=True)))
J['toys/lift-load-stack-shift']=dict(master=N+'lift-load-stack-shift/lift-load-stack-shift_master.jpg',
  faces=[dict(quad=[[285,320],[943,298],[932,749],[280,817]],ext=(0.12,0.66,0.08,0.08),mask='cutout',ckw=dict(mode='flat'),
    label='window carton front with header card, rectified on the window plane')],
  mark=dict(box=[290,42,545,180],method='cobalt',label='Bolt Crew die-cut header mark'),
  type=dict(lines=bolt_lines('Stack Shift','#d9dcdf','#2a2d31')))
J['toys/men-over-boys-cargo-sling']=dict(master=N+'men-over-boys-cargo-sling/men-over-boys-cargo-sling_master.jpg',
  faces=[dict(quad=[[372,232],[870,245],[865,792],[370,808]],label='crate front (corner guards, straps, half-open lid)'),
         dict(quad=[[574,253],[776,257],[776,358],[573,356]],label='black name plate')],
  mark=dict(box=[576,256,198,100],margin=0,method='rect',label='Bolt Crew name plate badge (plate kept opaque; logo too small to key cleanly)'),
  type=dict(lines=bolt_lines('Cargo Sling','#f2b21b','#111111')))
J['toys/recycling-ron-scrap-snap']=dict(master=A+'bolt-crew/bolt-crew-scrap.png',
  faces=[dict(label='full-bleed flat carton front (Astra illustrated master)')],
  mark=dict(box=[38,8,700,205],method='cobalt',ckw=dict(open_=41),clip=[[0,0,378,44],[0,0,42,80],[500,0,760,46]],label='Bolt Crew wordmark'),
  type=dict(lines=bolt_lines('Scrap Snap','#a6e22e','#0d2140',italic=True,pweight=900)))
J['gear/break-form-block-wall']=dict(master=N+'break-form-block-wall/break-form-block-wall_master.jpg',
  faces=[dict(label='full-bleed flat package front')],
  mark=dict(box=[30,40,180,156],margin=0,method='rect',label='BF block monogram (opaque crop; sits on the printed slash panel)'),
  type=dict(lines=[{'text':'BREAK / FORM','font':'Inter Display','weight':900,'size':120,'tracking':0.04,'case':'upper','fill':'#151515','outline':{'color':'#f06a1a','width':3}},
                   {'text':'Drop Wall','font':'Inter','weight':600,'size':52,'tracking':0.3,'case':'upper','fill':'#f06a1a'}]))
J['toys/clickle-lab-grabber']=dict(master=N+'clickle-lab-grabber/clickle-lab-grabber_master.jpg',
  faces=[dict(mask='cutout',rect=[250,72,650,730],label='whole clear C package on its card cradle (die-cut)'),
         dict(quad=[[290,660],[872,660],[880,798],[278,798]],label='card cradle front')],
  mark=dict(box=[326,648,330,132],margin=0,method='rect',label='Clickle LAB lettering on the cobalt card (opaque crop)'),
  type=dict(lines=[{'text':'Clickle','font':'Inter Display','weight':900,'size':120,'tracking':0.02,'case':'as-is','fill':'#ff4fa3','outline':{'color':'#1c3fae','width':12}},
                   {'text':'LAB','font':'Inter Display','weight':800,'size':60,'tracking':0.3,'case':'upper','fill':'#ffffff','outline':{'color':'#1c3fae','width':8}},
                   {'text':'Grabber','font':'Inter','weight':700,'size':40,'tracking':0.12,'case':'upper','fill':'#1a1a1a','outline':{'color':'#ffd23a','width':10}}]))
J['toys/lk-automotive-link-kit']=dict(master=N+'lk-automotive-link-kit/lk-automotive-link-kit_master.jpg',
  faces=[dict(mask='cutout',rect=[122,62,782,905],label='shield-shaped case lid (die-cut)')],
  mark=dict(box=[252,278,496,310],margin=0,method='rect',label='interlocking L and K monogram on the ribbed navy field (opaque crop)'),
  type=dict(lines=[{'text':'Link Kit','font':'Inter Display','weight':700,'size':110,'tracking':0.14,'case':'upper','fill':'#c9a47a','outline':{'color':'#1c2740','width':6}}]))
J['toys/mobile-mechanic-bench']=dict(master=A+'series/toys/mobile-mechanic-bench.png',
  faces=[dict(quad=[[63,148],[1470,148],[1468,962],[61,962]],label='carton front incl. radiused cobalt edges, card handle excluded')],
  mark=dict(box=[92,150,480,160],method='cobalt',ckw=dict(open_=41),label='Bolt Crew wordmark'),
  type=dict(lines=bolt_lines('Fold-out Service Bay','#efe2c0','#141414',italic=True)))
J['toys/noco-salvage-truck']=dict(master=N+'noco-salvage-truck/noco-salvage-truck_master.jpg',
  faces=[dict(quad=[[114,86],[1036,85],[1034,779],[118,779]])],
  mark=dict(box=[290,86,570,182],margin=10,method='cobalt',ckw=dict(open_=41,val=105),label='Bolt Crew wordmark'),
  type=dict(lines=bolt_lines('Salvage Truck','#f6c612','#1b2a5c')))
J['toys/to-gt-loop-hauler']=dict(master=N+'to-gt-loop-hauler/to-gt-loop-hauler_master.jpg',
  faces=[dict(quad=[[806,282],[1072,240],[1062,392],[812,428]],label='raised Bolt Crew / LOOP HAULER emblem panel on the transporter side (no carton in the master)')],
  mark=dict(box=[808,244,262,130],margin=0,method='rect',label='Bolt Crew emblem crop (sits on same-blue body, kept opaque)'),
  type=dict(lines=bolt_lines('Loop Hauler','#f6c612','#16307e')))
if __name__=='__main__':
    for j in sys.argv[1:]:
        files,sizes=run(j,J[j]); print(j,sizes,files)

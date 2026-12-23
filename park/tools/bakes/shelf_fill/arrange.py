"""Which line stands where beyond the plan table: shelf by shelf rows for bare fixtures, refills and high boards."""
from plan.paths import DATA
from plan.tables import read_json
from .catalog import FILL,FOOD,info,stock_fixtures
from .fronts import EDITION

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
    stock=stock_fixtures()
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
    stock=stock_fixtures()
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
    stock=stock_fixtures()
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
    stock=stock_fixtures()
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
# Nine tenths full: what is still bare on any board gets more of that run's own lines. Added last, so that the
# numbering shelf-fill-skip.json goes by stays as it was.
def topup():
    stock=stock_fixtures()
    tall_of={i['tag']:int(i.get('h',2.1)*1000) for i in read_json(DATA/'layout.json')['items'] if i['k']=='run'}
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

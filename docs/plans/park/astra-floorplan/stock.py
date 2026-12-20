"""Round 2. Rebuild the assortment and fixture loading from source ledgers."""
import csv
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
PARK = HERE.parent
COORD = PARK.parents[2] / 'coordination'

RUNS = dict(S1=9, S2=4, S3=5, S4=4, S5=7, SD=4, S6=5, S7=8, S8=4,
            G1=7, GX=3, R1=2, R2=3, R3=3, L1=7, L2=4, L3=3, L4=8,
            L5=6, L6=8.4, A1=12, A2=4, A3=7, A3S=10, A4=12)
RACKS = {z: (length, {'S1': .7, 'L1': .8}.get(z, .6)) for z, length in RUNS.items()}

# Transcribed nominal W/H/D in game mm from the inventory source column's
# feature.js files. Mapping by ID is stable under reordering of the catalog.
DIMS = """
tide-rings 399 453 150
tide-tide 200 200 60
tide-racer 468 400 200
tide-spray 400 400 150
tide-triple 500 300 150
tide-stencil 220 300 40
drop-wall 323 271 370
clickle-grabber 242 330 227
lk-link-kit 170 300 110
mobile-mechanic 400 300 160
loop-hauler 480 360 240
dirt-angel-14 300 280 30
cryptid-department-evidence 300 250 150
hazard-berry-charm-set 250 260 250
parasite-picnic-pack-comparison 130 181 25
parasite-picnic-pack-comparison-blister 130 181 44
rotten-cherry-arcade-mystery-pack 300 330 100
ravine-club-trail-pack 350 450 150
field-office-press-pocket-guide 150 220 20
nightcrawler-field-lamp 200 315 200
arc-forge 800 300 280
gloss-garage 220 300 40
zoomkin 1000 400 300
fuzzy-theory-plush-and-clip 329 330 227
baby-muscles-grip-rattle 417 538 227
nibbin-letter-board 417 538 227
oddbean-learning-goods-slider-panel 417 538 227
phantom-picnic-pouch 250 330 227
plushtosh-pillow-wrap 338 330 113.5
snugbug-nook 338 330 113.5
peppermoon-crescent-light 400 323 200
bloblight-lamp-pair 428 533 300
earth-love-rootlight 300 360 160
spartan-pod-guard 300 380 160
relax-ripple 360 300 200
juanitos-furrow 420 300 200
noahs-ark-terrace 420 300 240
mudberry-garden-club-clay-letters 360 240 120
neat-and-green-flock-roller 150 400 150
vibrance-balance-tree 360 480 200
tulip-turbo-seed-race 300 400 160
garden-eden 400 300 400
yard-solutions-turning-tree 400 400 300
plant-room-trail-display 300 450 300
tom-neff-tile-mist-alcove 330 425 250
blinkcase-orbit-charm 120 200 30
static-bloom-ear-cuffs 120 200 30
clink-club-chime-bracelet 200 200 80
charmstorm-letter-studio 300 200 80
loopie-charm-stand 181 238 74
velvet-comet-orbit-pouch 201 252 91
crush-protocol-heart-lock 200 200 80
ghoul-patrol-searchlight 300 300 100
fuzion-core 290 280 30
chargepoint-duo 180 260 40
echo-pulse 420 420 160
fix-flow 300 300 120
patchbay 360 300 120
crown-chimes 300 540 120
ribbon-vase 300 540 300
rift-drums 540 540 240
taffy-pod 340 206 80
asphalt-jelly 300 280 30
bramblepop 417 538 227
foamline 300 271 370
arrowhead-ranch-trail-shelter 700 450 300
campoodle-nesting-flask 220 315 90
buck-wild-camp-kitchen 279 315 150
bunker-boy-trail-beacon 200 300 40
coat-field-folding-room 500 400 120
precision-finish-craft-paints 360 200 197
kiln-and-line-light-tiles 300 300 80
doodlevolt-stroke-kit 300 300 60
paintpuddle-studio-roller-pods 200 200 60
scribblepop-star-stamps 200 200 60
think-drip-makers 300 300 50
tideform-makers 300 300 80
zipzap-camp-goods-foldout 600 400 300
abes-habitat-tiles 300 300 80
hanson-field-cart 400 300 250
elk-and-bear-garden-kit 400 400 300
"""
NOMINAL = {k: tuple(map(float, dims)) for k, *dims in
           (s.split() for s in DIMS.strip().splitlines())}

def read(path):
    with (PARK / path).open(encoding='utf8', newline='') as f:
        return list(csv.DictReader(f, delimiter='\t'))

def index(path, *cols):
    data = read(path)
    items = {(tuple(r[c] for c in cols) if len(cols)>1 else r[cols[0]]): r for r in data}
    assert len(items) == len(data), path
    return items

def write(path, rows):
    with (HERE / path).open('w', encoding='utf8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]), delimiter='\t', lineterminator='\n')
        w.writeheader()
        w.writerows(rows)

def post(c):
    """Center from south end. Keep each checkout module in left-to-right order."""
    w,h,d = (int(c[f'{dim}_mm']) for dim in ('width','height','depth'))
    visible,behind,reserve,total = (int(c[f'{k}_units']) for k in ('visible','behind','reserve','current'))
    assert total == visible + behind + reserve
    part, slot, center = c['fixture'], c['slot'], float(c['center_mm'])
    step = int(c['depth_step_mm'] or 0)
    assert not behind or step >= d
    if part == 'frozen chest':
        x,y,pitch,depth = 5450-center,740,200,700
    elif part == 'chilled drinks':
        if slot.startswith('Sunpogo'):
            x,y,pitch,depth = 2850-center,720,208,700
            assert 104>w and visible==4 and h<220
        else:
            x,y,pitch,depth = 4000-center, [420,710,1030,1300][int(slot[-1])-1],w+6,700
            assert h+35 <= [290,320,270,330][int(slot[-1])-1]
    else:
        pitch = int(c['pitch_mm'])
        x = 1200*(1+(part[0]=='B'))-center
        y,depth,clear = {'upper':(1200,450,410),'lower':(840,450,330),
                         'variants':(500,150,300)}[part.split()[-1]]
        assert h < clear
        lo,hi = (0,400) if part.startswith('Void') else (20,1180)
        assert lo<=center-pitch/2 and center+pitch/2<=hi
    assert w+4 <= pitch and d+step*behind+60 <= depth
    return dict(fixture='S1/'+part+'/'+slot, center_mm=x, deck_mm=y, pitch_mm=pitch,
                depth_mm=depth, whd_mm=f'{w}x{h}x{d}', evidence='checkout.tsv' if total else 'brief limit',
                facings=visible, behind=behind, reserve=reserve, capacity_units=total)

# Assignment of previously unplaced visual studies. Monster views share a
# concept file, including Cronen poses and the costume alternate.
LIMINAL = dict(zip('124 126 137 150 159 16 168 178 184 194 197 198 201 214 215 216 241 38 43 66'.split(),
                   'S7 S7 S7 G1 S8 A4 S8 A1 S7 S7 S7 S8 RAIL S3 S9 S3 A3 L5 RAIL L5'.split()))
T6 = dict(zip('017 018 023 027 028 029 031 033 054 059'.split(),
              'L4 SHOW S9 G1 G1 L4 L4 S1 R2 A4'.split()))

def unplaced(s,k):
    if s=='number':
        assert k in ('160','175')
        return 'HOLD','reference hold' if k=='160' else 'story hold'
    if '/logo/' in k: return 'ARCHIVE','archive only'
    if 'external-ai' in k: return 'A4','study only'
    if 'elfy-t6-' in k: return T6[k[-7:-4]],'scene reference'
    if k.startswith('frutiger-liminal'):
        num = Path(k).stem.split('_')[-1].split('-')[0]
        return LIMINAL[num], ('concept' if num in '150 168 178 194 197 214 216 38 66'.split()
                              else 'landscape reference')
    num = int(Path(k).name[:3])
    if num==343: return 'S3','scene reference'
    if num==91: return 'A3','costume study'
    if 81<=num<=93: return 'L1','monster study'
    return ('L6' if 215<=num<=251 else 'L5'),'figure study'

def compile_rows():
    pk = ('source','key')
    catalog = index('revision/catalog.tsv',*pk)
    old = index('blockout/addresses.tsv',*pk)
    neon = index('neon-floorplan/placement-schedule.tsv',*pk)
    assert len(catalog)==3629 and catalog.keys()==old.keys()==neon.keys()
    assert Counter(s for s,k in catalog) == dict(atlas=1412,cast=454,image=273,
        research=237,vendor=214,stock=204,scene=151,master=149,brief=109,bay=47,
        number=37,note=23,sample=6,batch=6,sketch=2, **{'pack art':305})
    def keys(s):
        return {k for kind,k in catalog if kind==s}
    sku = index(COORD/'vendor/stock/inventory.tsv','id')
    jobs = index(COORD.parent/'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/DELIVERABLES.tsv','job_id')
    assert jobs.keys()-keys('vendor') == {'_neon-crystal-cradle'} | {
        f'fit/{name}/v{n}' for name in ['blueberry-current','split-grins','gunkworks'] for n in [1,2]}
    goods = index('products.tsv','product_id')
    cast = index('cast.tsv','model')
    sets = index('sets.tsv','set_id')
    bays = index('bays.tsv','bay_id')
    refs = {r['family']:r for r in read('research.tsv')}
    assert NOMINAL.keys() <= sku.keys() == goods.keys() == keys('stock')
    assert all(r['product']==sku[k]['name'] for k,r in goods.items())
    assert sum(int(r['price'])*int(r['capacity']) for r in sku.values())==10171
    assert Counter(r['review'] for r in old.values() if r['stop']=='-')=={'reference':71,'hold':5}
    assert cast.keys()==keys('cast') and sets.keys()==keys('scene')
    assert refs.keys()==keys('research') and bays.keys()==keys('bay')
    assert Counter(r['status'] for r in cast.values())=={'active':423,'reserve':16,'part':9,'held part':6}
    assert Counter(r['decision'] for r in sets.values())==dict(keep=85,move=41,cameo=20,retire=5)
    links = {k:r['product_id'] for k,r in cast.items() if r['product_id']!='-'}
    assert len(links)==len(set(links.values()))==13
    assert links=={r['model']:k for k,r in sku.items() if r['model']}
    active = {('cast',k) for k,r in cast.items() if r['status']=='active'}
    assigned = {p for p,r in old.items() if r['rack']!='-'}
    assert assigned == active | {('stock',k) for k in sku}
    assert len({(old[p]['stop'],old[p]['rack']) for p in assigned})==627
    cold = {('stock',r['product_id']) if r['product_id'] else ('sample',r['slot']):r
            for r in read('checkout.tsv')}
    assert len(cold)==44 and cold.keys()=={p for p in old if old[p]['stop']=='S1' and p[0] in ('stock','sample')}
    assert sum('front ' in catalog['atlas',k]['detail'].lower() for k in keys('atlas'))==50
    # Conserve H3 and H4 order, including Mab and Tessel on the upper rows.
    horror = {r['id']:r['home'] for r in read('revision/horror.tsv')}
    def destination(p):
        s,k = p
        if s=='cast' and cast[k]['target_bay'] in ('07','47') and old[p]['stop']=='A1': return 'A3S'
        if s=='bay' and k in ('07','47'): return 'A3S'
        if s=='scene' and k in ('wall-kitchen','wall-dollhouse'): return 'A3S'
        if p==('scene','visit-sweepvolt'): return 'SWV'
        return old[p]['stop']
    physical = {}
    load = {z:[30,30] for z in RUNS}
    for p,c in catalog.items():
        s,k = p
        if p in cold:
            physical[p] = post(cold[p])
        if s!='stock': continue
        unit = sku[k]
        n = int(unit['capacity'])
        stop = unit['stop']
        assert n==int(goods[k]['current_units']) and stop==goods[k]['current_stop']
        if p in cold:
            assert cold[p]['product']==unit['name']
            assert n==physical[p]['capacity_units']
            continue
        z = 'S8' if k=='dirt-angel-14' else old[p]['stop']
        depth = round(RACKS[z][1]*1000)
        # Undimensioned SKUs receive a full design envelope pending first article.
        w,h,d = NOMINAL.get(k,(500,540,450))
        vdim = jobs.get(unit['job'],{}).get('package_mm','')
        evidence = unit['source'] if k in NOMINAL else 'allowance'
        if vdim and k not in NOMINAL and z!='L4':
            w,h,d = map(int,vdim.split('x'))
            evidence = 'vendor nominal'
        if stop=='knitrail' and evidence=='allowance':
            w,h,d = 600,1100,150
        pitch = int(w+40)
        visible = 1
        if z=='L4':
            w,h,d,pitch = 260,330,260,310
            row,y = 0,840
            visible,evidence = 0,'menu'
        elif stop=='knitrail':
            row,y = 0,420
            load[z]=[max(load[z])]*2
        elif k in ('pogoform-play-furniture','root-rising-grove'):
            row,y = 0,850
            w,h,d,pitch = 240,200,20,280
            visible,evidence = 0,'claim'
        elif stop=='grins':
            slot = horror[unit['model']].split(' · ')[-1]
            row = int('upper' in slot)
            y = (150,970)[row]
            w,h,d,pitch = 660,760,710,700
            assert load[z][row]==30+700*['left','centre','right'].index(slot.split()[-1])
            visible,evidence = 0,'gallery allowance'
        else:
            if z=='L1':
                load[z]=[max(5380,a) for a in load[z]]
            row = int(load[z][0]>load[z][1])
            y = (500,1100)[row]
            if stop=='pogoform' or w>600:
                visible,evidence = 0,'claim' if k not in NOMINAL else evidence
        x = load[z][row]+pitch/2
        load[z][row] += pitch
        if stop=='knitrail':
            load[z][1] = load[z][0]
        assert w+40<=pitch and d+60<=depth and (h+40<=600 or stop in ('grins','knitrail'))
        behind = min(n-1,int((depth-60+30)//(d+30))-1) if visible else 0
        assert behind>=0 and d+behind*(d+30)+60<=depth
        physical[p] = dict(fixture=f'{z}/{stop}/{row+1}', center_mm=x, deck_mm=y, pitch_mm=pitch,
                           depth_mm=depth, whd_mm=f'{w:g}x{h:g}x{d:g}', evidence=evidence,
                           facings=visible, behind=behind, reserve=n-visible-behind, capacity_units=n)
    # One upright 230 mm square in a 250 mm cell. No shelf depth charge on linked art.
    count = Counter()
    for p in catalog:
        s,k = p
        if p not in active: continue
        z = destination(p)
        if k in links:
            anchor = physical['stock',links[k]]
            assert anchor['fixture'].split('/')[0]==z
            physical[p] = dict(anchor, facings=0, behind=0, reserve=0, capacity_units=0,
                               pitch_mm=0, whd_mm='-', evidence='shared')
            continue
        i = count[z]
        count[z]+=1
        row, col = i%3, i//3
        x = max(load[z])+125+250*col
        if z=='L6':
            # Three 3x3 portraits per row of windows, away from mullions.
            x = 1200*(col//3)+350+250*(col%3)
        if z=='L1':
            slot = horror[k].split(' · ')[-1]
            row = int('upper' in slot)
            x = 2130+125+250*(int(slot.split()[0])-1)
        physical[p] = dict(fixture=f'{z}/cast/{row+1}', center_mm=x,
                           deck_mm=(650,950,1250)[row], pitch_mm=250, depth_mm=100,
                           whd_mm='230x230x10', evidence='portrait',facings=0,behind=0,
                           reserve=0,capacity_units=0)

    out = []
    for p,c in catalog.items():
        s,k = p
        a = old[p]
        z,role = destination(p),a['review']
        detail = c['detail'] or c['state']
        anchor = '-'
        action = 'design file'
        reason = detail
        location = 'off floor'
        if z=='-':
            z,action = unplaced(s,k)
            if 'cronen' in k and '081-cronen' not in k: anchor = 'image/esper-elfy/081-cronen.jpg'
        elif s=='stock':
            if k=='dirt-angel-14': z='S8'
            anchor = sku[k]['source']
            action = ('shelf' if physical[p]['facings'] else 'menu' if z=='L4' else 'claim')
            reason = {'S1':'Shared checkout. Separate dry, chilled and frozen.',
                      'S8':'Pull-back racer belongs beside miniatures.',
                      'R2':'Transporter kit at the truck demo, no ride-in capacity.',
                      'R1':'Stand model beside fitting, no ride-in capacity.',
                      'L4':'One menu position. Prepare at kitchen, no satellite stock.',
                      'L1':'Opt-in gallery downstream of curtain.'}.get(z,
                       f"Group by {sku[k]['location']} on shared run.")
        elif s=='cast':
            anchor = 'cast/'+cast[k]['parent']
            if p in active:
                action = 'square portrait'
                if k in links:
                    action,anchor = 'linked','stock/'+links[k]
            else: action = cast[k]['status']
        elif role=='hold':
            action = c['state']
        elif role=='alien pass':
            action,anchor = 'redesign only','native/'+s+'/'+k
            reason = 'Keep pose for scale. Replace anatomy before approval. '+detail
        elif role=='replace IP':
            action = 'research only'
            reason = 'Replace rights-sensitive example. '+detail
            if s=='research':
                ref = refs[k]
                reason = ref['role']+' / '+ref['current_bays']+' / '+ref['concept_seed']
        elif s=='atlas':
            action = 'front study' if 'front ' in detail.lower() else 'sighting only'
        elif s=='bay':
            if k=='14':
                z,reason='SD','Construction family joins excavation and the dig.'
            action,location = 'family',z+'/header/'+k
        elif s=='scene':
            action,location = c['state'],z+'/'+sets[k]['kind']+'/'+k
            reason = sets[k]['fit']
            if k=='visit-milktooth': anchor='stock/grins-mab_milktooth'
            if k=='wall-cabinet': anchor='stock/grins-maw_maiden'
            if k=='visit-grins': anchor='stock/grins-mab_milktooth'
            if k=='visit-zoomkin': anchor='stock/zoomkin'
            if k=='visit-pogoform': anchor='stock/pogoform-play-furniture'
        elif s=='sample': action='unfilled'
        elif role=='guest study': action='guest candidate'
        elif s=='image': action='study only' if c['state']=='reference only' else 'concept'
        if c['state']=='redesign hold': anchor='native/'+s+'/'+k
        if z=='A3S': reason = 'Paper houses with miniature interiors. '+detail
        if z=='SWV':
            action,reason = 'move','Move SweepVolt to the staff cleaning dock.'
        if s=='scene' and k in ('wall-kitchen','wall-dollhouse') and action=='keep': action='move'
        if s=='scene' and action in ('move','keep','cameo'):
            reason = {
                'visit-checkout':'All tills draw from one IMP assortment.',
                'wall-cabinet':'Stage and gallery share the six figures in the opt-in room.',
                'wall-botwall':'Pose only. Robot kits belong to G1.',
                'island-fort':'Pose only. Building Sets at SD and Brickworks at S6.',
                'wall-vinyl':'Seven collector windows on the L6 run.',
                'wall-odd':'Share L6 windows. Scares only at L1.',
                'visit-traildeck':'Cycle demo. Send pull-back play to S8 and transporters to R2.',
                'visit-salvage':'Parts demonstration only. Refer to G1 for robots.',
                'set-stage':'Sixth Boat show apron at S9. Keep viewing off routes.',
                'visit-grins':'Claims under the six gallery figures.',
                'island-drums':'Cozy Construct soft building demo at S6.',
            }.get(k,reason)
        if s=='cast' and cast[k]['parent']==k and k not in links: anchor='-'
        vendor = jobs.get(sku[k]['job'],{}) if s=='stock' else {}
        r = dict(source=s,key=k,name=c['name'],catalog_zone=c['zone'],state=c['state'],
                 old_stop=a['stop'],old_rack=a['rack'],neon_zone=neon[p]['new_zone'],
                 neon_fixture=neon[p]['fixture_id'],new_zone=z,role=role,
                 disposition=action,link=anchor,rationale=reason,
                 fixture=location,center_mm='-',deck_mm='-',pitch_mm=0,depth_mm=0,whd_mm='-',
                 job=vendor.get('job_id') or '-',vendor_whd_mm=vendor.get('package_mm') or '-',
                 evidence='-',facings=0,behind=0,reserve=0,capacity_units=0)
        r.update(physical.get(p,{}))
        r['original_file'] = c['file'] or '-'
        r['original_detail'] = detail
        r['refill'] = ('kitchen' if z=='L4' else 'dispatch' if action=='claim'
                       else 'front') if s=='stock' else '-'
        if s=='stock':
            r['pick'] = ('host' if action=='menu' else 'ticket' if action=='claim' else
                         'assist' if r['deck_mm']>=1100 or sku[k]['stop']=='knitrail'
                         or z=='S1' and r['depth_mm']==700 else 'front')
        else: r['pick']='-'
        measured = (r['evidence']=='checkout.tsv' or r['evidence'].startswith('floor/') or
                    r['evidence']=='vendor nominal')
        r['width_vs_240'] = ('over' if float(r['whd_mm'].split('x')[0])>240 else
                              'at' if float(r['whd_mm'].split('x')[0])==240 else 'under') if measured else '-'
        out.append(r)
    reserve(out)
    return out

def reserve(rows):
    # 8 bays × 5 m, 2 decks. Greedy widest-first assignment with 100 mm
    # reserved at each end. No mixed-SKU depth lanes. Store loose rug sideways.
    loads = [100]*16
    lanes = []
    for r in rows:
        r['reserve_slots']='-'
        n=r['reserve']
        if not n: continue
        if r['new_zone']=='L4':
            r['reserve_slots']='L4 kitchen'
            continue
        dims = r['vendor_whd_mm'] if r['evidence']=='claim' else r['whd_mm']
        w,h,d=map(float,dims.split('x'))
        if d>960: w,d=d,w
        assert h<=760 and d<=960
        capacity=int(1000//(d+40))
        while n:
            qty=min(n,capacity)
            lanes.append((w+40,r,qty))
            n-=qty
    for pitch,r,n in sorted(lanes,key=lambda t:-t[0]):
        i=loads.index(min(loads))
        loc=f'OPS{i//2+1}.{i%2+1}@{loads[i]:g}x{n}'
        r['reserve_slots']=loc if r['reserve_slots']=='-' else r['reserve_slots']+' '+loc
        loads[i]+=pitch
    assert max(loads)<=4900
    assert sum(n for _,_,n in lanes)==204
    print('OPS max lane end mm',max(loads))

def verify(rows):
    assert all('' not in r.values() for r in rows)
    assert Counter(r['width_vs_240'] for r in rows if r['source']=='stock')=={
        'over':79,'at':1,'under':65,'-':59}
    assert len({(r['source'],r['key']) for r in rows}) == len(rows)==3629
    assert all(r['facings']+r['behind']+r['reserve']==r['capacity_units'] for r in rows)
    assert all((r['capacity_units']>0)==(r['source']=='stock') for r in rows)
    assert sum(r['capacity_units'] for r in rows)==690
    assert all(r['source'] in ('stock','cast','sample') or r['pitch_mm']==0 for r in rows)
    assert Counter(r['disposition'] for r in rows if r['source']=='stock')=={
        'shelf':168,'menu':25,'claim':11}
    assert sum(r['disposition']=='square portrait' for r in rows)==410
    assert sum(r['disposition']=='redesign hold' for r in rows)==12
    assert sum(r['disposition']=='legacy only' for r in rows)==2
    assert sum(r['disposition']=='retire' for r in rows)==5
    assert sum(r['role']=='replace IP' for r in rows)==445
    assert sum(r['role']=='alien pass' for r in rows)==72
    assert sum(r['old_stop']=='-' for r in rows)==76
    assert sum(r['new_zone'] in ('ARCHIVE','HOLD') for r in rows)==5
    n7 = read(COORD/'review15/n7-fit.tsv')
    sizes = [tuple(map(float,r['provisional_WHD_mm'].split('×'))) for r in n7]
    assert len(sizes)==30 and sum(w<=180 and h<=210 and d<=120 for w,h,d in sizes)==16
    assert {r['N7_brand'] for r,(w,h,d) in zip(n7,sizes) if w>240}=={
        'Veinlight','Solarchew','Icespore','Solweft'}
    # Ten dry trial inserts in free tails, plus uncommitted L6 windows.
    trials = {'S2','S3','G1','S8','L5','L2','A1','A3','A4','A3S'}
    assert len(trials)==10
    summary = []
    for z,(length,depth) in RACKS.items():
        group = [r for r in rows if r['new_zone']==z]
        used = 6050 if z=='S1' else 0
        rectangles = []
        for r in group:
            pitch = r['pitch_mm']
            if not pitch: continue
            x,y = r['center_mm'],r['deck_mm']
            left,right = x-pitch/2,x+pitch/2
            w,h,d = map(float,r['whd_mm'].split('x'))
            if r['facings']==4: h+=220
            assert 0<=left<right<=1000*length and r['depth_mm']<=depth*1000
            if z=='S1' and r['depth_mm']==700:
                if 'frozen' in r['fixture']:
                    assert 4850<=left<right<=6050 and (right<=5350 or left>=5550)
                else:
                    assert 2400<=left<right<=4850
            assert 0<=y<y+h<=1740
            for a,b,c,e,key in rectangles:
                assert right<=a or left>=b or y+h<=c or y>=e,(z,r['key'],key)
            rectangles.append((left,right,y,y+h,r['key']))
            if z!='S1': used = max(used,right+30)
        assert used<=1000*length
        if z in trials: assert used+1500<=1000*length
        counts = Counter(r['source'] for r in group)
        totals = {k:sum(r[k] for r in group) for k in ['facings','behind','reserve','capacity_units']}
        if z=='S1': assert list(totals.values())==[47,20,39,106]
        summary.append(dict(zone=z,run_m=length,depth_m=depth,area_m2=round(length*depth,2),
                            allocated_mm=int(used),tail_mm=round(1000*length-used),
                            trial_from_mm=used if z in trials else '-',
                            stock_ids=counts['stock'],**totals,
                            portraits=sum(r['disposition']=='square portrait' for r in group),
                            linked=sum(r['disposition']=='linked' for r in group),
                            families=counts['bay'],units_per_m=round(totals['capacity_units']/length,2)))
    for k in ('run_m','area_m2','allocated_mm','facings','behind','reserve','capacity_units','portraits','linked','families'):
        print(k,round(sum(r[k] for r in summary),3))
    return summary

if __name__=='__main__':
    schedule = compile_rows()
    summary = verify(schedule)
    write('placement-schedule.tsv',schedule)
    write('fixture-capacity.tsv',summary)

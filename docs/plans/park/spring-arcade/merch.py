"""Rebuild the Round 3 shelf plan from the frozen Round 2 ledger and source tables."""
import csv
import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
PARK = HERE.parent
ROOT = PARK.parents[2]

# Width in metres, followed by the wall, feature island and endcap treatments.
KITS = """
S1 9 2 1 split-cold maker-table sample-tower
S2 3 1.5 1 print-peg ink-tray stamp-bin
S3 5 3 2 rock-ledge slime-vat flask-tower
S4 2 1 1 blister-peg stencil-tray preview-kiosk
S5 7 5 2 tool-peg repair-bench kit-stack
SD 10.5 4 2 strata-ledge dig-tray geode-bin
S6 13 7 2 soft-cubby nest-table plush-bin
S7 8 4 2 tide-ledge hull-tray buoy-tower
S8 6.2 3 2 racer-peg track-table pit-bin
G1 10 6 2 kit-wall builder-bench console-tower
GX 8 4 2 game-wall box-table card-bin
R1 4 2 1 wheel-hooks fitting-bench helmet-stand
R2 6 4 2 haul-wall ramp-table parts-bin
R3 6 4 2 shell-peg skiff-cradle launch-tower
L1 7 2 1 gallery-glass oddity-tray scare-peg
L2 11 3 2 spectrum-peg rhythm-table pod-bin
L3 7 2 1 gear-wall orbit-table pendulum-stand
L4 8 1.7 1 menu-wall service-table order-kiosk
L5 6 6 2 stepped-glass stepped-glass pose-tower
L6 8.4 6 3 lunette-glass edition-glass release-glass
A1 11 9 3 fashion-rail wardrobe scent-peg
A2 8 3 2 puzzle-wall trick-table key-peg
A3 12 8 2 moon-cubby fort-platform pillow-bin
A3S 14 10 2 townhouse-wall miniature-table tile-peg
A4 10 6 3 trail-hooks seed-table pack-stand
"""

def read(path):
    with (PARK / path).open(encoding='utf8', newline='') as f:
        return list(csv.DictReader(f, delimiter='\t'))

def kits():
    result = {}
    for line in KITS.strip().splitlines():
        z, *spec = line.split()
        fixtures = []
        for i, code in enumerate('WIE'):
            depth = [.7 if z=='S1' else .8 if z=='L1' else .6, .9, .6][i]
            # Flow seat: wall runs lengthened as empty growth for density (selling hand-off), no new units.
            growth = {'A1/W':6, 'G1/W':6, 'L6/I':6, 'L5/I':2, 'L2/W':6, 'SD/W':4.5, 'A2/W':3, 'L3/W':3, 'S8/W':1.2}.get(f'{z}/{code}',0)
            fixtures.append(dict(id=f'{z}/{code}', kind=spec[i+3], length=float(spec[i]),
                                 depth=depth, height=[2.1,1.6,1.8][i], growth=growth, faces=[]))
        result[z] = fixtures
    # Art-rendered fixtures: displays that an art module draws, so plan.py emits no `run` solid
    # and fittings.mjs never shelves them. They carry inventory faces (key and facing count only).
    for fid,kind,length,depth,height,art in ART_FIXTURES:
        z = fid.split('/')[0]
        result.setdefault(z, []).append(dict(id=fid, kind=kind, length=length, depth=depth,
                                             height=height, growth=0, faces=[], art=art))
    return result

# id, kind, length, depth, height (m, envelope only) and the module that draws it. Zone PR has no room in
# plan.py: Pantry Row stands on the Loop (level 1, x -26.2..-17.7, z 12.4..19.0), north of the Sky Canteen.
ART_FIXTURES = [
    ('PR/W', 'art-rendered Pantry Row', 8.5, 6.6, 2.1,
     'art-products.mjs, art-snacks.mjs: level 1, x -26.2..-17.7, z 12.4..19.0 (coolers, snack gondolas, jam, Valve Mist, Spark Twist)'),
    ('A1/J', 'art-rendered jewelry counter', 4.5, .9, 1.6,
     'art-jewelry2.mjs, art-jewelry.mjs, art-sound.mjs: Opal Atelier east wall, level 2, x 39.1..40.0, z 28.9..33.4'),
    ('S3/G', 'art-rendered goo display', 3.0, 1.0, 1.0,
     'art-goo.mjs: Asphalt Jelly case in the pocket between S3/I and S3/E, x -29.9, z 27..32'),
    ('A4/S', 'art-rendered SipZip tower', 1.0, 1.0, 2.6,
     'art-products.mjs sipzip(): beside the Canyon Daypack, High Orchard trail wall, level 2, x 34.8, z 35.85'),
]

def save(data):
    (HERE/'stock.json').write_text(json.dumps(data, indent=1)+'\n', encoding='utf8')

# Only an existing inventory key can move. Keep identifying keys and parent links.
MOVES = {
    'S4': ('Stencil takeaway at the preview kiosk. Figure editions remain upstairs.', 'tide-stencil'),
    'SD': ('Extract and sort four specimens at Fossil Dig.',
           'geode-gazestone geode-quakebelly geode-corona geode-sulkstone'),
    'G1': ('Paint and fold-out booth at the kit bench.',
           'precision-finish-craft-paints coat-field-folding-room'),
    'GX': ('From table demonstration to take-home game.',
           'vibrance-balance-tree tulip-turbo-seed-race sector-13-puzzle-vault finders-and-keepers'),
    'L2': ('Keep all four pocketjam instruments together.', 'taffy-pod'),
    'L3': ('Working mechanisms beside the marble clock.', 'yard-solutions-turning-tree drop-wall'),
    'L5': ('Pilot pair and character packs beside the still poses.',
           'wingman-pilot-duo pond-dewdrop_minnow pond-drip_harpist'),
    'L6': ('Existing collectible releases by the seven study windows.',
           'pond-drowned_bather_3d calyx-dawn calyx-tide calyx-dusk'),
    'A3S': ('Make the small rooms and their interiors here.',
            'rooms-on-a-reel abes-habitat-tiles kiln-and-line-light-tiles'),
}
GROW = {'A1/W':'fashion', 'G1/W':'mecha', 'L5/I':'figures', 'L6/I':'collector'}
NUMS = 'facings behind reserve capacity_units'.split()
POST = {'04':'10','05':'16','14':'17','15':'18'}
POST.update({v:k for k,v in POST.items()})

# Room names changed after the Round 2 catalogue was frozen (applied/rooms.md).
# IDs, keys and fixture paths stay the same. Only display names and the current
# rationale text are renamed. The frozen round2_* columns keep the old words.
RENAMES = {'Vinyl Vault': 'Figure Vault', 'Vinyl Keys': 'Figure Nook'}

def dimensions(s):
    return tuple(map(float, s.split('x')))

def fmt(dims):
    return 'x'.join(f'{v:g}' for v in dims)

def compile_plan():
    rows = read('astra-floorplan/placement-schedule.tsv')
    index = {(r['source'],r['key']):r for r in rows}
    assert len(index)==len(rows)==3629
    original = read('revision/catalog.tsv')
    assert set(index)=={(r['source'],r['key']) for r in original}
    for source in original:
        prev = index[source['source'],source['key']]
        assert (source['name'],source['state'],source['zone'],source['file'])==(
            prev['name'],prev['state'],prev['catalog_zone'],prev['original_file'])
    inv = {r['id']:r for r in read(ROOT/'coordination/vendor/stock/inventory.tsv')}
    goods = {r['product_id']:r for r in read('products.tsv')}
    post = {r['slot']:r for r in read('checkout.tsv') if r['slot'].isdigit()}
    refs = {r['family']:r for r in read('research.tsv') if r['view']=='index'}
    assert len(refs)==237 and len(inv)==204 and inv.keys()==goods.keys()
    assert sum(int(v['capacity'])*int(v['price']) for v in inv.values())==10171
    records = [r for r in rows if r['source']=='stock']
    assert {r['key'] for r in records}==inv.keys()
    data = kits()
    runs = {f['id']:f for group in data.values() for f in group}
    occupied = {fid:[] for fid in runs}

    for r in rows:
        for field in NUMS:
            r[field] = int(r[field])
        for field in ('new_zone','fixture','center_mm','deck_mm','whd_mm','rationale'):
            r['round2_'+field] = r[field]
        r.update(approved_art='-', billboard_fixture='-', linked_key='-', art_status='-',
                 research_zone='-', route_note='-', post_slot='-', online='-', reserve_slots='-')
        if r['source']=='scene' and r['key']=='wall-vinyl':
            r['rationale']='Seven L6 lunettes behind the release case.'
        if r['source']=='stock':
            k = r['key']
            assert inv[k]['name']==goods[k]['product']==r['name']
            assert int(inv[k]['capacity'])==int(goods[k]['current_units'])==r['capacity_units']
            for z,(reason,keys) in MOVES.items():
                if k in keys.split():
                    r.update(new_zone=z,rationale=reason)
            if 'shared run' in r['rationale']:
                r['rationale']='Assort with '+inv[k]['location']+'.'
            if r['new_zone']=='S1':
                r['rationale']='One shared assortment. Dry briefs on lower deck ends.'
        if r['source']=='bay':
            r['fixture']=r['new_zone']+'/W/header/'+r['key']

    # Bring the work orders and demonstrations along with their sale points.
    for r in records:
        job = index.get(('vendor',r['job']))
        if job:
            job.update(new_zone=r['new_zone'], linked_key=r['key'], link='stock/'+r['key'],
                       rationale='Package work order follows the sale point.')
    for key,zone,note in [
            ('visit-pondpals','S7','Dock cameo. Still cases sell at L5 and L6.'),
            ('visit-cradle','A1','Calyx prisms sit in the Opal Atelier jewelry section with the Orbit wands.'),
            ('visit-deepglow','SD','Geode opening on the dig tray.'),
            ('visit-reelroom','A3S','Reel bin beside the small interiors.'),
            ('visit-seedgames','GX','Two garden games on the shared table.'),
            ('visit-coatroom','G1','Working finish bench beside kits in 13.'),
            ('wall-geode','S5','Cutaway pointing to the SD crack bench.'),
            ('visit-updraft','A4','Trail gear here. Pilot figures at L5.')]:
        r = index['scene',key]
        if zone!=r['new_zone']:
            r.update(disposition='move',fixture=zone+'/'+r['fixture'].split('/',1)[1])
        r.update(new_zone=zone,rationale=note)
    index['bay','13'].update(new_zone='G1',fixture='G1/W/header/13',
                             rationale='Kit assembly beside Robots 05.')
    for r in rows:
        if r['source']=='cast' and r['disposition']=='square portrait':
            if r['rationale'] in ('target 13','target 14'):
                r['new_zone']='G1' if r['rationale']=='target 13' else 'SD'
                r['rationale']+=' with its family header.'

    for r in rows:
        if (r['source']=='atlas' and r['role']=='reference' and r['state']=='sighting · fictional'
                and r['new_zone']=='A1' and r['key'][:3] in ('010','024','093')):
            r.update(new_zone='A3S',rationale='Miniature shop and dollhouse studies join Little Homes.')

    def fits(fid, x, y, pitch, h, d):
        f = runs[fid]
        left,right = x-pitch/2, x+pitch/2
        return (0<=left<right<=1000*(f['length']-f['growth']) and
                0<=y<y+h<=1000*f['height'] and d<=1000*f['depth'] and
                all(right<=a or left>=b or y+h<=lo or y>=hi
                    for a,b,lo,hi in occupied[fid]))

    def place(fid, key, x, y, pitch, dims, n=0, r=None, tiers=1):
        w,h,d = dims
        cols = max(1,n//tiers)
        span = cols*w+max(0,cols-1)*(8 if tiers>1 else 30)
        height = h if tiers==1 else 220+h
        assert span<=pitch and fits(fid,x,y,pitch,height,d), (key,fid,x,y,pitch,dims,n)
        occupied[fid].append((x-pitch/2,x+pitch/2,y,y+height))
        runs[fid]['faces'].append(dict(key=key,x=x/1000,y=y/1000,w=span/1000,
                                       h=height/1000,d=d/1000,n=n,cols=cols,rows=tiers))
        if r is not None:
            r.update(fixture=fid,center_mm=x,deck_mm=y,pitch_mm=pitch,whd_mm=fmt(dims),
                     depth_mm=int(runs[fid]['depth']*1000))

    # Empty growth slots have no key or units in the schedule. The model uses
    # removable blanks to show the scale and exact count on both decks.
    for fid,category in GROW.items():
        f = runs[fid]
        for i in range(int(f['growth']*1000//400)):
            for j,y in enumerate([350,950]):
                x = 1000*(f['length']-f['growth'])+200+400*i
                f['faces'].append(dict(key=f'brief/{category}/{i+1}-{j+1}', x=x/1000,
                    y=y/1000,w=.36,h=.5,d=.24,n=0,cols=1,rows=1))

    for r in rows:
        if r['new_zone']!='S1' or r['source'] not in ('stock','sample'):
            continue
        slot = r['fixture'].split('/')[-1]
        x, y, p, depth = (float(r[c]) for c in ('center_mm','deck_mm','pitch_mm','depth_mm'))
        dims = dimensions(r['whd_mm'])
        if slot in post:
            slot = POST.get(slot,slot)
            cell = post[slot]
            x = (1200 if cell['fixture'][0]=='A' else 2400) - float(cell['center_mm'])
            y,p = (1200 if 'upper' in cell['fixture'] else 840),int(cell['pitch_mm'])
            assert dims[0]+4<=p and dims[1]<(410 if y==1200 else 330)
            assert (y==840 or r['source']=='stock')
        r['post_slot'] = slot
        place('S1/W',r['source']+'/'+r['key'],x,y,p,dims,r['facings'],r,
              2 if r['facings']==4 else 1)
        r['depth_mm']=int(depth)
        r['pick']='assist' if y>=1100 or depth==700 else 'front'

    # Stage samples are non-selling volume. Cabinet 13 retains the original
    # paired left-to-right order, with Tessel on the top return beside Mab.
    for r in rows:
        if r['new_zone']=='L1' and (r['disposition']=='claim' or r['disposition']=='square portrait'):
            place('L1/W',r['source']+'/'+r['key'],float(r['center_mm']),float(r['deck_mm']),
                  float(r['pitch_mm']),dimensions(r['whd_mm']),r=r)
    # Use full vendor boxes for the two old paper claim cards. The rug is laid
    # across the platform. A low Pogoform sample occupies its entire 900 depth.
    for k,x,dims in [('pogoform-play-furniture',960,(1800,600,900)),
                     ('root-rising-grove',2660,(1400,500,500))]:
        r = index['stock',k]
        place('A3/I','stock/'+k,x,100,dims[0]+40,dims,r=r)
        r['evidence']='platform sample'

    def find(z, options, decks, pitch, dims):
        for y in decks:
            for code in options:
                fid = z+'/'+code
                starts = {30} | {right for _,right,_,_ in occupied[fid]}
                for left in sorted(starts):
                    x = left + pitch/2
                    if fits(fid,x,y,pitch,*dims[1:]):
                        return fid,x,y
        raise ValueError((z,options,pitch,dims))

    cursor = Counter()
    for r in records:
        k,z = r['key'],r['new_zone']
        if z=='S1' or r['fixture'] in runs:
            continue
        dims = dimensions(r['whd_mm'])
        if r['disposition']=='menu':
            dims = (260,330,20)
            r['evidence']='menu card'
        elif r['vendor_whd_mm']!='-' and r['vendor_whd_mm']!=r['whd_mm']:
            dims = tuple(map(max,dims,dimensions(r['vendor_whd_mm'])))
            r['evidence']='max floor and vendor'
        w,h,d = dims
        shelf = r['disposition']=='shelf'
        n = min(3,max(1,r['capacity_units']-1)) if shelf else 0
        if h>800:
            n=1
        order = ['WIE','IEW','EWI'][cursor[z]%3]
        cursor[z]+=1
        if z=='A1':
            order = 'I' if h>800 else 'EW' if inv[k]['stop'] in ('scentbar','atomizers') else 'WE'
        if z=='L6': order='E'
        if z=='G1': order='I' if inv[k]['stop']=='coatroom' else 'EW'
        if z=='L1': order='IE'
        if z=='L4': order='W' if cursor[z]<=19 else 'I' if cursor[z]<=23 else 'E'
        if z=='R3': order='I' if not shelf else 'W'
        if z=='L5': order='E' if 'pilot' in k else 'WI'
        decks = [1000,400,1600] if h<=540 else [350]
        if z=='L5': decks = [1200,600]
        if z=='L6': decks = [1200,600]
        if z=='L4': decks = [900]
        pitch = max(1,n)*(w+40)
        fid,x,y = find(z,order,decks,pitch,dims)
        place(fid,'stock/'+k,x,y,pitch,dims,n,r)
        if shelf:
            left = r['capacity_units']-n
            behind = min(max(0,left-1), n*int((r['depth_mm']-60-d)//(d+30)))
            assert behind>=0
            r.update(facings=n,behind=behind,reserve=left-behind,
                     pick='assist' if y>=1100 or h>800 or z in ('L5','L6') else 'front')

    # Seven separate windows. Four columns x three stepped tiers per
    # lunette, with 110 mm between cards across the mullions.
    slot = 0
    def lunette(key,r=None):
        nonlocal slot
        local,window = divmod(slot,7)
        level,col = divmod(local,4)
        x = 1200*window+225+250*col
        y = [1000,1350,1700][level]
        place('L6/W',key,x,y,250,(230,230,10),r=r)
        slot+=1
        return f'L6/W/{window+1}@{x},{y}'

    for r in rows:
        if r['disposition']=='linked':
            target = index[tuple(r['link'].split('/'))]
            for field in ('new_zone','fixture','center_mm','deck_mm','depth_mm'):
                r[field]=target[field]
            r['linked_key']=target['key']
        if r['disposition']!='square portrait' or r['new_zone']=='L1':
            continue
        z = r['new_zone']
        if z=='L6':
            continue
        dims = (230,230,10)
        fid,x,y = find(z,'IEW',[1300,1600,700,400,1000,100],250,dims)
        place(fid,'cast/'+r['key'],x,y,250,dims,r=r)
    masters = {}
    for r in rows:
        if r['source']!='research':
            continue
        ref = refs[r['key']]
        art = ref['approved_art']
        r.update(approved_art=art,research_zone=ref['zone'])
        if ref['handling']=='reuse':
            target = index['stock',art]
            for field in ('new_zone','fixture','center_mm','deck_mm','depth_mm'):
                r[field]=target[field]
            r.update(art_status='reuse stock front',link='stock/'+art,linked_key=art,
                     billboard_fixture=target['fixture'],route_note='Share the existing product front.')
        elif ref['handling']=='study':
            cells = []
            for master in art.split('|'):
                path = ROOT/master
                assert path.is_file() and path.parent==ROOT/'art-source/studies/sofubi'
                if master not in masters:
                    masters[master]=lunette('study/'+path.stem)
                cells.append(masters[master])
            r.update(art_status='study only',link=art,new_zone='L6',fixture='L6/W',
                     linked_key='|'.join(Path(a).stem for a in art.split('|')),
                     billboard_fixture='|'.join(cells),
                     route_note='One collector master per path. G1 keeps kit assembly.')
        else:
            assert art=='-'
            z = r['new_zone']
            note = {
                'GX':'Tabletop reference follows the playable games.',
                'G1':'Electronic play or construction at the kit and console shop.',
                'R2':'Wheeled and tracked studies follow the crawler test.',
                'SD':'Construction moves beside the dig.',
                'A3S':'Small interiors belong in the miniature street.'
            }.get(z,'Keep Round 2 department by family and target bay '+ref['target_bay']+'.')
            r.update(art_status='hold for original art',link='HOLD/'+r['key'],route_note=note)
            if r['key']=='R05-08':
                fid,x,y=find('A1','W',[1000,400],400,(360,500,240))
                place(fid,'blank/dome',x,y,400,(360,500,240),r=r)
                r['billboard_fixture']=fid
                r['route_note']='Empty dome study at 06. Original adult alien couturier pending.'
        r['route_note']=ref['zone']+' to '+r['new_zone']+'. '+r['route_note']
    assert len(masters)==29
    for r in rows:
        if r['disposition']=='square portrait' and r['new_zone']=='L6':
            lunette('cast/'+r['key'],r)

    # An original front study can size a neutral block, never a purchasable
    # second copy. Other visual references, including all IP, stay offline.
    for r in rows:
        if r['disposition']!='front study':
            continue
        z = r['new_zone']
        dims = (300,300,100)
        fid,x,y = find(z,'WIE',[1000,400,1600,50],340,dims)
        place(fid,'atlas/'+r['key'],x,y,340,dims,r=r)
        r['art_status']='blank study box'
        r['billboard_fixture']=fid
    # Reversible silhouettes in fiction-only study slots. Fit a single
    # carton to each free interval before introducing any second tier.
    for r in rows:
        if (r['source']!='atlas' or r['state']!='sighting · fictional' or
                r['role']!='reference' or r['fixture']!='off floor'):
            continue
        z = r['new_zone']
        if z not in data or z=='L6':
            continue
        dims = (360,460,220)
        try:
            fid,x,y = find(z,'WIE',[1000,400],400,dims)
        except ValueError:
            continue
        place(fid,'atlas/'+r['key'],x,y,400,dims,r=r)
        r.update(art_status='blank envelope only',billboard_fixture=fid)
    # Assign reversible demonstration props only where the kit would otherwise
    # be empty. None carries a product identity, count, price or research photo.
    for fid,f in runs.items():
        if not f['faces'] and not f.get('art'):
            for i in range(int(f['length']/.45)):
                place(fid,f'demo/{fid}/{i}',240+450*i,750,420,(380,280,240))

    for r in rows:
        if r['source']=='stock' and r['width_vs_240']!='-':
            width = dimensions(r['whd_mm'])[0]
            r['width_vs_240']='over' if width>240 else 'at' if width==240 else 'under'
    rename_rooms(rows)
    apply_decisions(rows)
    relocate(rows,runs)
    reserve(records)
    verify(rows,runs)
    return rows,data

def rename_rooms(rows):
    for r in rows:
        for field in ('name','rationale'):
            for old,new in RENAMES.items():
                r[field] = r[field].replace(old,new)

def decisions():
    """Rows of art-room-decisions.tsv, without its leading # comment lines."""
    with (HERE/'art-room-decisions.tsv').open(encoding='utf8',newline='') as f:
        lines = [l for l in f if not l.startswith('#')]
    return list(csv.DictReader(lines,delimiter='\t'))

def apply_decisions(rows):
    """Art Room verdicts (retire, art status, Pantry Row, burger, SipZip tags).

    Data lives in art-room-decisions.tsv. Provenance is in
    coordination/art-room/applied/ledger.tsv and applied/schedule.md. Only
    disposition, art_status and a rationale note are touched; zone, fixture and
    geometry columns never change here, so plan.py and stock.json are unaffected.
    """
    index = {(r['source'],r['key']):r for r in rows}
    seen = set()
    for d in decisions():
        k = d['source'],d['key']
        assert k in index and k not in seen, k
        seen.add(k)
        r = index[k]
        assert r['name']==d['name'] and r['disposition']==d['expect_disposition'], k
        r['disposition'] = d['disposition']
        r['art_status'] = d['art_status']
        if d['rationale_note']:
            r['rationale'] += ' '+d['rationale_note']

# Stock rows whose display an art module already draws. Pantry Row and SipZip are found by their
# art_status text in art-room-decisions.tsv; the rest are named here.
ART_MOVES = {
    'calyx-dawn': 'A1/J', 'calyx-tide': 'A1/J', 'calyx-dusk': 'A1/J',   # Calyx Crystal Cradle (Products #38-41 area, art-jewelry2.mjs)
    'glass-grove-grove': 'A1/J',                                        # Glass Grove light tree (Products #111)
    'plume-shard': 'A1/J',                                              # Plume Shard spinner (Products #38): Steven wants it with the Calyx and the wands
    'asphalt-jelly': 'S3/G',                                            # Asphalt Jelly case (Products #155)
}
ART_SCHEDULE_NOTE = {
    'PR/W': 'Pantry Row (art-rendered, art-products.mjs and art-snacks.mjs)',
    'A1/J': 'Opal Atelier jewelry counter (art-rendered, art-jewelry2.mjs)',
    'S3/G': 'Goo area Asphalt Jelly case (art-rendered, art-goo.mjs)',
    'A4/S': 'High Orchard SipZip tower (art-rendered, art-products.mjs)',
}

def relocate(rows,runs):
    """Apply the plan seat's geometry decisions after placement and the Art Room tags.

    Placement above stays untouched, so every other face keeps its exact position.
    - Retired stock rows (disposition retire) lose their face. The row and its capacity_units stay,
      with facings, behind and reserve all 0 and fixture 'off floor'.
    - Pantry Row rows, the three SipZip bottles and the ART_MOVES rows move to an art-rendered
      fixture. The old face is dropped and a face holding only the key and facing count is added.
    - Menu cards that became Pantry Row products (disposition shelf, facings 0) get one facing.
    """
    index = {(r['source'],r['key']):r for r in rows}
    records = [r for r in rows if r['source']=='stock']

    def drop(r):
        old = r['fixture']
        if old in runs:
            runs[old]['faces'] = [p for p in runs[old]['faces'] if p['key']!='stock/'+r['key']]
        return old

    for r in records:
        if r['disposition']=='retire':
            drop(r)
            r.update(fixture='off floor',center_mm='-',deck_mm='-',pitch_mm='-',depth_mm='-',
                     facings=0,behind=0,reserve=0,pick='-')

    moves = {}
    for r in records:
        if r['disposition']=='retire':
            continue
        if r['key'] in ART_MOVES:
            moves[r['key']] = ART_MOVES[r['key']]
        elif 'SipZip water bottle' in r['art_status']:
            moves[r['key']] = 'A4/S'
        elif 'Pantry Row' in r['art_status']:
            moves[r['key']] = 'PR/W'
    assert Counter(moves.values())=={'PR/W':48,'A1/J':5,'S3/G':1,'A4/S':3}, Counter(moves.values())

    for r in records:
        fid = moves.get(r['key'])
        if not fid:
            continue
        k = r['key']
        old = drop(r)
        zone = fid.split('/')[0]
        if r['disposition']=='shelf' and r['facings']==0 and r['reserve']>0:
            # A menu card turned packaged product: one facing, the rest in reserve.
            r.update(facings=1,reserve=r['reserve']-1,pick='front')
        r.update(new_zone=zone,fixture=fid,center_mm='-',deck_mm='-',pitch_mm='-',depth_mm='-')
        r['rationale'] += ' [Plan: '+ART_SCHEDULE_NOTE[fid]+'.]'
        if fid=='A4/S':
            r['rationale'] += ' [Second SipZip tower: Pantry Row east end, art-products.mjs.]'
        runs[fid]['faces'].append(dict(key='stock/'+k,n=r['facings'],art=True))
        # Work orders, reuse fronts and linked rows follow their stock row.
        for o in rows:
            if o is r or o['link']!='stock/'+k:
                continue
            o['new_zone'] = zone
            for field in ('fixture','billboard_fixture'):
                if o[field]==old:
                    o[field] = fid
            if o['fixture']==fid:
                o.update(center_mm='-',deck_mm='-',depth_mm='-')

def reserve(records):
    # Ten 5 m bays, three tiers per bay. Store one ID deep in each lane.
    # First nine bays carry the baseline. Leave the tenth clear for intake.
    loads = [100]*27
    lanes = []
    for r in records:
        n = r['reserve']
        r['online']='OPS' if n else 'closed'
        if r['new_zone']=='L4':
            r.update(reserve_slots='L4 kitchen',online='host')
            continue
        if not n:
            continue
        w,h,d = dimensions(r['whd_mm'])
        if h>760:
            # Hanging garments fold once for transport.
            assert h<=1100 and d<=150
            h,d = h/2,2*d
        assert h<=760 and d<=960
        while n:
            qty=min(n,int(1000//(d+40)))
            lanes.append((w+40,r,qty))
            n-=qty
    for pitch,r,n in sorted(lanes,key=lambda t:-t[0]):
        # Team-handled samples and their stock use only the bottom tier.
        eligible = range(0,len(loads),3 if r['disposition']=='claim' else 1)
        i=min(eligible,key=loads.__getitem__)
        loc=f'OPS{i//3+1}.{i%3+1}@{loads[i]:g}x{n}'
        r['reserve_slots']=loc if r['reserve_slots']=='-' else r['reserve_slots']+' '+loc
        loads[i]+=pitch
    assert max(loads)<=4900,loads
    print('OPS max lane end mm',max(loads),'units',sum(n for _,_,n in lanes))

def verify(rows,runs):
    records=[r for r in rows if r['source']=='stock']
    # Retired stock keeps its capacity_units (the 204 IDs / 690 units) with nothing placed.
    live = [r for r in records if r['disposition']!='retire']
    assert all(r['facings']+r['behind']+r['reserve']==(0 if r['disposition']=='retire' else r['capacity_units']) for r in rows)
    assert all((r['capacity_units']>0)==(r['source']=='stock') for r in rows)
    assert sum(r['capacity_units'] for r in records)==690
    assert {r['new_zone'] for r in records}=={f.split('/')[0] for f in runs}
    assert all(r['fixture'] in runs for r in live)
    assert all(r['fixture']=='off floor' for r in records if r['disposition']=='retire')
    assert Counter(r['disposition'] for r in records)=={'claim':11,'shelf':165,'menu':14,'retire':14}
    assert sum(r['disposition']=='square portrait' for r in rows)==410
    assert sum(r['disposition']=='linked' for r in rows)==13
    assert Counter(r['art_status'] for r in rows if r['source']=='research')=={
        'reuse stock front':8,'study only':24,'hold for original art':205}
    assert {r['post_slot'] for r in rows if r['source']=='sample'}=={'10','16','17','18','19','20'}
    faces=[p for f in runs.values() for p in f['faces']]
    assert len({p['key'] for p in faces})==len(faces)
    assert sum(p['key'].startswith('brief/') for p in faces)==100
    assert {p['key'][6:] for p in faces if p['key'].startswith('stock/')}=={r['key'] for r in live}
    assert all(r['fixture'].startswith(r['new_zone']+'/') for r in rows if r['fixture']!='off floor')
    assert all(r['route_note']!='-' for r in rows if r['source']=='research')
    assert all(r['billboard_fixture']!='-' for r in rows if r['approved_art']!='-')
    assert all(r['facings']==0 for r in rows if r['source']!='stock')
    assert sum(p['n'] for p in faces)==sum(r['facings'] for r in records)
    # Independently check emitted geometry including blank growth boards.
    for f in runs.values():
        if f.get('art'):
            continue
        rectangles=[]
        for p in f['faces']:
            a,b = p['x']-p['w']/2,p['x']+p['w']/2
            c,e = p['y'],p['y']+p['h']
            assert 0<=a<b<=f['length'] and 0<=c<e<=f['height'] and p['d']<=f['depth']
            assert all(b<=lo or a>=hi or e<=base or c>=top for lo,hi,base,top in rectangles)
            rectangles.append((a,b,c,e))
    assert len({p['x']//1.2 for p in runs['L6/W']['faces']})==7
    post = {r['product_id']:r for r in read('checkout.tsv') if r['product_id']}
    for r in live:
        d = dimensions(r['whd_mm'])[2]
        shelved = not runs[r['fixture']].get('art')
        if r['key'] in post:
            cell=post[r['key']]
            if shelved:
                assert d+r['behind']*int(cell['depth_step_mm'] or 0)+60<=r['depth_mm']
            assert tuple(r[c] for c in NUMS)==tuple(int(cell[c+'_units']) for c in
                                                      ('visible','behind','reserve','current'))
        elif r['facings'] and shelved:
            lanes = (r['behind']+r['facings']-1)//r['facings']
            assert d+lanes*(d+30)+60<=r['depth_mm']
            assert r['reserve']>=1 or r['capacity_units']==1
    print('Units', {k:sum(r[k] for r in records) for k in NUMS},
          'Visible blocks',Counter(r['facings'] for r in records))
    print('Runs',len(runs),'metres',sum(f['length'] for f in runs.values()),
          'area',round(sum(f['length']*f['depth'] for f in runs.values()),3))
    print('Faces',Counter(p['key'].split('/')[0] for p in faces),
          'Online',Counter(r['online'] for r in records))

if __name__=='__main__':
    schedule,fixtures=compile_plan()
    save(fixtures)
    with (HERE/'placement-schedule.tsv').open('w',encoding='utf8',newline='') as out:
        writer=csv.DictWriter(out,fieldnames=list(schedule[0]),delimiter='\t',lineterminator='\n')
        writer.writeheader()
        writer.writerows(schedule)

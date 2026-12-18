"""Read-only vendor study. Rebuild the alternative dielines and placements.json.
Usage: python3 crown_fit.py <cabinet-cleanup root> <hydrated loop.glb> <output>
"""
from pathlib import Path
import argparse, hashlib, importlib.util, json, math, re, struct, sys
import numpy as np
sys.dont_write_bytecode=True
args=argparse.ArgumentParser(description=__doc__)
args.add_argument('checkout',type=Path)
args.add_argument('loop',type=Path)
args.add_argument('out',type=Path)
arg=args.parse_args()
lab=arg.checkout.resolve()/'art-source/shelf-atlas/display-lab'
vendor=lab/'studies/claude/vendor-production'
V=vendor/'derivatives/flats/fits/split-grins/v2'
PL=vendor/'derivatives/flats/split-grins'
OUT=arg.out.resolve()
if arg.checkout.resolve() in (OUT,*OUT.parents):raise ValueError('Choose a separate output directory.')
DIES=OUT/'Dielines'
DIES.mkdir(parents=True,exist_ok=True)
def load(p):return json.loads(p.read_bytes())
def emit(p,o):p.write_text(json.dumps(o,indent=2,ensure_ascii=False)+'\n')
spec=importlib.util.spec_from_file_location('dieline',vendor/'tools/dieline.py')
DL=importlib.util.module_from_spec(spec);spec.loader.exec_module(DL)
figs=load(V/'fit.json')['figures']
W=658.67
def proj(p,Z,E,dist=1400,shelf=959,H=735):
    # Project a point of the front silhouette back onto the printed card.
    eye=E-shelf;k=(dist+Z)/dist
    return (p-[W/2,H-eye])*k+[W/2,H-eye]

def polygon(box):
    x,y,w,h=box
    return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]

def clip(points,box):
    x,y,w,h=box
    for a,b,d in [(1,0,-x),(-1,0,x+w),(0,1,-y),(0,-1,y+h)]:
        out=[]
        for i,(u,v) in enumerate(points):
            p,q=points[i-1];r=p*a+q*b+d;s=u*a+v*b+d
            if r*s<0: out.append((p+(u-p)*r/(r-s),q+(v-q)*r/(r-s)))
            if s>=0:out.append((u,v))
        points=out
    return points

def gap(points,box):
    rect=polygon(box)
    if abs(DL.area(clip(points,box)))>1e-8:return 0
    return round(min(min(DL.poly_dist(p,points) for p in rect),min(DL.poly_dist(p,rect) for p in points)),3)

def cover(points,box):
    return round(100*abs(DL.area(clip(points,box)))/(box[2]*box[3]),3)

def envelope(slug,eye=950,legacy=False):
    """Project the entire clear prism and its 10 mm flat flange onto the card."""
    info=load(V/slug/'blister-dieline.json')
    points=info['windows'][0]['points'];D=info['params']['bubble_depth']
    dist=1400-D if legacy else 1400
    face=proj(np.array(points),D,eye,dist)
    flange=proj(np.array(DL.round_offset(points,10)),.4,eye,dist)
    return DL.convex_hull(list(face)+list(flange)+points)

def dress(slug,box,rot=0,newdie=None,label=None):
    """Keep existing print layers. Embed the referenced vector art locally."""
    key='carton' if newdie else 'blister'
    path=V/slug/(key+'-dressed.svg')
    src=path.read_text()
    layer=r'(<g [^>]*id="layer-art"[^>]*>)(.*?)(</g>\s*<g [^>]*id="layer-safe")'
    art=re.search(layer,src,re.S).group(2)
    x,y,w,h=box
    if newdie:
        src=newdie.to_svg()
        p=newdie.get('front')
        x+=p['x'];y+=p['y']
    turn=''
    if rot:
        cx=x+w/2;cy=y+h/2
        x,y,w,h=cx-h/2,cy-w/2,h,w
        turn=f' transform="rotate({rot} {cx:.3f} {cy:.3f})"'
    def link(m):
        import base64
        filename=(path.parent/m[1]).resolve()
        assert lab in filename.parents and filename.suffix=='.svg'
        url='data:image/svg+xml;base64,'+base64.b64encode(filename.read_bytes()).decode('ascii')
        if filename.name!='split-grins.svg':
            return m[0].replace(m[1],url)
        return (f'<image href="{url}" x="{x:.3f}" y="{y:.3f}" width="{w:.3f}" '
                f'height="{h:.3f}" preserveAspectRatio="xMidYMid meet"{turn}/>')
    art=re.sub(r'<image href="([^"]+)"[^>]*?/>',link,art)
    svg=re.sub(layer,lambda m:m[1]+art+m[3],src,1,flags=re.S)
    assert 'data:image/svg+xml;base64,' in svg
    svg=svg.replace('<title>','<title>Fit proposal · ',1)
    (DIES/((label or slug)+'-'+key+'.svg')).write_text(svg)

def blister(slug,name,new,rot=0,label=None):
    p=load(PL/(slug+'-blister-placement-v3.json'))
    die=load(V/slug/'blister-dieline.json')
    old=p['items'][0]['box']
    f=figs[name]
    stats={}
    for tag,legacy in [('front_1400',False),('card_1400',True)]:
        stats[tag]={}
        for e in [950,1620]:
            poly=envelope(slug,e,legacy)
            stats[tag][str(e)]=dict(before_pct=cover(poly,old),after_pct=cover(poly,new),
                                    after_gap_mm=gap(poly,new))
    dress(slug,new,rot,label=label)
    return dict(figure=f['model'],old_logo_box=old,logo_box=new,rotation_deg=rot,
                card=[W,735],depth=die['params']['bubble_depth'],base=f['base'],
                hang_slot_bbox=die['hang'][0]['bbox'],
                source_cart_probe=f['blister']['occlusion']['front_cart_950']['logo'],
                predicted=stats)

def devoura():
    """Use the original normalized mesh, packed color and measured shelf size."""
    raw=arg.loop.read_bytes()
    digest=hashlib.sha256(raw).hexdigest()
    assert digest=='fafb61fc1be64ac5daa557b33c89962692731e831cfe1fc66cb5a9e45b87369c'
    n=struct.unpack_from('<I',raw,12)[0];doc=json.loads(raw[20:20+n])
    node=next(o for o in doc['nodes'] if o['name']=='maw_maiden')
    attrs=doc['meshes'][node['mesh']]['primitives'][0]['attributes']
    def data(attr,dtype):
        a=doc['accessors'][attrs[attr]];v=doc['bufferViews'][a['bufferView']]
        return np.frombuffer(raw,dtype,offset=28+n+v.get('byteOffset',0)+a.get('byteOffset',0),
                    count=v['byteLength']//np.dtype(dtype).itemsize).reshape(a['count'],-1)[:,:3]
    local=data('POSITION','<i2')*(407/32767)
    col=data('COLOR_0','u1')
    # The two gold swatches occur only on the pair of irises in this head band.
    iris=((col==[231,141,20]).all(1)|(col==[175,82,8]).all(1))&(local[:,1]+158>465)
    assert iris.sum()==92
    def measure(a,cut):
        c,s=math.cos(a),math.sin(a)
        p=local@np.array([[c,0,-s],[0,1,0],[s,0,c]])
        p[:,1]+=158
        p[:,2]-=212.5+(p[:,2].min()+p[:,2].max())*.5
        xmin,ymin,zmin=p.min(0);xmax,ymax,zmax=p.max(0)
        eyes={}
        for eye in (950,1620):
            e=eye-179
            die=667-e-(p[iris,1]-e)*1400/(1400-p[iris,2])
            eyes[str(eye)]=dict(eye_top_mm=round(float(die.min()),2),eye_bottom_mm=round(float(die.max()),2),
                               eye_top_below_cut_mm=round(float(die.min()-cut),2))
        return dict(yaw_rad=a,window=[114.335,cut,430,544-cut],
                    clearances_mm=dict(zip(['left','right','top','bottom','front','back'],
                                         [round(float(x),2) for x in [215+xmin,215-xmax,667-cut-ymax,ymin-123,-zmax,425+zmin]])),
                    gold_eye_projection=eyes)
    before=measure(-.296,94);after=measure(0,74)
    newdie=DL.carton(W,667,425,window=dict(shape='rrect',rect=after['window'],r=12.0),
                     bleed=3,safe=10,title='Split Grins · Madame Devoura · sightline study')
    meta=newdie.to_json()
    meta.update(dict(status='proposal',figure='maw_maiden',kind='carton fit review'))
    emit(DIES/'madame-devoura-carton.json',meta)
    logo=[233.335,10,192,54]
    dress('madame-devoura',logo,newdie=newdie)
    return dict(figure='maw_maiden',sha256=digest,carton=[W,667,425],base=158,size=407,
                center_z=-212.5,center_rule='Center the rotated mesh bounds in depth only. Leave X at the cabinet center.',
                old_logo_box=[197.84,10,263.11,74],logo_box=logo,iris_vertices=int(iris.sum()),
                before=before,after=after)

results=dict(units='game mm',origin='Front panel. X from left, Y down from top. Boxes give x, y, width, height after rotation.',
             view='Eye heights 950 and 1620 above floor. front_1400 measures from bubble front, card_1400 from card face.',
             coverage='Projected rectangle area behind the entire PET silhouette. This is an analytic estimate, not a photometric or game test.',
             source='cabinet-cleanup 5d823224, Claude Split Grins v2b fits and v3 mark placements',
             blisters={},alternative={})
for slug,name in [('mab','Mab Milktooth'),('hushlurk','Hushlurk'),('tallowgob','Tallowgob')]:
    tall=slug=='tallowgob'
    results['blisters'][slug]=blister(slug,name,[601.17,11,46.5,165.33] if tall else [11,11,165.33,46.5],-90 if tall else 0)
results['alternative']['tallowgob_horizontal']=blister('tallowgob','Tallowgob',[12,12,120,33.75],0,'tallowgob-horizontal')
results['devoura']=devoura()
emit(OUT/'placements.json',results)

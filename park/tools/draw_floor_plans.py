"""Draws the floor plan of each level from layout.json: lands, rooms, shelves, towers, walks and every small thing. Writes sheets/plan-*.svg."""
import json,re,sys
from html import escape
from math import cos,sin,hypot
from pathlib import Path
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union,polylabel
from plan.paths import DATA,DOCS,SRC
K=14                                                      # pixels a meter
NAVY='#120f24';PAPER='#f7efdf';BRASS='#f0bd55';GRAY='#a9a3c8';CREW='#7fd6c9'
def lands():
    """Names and colors of the lands, read from src/style/lands.mjs so the drawing never disagrees with the park."""
    s=(SRC/'style/lands.mjs').read_text();out={}
    for k,name,body in re.findall(r"^ (\w+):\{name:'([^']+)'(.*?)(?=^ \w+:\{name:|\Z)",s,re.S|re.M):
        c={f:re.findall(r"#[0-9a-f]{6}",m.group(1)) for f in('floor','wall','metal') if (m:=re.search(f+r":\[([^\]]*)\]",body))}
        out[k]=dict(name=name,floor=c['floor'],wall=c['wall'],metal=c['metal'])
    return out
L=lands()
# the crew's own street names, as painted on the walls below (src/crew/underway/streets.mjs)
BELOW=[('Tide Way',2,12.4),('Spine Street',-44,17),('Crew Row',-60,20.2),('Works Way',-6,49.4),('Seed Spur',9.5,64),('Orchard Row',36.2,33)]
rgb=lambda c:[int(c[i:i+2],16) for i in(1,3,5)]
mix=lambda a,b,t:'#'+''.join(f'{round(u+(v-u)*t):02x}' for u,v in zip(rgb(a),rgb(b)))
light=lambda c:sum(v*m for v,m in zip(rgb(c),(.3,.59,.11)))
DOT={'bin':('Bins','#ff9361',.3),'bin1':('Bins','#ff9361',.22),'bench':('Seats','#ffe7b0',.3),'perch':('Seats','#ffe7b0',.2),'water':('Water','#62d6ff',.3),'map':('Maps','#cfa6ff',.32),
     'clock':('Clocks','#ffd84f',.28),'planter':('Planting','#7fdc82',.42),'tree':('Planting','#7fdc82',.6),'seedling':('Planting','#7fdc82',.2),'safety':('Safety','#ff5868',.28),'aed':('Safety','#ff5868',.34)}
def sheet(D,l,title,sub,view,out):
    x0,z0,x1,z1=view;W,H=(x1-x0)*K,(z1-z0)*K;TOP=112;FOOT=74;o=[];names=[]
    X=lambda x:round((x-x0)*K,1);Z=lambda z:round(TOP+(z1-z)*K,1);a=o.append
    a(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H+TOP+FOOT:.0f}" viewBox="0 0 {W:.0f} {H+TOP+FOOT:.0f}" font-family="Fredoka, Nunito, Verdana, DejaVu Sans, sans-serif">')
    a(f'<rect width="100%" height="100%" fill="{NAVY}"/><text x="30" y="56" fill="{PAPER}" font-size="42" font-weight="700">{escape(title)}</text><text x="32" y="88" fill="{GRAY}" font-size="19">{escape(sub)}</text>')
    a(f'<g stroke="{GRAY}" stroke-width="2.5" fill="none"><path d="M{W-40},78V34m-9,12l9,-13l9,13"/><path d="M{W-250},70v8h{10*K}v-8"/></g><text x="{W-40}" y="102" fill="{GRAY}" font-size="17" text-anchor="middle">N</text><text x="{W-250+5*K}" y="102" fill="{GRAY}" font-size="17" text-anchor="middle">10 m</text>')
    path=lambda ps:' '.join('M'+' '.join(f'{X(x)},{Z(z)}' for x,z in p)+'Z' for p in ps)
    def poly(ps,fill,stroke='none',sw=1,extra=''):a(f'<path d="{path(ps)}" fill="{fill}" fill-rule="evenodd" stroke="{stroke}" stroke-width="{sw}" {extra}/>')
    def line(p,c,sw,extra=''):a(f'<polyline points="{" ".join(f"{X(x)},{Z(z)}" for x,z in p)}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {extra}/>')
    def rect(b,fill,stroke='none',sw=1,r=0,extra=''):a(f'<rect x="{X(b[0])}" y="{Z(b[1]+b[3])}" width="{round(b[2]*K,1)}" height="{round(b[3]*K,1)}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')
    def text(t,x,y,fs,fill,halo,w=700,sp=0):names.append(f'<text x="{x:.1f}" y="{y:.1f}" fill="{fill}" stroke="{halo}" stroke-width="{max(3,fs*.26):.1f}" stroke-linejoin="round" paint-order="stroke" font-size="{fs:.1f}" font-weight="{w}" text-anchor="middle"{f" letter-spacing=\"{sp}\"" if sp else ""}>{escape(t)}</text>')
    levels=[l]+(['G'] if l=='0' else [])                      # the Grin is drawn in the Station, 1.5 m up in its own corner
    for v in levels:
        for b in D['floors'][v]:rect(b,'#2a2446' if v!='G' else '#4a1730')
    plate=unary_union([box(b[0],b[1],b[0]+b[2],b[1]+b[3]) for b in D['floors'][l]]);big={}
    for q in D['lands']:
        if q['level']!=l:continue
        g=Polygon(q['outline'],q['holes']).buffer(0).intersection(plate);big.setdefault(q['land'],[]).append(g)
        poly([q['outline'],*q['holes']],mix(L[q['land']]['floor'][0],NAVY,.32),L[q['land']]['metal'][0],1.2,'stroke-opacity=".55"')
    for b in D['holes'][l]:
        if l!='0':rect(b,'#0b0918','#4b4474',1.4,6,'stroke-dasharray="7 6"')
    for q in D['items']:
        if q['l']==l and q['k']=='lane':rect(q['b'],mix(L['under']['floor'][0],'#ffffff',.12))
    for q in D['borders']:
        if q['level']==l:line(q['path'],L[q['land']]['metal'][0],3)
    if l in '012':
        cx,cz=X(0),Z(28)
        a(f'<circle cx="{cx}" cy="{cz}" r="{14.2*K}" fill="#0d3a56" stroke="{BRASS}" stroke-width="4"/>'+''.join(f'<circle cx="{cx}" cy="{cz}" r="{r*K:.0f}" fill="none" stroke="{c}" stroke-width="{w}" opacity=".9"/>' for r,c,w in((12.5,'#6f5aa8',26),(9,'#1fb5c9',14),(6,'#38d5e6',10),(3,'#8ff0f5',8))))
        text('The spring' if l=='0' else 'Tide Court',cx,cz+(9 if l=='0' else 0),26,PAPER,'#0d3a56')
        if l!='0':text('open to the spring below',cx,cz+22,14,PAPER,'#0d3a56',500)
    for q in D['streams']:
        if q['level']==l:line(q['path'],'#38d5e6',6)
    for k,r in D['rooms'].items():
        if r['level'] not in levels:continue
        x,z,w,d=r['b'];c=D['palette'].get(r['p'],['#445588'])[0];c=mix(c,NAVY,.12);crew=x<-40 or l=='B'
        rect(r['b'],c,CREW if crew else PAPER,1.8,7,'fill-opacity=".92"')
        name=r['name'].split(' · ')[0];words=name.split();dark=light(c)>128
        fit=lambda ls:min(17,(w*K-10)/max(map(len,ls))/.58,(d*K-6)/len(ls)/1.12)
        ways=[[name]]+[[' '.join(words[:i]),' '.join(words[i:])] for i in range(1,len(words))]+([words] if len(words)>2 else [])
        ls=max(ways,key=lambda q:(round(fit(q),1),-len(q)));fs=max(8.5,fit(ls))
        for i,t in enumerate(ls):text(t,X(x+w/2),Z(z+d/2)+(i-(len(ls)-1)/2)*fs*1.12+fs*.35,fs,'#1c1433' if dark else PAPER,c,600)
    for q in D['items']:
        if q['l'] not in levels:continue
        b=q['b']
        if q['k'] in('run','pantry','rack','bulk','cold'):rect(b,'#fff6df','#1c1433',.8,1.5,'opacity=".85"')
        elif q['k'] in('counter','table','kiosk','desk','workbench','cage'):rect(b,'#b98cff' if b[0]>=-40 and l!='B' else CREW,'#1c1433',.8,2,'opacity=".6"')
    for q in D['cores']:
        if q['level']!=l:continue
        b=q['box'];lift=q['kind']=='lift';rect(b,'#118f95' if lift else '#58935f' if q['kind']=='stair' else '#3b3560',NAVY,1.4,3)
        if q['kind'] in('lift','stair') and min(b[2:])>1.6:
            u,v=X(b[0]+b[2]/2),Z(b[1]+b[3]/2)
            a(f'<path d="{"M%s,%sl6,-8l6,8zM%s,%sl6,8l6,-8z"%(u-6,v-3,u-6,v+3) if lift else "M%s,%sh6v-5h6v-5h6v-5"%(u-9,v+8)}" fill="{PAPER if lift else "none"}" stroke="{PAPER}" stroke-width="{0 if lift else 2.6}"/>')
    for q in D['walls']:
        if q['level']==l:line([q['a'],q['b']],mix(L[q['land']]['wall'][1],'#ffffff',.25),4)
    for q in D['rails']:
        if q['level']==l:line(q['path'],BRASS,1.6)
    for q in D['routes']:
        if q['level']==l:line(q['path'],BRASS,4.5)
    for q in D['walks']:
        if q['level']==l:line(q['path']+([q['path'][0]] if q.get('closed',True) else []),CREW if q.get('crew') else '#fff0c2',2.6,'stroke-dasharray=".1 8" opacity=".8"')
    for q in D['gates']:
        if q['level']==l:
            u,v=cos(q.get('ang',0))*q.get('w',5)/2,sin(q.get('ang',0))*q.get('w',5)/2;line([(q['x']-u,q['z']-v),(q['x']+u,q['z']+v)],PAPER,7)
    for name,lv,x,z,*_ in D['props']:
        k=name.rsplit('_',1)[0]
        if lv in levels and k in DOT and x0<x<x1 and z0<z<z1:a(f'<circle cx="{X(x)}" cy="{Z(z)}" r="{DOT[k][2]*K:.1f}" fill="{DOT[k][1]}" stroke="#1c1433" stroke-width=".8"/>')
    for q in D['jobs']:
        if q['level'] in levels and x0<q['x']<x1 and z0<q['z']<z1:a(f'<path d="M{X(q["x"])},{Z(q["z"])-5}l4,5l-4,5l-4,-5z" fill="#fff" stroke="#1c1433" stroke-width=".9"/>')
    taken=[box(*(r['b'][0],r['b'][1],r['b'][0]+r['b'][2],r['b'][1]+r['b'][3])) for r in D['rooms'].values() if r['level'] in levels]+[box(-14.2,13.8,14.2,42.2)]
    taken+=[box(c['box'][0],c['box'][1],c['box'][0]+c['box'][2],c['box'][1]+c['box'][3]) for c in D['cores'] if c['level']==l]
    if l=='B':
        for t,x,z in BELOW:text(t,X(x),Z(z)+7,20,'#fff3cf','#1c1433')
    for k,g in big.items():                                  # each land's name where its open floor is widest
        if k=='tide' and l!='0' or l=='B':continue
        free=unary_union(g).difference(unary_union(taken));parts=sorted(getattr(free,'geoms',[free]),key=lambda p:-p.buffer(-1.2).area)
        if not parts or parts[0].is_empty:continue
        p=polylabel(parts[0],.5);n=L[k]['name'];ls=[n] if len(n)<11 or l=='B' else n.split(' ',1) if ' ' in n else [n]
        half=max(map(len,ls))*7+6
        for i,t in enumerate(ls):text(t,min(max(X(p.x),half),W-half),Z(p.y)+(i-(len(ls)-1)/2)*25+8,24,'#fff3cf','#1c1433',700)
        taken.append(p.buffer(3))
    o.extend(names);x=30;y=H+TOP+44;seen=set()
    key=[(t,c,'c') for t,c,_ in DOT.values() if not(t in seen or seen.add(t))]+[('Lifts','#118f95','r'),('Stairs','#58935f','r'),('Shelves','#fff6df','r'),('Jobs','#ffffff','d'),('Way home',BRASS,'l'),('Guests','#fff0c2','s'),('Crew',CREW,'s')]
    for t,c,s in key:
        a({'c':f'<circle cx="{x+8}" cy="{y-6}" r="7.5" fill="{c}"/>','r':f'<rect x="{x}" y="{y-14}" width="16" height="16" rx="3" fill="{c}"/>','d':f'<path d="M{x+8},{y-14}l7,8l-7,8l-7,-8z" fill="{c}"/>','l':f'<path d="M{x-2},{y-6}h22" stroke="{c}" stroke-width="5"/>','s':f'<path d="M{x-2},{y-6}h22" stroke="{c}" stroke-width="4" stroke-dasharray=".1 7" stroke-linecap="round"/>'}[s])
        a(f'<text x="{x+24}" y="{y}" fill="{PAPER}" font-size="17">{t}</text>');x+=44+len(t)*9.6
    a('</svg>');out.write_text('\n'.join(o));return out
if __name__=='__main__':
    D=json.loads((Path(sys.argv[1]) if len(sys.argv)>1 else DATA/'layout.json').read_text());O=Path(sys.argv[2]) if len(sys.argv)>2 else DOCS/'sheets'
    O.mkdir(exist_ok=True,parents=True);V=(-71.5,-1.5,41.5,91.5)
    for l,t,s,f in(('0','Station','Ground floor. The front door is at the bottom, the crew side at the left. The Grin sits 1.5 m up in its own corner.','station'),('1','Loop','One floor up, 6 m. Food, clockwork, collectors and the Midway.','loop'),
                   ('2','Attic','Two floors up, 12 m, under the mountain roof.','attic'),('B','Underway','4.5 m down. Crew only: carts, stock and waste move here.','underway')):
        p=sheet(D,l,t,s,V if l!='2' else (-71.5,-1.5,41.5,61.5),O/f'{f}.svg');print(p.name,round(p.stat().st_size/1e3),'kB')

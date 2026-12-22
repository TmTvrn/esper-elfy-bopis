"""Draws the floor plan of each level from layout.json: lands, rooms, towers, walks and every small thing. Writes sheets/plan-*.svg."""
import json,sys
from html import escape
from math import cos,sin
from pathlib import Path
HERE=Path(__file__).parent
K=14                                                      # pixels a metre
LAND=dict(tide=('#3b3566','#57d6c8','Tide'),star=('#174f52','#f2c14e','Post Office'),pipe=('#26443a','#b6e23c','Pipe Row'),dig=('#6b3f35','#f0a35e','Dig'),
    yard=('#3c6b57','#ffb3a7','Yard'),market=('#7c3f34','#ffcf87','Canopy Market'),clock=('#31423f','#d9a441','Clockwork Row'),collect=('#54305f','#ffe0a3',"Collectors' Quarter"),
    midway=('#3b2260','#ff6fb5','Showground'),paper=('#7a5147','#ffe9c4','Paper'),cloud=('#4d4a86','#ffd9f2','Cloud'),orchard=('#3f6442','#ffb7d0','Orchard'),
    crew=('#2f4a63','#7fd6c9','Crew'),under=('#1f3a4d','#ffc14a','Underway'))
NAVY='#111a2b';PAPER='#f6eedd';BRASS='#ffc76b';GRAY='#8fa3bd'
STREETS={'0':[('The Keel',-1.7,5.4),('Pipe Row',-23.4,29.5),('Bright Street',-31,54.4),('Seed Court',12.4,47.3),('Switchyard',-2,72.2),('East Gate',31.4,22.6)],
    '1':[('Canopy Market',-24.6,19.4),('Clockwork Row',-26,54.2),("Collectors' Quarter",10.6,86.2),('Showground',30.4,33.4),('Sky Gate',-2.4,84.2)],
    '2':[('Paper Lane',6,6.2),('Cloud Garden',-21.6,33),('Orchard Trail',5,49.6),('Ridge Gate',35.4,54),('Ember Peak',30.6,28)],
    'B':[('Tide Way',2,12.2),('Spine Street',-44,20),('Crew Row',-57,27),('Works Way',-6,52),('Seed Spur',10.2,66),('Orchard Row',35.4,27)]}
DOT=dict(bin=('#ff8a5c',.42),bin1=('#ff8a5c',.3),bench=('#ffe7b0',.36),perch=('#ffe7b0',.24),lamp=('#fff6c9',.2),planter=('#7bd67f',.5),tree=('#59b868',.85),water=('#5fd4ff',.36),
    wash=('#5fd4ff',.36),tray=('#ff8a5c',.36),clock=('#ffd24a',.32),map=('#c79bff',.42),post=('#c79bff',.26),safety=('#ff4d5e',.32),aed=('#ff4d5e',.36),cartbay=('#9fb4cc',.8),stall=('#ffb35c',1.1),queue=('#d0a6ff',.2),bell=('#ffd24a',.2))
def sheet(D,l,title,sub,view,out,crew=True):
    x0,z0,x1,z1=view;W,H=(x1-x0)*K,(z1-z0)*K;TOP=118;o=[];names=[]
    X=lambda x:(x-x0)*K
    Z=lambda z:TOP+(z1-z)*K
    a=o.append
    a(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H+TOP+70:.0f}" viewBox="0 0 {W:.0f} {H+TOP+70:.0f}" font-family="Inter, DejaVu Sans, sans-serif">')
    a(f'<rect width="100%" height="100%" fill="{NAVY}"/><text x="34" y="56" fill="{PAPER}" font-size="38" font-weight="800">{escape(title)}</text><text x="34" y="90" fill="{GRAY}" font-size="19">{escape(sub)}</text>')
    def poly(ps,fill,stroke='none',sw=1,extra=''):
        d=' '.join('M'+' L'.join(f'{X(x):.1f},{Z(z):.1f}' for x,z in p)+'Z' for p in ps)
        a(f'<path d="{d}" fill="{fill}" fill-rule="evenodd" stroke="{stroke}" stroke-width="{sw}" {extra}/>')
    rect=lambda b,*r,**k:poly([[(b[0],b[1]),(b[0]+b[2],b[1]),(b[0]+b[2],b[1]+b[3]),(b[0],b[1]+b[3])]],*r,**k)
    if l=='0':
        for k,(u,v,s,t) in D['site'].items():
            rect([u,s,v-u,t-s],{'Basin':'#1c5a73','Fire':'#3a3d4c','Walk':'#6d5a86','Shelf':'#2e5a48'}.get(k,'#2a3346'))
        for s in D['stalls']:
            if isinstance(s,(list,tuple)):rect(s[-1] if isinstance(s[-1],(list,tuple)) else s[:4],'#39435a','#55627d',.6)
    for b in D['floors'][l]:rect(b,'#25314a')
    if l=='B':
        pass
    for q in D.get('lands',[]):
        if q['level']==l and q.get('floor',True):poly([q['outline'],*q['holes']],LAND[q['land']][0])
    for q in D['items']:
        if q['l']==l and q['k'] in ('lane',):rect(q['b'],'#33506a')
    for b in D['holes'][l]:rect(b,'#0a101c','#31405c',1.2,'stroke-dasharray="6 5"')
    for q in D['walks'] if 'walks' in D else []:
        if q['level']==l:
            p=q['path']+([q['path'][0]] if q.get('closed',True) else [])
            a(f'<polyline points="{" ".join(f"{X(x):.1f},{Z(z):.1f}" for x,z in p)}" fill="none" stroke="{"#7fd6c9" if q.get("crew") else "#fff0c2"}" stroke-width="3" stroke-linejoin="round" stroke-dasharray="2 9" stroke-linecap="round" opacity=".85"/>')
    if l in '012':
        a(f'<circle cx="{X(0)}" cy="{Z(28)}" r="{14.2*K}" fill="#0c6d7b"/><circle cx="{X(0)}" cy="{Z(28)}" r="{9*K}" fill="#17a7ad"/><text x="{X(0)}" y="{Z(28)+8}" fill="{PAPER}" font-size="24" font-weight="700" text-anchor="middle">Spring</text>')
    for k,r in D['rooms'].items():
        if r['level']!=l:continue
        c=D['palette'].get(r['p'],['#445','#889','#fff']);x,z,w,d=r['b']
        rect(r['b'],c[0],'#fff0c2' if r['b'][0]>=-40 else '#7fd6c9',1.6)
        name=r['name'].split(' · ')[0];words=name.split();dark=sum(int(c[0][i:i+2],16)*m for i,m in((1,.3),(3,.59),(5,.11)))>140
        lines=[name] if len(name)*.62*15<w*K-10 or len(words)==1 else [' '.join(words[:(len(words)+1)//2]),' '.join(words[(len(words)+1)//2:])]
        fs=min(19,(w*K-8)/max(map(len,lines))/.6,d*K/len(lines)*.75)
        for i,t in enumerate(lines):names.append(f'<text x="{X(x+w/2):.1f}" y="{Z(z+d/2)+(i-(len(lines)-1)/2)*fs*1.1+fs*.35:.1f}" fill="{"#1b1430" if dark else PAPER}" stroke="{c[0]}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-size="{fs:.1f}" font-weight="700" text-anchor="middle">{escape(t)}</text>')
    for q in D['items']:
        if q['l']==l and q['k'] in ('lift','stair','riser') or q['l']==l and q.get('new'):
            rect(q['b'],{'lift':'#0f7d86','stair':'#4c7c58','riser':'#39415a'}.get(q['k'],'#1b1430'),'#0b1020',1)
    for q in D.get('rails',[]):
        if q['level']==l:a(f'<polyline points="{" ".join(f"{X(x):.1f},{Z(z):.1f}" for x,z in q["path"])}" fill="none" stroke="{BRASS}" stroke-width="2"/>')
    for q in D.get('gates',[]):
        if q['level']==l:
            u,v=cos(q.get('ang',0))*q.get('w',5)/2,sin(q.get('ang',0))*q.get('w',5)/2
            a(f'<line x1="{X(q["x"]-u):.1f}" y1="{Z(q["z"]-v):.1f}" x2="{X(q["x"]+u):.1f}" y2="{Z(q["z"]+v):.1f}" stroke="{BRASS}" stroke-width="9" stroke-linecap="round"/>')
    for g in D.get('groups',[]):
        if g[0]==l:a(f'<circle cx="{X(g[1]):.1f}" cy="{Z(g[2]):.1f}" r="{.55*K}" fill="none" stroke="#ffd9f2" stroke-width="2"/>')
    for name,lv,x,z,*_ in D.get('props',[]):
        kind=name.rsplit('_',1)[0]
        if lv==l and kind in DOT and view[0]<x<view[2] and view[1]<z<view[3]:a(f'<circle cx="{X(x):.1f}" cy="{Z(z):.1f}" r="{DOT[kind][1]*K:.1f}" fill="{DOT[kind][0]}"/>')
    for q in D.get('jobs',[]):
        if q['level']==l:a(f'<path d="M{X(q["x"]):.1f},{Z(q["z"])-8:.1f} l6,7 l-6,7 l-6,-7 Z" fill="#fff" stroke="#1b1430" stroke-width="1.6"/>')
    o.extend(names)
    if D.get('streets'):
        for t,x,z in STREETS[l]:a(f'<text x="{X(x):.1f}" y="{Z(z)+7:.1f}" fill="{BRASS}" stroke="#1b1430" stroke-width="6" stroke-linejoin="round" paint-order="stroke" font-size="22" font-weight="800" text-anchor="middle">{escape(t)}</text>')
    key=[('Bins','#ff8a5c'),('Seats','#ffe7b0'),('Water','#5fd4ff'),('Maps','#c79bff'),('Planting','#7bd67f'),('Safety','#ff4d5e'),('Lifts','#0f7d86'),('Stairs','#4c7c58')];x=34
    for t,c in key:
        a(f'<circle cx="{x}" cy="{H+TOP+38}" r="8" fill="{c}"/><text x="{x+16}" y="{H+TOP+44}" fill="{PAPER}" font-size="18">{t}</text>');x+=40+len(t)*11
    a(f'<text x="{x}" y="{H+TOP+44}" fill="{PAPER}" font-size="18">Dotted: walks. Diamonds: jobs. Rings: groups of people.</text></svg>')
    out.write_text('\n'.join(o))
if __name__=='__main__':
    D=json.loads((HERE/(sys.argv[1] if len(sys.argv)>1 else 'layout.json')).read_text());O=Path(sys.argv[2]) if len(sys.argv)>2 else HERE/'sheets'
    O.mkdir(exist_ok=True,parents=True)
    V=(-71,-1,41.5,91)
    sheet(D,'0','Station','Level 0. Front door at the bottom, crew side at the left',V,O/'plan-0.svg')
    sheet(D,'1','Loop','Level 1, 6 m up',(-71,-1,41.5,91),O/'plan-1.svg')
    sheet(D,'2','Attic','Level 2, 12 m up, under the mountain roof',(-71,-1,41.5,60),O/'plan-2.svg')
    sheet(D,'B','Underway','Level B, 4.5 m down, crew only',(-71,-1,41.5,91),O/'plan-B.svg')

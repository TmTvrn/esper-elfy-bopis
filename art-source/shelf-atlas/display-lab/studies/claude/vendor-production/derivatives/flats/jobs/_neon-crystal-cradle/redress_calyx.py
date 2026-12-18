import re, json, hashlib, math
from PIL import Image
import cairosvg
# Run from the repository root:  python <this file>
# Base: F1's dressed.svg at commit 75e4b18 (branch claude/vendor-production).
import subprocess
V='art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
D=V+'derivatives/flats/jobs/_neon-crystal-cradle/'
F=V+'derivatives/faces/'
s=subprocess.run(['git','show','75e4b18:'+D+'dressed.svg'],capture_output=True,text=True,check=True).stdout
i=s.index('01b · BOPIS dressing'); st=s.rfind('<g',0,i); en=s.rfind('<g',0,s.index('02 · Tooling'))
old=s[st:en]
# keep the study-mark symbol and the blurb element byte-for-byte
sm=re.search(r'<symbol id="study-mark".*?</symbol>',old,re.S).group(0)
smuse=re.search(r'<use href="#study-mark"[^>]*/>',old).group(0)
IV,CU,MU='#FFF0D6','#994525','#3B1828'
pin=Image.open(F+'retail__calyx-orbit-pin/pin.png'); pw,ph=pin.size
def frame(x0):
    return (f'<rect x="{x0}" y="135" width="116" height="134" fill="{IV}"/>'
            f'<rect x="{x0+7}" y="142" width="102" height="120" fill="none" stroke="{CU}" stroke-width="0.6"/>'
            f'<rect x="{x0+9}" y="144" width="98" height="116" fill="none" stroke="{CU}" stroke-width="0.25"/>')
def cap(x0,t):
    return (f'<text x="{x0+58}" y="255" text-anchor="middle" font-family="Inter, sans-serif" font-size="4.2" '
            f'font-weight="600" letter-spacing="0.9" fill="{CU}">{t}</text>')
# left: Calyx Orbit moonstone pin
bw=80; bh=bw*ph/pw
if bh>92: bh=92; bw=bh*pw/ph
lx=19+58-bw/2; ly=150+(96-bh)/2
BLURB=['Three ivory petals chart a star field','around one moonstone that wakes','with blue fire at dusk.']
blurb=('<text id="blurb" x="77" y="236" text-anchor="middle" font-family="Inter, sans-serif" font-size="3.1" '
       'font-style="italic" fill="#3B1828">'+''.join(f'<tspan x="77" dy="{0 if i==0 else 4.4}">{t}</tspan>' for i,t in enumerate(BLURB))+'</text>')
left=(f'<g id="dress-left">{frame(19)}'
      f'<image href="../../../faces/retail__calyx-orbit-pin/pin.png" xlink:href="../../../faces/retail__calyx-orbit-pin/pin.png" '
      f'x="{lx:.2f}" y="{ly:.2f}" width="{bw:.2f}" height="{bh:.2f}" preserveAspectRatio="xMidYMid meet"/>'
      f'{blurb}{cap(19,"CALYX ORBIT · MOONSTONE")}</g>')
# right: vector prism diagram, Calyx palette
cx,cy=251+58,198
P=[(cx,cy-24),(cx-22,cy+16),(cx+22,cy+16)]
tri=' '.join(f'{x:.2f},{y:.2f}' for x,y in P)
hit=(cx-11,cy-4)   # beam enters left face
ex=(cx+9,cy-1)    # leaves right face
spec=['#c9846a','#e7b08f','#f3e3c7','#b9c9e8','#9d8fc4','#6b3a63']
rays=''
for k,c in enumerate(spec):
    a=math.radians(-14+k*7.5); L=34
    x2,y2=ex[0]+L*math.cos(a), ex[1]+L*math.sin(a)
    rays+=f'<polygon points="{ex[0]:.2f},{ex[1]-0.6:.2f} {x2:.2f},{y2-1.4:.2f} {x2:.2f},{y2+1.4:.2f} {ex[0]:.2f},{ex[1]+0.6:.2f}" fill="{c}"/>'
right=(f'<g id="dress-right">{frame(251)}'
       f'<circle cx="{cx}" cy="{cy}" r="38" fill="none" stroke="{CU}" stroke-width="0.35" stroke-dasharray="1.2 1.2"/>'
       f'<line x1="{251+12}" y1="{hit[1]-9:.2f}" x2="{hit[0]:.2f}" y2="{hit[1]:.2f}" stroke="{MU}" stroke-width="1.4" stroke-linecap="round"/>'
       f'<line x1="{hit[0]:.2f}" y1="{hit[1]:.2f}" x2="{ex[0]:.2f}" y2="{ex[1]:.2f}" stroke="#f3e3c7" stroke-width="1.1"/>'
       f'{rays}'
       f'<polygon points="{tri}" fill="#f6e2cf" fill-opacity="0.55" stroke="{CU}" stroke-width="0.9" stroke-linejoin="round"/>'
       f'<polyline points="{P[0][0]:.2f},{P[0][1]:.2f} {cx:.2f},{cy+16:.2f}" fill="none" stroke="{CU}" stroke-width="0.3"/>'
       + ''.join(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.2" fill="{CU}"/>' for x,y in P)
       + f'{cap(251,"PRISM · LIGHT-THROUGH")}</g>')
front='<g id="dress-front"><!-- left undressed: Neon\'s original Calyx Orbit crystal front (lettering, portal frame, crown) shows through --></g>'
rear=(f'<g id="dress-rear"><!-- edition stamp left clear; back copy moved under the pin on the left side -->{smuse}</g>')
lid='<g id="dress-lid"><!-- left undressed: Neon\'s CALYX ORBIT lid rim and skylight frame show through --></g>'
new=(f'<g id="layer-bopis-dressing" inkscape:groupmode="layer" inkscape:label="01b · BOPIS dressing (F4, Calyx Orbit; product identity over aspect): art over Neon ink, under tooling">'
     f'<defs>{sm}</defs>{left}\n{right}\n{front}\n{rear}\n{lid}</g>\n')
s2=s[:st]+new+s[en:]
s2=s2.replace('<!-- Dressed by BOPIS F1 over','<!-- Dressed by BOPIS F1, re-dressed by F4 for Calyx Orbit (product identity over aspect), over')
open(D+'dressed.svg','w').write(s2)
cairosvg.svg2png(url=D+'dressed.svg',write_to=D+'dressed.png',output_width=1458,output_height=1284,unsafe=True)
# checks: tooling layer identical, Neon ink identical
t0=s[s.index('<g id="layer-artwork"'):st]; t1=s2[s2.index('<g id="layer-artwork"'):s2.index('<g id="layer-bopis-dressing"')]
print('ink same',t0==t1, 'tooling same', s[s.index('02 · Tooling')-200:]==s2[s2.index('02 · Tooling')-200:])

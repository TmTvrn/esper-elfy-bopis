// Pressure gallery, west of the Orchard Row gate. Plan metres, height from B.
// Pass 2 sculptural upgrade: layered turquoise-to-cobalt vaulted aquarium ceiling,
// riveted bronze-and-coral steel ribs, bioluminescent Tidekeeper & swimming schools,
// deep brass-riveted portholes, autonomous hover-tugger in its westbound lane,
// color-coded bay-01 supply cubbies with clear-domed sail impellers, and two
// expressive alien crew members in peopleB.
import * as T from 'three'
import {ctx,cos,sin,tau} from '../../core/scene-context.mjs'
// M13 (#148) Tide Way glazed ceramic utility tile (plain field separated from safety stripes; zero false hazards).
import m13TileBaseUrl from '../../../assets/materials/tide-way/m13-glazed-tile-base-512.webp?inline'
import m13TileRoughUrl from '../../../assets/materials/tide-way/m13-glazed-tile-roughness-256.webp?inline'
import m13TileNormUrl from '../../../assets/materials/tide-way/m13-glazed-tile-normal-gl-256.png?inline'
// M13F (#158) Tide Way slip-resistant rubber service apron (256px color field + vertex shading; paired with M13 wall).
import m13RubberApronUrl from '../../../assets/materials/tide-way/m13-rubber-apron-256.webp?inline'
import {addScaled} from '../../core/points.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

export function tideWay(){
 const y0=ctx.D.levels.B
 const ink='#181833',navy='#222d54',petrol='#124362',teal='#087e99',aqua='#20e4f2',foam='#a9ffff'
 const sun='#ffb629',amber='#ff8d1e',lemon='#ffe685',white='#fff9de',bronze='#b85c24',rust='#9e422c',red='#fa5824'
 const silver='#cadbff',pink='#ff4380',ice='#53ebff',cobalt='#1358e0',sides=[-1,1]
 const batch=()=>({p:[],c:[]})
 const lid=batch(),base=batch(),staff=batch(),glassLid=batch(),glassBase=batch(),colors=new Map()
 let geo=lid
 function pointTo(target,p,color,k=1){
   if(!colors.has(color))colors.set(color,new T.Color(color))
   const c=colors.get(color)
   target.p.push(p[0],p[1]+y0,-p[2]);target.c.push(c.r*k,c.g*k,c.b*k)
 }
 const point=(p,color,k=1)=>pointTo(geo,p,color,k)
 function tri(a,b,c,A,B=A,C=B,k=1){point(a,A,k);point(b,B,k);point(c,C,k)}
 function quad(a,b,c,d,A,B=A,C=B,D=A,k=1){tri(a,b,c,A,B,C,k);tri(a,c,d,A,C,D,k)}
 function gTri(target,a,b,c,A,B=A,C=B,k=1){pointTo(target,a,A,k);pointTo(target,b,B,k);pointTo(target,c,C,k)}
 function gQuad(target,a,b,c,d,A,B=A,C=B,D=A,k=1){gTri(target,a,b,c,A,B,C,k);gTri(target,a,c,d,A,C,D,k)}
 
 const box=(x,y,z,w,h,d,C,lit=false)=>ctx.box(x,y+y0,z,w,h,d,C,0,0,0,lit)
 const rod=(p,q,r,C,lit=false)=>ctx.beam(addScaled(p,[0,y0,0]),addScaled(q,[0,y0,0]),r,C,lit)
 function disk(p,u,v,C,D=C,n=10,k=1){
   const at=t=>addScaled(addScaled(p,u,cos(t)),v,sin(t))
   for(let i=0;i<n;i++)tri(p,at(i*tau/n),at((i+1)*tau/n),C,D,D,k)
 }
 function gDisk(target,p,u,v,C,D=C,n=10,k=1){
   const at=t=>addScaled(addScaled(p,u,cos(t)),v,sin(t))
   for(let i=0;i<n;i++)gTri(target,p,at(i*tau/n),at((i+1)*tau/n),C,D,D,k)
 }
 const shade=(x,y,z,w,d,C=ink,D=C,n=10)=>disk([x,y,z],[w,0,0],[0,0,d],C,D,n)
 function lathe(x,y,z,rows,n=8,f=1,phase=0){
   let prev
   for(const [h,r,C] of rows){
     const at=i=>[x+r*cos(i*tau/n+phase),y+h,z+f*r*sin(i*tau/n+phase)]
     if(prev)for(let i=0;i<n;i++){
       const k=.82+.24*cos((i+.4)*tau/n+1.2)
       if(prev.r)tri(prev.at(i),prev.at(i+1),at(i),prev.C,prev.C,C,k)
       if(r)tri(at(i),at(i+1),prev.at(i+1),C,C,prev.C,k)
     }
     prev={at,r,C}
   }
 }
 function gem(x,y,z,w,h,d,C,D=C,E=D,n=8){
   lathe(x,y,z,[[-h,0,C],[-.5*h,.88*w,C],[.17*h,w,D],[.74*h,.75*w,E],[h,0,E]],n,d/w)
 }
 // Faceted ring/coil in horizontal plane (for hover-skid coils and collars).
 function coil(cx,cy,cz,rx,rz,rt,n,C,hi=C){
   for(let i=0;i<n;i++){
     const a0=i*tau/n,a1=(i+1)*tau/n
     const p=(a,dr,dy)=>[cx+(rx+dr)*cos(a),cy+dy,cz+(rz+dr)*sin(a)]
     quad(p(a0,-rt,0),p(a1,-rt,0),p(a1,0,rt),p(a0,0,rt),C,C,hi,hi)
     quad(p(a0,0,rt),p(a1,0,rt),p(a1,rt,0),p(a0,rt,0),hi,hi,C,C)
     quad(p(a0,rt,0),p(a1,rt,0),p(a1,0,-rt),p(a0,0,-rt),C,C,teal,teal)
     quad(p(a0,0,-rt),p(a1,0,-rt),p(a1,-rt,0),p(a0,-rt,0),teal,teal,C,C)
   }
 }
 // Chamfered solid prism for crisp GameCube-era mechanical hulls & crates.
 function cbox(cx,cy,cz,w,h,d,b,topC,sideC,botC,frontC=sideC){
   const hw=w/2,hh=h/2,hd=d/2,iw=hw-b,ih=hh-b,id=hd-b
   const P=(x,y,z)=>[cx+x,cy+y,cz+z]
   // Top & bottom flats
   quad(P(-iw,hh,-id),P(iw,hh,-id),P(iw,hh,id),P(-iw,hh,id),topC,topC,topC,topC,1.04)
   quad(P(-iw,-hh,id),P(iw,-hh,id),P(iw,-hh,-id),P(-iw,-hh,-id),botC,botC,botC,botC,.82)
   // Front (-x) & Back (+x) faces
   quad(P(-hw,-ih,-id),P(-hw,-ih,id),P(-hw,ih,id),P(-hw,ih,-id),frontC,frontC,topC,topC,.98)
   quad(P(hw,-ih,id),P(hw,-ih,-id),P(hw,ih,-id),P(hw,ih,id),botC,botC,sideC,sideC,.84)
   // Left (+z) & Right (-z) faces
   quad(P(-iw,-ih,hd),P(iw,-ih,hd),P(iw,ih,hd),P(-iw,ih,hd),sideC,sideC,topC,topC,.94)
   quad(P(iw,-ih,-hd),P(-iw,-ih,-hd),P(-iw,ih,-hd),P(iw,ih,-hd),sideC,sideC,topC,topC,.90)
   // Top chamfers
   quad(P(-hw,ih,-id),P(-hw,ih,id),P(-iw,hh,id),P(-iw,hh,-id),frontC,frontC,topC,topC,1.05)
   quad(P(hw,ih,id),P(hw,ih,-id),P(iw,hh,-id),P(iw,hh,id),sideC,sideC,topC,topC,.94)
   quad(P(-iw,ih,hd),P(iw,ih,hd),P(iw,hh,id),P(-iw,hh,id),sideC,sideC,topC,topC,1.02)
   quad(P(iw,ih,-hd),P(-iw,ih,-hd),P(-iw,hh,-id),P(iw,hh,-id),sideC,sideC,topC,topC,.96)
   // Bottom chamfers
   quad(P(-iw,-hh,-id),P(-iw,-hh,id),P(-hw,-ih,id),P(-hw,-ih,-id),botC,botC,frontC,frontC,.82)
   quad(P(iw,-hh,id),P(iw,-hh,-id),P(hw,-ih,-id),P(hw,-ih,id),botC,botC,sideC,sideC,.78)
   quad(P(-iw,-hh,id),P(iw,-hh,id),P(iw,-ih,hd),P(-iw,-ih,hd),botC,botC,sideC,sideC,.84)
   quad(P(iw,-hh,-id),P(-iw,-hh,-id),P(-iw,-ih,-hd),P(iw,-ih,-hd),botC,botC,sideC,sideC,.80)
   // Vertical corner chamfers
   for(const sx of sides)for(const sz of sides){
     quad(P(sx*hw,-ih,sz*id),P(sx*iw,-ih,sz*hd),P(sx*iw,ih,sz*hd),P(sx*hw,ih,sz*id),botC,sideC,topC,frontC,sx<0?1.02:.86)
   }
 }

 // ============================================================================
 // 1. VAULTED UNDERWATER AQUARIUM CEILING & RIVETED BRONZE-STEEL ARCHES (lidB)
 // ============================================================================
 ctx.group('lidB')
 const roof=z=>3.19+.71*Math.sqrt(Math.max(0,1-((z-13.5)/4.4)**2))
 const wave=(x,z,h=0)=>[x,roof(z)-h,z]
 const ribs=[-33.52,-29.24,-24.77,-21.25,-17.46,-13.66,-9.97,-6.22,-2.48,-.48]
 const water=['#072e7a','#064da8','#0476cb','#06a6d8','#1fd4ec','#56f0ff','#1080d0','#064694']
 for(let b=1;b<ribs.length;b++){
   const a=ribs[b-1],e=ribs[b],w=e-a
   const pane=(i,j)=>wave(a+w*i/8,13.5+4.395*cos(Math.PI*j/16))
   // Rich cobalt at the vault haunches grading into sunlit turquoise-aqua at the crest.
   const dye=(i,j)=>{
     const crest=sin(Math.PI*j/16)
     const idx=Math.max(0,Math.min(7,Math.round(1.4+2.8*crest+1.25*sin(j*.88+i*.68+b)+.95*cos(1.9*j-i*.31-b))))
     return water[idx]
   }
   for(let i=0;i<8;i++)for(let j=0;j<16;j++){
     const edgeShade=i===0||i===7?.68:1
     quad(pane(i,j),pane(i+1,j),pane(i+1,j+1),pane(i,j+1),dye(i,j),dye(i+1,j),dye(i+1,j+1),dye(i,j+1),edgeShade)
   }
   // Longitudinal riveted mullion bars framing the pressure glass panes.
   for(const mz of [10.67,12.15,13.5,14.85,16.15]){
     quad(wave(a,mz-.032,.018),wave(e,mz-.032,.018),wave(e,mz+.032,.018),wave(a,mz+.032,.018),petrol,navy,petrol,ink)
     quad(wave(a,mz-.012,.024),wave(e,mz-.012,.024),wave(e,mz+.012,.024),wave(a,mz+.012,.024),bronze,sun,bronze,sun)
   }
   // Sweeping luminous underwater currents and bright refracted caustic needles.
   for(let l=0;l<10;l++){
     const current=(i,o=0)=>{
       const t=i/12,z=9.65+.75*l+.37*sin(t*6+2.7*l)+.63*t+.11*sin(t*11+b)
       return wave(a+w*t,z+o,.032)
     }
     for(let i=0;i<12;i++){
       const s=.055+.135*sin(i*.49+l)**2
       quad(current(i),current(i+1),current(i+1,s),current(i,s),l%3?teal:'#128de7',ice,'#0684cf','#0a96ca')
       if((i+l)%4!==0)tri(current(i,-.005),current(i+.52,-.028),current(i+1,-.006),ice,white,foam)
       if((i+l)%4===1)tri(current(i,.002),current(i+.55,.42),current(i+.08,.045),white,aqua,foam)
     }
   }
   // Rising aqua bubbles with bright specular crescent glints and soft translucent halos.
   for(let i=0;i<(b<5?20:9);i++){
     const x=a+w*(.10+.80*((i*.616+b*.33)%1)),z=10.2+6.55*(.5+.5*sin(i*5.1+b)),r=.026+.088*(.5+.5*cos(i*4))
     disk(wave(x,z,.066),[r,0,0],[0,0,r],'#0478c6',foam,8)
     disk(wave(x-.24*r,z+.35*r,.079),[.24*r,0,0],[0,0,.29*r],white,white,5)
     if(b<4&&i%3===0)gDisk(glassLid,wave(x,z,.054),[r*1.75,0,0],[0,0,r*1.75],aqua,'#0868b8',8)
   }
   // Distant shimmering schools of bioluminescent sea-creatures gliding in bays 2..7.
   if(b>=2&&b<=7){
     const sx=a+w*.52,sz=11.4+((b*2.1)%3.6)
     const nFish=b<5?6:4
     for(let f=0;f<nFish;f++){
       const fx=sx+(f-nFish*.5)*.46+.16*sin(f*2.3+b),fz=sz+(f%3-1)*.42+.18*cos(f*1.7+b)
       const fl=.24+.08*(f%2),fw=.075+.025*(f%3),fc=f%2?aqua:lemon,fc2=f%2?cobalt:amber
       tri(wave(fx-fl,fz,.092),wave(fx+.2*fl,fz+fw,.092),wave(fx+.2*fl,fz-fw,.092),white,fc,fc)
       tri(wave(fx+.2*fl,fz+fw,.092),wave(fx+.75*fl,fz,.092),wave(fx+.2*fl,fz-fw,.092),fc,fc2,fc)
       tri(wave(fx+.68*fl,fz,.092),wave(fx+1.15*fl,fz+fw*1.2,.092),wave(fx+1.15*fl,fz-fw*1.2,.092),fc2,foam,aqua)
     }
     // Occasional graceful distant glowing reef-ray silhouette cruising past overhead.
     if(b===3||b===5){
       const rx=a+w*.46,rz=b===3?12.6:14.4
       tri(wave(rx-.85,rz,.105),wave(rx+.15,rz+.82,.098),wave(rx+.15,rz-.82,.098),cobalt,aqua,ice)
       tri(wave(rx+.15,rz+.82,.098),wave(rx+.95,rz,.102),wave(rx+.15,rz-.82,.098),aqua,foam,ice)
       tri(wave(rx+.82,rz+.05,.102),wave(rx+1.65,rz-.06,.104),wave(rx+.82,rz-.05,.102),ice,lemon,aqua)
     }
   }
 }
 // Soft dappled diagonal undersea sunlight shafts grazing the upper ribs (glassLid).
 for(const sx of [-30.6,-26.8,-22.9,-18.8,-14.9]){
   gQuad(glassLid,wave(sx-.45,14.8,.08),wave(sx+.35,14.8,.08),wave(sx+.75,13.0,1.25),wave(sx-.15,13.0,1.25),foam,ice,'#096cb8','#096cb8')
 }

 // Riveted bronze-and-coral steel arched I-beams with chamfered web openings,
 // bolted gussets, haunch corbels and warm amber cove lanterns.
 for(const x of ribs){
   const m=(d,i,h)=>wave(x+d,13.5+4.39*cos(Math.PI*i/16),h)
   for(let i=0;i<16;i++){
     for(const s of sides){
       // Deep petrol I-beam web
       quad(m(s*.12,i,.01),m(s*.12,i+1,.01),m(s*.12,i+1,.265),m(s*.12,i,.265),ink,petrol,teal,petrol)
       // Chamfered dark web lightening slot on alternate arch segments
       if(i>=2&&i<=13&&i%2===0){
         const k0=i+.22,k1=i+.78
         quad(m(s*.126,k0,.09),m(s*.126,k1,.09),m(s*.126,k1,.21),m(s*.126,k0,.21),ink,ink,navy,navy)
       }
       // Heavy bronze-to-sunflower-amber lower flange with warm edge bevel
       quad(m(s*.165,i,.248),m(s*.165,i+1,.248),m(s*.165,i+1,.305),m(s*.165,i,.305),lemon,sun,bronze,amber)
       // Upper turquoise-glazed cove reflection strip
       quad(m(s*.15,i,.013),m(s*.15,i+1,.013),m(s*.15,i+1,.066),m(s*.15,i,.066),foam,ice,navy,petrol)
     }
     // Bottom soffit face of the I-beam flange (warm bronze-amber catching light)
     quad(m(-.165,i,.305),m(.165,i,.305),m(.165,i+1,.305),m(-.165,i+1,.305),bronze,amber,sun,bronze)
   }
   // Bolted russet-and-bronze purlin gusset plates at three arch lines.
   for(const z of [10.67,13.33,15.83]){
     const h=roof(z)-.15
     box(x,h,z,.355,.245,.54,'#de741f',true)
     box(x,h,z,.368,.125,.31,petrol,true)
     for(const s of sides)for(const t of sides){
       disk([x+s*.186,h+.04,z+t*.21],[0,.034,0],[0,0,.034],white,silver,6)
       disk([x+s*.186,h-.06,z+t*.21],[0,.028,0],[0,0,.028],lemon,bronze,6)
     }
   }
   // Left-side (z=17.81) high arch haunch corbel & warm amber lantern sconce (all y>=2.88, 100% clear of walk & north plaza!)
   box(x,3.12,17.81,.36,.44,.24,bronze)
   box(x,3.01,17.78,.24,.18,.18,lemon,true)
   box(x,2.91,17.78,.27,.035,.21,navy)
   gQuad(glassLid,[x-.28,2.90,17.74],[x+.28,2.90,17.74],[x+.48,2.45,17.74],[x-.48,2.45,17.74],lemon,sun,amber,amber)
   // Right-side (z=9.23) arch haunch corbel & warm sconce cap
   box(x,3.16,9.23,.35,.38,.21,sun)
   box(x,2.99,9.25,.24,.10,.14,lemon,true)
 }
 // Continuous high left spandrel beam & aqua-amber cove trim (stays above y=3.14).
 box(-17,3.23,17.85,33.1,.25,.24,petrol)
 box(-17,3.14,17.73,33.1,.05,.06,sun,true)
 box(-17,3.19,17.71,33.1,.036,.045,foam,true)

 // ============================================================================
 // 2. OVERHEAD SIGNS (PROTECTED!), SPIRAL DUCT & RIVETED CONDUIT RACK (lidB)
 // ============================================================================
 // Lintel and repeater backs read cleanly in both directions; zero occlusion.
 for(const s of sides){
   ctx.sign('TIDE WAY',-29.24+s*.202,y0+3.606,11.99,2.08,.381,'#08344b',s*Math.PI/2,white)
   for(const x of [-28,-14])ctx.sign('STAFF ONLY',x+s*.046,y0+2.552,14.5,1.52,.232,navy,s*Math.PI/2,white)
 }
 // Crisp riveted bronze-and-amber framing around TIDE WAY & STAFF ONLY housings.
 box(-29.24,3.606,11.99,.386,.442,2.16,petrol)
 box(-29.24,3.84,11.99,.40,.04,2.22,sun,true)
 box(-29.24,3.37,11.99,.40,.04,2.22,bronze)
 for(const x of [-28,-14]){
   box(x,2.552,14.5,.08,.268,1.58,sun,true)
   for(const tz of [-.78,.78])box(x,2.552,14.5+tz,.11,.29,.055,bronze)
 }
 // Left spiral pressure duct (z=14.2, y=3.52) with cobalt/amber riveted couplings & right conduit rack.
 for(let i=0;i<10;i++){
   const x=-31+i*3.1
   // Deep cobalt coupling collar with twin sunflower-amber flanged rings and radial silver bolts.
   rod([x-.135,3.52,14.2],[x+.135,3.52,14.2],.355,'#214496')
   for(const t of sides)rod([x+t*.11,3.52,14.2],[x+t*.155,3.52,14.2],.362,sun)
   for(let r=0;r<8;r++){
     const ang=r*tau/8
     gem(x,3.52+.365*cos(ang),14.2+.365*sin(ang),.032,.024,.024,navy,silver,white,5)
   }
   // Spiral seam bands along each ivory duct section.
   for(let j=1;j<=5;j++)if(x+j*.52<-1)rod([x+j*.52,3.52,14.2],[x+j*.52+.026,3.52,14.2],.309,'#88a0c8')
   // Right-side overhead riveted brass/steel pipe rack brackets & orange/amber pipe collars (all y>=3.12).
   box(x,3.216,9.78,.12,.095,1.34,navy)
   box(x,3.165,9.78,.13,.028,1.36,bronze)
   box(x,3.29,10.43,.115,.24,.08,sun)
   for(const [pz,py,pr,pc] of [[9.34,3.45,.155,cobalt],[9.66,3.42,.108,teal],[9.94,3.40,.088,sun],[10.20,3.38,.118,red]]){
     rod([x-.07,py,pz],[x+.07,py,pz],pr,pc)
     rod([x-.09,py,pz],[x-.06,py,pz],pr*1.12,lemon)
     rod([x+.06,py,pz],[x+.09,py,pz],pr*1.12,bronze)
   }
 }
 // Warm amber reflector strip along the underside of the high right cable tray (y=3.01, clear of all headroom).
 box(-17,3.005,9.62,33,.022,.16,lemon,true)

 // ============================================================================
 // 3. HERO BIOLUMINESCENT TIDEKEEPER CURRENT VANE OVERHEAD (lidB + glassLid)
 // ============================================================================
 // Local u points across the vault, v down the passage; rides cleanly inside the
 // rib depth so the steel arches at -29.24 and -24.77 genuinely frame & occlude it.
 function keeper(u,v,h=0){return wave(-27.22+v,11.67-u+.21*v,.116+h)}
 const hull=['#10237d','#1c45c0','#0830a8','#162282','#1462f5','#286be0','#1338cc','#18a0ff']
 // 8 sweeping translucent cyan/turquoise blade fins fanning gracefully back into the next bay.
 for(let j=0;j<8;j++){
   const blade=(i,o)=>{
     const t=i/7
     return keeper(-.62-t*(1.62+.46*sin(j*2.1)),(j-3.5)*(.11+.66*t)+.34*sin(4.8*t+j*.55)+o*.28*sin(Math.PI*t),j*.004+.014*(1-Math.abs(o)))
   }
   for(let i=0;i<7;i++){
     quad(blade(i,-1),blade(i+1,-1),blade(i+1,0),blade(i,0),teal,ice,foam,'#20a8c2')
     quad(blade(i,0),blade(i+1,0),blade(i+1,1),blade(i,1),ice,teal,'#0d528a','#1882ab')
     quad(blade(i,-1.02),blade(i+1,-1.02),blade(i+1,-1.17),blade(i,-1.17),i%2?sun:lemon,white,sun,lemon)
     if(i>1&&j%2===0)gQuad(glassLid,blade(i,-.85),blade(i+1,-.85),blade(i+1,.85),blade(i,.85),aqua,foam,ice,teal)
   }
 }
 // Branching coral-red & persimmon reef fronds tucked behind the Tidekeeper's eye (matching 09.png!).
 for(let f=0;f<5;f++){
   const ang=-.55+f*.32,len=.55+.26*(f%2)
   const b0=keeper(-.72-.08*f,-.26+.28*f,.108),b1=keeper(-.72-len*cos(ang),-.26+.28*f+len*sin(ang),.102)
   const b2=keeper(-.72-.55*len*cos(ang+.25),-.26+.28*f+.55*len*sin(ang+.25)+.14,.104)
   tri(b0,b1,b2,rust,red,pink)
   tri(b2,b1,keeper(-.72-.88*len*cos(ang-.2),-.26+.28*f+.88*len*sin(ang-.2)-.08,.100),pink,lemon,amber)
 }
 // 20-sided jewel-faceted cobalt body shell + bioluminescent aqua flank spots.
 const ring=(i,t)=>keeper(1.18*t*cos(i*tau/20),1.52*t*sin(i*tau/20)+.24*t*cos(i*tau/20),.11-.059*t)
 for(let i=0;i<20;i++){
   const c=hull[i%8]
   tri(keeper(0,0,.11),ring(i,.68),ring(i+1,.68),'#061c7c',hull[(i+1)%8],c)
   quad(ring(i,.68),ring(i,1),ring(i+1,1),ring(i+1,.68),c,i<10?ice:'#1056e0',hull[(i+3)%8],c)
 }
 for(let d=0;d<6;d++){
   const u=-.52+.24*d,v=-.78+.22*d
   disk(keeper(u,v,.118),[.065,0,0],[0,0,.052],foam,aqua,7)
 }
 // Expressive glowing golden almond eyes + dark brow rim + sparkling white/aqua glints.
 for(const s of sides){
   const p=s<0?-.35:.86,w=s<0?.41:.132
   const eye=(i,t,h)=>keeper(p+w*t*cos(i*tau/16),.08+.62*t*sin(i*tau/16)-.28*s*t*cos(i*tau/16),h)
   for(let i=0;i<16;i++){
     quad(eye(i,1.15,.123),eye(i+1,1.15,.123),eye(i+1,1,.123),eye(i,1,.123),ink,navy,lemon,sun)
     quad(eye(i,1,.123),eye(i+1,1,.123),eye(i+1,.52,.126),eye(i,.52,.126),white,i<8?white:lemon,sun,'#fa8c13')
     tri(eye(i,.52,.126),eye(i+1,.52,.126),keeper(p,.08,.13),i<8?rust:'#f99516',bronze,'#5c1f29')
   }
   disk(keeper(p-w*.36,-.15,.142),[.102,0,0],[0,0,.052],white,white,7)
   disk(keeper(p+w*.24,.22,.142),[.045,0,0],[0,0,.032],foam,ice,6)
 }
 // Joyful laughing notch mouth with coral-pink tongue.
 tri(keeper(.245,.36,.123),keeper(.659,.322,.123),keeper(.49,.86,.123),ink,ink,rust)
 tri(keeper(.354,.598,.129),keeper(.586,.529,.129),keeper(.49,.86,.129),pink,'#ffb65f',red)

 // ============================================================================
 // 4. ENAMEL PAVING, CAUSTICS, BOLLARDS, PAW-PRINTS & STEP LIGHTS (shellB)
 // ============================================================================
 // Stay strictly below underway.mjs's +4 mm lane markings (top at 0.131..0.139)
 // so both chevron tracks, white center dashes, and yellow borders stay 100% crisp.
 geo=base;ctx.group('shellB')
 for(let i=0;i<17;i++){
   const a=-33.6+1.96*i
   for(let l=0;l<2;l++){
     const z=9+1.5*l,y=.1283
     const A=i%3?'#2c324e':'#363654',B=l?'#3e5476':'#5b4664'
     quad([a,y,z],[a+1.946,y,z],[a+1.946,y,z+1.49],[a,y,z+1.49],A,B,A,navy)
     tri([a+.09,.1286,z+.22],[a+.79,.1286,z+.54],[a+1.86,.1286,z+.93],B,l?'#4b7292':'#775a70',A)
   }
   if(i>0){
     const x=a-.06
     // Pale ivory anti-slip island walking slabs with warm apricot & aqua caustic net facets.
     quad([x,.242,12.5],[x+1.942,.242,12.5],[x+1.942,.242,15.84],[x,.242,15.84],'#c2987c','#ffe9c2','#bce0ec','#8c809e')
     for(let j=0;j<4;j++){
       const z=12.66+.77*j,p=x+.14+.38*(j%2)
       tri([p,.244,z],[p+.94,.244,z+.46],[p+.56,.244,z+.33],foam,'#ffe2b8',white)
       tri([p+.94,.244,z+.46],[p+1.26,.244,z+.15],[p+1.30,.244,z+.09],white,'#fad4a2',foam)
     }
     // Glowing recessed amber kerb step-light in a beveled dark-bronze frame.
     box(x+.8,.265,12.425,.315,.025,.092,navy)
     box(x+.8,.276,12.425,.265,.016,.070,amber,true)
     box(x+.8,.282,12.425,.21,.010,.048,white,true)
     if(i<8)gQuad(glassBase,[x+.52,.285,12.34],[x+1.08,.285,12.34],[x+1.08,.285,12.54],[x+.52,.285,12.54],lemon,amber,amber,lemon)
   }
 }
 // Stout chamfered octagonal amber bollards with bolted slate flanges, reflective ivory
 // cuffs, glowing lemon dome tops & crisp grounded cast shadows (spend detail on near ones!).
 for(let x=-30.8;x<0;x+=2.4)for(const z of [12.51,15.84]){
   const near=x<-18
   shade(x+.085,.248,z,.32,.158,'#422c48','#866d74')
   lathe(x,.24,z,[
     [0,.172,ink],[.072,.172,navy],[.086,.160,'#3b4668'],[.096,.122,silver],
     [.108,.110,bronze],[.695,.110,sun],[.70,.114,white],[.872,.114,'#fff2d6'],
     [.876,.110,amber],[1.00,.110,sun],[1.055,.068,lemon],[1.068,0,white]
   ],8,1,Math.PI/8)
   // 4 corner anchor bolts on foreground flanged bases, 2 on distant ones.
   if(near){
     for(const sx of sides)for(const sz of sides)gem(x+sx*.122,.326,z+sz*.122,.018,.024,.018,navy,silver,white,5)
   }else{
     for(const s of sides)gem(x+s*.137,.326,z,.015,.021,.018,navy,silver,white,5)
   }
 }
 // Crisp cobalt-and-aqua 3-toe alien paw-prints leading along the foreground island walk.
 for(let i=0;i<6;i++){
   const x=-29.45+i*.43,z=12.88+(i%2)*.29
   shade(x,.247,z,.112,.075,'#0b3e7c',petrol,10)
   shade(x,.2485,z,.078,.050,'#1776b8',aqua,8)
   for(let j=-1;j<=1;j++){
     shade(x+.128,.247,z+j*.058,.048,.026,'#0b3e7c',petrol,8)
     shade(x+.128,.2485,z+j*.058,.030,.016,'#1776b8',aqua,6)
   }
 }

 // ============================================================================
 // 5. DEEP BRASS-RIVETED WALL PORTHOLES & WARM BULKHEAD SCONCES (shellB)
 // ============================================================================
 // Set portholes into SOLID masonry only! Never block the open north pump plaza (x=-38..-8, z=18).
 // dir=+1 faces +z (south wall & cart prow); dir=-1 faces -z (solid north wall x=-8..0).
 function port(x,z,y,r,dir=1,flow=false){
   const d=v=>z+dir*v
   rod([x,y,d(-.042)],[x,y,d(.026)],r,navy)
   const face=(off,s,A,B,n=18)=>disk([x,y,d(off)],[r*s,0,0],[0,r*s,0],A,B,n)
   // Beveled outer bronze-to-amber brass flange + dark inner recess + sapphire-to-turquoise water depth.
   face(.028,1.02,bronze,sun,18)
   face(.031,.88,sun,lemon,18)
   face(.033,.80,ink,navy,18)
   face(.036,.72,flow?teal:'#066ec8','#0a2d62',18)
   face(.038,.56,flow?aqua:'#10a6e4','#074d96',16)
   // 12 raised specular silver bolts around the brass ring + swirling cyan water ribbons.
   for(let i=0;i<12;i++){
     const t=i*tau/12
     disk([x+.90*r*cos(t),y+.90*r*sin(t),d(.040)],[r*.052,0,0],[0,.052*r,0],white,navy,6)
     const p=(j,s)=>[x+s*r*cos(j*tau/12),y+s*r*sin(j*tau/12),d(.042)]
     quad(p(i,.44),p(i+1,.44),p(i+1,.47+.12*sin(2*t)**2),p(i,.47+.12*sin(t)**2),ice,foam,teal,foam)
   }
   if(flow){
     // Tide-wave / twin-sail emblem inside the cart prow badge.
     tri([x-r*.32,y-r*.112,d(.048)],[x+.043,y+.437*r,d(.048)],[x-.027,y-.087*r,d(.058)],red,white,pink)
     tri([x+.28*r,y-r*.086,d(.049)],[x+.049,y+.393*r,d(.049)],[x-.017,y-.087*r,d(.057)],pink,white,'#dc2056')
   }else{
     // Rising bubbles + a tiny glowing sea-fish glint swimming inside the porthole!
     for(let i=0;i<7;i++){
       const bx=x+r*(.26*sin(i*2.1)),by=y+r*(.15*i-.40),br=r*(.036+.024*(i%3))
       disk([bx,by,d(.045)],[br,0,0],[0,br*1.12,0],aqua,foam,6)
       disk([bx-.25*br,by+.28*br,d(.047)],[.35*br,0,0],[0,.35*br,0],white,white,5)
     }
     tri([x-.28*r,y+.08*r,d(.046)],[x+.12*r,y+.18*r,d(.046)],[x+.08*r,y-.04*r,d(.046)],lemon,aqua,foam)
     tri([x+.10*r,y+.07*r,d(.046)],[x+.30*r,y+.17*r,d(.046)],[x+.28*r,y-.05*r,d(.046)],aqua,white,ice)
     // Translucent diagonal glass specular reflection band.
     gQuad(glassBase,[x-.42*r,y-.22*r,d(.050)],[x+.22*r,y+.46*r,d(.050)],[x+.36*r,y+.34*r,d(.050)],[x-.28*r,y-.34*r,d(.050)],white,foam,ice,foam)
   }
 }
 // South wall solid masonry piers between the three turnouts.
 for(const [a,b] of [[-34,-31],[-26,-21],[-14,-9],[-4,-.5]]){
   const x=(a+b)*.5
   quad([a,1.615,9.149],[b,1.615,9.149],[b,3.1,9.149],[a,3.1,9.149],'#595675','#615773','#2a3752',navy)
   for(const t of [x-.89,x+.89])if(Math.abs(t-Math.round(t/6)*6)>.7)port(t,9.195,2.281,.614,1)
   for(const t of [a+.21,b-.21]){
     box(t,2.27,9.17,.175,1.42,.095,navy)
     box(t,2.42,9.228,.112,.38,.052,lemon,true)
     box(t,2.63,9.23,.145,.045,.085,bronze)
     box(t,2.21,9.23,.145,.045,.085,bronze)
     tri([t,2.22,9.23],[t-.26,1.60,9.23],[t+.26,1.60,9.23],lemon,'#8a6356','#5c4865')
   }
 }
 // Warm golden-aqua caustic ripples dancing across the cropped near-right foreground wall pier!
 for(let c=0;c<4;c++){
   const cx=-32.9+.48*c,cy=1.18+.42*(c%2)
   gTri(glassBase,[cx,cy,9.215],[cx+.36,cy+.34,9.215],[cx+.24,cy-.12,9.215],lemon,white,sun)
 }
 // Solid north masonry span x=-8..0 (z=17.81, facing -z, clear of pilaster at x=-6 and north plaza!).
 quad([-8,1.615,17.84],[0,1.615,17.84],[0,3.1,17.84],[-8,3.1,17.84],'#595675','#615773','#2a3752',navy)
 for(const t of [-4.2,-1.8])port(t,17.81,2.281,.614,-1)
 for(const t of [-7.7,-2.9,-.4]){
   box(t,2.27,17.82,.17,1.41,.09,navy)
   box(t,2.42,17.76,.105,.37,.045,lemon,true)
   tri([t,2.22,17.75],[t-.24,1.62,17.75],[t+.24,1.62,17.75],lemon,'#8a6356','#5c4865')
 }

 // ============================================================================
 // 6. RIGHT TURNOUT LIGHTBOXES (01, 02, 03), BAY LIGHTING & SUPPLY CUBBIES
 // ============================================================================
 const digits=['abcedf','bc','abged','abgcd']
 const edges={a:[0,1],b:[.64,.5],c:[.64,-.5],d:[0,-1],e:[-.64,-.5],f:[-.64,.5],g:[0,0]}
 for(const [a,b,n] of [[-31,-26,1],[-21,-14,2],[-9,-4,3]]){
   const x=a+.89,h=2.684,z=9.363
   box(x,2.90,9.242,.13,.28,.32,navy)
   box(x,2.98,9.242,.16,.05,.35,bronze)
   rod([x-.072,h,z],[x+.072,h,z],.294,bronze)
   for(const s of sides){
     for(const [d,r,A,B] of [[.073,.290,sun,amber],[.075,.242,white,lemon]])disk([x+s*d,h,z],[0,r,0],[0,0,r],A,B,16)
     for(let j=0;j<2;j++)for(const seg of digits[j?n:0]){
       const [u,v]=edges[seg],X=x+s*.079,Y=h+v*.092,Z=z+s*((j-.5)*.158+u*.078)
       const w=u?.015:.061,H=u?.051:.014
       quad([X,Y-H,Z-w],[X,Y+H,Z-w],[X,Y+H,Z+w],[X,Y-H,Z+w],ink)
     }
   }
   // Status beacon jewel (bright emerald green for open 01/03, coral pink for busy 02) + glow halo.
   const stCol=n===2?pink:'#24ffaa'
   box(x,2.669,9.166,.105,.142,.325,navy)
   gem(x,2.703,9.712,.064,.076,.068,petrol,stCol,white,10)
   box(x,2.703,9.627,.082,.066,.16,navy)
   gDisk(glassBase,[x-.01,2.703,9.715],[0,.145,0],[0,0,.145],white,stCol,10)
   // Warm amber jamb sconces & recessed yellow pullout guide strips.
   for(const t of [a+.23,b-.23]){
     box(t,2.31,8.96,.098,.43,.122,bronze)
     box(t,2.31,9.025,.068,.32,.024,white,true)
     box(t,2.52,9.01,.112,.038,.09,navy)
     box(t,2.10,9.01,.112,.038,.09,navy)
     box(t,.034,8.34,.065,.006,1.31,sun,true)
   }
   // Warm overhead turnout light troffer & floor light pool.
   box((a+b)/2,2.83,8.476,b-a-.20,.122,.46,navy)
   box((a+b)/2,2.76,8.47,b-a-.46,.028,.25,'#fff4ba',true)
   shade((a+b)/2,.031,8.12,(b-a)*.48,.82,'#eeaa6c','#77607b',12)
 }

 // Marked left-island tote stacks + upgraded rotary tide-flow meter.
 for(const [x,z,m] of [[-25.2,13.8,3],[-23.6,14.5,2],[-21.8,13.9,3]]){
   shade(x,.246,z,.61,.40)
   for(let i=0;i<m;i++){
     for(const s of sides){
       box(x+s*.426,.45+i*.3,z,.050,.145,.125,navy)
       box(x+s*.450,.47+i*.3,z,.036,.11,.064,sun,true)
       box(x+s*.235,.445+i*.3,z-.32,.048,.13,.038,sun,true)
       box(x+s*.23,.48+i*.3,z-.32,.122,.045,.038,lemon)
     }
     // Crisp miniature pink/gold sail emblem tag on the camera-facing west face of each chest.
     tri([x-.412,.34+i*.3,z-.08],[x-.412,.49+i*.3,z],[x-.412,.34+i*.3,z+.08],i%2?pink:sun,white,i%2?red:amber)
   }
 }
 // Bolted brass-and-navy pedestal carrying the rotary Tide-flow dial (normal to the lane).
 box(-25.62,.31,15.04,.44,.14,.38,navy)
 box(-25.62,1.166,15.04,.31,1.85,.265,navy)
 box(-25.59,1.87,15.05,.42,.27,.345,sun)
 for(const sz of sides)rod([-25.62,.42,15.04+sz*.18],[-25.62,1.82,15.04+sz*.18],.032,bronze)
 const dial=[-25.8,2.13,15.05]
 rod(dial,[-25.55,2.13,15.05],.438,navy)
 for(const [d,r,C,D] of [[.01,.425,bronze,sun],[.018,.375,sun,lemon],[.024,.338,teal,navy],[.032,.292,ice,petrol]]){
   disk(addScaled(dial,[-d,0,0]),[0,r,0],[0,0,r],C,D,20)
 }
 for(let i=0;i<15;i++){
   const p=(f,r)=>addScaled(dial,[-.038,r*sin(f*tau/15),r*cos(f*tau/15)])
   tri(p(i,.27),p(i,.33),p(i+.24,.315),ice,white,lemon)
   if(i%3===0)disk(addScaled(dial,[-.020,.398*sin(i*tau/15),.398*cos(i*tau/15)]),[0,.022,0],[0,0,.022],white,silver,6)
 }
 tri([-25.86,2.04,15.20],[-25.86,2.37,15.03],[-25.89,2.04,15.03],red,white,pink)
 tri([-25.86,2.04,14.88],[-25.86,2.37,15.02],[-25.89,2.04,15.02],pink,lemon,'#e31d72')

 // ============================================================================
 // 7. RIGHT BAY 01 COLOR-CODED SUPPLY CUBBIES & CLEAR-DOMED SAIL IMPELLERS
 // ============================================================================
 // Latched onto the T-1 cargo niche (z=7.99, cleanly recessed behind z=9.0!).
 const cx=-28.5
 shade(cx,.04,7.633,1.48,.62,'#11162d',navy)
 // Heavy navy/orange service plinth with glowing amber work-strips and corner lift pads.
 box(cx,.218,7.99,2.48,.148,.21,ink)
 box(cx,.387,7.99,2.38,.245,.19,'#f88924')
 box(cx,.517,7.994,2.46,.042,.19,lemon,true)
 for(const s of sides){
   const x=cx+s*.973
   box(x,.37,8.096,.235,.165,.055,bronze)
   box(x,.38,8.132,.176,.106,.032,white,true)
   box(x,.175,8.034,.288,.038,.078,ice,true)
   shade(x,.043,8.047,.30,.24,ice,petrol)
   gDisk(glassBase,[x,.052,8.047],[.36,0,0],[0,0,.28],aqua,teal,10)
   for(const t of sides){
     const X=cx+s*(.52+.28*t)
     box(X,.281,8.11,.086,.202,.068,navy)
     box(X,.345,8.138,.104,.070,.042,sun,true)
   }
 }
 port(cx,8.098,.375,.176,1,true)
 // Three brightly lit color-coded vertical supply cubbies (coral-pink, sea-teal, royal-lavender)
 // topped by a padded display shelf holding 3 luminous triangular sail impellers in clear dome covers!
 const cubbyCols=[
   ['#f04c7e','#ff8ab0','#a0204d'],
   ['#0db5b8','#64f2ec','#096472'],
   ['#9460e2','#cfa8ff','#4f2d8c']
 ]
 const sailCols=[pink,amber,lemon]
 for(let i=-1;i<=1;i++){
   const x=cx+i*.59,y=1.01,z=8.045
   const [cMid,cHi,cLo]=cubbyCols[i+1],sCol=sailCols[i+1]
   // Crisp color-coded vertical storage locker with top rim, recessed front trim & yellow handle bar.
   cbox(x,y-.03,z+.02,.52,.78,.20,.025,cHi,cMid,cLo,cMid)
   box(x,y+.35,z+.05,.545,.065,.22,cHi)
   box(x,y-.39,z+.06,.54,.082,.18,navy)
   box(x,y-.355,z+.155,.15,.102,.048,sun,true)
   box(x,y+.02,z+.145,.26,.042,.042,lemon,true)
   // Upper padded display shelf & luminous faceted triangular sail-impeller under a clear dome guard!
   box(x,y+.45,z+.04,.55,.046,.24,navy)
   box(x,y+.48,z+.06,.48,.025,.19,silver)
   const sy=y+.50,sz=z+.07
   for(const s of sides){
     tri([x+s*.195,sy+.02,sz],[x+.012,sy+.42,sz+.01],[x,sy+.01,sz+.095],sCol,white,s<0?sCol:amber)
     tri([x+s*.18,sy+.01,sz],[x,sy+.01,sz-.075],[x+.012,sy+.42,sz+.01],cLo,sCol,white)
   }
   // Faceted clear translucent dome cover framing each sail impeller (glassBase).
   const dPts=(h,r)=>Array.from({length:6},(_,k)=>[x+r*cos(k*tau/6),sy+h,sz+r*.62*sin(k*tau/6)])
   const d0=dPts(.01,.235),d1=dPts(.35,.225),d2=dPts(.48,.125)
   for(let k=0;k<6;k++){
     const n=(k+1)%6
     gQuad(glassBase,d0[k],d0[n],d1[n],d1[k],foam,ice,white,foam)
     gQuad(glassBase,d1[k],d1[n],d2[n],d2[k],white,foam,foam,ice)
     gTri(glassBase,d2[k],d2[n],[x,sy+.51,sz],white,foam,foam)
   }
   // Slim chrome dome-frame ribs catching the bay light.
   for(const s of sides)rod([x+s*.23,sy+.01,sz+.06],[x+s*.18,sy+.44,sz+.06],.010,foam,true)
 }
 // Yellow cargo latch lever (where the lavender crew member's hand rests) + curved magnetic charging cord.
 box(-27.82,.388,8.166,.21,.31,.122,navy)
 rod([-27.83,.379,8.25],[-27.83,.755,8.25],.034,sun,true)
 rod([-27.95,.75,8.25],[-27.58,.75,8.25],.038,sun,true)
 box(-29.49,.33,8.17,.24,.20,.14,navy)
 const cord=[[-29.485,.329,8.228],[-29.565,.25,8.292],[-29.776,.083,8.288],[-30.17,.091,8.08],[-30.57,.32,7.66],[-30.807,.694,7.62]]
 for(let i=1;i<cord.length;i++)rod(cord[i-1],cord[i],.038,i===1?ice:sun)
 box(-30.813,.695,7.62,.15,.40,.36,petrol)
 box(-30.724,.695,7.62,.045,.22,.225,ice,true)

 // ============================================================================
 // 8. HERO COMPACT AUTONOMOUS FREIGHT HOVER-TUG (westbound lane, 100% in-lane!)
 // ============================================================================
 // Gliding west (-x) toward camera cleanly inside its westbound lane (z=10.78..11.70,
 // leaving centerline z=10.5, right passing lane z=9..10.5, yellow border z=11.88,
 // foreground -28 chevron, and -24 chevron 100% clear!).
 {
   const tx=-25.85,tz=11.24
   // Grounded dark shadow + twin glowing electric-aqua hover light puddles (below 0.131 chevron height!).
   shade(tx,.1291,tz,.72,.44,'#0d1229','#202a4a',14)
   for(const sx of sides)for(const sz of sides){
     shade(tx+sx*.44,.1294,tz+sz*.27,.20,.15,foam,aqua,10)
     gDisk(glassBase,[tx+sx*.44,.134,tz+sz*.27],[.28,0,0],[0,0,.22],white,aqua,10)
     // Twin stacked glowing aqua hover-skid lift coils suspended cleanly off the asphalt!
     coil(tx+sx*.44,.185,tz+sz*.27,.145,.115,.020,8,aqua,white)
     coil(tx+sx*.44,.232,tz+sz*.27,.130,.102,.018,8,ice,foam)
     // Dark-navy magnetic emitter shroud above each coil.
     lathe(tx+sx*.44,.25,tz+sz*.27,[[0,.12,ink],[.04,.13,navy],[.07,.09,petrol]],8,.82)
   }
   // Thick rubberized navy lower rub-skirt + chamfered tangerine-orange autonomous tug hull.
   cbox(tx,.335,tz,1.34,.11,.92,.028,navy,ink,'#0e1022',navy)
   cbox(tx,.475,tz,1.28,.22,.86,.038,lemon,amber,bronze,'#ff8c20')
   // Crisp sunflower-gold top rub-rail rim wrapping the cargo deck.
   box(tx,.592,tz,1.22,.034,.82,lemon,true)
   // Front prow details (facing camera at x = tx - 0.64): paired glowing square headlamps + round Tide badge!
   for(const sz of sides){
     box(tx-.645,.465,tz+sz*.275,.045,.135,.155,rust)
     box(tx-.665,.465,tz+sz*.275,.022,.092,.112,white,true)
     gDisk(glassBase,[tx-.678,.465,tz+sz*.275],[0,.125,0],[0,0,.135],white,lemon,8)
     // Rear cherry-red tail lamps (x = tx + 0.645).
     box(tx+.645,.465,tz+sz*.26,.040,.105,.125,ink)
     box(tx+.662,.465,tz+sz*.26,.020,.072,.092,red,true)
   }
   // Round Tide-wave emblem centered on the front prow.
   disk([tx-.652,.465,tz],[0,.108,0],[0,0,.108],bronze,sun,14)
   disk([tx-.657,.465,tz],[0,.086,0],[0,0,.086],navy,petrol,12)
   tri([tx-.662,.435,tz-.055],[tx-.662,.515,tz+.008],[tx-.662,.440,tz+.060],aqua,white,foam)
   tri([tx-.664,.420,tz-.045],[tx-.664,.462,tz+.018],[tx-.664,.422,tz+.052],teal,ice,aqua)
   // Two squat strapped sea-teal lockboxes perched side-by-side on the cargo deck.
   for(const sz of sides){
     const cz=tz+sz*.215
     cbox(tx+.02,.815,cz,.82,.42,.38,.026,'#3cccd8','#0f8b9e','#074f68','#149cb0')
     // Stepped lid rim & corner guards
     cbox(tx+.02,1.035,cz,.86,.065,.41,.018,'#6ef2f8','#13a0b2','#0a5d76','#1bb2c4')
     // Contrasting sunflower-yellow over-center clamp latches (front & sides) + dark cinch strap.
     box(tx-.395,.88,cz,.045,.13,.085,sun,true)
     box(tx-.405,.96,cz,.052,.048,.105,lemon,true)
     box(tx+.02,.82,cz+sz*.195,.54,.035,.028,navy)
     for(const sx of [-.22,.22])box(tx+sx,.86,cz+sz*.198,.065,.11,.034,sun,true)
     // Top carry handle
     rod([tx-.12,1.085,cz],[tx+.16,1.085,cz],.020,navy)
     for(const hx of [-.12,.16])rod([tx+hx,1.06,cz],[tx+hx,1.085,cz],.018,sun)
     // Tiny crisp sail stencil decal on the camera-facing front of each teal crate (gold on left, coral-pink on right).
     const sc=sz>0?sun:pink,sc2=sz>0?amber:red
     tri([tx-.396,.71,cz-.075],[tx-.396,.83,cz-.008],[tx-.396,.71,cz+.012],sc,white,sc2)
     tri([tx-.396,.71,cz+.016],[tx-.396,.81,cz+.002],[tx-.396,.71,cz+.072],sc2,lemon,sc)
   }
 }

 // ============================================================================
 // 9. TWO EXPRESSIVE ALIEN CREW MEMBERS (STRICTLY IN peopleB!)
 // ============================================================================
 // Both workers face across the lane, turned slightly toward oncoming traffic.
 // Every figure, tool, wand, tablet, goggle & belt charm lives inside peopleB
 // so the people toggle hides them cleanly!
 ctx.group('peopleB');geo=staff
 function worker(x,y,z,loader){
   const s=loader?-1:1,a=loader?.694:.78,b=Math.sqrt(1-a*a)
   const P=(u,h,v)=>[x+s*b*u-a*v,y+h,z-a*u-s*b*v]
   const U=(u,h=0)=>[s*b*u,h,-a*u],H=h=>[0,h,0]
   const head=loader?'#d89efc':'#ff9863',light=loader?'#ffe8ff':'#ffe888',fin=loader?'#7448d2':'#eb2f38',shadow=loader?'#8b50a0':'#cc4060'
   const suit=loader?'#592e6e':'#1b5c9e',trim=loader?'#b26ec0':'#3692cf',coat=loader?sun:'#2486c2',lo=loader?'#391c4a':'#162d5e'
   const g=(u,h,v,W,R,D,A,B=A,C=B,n=8)=>gem(...P(u,h,v),W,R,D,A,B,C,n)
   const line=(p,q,r,C)=>rod(P(...p),P(...q),r,C,true)
   const mark=(u,h,v,w,r,A,B=A,n=9)=>disk(P(u,h,v),U(w),H(r),A,B,n)
   shade(x,y+.008,z,.54,.34,'#18112e','#614264',12)
   // Legs, knee cuffs & grounded chunky work boots.
   for(const k of sides){
     const boot=k*(loader?.145:.208),knee=[k*.138,.338,.066]
     line([k*.112,.634,-.024],knee,.102,suit)
     line(knee,[boot,.150,0],.090,lo)
     g(...knee,.098,.076,.102,lo,trim,sun,7)
     line([boot,.134,.009],[boot,.208,.018],.096,sun)
     g(boot,.088,.050,.118,.084,.145,ink,lo,'#7d6b8e',8)
     g(boot,.044,.056,.126,.045,.162,ink,'#24223a','#24223a',8)
   }
   // Torso, high-vis safety vest / reflective straps, utility belt & buckle.
   g(.008,.542,-.008,.230,.172,.170,lo,suit,trim,9)
   g(.033,.774,.007,loader?.266:.230,.284,.195,lo,coat,loader?lemon:trim,10)
   for(const k of sides){
     line([.028+k*.138,.928,.138],[.028+k*.104,.664,.164],.028,lemon)
     if(loader)line([.028+k*.16,.80,.15],[.028+k*.15,.68,.158],.024,white)
   }
   line([.032,.678,0],[.035,.728,.002],.218,loader?white:sun)
   line([.03,.578,.004],[.03,.642,.006],.218,ink)
   mark(.022,.612,.226,.062,.039,lemon,sun,6)
   g(.053,.980,.027,.156,.096,.145,lo,navy,suit,8)
   // Sculpted swept-back head fins (3 hot-vermilion axolotl blades for coral tech;
   // 2 long folded periwinkle rabbit-petal ears with pale-lilac inner plane for lavender crew!).
   if(loader){
     for(let i=0;i<2;i++){
       const u=s*(i===1?.10:-.04),h=1.34+i*.042
       const A=P(u,h,.02),B=P(-s*.54-.03*i,1.19+i*.22,-.28),C=P(-s*.30,h+.145,-.12),D=P(-s*.27,h-.075,-.175),E=P(-s*.32,h+.062,.035)
       tri(A,C,E,light,head,light);tri(A,D,E,fin,shadow,head)
       tri(B,E,C,fin,head,light);tri(B,E,D,shadow,fin,head);tri(A,C,D,fin,head,fin);tri(B,C,D,shadow,fin,fin)
     }
   }else{
     for(let i=0;i<3;i++){
       const u=s*(i===1?.10:-.042),h=1.32+i*.048
       const A=P(u,h,.01),B=P(-s*.58-.025*i,1.16+i*.20,-.26),C=P(-s*.31,h+.135,-.115),D=P(-s*.27,h-.068,-.17),E=P(-s*.33,h+.066,.020)
       tri(A,C,E,shadow,light,head);tri(A,D,E,fin,shadow,head)
       tri(B,E,C,fin,head,light);tri(B,E,D,shadow,fin,head);tri(A,C,D,fin,red,fin);tri(B,C,D,shadow,red,fin)
     }
   }
   // Expressive faceted head, glossy dark oval eyes with twin catchlights, rosy cheeks & joyful grin.
   const u=.049
   g(u,1.242,.059,.292,.262,.290,shadow,head,light,12)
   for(const k of sides){
     const e=u+k*.128
     g(e,1.268,.302,.072,.094,.060,navy,ink,'#532d72',9)
     g(e-.016,1.308,.358,.023,.027,.022,white,white,white,6)
     g(e+.019,1.244,.356,.013,.012,.013,ice,foam,white,5)
     mark(u+k*.194,1.176,.256,.050,.020,shadow,pink,8)
   }
   const mouth=(u1,h)=>P(u+u1,1.140+h,.348-.38*Math.abs(u1))
   tri(mouth(-.088,.020),mouth(.086,.034),mouth(.006,-.064),ink,ink,'#691543')
   tri(mouth(-.040,-.012),mouth(.050,-.006),mouth(.006,-.064),pink,'#ff8a79',pink)
   // Iconic smiling golden cog crew patch on the camera-facing shoulder sleeve.
   const patch=(pu,ph,pv)=>{
     for(let i=0;i<8;i++)mark(pu+.068*cos(i*tau/8),ph+.068*sin(i*tau/8),pv,.018,.018,sun,sun,5)
     mark(pu,ph,pv+.002,.066,.066,sun,lemon,10)
     for(const k of sides)mark(pu+k*.021,ph+.016,pv+.006,.008,.014,ink,ink,6)
     tri(P(pu-.035,ph-.009,pv+.006),P(pu+.035,ph-.009,pv+.006),P(pu,ph-.044,pv+.006),ink)
   }
   const arm=(k,elbow,hand)=>{
     line([.03+k*.174,.898,.03],elbow,.096,suit)
     line(elbow,hand,.075,trim)
     g(...elbow,.094,.089,.100,lo,suit,trim,8)
     g(...hand,.084,.084,.082,shadow,head,light,8)
     if(k===-s)patch(elbow[0],elbow[1]+.088,elbow[2]+.092)
   }
   if(loader){
     // Brass-and-amber brow goggles with sparkling turquoise lenses & white glints.
     line([-.128,1.448,.197],[.242,1.448,.197],.044,bronze)
     for(const k of sides){
       g(u+k*.110,1.446,.208,.098,.098,.096,bronze,sun,lemon,9)
       g(u+k*.110,1.448,.258,.078,.072,.070,navy,petrol,ice,8)
       mark(u+k*.110,1.468,.332,.040,.014,white,foam,6)
     }
     // Enthusiastic raised THUMBS-UP arm + cargo-latching hand + matching sail belt charm!
     arm(-1,[-.258,.812,.116],[-.412,1.068,.210])
     line([-.432,1.09,.205],[-.454,1.235,.190],.038,head)
     g(-.455,1.242,.189,.042,.044,.042,shadow,head,light,7)
     arm(1,[.316,.758,.115],[.430,.722,.242])
     tri(P(-.146,.594,.178),P(-.226,.434,.186),P(-.092,.452,.226),white,pink,red)
   }else{
     // Clipped dark-navy earset with golden ring & curved mic boom.
     g(-.206,1.262,-.028,.096,.128,.096,ink,navy,sun,8)
     mark(-.246,1.270,.052,.048,.068,sun,lemon,8)
     line([-.264,1.212,.005],[-.164,1.116,.256],.013,navy)
     g(-.162,1.114,.256,.034,.022,.028,ink,navy,sun,6)
     // Raised glowing emerald-green dispatch baton + handheld turquoise-screen reader tablet.
     arm(1,[.326,.892,.122],[.458,1.052,.278])
     line([.434,.974,.278],[.500,1.196,.278],.037,ink)
     line([.494,1.164,.278],[.586,1.495,.278],.046,'#28ff8c')
     line([.488,1.178,.322],[.580,1.480,.322],.014,white)
     g(.586,1.500,.278,.046,.046,.046,'#28ff8c',white,foam,6)
     arm(-1,[-.206,.704,.118],[-.096,.730,.294])
     const panel=(w,h,v,A,B)=>quad(P(-w,.782-h,v-.042),P(w,.782-h,v-.042),P(w,.782+h,v+.042),P(-w,.782+h,v+.042),A,A,B,B)
     panel(.114,.136,.356,ink,navy);panel(.092,.096,.364,teal,foam)
     // Tiny glowing amber status dot on the tablet corner.
     mark(.072,.682,.368,.014,.014,lemon,sun,6)
   }
 }
 worker(-27.96,.244,13.23,false)
 worker(-27.25,.033,8.421,true)

 // ============================================================================
 // 10. FLUSH VERTEX-COLORED MESH BATCHES (3 opaque + 2 translucent = +2 calls)
 // ============================================================================
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const [data,key,name] of [[base,'shellB','Tide Way • bays'],[staff,'peopleB','Dispatch and cargo'],[lid,'lidB','Pressure vault']]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   const o=new T.Mesh(g,mat);o.name=name;ctx.group(key).add(o)
 }
 const glassMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
 for(const [data,key,name] of [[glassBase,'shellB','Tide Way • glass'],[glassLid,'lidB','Pressure vault • glow']]){
   if(!data.p.length)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
   const o=new T.Mesh(g,glassMat);o.name=name;ctx.group(key).add(o)
 }
 // ============================================================================
 // 11. M13 GLAZED UTILITY TILE — STATIC EAST SERVICE WALL (shellB, +1 draw call)
 // ============================================================================
 // Clads the static Tide Pumps east service wall (x=-8.146, z=18.00..27.86, h=1.60..3.12)
 // directly visible from both roomUnder (hero center) and bohUnderway (left midground).
 // Uses ONLY the separated plain turquoise glazed ceramic field (ZERO false hazard stripes).
 // Sits 6 mm proud of underway.mjs's -8.14 wall body, cleanly behind the -8.16 cream reveal,
 // -8.17 Tide sector stripe/frieze, -8.50 pilasters (z=21, 27), pipe rack (h>=3.38) & cable tray.
 // Exact coursing: 1.52 m height = 8 full courses (0.19 m/course, 0.38 m/tile, 1:1 isotropic UV).
 {
   const wx=-8.146,z0=18.0,z1=27.86,h0=1.60,hm=2.36,h1=3.12,rep=1.52
   const uSpan=(z1-z0)/rep
   // Vertices in Three.js world space (X, y0+h, -z); +U runs north->south (+Z_three), +V runs up (+Y_three)
   // so T x B = (0,0,1) x (0,1,0) = (-1,0,0) inward normal facing west into Tide Pumps & Tide Way.
   const p=[],u=[],c=[],tc=new T.Color()
   const v=(z,h,uu,vv,col)=>{
     p.push(wx,y0+h,-z);u.push(uu,vv)
     tc.set(col).toArray(c,c.length)
   }
   // Two stacked strips (4 tris total, +1 draw call) for gentle top frieze & bottom trim contact AO.
   const bands=[[h0,hm,0,.5,'#dce6ee','#f6fafc'],[hm,h1,.5,1,'#f6fafc','#bcccd8']]
   for(const [ha,hb,va,vb,ca,cb] of bands){
     v(z1,ha,0,va,ca);v(z0,ha,uSpan,va,ca);v(z0,hb,uSpan,vb,cb)
     v(z1,ha,0,va,ca);v(z0,hb,uSpan,vb,cb);v(z1,hb,0,vb,cb)
   }
   const tg=new T.BufferGeometry()
   tg.setAttribute('position',new T.Float32BufferAttribute(p,3))
   tg.setAttribute('uv',new T.Float32BufferAttribute(u,2))
   tg.setAttribute('color',new T.Float32BufferAttribute(c,3))
   tg.computeVertexNormals()
   const tLoader=new T.TextureLoader()
   const loadTile=(url,cs)=>{
     const t=tLoader.load(url,requestRedraw)
     t.colorSpace=cs;t.wrapS=T.RepeatWrapping;t.wrapT=T.RepeatWrapping;t.anisotropy=4
     return t
   }
   const tileMat=new T.MeshStandardMaterial({
     color:'#dcdcdc',
     map:loadTile(m13TileBaseUrl,T.SRGBColorSpace),
     roughnessMap:loadTile(m13TileRoughUrl,T.NoColorSpace),
     normalMap:loadTile(m13TileNormUrl,T.NoColorSpace),
     normalScale:new T.Vector2(.55,.55),
     emissive:'#ffffff',emissiveIntensity:.54,
     roughness:1,metalness:.04,vertexColors:true,side:T.FrontSide
   })
   tileMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
   tileMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
   const tileMesh=new T.Mesh(tg,tileMat)
   tileMesh.name='Tide Way · glazed utility tile'
   ctx.group('shellB').add(tileMesh)
 }
 // ============================================================================
 // 12. M13F RUBBER SERVICE APRON — PUMP BAY FLOOR (shellB, +1 draw call)
 // ============================================================================
 // Pairs deep petrol slip-resistant rubber mats directly at the base of the M13
 // glazed utility tile east wall (x=-8.146), framing the PUMP service bay floor
 // (x=-19.32..-8.52, z=18.40..27.40, h=0.082 m above B, 2 mm above PUMP pad).
 // Strictly clear of Tide Way walkway (z<=18.00), orange border stripe (z<=17.96),
 // bollards (z=12.51/15.84), east/north pilasters (x=-8.50, z=27.50) & Night LEDs.
 // Isotropic 1.20 m repeat (2x2 mats = 0.60 m/mat, 9.0 x 7.5 repeats, 256px color).
 {
   const ax0=-19.32,ax1=-8.52,az0=18.40,az1=27.40,ah=.082,rep=1.20
   const xs=[ax0,(ax0+ax1)*.5,ax1],zs=[az0,(az0+az1)*.5,az1]
   // Soft architectural floor shading: brighter near south corridor opening, grounded AO along east/north walls.
   const shadeAt=(i,j)=>[
     ['#e8f3f8','#eef6fa','#ccdce4'],
     ['#d6e4ec','#dceaf0','#bccbd4'],
     ['#becdd6','#c4d2dc','#aab9c4']
   ][j][i]
   const p=[],u=[],c=[],tc=new T.Color()
   const v=(x,z,col)=>{
     p.push(x,y0+ah,-z);u.push((x-ax0)/rep,(z-az0)/rep)
     tc.set(col).toArray(c,c.length)
   }
   // 2x2 sub-grid (8 tris total, +1 draw call); CCW in (x, -z) yields exact upward normal (0, +1, 0).
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
     const xA=xs[i],xB=xs[i+1],zA=zs[j],zB=zs[j+1]
     const c00=shadeAt(i,j),c10=shadeAt(i+1,j),c11=shadeAt(i+1,j+1),c01=shadeAt(i,j+1)
     v(xA,zA,c00);v(xB,zA,c10);v(xB,zB,c11)
     v(xA,zA,c00);v(xB,zB,c11);v(xA,zB,c01)
   }
   const ag=new T.BufferGeometry()
   ag.setAttribute('position',new T.Float32BufferAttribute(p,3))
   ag.setAttribute('uv',new T.Float32BufferAttribute(u,2))
   ag.setAttribute('color',new T.Float32BufferAttribute(c,3))
   ag.computeVertexNormals()
   const aTex=new T.TextureLoader().load(m13RubberApronUrl,requestRedraw)
   aTex.colorSpace=T.SRGBColorSpace;aTex.wrapS=T.RepeatWrapping;aTex.wrapT=T.RepeatWrapping;aTex.anisotropy=4
   const apronMat=new T.MeshStandardMaterial({
     color:'#e4ecf0',map:aTex,
     roughness:.72,metalness:.04,
     emissive:'#ffffff',emissiveIntensity:.46,
     vertexColors:true,side:T.FrontSide,
     polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
   })
   apronMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
   apronMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
   const apronMesh=new T.Mesh(ag,apronMat)
   apronMesh.name='Tide Way · rubber service apron'
   ctx.group('shellB').add(apronMesh)
 }
 ctx.group('shellB')
}

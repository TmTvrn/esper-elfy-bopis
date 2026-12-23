import {word,rig,PI,STEEL,star} from './toy-display-kit.mjs'
import * as T from 'three'
import {cos,sin,V,ctx} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {skiffDeck} from './painted-surfaces.mjs'
import cloudRacersMark from '../../../../art-source/shelf-atlas/display-lab/prints/logos/cloud-racers.webp?inline'
import {requestRedraw} from '../../core/redraw.mjs'
import {thin} from '../../core/thin-mesh.mjs'

const logoArcForge=(g,w,h)=>{
 g.fillStyle='#16161c';g.fillRect(0,0,w,h);g.strokeStyle='#b8ff2a';g.lineWidth=10;g.beginPath();g.moveTo(w*.05,h*.7);g.lineTo(w*.36,h*.3);g.stroke()
 star(g,w*.1,h*.5,h*.22,'#b8ff2a',4,.25)
 word(g,'ARC',w*.3,h*.55,h*.5,'#b8ff2a','#16161c',6,'italic 800');word(g,'FORGE',w*.7,h*.55,h*.5,'#f1f1ea','#16161c',6,'700')
 g.fillStyle='#ff5a1f';for(let i=0;i<6;i++)g.fillRect(w*.56+i*w*.04,h*.88,w*.025,h*.05)
}
export const logoZoomkin=(g,w,h)=>{
 g.fillStyle='#0b1c66';g.fillRect(0,0,w,h);g.fillStyle='#2a6cff';g.beginPath();g.moveTo(0,h*.2);g.lineTo(w*.8,h*.2);g.lineTo(0,h*.8);g.fill()
 g.fillStyle='#ff5a1f';g.beginPath();g.moveTo(w,h*.1);g.lineTo(w*.5,h*.9);g.lineTo(w,h*.9);g.fill()
 word(g,'Zoomkin',w*.5,h*.5,h*.62,'#2a8cff','#ff5a1f',0,'italic 900');g.lineWidth=5;g.strokeStyle='#0b1c66';g.strokeText('Zoomkin',w*.5,h*.5)
 word(g,'Zoomkin',w*.5,h*.5,h*.62,'#3a9cff','#0b1c66',10,'italic 900')
}
export function hoverGear(g){
 const CX=33, CZ=63.4, GL='#50e8ff', HULL='#202d4a', CHINE='#172036'
 const ink='#18152d',petrol='#0c4660',teal='#13859e',blue='#2657b6',violet='#9451ec',
       orange='#ff7218',red='#ef263f',cream='#fff2d5',ice='#c5fffd',gold='#ffb02b',lime='#caff23'
 const f=rig(CX,0,CZ), top=.36, B=rig(CX,top,CZ), {K,M}=B
 const pos=[],rgb=[],idx=[],palette=new Map(),sides=[-1,1],tau=2*PI
 const paint=c=>{
  if(c.isColor)return c
  if(!palette.has(c))palette.set(c,new T.Color(c))
  return palette.get(c)
 }
 const mix=(a,b,k)=>paint(a).clone().lerp(paint(b),k)
 const dim=(a,k)=>paint(a).clone().multiplyScalar(k)
 function face(pts,...colors){
  const o=pos.length/3
  pts.forEach(([x,y,z],i)=>{
   const c=paint(colors[i]??colors[0])
   pos.push(x,y,-z);rgb.push(c.r,c.g,c.b)
   if(i>1)idx.push(o,o+i-1,o+i)
  })
 }
 const quad=(a,b,c,d,...cols)=>face([a,b,c,d],...cols)
 
 // Additive glow strips (one merged mesh): colour fades to black, so rings, cones and floor pools read as light without any sorting.
 const gp=[],gc=[],gi=[]
 const glowQuad=(a,b,c,d,ca,cb)=>{
  const o=gp.length/3,A=paint(ca),B=paint(cb)
  for(const [q,k] of [[a,A],[b,A],[c,B],[d,B]]){gp.push(q[0],q[1],-q[2]);gc.push(k.r,k.g,k.b)}
  gi.push(o,o+1,o+2,o,o+2,o+3)
 }
 const halo=(P,r0,r1,col,n=22,y=0)=>{
  const at=(r,t)=>P(r*cos(t),y,r*sin(t))
  for(let i=0;i<n;i++){const t=tau*i/n,u=tau*(i+1)/n;glowQuad(at(r0,t),at(r0,u),at(r1,u),at(r1,t),col,'#000000')}
 }
 const cone=(x,y0,z,r0,y1,r1,col,n=10)=>{
  for(let i=0;i<n;i++){
   const t=tau*i/n,u=tau*(i+1)/n
   glowQuad([x+r0*cos(t),y0,z+r0*sin(t)],[x+r0*cos(u),y0,z+r0*sin(u)],[x+r1*cos(u),y1,z+r1*sin(u)],[x+r1*cos(t),y1,z+r1*sin(t)],col,'#000000')
  }
 }
 function belt(a,b,col,hi=col,shine=0){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length,m=1-shine*(1+cos(tau*(i+.5)/a.length))*.5
   const c=shine?dim(col,m):col,d=shine?dim(hi,m):hi
   quad(a[i],a[j],b[j],b[i],c,c,d,d)
  }
 }
 // Low-sided sections with painted edge lighting. Round details use two rings and two poles.
 const lens=(p,x,y,z,w,h,d,c,n=7,glint=cream)=>{
  const a=aroundCircle(n,t=>p(x+.86*w*cos(t),y-.42*h,z+.86*d*sin(t)))
  const b=aroundCircle(n,t=>p(x+.85*w*cos(t+.23),y+.44*h,z+.85*d*sin(t+.23)))
  const base=mix(dim(c,.29),petrol,.14),light=mix(c,glint,.27)
  belt(a,b,c,light,.48)
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   face([p(x,y-h,z),a[i],a[j]],base,dim(c,.72),c)
   face([p(x,y+h,z),b[i],b[j]],light,c,light)
  }
 }
 const world=(x,y,z)=>[x,y,z]
 function bar(a,b,r,c,r2=r,n=5){
  const u=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const v=new T.Vector3(...(Math.abs(u.y)>.95?[1,0,0]:[0,1,0])).cross(u).normalize()
  const w=v.clone().cross(u)
  const end=(at,r)=>aroundCircle(n,t=>new T.Vector3(...at).addScaledVector(v,r*cos(t)).addScaledVector(w,r*sin(t)).toArray())
  const l=end(a,r),h=end(b,r2)
  belt(l,h,dim(c,.76),c,.48)
  face(l,c);face(h,mix(c,cream,.18))
 }
 const path=(points,r,col)=>points.slice(1).forEach((q,i)=>bar(points[i],q,r,col))
 function starlet(P,n=5,c=gold){
  const pt=i=>P(sin(i*PI/n)*(i%2?.41:1),cos(i*PI/n)*(i%2?.41:1),0)
  for(let i=0;i<2*n;i++)face([P(0,0,.1),pt(i),pt(i+1)],i%2?cream:c,c,i%2?c:dim(c,.62))
 }
 function cuboid(P,x,y,z,w,h,d,cSide,cTop=mix(cSide,cream,.24),cBot=dim(cSide,.52)){
  const hw=w*.5,hh=h*.5,hd=d*.5
  const b=[P(x-hw,y-hh,z-hd),P(x+hw,y-hh,z-hd),P(x+hw,y-hh,z+hd),P(x-hw,y-hh,z+hd)]
  const t=[P(x-hw,y+hh,z-hd),P(x+hw,y+hh,z-hd),P(x+hw,y+hh,z+hd),P(x-hw,y+hh,z+hd)]
  belt(b,t,cBot,cSide,.28);face(t,cTop);face(b.slice().reverse(),cBot)
 }
 function rim(P,profiles,n=14){
  let last
  for(const [r,h,c,hi] of profiles){
   const row=aroundCircle(n,t=>P(r*cos(t),h,r*sin(t)))
   if(last)belt(last,row,c,hi)
   last=row
  }
 }
 // Two recessed gold catches on each side of the indigo stage. Keep the SW step open.
 const ring=(r,y,n=32)=>aroundCircle(n,t=>f.W(r*cos(t),y,r*sin(t)))
 rim(f.W,[[2.44,.086],[2.38,.094,'#9242e8','#ff5ce6'],[2.32,.116,'#3a2268',ink],[2.29,.122,ink],[2.31,.163,'#433963','#9d80bb'],[2.31,.286,'#201d46','#514a86'],
    [2.35,.312,'#192348',blue],[2.33,.346,'#52b8ff',ice],[2.28,.364,GL,ice],[2.04,.364,GL,ice],[1.98,.352,blue,'#2d4a96'],[1.42,.352,'#362f64',CHINE]],32)
 face(ring(1.42,.352),CHINE)
 skiffDeck(CX,CZ,1.5,.3625)                                                   // painted planks inside the raised ring
 // Inner stepped glowing showroom deck tier, radial wing-rib grooves & neon magenta/cyan deck rim reflections.
 rim(f.W,[[1.96,.353],[1.91,.366,'#8d46e8','#ff66ea'],[1.84,.366,'#2b2554',CHINE],[1.52,.366,CHINE,'#1e2748']],32)
 for(let i=0;i<12;i++){
  const t=i*PI/6, t2=t+.045
  quad(f.W(1.46*cos(t),.368,1.46*sin(t)),f.W(1.86*cos(t),.368,1.86*sin(t)),f.W(1.86*cos(t2),.368,1.86*sin(t2)),f.W(1.46*cos(t2),.368,1.46*sin(t2)),'#181c36','#384d78','#48d0f2','#181c36')
 }
 // Painted neon reflection pools on the plinth deck under Arc Forge (lime/aqua) and Zoomkin (cyan/magenta).
 rim((u,h,v)=>f.W(-1.31+u,h,-.55+v),[[.62,.356],[.42,.358,'#25344f','#50d490'],[.18,.359,'#86ff62','#caff23']],14)
 rim((u,h,v)=>f.W(1.346+u,h,-.55+v),[[.66,.356],[.46,.358,'#3a2564','#4ad4ff'],[.18,.359,GL,ice]],14)
 for(let i=0;i<16;i++){
  const t=(i+.5)*PI/8
  const r=(u,y,d=2.319)=>f.W(d*cos(t+u),y,d*sin(t+u))
  quad(r(-.122,.175),r(.126,.175),r(.152,.262),r(-.096,.262),'#653cc4','#8c52f2','#f28cff','#9e62f4')
  quad(r(-.098,.205,2.326),r(.102,.205,2.326),r(.114,.234,2.326),r(-.084,.234,2.326),'#b86eff','#ff94f6','#ffffff','#d99cff')
  if(i%2&&i!==9){
   f.K('box',2.313*cos(t),.226,2.313*sin(t),.09,.264,.125,gold,false,0,t)
   f.K('box',2.291*cos(t),.365,2.291*sin(t),.145,.051,.17,'#ffc349',false,0,t)
   f.K('box',2.345*cos(t),.226,2.345*sin(t),.032,.14,.052,'#261e3e',false,0,t)
   f.K('seed',2.362*cos(t),.226,2.362*sin(t),.022,.038,.022,GL,true)
   f.K('seed',2.291*cos(t),.395,2.291*sin(t),.030,.022,.030,cream)
  }
 }
 // Stage-lamp bollards along the back half of the deck (front stays clear for Chrome Fang, the SW step stays open): faceted gem on a brass collar.
 for(let k=0;k<5;k++){
  const t=k*PI/4+.0,rr=2.16,bx=rr*cos(t),bz=rr*sin(t),gem=[GL,'#ff5ce6',gold,lime,'#9451ec'][k]
  bar(f.W(bx,.364,bz),f.W(bx,.60,bz),.065,CHINE,.05,6)
  bar(f.W(bx,.58,bz),f.W(bx,.64,bz),.085,gold,.07,6)
  lens(f.W,bx,.74,bz,.095,.1,.095,gem,6,cream)
  halo((u,h,v)=>f.W(bx+u,.372,bz+v),.12,.62,gem,12)
 }
 // Wide soft pools of light on the floor ring the stage, so it reads as the big lit centre of the room.
 halo((u,h,v)=>f.W(u,.1,v),2.46,3.5,'#0e3a44',40)
 halo((u,h,v)=>f.W(u,.1,v),3.5,4.3,'#2a1c0c',40)
 // Chunky faceted metallic shield surround cleanly BEHIND Chrome Fang (z >= 61.38, leaving z = 61.35 logo 100% unobstructed!).
 {
  const cf=(u,v,d)=>[CX+u,.79+v,61.385+d]
  const sh=(sc,d)=>[[-.62,.37],[-.52,.45],[.52,.45],[.62,.37],[.58,-.30],[.42,-.44],[-.42,-.44],[-.58,-.30]].map(([a,b])=>cf(a*sc,b*sc,d))
  const f0=sh(1,0), f1=sh(1.04,.028), f2=sh(1.01,.11)
  belt(f0,f1,'#8c98b8',cream,.25);belt(f1,f2,'#292646',ink,.35)
  face(f0,'#171526','#272b48','#171526');face(f2.slice().reverse(),ink)
  for(const s of sides){
   bar(cf(s*.58,.24,.02),cf(s*.58,-.18,.02),.024,gold,.024,6)
   lens(cf,s*.58,.28,.02,.032,.032,.024,cream,6)
   lens(cf,s*.58,-.22,.02,.032,.032,.024,orange,6)
  }
  quad(cf(-.36,-.415,-.004),cf(.36,-.415,-.004),cf(.30,-.365,-.004),cf(-.30,-.365,-.004),orange,'#ff4a2a',gold,orange)
 }
 const TZ=.44,CY=3.24
 K('post',0,.06,TZ,.34,.12,.34,CHINE)
 K('post',0,.14,TZ,.25,.05,.25,gold)
 K('post',0,1.65,TZ,.132,3.30,.132,ink)
 for(let i=0;i<6;i++){
  const ry=.27+i*.535
  K('post',0,ry,TZ,.158,.056,.158,GL,true)
  K('post',0,ry+.042,TZ,.148,.022,.148,'#2c3862')
  K('post',0,ry-.042,TZ,.148,.022,.148,'#2c3862')
 }
 for(const s of sides){
  bar(B.W(s*.142,.18,TZ-.04),B.W(s*.142,3.15,TZ-.04),.018,'#42547c',.018,4)
 }
 const badge=(x,y,z,w,h,lean=0)=>{
  const p=(u,v,d)=>B.W(x+u*cos(lean)-d*sin(lean),y+v,z+u*sin(lean)+d*cos(lean))
  const row=(scale,d)=>[[-1,.79],[-.93,1],[.93,1],[1,.79],[.82,-.81],[.73,-1],[-.73,-1],[-.82,-.81]].map(([a,b])=>p(w*a*scale*.5,h*b*scale*.5,d))
  const front=row(.965,0),edge=row(1,.026),rear=row(1,.132)
  belt(front,edge,'#7182c0','#eae9ff');belt(edge,rear,blue,ink)
  face(front,ink,petrol,CHINE,ink,ink,ink,ink,ink);face(rear,CHINE)
 }
 badge(0,2.6,-.05,2.3,.702)
 const map=new T.TextureLoader().load(cloudRacersMark,requestRedraw)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const sign=new T.Mesh(new T.PlaneGeometry(1.96,.66),new T.MeshBasicMaterial({map,alphaTest:.25}))
 sign.position.copy(V(...B.W(0,2.6,-.065)));g.add(sign)
 for(const s of sides){
  M([0,2.5,TZ],[s*1.28,2.55,.16],.044,petrol)
  for(let j=0;j<3;j++){
   const y=2.74-j*.127,a=1.76-j*.144
   quad(B.W(s*.92,y,.055),B.W(s*a,y,.055),B.W(s*(a-.11),y-.118,.055),B.W(s*.92,y-.118,.055),blue,'#747de6','#182965','#203979')
   quad(B.W(s*.92,y-.03,.047),B.W(s*(a-.13),y-.03,.047),B.W(s*(a-.2),y-.092,.047),B.W(s*.92,y-.092,.047),gold,cream,orange,orange)
  }
  const yaw=-s*.16
  // Outboard badges sit below the swept fins, with enough gap for the scooter grips.
  const y=2.091
  badge(s*1.13,y,.12,1.16,.339,yaw)
  B.PL(g,s<0?'arcforge':'zoomkin',512,128,s<0?logoArcForge:logoZoomkin,s*1.13,y,.107,.966,.245,-PI/2+yaw)
  M([0,y,TZ],[s*1.1,y,.244],.036,STEEL)
 }
 for(const [x,y,z,r] of [[0,CY,TZ,.303],[.28,CY-.07,TZ+.08,.199],[-.26,CY-.05,TZ-.08,.222],[.05,CY-.1,TZ+.26,.18],[-.08,CY+.1,TZ-.18,.165],[.14,CY+.12,TZ-.04,.145],[-.18,CY+.08,TZ+.12,.14]]){
  lens(B.W,x,y,z,r,r*.724,r,'#fff8f0',8,'#ffffff')
 }
 rim((x,y,z)=>B.W(x,CY+y,TZ+z*.78),[[1.175,.024],[1.248,.024,'#ff8a96'],[1.248,-.028,'#ff143b'],[1.175,-.028,'#ff5768'],[1.175,.024,'#ff143b']],32)
 rim((x,y,z)=>B.W(x,CY+y,TZ+z*.78),[[1.13,.010],[1.168,.010,'#ff66b2','#ffc2d4'],[1.168,-.010,'#ff2658','#ff85a8']],32)
 // White shells share a foil section with the two outriders and the little shelf toys.
 function fuselage(P,deck,bottom){
  let prev
  for(const [x,y,r,w] of [[-1.15,0,.091,.188],[-.91,.012,.193,.371],[-.37,0,.288,.505],[.36,.006,.246,.454],[.95,.048,.158,.29],[1.177,.082,.103,.207]]){
   const row=[[-.61,.97],[.58,.97],[1,.39],[.98,-.24],[.56,-1],[-.56,-1],[-.98,-.24],[-1,.39]].map(([z,h])=>P(x,y+h*r,z*w))
   if(prev)for(let i=0;i<8;i++){
    const a=[deck,dim(deck,.76),deck,bottom,dim(bottom,.59),bottom,deck,deck][i],j=(i+1)%8
    quad(prev[i],row[i],row[j],prev[j],a,dim(a,.8),i===5?teal:a,mix(a,i===4?blue:cream,.23))
   }
   else face(row,deck)
   prev=row
  }
  face(prev,bottom)
 }
 function jet(p,coat,visor,accent=orange){
  fuselage(p,coat,petrol)
  lens(p,-.28,.256,0,.47,.251,.348,visor,7,ice)
  // Nose racing stripe & rear dual exhaust pods on every companion & shelf skiff.
  quad(p(-1.10,.11,-.08),p(-1.10,.11,.08),p(-.68,.24,.10),p(-.68,.24,-.10),accent,accent,cream,cream)
  bar(p(1.06,.08,0),p(1.26,.08,0),.125,gold,.085,7)
  bar(p(1.25,.08,0),p(1.30,.08,0),.072,GL,.060,7)
  for(const s of sides){
   quad(p(-.52,.012,s*.32),p(.08,.01,s*1.07),p(.54,.01,s*1.12),p(.4,0,s*.23),cream,coat,accent,coat)
   quad(p(.44,.12,s*.188),p(.85,.59,s*.24),p(1.12,.59,s*.24),p(.99,.095,s*.19),red,accent,gold,accent)
   lens(p,.28,.02,s*1.11,.06,.04,.06,GL,5,ice)
  }
 }
 for(const s of sides){
  bar(B.W(0,CY,TZ),B.W(s*1.43,CY,TZ),.012,STEEL)
  jet(rig(CX+s*1.48,top+CY,CZ+TZ,s<0?PI+.19:-.19,.313,{roll:s*.34,pitch:-.06}).W,cream,blue,orange)
 }
 // Number seven banks just south of the gas cells. Fan ducts remain open all the way through.
 const plane=rig(33,3.76,62.42,.216,1,{roll:.081,pitch:-.078}),P=plane.W
 fuselage(P,cream,petrol)
 // Two-tone sculpted canopy: sapphire front windscreen + iconic emerald-mint dorsal blister + cream ribs & glints.
 lens(P,-.40,.235,0,.56,.285,.385,'#145ad6',10,'#7cf6ff')
 lens(P,.02,.275,0,.38,.235,.325,'#2ad996',8,'#baffdf')
 bar(P(-.918,.18,0),P(-.791,.302,0),.022,ice)
 quad(P(-.76,.34,-.11),P(-.52,.45,-.13),P(-.46,.46,-.04),P(-.72,.35,-.04),'#ffffff',ice,ice,'#ffffff')
 // Sculpted dorsal spine fairing + metallic nose cone cap + twin copper/orange rear exhaust nozzles.
 quad(P(.28,.33,-.11),P(.28,.33,.11),P(1.06,.24,.09),P(1.06,.24,-.09),cream,cream,orange,orange)
 lens(P,-1.17,.005,0,.14,.10,.17,gold,8,cream)
 bar(P(-1.02,-.135,0),P(-.74,-.195,0),.062,CHINE,.054,6)
 for(const s of sides){
  const p=(x,y,z)=>P(x,y,z*s)
  // Rear thruster nozzle pods.
  bar(p(1.04,.07,.125),p(1.29,.085,.125),.095,'#d47338',.072,8)
  bar(p(1.27,.085,.125),p(1.33,.085,.125),.064,orange,.052,8)
  lens(p,1.33,.085,.125,.022,.048,.048,ink,6,ink)
  // Padded cockpit arch, lightning bolt, amber vent louvers, hand-sized service latches & two service stars.
  path([p(-.105,.217,.362),p(-.114,.44,.208),p(-.12,.52,0)],.024,cream)
  path([p(.19,.24,.32),p(.21,.41,.17),p(.22,.46,0)],.019,cream)
  quad(p(-.934,.095,.36),p(-.343,.234,.444),p(-.16,.21,.456),p(-.547,.097,.5),red,orange,red,red)
  quad(p(-.49,.014,.503),p(-.293,.201,.464),p(.735,.158,.376),p(-.019,.086,.504),red,'#b91736',orange,red)
  for(let j=0;j<3;j++)quad(p(-.40+j*.085,-.03,.502),p(-.345+j*.085,-.03,.502),p(-.345+j*.085,.028,.496),p(-.40+j*.085,.028,.496),gold,'#ffe637',orange,gold)
  for(let j=0;j<2;j++)starlet((u,v,d)=>p(.031+.191*j+u*.093,-.062+.085*v,.492-.017*j-.01*u+.087*d),5)
  for(const lx of [-.66,.34])cuboid(p,lx,-.02,.465,.072,.028,.024,gold,cream,orange)
  quad(p(.414,.023,.478),p(.756,.056,.376),p(.835,-.063,.338),p(.541,-.12,.454),cream,cream,'#edaf8d','#cd8665')
  bar(p(-.982,-.116,.246),p(-.661,-.209,.246),.041,gold)
  for(let j=0;j<4;j++)bar(p(-.382+j*.164,-.279,.282),p(-.444+j*.164,-.257,.404),.023,j%2?GL:orange)
  // Split orange tail with chunky 3D chamfer thickness and painted racing numeral 7.
  const fin=(x,y,d=0)=>p(x,y,.213+.39*y+d)
  const fOut=[fin(.349,.15),fin(.963,.674),fin(1.422,.662),fin(1.124,.147)]
  const fIn=[fin(.349,.15,-.052),fin(.963,.674,-.052),fin(1.422,.662,-.052),fin(1.124,.147,-.052)]
  quad(...fOut,orange,red,orange,orange)
  quad(...fIn.slice().reverse(),orange,orange,red,gold)
  belt(fOut,fIn,cream,gold,.2)
  quad(fin(.511,.186,.01),fin(.98,.607,.01),fin(1.342,.607,.01),fin(1.102,.191,.01),blue,petrol,teal,petrol)
  quad(fin(.965,.535,.018),fin(1.242,.535,.018),fin(1.208,.465,.018),fin(.921,.465,.018),cream)
  quad(fin(1.111,.475,.018),fin(1.204,.475,.018),fin(.967,.242,.018),fin(.831,.242,.018),cream)
  // Notched roots wrap only the outside of each fan case.
  const wing=[[-.297,.02,.566],[-.315,.078,1.224],[.351,.025,1.244],[.83,.064,1.151],[.593,.062,.957],[.527,.084,.294]]
  const foil=(x,y,z)=>P(s*z,y,x-.15*s*z)
  const a=wing.map(q=>foil(...q)),b=wing.map(([x,y,z])=>foil(x,y-.125,z))
  belt(a,b,cream,orange);face(a,cream);face(b,teal,petrol,blue,petrol,petrol,ink)
  const rotor=(x,y,z)=>foil(.07+x,y,1.936+z)
  rim(rotor,[[.558,-.042],[.558,.072,ice,GL],[.598,.110,cream],[.732,.078,orange,red],[.762,.032,red],[.758,-.044,'#cb1c40',red],[.695,-.090,orange,red],[.644,-.098,'#e02030'],[.590,-.088,ice,GL],[.558,-.042,GL,ice]],20)
  for(let j=0;j<3;j++){
   const t=j*tau/3+.72
   const arm=(u,v,h)=>rotor(u*cos(t)-v*sin(t),h,u*sin(t)+v*cos(t))
   quad(arm(.063,-.041,-.039),arm(.537,-.073,-.043),arm(.52,.122,.04),arm(.098,.043,.022),blue,'#f2b2ff',violet,'#754cff')
   quad(arm(.063,-.041,-.039),arm(.537,-.073,-.043),arm(.51,-.018,-.052),arm(.082,.004,-.06),violet,ice,'#c692ff','#753bce')
   // Slender radial gold stator strut under the open duct (preserves crisp negative space!).
   bar(arm(.12,0,-.088),arm(.56,0,-.072),.015,gold,.013,4)
  }
  bar(rotor(0,.073,0),rotor(0,-.103,0),.117,gold,.127,8)
  bar(rotor(0,.073,0),rotor(0,.128,0),.096,cream,.022,8)
  bar(rotor(0,-.102,0),rotor(0,-.146,0),.084,orange,.028,8)
  halo((u,h,v)=>rotor(u,h-.03,v),.56,1.1,s<0?'#ff3cc8':'#2cd8ff',24)
  // Second pair of glowing rings: two smaller lift fans out on each side of the cockpit, so the racer reads as a four-ring flyer.
  {
   const q=(u,h,v)=>P(.12+u,h-.03,s*1.02+v)
   rim(q,[[.20,-.03],[.20,.05,ice,GL],[.25,.085,cream],[.37,.065,orange,red],[.395,0,red],[.35,-.06,'#cb1c40',red],[.20,-.03,GL,ice]],16)
   for(let j=0;j<3;j++){
    const t=j*tau/3+.4
    quad(q(.05*cos(t),.02,.05*sin(t)),q(.2*cos(t-.12),.015,.2*sin(t-.12)),q(.2*cos(t+.12),.015,.2*sin(t+.12)),q(.05*cos(t+.4),.02,.05*sin(t+.4)),violet,'#f2b2ff',blue,violet)
   }
   bar(q(0,.07,0),q(0,-.08,0),.06,gold,.065,8)
   bar(P(.12,-.02,s*.3),q(-.22*0,-.0,-s*.2),.034,STEEL,.03,5)
   bar(P(.12,.02,s*.26),P(.12,.02,s*.66),.026,gold,.022,5)
   halo(q,.33,.72,s<0?'#2cd8ff':'#ff3cc8',18)
  }
  const [x,y,z]=foil(.09,.07,1.117)
  bar([x,y,z],[x,8.18,z],.015,'#97a1b2')
  bar([x,y-.055,z],[x,y+.087,z],.051,gold)
  for(let k=0;k<5;k++)lens(world,x,y+.18+k*.22,z,.026,.042,.026,k%2?STEEL:gold,5)
 }
 bar(P(-1.16,-.067,-.16),P(-1.16,-.067,.16),.055,gold)

 // Flared cradles, with each polished rail picked out in its vehicle's colour.
 function cradle(R,x,light){
  for(const s of sides){
   const a=B.W(x+s*.53,.022,-.55),b=B.W(x+s*.279,.146,-.55),c=R(s*.367,-.109,0)
   path([a,b,c],.053,CHINE)
   path([a,[b[0],b[1],b[2]-.052],[c[0],c[1],c[2]-.052]],.014,light)
   bar(R(s*.367,-.102,-.168),R(s*.367,-.102,.168),.041,STEEL)
  }
  K('box',x,.026,-.55,1.15,.052,.39,ink)
 }
 const A=rig(CX-1.31,top+1.015,CZ-.55,.18,1,{roll:.78,pitch:.165}).W
 cradle(A,-1.31,lime)
 // Arc Forge: silver edge along a carbon swallowtail, kicked up behind the heel.
 const board=[[-1,0,.014],[-.79,0,.274],[-.473,0,.354],[.22,0,.32],[.473,0,.163],[.64,.062,.198],[.94,.189,.165],[1,.211,.077]]
 const outline=(y,t)=>sides.flatMap(s=>(s===1?board:board.slice().reverse()).map(([x,h,w])=>A(x*t,h+y,s*w*t)))
 let prev
 for(const [y,t,c] of [[-.113,.92],[-.038,1,CHINE],[0,1,cream],[.032,.972,STEEL]]){
  const row=outline(y,t)
  if(prev)belt(prev,row,c,mix(c,cream,.28),.35)
  for(let i=0;i<7;i++)quad(row[i],row[i+1],row[14-i],row[15-i],i%2?'#202037':'#24243d',ink,CHINE,ink)
  prev=row
 }
 const pad=(x,y,w,d,rise)=>{
  const p=(u,v,h)=>A(x+u*w,y+rise*w*u+h,v*d)
  const row=aroundCircle(8,t=>p(cos(t),sin(t),.058))
  belt(row,aroundCircle(8,t=>p(cos(t),sin(t),.036)),orange,'#962725')
  face(row,orange,orange,'#ffab29',orange,'#df4413',orange,orange,'#df4413')
  starlet((u,v,h)=>p(u*.713,v*.711,.064+h*.012),4,'#992918')
 }
 pad(-.084,0,.355,.269,0);pad(.752,.111,.168,.145,.38)
 starlet((u,v,h)=>A(-.598+.36*u,.051+h*.32,.328*v),4,STEEL)
 for(const s of sides){
  face([A(-.988,.064,0),A(-.581,.112,0),A(-.574,.073,s*.077)],lime,'#fcffad',lime)
  // Anodized lime underside rail glow + compact twin tail-thruster fin pods under the kicked heel.
  path([A(-.76,-.07,s*.25),A(-.20,-.08,s*.30),A(.42,-.06,s*.16)],.016,lime)
  bar(A(.64,.02,s*.13),A(.92,.13,s*.11),.042,STEEL,.032,6)
  bar(A(.91,.13,s*.11),A(.96,.15,s*.11),.028,GL,.024,6)
  for(const x of [-.65,.215,.914])lens(A,x,x>.9?.236:.044,s*(x>.9?.113:.272),.024,.012,.024,cream,4)
 }
 // Zoomkin: amber headlamp, throttle sleeve, sculpted nose shroud, dash speed-bar and two blue lift fields.
 const Z=rig(CX+1.346,top+.797,CZ-.55,PI+.343,1,{roll:.387,pitch:.09}).W
 cradle(Z,1.346,GL)
 const deck=(y,k)=>[[-.808,.145],[-.69,.219],[.532,.224],[.85,.105],[.85,-.105],[.532,-.224],[-.69,-.219],[-.808,-.145]].map(([x,z])=>Z(x*k,y+Math.max(-x-.64,0)*.57,z*k))
 belt(deck(-.084,.95),deck(.041,1),ink,'#344559')
 belt(deck(.041,1),deck(.072,1),red,orange);face(deck(.072,1),ink)
 // Sculpted orange-and-indigo deck grip center rib & glowing handlebar telemetry bar.
 cuboid(Z,-.05,.095,0,.86,.024,.18,'#262c44','#3d4c70',ink)
 cuboid(Z,.22,.93,0,.09,.062,.17,CHINE,blue,ink)
 quad(Z(.17,.945,-.065),Z(.17,.945,.065),Z(.17,.915,.065),Z(.17,.915,-.065),GL,ice,GL,ice)
 for(const s of sides){
  const x=s*.476
  rim((u,h,v)=>Z(x+u,h,v),[[.224,-.033],[.241,-.105,CHINE],[.219,-.155,petrol],[.182,-.174,blue,GL],[.15,-.177,ice],[.106,-.145,teal,ink]],14)
  const [a,,b]=Z(x,0,0)
  rim((u,h,v)=>[a+u,h,b+v],[[.42,.356],[.268,.358,CHINE,blue],[.248,.359,GL,ice],[.11,.357,blue,CHINE]],12)
  bar(Z(.207,.902,s*.196),Z(.207,.902,s*.374),.061,blue,.069)
  bar(Z(.207,.902,s*.355),Z(.207,.902,s*.377),.074,GL)
  for(let i=0;i<4;i++)bar(Z(.463+i*.06,.07,s*.185),Z(.406+i*.06,.174,s*.169),.015,orange)
  for(let i=0;i<3;i++)quad(Z(-.38+i*.22,.02,s*.228),Z(-.24+i*.22,.02,s*.228),Z(-.26+i*.22,-.035,s*.222),Z(-.40+i*.22,-.035,s*.222),orange,gold,red,orange)
 }
 bar(Z(.527,.026,0),Z(.207,.902,0),.052,CHINE)
 bar(Z(.487,.055,.043),Z(.182,.9,.043),.021,orange)
 bar(Z(.207,.902,-.338),Z(.207,.902,.338),.041,STEEL)
 bar(Z(.447,.113,0),Z(.813,.161,0),.168,CHINE,.14,8)
 bar(Z(.801,.161,0),Z(.838,.161,0),.136,gold,.123,8)
 bar(Z(.834,.161,0),Z(.85,.161,0),.095,'#fffcc7',.095,8)
 for(const s of sides)bar(Z(.856,.083,.04*s),Z(.856,.237,.04*s),.008,orange)


 // Little pilots sit on the two existing fixtures. Faces are local -z, controls sit in the hands.
 const mint='#3de7cc',coral='#ff775f',plum='#7c2f76',lilac='#ce8dff',lemon='#ffe637'
 function helmet(p,c,visor=ink){
  lens(p,0,.117,.037,.394,.337,.355,c,9)
  lens(p,0,.015,-.172,.332,.245,.203,visor,8,ice)
  // Glossy specular visor glint & bold center crown racing stripe.
  quad(p(-.16,.11,-.32),p(-.02,.15,-.34),p(.02,.08,-.35),p(-.12,.04,-.33),'#ffffff',ice,ice,'#ffffff')
  path([p(0,.39,-.18),p(0,.46,.04),p(0,.35,.27)],.028,c===cream?violet:cream)
  for(const s of sides){
   bar(p(.32*s,.018,0),p(.391*s,.018,0),.122,orange,.105,8)
   bar(p(.393*s,.018,0),p(.411*s,.018,0),.071,petrol)
   for(let i=0;i<2;i++){
    quad(p(.321*s,.071-.078*i,.018),p(.65*s-.055*s*i,.23-.115*i,.117),p(.56*s,.112-.089*i,.103),p(.322*s,-.012-.076*i,.021),gold,cream,c,orange)
   }
   path([p(.134*s,.349,-.159),p(.123*s,.429,.043),p(.122*s,.324,.253)],.023,cream)
  }
 }
 function goggles(p,frame=gold,glass=orange){
  bar(p(-.14,0,0),p(.14,0,0),.022,ink,.022,5)
  for(const s of sides){
   lens(p,s*.095,0,-.02,.072,.058,.045,frame,8,cream)
   lens(p,s*.095,0,-.048,.054,.044,.026,glass,7,lemon)
   lens(p,s*.082,.015,-.068,.018,.014,.010,'#ffffff',4)
  }
 }
 function pilot(x,y,z,yaw,k,kind){
  const isCoach=kind===2, coralKid=kind===1
  const skin=[mint,coral,'#b065ec'][kind],suit=[violet,'#9cd967','#13718e'][kind]
  const p=rig(x,y,z,yaw,k,{pitch:[.169,-.085,.128][kind],roll:[-.018,-.121,.094][kind]}).W
  const o=(...q)=>lens(p,...q)
  o(0,-.491,.022,.293,.362,.235,suit,8)
  o(0,-.32,.016,.213,.106,.193,kind?cream:lemon)
  if(!kind)helmet((u,h,d)=>p(u,h+.025,d+.068),lemon)
  o(0,0,-.047,.33,.32,.316,skin,10)
  if(isCoach){
   for(let j=-1;j<=1;j++){
    const a=j*.182
    bar(p(a,.146,.056),p(a*1.53,.32,.223),.117,skin,.139)
    bar(p(a*1.53,.32,.223),p(a*1.74,.378,.549),.139,lilac,.012)
   }
   bar(p(-.241,.222,-.115),p(.241,.222,-.115),.046,ink)
   // Brass chest pocket zip & gold shoulder wing patches on the outfitter's teal overalls.
   cuboid(p,0,-.46,-.22,.22,.05,.04,gold,cream,orange)
   for(const s of sides)starlet((u,v,h)=>p(s*.21+u*.055,-.38+v*.055,-.13-h*.03),4,gold)
  }
  if(coralKid)for(const s of sides){
   bar(p(0,.242,-.011),p(.142*s,.376,.182),.106,coral,.008)
   bar(p(.021*s,.285,.026),p(.115*s,.365,.142),.023,cream)
   // Padded flight-suit shoulder guards on the coral kid customer.
   o(s*.25,-.36,-.01,.095,.075,.095,gold,6)
  }
  for(const s of sides){
   if(!isCoach){
    for(let i=0;i<2;i++){
     const a=.312*s,b=(.703-.076*i)*s,h=.076-.094*i
     face([p(a,h,-.03),p(b,h+.149-.073*i,.179),p(.483*s,h-.049,.087),p(a,h-.084,0)],skin,cream,skin,skin)
    }
   }else{
    o(s*.128,.233,-.218,.135,.107,.084,ink)
    o(s*.128,.238,-.262,.115,.092,.074,orange)
    o(s*.102,.27,-.309,.051,.031,.025,lemon,5)
    lens(p,s*.22,.235,-.23,.024,.024,.024,gold,5)
   }
   o(.184*s,-.092,-.238,.109,.064,.082,coralKid?'#ff5269':'#ff9f94',6)
   o(.13*s,.018,-.309,.092,.114,.063,cream,8)
   const dx=.13*s+(isCoach?-.012:.019),dy=coralKid?.046:.02
   o(dx,dy,-.338,.078,.1,.049,ink,8)
   o(dx+.014,dy-.035,-.376,.052,.046,.013,coralKid?'#b34220':petrol,6)
   o(dx-.019,dy+.044,-.374,.026,.029,.017,'#ffffff',5)
   o(dx+.033,dy-.024,-.382,.014,.014,.009,cream,4)
   bar(p(s*.06,.136,-.297),p(s*.175,.167,-.245),.021,isCoach?plum:petrol,.01)
   const strap=kind?petrol:'#eaaaff'
   path([p(.165*s,-.292,-.071),p(.126*s,-.388,-.185),p(.079*s,-.634,-.167)],.039,strap)
   bar(p(s*.13,-.427,-.179),p(s*.122,-.487,-.177),.049,gold)
   const hand=isCoach?[s*.247,-.612,-.561]:coralKid?[s*.144,-.467,-.246]:[s*.274,-.393,-.518]
   const elbow=[s*.32,-.615,-.194]
   bar(p(.204*s,-.376,0),p(...elbow),.111,suit,.098)
   bar(p(...elbow),p(...hand),.094,suit,.073)
   bar(p(...elbow),p(...elbow.map((a,i)=>a*.55+hand[i]*.45)),.1,kind?gold:blue,.095)
   if(!kind){
    bar(p(hand[0],-.818,hand[2]-.061),p(hand[0],hand[1]+.104,hand[2]),.036,ink)
    o(hand[0],hand[1]+.118,hand[2],.034,.028,.034,red,6)
   }
   const handCol=isCoach?violet:skin
   o(...hand,.096,.1,.085,handCol)
   if(isCoach)bar(p(hand[0],hand[1]+.06,hand[2]+.06),p(hand[0],hand[1]+.02,hand[2]+.11),.088,gold,.082,7)
   for(let j=-1;j<=1;j++)o(hand[0]+.013*s,hand[1]+j*.042,hand[2]-.061,.069,.028,.033,handCol,5)
  }
  o(0,-.137,-.305,.115,isCoach?.046:.079,.038,'#611633')
  o(0,-.169,-.331,.063,.024,.016,'#ff6764',6)
  o(0,-.111,-.338,.088,.02,.009,cream,6)
  o(0,-.592,-.197,.092,.072,.047,gold,6)
  if(isCoach){
   helmet((u,h,d)=>p(.05+u*.853,-.508+h*.85,-.692+d*.851),cream,violet)
   for(const s of sides){
    const foot=[39.054+s*.037,1.24,z+s*.225]
    const hip=p(.14*s,-.712,0)
    const knee=[38.673,1.354,z+s*.19]
    bar(hip,knee,.151,petrol,.14)
    bar(knee,foot,.138,petrol,.115)
    lens(world,foot[0]-.043,1.245,foot[2],.202,.148,.157,ink)
    bar(p(.241*s,-.674,.047),p(.244*s,-.793,.026),.107,'#b15927')
    bar(p(.252*s,-.655,.03),p(.244*s,-.694,.027),.117,gold)
   }
  }else{
   for(const s of sides){
    bar(p(.105*s,-.741,0),p(.153*s,-.681,-.353),.116,suit,.084)
    bar(p(.153*s,-.681,-.353),p(.146*s,-.935,-.329),.079,petrol)
    o(.141*s,-.933,-.391,.101,.091,.147,cream)
   }
  }
 }
 function trainer(x,y,z,yaw,left){
  const r=rig(x,y,z,yaw,1,{pitch:left?.169:.047,roll:left?.113:0}),p=r.W
  const base=left?'#932a67':'#33318c', trim=left?'#ff6536':lime
  // Brass tilting gimbal hub & twin hydraulic tilt cylinders linking #24 solidly to the fitting bench.
  if(left){
   cuboid(world,27.74,1.11,z,.44,.14,.62,CHINE,gold,ink)
   bar([27.74,1.16,z],p(.06,-.24,0),.095,gold,.082,8)
   for(const s of sides)bar([27.74,1.14,z+s*.22],p(s*.36,-.18,0),.032,STEEL,.024,6)
  }
  for(const s of sides){
   const mount=[left?27.717+s*.144:39.057+s*.149,left?1.063:1.109,z+s*.274]
   bar(mount,p(s*.507,-.174,0),.077,petrol)
   bar(p(.321,-.203,s*.181),p(.321,-.203,s*.398),.127,gold,.104,8)
   bar(p(.321,-.203,s*.396),p(.321,-.203,s*.427),.061,ink)
   const profile=[[ -1.02,.021,.166],[-.76,-.034,.347],[-.018,-.05,.423],[.686,.064,.347],[1,.155,.073]]
   for(let j=1;j<profile.length;j++){
    const section=([a,b,c])=>[p(a,b+.226,s*c),p(a,b+.017,s*c),p(a,b-.157,s*c*.718),p(a,b-.189,0)]
    const a=section(profile[j-1]),b=section(profile[j])
    quad(a[0],b[0],b[1],a[1],j===1?cream:trim,base,base,j===3?trim:cream)
    quad(a[1],b[1],b[2],a[2],base,base,ink,petrol)
    quad(a[2],b[2],b[3],a[3],petrol,ink,ink,ink)
    bar(a[0],b[0],.019,cream)
   }
   quad(p(-.987,.096,.165*s),p(-.951,.39,.333*s),p(-.688,.376,.33*s),p(-.418,.136,.321*s),base,trim,base,base)
   if(!left){
    quad(p(-.45,.055,.342*s),p(-.657,.066,.645*s),p(-.36,.101,.617*s),p(.12,.02,.37*s),trim,blue,trim,base)
    bar(p(-.48,.07,.54*s),p(-.66,.07,.54*s),.036,GL,.028,6)
   }
   starlet((u,v,h)=>p(-.498+.123*u,.046+.123*v,(.41+h*.11)*s),5)
   for(let i=0;i<3;i++)bar(p(-.86+i*.06,.199,.353*s),p(-.81+i*.06,.225,.372*s),.012,gold)
   if(left){
    // Stencilled 24, on both chines, follows the angle of the old hull + victory star ring & cream nose stripe.
    quad(p(.66,.26,s*.16),p(.96,.29,s*.07),p(.96,.22,s*.07),p(.66,.19,s*.16),cream,gold,orange,cream)
    for(const [i,segments] of ['abged','fgbc'].entries()){
     const digit=(u,v)=>p(.176+i*.189+u*.123,.014+v*.196,s*(.418-.102*(.176+i*.189+u*.123)))
     const strokes={a:[0,1,1,1],b:[1,1,1,.5],c:[1,.5,1,0],d:[0,0,1,0],e:[0,0,0,.5],f:[0,1,0,.5],g:[0,.5,1,.5]}
     for(const seg of segments){const [x,y,a,b]=strokes[seg];bar(digit(x,y),digit(a,b),.021,cream,.021,4)}
    }
    // Glowing cockpit dash gauge pips & amber nose headlamp.
    lens(p,.54,.27,s*.10,.028,.024,.024,s>0?GL:lemon,5)
   }
  }
  if(left)lens(p,1.01,.23,0,.045,.055,.065,lemon,6,cream)
  r.K('box',-.369,.21,0,.178,.566,.538,ink,false,0,0,.21)
  r.K('box',-.034,.023,0,.802,.14,.543,petrol)
  r.K('box',.634,.177,0,.376,.168,.51,base,false,0,0,.123)
  for(const s of sides)lens(p,.78,.277,.129*s,.151,.079,.089,cream)
  bar(p(.722,.259,.196),p(.681,.788,.237),.012,STEEL)
  quad(p(.68,.781,.237),p(.981,.832,.29),p(1.137,.707,.31),p(.689,.661,.237),gold,lemon,orange,red)
 }
 // West cradle stays above the existing stock slots. East gantry carries the training tub.
 trainer(27.807,1.597,64.361,1.32,true)
 pilot(27.894,2.417,64.156,.818,1.092,0)
 trainer(38.92,1.366,64.91,-1.35,false)
 pilot(38.781,2.143,65.076,-.198,1.038,1)
 pilot(38.755,2.328,62.992,-1.692,1.151,2)

 // Warm sealed tile floor. Paint long diagonal sunlight and pools of reflected colour
 // into its shared corners, then lay the lane markings and the projected wing silhouette.
 const {box}=ctx
 const tile=(x,z)=>{
  const r=Math.hypot(x-CX,z-CZ),k=Math.max(0,Math.min(1,r-2.01))
  const ray=Math.max(0,sin(x*2.143-z*1.033))**4
  const shade=mix('#8e4038','#e8925a',.50+.16*sin(x*.811+z)+.34*ray)
  const rimBounce=Math.exp(-(((r-2.65)*1.8)**2))*.18
  return mix('#533550',mix(shade,GL,rimBounce),k)
 }
 for(let j=0;j<10;j++)for(let i=0;i<12;i++){
  const x=24+i*1.32,z=56.24+j*1.36
  const a=[[x,.086,z],[x+1.309,.086,z],[x+1.309,.086,z+1.348],[x,.086,z+1.348]]
  face(a,...a.map(([x,,z])=>tile(x,z)))
 }
 const arc=(a,b,x,z,r,w,c)=>{
  const at=(t,v)=>[x+cos(t)*(r+v),.092,z+sin(t)*(r+v)]
  for(let i=0;i<42;i++){
   const t=a+(b-a)*i/42,u=a+(b-a)*(i+1)/42
   quad(at(t,0),at(u,0),at(u,w),at(t,w),c,c,mix(c,cream,.116),c)
  }
 }
 arc(-PI*.896,PI*.543,CX,CZ,3.661,.207,'#186278')
 arc(-PI*.896,PI*.543,CX,CZ,3.893,.051,cream)
 arc(-.371,1.256,24.94,58.09,4.842,.118,petrol)
 arc(-.371,1.256,24.94,58.09,5.024,.031,cream)
 // Embedded gold directional chevrons along the petrol floor ring (left & right flanks) + foreground center chevrons.
 for(const ang of [-PI*.74,-PI*.71,-PI*.29,-PI*.26]){
  const r0=3.70, r1=3.84
  const pt=(r,dt)=>[CX+cos(ang+dt)*r,.098,CZ+sin(ang+dt)*r]
  quad(pt(r0,0),pt((r0+r1)*.5,.028),pt(r1,0),pt((r0+r1)*.5,-.012),gold,lemon,gold,orange)
 }
 for(const x of [31.4,33,34.6])for(const z of [59.438,59.648])for(const s of sides){
  quad([x,.106,z],[x+s*.274,.106,z-.132],[x+s*.274,.106,z-.048],[x,.106,z+.095],gold,orange,gold,lemon)
 }
 // Projected twin-rotor hero skiff floor shadow with clear sunlit open rotor donut holes.
 for(const s of sides){
  const shadow=(u,v)=>[32.788+u*s,.097,60.272+v+.093*u*s]
  quad(shadow(0,-.248),shadow(1.36,-.118),shadow(1.52,.228),shadow(0,.479),'#783d4a','#984b44','#ae5b48','#7e3b52')
  quad(shadow(0,-.52),shadow(.24,-.248),shadow(0,.479),shadow(-.24,-.248),'#783d4a','#8a434a','#7e3b52','#8a434a')
  rim((u,h,v)=>shadow(1.76+u,v*.72),[[.36,0],[.54,0,'#9e4f46','#864148']],14)
 }
 // Flush clipped brushed-steel starting-light inset with corner rivets and bright lens glints (lower-right foreground).
 box(35.487,.106,59.469,.76,.024,.305,STEEL)
 box(35.487,.116,59.469,.698,.026,.257,ink)
 for(const sx of [-1,1])for(const sz of [-1,1])lens(world,35.487+sx*.355,.121,59.469+sz*.125,.016,.012,.016,gold,4)
 for(let i=0;i<3;i++){
  const lx=35.28+i*.204
  rim((u,h,v)=>[lx+u,.128+h,59.465+v],[[.098,0],[.086,.014,CHINE,STEEL]],10)
  lens(world,lx,.134,59.465,.076,.032,.084,[red,lemon,lime][i],8,'#ffffff')
  lens(world,lx-.024,.155,59.442,.020,.012,.020,'#ffffff',4)
 }
 // Laminated sandstone & purple-cliff service bays. Small pilots can inspect the jets from either side.
 const miniThruster=(P,c1,c2)=>{
  bar(P(-.16,0,0),P(.14,0,0),.082,c1,.066,8)
  bar(P(.13,0,0),P(.20,0,0),.062,gold,.052,8)
  bar(P(.19,0,0),P(.23,0,0),.044,c2,.040,8)
  for(const s of sides)quad(P(-.12,0,s*.07),P(.06,0,s*.16),P(.12,0,s*.14),P(.02,0,s*.06),c2,cream,c1,c1)
 }
 for(const s of sides){
  const west=s<0,x=west?27.166:39.388,z=west?65.078:63.341
  const material=west?'#b34836':'#5a366f',edge=west?'#ff8350':'#ad5d9d'
  const wall=(u,h,d)=>[x-s*d,h,z+u]
  const W=west?1.786:2.456
  for(let j=0;j<5;j++){
   const p=j/5*2*W-W,q=p+2*W/5
   quad(wall(p,1.091,.015),wall(q,1.091,.015),wall(q,3.834,.015),wall(p,3.834,.015),ink,material,ink,CHINE)
   const A=wall(p,3.791,.362),B=wall(q,3.824,.356),C=wall(q,4.364+.33*sin(j),.145),D=wall(p,4.364+.33*sin(j-1),.145)
   const E=wall((p+q)*.5,4.033,.411)
   face([A,B,E],material,edge,material)
   face([B,C,E],material,material,edge);quad(C,D,A,E,material,edge,material,material)
  }
  for(const h of [2.921,3.781]){
   box(...wall(0,h,.241),.536,.092,2*W,material)
   bar(wall(-W,h-.02,.498),wall(W,h-.02,.498),.026,'#ffda83',.026,4)
   for(let j=0;j<4;j++){
    const u=(j-1.5)*W*.485
    bar(wall(u-.283,h-.054,.344),wall(u+.283,h-.054,.344),.023,'#fff6ae')
   }
  }
  const coats=[mint,lemon,cream,'#fb4261',violet,orange]
  const liveries=[blue,lime,red,orange]
  for(let j=0;j<4;j++){
   if(!west&&j>=2)continue // East upper north bay hosts the dedicated high pit-mechanic mezzanine!
   const u=(j-1.5)*W*.494,coat=west?[cream,'#c8ff2e','#ff4454',orange][j]:coats[j+2]
   const [a,b,c]=wall(u,3.215,.307)
   jet(rig(a,b,c,PI/2-s*.295,west?.345:.42,{roll:.16*s,pitch:.065*j-.07}).W,coat,j%2?blue:teal,liveries[j])
   bar(wall(u,2.96,.295),wall(u,3.137,.295),.041,petrol)
   cuboid(world,...wall(u,2.97,.30),.22,.03,.22,CHINE,gold,ink)
  }
  if(west){
   // Sculpted curved red sandstone canyon arch ribs & craggy strata pillars framing the left alcove.
   for(const end of [-1,1]){
    const uz=end*(W+.06)
    for(let tier=0;tier<4;tier++){
     const h0=1.08+tier*.68, d0=.44+.14*sin(tier*1.3)
     cuboid(world,...wall(uz,h0+.32,d0*.52),d0,.66,.42,'#b84735','#ff9860','#4d213d')
    }
   }
   // Middle amber-lit alcove helmet shelf (y = 2.14, clear of the leaning kickboards at u > +1.05).
   box(...wall(-.38,2.14,.24),.48,.075,2.68,'#8f382e')
   bar(wall(-1.72,2.12,.47),wall(.94,2.12,.47),.022,'#ffda83',.022,4)
   bar(wall(-1.60,2.08,.33),wall(.82,2.08,.33),.020,'#fff6ae',.020,4)
   const hCols=[lemon,violet,'#ff4a58',mint,orange], hVis=[ink,GL,gold,blue,petrol]
   for(let j=0;j<5;j++){
    const [a,b,c]=wall(-1.42+j*.55,2.30,.28)
    bar([a,2.18,c],[a,2.28,c],.032,CHINE,.026,6)
    helmet(rig(a,b,c,1.18,.44).W,hCols[j],hVis[j])
   }
   // Spare twin-thruster booster pods & wing kit nestled between upper-shelf miniature race skiffs.
   for(let j=0;j<3;j++){
    const u=(j-1)*W*.494
    miniThruster(rig(...wall(u,3.06,.34),PI/2+.22,.92,{pitch:.18}).W,j%2?orange:teal,j%2?GL:lemon)
   }
   // Lower leaning kickboard fan + dark slotted retainer rail.
   bar(wall(.96,1.38,.48),wall(1.74,1.38,.48),.026,CHINE,.026,5)
   for(let j=0;j<4;j++){
    const p=(u,h,d)=>wall(1.413+.06*j+.314*u-.201*j*h,1.078+h*(1.062+.13*j),.23+j*.119+d)
    const a=coats[j+1]
    quad(p(-.29,0,0),p(.25,0,0),p(.29,.79,0),p(-.347,.9,0),a,material,a,a)
    face([p(-.347,.9,0),p(-.194,1.05,0),p(.29,.79,0)],a,cream,a)
    starlet((u,v,h)=>p(.245*u,.69+v*.104,.018+h*.043),4,lemon)
   }
   // Glowing coral-pink alien crystal/succulent bloom on the sunlit front-left sandstone ledge.
   {
    const px=27.42,py=1.08,pz=62.66
    cuboid(world,px,py-.08,pz,.44,.16,.44,'#a84232','#ff945e','#4a1f38')
    for(let k=0;k<7;k++){
     const ang=k*tau/7, tilt=.45+.18*(k%2)
     bar([px,py,pz],[px+cos(ang)*tilt*.38,py+.36-.04*(k%2),pz+sin(ang)*tilt*.38],.068,'#ff5aa8',.014,5)
    }
    lens(world,px,py+.14,pz,.09,.07,.09,'#ffe8f8',6)
   }
   // Sturdy magenta-plum & brass fitting table framing + north benchtop spare thruster/toolkit.
   box(27.62,1.005,64.96,.68,.062,3.82,'#7c2c52')
   box(27.62,1.042,64.96,.58,.014,3.70,'#c97e4a')
   for(const lz of [63.16,64.96,66.76]){
    box(27.86,.50,lz,.11,.98,.11,'#7c2c52')
    box(27.86,.08,lz,.14,.10,.14,gold)
   }
   cuboid(world,27.68,1.11,66.22,.30,.12,.42,teal,GL,petrol)
   miniThruster(rig(27.70,1.24,66.22,.4,.82).W,orange,GL)
   for(let j=0;j<4;j++){
    const [a,b,c]=wall(-1.304+j*.692,.536,.397)
    box(a,.35,c,.53,.088,.665,material)
    helmet(rig(a,b,c,1.008,.477).W,coats[j+2])
   }
   box(27.929,.966,64.96,.051,.056,3.791,orange,0,0,0,true)
  }else{
   // Right timber-and-brass diamond-faced gear counter, tethered drill recess, linked brass wing charm & counter-top micro-props.
   box(39.125,1.056,63,.67,.105,5.949,plum)
   box(39.04,1.112,63,.54,.014,5.88,'#c88450')
   box(39.198,.553,63,.292,.943,5.916,material)
   for(let j=0;j<6;j++){
    const a=60.544+j*.98
    box(39.041,.55,a,.015,.816,.93,j===1?ink:'#bc7151')
    // Warm cream-oak vertical stiles & brass corner trim framing each panel.
    box(39.028,.55,a-.46,.024,.84,.055,'#e8b882')
    box(39.028,.12,a,.024,.065,.94,'#e8b882')
    if(j!==1){
     box(39.027,.537,a,.02,.312,.312,CHINE,PI/4)
     box(39.015,.537,a,.014,.16,.16,blue,PI/4)
    }
    bar([39.011,.981,a-.412],[39.011,.981,a+.406],.019,gold)
    if(j===1){
     bar([38.94,.91,a-.36],[38.94,.91,a+.36],.020,'#ffde78',.020,4)
     bar([38.824,.668,a-.118],[38.824,.668,a+.171],.089,orange)
     bar([38.823,.668,a+.167],[38.823,.668,a+.291],.029,STEEL)
     bar([38.817,.652,a],[38.817,.396,a-.025],.063,teal)
     path([[38.817,.396,a-.025],[38.813,.274,a-.016],[38.816,.264,a+.163],[38.815,.564,a+.057]],.013,gold)
    }
   }
   bar([38.787,1.081,62.416],[38.783,.681,62.416],.013,gold)
   for(let k=0;k<4;k++)lens(world,38.785,1.00-k*.082,62.416,.022,.032,.016,k%2?cream:gold,5)
   for(const sign of sides)for(let j=0;j<3;j++){
    const a=.67-j*.058
    face([[38.751,a,62.416],[38.756,a+.149,62.416+sign*(.328-.054*j)],[38.756,a-.08,62.416+sign*.071]],orange,cream,gold)
   }
   starlet((u,v,h)=>[38.723-h*.14,.615+v*.147,62.416+u*.147])
   // Counter-top micro-stories (clear of outfitter at z=62.99 & kid at z=65.08): tiny model skiff, velvet goggle tray, wing plaque!
   cuboid(world,38.94,1.135,63.84,.24,.03,.32,CHINE,gold,ink)
   bar([38.94,1.15,63.84],[38.94,1.25,63.84],.018,gold,.014,6)
   jet(rig(38.94,1.30,63.84,-1.85,.17,{roll:-.18,pitch:.14}).W,orange,GL,mint)
   cuboid(world,38.92,1.132,62.18,.26,.026,.34,plum,'#a2489a',ink)
   goggles(rig(38.92,1.19,62.18,-1.55,1.05,{pitch:.25}).W,gold,GL)
   // Lower & upper lit helmet/goggles shelves on right wall (z = 60.6..63.4).
   for(const sh of [1.61,2.24]){
    box(39.18,sh,62.00,.46,.072,2.80,'#4f2c68')
    bar([38.96,sh-.02,60.62],[38.96,sh-.02,63.38],.020,'#ffda83',.020,4)
    bar([39.10,sh-.05,60.80],[39.10,sh-.05,63.20],.018,'#fff6ae',.018,4)
   }
   for(let j=0;j<5;j++)helmet(rig(39.147,1.793,60.83+j*.56,-1.315,.50).W,coats[j%6],j%2?GL:ink)
   for(let j=0;j<3;j++)helmet(rig(39.147,2.42,61.08+j*.62,-1.28,.47).W,[cream,lemon,orange][j],[blue,violet,teal][j])
   goggles(rig(39.12,2.39,62.94,-1.45,1.12).W,gold,orange)
   // Near-right vertical kickboard display tucked cleanly beside the lower shelves.
   for(let j=0;j<3;j++){
    const pz=60.56+j*.26
    quad([39.26,1.12,pz-.09],[39.26,1.12,pz+.09],[39.18,1.88,pz+.08],[39.18,1.88,pz-.08],[mint,lemon,violet][j],material,[mint,lemon,violet][j],cream)
   }
   // Glowing tool & flight-medal pegboard wall rack behind the counter characters (z = 63.6..65.4, y = 1.64..2.52).
   cuboid(world,39.32,2.08,64.52,.07,.86,1.84,CHINE,'#353d64',ink)
   bar([39.28,2.52,63.62],[39.28,2.52,65.42],.022,gold,.022,4)
   bar([39.28,1.64,63.62],[39.28,1.64,65.42],.022,GL,.022,4)
   for(let j=0;j<3;j++){
    const tz=63.84+j*.32
    bar([39.26,1.78,tz],[39.26,2.28,tz],.024,STEEL,.024,6)
    cuboid(world,39.25,2.30,tz,.05,.09,.11,j%2?orange:GL,cream,CHINE)
    cuboid(world,39.25,1.78,tz,.04,.07,.07,gold,lemon,orange)
   }
   for(let j=0;j<3;j++){
    const mz=64.78+j*.28, my=2.24-.22*(j%2)
    bar([39.26,2.46,mz],[39.26,my+.08,mz],.012,[red,blue,mint][j],.012,4)
    starlet((u,v,h)=>[39.24-h*.06,my+v*.11,mz+u*.11],5,gold)
   }
   // Stepped purple cliff outcrop & glowing emerald-green beacon lantern at north-east corner (z = 66.15).
   cuboid(world,39.06,2.38,66.15,.64,.72,.68,'#4e2a66','#8d4ba4','#261438')
   bar([38.94,2.74,66.15],[38.94,3.04,66.15],.055,CHINE,.048,6)
   lens(world,38.94,3.12,66.15,.11,.13,.11,'#3eff9c',8,'#d8ffe8')
   // Upper-right gold-railed service mezzanine with a purple/cyan repair skiff & tiny mint alien pit mechanic!
   cuboid(world,39.04,2.94,64.72,.78,.11,2.14,'#53306b','#9654b0','#29173c')
   for(const rz of [63.72,64.38,65.06,65.72])bar([38.68,2.98,rz],[38.68,3.46,rz],.022,gold,.022,5)
   bar([38.68,3.46,63.72],[38.68,3.46,65.72],.026,gold,.026,6)
   bar([38.68,3.24,63.72],[38.68,3.24,65.72],.016,cream,.016,5)
   // Repair skiff on service cradle + tiny mint alien pit mechanic leaning in with a wrench!
   bar([38.96,2.98,64.52],[38.96,3.22,64.52],.045,CHINE,.038,6)
   jet(rig(38.96,3.34,64.52,PI/2-.24,.44,{roll:.12,pitch:.08}).W,violet,GL,orange)
   {
    const mk=rig(39.02,3.02,65.28,-2.15,.72).W
    for(const ms of sides)bar(mk(ms*.08,0,0),mk(ms*.08,.34,0),.058,petrol,.052,6)
    lens(mk,0,.46,0,.15,.18,.12,teal,7)
    lens(mk,0,.74,0,.15,.15,.14,mint,8,cream)
    lens(mk,-.06,.76,-.12,.032,.038,.024,ink,5);lens(mk,.06,.76,-.12,.032,.038,.024,ink,5)
    // Wild yellow-orange hair crest & extended arm holding a silver wrench toward the repair skiff!
    for(let c=0;c<3;c++)bar(mk(0,.84,-.02+c*.05),mk(0,1.02-.04*c,.06+c*.08),.042,c?orange:lemon,.012,5)
    bar(mk(-.14,.52,0),mk(-.22,.46,-.26),.044,mint,.036,6)
    bar(mk(.14,.52,0),mk(.18,.44,-.24),.044,mint,.036,6)
    bar(mk(-.22,.46,-.26),mk(-.24,.58,-.42),.020,STEEL,.020,5)
   }
  }
 }
 // Faceted 3-tier jewel gas-cell ceiling lanterns with ivory keel straps, brass crowns & glowing warm amber light wells.
 for(let j=0;j<4;j++){
  const x=20+5.3*j,c=['#ff3956','#1cded3','#b652f2','#ffbb1f'][j],hi=['#ff8aa0','#86fff4','#e29eff','#ffe678'][j],dp=['#a61c38','#0f8b92','#6925a8','#c97414'][j]
  const bulb=(u,h,v)=>[x+u,h,64+v*1.231]
  rim(bulb,[
   [.24,5.64,gold],[.92,5.56,hi,cream],[1.56,5.24,hi,c],[1.84,4.82,c,hi],[1.52,4.48,c,dp],
   [1.034,3.997,dp,c],[.879,3.936,cream,'#bd6a39'],[.711,3.913,'#a9522c',gold],
   [.58,3.902,orange,lemon],[.188,3.901,'#ffda60','#fffdd4']
  ],12)
  face(aroundCircle(12,t=>bulb(.192*cos(t),3.901,.192*sin(t))),'#fffdd4')
  for(let i=0;i<8;i++){
   const a=i*PI/4
   const knee=(r,t,y)=>bulb(r*cos(a+t),y,r*sin(a+t))
   quad(knee(.88,-.051,3.921),knee(.88,.051,3.921),knee(1.855,.033,4.82),knee(1.855,-.033,4.82),gold,cream,cream,'#d38159')
   quad(knee(1.855,-.028,4.82),knee(1.855,.028,4.82),knee(.92,.042,5.56),knee(.92,-.042,5.56),cream,hi,gold,cream)
  }
  bar([x,5.581,64],[x,8.185,64],.053,petrol)
  bar([x,5.52,64],[x,5.74,64],.26,gold,.22,8)
  // Faceted crystal drop under each lamp (amber core above, jewel tint below), plus a warm falling cone of light.
  for(let i=0;i<8;i++){
   const a0=i*PI/4,a1=a0+PI/4
   face([bulb(0,3.52,0),bulb(.2*cos(a0),3.9,.2*sin(a0)),bulb(.2*cos(a1),3.9,.2*sin(a1))],'#ffffff',i%2?hi:cream,i%2?cream:c)
  }
  cone(x,3.88,64,.3,.4,1.5,j%2?'#3a2410':'#34200e',10)
  if(j>1)halo((u,h,v)=>[x+u,.4,64+v],.4,1.5,j%2?'#2c1a0a':'#34200c',16,0)
 }
 // Rear roof truss, angled flank rafters & colorful racing pennants (center x 30.8..35.2 stays 100% open for CRAWLER CANYON!).
 for(const h of [4.71,5.021])box(32.87,h,68.626,13.8,.084,.133,petrol)
 for(const sx of sides){
  bar([CX+sx*4.8,4.98,68.6],[CX+sx*6.6,5.85,63.2],.095,'#256578',.085,6)
  bar([CX+sx*3.6,5.04,68.6],[CX+sx*6.2,6.05,65.0],.075,'#c46842',.068,6)
 }
 for(let j=0;j<26;j++){
  const x=26.24+j*.517
  bar([x,4.714,68.627],[x+.28,5.033,68.627],.017,teal)
  if(j>8&&j<17)continue
  face([[x,4.69,68.64],[x+.405,4.69,68.64],[x+.263,4.176-.317*sin(j),68.517]],[orange,blue,cream,mint][j%4],gold,[red,blue,ink,teal][j%4])
 }
 // Central low maritime skiff demo hull-cradle deck pad (lx in [-0.58, +0.58], lz in [-1.44, -0.44], clear of Chrome Fang & totem)
 {
  const TU=(pts,r,c)=>path(pts.map(q=>B.W(...q)),r,c)
  K('round',0,.028,-.94,.46,.032,.52,HULL)                                    // sculpted maritime hull-floor deck base
  K('box',0,.052,-.94,.56,.014,.64,'#171b28')                                 // non-slip stand-on skiff demo pad
  for(let i=0;i<3;i++)K('box',0,.062,-1.14+i*.20,.38-i*.04,.008,.026,GL,true) // aqua deck grip stripes
  for(const sx of [-1,1]){
   // curved twin keel gunwales sweeping from pointed south prow (-1.44) to stern (-0.44)
   TU([[0,.055,-1.44],[sx*.30,.12,-1.28],[sx*.46,.16,-.94],[sx*.36,.13,-.58],[sx*.16,.07,-.44]],.032,STEEL,false,true)
   TU([[0,.035,-1.42],[sx*.28,.07,-1.26],[sx*.42,.10,-.94],[sx*.33,.08,-.60],[sx*.14,.04,-.46]],.014,GL,true,true)
   // flared port & starboard maritime chine bolster pads
   K('box',sx*.47,.12,-.94,.16,.042,.54,CHINE,false,0,0,sx*.42)
   K('box',sx*.53,.155,-.94,.03,.020,.50,GL,true,0,0,sx*.42)
  }
 }
 // Child climb-on step & grab-rail landing on the SW skiff demo edge (-132 deg):
 // Strictly inside drum bounding envelope (X: 31.05..31.75 inside 30.66..35.34; Z: 61.28..61.96 inside 61.06..65.74 & 0.27 m north of front sign).
 // Step height = 0.18 m (w = 0.68 m, d = 0.30 m), splitting the 0.36 m stage into two equal 0.18 m child steps with zero aisle encroachment!
 {
  const ST=rig(CX,0,CZ,-132*PI/180,1)
  ST.K('box',2.39,.09,0,.30,.18,.68,HULL)                                     // 0.18 m low maritime boarding step
  ST.K('box',2.39,.185,0,.28,.012,.64,'#171b28')                              // dark non-slip grip tread
  ST.K('box',2.53,.188,0,.028,.018,.68,GL)                                    // bright aqua bullnose front edge
  ST.K('box',2.542,.165,0,.012,.016,.62,GL,true)                              // lit aqua under-nosing guide light
  for(let i=0;i<4;i++)ST.K('box',2.30+i*.062,.192,0,.022,.008,.56,i%2?'#b8ff2a':GL) // high-contrast non-slip tread stripes
  // Matching stage-top non-slip landing mat guiding children straight onto the skiff demo deck
  ST.K('box',2.10,.365,0,.36,.010,.64,'#171b28')
  ST.K('box',2.27,.368,0,.028,.016,.66,GL)
  for(let i=0;i<3;i++)ST.K('box',2.00+i*.09,.372,0,.022,.008,.54,i===1?'#b8ff2a':GL)
  // Twin low child-height curved grab-rail handhold loops (y = 0.72..0.90 m, 0.78 m clear of Arc Forge & 0.65 m clear of Chrome Fang)
  for(const sz of [-1,1]){
   ST.K('post',2.48,.20,sz*.31,.042,.04,.042,HULL)
   ST.K('post',2.02,.38,sz*.31,.042,.04,.042,HULL)
   path([[2.48,.18,sz*.31],[2.48,.68,sz*.31],[2.42,.73,sz*.31],[2.08,.89,sz*.31],[2.02,.87,sz*.31],[2.02,.36,sz*.31]].map(q=>ST.W(...q)),.022,GL)
   ST.M([2.48,.44,sz*.31],[2.02,.60,sz*.31],.014,STEEL)
   ST.M([2.34,.77,sz*.31],[2.16,.85,sz*.31],.028,'#b8ff2a')                   // high-vis lime child grip sleeve
  }
 }
 // Grounded front stage sign with backing bar, glowing cyan end-cap ticks & mounting brackets into the drum
 const sg=rig(CX,0,CZ-2.36,0,1)
 sg.K('box',0,.2,.035,3.28,.245,.04,'#1b182e')
 for(const sx of [-1,1]){
  sg.M([sx*1.12,.17,.05],[sx*1.12,.17,.42],.028,'#3a3560')
  sg.K('box',sx*1.615,.2,-.018,.038,.175,.025,GL,true)
 }
 ctx.sign('Hover gear  ·  Arc Forge · Zoomkin · Cloud Racers',CX,.2,CZ-2.385,3.142,.213,'#26233b',0,'#fff2cd')
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 mesh.name='R3 · Skiff Works · banking school';thin(mesh)
 g.add(mesh)
 {
  const ggeo=new T.BufferGeometry()
  ggeo.setAttribute('position',new T.Float32BufferAttribute(gp,3))
  ggeo.setAttribute('color',new T.Float32BufferAttribute(gc,3))
  ggeo.setIndex(gi)
  const glow=new T.Mesh(ggeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
  glow.name='R3 · Skiff Works · lamp and rotor glow'
  g.add(glow)
 }
 // One merged translucent additive mesh (+1 draw call) for warm apricot diagonal skylight sun-shafts from upper right.
 {
  const sp=[],sc=[],si=[]
  const ray=(p0,p1,p2,p3,topCol,botCol)=>{
   const o=sp.length/3, cT=paint(topCol), cB=paint(botCol)
   for(const [pt,col] of [[p0,cT],[p1,cT],[p2,cB],[p3,cB]]){
    sp.push(pt[0],pt[1],-pt[2]);sc.push(col.r,col.g,col.b)
   }
   si.push(o,o+1,o+2,o,o+2,o+3)
  }
  for(const [x0,z0,w] of [[39.6,62.8,.48],[39.5,64.2,.56],[39.3,65.7,.52],[38.4,66.8,.44]]){
   ray([x0,6.2,z0],[x0,6.2,z0+w],[x0-2.6,3.1,z0+w-.3],[x0-2.6,3.1,z0-.3],'#ffd68a','#5c2d18')
  }
  const sgeo=new T.BufferGeometry()
  sgeo.setAttribute('position',new T.Float32BufferAttribute(sp,3))
  sgeo.setAttribute('color',new T.Float32BufferAttribute(sc,3))
  sgeo.setIndex(si)
  const shafts=new T.Mesh(sgeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
  shafts.name='R3 · Skiff Works · sun shafts'
  g.add(shafts)
 }
}

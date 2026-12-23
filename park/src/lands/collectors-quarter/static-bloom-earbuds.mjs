// Static Bloom earbuds and the Glowclip power duo card, two small electronics displays.
import * as T from 'three'
import {V,cos,sin} from '../../core/scene-context.mjs'
import staticBloom from '../../../assets/logos/staticbloom-logo.png?inline'
import glowWord from '../../../assets/logos/glowclip-wordmark.png?inline'
import glowDuo from '../../../assets/logos/glowclip-powerduo.png?inline'
export function buildStaticBloomAndGlowclip(kit){
 const {put,sign,tube,beam,frame,G1,FL,tau,tplate,iplate,PI,imgMat}=kit
 // ELECTRO seat (Products #358 and #351): two small electronics displays in the sound garden, group sound1 (night lamps in night1).
 // STATIC BLOOM EARBUDS (Products #358, A+ preferred, keep the logo, colours, product and display language; the ear cuffs go to jewelry in A1):
 //   a navy velvet cushion drum with two shark-fin velvet horns behind it, two oversize alien earbuds (chrome teardrop pods, lime comet swoosh,
 //   red bead, crown knob, red-bolt cuff with a stability hook) on chrome cradles, a chrome charging case with an open bloom lid and lime slots,
 //   and the STATIC / Bloom logo plate on a mast (both sides). Drum centre (-11.0, 73.6), radius 0.85, top y 6.62. 2.3 m from the island L2/I,
 //   2.35 m from the Echo Pulse plinth, 1.5 m from the Chargepoint plinth.
 // GLOWCLIP POWER DUO (Products #351 Chargepoint, renamed because Chargepoint is a real company, keep the pack, both faces; #352 retired): a 1.0 x 1.3 m blister card with the front face (key-ring glow, latch)
 //   and the back face (clip rails, gold pins, latch) of the battery pack side by side, on a pale plinth at the east wall beside the Effects Dial.
 //   Plinth centre (-8.2, 71.7), x -8.6..-7.8, z 71.1..72.3, faces west. 0.83 m north of the Effects Dial plinth, 0.8 m from the east wall.
 // Details: coordination/art-room/applied/electro.md.
 // =====================================================================================================
 {
  const CX=-11.0,CZ=73.6,TOP=.54
  const NAVY='#2b3490',NAVY2='#4650c0',CHROME='#d6dce4',CHR2='#98a2ae',RED='#ff3a2a',BOLT='#ff4f6e',LIM='#c8ff2a',PUR='#3d2370'
  const f=frame(CX,FL,CZ,-PI/2)
  // velvet cushion drum with a lit lime ring at its foot
  put('post',CX,FL+TOP/2,CZ,.85,TOP,.85,NAVY)
  put('post',CX,FL+TOP-.05,CZ,.9,.1,.9,NAVY2)
  put('band',CX,FL+.03,CZ,.93,.93,.3,LIM,PI/2,0,0,true)
  put('post',CX,FL+.012,CZ,1.15,.024,1.15,'#e9e3d4')
  put('band',CX,FL+.03,CZ,1.12,1.12,.3,'#ff3a7a',PI/2,0,0,true)
  sign('Static Bloom earbuds',...f.at(0,.27,.87),.58,.12,'#14194f',f.ry,LIM)
  // two shark-fin velvet horns behind, curving outward
  for(const s of [-1,1]){
   const N=10
   for(let i=0;i<N;i++){
    const t=(i+.5)/N,dxdt=s*.5*1.6*Math.pow(t,.6),dydt=.85
    const x=s*(.12+.5*Math.pow(t,1.6)),y=TOP+.08+.85*t
    const wd=.46*Math.pow(1-t,.85)+.06,hh=.85/N*1.5
    f.part('box',x,y,-.3,wd,hh,.17*(1-.4*t),i%2?NAVY:'#323c9c',-Math.atan2(dxdt,dydt))
   }
   f.part('seed',s*.62,TOP+.93,-.3,.05,.05,.07,NAVY2)
  }
  // one earbud: an oversize teardrop pod on a chrome cradle. d = +1 puts the red bead on the east (inner side for the west bud)
  function bud(u0,d){
   const pl=f.plane(u0,TOP+.36,-.04,-.2)
   f.part('post',u0,TOP+.015,.0,.09,.03,.09,CHR2)
   f.part('post',u0,TOP+.16,-.01,.022,.3,.022,CHR2)
   f.part('seed',u0,TOP+.012,.0,.12,.008,.08,LIM,0,0,true)
   pl.p('seed',0,0,0,.21,.135,.045,CHROME)
   pl.p('spire',d*.3,-.01,0,.095,.2,.045,CHROME,-d*PI/2)
   pl.p('seed',0,0,.022,.18,.105,.03,PUR)
   pl.p('spire',d*.27,-.01,.022,.07,.15,.03,PUR,-d*PI/2)
   for(const k of [-1,0,1]){
    const P=[[-d*.15,k*.038],[-d*.06,k*.062+.005],[d*.05,k*.05],[d*.22,-.012+k*.008]].map(([a,b])=>pl.P(a,b,.055))
    tube(P,.011,LIM,true,true)
   }
   pl.p('seed',d*.32,-.012,.04,.04,.04,.038,RED,0,true)
   pl.p('post',-d*.04,.14,.005,.028,.035,.028,CHROME)
   for(const g of [-1,0,1])pl.p('box',-d*.04+g*.012,.145,.005,.004,.03,.032,CHR2)
   pl.p('box',-d*.27,0,0,.1,.15,.05,CHROME)
   pl.p('box',-d*.27,.03,.03,.012,.075,.01,BOLT,d*.55,true)
   pl.p('box',-d*.27,-.03,.03,.012,.06,.01,BOLT,d*.55,true)
   const H=[[-d*.31,0,0],[-d*.37,0,-.05],[-d*.34,0,-.13],[-d*.22,0,-.17]].map(([a,b,c])=>pl.P(a,b,c))
   tube(H,.013,CHR2,false,true)
  }
  bud(-.52,1);bud(.52,-1)
  // charging case: chrome pebble, two lime slots, open lid with a lime four-petal bloom and a red heart
  {
   const cv=.5
   f.part('seed',0,TOP+.06,cv,.22,.06,.15,CHROME)
   f.part('seed',0,TOP+.07,cv,.23,.02,.155,CHR2)
   for(const s of [-1,1])f.part('seed',s*.06,TOP+.12,cv,.045,.012,.08,LIM,0,0,true)
   const lid=f.plane(0,TOP+.08,cv-.13,-.5)
   lid.p('seed',0,.12,0,.22,.12,.03,CHROME)
   lid.p('seed',0,.12,.03,.17,.09,.012,'#1c2160')
   for(const [a,b] of [[-.055,0],[.055,0],[0,-.055],[0,.055]])lid.p('seed',a,.12+b,.04,.045,.045,.016,LIM,0,true)
   lid.p('seed',0,.12,.05,.025,.025,.016,RED,0,true)
  }
  // logo plate on a two-post chrome mast, readable from the south and from the north
  const LZ=CZ+.6
  for(const s of [-1,1])beam([CX+s*.62,FL+TOP,LZ-.02],[CX+s*.62,FL+1.8,LZ-.02],.022,CHR2)
  // imgB45 (N1, Products #358 master): the approved STATIC / Bloom emblem, centred on the 17:11 plate with even navy margins (27 px each side, 39 px top and bottom
  // of the 512 px copy), the same art on both faces so it reads from the south and the north. Backing is the master's own navy.
  const sbPlane=ang=>{
   const m=new T.Mesh(new T.PlaneGeometry(1.7,1.1),imgMat(staticBloom,T.FrontSide))
   m.position.copy(V(CX,FL+2.3,ang?LZ+.015:LZ));m.rotation.y=ang;G1.add(m)
  }
  sbPlane(0);sbPlane(PI)
  put('box',CX,FL+2.3,LZ+.007,1.72,1.12,.012,'#0d103a')
 }
 {
  // CHARGEPOINT POWER DUO: the Chargepoint pack kept whole, front and back face, on its blister card. Faces west into the room.
  const f=frame(-8.2,FL,71.7,PI)
  const GREEN='#3cff2a',GUN='#6a7279',GUN2='#8a9298',BLK='#0b0d0e',GOLD='#e0b040'
  f.part('box',0,.27,0,1.2,.54,.8,'#dfe6e1')
  f.part('box',0,.05,0,1.26,.1,.86,'#8ea199')
  f.part('box',0,.555,0,1.22,.03,.82,'#f2f6f3')
  f.part('box',0,.4,.401,1.1,.035,.006,GREEN,0,0,true)
  sign('Power Duo',...f.at(0,.2,.402),.9,.15,'#dfe6e1',f.ry,'#0f2a22')
  const TL=-.12,pl=f.plane(0,.57,-.12,TL)
  pl.p('box',0,.65,0,1.0,1.3,.04,'#14372e')
  tplate(f,pl,TL,0,.65,.0215,1.0,1.3,'cp-card',(a,cw,ch)=>{
   a.fillStyle='#14372e';a.fillRect(0,0,cw,ch)
   a.fillStyle='#2fe02a';a.beginPath();a.moveTo(0,ch*.62);a.lineTo(0,ch*.8);a.lineTo(cw,ch*.4);a.lineTo(cw,ch*.22);a.closePath();a.fill()
   a.fillStyle='#0a1c17';a.beginPath();a.roundRect(cw*.4,ch*.02,cw*.2,ch*.028,6);a.fill()
   // the GlowClip wordmark and POWER DUO are the N2 master's art (imgB45), laid over the card below
   a.fillStyle='#1f7a1c'
   for(let i=0;i<16;i++)a.fillRect(cw*(.08+i*.056),ch*.975,3,ch*.02)
  })
  // imgB45 (N2, Products #351 master): only the GlowClip wordmark (clip emblem and lettering) and the POWER DUO line, natural aspect, transparent. The devices
  // stay modelled below; the master's blister, devices and card are not printed again.
  iplate(f,pl,TL,0,1.144,.0232,.72,.72*86/351,glowWord)
  iplate(f,pl,TL,0,.0845,.0232,.6,.6*41/237,glowDuo)
  // clear blister round both devices
  const GL='#cfeee8'
  for(const [a,b,w,hh] of [[0,.2,.92,.02],[0,1.03,.92,.02],[-.46,.615,.02,.85],[.46,.615,.02,.85],[0,.615,.02,.85]])pl.p('box',a,b,.04,w,hh,.03,GL)
  function capsule(a0,b0,W,H,c,col,t){
   pl.p('box',a0,b0,c,W,H-W,t,col)
   pl.p('post',a0,b0+(H-W)/2,c,W/2,t,W/2,col,0,false,PI/2)
   pl.p('post',a0,b0-(H-W)/2,c,W/2,t,W/2,col,0,false,PI/2)
  }
  const B=.62
  function latch(a0){
   pl.p('box',a0,B-.325,.082,.16,.075,.05,'#1a1c1d')
   for(const k of [-1,0,1])pl.p('box',a0,B-.34+k*.018,.11,.13,.007,.012,'#3a3e40')
  }
  // front face: gunmetal body, black inlay, a lit ring on a stem running to the latch
  {
   const a0=-.23
   capsule(a0,B,.36,.74,.06,GUN,.05)
   capsule(a0,B+.02,.26,.62,.088,BLK,.012)
   const ring=[];for(let i=0;i<=24;i++){const an=i*tau/24;ring.push(pl.P(a0+.085*cos(an),B+.16+.085*sin(an),.098))}
   tube(ring,.006,GREEN,true,true)
   beam(pl.P(a0,B+.075,.098),pl.P(a0,B-.3,.098),.006,GREEN,true)
   latch(a0)
  }
  // back face: dark inlay, two tall clip rails, a bridge, five gold pins and the same latch
  {
   const a0=.23
   capsule(a0,B,.36,.74,.06,GUN,.05)
   capsule(a0,B+.02,.26,.62,.088,'#23272a',.012)
   for(const s of [-1,1])pl.p('box',a0+s*.07,B+.15,.1,.05,.34,.03,BLK)
   pl.p('box',a0,B-.03,.1,.19,.05,.03,BLK)
   for(let k=0;k<5;k++)pl.p('seed',a0+(k-2)*.03,B-.12,.1,.011,.017,.011,GOLD)
   latch(a0)
  }
 }
 // L2/I. The stock system places the top pitches at v=.45, with
 // their full depth extending to v=.15. Keep the miniature instruments
}
